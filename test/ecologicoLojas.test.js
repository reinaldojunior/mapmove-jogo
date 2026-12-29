// As duas lojas da esquina: sem nome nem logo, encostadas uma na outra, com o pátio livre e os carros nas vagas.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { LOJA, FARMACIA, CARROS_LOJAS, MUROS_LOJAS, TOCOS_LOJAS, ARBUSTOS_LOJAS, noLoteDasLojas } from '../ecologico/lojas.js';
import { solo } from '../ecologico/relevo.js';
import { curvaAv } from '../ecologico/entorno.js';
const dentro = (Q, x, z) => { let d = false; for (let i = 0, j = Q.length - 1; i < Q.length; j = i++) { const [a, b] = [Q[i], Q[j]]; if (a[1] > z !== b[1] > z && x < (b[0] - a[0]) * (z - a[1]) / (b[1] - a[1]) + a[0]) d = !d; } return d; }, loja = [[LOJA.x0, LOJA.z0], [LOJA.x1, LOJA.z0], [LOJA.x1, LOJA.z1], [LOJA.x0, LOJA.z1]];

test('lojas: medidas do satélite e nada em cima da avenida', () => {
  assert.ok(Math.abs(LOJA.x1 - LOJA.x0 - 25.4) < 0.6 && Math.abs(LOJA.z1 - LOJA.z0 - 16.8) < 0.6);
  for (const [x, z] of [...loja, ...FARMACIA]) assert.ok(z > curvaAv(x) + 28, `parede perto da avenida em ${x}`);
});
test('lojas: carros e arbustos fora dos prédios e dentro do lote', () => {
  for (const [x, z] of [...CARROS_LOJAS, ...ARBUSTOS_LOJAS]) { assert.ok(!dentro(loja, x, z) && !dentro(FARMACIA, x, z), `${x}, ${z}`); assert.ok(noLoteDasLojas(x, z)); }
});
test('lojas: pátio sem ladeira, e dá para ir da calçada até as duas portas', () => {
  for (let x = -60; x < -10; x += 2) for (let z = 92; z < 112; z += 2) assert.ok(Math.abs(solo(x, z + 2) - solo(x, z)) < 0.05, `degrau em ${x}, ${z}`);
  const cruza = (a, b, p, q) => { const l = (p, q, r) => (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]); return l(a, b, p) * l(a, b, q) < 0 && l(p, q, a) * l(p, q, b) < 0; }, tocos = [...TOCOS_LOJAS, ...CARROS_LOJAS.flatMap(([x, z, , a]) => [-1.3, 0, 1.3].map((d) => [x + d * Math.cos(a), z - d * Math.sin(a), 1.1]))];
  const visto = new Set(['-46,86']), fila = [[-46, 86]]; while (fila.length) { const p = fila.pop(); for (const [u, v] of [[0.5, 0], [-0.5, 0], [0, 0.5], [0, -0.5]]) { const q = [p[0] + u, p[1] + v], k = q.join(); if (visto.has(k) || !noLoteDasLojas(...q) || q[1] < 80 || MUROS_LOJAS.some(([a, b]) => cruza(a, b, p, q)) || tocos.some(([x, z, r]) => Math.hypot(x - q[0], z - q[1]) < r + 0.25)) continue; visto.add(k); fila.push(q); } }
  assert.ok(visto.has('-34,94.5'), 'porta da loja laranja'); assert.ok(visto.has('-55.5,110') || visto.has('-55,109.5'), 'porta da farmácia');
});
test('lojas: sem nome nem marca no código', () => { assert.doesNotMatch(readFileSync(new URL('../ecologico/lojas.js', import.meta.url), 'utf8'), /fillText|strokeText|swift|raia|droga/i); });
