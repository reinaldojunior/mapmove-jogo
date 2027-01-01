// O que fica em pé no quarteirão do velódromo e junta tudo: o velódromo (velodromo.js), a Secretaria e a divisa da avenida (beira-avenida.js), a Fiec (fiec.js) e, aqui, a caixa da queda d'água, postes, muretas e os prédios do outro lado das avenidas.
// MEDIDO: plantas pelo OpenStreetMap e satélite. APROXIMADO: tudo que o satélite não mostra de cima nos prédios de lá (alturas, janelas) e os degraus da queda d'água.
import * as THREE from 'three';
import { V, barra, caixa, pinta } from '../taquaral/pecas.js';
import * as Q from './quarteirao-lugares.js';
import { folhaDeLetreiros, telaBranca } from './formas.js';
import { arquibancada, velodromo } from './velodromo.js';
import { ciprestes, divisa, posteacao, secretaria } from './beira-avenida.js';
import { DESENHOS, fiec } from './fiec.js';
import { avenidaLeste } from './avenida-leste.js';

const { sv, B, F } = Q, li = (t) => Math.max(0, Math.min(1, t)), rnd = (i, k = 0) => Q.acaso(i, k + 50);
const malha = (T, cor) => { const g = new THREE.BufferGeometry(), c = new THREE.Color(cor); g.setAttribute('position', new THREE.Float32BufferAttribute(T, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(Float32Array.from(T, (_, i) => [c.r, c.g, c.b][i % 3]), 3)); g.computeVertexNormals(); return g; };
const quatro = (T, a, b, c, d) => T.push(...a, ...b, ...c, ...a, ...c, ...d);

// ─── prédios ───
/** corpo com faixas de janelas, platibanda e telhado de duas águas baixas */
function predio(P, [x, z, w, d, h, a, parede, telha], y, i, { telhado = true, andares = Math.max(1, Math.round((h - 1) / 3.2)), faixa = null } = {}) {
  const c = Math.cos(a), s = Math.sin(a), poe = (W, H, D, u, v, k, cor, m = 'liso') => P[m].push(caixa(W, H, D, [x + u * c - k * s, y + v + H / 2, z + u * s + k * c], cor, -a));
  poe(w, h + 2, d, 0, -2, 0, parede, 'parede'); poe(w + 0.2, 0.5, d + 0.2, 0, -0.1, 0, 0x9a958a, 'parede'); if (faixa) poe(w + 0.12, 0.7, d + 0.12, 0, h - 1.1, 0, faixa, 'parede');
  const fv = (h - 0.6) / andares, vao = 4.2; for (let n = 0; n < andares; n++) for (const [L, D, gira] of [[w, d, 0], [d, w, 1]]) { const k = Math.max(1, Math.floor((L - 1.4) / vao)); for (const q of [-1, 1]) for (let j = 0; j < k; j++) { if (rnd(i * 31 + j, n + q + gira * 5) < 0.12) continue; const u = (j - (k - 1) / 2) * vao, v = n * fv + fv * 0.34, larg = 2.5, alt = Math.min(1.5, fv * 0.45), por = !n && !gira && q > 0 && j === Math.floor(k / 2); const [pu, pk, W, Dd] = gira ? [q * (D / 2 + 0.02), u, 0.08, larg] : [u, q * (D / 2 + 0.02), larg, 0.08]; poe(W, por ? 2.4 : alt, Dd, pu, por ? 0.35 : v, pk, 0x39464f); poe(W + (gira ? 0.08 : 0.16), 0.1, Dd + (gira ? 0.16 : 0.08), pu, por ? 2.75 : v - 0.1, pk, 0xeceae2); } }
  if (telhado) { const T = [], g = (u, v, k) => [x + u * c - k * s, y + v, z + u * s + k * c], W = w / 2 + 0.6, D = d / 2 + 0.6, e = Math.min(1.7, d * 0.06); quatro(T, g(-W, h, D), g(W, h, D), g(W, h + e, 0), g(-W, h + e, 0)); quatro(T, g(W, h, -D), g(-W, h, -D), g(-W, h + e, 0), g(W, h + e, 0)); for (const q of [-1, 1]) T.push(...g(q * W, h, -D * q), ...g(q * W, h + e, 0), ...g(q * W, h, D * q)); for (const q of [-1, 1]) quatro(T, g(-W * q, h - 0.3, D * q), g(W * q, h - 0.3, D * q), g(W * q, h, D * q), g(-W * q, h, D * q)); P.liso.push(malha(T, telha)); } else { for (const q of [-1, 1]) { poe(w + 0.2, 0.9, 0.25, 0, h, q * d / 2, parede, 'parede'); poe(0.25, 0.9, d + 0.2, q * w / 2, h, 0, parede, 'parede'); } poe(w, 0.12, d, 0, h - 0.02, 0, telha); poe(w * 0.3, 2.4, d * 0.34, w * 0.1, h, 0, parede, 'parede'); }
}
/** do outro lado das avenidas: só vista, sem nome nem marca. [x, z, comprimento, largura, altura, giro, parede, telhado, laje?] */
const VISTA = [...Q.N.VISTA_LA, [1196, -124, 41, 30, 9.5, 0, 0xe4e4de, 0xb9bab6, 1], [1220, -152, 34, 20, 6.4, 0.12, 0xd9d4c8, 0x9da0a0], [1218, -40.5, 0, 0, 0], [1192, 34, 24, 18, 7, 0.5, 0xe5dcca, 0xa5573d], [1168, 60, 26, 18, 9, 0.5, 0xd2d5d4, 0x9a9da0, 1], [1096, 87, 36, 13, 5.6, 0.5, 0xdfe2e2, 0x8f9aa2], [1112, 140, 34, 22, 7.4, 0.2, 0xe8e0cf, 0xa86148], [1072, 176, 26, 18, 6.2, 0.1, 0xd9cbb2, 0x9c6a55], [1090, 214, 30, 20, 8.4, 0.05, 0xe3e3dd, 0xb0b2b0, 1], [1160, 190, 30, 20, 6, 0.3, 0xe7dcc8, 0xa5573d], [1230, 150, 30, 22, 7.4, 0.5, 0xd8dbda, 0x9fa3a5, 1], [1270, 30, 30, 22, 8, 0.4, 0xe6e0d2, 0xa86148], [1262, -10, 26, 18, 6.4, 0.3, 0xd5cbb6, 0x9c6a55], [1204, -424, 30, 20, 9, 0, 0xe2ddd0, 0xb0aea8, 1], [1262, -418, 34, 20, 7, 0, 0xe9dfca, 0xa5573d]].filter((p) => p[4]);

// casas de telha do bairro, em fileiras ao longo das ruas: três desenhos só, repetidos (lugar, tamanho e cor são sorteio; o satélite mostra telhados colados)
export function casario(alto, nivel) {
  const g = new THREE.Group(), casas = [], telhas = [], lajes = [], CL = [0xefe9dc, 0xe6dcc8, 0xf4f1ea, 0xd9c4a2, 0xe9d3b4, 0xcfd3d2], TE = [0xb5573a, 0xa84e34, 0xc26a45, 0x9c5a44], C = new THREE.Color(), longe = (P, x, z) => Q.ate(P, x, z)[0]; let n = 0;
  const livre = (x, z) => longe(Q.EIXO_S, x, z) > 19 && longe(Q.GUIA_N, x, z) > 29 && longe(Q.PISTA_L, x, z) > 20 && !Q.RUAS_FORA.some(([P, l]) => longe(P, x, z) < l / 2 + 9.5) && !Q.dentroDe(Q.LOTE_FORA, x, z) && !(x > 915 && x < 1046 && z > -470) && !VISTA.some((p) => Math.hypot(p[0] - x, p[1] - z) < Math.hypot(p[2], p[3]) / 2 + 7);
  const casa = (x, z, a) => { n++; if (!livre(x, z) || rnd(n, 1) < 0.07) return; const w = 9.4 + rnd(n, 2) * 2.2, d = 10 + rnd(n, 3) * 2.4, h = rnd(n, 4) > 0.72 ? 6.2 : 3.4, y = alto(x, z); casas.push([x, y + h / 2 - 1.5, z, w, h + 3, d, a, CL[n % 6], 1]); if (rnd(n, 5) > 0.2) telhas.push([x, y + h + 0.85, z, w + 0.9, 1.7, d + 0.9, a, TE[n % 4], 0.85 + rnd(n, 6) * 0.3]); else lajes.push([x, y + h + 0.1, z, w + 0.3, 0.5, d + 0.3, a, 0xb9bcba, 1]); };
  const quadra = (ox, oz, a, nu, nv) => { const c = Math.cos(a), s = Math.sin(a); for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { if (i % 8 === 7) continue; const u = i * 12.4, v = j * 13.2 + (j >> 1) * 8.4; casa(ox + u * c - v * s, oz + u * s + v * c, -a); } };
  quadra(1050, 120, -0.52, 24, 11); quadra(880, -430, 0.02, 38, 3); quadra(1190, 120, -0.3, 12, 8);
  const inst = (geo, L) => { const m = new THREE.InstancedMesh(geo, new THREE.MeshStandardMaterial({ roughness: 0.95 }), L.length), o = new THREE.Object3D(); L.forEach(([x, y, z, w, h, d, a, k, t], i) => { o.position.set(x, y, z); o.rotation.set(0, a, 0); o.scale.set(w, h, d); o.updateMatrix(); m.setMatrixAt(i, o.matrix); m.setColorAt(i, C.set(k).multiplyScalar(t)); }); m.receiveShadow = true; m.computeBoundingSphere(); m.name = 'casas do quarteirão'; g.add(m); }, cx = new THREE.BoxGeometry(1, 1, 1); inst(cx, casas); inst(new THREE.ConeGeometry(0.7071, 1, 4, 1).rotateY(Math.PI / 4), telhas); if (lajes.length) inst(cx, lajes); return g;
}

// ─── queda d'água ───
const GLSL_CORRE = (m, uTempo) => { m.onBeforeCompile = (s) => { s.uniforms.uT = uTempo; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec2 corre; varying vec2 vCo;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvCo = corre;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uT; varying vec2 vCo; float hQ(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); } float nQ(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(hQ(i), hQ(i + vec2(1, 0)), f.x), mix(hQ(i + vec2(0, 1)), hQ(i + 1.0), f.x), f.y); }').replace('#include <color_fragment>', '#include <color_fragment>\nfloat fq = nQ(vec2(vCo.x * 3.4, vCo.y * 0.9 - uT * 2.6)) * 0.6 + nQ(vec2(vCo.x * 9.0, vCo.y * 2.2 - uT * 4.2)) * 0.4; diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.86, 0.9, 0.9), smoothstep(0.42, 0.78, fq) * 0.85);'); }; m.customProgramCacheKey = () => 'queda-do-quarteirao'; return m; };
export function queda({ P, uTempo, alto, topo }) {
  const { x0, x1, z0, z1, degraus: n } = Q.CAIXA, W = Q.NIVEL_LAGOA, K = 0xb9b5a9, A = topo - 1.35 /* a água sai por três bocas, embaixo da calçada */, d = (x1 - x0 - 1.5) / n, h = (A - W + 0.15) / n, cz = (z0 + z1) / 2, lz = z1 - z0, T = [], C = [], poe = (w, H, l, x, y, z, cor, m = 'concreto') => P[m].push(caixa(w, H, l, [x, y + H / 2, z], cor));
  poe(0.5, topo - W + 1.4, lz + 3.4, x0 + 0.1, W - 1.3, cz, K); for (const z of [z0 + 3, cz, z1 - 3]) poe(0.16, 1.3, 4.1, x0 + 0.34, A - 0.35, z, 0x1b2225); // parede debaixo da rua e as três bocas
  for (let k = 0; k < n; k++) poe(d + 0.02, 0.3 + A - h * k - W + 1, lz, x0 + 1.5 + d * (k + 0.5) - 1.2, W - 1.2, cz, 0x8f8c81); // degraus
  for (const [z, s] of [[z0, -1], [z1, 1]]) { const m = 8; for (let k = 0; k < m; k++) { const x = x0 + (x1 - x0 + 1) * (k + 0.5) / m, y = Math.max(W + 0.9, topo + 0.1 - (topo - W - 1) * sv(k / (m - 1))); poe((x1 - x0 + 1) / m + 0.02, y - W + 1.3, 0.45, x, W - 1.3, z + s * 0.22, K); poe((x1 - x0 + 1) / m + 0.04, 0.12, 0.6, x, y, z + s * 0.22, 0xd2cec2); } } // muros de ala, que descem com o barranco
  const agua = (x, y, z, s) => { T.push(x, y, z); C.push(z, s); }; let s = 0; const passo = (xa, ya, xb, yb) => { const l = Math.hypot(xb - xa, yb - ya), q = [[xa, ya, z0, s], [xa, ya, z1, s], [xb, yb, z1, s + l], [xa, ya, z0, s], [xb, yb, z1, s + l], [xb, yb, z0, s + l]]; for (const [x, y, z, r] of q) agua(x, y, z, r); s += l; };
  for (let k = 0; k < n; k++) { const xa = x0 + 0.3 + d * k, y = A - h * k + 0.16; passo(xa, y, xa + d, y - 0.04); passo(xa + d, y - 0.04, xa + d + 0.14, y - h); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(T, 3)); g.setAttribute('corre', new THREE.Float32BufferAttribute(C, 2)); g.computeVertexNormals(); const m = new THREE.Mesh(g, GLSL_CORRE(new THREE.MeshStandardMaterial({ color: 0x4c7074, roughness: 0.25, side: THREE.DoubleSide }), uTempo)); m.name = "queda d'água da alça"; m.receiveShadow = true; return m;
}

// ─── postes, muretas e sinais ───
const poste = (P, x, y, z, a, h, l, dois) => { const c = 0xa9b0b4, X = Math.cos(a), Z = Math.sin(a); P.liso.push(barra(V(x, y - 0.2, z), V(x, y + h, z), 0.1, c, 0.06, 7)); for (const s of dois ? [-1, 1] : [1]) { P.liso.push(barra(V(x, y + h - 0.05, z), V(x + X * l * s, y + h + 0.35, z + Z * l * s), 0.045, c, 0.035, 5), caixa(0.75, 0.1, 0.28, [x + X * l * s, y + h + 0.33, z + Z * l * s], 0x43494e, -a)); } };
export function postes(P, alto, tocos) {
  const L = [], luz = (x, y, z, f, r, chao = alto) => L.push(Object.assign([x, y, z, f, r], { chao: (u, v) => chao(u, v) + 0.12 })), um = ([x, z, a], h, l, dois, f, r) => { const y = alto(x, z); poste(P, x, y, z, a, h, l, dois); tocos.push([x, z, 0.3]); for (const s of dois ? [-1, 1] : [1]) luz(x + Math.cos(a) * l * s, y + h + 0.25, z + Math.sin(a) * l * s, f, r); };
  for (const [x, z, a] of Q.POSTES_SUL) um([x, z, a + Math.PI / 2], 9.6, 2.6, false, 1, 11); for (const [x, z] of Q.POSTES_FUNDO) um([x, z, 0], 10.4, 2.8, true, 0.9, 10); for (const [x, z, a] of Q.POSTES_TRILHA_L) um([x, z, a - Math.PI / 2], 6.2, 1.2, false, 0.6, 7);
  // luz de dentro: debaixo do telhado da arquibancada, na marquise, na porta da Secretaria e na frente da Fiec
  const N = B.VELO.nivel, uv = (u, v, y, f, r) => { const [x, z] = B.doVelo(u, v); L.push(Object.assign([x, N + y, z, f, r], { chao: (a, b) => N + (B.altoArq(a, b) ?? alto(a, b) - N) + 0.12 })); }; for (const u of [-18, -9, 12, 21]) uv(u, 34, 8.3, 0.9, 7); for (const u of [-8, 1.6, 11]) uv(u, 48, 8.3, 0.7, 6); uv(88, 5.4, 4.6, 0.6, 5);
  for (const [p, q, h] of [[8, 31.6, 5.4], [22, 31.6, 5.4], [36, 31.6, 5.4], [-11, 37.4, 4.6], [64, 23.6, 5], [-99, 56, 4.3]]) { const [x, z] = F.daFiec(p, q); luz(x, alto(x, z) + h, z, 0.7, 7); }
  return L;
}
/** sinais nas esquinas (os lugares são do OpenStreetMap; ficam só de enfeite) */
function sinais(P, alto, tocos) { for (const [x, z, a] of [[1137.6, -27.6, 1.2], [1171, -20.6, -1.7], [1149.4, -379.4, 0.1], [1073.6, 38.4, 0.7]]) { const y = alto(x, z), X = Math.cos(a), Z = Math.sin(a), c = 0x5a6064; P.liso.push(barra(V(x, y - 0.2, z), V(x, y + 5.9, z), 0.1, c, 0.08, 7), barra(V(x, y + 5.7, z), V(x + X * 4.4, y + 5.9, z + Z * 4.4), 0.07, c, 0.05, 6)); for (const [u, h] of [[4.2, 5.35], [0.05, 2.9]]) { P.liso.push(caixa(0.34, 1, 0.3, [x + X * u, y + h, z + Z * u], 0x1f2326, -a)); [0xd03a30, 0xd9a52c, 0x2f9a58].forEach((k, i) => { for (const s of [-1, 1]) P.liso.push(caixa(0.2, 0.2, 0.04, [x + X * u - Z * 0.16 * s, y + h + 0.3 - i * 0.3, z + Z * u + X * 0.16 * s], k, -a)); }); } tocos.push([x, z, 0.3]); } }

export function pecas({ alto, nivel, uTempo, topoDaRua, mats }) {
  const P = { pista: [], concreto: [], liso: [], parede: [], grama: [], bloquete: [], terra: [], fio: [] }, tocos = [], F1 = folhaDeLetreiros(nivel, 2048, 1172, DESENHOS); velodromo(P, nivel, alto, F1); arquibancada(P, nivel, alto, F1, tocos); secretaria(P, nivel, F1, tocos); const telas = [...divisa(P, nivel, alto, F1, tocos), ...fiec(P, nivel, alto, F1, tocos)]; posteacao(P, alto, tocos, nivel);
  VISTA.forEach((p, i) => predio(P, p, alto(p[0], p[1]), i + 20, { telhado: !p[8] })); const luzes = postes(P, alto, tocos); sinais(P, alto, tocos); const sebes = avenidaLeste({ P, alto, tocos, nivel, mats, luzes }); const agua = queda({ P, uTempo, alto, topo: topoDaRua }); for (const [x, z, , r] of Q.CIPRESTES) tocos.push([x, z, r * 0.7]);
  return { P, tocos, luzes, agua, soltas: [F1.malha(), telaBranca(P, telas), ciprestes(alto, mats, nivel), sebes] };
}
export { pinta, li };
