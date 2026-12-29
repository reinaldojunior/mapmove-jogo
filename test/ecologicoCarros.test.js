import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, statSync, readdirSync } from 'node:fs';
import { MODELOS, TINTAS, PERTO, sortear } from '../ecologico/carros.js';
import { VAGAS } from '../ecologico/entorno.js';
import { vagasDoLote } from '../ecologico/estacionamento.js';
import { CARROS_ALCA } from '../ecologico/alca-lugares.js';

const pasta = new URL('../public/modelos/carros-parque/', import.meta.url), glb = (n) => { const d = readFileSync(new URL(n + '.glb', pasta)); return JSON.parse(d.subarray(20, 20 + d.readUInt32LE(12)).toString()); };

test('os seis carros existem, são leves e têm malha de perto e de longe', () => {
  assert.equal(MODELOS.length, 6); let total = 0;
  for (const [nome] of MODELOS) {
    const j = glb(nome), tri = j.meshes.map((m) => j.accessors[m.primitives[0].indices].count / 3), kb = statSync(new URL(nome + '.glb', pasta)).size / 1024; total += kb;
    assert.deepEqual(j.nodes.map((n) => n.name), ['perto', 'longe']); assert.ok(tri[0] <= 2300 && tri[1] <= 800, `${nome}: ${tri}`); assert.ok(kb < 260, `${nome}: ${kb} KB`);
    const { min, max } = j.accessors[0]; assert.ok(Math.abs(min[1]) < 2e-3 && Math.abs(max[2] - min[2] - 1) < 3e-3, nome + ' apoiado no chão, com 1 de comprimento');
  }
  assert.ok(total < 1000, `${total} KB no total`); assert.ok(readdirSync(pasta).includes('ORIGEM.txt'));
});

test('o tamanho de cada carro é de carro de verdade', () => {
  for (const [nome, comp, cinto] of MODELOS) { const { min, max } = glb(nome).accessors[0], alt = (max[1] - min[1]) * comp, larg = (max[0] - min[0]) * comp; assert.ok(alt > 1.38 && alt < 1.78, `${nome}: ${alt} m de altura`); assert.ok(larg > 1.6 && larg < 2.15, `${nome}: ${larg} m com espelhos`); assert.ok(cinto * comp > 0.8 && cinto * comp < 1.1, `${nome}: vidro a ${cinto * comp} m`); }
});

test('as vagas misturam modelos e cores, sem vizinho da mesma cor', () => {
  for (const palco of [false, true]) {
    const vagas = [...VAGAS, ...vagasDoLote(palco), ...CARROS_ALCA], L = sortear(vagas); assert.equal(L.length, vagas.length); assert.deepEqual(L, sortear(vagas), 'igual a cada visita');
    assert.equal(new Set(L.map((c) => c.modelo)).size, 6, 'os seis modelos aparecem'); assert.ok(new Set(L.map((c) => TINTAS[c.cor])).size >= 9, 'muitas cores');
    L.forEach((c, i) => { assert.ok(MODELOS[c.modelo] && TINTAS[c.cor] !== undefined); if (i) assert.notEqual(TINTAS[c.cor], TINTAS[L[i - 1].cor], `vaga ${i}`); });
  }
  assert.ok(PERTO[0] > PERTO[1] && PERTO[1] > PERTO[2]);
});
