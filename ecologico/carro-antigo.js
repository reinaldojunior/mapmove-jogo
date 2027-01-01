// Carro antigo rebaixado, verde-petróleo metálico, parado no estacionamento do velódromo com a bicicleta azul no suporte de trás.
// VISTO nas telas que o dono do jogo mandou (só referência; nada delas está no jogo). O corpo saiu do Meshy e passou por scripts/ecologico/carro-antigo.py; rodas, estribo, farol, suporte e bicicleta são feitos aqui, em código.
// Sem marca, emblema ou letra; placa lisa. Medidas de um carro desse tipo, comum: APROXIMADO. Planta do carro: nariz para +z, chão em y = 0, esquerda de quem dirige em +x.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { V } from '../taquaral/pecas.js';
import { acabar } from './acabamento.js';
import { encolher } from './carros.js';
import { pecasEstrada, veste, cano, mangueira, CROMO, ESCOVADO, FOSCO, PLASTICO, TUBO_ALTO, RAIO, EIXO_T, EIXO_F } from './bici-estrada.js';

export const TINTA_CARRO = 0x38565f, RODA = { raio: 0.318, aro: 0.222, z: [1.33, -1.112], fora: 0.752, largura: 0.19 }, BICI = { z: -1.895, sobe: 0.385, k: 0.87, x: 0.08 }; // BICI: plano da bicicleta, encostada na traseira com as rodas em cima do para-choque; quanto elas ficam do chão, tamanho e centro. Na medida real (1,68 m) ela sobrava dos lados e, na altura do para-choque, ficava 40 cm para fora (dono, 01/01/2027)
const PRATA = 0xd9dcde, PRETO = 0x141517, FAROL = [0.527, 0.523, 1.802, 0.096]; // farol: lado, altura, frente, raio

/** material das peças em código: cor por vértice e, em mr, metal e aspereza de cada uma */
export function matMr(nivel = 0) {
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, metalness: 1, side: THREE.DoubleSide }); m.onBeforeCompile = (s) => {
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec2 mr; varying vec2 vMr;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvMr = mr;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vMr;').replace('#include <roughnessmap_fragment>', 'float roughnessFactor = vMr.y;').replace('#include <metalnessmap_fragment>', 'float metalnessFactor = vMr.x;'); }; m.customProgramCacheKey = () => 'mr'; return acabar(m, 'liso', nivel);
}
/** lataria metálica: a cor entra só onde o canal alfa diz que é tinta; o resto fica como está na textura */
function matCorpo(mapa, nivel) {
  const m = new THREE.MeshStandardMaterial({ map: mapa, roughness: 0.28, metalness: 0.42 }); mapa.anisotropy = nivel > 1 ? 2 : 8; const cor = { value: new THREE.Color(TINTA_CARRO) };
  m.onBeforeCompile = (s) => { s.uniforms.uTinta = cor; s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec3 uTinta;')
    .replace('#include <map_fragment>', 'vec4 tx = texture2D(map, vMapUv); float lata = clamp(tx.a * 2.0 - 1.0, 0.0, 1.0), claro = max(tx.r, max(tx.g, tx.b)); diffuseColor.rgb = mix(tx.rgb, tx.rgb * uTinta * 1.25, lata);')
    .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = mix(mix(0.8, 0.3, smoothstep(0.1, 0.5, claro)), roughness, lata);').replace('#include <metalnessmap_fragment>', 'float metalnessFactor = metalness * lata;'); };
  m.shadowSide = THREE.DoubleSide; m.customProgramCacheKey = () => 'carro-antigo'; return acabar(m, 'carro', nivel);
}

/** roda de aro fundo polido, malha preta de raios cruzados, parafusos prateados e miolo vermelho. Centro na origem, face de fora em +x */
function pecasRoda(det) {
  const L = [], poe = (...g) => L.push(...g), { raio, aro, largura: w } = RODA, N = [14, 26, 72][det], volta = (P, cor, mr, n = N) => poe(veste(new THREE.LatheGeometry(P.map(([r, x]) => new THREE.Vector2(r, x)), n).rotateZ(-Math.PI / 2), cor, mr));
  volta([[aro, -w], [raio - 0.02, -w - 0.004], [raio - 0.004, -w + 0.016], [raio, -w + 0.05], [raio, -0.05], [raio - 0.004, -0.016], [raio - 0.02, 0.003], [raio - 0.05, 0.008], [aro + 0.004, 0.001], [aro - 0.002, -0.006]].filter((_, i) => det > 1 || ![2, 4, 5, 9].includes(i)), PRETO, FOSCO); // pneu baixo
  volta([[aro + 0.003, 0.003], [aro - 0.004, 0.006], [aro - 0.01, 0.001], [aro - 0.013, -0.006]], PRATA, CROMO); volta([[aro - 0.013, -0.006], [aro - 0.02, -0.03], [aro - 0.03, -0.062], [aro - 0.05, -0.07]], 0xe2e4e6, [1, 0.16]); volta([[aro - 0.05, -0.07], [aro - 0.055, -w + 0.01]], 0x1a1b1d, FOSCO); // borda e bacia polidas
  if (!det) { volta([[aro - 0.05, -0.071], [0.03, -0.06], [0, -0.06]], 0x141517, PLASTICO); volta([[0.03, -0.05], [0, -0.045]], 0xb3262a, PLASTICO); return L; }
  volta([[aro - 0.05, -w + 0.05], [0.02, -w + 0.05]], 0x0d0d0e, FOSCO); volta([[0.15, -0.115], [0.06, -0.115]], 0x8f9397, ESCOVADO, det > 1 ? 32 : 14); // fundo escuro e disco
  { const g = new THREE.TorusGeometry(0.128, 0.02, 6, 12, 1.25).rotateY(Math.PI / 2).rotateX(-0.2).translate(-0.108, 0, 0); poe(veste(g, 0xc01f23, PLASTICO)); } // pinça vermelha
  const k = det > 1 ? 20 : 15, ra = aro - 0.046, rb = 0.046; for (let i = 0; i < k; i++) { const a = i / k * Math.PI * 2; for (const s of [1, -1]) { const b = a + s * 0.82, A = V(-0.066, Math.sin(b) * ra, Math.cos(b) * ra), B = V(-0.05, Math.sin(a) * rb, Math.cos(a) * rb), M = A.clone().lerp(B, 0.5).multiplyScalar(1).setX(-0.049); poe(cano(A, M, 0.0052, 0.0052, PRETO, PLASTICO, det > 1 ? 5 : 3, false), cano(M, B, 0.0052, 0.006, PRETO, PLASTICO, det > 1 ? 5 : 3, false)); } }
  if (det > 1) for (let i = 0; i < 30; i++) { const a = i / 30 * Math.PI * 2; poe(veste(new THREE.CylinderGeometry(0.0042, 0.0048, 0.006, 6).rotateZ(-Math.PI / 2).translate(-0.064, Math.sin(a) * (aro - 0.04), Math.cos(a) * (aro - 0.04)), PRATA, CROMO)); }
  volta([[0.056, -0.06], [0.055, -0.047], [0.045, -0.043], [0.036, -0.043]], PRETO, PLASTICO, det > 1 ? 28 : 12); volta([[0.036, -0.045], [0.0355, -0.036], [0.031, -0.034]], PRATA, CROMO, det > 1 ? 28 : 12); volta([[0.031, -0.036], [0.027, -0.0325], [0, -0.031]], 0xb5292b, PLASTICO, det > 1 ? 28 : 12); return L;
}

/** estribo, farol, suporte e bicicleta, numa malha só */
function pecasFixas(det, { borrachas = [], fios = [] } = {}) {
  const L = [], poe = (...g) => L.push(...g), n = [4, 7, 12][det], caixa = (x, y, z, w, h, d, cor, mr) => veste(new THREE.BoxGeometry(w, h, d).translate(x, y, z), cor, mr);
  for (const zz of RODA.z) for (const s of [1, -1]) for (const g of pecasRoda(det)) poe(g.clone().rotateY(s > 0 ? 0 : Math.PI).translate(s * RODA.fora, RODA.raio, zz));
  for (const s of [1, -1]) { // estribo de borracha cinza com frisos e a beira prateada; aro cromado e lente do farol
    poe(caixa(s * 0.683, 0.187, -0.05, 0.13, 0.014, 1.42, 0x77797a, FOSCO), caixa(s * 0.752, 0.184, -0.05, 0.012, 0.03, 1.44, PRATA, CROMO)); if (det) for (let i = 0; i < 6; i++) poe(caixa(s * (0.632 + i * 0.02), 0.196, -0.05, 0.007, 0.006, 1.41, 0x9a9c9c, FOSCO));
    const f = new THREE.Vector3(s * FAROL[0], FAROL[1], FAROL[2]); poe(veste(new THREE.TorusGeometry(FAROL[3], 0.0095, det ? 7 : 4, [14, 24, 40][det]).translate(f.x, f.y, f.z), PRATA, CROMO)); if (det) poe(veste(new THREE.SphereGeometry(0.2, [8, 20, 40][det], [3, 5, 8][det], 0, Math.PI * 2, 0, Math.asin(FAROL[3] / 0.2)).rotateX(Math.PI / 2).translate(f.x, f.y, f.z - 0.2 * Math.cos(Math.asin(FAROL[3] / 0.2))), (x, y) => (Math.hypot(x - f.x, y - f.y) < 0.026 ? 0xfffdf2 : 0xcfd7dc), [0.35, 0.12])); }
  for (const s of [1, -1]) { // lanterna de três cores e pisca em gota, com base cromada
    const k = [8, 12, 30][det], lente = new THREE.SphereGeometry(1, k, 16, 0, Math.PI, 0, Math.PI).scale(0.089, 0.104, 0.056).rotateY(Math.PI).toNonIndexed(), p = lente.attributes.position, meio = (i) => { const j = i - i % 3; return (p.getY(j) + p.getY(j + 1) + p.getY(j + 2)) / 3; }, cores = Array.from({ length: p.count }, (_, i) => (meio(i) > 0.0398 ? 0xd98116 : meio(i) > -0.0398 ? 0x9c1018 : 0xc4c2be)), M = new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(-0.08, -s * 0.16, 0)).setPosition(s * 0.57, 0.53, -1.683); // as divisas caem nas linhas da malha
    poe(veste(lente, (x, y, z, i) => cores[i], [0, 0.16]).applyMatrix4(M), veste(new THREE.TorusGeometry(1, 0.085, det ? 6 : 3, k).scale(0.091, 0.107, 0.09).applyMatrix4(M), PRATA, CROMO));
    poe(veste(new THREE.SphereGeometry(1, k, det ? 10 : 5).scale(0.034, 0.022, 0.07).rotateX(0.35).translate(s * 0.425, 0.752, 1.475), PRATA, CROMO), veste(new THREE.SphereGeometry(1, k, det ? 10 : 5).scale(0.0275, 0.026, 0.05).rotateX(0.35).translate(s * 0.425, 0.765, 1.49), 0xdcc27c, [0, 0.14])); }
  poe(caixa(0, 0, 0, 0.4, 0.13, 0.006, 0x2b2c2e, PLASTICO).rotateX(0.33).translate(0, 0.575, -1.765), caixa(0, 0, 0, 0.388, 0.118, 0.006, 0xc9cbca, PLASTICO).rotateX(0.33).translate(0, 0.576, -1.768)); // placa lisa
  if (det) poe(mangueira([V(0, 0.56, 1.845), V(0, 0.55, 1.885), V(0, 0.51, 1.925), V(0, 0.47, 1.932), V(0, 0.45, 1.91)], 0.0085, PRATA, CROMO, 4, n)); // puxador do capô
  if (det) for (const B of borrachas) { const P = []; for (let i = 0; i < B.length; i += 3) P.push(V(B[i], B[i + 1], B[i + 2])); poe(veste(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(P, true), det > 1 ? 64 : 26, 0.0085, det > 1 ? 6 : 4, true), 0x101113, [0, 0.6])); }
  for (const B of fios) { const P = []; for (let i = 0; i < B.length; i += 3) P.push(V(B[i], B[i + 1], B[i + 2])); poe(veste(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(P), [12, 33, 66][det], 0.0042, det > 1 ? 6 : 4), 0xd8cc62, [0, 0.35])); } // linha amarela
  // suporte de porta-malas: dois montantes rente à tampa, com pé no para-choque e ganchos em cima, berço no tubo de cima e um calço para cada roda
  const c = (x, y, z) => V(x, y, z), yb = (TUBO_ALTO[0] - 0.0265) * BICI.k + BICI.sobe, zb = BICI.z, X = [-0.2, 0.1], zm = -1.8, R = RAIO * BICI.k, PT = [0x1b1c1e, PLASTICO]; // X: onde os braços pegam o tubo; zm: plano dos montantes
  for (const x of X) { poe(mangueira([c(x, 0.37, -1.95), c(x, 0.415, -1.905), c(x, 0.47, -1.84), c(x, 0.55, zm), c(x, 0.8, zm), c(x, yb - 0.04, zm), c(x, yb, zm - 0.03), c(x, yb, zb), c(x, yb + 0.03, zb - 0.032)], 0.0125, ...PT, det ? 5 : 2, n)); poe(mangueira([c(x, yb - 0.05, zm), c(x, 1.01, -1.6), c(x, 0.99, -1.41)], 0.007, ...PT, det ? 5 : 2, n)); poe(caixa(x, yb + 0.004, zb, 0.034, 0.03, 0.05, 0x0f0f10, FOSCO), caixa(x, yb + 0.034, zb, 0.026, 0.008, 0.038, 0xb3262a, PLASTICO), caixa(x, 0.368, -1.955, 0.05, 0.022, 0.06, 0x0f0f10, FOSCO), caixa(x, 0.68, zm + 0.055, 0.04, 0.05, 0.1, 0x0f0f10, FOSCO)); }
  for (const y of [0.56, 0.98]) poe(cano(c(X[0] - 0.02, y, zm), c(X[1] + 0.02, y, zm), 0.0105, 0.0105, ...PT, n));
  poe(cano(c(BICI.x - 0.588 * BICI.k - 0.07, 0.373, zb), c(BICI.x + 0.4 * BICI.k + 0.07, 0.373, zb), 0.0105, 0.0105, ...PT, n)); // barra dos calços
  for (const x of [BICI.x - EIXO_F[1] * BICI.k, BICI.x - EIXO_T[1] * BICI.k]) { const arco = (r, z, q) => Array.from({ length: 5 }, (_, i) => { const a = (i / 4 - 0.5) * q; return c(x + Math.sin(a) * r, BICI.sobe + R - Math.cos(a) * r, zb + z); }); for (const z of [-0.017, 0.017]) poe(mangueira(arco(R - 0.004, z, 0.62), 0.006, ...PT, det ? 3 : 1, n)); poe(mangueira(arco(R + 0.005, 0, 0.62), 0.007, ...PT, det ? 3 : 1, n)); poe(caixa(x, BICI.sobe + 0.016, zb, 0.02, 0.044, 0.036, 0xb3262a, PLASTICO)); } // calço em arco e cinta
  // a bicicleta fica de lado, com a corrente para fora e a frente para a direita do carro
  for (const g of pecasEstrada(det)) poe(g.scale(BICI.k, BICI.k, BICI.k).rotateY(-Math.PI / 2).translate(BICI.x, BICI.sobe, BICI.z));
  return L;
}

export async function criarCarroAntigo({ loader, nivel = 0, x = 0, z = 0, giro = 0, chao = () => 0 }) {
  const { scene } = await loader.loadAsync('/modelos/carro-antigo.glb'), o = (n) => scene.getObjectByName(n), mapa = nivel ? await encolher(o('perto').material.map, nivel > 1 ? 512 : 1024) : o('perto').material.map, g = new THREE.Group(); g.name = 'carro antigo';
  const corpo = matCorpo(mapa, nivel), mr = matMr(nivel), vidro = new THREE.MeshStandardMaterial({ color: 0x1b2528, roughness: 0.05, metalness: 0.9, transparent: true, opacity: 0.38, side: THREE.DoubleSide, depthWrite: false });
  // cada malha traz os níveis em fila; a distância só muda o trecho desenhado, e a sombra das peças usa um trecho mais simples
  const det = nivel ? [1, 0] : [2, 1, 0], nomes = nivel ? ['meio', 'longe'] : ['perto', 'meio', 'longe'], corte = nivel ? [12] : [13, 34]; let k = 0;
  const fila = (nome, geo, n, mat, sombra) => { const ini = n.map((_, i) => n.slice(0, i).reduce((a, b) => a + b, 0)), m = new THREE.Mesh(geo, mat), vai = (i) => geo.setDrawRange(ini[i], n[i]); m.name = nome; m.castShadow = m.receiveShadow = true; m.onBeforeShadow = () => vai(Math.max(k, sombra)); m.onAfterShadow = () => vai(k); m.userData.niveis = n.map((q) => q / 3); m.userData.vai = vai; vai(0); g.add(m); return m; };
  const I = nomes.map((n) => o(n).geometry.index.array), corpoG = o('perto').geometry.clone(), idx = new Uint16Array(I.reduce((a, b) => a + b.length, 0)); I.reduce((a, b) => (idx.set(b, a), a + b.length), 0); corpoG.setIndex(new THREE.BufferAttribute(idx, 1)); corpoG.computeBoundingSphere();
  const P = det.map((d) => mergeGeometries(pecasFixas(d, o('vidros').userData))), pecasG = mergeGeometries(P); pecasG.computeBoundingSphere();
  const malhas = [fila('carro antigo: corpo', corpoG, I.map((i) => i.length), corpo, 0), fila('carro antigo: peças', pecasG, P.map((q) => q.attributes.position.count), mr, 1)];
  const J = new THREE.Mesh(o('vidros').geometry, vidro); J.name = 'carro antigo: vidros'; J.renderOrder = 2; g.add(J);
  const S = Math.sin(giro), K = Math.cos(giro), perto = (dz, dx = 0) => chao(x + dz * S + dx * K, z + dz * K - dx * S), nz = (perto(-1.2) - perto(1.2)) / 2.4, nx = (perto(0, -0.7) - perto(0, 0.7)) / 1.4; // assenta as quatro rodas na inclinação do piso
  g.position.set(x, (perto(1.2) + perto(-1.2)) / 2, z); g.quaternion.setFromUnitVectors(V(0, 1, 0), V(nx, 1, nz).normalize()).premultiply(new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), giro)); g.updateMatrixWorld(true);
  const tocos = [[1.3, 0, 1], [0, 0, 1], [-1.3, 0, 1], [BICI.z, 0.45, 0.42], [BICI.z, -0.45, 0.42]].map(([dz, dx, r]) => [x + dz * S + dx * K, z + dz * K - dx * S, r]); // corpo e bicicleta não se atravessam
  return { g, malhas, tocos, atualizar(cam) { const d = cam.position.distanceTo(g.position), i = corte.filter((c) => d > c).length; if (i !== k) { k = i; for (const m of malhas) m.userData.vai(k); } } };
}
