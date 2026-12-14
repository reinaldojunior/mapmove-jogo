// sonda de superfícies: em cada (s, d) da prova, as 3 primeiras superfícies de cima para baixo e a altura em relação à pista
// uso: node sonda-superficies.mjs "urbano=1&malha=unificada" s0 s1 lado   (d de -10 a 10 m; além do fim da pista segue reto)
import { createRequire } from 'node:module';
const { chromium, devices } = createRequire('/opt/node22/lib/node_modules/')('playwright');
const [, , Q, S0, S1, LADO] = process.argv;
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const p = await (await b.newContext({ ...devices['Pixel 7'] })).newPage();
await p.addInitScript(() => localStorage.setItem('mapmove-prova', '1-meia-maratona-de-indaiatuba-2026-12-13'));
await p.goto('http://localhost:5191/?' + Q); await p.waitForTimeout(4000);
if (await p.isVisible('#btnPopupAgoraNao')) await p.click('#btnPopupAgoraNao');
await p.click('#btnJogar'); await p.waitForTimeout(1200);
await p.locator('#provaDistancias button', { hasText: '6K' }).first().click(); await p.click('#btnCorrer');
await p.waitForSelector('#btnLargar', { state: 'visible', timeout: 600000 }); await p.click('#btnLargar');
await p.waitForFunction(() => window.__jogo.estado.modo === 'jogando', null, { timeout: 600000 });
await p.waitForTimeout(2000);
const r = await p.evaluate(([s0, s1, lado]) => {
  const J = window.__jogo, D = window.__dbg, T = D.THREE, pista = J.pista(), cena = D.cena();
  const q0 = pista.em((s0 + s1) / 2); J.urbano()?.atualizar(q0.x, q0.z, 1e12, true);
  cena.updateMatrixWorld(true);
  const ray = new T.Raycaster(), out = [];
  for (let s = s0; s <= s1; s += 2) for (let d = -10; d <= 10; d += 1) {
    const T0 = pista.total - 0.01, qe = pista.em(Math.min(s, T0)), ex = Math.max(0, s - T0), q = { x: qe.x + Math.sin(qe.ang) * ex, z: qe.z - Math.cos(qe.ang) * ex, y: qe.y, ang: qe.ang }, x = q.x + Math.cos(q.ang) * d * lado, z = q.z + Math.sin(q.ang) * d * lado;
    ray.set(new T.Vector3(x, q.y + 20, z), new T.Vector3(0, -1, 0));
    const h = ray.intersectObjects(cena.children, true).filter((h) => h.object.isMesh && !h.object.isInstancedMesh).slice(0, 3)
      .map((h) => `${(h.object.material.name || h.object.name || h.object.material.color?.getHexString())}@${(h.point.y - q.y).toFixed(3)}`);
    out.push(`${s} ${d.toFixed(1)} ${h.join(' | ')}`);
  }
  return out;
}, [+S0, +S1, +LADO]);
console.log(r.join('\n'));
await b.close();
