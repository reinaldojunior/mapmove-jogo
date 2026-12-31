// Parque Ecológico dentro da Meia de Indaiatuba, conferência: alguma peça do parque entre 0,35 e 4,5 m de altura em cima da rua ou da calçada da prova?
// Uso (com `npx vite --port 5191 --strictPort`): node scripts/ecologico/na-prova/livre.mjs   (~40 s; sai com erro se achar peça a menos de 6,9 m do meio da rua)
import { createRequire } from 'node:module';
import { LIVRE, buracosVistos, pecasNaRua } from '../../inspecao/pecasNaRua.mjs';
const acha = () => { for (const base of [import.meta.url, '/opt/node22/lib/node_modules/']) try { return createRequire(base)('playwright'); } catch { /* tenta o próximo */ } throw new Error('Playwright não encontrado'); };
const b = await acha().chromium.launch({ args: ['--use-gl=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist'] });
try {
  const p = await (await b.newContext({ viewport: { width: 400, height: 760 }, hasTouch: true, isMobile: true, serviceWorkers: 'block' })).newPage();
  await p.addInitScript(() => localStorage.setItem('mapmove-prova', '1-meia-maratona-de-indaiatuba-2026-12-13'));
  await p.goto(`http://localhost:${process.env.PORTA || 5191}/`, { waitUntil: 'load' }); await p.waitForTimeout(3000); if (await p.isVisible('#btnPopupAgoraNao')) await p.click('#btnPopupAgoraNao');
  await p.click('#btnJogar'); await p.waitForTimeout(1000); await p.locator('#provaDistancias button', { hasText: '21K' }).first().click(); await p.click('#btnCorrer'); await p.setViewportSize({ width: 80, height: 160 });
  await p.waitForSelector('#btnLargar', { state: 'visible', timeout: 60000 }); await p.evaluate(() => document.querySelector('#btnLargar').click()); await p.waitForFunction(() => window.__jogo?.parqueFim?.(), null, { timeout: 60000, polling: 300 });
  const R = await p.evaluate(pecasNaRua);
  const buracos = await p.evaluate(buracosVistos); console.log('buraco visto da pista [metro, giro, % da tela]:', JSON.stringify(buracos)); if (buracos.length) process.exitCode = 1;
  const ruim = Object.entries(R).filter(([, c]) => c.d < LIVRE); console.log(Object.keys(R).length ? R : 'nada em cima da rua nem da calçada'); if (ruim.length) { console.log('DEFEITO:', ruim); process.exitCode = 1; }
} finally { await b.close(); }
