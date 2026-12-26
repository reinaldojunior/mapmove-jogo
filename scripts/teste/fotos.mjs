// fotos na câmera do jogo: PORTA=5191 node fotos.mjs <slug> <distância> <s1> <s2> ... (salva ru-<s>.png na pasta atual)
import { createRequire } from 'node:module';
const { chromium, devices } = createRequire(import.meta.url)('playwright');
const [, , slug, dist = '', ...pontos] = process.argv;
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const ctx = await b.newContext({ ...devices['Pixel 7'] });
const p = await ctx.newPage();
p.on('pageerror', (e) => console.log('[err]', e.message));
p.on('console', (m) => { if (m.type() === 'error') console.log('[pg]', m.text().slice(0, 200)); });
await p.addInitScript((s) => localStorage.setItem('mapmove-prova', s), slug);
await p.goto(`http://localhost:${process.env.PORTA || 5191}/`, { waitUntil: 'load' });
await p.waitForTimeout(4000);
if (await p.isVisible('#btnPopupAgoraNao')) await p.click('#btnPopupAgoraNao');
await p.click('#btnJogar'); await p.waitForTimeout(1500);
await p.screenshot({ path: `ru-menu.png` });
console.log('distancias', await p.evaluate(() => [...document.querySelectorAll('#provaDistancias button')].map((b) => b.dataset.rotulo)));
if (dist) await p.locator('#provaDistancias button', { hasText: dist }).first().click();
await p.click('#btnCorrer');
await p.waitForSelector('#btnLargar', { state: 'visible', timeout: 90000 });
await p.click('#btnLargar');
await p.waitForFunction(() => window.__jogo.estado.modo === 'jogando', null, { timeout: 90000 });
await p.waitForTimeout(3000);
console.log('total', await p.evaluate(() => window.__jogo.pista().total));
for (const a of pontos) {
  await p.evaluate((a) => {
    const J = window.__jogo, s = J.estado, q = J.pista().em(a);
    Object.assign(s, { s: a, sMax: a, x: q.x, z: q.z, ang: q.ang, d: 0, parado: 0 });
    s.v = 0.01; s.paceBase = 99999;
  }, Number(a));
  await p.waitForTimeout(2500);
  await p.screenshot({ path: `ru-${a}.png` });
}
await b.close();
