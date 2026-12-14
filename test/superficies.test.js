// Medidor de superfícies urbanas do inspetor (frestas, asfalto sobreposto, calçada sobre asfalto)
import test from 'node:test';
import assert from 'node:assert/strict';
import { medirSuperficies, resumoSuperficies } from '../scripts/inspecao/superficies.mjs';

// retângulo [x0, z0, x1, z1] na altura y, em dois triângulos
const ret = (tipo, x0, z0, x1, z1, y = 0) => [tipo, x0, y, z0, x1, y, z0, x1, y, z1, tipo, x0, y, z0, x1, y, z1, x0, y, z1];
const medir = (pecas, op) => resumoSuperficies(medirSuperficies(new Float32Array(pecas.flat()), { x0: -20, z0: -20, x1: 60, z1: 60, ...op }));
const gira = (pecas, g) => pecas.map((p) => p.map((v, i) => { const k = i % 10; if (k === 0 || k % 3 === 2) return v; const c = Math.cos(g), s = Math.sin(g), x = k % 3 === 1 ? v : p[i - 2], z = k % 3 === 1 ? p[i + 2] : v; return k % 3 === 1 ? 20 + (x - 20) * c - (z - 20) * s : 20 + (x - 20) * s + (z - 20) * c; }));
const perto = (a, b, tol) => assert.ok(Math.abs(a - b) <= tol, `${a} ≠ ${b} ± ${tol}`);

test('ruas que se encostam: sem fresta nem sobreposição', () => {
  const r = medir([ret(0, 0, 0, 20, 8), ret(0, 20, 0, 40, 8), ret(1, 0, 8, 40, 11)]);
  assert.equal(r.frestas, 0); assert.equal(r.sobreposto, 0); assert.equal(r.invasao, 0);
  perto(r.asfaltoM2, 320, 2); perto(r.calcadaM2, 120, 2);
});

test('vão de 1 m entre duas peças de asfalto vira uma fresta', () => {
  const r = medir([ret(0, 0, 0, 20, 8), ret(0, 21, 0, 40, 8)]);
  assert.equal(r.frestas, 1); perto(r.frestasM2, 8, 1);
});

test('asfalto sobre asfalto na mesma altura é sobreposição; ponte por cima não é', () => {
  const r = medir([ret(0, 0, 0, 20, 8), ret(0, 15, 0, 35, 8)]);
  assert.equal(r.sobreposto, 1); perto(r.sobrepostoM2, 40, 3);
  const p = medir([ret(0, 0, 0, 20, 8), ret(0, 15, 0, 35, 8, 6)]);
  assert.equal(p.sobreposto, 0);
});

test('calçada mais alta que o asfalto no mesmo lugar é invasão', () => {
  const r = medir([ret(0, 0, 0, 20, 8), ret(1, 0, 6, 20, 11, 0.15)]);
  assert.equal(r.invasao, 1); perto(r.invasaoM2, 40, 3);
  const baixo = medir([ret(0, 0, 0, 20, 8, 0.2), ret(1, 0, 6, 20, 11, 0)]);
  assert.equal(baixo.invasao, 0);
});

test('a faixa da prova conta como piso: o corte da rua na prova não é fresta', () => {
  const pecas = [ret(0, 0, 0, 20, 8), ret(0, 21, 0, 40, 8)];
  assert.equal(medir(pecas, { faixa: [[20.5, -10], [20.5, 20]] }).frestas, 0);
});

test('ladrilhos dão a mesma conta que a janela inteira, com a fresta na emenda dos ladrilhos', () => {
  const pecas = [ret(0, 0, 0, 24.6, 8), ret(0, 25.6, 0, 50, 8), ret(0, 0, 8, 50, 16), ret(1, 0, 20, 50, 23)];
  const um = medir(pecas, { ladrilho: 1e6, margem: 0 }), varios = medir(pecas, { ladrilho: 25 });
  assert.equal(varios.frestas, um.frestas); perto(varios.frestasM2, um.frestasM2, 0.01);
  perto(varios.asfaltoM2, um.asfaltoM2, 1); assert.equal(um.frestas, 1); // o vão de 1 m (a tira de 4 × 50 m até a calçada passa de 40 m²: é terreno)
});

test('canto de quarteirão (90°, reto ou girado) não é fresta; na conta da auditoria era', () => {
  const quarteirao = [ret(0, 0, 0, 40, 8), ret(0, 0, 30, 40, 38), ret(0, 0, 0, 8, 38), ret(0, 32, 0, 40, 38)];
  for (const g of [0, Math.PI / 4, 0.3]) assert.equal(medir(gira(quarteirao, g)).frestas, 0, `girado ${g}`);
  assert.ok(medir(quarteirao, { conta: 'auditoria' }).frestas >= 4);
});

test('diagonal comum a dois triângulos não abre fresta de serrilhado', () => {
  // quadrado: a diagonal passa bem no centro das células da grade
  const r = medir([ret(0, 0, 0, 10, 10)]);
  assert.equal(r.frestas, 0); perto(r.asfaltoM2, 100, 0.01);
  assert.ok(medir([ret(0, 0, 0, 10, 10)], { conta: 'auditoria' }).asfaltoM2 < 100);
});

test('fresta entre peças giradas continua sendo achada', () => {
  for (const g of [Math.PI / 4, 0.3, 1.1]) {
    const r = medir(gira([ret(0, 0, 0, 20, 8), ret(0, 21, 0, 40, 8)], g));
    assert.equal(r.frestas, 1, `girado ${g}`); perto(r.frestasM2, 8, 1.5);
  }
});

test('buraco largo mas pequeno, todo cercado de piso (pedaço de canteiro que faltou), é fresta', () => {
  // duas pistas com canteiro de grama de 6 m entre elas; falta um pedaço de 5 m do canteiro
  const r = medir([ret(0, 0, 0, 50, 7), ret(0, 0, 13, 50, 20), ret(2, 0, 7, 20, 13), ret(2, 25, 7, 50, 13)]);
  assert.equal(r.frestas, 1); perto(r.frestasM2, 30, 1.5);
  assert.ok(medir([ret(0, 0, 0, 50, 7), ret(0, 0, 13, 50, 20), ret(2, 0, 7, 20, 13), ret(2, 25, 7, 50, 13)], { conta: 'auditoria' }).frestasM2 < 10); // só os cantos
});

test('buraco cercado de 40 a 400 m² é ilha (informativo), não fresta', () => {
  const r = medir([ret(0, 0, 0, 50, 7), ret(0, 0, 17, 50, 24), ret(2, 0, 7, 15, 17), ret(2, 25, 7, 50, 17)]);
  assert.equal(r.frestas, 0); assert.equal(r.ilhas, 1); perto(r.ilhasM2, 100, 3);
});

test('lasca plana e fina do piso não é parede; parede em pé é ignorada', () => {
  // lasca de 3 m × 0,3 mm passando bem sobre uma fila de centros de célula (z = 0,125)
  const lasca = [[0, 0.1, 0, 0.1249, 3.1, 0, 0.1249, 1.6, 0, 0.1252]];
  assert.ok(medir(lasca).asfaltoM2 > 0.3);
  assert.equal(medir(lasca, { conta: 'auditoria' }).asfaltoM2, 0);
  const parede = medir([ret(0, 0, 0, 20, 8), [0, 5, 0, 4, 15, 0, 4, 15, 0.3, 4]]);
  perto(parede.asfaltoM2, 160, 1);
});
