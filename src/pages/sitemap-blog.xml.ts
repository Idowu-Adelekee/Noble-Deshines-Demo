import type { APIRoute } from 'astro';
import { getPosts } from '@/lib/blog';

// Blog posts sitemap, built on request from WordPress so new posts are listed immediately.
export const prerender = false;

export const GET: APIRoute = async () => {
  const posts = await getPosts();
  const urls = posts
    .map((p) => `  <url><loc>https://nobledeshines.com/blog/${p.slug}/</loc><lastmod>${p.modified}</lastmod></url>`)
    .join('\n');
  return new Response(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`, {
    headers: { 'Content-Type': 'application/xml; charset=utf-8', 'Cache-Control': 'public, max-age=300' },
  });
};
