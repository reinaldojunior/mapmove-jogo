// O corpo no fundo do lago: ciclo fechado, pernas que não abrem demais e braços que passam pela frente e pelos lados.
import test from 'node:test'; import assert from 'node:assert/strict'; import * as THREE from 'three'; import { NADO, membro } from '../ecologico/poseMergulho.js';
test('nado no fundo: o ciclo fecha, não dá tranco e a coxa nunca passa de 25 graus para o lado', () => {
  assert.equal(NADO[0][0], 0); assert.equal(NADO.at(-1)[0], 1); const a = new THREE.Vector3(), b = new THREE.Vector3(); let abre = 0;
  for (let j = 1; j <= 5; j++) for (let i = 0; i < 400; i++) { membro(i / 400, j, a); membro((i + 1) / 400, j, b); assert.ok(a.angleTo(b) < 0.07, `membro ${j} em ${i / 400}: ${a.angleTo(b)}`); if (j === 3) abre = Math.max(abre, Math.atan2(Math.abs(a.x), -a.y)); }
  assert.ok(abre > 0.15 && abre < 0.44, abre); membro(0.05, 1, a); assert.ok(a.y > 0.95); membro(0.48, 1, a); assert.ok(a.x > 0.7);
});
