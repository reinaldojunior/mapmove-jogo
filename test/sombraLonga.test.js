import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { sombraDoPredio } from '../src/sombraLonga.js';
import { pecasDaMoto } from '../src/motoBatedora.js';

test('a sombra do prédio vai do contorno até a ponta, no rumo contrário ao do sol, e tem limite', () => {
  const pts = [[0, 0], [10, 0], [10, 10], [0, 10]], s = sombraDoPredio(pts, 20, [-1, 0], 0.9);
  assert.equal(s.length, 2 + 4); assert.deepEqual(s[0], pts); assert.deepEqual(s[1][0], [-18, 0]);
  assert.equal(sombraDoPredio(pts, 500, [-1, 0], 0.9)[1][0][0], -75);
});

test('a moto batedora assenta no chão, tem tamanho de moto e é leve', () => {
  let tri = 0, y0 = 9, y1 = 0, z0 = 9, z1 = -9;
  for (const g of pecasDaMoto()) { g.computeBoundingBox(); const b = g.boundingBox; tri += g.attributes.position.count / 3; y0 = Math.min(y0, b.min.y); y1 = Math.max(y1, b.max.y); z0 = Math.min(z0, b.min.z); z1 = Math.max(z1, b.max.z); }
  assert.ok(tri < 8000, `${tri} triângulos`); assert.ok(Math.abs(y0) < 0.02); assert.ok(y1 > 1.7 && y1 < 1.95); assert.ok(z1 - z0 > 2 && z1 - z0 < 2.4);
});

test('faixas de pedestre da Meia de São Paulo: tamanho de rua e sem repetição', () => {
  const { faixas } = JSON.parse(readFileSync(new URL('../public/mundo/meia-de-sao-paulo/faixas.json', import.meta.url))); assert.ok(faixas.length > 500);
  const vistos = new Set(); for (const [a, b, c, d] of faixas) { const w = Math.hypot((c - a) * 110850, (d - b) * 102030); assert.ok(w > 2 && w < 61, `${w} m`); vistos.add([a, b, c, d].join()); }
  assert.equal(vistos.size, faixas.length);
});
