import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mistura, volumes, ritmoParaChegar, inicioParaChegar, golpesDoBraco, levantar, APICE, INICIO, ZONA, DEPOIS, BATIDA } from '../src/baterista.js';

test('degradê: só a música do jogo longe, só a do baterista nele, de volta depois', () => {
  assert.equal(mistura(ZONA + 1), 0);
  assert.equal(mistura(-DEPOIS - 1), 0);
  assert.equal(mistura(0), 1);
  let ant = 0;
  for (let d = ZONA; d >= 0; d -= 10) { const x = mistura(d); assert.ok(x >= ant - 1e-12, `sobe sem pular (${d} m)`); ant = x; }
  for (let d = 0; d >= -DEPOIS; d -= 10) { const x = mistura(d); assert.ok(x <= ant + 1e-12, `desce sem pular (${d} m)`); ant = x; }
  // mesma potência: a soma das potências é sempre 1 (sem buraco nem estouro no meio)
  for (const x of [0, 0.2, 0.5, 0.8, 1]) { const [b, j] = volumes(x); assert.ok(Math.abs(b * b + j * j - 1) < 1e-9); }
  assert.deepEqual(volumes(0).map((v) => +v.toFixed(6)), [0, 1]);
  assert.deepEqual(volumes(1).map((v) => +v.toFixed(6)), [1, 0]);
});

test('o ápice (2:36) cai na chegada ao baterista', () => {
  assert.equal(inicioParaChegar(40), APICE - 40);
  assert.equal(inicioParaChegar(500), INICIO + 0.5); // longe demais: começa no começo do arquivo
  assert.equal(ritmoParaChegar(APICE - 20, 20), 1);
  assert.equal(ritmoParaChegar(APICE - 30, 20), 1.1); // atrasada: acelera no máximo 10%
  assert.equal(ritmoParaChegar(APICE - 10, 20), 0.9);
  assert.equal(ritmoParaChegar(APICE, 0), 1);
});

test('baquetas: descem no golpe e sobem entre os golpes', () => {
  const { d, e } = golpesDoBraco;
  assert.ok(d.length > 150 && e.length > 150);
  for (const L of [d, e]) for (let i = 1; i < L.length; i++) assert.ok(L[i][0] > L[i - 1][0]);
  const [t0] = d[40], [t1] = d[41];
  assert.ok(levantar(d, t0) < 0.02, 'no golpe a baqueta está embaixo');
  assert.ok(levantar(d, (t0 + t1) / 2) > 0.1, 'entre golpes está levantada');
  assert.ok(Math.abs(t1 - t0 - Math.round((t1 - t0) / (BATIDA / 2)) * BATIDA / 2) < 1e-9, 'golpes na grade de colcheias');
});
