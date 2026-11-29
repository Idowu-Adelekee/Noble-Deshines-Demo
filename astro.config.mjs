// @ts-check
import { defineConfig } from 'astro/config';
import node from '@astrojs/node';
import sitemap from '@astrojs/sitemap';

/**
 * Hybrid build for a Hostinger Node.js app:
 *  - almost every page is prerendered to static HTML at build time
 *  - the homepage and the blog (index + posts) render on request, reading
 *    WordPress at WP_URL (cms.nobledeshines.com) with a 60 s cache, so posts
 *    published in wp-admin appear on the site within a minute
 */
export default defineConfig({
  site: 'https://nobledeshines.com',
  output: 'static',
  adapter: node({ mode: 'standalone' }),
  trailingSlash: 'ignore',
  server: { port: 4325, host: true },
  devToolbar: { enabled: false },
  integrations: [
    sitemap({
      // internal / utility pages stay out of search
      filter: (page) => !/\/(style-guide|instructions|changelog|licenses|password|404)\/?$/.test(page),
      // on-demand pages are not seen by the sitemap integration, so list them here;
      // individual posts are listed by /sitemap-blog.xml (rendered from WordPress)
      customPages: ['https://nobledeshines.com/', 'https://nobledeshines.com/about/', 'https://nobledeshines.com/services/', 'https://nobledeshines.com/blog/'],
    }),
  ],
});
