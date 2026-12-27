// Concha Acústica do Taquaral: palco, paredes que não se atravessam, fileiras de blocos e corredores livres
import test from 'node:test'; import assert from 'node:assert/strict';
import { pisoConcha, pisoPlateia, noMundo, PAREDE, CHAO, ajustarPassagem } from '../taquaral/concha.js';
import { noPoligono, PLATEIA } from '../taquaral/mundo.js';
const p = (r, a) => [PLATEIA.x - Math.sin(a) * r, PLATEIA.z - Math.cos(a) * r];
test('palco e degraus: sobem de 17 em 17 cm até 1,05 m', () => {
  assert.equal(pisoConcha(0, 0.5), 1.05); assert.equal(pisoConcha(0, 14), null);
  let y = 0; for (let f = 11; f > 0; f -= 0.1) { const h = pisoConcha(0, f) ?? 0; assert.ok(h >= y - 1e-9 && h - y < 0.55); y = h; }
});
test('casca: fechada atrás e dos lados, aberta para a plateia', () => {
  for (let i = 1; i < 12; i++) { const a = Math.PI * i / 12, [x, z] = noMundo(Math.cos(a) * 13, -Math.sin(a) * 7.6); assert.ok(noPoligono(x, z, PAREDE)); }
  for (const [l, f] of [[0, 2], [0, -4], [9, 1], [-9, 1]]) assert.ok(!noPoligono(...noMundo(l, f), PAREDE));
});
test('arquibancada: blocos nas fileiras; corredores, passagem do meio e largo da frente livres', () => {
  assert.ok(pisoPlateia(...p(23.78, 0.18)) > 0.4); assert.ok(pisoPlateia(...p(38.2, 0.18)) > 1.5);
  for (const r of [22, 26, 30]) { assert.equal(pisoPlateia(...p(r, 0.008 + 0.028 * (r - 21) / 24)), null); }
  for (let a = -0.4; a < 0.8; a += 0.05) assert.equal(pisoPlateia(...p(31.5, a)), null);
  assert.equal(pisoPlateia(...p(17, 0.2)), null); for (const a of [-0.4, 0, 0.4, 0.8]) assert.ok(noPoligono(...p(45, a), CHAO));
});
test('quem passeia cruza a arquibancada pela passagem, sem pisar nos blocos', () => {
  const o = { t: { surface: 'concrete' }, p: [[-57, -109], [-46, -115], [-34, -119], [-21, -119], [-10, -116]] }; ajustarPassagem([o]);
  assert.equal(o.p.length, 15); for (const [x, z] of o.p) assert.equal(pisoPlateia(x, z), null);
});
