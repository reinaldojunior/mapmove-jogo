// Skate Park do Parque Ecológico: confere medidas e que nenhuma peça sai da laje (escala vem do half pipe: 11,4 m de vão, informado pela Prefeitura).
import test from 'node:test';
import assert from 'node:assert/strict';
import { PECAS, LAJE, HALF, m } from '../ecologico/skatepark.js';

test('half pipe: vão de 11,4 m, 4 m de altura, flat de 4,2 m e raio de 3,6 m', () => {
  assert.ok(Math.abs((HALF.x1 - HALF.x0) - 11.4) < 0.1);
  assert.equal(HALF.alto, 4); assert.equal(HALF.flat, 4.2); assert.equal(HALF.raio, 3.6);
  assert.ok(Math.abs(HALF.flat + 2 * HALF.raio - 11.4) < 1e-9);
});
test('toda peça fica dentro da laje da pista', () => {
  for (const p of PECAS) {
    const r = p.r, tol = 0.3;
    assert.ok(r.x0 >= LAJE.x0 - tol && r.x1 <= LAJE.x1 + tol && r.z0 >= LAJE.z0 - tol && r.z1 <= LAJE.z1 + tol, `${p.n} fora da laje`);
    assert.ok(r.x1 > r.x0 && r.z1 > r.z0, `${p.n} sem tamanho`);
  }
});
test('a laje mede o que a foto de cima mostra (cerca de 64 × 29 m)', () => {
  assert.ok(Math.abs((LAJE.x1 - LAJE.x0) - 64.2) < 0.5); assert.ok(Math.abs((LAJE.z1 - LAJE.z0) - 29.3) < 0.5);
});
