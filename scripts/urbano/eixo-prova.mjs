// Eixo de uma distância da prova nas coordenadas dos dados (as do percurso.json), para o gerador da malha unificada
// saber que área cobrir. Lê do jogo de verdade (servidor de dev rodando: npx vite --port 5191 --strictPort).
// uso: node scripts/urbano/eixo-prova.mjs <slug> <distância, ex. 6K> saida.json
import { createRequire } from 'node:module';
import fs from 'node:fs';
const { chromium, devices } = createRequire(import.meta.url)('playwright');
const [, , slug, DIST, saida] = process.argv;
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const p = await (await b.newContext({ ...devices['Pixel 7'] })).newPage();
await p.addInitScript((s) => localStorage.setItem('mapmove-prova', s), slug);
await p.goto(`http://localhost:${process.env.PORTA || 5191}/?urbano=1`); await p.waitForTimeout(4000);
if (await p.isVisible('#btnPopupAgoraNao')) await p.click('#btnPopupAgoraNao');
await p.click('#btnJogar'); await p.waitForTimeout(1200);
await p.locator('#provaDistancias button', { hasText: DIST }).first().click(); await p.click('#btnCorrer'); await p.setViewportSize({ width: 120, height: 240 });
await p.waitForSelector('#btnLargar', { state: 'visible', timeout: 600000 }); await p.evaluate(() => document.querySelector('#btnLargar').click());
await p.waitForFunction(() => window.__jogo.estado.modo === 'jogando', null, { timeout: 600000 });
const r = await p.evaluate(() => {
  const J = window.__jogo, m = J.mundo(), pista = J.pista();
  // jogo = deDados(dados) é afim: inverte pelos três pontos
  const [ox, oz] = m.deDados(0, 0), [ax, az] = m.deDados(1, 0), [bx, bz] = m.deDados(0, 1);
  const a = ax - ox, c = az - oz, bb = bx - ox, d = bz - oz, det = a * d - bb * c;
  const paraDados = (x, z) => { const u = x - ox, w = z - oz; return [(d * u - bb * w) / det, (-c * u + a * w) / det]; };
  const pts = []; for (let s = 0; s <= pista.total; s += 5) { const q = pista.em(Math.min(s, pista.total)); pts.push(paraDados(q.x, q.z).map((v) => +v.toFixed(2))); }
  return { total: pista.total, pts, afim: [[ox, oz], [ax, az], [bx, bz]] };
});
fs.writeFileSync(saida, JSON.stringify({ slug, distancia: DIST, total: +r.total.toFixed(1), passo: 5, afim: r.afim, eixo: r.pts }));
console.log(saida, r.pts.length, 'pontos', r.total.toFixed(0), 'm');
await b.close();
