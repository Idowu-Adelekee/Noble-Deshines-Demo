/**
 * Blog data source. Posts come from WordPress (cms.nobledeshines.com) through the
 * REST API when WP_URL is set, cached in memory for 60 s. If WordPress is not set
 * up yet or cannot be reached, the local posts in src/data/posts.ts and
 * src/content/blog/*.md are used, so the blog never goes blank.
 */
import { posts as localPosts, authors } from '@/data/posts';

export interface BlogAuthor {
  name: string;
  role: string;
  photo: string;
  bio: string;
}

export interface BlogPost {
  slug: string;
  title: string;
  excerpt: string;
  date: string; // "October 27, 2026"
  iso: string; // "2026-10-27"
  modified: string;
  read: string; // "04 min read"
  category: string;
  tags: string[];
  cover: string;
  coverAlt: string;
  /** image used on the homepage article cards */
  homeImage: string;
  author: BlogAuthor;
  /** WordPress body HTML (local posts render their Markdown instead) */
  html?: string;
  source: 'wordpress' | 'local';
}

const CACHE_MS = 60_000;
let cache: { at: number; posts: BlogPost[] } | null = null;

const wpUrl = () => (process.env.WP_URL || import.meta.env.WP_URL || '').replace(/\/+$/, '');

const fmtDate = (iso: string) =>
  new Date(iso).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' });

const decode = (s: string) =>
  s
    .replace(/<[^>]*>/g, '')
    .replace(/&#8217;|&rsquo;/g, '’')
    .replace(/&#8216;|&lsquo;/g, '‘')
    .replace(/&#8220;|&ldquo;/g, '“')
    .replace(/&#8221;|&rdquo;/g, '”')
    .replace(/&#8211;|&ndash;/g, '–')
    .replace(/&#8230;|&hellip;/g, '…')
    .replace(/&nbsp;|&#160;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#0?39;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/\s+/g, ' ')
    .trim();

const readTime = (html: string) => {
  const words = decode(html).split(' ').filter(Boolean).length;
  return `${String(Math.max(1, Math.round(words / 200))).padStart(2, '0')} min read`;
};

/** Team authors are matched by name so their photo and bio stay consistent. */
function author(wp: any): BlogAuthor {
  const name: string = wp?.name ?? 'Noble Deshines';
  const known = Object.values(authors).find((a) => a.name.toLowerCase().split(' ')[0] === name.toLowerCase().split(' ')[0]);
  if (known) return { ...known };
  return {
    name,
    role: 'Noble Deshines',
    photo: wp?.avatar_urls?.['96'] ?? '/favicon.png',
    bio: decode(wp?.description ?? '') || 'Writing for the Noble Deshines blog.',
  };
}

function fromWordPress(p: any): BlogPost {
  const terms: any[] = (p._embedded?.['wp:term'] ?? []).flat();
  const cats = terms.filter((t) => t.taxonomy === 'category' && t.slug !== 'uncategorized').map((t) => decode(t.name));
  const tags = terms.filter((t) => t.taxonomy === 'post_tag').map((t) => decode(t.name));
  const media = p._embedded?.['wp:featuredmedia']?.[0];
  const cover = media?.source_url ?? '/images/blog/cover-1.png';
  const iso = String(p.date_gmt ?? p.date).slice(0, 10);
  return {
    slug: p.slug,
    title: decode(p.title?.rendered ?? ''),
    excerpt: decode(p.excerpt?.rendered ?? ''),
    date: fmtDate(iso),
    iso,
    modified: String(p.modified_gmt ?? p.modified ?? iso).slice(0, 10),
    read: readTime(p.content?.rendered ?? ''),
    category: cats[0] ?? 'Insight',
    tags,
    cover,
    coverAlt: decode(media?.alt_text ?? '') || decode(p.title?.rendered ?? ''),
    homeImage: cover,
    author: author(p._embedded?.author?.[0]),
    html: p.content?.rendered ?? '',
    source: 'wordpress',
  };
}

function fromLocal(): BlogPost[] {
  return localPosts.map((p) => ({
    slug: p.slug,
    title: p.title,
    excerpt: p.excerpt,
    date: p.date,
    iso: p.iso,
    modified: p.iso,
    read: p.read,
    category: p.category,
    tags: p.tags,
    cover: p.cover,
    coverAlt: p.coverAlt,
    homeImage: p.image,
    author: { ...authors[p.author] },
    source: 'local',
  }));
}

async function fetchWordPress(base: string): Promise<BlogPost[]> {
  const out: BlogPost[] = [];
  for (let page = 1; page <= 10; page++) {
    const res = await fetch(`${base}/wp-json/wp/v2/posts?_embed=author,wp:featuredmedia,wp:term&per_page=100&page=${page}&status=publish`, {
      headers: { Accept: 'application/json' },
      signal: AbortSignal.timeout(8000),
    });
    if (res.status === 400 && page > 1) break; // past the last page
    if (!res.ok) throw new Error(`WordPress responded ${res.status}`);
    const rows = (await res.json()) as any[];
    out.push(...rows.map(fromWordPress));
    const pages = Number(res.headers.get('x-wp-totalpages') ?? 1);
    if (page >= pages) break;
  }
  return out;
}

/** All published posts, newest first. */
export async function getPosts(): Promise<BlogPost[]> {
  const base = wpUrl();
  if (!base) return fromLocal();
  if (cache && Date.now() - cache.at < CACHE_MS) return cache.posts;
  try {
    const posts = await fetchWordPress(base);
    posts.sort((a, b) => b.iso.localeCompare(a.iso));
    cache = { at: Date.now(), posts };
    return posts;
  } catch (err) {
    console.error('[blog] WordPress fetch failed, using', cache ? 'cached posts' : 'local posts', err);
    return cache?.posts ?? fromLocal();
  }
}

export async function getPost(slug: string): Promise<BlogPost | undefined> {
  return (await getPosts()).find((p) => p.slug === slug);
}
