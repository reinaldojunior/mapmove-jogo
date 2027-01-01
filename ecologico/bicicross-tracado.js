// Traçado e alturas da pista de bicicross, no quadro próprio dela (leste-lugares.js): s ao longo das retas, t atravessado, em metros.
// MEDIDO: bordas, linhas e lugar de cada lombada no satélite de 2026 e na foto de drone endireitada (erro de 1 a 2 m).
// REFORMA (pedido do dono do jogo, dez/2026): o traçado e as cores continuam os de Indaiatuba; alturas e acabamento sobem para o nível de campeonato mundial:
// rampa de largada de 10 m de largura e 5 m de altura (guia da UCI: 10 m; categorias Challenge: 5 m), primeira reta de 8 a 10 m, curvas inclinadas de até 3,3 m (UCI: até 3,5 m).
// Hoje a rampa tem cerca de 3 m, os saltos de 0,9 a 1,7 m e as costelas 0,5 m.
import { AREA, ARQ, paraPista } from './leste-lugares.js';
import { planoBmx } from './alturas.js';

const li = (t) => Math.max(0, Math.min(1, t));
// curva que passa pelos pontos sem passar do ponto (Hermite monotônica): [s, altura]
export const perfil = (P) => { const n = P.length, D = [], M = []; for (let i = 0; i + 1 < n; i++) D.push((P[i + 1][1] - P[i][1]) / (P[i + 1][0] - P[i][0])); for (let i = 0; i < n; i++) M.push(i === 0 || i === n - 1 || D[i - 1] * D[i] <= 0 ? 0 : 2 / (1 / D[i - 1] + 1 / D[i])); return (x) => { if (x <= P[0][0]) return P[0][1]; if (x >= P[n - 1][0]) return P[n - 1][1]; let i = 0; while (x > P[i + 1][0]) i++; const h = P[i + 1][0] - P[i][0], t = (x - P[i][0]) / h, u = 1 - t; return P[i][1] * (1 + 2 * t) * u * u + M[i] * h * t * u * u + P[i + 1][1] * t * t * (3 - 2 * t) - M[i + 1] * h * t * t * u; }; };
const costelas = (L, larg) => (s) => { let h = 0; for (const [c, a] of L) { const d = Math.abs(s - c) / larg; if (d < 1) h = Math.max(h, a * (0.5 + 0.5 * Math.cos(Math.PI * d))); } return h; };

export const TOPO = 5, GATE = 56.6; // altura da largada e linha dos portões
export const ALTO1 = perfil([[-26, 0.25], [-18.4, 1.75], [-14.8, 1.75], [-11.4, 0.95], [-7.4, 2.4], [-0.4, 0], [6, 0] /* salto da cinza: a preta é mais alta e desce comprida, para a aterrissagem (pedido do dono) */, [12.2, 1.7], [17.7, 1.7], [23, 0], [39.5, 0], [43, 0.4], [48, 2.05], [53.5, 4.25], [57, TOPO], [66, TOPO], [78.5, 0]]);
const ALTO2 = perfil([[-17.5, 0.1], [-13.4, 1.25], [-8, 1.25], [-2.8, 0], [3, 1.35], [8, 1.35], [13.6, 0], [19.8, 1.15], [24, 1.15], [29.5, 0.1]]), PRO = perfil([[8.6, 0.5], [11.4, 1.6], [13, 1.6], [16.6, 0], [19.8, 1.6], [21.4, 1.6], [25.6, 0], [28.6, 0.1]]);
const RITMO1 = costelas([14.5, 9.7, 4.9, 0.1, -4.7, -9.5, -14.3, -19.1, -23.9].map((c) => [c, 0.8]), 2.4), RITMO2 = costelas([[14, 0.85], [9, 0.85], [4, 0.85], [-1, 0.85], [-6, 0.85], [-11, 0.85], [-18.4, 1.35], [-25.4, 1.2]], 2.9);
const FINAL = perfil([[-28, 0.1], [-24.4, 1.1], [-21.3, 0.1], [-18, 1.1], [-14.9, 0.15], [-12, 1.45], [-6.6, 1.45], [-1, 0]]);

// cada trecho: estações [borda de dentro s, t, borda de fora s, t, altura extra na borda de fora], com a lombada em função de s
const reta = (P, Q, s0, s1) => { const a = perfil(P), b = perfil(Q), n = Math.max(2, Math.round(Math.abs(s1 - s0) / 4)); return Array.from({ length: n + 1 }, (_, i) => { const s = s0 + (s1 - s0) * i / n; return [s, a(s), s, b(s), 0]; }); };
export const TRECHOS = {
  largada: { e: reta([[-26, -14.2], [30, -13.4], [40, -13.7], [78.5, -13.7]], [[-26, -6.3], [-16, -5.8], [0, -5.5], [30, -4.7], [40, -3.9], [57, -3.7], [78.5, -3.7]], 78.5, -26), h: ALTO1 },
  curva1: { e: [[-26, -6.3, -26, -14.2, 0.3], [-29, -6.5, -30.6, -14.5, 1.6], [-32.2, -5.9, -36, -12, 2.8], [-34.2, -4.4, -39.6, -7.2, 3.3], [-34.6, -3, -41, -2, 3.3], [-34, -1.6, -39.2, 3.2, 3.2], [-32, -0.5, -35.2, 7.6, 2.8], [-29, -0.2, -30, 9.9, 1.7], [-24, -0.2, -24.2, 10.3, 0.8], [-17.5, -0.1, -17.5, 8.9, 0.05]], berma: 1 },
  reta2: { e: [[-17.5, -0.1, -17.5, 8.9, 0], [-8, 0.1, -8, 9.1, 0], [2.8, 0.2, 2.8, 9.3, 0]], h: ALTO2 },
  reta2b: { e: [[2.8, 0.2, 2.8, 5.4, 0], [14, 0.4, 14, 5.5, 0], [22, 0.8, 22, 6, 0], [29.5, 1.5, 28.6, 6.7, 0]], h: ALTO2 },
  pro: { e: [[8.6, 6.5, 8.6, 11, 0], [18, 6.7, 18, 12, 0], [28.6, 7.4, 28.6, 12, 0]], h: PRO },
  curva2: { e: [[28.6, 6.7, 29.5, 1.5, 0.1], [30, 7.4, 33, 4.3, 0.6], [30.7, 9.2, 35, 8.4, 0.75], [30.4, 11.2, 34.8, 12.6, 0.75], [29, 12.7, 31.6, 16.2, 0.6], [26, 13.5, 25.6, 18.7, 0.05]], berma: 1 },
  ritmo1: { e: reta([[-31, 12.1], [-15, 12.7], [0, 13.5], [14, 14.2], [26, 13.5]], [[-31, 17.6], [-15, 17.9], [0, 18.7], [10, 19.3], [26, 18.6]], 26, -31), h: RITMO1 },
  curva4: { e: [[35.4, 13.4, 34.9, 8.6, 0.7], [39, 13.6, 41, 8.2, 1.3], [42, 14.8, 45.8, 10.6, 2], [43.6, 17.2, 48.8, 15, 2.3], [42.8, 20.2, 49, 20.4, 2.3], [39.6, 22.4, 46, 25.4, 2.1], [35, 23.3, 39.8, 28.8, 1.4], [28.4, 23.7, 28.4, 30.2, 0.05]], berma: 1 },
  ritmo2: { e: reta([[-33, 18.4], [-20, 20.4], [0, 22.5], [17, 24.2], [29, 23.7]], [[-33, 23], [-20, 25.7], [0, 28.3], [17, 29.8], [29.5, 30.2]], 29, -33), h: RITMO2 },
  curva3: { e: [[-31, 12.1, -33, 23, 0.1], [-38.4, 10.8, -43, 16.6, 1], [-43.2, 7.4, -48.4, 10, 1.9], [-46.2, 3, -51.2, 3.6, 2.4], [-46.8, -2.6, -52, -2.6, 2.5], [-45.4, -8.8, -50.8, -9.6, 2.5], [-42, -14, -47.8, -15.6, 2.3], [-37.4, -17.1, -42.8, -20.6, 1.9], [-32.6, -18.3, -35.6, -23.8, 1], [-28, -18.5, -28, -24.7, 0.05]], berma: 1 },
  final: { e: reta([[-28, -18.5], [0, -19.1], [80, -19]], [[-28, -24.7], [0, -25.1], [80, -25]], -28, 80), h: FINAL },
};
// borda lisa entre as estações (Catmull-Rom), com a mesma conta para altura, malha e tinta
const cat = (a, b, c, d, t) => 0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t);
for (const T of Object.values(TRECHOS)) { const E = T.e, F = [], at = (i) => E[Math.max(0, Math.min(E.length - 1, i))]; for (let i = 0; i + 1 < E.length; i++) { const n = Math.max(2, Math.ceil(Math.max(Math.hypot(E[i + 1][0] - E[i][0], E[i + 1][1] - E[i][1]), Math.hypot(E[i + 1][2] - E[i][2], E[i + 1][3] - E[i][3])) / 0.5)); for (let k = i ? 1 : 0; k <= n; k++) F.push([0, 1, 2, 3, 4].map((j) => cat(at(i - 1)[j], at(i)[j], at(i + 1)[j], at(i + 2)[j], k / n))); } T.f = F; }

// pistinha de ondas ao lado da arquibancada: duas faixas de costelas, uma volta redonda no oeste e uma curva inclinada azul no leste
const PUMP = (s, t) => { const o = (c) => 0.42 * (0.5 + 0.5 * Math.cos((s - c) * 2.62)) * li((s + 13.5) / 1.4) * li((14.6 - s) / 1.4); if (s > -13.5 && s < 14.6) { if (t > -34.6 && t < -32) return o(0); if (t > -30.8 && t < -28.2) return o(1.2); } const d = Math.hypot(s - 14.8, t + 31.4); if (s > 14.6 && d > 1.4 && d < 6) return 1.5 * li((d - 2.2) / 3.4) ** 1.5 * li((s - 14.6) / 2.5); const e = Math.hypot(s + 14.4, t + 31.4); if (s <= -13.5 && e < 4.4 && e > 0.8) return 0.55 * li((e - 1.8) / 2.6) ** 1.5 * li((-13.5 - s) / 2); return null; };

// ── mapa de alturas: dentro da pista a conta exata; na grama entre as faixas, uma membrana que cai da borda até o chão
export const PASSO = 0.5, NS = Math.round((AREA.s1 - AREA.s0) / PASSO) + 1, NT = Math.round((AREA.t1 - AREA.t0) / PASSO) + 1; let mapa = null;
function gera() {
  const H = new Float32Array(NS * NT), fixo = new Uint8Array(NS * NT), soma = new Float32Array(NS * NT);
  for (const T of Object.values(TRECHOS)) { soma.fill(0); const F = T.f, N = []; for (let i = 0; i + 1 < F.length; i++) { const A = F[i], B = F[i + 1], q = [[A[0], A[1], 0, 0], [A[2], A[3], 1, A[4]], [B[2], B[3], 1, B[4]], [B[0], B[1], 0, 0]].map(([s, t, u, e]) => [(s - AREA.s0) / PASSO, (t - AREA.t0) / PASSO, u, e]);
    for (const [a, b, c] of [[q[0], q[1], q[2]], [q[0], q[2], q[3]]]) { const det = (b[1] - c[1]) * (a[0] - c[0]) + (c[0] - b[0]) * (a[1] - c[1]); if (Math.abs(det) < 1e-6) continue; const i0 = Math.max(0, Math.ceil(Math.min(a[0], b[0], c[0]) - 0.02)), i1 = Math.min(NS - 1, Math.floor(Math.max(a[0], b[0], c[0]) + 0.02)), j0 = Math.max(0, Math.ceil(Math.min(a[1], b[1], c[1]) - 0.02)), j1 = Math.min(NT - 1, Math.floor(Math.max(a[1], b[1], c[1]) + 0.02));
      for (let j = j0; j <= j1; j++) for (let k = i0; k <= i1; k++) { const w0 = ((b[1] - c[1]) * (k - c[0]) + (c[0] - b[0]) * (j - c[1])) / det, w1 = ((c[1] - a[1]) * (k - c[0]) + (a[0] - c[0]) * (j - c[1])) / det, w2 = 1 - w0 - w1; if (w0 < -0.02 || w1 < -0.02 || w2 < -0.02) continue; const n = j * NS + k, u = li(w0 * a[2] + w1 * b[2] + w2 * c[2]), top = w0 * a[3] + w1 * b[3] + w2 * c[3], ee = T.berma ? (u > 0.02 ? top / u : 0) : 0; const h = T.berma ? ee * u ** 1.7 : T.h(AREA.s0 + k * PASSO); H[n] = fixo[n] && !soma[n] ? Math.max(H[n], h) : h; fixo[n] = 1; soma[n] = 1; } } } }
  for (let j = 0; j < NT; j++) for (let k = 0; k < NS; k++) { const n = j * NS + k, s = AREA.s0 + k * PASSO, t = AREA.t0 + j * PASSO, p = PUMP(s, t); if (p !== null) { H[n] = p; fixo[n] = 1; } if (!j || !k || j === NT - 1 || k === NS - 1) { H[n] = 0; fixo[n] = 1; } }
  for (let v = 0; v < 70; v++) for (let j = 1; j < NT - 1; j++) for (let k = 1; k < NS - 1; k++) { const n = j * NS + k; if (!fixo[n]) H[n] = 0.2485 * (H[n - 1] + H[n + 1] + H[n - NS] + H[n + NS]); }
  const R = H.slice(); for (let v = 0; v < 2; v++) { const O = R.slice(); for (let j = 1; j < NT - 1; j++) for (let k = 1; k < NS - 1; k++) { const n = j * NS + k; R[n] = O[n] * 0.6 + 0.1 * (O[n - 1] + O[n + 1] + O[n - NS] + O[n + NS]); } } return R; // emendas entre trechos sem degrau
}
export const alturas = () => (mapa ||= gera());
export function alturaPista(s, t) { const H = alturas(), u = (s - AREA.s0) / PASSO, v = (t - AREA.t0) / PASSO; if (u < 0 || v < 0 || u >= NS - 1 || v >= NT - 1) return 0; const i = u | 0, j = v | 0, a = u - i, b = v - j, n = j * NS + i; return (H[n] * (1 - a) + H[n + 1] * a) * (1 - b) + (H[n + NS] * (1 - a) + H[n + NS + 1] * a) * b; }

// ── arquibancada: sete degraus de concreto do gramado até a calçada da avenida
export const DEGRAUS = 7, ALTO_ARQ = 3.4, PASSO_ARQ = 0.48; // o último degrau fica quase na altura do caminho dos pedestres, para entrar por ali sem pular
export const ESCADAS = [[5.4, 8.6], [-9, -7], [21, 23]]; // escadas vermelhas: s de, s até
export const noDegrau = (s, t) => { const p = (ARQ.t1 - ARQ.t0) / DEGRAUS, i = Math.min(DEGRAUS - 1, Math.floor((ARQ.t1 - t) / p)), topo = ALTO_ARQ - (DEGRAUS - 1 - i) * PASSO_ARQ; return ESCADAS.some(([a, b]) => s > a && s < b) && ((ARQ.t1 - t) / p) % 1 < 0.5 ? topo - PASSO_ARQ / 2 : topo; };
// chão para quem anda: null fora da pista
export function pisoBmx(x, z) { if (x < 255 || x > 402) return null; const [s, t] = paraPista(x, z); if (s > ARQ.s0 && s < ARQ.s1 && t > ARQ.t0 && t < ARQ.t1) return noDegrau(s, t); if (s < AREA.s0 || s > AREA.s1 || t < AREA.t0 || t > AREA.t1 || (s > 66 && t > 6) || (s < -30 && t < -22 && alturaPista(s, t) < 0.01)) return null; return planoBmx(x, z) + alturaPista(s, t); }
