// Mundo Vivo no Parque Ecológico: superfícies de foto (Poly Haven, CC0), grama em lâminas, árvores de folha de foto e gente animada
// (Microsoft Rocketbox, MIT). São as peças do parque do Taquaral, usadas daqui sem mudar nada lá: este arquivo só entrega a elas os lugares deste parque.
import { DECK, PASSARELAS } from './deck.js';
import { CALCADA_ALCA, CAMINHO_JARDIM, CAMINHO_JARDIM_N, TRAVESSIA } from './alca-lugares.js';
import * as THREE from 'three';
import { vestir, CAM } from '../taquaral/mundo.js';
import { criarGramado } from '../taquaral/grama.js';
import { criarVegetacao } from './vegetacao.js';
import { criarPovo } from '../taquaral/povo.js';
import { ALTO_AV, ARQUIB, ARQUIB_PEQ, ARVORES, BANCOS, CAMINHO, CORREGO, curvaAv, soloBase } from './entorno.js';
import { solo, texturaDoRelevo, RELEVO_GLSL } from './relevo.js';
import { HALF } from './skatepark.js';
import { SOLO_GLSL } from './oeste.js';
import { CAMINHO_N, CAMINHO_N2, CICLO_N } from './norte.js';
import { CAMINHO_ESTACIONA, VOLTA_LAGO } from './caminhos.js';
import { MOITAS } from './lago.js';
import { ARQ, GIRO, paraMundo } from './leste-lugares.js';
import { noDegrau } from './bicicross-tracado.js';
import { MOITAS_ILHA } from './ruina.js';
import { pisoDoEntorno } from './pecasEntorno.js';
import { acabar, OCLUSAO, OCLUSAO_GLSL } from './acabamento.js';
import { QUENTES, QUENTES_GLSL } from './quentes.js';

// ─── superfícies: a cor medida nas fotos continua mandando; a foto da superfície só dá o grão, as manchas e o relevo ───
const mat = (cam, metros, o = {}, m = {}) => vestir(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, side: THREE.DoubleSide, ...m }), cam, metros, o);
export function criarMateriais(nivel = 0) {
  const ac = (m, tipo) => acabar(m, tipo, nivel), M = { grama: ac(mat(CAM.grama, 2.6, { forca: 0.8 }), 'grama'), asfalto: ac(mat(CAM.asfalto, 1.7, { forca: 0.55, relevo: 0.8 }), 'asfalto'), concreto: ac(mat(CAM.concreto, 2.7, { forca: 0.6 }), 'concreto'), terra: ac(mat(CAM.terra, 2.4, { forca: 0.85 }), 'terra'), pista: ac(mat(CAM.concreto, 3.3, { forca: 0.4, relevo: 0.5 }), 'pista'), liso: ac(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.52, side: THREE.DoubleSide }), 'liso') }; // o grão do asfalto diminuiu: com 3,1 m por foto a brita ficava do tamanho de um punho
  // a foto do asfalto é marrom e a do concreto puxa para o bege: acerto de cor medido contra as fotos do parque
  M.asfalto.color.setRGB(1.6, 2.35, 2.6); M.pista.color.setRGB(1.12, 1.17, 1.32); M.concreto.color.setRGB(1.05, 1.1, 1.2);
  M.mural = (map) => { const m = mat(CAM.concreto, 3.3, { forca: 0.4, relevo: 0.5 }, { map }); m.color.copy(M.pista.color); return ac(m, 'pista'); };
  M.tinta = (map) => { const m = mat(CAM.asfalto, 2.4, { forca: 0.35, relevo: 0.6 }, { map, vertexColors: false, alphaTest: 0.5, roughness: 0.95, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2 }); m.color.setRGB(0.9, 1.02, 1.06); return ac(m, 'pista'); }; return M; // tinta nova: o desenho por cima do mesmo concreto
}

// ─── onde a grama nasce: tudo que é piso, peça ou construção vira vermelho nesta imagem, então a grama nunca fura um piso ───
export function criarMascara(pecas, { X0 = -100, Z0 = -110, LADO = 260, PX = 2048, extra } = {}) {
  const c = document.createElement('canvas'); c.width = c.height = PX; const g = c.getContext('2d', { willReadFrequently: true }), k = PX / LADO; g.fillStyle = '#000'; g.fillRect(0, 0, PX, PX); g.setTransform(k, 0, 0, k, -X0 * k, -Z0 * k); g.fillStyle = g.strokeStyle = '#f00'; g.lineWidth = 0.24; g.lineJoin = 'round';
  let tri = 0; const solta = () => { g.fill('nonzero'); g.stroke(); g.beginPath(); tri = 0; }, foraX = X0 + LADO + 1, foraZ = Z0 + LADO + 1; // em lotes pequenos: um caminho só com tudo levava meio minuto para pintar
  g.beginPath(); for (const o of pecas) { const p = o.attributes.position, ix = o.index, n = ix ? ix.count : p.count; for (let i = 0; i < n; i += 3) { const q = [0, 1, 2].map((j) => (ix ? ix.getX(i + j) : i + j)); if (q.every((j) => p.getX(j) < X0 - 1) || q.every((j) => p.getX(j) > foraX) || q.every((j) => p.getZ(j) < Z0 - 1) || q.every((j) => p.getZ(j) > foraZ)) continue; if (Math.min(...q.map((j) => p.getY(j) - solo(p.getX(j), p.getZ(j)))) > 0.5) continue; const [A, B, C] = q.map((j) => [p.getX(j), p.getZ(j)]); if ((B[0] - A[0]) * (C[1] - A[1]) < (C[0] - A[0]) * (B[1] - A[1])) q.reverse(); /* todos no mesmo sentido: cima e baixo da mesma laje não se anulam */ q.forEach((j, r) => (r ? g.lineTo(p.getX(j), p.getZ(j)) : g.moveTo(p.getX(j), p.getZ(j)))); g.closePath(); if (++tri > 250) solta(); } } solta(); extra?.(g);
  const D = g.getImageData(0, 0, PX, PX).data, t = new THREE.CanvasTexture(c); t.flipY = false; t.generateMipmaps = false; t.minFilter = t.magFilter = THREE.LinearFilter; t.colorSpace = THREE.NoColorSpace;
  const cor = new THREE.DataTexture(new Uint8Array([100, 128, 60, 255]), 1, 1); cor.colorSpace = THREE.SRGBColorSpace; cor.needsUpdate = true; const longe = new THREE.DataTexture(new Uint8Array([255]), 1, 1, THREE.RedFormat); longe.needsUpdate = true;
  const naGrama = (x, z) => { const i = Math.floor((x - X0) * k), j = Math.floor((z - Z0) * k); return i >= 0 && j >= 0 && i < PX && j < PX && D[(j * PX + i) * 4] < 60; };
  return { naGrama, mascara: { uP: { value: new THREE.Vector3(X0, Z0, LADO) }, tP: t, cP: cor, beira: { tBe: { value: longe }, uBe: { value: new THREE.Vector4(-1e4, -1e4, 2e4, 2e4) } } } };
}
// as lâminas do Taquaral nascem no plano; aqui sobem junto com o barranco da avenida
export function gramadoNoBarranco(mascara, uTempo, nivel) {
  const g = criarGramado({ mascara }, uTempo, { nivel }), antes = g.material.onBeforeCompile, usos = []; let atual = null; const tRe = { value: texturaDoRelevo() };
  g.material.onBeforeCompile = (s, r) => { antes(s, r); s.vertexShader = s.vertexShader.replace('mix(0.5, 1.5 + 0.4', 'mix(0.95, 1.5 + 0.4'); /* pé da touceira menos escuro: não vira espeto marrom */ s.uniforms.tRe = tRe; Object.assign(s.uniforms, OCLUSAO, QUENTES); s.vertexShader = s.vertexShader.replace('attribute vec2 _cel;', `${OCLUSAO_GLSL} ${QUENTES_GLSL} attribute vec2 _cel;`).replace('#include <project_vertex>', 'vG *= mix(1.0, oclusao(transformed), 0.75); vG *= 1.0 + quente(transformed) * 2.4;\n#include <project_vertex>'); usos.push(s.uniforms); if (atual) s.uniforms.tP.value = atual.tP; s.vertexShader = s.vertexShader.replace('attribute vec2 _cel;', 'attribute vec2 _cel; uniform highp sampler2D tRe;').replace('transformed = vec3(w.x, h * ponta - 0.004', `float rb = clamp((w.y - 55.2) / (62.25 + 0.00068 * (w.x - 31.5) * (w.x - 31.5) - 4.1 * (1.0 - smoothstep(-14.0, 8.0, w.x)) - 55.2), 0.0, 1.0); transformed = vec3(w.x, ${ALTO_AV.toFixed(2)} * rb * rb * (3.0 - 2.0 * rb) - 0.02 + h * ponta - 0.004`).replace('transformed = vec3(w.x, 2.5', `float kb = smoothstep(-28.2, -24.8, w.x) * (1.0 - smoothstep(-15.0, -12.0, w.x)); float hb = 2.5 * rb * rb * (3.0 - 2.0 * rb); float eb = max(0.0, 1.6 * smoothstep(53.7, 55.5, w.y) + 0.9 * smoothstep(55.5, 62.25 + 0.00068 * (w.x - 31.5) * (w.x - 31.5) - 4.1 * (1.0 - smoothstep(-14.0, 8.0, w.x)), w.y) - hb) * kb; ${SOLO_GLSL} eb = max(eb, oeste - hb) + ${RELEVO_GLSL}; transformed = vec3(w.x, eb + 2.5`); };
  g.material.customProgramCacheKey = () => 'gramado-ecologico';
  const centro = mascara.uP.value; g.trocar = (m, p) => { if (atual === m) return; atual = m; centro.copy(p); for (const u of usos) u.tP.value = m.tP; }; return g; // a leste vale outra imagem, para não perder nitidez
}

// ─── árvores: lugar, raio e altura lidos nas fotos; a espécie é escolha nossa ───
const parque = (extra = {}) => ({ D: { arvores: [], linha: [], limite: [], ...extra }, altura: solo, margem: () => 99, aguas: [], moitas: [], bancos: [] });
export const VIAS_A_PE = [CAMINHO, CORREGO, VOLTA_LAGO, CAMINHO_ESTACIONA, CICLO_N, CAMINHO_N, CAMINHO_N2, ...PASSARELAS, CALCADA_ALCA, CAMINHO_JARDIM, CAMINHO_JARDIM_N, TRAVESSIA]; // onde a copa tem de deixar passar gente
export async function plantar(uTempo, nivel, renderer, sol) {
  const moitas = [...MOITAS, ...MOITAS_ILHA].map(([x, z, a, y = -0.25], i) => ({ x, y: y > -1 ? solo(x, z) + y : y, z, a: a * 0.42, h: 0.85 + (i * 13 % 7) / 14, c: (i * 29 % 11) / 11 }));
  const casca = vestir(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1 }), CAM.casca, 1.3, { relevo: 1.3, folha: true }); casca.color.setScalar(0.66); return criarVegetacao({ arvores: ARVORES, moitas, altura: solo, uTempo, nivel, casca, renderer, sol, vias: VIAS_A_PE, semPe: (x, z) => x > -30 && x < 76 && z > 4 && z < 64 }); // em volta da pista de skate o pé das árvores já tem desenho próprio (detalhesArvores.js)
}

// ─── gente: quem caminha e corre no caminho, ciclistas na ciclovia, bancos, arquibancadas e quem espera a vez na pista ───
export async function povoar(uTempo, nivel, naGrama, mais = []) { // mais = outros parados com lugar marcado (a plateia do palco)
  const P = parque({ linha: [{ p: CAMINHO, t: { highway: 'footway', surface: 'asphalt' } }, { p: CORREGO, t: { highway: 'footway', surface: 'asphalt' } }, { p: Array.from({ length: 48 }, (_, i) => [-42 + i * 4, curvaAv(-42 + i * 4) + 1.95]), t: { highway: 'cycleway' } }, { p: CICLO_N, t: { highway: 'cycleway' } }] });
  P.bancos = BANCOS.map(([x, z, a]) => [x, z, a + Math.PI]);
  const livre = (x, z) => soloBase(x, z) < 0.02 && Math.abs(solo(x, z)) < 0.04 && [[0, 0], [0.9, 0], [-0.9, 0], [0, 0.9], [0, -0.9]].every(([u, v]) => naGrama(x + u, z + v)) && !ARVORES.some(([a, b]) => Math.hypot(a - x, b - z) < 1.6), chao = (x, z) => pisoDoEntorno(x, z) ?? solo(x, z) + 0.03;
  const povo = await criarPovo(P, { nivel, uTempo, chao, livre, livrePiso: () => true, desvia: () => {}, criancas: [[-21.5, 42.6]] });
  povo.grupos.splice(povo.grupos.findIndex((o) => o.bike) - (nivel ? 3 : 10), nivel ? 3 : 10); // o trecho é curto: menos gente que no parque inteiro
  for (const o of povo.grupos) { const f = o.bike ? 0.9 : 0.55; Object.defineProperty(o, 'fora', { get: () => f, set() {} }); } // o caminho tem 3,4 m e a ciclovia 3,9 m: ninguém anda fora deles
  // parados com lugar marcado: [pessoa, x, altura, z, para onde olha (rad, 0 = avenida), movimento]
  const PI = Math.PI, sobe = (i) => 1.4 + i * 0.4 - 0.45, fila = (i) => ARQUIB.z0 + 2.3 + i * 0.75, peq = (i) => [0.45 * (i + 1) - 0.45, ARQUIB_PEQ.z0 + (i + 0.45) * (ARQUIB_PEQ.z1 - ARQUIB_PEQ.z0) / 4], topo = HALF.base + HALF.alto, S = 'sit_chair_idle_relaxed_01', I = 'idle_neutral_01', C = 'cell_phone_textmessage', B = 'claphands_01', LISTA = [];
  for (const [id, x, i, a, m] of [['f001', 16.2, 1, 0.1], ['m007', 16.95, 1, -0.15], ['f022', 21.4, 0, 0], ['f014', 22.2, 0, 0.2], ['m019', 28.6, 2, 0], ['m012', 38.1, 1, 0.1], ['f012', 38.9, 1, -0.1], ['m026', 44.7, 0, -0.1], ['f006', 45.4, 0, 0.15], ['m002', 50.9, 1, 0.05]]) LISTA.push([id, x, sobe(i), fila(i), PI + a, m || S]);
  for (const [id, x, i] of [['f013', -22.6, 2], ['m006', -21.8, 2], ['m019', -18.4, 1]]) { const [y, z] = peq(i); LISTA.push([id, x, y, z, PI, S]); }
  // torcida na arquibancada do bicicross
  for (const [id, s, i, a, m] of [['f012', -17, 2, 0], ['m019', -16.1, 2, 0.1], ['m007', -12.4, 4, 0], ['f001', -4.6, 1, 0.1], ['m002', -3.7, 1, -0.1], ['f022', 1.2, 3, 0], ['m026', 2.1, 3, 0.1], ['cm012', 3, 3, 0], ['f014', 10.6, 2, -0.1], ['m006', 14.8, 4, 0], ['f006', 15.7, 4, 0.1], ['m012', 19.2, 1, 0]]) { const t = ARQ.t1 - (i + 0.3) * (ARQ.t1 - ARQ.t0) / 7, [x, z] = paraMundo(s, t); LISTA.push([id, x, noDegrau(s, t) - 0.45, z, GIRO + a, m || S]); }
  LISTA.push(['m012', HALF.deckD - 0.7, topo, 18.6, -PI / 2, I], ['f022', HALF.deckD - 0.7, topo, 20.3, -PI / 2, B], ['m007', HALF.deckE + 0.9, topo, 17.4, PI / 2, I], ['m026', 2.5, 2.12, 39.4, PI / 2, I], ['f014', 2.4, 2.12, 44.6, PI / 2, C], ['m019', 30.6, 1.66, 24.8, -PI / 2, I], ['m002', 34, 1.18, 26.6, PI, I], ['f006', 66, 2.76, 44.3, -PI / 2, B], ['m006', 33.2, 0, 48.3, 2.6, C], ['f012', 34.1, 0, 48.5, -2.7, I], ['f001', 25.6, 0.03, 50.55, PI, B], ['cm012', 26.4, 0.03, 50.5, PI, I], ['m007', 52.2, 0.03, 50.9, PI, C], ['m012', -8.4, 0.05, 43.4, 0.4, I], ['f013', -5.9, 0.05, 45.6, 2.2, I]);
  // no deck: olhando o lago, encostados e sentados nos bancos (fotos de 2022 e sem data)
  for (const [id, x, z, a, m, h] of [['f001', 371.2, 39.1, PI * 0.9, I, 0], ['m007', 372.1, 39.2, -PI * 0.92, B, 0], ['f022', 394.6, 39.8, PI, S, 0.05], ['m019', 395.5, 39.8, PI, S, 0.05], ['m026', 383.2, 41.9, PI, S, 0.05], ['f014', 404.6, 39, PI, C, 0], ['m002', 409.8, 41.4, 0.4, I, 0], ['f006', 408.9, 41.9, 1.2, I, 0]]) LISTA.push([id, x, DECK.y + h, z, a, m]);
  LISTA.push(...mais); const CORES = [0xd93434, 0xf0b428, 0x2a78cf, 0x2a9d62, 0xef8426, 0x7e4cba, 0xf4f1ea, 0xe0588f, 0x20a6a6, 0x39424e]; const TIRA = nivel > 1 ? 2 : 1;
  LISTA.forEach(([id, x, y, z, ang, m], i) => { if (i % TIRA) return; const s = id === 'cm012' || id[0] === 'm' ? 'm_' : 'f_'; povo.parados.push({ id, x, y, z, ang, clipe: s + m, clipe2: s + 'wave_01', mistura: 0, vel: 0.88 + (i * 0.37 % 1) * 0.2, fase: i * 0.618 % 1, cor: new THREE.Color(CORES[(i * 7 + (i >= LISTA.length - mais.length ? (i * i >> 3) : 0)) % 10]), esc: id[0] === 'c' ? 0.88 : 1, m: new THREE.Matrix4(), senta: m === S, fixo: i >= LISTA.length - mais.length || y > 1 || x > 369 && x < 413 && y < -1.9 }); });
  return povo;
}

// ─── carros do estacionamento: os do jogo (Rgsdev, CC0) no lugar das caixas ───
// normais arredondadas: faces vizinhas com menos de uns 50 graus entre elas viram uma curva só (sem isso a lataria parecia papel dobrado); vincos e recortes continuam vivos
function arredonda(P) {
  const n = P.length / 9, F = new Float32Array(n * 3), M = new Map(), N = new Float32Array(P.length), k = (i) => `${Math.round(P[i] * 500)},${Math.round(P[i + 1] * 500)},${Math.round(P[i + 2] * 500)}`;
  for (let f = 0; f < n; f++) { const i = f * 9, a = P[i + 3] - P[i], b = P[i + 4] - P[i + 1], c = P[i + 5] - P[i + 2], d = P[i + 6] - P[i], e = P[i + 7] - P[i + 1], g = P[i + 8] - P[i + 2]; F.set([b * g - c * e, c * d - a * g, a * e - b * d], f * 3); for (let j = 0; j < 3; j++) { const q = k(i + j * 3); if (!M.has(q)) M.set(q, []); M.get(q).push(f); } }
  const l = (f) => Math.hypot(F[f * 3], F[f * 3 + 1], F[f * 3 + 2]) || 1; for (let f = 0; f < n; f++) for (let j = 0; j < 3; j++) { const i = f * 9 + j * 3, s = [0, 0, 0]; for (const g of M.get(k(i))) { const d = (F[f * 3] * F[g * 3] + F[f * 3 + 1] * F[g * 3 + 1] + F[f * 3 + 2] * F[g * 3 + 2]) / l(f) / l(g); if (d > 0.64) for (let u = 0; u < 3; u++) s[u] += F[g * 3 + u]; } const L = Math.hypot(...s) || 1; for (let u = 0; u < 3; u++) N[i + u] = s[u] / L; }
  return N;
}
const COR_CARRO = { windows: [0.10, 0.125, 0.145], wheels: [0.42, 0.42, 0.43], tires: [0.016, 0.015, 0.014], 'rear lights': [0.28, 0.008, 0.006], headlights: [0.85, 0.84, 0.80], 'body white': [0.8, 0.8, 0.79], 'body black': [0.012, 0.012, 0.012] }; // o modelo trazia roda lilás e vidro azul-marinho
export async function estacionar(loader, vagas) {
  // cada modelo vira duas malhas repetidas: a lataria, com a cor do carro, e o resto; assim o estacionamento inteiro são 10 desenhos por quadro
  const g = new THREE.Group(), tipos = ['sedan', 'hatchback', 'suv', 'pickup', 'van'], ALTO = [1.45, 1.5, 1.68, 1.78, 2.0], TINTAS = [0xf1f1ef, 0xb9bdc1, 0x1b1c1f, 0xf1f1ef, 0x5d6268, 0x8f959b, 0xf1f1ef, 0x7d1f22, 0x23252a, 0x2d3f5a], M = await Promise.all(tipos.map((t) => loader.loadAsync(`/modelos/carros/${t}.glb`))), m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), cor = new THREE.Color();
  M.forEach((m, n) => { const meus = vagas.map((v, i) => [...v.slice(0, 3), v[3] || 0, i]).filter((v) => v[2] % tipos.length === n); if (!meus.length) return; m.scene.updateMatrixWorld(true); const b = new THREE.Box3().setFromObject(m.scene), t = b.getSize(new THREE.Vector3()), e = ALTO[n] / t.y, P = [[], []], K = [];
    const v = new THREE.Vector3(); m.scene.traverse((o) => { if (!o.isMesh) return; const p = o.geometry.attributes.position, ix = o.geometry.index, l = /^body (?!black|white)/.test(o.material.name) ? 0 : 1, c = COR_CARRO[o.material.name.replace(/\.\d+$/, '')] ?? o.material.color.toArray(); for (let i = 0, k = ix ? ix.count : p.count; i < k; i++) { const j = ix ? ix.getX(i) : i; v.fromBufferAttribute(p, j).applyMatrix4(o.matrixWorld); P[l].push((v.x - (b.min.x + b.max.x) / 2) * e, (v.y - b.min.y) * e, (v.z - (b.min.z + b.max.z) / 2) * e); if (l) K.push(...c); } });
    for (const l of [0, 1]) { const o = new THREE.BufferGeometry(); o.setAttribute('position', new THREE.Float32BufferAttribute(P[l], 3)); o.setAttribute('normal', new THREE.BufferAttribute(arredonda(P[l]), 3)); if (l) o.setAttribute('color', new THREE.Float32BufferAttribute(K, 3)); const I = new THREE.InstancedMesh(o, acabar(new THREE.MeshStandardMaterial({ vertexColors: !!l, roughness: 0.24 }), l ? 'vidro' : 'carro'), meus.length); meus.forEach(([x, z, , giro, i], k) => { I.setMatrixAt(k, m4.compose(new THREE.Vector3(x, solo(x, z) + 0.02, z), q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), giro + (t.x > t.z ? 0 : Math.PI / 2) + (i % 2 ? Math.PI : 0)).premultiply(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(solo(x - 1, z) - solo(x + 1, z), 2, solo(x, z - 1) - solo(x, z + 1)).normalize())), new THREE.Vector3(1, 1, 1))); if (!l) I.setColorAt(k, cor.set(TINTAS[i % TINTAS.length])); }); I.castShadow = I.receiveShadow = true; I.computeBoundingSphere(); g.add(I); } });
  return g;
}
