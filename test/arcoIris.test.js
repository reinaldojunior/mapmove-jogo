import { test } from 'node:test';
import assert from 'node:assert/strict';
import { fasesDoArco } from '../src/arcoIris.js';

test('arco-íris: chove até ~70% do percurso, depois para e o arco aparece', () => {
  assert.deepEqual(fasesDoArco(0.5), { parou: 0, arco: 0 });
  const f = fasesDoArco(0.9);
  assert.equal(f.parou, 1); assert.equal(f.arco, 1);
  const m = fasesDoArco(0.75);
  assert.ok(m.parou > 0 && m.parou < 1);
});
