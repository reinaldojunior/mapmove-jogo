// Maratona de Piracicaba: percurso (altitude tirada do relevo, mãos separadas) e as pontes sobre o rio (src/pontes.js)
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { PistaReal } from '../src/pista.js';
import { refinarDistancias } from '../src/refino.js';
import * as PT from '../src/pontes.js';

const SLUG = '2-maratona-de-piracicaba-2027-05-02', ler = (f) => JSON.parse(fs.readFileSync(new URL(f, import.meta.url)));
const dados = ler(`../public/locais/${SLUG}.json`), orig = ler(`../dados/percursos/${SLUG}.json`), MAIN = fs.readFileSync(new URL('../src/main.js', import.meta.url), 'utf8');
const pistas = Object.fromEntries(refinarDistancias(dados.corrida_distancias.map((d) => ({ ...d }))).map((d) => [d.rotulo, new PistaReal(d.percurso, { exagero: 0 })]));
const LISTA = Function(`return ${MAIN.match(/pontesDoRio: (\[[\s\S]*?\}\])/)[1]}`)();

test('maratona de piracicaba: 5K e 10K com a distância do GPS e em circuito', () => {
  assert.deepEqual(Object.keys(pistas), ['5K', '10K']);
  for (const [r, km] of [['5K', 5.14], ['10K', 10.11]]) {
    const p = pistas[r], a = p.em(0), b = p.em(p.total); assert.ok(Math.abs(p.total / 1000 - km) / km < 0.02, `${r} ${p.total}`);
    const l = Math.hypot(a.x - b.x, a.z - b.z); assert.ok(l > 9 && l < 14, `${r}: largada e chegada lado a lado, ${l.toFixed(1)} m`); // cada uma na sua mão
  }
  for (const d of orig.distancias) assert.ok(d.percurso.every((q) => q.length === 3 && q[2] > 460 && q[2] < 485), d.rotulo);
});

test('maratona de piracicaba: nenhuma ladeira inventada e a pista nunca desce para o rio', () => {
  for (const p of Object.values(pistas)) for (let i = 4; i < p.e.length; i++) {
    assert.ok(Math.abs(p.e[i] - p.e[i - 4]) / (p.s[i] - p.s[i - 4]) < 0.075, `${Math.round(p.s[i])} m`); assert.ok(p.e[i] > 466, `${Math.round(p.s[i])} m: ${p.e[i]}`); // rio a 463 m
  }
});

test('pontes: a prova passa uma vez em cada uma, na ordem, com o comprimento do mapa', () => {
  for (const [r, p] of Object.entries(pistas)) {
    const l = PT.pontesDaProva(p, LISTA); assert.deepEqual(l.map((q) => q.nome), ['Ponte Pedro Chiquito', 'Ponte Pênsil'], r);
    for (const q of l) assert.ok(q.s1 - q.s0 > 90 && q.s1 - q.s0 < 130, `${r} ${q.nome} ${(q.s1 - q.s0).toFixed(0)} m`);
  }
  assert.deepEqual(PT.pontesDaProva(pistas['5K'], undefined), []); assert.deepEqual(PT.pontesDaProva({ total: Infinity }, LISTA), []);
});

test('pontes: guarda-corpo só na pênsil, com funil nas cabeceiras e sem empurrão de uma vez', () => {
  const l = PT.pontesDaProva(pistas['5K'], LISTA), [c, p] = l, meio = (p.s0 + p.s1) / 2;
  assert.equal(PT.limiteLateral(l, (c.s0 + c.s1) / 2), Infinity); assert.equal(PT.limiteLateral(l, meio), PT.PENSIL.guarda);
  assert.equal(PT.limiteLateral(l, p.s0 - 30), Infinity);
  for (let s = p.s0 - PT.PENSIL.funil + 0.1; s < p.s0; s += 0.5) assert.ok(PT.limiteLateral(l, s) - PT.limiteLateral(l, s + 0.5) < 0.2);
  assert.ok(PT.PENSIL.guarda < PT.PENSIL.piso && PT.PENSIL.guarda >= 4); // a rua inteira (±4 m) continua livre
  assert.ok(PT.foraDaPonte(l, meio, 5) && !PT.foraDaPonte(l, meio, 3) && !PT.foraDaPonte(l, (c.s0 + c.s1) / 2, 6) && PT.foraDaPonte(l, (c.s0 + c.s1) / 2, 9));
});

test('pontes: nada na altura da cabeça e o cabo nunca entra na pista', () => {
  assert.ok(Math.min(...PT.PENSIL.travessas) >= 5.5); assert.ok(PT.PENSIL.cabo > PT.PENSIL.piso);
  const p = { s0: 100, s1: 205 }; for (let s = 100; s <= 205; s++) assert.ok(PT.alturaDoCabo(p, s) >= 0 && PT.alturaDoCabo(p, s) <= PT.PENSIL.torre + 1e-9);
  assert.ok(Math.abs(PT.alturaDoCabo(p, 152.5) - PT.PENSIL.meio) < 1e-9);
});

test('janelas da torcida: só do lado do rio, alternando com gente, e nada onde a água está longe', () => {
  const reta = { total: 1000, em: (s) => ({ x: 0, z: -s, ang: 0 }) }, rio = (x0) => (x, z) => x > x0 && -z > 200 && -z < 800; // rio à direita de 200 a 800 m
  const v = PT.vistasDoRio(reta, rio(25)); assert.ok(v.length >= 4 && v.every(([a, b, l]) => l === 1 && a >= 200 && b <= 800 && b - a <= PT.JANELA_RIO.aberta));
  const livre = v.reduce((t, [a, b]) => t + b - a, 0); assert.ok(livre > 300 && livre < 420, `${livre} m`); assert.deepEqual(PT.vistasDoRio(reta, rio(40)), []);
});

test('ponte vizinha: só a que passa por cima do rio, perto da prova e que não é a rua da própria prova', () => {
  const P = [[0, 0], [30, 0], [60, 0]], r = (y) => ({ P, y: [y, y, y], w: 7.2 }), chao = () => 0;
  assert.equal(PT.pontesVizinhas([r(5)], chao, () => 25).length, 1); assert.equal(PT.pontesVizinhas([r(5)], chao, () => 3).length, 0);
  assert.equal(PT.pontesVizinhas([r(5)], chao, () => 900).length, 0); assert.equal(PT.pontesVizinhas([r(1)], chao, () => 25).length, 0);
  assert.ok(PT.sobPonteVizinha([r(5)], 30, 4, 1)); assert.ok(!PT.sobPonteVizinha([r(5)], 30, 6, 1));
});

test('maratona de piracicaba: a ficha tem o que a prova precisa e fica fora do desafio do dia', () => {
  const f = MAIN.split(`{ slug: '${SLUG}'`)[1].split('\n  { slug:')[0];
  for (const k of ['leitoDoPercurso', 'rioEmDesnivel', 'beiraDagua', 'maosSeparadas', 'retornoGuiado', 'foraDoDesafio']) assert.match(f, new RegExp(`${k}: true`), k);
});
