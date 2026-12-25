// pontos da cidade na Maratona de Piracicaba: Engenho Central, Barcos do Divino, bonecos pescadores, carro da pamonha e pedalinhos
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as THREE from 'three';
import { PistaReal } from '../src/pista.js';
import { refinarDistancias } from '../src/refino.js';
import { ITENS, BONECOS, BARCOS, NA_AGUA, CENAS, criarPiracicaba, geometriaCanoa, noCaminho, pecasDoBoneco } from '../src/piracicaba.js';
import { GALPOES, CHAMINES, criarEngenho, dentroDoEngenho, lugaresDoEngenho, perfilChamine } from '../src/engenho.js';

const SLUG = '2-maratona-de-piracicaba-2027-05-02';
const local = JSON.parse(fs.readFileSync(new URL(`../public/locais/${SLUG}.json`, import.meta.url), 'utf8'));
const MAIN = fs.readFileSync(new URL('../src/main.js', import.meta.url), 'utf8');
const pistas = Object.fromEntries(refinarDistancias(local.corrida_distancias.map((d) => ({ ...d }))).map((d) => [d.rotulo, new PistaReal(d.percurso, { exagero: 0 })]));
const emDe = (P) => (s) => P.em(Math.max(0, Math.min(P.total, s)));

test('todo item cai na prova, nas duas distâncias, e do lado de fora da calçada', () => {
  for (const [d, P] of Object.entries(pistas)) {
    for (const [k, c] of Object.entries(ITENS)) assert.ok(P.passagensPerto(...c.onde, 16).length > 0, `${d} ${k}`);
    for (const b of BONECOS) { const q = P.passagensPerto(...b.onde, 16)[0], p = P.em(q.s), x = p.x + Math.cos(p.ang) * b.d, z = p.z + Math.sin(p.ang) * b.d; assert.ok(P.pertoDe(x, z).dist > 9.4, `${d} bonecos a ${P.pertoDe(x, z).dist.toFixed(1)} m`); }
    const q = P.passagensPerto(...ITENS.pamonha.onde, 16)[0], p = P.em(q.s); for (const [ao, fora] of [[0, 9.4], [4.4, 8.9], [-2, 9.4]]) { const x = p.x - Math.cos(p.ang) * fora - Math.sin(p.ang) * ao, z = p.z - Math.sin(p.ang) * fora + Math.cos(p.ang) * ao; assert.ok(P.pertoDe(x, z).dist > 8, `${d} pamonha`); }
  }
});

test('os galpões e as chaminés do Engenho ficam a mais de 12 m do eixo da prova', () => {
  for (const [d, P] of Object.entries(pistas)) for (const l of lugaresDoEngenho((a, b) => P.paraLocal(a, b))) for (const u of [-0.5, -0.25, 0, 0.25, 0.5]) for (const w of [-0.5, 0, 0.5]) {
    const x = l.x + Math.cos(l.giro) * u * l.larg + Math.sin(l.giro) * w * l.prof, z = l.z - Math.sin(l.giro) * u * l.larg + Math.cos(l.giro) * w * l.prof;
    assert.ok(P.pertoDe(x, z).dist > 12, `${d}: ${P.pertoDe(x, z).dist.toFixed(1)} m`);
  }
});

test('um galpão não entra no outro e a chaminé fica fora deles', () => {
  const P = pistas['5K'], L = lugaresDoEngenho((a, b) => P.paraLocal(a, b));
  L.forEach((a, i) => L.forEach((b, j) => { if (i === j) return; for (const u of [-0.49, 0, 0.49]) for (const w of [-0.49, 0, 0.49]) { const x = a.x + Math.cos(a.giro) * u * a.larg + Math.sin(a.giro) * w * a.prof, z = a.z - Math.sin(a.giro) * u * a.larg + Math.cos(a.giro) * w * a.prof; assert.ok(!dentroDoEngenho([b], x, z), `${i} em ${j}`); } }));
});

test('barcos e pedalinhos ficam a mais de 9 m do eixo (os do Divino chegam perto da ponte, sem passar por baixo dela)', () => {
  for (const [d, P] of Object.entries(pistas)) {
    for (const b of BARCOS) { const pts = b.por.map((q) => P.paraLocal(...q)); for (let ds = -320; ds <= 40; ds += 5) { const p = noCaminho(b.em, pts, ds); assert.ok(P.pertoDe(p.x, p.z).dist > 9, `${d} barco ${b.cor} a ${ds}`); } }
    for (const c of NA_AGUA) { const p = P.paraLocal(...c.onde); assert.ok(P.pertoDe(p.x, p.z).dist - c.r > 9, `${d} pedalinho ${c.onde}`); }
  }
});

test('o caminho do barco não pula e termina no último ponto', () => {
  const pts = [{ x: 0, z: 0 }, { x: 10, z: 0 }, { x: 10, z: 20 }], em = [-100, -50, 0]; let a = noCaminho(em, pts, -120);
  assert.deepEqual([a.x, a.z], [0, 0]); for (let ds = -119; ds < 20; ds++) { const b = noCaminho(em, pts, ds); assert.ok(Math.hypot(b.x - a.x, b.z - a.z) < 0.6); a = b; } assert.deepEqual([a.x, a.z], [10, 20]);
});

test('as peças são leves e bem formadas', () => {
  const ok = (g, max, nome) => { const p = g.attributes.position, n = p.count / 3; assert.ok(n < max, `${nome}: ${n} triângulos`); for (const v of p.array) assert.ok(Number.isFinite(v), nome); assert.ok(g.attributes.color && g.attributes.normal, nome); };
  CENAS.forEach((f, i) => ok(f(), 11000, `cena ${i}`)); ok(geometriaCanoa(), 1600, 'canoa');
  for (const pose of ['pe', 'acena', 'sentado']) assert.ok(pecasDoBoneco({ pose }).length > 30);
  const e = criarEngenho({ lugar: (a, b) => pistas['5K'].paraLocal(a, b), chao: () => 0, texturas: false }); assert.ok(e.triangulos < 14000); assert.equal(e.malhas.length, 3); for (const m of e.malhas) for (const v of m.geometry.attributes.position.array) assert.ok(Number.isFinite(v)); e.descartar();
  assert.equal(Math.max(...CHAMINES.map((c) => c.altura)), 41); assert.equal(perfilChamine(41, 2.1).at(-1)[1], 41); assert.equal(GALPOES.length, 3);
});

function jogo(rotulo) {
  const P = pistas[rotulo], scene = new THREE.Scene(), e = { modo: 'jogando', s: 0, x: 0, z: 0 }, avisos = [], sons = [];
  const J = criarPiracicaba({ scene, estado: () => e, em: emDe(P), lugar: (a, b) => P.paraLocal(a, b), passagens: (a, b) => P.passagensPerto(a, b, 16), chao: () => 0, agua: () => -5, aviso: (t) => avisos.push(t), tocar: (n) => sons.push(n) });
  const correr = (passo = 2) => { for (let s = 0; s <= P.total; s += passo) { const p = P.em(s); Object.assign(e, { s, x: p.x, z: p.z }); J.atualizar(0.1); } };
  return { J, P, scene, e, avisos, sons, correr };
}

test('cada item aparece e dá o recado uma vez por corrida', () => {
  for (const d of ['5K', '10K']) {
    const g = jogo(d); g.J.definir(); g.J.montar(); g.correr();
    assert.deepEqual([...g.avisos].sort(), Object.values(ITENS).map((c) => c.recado).sort(), d); assert.ok(g.sons.includes('pregao'));
    g.e.modo = 'fim'; g.J.atualizar(0.1); assert.equal(g.J.extras().length, 0); g.e.modo = 'jogando'; g.correr(4); assert.equal(g.avisos.length, 2 * Object.keys(ITENS).length, `${d}: de novo na corrida seguinte`);
    g.J.limpar(); assert.equal(g.scene.children.length, 0); assert.equal(g.J.els(), null);
  }
});

test('na corrida do robô e nas medições (teste-manual) os itens também valem', () => {
  const g = jogo('5K'); g.J.definir(); g.J.montar(); g.e.modo = 'teste-manual'; g.correr(); assert.equal(g.avisos.length, Object.keys(ITENS).length);
});

test('longe dos itens nada é desenhado; a gente dos barcos só existe com eles na tela', () => {
  const g = jogo('5K'); g.J.definir(); g.J.montar(); const p = g.P.em(1200); Object.assign(g.e, { s: 1200, x: p.x, z: p.z }); g.J.atualizar(0.1);
  const i = g.J.info(); assert.equal(i.gente, 0); for (const k of ['engenho', 'barcos', 'bonecos', 'pamonha']) assert.equal(i[k].visivel, false, k);
  const s = g.J.els().barcos.ss[0] - 60, q = g.P.em(s); Object.assign(g.e, { s, x: q.x, z: q.z }); g.J.atualizar(0.1); assert.equal(g.J.info().barcos.visivel, true); assert.ok(g.J.extras().length >= 20);
  for (const x of g.J.extras()) assert.ok(x.m.elements.every(Number.isFinite) && /^[fm]_/.test(x.clipe) && x.clipe[0] === x.g);
});

test('a torcida sai só do lado e do trecho de cada item', () => {
  const g = jogo('5K'); g.J.definir(); const s = g.J.els().engenho.ss[0]; assert.equal(g.J.semTorcida(s, -1), true); assert.equal(g.J.semTorcida(s - 200, -1), false); assert.equal(g.J.semTorcida(g.J.els().pamonha.ss[0], 1), false);
  let sem = 0; for (let m = 0; m < g.P.total; m += 5) for (const l of [-1, 1]) if (g.J.semTorcida(m, l)) sem += 5; assert.ok(sem < 0.13 * 2 * g.P.total, `${sem} m sem torcida`);
  const p = g.P.em(s), q = lugaresDoEngenho((a, b) => g.P.paraLocal(a, b))[0]; assert.equal(g.J.ocupaPonto(q.x, q.z), true); assert.equal(g.J.ocupaPonto(p.x, p.z), false);
});

test('só cenário: não cria obstáculo e só vale na Maratona de Piracicaba', () => {
  const fonte = fs.readFileSync(new URL('../src/piracicaba.js', import.meta.url), 'utf8'); assert.ok(!/addEntidade|pontos \+=|moedas/.test(fonte));
  assert.equal(MAIN.match(/ piracicaba: true/g).length, 1); assert.ok(new RegExp(`slug: '${SLUG}'[\\s\\S]{0,1400}? piracicaba: true`).test(MAIN));
  for (const c of Object.values(ITENS)) assert.ok([...c.recado].length <= 50, c.recado);
});
