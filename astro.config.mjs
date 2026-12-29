import optimizeImages from './src/integrations/optimize-images.mjs';
import copyFlags from './src/integrations/copy-flags.mjs';
import sitemap from '@astrojs/sitemap';
import { defineConfig } from 'astro/config';

// Static output. `site` is the real domain, used for the sitemap.
export default defineConfig({
  site: 'https://boredoms.id',
  integrations: [
    optimizeImages(),
    copyFlags(),
    // moderation page and the random-entry redirector are not content
    sitemap({ filter: (page) => !/\/(guestbook\/admin|random)\//.test(page) }),
  ],
  output: 'static',
  // Keep every script and stylesheet in its own file so the Content-Security-Policy in public/_headers
  // can allow 'self' only, with no inline scripts.
  build: { inlineStylesheets: 'never' },
  vite: { build: { assetsInlineLimit: 0 } },
  // Culture -> Interests -> Review (Dec 2026); keep old links working.
  redirects: { '/culture': '/review/', '/interests': '/review/' },
});
