import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, statSync } from 'node:fs';
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { pecasEstrada, RAIO, EIXO_T, EIXO_F, TUBO_ALTO } from '../ecologico/bici-estrada.js';
import { BICI, RODA } from '../ecologico/carro-antigo.js';
import { deNariz } from '../ecologico/carros.js';
import * as B from '../ecologico/velodromo-lugares.js';
import * as Q from '../ecologico/quarteirao-lugares.js';

const arq = new URL('../public/modelos/carro-antigo.glb', import.meta.url), glb = () => { const d = readFileSync(arq); return JSON.parse(d.subarray(20, 20 + d.readUInt32LE(12)).toString()); }, fonte = (f) => readFileSync(new URL('../' + f, import.meta.url), 'utf8');

test('o corpo do carro tem três níveis, vidros e peso de jogo', () => {
  const j = glb(), tri = j.nodes.map((n) => j.accessors[j.meshes[n.mesh].primitives[0].indices].count / 3); assert.deepEqual(j.nodes.map((n) => n.name), ['perto', 'meio', 'longe', 'vidros']);
  assert.ok(tri[0] <= 20100 && tri[1] <= 9100 && tri[2] <= 1700 && tri[3] < 2000, `${tri}`); assert.ok(statSync(arq).size < 950 * 1024); const { min, max } = j.accessors[0];
  assert.ok(Math.abs(max[2] - min[2] - 4.03) < 0.02 && max[0] - min[0] < 1.62 && max[1] > 1.38 && max[1] < 1.46, 'tamanho de carro desse tipo, rebaixado'); assert.equal(j.nodes[3].extras.borrachas.length, 8, 'três janelas de cada lado, para-brisa e vidro de trás');
});

test('a bicicleta tem medida de bicicleta e três níveis', () => {
  const tri = []; for (const d of [0, 1, 2]) { const g = mergeGeometries(pecasEstrada(d)); g.computeBoundingBox(); const { min, max } = g.boundingBox; tri.push(g.attributes.position.count / 3); assert.ok(Math.abs(min.y) < 0.004, 'apoiada no chão'); assert.ok(max.z - min.z > 1.62 && max.z - min.z < 1.7, `${max.z - min.z} m`); assert.ok(max.y > 0.98 && max.y < 1.05); assert.ok(max.x - min.x < 0.5);
    for (const n of ['position', 'normal', 'color', 'mr']) assert.ok(g.attributes[n].array.every(Number.isFinite), n); assert.ok(g.attributes.mr.array.every((v) => v >= 0 && v <= 1)); }
  assert.ok(tri[0] < 2200 && tri[1] < 10000 && tri[2] < 20000, `${tri}`); assert.equal(EIXO_T[0], RAIO); assert.equal(EIXO_F[0], RAIO); assert.ok(EIXO_F[1] - EIXO_T[1] > 0.96 && EIXO_F[1] - EIXO_T[1] < 1.02, 'entre-eixos');
});

/** até onde a traseira vem em cada ponto (x, y): devolve fundo(x, y), em metros, 9 onde não tem carro */
function traseira() {
  const d = readFileSync(arq), n = d.readUInt32LE(12), j = glb(), bin = d.subarray(28 + n), pr = j.meshes[j.nodes[0].mesh].primitives[0], A = j.accessors[pr.attributes.POSITION], va = j.bufferViews[A.bufferView], I = j.accessors[pr.indices], vi = j.bufferViews[I.bufferView], H = 0.01, W = 180, Y = 150, D = new Float32Array(W * Y).fill(9);
  const ponto = (t) => { const o = (va.byteOffset || 0) + (A.byteOffset || 0) + bin.readUInt16LE((vi.byteOffset || 0) + (I.byteOffset || 0) + t * 2) * (va.byteStride || 12); return [0, 4, 8].map((k) => bin.readFloatLE(o + k)); };
  for (let t = 0; t < I.count; t += 3) { const [a, b, c] = [ponto(t), ponto(t + 1), ponto(t + 2)]; if (Math.min(a[2], b[2], c[2]) > -0.9) continue; const k = 12; for (let u = 0; u <= k; u++) for (let v = 0; v <= k - u; v++) { const w = k - u - v, q = [0, 1, 2].map((e) => (a[e] * u + b[e] * v + c[e] * w) / k), i = Math.round((q[0] + 0.9) / H), h = Math.round(q[1] / H); if (i >= 0 && i < W && h >= 0 && h < Y) D[h * W + i] = Math.min(D[h * W + i], q[2]); } }
  return (x, y) => { let m = 9; const i = Math.round((x + 0.9) / H), h = Math.round(y / H); for (let p = -1; p <= 1; p++) for (let q = -1; q <= 1; q++) { const a = i + p, b = h + q; if (a >= 0 && a < W && b >= 0 && b < Y) m = Math.min(m, D[b * W + a]); } return m; };
}

test('a bicicleta fica reta, encostada na traseira, com as rodas em cima do para-choque e sem entrar no carro', () => {
  const g = mergeGeometries(pecasEstrada(1)).scale(BICI.k, BICI.k, BICI.k).rotateY(-Math.PI / 2).translate(BICI.x, BICI.sobe, BICI.z); g.computeBoundingBox(); const { min, max } = g.boundingBox; assert.ok(min.x > -0.786 && max.x < 0.786, `não sobra dos lados do carro: ${min.x} a ${max.x}`);
  const fundo = traseira(), p = g.attributes.position; let folga = 9; for (let i = 0; i < p.count; i++) { const f = fundo(p.getX(i), p.getY(i)); if (f < 5) folga = Math.min(folga, f - p.getZ(i)); } assert.ok(folga > 0.01, `entra ${folga} m no carro`); assert.ok(folga < 0.1, `longe do carro: ${folga} m`);
  for (const e of [EIXO_T, EIXO_F]) { const x = BICI.x - e[1] * BICI.k; let topo = 0; for (let y = 0.2; y < 0.5; y += 0.005) if (fundo(x, y) < BICI.z) topo = y; assert.ok(topo > 0.3 && BICI.sobe - topo < 0.04, `roda a ${BICI.sobe - topo} m do para-choque`); } assert.ok(TUBO_ALTO[0] * BICI.k + BICI.sobe > 0.95);
  // a corrente fica para fora: na bicicleta ela está em x negativo, que aqui vira z mais longe do carro
  const v = new THREE.Vector3(-0.06, 0.27, 0).applyAxisAngle(new THREE.Vector3(0, 1, 0), -Math.PI / 2); assert.ok(v.z < 0); assert.ok(RODA.raio > RODA.aro);
});

test('a vaga 21 está livre e o carro com a bicicleta cabe entre as faixas', () => {
  const { riscos, carros } = B.vagasE, { vaga, u, v } = B.CARRO_ANTIGO, a = riscos[vaga], b = riscos[vaga + 1]; assert.ok(u - 0.8 > a[0][0] && u + 0.8 < b[0][0]); assert.ok(v + BICI.z > a[0][1] - 0.1 && v + 2.02 < a[1][1] + 0.1, 'do risco de trás ao da frente'); for (const c of carros) assert.ok(Math.abs(c[0] - u) > 2, `carro em ${c[0]}`);
  const m = B.MURETA_E.map(([p, q]) => q - v).filter((d) => d > 0); assert.ok(Math.min(...m) > 2.02 || v + 2.02 < 70.6, 'não entra na mureta');
});

test('todo carro dos estacionamentos novos fica no comprimento da vaga, não atravessado', () => {
  // estacionar() vira o modelo (nariz em +z) em giro + 90 graus; deNariz desconta isso
  const nariz = (a) => { const g = deNariz(a) + Math.PI / 2; return [Math.sin(g), Math.cos(g)]; }, V = B.VELO.a, r = (() => { const [p, q] = B.vagasE.riscos[10].map(([u, v]) => B.doVelo(u, v)); const d = [q[0] - p[0], q[1] - p[1]], l = Math.hypot(...d); return d.map((x) => x / l); })();
  for (const [, , , a] of B.vagasE.carros) { const n = nariz(a - V); assert.ok(Math.abs(n[0] * r[0] + n[1] * r[1]) > 0.99, `giro ${a}`); }
  const L = Q.VAGAS_L.carros; for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) { const d = [L[j][0] - L[i][0], L[j][1] - L[i][1]], l = Math.hypot(...d); if (l > 3.2) continue; const n = nariz(L[i][3]); assert.ok(Math.abs(n[0] * d[0] + n[1] * d[1]) / l < 0.5, `vizinhos ${i} e ${j} ficam lado a lado, não em fila`); }
});

test('sem marca nem nome: nada escrito no carro, na bicicleta ou nos textos deles', () => { for (const f of ['ecologico/carro-antigo.js', 'ecologico/bici-estrada.js', 'scripts/ecologico/carro-antigo.py']) assert.doesNotMatch(fonte(f), /volks|\bvw\b|fusca|beetle|coppi|instagram/i, f); });
