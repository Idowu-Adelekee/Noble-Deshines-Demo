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

// The site ships its own showreel (public/videos). It is used when WordPress is slow or down,
// and while WordPress still holds the original 2026-11-28 upload (noble/noble-showreel.mp4).
// Any other video chosen under wp-admin > Homepage replaces it.
const BUNDLED = {
  video: '/videos/noble-showreel.mp4',
  poster: { url: '/videos/noble-showreel-poster.jpg', width: 1600, height: 900, alt: 'Noble Deshines showreel' },
};
const ORIGINAL_UPLOAD = /\/uploads\/noble\/noble-showreel\.mp4$/;
const DEFAULTS: HomeMedia = { reel: BUNDLED };
const POSTER_FALLBACK: HomeImage = BUNDLED.poster;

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
    const reel = data?.reel?.video && !ORIGINAL_UPLOAD.test(data.reel.video)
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
