// Única opção: marca as prévias da Vercel (VERCEL_ENV=preview) para o jogo não gravar nada na conta/Supabase.
// Em produção (VERCEL_ENV=production) e no computador, a marca é false e o jogo é o de sempre.
// MAPMOVE_PREVIA=1 simula a prévia localmente.
import { defineConfig } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';

const DIA = 24 * 60 * 60;

export default defineConfig({
  // outras páginas: o teste gráfico (/teste-grafico/), a prévia da Rústica nova (/rustica-nova/) e o Parque Taquaral (/taquaral/), separadas do jogo
  build: { rollupOptions: { input: { main: 'index.html', testeGrafico: 'teste-grafico/index.html', rusticaNova: 'rustica-nova/index.html', taquaral: 'taquaral/index.html', ecologico: 'ecologico/index.html', cenario50m: 'cenario-50m/index.html' } } },
  define: {
    __MAPMOVE_PREVIA__: JSON.stringify(process.env.VERCEL_ENV === 'preview' || process.env.MAPMOVE_PREVIA === '1')
  },
  plugins: [
    VitePWA({
      registerType: 'autoUpdate',
      manifest: false, // usa o manifest.webmanifest já existente em public/
      workbox: {
        // sempre a versão mais nova: a página e os dados vêm da internet; o que está guardado no celular só entra
        // sem rede (ou se a rede demorar mais de 4 s). Antes a página vinha do cache e o jogo abria a versão
        // anterior logo depois de uma publicação (e, se o relevo não baixasse, a Rústica caía no cenário antigo)
        globPatterns: ['**/*.{js,css,wasm,webmanifest,woff2}'], // sem .html: a página não sai mais do pré-cache
        // descompactador dos modelos da cidade nova: só baixa quem abre a prova com ela (e aí fica guardado em 'codigo', para jogar offline)
        globIgnores: ['**/node_modules/**/*', '**/meshopt_decoder*', '**/taquaral*', '**/ecologico*', '**/quarteirao*', '**/pedalinhos*', '**/ciaei*', '**/aeromodelo*', '**/cenario50m*'], // o parque do Taquaral: ninguém baixa sem abrir
        navigateFallback: null,
        cleanupOutdatedCaches: true,
        runtimeCaching: [
          {
            // a página (index.html, teste gráfico, prévia da Rústica): da internet; guardada só para jogar offline
            urlPattern: ({ request }) => request.mode === 'navigate',
            handler: 'NetworkFirst',
            options: { cacheName: 'paginas', networkTimeoutSeconds: 4, cacheableResponse: { statuses: [200] } },
          },
          {
            // código com hash no nome (nunca muda): a página nova pode chamar antes do service worker novo assumir
            urlPattern: /\/assets\//,
            handler: 'CacheFirst',
            options: { cacheName: 'codigo', expiration: { maxEntries: 120, maxAgeSeconds: 60 * DIA }, cacheableResponse: { statuses: [200] } },
          },
          {
            // dados de prova: provas próprias do jogo (locais: Interlagos e Corrida da Virada), OSM, percursos, ruas e o relevo/satélite do Mundo Real (todos os arquivos, até o
            // dados.json e o relevo.bin, que antes não ficavam guardados): sempre a versão mais nova
            urlPattern: /\/(locais|osm|percursos|ruas|mundo|rustica-nova|urbano|cidade)\/.+\.(json|bin|glb|png|jpg|webp)$/,
            handler: 'NetworkFirst',
            options: {
              cacheName: 'dados-prova', networkTimeoutSeconds: 4,
              expiration: { maxEntries: 150, maxAgeSeconds: 30 * DIA },
              cacheableResponse: { statuses: [200] },
            },
          },
          {
            // modelos 3D e decoder Draco (pesados): abre o que está guardado e já busca o novo para a próxima vez
            urlPattern: /\/(modelos|draco)\//,
            handler: 'StaleWhileRevalidate',
            options: {
              cacheName: 'assets-binarios',
              expiration: { maxEntries: 200, maxAgeSeconds: 30 * DIA },
              cacheableResponse: { statuses: [0, 200] },
            },
          },
          {
            // sons
            urlPattern: /\/som\//,
            handler: 'StaleWhileRevalidate',
            options: {
              cacheName: 'sons',
              expiration: { maxEntries: 40, maxAgeSeconds: 30 * DIA },
              cacheableResponse: { statuses: [0, 200] },
            },
          },
          {
            // imagens, ícones e UI
            urlPattern: /\/(ui|icones)\/|\.(?:png|jpg|jpeg|webp|svg|ico)$/,
            handler: 'StaleWhileRevalidate',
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
