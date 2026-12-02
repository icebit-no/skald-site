// @ts-check
import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://skald.icebit.app',
  // Every address is built without a trailing slash: /nb, not /nb/. Cloudflare Pages serves nb.html at /nb and sends
  // /nb/ and /nb.html there; nb/index.html would be served at /nb/ instead.
  trailingSlash: 'never',
  build: {
    format: 'file',
    // The content security policy in public/_headers has no 'unsafe-inline', so no style or script may be inlined.
    inlineStylesheets: 'never',
  },
  vite: {
    build: { assetsInlineLimit: 0 },
  },
  devToolbar: { enabled: false },
});
