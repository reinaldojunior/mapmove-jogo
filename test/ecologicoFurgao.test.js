import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, statSync } from 'node:fs';
import * as THREE from 'three';
import { CACHORRA, CARROS_ALCA, CASAL, FURGAO, MESINHA, MOTORHOMES, TOCOS_ALCA, noFurgao, noLoteN } from '../ecologico/alca-lugares.js';
import { COLCHAO, CONFORTO, COZINHEIRO, PORTAS, TABUA, giraPorta } from '../ecologico/furgao.js';
import { BOCA, CABO, OMBRO, PANELA, PRATO, comer, cozinha } from '../ecologico/orquestra-poses.js';

test('furgão: parado no asfalto, sem encostar em carro nem motorhome, com arquivo leve', () => {
  const f = new URL('../public/modelos/motorhomes/furgao.glb', import.meta.url); assert.ok(existsSync(f) && statSync(f).size < 400e3); assert.ok(noLoteN(...noFurgao(...COZINHEIRO)), 'quem cozinha pisa no asfalto');
  const L = [-2.6, -1.2, 0, 1.2].map((w) => noFurgao(0, w)), M = MOTORHOMES.flatMap(([x, z, a, , c]) => [-1, 0, 1].map((k) => k * (c / 2 - 1.2)).map((d) => [x + d * Math.cos(a), z - d * Math.sin(a)]));
  for (const [x, z] of L) { for (const [u, v] of M) assert.ok(Math.hypot(x - u, z - v) > 3, 'motorhome'); for (const [u, v] of CARROS_ALCA) assert.ok(Math.hypot(x - u, z - v) > 3.2, 'carro'); assert.ok(TOCOS_ALCA.some(([u, v, r]) => Math.hypot(x - u, z - v) < r + 0.6), 'não se atravessa'); }
});
test('furgão: portas abertas para fora, longe de quem cozinha', () => {
  for (const [s, a] of PORTAS) { const p = new THREE.Vector3(0, 1.1, -2.1).applyMatrix4(giraPorta(s, a)); assert.ok(p.z < -2.4 && p.x * s > 0.7, 'porta ' + s); assert.ok(Math.abs(p.x - COZINHEIRO[0]) > 0.4, 'porta em cima de quem cozinha'); }
});
test('furgão: colchão onde cabe uma pessoa, compartimento embaixo e janta na tábua', () => {
  const [y0, y1, z0, z1] = COLCHAO; assert.ok(z1 - z0 > 1.8 && y1 > y0); assert.ok(CONFORTO[1] < y0 && CONFORTO[1] - CONFORTO[0] > 0.25); assert.ok(TABUA < y1 && TABUA > y0);
  assert.ok(COZINHEIRO[1] + PANELA[2] > -2.45 && PANELA[1] > TABUA + 0.08, 'a panela fica em cima do fogareiro'); assert.ok(CABO[2] < 0, 'o cabo aponta para quem cozinha');
  for (const g of ['m', 'f']) for (let t = 0; t < 6.3; t += 0.2) { const q = cozinha(g, t); assert.ok(Math.hypot(q.ponta[0] - PANELA[0], q.ponta[2] - PANELA[2]) < 0.1, 'a colher não sai da panela'); }
  const j = JSON.parse(readFileSync(new URL('../public/ecologico/orquestra.json', import.meta.url))); assert.ok(j.m_cozinha?.n === 46 && j.f_cozinha?.n === 46);
});
test('furgão: traseira virada para o lago e cadeiras na grama, viradas para o carro, com mesinha e cachorra', () => {
  const [x, z] = noFurgao(0, 0), [u, v] = noFurgao(0, -1); assert.ok(v - z > 0.95 && Math.abs(u - x) < 0.2, 'a traseira olha para o sul, onde fica o lago');
  const L = CASAL.map(([a, b]) => noFurgao(a, b)); for (const [a, b] of [...L, noFurgao(...MESINHA), noFurgao(...CACHORRA)]) assert.ok(!noLoteN(a, b), 'na grama, fora do asfalto'); assert.ok(noLoteN(...noFurgao(0.8, -2.1)) && noLoteN(...noFurgao(-0.8, -2.1)), 'o carro fica no asfalto'); for (const [a, b, vira] of CASAL) { assert.ok(Math.abs(vira) < 0.5 && b < -4, 'olha para a traseira do carro'); assert.ok(Math.abs(a - MESINHA[0]) > 0.75, 'a mesinha cabe entre as cadeiras'); assert.ok(Math.hypot(a - CACHORRA[0], b - CACHORRA[1]) > 1.1, 'ninguém pisa na cachorra'); } assert.ok(Math.hypot(L[0][0] - L[1][0], L[0][1] - L[1][1]) > 0.95); for (const [a, b] of CASAL) assert.ok(Math.hypot(a - COZINHEIRO[0], b - COZINHEIRO[1]) > 1.2 && b < -3.6, 'longe das portas');
  for (const g of ['m', 'f']) { const boca = [0, OMBRO[g] + BOCA[g][1], BOCA[g][2]], P = Array.from({ length: 76 }, (_, k) => comer(g, k / 75 * 6.28318).ponta), d = (p, q) => Math.hypot(...p.map((w, i) => w - q[i])); assert.ok(Math.min(...P.map((p) => d(p, boca))) < 0.04, 'chega na boca'); assert.ok(Math.min(...P.map((p) => d(p, PRATO))) < 0.05, 'chega no prato'); assert.ok(d(P[0], P[75]) < 0.01, 'o movimento emenda'); }
});
