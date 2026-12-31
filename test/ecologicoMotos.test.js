import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, statSync, readdirSync } from 'node:fs';
import { MODELOS_MOTO, motosDoParque } from '../ecologico/motos.js';
import { MOTOS } from '../ecologico/pecasEntorno.js';

const pasta = new URL('../public/modelos/motos-parque/', import.meta.url), glb = (n) => { const d = readFileSync(new URL(n + '.glb', pasta)); return JSON.parse(d.subarray(20, 20 + d.readUInt32LE(12)).toString()); };

test('as duas motos existem, são leves, têm malha de perto e de longe e tamanho de moto de verdade', () => {
  for (const [nome, comp] of MODELOS_MOTO) {
    const j = glb(nome), tri = j.meshes.map((m) => j.accessors[m.primitives[0].indices].count / 3), { min, max } = j.accessors[0], m = (i) => (max[i] - min[i]) / 32767 * comp;
    assert.deepEqual(j.nodes.map((n) => n.name), ['perto', 'longe']); assert.ok(tri[0] <= 10000 && tri[1] <= 1300, `${nome}: ${tri}`); assert.ok(statSync(new URL(nome + '.glb', pasta)).size < 620e3);
    assert.equal(min[1], 0, 'rodas no chão'); assert.ok(m(1) > 1.3 && m(1) < 1.6 && m(0) > 0.75 && m(0) < 1 && m(2) > 1.8 && m(2) < 2.05, `${nome}: ${[0, 1, 2].map(m)}`);
  }
  assert.ok(readdirSync(pasta).includes('ORIGEM.txt'));
});

test('quinze motos, dos dois modelos, sem uma em cima da outra', () => {
  const L = motosDoParque(); assert.equal(L.length, 15); assert.equal(L.filter((m) => m.modelo).length, 5); assert.ok(new Set(L.map((m) => m.cor)).size >= 6);
  L.forEach((a, i) => L.slice(i + 1).forEach((b) => assert.ok(Math.hypot(a.x - b.x, a.z - b.z) > 0.95, `${a.x} ${b.x}`)));
});

test('na beira da quadra as motos ficam no asfalto e fora do banco', () => {
  for (const [x, z] of MOTOS) { assert.ok(z + 0.95 < 31.95, 'roda de trás no asfalto'); assert.ok(x > -16.6 || x < -19.5, 'o banco vai de -19 a -17'); }
});
