// Bairro atrás das lojas da avenida (ecologico/bairro.js): casas nos lotes, ruas livres e chão que não some debaixo da grama.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { criarBairro, dentroDoVale, ARVORES_BAIRRO } from '../ecologico/bairro.js';
import { LOTES, RUAS_B } from '../ecologico/bairroDados.js';
import { AFASTA, PREDIOS_LESTE } from '../ecologico/comercio-leste.js';
import { soloLonge } from '../ecologico/relevo.js';

const g = criarBairro(), meio = (P, z) => { if (z <= P[0][0]) return P[0][1]; for (let i = 1; i < P.length; i++) if (z <= P[i][0]) return P[i - 1][1] + (P[i][1] - P[i - 1][1]) * (z - P[i - 1][0]) / (P[i][0] - P[i - 1][0]); return P[P.length - 1][1]; };
test('bairro: lotes medidos, com casas, terrenos vazios e piscinas', () => {
  assert.ok(LOTES.length > 250); const vazios = LOTES.filter((l) => l[6]).length; assert.ok(vazios > 40 && vazios < 80, `${vazios} vazios`); assert.ok(LOTES.filter((l) => l[9]).length > 20);
  for (const [a0, a1, f0, f1, z0, z1, vago, U] of LOTES) { const D = Math.abs(f0 + f1 - a0 - a1) / 2; assert.ok(z1 - z0 > 10 && z1 - z0 < 14 && D > 6 && D < 37, `lote ${a0},${z0}: ${D}`); if (!vago) assert.ok(U[0] >= 0 && U[0] < U[1] && U[1] < U[2] && U[2] <= D + 0.5, `casa fora do lote ${a0},${z0}: ${U} de ${D}`); }
});
test('bairro: nenhuma casa no asfalto nem dentro das lojas da avenida', () => {
  const lojas = Object.values(PREDIOS_LESTE).map((P) => [Math.min(...P.map((p) => p[0])), Math.max(...P.map((p) => p[0])), Math.max(...P.map((p) => p[1]))]);
  for (const c of g.userData.casas) { const zs = c.z - (c.x < 105 ? 0 : AFASTA(c.x)); for (const [P, l] of RUAS_B) if (zs > P[0][0] && zs < P[P.length - 1][0]) assert.ok(Math.abs(c.x - meio(P, zs)) > l / 2 + c.w / 2 - 0.6, `casa na rua em ${c.x},${c.z}`); for (const [x0, x1, z1] of lojas) if (c.x > x0 && c.x < x1) assert.ok(c.z - c.d / 2 > z1 - 2.5, `casa dentro da loja em ${c.x},${c.z}`); }
});
test('bairro: tudo no pé do morro do satélite e antes do fim do vale', () => {
  for (const c of g.userData.casas) { const h = c.y - soloLonge(c.x, c.z); assert.ok(h > 0.9 && h < 7, `casa voando ou enterrada: ${h}`); assert.ok(dentroDoVale(c.x, c.z)); } for (const [x, z] of ARVORES_BAIRRO) assert.ok(dentroDoVale(x, z));
  let tri = 0; for (const o of g.children) { const p = o.geometry.attributes.position; tri += p.count / 3 * (o.count ?? 1); assert.ok(p.array.every(Number.isFinite)); if (!o.isInstancedMesh) for (let i = 0; i < p.count; i += 97) { const n = o.geometry.attributes.normal; assert.ok(n.getY(i) > 0.5, 'chão virado para baixo'); } } assert.ok(tri < 130000, `${tri} triângulos`); assert.ok(g instanceof THREE.Group);
});
test('bairro: a grama não cobre as ruas nem os lotes', async () => {
  const { anotaPisos, terrenoSul } = await import('../ecologico/relevo.js'); anotaPisos([]); const T = terrenoSul(new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }), g.userData.pontos), P = g.userData.pontos, R = new THREE.Raycaster(), pe = new THREE.Vector3(0, -1, 0); T.updateMatrixWorld(); let ruins = 0, n = 0;
  for (let i = 0; i < P.length; i += 3 * 23) { R.set(new THREE.Vector3(P[i] + 0.01, 200, P[i + 2] + 0.01), pe); const [q] = R.intersectObject(T); if (!q) continue; n++; if (q.point.y > P[i + 1] + 0.01) ruins++; } assert.ok(n > 800, `só ${n}`); assert.ok(ruins < n * 0.01, `${ruins} de ${n} cobertos`);
});
test('bairro: ruas sem cotovelo', async () => {
  const { RITA, MASCHIETTO, DONDA } = await import('../ecologico/bairroDados.js'); const vira = (P) => { let m = 0; for (let i = 2; i < P.length; i++) { const a = Math.atan2(P[i][1] - P[i - 1][1], P[i][0] - P[i - 1][0]), b = Math.atan2(P[i - 1][1] - P[i - 2][1], P[i - 1][0] - P[i - 2][0]); m = Math.max(m, Math.abs(a - b)); } return m * 180 / Math.PI; };
  RUAS_B.forEach(([P], i) => assert.ok(vira(P) < (i < 3 ? 0.5 : i === 3 ? 14 : 5), `rua ${i} vira ${vira(P)}° num ponto só`)); for (const P of [RITA, MASCHIETTO, ...[1, 2, 3, 4].map((k) => DONDA.map((r) => [r[0], r[k]]))]) assert.ok(vira(P) < 6, `${vira(P)}°`);
});
