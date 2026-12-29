// Copy the flag SVGs (flag-icons, MIT) into the build, so the visitor counter can load them from this site.
import { cp } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

export default function copyFlags() {
  return {
    name: 'copy-flags',
    hooks: {
      'astro:build:done': async ({ dir }) => {
        const root = new URL('../../node_modules/flag-icons/', import.meta.url);
        await cp(fileURLToPath(new URL('flags/4x3/', root)), fileURLToPath(new URL('flags/', dir)), { recursive: true });
        await cp(fileURLToPath(new URL('LICENSE', root)), fileURLToPath(new URL('flags/LICENSE.txt', dir)));
      },
    },
  };
}
