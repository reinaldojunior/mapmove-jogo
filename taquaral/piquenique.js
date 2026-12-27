// Área de piquenique do OpenStreetMap, no bosque ao lado do caminho principal: mesas de madeira com bancos, chão de terra batida, lixeiras, toalhas na grama e gente.
// O lugar é o do mapa; a quantidade e a posição das mesas são aproximadas (a vista de cima só mostra as copas).
import * as THREE from 'three';
import { caixa, barra, pinta, matPecas, V } from './pecas.js';
import { quadro, caixaDe, malha, repete, matReboco, letreiros, onde } from './construcao.js';

const PI = Math.PI;
export const PIQUENIQUE = { x: -442, z: -134.6, POLI: [[-444.52, -122.54], [-432.15, -134.41], [-439.37, -142.97], [-452.3, -131.51]], VISTA: [-437.5, -144.6] };
// [x, z, rumo] de cada mesa e [x, z, rumo, cor] de cada toalha
export const MESAS_P = [[-446.6, -130.2, 0.3], [-441.2, -130.2, -0.8], [-438.8, -135.6, 0.5], [-440.8, -139.8, -0.4], [-449.2, -134.6, 1.1], [-444.8, -133.7, -0.2], [-433.6, -128.4, 0.9], [-438.6, -126.2, 0.2], [-435.6, -147.4, -0.5]];
export const TOALHAS = [[-430.4, -146.8, 0.4, 0xc8262c], [-441.6, -146.8, -0.3, 0x2a78cf]];
function mesa() { const p = [], M = 0xa0673a, M2 = 0x8c5a36; for (let i = 0; i < 5; i++) p.push(caixa(2.0, 0.05, 0.15, [0, 0.75, -0.33 + i * 0.165], i % 2 ? M : M2)); for (const s of [-1, 1]) { for (let i = 0; i < 2; i++) p.push(caixa(2.0, 0.05, 0.14, [0, 0.45, s * (0.7 + i * 0.16)], i ? M : M2)); for (const u of [-0.7, 0.7]) p.push(barra(V(u, 0, s * 0.72), V(u, 0.74, s * 0.24), 0.05, 0x6d4a30, 0.05, 4), caixa(0.08, 0.08, 1.74, [u, 0.4, 0], 0x6d4a30)); } return p; }
const comida = () => [caixa(0.34, 0.2, 0.24, [0.3, 0.88, 0.05], 0x3a74b8), caixa(0.36, 0.04, 0.26, [0.3, 0.99, 0.05], 0xf4f4f0), pinta(new THREE.CylinderGeometry(0.13, 0.1, 0.05, 12).translate(-0.25, 0.8, -0.1), 0xf4f4f0), pinta(new THREE.SphereGeometry(0.06, 8, 6).translate(-0.28, 0.85, -0.1), 0xd64a2a), pinta(new THREE.SphereGeometry(0.06, 8, 6).translate(-0.2, 0.85, -0.05), 0xe6b422), pinta(new THREE.CylinderGeometry(0.045, 0.05, 0.3, 8).translate(-0.6, 0.92, 0.12), 0xd96a1c), pinta(new THREE.CylinderGeometry(0.035, 0.03, 0.1, 8).translate(0.02, 0.82, 0.2), 0xc8262c), pinta(new THREE.CylinderGeometry(0.035, 0.03, 0.1, 8).translate(-0.45, 0.82, -0.2), 0xffffff)];

export function criarPiquenique() {
  const g = new THREE.Group(), caixas = [], obst = [], gente = [], q = MESAS_P.map(([x, z, a]) => quadro(x, z, a)); g.add(repete(mesa(), matPecas, q.map((o) => o.matriz(0, 0))), repete(comida(), matPecas, q.filter((_, i) => i % 3 !== 2).map((o) => o.matriz(0, 0))));
  const terra = matReboco(); terra.polygonOffset = true; terra.polygonOffsetFactor = terra.polygonOffsetUnits = -2; g.add(malha(MESAS_P.map(([x, z], i) => pinta(new THREE.CircleGeometry(2.1 + (i % 3) * 0.3, 14).rotateX(-PI / 2).scale(1, 1, 0.8).rotateY(i).translate(x, 0.012 + i * 0.0006, z), 0x9a7350)), terra)); // terra batida debaixo das mesas
  q.forEach((o, i) => { caixas.push(caixaDe(o, 0, 0, 2, 1.9)); if (i === 2 || i === 8) return; for (const [j, u, s] of [[0, -0.5, 1], [1, 0.45, 1], [2, -0.4, -1], [3, 0.5, -1]]) if ((i * 5 + j * 3) % 7 >= 2) gente.push([...o.em(u, s * 0.78), -o.ang + (s > 0 ? PI : 0), 'sit_chair_idle_relaxed_01', j === 3 || i === 4 && j === 1]); });
  const pano = []; for (const [x, z, a, cor] of TOALHAS) { const o = quadro(x, z, a), m = o.matriz(0, 0); for (let i = 0; i < 6; i++) for (let j = 0; j < 5; j++) pano.push(caixa(0.36, 0.012, 0.36, [-0.9 + i * 0.36, 0.05, -0.72 + j * 0.36], (i + j) % 2 ? 0xf6f3ea : cor).applyMatrix4(m)); pano.push(caixa(0.42, 0.24, 0.28, [0.1, 0.17, 0.1], 0xa8713f).applyMatrix4(m), caixa(0.44, 0.03, 0.3, [0.1, 0.3, 0.1], 0x8c5a36).applyMatrix4(m)); obst.push([x, z, 1.15]); for (const [u, w] of [[-0.55, -0.35], [0.6, 0.45]]) gente.push([...o.em(u, w), Math.atan2(-u, -w) - a, 'chao', false]); } g.add(malha(pano));
  const lix = []; for (const [x, z] of [[-433.4, -138.8], [-451.8, -138], [-445.4, -122.4]]) { lix.push(pinta(new THREE.CylinderGeometry(0.24, 0.2, 0.62, 12).translate(x, 0.62, z), 0x1f4f9e), pinta(new THREE.CylinderGeometry(0.25, 0.25, 0.06, 12).translate(x, 0.93, z), 0x173f80), barra(V(x, 0, z), V(x, 0.4, z), 0.04, 0x8a8f92)); obst.push([x, z, 0.5]); }
  const X = -431.8, Z = -142.4; lix.push(caixa(0.1, 1.25, 0.1, [X - 0.7, 0.62, Z], 0x6d4a30), caixa(0.1, 1.25, 0.1, [X + 0.7, 0.62, Z], 0x6d4a30), caixa(1.7, 0.42, 0.06, [X, 1.05, Z], 0x1f5a3c)); g.add(malha(lix), letreiros([0, PI].map((r) => ({ t: 'ÁREA DE PIQUENIQUE', w: 1.62, h: 0.34, m: onde(X, 1.05, Z + (r ? -0.035 : 0.035), r) })))); obst.push([X - 0.6, Z, 0.45], [X + 0.6, Z, 0.45]);
  return { g, caixas, obst, gente };
}
