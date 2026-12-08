import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { VitePWA } from 'vite-plugin-pwa';

const isGitHubPages = process.env.GITHUB_PAGES === 'true';
const base = isGitHubPages ? '/alicafe-tenaga-lagenda-3d/' : '/';

export default defineConfig({
  base,
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: [
        'icons/icon-192.png',
        'icons/icon-512.png',
        'icons/apple-touch-icon.png',
        'assets/packshots/alicafe-logo.png',
        'assets/packshots/alicafe-sachet.png',
        'assets/packshots/alicafe-pack-18s.png',
        'assets/packshots/alicafe-can-250ml.png',
        'assets/packshots/remy-kv.png',
      ],
      manifest: {
        name: 'Alicafé: Tenaga Lagenda 3D',
        short_name: 'Tenaga Lagenda',
        description:
          'Neo-Malaysia 3D endless runner & action game starring Datuk Remy Ishak. Bangkitkan Tenaga Lagenda!',
        theme_color: '#120821',
        background_color: '#120821',
        display: 'standalone',
        orientation: 'portrait-primary',
        start_url: base,
        scope: base,
        icons: [
          {
            src: 'icons/icon-192.png',
            sizes: '192x192',
            type: 'image/png',
            purpose: 'any maskable',
          },
          {
            src: 'icons/icon-512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'any maskable',
          },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,png,svg,ico,woff2}'],
        maximumFileSizeToCacheInBytes: 5 * 1024 * 1024,
      },
    }),
  ],
  server: {
    port: 5173,
    host: true,
  },
  build: {
    target: 'es2020',
    chunkSizeWarningLimit: 1200,
  },
});
