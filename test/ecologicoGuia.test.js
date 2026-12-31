import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs';
import { MISSOES, criarCaderno, chegouEm, carimbo, setaDoGuia } from '../ecologico/guia.js';
const MAIN = fs.readFileSync(new URL('../ecologico/main.js', import.meta.url), 'utf8');
test('guia: cada missão tem nome, explicação e um jeito de ser feita no jogo; nenhum segredo aparece', () => {
  assert.equal(new Set(MISSOES.map((m) => m.k)).size, MISSOES.length);
  for (const m of MISSOES) { assert.ok(m.nome && m.como && m.fig.startsWith('M'), m.k); assert.ok(MAIN.includes(`guia.faz('${m.k}'`) || MAIN.includes(`guia?.faz('${m.k}'`) || (m.k === 'falta' || m.k === 'penalti' ? MAIN.includes("'falta' : 'penalti'") : m.lugar && chegouEm(m.x, m.z).includes(m.k)), `ninguém carimba ${m.k}`); if (m.lugar) assert.ok(MAIN.includes(`['${m.lugar}', `), `${m.lugar} não está no mapa`); }
  assert.doesNotMatch(JSON.stringify(MISSOES), /vag[aã]o|motorhome|garrafa|dourad|segredo|afundad|pr[eê]mio/i);
});
test('guia: conta até o número pedido, carimba uma vez só, com a data, e guarda no aparelho', () => {
  let g = null; const C = criarCaderno({}, (d) => { g = JSON.parse(JSON.stringify(d)); }, () => new Date(2026, 11, 30)); C.seguir('cestas');
  assert.equal(C.faz('cestas'), false); assert.equal(C.faz('cestas'), false); assert.equal(C.conta.cestas, 2); assert.equal(C.faz('cestas'), true); assert.equal(C.faz('cestas'), false); assert.equal(g.feitos.cestas, '2026-12-30'); assert.equal(C.segue, null, 'missão feita: a seta some'); C.seguir('cestas'); assert.equal(C.segue, null);
  assert.equal(C.faz('naoexiste'), false); const D = criarCaderno(g); assert.equal(D.total, 1); const E = criarCaderno({ feitos: { skate: '<b>', xx: '2026-01-01' }, conta: { cestas: 99 }, segue: 'xx' }); assert.equal(E.total, 0); assert.equal(E.conta.cestas, 3); assert.equal(E.segue, null); assert.equal(criarCaderno(null).total, 0);
});
test('guia: o carimbo mostra a data, e a seta do mapa fica dentro da roda e aponta para o lado certo', () => {
  assert.match(carimbo(MISSOES[0], '2026-12-30', 0), /30 DEZ 2026/); assert.doesNotMatch(carimbo(MISSOES[0], null, 0), /DEZ/);
  const onde = (dx, dz, giro) => { let p; const g = new Proxy({}, { get: (_, k) => (k === 'translate' ? (x, y) => { p = [x - 132, y - 132]; } : () => {}), set: () => true }); setaDoGuia(g, dx, dz, giro, 2.4); return p; };
  let p = onde(400, 0, 0); assert.ok(p[0] > 100 && Math.abs(p[1]) < 1); p = onde(400, 0, Math.PI / 2); assert.ok(p[1] < -100, 'olhando para leste, o leste fica em cima'); p = onde(10, 0, 0); assert.ok(Math.abs(p[0] - 24) < 1e-6);
});
