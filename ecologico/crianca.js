// Parque da Criança montado: junta os pisos, as peças, os bichos, a água, as sebes e as cercas, e diz por onde se anda. Medidas e fontes em crianca-lugares.js; o que é visto, aproximado e desenho nosso: docs/ecologico/README.md.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { V, barra, pinta } from '../taquaral/pecas.js';
import * as K from './crianca-lugares.js';
import { CRIANCA } from './pedalinhos-mapa.js';
import { cercaViva } from './alca.js';
import { pisoDaCrianca } from './crianca-chao.js';
import { pecasK } from './crianca-pecas.js';
import { bichosK } from './crianca-bichos.js';
import { aguaK } from './crianca-agua.js';

/** cercas do mapa que fecham o parque; a 7 e da 9 em diante são o castelo e a calçada, já feitos nas peças */
const DO_MAPA = [0, 1, 2, 3, 4, 5, 6, 8];
const limpa = (q, so = ['position', 'normal', 'color']) => { const n = q.index ? q.toNonIndexed() : q; for (const k of Object.keys(n.attributes)) if (!so.includes(k)) n.deleteAttribute(k); return n; }, une = (L, so) => mergeGeometries(L.map((q) => limpa(q, so)));

/** tela de arame verde com mourões: L = [[pontos [x, z], altura]] */
function telaVerde(G, L, alto, passo = 2.6) {
  const T = [], U = [], muros = []; for (const [pts, h] of L) for (let i = 1; i < pts.length; i++) { const [a, b] = [pts[i - 1], pts[i]], l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(l / passo)), w = l / n, e = (k) => { const x = a[0] + (b[0] - a[0]) * k / n, z = a[1] + (b[1] - a[1]) * k / n; return [x, alto(x, z), z]; }; muros.push([a, b, '']); for (let k = 0; k < n; k++) { const A = e(k), B = e(k + 1); G.liso.push(barra(V(A[0], A[1] - 0.2, A[2]), V(A[0], A[1] + h + 0.05, A[2]), 0.035, 0x2f7a4f, 0.035, 5)); if (i === pts.length - 1 && k === n - 1) G.liso.push(barra(V(B[0], B[1] - 0.2, B[2]), V(B[0], B[1] + h + 0.05, B[2]), 0.035, 0x2f7a4f, 0.035, 5)); T.push(...A, ...B, B[0], B[1] + h, B[2], ...A, B[0], B[1] + h, B[2], A[0], A[1] + h, A[2]); U.push(0, 0, w, 0, w, h, 0, 0, w, h, 0, h); } }
  const N = 128, c = document.createElement('canvas'); c.width = c.height = N; const g = c.getContext('2d'); g.strokeStyle = 'rgba(52,128,84,0.9)'; g.lineWidth = 2; for (let x = -N; x <= N * 2; x += N / 10) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x + N, N); g.moveTo(x, 0); g.lineTo(x - N, N); g.stroke(); }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; t.colorSpace = THREE.SRGBColorSpace; const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(T, 3)); q.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); q.computeVertexNormals(); const m = new THREE.Mesh(q, new THREE.MeshStandardMaterial({ map: t, transparent: true, depthWrite: false, side: THREE.DoubleSide, roughness: 0.7 })); m.name = 'telas verdes do Parque da Criança'; m.renderOrder = 4; return { malha: m, muros };
}

export async function criarCrianca({ alto, nivel, mats, uTempo, ambiente, folego = async () => {} }) {
  const g = new THREE.Group(), q = new THREE.Group(); g.name = 'Parque da Criança'; q.rotation.y = K.GIRO; q.position.set(K.ZERO[0], 0, K.ZERO[1]); q.updateMatrix(); g.add(q);
  const o = pecasK({ alto, nivel }); await folego(); const b = await bichosK({ nivel, folego }); await folego(); const a = aguaK({ nivel, uTempo, ambiente }); await folego(); o.G.liso.push(pinta(a.fundo, 0x2fb0ee)); q.add(a.g);
  const fibra = new THREE.Mesh(une([...o.G.fibra, ...b.fibra, ...b.liso]), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.3, envMap: ambiente, envMapIntensity: 0.5, side: THREE.DoubleSide })); fibra.name = 'bichos, brinquedos e toboágua'; fibra.castShadow = fibra.receiveShadow = true; q.add(fibra, o.telhas.malha(nivel), o.letreiros.malha()); await folego();
  // peças de concreto, parede e liso seguem para a malha do quarteirão, já no lugar do mundo
  const G = {}; for (const m of ['concreto', 'liso', 'parede']) G[m] = o.G[m].map((e) => e.applyMatrix4(q.matrix)); await folego();
  const sebes = [...o.sebes.map((R, i) => cercaViva(K.noMundo(R), K.LABIRINTO.alto, () => K.ALTO, i, nivel ? 1.1 : 0.7))]; { const [[u0, v0], [u1]] = K.SEBE_K; sebes.push(cercaViva(K.noMundo([[u0, v0 - 1.1], [u1, v0 - 1.1], [u1, v0], [u0, v0]]), 1.5, alto, 90, 1)); } { let i = 40; for (const R of K.CANTEIROS) sebes.push(cercaViva(K.noMundo(R.map(([u, v]) => { const [a0, b0] = [R.reduce((s, p) => s + p[0], 0) / R.length, R.reduce((s, p) => s + p[1], 0) / R.length], l = Math.hypot(u - a0, v - b0); return [a0 + (u - a0) * (l - 0.4) / l, b0 + (v - b0) * (l - 0.4) / l]; })), 0.42, () => K.ALTO + 0.05, i++, 0.9)); }
  const S = new THREE.Mesh(une(sebes, ['position', 'normal', 'color', 'uv']), mats.sebe); S.name = 'cercas vivas do Parque da Criança'; S.castShadow = S.receiveShadow = true; g.add(S); await folego();
  const tela = telaVerde(G, [...DO_MAPA.map((i) => [CRIANCA[i], i === 0 || i === 2 ? 1.9 : 1.7]), ...K.CERCAS_K.map(([L, h]) => [K.noMundo(L), h])], (x, z) => pisoDaCrianca(x, z, o.escada) ?? alto(x, z)); g.add(tela.malha);
  return { g, G, tocos: [...o.tocos, ...b.tocos], luzes: o.luzes, muros: [...o.muros, ...tela.muros], barra: o.barra, piso: (x, z) => pisoDaCrianca(x, z, o.escada), atualizar: () => a.atualizar(uTempo.value),
    noMapa(c) { for (const R of o.sebes) { c.beginPath(); K.noMundo(R).forEach(([x, z], i) => (i ? c.lineTo(x, z) : c.moveTo(x, z))); c.fill(); } const T = K.TOBOAGUA; T.cores.forEach((cor, i) => { c.strokeStyle = '#' + cor.toString(16).padStart(6, '0'); c.lineWidth = T.pista; c.beginPath(); c.moveTo(...K.daCrianca(...K.doToboagua(0, (i - 1.5) * 1.78))); c.lineTo(...K.daCrianca(...K.doToboagua(T.comp, (i - 1.5) * 1.78))); c.stroke(); }); for (const R of [K.CASTELO]) { c.strokeStyle = '#27407e'; c.lineWidth = 1.6; c.beginPath(); K.noMundo(R.fora).forEach(([x, z], i) => (i && i !== 2 ? c.lineTo(x, z) : c.moveTo(x, z))); c.stroke(); } } };
}
