/**
 * Homepage media (hero image + showreel) edited in WordPress under wp-admin > Homepage.
 * Read from `${WP_URL}/wp-json/noble/v1/home`, cached in memory for 60 s. If WordPress is not
 * set or cannot be reached, the built-in images are used.
 */

export interface HomeImage {
  url: string;
  width: number;
  height: number;
  alt: string;
}

export interface HomeMedia {
  hero: HomeImage;
  reel: { video: string; poster: HomeImage } | null;
}

const DEFAULTS: HomeMedia = {
  hero: {
    url: '/images/home/hero-woman.png',
    width: 380,
    height: 496,
    alt: 'Woman in a pink jacket and patterned sunglasses against a snowy mountain sky',
  },
  reel: null,
};
const POSTER_FALLBACK: HomeImage = { url: '/images/home/showreel.png', width: 1160, height: 680, alt: 'Noble Deshines showreel' };

const TTL = 60_000;
let cache: { at: number; media: HomeMedia } | null = null;
const wpUrl = () => (process.env.WP_URL || import.meta.env.WP_URL || '').replace(/\/+$/, '');

export async function getHomeMedia(): Promise<HomeMedia> {
  const base = wpUrl();
  if (!base) return DEFAULTS;
  if (cache && Date.now() - cache.at < TTL) return cache.media;
  try {
    const res = await fetch(`${base}/wp-json/noble/v1/home`, { signal: AbortSignal.timeout(6000) });
    if (!res.ok) throw new Error(`WordPress ${res.status}`);
    const data = await res.json();
    const hero = data?.hero?.url ? { ...data.hero, alt: data.hero.alt || DEFAULTS.hero.alt } : DEFAULTS.hero;
    const reel = data?.reel?.video
      ? { video: data.reel.video, poster: data.reel.poster?.url ? { ...data.reel.poster, alt: data.reel.poster.alt || POSTER_FALLBACK.alt } : POSTER_FALLBACK }
      : null;
    const media = { hero, reel };
    cache = { at: Date.now(), media };
    return media;
  } catch (err) {
    console.warn('[home] WordPress unavailable, using built-in media:', (err as Error).message);
    return cache?.media ?? DEFAULTS;
  }
}
