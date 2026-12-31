import { test } from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs';
import { corrimao, pisoCaravela } from '../taquaral/caravela.js';

const ZE = -6.35, y = (x) => pisoCaravela(x, ZE, 9) ?? 0.05;
test('caravela: na escada de fora ninguém atravessa o corrimão, nem por dentro nem por fora', () => {
  for (const x of [-9, -7, -5, -2, 4, 7, 9, 12]) for (const l of [-1, 1]) {
    assert.ok(Math.abs(corrimao(x, ZE + l * 0.7, ZE + l * 0.4, y(x)) - ZE) <= 0.421, `dentro ${x}`);
    if (y(x) < 1.7) assert.ok(Math.abs(corrimao(x, ZE + l * 0.7, ZE + l * 1.1, 0.05) - ZE) >= 1.049, `fora ${x}`);
  }
});
test('caravela: patamar aberto para o convés, passagem por baixo do lance alto e pontas livres', () => {
  assert.equal(corrimao(2.2, ZE + 0.7, ZE + 0.4, y(2.2)), ZE + 0.7); assert.equal(corrimao(-2, ZE - 0.6, ZE - 1.1, 0.05), ZE - 0.6);
  assert.equal(corrimao(-11, ZE + 0.7, ZE + 0.4, 0.05), ZE + 0.7); assert.match(fs.readFileSync(new URL('../taquaral/main.js', import.meta.url), 'utf8'), /corrimao\(u, w, noNavio\(ax, az\)\[1\], J\.p\.y\)/);
});
