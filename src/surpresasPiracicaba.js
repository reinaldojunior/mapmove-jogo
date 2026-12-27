// Maratona de Piracicaba: as seis surpresas (easter eggs) da cidade. A chaminé do Engenho solta um peixe de fumaça, a Noiva da Colina some na
// neblina, um dos bonecos pescadores não era boneco, a Cobrona mexe o rabo, dois violeiros fazem um duelo de cururu sobre o ritmo do corredor
// e o peixe para no ar. Só cenário: tudo além de 8 m do eixo, não é obstáculo, não dá ponto nem muda a corrida. O andamento de cada uma segue
// a distância que falta (não o relógio), então dá para ver em qualquer ritmo. Lendas e fontes: docs/auditoria-ruas/MARATONA-PIRACICABA.md.
import * as THREE from 'three';
import { juntar } from './americanaModelos.js';
import { CHAMINES } from './engenho.js';
import { CX, CIL, CIL6, BOLINHA, CONE, COPA, RISO, cx, cil, bola, entre, posta, pecasDoBoneco, ESCALA_BONECO } from './pecasPiracicaba.js';

// `d` = m do eixo (positivo = direita); `limpo` = [m antes, m depois] sem torcida nem árvore na `faixa`; `antes` = m antes em que vem o recado
export const SURPRESAS = {
  chamine: { onde: [-22.718777, -47.655596], d: 0, ver: 330, antes: 225, recado: () => '🏭 A chaminé acordou... e soltou um peixe!' },
  noiva: { onde: [-22.720035, -47.655036], d: 15, limpo: [86, 6], faixa: [7.4, 20], ver: 200, antes: 80, recado: () => '👰 A Noiva da Colina sumiu na neblina...' },
  boneco: { onde: [-22.723674, -47.656536], d: 11.6, ver: 190, antes: 92, recado: () => '🎣 Epa! Esse pescador não era boneco!' },
  cobrona: { onde: [-22.72427, -47.657056], d: 13.2, limpo: [66, 8], faixa: [7.4, 18], ver: 220, antes: 80, recado: () => '🐍 O rabo da Cobrona, que dorme sob a cidade!' },
  cururu: { onde: [-22.727111, -47.659098], d: -13.4, limpo: [74, 8], faixa: [7.4, 18], ver: 230, antes: 100, recado: (pace) => versoDoRitmo(pace) },
  peixe: { onde: [-22.728087, -47.664], d: 18.5, limpo: [78, 14], faixa: [7.4, 25], ver: 200, antes: 98, recado: () => '🐟 Piracicaba: o lugar onde o peixe PARA!' }
};
// entra entre `de` e `ate` (m que faltam, do maior para o menor), sem quina
export const entra = (falta, de, ate) => { const k = Math.max(0, Math.min(1, (de - falta) / (de - ate))); return k * k * (3 - 2 * k); };
export const ATOS = { // m que faltam em cada parte
  chamine: { forma: [325, 235], nada: [300, 105], some: [150, 100] }, noiva: { some: [50, 29] },
  boneco: { levanta: [118, 100], acena: [98, 90], para: [60, 52], anda: [96, 60], fisga: [54, 46] },
  cobrona: { treme: [170, 130], sai: [128, 96], volta: [50, 38] }, cururu: { toca: [170, 110] }, peixe: { sobe: [130, 104], cai: [64, 52] }
};
export function versoDoRitmo(pace) { // s/km; sem ritmo ainda = verso geral
  if (!(pace > 100 && pace < 900)) return '🎶 “Quem não canta, corre! Quem não corre, canta!”';
  const p = `${Math.floor(Math.round(pace) / 60)}:${String(Math.round(pace) % 60).padStart(2, '0')}`;
  return pace < 240 ? `🎶 “A ${p} por km? Nem a viola acompanha!”` : pace < 330 ? `🎶 “${p} por km: faz poeira levantar!”` : pace < 420 ? `🎶 “${p} no compasso, assim é bom de chegar!”` : `🎶 “${p} e sem pressa: a viola vai junto!”`;
}

// ─── geometrias ───
const cor3 = (h) => new THREE.Color(h), semente = (i) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
function fundir(gs) { const out = new THREE.BufferGeometry(); for (const k of ['position', 'normal', 'color']) { const as = gs.map((g) => (g.index ? g.toNonIndexed() : g).attributes[k].array), v = new Float32Array(as.reduce((n, a) => n + a.length, 0)); let o = 0; for (const a of as) { v.set(a, o); o += a.length; } out.setAttribute(k, new THREE.BufferAttribute(v, 3)); } out.computeBoundingSphere(); return out; }
// casca lisa por seções ao longo de x: [x, y, meia altura, meia largura]; cor(i, a, t) com a = ângulo (0 = em cima)
function casca(S, n, cor) {
  const p = [], c = [], ix = []; S.forEach(([x, y, h, w], i) => { for (let j = 0; j < n; j++) { const a = j / n * Math.PI * 2, k = cor(i / (S.length - 1), a, i, j); p.push(x, y + Math.cos(a) * h, Math.sin(a) * w); c.push(k.r, k.g, k.b); } });
  for (let i = 0; i < S.length - 1; i++) for (let j = 0; j < n; j++) { const a = i * n + j, b = i * n + (j + 1) % n; ix.push(a, a + n, b, b, a + n, b + n); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); g.setIndex(ix); g.computeVertexNormals(); return g;
}
// folha fina (nadadeira) com os dois lados: pontos [x, y] em volta, cor por ponto
function nadadeira(pts, cores, z = 0, abre = 0) {
  const p = [], c = [], n = []; const K = cores.map(cor3); for (const l of [1, -1]) for (let i = 1; i < pts.length - 1; i++) for (const j of l > 0 ? [0, i, i + 1] : [0, i + 1, i]) { p.push(pts[j][0], pts[j][1], z + Math.sign(z || 1) * abre * (j ? 1 : 0) + l * 0.004); n.push(0, 0, l); const k = K[j % K.length]; c.push(k.r, k.g, k.b); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); return g;
}
// dourado do rio Piracicaba (comprimento 1, focinho em −x): corpo e cauda separados, para a cauda bater
export function geometriaPeixe() {
  const dorso = cor3(0xa87a16), lado = cor3(0xf7b524), barriga = cor3(0xfff0c0), S = [[-0.5, -0.012, 0.012, 0.012], [-0.485, -0.01, 0.045, 0.04], [-0.44, 0, 0.088, 0.068], [-0.37, 0.006, 0.128, 0.09], [-0.27, 0.01, 0.16, 0.105], [-0.15, 0.01, 0.176, 0.11], [-0.02, 0.008, 0.17, 0.102], [0.1, 0.004, 0.14, 0.084], [0.2, 0, 0.105, 0.06], [0.29, 0, 0.072, 0.036], [0.36, 0, 0.056, 0.02]];
  const corpo = casca(S, 18, (t, a, i, j) => { const y = Math.cos(a), k = y > 0.25 ? lado.clone().lerp(dorso, (y - 0.25) / 0.75) : lado.clone().lerp(barriga, Math.min(1, (0.25 - y) / 0.9)); return k.multiplyScalar(i > 3 && (i + j) % 2 ? 0.9 : i === 3 ? 0.82 : 1); });
  const d = []; for (const l of [-1, 1]) {
    d.push(bola(0xffffff, -0.41, 0.045, l * 0.062, 0.034, 0.036, 0.022), bola(0x14110e, -0.417, 0.045, l * 0.079, 0.018, 0.021, 0.011, BOLINHA), bola(0xffffff, -0.424, 0.054, l * 0.088, 0.006, 0.006, 0.004, BOLINHA));
    d.push([RISO, 0x7a2a14, [-0.452, -0.02, l * 0.05], [0.042, 0.03, 0.05], [0, l * 0.5, Math.PI + 0.25]], bola(0xff9d6b, -0.385, -0.018, l * 0.082, 0.02, 0.014, 0.008, BOLINHA), entre(0x8a5a10, [-0.445, 0.098, l * 0.045], [-0.385, 0.108, l * 0.05], 0.006, CIL6));
  }
  const F = [0xe8502a, 0xff7a3a, 0xff9a4a];
  const nadas = [nadadeira([[-0.16, 0.16], [-0.1, 0.27], [0.02, 0.24], [0.06, 0.14]], F), nadadeira([[0.1, 0.13], [0.15, 0.19], [0.2, 0.1]], F), nadadeira([[0.03, -0.14], [0.09, -0.25], [0.17, -0.2], [0.18, -0.1]], F), nadadeira([[-0.12, -0.15], [-0.08, -0.24], [0, -0.21], [-0.02, -0.15]], F), ...[-1, 1].map((l) => nadadeira([[-0.27, -0.05], [-0.2, -0.14], [-0.13, -0.13], [-0.16, -0.05]], F, l * 0.1, 0.05))];
  const cauda = [nadadeira([[0, 0.05], [0.03, 0.02], [0.17, 0.2], [0.12, 0.21], [0.04, 0.12]], F), nadadeira([[0, -0.05], [0.04, -0.12], [0.12, -0.21], [0.17, -0.2], [0.03, -0.02]], F), nadadeira([[0, 0.05], [0, -0.05], [0.1, -0.03], [0.14, 0], [0.1, 0.03]], [0x3a2412, 0x3a2412, 0x5a2a14])];
  return { corpo: fundir([corpo, juntar(d), ...nadas]), cauda: fundir(cauda) };
}
// noiva (frente +z, 1,75 m), com o véu à parte
export function geometriaNoiva() {
  const B = 0xfffdfb, B2 = 0xdfe0ec, P = 0xe9bd9c, H = 0x4a2f22, perfil = [[0.02, 1.47], [0.07, 1.46], [0.17, 1.41], [0.165, 1.28], [0.15, 1.12], [0.14, 1.05], [0.24, 0.92], [0.4, 0.6], [0.56, 0.28], [0.68, 0.05], [0.7, 0]].reverse().map(([r, y]) => new THREE.Vector2(r, y));
  const saia = new THREE.LatheGeometry(perfil, 22), Q = saia.attributes.position; for (let i = 0; i < Q.count; i++) { const y = Q.getY(i), a = Math.atan2(Q.getZ(i), Q.getX(i)), k = y < 1 ? 1 + 0.07 * (1 - y) * Math.sin(a * 11) : 1, tr = y < 0.9 && Q.getZ(i) < 0 ? 1 + 0.75 * (0.9 - y) : 1; Q.setXYZ(i, Q.getX(i) * k, y, Q.getZ(i) * k * tr * (y > 1.04 ? 0.78 : 1)); } saia.computeVertexNormals();
  const p = [[saia, B, [0, 0, 0], [1, 1, 1]], cil(B2, 0, 1.05, 0, 0.15, 0.05), cil(P, 0, 1.5, 0, 0.048, 0.12), bola(P, 0, 1.63, 0.005, 0.098, 0.122, 0.105), bola(H, 0, 1.665, -0.03, 0.11, 0.108, 0.105), bola(H, 0, 1.71, -0.105, 0.062, 0.06, 0.06, BOLINHA)];
  for (const l of [-1, 1]) { p.push(entre(P, [l * 0.17, 1.39, 0], [l * 0.23, 1.17, 0.09], 0.036), entre(P, [l * 0.23, 1.17, 0.09], [l * 0.05, 1.13, 0.27], 0.03), bola(B, l * 0.17, 1.39, 0, 0.055, 0.05, 0.055, BOLINHA)); p.push(bola(0x2a1c16, l * 0.036, 1.64, 0.1, 0.011, 0.013, 0.007, BOLINHA), bola(0xe58f86, l * 0.056, 1.608, 0.086, 0.016, 0.011, 0.008, BOLINHA), entre(H, [l * 0.055, 1.668, 0.094], [l * 0.022, 1.672, 0.102], 0.004, CIL6)); }
  p.push(bola(0xdfac8a, 0, 1.622, 0.11, 0.011, 0.014, 0.012, BOLINHA), [RISO, 0xb4433f, [0, 1.592, 0.093], [0.028, 0.018, 0.03], [0, 0, Math.PI]]);
  for (let k = 0; k < 9; k++) { const a = (k / 8 - 0.5) * 2.6; p.push(bola(k % 2 ? 0xffffff : 0xf4c9d6, Math.sin(a) * 0.108, 1.735 - Math.abs(a) * 0.012, 0.02 + Math.cos(a) * 0.075, 0.021, 0.021, 0.021, BOLINHA)); } // coroa de flores
  for (let k = 0; k < 11; k++) { const a = k * 2.4, r = 0.028 * Math.sqrt(k); p.push(bola([0xf08aa8, 0xffffff, 0xf6c9d8][k % 3], Math.cos(a) * r, 1.15 + Math.sin(a) * r, 0.31, 0.034, 0.034, 0.03, BOLINHA)); }
  p.push(entre(0x5f9a4a, [0, 1.13, 0.29], [0.02, 0.98, 0.26], 0.026, CONE)); return juntar(p);
}
export const VEU = { nx: 7, nv: 15, comp: 2.5 };
export function geometriaVeu() { const { nx, nv } = VEU, g = new THREE.BufferGeometry(), ix = []; g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(nx * nv * 3), 3)); for (let j = 0; j < nv - 1; j++) for (let i = 0; i < nx - 1; i++) { const a = j * nx + i; ix.push(a, a + nx, a + 1, a + 1, a + nx, a + nx + 1); } g.setIndex(ix); ondularVeu(g, 0, 0); return g; }
export function ondularVeu(g, t, solto) { // solto 0 a 1: o véu cresce e sobe com a neblina
  const { nx, nv, comp } = VEU, P = g.attributes.position; for (let j = 0; j < nv; j++) { const v = j / (nv - 1), L = comp * (1 + 0.35 * solto), meia = 0.12 + 0.62 * Math.sqrt(v), y = 1.73 - 0.95 * v * v * (1 - 0.7 * solto) + v * 0.17 * Math.sin(t * 2.4 - v * 5); for (let i = 0; i < nx; i++) { const u = i / (nx - 1) * 2 - 1; P.setXYZ(j * nx + i, u * meia * 0.45 + v * 0.22 * Math.sin(t * 1.7 - v * 4 + 1), y + (v < 0.02 ? 0 : u * meia * 0.75) + 0.05 * v * Math.sin(t * 3.4 + u * 2.4 - v * 6), -0.06 - v * L + 0.05 * Math.sin(t * 2.9 + u * 3) * v - 0.1 * (1 - u * u) * (1 - v)); } }
  P.needsUpdate = true; g.computeVertexNormals();
}
// rabo da Cobrona: tubo refeito a cada quadro. `fora` (0 a 1) = quanto saiu do chão
export const COBRA = { n: 46, m: 12, comp: 9.2, raio: 0.74 };
export const raioDaCobra = (u) => COBRA.raio * (0.09 + 0.91 * Math.pow(1 - u, 0.72));
export function geometriaCobra() {
  const { n, m } = COBRA, g = new THREE.BufferGeometry(), c = new Float32Array(n * m * 3), ix = [], base = cor3(0x7f9a2e), esc = cor3(0x26351a), ouro = cor3(0xd9c23e), bar = cor3(0xf0e2a0);
  for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const a = j / m * Math.PI * 2, f = i % 6, costas = Math.cos(a), k = costas < -0.45 ? bar.clone().multiplyScalar(i % 2 ? 1 : 0.86) : (f === 2 || f === 3) && Math.abs(Math.sin(a * 1.5)) > 0.35 ? esc : f === 1 || f === 4 ? ouro.clone().lerp(base, 0.35) : base; c.set([k.r, k.g, k.b], (i * m + j) * 3); }
  for (let i = 0; i < n - 1; i++) for (let j = 0; j < m; j++) { const a = i * m + j, b = i * m + (j + 1) % m; ix.push(a, a + m, b, b, a + m, b + m); }
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * m * 3), 3)); g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(n * m * 3), 3)); g.setAttribute('color', new THREE.BufferAttribute(c, 3)); g.setIndex(ix); moverCobra(g, 0, 1); return g;
}
export function moverCobra(g, t, fora) { // o rabo balança no plano x-y (de lado para quem vem) e a ponta enrola
  const { n, m, comp } = COBRA, P = g.attributes.position, N = g.attributes.normal, dl = comp / (n - 1); let x = 0, y = -(1 - fora) * comp - 0.9, z = 0;
  for (let i = 0; i < n; i++) {
    const u = i / (n - 1), solta = Math.max(0, Math.min(1, (y + 0.2) / 3)), a = solta * (0.62 * Math.sin(t * 2.6 - u * 4.6) + 0.18 * Math.sin(t * 1.3)) + Math.max(0, (u - 0.62) / 0.38) ** 2 * 2.1 * (0.7 + 0.3 * Math.sin(t * 2.6)), r = raioDaCobra(u), sx = Math.cos(a), sy = -Math.sin(a);
    for (let j = 0; j < m; j++) { const b = j / m * Math.PI * 2, nx = -Math.sin(b), nz = Math.cos(b), k = i * m + j; P.setXYZ(k, x + sx * nx * r, y + sy * nx * r, z + nz * r); N.setXYZ(k, sx * nx, sy * nx, nz); }
    x += Math.sin(a) * dl; y += Math.cos(a) * dl; z += solta * 0.02 * Math.cos(t * 2 - u * 5);
  }
  P.needsUpdate = N.needsUpdate = true;
}
function pecasDoBuraco() { // terra levantada em volta e rachaduras no gramado
  const p = [cil(0x1d140d, 0, 0.05, 0, 1.15, 0.06)]; for (let k = 0; k < 17; k++) { const a = k / 17 * Math.PI * 2, r = 1.2 + semente(k) * 0.35, e = 0.34 + semente(k + 40) * 0.3; p.push([BOLINHA, [0x6a4528, 0x7d5533, 0x573820][k % 3], [Math.cos(a) * r, 0.12, Math.sin(a) * r], [e, e * 0.75, e], [semente(k + 9) * 2, a, 0]]); }
  for (let k = 0; k < 8; k++) { const a = k / 8 * Math.PI * 2 + 0.3; let x = Math.cos(a) * 1.4, z = Math.sin(a) * 1.4; for (let i = 0; i < 3; i++) { const b = a + (semente(k * 3 + i) - 0.5) * 1.5, L = 0.75 - i * 0.12, nx = x + Math.cos(b) * L, nz = z + Math.sin(b) * L; p.push([CX, 0x2b1d12, [(x + nx) / 2, 0.035, (z + nz) / 2], [L * 1.08, 0.03, 0.16 - i * 0.045], [0, -b, 0]]); x = nx; z = nz; } }
  return p;
}
// viola caipira no colo de quem está sentado de frente para +z (braço para +x)
const pecasDaViola = () => { const M = 0xc7822f, E = 0x7a4518, z = 0.27, p = [[CIL, E, [-0.1, 0.72, z], [0.205, 0.1, 0.17], [Math.PI / 2, 0, 0]], [CIL, E, [0.13, 0.79, z], [0.155, 0.1, 0.13], [Math.PI / 2, 0, 0]], [CIL, M, [-0.1, 0.72, z + 0.03], [0.195, 0.06, 0.16], [Math.PI / 2, 0, 0]], [CIL, M, [0.13, 0.79, z + 0.03], [0.145, 0.06, 0.12], [Math.PI / 2, 0, 0]], [CIL, 0x24140a, [0.08, 0.775, z + 0.06], [0.055, 0.01, 0.055], [Math.PI / 2, 0, 0]], entre(0x4a2a14, [0.2, 0.815, z + 0.04], [0.68, 0.965, z + 0.04], 0.03, CIL6), entre(E, [0.66, 0.96, z + 0.04], [0.83, 1.012, z + 0.04], 0.044, CIL6), cx(0xf0e6d0, -0.13, 0.71, z + 0.066, 0.03, 0.12, 0.012, [0, 0, 0.3])]; return p; };
const CHAPEU = (y, z) => [[CIL, 0xe2c477, [0, y, z], [0.24, 0.018, 0.25]], [COPA, 0xe2c477, [0, y + 0.075, z - 0.005], [0.125, 0.14, 0.135]], [CIL, 0x6b3a1c, [0, y + 0.03, z - 0.005], [0.128, 0.035, 0.138]]];
export const ESCALA_PALCO = 1.25;
export const VIOLEIROS = [{ x: -1.05, z: 0.1, giro: 0.42 }, { x: 1.05, z: 0.1, giro: 0.02 }], PALCO = 0.42, CABECA = [1.36, 0.02]; // m; altura e recuo do chapéu de quem está sentado
export function pecasDoPalco() {
  const p = [cx(0x9a6b3c, 0, PALCO / 2, 0, 5, PALCO, 2.8), cx(0x7d5228, 0, PALCO - 0.02, 1.41, 5.04, 0.1, 0.04)]; for (let k = 0; k < 9; k++) p.push(cx(k % 2 ? 0xb07f49 : 0xa87642, -2.22 + k * 0.555, PALCO + 0.006, 0, 0.535, 0.02, 2.78));
  for (const l of [-1, 1]) p.push(cil(0x6d4a28, l * 2.4, 1.9, -1.3, 0.055, 3.8), cil(0x6d4a28, l * 2.4, 1.5, 1.32, 0.045, 3));
  const cores = [0xe0362c, 0xf6c42e, 0x2f8f4a, 0x2f6fd0, 0xf07ab0]; const fio = (a, b, cai, n) => { let ant = a; for (let k = 1; k <= n; k++) { const t = k / n, q = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - Math.sin(t * Math.PI) * cai, a[2] + (b[2] - a[2]) * t], c = cores[k % 5], mx = (ant[0] + q[0]) / 2, my = (ant[1] + q[1]) / 2, mz = (ant[2] + q[2]) / 2; p.push(entre(0xf4efe2, ant, q, 0.012, CIL6), cx(c, mx, my - 0.15, mz, Math.abs(q[0] - ant[0]) > Math.abs(q[2] - ant[2]) ? 0.24 : 0.02, 0.2, Math.abs(q[0] - ant[0]) > Math.abs(q[2] - ant[2]) ? 0.02 : 0.24), [CONE, c, [mx - 0.07, my - 0.29, mz], [0.055, 0.1, 0.02], [Math.PI, 0, 0]], [CONE, c, [mx + 0.07, my - 0.29, mz], [0.055, 0.1, 0.02], [Math.PI, 0, 0]]); ant = q; } };
  fio([-2.4, 2.98, 1.32], [2.4, 2.98, 1.32], 0.32, 13); fio([-2.4, 3, 1.32], [-2.4, 3.75, -1.3], 0.2, 7); fio([2.4, 3, 1.32], [2.4, 3.75, -1.3], 0.2, 7);
  p.push(cx(0x7a4a22, 0, 3.42, -1.33, 3.5, 1.02, 0.06));
  for (const v of VIOLEIROS) p.push(...posta([cil(0x7a4a22, 0, PALCO + 0.43, -0.12, 0.2, 0.05), ...[0.5, 2.6, 4.7].map((a) => entre(0x5a3718, [Math.cos(a) * 0.12, PALCO + 0.42, -0.12 + Math.sin(a) * 0.12], [Math.cos(a) * 0.2, PALCO, -0.12 + Math.sin(a) * 0.2], 0.022, CIL6)), ...[...pecasDaViola(), ...CHAPEU(...CABECA)].map(([g, c, [x, y, z], e, r]) => [g, c, [x, y + PALCO, z], e, r])], v.x, v.z, v.giro));
  for (const x of [-0.12, 0.12]) p.push(cil(0x9aa1a8, x * 3, PALCO + 0.55, 0.95, 0.016, 1.1), bola(0x2b2f34, x * 3, PALCO + 1.13, 0.93, 0.045, 0.055, 0.045, BOLINHA)); return p;
}
const pecasDaNota = () => [bola(0xffffff, -0.09, 0, 0, 0.14, 0.105, 0.05, BOLINHA), cx(0xffffff, 0.035, 0.26, 0, 0.035, 0.5, 0.035), cx(0xffffff, 0.12, 0.45, 0, 0.18, 0.07, 0.035, [0, 0, -0.45])];
// silhueta do peixe de fumaça: pontos [ao longo (nariz em +), altura], sempre os mesmos
export const PEIXE_FUMACA = { n: 210, comp: 34, rastro: 34 };
export function pontosDaFumaca() {
  const L = [], dentro = (a, b) => (a > -9.5 && a < 16.5 && Math.abs(b) < 6.3 * Math.sqrt(Math.max(0, 1 - ((a - 3.5) / 13) ** 2))) || (a > -17.5 && a <= -8 && Math.abs(b) < 1.3 + 7.6 * ((-8 - a) / 9.5) && Math.abs(b) > Math.max(0, (-12.5 - a) * 1.15));
  let i = 0; for (let folga = 1.9; L.length < PEIXE_FUMACA.n && folga > 0.4; folga *= 0.94) for (let k = 0; k < 260 && L.length < PEIXE_FUMACA.n; k++, i++) { const a = -17.5 + semente(i) * 34, b = -9.5 + semente(i + 5000) * 19; if (dentro(a, b) && Math.hypot(a - 11, b - 1.9) > 1.5 && (Math.abs(b) > 4.6 || Math.abs(a - 6.4 + b * b * 0.12) > 0.55) && L.every(([x, y]) => Math.hypot(x - a, y - b) > folga)) L.push([a, b]); }
  return L;
}
// figura redonda e macia para fumaça e neblina
function borrao() { if (typeof document === 'undefined') return null; const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), r = g.createRadialGradient(32, 32, 2, 32, 32, 31); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.45, 'rgba(255,255,255,.72)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c); }
function letreiro(texto, fundo, letra, w, h, px) { if (typeof document === 'undefined') return null; const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); g.fillStyle = fundo; g.fillRect(0, 0, w, h); g.fillStyle = letra; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `900 ${px}px "Arial Black", Arial, sans-serif`; g.fillText(texto, w / 2, h * 0.54, w * 0.94); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; }

// mesmas entradas de criarPiracicaba, mais: pessoa(i, clipe, cor) = alguém da torcida animada; ritmo() = s/km; viola(volume, quem canta)
export function criarSurpresas({ estado, em, lugar, passagens, chao, agua, aviso, avisoLivre, tocar, pessoa, noAlvo, ritmo = () => 0, viola = () => {} }) {
  let els = null, raiz = null, som = false; const soltar = [], guarda = (o) => { soltar.push(o); return o; }, M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), V = new THREE.Vector3(), U = new THREE.Vector3(), W = new THREE.Vector3();
  const noLado = (s, d) => { const p = em(s), x = p.x + Math.cos(p.ang) * d, z = p.z + Math.sin(p.ang) * d; return { x, z, y: chao(x, z), ang: p.ang, ruaY: p.y }; };
  function definir() { els = {}; for (const [k, c] of Object.entries(SURPRESAS)) els[k] = { k, c, ss: passagens(...c.onde).map((q) => q.s).sort((a, b) => a - b), dito: false, visto: false }; return els; }
  // trechos sem torcida e sem árvore: [de, até, lado, faixa]
  const janelas = () => Object.values(els).flatMap(({ c, ss }) => (c.limpo ? ss.map((s) => [s - c.limpo[0], s + c.limpo[1], Math.sign(c.d), ...c.faixa]) : []));

  const nuvem = (n, tam, opacidade, fog = true) => { const g = guarda(new THREE.BufferGeometry()); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3)); g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(n * 4), 4)); const m = guarda(new THREE.PointsMaterial({ size: tam, map: borrao(), transparent: true, depthWrite: false, vertexColors: true, opacity: opacidade, fog })); if (m.map) guarda(m.map); const o = new THREE.Points(g, m); o.frustumCulled = false; return o; };
  const lote = (geo, mat, n) => { const o = new THREE.InstancedMesh(guarda(geo), mat, n); o.frustumCulled = false; o.instanceMatrix.setUsage(THREE.DynamicDrawUsage); guarda(o); return o; };
  function montar(grupo, mat) {
    desmontar(); raiz = grupo; const malha = (geo, m = mat, sombra = true) => { const o = new THREE.Mesh(guarda(geo), m); o.castShadow = sombra; o.receiveShadow = true; return o; };
    // grupo ao lado da prova: +x = direita do corredor, +z = quem vem correndo
    const novo = (el, y = null) => { const q = noLado(el.ss[0], el.c.d), g = new THREE.Group(); g.position.set(q.x, y == null ? q.y : y === 'rua' ? q.ruaY : y, q.z); g.rotation.y = -q.ang; g.visible = false; grupo.add(g); el.g = g; el.q = q; return g; };
    const letras = (texto, fundo, letra, w, h, px, a, b) => new THREE.Mesh(guarda(new THREE.PlaneGeometry(a, b)), guarda(new THREE.MeshStandardMaterial({ map: (() => { const t = letreiro(texto, fundo, letra, w, h, px); return t && guarda(t); })(), roughness: 0.8 })));
    const tem = (k) => els[k].ss.length > 0;
    if (tem('chamine')) { // fumaça em pontos macios, no plano de quem vem pela avenida
      const el = els.chamine, c = CHAMINES[0], b = lugar(...c.onde), a = em(el.ss[0] - 190).ang; el.boca = [b.x, chao(b.x, b.z) + c.altura + 0.5, b.z]; el.dir = [Math.cos(a), Math.sin(a)]; el.pts = pontosDaFumaca(); el.g = nuvem(el.pts.length + PEIXE_FUMACA.rastro, 7.6, 0.95, false); el.g.visible = false; el.g.renderOrder = 2; grupo.add(el.g); el.olho = nuvem(1, 3.4, 1, false); el.olho.renderOrder = 3; el.g.add(el.olho);
    }
    if (tem('noiva')) {
      const el = els.noiva, g = novo(el), corpo = new THREE.Group(); g.add(corpo); corpo.scale.setScalar(2.5); corpo.rotation.y = 0.8; el.corpo = corpo;
      el.m1 = guarda(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.75, transparent: true, emissive: 0xb8c4dc, emissiveIntensity: 0.16 })); el.m2 = guarda(new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.9, transparent: true, opacity: 0.6, side: THREE.DoubleSide, depthWrite: false, emissive: 0xc8d4ea, emissiveIntensity: 0.28 }));
      el.vestido = malha(geometriaNoiva(), el.m1, false); el.veu = malha(geometriaVeu(), el.m2, false); el.veu.frustumCulled = false; el.veu.renderOrder = 1; corpo.add(el.vestido, el.veu); el.nev = nuvem(64, 4.6, 0.6); el.nev.renderOrder = 2; g.add(el.nev);
    }
    if (tem('boneco')) { // o do meio do último grupo: um corpo só que passa de uma pose para a outra
      const el = els.boneco, q = noLado(el.ss[0], el.c.d), rx = Math.cos(q.ang), rz = Math.sin(q.ang), fx = Math.sin(q.ang), fz = -Math.cos(q.ang), g = novo(el), jeito = { camisa: 0x7a5aa0, calca: 0x54483a, pano: 0xe7c79c, fita: 0xe8b33a }, poses = [{ pose: 'sentado' }, { pose: 'pe' }, { pose: 'acena', mao: [0.66, 0.24, 0.1] }, { pose: 'acena', mao: [0.26, 0.5, 0.1] }, { pose: 'pe', puxa: 1 }].map((o) => juntar(pecasDoBoneco({ ...jeito, ...o }).slice(0, o.pose === 'sentado' ? -3 : undefined)));
      el.giro0 = Math.atan2(rx * 0.42 - fx * 0.9, rz * 0.42 - fz * 0.9) + q.ang; const [b, ...resto] = poses; b.morphAttributes.position = resto.map((o) => o.attributes.position); b.morphAttributes.normal = resto.map((o) => o.attributes.normal); el.b = malha(b); el.b.morphTargetInfluences ||= resto.map(() => 0); el.b.frustumCulled = false; g.add(el.b);
      const px = geometriaPeixe(); el.isca = malha(fundir([px.corpo, px.cauda.translate(0.34, 0, 0)])); el.isca.scale.setScalar(0.85); el.isca.rotation.z = -Math.PI / 2; el.isca.visible = false; el.b.add(el.isca);
    }
    if (tem('cobrona')) { const el = els.cobrona, g = novo(el); el.terra = malha(juntar(pecasDoBuraco())); el.rabo = malha(geometriaCobra(), guarda(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.42 }))); el.rabo.frustumCulled = false; el.torroes = lote(new THREE.DodecahedronGeometry(0.2), guarda(new THREE.MeshStandardMaterial({ color: 0x6a4528, roughness: 1 })), 18); g.add(el.terra, el.rabo, el.torroes); }
    if (tem('cururu')) {
      const el = els.cururu, g = novo(el); g.rotation.y += 0.3; g.scale.setScalar(ESCALA_PALCO); g.add(malha(juntar(pecasDoPalco()))); const l = letras('CURURU', '#f6e3b0', '#8c2a1c', 512, 140, 104, 3.3, 0.9); l.position.set(0, 3.42, -1.29); g.add(l);
      el.quem = VIOLEIROS.map((v, i) => ({ ...v, p: pessoa(60 + i * 2, 'sit_chair_idle_relaxed_01', [0xd9d2c0, 0xb5392e][i], ['m007', 'm019'][i]) })); el.plateia = [[-3.6, 2.7, 2.5], [-2.6, 3.3, 2.8], [3.1, 2.9, 3.6]].map(([x, z, giro], i) => ({ x, z, giro, p: pessoa(65 + i, 'claphands_01', [0x2f8f4a, 0xf0b428, 0x2a78cf][i]) }));
      el.notas = lote(juntar(pecasDaNota()), guarda(new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xffd34a, emissiveIntensity: 0.35, roughness: 0.6 })), 8); const c = new THREE.Color(); for (let i = 0; i < 8; i++) el.notas.setColorAt(i, c.set([0xffd34a, 0xff7a59, 0x6fd3c0, 0xf59ac4][i % 4])); g.add(el.notas);
    }
    if (tem('peixe')) {
      const el = els.peixe, g = novo(el, 'rua'), y = agua(el.q.x, el.q.z), px = geometriaPeixe(), L = 8.4; el.agua = (Number.isFinite(y) ? y : el.q.ruaY - 4) - el.q.ruaY; el.px = new THREE.Group(); el.corpo = malha(px.corpo); el.cauda = malha(px.cauda); el.cauda.position.x = 0.34; const k = new THREE.Group(); k.scale.setScalar(L); k.add(el.corpo, el.cauda); el.px.add(k); g.add(el.px);
      const oito = new THREE.CylinderGeometry(1, 1, 1, 8).rotateY(Math.PI / 8).rotateX(Math.PI / 2), placa = malha(juntar([[oito, 0xffffff, [0, 0, 0], [1.9, 1.9, 0.1]], [oito, 0xc81e28, [0, 0, 0.03], [1.74, 1.74, 0.1]], cil(0xd6dade, 0, -2.7, -0.04, 0.075, 3.6)])), l = letras('PARE', '#c81e28', '#ffffff', 512, 190, 172, 2.75, 1.02); l.position.z = 0.09; placa.add(l); el.placa = placa; el.px.add(placa); placa.position.set(-5.7, 1.5, 0.75);
      el.gotas = lote(new THREE.IcosahedronGeometry(0.17, 1), guarda(new THREE.MeshStandardMaterial({ color: 0xdff3fb, roughness: 0.15, emissive: 0x9fd4ea, emissiveIntensity: 0.35 })), 46); g.add(el.gotas);
    }
  }
  function desmontar() { for (const o of soltar) o.dispose?.(); soltar.length = 0; if (els) for (const el of Object.values(els)) { el.g?.removeFromParent(); el.g = null; } raiz = null; }
  function limpar() { calar(); desmontar(); els = null; }
  function calar() { if (som) { som = false; viola(0, 0); } }
  const uma = (el, nome, quando, efeito = nome) => { el.sons ||= {}; if (quando && !el.sons[nome]) { el.sons[nome] = true; tocar(efeito); } };

  const ANIMA = {
    chamine(el, f, t) {
      const A = ATOS.chamine, P = el.g.geometry.attributes.position, C = el.g.geometry.attributes.color, forma = Math.max(0, Math.min(1, (A.forma[0] - f) / (A.forma[0] - A.forma[1]))), nada = Math.max(0, Math.min(1, (A.nada[0] - f) / (A.nada[0] - A.nada[1]))), some = entra(f, ...A.some), n = el.pts.length, [bx, by, bz] = el.boca, [dx, dz] = el.dir, ax = 19 + 66 * nada, ay = -7.5 + 2.5 * Math.sin(nada * 5);
      const lugarDe = (a, b, ordem, i) => { const k = Math.max(0, Math.min(1, (forma - ordem) / 0.33)), s = k * k * (3 - 2 * k), bate = Math.max(0, (5 - a) / 22) ** 1.4 * 5.5 * Math.sin(t * 3.2 + a * 0.16), solto = some * (4 + semente(i + 90) * 14); return [k, s, (ax + a) * s + Math.sin(t * 1.4 + i) * 0.3 + solto * (semente(i + 7) - 0.5), (ay + b + bate) * s + 7 * Math.sin(Math.PI * s) + solto * 0.55]; };
      for (let i = 0; i < n; i++) { const [a, b] = el.pts[i], [k, , u, v] = lugarDe(a, b, (17 - a) / 35 * 0.55 + semente(i) * 0.12, i), tom = 0.83 + 0.15 * Math.max(-1, Math.min(1, b / 6)); P.setXYZ(i, bx + dx * u, by + v, bz + dz * u); C.setXYZW(i, tom, tom, tom * 1.02, Math.min(1, k * 5) * 0.92 * (1 - some)); }
      { const [k, s, u, v] = lugarDe(11, 1.9, 0.6, 3), O = el.olho.geometry.attributes; O.position.setXYZ(0, bx + dx * u, by + v, bz + dz * u); O.color.setXYZW(0, 0.13, 0.14, 0.18, Math.max(0, s * 3 - 2) * (k > 0 ? 1 : 0) * (1 - some)); O.position.needsUpdate = O.color.needsUpdate = true; }
      // rastro: da boca da chaminé até a cauda
      const [, , cu, cv] = lugarDe(-15, 0, 0.66, 5); for (let i = 0; i < P.count - n; i++) { const q = ((i + t * 1.6) / (P.count - n)) % 1, u = cu * q, v = cv * q + 8 * Math.sin(Math.PI * Math.min(1, q * 1.15)) * (1 - q * 0.6) + (semente(i) - 0.5) * 2.2; P.setXYZ(n + i, bx + dx * u, by + v, bz + dz * u); C.setXYZW(n + i, 0.86, 0.86, 0.88, Math.min(1, forma * 3) * (0.8 - 0.62 * q) * Math.min(1, q * 9) * (1 - some)); }
      P.needsUpdate = C.needsUpdate = true; uma(el, 'apitoUsina', f < 300);
    },
    noiva(el, f, t) {
      const some = entra(f, ...ATOS.noiva.some), k = 1 - some; el.m1.opacity = Math.min(1, k * 1.25); el.m2.opacity = 0.62 * k; el.corpo.visible = k > 0.01; el.corpo.position.y = 0.06 * Math.sin(t * 1.2) + some * 0.9; el.vestido.castShadow = false; ondularVeu(el.veu.geometry, t, some);
      const P = el.nev.geometry.attributes.position, C = el.nev.geometry.attributes.color; for (let i = 0; i < P.count; i++) { const a = semente(i) * 6.283 + t * 0.12 * (i % 2 ? 1 : -1), r = (0.8 + 3 * semente(i + 60)) * (1 + some * 0.7), h = 0.1 + semente(i + 120) * 0.45 + some * (0.6 + 5.4 * semente(i + 180)); P.setXYZ(i, Math.cos(a) * r, h, Math.sin(a) * r * 0.7); C.setXYZW(i, 0.95, 0.97, 1, (0.1 + 0.85 * Math.sin(some * Math.PI)) * (1 - some * some * 0.85)); }
      P.needsUpdate = C.needsUpdate = true; uma(el, 'encanto', f < ATOS.noiva.some[0] + 6);
    },
    boneco(el, f, t) {
      const A = ATOS.boneco, pe = entra(f, ...A.levanta), ac = entra(f, ...A.acena) * (1 - entra(f, ...A.para)), anda = entra(f, ...A.anda), fi = entra(f, ...A.fisga), o = 0.5 + 0.5 * Math.sin(t * 9), I = el.b.morphTargetInfluences, K = ESCALA_BONECO * (1 + 0.14 * pe), passo = anda > 0.02 && anda < 0.98 ? Math.abs(Math.sin(t * 8.5)) : 0;
      I[0] = pe * (1 - ac) * (1 - fi); I[1] = ac * o * (1 - fi); I[2] = ac * (1 - o) * (1 - fi); I[3] = pe * fi; el.b.scale.setScalar(K); el.b.position.set(0.15 - 2.7 * anda, 0.24 * passo + 0.3 * Math.sin(Math.PI * pe), 0.3 + 2.4 * anda); el.b.rotation.set(0, el.giro0 * (1 - pe) - 0.12 * pe, passo * 0.07 * Math.sign(Math.sin(t * 4.25)));
      el.isca.visible = fi > 0.08; if (el.isca.visible) { el.isca.position.set(0.6, 0.2 + 0.86 * fi, 1.96); el.isca.rotation.set(0, Math.sin(t * 14) * 0.5, -Math.PI / 2 + Math.sin(t * 17) * 0.22); } uma(el, 'levanta', pe > 0.1, 'ollie'); uma(el, 'fisga', fi > 0.1, 'splash');
    },
    cobrona(el, f, t) {
      const A = ATOS.cobrona, tr = entra(f, ...A.treme), fora = entra(f, ...A.sai) * (1 - entra(f, ...A.volta)), sacode = tr * (1 - fora) * (f > 40 ? 1 : 0); el.terra.scale.set(0.2 + 0.8 * tr, 0.05 + tr * (0.95 + 0.12 * Math.sin(t * 40) * sacode), 0.2 + 0.8 * tr); el.terra.visible = tr > 0.01; el.terra.position.x = Math.sin(t * 53) * 0.04 * sacode;
      el.rabo.visible = fora > 0.002; if (el.rabo.visible) moverCobra(el.rabo.geometry, t, fora); const p = entra(f, 132, 102); // torrões saltam quando ela rompe o chão e ficam em volta
      for (let i = 0; i < el.torroes.count; i++) { const a = i / 18 * 6.283, r = 1.3 + p * (0.8 + 1.5 * semente(i + 3)), h = Math.sin(Math.PI * p) * (1.2 + 2.4 * semente(i + 23)); M.compose(V.set(Math.cos(a) * r, 0.08 + h, Math.sin(a) * r), Q.setFromEuler(E.set(p * 7 + i, i, p * 4)), U.setScalar(p > 0 ? 0.6 + semente(i) * 0.9 : 0.001)); el.torroes.setMatrixAt(i, M); } el.torroes.instanceMatrix.needsUpdate = true;
      uma(el, 'tremor', f < 160); uma(el, 'chocalho', fora > 0.35);
    },
    cururu(el, f, t) {
      const g = el.g; g.updateMatrixWorld(true); const canta = Math.floor(t / 3.04) % 2, giro = g.rotation.y; for (const q of el.quem) { V.set(q.x, PALCO, q.z).applyMatrix4(g.matrixWorld); noAlvo(q.p, V.x, V.y, V.z, giro + q.giro, ESCALA_PALCO); q.p.perto = f < 60 ? 0 : 1; }
      for (const q of el.plateia) { V.set(q.x, 0, q.z).applyMatrix4(g.matrixWorld); noAlvo(q.p, V.x, chao(V.x, V.z), V.z, giro + q.giro, 1.1); }
      const v = VIOLEIROS[canta]; for (let i = 0; i < el.notas.count; i++) { const k = (t * 0.42 + i / 8) % 1, lado = Math.sin(i * 2.4 + t * 1.5) * 0.35; M.compose(V.set(v.x + lado + (i % 2 ? 0.3 : -0.3) * k, PALCO + 1.75 + k * 2.1, v.z + 0.35), Q.setFromEuler(E.set(0, 0, Math.sin(t * 3 + i) * 0.3)), U.setScalar(1.15 * Math.sin(Math.PI * k) + 0.001)); el.notas.setMatrixAt(i, M); } el.notas.instanceMatrix.needsUpdate = true;
      const vol = f > 0 ? entra(f, ...ATOS.cururu.toca) : Math.max(0, 1 + f / 40); if (vol > 0.01) { som = true; viola(vol, canta); } else calar();
    },
    peixe(el, f, t) {
      const A = ATOS.peixe, sobe = Math.max(0, Math.min(1, (A.sobe[0] - f) / (A.sobe[0] - A.sobe[1]))), cai = Math.max(0, Math.min(1, (A.cai[0] - f) / (A.cai[0] - A.cai[1]))), p = cai > 0 ? 1 - cai * cai : 1 - (1 - sobe) ** 2, parado = sobe >= 1 && cai <= 0 ? 1 : 0, baixo = el.agua - 3.4, alto = 5.1;
      el.px.visible = p > 0.02; el.px.position.set(0, baixo + (alto - baixo) * p + 0.12 * Math.sin(t * 2.2) * parado, 0); el.px.rotation.set(0, -0.12 + 0.05 * Math.sin(t * 1.4), 0); const k = el.px.children[0]; k.rotation.z = -(0.42 + 0.5 * (1 - p) * (cai > 0 ? -1.6 : 1)); el.cauda.rotation.y = Math.sin(t * (parado ? 5 : 17)) * 0.55; el.placa.rotation.z = 0.05 * Math.sin(t * 2.7); el.placa.visible = p > 0.3;
      // as gotas sobem com ele e param no ar junto
      for (let i = 0; i < el.gotas.count; i++) { const a = semente(i) * 6.283, r = 0.6 + 2.8 * semente(i + 50), h = el.agua - 0.4 + (alto * 0.95 - el.agua) * (0.25 + 0.75 * semente(i + 100)) * p; M.compose(V.set(1.2 + Math.cos(a) * r * (0.5 + 0.7 * p), h + 0.06 * Math.sin(t * 3 + i) * parado, Math.sin(a) * r * 0.8), Q.identity(), U.setScalar(p > 0.03 ? 0.6 + semente(i + 9) * 1.1 : 0.001)); el.gotas.setMatrixAt(i, M); } el.gotas.instanceMatrix.needsUpdate = true;
      uma(el, 'splash', sobe > 0.05); uma(el, 'freada', sobe >= 1); uma(el, 'splash2', cai > 0.8, 'splash');
    }
  };
  const SOME = { chamine: 60, noiva: -10, boneco: -12, cobrona: -12, cururu: -45, peixe: -12 }; // m que faltam quando já não se vê mais
  let fixo = null; // só para as fotos de conferência: { noiva: 70 } prende a surpresa nesse ponto da animação
  function atualizar(t, faltaDe) {
    if (!els || !raiz) return; const e = estado(); let toca = false;
    for (const el of Object.values(els)) {
      if (!el.g) continue; const f = fixo?.[el.k] ?? faltaDe(el.ss, e.s), ver = f < el.c.ver && f > SOME[el.k]; if (el.g.visible !== ver) { el.g.visible = ver; if (!ver) el.sons = {}; } if (!ver) continue; if (el.k === 'cururu') toca = true;
      ANIMA[el.k](el, f, t); if (f < el.c.antes) { el.visto = true; if (!el.dito && avisoLivre()) { el.dito = true; aviso(el.c.recado(ritmo()), '', 3000); } }
    }
    if (!toca) calar();
  }
  function zerar() { calar(); if (els) for (const el of Object.values(els)) { el.dito = el.visto = false; el.sons = {}; if (el.g) el.g.visible = false; } }
  return { definir, janelas, montar, limpar, atualizar, zerar, calar, fixar: (o) => { fixo = o; }, els: () => els, info: () => els && Object.fromEntries(Object.values(els).map((el) => [el.k, { s: el.ss.map(Math.round), visivel: !!el.g?.visible, visto: el.visto, dito: el.dito }])) };
}
