// O parque vai até o velódromo: o quarteirão do Lago dos Pedalinhos está em obra (pedido do dono, 02/01/2027) e só abre com ?obra=1.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { passouDoLimite } from '../ecologico/limite.js';
import * as Q from '../ecologico/quarteirao-lugares.js';
import * as P from '../ecologico/pedalinhos-lugares.js';

const fonte = readFileSync(new URL('../ecologico/main.js', import.meta.url), 'utf8');

test('o quarteirão em obra não carrega sozinho: só com ?obra=1', () => {
  assert.match(fonte, /COM_PEDALINHOS = COM_LESTE && Q\.has\('obra'\)/);
  const chamadas = [...fonte.matchAll(/abrePedalinhos\(\)/g)].map((m) => fonte.slice(Math.max(0, m.index - 60), m.index)); assert.ok(chamadas.length >= 2);
  for (const antes of chamadas) assert.match(antes, /COM_PEDALINHOS/, antes);
});

test('sem o quarteirão em obra, ninguém passa do velódromo, e tudo do quarteirão do velódromo continua aberto', () => {
  const aberto = (x, z) => !passouDoLimite(x, z) || Q.noLimiteL(x, z);
  for (const [n, x, z] of P.LUGARES_P) assert.ok(!aberto(x, z), `${n} ficou aberto`);
  for (const [n, x, z] of Q.LUGARES_L) assert.ok(aberto(x, z), `${n} fechou`);
  for (let z = -380; z < 150; z += 2) assert.ok(!aberto(1165, z), `passa em z = ${z}`);
  assert.ok(Q.noLimiteL(...Q.VISTA_L['Velódromo'].slice(0, 2)));
});
