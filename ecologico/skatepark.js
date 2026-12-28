// Skate Park do Parque Ecológico de Indaiatuba, como estava ANTES da reforma que começou em 9/11/2026 (reabre no 1º trimestre de 2027).
// MEDIDO por triangulação: ~90 pontos iguais em duas fotos de drone (uma de cima, uma inclinada) dão posição E altura de cada peça (erro típico < 1 px, ~5 a 10 cm).
// ESCALA: vão livre do half pipe = 11,4 m (Prefeitura de Indaiatuba). Fotos de drone sem data; cores conferidas com o Street View de abril de 2025 e a foto aérea recente.
// Quadro, em metros: x acompanha a avenida (cresce para longe da quadra), z cresce para a avenida, y para cima (0 = piso da pista).
import * as THREE from 'three';
import { V, pinta, caixa, barra, juntar, matDuplo } from '../taquaral/pecas.js';

export const COR = { piso: 0x9a9f97, azul: 0x66c6ea, azulHalf: 0x3fa9e4, preto: 0x2b2d35, cinza: 0xadaba6, rampa: 0x969b92, cinzaEsc: 0x86888a, branco: 0xf1f3f2, laranja: 0xd8552f, deck: 0x33343c, caminho: 0xa8ac9f, predio: 0x3f9bdc };
const { azul: AZ, cinza: CZ, rampa: RP, preto: PT, branco: BR } = COR;

export const LAJE = { x0: 1.5, x1: 66.75, z0: 17.35, z1: 47.1 };
// half: fundo 0,4 m acima do piso (a base preta aparece embaixo do azul nas fotos) + 4 m de altura → topo em 4,4 m
export const HALF = { x0: 4.3, x1: 15.7, z0: 11.45, z1: 25.4, base: 0.4, alto: 4, flat: 4.2, raio: 3.6, deckE: 1.5, deckD: 18.05 };

const lerp = (a, b, t) => a + (b - a) * t;
// curva de quarter: tangente ao chão em (u0, h0), chega em (u1, h1)
const curva = (u0, h0, u1, h1, n = 22) => { const dx = Math.abs(u1 - u0), dh = h1 - h0, r = (dx * dx + dh * dh) / (2 * dh), s = Math.sign(u1 - u0), am = Math.asin(Math.min(1, dx / r)), o = []; for (let i = 0; i <= n; i++) { const a = am * i / n; o.push([u0 + s * r * Math.sin(a), h0 + r * (1 - Math.cos(a))]); } return o; };
const onda = (u0, u1, h, n = 16) => Array.from({ length: n + 1 }, (_, i) => [lerp(u0, u1, i / n), h * (0.5 - 0.5 * Math.cos(i / n * Math.PI * 2))]);

// ─── peças: cada uma é um PERFIL (o que se vê de lado) esticado na largura ───
// eixo 'x': perfil [x, altura] entre z0 e z1; eixo 'z': perfil [z, altura] entre x0 e x1 (campos v0, v1). `cor`: do topo, ou função do meio do trecho. `borda`: filete branco nas beiradas.
const cE = curva(6.15, 0, 3.35, 2.12).reverse();
export const PECAS = [
  // ── oeste: deck alto com rampa reta (trecho norte), duas curvas (trecho sul) e o vão entre elas
  { n: 'oeste: deck e rampa reta', eixo: 'x', v0: 29.7, v1: 37.4, pts: [[1.55, 2.12], [3.35, 2.12], [6.7, 0.22], [7.41, 0]], cor: (u) => (u < 3.35 ? CZ : COR.cinzaEsc), borda: 1 },
  { n: 'oeste: curva 1', eixo: 'x', v0: 37.4, v1: 41.26, pts: [[1.55, 2.12], ...cE], cor: (u) => (u < 3.35 ? CZ : RP), borda: 1 },
  { n: 'oeste: deck sobre o vão', eixo: 'x', v0: 41.26, v1: 42.87, pts: [[1.55, 2.12], [3.35, 2.12]], cor: CZ },
  { n: 'oeste: curva 2', eixo: 'x', v0: 42.87, v1: 47.0, pts: [[1.55, 2.12], ...cE], cor: (u) => (u < 3.35 ? CZ : RP), borda: 1 },
  { n: 'mesa azul que desce para leste', eixo: 'x', v0: 34.56, v1: 37.4, pts: [[5.3, 1.06], [9.85, 1.05], [12.45, 0]], cor: (u) => (u < 9.85 ? AZ : CZ), borda: 1 },
  // ── mini half (deck oeste mais alto que o leste)
  { n: 'mini half: deck do fundo (um degrau acima)', eixo: 'x', v0: 17.45, v1: 19.5, pts: [[17.55, 2.1], [21.23, 2.1]], cor: CZ, borda: 1 },
  { n: 'mini half', eixo: 'x', v0: 17.35, v1: 27.25, pts: [[17.55, 1.88], ...curva(23.42, 0.02, 21.23, 1.88).reverse(), ...curva(27.27, 0.02, 29.46, 1.66), [31.55, 1.66]], cor: (u) => (u > 23.42 && u < 27.27 ? AZ : u < 21.23 || u > 29.46 ? CZ : RP), borda: 1 },
  { n: 'base azul baixa', eixo: 'x', v0: 27.27, v1: 29.23, pts: [[17.6, 0.18], [21.23, 0.18]], cor: AZ },
  // ── mini rampa atravessada (curvas ao norte e ao sul)
  { n: 'mini rampa: curvas e decks', eixo: 'z', v0: 31.55, v1: 36.45, pts: [[17.35, 1.25], ...curva(21.27, 0.02, 19.1, 1.25).reverse(), ...curva(23.35, 0.02, 25.5, 1.18), [27.31, 1.18]], cor: (u) => (u > 21.27 && u < 23.35 ? AZ : u < 19.1 || u > 25.5 ? CZ : RP), borda: 1 },
  { n: 'mini rampa: cunha da frente', eixo: 'z', v0: 31.33, v1: 36.43, pts: [[27.31, 0.79], [27.62, 0.79], ...curva(28.74, 0, 27.62, 0.79, 8).reverse()], cor: (u) => (u < 27.62 ? AZ : COR.cinzaEsc), borda: 1 },
  // ── duas rampas com deck, encostadas no vão
  { n: 'rampa com deck 1', eixo: 'x', v0: 17.35, v1: 21.55, pts: [[37.72, 0.98], [39.3, 0.98], [41.7, 0]], cor: (u) => (u < 39.3 ? CZ : RP), borda: 1 },
  { n: 'rampa com deck 2', eixo: 'x', v0: 23.15, v1: 27.35, pts: [[37.7, 1.0], [39.3, 1.0], [41.68, 0]], cor: (u) => (u < 39.3 ? CZ : RP), borda: 1 },
  // ── nordeste
  { n: 'ondinha', eixo: 'x', v0: 17.42, v1: 19.4, pts: onda(50.8, 54.46, 0.72), cor: CZ, borda: 1 },
  { n: 'caixa com rampa', eixo: 'x', v0: 21.05, v1: 23.87, pts: [[47.08, 0], [48.65, 0.7], [51.93, 0.74]], cor: CZ, borda: 1 },
  { n: 'bloco azul na ponta da caixa', eixo: 'x', v0: 21.93, v1: 22.97, pts: [[51.1, 0.82], [53.53, 0.82]], cor: AZ },
  { n: 'telhadinho', eixo: 'x', v0: 25.2, v1: 27.2, pts: [[50.01, 0], [52.05, 0.72], [52.33, 0.72], [54.71, 0]], cor: (u) => (u > 52.05 && u < 52.33 ? AZ : CZ), borda: 1 },
  { n: 'caixote azul comprido', eixo: 'x', v0: 27.2, v1: 28.02, pts: [[44.77, 0.69], [58.56, 0.69]], cor: AZ },
  { n: 'caixote baixo 1', eixo: 'x', v0: 28.02, v1: 29.42, pts: [[47.04, 0.3], [51.3, 0.3]], cor: AZ, borda: 1 },
  { n: 'caixote baixo 2', eixo: 'x', v0: 28.02, v1: 29.42, pts: [[52.1, 0.3], [56.41, 0.3]], cor: AZ, borda: 1 },
  // ── corcova do sul: miolo com degrau, mureta alta na frente e mureta atrás
  { n: 'corcova: miolo', eixo: 'x', v0: 44.5, v1: 46.55, pts: [[14.0, 0], [16.85, 0.62], [17.74, 0.62], [17.76, 0.95], [21.35, 0.95], [23.9, 0.6], [25.1, 0.6], [27.57, 0]], cor: (u) => ((u > 16.85 && u < 21.35) || (u > 23.9 && u < 25.1) ? AZ : CZ), borda: 1 },
  { n: 'corcova: mureta da frente', eixo: 'x', v0: 46.55, v1: 47.05, pts: [[14.05, 0.87], [17.84, 1.44], [21.52, 1.44], [23.28, 0.96], [25.2, 0.99], [27.1, 0.88]], cor: AZ, borda: 1 },
  { n: 'corcova: mureta de trás', eixo: 'x', v0: 44.0, v1: 44.5, pts: [[18.35, 0.84], [19.9, 1.1], [21.9, 1.1], [24.19, 0.72]], cor: AZ, borda: 1 },
  { n: 'degrau atravessado na faixa azul', eixo: 'x', v0: 41.9, v1: 42.3, pts: [[20.12, 1.0], [22.2, 1.0]], cor: AZ, borda: 1 },
  // ── sudeste: plataforma de 0,8 m com curva alta no fundo
  { n: 'plataforma alta e curva leste', eixo: 'x', v0: 36.3, v1: 47.0, pts: [[48.65, 0.8], ...[...curva(61.9, 0.8, 63.0, 1.15, 5)], [65.2, 2.76], [66.75, 2.76]], cor: (u) => (u > 61.9 && u < 65.2 ? COR.cinzaEsc : CZ), borda: 1 },
  { n: 'rampa de acesso da plataforma', eixo: 'x', v0: 39.8, v1: 47.0, pts: [[46.3, 0], [48.65, 0.8]], cor: 0xbdbbb5 },
  { n: 'escada: 1º degrau', eixo: 'x', v0: 36.3, v1: 39.15, pts: [[46.98, 0.27], [47.85, 0.27]], cor: CZ, bordaU: 1 },
  { n: 'escada: 2º degrau', eixo: 'x', v0: 36.3, v1: 39.15, pts: [[47.85, 0.53], [48.67, 0.53]], cor: CZ, bordaU: 1 },
  { n: 'escada: lateral branca', eixo: 'x', v0: 39.15, v1: 39.45, pts: [[46.2, 0.02], [48.67, 0.85]], cor: BR },
  { n: 'mureta azul 1', eixo: 'x', v0: 39.8, v1: 40.32, pts: [[46.09, 0.55], [48.5, 1.1], [51.23, 1.1]], cor: AZ },
  { n: 'caixote azul grande', eixo: 'x', v0: 42.47, v1: 44.17, pts: [[46.0, 1.09], [51.08, 1.09]], cor: AZ },
  { n: 'mureta azul 3', eixo: 'x', v0: 46.53, v1: 47.05, pts: [[45.98, 0.62], [48.3, 1.15], [51.05, 1.2]], cor: AZ, borda: 1 },
  { n: 'mureta azul da beira da plataforma', eixo: 'x', v0: 36.25, v1: 36.65, pts: [[49.86, 1.12], [55.15, 1.12]], cor: AZ },
  { n: 'telhado partido, metade oeste', eixo: 'x', v0: 34.3, v1: 36.25, pts: [[49.53, 0], [52.11, 0.77]], cor: CZ, borda: 1 },
  { n: 'telhado partido, metade leste', eixo: 'x', v0: 34.3, v1: 36.25, pts: [[52.92, 0.77], [55.64, 0]], cor: CZ, borda: 1 },
  // ── leste: curva longa com deck
  { n: 'curva leste longa', eixo: 'x', v0: 17.45, v1: 34.4, pts: [...curva(62.9, 0, 65.2, 1.55), [66.7, 1.55]], cor: (u) => (u < 65.2 ? RP : CZ), borda: 1 },
];

// corrimãos: pontos [x, altura do pé, z]; alt = altura da barra; meio = barra do meio; pr = preto
export const BARRAS = [
  { p: [[18.8, 0, 31.9], [23.75, 0, 31.9]], alt: 0.42 }, { p: [[49.28, 0, 31.6], [54.65, 0, 31.6]], alt: 0.42 },          // barras soltas no piso
  { p: [[9.1, 1.05, 34.62], [9.85, 1.05, 34.62], [12.5, 0, 34.62]], alt: 0.72 }, { p: [[9.1, 1.05, 37.34], [9.85, 1.05, 37.34], [12.5, 0, 37.34]], alt: 0.72 }, // descida da mesa azul
  { p: [[20.1, 0.74, 39.9], [22.2, 0.74, 39.9], [24.35, 0, 39.9]], alt: 0.5 },                                              // sobre a faixa azul
  { p: [[49.3, 0, 34.36], [52.5, 0.78, 34.36], [55.85, 0, 34.36]], alt: 0.5 },                                              // sobre o telhado partido
  { p: [[46.0, 0, 37.7], [48.95, 0.8, 37.7]], alt: 0.72 },                                                                  // no meio da escada
  // guarda-corpos brancos
  { p: [[3.3, 2.12, 29.75], [1.6, 2.12, 29.75], [1.6, 2.12, 46.95], [3.3, 2.12, 46.95]], alt: 1.0, meio: 1 },
  { p: [[29.5, 1.66, 27.2], [31.5, 1.66, 27.2]], alt: 1.0, meio: 1 }, { p: [[29.5, 1.66, 17.4], [31.5, 1.66, 17.4], [31.5, 1.66, 27.2]], alt: 1.0, meio: 1 },
  { p: [[31.6, 1.25, 17.4], [36.4, 1.25, 17.4]], alt: 1.0, meio: 1 }, { p: [[31.6, 1.18, 27.25], [36.4, 1.18, 27.25], [36.4, 1.18, 25.6]], alt: 0.9, meio: 1 },
  { p: [[39.2, 0.98, 17.4], [37.77, 0.98, 17.4], [37.77, 0.98, 21.5], [39.2, 0.98, 21.5]], alt: 1.0, meio: 1 }, { p: [[39.2, 1, 23.2], [37.75, 1, 23.2], [37.75, 1, 27.3], [39.2, 1, 27.3]], alt: 1.0, meio: 1 },
  { p: [[65.3, 1.55, 17.5], [66.65, 1.55, 17.5], [66.65, 1.55, 34.35], [65.3, 1.55, 34.35]], alt: 1.05, meio: 1 },
  { p: [[65.3, 2.76, 36.35], [66.7, 2.76, 36.35], [66.7, 2.76, 46.95], [65.3, 2.76, 46.95]], alt: 1.05, meio: 1 },
  { p: [[17.6, 1.88, 25.6], [17.6, 1.88, 27.2], [21.15, 1.88, 27.2]], alt: 1.0, meio: 1, pr: 1 },
];

// ─── geometria ───
const tri = (P, cor) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P.flat(), 3)); g.computeVertexNormals(); return pinta(g, cor); };
const quad = (a, b, c, d, cor) => tri([a, b, c, a, c, d], cor);
function solido(p, L, y0 = 0) {
  const P = (u, h, v) => (p.eixo === 'x' ? [u, h, v] : [v, h, u]), lado = p.lado ?? PT, s = p.pts, c = (u) => (typeof p.cor === 'function' ? p.cor(u) : p.cor);
  for (let i = 1; i < s.length; i++) {
    const [a, ha] = s[i - 1], [b, hb] = s[i]; L.push(quad(P(a, ha, p.v0), P(a, ha, p.v1), P(b, hb, p.v1), P(b, hb, p.v0), c((a + b) / 2)));
    for (const v of [p.v0, p.v1]) L.push(quad(P(a, y0, v), P(b, y0, v), P(b, hb, v), P(a, ha, v), lado));
    if (p.borda) for (const v of [p.v0, p.v1]) L.push(barra(V(...P(a, ha, v)), V(...P(b, hb, v)), 0.07, BR, 0.07, 5));
  }
  for (const [u, h] of [s[0], s[s.length - 1]]) if (h > y0 + 0.03) { L.push(quad(P(u, y0, p.v0), P(u, y0, p.v1), P(u, h, p.v1), P(u, h, p.v0), lado)); if (p.borda || p.bordaU) L.push(barra(V(...P(u, h, p.v0)), V(...P(u, h, p.v1)), 0.07, BR, 0.07, 5)); }
}
function corrimao({ p, alt, meio, pr }, L) {
  const cor = pr ? PT : BR, up = (q, k = 1) => V(q[0], q[1] + alt * k, q[2]);
  for (let i = 1; i < p.length; i++) {
    const a = p[i - 1], b = p[i], d = Math.hypot(b[0] - a[0], b[2] - a[2]), n = Math.max(1, Math.round(d / 1.5));
    L.push(barra(up(a), up(b), 0.04, cor)); if (meio) L.push(barra(up(a, 0.52), up(b, 0.52), 0.03, cor));
    for (let k = i === 1 ? 0 : 1; k <= n; k++) { const q = [0, 1, 2].map((j) => lerp(a[j], b[j], k / n)); L.push(barra(V(...q), up(q), 0.033, cor)); }
  }
}
// tronco de pirâmide: base e topo como [x0, z0, x1, z1]
function tronco(b, t, h, cores, topo, L) {
  const B = [[b[0], 0.01, b[1]], [b[2], 0.01, b[1]], [b[2], 0.01, b[3]], [b[0], 0.01, b[3]]], T = [[t[0], h, t[1]], [t[2], h, t[1]], [t[2], h, t[3]], [t[0], h, t[3]]];
  for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; L.push(quad(B[i], T[i], T[j], B[j], cores[i])); } L.push(quad(T[0], T[3], T[2], T[1], topo));
}

function halfPipe(L) {
  const H = HALF, y = H.base, topo = y + H.alto, s = [[H.x0, topo]], lisa = { eixo: 'x' };
  for (let i = 0; i <= 44; i++) { const a = i / 44 * Math.PI / 2; s.push([H.x0 + H.raio * (1 - Math.cos(a)), y + H.raio * (1 - Math.sin(a))]); }
  for (let i = 0; i <= 44; i++) { const a = i / 44 * Math.PI / 2; s.push([H.x1 - H.raio * (1 - Math.sin(a)), y + H.raio * (1 - Math.cos(a))]); }
  s.push([H.x1, topo]);
  solido({ ...lisa, v0: H.z0, v1: H.z1, pts: s, cor: COR.azulHalf }, L);
  for (const v of [H.z0, H.z1]) for (let i = 1; i < s.length; i++) L.push(barra(V(...[s[i - 1][0], s[i - 1][1], v]), V(s[i][0], s[i][1], v), 0.05, PT));
  for (const x of [7.35, 12.1]) L.push(caixa(0.08, 0.03, H.z1 - H.z0, [x, y + 0.012 + (x < 7.9 ? 0.05 : 0), (H.z0 + H.z1) / 2], PT));
  // quadriculado laranja no alto das duas paredes
  for (const [x, k] of [[H.x0 + 0.02, 1], [H.x1 - 0.02, -1]]) for (let i = 0; i < 77; i++) for (let j = 0; j < 3; j++) if ((i + j) % 2 === 0) L.push(caixa(0.02, 0.18, 0.18, [x + k * 0.005, topo - 0.3 - j * 0.18, H.z0 + 0.09 + i * 0.18], COR.laranja));
  for (const [a, b] of [[H.deckE, H.x0 - 0.03], [H.x1 + 0.03, H.deckD]]) solido({ ...lisa, v0: H.z0, v1: H.z1, pts: [[a, topo], [b, topo]], cor: COR.deck }, L);
  // fachada azul do lado da quadra, com portas claras (foto recente; letreiro de fora)
  L.push(caixa(0.06, topo - 0.05, H.z1 - H.z0, [H.deckE - 0.03, topo / 2, (H.z0 + H.z1) / 2], COR.predio));
  for (const [z, c] of [[13.2, 0xe8ecee], [15.6, 0x2b2d35], [20.4, 0x2b2d35], [23.0, 0xe8ecee]]) L.push(caixa(0.05, 2.1, 0.95, [H.deckE - 0.07, 1.05, z], c)); for (const z of [12.4, 14.4, 17.0, 18.2, 21.6, 24.2]) L.push(caixa(0.05, 0.35, 0.8, [H.deckE - 0.07, 2.75, z], 0xe8ecee));
  const g = (p, alt = 1.1) => { corrimao({ p: p.map(([x, z]) => [x, topo, z]), alt, meio: 1, pr: 1 }, L); corrimao({ p: p.map(([x, z]) => [x, topo, z]), alt: alt * 0.27, pr: 1 }, L); };
  g([[H.x0 - 0.1, H.z1 - 0.05], [H.deckE + 0.05, H.z1 - 0.05], [H.deckE + 0.05, H.z0 + 0.05]]); g([[3.3, H.z0 + 0.05], [H.x0 - 0.1, H.z0 + 0.05]]);
  g([[H.x1 + 0.1, H.z1 - 0.05], [H.deckD - 0.05, H.z1 - 0.05], [H.deckD - 0.05, H.z0 + 1.5]]); g([[H.x1 + 0.1, H.z0 + 0.05], [H.deckD, H.z0 + 0.05]]);
  // bancos azuis nos decks, com o guarda-corpo mais alto atrás
  for (const x of [H.deckE + 0.4, H.deckD - 0.4]) for (const z of [14.6, 21.9]) { L.push(caixa(0.4, 0.05, 2.1, [x, topo + 0.45, z], AZ)); for (const k of [-0.8, 0.8]) L.push(caixa(0.3, 0.43, 0.06, [x, topo + 0.21, z + k], PT)); const xf = x < 9 ? H.deckE + 0.05 : H.deckD - 0.05; corrimao({ p: [[xf, topo, z - 1.1], [xf, topo, z + 1.1]], alt: 1.65, pr: 1 }, L); }
  // luminária baixa no canto do deck leste
  L.push(barra(V(H.x1 + 0.3, topo, H.z1 - 0.3), V(H.x1 + 0.3, topo + 2.6, H.z1 - 0.3), 0.045, PT), caixa(0.45, 0.12, 0.25, [H.x1 + 0.1, topo + 2.62, H.z1 - 0.3], PT));
  // ESCADAS vazadas (só pisos, dois banzos e pés). Oeste: patamar no canto e lance pelo lado norte, descendo para leste. Leste: patamar no canto, lance pelo lado leste descendo para o sul, patamar baixo e lance curto para leste.
  const lance = (a, b, larg, n) => { // a, b = centro do topo e do pé
    const dx = b[0] - a[0], dz = b[2] - a[2], d = Math.hypot(dx, dz), nx = -dz / d, nz = dx / d, w = larg / 2, xis = Math.abs(dx) > Math.abs(dz);
    for (let i = 1; i <= n; i++) { const t = (i - 0.5) / n; L.push(caixa(xis ? 0.29 : larg, 0.05, xis ? larg : 0.29, [a[0] + dx * t, lerp(a[1], b[1], i / (n + 1)), a[2] + dz * t], PT)); }
    for (const k of [-w, w]) { const A = [a[0] + nx * k, a[1], a[2] + nz * k], B = [b[0] + nx * k, b[1], b[2] + nz * k]; L.push(barra(V(A[0], A[1] - 0.12, A[2]), V(B[0], B[1], B[2]), 0.07, PT)); corrimao({ p: [A, B], alt: 1.0, meio: 1, pr: 1 }, L); }
  };
  const patamar = (x0, z0, x1, z1, h, rail) => { L.push(caixa(x1 - x0, 0.08, z1 - z0, [(x0 + x1) / 2, h - 0.04, (z0 + z1) / 2], PT)); for (const x of [x0 + 0.06, x1 - 0.06]) for (const z of [z0 + 0.06, z1 - 0.06]) L.push(barra(V(x, 0, z), V(x, h, z), 0.05, PT)); if (rail) corrimao({ p: rail.map(([x, z]) => [x, h, z]), alt: 1.0, meio: 1, pr: 1 }, L); };
  patamar(1.5, 9.8, 3.2, H.z0, topo, [[1.55, H.z0], [1.55, 9.85], [3.2, 9.85]]); lance([3.2, topo, 10.6], [8.6, 0, 10.6], 1.4, 21);
  patamar(H.deckD, H.z0, H.deckD + 1.35, H.z0 + 1.4, topo, [[H.deckD, H.z0 + 0.05], [H.deckD + 1.3, H.z0 + 0.05], [H.deckD + 1.3, H.z0 + 1.4]]); lance([H.deckD + 0.68, topo, H.z0 + 1.4], [H.deckD + 0.68, 1.3, 15.8], 1.25, 15);
  patamar(H.deckD, 15.8, H.deckD + 1.45, 17.1, 1.3); lance([H.deckD + 1.45, 1.3, 16.45], [21.3, 0, 16.45], 1.2, 6);
}

export function criarPista() {
  const L = [], g = new THREE.Group();
  L.push(caixa(LAJE.x1 - LAJE.x0, 0.2, LAJE.z1 - LAJE.z0, [(LAJE.x0 + LAJE.x1) / 2, -0.1, (LAJE.z0 + LAJE.z1) / 2], COR.piso));
  L.push(caixa(HALF.deckD - HALF.deckE, 0.2, 17.4 - HALF.z0, [(HALF.deckE + HALF.deckD) / 2, -0.1, (17.4 + HALF.z0) / 2], COR.piso));
  for (const p of PECAS) solido(p, L);
  for (const b of BARRAS) corrimao(b, L);
  tronco([32.95, 32.7, 38.28, 38.27], [35.1, 34.7, 36.53, 36.15], 0.67, [RP, RP, 0xb4b5ac, RP], AZ, L);                 // pirâmide do meio
  tronco([18.18, 35.5, 24.2, 44.3], [20.18, 37.68, 22.18, 44.3], 0.74, [COR.cinzaEsc, RP, RP, RP], AZ, L);              // rampa em cunha com faixa azul no alto, até a corcova
  halfPipe(L);
  g.add(juntar(L.map((q) => (q.index ? q.toNonIndexed() : q)), matDuplo));
  return g;
}
