// Praça Charles Miller da cidade nova (Corrida da Virada): peças no lugar certo e chão da pista intacto
import test from 'node:test';
import assert from 'node:assert/strict';
import { ADRO, POSTES, arvoresDaPraca, ateBeira, criarPraca, dentro, vagas } from '../src/cidade/praca.js';
import { PRACA } from '../src/cidade/pracaDados.js';

test('vagas e postes ficam no asfalto, fora das ilhas; árvores, só na grama', () => {
  const ilha = (q) => PRACA.ilhas.some((k) => dentro(...q, k.guia));
  assert.ok(vagas().length > 100); for (const [, q] of vagas()) assert.ok(dentro(...q, PRACA.asfalto) && !ilha(q), `vaga em ${q}`);
  for (const q of POSTES) assert.ok(dentro(...q, PRACA.asfalto) && !ilha(q), `poste em ${q}`);
  const a = arvoresDaPraca(); assert.ok(a.length > 80 && a.length < 200, `${a.length} árvores`);
  for (const q of a) { assert.ok(!dentro(...q, ADRO)); assert.ok(PRACA.ilhas.some((k) => dentro(...q, k.grama)) || !dentro(...q, PRACA.asfalto) && ateBeira(...q, PRACA.asfalto) > 6, `árvore em ${q}`); }
});

test('nivela só a praça: junto da pista e longe dela o chão é o de antes, e o degrau do relevo some no asfalto', () => {
  // pista reta a 91 m a oeste do estádio; relevo com um degrau de 3 m a 47 m dela, como o do satélite
  const bruto = (x, z) => 0.05 * z + (x > -44 ? -6 : -3) + Math.sin(x * 0.4), pista = { paraLocal: () => ({ x: 0, z: 0 }), pertoDe: () => ({ s: 0 }), em: () => ({ y: 17.6 - 9 }) };
  let f = null, arvores = null; const mundo = { alturaBase: bruto, perto: (x) => ({ i: Math.abs(x + 91) < 47 ? 0 : -1, d: Math.abs(x + 91) }), nivelar: (g) => { f = g; }, arvoresFixas: (l) => { arvores = l; } };
  const p = criarPraca({ pista, mundo }), h = (x, z) => f(x, z, bruto(x, z));
  for (let z = -500; z <= 0; z += 7) { for (let d = -14; d <= 13; d += 3) assert.equal(h(-91 + d, z), bruto(-91 + d, z)); assert.equal(h(140, z), bruto(140, z)); }
  for (let z = -400; z <= -180; z += 5) for (let x = -50; x <= 46; x += 2) if (dentro(x, z, PRACA.asfalto)) assert.ok(Math.abs(h(x + 2, z) - h(x, z)) < 0.15 || !dentro(x + 2, z, PRACA.asfalto), `calombo em ${x}, ${z}`);
  assert.ok(Math.abs(h(10, -135) + 9.1) < 0.1, 'a calçada da entrada fica no pé do estádio');
  assert.ok(arvores.every(([x]) => x > -91 + 15), 'nenhuma árvore perto da pista'); assert.ok(p.ocupa(0, -300) && !p.ocupa(-91, -300));
});
