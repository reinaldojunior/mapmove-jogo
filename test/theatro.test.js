// Theatro Municipal da cidade nova: arquivo, lados, encaixe na calçada e grade de evento. Documento: docs/graficos/theatro.md
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as THREE from 'three';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { partesVistas, nivelDoTheatro, gradeDoEvento, montarTheatro } from '../src/cidade/theatro.js';
import { semMiolo } from '../src/cidade/index.js';
import { PistaReal } from '../src/pista.js';
import { JANELA } from '../src/percursoAjustado.js';
import { LIMITE_CALCADA } from '../src/regras.js';

const PASTA = 'public/cidade/corrida-da-virada-sp/', indice = JSON.parse(fs.readFileSync(PASTA + 'indice.json')), ficha = indice.monumentos[0];
const percurso = Object.values(JSON.parse(fs.readFileSync('public/percursos/corrida-da-virada-sp.json')).distancias)[0].percurso;
const pista = new PistaReal(percurso, { exagero: 0, janela: JANELA }), O = pista.paraLocal(...indice.origem);
await MeshoptDecoder.ready;
const arq = fs.readFileSync(PASTA + ficha.arquivo), nj = arq.readUInt32LE(12), J = JSON.parse(arq.subarray(20, 20 + nj)), BIN = arq.subarray(28 + nj), malha = J.meshes[0], prim = malha.primitives[0];
const TIPOS = { 5120: Int8Array, 5121: Uint8Array, 5122: Int16Array, 5123: Uint16Array, 5125: Uint32Array };
function ler(i) {
  const a = J.accessors[i], v = J.bufferViews[a.bufferView], e = v.extensions.EXT_meshopt_compression, d = new Uint8Array(e.count * e.byteStride);
  MeshoptDecoder.decodeGltfBuffer(d, e.count, e.byteStride, BIN.subarray(e.byteOffset, e.byteOffset + e.byteLength), e.mode, e.filter); return { v: new TIPOS[a.componentType](d.buffer), passo: e.byteStride / TIPOS[a.componentType].BYTES_PER_ELEMENT, n: a.count };
}
const pos = ler(prim.attributes.POSITION), cam = ler(prim.attributes._CAMADA), idx = ler(prim.indices), faixas = malha.extras.faixas, k = 1 / malha.extras.porMetro;
const ponto = (i) => [pos.v[i * pos.passo] * k, pos.v[i * pos.passo + 1] * k, -pos.v[i * pos.passo + 2] * k]; // u, altura, v
const noJogo = (u, v) => [O.x + ficha.origem[0] + u * ficha.u[0] + v * ficha.v[0], O.z + ficha.origem[1] + u * ficha.u[1] + v * ficha.v[1]];

test('um desenho só: três níveis e a sombra, cada lado numa faixa contínua da lista', () => {
  assert.equal(J.meshes.length, 1); assert.equal(malha.primitives.length, 1); assert.equal(J.images, undefined); assert.equal(J.materials, undefined);
  for (const n of ['2', '1']) { const f = faixas[n]; assert.equal(f.length, 7); for (let i = 1; i < 7; i++) assert.equal(f[i][0], f[i - 1][0] + f[i - 1][1]); assert.equal(f[2][1], f[5][1]); assert.equal(f[0][1], f[6][1]); }
  for (const f of Object.values(faixas)) for (const [a, c] of f) assert.ok(a >= 0 && a + c <= idx.n && c % 3 === 0);
  const tri = (n) => faixas[n].slice(0, 5).reduce((t, [, c]) => t + c / 3, 0);
  assert.ok(tri('2') <= 105000, `perto ${tri('2')}`); assert.ok(tri('1') <= 32000, `médio ${tri('1')}`); assert.ok(tri('0') <= 8000, `longe ${tri('0')}`); assert.ok(tri('-1') <= 1000, `sombra ${tri('-1')}`);
  assert.ok(arq.length <= 2.1 * 1048576); for (let i = 0; i < idx.n; i += 97) assert.ok(idx.v[i] < pos.n);
});

test('nenhum lado é figurante: laterais, fundos e coroamento têm detalhe próximo ao da fachada principal', () => {
  const [R, E, T, F, W] = faixas['2'].map(([, c]) => c / 3), porMetro = { fundos: R / 43, praca: E / 88, rua: W / 88, frente: F / 43 }; // triângulos por metro de fachada
  assert.ok(Math.abs(E - W) / E < 0.05, 'as duas laterais têm o mesmo cuidado'); assert.ok(T > 10000, 'cúpula, telhados e platibandas modelados');
  for (const [lado, t] of Object.entries(porMetro)) assert.ok(t > 240, `${lado}: ${Math.round(t)} triângulos por metro`);
});

test('a planta não foi cortada nem encolhida para caber: largura, fundo e a quina da ala são os do mapa', () => {
  const [f0, f1] = [faixas['2'][0][0], faixas['2'][4][0] + faixas['2'][4][1]]; let u0 = 9e9, u1 = -9e9, v1 = -9e9, topo = -9e9, quina = 9e9;
  for (let i = f0; i < f1; i++) { const [u, y, v] = ponto(idx.v[i]); u0 = Math.min(u0, u); u1 = Math.max(u1, u); v1 = Math.max(v1, v); topo = Math.max(topo, y); if (y > 0 && y < 9 && u > 25) quina = Math.min(quina, pista.pertoDe(...noJogo(u, v), 60).dist); }
  assert.ok(u1 >= 27.2 && u0 <= -27.2, `${u0} a ${u1}`); assert.ok(v1 >= 88); assert.ok(topo > 38 && topo < 43);
  assert.ok(quina > 5 && quina < 6.1, `quina a ${quina.toFixed(2)} m do eixo`);
});

test('assenta no chão da prova sem mexer nele', () => {
  const geo = new THREE.BufferGeometry(); for (const [n, d, t] of [['position', pos, 3], ['normal', ler(prim.attributes.NORMAL), 3], ['uv', ler(prim.attributes.TEXCOORD_0), 2], ['color', ler(prim.attributes.COLOR_0), 4], ['_camada', cam, 1]]) geo.setAttribute(n, new THREE.InterleavedBufferAttribute(new THREE.InterleavedBuffer(d.v, d.passo), t, 0, n === 'normal' || n === 'color'));
  geo.setIndex(new THREE.BufferAttribute(idx.v, 1));
  const m = montarTheatro({ geo, extras: malha.extras, ficha, O, altura: () => -72, material: new THREE.MeshBasicMaterial(), qualidade: 0 });
  assert.equal(m.userData.chao, -72 - ficha.assento.desce); const p = new THREE.Vector3(0, 0, 0).applyMatrix4(m.matrixWorld); assert.ok(Math.hypot(p.x - O.x - ficha.origem[0], p.z - O.z - ficha.origem[1]) < 1e-6);
  assert.ok(Math.abs(m.matrixWorld.determinant() * malha.extras.porMetro ** 3 - 1) < 1e-3, 'sem espelhar nem deformar');
  m.onBeforeShadow(); assert.equal(m.geometry.drawRange.count, faixas['-1'][0][1]);
});

test('os lados desenhados formam sempre uma faixa contínua e incluem o que a câmera vê', () => {
  for (let u = -90; u <= 90; u += 3) for (let v = -60; v <= 150; v += 3) for (const y of [-3, 2, 15, 60]) {
    const [a, b] = partesVistas(u, v, y), tem = new Set(); assert.ok(a >= 0 && b <= 6 && a <= b); for (let i = a; i <= b; i++) tem.add('RETFWTR'[i]);
    if (u > 28) assert.ok(tem.has('E')); if (u < -28) assert.ok(tem.has('W')); if (v < 0) assert.ok(tem.has('F')); if (v > 89) assert.ok(tem.has('R'));
    if (Math.abs(u) > 34 || v < 12 || v > 89) assert.ok(tem.has('T'), `coroamento some em ${u}, ${v}, ${y}`);
  }
  assert.ok(nivelDoTheatro(10, 0) === 2 && nivelDoTheatro(10, 2) === 1 && nivelDoTheatro(400, 0) === 0);
});

test('a grade de evento é só desenho: longe do asfalto, em volta da quina, sem regra nem obstáculo', () => {
  const fonte = fs.readFileSync('src/cidade/theatro.js', 'utf8'); assert.doesNotMatch(fonte, /from '\.\.?\/.*(regras|recordes|pista|percurso)/);
  const jogo = fs.readFileSync('src/main.js', 'utf8'); assert.doesNotMatch(jogo, /grade-do-evento|gradeDoEvento|indice\.grades/);
  assert.equal(indice.grades.length, 1); const g = gradeDoEvento({ pista, altura: () => 0, ficha: indice.grades[0], material: null }).geometry, P = g.attributes.position; let perto = 9e9, longe = 0;
  for (let i = 0; i < P.count; i++) { const d = pista.pertoDe(P.getX(i), P.getZ(i), 60).dist; perto = Math.min(perto, d); longe = Math.max(longe, d); }
  assert.ok(perto > 4.9, `a ${perto.toFixed(2)} m do eixo`); assert.ok(longe < LIMITE_CALCADA + 1.2); assert.ok(g.index.count / 3 < 3000);
});

test('árvore sem o miolo: menos triângulos, a mesma silhueta', () => {
  const bola = (x, r) => new THREE.IcosahedronGeometry(r, 1).translate(x, 0, 0), junta = (l) => { const p = l.flatMap((g) => [...g.attributes.position.array]), g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); return g; };
  const a = junta([bola(0, 1), bola(0.9, 0.8)]), b = semMiolo(a); assert.ok(b.attributes.position.count < a.attributes.position.count && b.attributes.position.count > a.attributes.position.count * 0.5);
  a.computeBoundingBox(); b.computeBoundingBox(); assert.ok(a.boundingBox.min.distanceTo(b.boundingBox.min) < 1e-6 && a.boundingBox.max.distanceTo(b.boundingBox.max) < 1e-6);
});
