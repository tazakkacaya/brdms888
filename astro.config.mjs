import { defineConfig } from 'astro/config';

// Static output. Set `site` to the real domain once you have one.
export default defineConfig({
  output: 'static',
  // Culture was renamed to Interests (Dec 2026); keep old links working.
  redirects: { '/culture': '/interests/' },
});
