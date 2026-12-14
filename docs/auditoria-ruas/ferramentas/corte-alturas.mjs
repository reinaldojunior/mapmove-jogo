// corte de alturas ao longo de uma linha (coordenadas do jogo): para cada ponto, todas as superfícies urbanas que o
// raio vertical atravessa (material@altura), o chão e a pista; para documentar viaduto e aterro (Etapa 5)
// uso: node corte-alturas.mjs 'urbano=1&malha=unificada' x0,z0 x1,z1 metroDaProva saida.json [passo]
import { createRequire } from 'node:module'; import fs from 'fs';
const { chromium, devices } = createRequire(import.meta.url)('playwright');
const [, , Q, A, B, S0, saida, PASSO = '1'] = process.argv;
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
const r = await p.evaluate(([a, b, S0, passo]) => {
  const J = window.__jogo, D = window.__dbg, m = J.mundo(), T = D.THREE, cena = D.cena(), q = J.pista().em(S0), pista = J.pista();
  J.urbano()?.atualizar(q.x, q.z, 1e12, true); m.atualizar(q.x, q.z, 0, true); cena.updateMatrixWorld(true);
  const urb = cena.getObjectByName('construcoesUrbanas'), ray = new T.Raycaster(), L = Math.hypot(b[0] - a[0], b[1] - a[1]), out = [];
  for (let t = 0; t <= L; t += passo) {
    const x = a[0] + (b[0] - a[0]) * t / L, z = a[1] + (b[1] - a[1]) * t / L;
    ray.set(new T.Vector3(x, 400, z), new T.Vector3(0, -1, 0));
    const hs = ray.intersectObject(urb, true).filter((h) => !h.object.isInstancedMesh).map((h) => [h.object.material.name.replace('urbano-', ''), +h.point.y.toFixed(2)]);
    const pp = pista.pertoDe(x, z, 12);
    out.push({ t: +t.toFixed(1), x: +x.toFixed(1), z: +z.toFixed(1), chao: +(m.alturaMalha ? m.alturaMalha(x, z) : m.altura(x, z)).toFixed(2), pista: pp && pp.dist < 4 ? +pista.em(pp.s).y.toFixed(2) : null, urbano: hs });
  }
  return out;
}, [A.split(',').map(Number), B.split(',').map(Number), +S0, +PASSO]);
fs.writeFileSync(saida, JSON.stringify(r)); console.log(r.length, 'pontos');
await b.close();
