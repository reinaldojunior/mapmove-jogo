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
test('arquibancada: blocos nas fileiras; corredores, passagens e largo da frente livres', () => {
  const meio = (k) => -0.415 + 0.241 * (k + 0.5), corredor = (k) => -0.415 + 0.241 * k;
  for (let k = 0; k < 5; k++) for (const [r, n, passo] of [[32.35, 10, 0.98], [43.9, 10, 0.98], [54.9, 7, 0.98]]) for (let i = 0; i < n; i++) assert.ok(pisoPlateia(...p(r + i * passo, meio(k))) > 0.35, `setor ${k} raio ${r + i * passo}`); // cinco setores iguais, três lances
  for (let k = 1; k < 5; k++) for (let r = 32; r < 64; r += 0.5) assert.equal(pisoPlateia(...p(r, corredor(k))), null);
  for (let a = -0.4; a < 0.78; a += 0.05) for (const r of [31, 42.35, 53.8, 65]) assert.equal(pisoPlateia(...p(r, a)), null);
  for (let a = -0.4; a < 0.78; a += 0.05) assert.ok(noPoligono(...p(60, a), CHAO)); assert.ok(pisoPlateia(...p(60.78, 0.18)) > pisoPlateia(...p(32.35, 0.18)) + 2);
});
test('quem passeia cruza a arquibancada pela passagem, sem pisar nos blocos', () => {
  const o = { t: { surface: 'concrete' }, p: [[-57, -109], [-46, -115], [-34, -119], [-21, -119], [-10, -116]] }; ajustarPassagem([o]);
  assert.equal(o.p.length, 15); for (const [x, z] of o.p) assert.equal(pisoPlateia(x, z), null);
});
