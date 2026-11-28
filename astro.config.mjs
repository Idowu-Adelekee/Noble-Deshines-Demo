// @ts-check
import { defineConfig } from 'astro/config';
import node from '@astrojs/node';

/**
 * Pages are prerendered (static). The Node adapter is in place so form
 * endpoints can run on demand later (same setup as the FAB and ALPs sites).
 */
export default defineConfig({
  site: 'https://nobledeshines.com',
  output: 'static',
  adapter: node({ mode: 'standalone' }),
  trailingSlash: 'ignore',
  server: { port: 4325, host: true },
  devToolbar: { enabled: false },
});
