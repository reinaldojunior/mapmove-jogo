// Parque Ecológico dentro da Meia de Indaiatuba, passo 0: mede no jogo a pista da 21K (x, z, altura a cada metro) e o relevo original em volta.
// Uso (com `npx vite --port 5191 --strictPort`): node scripts/ecologico/na-prova/medir.mjs saida.json
import fs from 'node:fs';
import { createRequire } from 'node:module';
const acha = () => { for (const base of [import.meta.url, '/opt/node22/lib/node_modules/']) try { return createRequire(base)('playwright'); } catch { /* tenta o próximo */ } throw new Error('Playwright não encontrado'); };
const { chromium } = acha(), DE = 19200;
const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist'] });
try {
  const p = await (await b.newContext({ viewport: { width: 400, height: 760 }, hasTouch: true, isMobile: true, serviceWorkers: 'block' })).newPage();
  await p.addInitScript(() => localStorage.setItem('mapmove-prova', '1-meia-maratona-de-indaiatuba-2026-12-13'));
  await p.goto(`http://localhost:${process.env.PORTA || 5191}/?parque=0`, { waitUntil: 'load' }); await p.waitForTimeout(3000);
  if (await p.isVisible('#btnPopupAgoraNao')) await p.click('#btnPopupAgoraNao');
  await p.click('#btnJogar'); await p.waitForTimeout(1000); await p.locator('#provaDistancias button', { hasText: '21K' }).first().click(); await p.click('#btnCorrer'); await p.setViewportSize({ width: 80, height: 160 });
  await p.waitForSelector('#btnLargar', { state: 'visible', timeout: 60000 }); await p.evaluate(() => document.querySelector('#btnLargar').click());
  await p.waitForFunction(() => window.__jogo?.mundo?.() && window.__jogo.pista()?.total > 20000, null, { timeout: 60000, polling: 300 });
  const R = await p.evaluate((DE) => {
    const j = window.__jogo, P = j.pista(), M = j.mundo(), o = [], T = P.total, v = (n, d = 3) => +n.toFixed(d);
    for (let s = DE; s <= T + 60; s++) { const q = P.em(Math.min(s, T)), k = Math.max(0, s - T); o.push([s, v(q.x + Math.sin(q.ang) * k), v(q.z - Math.cos(q.ang) * k), v(q.y)]); }
    const [o0, ox, oz] = [[0, 0], [1000, 0], [0, 1000]].map((q) => M.deDados(...q)), af = { ox: o0[0], oz: o0[1], xx: (ox[0] - o0[0]) / 1000, zx: (ox[1] - o0[1]) / 1000, xz: (oz[0] - o0[0]) / 1000, zz: (oz[1] - o0[1]) / 1000 };
    const c = Math.cos(1.964), s = Math.sin(1.964), jogo = (x, z) => { const X = 2168.5 + c * x - s * z, Z = -2648.558 + s * x + c * z; return [af.ox + af.xx * X + af.xz * Z, af.oz + af.zx * X + af.zz * Z]; };
    const G = { x0: -320, z0: -400, p: 10, nx: 111, nz: 76, h: [] }; for (let i = 0; i < G.nz; i++) for (let k = 0; k < G.nx; k++) G.h.push(v(M.altura(...jogo(G.x0 + k * 10, G.z0 + i * 10)), 2));
    return { total: v(T), af, pista: o, relevo: G };
  }, DE);
  fs.writeFileSync(process.argv[2], JSON.stringify(R)); console.log('total', R.total, 'amostras', R.pista.length);
} finally { await b.close(); }
