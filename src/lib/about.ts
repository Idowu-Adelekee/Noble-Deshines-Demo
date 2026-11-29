/**
 * About page content edited in WordPress (plugin "Noble Deshines About Page"):
 *  - the 4 project photos at the top (wp-admin > About Page)
 *  - the team cards in "Who We Are" (wp-admin > Team): centre (founder), left and right.
 * Read from `${WP_URL}/wp-json/noble/v1/about`, cached for 60 s. Until the plugin is installed,
 * or if WordPress is slow or down, the built-in copy below is used.
 */

export interface AboutImage {
  url: string;
  width: number;
  height: number;
  alt: string;
}

export interface TeamMember {
  name: string;
  role: string;
  bio: string[];
  photo: AboutImage;
  placement: 'center' | 'left' | 'right';
}

export interface AboutContent {
  gallery: AboutImage[];
  team: TeamMember[];
}

const img = (url: string, alt: string, width = 765, height = 520): AboutImage => ({ url, width, height, alt });

export const ABOUT_DEFAULTS: AboutContent = {
  gallery: [
    img('/images/projects/fab-treasure-foundation-cover.jpg', 'FAB Treasure Foundation website on a laptop'),
    img('/images/projects/wavve-insurance-cover.jpg', 'Wavve Insurance website on a laptop'),
    img('/images/projects/lelia-homes-cover.jpg', 'Lelia Homes website on a laptop'),
    img('/images/projects/tattu-cover.jpg', 'TATTU website on a laptop'),
  ],
  team: [
    {
      name: 'Idowu Adeleke',
      role: 'Founder, Creative Director',
      placement: 'center',
      photo: img('/images/team/idowu.jpg', 'Idowu Adeleke, Founder and Creative Director', 1129, 1284),
      bio: [
        'Idowu founded Noble Deshines to help brands shine consistently, online and off. He leads every first call himself, sets the brand and design direction on each project and stays close to the work until launch.',
        'He has designed websites, brands and campaigns for nonprofits, media companies and growing businesses. That mix taught him that good design is clear thinking made visible.',
        'Clients work with him directly, so the person who hears your goals is the person who makes sure they show up in the finished work.',
      ],
    },
    {
      name: 'Levi Otis',
      role: 'Backend Engineer',
      placement: 'left',
      photo: img('/images/team/levi.jpg', 'Levi Otis, Backend Engineer', 1129, 1284),
      bio: [
        'Levi builds the systems that keep our websites fast, secure and easy to manage. From content management and integrations to hosting and performance, he makes sure what looks good also works well.',
        'He turns designs into reliable code, sets up the tools our clients use every day and keeps a close eye on speed, security and search after launch.',
      ],
    },
    {
      name: 'Ruth Akpabio',
      role: 'Digital Marketer',
      placement: 'right',
      photo: img('/images/team/ruth.jpg', 'Ruth Akpabio, Digital Marketer', 1129, 1284),
      bio: [
        'Ruth helps our clients get seen by the right people. She plans campaigns, social content and search strategy that carry the brand voice we build into every channel.',
        'She tracks what works, reports in plain language and keeps improving, so marketing stays tied to real goals like enquiries, sign-ups and sales.',
      ],
    },
  ],
};

const TTL = 60_000;
let cache: { at: number; data: AboutContent } | null = null;
const wpUrl = () => (process.env.WP_URL || import.meta.env.WP_URL || '').replace(/\/+$/, '');

const toImage = (x: any): AboutImage | null => (x?.url ? { url: x.url, width: x.width || 800, height: x.height || 600, alt: x.alt || '' } : null);

export async function getAbout(): Promise<AboutContent> {
  const base = wpUrl();
  if (!base) return ABOUT_DEFAULTS;
  if (cache && Date.now() - cache.at < TTL) return cache.data;
  try {
    const res = await fetch(`${base}/wp-json/noble/v1/about`, { signal: AbortSignal.timeout(6000) });
    if (res.status === 404) throw new Error('About plugin not installed yet');
    if (!res.ok) throw new Error(`WordPress ${res.status}`);
    const raw = await res.json();
    const gallery = (Array.isArray(raw?.gallery) ? raw.gallery : []).map(toImage).filter(Boolean) as AboutImage[];
    const team = (Array.isArray(raw?.team) ? raw.team : [])
      .map((m: any): TeamMember | null => {
        const photo = toImage(m?.photo);
        if (!m?.name || !photo) return null;
        const bio = String(m.bio || '').split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean);
        const placement = ['center', 'left', 'right'].includes(m.placement) ? m.placement : 'left';
        return { name: m.name, role: m.role || '', bio, photo: { ...photo, alt: photo.alt || `${m.name}, ${m.role || ''}` }, placement };
      })
      .filter(Boolean) as TeamMember[];
    const data: AboutContent = {
      gallery: gallery.length ? gallery : ABOUT_DEFAULTS.gallery,
      team: team.length ? team : ABOUT_DEFAULTS.team,
    };
    cache = { at: Date.now(), data };
    return data;
  } catch (err) {
    console.warn('[about] using built-in content:', (err as Error).message);
    return cache?.data ?? ABOUT_DEFAULTS;
  }
}

/** The founder card in the middle, plus the left and right cards (any extra members are ignored here). */
export function placeTeam(team: TeamMember[]) {
  const pick = (p: TeamMember['placement']) => team.find((m) => m.placement === p);
  const rest = team.filter((m) => !['center', 'left', 'right'].includes(m.placement));
  return {
    center: pick('center') ?? team[0],
    left: pick('left') ?? rest[0] ?? team[1],
    right: pick('right') ?? rest[1] ?? team[2],
  };
}
