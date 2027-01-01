// O que fica em pé no quarteirão do velódromo e junta tudo: o velódromo (velodromo.js), a Secretaria e a divisa da avenida (beira-avenida.js), a Fiec (fiec.js), a queda d'água da alça (queda-da-alca.js) e, aqui, postes, muretas e os prédios do outro lado das avenidas.
// MEDIDO: plantas pelo OpenStreetMap e satélite. APROXIMADO: tudo que o satélite não mostra de cima nos prédios de lá (alturas, janelas).
import { torresDeLuz } from './velodromo-luz.js';
import * as THREE from 'three';
import { V, barra, caixa, pinta } from '../taquaral/pecas.js';
import * as Q from './quarteirao-lugares.js';
import { folhaDeLetreiros, telaBranca } from './formas.js';
import { arquibancada, velodromo } from './velodromo.js';
import { ciprestes, divisa, posteacao, secretaria } from './beira-avenida.js';
import { DESENHOS, fiec } from './fiec.js';
import { avenidaLeste } from './avenida-leste.js';
import { queda } from './queda-da-alca.js';

const { sv, B, F } = Q, li = (t) => Math.max(0, Math.min(1, t)), rnd = (i, k = 0) => Q.acaso(i, k + 50);
const malha = (T, cor) => { const g = new THREE.BufferGeometry(), c = new THREE.Color(cor); g.setAttribute('position', new THREE.Float32BufferAttribute(T, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(Float32Array.from(T, (_, i) => [c.r, c.g, c.b][i % 3]), 3)); g.computeVertexNormals(); return g; };
const quatro = (T, a, b, c, d) => T.push(...a, ...b, ...c, ...a, ...c, ...d);

// ─── prédios ───
/** corpo com faixas de janelas, platibanda e telhado de duas águas baixas */
export function predio(P, [x, z, w, d, h, a, parede, telha], y, i, { telhado = true, andares = Math.max(1, Math.round((h - 1) / 3.2)), faixa = null } = {}) {
  const c = Math.cos(a), s = Math.sin(a), poe = (W, H, D, u, v, k, cor, m = 'liso') => P[m].push(caixa(W, H, D, [x + u * c - k * s, y + v + H / 2, z + u * s + k * c], cor, -a));
  poe(w, h + 2, d, 0, -2, 0, parede, 'parede'); poe(w + 0.2, 0.5, d + 0.2, 0, -0.1, 0, 0x9a958a, 'parede'); if (faixa) poe(w + 0.12, 0.7, d + 0.12, 0, h - 1.1, 0, faixa, 'parede');
  const fv = (h - 0.6) / andares, vao = 4.2; for (let n = 0; n < andares; n++) for (const [L, D, gira] of [[w, d, 0], [d, w, 1]]) { const k = Math.max(1, Math.floor((L - 1.4) / vao)); for (const q of [-1, 1]) for (let j = 0; j < k; j++) { if (rnd(i * 31 + j, n + q + gira * 5) < 0.12) continue; const u = (j - (k - 1) / 2) * vao, v = n * fv + fv * 0.34, larg = 2.5, alt = Math.min(1.5, fv * 0.45), por = !n && !gira && q > 0 && j === Math.floor(k / 2); const [pu, pk, W, Dd] = gira ? [q * (D / 2 + 0.02), u, 0.08, larg] : [u, q * (D / 2 + 0.02), larg, 0.08]; poe(W, por ? 2.4 : alt, Dd, pu, por ? 0.35 : v, pk, 0x39464f); poe(W + (gira ? 0.08 : 0.16), 0.1, Dd + (gira ? 0.16 : 0.08), pu, por ? 2.75 : v - 0.1, pk, 0xeceae2); } }
  if (telhado) { const T = [], g = (u, v, k) => [x + u * c - k * s, y + v, z + u * s + k * c], W = w / 2 + 0.6, D = d / 2 + 0.6, e = Math.min(1.7, d * 0.06); quatro(T, g(-W, h, D), g(W, h, D), g(W, h + e, 0), g(-W, h + e, 0)); quatro(T, g(W, h, -D), g(-W, h, -D), g(-W, h + e, 0), g(W, h + e, 0)); for (const q of [-1, 1]) T.push(...g(q * W, h, -D * q), ...g(q * W, h + e, 0), ...g(q * W, h, D * q)); for (const q of [-1, 1]) quatro(T, g(-W * q, h - 0.3, D * q), g(W * q, h - 0.3, D * q), g(W * q, h, D * q), g(-W * q, h, D * q)); P.liso.push(malha(T, telha)); } else { for (const q of [-1, 1]) { poe(w + 0.2, 0.9, 0.25, 0, h, q * d / 2, parede, 'parede'); poe(0.25, 0.9, d + 0.2, q * w / 2, h, 0, parede, 'parede'); } poe(w, 0.12, d, 0, h - 0.02, 0, telha); poe(w * 0.3, 2.4, d * 0.34, w * 0.1, h, 0, parede, 'parede'); }
}
/** do outro lado das avenidas: só vista, sem nome nem marca. [x, z, comprimento, largura, altura, giro, parede, telhado, laje?] */
const VISTA = [...Q.N.VISTA_LA, [1219, 24, 18, 15, 7, 1.0, 0xe5dcca, 0xa5573d], [1168, 60, 26, 18, 9, 0.5, 0xd2d5d4, 0x9a9da0, 1], [1082, 107, 32, 25, 5.6, 0.48, 0xdfe2e2, 0x46596c], [1099, 143, 34, 22, 7.4, 0.2, 0xe8e0cf, 0xa86148], [1071, 191, 26, 16, 6.2, 0.26, 0xd9cbb2, 0x9c6a55], [1083, 215, 30, 20, 8.4, 0.2, 0xe3e3dd, 0xb0b2b0, 1], [1158, 175, 28, 19, 6, 0.24, 0xe7dcc8, 0xa5573d], [1230, 150, 30, 22, 7.4, 0.5, 0xd8dbda, 0x9fa3a5, 1], [1276, 48, 30, 22, 8, -0.3, 0xe6e0d2, 0xa86148], [1262, -10, 26, 18, 6.4, 0.3, 0xd5cbb6, 0x9c6a55], [1204, -424, 30, 20, 9, 0, 0xe2ddd0, 0xb0aea8, 1], [1262, -418, 34, 20, 7, 0, 0xe9dfca, 0xa5573d]];

// casas de telha do bairro, em fileiras ao longo das ruas: três desenhos só, repetidos (lugar, tamanho e cor são sorteio; o satélite mostra telhados colados)
/** `outro` = { livre(x, z), filas: [[linha, largura da rua]], ate(x, z) } para outro bairro com as mesmas casas (pedalinhos.js) */
export function casario(alto, nivel, outro) {
  const g = new THREE.Group(), casas = [], telhas = [], lajes = [], CL = [0xefe9dc, 0xe6dcc8, 0xf4f1ea, 0xd9c4a2, 0xe9d3b4, 0xcfd3d2], TE = [0xb5573a, 0xa84e34, 0xc26a45, 0x9c5a44], C = new THREE.Color(), longe = (P, x, z) => Q.ate(P, x, z)[0]; let n = 0;
  const livre = outro?.livre ?? ((x, z) => longe(Q.EIXO_S, x, z) > 19 && longe(Q.GUIA_N, x, z) > 29 && longe(Q.PISTA_L, x, z) > 20 && !Q.RUAS_FORA.some(([P, l]) => longe(P, x, z) < l / 2 + 9.5) && !Q.dentroDe(Q.LOTE_FORA, x, z) && !(x > 915 && x < 1046 && z > -470) && !VISTA.some((p) => Math.hypot(p[0] - x, p[1] - z) < Math.hypot(p[2], p[3]) / 2 + 7));
  const casa = (x, z, a) => { n++; if (!livre(x, z) || rnd(n, 1) < 0.07) return; if (casas.some((c) => Math.hypot(c[0] - x, c[2] - z) < 11.2)) return; /* uma casa não entra na outra */ const w = 9.4 + rnd(n, 2) * 2.2, d = 10 + rnd(n, 3) * 2.4, h = rnd(n, 4) > 0.72 ? 6.2 : 3.4, y = alto(x, z); casas.push([x, y + h / 2 - 1.5, z, w, h + 3, d, a, CL[n % 6], 1]); if (rnd(n, 5) > 0.2) telhas.push([x, y + h + 0.85, z, w + 0.9, 1.7, d + 0.9, a, TE[n % 4], 0.85 + rnd(n, 6) * 0.3]); else lajes.push([x, y + h + 0.1, z, w + 0.3, 0.5, d + 0.3, a, 0xb9bcba, 1]); };
  const quadra = (ox, oz, a, nu, nv) => { const c = Math.cos(a), s = Math.sin(a); for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { if (i % 8 === 7) continue; const u = i * 12.4, v = j * 13.2 + (j >> 1) * 8.4; casa(ox + u * c - v * s, oz + u * s + v * c, -a); } };
  // bairro do sul: primeiro as casas de frente para as ruas, dos dois lados e em duas fileiras; depois o miolo dos quarteirões
  for (const f of [13.1, 25.4]) for (const [P, l] of outro?.filas ?? [Q.RUAS_FORA[4], Q.RUAS_FORA[5], ...Q.RUAS_FORA.slice(Q.BAIRRO)]) for (const s of [-1, 1]) { const L = Q.paralela(P, s * (f + l / 2 - 3.5)); let falta = 7; for (let i = 1; i < L.length; i++) { const [a, b] = L[i - 1], u = L[i][0] - a, v = L[i][1] - b, m = Math.hypot(u, v) || 1; for (; falta < m; falta += 11.9) { const x = a + u * falta / m, z = b + v * falta / m; if (outro || x > 1046 && z < 250) casa(x, z, -Math.atan2(v, u)); } falta -= m; } }
  if (!outro) { quadra(1050, 120, -0.52, 24, 11); quadra(880, -430, 0.02, 38, 3); }
  const inst = (geo, L) => { const m = new THREE.InstancedMesh(geo, new THREE.MeshStandardMaterial({ roughness: 0.95 }), L.length), o = new THREE.Object3D(); L.forEach(([x, y, z, w, h, d, a, k, t], i) => { o.position.set(x, y, z); o.rotation.set(0, a, 0); o.scale.set(w, h, d); o.updateMatrix(); m.setMatrixAt(i, o.matrix); m.setColorAt(i, C.set(k).multiplyScalar(t)); }); m.receiveShadow = true; m.computeBoundingSphere(); m.name = 'casas do quarteirão'; g.add(m); }, cx = new THREE.BoxGeometry(1, 1, 1); inst(cx, casas); inst(new THREE.ConeGeometry(0.7071, 1, 4, 1).rotateY(Math.PI / 4), telhas); if (lajes.length) inst(cx, lajes); return g;
}

// ─── postes, muretas e sinais ───
export const poste = (P, x, y, z, a, h, l, dois) => { const c = 0xa9b0b4, X = Math.cos(a), Z = Math.sin(a); P.liso.push(barra(V(x, y - 0.2, z), V(x, y + h, z), 0.1, c, 0.06, 7)); for (const s of dois ? [-1, 1] : [1]) { P.liso.push(barra(V(x, y + h - 0.05, z), V(x + X * l * s, y + h + 0.35, z + Z * l * s), 0.045, c, 0.035, 5), caixa(0.75, 0.1, 0.28, [x + X * l * s, y + h + 0.33, z + Z * l * s], 0x43494e, -a)); } };
export function postes(P, alto, tocos) {
  const L = [], luz = (x, y, z, f, r, chao = alto) => L.push(Object.assign([x, y, z, f, r], { chao: (u, v) => chao(u, v) + 0.12 })), um = ([x, z, a], h, l, dois, f, r) => { const y = alto(x, z); poste(P, x, y, z, a, h, l, dois); tocos.push([x, z, 0.3]); for (const s of dois ? [-1, 1] : [1]) luz(x + Math.cos(a) * l * s, y + h + 0.25, z + Math.sin(a) * l * s, f, r); };
  for (const [x, z, a] of Q.POSTES_SUL) um([x, z, a + Math.PI / 2], 9.6, 2.6, false, 1, 11); for (const [x, z] of Q.POSTES_FUNDO) um([x, z, 0], 10.4, 2.8, true, 0.9, 10); for (const [x, z, a] of Q.POSTES_TRILHA_L) um([x, z, a - Math.PI / 2], 6.2, 1.2, false, 0.6, 7); for (const [x, z, a, braco] of Q.POSTES_ACESSO) um([x, z, a - Math.PI / 2], 8.2, braco, false, 0.8, 9);
  // luz de dentro: debaixo do telhado da arquibancada, na marquise, na porta da Secretaria e na frente da Fiec
  const N = B.VELO.nivel, uv = (u, v, y, f, r) => { const [x, z] = B.doVelo(u, v); L.push(Object.assign([x, N + y, z, f, r], { chao: (a, b) => N + (B.altoArq(a, b) ?? alto(a, b) - N) + 0.12 })); }; for (const u of [-18, -9, 12, 21]) uv(u, 34, 8.3, 0.24, 7); for (const u of [-8, 1.6, 11]) uv(u, 48, 8.3, 0.26, 6); uv(88, 5.4, 4.6, 0.6, 5);
  for (const [p, q, h] of [[8, 31.6, 5.4], [22, 31.6, 5.4], [36, 31.6, 5.4], [-11, 37.4, 4.6], [64, 23.6, 5], [-99, 56, 4.3]]) { const [x, z] = F.daFiec(p, q); luz(x, alto(x, z) + h, z, 0.7, 7); }
  return L;
}
/** sinais nas esquinas (os lugares são do OpenStreetMap; ficam só de enfeite) */
function sinais(P, alto, tocos) { for (const [x, z, a] of [[1137.6, -27.6, 1.2], [1172.4, -19.6, -1.7], [1149.4, -379.4, 0.1], [1075.4, 39.9, 0.7]]) { const y = alto(x, z), X = Math.cos(a), Z = Math.sin(a), c = 0x5a6064; P.liso.push(barra(V(x, y - 0.2, z), V(x, y + 5.9, z), 0.1, c, 0.08, 7), barra(V(x, y + 5.7, z), V(x + X * 4.4, y + 5.9, z + Z * 4.4), 0.07, c, 0.05, 6)); for (const [u, h] of [[4.2, 5.35], [0.05, 2.9]]) { P.liso.push(caixa(0.34, 1, 0.3, [x + X * u, y + h, z + Z * u], 0x1f2326, -a)); [0xd03a30, 0xd9a52c, 0x2f9a58].forEach((k, i) => { for (const s of [-1, 1]) P.liso.push(caixa(0.2, 0.2, 0.04, [x + X * u - Z * 0.16 * s, y + h + 0.3 - i * 0.3, z + Z * u + X * 0.16 * s], k, -a)); }); } tocos.push([x, z, 0.3]); } }

export function pecas({ alto, nivel, uTempo, mats }) {
  const P = { pista: [], concreto: [], liso: [], parede: [], grama: [], bloquete: [], terra: [], fio: [] }, tocos = [], F1 = folhaDeLetreiros(nivel, 2048, 1172, DESENHOS); velodromo(P, nivel, alto, F1); arquibancada(P, nivel, alto, F1, tocos); secretaria(P, nivel, F1, tocos); const telas = [...divisa(P, nivel, alto, F1, tocos), ...fiec(P, nivel, alto, F1, tocos)]; posteacao(P, alto, tocos, nivel);
  VISTA.forEach((p, i) => predio(P, p, alto(p[0], p[1]), i + 20, { telhado: !p[8] })); const luzes = postes(P, alto, tocos), vidro = torresDeLuz(P, alto, tocos); sinais(P, alto, tocos); const sebes = avenidaLeste({ P, alto, tocos, nivel, mats, luzes }); const agua = queda({ P, uTempo, alto, tocos, nivel }); for (const [x, z, , r] of Q.CIPRESTES) tocos.push([x, z, r * 0.7]);
  return { P, tocos, luzes, vidro, agua, soltas: [F1.malha(), telaBranca(P, telas), ciprestes(alto, mats, nivel), sebes] };
}
export { pinta, li };
