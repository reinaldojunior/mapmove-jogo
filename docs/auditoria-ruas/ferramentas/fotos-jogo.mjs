// fotos na câmera do jogo (celular, Pixel 7) em vários metros da prova da 6K de Indaiatuba, para comparar antes e depois
// uso: node fotos-jogo.mjs prefixo 'urbano=1[&malha=unificada]' metro1,metro2,... [distância, padrão 6K] (uma foto por metro: prefixo-<metro>.png, mesma sessão)
import { createRequire } from 'node:module';
const { chromium, devices } = createRequire(import.meta.url)('playwright');
const [, , prefixo, Q = 'urbano=1', LISTA = '3880', DIST = '6K'] = process.argv;
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const p = await (await b.newContext({ ...devices['Pixel 7'] })).newPage();
await p.addInitScript(() => localStorage.setItem('mapmove-prova', '1-meia-maratona-de-indaiatuba-2026-12-13'));
await p.goto('http://localhost:5191/?' + Q); await p.waitForTimeout(4000);
if (await p.isVisible('#btnPopupAgoraNao')) await p.click('#btnPopupAgoraNao');
await p.click('#btnJogar'); await p.waitForTimeout(1200);
await p.locator('#provaDistancias button', { hasText: DIST }).first().click(); await p.click('#btnCorrer');
await p.waitForSelector('#btnLargar', { state: 'visible', timeout: 600000 }); await p.click('#btnLargar');
await p.waitForFunction(() => window.__jogo.estado.modo === 'jogando', null, { timeout: 600000 });
await p.waitForTimeout(2000);
for (const S of LISTA.split(',')) {
  await p.evaluate((a) => {
    const J = window.__jogo, s = J.estado, q = J.pista().em(a);
    Object.assign(s, { s: a, sMax: a, x: q.x, z: q.z, ang: q.ang, d: 0, parado: 0 }); s.v = 0.01; s.paceBase = 99999;
    J.mundo()?.atualizar(q.x, q.z, 0, true); J.urbano?.()?.atualizar(q.x, q.z, 1e12, true);
  }, +S);
  await p.waitForTimeout(5000);
  await p.screenshot({ path: `${prefixo}-${S}.png` });
}
await b.close();
