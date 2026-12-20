import { test } from 'node:test';
import assert from 'node:assert/strict';
import { SC, posicaoSafetyCar } from '../src/safetyCar.js';

const V = 4293;
test('safety car: à frente de quem lidera, entra no box em cada volta e volta mais adiante', () => {
  for (const voltas of [1, 2, 3]) {
    const est = { gap: SC.gap };
    let viuPit = 0, viuVolta = false;
    for (let s = 0; s < V * voltas; s += 2) {
      const p = posicaoSafetyCar(s, V, est, 0.5);
      if (p.naPista) assert.ok(p.s > s + 20, `na pista sempre à frente (s=${s})`);
      if (p.parado) { viuPit++; assert.equal(p.d, SC.pit); }
      if (est.gap > SC.gap) viuVolta = true;
    }
    assert.ok(viuPit > 0 && viuVolta);
  }
});
