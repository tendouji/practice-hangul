import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import { VitePWA } from 'vite-plugin-pwa'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [
    vue(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['favicon.ico', 'pwa-192x192.png', 'pwa-512x512.png'],
      manifest: {
        name: 'Practice Hangul',
        short_name: 'Hangul',
        description: 'Practice reading common Korean words in Hangul.',
        theme_color: '#646cff',
        background_color: '#242424',
        display: 'standalone',
        start_url: '/practice-hangul/',
        scope: '/practice-hangul/',
        icons: [
          {
            src: 'pwa-192x192.png',
            sizes: '192x192',
            type: 'image/png',
            purpose: 'any',
          },
          {
            src: 'pwa-512x512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'any',
          },
          {
            src: 'pwa-maskable-512x512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'maskable',
          },
        ],
      },
      workbox: {
        cleanupOutdatedCaches: true,
        globPatterns: ['**/*.{html,js,css,ico,png,svg}'],
        globIgnores: ['**/common-*.js'],
        runtimeCaching: [
          {
            urlPattern: /\/assets\/common-\d{2}-.*\.js$/,
            handler: 'CacheFirst',
            options: {
              cacheName: 'hangul-vocabulary-levels',
              expiration: {
                maxEntries: 60,
                maxAgeSeconds: 60 * 60 * 24 * 365,
              },
              cacheableResponse: {
                statuses: [0, 200],
              },
            },
          },
        ],
      },
    }),
  ],
  base: '/practice-hangul/',
})
