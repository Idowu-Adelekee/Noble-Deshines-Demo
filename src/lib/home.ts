/**
 * Homepage hero showreel (video + cover image) edited in WordPress under wp-admin > Homepage.
 * Read from `${WP_URL}/wp-json/noble/v1/home`, cached in memory for 60 s. If WordPress is not
 * set or cannot be reached, the showreel already uploaded to the CMS is used.
 */

export interface HomeImage {
  url: string;
  width: number;
  height: number;
  alt: string;
}

export interface HomeMedia {
  reel: { video: string; poster: HomeImage } | null;
}

// If WordPress is slow or down, still play the showreel uploaded there (never fall back to a still).
const CMS_UPLOADS = 'https://cms.nobledeshines.com/wp-content/uploads/noble';
const DEFAULTS: HomeMedia = {
  reel: {
    video: `${CMS_UPLOADS}/noble-showreel.mp4`,
    poster: { url: `${CMS_UPLOADS}/noble-showreel-poster.jpg`, width: 1600, height: 900, alt: 'Noble Deshines showreel' },
  },
};
const POSTER_FALLBACK: HomeImage = { url: 'https://cms.nobledeshines.com/wp-content/uploads/noble/noble-showreel-poster.jpg', width: 1600, height: 900, alt: 'Noble Deshines showreel' };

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
    const reel = data?.reel?.video
      ? { video: data.reel.video, poster: data.reel.poster?.url ? { ...data.reel.poster, alt: data.reel.poster.alt || POSTER_FALLBACK.alt } : POSTER_FALLBACK }
      : DEFAULTS.reel;
    const media = { reel };
    cache = { at: Date.now(), media };
    return media;
  } catch (err) {
    console.warn('[home] WordPress unavailable, using built-in media:', (err as Error).message);
    return cache?.media ?? DEFAULTS;
  }
}
