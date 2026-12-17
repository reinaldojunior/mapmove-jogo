import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mistura, volumes, ritmoParaChegar, inicioParaChegar, golpesDoBraco, levantar, APICE, ANTES, CHEGADA, INICIO, ZONA, DEPOIS, BATIDA, distanciaDoJato, ESPERA_MAX, PRE } from '../src/baterista.js';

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

test('o ápice (2:36) cai 2 s antes da chegada ao baterista', () => {
  assert.equal(ANTES, 2);
  assert.equal(CHEGADA, APICE + 2);
  assert.equal(inicioParaChegar(40), APICE + 2 - 40); // 38 s até o ápice, mais 2 s até a capivara
  assert.equal(inicioParaChegar(500), INICIO + 0.5); // longe demais: começa no começo do arquivo
  assert.equal(ritmoParaChegar(CHEGADA - 20, 20), 1);
  assert.equal(ritmoParaChegar(APICE - 18, 20), 1); // ápice em 18 s, chegada em 20 s: no ritmo
  assert.equal(ritmoParaChegar(CHEGADA - 30, 20), 1.15); // atrasada: acelera no máximo 15%
  assert.equal(ritmoParaChegar(CHEGADA - 10, 20), 0.85);
  assert.equal(ritmoParaChegar(CHEGADA, 0), 1);
});

test('jato: sai antes do corredor chegar, pela posição dele', () => {
  // ~2 s antes da chegada (junto com o ápice), em qualquer pace; nunca a menos de 8 m
  assert.equal(distanciaDoJato(14), 28);
  assert.equal(distanciaDoJato(11), 22);
  assert.ok(distanciaDoJato(29) < 60); // até o turbo, ainda dentro da janela de 60 m do jato
  assert.equal(distanciaDoJato(3), 8);
  assert.ok(distanciaDoJato(0) > 0);
  // a música começa muda antes da zona em que se ouve, e um pace lento ainda acerta o ápice
  assert.ok(PRE > 0 && ESPERA_MAX > (ZONA + PRE) / 9);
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
