/// <reference types="vitest/config" />
import { svelte } from '@sveltejs/vite-plugin-svelte';
import { defineConfig, type Plugin } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';

/**
 * Content Security Policy: the browser itself blocks this page from loading
 * anything from, or sending anything to, another site. This is what backs up
 * the privacy statement technically.
 *
 * Added only to production builds, because the dev server needs inline styles
 * and a websocket for hot reload.
 */
const CSP = [
  "default-src 'self'",
  "script-src 'self'",
  "style-src 'self' 'unsafe-inline'", // Svelte transitions set inline styles
  "img-src 'self' data: blob:",
  "font-src 'self'",
  "connect-src 'self'",
  "worker-src 'self'",
  "manifest-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'none'",
].join('; ');

function cspPlugin(): Plugin {
  return {
    name: 'inject-csp',
    apply: 'build',
    transformIndexHtml: (html) =>
      html.replace(
        '<meta charset="UTF-8" />',
        `<meta charset="UTF-8" />\n    <meta http-equiv="Content-Security-Policy" content="${CSP}" />`,
      ),
  };
}

export default defineConfig({
  // GitHub Pages serves project sites from /<repo-name>/. Set BASE_PATH when
  // building for it, e.g. BASE_PATH=/spinner/ npm run build
  base: process.env.BASE_PATH ?? '/',
  plugins: [
    svelte(),
    cspPlugin(),
    VitePWA({
      // Service worker caches every file of the app, so after one visit online
      // the app opens and works with no connection at all.
      // 'prompt': a new version waits until the user taps "Update now"
      // (see src/lib/stores/pwa.svelte.ts). Never reloads in the middle of a draw.
      registerType: 'prompt',
      injectRegister: false, // registered from our own code instead
      includeAssets: ['favicon.svg', 'apple-touch-icon.png'],
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,png,ico,woff2,webmanifest}'],
      },
      manifest: {
        name: 'Giveaway Spinner',
        short_name: 'Spinner',
        description: 'Draw winners at live events. Works offline. No data leaves your device.',
        display: 'standalone',
        start_url: '.',
        scope: '.',
        background_color: '#ffffff',
        theme_color: '#ffffff',
        icons: [
          { src: 'icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
          { src: 'icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
    }),
  ],
  test: {
    environment: 'node',
    include: ['src/**/*.test.ts'],
  },
});
