import test from 'node:test'; import assert from 'node:assert/strict'; import { readFileSync } from 'node:fs';
import { curvaAv } from '../ecologico/entorno.js'; import { detalhesArvores } from '../ecologico/detalhesArvores.js';
test('barranco: a terra batida não cobre a calçada nem a ciclovia', () => {
  const T = detalhesArvores({ nivel: 0 }).userData.terras; let n = 0;
  for (const g of T) { const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i); if (x > -14 && x < 2 && z > 52) { n++; assert.ok(z < curvaAv(x) - 0.5, `terra em ${x.toFixed(1)}, ${z.toFixed(1)}`); } } }
  assert.ok(n > 100);
});
test('sombra de contato: a altura do chão é lida no ponto certo da grade', () => {
  const s = readFileSync(new URL('../ecologico/acabamento.js', import.meta.url), 'utf8'), [, nx, nz] = s.match(/const nx = (\d+), nz = (\d+)/); assert.ok(s.includes(`(q * (vec2(${nx}.0, ${nz}.0) - 1.0) + 0.5) / vec2(${nx}.0, ${nz}.0)`));
});
