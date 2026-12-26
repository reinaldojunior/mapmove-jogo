import test from 'node:test';
import assert from 'node:assert/strict';
import { remendosDeJuncao } from '../src/juncao.js';

// percurso que vai 200 m para o norte e volta em ângulo fechado, abrindo 1 m a cada 10
function vaiVolta(y2 = 0) {
  const x = [], z = [], s = [], y = [];
  for (let i = 0; i <= 200; i++) { x.push(0); z.push(-i); y.push(0); s.push(i); }
  for (let i = 1; i <= 200; i++) { x.push(i / 10); z.push(-200 + i); y.push(y2); s.push(200 + i); }
  return { x, z, s, total: 400, em: (q) => { const i = Math.min(399, Math.floor(q)), f = q - i; return { x: x[i] + (x[i + 1] - x[i]) * f, z: z[i] + (z[i + 1] - z[i]) * f, y: y[i] }; }, segmentosPerto: () => s.slice(0, -1) };
}

test('remendo de asfalto só onde as duas passagens estão coladas', () => {
  const r = remendosDeJuncao(vaiVolta());
  assert.ok(r.idx.length > 0);
  for (let i = 0; i < r.pos.length; i += 6) assert.ok(Math.hypot(r.pos[i] - r.pos[i + 3], r.pos[i + 2] - r.pos[i + 5]) < 9.2 + 5 + 1e-6);
  assert.ok(r.pos.every((v, i) => i % 3 !== 1 || v < 0)); // sempre abaixo da pista
});

test('faces viradas para cima', () => {
  const { pos, idx } = remendosDeJuncao(vaiVolta());
  for (let i = 0; i < idx.length; i += 3) {
    const [a, b, c] = [0, 1, 2].map((k) => idx[i + k] * 3), ux = pos[b] - pos[a], uz = pos[b + 2] - pos[a + 2], vx = pos[c] - pos[a], vz = pos[c + 2] - pos[a + 2];
    assert.ok(uz * vx - ux * vz >= -1e-6);
  }
});

test('passagem em outra altura não ganha remendo', () => assert.equal(remendosDeJuncao(vaiVolta(5)).idx.length, 0));
