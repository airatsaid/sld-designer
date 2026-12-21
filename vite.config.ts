import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig(({ command, mode }) => {
  const base = command === 'serve'
    ? '/'
    : mode === 'preview'
      ? '/sld-designer/preview/'
      : '/sld-designer/';

  return {
    base,
    plugins: [
      react(),
      VitePWA({
        registerType: 'autoUpdate',
        includeAssets: ['favicon.svg'],
        manifest: {
          name: 'SLD Designer — Preview',
          short_name: 'SLD Designer',
          description: 'Предварительная версия редактора однолинейных электрических схем',
          theme_color: '#111827',
          background_color: '#f3f4f6',
          display: 'standalone',
          start_url: base,
          scope: base,
          lang: 'ru',
          icons: [
            { src: 'icons/pwa-192.svg', sizes: '192x192', type: 'image/svg+xml', purpose: 'any' },
            { src: 'icons/pwa-512.svg', sizes: '512x512', type: 'image/svg+xml', purpose: 'any' }
          ]
        },
        workbox: { globPatterns: ['**/*.{js,css,html,svg,woff2}'] }
      })
    ],
    test: { environment: 'node', include: ['src/**/*.test.ts'] }
  };
});
