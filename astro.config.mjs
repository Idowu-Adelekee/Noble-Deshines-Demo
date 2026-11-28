// @ts-check
import { defineConfig } from 'astro/config';

import sitemap from '@astrojs/sitemap';

/**
 * Fully static build (dist/ is plain HTML/CSS/JS) for Hostinger static hosting.
 * Forms post to Web3Forms, so no server is needed.
 */
export default defineConfig({
  site: 'https://nobledeshines.com',
  output: 'static',
  trailingSlash: 'ignore',
  server: { port: 4325, host: true },
  devToolbar: { enabled: false },
  integrations: [
    sitemap({
      // internal / utility pages stay out of search
      filter: (page) => !/\/(style-guide|instructions|password|404)\/?$/.test(page),
    }),
  ],
});