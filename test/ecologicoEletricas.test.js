import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, statSync } from 'node:fs';
import { CAMINHO_E, RUAS_E, MAO, QUANTAS, conduzir } from '../ecologico/eletricas.js';
import { eletricaDaCiclovia, RAIO_E } from '../ecologico/eletrica-modelo.js';
import { passouDoLimite } from '../ecologico/limite.js';
import { trilha, ponto } from '../taquaral/trilhas.js';

const t = trilha({ p: CAMINHO_E(), fechado: false }), R = RUAS_E().map((p, i) => trilha({ p, fechado: !i })), LONGE = { x: 1e4, z: 1e4 }, em = (s, f) => { const [x, z] = ponto(t, s, f); return { x, z }; }; let id = 0;
const nova = (s, sen, v, rua) => { const T = rua || t, mao = rua ? 1.1 : MAO, [x, z, dx, dz] = ponto(T, s, mao * sen); return { i: id++, t: T, rua: !!rua, mao, lado: mao, raio: 0.2, s, sen, x, z, ang: Math.atan2(dx * sen, dz * sen), v, vmax: v, tomba: 0, roda: 0 }; };
function roda(L, j, segundos, vigia) { let perto = 99, dele = 99; for (let k = 0; k < segundos * 60; k++) { for (const o of L) conduzir(o, o.t, 1 / 60, L.filter((q) => q !== o), j); L.forEach((o, i) => { dele = Math.min(dele, Math.hypot(o.x - j.x, o.z - j.z)); for (const q of L.slice(i + 1)) perto = Math.min(perto, Math.hypot(q.x - o.x, q.z - o.z)); vigia?.(o); }); } return { perto, dele }; }
const doMeio = (q) => { let d = 9; for (let k = Math.round(q.s) - 4; k <= Math.round(q.s) + 4; k++) { const [x, z] = ponto(q.t, k); d = Math.min(d, Math.hypot(x - q.x, z - q.z)); } return d; };

test('elétricas: percorrem a ciclovia inteira, dentro da faixa de 3,9 m, nos dois sentidos, mais rápido que as bicicletas', () => {
  assert.ok(t.L > 1300); for (const [s, sen] of [[5, 1], [t.L - 5, -1]]) { const o = nova(s, sen, 6.8); let fora = 0; roda([o], LONGE, 185, (q) => { fora = Math.max(fora, doMeio(q)); }); assert.ok(fora < 1.75, `${fora} m do meio`); assert.ok(Math.abs(o.s - s) > 1150, `andou ${o.s - s}`); }
  assert.match(readFileSync(new URL('../ecologico/eletricas.js', import.meta.url), 'utf8'), /clipe: '_eletrica', v: \[6\.4, /); // a bicicleta mais rápida do parque anda a 5,2 m/s
});
test('elétricas: ninguém encosta em ninguém, nem em quem joga, e ninguém fica preso', () => {
  assert.ok(roda([nova(300, 1, 7.4), nova(320, 1, 3.8)], LONGE, 40).perto > 1.4, 'ultrapassa a bicicleta');
  assert.ok(roda([nova(300, 1, 7.4), nova(320, 1, 3.8), nova(380, -1, 4.5), nova(420, -1, 7)], LONGE, 40).perto > 1.4, 'espera quem vem');
  for (const f of [0.95, 0.5, 0.2, 0, -0.3, -0.95]) { const o = nova(300, 1, 7.4), { dele } = roda([o], em(340, f), 30); assert.ok(dele > 0.95, `parado a ${f}: ${dele}`); assert.ok(o.s > 380, `parado a ${f}: ficou presa em ${o.s}`); }
});
test('scooters da rua: volta fechada em torno do lago, na faixa, sem bater no cruzamento e sempre fora de onde se anda a pé', () => {
  assert.ok(R[0].L > 1900 && R[0].fechado); const o = nova(10, 1, 11.2, R[0]); let fora = 0; roda([o], LONGE, 215, (q) => { fora = Math.max(fora, doMeio(q)); }); assert.ok(o.s > R[0].L, `deu a volta: ${o.s}`); assert.ok(fora < 2.2, `${fora}`);
  let cruza = 0, m = 1e9; for (let s = 0; s < R[0].L; s++) { const [x, z] = ponto(R[0], s), d = Math.hypot(x + 74.6, z - 83); if (d < m) { m = d; cruza = s; } } for (const d of [0, 6, 12, 20, 30]) { const { perto } = roda([nova(cruza - 38, 1, 11, R[0]), nova(5 + d, 1, 10.4, R[1])], LONGE, 22); assert.ok(perto > 3, `${d}: ${perto}`); }
  for (const T of R) for (let s = 0; s < T.L - 1; s += 2) { const [x, z] = ponto(T, s, 1.1); assert.ok(passouDoLimite(x, z), `quem joga alcança a pista em ${x.toFixed(0)}, ${z.toFixed(0)}`); }
});
test('elétrica: modelo leve feito no código, rodas à parte e em pé no chão; scooter com as rodas à parte; poses de quem pilota', () => {
  const m = eletricaDaCiclovia(0), tri = (g) => g.attributes.position.count / 3; assert.ok(tri(m.perto) < 13000 && tri(m.longe) < 2600, `${tri(m.perto)} ${tri(m.longe)}`); m.rodaF.computeBoundingBox(); assert.ok(Math.abs(m.rodaF.boundingBox.min.y + RAIO_E) < 0.004); m.longe.computeBoundingBox(); const b = m.longe.boundingBox; assert.ok(b.max.y < 1.1 && b.max.z - b.min.z < 1.6 && b.min.y > -0.004); assert.deepEqual(QUANTAS, { ciclovia: [6, 4, 2], rua: [4, 3, 1] });
  const u = new URL('../public/modelos/motos-parque/eletrica.glb', import.meta.url), d = readFileSync(u), j = JSON.parse(d.subarray(20, 20 + d.readUInt32LE(12)).toString()); assert.ok(statSync(u).size < 480e3); assert.deepEqual(j.nodes.map((n) => n.name), ['perto', 'longe', 'rodaF', 'rodaT']);
  const p = JSON.parse(readFileSync(new URL('../public/ecologico/orquestra.json', import.meta.url))); for (const n of ['m_pilota', 'f_pilota', 'm_eletrica', 'f_eletrica']) assert.equal(p[n]?.n, 61, n);
});
