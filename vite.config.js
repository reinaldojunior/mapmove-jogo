// Única opção: marca as prévias da Vercel (VERCEL_ENV=preview) para o jogo não gravar nada na conta/Supabase.
// Em produção (VERCEL_ENV=production) e no computador, a marca é false e o jogo é o de sempre.
// MAPMOVE_PREVIA=1 simula a prévia localmente.
import { defineConfig } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';

const DIA = 24 * 60 * 60;

export default defineConfig({
  // outras páginas: o teste gráfico (/teste-grafico/) e a prévia da Rústica nova (/rustica-nova/), separadas do jogo
  build: { rollupOptions: { input: { main: 'index.html', testeGrafico: 'teste-grafico/index.html', rusticaNova: 'rustica-nova/index.html' } } },
  define: {
    __MAPMOVE_PREVIA__: JSON.stringify(process.env.VERCEL_ENV === 'preview' || process.env.MAPMOVE_PREVIA === '1')
  },
  plugins: [
    VitePWA({
      registerType: 'autoUpdate',
      manifest: false, // usa o manifest.webmanifest já existente em public/
      workbox: {
        globPatterns: ['**/*.{js,css,html,wasm,webmanifest,woff2}'],
        navigateFallback: 'index.html',
        navigateFallbackDenylist: [/^\/teste-grafico/, /^\/rustica-nova/],
        cleanupOutdatedCaches: true,
        runtimeCaching: [
          {
            // modelos 3D e decoder Draco — raramente mudam
            urlPattern: /\/(modelos|draco)\//,
            handler: 'CacheFirst',
            options: {
              cacheName: 'assets-binarios',
              expiration: { maxEntries: 100, maxAgeSeconds: 30 * DIA },
              cacheableResponse: { statuses: [0, 200] },
            },
          },
          {
            // sons — raramente mudam
            urlPattern: /\/som\//,
            handler: 'CacheFirst',
            options: {
              cacheName: 'sons',
              expiration: { maxEntries: 20, maxAgeSeconds: 30 * DIA },
              cacheableResponse: { statuses: [0, 200] },
            },
          },
          {
            // dados de prova: OSM, percursos, ruas — podem mudar com novas provas (7 dias)
            urlPattern: /\/(osm|percursos|ruas)\//,
            handler: 'CacheFirst',
            options: {
              cacheName: 'dados-prova',
              expiration: { maxEntries: 100, maxAgeSeconds: 7 * DIA },
              cacheableResponse: { statuses: [0, 200] },
            },
          },
          {
            // imagens, ícones e UI
            urlPattern: /\/(ui|icones)\/|\.(?:png|jpg|jpeg|webp|svg|ico)$/,
            handler: 'CacheFirst',
            options: {
              cacheName: 'imagens',
              expiration: { maxEntries: 150, maxAgeSeconds: 30 * DIA },
              cacheableResponse: { statuses: [0, 200] },
            },
          },
        ],
      },
    }),
  ],
});
