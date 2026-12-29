import optimizeImages from './src/integrations/optimize-images.mjs';
import copyFlags from './src/integrations/copy-flags.mjs';
import { defineConfig } from 'astro/config';

// Static output. Set `site` to the real domain once you have one.
export default defineConfig({
  integrations: [optimizeImages(), copyFlags()],
  output: 'static',
  // Keep every script and stylesheet in its own file so the Content-Security-Policy in public/_headers
  // can allow 'self' only, with no inline scripts.
  build: { inlineStylesheets: 'never' },
  vite: { build: { assetsInlineLimit: 0 } },
  // Culture -> Interests -> Review (Dec 2026); keep old links working.
  redirects: { '/culture': '/review/', '/interests': '/review/' },
});
