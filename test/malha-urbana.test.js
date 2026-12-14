// Malha urbana unificada (Etapa 2, piloto): o gerador (scripts/urbano/malha.py) em redes de teste e as contas do jogo
// (src/malhaUrbana.js). O gerador precisa de Python com shapely e mapbox_earcut; sem eles, os testes do gerador são pulados.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { medirSuperficies } from '../scripts/inspecao/superficies.mjs';
import { montarMalhaUnificada, decodificar } from '../src/malhaUrbana.js';

const GERADOR = new URL('../scripts/urbano/malha.py', import.meta.url).pathname;
const temPython = spawnSync('python3', ['-c', 'import shapely, mapbox_earcut'], { encoding: 'utf8' }).status === 0;
const pula = temPython ? false : 'sem python3 com shapely e mapbox_earcut';

// casas espalhadas (é cidade: rua com calçada), fora das ruas
const casas = [];
for (let x = -150; x <= 150; x += 30) for (let z = -150; z <= 150; z += 30) casas.push([0, x + 13, z + 13]);
const reta = (x0, z0, x1, z1, n = 20) => Array.from({ length: n + 1 }, (_, i) => [x0 + (x1 - x0) * i / n, z0 + (z1 - z0) * i / n]);

function gerar(ruas, caixa = [-100, -100, 100, 100]) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'malha-')), ent = path.join(dir, 'percurso.json'), sai = path.join(dir, 'malha.json');
  fs.writeFileSync(ent, JSON.stringify({ ruas, casas }));
  const r = spawnSync('python3', [GERADOR, ent, '--caixa=' + caixa.join(','), '--saida', sai], { encoding: 'utf8' });
  assert.equal(r.status, 0, r.stderr);
  const m = JSON.parse(fs.readFileSync(sai, 'utf8'));
  for (const cls of Object.values(m.camadas)) for (const k of Object.keys(cls)) cls[k] = decodificar(cls[k]);
  return m;
}
const delta = (l) => l.map((v, i) => v - (i ? l[i - 1] : 0));
const marca = (t) => { let hw = 0; return t.map((i) => { const c = hw - i; if (i === hw) hw++; return c; }); };
// mede como o inspetor (plano: ponte 6 m acima, calçada e grama 0,2 m acima do asfalto), na caixa menos 15 m
function medir(m) {
  const TIPO = { asfalto: 0, calcada: 1, grama: 2 }, out = [];
  for (const [cam, cls] of Object.entries(m.camadas)) for (const [cl, d] of Object.entries(cls)) {
    const y = (cam === 'ponte' ? 6 : 0) + (cl === 'asfalto' ? 0 : 0.2);
    for (let k = 0; k < d.t.length; k += 3) { out.push(TIPO[cl]); for (const i of [d.t[k], d.t[k + 1], d.t[k + 2]]) out.push(d.v[2 * i] / m.escala, y, d.v[2 * i + 1] / m.escala); }
  }
  const [X0, Z0, X1, Z1] = m.caixa;
  return medirSuperficies(new Float32Array(out), { x0: X0 + 15, z0: Z0 + 15, x1: X1 - 15, z1: Z1 - 15 });
}
// o que cobre o ponto (x, z): lista de 'camada/classe'
function em(m, x, z) {
  const achou = [];
  for (const [cam, cls] of Object.entries(m.camadas)) for (const [cl, d] of Object.entries(cls)) {
    const V = (i) => [d.v[2 * i] / m.escala, d.v[2 * i + 1] / m.escala];
    for (let k = 0; k < d.t.length; k += 3) {
      const [a, b, c] = [V(d.t[k]), V(d.t[k + 1]), V(d.t[k + 2])];
      const s = (p, q) => (q[0] - p[0]) * (z - p[1]) - (q[1] - p[1]) * (x - p[0]);
      const s1 = s(a, b), s2 = s(b, c), s3 = s(c, a);
      if ((s1 >= 0 && s2 >= 0 && s3 >= 0) || (s1 <= 0 && s2 <= 0 && s3 <= 0)) { achou.push(`${cam}/${cl}`); break; }
    }
  }
  return achou;
}
// triângulos pequenos (grade de 4 m): o corte na faixa da prova, no jogo, é feito por vértice
function lados(m) {
  let max = 0;
  for (const cls of Object.values(m.camadas)) for (const d of Object.values(cls)) for (let k = 0; k < d.t.length; k += 3)
    for (let j = 0; j < 3; j++) { const a = d.t[k + j], b = d.t[k + (j + 1) % 3]; max = Math.max(max, Math.hypot(d.v[2 * a] - d.v[2 * b], d.v[2 * a + 1] - d.v[2 * b + 1]) / m.escala); }
  return max;
}
const limpo = (r) => { assert.equal(r.frestas.length, 0, 'frestas'); assert.equal(r.sobreposto.length, 0, 'asfalto sobreposto'); assert.equal(r.invasao.length, 0, 'calçada sobre asfalto'); };

test('cruzamento em T, em X e torto: asfalto contínuo, sem fresta nem sobreposição', { skip: pula }, () => {
  const m = gerar([
    [7, reta(-140, 0, 140, 0), 'residential', 0],
    [7, reta(0, 0, 0, 140), 'residential', 0], // T
    [7, reta(60, -140, 60, 140), 'residential', 0], // X
    [7, reta(-140, -120, -30, 0), 'residential', 0], // torto (~48°)
  ]);
  limpo(medir(m));
  assert.ok(lados(m) <= 4 * Math.SQRT2 + 0.01, `lado maior ${lados(m)}`);
  for (const [x, z] of [[0, 0], [60, 0], [-30, 0], [0, 3], [3, 3.2], [60, 5], [-35, -4]]) assert.deepEqual(em(m, x, z), ['chao/asfalto'], `asfalto em ${x},${z}`);
  // calçada dos dois lados e esquina arredondada contornando o cruzamento
  assert.deepEqual(em(m, 20, 4.6), ['chao/calcada']); assert.deepEqual(em(m, 4.6, 4.6), ['chao/calcada']);
  assert.deepEqual(em(m, 20, 20), [], 'miolo da quadra fica vazio');
});

test('avenida de pista dupla: o canteiro fica entre as pistas, sem asfalto por cima', { skip: pula }, () => {
  const m = gerar([
    [7, reta(-140, 6, 140, 6), 'primary', 0, 1],
    [7, reta(140, -6, -140, -6), 'primary', 0, 1],
  ]);
  limpo(medir(m));
  assert.deepEqual(em(m, 0, 0), ['chao/grama'], 'canteiro');
  assert.deepEqual(em(m, 0, 6), ['chao/asfalto']); assert.deepEqual(em(m, 0, -6), ['chao/asfalto']);
});

test('ruas paralelas próximas não viram uma só: a calçada separa as duas', { skip: pula }, () => {
  const m = gerar([
    [6, reta(-140, 0, 140, 0), 'residential', 0],
    [6, reta(-140, 9, 140, 9), 'residential', 0],
  ]);
  limpo(medir(m));
  assert.deepEqual(em(m, 0, 4.5), ['chao/calcada'], 'entre as duas ruas');
  assert.deepEqual(em(m, 0, 0), ['chao/asfalto']); assert.deepEqual(em(m, 0, 9), ['chao/asfalto']);
});

test('viaduto: a ponte fica numa camada própria por cima da rua de baixo, sem se misturar', { skip: pula }, () => {
  const m = gerar([
    [7, reta(-140, 0, 140, 0), 'residential', 0],
    [8, reta(0, -140, 0, -40, 7), 'primary', 0], [8, reta(0, -40, 0, 40, 7), 'primary', 1], [8, reta(0, 40, 0, 140, 7), 'primary', 0], // sem vértice em comum: passa por cima
  ]);
  limpo(medir(m));
  const aqui = em(m, 0, 0);
  assert.ok(aqui.includes('ponte/asfalto') && aqui.includes('chao/asfalto'), `ponte sobre a rua: ${aqui}`);
  assert.deepEqual(em(m, 20, 0), ['chao/asfalto'], 'a rua de baixo segue inteira');
  assert.ok(em(m, 0, 25).includes('ponte/asfalto'));
});

test('jogo: altura no perfil da rua e corte na faixa da prova', () => {
  // uma rua reta em x, cruzando a prova (eixo z = 0, rua da prova correndo em x = 0)
  const linha = reta(-60, 0, 60, 0, 40), quad = (x0, z0, x1, z1) => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];
  const V = [], R = [], Sv = [], T = [];
  for (let x0 = -60; x0 < 60; x0 += 4) { const x1 = x0 + 4; // células de 4 m, como as do gerador
    const b = V.length / 2;
    for (const [x, z] of quad(x0, -3.5, x1, 3.5)) { V.push(x * 1000, z * 1000); R.push(0); Sv.push(Math.round((x + 60) * 10)); }
    T.push(b, b + 1, b + 2, b, b + 2, b + 3);
  }
  const malha = { escala: 1000, caixa: [-60, -10, 60, 10], ruas: [{ w: 7, tipo: 'residential', ponte: false, linha, nos: [-1, -1] }], nos: [],
    camadas: { chao: { asfalto: { x: delta(V.filter((_, i) => i % 2 === 0)), z: delta(V.filter((_, i) => i % 2)), r: delta(R), s: delta(Sv), t: marca(T), p: [], g: [] } } } };
  const mu = montarMalhaUnificada({ malha, deDados: (X, Z) => [X, Z], altB: (x) => 0.05 * x, perto: (x) => ({ d: Math.abs(x) }), chaveDe: () => 0 });
  const tris = [];
  mu.escrever(0, (cl, a, b, c) => tris.push([a, b, c]), () => {});
  assert.ok(tris.length > 0);
  for (const t of tris) for (const v of t) {
    assert.ok(Math.abs(v[0]) >= 4.3 - 1e-6, `asfalto dentro da prova em x=${v[0]}`); // a rua que cruza vem até a beira do asfalto da prova
    if (Math.abs(v[0]) < 16) assert.ok(v[1] - 0.05 * v[0] > 0.015 && v[1] - 0.05 * v[0] < 0.085, `perto da prova, no nível dela (+ 2-8 cm) em x=${v[0]}`);
  }
  assert.ok(mu.coberta(reta(-50, 0, 50, 0, 30)), 'a rua antiga em cima da rua da malha sai');
  assert.ok(!mu.coberta(reta(-50, 6, 50, 6, 30)) && !mu.coberta(reta(0, -50, 0, 50, 30)), 'a vizinha e a que cruza ficam');
});

test('rotatória: o anel e os braços se ligam e a ilha do meio continua aberta', { skip: pula }, () => {
  const anel = Array.from({ length: 41 }, (_, i) => [18 * Math.cos(i / 40 * 2 * Math.PI), 18 * Math.sin(i / 40 * 2 * Math.PI)]);
  const m = gerar([
    [8, anel, 'secondary', 0, 1],
    [7, reta(18, 0, 140, 0, 20), 'residential', 0], [7, reta(-18, 0, -140, 0, 20), 'residential', 0],
    [7, reta(0, 18, 0, 140, 20), 'residential', 0], [7, reta(0, -18, 0, -140, 20), 'residential', 0],
  ]);
  limpo(medir(m));
  assert.ok(!em(m, 0, 0).includes('chao/asfalto'), 'ilha sem asfalto');
  for (const [x, z] of [[18, 0], [12.7, 12.7], [25, 0], [0, -25]]) assert.deepEqual(em(m, x, z), ['chao/asfalto'], `asfalto em ${x},${z}`);
});

test('borda da malha: a rua de fora fica com um toco até o corte reto, e dali em diante é da rua antiga', { skip: pula }, () => {
  // a rua em z = 0 encosta na caixa; a de x = 80 não (fica de fora): no cruzamento (80, 0) a malha termina no corte
  const m = gerar([[7, reta(-140, 0, 140, 0, 28), 'residential', 0], [8, reta(80, -140, 80, 140, 28), 'residential', 0]], [-30, -30, 30, 30]);
  limpo(medir(m));
  const no = m.nos.find((n) => Math.hypot(n.x - 80, n.z) < 0.01);
  assert.ok(no && no.corte >= no.R, `corte ${no?.corte} R ${no?.R}`);
  const L = no.corte;
  for (const sg of [1, -1]) {
    assert.deepEqual(em(m, 80 + 3, sg * (L - 0.3)), ['chao/asfalto'], 'toco até o corte');
    assert.deepEqual(em(m, 80 - 3, sg * (L - 0.3)), ['chao/asfalto']);
    assert.deepEqual(em(m, 80 + 5.5, sg * (L - 0.3)), ['chao/calcada'], 'calçada do toco até o corte');
    for (const x of [77, 80, 83, 85.5]) assert.deepEqual(em(m, x, sg * (L + 0.3)), [], `nada além do corte em ${x}`);
  }
  assert.deepEqual(em(m, 80, 0), ['chao/asfalto']);
});
