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

test('a bicicleta fica fora do chão, atrás do para-choque e sem encostar no carro', () => {
  const g = mergeGeometries(pecasEstrada(1)).scale(BICI.k, BICI.k, BICI.k).rotateY(-Math.PI / 2).translate(BICI.x, BICI.sobe, BICI.z); g.computeBoundingBox(); assert.ok(g.boundingBox.min.y > 0.2); assert.ok(g.boundingBox.min.x > -0.786 && g.boundingBox.max.x < 0.786, `não sobra dos lados do carro: ${g.boundingBox.min.x} a ${g.boundingBox.max.x}`); const p = g.attributes.position; let perto = -9; for (let i = 0; i < p.count; i++) if (p.getY(i) < 0.75) perto = Math.max(perto, p.getZ(i)); assert.ok(perto < -2.05, `peça de baixo a ${perto}`); assert.ok(TUBO_ALTO[0] * BICI.k + BICI.sobe > 0.95);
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
