// O gramado das letras, em frente à Prefeitura.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as L from '../ecologico/letras-lugares.js';
import { curvaAv } from '../ecologico/entorno.js';

const longe = (T, x, z) => T.every(([a, b, r]) => Math.hypot(a - x, b - z) > r + 0.3);
test('a frase é a da foto, na ordem, sem uma letra em cima da outra', () => {
  assert.equal(L.FRASE.map((q) => q[0]).join(''), 'EU♥INDAIATUBA');
  for (let i = 1; i < L.FRASE.length; i++) assert.ok(L.FRASE[i][1] > L.FRASE[i - 1][2] - 0.2, `letra ${i}`);
  assert.ok(Math.abs(L.COMPRIDO - 17.86) < 0.1);
});
test('as letras olham para a avenida: quem lê fica do lado de cá', () => { const [, z] = L.noLetreiro(9, 4), [, z0] = L.noLetreiro(9, 0); assert.ok(z < z0 - 3.5); });
test('dá para ir da faixa até as letras, subir no degrau e passar pelas borboletas', () => {
  const T = [...L.TOCOS_LETRAS, ...L.TOCOS_BORBOLETAS, ...L.ARVORES_LETRAS.map(([x, z]) => [x, z, 0.5])];
  for (let z = curvaAv(601) + 7; z < 179; z += 0.25) { const x = 601.4; assert.ok(L.noGramadoDasLetras(x, z), `fora em ${z}`); assert.ok(longe(T, x, z), `parado em ${z}`); }
  assert.equal(L.pisoDasLetras(...L.noLetreiro(9, 1)), L.BASE_LETRAS.alto); assert.equal(L.pisoDasLetras(...L.noLetreiro(9, 3)), 0);
});
test('ninguém anda no asfalto da rua de acesso, no estacionamento nem na Prefeitura', () => { for (const [x, z] of [...L.RUA_P, ...L.CARROS_P, [594, 245], [642, 268], [588, 260]]) assert.ok(!L.noGramadoDasLetras(x, z), `${x}, ${z}`); });
test('nenhuma árvore em cima das letras, da casinha, das ruas ou dos carros', () => {
  for (const [x, z] of L.ARVORES_LETRAS) { assert.ok(longe(L.TOCOS_LETRAS, x, z), `peça em ${x}, ${z}`); assert.ok(z > curvaAv(x) + 6.4, `rua em ${x}, ${z}`); for (const [a, b] of L.CARROS_P) assert.ok(Math.hypot(a - x, b - z) > 2.4, `carro em ${a}, ${b} com árvore ${x}, ${z}`); }
});
