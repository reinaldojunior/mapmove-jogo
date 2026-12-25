// Postos de combustível das provas (src/postos.js): o lote fica fora da calçada em toda distância, reservado, e a entrada olha para cima.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { PistaReal } from '../src/pista.js';
import { POSTOS, MODELO_DO_POSTO, LOTE, CALCADA, coresDaProva, lugaresDosPostos, noPosto, naFrenteDoPosto, predioNoPosto, baseDoPosto, entradaDoPosto } from '../src/postos.js';

const ler = (p) => JSON.parse(fs.readFileSync(new URL(p, import.meta.url)));
const provas = Object.keys(POSTOS).flatMap((slug) => ler(`../dados/percursos/${slug}.json`).distancias.map((d) => {
  const pista = new PistaReal(d.percurso, { exagero: 0 }); return { nome: `${slug} ${d.rotulo}`, slug, pista, lugares: lugaresDosPostos(pista, POSTOS[slug]) };
}));
const cantos = (l, n = 4) => { const r = []; for (let i = -n; i <= n; i++) for (let j = -n; j <= n; j++) r.push([l.x + l.ux * i / n * LOTE.frente / 2 + l.fx * j / n * LOTE.fundo / 2, l.z + l.uz * i / n * LOTE.frente / 2 + l.fz * j / n * LOTE.fundo / 2]); return r; };

test('postos: toda distância tem pelo menos um e nenhum encosta na calçada da prova', () => {
  for (const { nome, pista, lugares } of provas) {
    assert.ok(lugares.length >= 1, nome);
    for (const l of lugares) for (const [x, z] of cantos(l)) { const q = pista.pertoDe(x, z, 60); if (q) assert.ok(q.dist > CALCADA, `${nome} m ${Math.round(l.s)}: ${q.dist.toFixed(1)} m do eixo`); }
  }
});

test('postos: um lote não entra no outro', () => {
  for (const { nome, lugares } of provas) for (const a of lugares) for (const b of lugares) if (a !== b) for (const [x, z] of cantos(a)) assert.ok(!noPosto([b], x, z), `${nome}: ${Math.round(a.s)} em ${Math.round(b.s)}`);
});

test('postos: as cores têm modelo leve e a prova só pede as que usa', () => {
  const main = fs.readFileSync(new URL('../src/main.js', import.meta.url), 'utf8');
  for (const slug of Object.keys(POSTOS)) for (const cor of coresDaProva(slug)) {
    assert.ok(MODELO_DO_POSTO[cor], cor); assert.match(main, new RegExp(`${MODELO_DO_POSTO[cor]}: \\{ arquivo: 'posto-${cor}\\.glb'`));
    assert.ok(fs.statSync(new URL(`../public/modelos/posto-${cor}.glb`, import.meta.url)).size < 200e3, cor);
  }
  assert.deepEqual(coresDaProva('prova-sem-posto'), []); assert.deepEqual(lugaresDosPostos(provas[0].pista), []);
});

test('postos: o lote e a entrada ficam reservados, a pista não', () => {
  for (const { nome, pista, lugares } of provas) for (const l of lugares) {
    assert.ok(noPosto([l], l.x, l.z), nome);
    const frente = l.d - LOTE.fundo / 2 - 2; if (!l.semEntrada && frente > CALCADA) assert.ok(noPosto([l], l.px + l.fx * frente, l.pz + l.fz * frente), nome);
    for (let s = Math.max(0, l.s - 60); s < l.s + 60; s += 5) { const p = pista.em(s); if (!noPosto([l], p.x, p.z)) continue; assert.fail(`${nome}: pista reservada no metro ${Math.round(s)}`); }
  }
  assert.equal(noPosto([], 0, 0), false);
});

test('postos: a base fica acima do terreno e a entrada sobe da calçada ao piso, virada para cima', () => {
  const chao = (x, z) => 700 + x * 0.02 - z * 0.015;
  for (const { nome, lugares } of provas) for (const l of lugares) {
    const base = baseDoPosto(l, chao); for (const [x, z] of cantos(l)) assert.ok(base + LOTE.piso > chao(x, z), nome);
    const e = entradaDoPosto(l, chao); if (l.semEntrada) { assert.equal(e, null); continue; } if (!e) continue;
    const v = (i) => e.pos.slice(i * 3, i * 3 + 3);
    for (let i = 0; i < e.idx.length; i += 3) { const [a, b, c] = [0, 1, 2].map((k) => v(e.idx[i + k])); const ny = (b[2] - a[2]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[2] - a[2]); assert.ok(ny > 0, `${nome}: triângulo ${i / 3} virado para baixo`); }
    for (let i = 0; i < e.pos.length; i += 3) assert.ok(e.pos[i + 1] > chao(e.pos[i], e.pos[i + 2]) + 0.04, nome);
  }
});

test('postos: prédio que pisa no lote sai, mesmo sem nenhum canto dentro dele', () => {
  const l = provas[0].lugares[0], em = (a, b) => [l.x + l.ux * a + l.fx * b, l.z + l.uz * a + l.fz * b], ret = (a0, a1, b0, b1) => [em(a0, b0), em(a1, b0), em(a1, b1), em(a0, b1)];
  assert.ok(predioNoPosto([l], ret(-40, 40, -30, 30)), 'lote inteiro dentro do prédio'); assert.ok(predioNoPosto([l], ret(-40, 40, -2, 2)), 'prédio atravessado no lote');
  assert.ok(predioNoPosto([l], ret(5, 30, 0, 30)), 'canto dentro'); assert.ok(!predioNoPosto([l], ret(12, 30, 0, 30)), 'ao lado'); assert.ok(!predioNoPosto([], ret(-40, 40, -30, 30)));
  const p = (d) => [l.px + l.fx * d, l.pz + l.fz * d]; assert.ok(naFrenteDoPosto([l], ...p(10))); assert.ok(naFrenteDoPosto([l], ...p(l.d))); assert.ok(!naFrenteDoPosto([l], ...p(-12)), 'o outro lado da rua fica');
});
