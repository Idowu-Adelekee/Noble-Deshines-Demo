// @ts-check
import { defineConfig } from 'astro/config';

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
});
