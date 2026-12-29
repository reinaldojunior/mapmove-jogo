// Os seis carros comuns valem para o jogo todo: corridas e Taquaral. Nenhum carro antigo pode voltar a ser carregado.
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { CARROS_NOVOS, arquivoDoCarro, modeloDaVaga, estacionar } from '../src/carrosNovos.js';
import { MODELOS } from '../ecologico/carros.js';
import { carros } from '../taquaral/construcao.js';
const main = readFileSync(new URL('../src/main.js', import.meta.url), 'utf8');

test('os seis modelos existem e têm as mesmas medidas no parque e nas corridas', () => {
  assert.equal(Object.keys(CARROS_NOVOS).length, 6);
  for (const [n, comp, cinto] of MODELOS) { assert.equal(CARROS_NOVOS[n].comp, comp); assert.equal(CARROS_NOVOS[n].cinto, cinto); assert.ok(existsSync(new URL(`../public/modelos/${arquivoDoCarro(n)}`, import.meta.url)), n); }
});
test('rodas dentro do carro e apoiadas no chão', () => {
  for (const [n, { roda: [r, y, f, t] }] of Object.entries(CARROS_NOVOS)) { assert.ok(Math.abs(r - y) < 0.006, n); assert.ok(f + r < 0.5 && t - r > -0.5 && f - t > 0.5, n); }
});
test('nenhum mapa carrega mais os carros antigos', () => {
  assert.doesNotMatch(main, /carros\/(sedan|hatchback|suv|taxi|pickup|van|muscle|sports|police-sedan)\.glb|'carro\.glb'/);
  for (const p of ['taquaral', 'src', 'ecologico']) for (const a of readdirSync(new URL(`../${p}/`, import.meta.url)).filter((x) => x.endsWith('.js'))) assert.doesNotMatch(readFileSync(new URL(`../${p}/${a}`, import.meta.url), 'utf8'), /pecasDoCarro|carros\/(sedan|suv|taxi|van)\.glb/, a);
});
test('todo carro sorteado na corrida está na lista de objetos', () => {
  const usa = new Set([...main.match(/const CARROS = \[(.*?)\]/)[1].matchAll(/'(carro-\w+)'/g), ...main.match(/const PINTA = new Set\(\[(.*?)\]/)[1].matchAll(/'(carro-\w+)'/g), ...main.matchAll(/prop\('(carro-\w+)'\)/g)].map((m) => m[1]));
  for (const n of usa) assert.match(main, new RegExp(`'${n}': \\{|'${n}': carroNovo\\(`), n);
});
test('Taquaral: vizinhos de vaga com modelos diferentes e a mesma batida de antes', () => {
  for (let i = 0; i < 40; i++) { assert.notEqual(modeloDaVaga(i), modeloDaVaga(i + 1)); assert.ok(CARROS_NOVOS[modeloDaVaga(i)]); assert.ok(['seda', 'suv'].includes(modeloDaVaga(i, true))); }
  const c = carros([[10, 20, 0.3, 0xffffff], [14, 20, 0.3, 0]]); assert.equal(c.caixas.length, 2); assert.ok(c.g.isObject3D); assert.ok(estacionar([]).isObject3D);
});
