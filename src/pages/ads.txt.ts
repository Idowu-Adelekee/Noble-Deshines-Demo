import type { APIRoute } from 'astro';
import { site } from '@/config/site';

/** /ads.txt for Google AdSense, published once a publisher ID is set in src/config/site.ts. */
export const prerender = false;

export const GET: APIRoute = () => {
  if (!site.adsense) return new Response('Not found', { status: 404 });
  const pub = site.adsense.replace(/^ca-/, '');
  return new Response(`google.com, ${pub}, DIRECT, f08c47fec0942fa0\n`, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
