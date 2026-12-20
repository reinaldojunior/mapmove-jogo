import test from 'node:test';
import assert from 'node:assert/strict';
import { noPodio, degrauDe, PODIO } from '../src/podio.js';

test('pódio só para 1º, 2º e 3º; o 1º no degrau mais alto, no meio', () => {
  assert.equal(noPodio(1), true); assert.equal(noPodio(3), true);
  assert.equal(noPodio(4), false); assert.equal(noPodio(0), false); assert.equal(noPodio(undefined), false);
  const [p1, p2, p3] = [1, 2, 3].map(degrauDe);
  assert.equal(p1[1], 0);
  assert.ok(p1[2] > p2[2] && p2[2] > p3[2]);
  assert.ok(PODIO.ms >= 3000 && PODIO.ms <= 6000);
});
