/**
 * Homepage Works cards and client testimonials, edited in WordPress (wp-admin > Featured Works,
 * wp-admin > Testimonials). Read from the noble/v1 REST routes and cached in memory for 60 s.
 * If WordPress is not set, cannot be reached or has none published, the built-in copies are used.
 */
import { homeWorks } from '@/data/projects';
import { testimonials as localTestimonials } from '@/data/testimonials';

export interface WorkCard {
  name: string;
  cover: string;
  year: string;
  industry: string;
  service: string;
  link: string;
}

export interface TestimonialItem {
  name: string;
  role: string;
  quote: string;
  stat: string;
  statLabel: string;
  photo: string;
  avatar: string;
}

const localWorks: WorkCard[] = homeWorks.map((p) => ({
  name: p.name,
  cover: p.cover,
  year: p.year,
  industry: p.industry,
  service: p.tags[0] === 'Website' ? 'Web Design' : p.tags[0],
  link: p.detail ? `/projects/${p.slug}` : '/projects',
}));

const localTms: TestimonialItem[] = localTestimonials.map(({ name, role, quote, stat, statLabel, photo, avatar }) => ({
  name, role, quote, stat, statLabel, photo, avatar,
}));

const TTL = 60_000;
const cache = new Map<string, { at: number; data: unknown }>();
const wpUrl = () => (process.env.WP_URL || import.meta.env.WP_URL || '').replace(/\/+$/, '');

async function fromWp<T>(route: string, map: (raw: any) => T | null, fallback: T[]): Promise<T[]> {
  const base = wpUrl();
  if (!base) return fallback;
  const hit = cache.get(route);
  if (hit && Date.now() - hit.at < TTL) return hit.data as T[];
  try {
    const res = await fetch(`${base}/wp-json/noble/v1/${route}`, { signal: AbortSignal.timeout(6000) });
    if (!res.ok) throw new Error(`WordPress ${res.status}`);
    const raw = await res.json();
    const items = (Array.isArray(raw) ? raw : []).map(map).filter((x): x is T => x !== null);
    const data = items.length ? items : fallback;
    cache.set(route, { at: Date.now(), data });
    return data;
  } catch (err) {
    console.warn(`[content] ${route}: WordPress unavailable, using built-in copy:`, (err as Error).message);
    return (hit?.data as T[]) ?? fallback;
  }
}

export const getWorks = () =>
  fromWp<WorkCard>(
    'works',
    (w) =>
      w?.name && w?.cover?.url
        ? { name: w.name, cover: w.cover.url, year: w.year || '', industry: w.industry || '', service: w.service || '', link: w.link || '/projects' }
        : null,
    localWorks,
  );

export const getTestimonials = () =>
  fromWp<TestimonialItem>(
    'testimonials',
    (t) =>
      t?.name && t?.quote && t?.photo?.url
        ? {
            name: t.name,
            role: t.role || '',
            quote: t.quote,
            stat: t.stat || '',
            statLabel: t.statLabel || '',
            photo: t.photo.url,
            avatar: t.avatar?.url || t.photo.url,
          }
        : null,
    localTms,
  );
