// O bairro atrás das lojas da avenida: ruas, calçadas, lotes, casas, piscinas, terrenos vazios e a mata, no lugar de cada um.
// MEDIDO no satélite do Google aberto em 29/12/2026 (bairroDados.js): ruas, lotes, recuo e cor dos telhados, piscinas, placas solares, terrenos vazios e os prédios grandes daqui (erro típico de 1 a 2 m).
// APROXIMADO: alturas, paredes, janelas, portões, carros na rua. Da rua não há foto destas casas: de cima é réplica, a fachada é nossa.
// O chão segue a altura do satélite (alturas.js). Sem nome, logo ou texto.
import * as THREE from 'three';
import { RUAS_B, LOTES, ARVORES_B } from './bairroDados.js';
import { AFASTA } from './comercio-leste.js';
import { soloLonge } from './relevo.js';

const rnd = (i, k) => { const v = Math.sin((i + 1) * 78.23 + k * 37.7) * 43758.5453; return v - Math.floor(v); };
const interp = (P) => (q) => { if (q <= P[0][0]) return P[0][1]; for (let i = 1; i < P.length; i++) if (q <= P[i][0]) { const [a, b] = P[i - 1], [c, d] = P[i]; return b + (d - b) * (q - a) / (c - a); } return P[P.length - 1][1]; };
const A = (x) => (x < 105 ? 0 : AFASTA(x));
// o morro desenhado começa numa elipse em volta do parque (horizonte.js): nada passa dela
export const dentroDoVale = (x, z) => Math.hypot((x - 175) / 585, (z + 10) / 440) < 0.965;
const RITA = [[262, 191.5], [280, 194.5], [300, 199], [340, 205.5], [380, 211], [420, 214], [440, 216], [480, 221], [514, 225]], MASCHIETTO = [[-86, 377], [-20, 379], [60, 380], [134, 380]], DONDA = [[205, 512, 541.5], [240, 517, 543], [300, 521, 543], [330, 523, 545], [420, 529, 550]];
const zRita = interp(RITA);
// telhados, na ordem do gerador: barro claro, barro escuro, areia, cinza-bege, cinza, quase preto | lajes: branca, creme, cinza-clara
const TELHADO = [0xae6e50, 0x8d5a47, 0xb4926d, 0x86786d, 0x625d58, 0x4a4845, 0xdedcd7, 0xcabda6, 0xa3a19c], PAREDE = [0xefe9dc, 0xe6dcc8, 0xf4f1ea, 0xd9c8ab, 0xe4dccf, 0xcfcdc6, 0xf0ece2, 0xc9b9a0];
const QUINTAL = 0xb3a894, GRAMA = 0x6c8a40, TERRA = 0x9a8259, ASFALTO = 0x6d6f73, CALCADA = 0xc3bdb0, VIDRO = 0x39454e, SOLAR = 0x1b2740, AGUA = 0x4aa7cc;
// prédios e terrenos grandes: [x0, z0, x1, z1, altura, telhado, parede, giro] (z do satélite)
const GRANDES = [
  [-70, 164, -43, 178.5, 6.5, 0xc4c6c6, 0xd9d6cc], [-70, 180, -44, 191, 6.5, 0xb9b4aa, 0xd9d6cc], [-69, 201, -46, 238, 7.4, 0xbfb8ab, 0xe6e0d2], [-69, 239, -48, 250, 6, 0x8f8a84, 0xe0d9ca],
  [281, 166, 313, 190, 7.2, 0xa39c92, 0xd8d0c1, -0.12], [264.6, 167, 277.5, 185, 6.4, 0x9a948b, 0xe2dccf, -0.1], [337.5, 179.5, 346, 195, 3.4, 0xd9d5cc, 0xe6e1d6, -0.12], [420, 188.5, 430.5, 210, 6.8, 0xe6e6e3, 0xdedcd5, -0.05], [457.5, 192, 480, 210.5, 8.2, 0xb0aca4, 0xe6dfcf, -0.03],
  [461.5, 232, 473.5, 246.5, 7.6, 0xe4e2dd, 0xe9e4d8, -0.08], [474.5, 237, 495.5, 250, 9, 0xe3e3e0, 0xe9e4d8, -0.05], [495.8, 234.5, 510.5, 243.6, 9, 0xbfc0c0, 0xe9e4d8, -0.05], [498, 244.4, 513.5, 270, 10.4, 0xe9e8e4, 0xe9e4d8, -0.05], [481.5, 270.6, 516, 290, 8, 0xd6cbb8, 0xe6dfcf, -0.05], [466, 296.5, 498, 312, 8.2, 0xe9e8e4, 0xdedcd5, -0.05], [493, 312.6, 511, 325, 7.2, 0x343c4c, 0xcfcac0, -0.05], [496, 370, 530, 424, 9, 0xe6e6e3, 0xdedcd5, -0.05],
];
// chão especial: [x0, z0, x1, z1, cor, dy, giro]
const PATIOS = [[264, 164, 315, 193, 0xbdb6a9, 0], [315.8, 174.6, 336.2, 195, 0xdcb893, 0.05, -0.12], [345, 180, 366.6, 199.6, 0xdcb893, 0.05, -0.1], [337, 176, 346, 197, 0xc9c1b2, 0.02, -0.1], [367.5, 182, 392, 205, 0x6f8c45, 0.02, -0.06], [392.6, 184, 404, 209, 0xb7aea2, 0.02, -0.05], [404.4, 186, 418.6, 210, TERRA, 0.02, -0.05], [419, 187, 457, 212.5, 0xb3ab9c, 0.02, -0.05], [457, 190, 507, 218, 0xb9b2a4, 0, -0.05],
  [320.5, 212, 337.5, 230, 0x86a35a, 0.02, -0.05], [321, 230.2, 341, 235, 0x6a6a6c, 0.03, -0.08], [451.5, 230, 514, 292, 0xcdc2ae, 0, -0.06], [452.5, 233, 461, 258, 0x4f7f6c, 0.04, -0.06], [467, 250.6, 496, 263.6, 0x4c5f9c, 0.05, -0.05], [474, 252.4, 489, 261.8, 0x4d8a66, 0.07, -0.05], [499.5, 292, 520, 309, 0xb7aea0, 0.02, -0.05], [462, 313, 492, 366, 0x7a9450, 0, -0.05], [456, 292, 499, 313, 0xc4baa6, 0, -0.05], [495, 326, 526, 425, 0xb5ada0, 0, -0.05]];
// copas da mata entre a Thereza e a Maria Bellato, da ponta do Maschietto e as fileiras da rua Rita
const MATA = (() => { const L = [], T = interp(RUAS_B[3][0]), M = interp(RUAS_B[4][0]); for (let z = 303, i = 0; z < 428; z += 6.4) for (let x = 140; x < 262; x += 6.4, i++) { const X = x + rnd(i, 1) * 4, Z = z + rnd(i, 2) * 4; if (Z < 376 ? X < Math.max(T(Z) + 7, Z < 323 ? 221 : 0) : X < 150) continue; if (X > M(Z) - 6) continue; L.push([X, Z, 3.6 + rnd(i, 3) * 2]); } for (let x = 316, i = 900; x < 392; x += 5.4, i++) L.push([x, zRita(x) - 7.4, 2 + rnd(i, 3)]); for (const [x, z, r] of [[487, 210, 3.2], [492, 213, 3], [498, 214.5, 3], [504, 211, 3], [271, 200, 2.2], [251, 219, 4.4]]) L.push([x, z, r]); return L; })();
export const ARVORES_BAIRRO = [...ARVORES_B, ...MATA].map(([x, z, r]) => [x, z + A(x), r]).filter(([x, z]) => dentroDoVale(x, z));

export function criarBairro(mats) {
  const g = new THREE.Group(), cx = [], acesas = [], quatro = [], luzes = [], pisos = { asfalto: [], concreto: [], liso: [] }, pontos = []; g.name = 'bairro'; const C = new THREE.Color();
  // chapa de chão sobre o morro, em quadros de uns 3 m: f(s, t) → [x, z], s e t de 0 a 1
  const manto = (m, f, ls, lt, dy, cor, passo = 3) => { const ns = Math.max(1, Math.ceil(ls / passo)), nt = Math.max(1, Math.ceil(lt / passo)), T = pisos[m], V = []; for (let j = 0; j <= nt; j++) for (let i = 0; i <= ns; i++) { const [x, z] = f(i / ns, j / nt), y = soloLonge(x, z) + dy; V.push([x, y, z]); pontos.push(x, y, z); }
    C.set(cor); const k = ns + 1, vira = (() => { const [a, b, c] = [V[0], V[1], V[k]]; return (b[2] - a[2]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[2] - a[2]) < 0; })(); for (let j = 0; j < nt; j++) for (let i = 0; i < ns; i++) { const a = V[j * k + i], b = V[j * k + i + 1], c = V[(j + 1) * k + i], d = V[(j + 1) * k + i + 1]; for (const p of vira ? [a, c, b, b, c, d] : [a, b, c, b, d, c]) T.push([...p, C.r, C.g, C.b]); } };
  // ── ruas
  const faixaZ = (za, zb, x0, x1, dy, cor, m = 'asfalto') => { for (let z = za; z < zb; z += 12) { const e = Math.min(zb, z + 12), p = (s, t) => { const q = z + (e - z) * t, x = x0(q) + (x1(q) - x0(q)) * s; return [x, q + A(x)]; }; if (dentroDoVale(...p(0.5, 0.5))) manto(m, p, Math.abs(x1(z) - x0(z)), e - z, dy, cor); } };
  const faixaX = (P, l, dy, cor, m = 'asfalto') => { const f = interp(P), b = P[P.length - 1][0]; for (let x = P[0][0]; x < b; x += 12) { const e = Math.min(b, x + 12); manto(m, (s, t) => { const q = x + (e - x) * s; return [q, f(q) + A(q) + l[0] + (l[1] - l[0]) * t]; }, e - x, l[1] - l[0], dy, cor); } };
  const COMECA = [96, 138, 134, 150, 163, 205, 212, 217]; // daqui para trás o asfalto é o da avenida (comercio.js e comercio-leste.js)
  RUAS_B.forEach(([P, l], i) => { const c = interp(P); faixaZ(COMECA[i], P[P.length - 1][0] + (i < 4 ? 1 : 0), (z) => c(z) - l / 2, (z) => c(z) + l / 2, 0.03 + i * 0.002, ASFALTO); });
  faixaX(RITA, [-4.7, 4.7], 0.05, ASFALTO); faixaX(RITA, [-7.2, -4.7], 0.15, CALCADA, 'concreto'); faixaX(MASCHIETTO, [-4.6, 4.6], 0.05, ASFALTO); faixaX(MASCHIETTO, [4.6, 7], 0.15, CALCADA, 'concreto'); faixaZ(120, 420, () => -86, () => -73, 0.03, ASFALTO); faixaZ(120, 372, () => -73, () => -70.4, 0.15, CALCADA, 'concreto');
  { const e = interp(DONDA.map(([z, a]) => [z, a])), d = interp(DONDA.map(([z, , b]) => [z, b])), m = (z) => (e(z) + d(z)) / 2; faixaZ(206, 420, e, d, 0.03, ASFALTO); faixaZ(212, 420, (z) => m(z) - 3.2, (z) => m(z) + 3.2, 0.16, 0x86984f, 'liso'); faixaZ(206, 420, (z) => e(z) - 2.4, e, 0.15, CALCADA, 'concreto'); }
  // faixas de pedestres que aparecem no satélite: atravessando a rua (listras ao longo dela)
  const zebra = (x0, x1, z, comp = 3.6) => { for (let x = x0; x < x1; x += 0.95) manto('liso', (s, t) => { const X = x + 0.46 * s; return [X, z + A(X) + comp * t]; }, 0.46, comp, 0.075, 0xdfe0dc, 2); }; zebra(250.6, 257.6, 174.5); zebra(245.8, 252.8, 193.6); zebra(309.2, 316.4, 209.6); zebra(372.6, 379.8, 217); zebra(438.6, 446, 224);
  for (const [x, w] of [[300, 3.6], [322, 3.4], [388, 3.2], [432, 3.4], [451, 3.2], [508, 3.4]]) for (let d = -4.2; d < 4.2; d += 0.95) manto('liso', (s, t) => { const X = x + w * s; return [X, zRita(X) + A(X) + d + 0.46 * t]; }, w, 0.46, 0.09, 0xdfe0dc, 2);

  // ── lotes e casas. No lote, u = metros da rua para o fundo, v = metros ao longo da rua
  let nj = 0; const caixa = (x, y0, y1, z, w, d, a, c, t = 1) => (c === VIDRO && Math.min(w, d) < 0.2 && rnd(nj++, 51) < 0.42 ? acesas : cx).push([x, (y0 + y1) / 2, z, w, y1 - y0, d, a, c, t]); // de noite, quatro em cada dez janelas acendem
  LOTES.forEach(([a0, a1, f0, f1, z0, z1, vago, U, T, pisc, sol], n) => {
    const w = z1 - z0, sg = Math.sign(f0 - a0), D = Math.abs((f0 + f1 - a0 - a1) / 2), giro = Math.atan2(a1 - a0, w), dz = A((a0 + f0) / 2), P = (u, v) => [a0 + (a1 - a0) * v / w + sg * u, z0 + v + dz], [mx, mz] = P(D / 2, w / 2); if (!dentroDoVale(mx, mz + 8)) return;
    const R = (k) => rnd(n, k), lote = (s, t) => { const a = a0 + (a1 - a0) * t, b = f0 + (f1 - f0) * t; return [a + (b - a) * s, z0 + w * t + dz]; }; manto(vago === 1 || vago === 3 ? 'liso' : 'concreto', lote, D, w, 0.17, [QUINTAL, GRAMA, TERRA, 0x5f7a3c, 0x8d8a86][vago]);
    if (n < LOTES.length) manto('concreto', (s, t) => { const a = a0 + (a1 - a0) * t; return [a - sg * 2.6 * (1 - s), z0 + w * t + dz]; }, 2.6, w, 0.15, CALCADA); // calçada
    const y = (u, v) => soloLonge(...P(u, v)), bl = (u, v, lu, lv, h0, h1, c, base) => { const [x, z] = P(u, v); caixa(x, base + h0, base + h1, z, lu, lv, giro, c); }, muro = 0xddd5c6;
    // muros: divisa, fundo (um só por par de lotes) e frente
    for (let u = 0; u < D - 0.1; u += D / 3) { const h = y(u + D / 6, 0); bl(u + D / 6, 0, D / 3 + 0.1, 0.16, -0.9, 2.1, muro, h); } bl(D, w / 2, 0.16, w, -0.9, 2.3, muro, y(D, w / 2));
    if (vago) { if (vago < 3 && R(1) > 0.4) bl(0, w / 2, 0.14, w, -0.8, 1.7, 0xcfc7b7, y(0, w / 2)); return; }
    const parede = PAREDE[Math.floor(R(2) * 8)], frente = y(0, w / 2), lado = R(3) > 0.5, pv = lado ? 0.28 : 0.72; bl(0, w * pv, 0.18, w * 0.52, -0.8, 2.2, R(4) > 0.5 ? parede : muro, frente); bl(0, w * (1 - pv), 0.08, w * 0.42, 0.1, 2.3, [0x8a6a4a, 0xe4e2dc, 0x5b5d60, 0x3f4245][Math.floor(R(5) * 4)], frente); // portão
    const [u0, um, u1] = U, um2 = T[0] === T[1], alto = R(6) > 0.42, vols = um2 ? [[u0, u1, T[0], alto ? 6 : 3.3]] : [[u0, um, T[0], alto && um - u0 > 6 ? 6 : 3.2], [um, u1, T[1], alto && um - u0 <= 6 ? 6 : alto && R(7) > 0.6 ? 6 : 3.3]];
    const v0 = lado ? 0.25 : 1.3, v1 = w - (lado ? 1.3 : 0.25), lv = v1 - v0, vc = (v0 + v1) / 2;
    for (const [a, b, t, h] of vols) { const lu = b - a, uc = (a + b) / 2, base = Math.max(y(a, vc), y(b, vc), y(uc, vc)) + 0.2, [x, z] = P(uc, vc); bl(uc, vc, lu, lv, -2.6, t > 5 ? h + 0.55 : h, parede, base);
      if (t > 5) bl(uc, vc, lu - 0.5, lv - 0.5, h, h + 0.58, TELHADO[t], base); else quatro.push([x, base + h, z, lu + 1, 0.9 + Math.min(lu, lv) * 0.13, lv + 0.9, giro, TELHADO[t], 0.8 + R(8) * 0.36]);
      for (let k = 1.1; k < h; k += 2.9) { for (const s of lu > 9 ? [-0.27, 0.24] : [0]) bl(uc + s * lu, v0 - 0.01, 1.7, 0.08, k, k + 1.15, VIDRO, base); for (const s of [-0.24, 0.24]) { if (a === u0) bl(a - 0.01, vc + s * lv, 0.08, 2, k > 2 ? k - 0.3 : k, k + 1.2, VIDRO, base); if (b === u1) bl(b + 0.01, vc + s * lv, 0.08, 1.8, k, k + 1.15, VIDRO, base); } }
      luzes.push({ x, y: base + (h > 4 ? 3.6 : 1.1), z, w: lu, d: lv });
      if (sol && sol[0] >= a && sol[0] <= b) { const s = Math.min(b - 1.8, Math.max(a + 1.8, sol[0])), q = Math.min(v1 - 2, Math.max(v0 + 2, sol[1])), e = t > 5 ? 0.62 : 0.9 + Math.min(lu, lv) * 0.075; bl(s, q, 3.2, 3.4, h + e, h + e + 0.1, SOLAR, base); } }
    if (pisc) { const [u, v, lu, l] = pisc, uu = Math.min(D - lu / 2 - 0.6, Math.max(lu / 2 + 0.6, u)), vv = Math.min(w - l / 2 - 0.6, Math.max(l / 2 + 0.6, v)), h = y(uu, vv); if (uu - lu / 2 > u1 || uu + lu / 2 < u0) { bl(uu, vv, lu + 0.8, l + 0.8, -0.5, 0.32, 0xe9e4d8, h); bl(uu, vv, lu, l, -0.4, 0.36, AGUA, h); } }
  });

  // ── prédios grandes, pátios e quadras de areia
  for (const [x0, z0, x1, z1, cor, dy, a = 0] of PATIOS) { const mx = (x0 + x1) / 2, mz = (z0 + z1) / 2, c = Math.cos(a), s = Math.sin(a), d = A(mx), f = (p, q) => { const X = (p - 0.5) * (x1 - x0), Z = (q - 0.5) * (z1 - z0); return [mx + X * c + Z * s, mz - X * s + Z * c + d]; }; if (dentroDoVale(...f(0.5, 1))) manto(dy || cor === 0x7a9450 ? 'liso' : 'concreto', f, x1 - x0, z1 - z0, 0.17 + dy, cor); }
  for (const [x0, z0, x1, z1, h, telha, parede, a = 0] of GRANDES) { const x = (x0 + x1) / 2, z = (z0 + z1) / 2 + A(x), w = x1 - x0, d = z1 - z0; if (!dentroDoVale(x, z + d / 2)) continue; const base = Math.max(...[-0.5, 0.5].flatMap((s) => [-0.5, 0.5].map((t) => soloLonge(x + s * w, z + t * d)))) + 0.2, c = Math.cos(a), s = Math.sin(a), em = (X, Z, lw, ld, h0, h1, cor) => caixa(x + X * c + Z * s, base + h0, base + h1, z - X * s + Z * c, lw, ld, a, cor); em(0, 0, w, d, -4, h, parede); em(0, 0, w - 0.6, d - 0.6, h - 0.1, h + 0.06, telha);
    for (let k = 1.4; k < h - 1.4; k += 3.2) for (let q = -w / 2 + 3; q < w / 2 - 1.5; q += 4.2) for (const t of [-1, 1]) em(q, t * d / 2, 2.4, 0.1, k, k + 1.3, VIDRO); luzes.push({ x, y: base + 2.2, z, w, d }); }
  for (const [x, z, w, d, base] of [[304, 175.6, 9, 4], [307, 184.6, 8, 5], [285, 180, 4, 7], [269, 174.4, 9, 7]].map(([x, z, w, d]) => [x, z + A(x), w, d, soloLonge(x, z + A(x))])) caixa(x, base + (x < 280 ? 6.6 : 7.4), base + (x < 280 ? 8 : 9), z, w, d, -0.12, SOLAR);
  for (const [x, z, w, d, a] of [[326, 184.8, 20.4, 20.4, -0.12], [355.8, 189.8, 21.6, 19.6, -0.1]]) for (const [s, t] of [[-1, -1], [1, -1], [1, 1], [-1, 1], [0, -1], [0, 1]]) { const X = s * w / 2, Z = t * d / 2, px = x + X * Math.cos(a) + Z * Math.sin(a), pz = z - X * Math.sin(a) + Z * Math.cos(a) + A(x), h = soloLonge(px, pz); caixa(px, h - 0.3, h + 6, pz, 0.14, 0.14, 0, 0x8b9094); } // mastros da rede das quadras de areia
  // carros parados na guia (lugar nosso; no satélite há carros em quase toda rua)
  RUAS_B.forEach(([P, l], i) => { const c = interp(P); for (let z = COMECA[i] + 22, k = 0; z < P[P.length - 1][0] - 12; z += 9 + rnd(k + i * 60, 41) * 22, k++) { const s = rnd(k + i * 60, 42) > 0.5 ? 1 : -1, x = c(z) + s * (l / 2 - 1.05), Z = z + A(x); if (!dentroDoVale(x, Z)) continue; const a = Math.atan2(c(z + 1) - c(z - 1), 2), h = soloLonge(x, Z), cor = [0xe8e8e6, 0x2c2e31, 0x9a9da0, 0xc9cbcc, 0x7a2430, 0x2f4668][Math.floor(rnd(k + i * 60, 43) * 6)]; caixa(x, h + 0.25, h + 0.85, Z, 1.75, 4.1, a, cor); caixa(x, h + 0.85, h + 1.42, Z, 1.5, 2.1, a, VIDRO); caixa(x, h + 1.42, h + 1.47, Z, 1.45, 1.8, a, cor); } });

  // ── malhas: uma por material no chão, uma para todas as caixas, uma para os telhados
  for (const [m, T] of Object.entries(pisos)) { const b = new THREE.BufferGeometry(), p = new Float32Array(T.length * 3), k = new Float32Array(T.length * 3); T.forEach((t, i) => { p.set(t.slice(0, 3), i * 3); k.set(t.slice(3), i * 3); }); b.setAttribute('position', new THREE.BufferAttribute(p, 3)); b.setAttribute('color', new THREE.BufferAttribute(k, 3)); b.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(T.length * 2), 2)); b.computeVertexNormals(); const o = new THREE.Mesh(b, mats?.[m] ?? new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95 })); o.receiveShadow = true; o.name = `chão do bairro: ${m}`; g.add(o); }
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), V = new THREE.Vector3(), E = new THREE.Vector3(), UP = new THREE.Vector3(0, 1, 0), inst = (geo, L, nome, janela) => { const o = new THREE.InstancedMesh(geo, new THREE.MeshStandardMaterial(janela ? { roughness: 0.92, emissive: 0xffb866, emissiveIntensity: 0, userData: { janela } } : { roughness: 0.92 }), L.length); L.forEach(([x, y, z, w, h, d, a, c, t], i) => { o.setMatrixAt(i, M.compose(V.set(x, y, z), Q.setFromAxisAngle(UP, a), E.set(w, h, d))); o.setColorAt(i, C.set(c).multiplyScalar(t)); }); o.receiveShadow = true; o.computeBoundingSphere(); o.name = nome; g.add(o); };
  inst(new THREE.BoxGeometry(1, 1, 1), cx, 'casas do bairro'); inst(new THREE.BoxGeometry(1, 1, 1), acesas, 'janelas do bairro', 0.9); { const r = 0.17, F = [[-.5, 0, .5], [.5, 0, .5], [r, 1, 0], [-.5, 0, .5], [r, 1, 0], [-r, 1, 0], [.5, 0, -.5], [-.5, 0, -.5], [-r, 1, 0], [.5, 0, -.5], [-r, 1, 0], [r, 1, 0], [.5, 0, .5], [.5, 0, -.5], [r, 1, 0], [-.5, 0, -.5], [-.5, 0, .5], [-r, 1, 0]], b = new THREE.BufferGeometry(); b.setAttribute('position', new THREE.Float32BufferAttribute(F.flat(), 3)); b.computeVertexNormals(); inst(b, quatro, 'telhados do bairro'); }
  g.userData.casas = luzes; g.userData.pontos = new Float32Array(pontos); return g;
}
