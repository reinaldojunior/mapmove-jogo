import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, statSync } from 'node:fs';
import { ALTO, ASSENTOS, FRENTE, JANELAS, LIVRE, MEIO, TRAS, cabe, vago } from '../ecologico/motorhome.js';
import { CARROS_ALCA, MOTORHOMES } from '../ecologico/alca-lugares.js';

test('motorhome: dá para ir da porta até o quarto e a cada assento', () => {
  const P = 0.05, vistos = new Set(), fila = [[0, 55]], k = (i, j) => i + ',' + j; vistos.add(k(0, 55));
  while (fila.length) { const [i, j] = fila.pop(); for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const u = i + a, v = j + b; if (!vistos.has(k(u, v)) && cabe(u * P, v * P)) { vistos.add(k(u, v)); fila.push([u, v]); } } }
  const chega = (x, z) => vistos.has(k(Math.round(x / P), Math.round(z / P)));
  assert.ok(chega(0, -2.05), 'quarto'); assert.ok(chega(-0.9, 2.9), 'porta'); for (const a of ASSENTOS) assert.ok(chega(...a[6]), a[0]);
});
test('motorhome: tudo cabe dentro das paredes', () => {
  for (const [a, b, c, d] of LIVRE) assert.ok(a > -MEIO + 0.15 && b < MEIO - 0.15 && c > TRAS && d < FRENTE && a < b && c < d);
  for (const [a, b, c, d] of JANELAS) assert.ok(a > TRAS && b < FRENTE && c > 0.9 && d < ALTO - 0.35 && a < b, 'janela entre o balcão e o armário');
});
test('motorhomes: três tamanhos, arquivos leves e nenhum em cima do outro', () => {
  assert.deepEqual(MOTORHOMES.map((m) => m[3]).sort(), ['maior', 'media', 'menor']); const c = Object.fromEntries(MOTORHOMES.map((m) => [m[3], m[4]])); assert.ok(c.menor < c.media && c.media < c.maior);
  for (const [, , , n] of MOTORHOMES) { const f = new URL(`../public/modelos/motorhomes/${n}.glb`, import.meta.url); assert.ok(existsSync(f) && statSync(f).size < 400e3, n); }
  const pontos = ([x, z, a, , l]) => [-1, -0.5, 0, 0.5, 1].map((k) => k * (l / 2 - 1.2)).map((d) => [x + d * Math.cos(a), z - d * Math.sin(a)]);
  MOTORHOMES.forEach((m, i) => { for (const [x, z] of pontos(m)) { MOTORHOMES.forEach((o, j) => { if (j > i) for (const [u, v] of pontos(o)) assert.ok(Math.hypot(x - u, z - v) > 3.6, m[3] + ' e ' + o[3]); }); for (const [u, v] of CARROS_ALCA) assert.ok(Math.hypot(x - u, z - v) > 3.6, m[3] + ' e um carro'); } });
});
test('motorhome: a lente só fica do lado de dentro, e em todo ponto onde se anda há lugar para ela na altura dos olhos', () => {
  for (let x = -3; x <= 3; x += 0.1) for (let z = -6; z <= 6; z += 0.1) for (const y of [0.6, 1.2, 1.5, 1.8, 2.3]) if (vago(x, y, z)) assert.ok(Math.abs(x) < MEIO - 0.1 && z > TRAS + 0.1 && z < FRENTE - 0.1 && y < ALTO, `${x} ${y} ${z}`);
  for (const [a, b, c, d] of LIVRE) for (let x = a; x <= b; x += 0.05) for (let z = c; z <= d; z += 0.05) if (z > -1.55 && z < 3.4 || Math.abs(x) < 0.2) assert.ok(vago(x, 1.5, z, true) || Math.abs(x) > 0.27, `${x.toFixed(2)} ${z.toFixed(2)}`);
});
