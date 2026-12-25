import { defineConfig, loadEnv } from 'vite';
import { spawnSync } from 'node:child_process';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';
import { getViteBasePath } from './src/utils/paths.js';

// Workbox serializes the route callback for the service worker.
declare const self: { location: URL };

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  const publicOrigin = env.VITE_PUBLIC_ORIGIN ? new URL(env.VITE_PUBLIC_ORIGIN).origin : '';
  const commit = env.VITE_APP_COMMIT || env.CF_PAGES_COMMIT_SHA || env.GITHUB_SHA;
  let hash = commit?.slice(0, 7);
  let date = env.VITE_APP_COMMIT_DATE;
  if (!hash || !date) {
    const revision = spawnSync(
      'git',
      ['log', '-1', '--format=%h %cs', '--end-of-options', commit || 'HEAD'],
      { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }
    );
    if (revision.status === 0) {
      const [gitHash, gitDate] = revision.stdout.trim().split(' ');
      hash ||= gitHash;
      date ||= gitDate;
    }
  }

  const plugins = [
    react(),
    {
      name: 'public-origin',
      // Vite treats a canonical href of "/" as a directory during asset resolution.
      transformIndexHtml: (html: string) => html.replaceAll('%PUBLIC_ORIGIN%', publicOrigin)
    },
    VitePWA({
      registerType: 'autoUpdate',
      workbox: {
        navigateFallbackDenylist: [/^\/api\/sync(?:\/|\?|$)/],
        // Languages and faction emblems are cached on demand.
        globPatterns: ['**/*.{js,css,html,woff2,ico,png,svg}'],
        globIgnores: ['**/*.json', '**/faction-emblems/**'],
        runtimeCaching: [
          {
            urlPattern: ({ url, sameOrigin }) =>
              sameOrigin &&
              url.pathname.startsWith(new URL('faction-emblems/', self.location.href).pathname) &&
              url.pathname.endsWith('.svg'),
            method: 'GET',
            handler: 'CacheFirst',
            options: {
              cacheName: 'faction-emblems',
              cacheableResponse: { statuses: [200] }
            }
          }
        ]
      },
      includeAssets: [
        'favicon.ico',
        'muster-icon.svg',
        'apple-touch-icon-180x180.png',
        'mask-icon.svg'
      ],
      manifest: {
        name: 'Muster',
        short_name: 'Muster',
        description:
          'Muster is a free and open-source Warhammer: 40,000 companion app powered by Wahapedia!',
        theme_color: '#0B1017',
        background_color: '#0B1017',
        display: 'standalone',
        scope: './',
        start_url: './',
        icons: [
          {
            src: 'pwa-64x64.png',
            sizes: '64x64',
            type: 'image/png'
          },
          {
            src: 'pwa-192x192.png',
            sizes: '192x192',
            type: 'image/png'
          },
          {
            src: 'pwa-512x512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'any'
          },
          {
            src: 'maskable-icon-512x512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'maskable'
          }
        ],
        shortcuts: [
          {
            name: 'Armies',
            short_name: 'Armies',
            url: './armies',
            icons: [
              {
                src: 'pwa-192x192.png',
                sizes: '192x192',
                type: 'image/png'
              }
            ]
          },
          {
            name: 'Rules',
            short_name: 'Rules',
            url: './factions',
            icons: [
              {
                src: 'pwa-192x192.png',
                sizes: '192x192',
                type: 'image/png'
              }
            ]
          }
        ]
      }
    })
  ];

  return {
    base: getViteBasePath(env.VITE_APP_BASE_PATH),
    resolve: { tsconfigPaths: true },
    plugins,
    define: {
      'import.meta.env.VITE_APP_COMMIT': JSON.stringify(hash || ''),
      'import.meta.env.VITE_APP_COMMIT_DATE': JSON.stringify(date || '')
    }
  };
});
