// Caravela Anunciação, como está hoje na beira da lagoa: casco vermelho escorado num deque, proa em caracol com o olho pintado,
// castelo de popa com a faixa trançada verde e branca, três mastros brancos com as vergas inclinadas, velas creme com a cruz, escada
// dupla de ferro do lado do trilho. Dá para subir: pisoCaravela devolve a altura do convés e dos degraus. Lado +z = lagoa, −z = trilho.
import * as THREE from 'three';
import { vestir, CAM } from './mundo.js';
import { V, caixa, barra, tubo, malhaDe, juntar, pinta, matDuplo } from './pecas.js';

const L = 27, B = 7.6, QUILHA = 1.4, EX = 1.08, EY = 0.92; // comprimento, largura e altura da quilha sobre o deque (m)
const suave = THREE.MathUtils.smoothstep, mix = THREE.MathUtils.lerp;
const VERM = 0xb81c28, VERME = 0x8c1420, BRANCO = 0xf4f0e8, MADEIRA = 0x9a6a44, FERRO = 0x5a5d60, VERDE = 0x2b8a50, GRADE = 0x5e2a26;

// borda do casco (y) ao longo de t (0 = proa, 1 = popa): baixa no meio, sobe na proa e dá um salto no castelo de popa
const TP = 0.385, TA = 0.65; // onde termina o castelo de proa e onde começa o de popa
const borda = (t) => 8.5 + 1.35 * (1 - suave(t, 0, 0.32)) - 1.15 * suave(t, TP - 0.004, TP + 0.06) + 2.2 * suave(t, TA - 0.075, TA) + 0.95 * suave(t, 0.70, 1);
export const convesEm = (t) => (t < TP + 0.009 ? borda(Math.min(t, TP)) - 0.12 : t < TA - 0.009 ? 6.85 : borda(Math.max(t, TA)) - 0.12);
const meia = (t) => B / 2 * Math.pow(Math.sin(Math.PI * Math.min(1, 0.002 + t * 0.64)), 0.62) * (1 - 0.22 * suave(t, 0.62, 1));
export function pontoCasco(t, v, lado) { // v: 0 = quilha, 1 = borda
  const fundo = QUILHA + 3.2 * Math.pow(1 - Math.min(1, t / 0.2), 2.2) + 1.1 * suave(t, 0.86, 1), y = fundo + (borda(t) - fundo) * Math.pow(v, 1.25);
  const k = Math.pow(Math.sin(v * Math.PI / 2), mix(1.15, 0.62, suave(t, 0.02, 0.35))), x = -L / 2 + t * L + (1 - v) ** 1.5 * 4.6 * (1 - suave(t, 0, 0.3)) - (1 - v) ** 1.4 * 1.6 * suave(t, 0.85, 1);
  return V(x, y, lado * Math.max(0.02, meia(t) * k));
}

// pintura do costado: x = t (proa à esquerda); a altura é medida de uma linha lisa que sobe para a popa, e não da borda, para as listras
// brancas correrem inteiras por baixo dos degraus do casco (como na foto)
const linhaBase = (t) => 8.5 + 1.35 * (1 - suave(t, 0, 0.32)) + 2.3 * suave(t, 0.40, 1.02), ALT = 10.5, naChapa = (t, y) => (linhaBase(t) - y + 1.6) / ALT;
function pintura() {
  const W = 2048, H = 1024, c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'), Y = (t, y) => naChapa(t, y) * H, D = (d) => (d + 1.6) / ALT * H;
  const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#c4202c'); gr.addColorStop(0.6, '#b81b27'); gr.addColorStop(1, '#8f1420'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
  for (let y = 0; y < H; y += 24) { g.fillStyle = `rgba(60,5,12,${0.22 + (y * 7 % 5) * 0.03})`; g.fillRect(0, y, W, 2.2); g.fillStyle = 'rgba(255,150,150,.07)'; g.fillRect(0, y + 3, W, 3); }
  for (let i = 0; i < 260; i++) { const x = (i * 397) % W, y = Math.floor((i * 53) % 42) * 24; g.fillStyle = 'rgba(50,4,10,.35)'; g.fillRect(x, y, 2, 24); }
  for (let i = 0; i < 90; i++) { g.fillStyle = `rgba(${i % 2 ? '255,190,180' : '40,0,8'},.05)`; g.fillRect((i * 263) % W, (i * 137) % H, 60 + (i * 31) % 160, 14 + (i * 17) % 40); }
  for (const d of [1.45, 2.75, 3.4, 4.1]) { g.fillStyle = '#f4f0e8'; g.fillRect(0, D(d), W, 9); }
  const janela = (t, y, s = 1) => { const x = t * W, yy = Y(t, y), arco = (a, b, c, cor) => { g.fillStyle = cor; g.beginPath(); g.moveTo(x - a * s, yy + c * s); g.lineTo(x - a * s, yy - b * 0.3 * s); g.ellipse(x, yy - b * 0.3 * s, a * s, b * 0.7 * s, 0, Math.PI, 0); g.lineTo(x + a * s, yy + c * s); g.fill(); }; arco(23, 46, 38, '#f4f0e8'); arco(14, 32, 29, '#1d1a1c'); };
  for (const t of [0.225, 0.325]) janela(t, linhaBase(t) - 0.85); for (const t of [0.45, 0.55]) janela(t, 6.75, 0.85);
  // castelo de popa: janelinhas sob a grade, faixa verde trançada seguindo a borda, e outra fila de janelas embaixo
  const faixa = (a, b, cor) => { g.fillStyle = cor; g.beginPath(); for (let i = 0; i <= 40; i++) { const t = mix(TA, 1, i / 40); g.lineTo(t * W, Y(t, borda(t) - a)); } for (let i = 40; i >= 0; i--) { const t = mix(TA, 1, i / 40); g.lineTo(t * W, Y(t, borda(t) - b)); } g.closePath(); g.fill(); };
  faixa(0, 0.95, '#b81b27'); faixa(0.95, 2.15, '#2c7a55'); g.strokeStyle = '#f4f0e8'; g.lineWidth = 13; const n = 9, pt = (i, b) => { const t = mix(TA, 1, i / n); return [t * W, Y(t, borda(t) - b)]; }; for (let i = 0; i < n; i++) for (const [a, b] of [[0.95, 2.15], [2.15, 0.95]]) { g.beginPath(); g.moveTo(...pt(i, a)); g.lineTo(...pt(i + 1, b)); g.stroke(); }
  faixa(0.86, 1.0, '#f4f0e8'); faixa(2.1, 2.24, '#f4f0e8'); for (let i = 0; i < 6; i++) { const t = TA + 0.035 + i * 0.056; janela(t, borda(t) - 0.5, 0.6); } for (let i = 0; i < 4; i++) { const t = TA + 0.05 + i * 0.075; janela(t, borda(t) - 2.85, 0.75); }
  g.fillStyle = '#f4f0e8'; g.fillRect(TA * W - 8, Y(TA, borda(TA) + 0.2), 18, 2.5 / ALT * H);
  // olho em losango na proa
  g.save(); g.translate(0.112 * W, D(2.1)); g.fillStyle = '#f7f3ea'; g.beginPath(); g.moveTo(-76, 0); g.quadraticCurveTo(-28, -12, 0, -46); g.quadraticCurveTo(28, -12, 76, 0); g.quadraticCurveTo(28, 12, 0, 46); g.quadraticCurveTo(-28, 12, -76, 0); g.fill(); g.fillStyle = '#17191d'; g.beginPath(); g.ellipse(0, 0, 15, 19, 0, 0, 7); g.fill(); g.restore();
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}

// escada de fora: [x de, x até, altura de, altura até]; o patamar (x 1 a 3,2) encosta no convés do meio
const ZE = -6.35, ZG = -7.9, GRADIL = [-11, 12.5], RAMPA = 0.075, ESC = 1.9;
const LANCES = [[-9.4, -4.9, 0.05, 3.4], [-4.9, -3.7, 3.4, 3.4], [-3.7, 1, 3.4, 7.0], [1, 3.2, 7.0, 7.0], [3.2, 7.9, 7.0, 3.4], [7.9, 9.1, 3.4, 3.4], [9.1, 13.2, 3.4, 0.05]];
// altura do piso da caravela no ponto (x, z) local para quem está na altura y: convés, escadas ou nada (null)
export function pisoCaravela(x, z, y) { const h = pisoDoModelo(x / EX, z, y / EY); return h === null ? null : h * EY; }
function pisoDoModelo(x, z, y) {
  let r = null; const poe = (h) => { if (h <= y + 0.62 && (r === null || h > r)) r = h; }, t = (x + L / 2) / L;
  if (Math.abs(z - ZE) < 0.78) for (const [a, b, ya, yb] of LANCES) if (x >= a && x <= b) poe(mix(ya, yb, (x - a) / (b - a)));
  if (x >= 1 && x <= 3.2 && z > ZE && z < 0) poe(7.0);
  if (t > 0.03 && t < 0.985 && Math.abs(z) < pontoCasco(t, 0.985, 1).z - 0.22) { poe(convesEm(t)); if (Math.abs(Math.abs(z) - ESC) < 0.62) { const a = TA - 0.012, b = TP + 0.012; if (t < a + 0.006 && t > a - RAMPA) poe(mix(6.85, convesEm(TA), Math.min(1, 1 - (a - t) / RAMPA))); if (t > b - 0.006 && t < b + RAMPA) poe(mix(6.85, convesEm(TP), Math.min(1, 1 - (t - b) / RAMPA))); } }
  return r;
}
// corrimão da escada de fora: quem está nela não passa do corrimão e quem está no deque não atravessa por fora. Devolve o z corrigido; zAnt = z do
// passo anterior. Aberto só do lado do convés, no patamar de cima; passar por baixo do lance alto continua valendo
export function corrimao(x, z, zAnt, y) {
  const X = x / EX, l = LANCES.find(([a, b]) => X >= a && X <= b), d = z - ZE; if (!l || Math.abs(d) >= 1.05 || l[0] === 1 && d > 0) return z;
  const h = mix(l[2], l[3], (X - l[0]) / (l[1] - l[0])) * EY; if (y < h - 1.9 || y > h + 1) return z;
  return Math.abs(zAnt - ZE) < 0.75 ? ZE + Math.max(-0.42, Math.min(0.42, d)) : ZE + (zAnt < ZE ? -1.05 : 1.05);
}
export const cruzaGradil = (x, z0, z1) => x / EX > GRADIL[0] && x / EX < GRADIL[1] && (z0 - ZG) * (z1 - ZG) < 0;

// lona creme com as costuras e a cruz vermelha de braços abertos (como nas velas das caravelas antigas)
function panoDaVela() {
  const N = 1024, c = document.createElement('canvas'); c.width = c.height = N; const g = c.getContext('2d'); g.fillStyle = '#dcc594'; g.fillRect(0, 0, N, N); g.save(); g.translate(N / 2, N / 2); g.rotate(0.62); for (let i = 0; i < 90; i++) { const x = (i * 157) % 1500 - 750, y = (i * 311) % 1300 - 650, l = 160 + (i * 73) % 360, w = 7 + (i * 5) % 16; for (const [d, c] of [[0, '100,72,32'], [w, '255,244,210']]) { const q = g.createLinearGradient(x + d, 0, x + d + w, 0); q.addColorStop(0, `rgba(${c},0)`); q.addColorStop(0.5, `rgba(${c},.17)`); q.addColorStop(1, `rgba(${c},0)`); g.fillStyle = q; g.fillRect(x + d, y, w, l); } } g.restore();
  for (let i = 0; i < 420; i++) { g.fillStyle = `rgba(${i % 3 ? '255,246,220' : '120,90,50'},${i % 3 ? 0.05 : 0.025})`; g.fillRect((i * 263) % N, (i * 391) % N, 30 + (i * 31) % 160, 20 + (i * 47) % 200); }
  for (let y = 0; y < N; y += 4) { g.fillStyle = `rgba(110,80,40,${0.02 + (y * 13 % 7) * 0.004})`; g.fillRect(0, y, N, 1); } g.save(); g.translate(N / 2, N / 2); g.rotate(0.18); for (let x = -900; x < 900; x += 70) { g.fillStyle = 'rgba(105,78,42,.42)'; g.fillRect(x, -900, 2.5, 1800); g.fillStyle = 'rgba(255,250,232,.4)'; g.fillRect(x + 3, -900, 5, 1800); } g.restore();
  g.translate(N / 2, N / 2); g.fillStyle = '#b3242b'; for (let k = 0; k < 4; k++) { g.beginPath(); g.moveTo(-13, 0); g.quadraticCurveTo(-18, -44, -46, -82); g.lineTo(46, -82); g.quadraticCurveTo(18, -44, 13, 0); g.fill(); g.rotate(Math.PI / 2); } g.fillRect(-13, -13, 26, 26);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return new THREE.MeshStandardMaterial({ map: t, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: 0.1, roughness: 0.95, side: THREE.DoubleSide });
}

export function criarCaravela() {
  const grupo = new THREE.Group(); grupo.name = 'caravela'; grupo.scale.set(EX, EY, 1); // proporção medida na foto de lado: mais comprida e baixa
  const P = [];
  const mapa = pintura(), casco = new THREE.MeshStandardMaterial({ map: mapa, roughness: 0.5, side: THREE.DoubleSide });
  for (const lado of [-1, 1]) {
    const g = malhaDe((u, v) => pontoCasco(u, v, lado), 160, 22), uv = g.attributes.uv; if (lado > 0) { const i = g.index.array; for (let k = 0; k < i.length; k += 3) [i[k], i[k + 1]] = [i[k + 1], i[k]]; g.computeVertexNormals(); }
    for (let i = 0; i < uv.count; i++) uv.setY(i, 1 - naChapa(uv.getX(i), g.attributes.position.getY(i)));
    const m = new THREE.Mesh(g, casco); m.castShadow = m.receiveShadow = true; grupo.add(m);
  }
  // espelho de popa, convés (três níveis) e forro por dentro
  P.push(pinta(malhaDe((u, v) => pontoCasco(1, v, mix(-1, 1, u)).setZ(mix(-1, 1, u) * pontoCasco(1, v, 1).z), 6, 12), VERM));
  const conves = (t0, t1, cor, k = 0.985) => pinta(malhaDe((u, v) => { const t = mix(t0, t1, u), q = pontoCasco(t, 0.985, 1); return V(-L / 2 + t * L, convesEm(t), mix(q.z * k, -q.z * k, v)); }, 16, 4), cor), TB = [];
  TB.push(conves(0.02, TP + 0.0085, MADEIRA), conves(TP + 0.018, TA - 0.018, MADEIRA), conves(TA - 0.0085, 0.997, MADEIRA));
  const parede = (t, y0, y1) => { const xx = -L / 2 + t * L, z = pontoCasco(t < 0.5 ? TP + 0.02 : TA - 0.02, 0.97, 1).z, d = t < 0.5 ? 0.05 : -0.05; P.push(caixa(0.12, y1 - y0, z * 2, [xx, (y0 + y1) / 2, 0], VERDE), caixa(0.16, 0.14, z * 2, [xx + d, y1 - 0.05, 0], BRANCO)); for (const l of [-1, 1]) P.push(caixa(0.2, y1 - y0, 0.16, [xx + d, (y0 + y1) / 2, l * (z - 0.1)], BRANCO)); P.push(caixa(0.18, (y1 - y0) * 0.8, 1.1, [xx + d * 1.4, y0 + (y1 - y0) * 0.4, 0], 0x4a2a1e)); };
  parede(TP + 0.012, 6.85, convesEm(TP)); parede(TA - 0.012, 6.85, convesEm(TA));
  // verdugos (réguas do costado) e quilha
  for (const [v, r, cor] of [[0.997, 0.1, BRANCO]]) for (const lado of [-1, 1]) P.push(tubo(Array.from({ length: 90 }, (_, i) => { const q = pontoCasco(0.004 + i / 89 * 0.995, v, lado); q.z += lado * 0.03; return q; }), r, cor));
  P.push(tubo(Array.from({ length: 16 }, (_, i) => pontoCasco(i / 15, 0, 1).setZ(0)), 0.2, VERME), tubo(Array.from({ length: 12 }, (_, i) => { const q = pontoCasco(0, i / 11, 1); return V(q.x - 0.05, q.y, 0); }), 0.2, VERME));
  // caracol da proa
  const topo = pontoCasco(0, 1, 1).setZ(0), esp = [[0, -0.2], [-0.32, 0.7], [-0.36, 1.5], [-0.05, 2.25], [0.55, 2.7], [1.2, 2.62], [1.62, 2.15], [1.55, 1.62], [1.1, 1.38], [0.72, 1.62], [0.78, 1.98], [1.08, 2.02]].map(([a, b]) => V(topo.x + a, topo.y + b, 0));
  { const g = tubo(esp, 0.26, VERM, 8), q = g.attributes.position; for (let i = 0; i < q.count; i++) q.setZ(i, q.getZ(i) * 1.35); P.push(g); for (const z of [-0.36, 0.36]) P.push(tubo(esp.slice(3).map((o) => V(o.x, o.y, z)), 0.07, BRANCO)); }
  // leme
  P.push(caixa(1.5, 6.6, 0.28, [L / 2 - 0.15, 5.2, 0], 0x2c6e58), barra(V(L / 2 - 1.5, borda(1) + 0.7, 0), V(L / 2 + 4.6, borda(1) + 1.1, 0), 0.15, BRANCO, 0.09, 8));
  // guarda-corpo de madeira
  for (const lado of [-1, 1]) for (const [a, b, h] of [[0.012, TP, 1.05], [TA, 0.995, 1.05]]) {
    const n = Math.round((b - a) * L / 0.3), q = (t, y) => { const w = pontoCasco(t, 1, lado); return V(w.x, w.y + y, w.z * 0.985); };
    for (let i = 0; i <= n; i++) { const t = mix(a, b, i / n); P.push(barra(q(t, 0), q(t, h), i % 5 ? 0.02 : 0.05, GRADE, i % 5 ? 0.02 : 0.05, 4)); }
    P.push(tubo(Array.from({ length: 14 }, (_, i) => q(mix(a, b, i / 13), h)), 0.075, GRADE), tubo(Array.from({ length: 14 }, (_, i) => q(mix(a, b, i / 13), 0.12)), 0.035, GRADE));
  }
  { const zt = pontoCasco(0.995, 1, 1).z, y = borda(1); for (let i = 0; i <= 12; i++) P.push(barra(V(L / 2 - 0.15, y, mix(-zt, zt, i / 12)), V(L / 2 - 0.15, y + 1.05, mix(-zt, zt, i / 12)), 0.045, 0x7a3a2c, 0.045, 4)); P.push(barra(V(L / 2 - 0.15, y + 1.05, -zt), V(L / 2 - 0.15, y + 1.05, zt), 0.075, GRADE)); }
  // escadas do convés do meio para os dois castelos, e as grades na beira de cada castelo (com vão na escada)
  for (const z of [-ESC, ESC]) for (const [a, b, y1] of [[TA - 0.012 - RAMPA, TA - 0.012, convesEm(TA)], [TP + 0.012 + RAMPA, TP + 0.012, convesEm(TP)]]) { const n = 8; for (let i = 0; i < n; i++) TB.push(caixa(0.3, 0.07, 1.1, [-L / 2 + mix(a, b, (i + 0.5) / n) * L, mix(6.85, y1, (i + 1) / n), z], 0x8a5638)); for (const l of [-0.58, 0.58]) P.push(barra(V(-L / 2 + a * L, 6.9, z + l), V(-L / 2 + b * L, y1 + 0.05, z + l), 0.07, GRADE), barra(V(-L / 2 + a * L, 7.8, z + l), V(-L / 2 + b * L, y1 + 0.95, z + l), 0.05, GRADE), barra(V(-L / 2 + a * L, 6.85, z + l), V(-L / 2 + a * L, 7.8, z + l), 0.05, GRADE)); }
  for (const t of [TP - 0.004, TA + 0.004]) { const xx = -L / 2 + t * L, y = convesEm(t), z = pontoCasco(t, 0.99, 1).z, gr = (a, b) => { P.push(barra(V(xx, y + 1.1, a), V(xx, y + 1.1, b), 0.06, GRADE)); for (let w = a; w <= b; w += 0.28) P.push(barra(V(xx, y, w), V(xx, y + 1.1, w), 0.022, GRADE, 0.022, 4)); }; gr(-z, -ESC - 0.6); gr(-ESC + 0.6, ESC - 0.6); gr(ESC + 0.6, z); }
  // mastros: grande, do meio e mezena, com verga inclinada, cesto, cruz e cabos
  const cabos = [], x = (t) => -L / 2 + t * L;
  const MASTROS = [[0.33, 20.5, 0.25, [-4.9, 1.5], [5.0, 24.6], [8.0, 2.3], [1.9, 11.4]], [0.62, 16, 0.2, [-4.6, 3.4], [4.9, 21.0], [6.7, 4.2], [2.0, 10.6]], [0.875, 10.8, 0.15, [-2.6, 1.7], [4.0, 12.6], [3.9, 1.9], [1.5, 6.0]]], pano = panoDaVela();
  for (const [t, alt, sob, da, de, cl, cz] of MASTROS) {
    const y0 = convesEm(t), pt = ([a, b], z = 0.4) => V(x(t) + a, y0 + b, z), base = V(x(t), y0 - 0.2, 0), top = V(x(t), y0 + alt, 0), A = pt(da), D = pt(de); P.push(barra(base, top, sob, BRANCO, sob * 0.55, 12), barra(A, D, sob * 0.62, BRANCO, sob * 0.36, 9));
    P.push(barra(V(x(t), y0 + alt - 0.05, 0), V(x(t), y0 + alt + 1.0, 0), 0.035, 0x9a2a2a), barra(V(x(t) - 0.32, y0 + alt + 0.62, 0), V(x(t) + 0.32, y0 + alt + 0.62, 0), 0.035, 0x9a2a2a));
    // vela latina: presa na verga, ponta solta puxada para a popa, com a barriga do vento
    const S = 13, g = malhaDe((u, v) => { const a = A.clone().lerp(D, 0.07 + u * 0.9), q = a.lerp(pt(cl, 0.55), v), bar = Math.sin(Math.PI * Math.min(1, u * 0.92 + 0.04)) * Math.sin(Math.PI * Math.min(1, v * 0.85 + 0.02)); q.z += bar * (1.5 + alt * 0.035) + 0.05; q.y -= Math.sin(Math.PI * v) * 0.35 * (1 - u); return q; }, 22, 16), uv = g.attributes.uv, po = g.attributes.position;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, (po.getX(i) - x(t) - cz[0]) / S + 0.5, (po.getY(i) - y0 - cz[1]) / S + 0.5); const vela = new THREE.Mesh(g, pano); vela.castShadow = vela.receiveShadow = true; grupo.add(vela);
    for (const lado of [-1, 1]) for (const dt of [-0.05, -0.02, 0.01, 0.04, 0.07]) { const q = pontoCasco(Math.min(0.99, t + dt), 1, lado); cabos.push(q, V(x(t), y0 + alt * 0.86, 0)); }
    cabos.push(top, D, top, A, pt(cl, 0.55), V(x(Math.min(0.99, t + 0.33)), y0 + 0.9, 0.6));
  }
  cabos.push(V(topo.x + 0.4, topo.y + 0.6, 0), V(x(0.33), 28.4, 0), V(x(0.33), 28.4, 0), V(x(0.62), 22.4, 0), V(x(0.62), 22.4, 0), V(x(0.875), 21, 0), V(x(0.875), 21, 0), V(L / 2 + 4.6, borda(1) + 1.1, 0));
  const fios = new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(cabos), new THREE.LineBasicMaterial({ color: 0x4d4a44, transparent: true, opacity: 0.7 })); grupo.add(fios);
  // escoras redondas com sapata no costado e pilares de aço sob a quilha
  for (const t of [0.24, 0.37, 0.5, 0.63, 0.78]) for (const lado of [-1, 1]) { const q = pontoCasco(t, 0.6, lado); if (lado < 0 && t > 0.45 && t < 0.7) continue; P.push(barra(V(q.x + 0.5, 0, q.z + lado * 1.25), V(q.x, q.y, q.z + lado * 0.28), 0.17, 0x7d7c78, 0.17, 12), caixa(0.55, 0.3, 0.5, [q.x, q.y + 0.08, q.z + lado * 0.2], 0x77767a), caixa(0.6, 0.08, 0.6, [q.x + 0.5, 0.04, q.z + lado * 1.25], 0x6a6c6e)); }
  for (const t of [0.14, 0.28, 0.42, 0.56, 0.70, 0.84]) { const q = pontoCasco(t, 0, 1); for (const z of [-0.55, 0.55]) P.push(caixa(0.4, q.y + 0.35, 0.3, [q.x, (q.y + 0.35) / 2, z], FERRO)); }
  // escada dupla de ferro no lado do trilho: patamar na altura do convés, um lance para cada ponta
  for (const [xa, xb, ya, yb] of LANCES) {
    const plano = ya === yb, n = plano ? 1 : Math.round(Math.abs(yb - ya) / 0.19), z0 = ZE - 0.75, z1 = xa === 1 ? -pontoCasco(0.53, 0.97, 1).z + 0.3 : ZE + 0.75;
    if (plano) P.push(caixa(Math.abs(xb - xa), 0.07, z1 - z0, [(xa + xb) / 2, ya - 0.03, (z0 + z1) / 2], 0x55585b)); else for (let i = 0; i < n; i++) P.push(caixa(0.3, 0.05, 1.45, [mix(xa, xb, (i + 0.5) / n), mix(ya, yb, (i + 1) / n) - 0.03, ZE], 0x5f6265));
    for (const z of [ZE - 0.75, ZE + 0.75]) { if (z > ZE && xa === 1) continue; const a = V(xa, ya, z), b = V(xb, yb, z), m = Math.max(2, Math.round(Math.abs(xb - xa) / 0.24)); if (!plano) P.push(barra(a.clone().add(V(0, -0.12, 0)), b.clone().add(V(0, -0.12, 0)), 0.11, 0x3d4043, 0.11, 4)); for (const [h, r] of [[1.05, 0.05], [0.15, 0.03]]) P.push(barra(a.clone().add(V(0, h, 0)), b.clone().add(V(0, h, 0)), r, 0x3d4043)); for (let i = 0; i <= m; i++) { const o = a.clone().lerp(b, i / m); P.push(barra(o, o.clone().add(V(0, 1.05, 0)), i % 5 ? 0.014 : 0.04, 0x3d4043, i % 5 ? 0.014 : 0.04, 4)); } }
    for (const xx of plano ? [xa + 0.1, xb - 0.1] : []) for (const z of [ZE - 0.7, ZE + 0.7]) P.push(barra(V(xx, 0, z), V(xx, ya, z), 0.08, 0x3d4043));
  }
  P.push(caixa(1.4, 0.3, 0.5, [1.9, 6.85, -pontoCasco(0.57, 0.97, 1).z], 0x55585b));
  // gradil baixo entre a escada e o trilho
  for (let i = 0; i < 9; i++) { const a = GRADIL[0] + i * (GRADIL[1] - GRADIL[0]) / 9, b = a + (GRADIL[1] - GRADIL[0]) / 9; P.push(caixa(0.12, 1.2, 0.12, [a, 0.6, ZG], 0x34373a), caixa(b - a, 0.07, 0.07, [(a + b) / 2, 1.12, ZG], 0x34373a), caixa(b - a, 0.07, 0.07, [(a + b) / 2, 0.16, ZG], 0x34373a)); for (let k = 1; k < 11; k++) P.push(caixa(0.045, 0.95, 0.03, [mix(a, b, k / 11), 0.64, ZG], 0x34373a)); }
  // refletores na proa, abaixo da borda
  for (const d of [0, 0.5]) { const o = pontoCasco(0.2, 0.93, 1); P.push(caixa(0.3, 0.3, 0.42, [o.x + d, o.y, o.z + 0.3], 0x2d2f31)); }
  grupo.add(juntar(P, matDuplo), juntar(TB, vestir(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9, side: THREE.DoubleSide }), CAM.tabua, 1.6, { forca: 0.8 }))); return grupo;
}
export const CARAVELA_L = L * EX, CARAVELA_B = B;
