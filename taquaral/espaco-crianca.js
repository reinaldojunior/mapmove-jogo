// Espaço Criança (inaugurado em agosto de 2022, perto do antigo kartódromo): laje de uns 500 m² com o brinquedo dos golfinhos, tanque de areia,
// "sequência de cores" e labirinto pintados no chão, amarelinhas, bancos e postes. Contornos medidos na vista de cima; o brinquedo e as linhas coloridas
// seguem as fotos da inauguração. Bancos, pegadas e a ponta leste do brinquedo não aparecem em foto nenhuma: são aproximados.
import * as THREE from 'three';
import { caixa, barra, pinta, malhaDe, matPecas, V } from './pecas.js';
import { vestir, CAM, noPoligono } from './mundo.js';
import { quadro, caixaDe, malha, pisoDe, matPiso, matReboco } from './construcao.js';

const PI = Math.PI;
export const LAJE = quadro(-843.4, 171.15, -0.193), L = 9.05, A = 13.1, H = 0.12; // u = leste, w = sul, em metros a partir do meio
const ret = (u0, w0, u1, w1) => [[u0, w0], [u1, w0], [u1, w1], [u0, w1]], noMapa = (p) => p.map(([u, w]) => LAJE.em(u, w));
export const CONTORNO = noMapa(ret(-L, -A, L, A)), AREIA = ret(-2.6, -12.9, 5.7, -9.3), AMARELO = ret(-L, -5.9, -0.15, 4.7);
// caminho de concreto do sul da laje até a rua de asfalto
const EIXO = [[-844.2, 184.5], [-843.3, 189.1], [-841.3, 195], [-838.6, 199.2], [-836.7, 204.5], [-835.6, 210], [-835, 214.2]];
const faixa = (p, larg) => { const lado = (s) => p.map((q, i) => { const a = p[Math.max(0, i - 1)], b = p[Math.min(p.length - 1, i + 1)], k = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [q[0] - (b[1] - a[1]) / k * s, q[1] + (b[0] - a[0]) / k * s]; }); return [...lado(larg / 2), ...lado(-larg / 2).reverse()]; };
export const CAMINHO = faixa(EIXO, 2.1);
// copas medidas: [x, z, raio, altura]; as mudas de 2022 já são árvores pequenas na vista de cima
export const COPAS_C = { n: 'crianca', p: noMapa(ret(-14, -21.5, 14, 14.5)), t: [[-853.6, 156.9, 2.7, 0.62], [-845.4, 153, 5.4, 1.12], [-832.4, 164.2, 1.9, 0.6], [-831.6, 170.6, 2.3, 0.66], [-830.4, 176, 1.9, 0.6], [-830.9, 180.6, 2.2, 0.64], [-829.7, 184.2, 1.8, 0.58]] };
const MOITAS = [[-848.6, 188.4, 0.8], [-846.4, 188.2, 0.95], [-840.6, 187.3, 0.85], [-838.2, 187, 0.75], [-845.6, 191.6, 0.9], [-840.2, 190.6, 0.8], [-843.9, 194.2, 0.75], [-838.6, 193.8, 0.7], [-836.2, 196.6, 0.8]];

// "sequência de cores": traçado recuperado da foto; o que ela não mostra (o sul do quadro) continua as mesmas curvas
export const LINHAS = {
  vermelho: { cor: 0xc7605c, n: '1', em: [-7.5, -3.85], p: [[-7, -3.87], [-6.15, -3.97], [-5.15, -4.34], [-4.15, -4.66], [-3.88, -4.02], [-3.27, -3.46], [-2.06, -3.79], [-1.52, -3.74], [-1.29, -3.44], [-1.38, -2.95], [-1.85, -2.28], [-2.81, -1.06], [-3.58, -0.34], [-4.13, 0.3], [-4.7, 1.3], [-4.3, 2.3], [-3.3, 2.35], [-2.41, 1.49], [-1.78, 0.39], [-1.3, -0.32], [-0.88, -1.3], [-0.83, -2.19], [-0.5, -2.6]] },
  azul: { cor: 0x4f86bd, n: '2', em: [-8.1, -2.05], p: [[-7.6, -2.08], [-6.98, -1.98], [-6.9, -1.68], [-6.76, -0.98], [-6.39, -0.45], [-5.8, 0.17], [-5.31, 0.15], [-4.62, -0.09], [-3.85, -0.62], [-3.03, -1.37], [-2.27, -2.21], [-1.87, -2.83], [-1.84, -3.15], [-2.08, -3.37], [-2.54, -3.72], [-3.01, -4.35], [-2.97, -4.66], [-2.32, -5.04], [-1.63, -4.87], [-1.28, -4.47], [-0.83, -4.43], [-0.5, -4.47]] },
  marrom: { cor: 0x7c5a59, n: '3', em: [-8.1, -0.55], p: [[-7.9, -0.95], [-7.5, -1.75], [-6.98, -2.58], [-6.22, -3.34], [-5.51, -3.73], [-5.05, -3.76], [-4.68, -3.37], [-4.48, -2.73], [-4.31, -2.07], [-4.07, -1.67], [-3.69, -1.47], [-2.94, -1.38], [-1.72, -1.37], [-1.37, -1.21], [-1.17, -0.91], [-1.07, -0.33], [-0.6, 0.35], [-0.75, 1.6], [-1.6, 2.7], [-1.7, 3.9]] },
  verde: { cor: 0x6f9a78, n: '4', em: [-8.1, 0.95], p: [[-7.65, 0.85], [-7, 0.2], [-6.39, -0.55], [-5.57, -1.2], [-4.47, -2.02], [-3.52, -2.49], [-2.91, -2.53], [-2.47, -2.26], [-2.17, -1.78], [-2.06, -1.28], [-2.14, -0.77], [-2.54, -0.18], [-3, 0.26], [-3.68, 0.67], [-5, 1.5], [-5.6, 2.6], [-4.8, 3.6], [-3.4, 3.9]] },
  preto: { cor: 0x4d4b48, n: '5', em: [-7.8, 2.4], p: [[-7.35, 2.5], [-6.4, 3.1], [-5.2, 2.9], [-4, 3], [-2.6, 3.3], [-0.9, 3], [-0.45, 1.7], [-0.42, -0.4], [-0.62, -1.7], [-1.9, -1.9], [-3.05, -2.59], [-3.38, -2.02], [-3.88, -1.56], [-4.55, -1.19], [-5.21, -1.1], [-5.75, -1.21], [-6.19, -1.57], [-6.32, -2.08], [-6.05, -2.69], [-5.25, -3.72], [-4.76, -4.35], [-3.82, -5.09], [-2.4, -5.5], [-0.6, -5.6]] },
};
// fita plana de largura constante sobre uma curva suave
function fitaDe(p, larg, y, cor, solta = true) {
  const c = solta ? new THREE.CatmullRomCurve3(p.map(([u, w]) => V(u, 0, w)), false, 'centripetal').getSpacedPoints(p.length * 5).map((q) => [q.x, q.z]) : p, b = faixa(c, larg), n = c.length, P = []; for (let i = 0; i + 1 < n; i++) { const [a, d, e, f] = [b[i], b[i + 1], b[2 * n - 1 - i], b[2 * n - 2 - i]]; P.push(a, d, e, d, f, e); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P.flatMap(([u, w]) => [u, y, w]), 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(P.flatMap(() => [0, 1, 0]), 3)); if (((P[1][0] - P[0][0]) * (P[2][1] - P[0][1]) - (P[1][1] - P[0][1]) * (P[2][0] - P[0][0])) > 0) { const a = g.attributes.position.array; for (let i = 0; i < a.length; i += 9) for (let k = 0; k < 3; k++) [a[i + 3 + k], a[i + 6 + k]] = [a[i + 6 + k], a[i + 3 + k]]; } return pinta(g, cor);
}
const roda = (u, w, r, n = 24, a0 = 0) => Array.from({ length: n }, (_, i) => [u + Math.cos(a0 + i / n * 2 * PI) * r, w + Math.sin(a0 + i / n * 2 * PI) * r]);

// labirinto de verdade: sempre há um só caminho entre a entrada (sul) e o centro; paredes = traços pintados
export function labirinto(n = 9) {
  let s = 11; const R = () => (s = (s * 16807) % 2147483647) / 2147483647, abre = new Set(), viu = new Set(['4,8']), P = [[4, 8]], K = (a, b) => [a, b].map((q) => q.join()).sort().join('|');
  while (P.length) { const [i, j] = P.at(-1), V4 = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([a, b]) => [i + a, j + b]).filter(([a, b]) => a >= 0 && b >= 0 && a < n && b < n && !viu.has(`${a},${b}`)); if (!V4.length) { P.pop(); continue; } const q = V4[Math.floor(R() * V4.length)]; abre.add(K([i, j], q)); viu.add(q.join()); P.push(q); }
  const T = []; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { if (i < n - 1 && !abre.has(K([i, j], [i + 1, j]))) T.push([[i + 1, j], [i + 1, j + 1]]); if (j < n - 1 && !abre.has(K([i, j], [i, j + 1]))) T.push([[i, j + 1], [i + 1, j + 1]]); }
  T.push([[0, 0], [n, 0]], [[0, 0], [0, n]], [[n, 0], [n, n]], [[0, n], [4, n]], [[5, n], [n, n]]); return { T, n, abre };
}
const ONDE_LAB = { u: -7.75, w: 5.95, casa: 0.52 };

// ─── brinquedo ─── eixo leste-oeste, w = 0 no meio; rampa dos golfinhos a oeste, duas casinhas sextavadas com cúpula roxa e a ponte entre elas
const VERDE = 0x1c6a3c, ROXO = 0x5d35a6, AZUL = 0x2b84d8, AZ2 = 0x2a4fa8, CHAPA = 0x7189b5;
function golfinho(u, w) { // em pé, de barriga para oeste, focinho para o alto
  const eixo = (t) => { const a = (t - 0.5) * 2.5; return [u + 0.2 - Math.cos(a) * 0.3, 0.55 + Math.sin(a) * 0.42]; }, G = [malhaDe((p, t) => { const [x, y] = eixo(t), a = p * 2 * PI, r = 0.16 * Math.sin(PI * Math.min(1, 0.04 + t * 0.93)) ** 0.7, q = (t - 0.5) * 2.5; return V(x - Math.cos(q) * Math.cos(a) * r, y + Math.sin(q) * Math.cos(a) * r, w + Math.sin(a) * r * 0.75); }, 9, 11)];
  G.push(new THREE.ConeGeometry(0.075, 0.2, 5).scale(1, 1, 0.35).rotateZ(1.0).translate(u - 0.25, 0.7, w), new THREE.ConeGeometry(0.12, 0.2, 5).scale(0.45, 1, 1).rotateZ(-0.5).translate(u + 0.11, 0.12, w), new THREE.ConeGeometry(0.035, 0.14, 6).rotateZ(-1.0).translate(u + 0.14, 1.0, w)); return G.map((g) => pinta(g, AZUL)); }
function casinha(u0, y0, sul) { // sexto de lado 1,02 m com faces abertas a leste e a oeste
  const R = 1.02, G = [], q = (k, r = R) => [u0 + Math.cos(PI / 6 + k * PI / 3) * r, Math.sin(PI / 6 + k * PI / 3) * r], alto = 1.72;
  for (let k = 0; k < 6; k++) { const [a, b] = q(k), [c, d] = q(k + 1), giro = -Math.atan2(d - b, c - a), m = [(a + c) / 2, (b + d) / 2], aberto = k === 2 || k === 5; for (let i = 0; i < 7; i++) G.push(pinta(new THREE.CylinderGeometry(0.1, 0.1, 0.205, 9).translate(a, y0 + 0.12 + i * 0.235, b), VERDE)); G.push(pinta(new THREE.CylinderGeometry(0.075, 0.075, y0 + alto, 7).translate(a, (y0 + alto) / 2, b), 0x175731), pinta(new THREE.CylinderGeometry(0.09, 0.11, 0.1, 8).translate(a, 0.05, b), AZ2));
    G.push(caixa(R, 0.2, 0.13, [m[0], y0 + alto - 0.1, m[1]], VERDE, giro), caixa(R + 0.06, 0.16, 0.12, [m[0], y0 - 0.06, m[1]], ROXO, giro)); if (aberto) continue; G.push(caixa(R - 0.1, 0.14, 0.12, [m[0], y0 + 0.44, m[1]], VERDE, giro)); const e = [(c - a) / R, (d - b) / R], em = (t, y) => [m[0] + e[0] * t, y0 + y, m[1] + e[1] * t], tipo = sul.indexOf(k) >= 0 ? sul.indexOf(k) : 2;
    if (tipo === 0) for (let i = -1; i <= 1; i++) for (let j = 0; j < 3; j++) { const [x, y, z] = em(i * 0.25, 0.67 + j * 0.29); G.push(pinta(new THREE.CylinderGeometry(0.118, 0.118, 0.265, 12).translate(x, y, z), j === 1 ? 0xcf2a22 : 0xf2bf1d)); }
    else if (tipo === 1) for (let i = -1; i <= 1; i++) { G.push(barra(V(...em(i * 0.24, 0.5)), V(...em(i * 0.24, alto - 0.18)), 0.012, 0x8fa3b8, 0.012, 5)); for (let j = 0; j < 7; j++) { const [x, y, z] = em(i * 0.24, 0.58 + j * 0.115 + (j > 3 ? 0.14 : 0)); G.push(pinta(new THREE.SphereGeometry(0.066, 8, 5).scale(1, 0.8, 1).translate(x, y, z), 0x2f8fdc)); } }
    else for (let i = 0; i < 3; i++) for (let j = 0; j < 4; j++) { const [x, y, z] = em((i - 1) * 0.24, 0.64 + j * 0.23); G.push(pinta(new THREE.CylinderGeometry(0.075, 0.075, 0.17, 8).translate(x, y, z), 0x4a2a1c)); } }
  G.push(pinta(new THREE.CylinderGeometry(R - 0.03, R - 0.03, 0.06, 6).rotateY(PI / 6 + PI / 6).translate(u0, y0 + 0.01, 0), 0x6d4a9a), pinta(new THREE.CylinderGeometry(0.42, 0.42, 0.062, 6).translate(u0, y0 + 0.013, 0), 0x7d6470));
  // cúpula: quatro gomos roxos, vãos largos nas pontas do eixo e estreitos no sul e no norte
  for (const c of [60, 120, 240, 300]) { const gomo = (r, y) => malhaDe((s, t) => { const a = (c + (s - 0.5) * 54) * PI / 180, b = (0.1 + t * 1.42), l = 1 + 0.025 * Math.cos((s - 0.5) * 4 * PI) * t; return V(u0 + Math.cos(a) * Math.sin(b) * 1.46 * r * l, y0 + alto - 0.1 + Math.cos(b) * 0.82 * y + 0.03 * Math.cos((s - 0.5) * 4 * PI) * t, Math.sin(a) * Math.sin(b) * 1.46 * r * l); }, 10, 9); const f = gomo(1, 1), d = gomo(0.965, 0.955), ix = d.index.array; for (let i = 0; i < ix.length; i += 3) [ix[i + 1], ix[i + 2]] = [ix[i + 2], ix[i + 1]]; d.computeVertexNormals(); G.push(pinta(f, ROXO), pinta(d, 0x47287f)); }
  return G;
}
function brinquedo() {
  const G = [], prancha = (u0, y0, u1, y1, cor, larg = 1) => { const n = Math.hypot(u1 - u0, y1 - y0); return pinta(new THREE.BoxGeometry(n, 0.05, larg).rotateZ(Math.atan2(y1 - y0, u1 - u0)).translate((u0 + u1) / 2, (y0 + y1) / 2, 0), cor); };
  G.push(...casinha(0, 0.33, [1, 0]), ...casinha(4.3, 0.5, [1, 0]).map((g) => g));
  G.push(prancha(-3.4, 0.03, -0.86, 0.34, CHAPA)); for (const s of [-1, 1]) { const z = s * 0.6; for (let i = 0; i < 6; i++) G.push(...golfinho(-3.1 + i * 0.4, z)); for (const y of [0.52, 0.8]) G.push(barra(V(-3.45, y, z), V(-0.88, y + 0.05, z), 0.026, 0xf1f3f6, 0.026, 7)); G.push(pinta(new THREE.TorusGeometry(0.14, 0.026, 6, 10, PI).rotateZ(PI / 2).translate(-3.45, 0.66, z), 0xf1f3f6), barra(V(-3.3, 0, z), V(-3.3, 0.95, z), 0.04, AZ2, 0.04, 7), caixa(2.55, 0.06, 0.12, [-2.1, 0.06, z], AZ2)); }
  G.push(prancha(0.86, 0.34, 3.44, 0.51, CHAPA)); for (const s of [-1, 1]) { const z = s * 0.52; for (let i = 0; i < 13; i++) { const x = 1.06 + i * 0.182, y = 0.3 + (x - 0.86) * 0.066, a = i % 3 === 1 ? 0.86 : 0.78; G.push(caixa(0.13, a, 0.055, [x, y + a / 2, z], ROXO), pinta(new THREE.CylinderGeometry(0.065, 0.065, 0.055, 10, 1, false, 0, PI).rotateY(PI / 2).rotateX(PI / 2).rotateZ(PI / 2).rotateY(PI / 2).translate(x, y + a, z), ROXO)); } for (const y of [0.42, 0.86]) G.push(barra(V(0.95, y, z), V(3.36, y + 0.16, z), 0.03, 0x4a2a8c, 0.03, 6)); }
  // ponta leste: rampa curta com corrimão amarelo (a vista de cima mostra uma peça amarela ali)
  G.push(prancha(5.16, 0.5, 6.35, 0.03, CHAPA)); for (const s of [-1, 1]) { const z = s * 0.55; G.push(barra(V(5.2, 1.12, z), V(6.3, 0.72, z), 0.035, 0xf2bf1d, 0.035, 8), barra(V(5.2, 0.82, z), V(6.3, 0.42, z), 0.03, 0xf2bf1d, 0.03, 8), barra(V(6.3, 0, z), V(6.3, 0.76, z), 0.045, 0xf2bf1d, 0.045, 8)); }
  return G;
}
export const EIXO_B = { u: -0.35, w: -7.15 }; // casinha do lado oeste

export function abrirEspacoCrianca(D) { // o contorno do mapa aberto está uns 5 m a oeste do medido; ele passa a ser a laje
  const o = D.area.find((q) => q.t.leisure === 'playground' && q.p.some(([x, z]) => Math.hypot(x + 858.3, z - 165.2) < 0.2)); if (!o) return false; o.p = CONTORNO; return true; }

export function criarEspacoCrianca({ nivel = 0 } = {}) {
  const g = LAJE.poe(new THREE.Group()), caixas = [], obst = [], gente = [], pis = [], tin = [], pec = [], reb = [], CL = 0xe0d6c6;
  // laje e pisos: cinco cores, sem um por cima do outro
  for (const [u0, w0, u1, w1, cor] of [[-L, -A, -2.6, -5.9, 0xd2c2b0], [-2.6, -9.3, 5.7, -5.9, 0xc9bbab], [5.7, -A, L, -5.9, 0xd2c2b0], [-2.6, -A, 5.7, -12.9, 0xd2c2b0], [-L, -5.9, -0.15, 4.7, 0xe2c67c], [-0.15, -5.9, L, 4.7, 0xc99e8c], [-L, 4.7, -1.75, A, 0xb3a49c], [-1.75, 4.7, L, A, 0xccb59d]]) pis.push(pisoDe(ret(u0, w0, u1, w1), H, cor));
  pis.push(pisoDe(ret(-8.35, 5.3, -2.45, 12.1), H + 0.004, 0x9b99a3));
  for (const [l, a, u, w] of [[2 * L, 0.16, 0, -A + 0.08], [2 * L, 0.16, 0, A - 0.08], [0.16, 2 * A, -L + 0.08, 0], [0.16, 2 * A, L - 0.08, 0]]) reb.push(caixa(l, H + 0.1, a, [u, H / 2 - 0.035, w], CL)); // borda clara
  for (const u of [-4.6, 4.45]) pis.push(pisoDe(ret(u - 0.012, u < 0 ? -5.9 : -5.9, u + 0.012, 4.7), H + 0.003, u < 0 ? 0xb99d5c : 0xa67e6e)); for (const w of [-0.6]) pis.push(pisoDe(ret(-L, w - 0.012, -0.15, w + 0.012), H + 0.003, 0xb99d5c), pisoDe(ret(-0.15, w - 0.012, L, w + 0.012), H + 0.003, 0xa67e6e)); // juntas da laje
  // tanque de areia, rente ao piso, com areia espalhada em volta
  const areia = new THREE.Mesh(pisoDe(AREIA, H - 0.03, 0xffffff), vestir(new THREE.MeshStandardMaterial({ color: 0xe6cfa6, roughness: 1 }), CAM.terra, 1.5, { forca: 0.4, relevo: 1.2 })); areia.receiveShadow = true; g.add(areia);
  for (const [u, w, r] of [[1.4, -12.2, 0.42], [3.7, -10.6, 0.5], [-1.3, -10.3, 0.38], [4.6, -12, 0.35]]) pec.push(pinta(new THREE.SphereGeometry(r, 9, 4, 0, 2 * PI, 0, PI / 2).scale(1.3, 0.28, 1).translate(u, H - 0.04, w), 0xd9bd8c));
  pec.push(pinta(new THREE.CylinderGeometry(0.11, 0.085, 0.17, 10).translate(2.5, H + 0.06, -11.5), 0xd83a2e), pinta(new THREE.CylinderGeometry(0.095, 0.075, 0.15, 10).rotateX(1.4).translate(0.6, H + 0.06, -11.6), 0x2f7fd0)); for (let i = 0; i < 4; i++) pec.push(pinta(new THREE.CylinderGeometry(0.09, 0.12, 0.2, 8).translate(1.7 + (i % 2) * 0.3, H + 0.06, -11.2 + (i >> 1) * 0.3), 0xcfae78));
  // sequência de cores: cada linha sai de uma forma numerada
  const y = H + 0.009, num = []; Object.values(LINHAS).forEach(({ cor, n, em: [u, w], p }, i) => { tin.push(fitaDe(p, 0.17, y + i * 0.0012, cor)); const f = [roda(u, w, 0.62, 4, PI / 4), roda(u, w, 0.5), roda(u, w, 0.62, 3, PI), roda(u, w, 0.52, 6), roda(u, w, 0.56, 5, PI)][i]; tin.push(pisoDe(f, y + 0.008, cor)); num.push([n, u, w, 0.55, -PI / 2]); });
  // labirinto
  { const { u, w, casa } = ONDE_LAB, { T, n } = labirinto(), t = 0.055; tin.push(pisoDe(ret(u - 0.12, w - 0.12, u + n * casa + 0.12, w + n * casa + 0.12), y, 0xbdbcc4)); for (const [[a, b], [c, d]] of T) tin.push(pisoDe(ret(u + a * casa - t, w + b * casa - t, u + c * casa + t, w + d * casa + t), y + 0.004, 0x3b3c46)); tin.push(pisoDe(roda(u + 4.5 * casa, w + 4.5 * casa, 0.17, 16), y + 0.005, 0xd9a93a)); }
  // amarelinhas: as três fileiras de marcas brancas do canto sudeste
  const am = (u, w0, e, casas) => { let w = w0, k = 1; const q = (a, b) => { for (const [p0, p1] of [[[a, b], [a + e, b]], [[a, b - e], [a + e, b - e]], [[a, b], [a, b - e]], [[a + e, b], [a + e, b - e]]]) tin.push(pisoDe(ret(Math.min(p0[0], p1[0]) - 0.022, Math.min(p0[1], p1[1]) - 0.022, Math.max(p0[0], p1[0]) + 0.022, Math.max(p0[1], p1[1]) + 0.022), y, 0xf1ece2)); num.push([String(k++), a + e / 2, b - e / 2, e * 0.72, 0]); }; for (const c of casas) { if (c === 2) { q(u - e, w); q(u, w); } else q(u - e / 2, w); w -= e; } const a = Array.from({ length: 13 }, (_, i) => [u + Math.cos(i / 12 * PI) * e * 0.95, w - Math.sin(i / 12 * PI) * e * 0.95]); tin.push(fitaDe(a, 0.045, y, 0xf1ece2, false), pisoDe(ret(u - e * 0.95, w - 0.022, u + e * 0.95, w + 0.022), y, 0xf1ece2)); num.push(['CÉU', u, w - e * 0.38, e * 0.62, 0]); };
  am(-0.5, 11.1, 0.42, [1, 2, 1, 2]); am(2.35, 11.7, 0.56, [1, 1, 2, 1, 2, 1, 2, 1]); am(4.9, 11.7, 0.56, [1, 2, 1, 2, 1, 2, 1, 1]);
  // pegadas brancas no piso rosado
  for (const [u, w, s] of [[2, -1.1, -1], [2.35, -0.55, 1], [2, 0, -1], [2.35, 0.55, 1], [2, 1.1, -1], [2.35, 1.65, 1]]) tin.push(pisoDe(roda(0, 0, 0.1, 12).map(([a, b]) => [u + s * 0.02 + a * 0.85, w + b * 1.35 - 0.06]), y, 0xf1ece2), pisoDe(roda(u, w + 0.17, 0.065, 10), y, 0xf1ece2));
  const N = (m, o) => { m.polygonOffset = true; m.polygonOffsetFactor = m.polygonOffsetUnits = o; return m; }, chao = malha(pis, matPiso()), tinta = malha(tin, N(vestir(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95 }), CAM.concreto, 2.4, { forca: 0.8 }), -4)); chao.castShadow = tinta.castShadow = false; g.add(chao, tinta);
  // números numa imagem só
  { const t = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11', '12', 'CÉU'], c = document.createElement('canvas'); c.width = 512; c.height = 256; const k = c.getContext('2d'); k.fillStyle = '#fff'; k.textAlign = 'center'; k.textBaseline = 'middle'; t.forEach((s, i) => { k.font = `800 ${s.length > 2 ? 50 : 100}px system-ui, sans-serif`; k.fillText(s, (i % 4) * 128 + 64, (i >> 2) * 64 + 34, 120); }); c.width = 512; /* limpa e refaz com casas quadradas */ c.height = 512; k.fillStyle = '#fff'; k.textAlign = 'center'; k.textBaseline = 'middle'; t.forEach((s, i) => { k.font = `800 ${s.length > 2 ? 50 : 96}px system-ui, sans-serif`; k.fillText(s, (i % 4) * 128 + 64, (i >> 2) * 128 + 68); }); const x = new THREE.CanvasTexture(c); x.colorSpace = THREE.SRGBColorSpace; x.anisotropy = 8;
    const P = [], U = []; for (const [s, u, w, e, giro] of num) { const i = t.indexOf(s), a = (i % 4) / 4, b = 1 - (i >> 2) / 4, C = Math.cos(giro), S = Math.sin(giro), v = (p, q) => { P.push(u + (C * p - S * q) * e / 2, y + 0.014, w + (S * p + C * q) * e / 2); U.push(a + (p + 1) / 8, b - (q + 1) / 8); }; for (const [p, q] of [[-1, -1], [-1, 1], [1, 1], [-1, -1], [1, 1], [1, -1]]) v(p, q); }
    const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); q.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); q.computeVertexNormals(); const m = new THREE.Mesh(q, N(new THREE.MeshStandardMaterial({ map: x, transparent: true, depthWrite: false, roughness: 0.95, color: 0xf1ece2 }), -6)); m.receiveShadow = true; g.add(m); }
  // brinquedo: plástico, um pouco brilhante
  { const m = malha(brinquedo().map((q) => q.translate(EIXO_B.u, H, EIXO_B.w)), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.42 })); g.add(m); caixas.push(caixaDe(LAJE, EIXO_B.u + 1.45, EIXO_B.w, 9.9, 1.5)); for (const u of [0, 4.3]) obst.push([...LAJE.em(EIXO_B.u + u, EIXO_B.w), 1.05]); }
  // bancos de concreto e postes
  const BANCOS = [[8.25, -3.2, 0], [8.25, 1.2, 0], [8.25, 6.3, 0], [6.6, 12.3, PI / 2]]; for (const [u, w, r] of BANCOS) { const G = [caixa(0.44, 0.09, 1.7, [0, H + 0.42, 0], 0xc9c4ba), caixa(0.36, 0.4, 0.13, [0, H + 0.19, 0.6], 0xb7b2a8), caixa(0.36, 0.4, 0.13, [0, H + 0.19, -0.6], 0xb7b2a8)]; reb.push(...G.map((q) => q.rotateY(r).translate(u, 0, w))); caixas.push(caixaDe(LAJE, u, w, r ? 1.7 : 0.44, r ? 0.44 : 1.7)); }
  for (const [u, w, s] of [[L + 0.7, -1.6, -1], [-L - 0.7, 4.4, 1]]) { pec.push(barra(V(u, 0, w), V(u, 8, w), 0.14, 0xb5b0a6, 0.095, 9), barra(V(u, 7.6, w), V(u + s * 1.3, 7.95, w), 0.035, 0x8b8f92, 0.035, 6), caixa(0.6, 0.1, 0.24, [u + s * 1.5, 7.95, w], 0x6b7074)); obst.push([...LAJE.em(u, w), 0.2]); }
  g.add(malha(reb, matReboco()), malha(pec));
  // caminho e moitas ficam em metros do mapa: grupo sem giro
  const fora = new THREE.Group(), cam = malha([fitaDe(EIXO, 2.1, 0.05, 0xcdb58f)], matPiso()); cam.castShadow = false; fora.add(cam);
  { const f = []; for (const [x, z, r] of MOITAS) for (let i = 0; i < 7; i++) { const a = i * 2.4 + x, d = i ? r * 0.5 : 0; const b = new THREE.IcosahedronGeometry(r * (i ? 0.52 : 0.66), 1), q = b.attributes.position; for (let k = 0; k < q.count; k++) { const n = 1 + 0.16 * Math.sin(q.getX(k) * 23 + i) * Math.cos(q.getZ(k) * 19 + q.getY(k) * 17); q.setXYZ(k, q.getX(k) * n, q.getY(k) * n, q.getZ(k) * n); } b.computeVertexNormals(); f.push(pinta(b.translate(x + Math.cos(a) * d, r * (0.62 + (i % 3) * 0.24), z + Math.sin(a) * d), [0x4c7a2c, 0x5c8c34, 0x426c28][i % 3])); } fora.add(malha(f)); for (const [x, z, r] of MOITAS) obst.push([x, z, r * 0.6]); }
  const tudo = new THREE.Group(); tudo.add(g, fora);
  // crianças brincando e adultos por perto; o rumo 0 olha para o sul
  const em = (u, w, rumo, clipe, cr) => gente.push([...LAJE.em(u, w), rumo + 0.193, clipe, cr, undefined, undefined, H]); em(2.4, 9, PI, 'cheer_02', true); em(0.2, -10.9, 1, 'chao', true); em(3.1, -11.9, -1.2, 'chao', true); em(-4.4, 10.2, 2.4, 'idle_neutral_01', true); em(-6.4, -4.2, 0.9, 'idle_neutral_01', false); em(4.2, -8.9 + 3.9, PI, 'claphands_01', false); em(8.2, 0.8, -PI / 2, 'sit_chair_idle_relaxed_01', false); em(8.2, 6.6, -PI / 2, 'sit_chair_idle_relaxed_01', false);
  // uma criança por cor: sai do número, segue a linha até o fim, comemora e volta para o começo
  const seguem = Object.values(LINHAS).map(({ em: [u, w], p }, i) => { const pts = new THREE.CatmullRomCurve3([[u, w], ...p].map(([a, b]) => { const [x, z] = LAJE.em(a, b); return V(x, H, z); }), false, 'centripetal').getSpacedPoints(120), T = pts.at(0).distanceTo(pts[1]); return { pts, T, s: 0, fase: 'linha', espera: i * 2.2, v: 0.85 + (i * 0.37) % 0.3, id: ['cf001', 'cm012'][i % 2], esc: 0.68 + (i * 0.31) % 0.14, cor: [0xf0b428, 0xe0588f, 0x2a9d62, 0x7e4cba, 0xd93434][i] }; });
  const anda = (o, dt) => { const m = o.m, q = o.pts; if (!m) return; const s = m.id === 'cm012' ? 'm_' : 'f_', para = (x, z, v) => { const dx = x - m.x, dz = z - m.z, d = Math.hypot(dx, dz) || 1, k = Math.min(d, v * dt), g = ((Math.atan2(dx, dz) - m.ang + 3 * PI) % (2 * PI) + 2 * PI) % (2 * PI) - PI; m.ang += g * Math.min(1, dt * 8); m.x += dx / d * k; m.z += dz / d * k; return d - k; };
    if (o.espera > 0) { o.espera -= dt; if (o.espera > 0) return; if (o.fase === 'festa') o.fase = 'volta'; m.clipe = s + 'andar'; }
    if (o.fase === 'linha') { o.s += o.v * dt; const i = Math.min(q.length - 1, Math.ceil(o.s / o.T)); para(q[i].x, q[i].z, o.v * 1.6); if (o.s >= (q.length - 1) * o.T) { o.fase = 'festa'; o.espera = 2.6; m.clipe = s + 'cheer_02'; } }
    else if (para(q[0].x, q[0].z, o.v * 1.2) < 0.05) { o.fase = 'linha'; o.s = 0; o.espera = 1.5; m.clipe = s + 'idle_neutral_01'; m.ang = Math.atan2(q[3].x - q[0].x, q[3].z - q[0].z); } };
  const poeCriancas = (povo) => { const b = povo.parados[0]; if (!b) return; seguem.slice(0, [5, 4, 3][nivel] ?? 5).forEach((o, i) => { const s = o.id === 'cm012' ? 'm_' : 'f_', [a, c] = [o.pts[0], o.pts[3]]; o.m = { ...b, id: o.id, x: a.x, z: a.z, y: H, ang: Math.atan2(c.x - a.x, c.z - a.z), clipe: s + (o.espera ? 'idle_neutral_01' : 'andar'), clipe2: s + 'wave_01', senta: false, fixo: false, correndo: true, encosta: 0, mistura: 0, vel: o.v / 1.5 / Math.sqrt(o.esc), fase: i * 0.19, esc: o.esc, m: new THREE.Matrix4(), cor: new THREE.Color(o.cor) }; povo.parados.push(o.m); }); };
  const animar = (dt, J) => { if (Math.hypot(J.p.x - LAJE.x, J.p.z - LAJE.z) < 95) for (const o of seguem) anda(o, Math.min(dt, 0.1)); };
  const meio = (x, z) => { const [u, w] = LAJE.local(x, z); return Math.abs(u) < L && Math.abs(w) < A ? (u > -2.6 && u < 5.7 && w > -12.9 && w < -9.3 ? H - 0.03 : H) : null; };
  return { g: tudo, caixas, obst, gente, polis: [CONTORNO, CAMINHO], piso: (x, z) => meio(x, z) ?? (noPoligono(x, z, CAMINHO) ? 0.05 : null), semSebe: [CONTORNO], seguem, poeCriancas, animar, VISTA: LAJE.em(3.5, 5.6) };
}
