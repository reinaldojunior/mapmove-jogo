// Largada do treino e da corrida livre no jogo de verdade: node scripts/inspecao/largada.mjs   (com `npx vite --port 5191 --strictPort`; outra porta em PORTA)
// Existe porque em 12/2026 o treino parou de largar no jogo publicado: a escolha da torcida nova (`mundoVivo`) quebrava
// quando a largada não era de uma prova, e os testes só largavam em provas.
import { createRequire } from 'node:module'; const { chromium } = createRequire(import.meta.url)('playwright');

const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const p = await (await b.newContext({ viewport: { width: 200, height: 400 }, serviceWorkers: 'block' })).newPage(), erros = [];
p.on('pageerror', (e) => erros.push((e.stack || e.message).slice(0, 400)));
let modo = '?';
try {
  await p.goto(`http://localhost:${process.env.PORTA || 5191}/`, { waitUntil: 'load' });
  await p.waitForFunction(() => window.__jogo?.estado, null, { timeout: 30000 });
  await p.evaluate(() => document.querySelector('#btnPopupAgoraNao')?.click());
  await p.evaluate(() => document.querySelector('#btnTreino').click());
  await p.waitForSelector('#btnLargar', { state: 'visible', timeout: 30000 });
  await p.evaluate(() => document.querySelector('#btnLargar').click());
  // para de esperar assim que der erro: sem isso o defeito só aparecia como demora
  for (let k = 0; k < 80 && !erros.length && modo !== 'jogando'; k++) { await p.waitForTimeout(500); modo = await p.evaluate(() => window.__jogo.estado.modo); }
} catch (e) { erros.push(e.message.slice(0, 300)); }
await b.close();
const ok = modo === 'jogando' && !erros.length;
console.log(ok ? 'treino: largou' : `treino: NÃO largou (modo ${modo})\n${erros.join('\n')}`);
process.exit(ok ? 0 : 1);
