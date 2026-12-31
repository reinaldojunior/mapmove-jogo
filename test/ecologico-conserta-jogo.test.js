import { test } from 'node:test'; import assert from 'node:assert/strict';
import { RECEITAS, LACOS, pico, rms } from '../ecologico/sonsGerados.js';
import { horaDo, margemPerto, mata, pano } from '../ecologico/sonsDoParque.js';

test('sons gerados: sem estouro, com nível audível, laço sem estalo na emenda e batida que termina em zero', () => { for (const [n, f] of Object.entries(RECEITAS)) { const d = f(); assert.ok(d.every(Number.isFinite), n); assert.ok(pico(d) <= 0.96, n + ' pico ' + pico(d)); if (LACOS.includes(n)) { assert.ok(rms(d) > 0.08 && rms(d) < 0.25, n + ' nível ' + rms(d)); let m = 0; for (let i = 1; i < d.length; i++) m = Math.max(m, Math.abs(d[i] - d[i - 1])); assert.ok(Math.abs(d[0] - d.at(-1)) <= m, n + ' emenda'); } else assert.ok(Math.abs(d.at(-1)) < 1e-3, n + ' fim'); } });
test('corrimão de metal canta mais agudo que a borda de concreto', () => { const cruza = (d) => { let n = 0; for (let i = 1; i < d.length; i++) n += d[i] * d[i - 1] < 0; return n / d.length; }; assert.ok(cruza(RECEITAS.raspaMetal()) > cruza(RECEITAS.raspaConcreto()) * 1.2); });
test('natureza: aves de dia, sapos só à noite, cigarras mais fortes no fim da tarde, folhas no bosque, água na margem', () => {
  assert.ok(horaDo.aves(0) === 1 && horaDo.aves(1) === 0); assert.ok(horaDo.sapos(0) === 0 && horaDo.sapos(0.3) === 0 && horaDo.sapos(1) === 1); assert.ok(horaDo.cigarras(0.35) > horaDo.cigarras(0) && horaDo.cigarras(1) < 0.05);
  const A = [[0, 0, 5], [6, 2, 5], [3, 8, 5], [-4, 5, 5]]; assert.ok(mata(A, 1, 3)[0] > 0.6 && mata(A, 90, 90)[0] === 0); const P = [[0, 0], [10, 0], [10, 10], [0, 10]]; assert.equal(margemPerto(P, 5, 5)[0], 0); assert.ok(Math.abs(margemPerto(P, 14, 5)[0] - 4) < 1e-9); assert.notEqual(pano(6.4, 20), pano(6.7, 20)); });
