// Pontos turísticos da imagem oficial da Corrida da Virada, desenhados por código sobre o contorno real de cada prédio
// (src/cidade/marcosDados.js, © colaboradores do OpenStreetMap). Só com a cidade nova ligada. O Theatro Municipal tem modelo próprio.
// Cada um é UMA malha com o material da cidade; a luz de fachada vem do vértice (aLuz), sem nenhuma luz nova na cena.
// Nada aqui é obstáculo: não entra em percurso, colisão nem penalidade. Sem logotipos nem nomes de marca.
import * as THREE from 'three';
import { CONTORNOS } from './marcosDados.js';
import { DEGRAU } from './praca.js';
import { avenidaDoMasp, nivelDoMasp, vizinhosDoMasp, ARVORES_DO_MASP, ALTURA_DO_CHAO, AREA as AREA_DO_MASP } from './avenidaMasp.js';

// camadas do material da cidade (src/cidade/materiais.js)
const LAJE = 7, PAREDE = 8, PEDRA = 9, FAIXA = 10, GRANITO = 11, METAL = 12, VIDRO = 13;
const sorteador = (a) => () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const cores = new Map(), rgb = (h) => { if (Array.isArray(h)) return h; if (!cores.has(h)) { const c = new THREE.Color(h); cores.set(h, [c.r, c.g, c.b]); } return cores.get(h); };
const vezes = (c, k) => rgb(c).map((v) => v * k);
const QUENTE = [1, 0.74, 0.42], BRANCA = [1, 0.93, 0.8], ACESA = '#ffdca0', APAGADA = '#2a323c';
const brilho = (k) => BRANCA.map((v) => v * k);
// luz de baixo para cima (refletores no pé da parede): forte embaixo, some no alto
const refletor = (cor, forca, y0, y1, fim = 0.25) => (y) => { const t = Math.min(1, Math.max(0, (y - y0) / (y1 - y0))); return cor.map((v) => v * forca * (1 - (1 - fim) * t)); };

class Malha {
  constructor() { this.p = []; this.n = []; this.c = []; this.t = []; this.k = []; this.l = []; this.i = []; }
  vert(q, n, cor, uv, cam, luz) { this.p.push(...q); this.n.push(...n); this.c.push(...cor); this.t.push(...uv); this.k.push(cam); this.l.push(...(luz ? (typeof luz === 'function' ? luz(q[1], q) : luz) : [0, 0, 0]), 0); return this.k.length - 1; }
  // a, b, c, d no sentido anti-horário visto de fora
  quad(a, b, c, d, cor, cam = PAREDE, luz = null) {
    const s = (u, v) => [v[0] - u[0], v[1] - u[1], v[2] - u[2]], e = s(a, b), f = s(a, d), g = s(a, c), n = [e[1] * g[2] - e[2] * g[1], e[2] * g[0] - e[0] * g[2], e[0] * g[1] - e[1] * g[0]], m = Math.hypot(...n) || 1, N = n.map((v) => v / m);
    const L = Math.hypot(...e), H = Math.hypot(...f), u0 = Math.abs(N[1]) > 0.7 ? a[0] : 0, C = rgb(cor);
    const k = this.vert(a, N, C, [u0, a[1]], cam, luz); this.vert(b, N, C, [u0 + L, b[1]], cam, luz); this.vert(c, N, C, [u0 + L, a[1] + H], cam, luz); this.vert(d, N, C, [u0, a[1] + H], cam, luz);
    this.i.push(k, k + 1, k + 2, k, k + 2, k + 3);
  }
  // polígono plano deitado (telhado ou piso), pts [[x, z], ...]
  tampa(pts, y, cor, cam = LAJE, luz = null, baixo = false) {
    const v = pts.map(([x, z]) => new THREE.Vector2(x, z)), k = pts.map(([x, z]) => this.vert([x, y, z], [0, baixo ? -1 : 1, 0], rgb(cor), [x, z], cam, luz));
    for (const [a, b, c] of THREE.ShapeUtils.triangulateShape(v, [])) { const s = (v[b].x - v[a].x) * (v[c].y - v[a].y) - (v[b].y - v[a].y) * (v[c].x - v[a].x); if ((s < 0) !== baixo) this.i.push(k[a], k[b], k[c]); else this.i.push(k[a], k[c], k[b]); }
  }
  geometria() {
    const g = new THREE.BufferGeometry(), f = (a, n) => new THREE.BufferAttribute(new Float32Array(a), n), u8 = (a, n, s = 255) => new THREE.BufferAttribute(new Uint8Array(a.map((v) => Math.min(255, Math.max(0, Math.round(v * s))))), n, true);
    g.setAttribute('position', f(this.p, 3)); g.setAttribute('normal', new THREE.BufferAttribute(new Int8Array(this.n.map((v) => Math.round(v * 127))), 3, true)); g.setAttribute('color', f(this.c, 3));
    g.setAttribute('aUv', f(this.t.map((v) => v * 100), 2)); g.setAttribute('aCamada', new THREE.BufferAttribute(new Uint8Array(this.k), 1)); g.setAttribute('aLuz', u8(this.l, 4, 127.5));
    g.setIndex(this.k.length > 65535 ? new THREE.BufferAttribute(new Uint32Array(this.i), 1) : new THREE.BufferAttribute(new Uint16Array(this.i), 1)); g.computeBoundingSphere(); return g;
  }
}

// plano de uma fachada: o (x, z) é o pé da esquerda de quem olha de fora, u vai para a direita dele e v vem para a rua
export class Fachada {
  constructor(m, a, b) { this.m = m; this.o = a; this.L = Math.hypot(b[0] - a[0], b[1] - a[1]); this.u = [(b[0] - a[0]) / this.L, (b[1] - a[1]) / this.L]; this.v = [-this.u[1], this.u[0]]; }
  pt(u, y, v) { return [this.o[0] + this.u[0] * u + this.v[0] * v, y, this.o[1] + this.u[1] * u + this.v[1] * v]; }
  ret(u0, u1, y0, y1, v, cor, cam, luz) { this.m.quad(this.pt(u0, y0, v), this.pt(u1, y0, v), this.pt(u1, y1, v), this.pt(u0, y1, v), cor, cam, luz); }
  // faces: f frente, e esquerda, d direita, t topo, b baixo, r trás
  caixa(u0, u1, y0, y1, v0, v1, cor, cam, luz, faces = 'fedtb') {
    const q = (a, b, c, d) => this.m.quad(this.pt(...a), this.pt(...b), this.pt(...c), this.pt(...d), cor, cam, luz);
    if (faces.includes('f')) q([u0, y0, v1], [u1, y0, v1], [u1, y1, v1], [u0, y1, v1]);
    if (faces.includes('r')) q([u1, y0, v0], [u0, y0, v0], [u0, y1, v0], [u1, y1, v0]);
    if (faces.includes('e')) q([u0, y0, v0], [u0, y0, v1], [u0, y1, v1], [u0, y1, v0]);
    if (faces.includes('d')) q([u1, y0, v1], [u1, y0, v0], [u1, y1, v0], [u1, y1, v1]);
    if (faces.includes('t')) q([u0, y1, v1], [u1, y1, v1], [u1, y1, v0], [u0, y1, v0]);
    if (faces.includes('b')) q([u0, y0, v0], [u1, y0, v0], [u1, y0, v1], [u0, y0, v1]);
  }
  // janela: vidro aceso (mais forte embaixo) ou apagado, com caixilhos em nx × ny
  janela(u0, u1, y0, y1, v, acesa, nx = 2, ny = 3, k = 1) {
    this.ret(u0, u1, y0, y1, v, acesa ? '#ffd9a0' : '#1d2630', PAREDE, acesa ? (y) => { const t = (y - y0) / (y1 - y0); return [1.45, 1.05, 0.55].map((c) => c * k * (1 - 0.45 * t)); } : [0.06, 0.08, 0.12]);
    for (let i = 1; i < nx; i++) { const u = u0 + (u1 - u0) * i / nx; this.ret(u - 0.045, u + 0.045, y0, y1, v + 0.04, '#2c2018', PAREDE); } for (let j = 1; j < ny; j++) { const y = y0 + (y1 - y0) * j / ny; this.ret(u0, u1, y - 0.04, y + 0.04, v + 0.04, '#2c2018', PAREDE); }
  }
  // meia-lua cheia (vidro) e arco com espessura (moldura) em volta dela
  meiaLua(c, r, y, v, cor, cam, luz, n = 12) { for (let i = 0; i < n; i++) { const a = Math.PI * i / n, b = Math.PI * (i + 1) / n; this.m.quad(this.pt(c, y, v), this.pt(c + r * Math.cos(a), y + r * Math.sin(a), v), this.pt(c + r * Math.cos(b), y + r * Math.sin(b), v), this.pt(c, y, v), cor, cam, luz); } }
  arco(c, r, e, y, v0, v1, cor, cam, luz, n = 12, de = 0, ate = Math.PI) {
    for (let i = 0; i < n; i++) {
      const a = de + (ate - de) * i / n, b = de + (ate - de) * (i + 1) / n, p = (t, R, v) => this.pt(c + R * Math.cos(t), y + R * Math.sin(t), v);
      this.m.quad(p(a, r, v1), p(a, r + e, v1), p(b, r + e, v1), p(b, r, v1), cor, cam, luz); this.m.quad(p(a, r + e, v1), p(a, r + e, v0), p(b, r + e, v0), p(b, r + e, v1), cor, cam, luz); this.m.quad(p(a, r, v0), p(a, r, v1), p(b, r, v1), p(b, r, v0), cor, cam, luz);
    }
  }
}
// paredes do contorno, uma fachada por lado (os contornos vêm com o lado de dentro à esquerda: percorridos ao contrário)
const lados = (m, p) => { const q = [...p].reverse(); return q.map((a, i) => new Fachada(m, a, q[(i + 1) % q.length])).filter((f) => f.L > 0.05); };
function prisma(m, p, y0, y1, cor, cam, luz, topo = '#5b5a56') { for (const f of lados(m, p)) f.ret(0, f.L, y0, y1, 0, cor, cam, luz); if (topo) m.tampa(p, y1, topo); }
// retângulo girado: centro, eixo (ux, uz), largura no eixo e profundidade → contorno no mesmo sentido dos dados
const giro = ([cx, cz], [ux, uz], w, d) => [[-w / 2, -d / 2], [w / 2, -d / 2], [w / 2, d / 2], [-w / 2, d / 2]].map(([a, b]) => [cx + ux * a - uz * b, cz + uz * a + ux * b]);

// ─── MASP: caixa de vidro suspensa a 8,4 m, vão livre de 70 m, quatro pilares e duas vigas vermelhas ───
function masp(m) {
  const eixo = [0.7212, 0.6927], W = 71.35, D = 30, box = giro([0, 0], eixo, W, D), r = sorteador(7), VERMELHO = '#d2382c', CONC = '#a9a59c';
  prisma(m, giro([0, 0], eixo, 86, 40), -14, 0, '#6f6b64', GRANITO, null, null); m.tampa(giro([0, 0], eixo, 86, 40), 0, '#8f8b84', GRANITO, (y, q) => { const u = q[0] * eixo[0] + q[2] * eixo[1]; return BRANCA.map((v) => v * (Math.abs(u) < 40 ? 0.3 : 0.1)); });
  for (const f of lados(m, box)) {
    const L = f.L, n = Math.round(L / 2.55), a = L / n, lum = refletor(BRANCA, 0.5, 8.4, 22);
    for (const [y0, y1] of [[8.4, 9.3], [14.7, 15.5], [21.2, 22]]) f.caixa(-0.25, L + 0.25, y0, y1, 0, 0.25, CONC, PAREDE, lum, 'ftb');
    for (const [y0, y1, k] of [[9.3, 14.7, 0.75], [15.5, 21.2, 1]]) for (let i = 0; i < n; i++) { const b = k * (0.62 + 0.5 * r()); f.ret(i * a, (i + 1) * a, y0, y1, 0, i % 5 === 3 ? '#d9c8a4' : '#c3cfd2', PAREDE, (y) => BRANCA.map((v) => v * b * (0.55 + 0.45 * (y - y0) / (y1 - y0)))); }
    for (let i = 0; i <= n; i++) f.caixa(i * a - 0.07, i * a + 0.07, 9.3, 21.2, 0, 0.16, '#23262a', METAL, null, 'fed');
  }
  m.tampa(box, 8.4, '#97938a', PAREDE, BRANCA.map((v) => v * 0.55), true); m.tampa(box, 22, '#77756f');
  const [p0, p1] = [box[3], box[2]], F = new Fachada(m, p0, p1), luz = refletor([0.62, 0.8, 0.8], 1, 0, 25, 0.6); // frente para a avenida
  for (const v of [-D / 2 + 9, -D / 2 - 9]) {
    for (const u of [-3.35, W + 0.35]) F.caixa(u, u + 3, 0, 24.75, v - 1.4, v + 1.4, VERMELHO, PAREDE, luz, 'fredt');
    F.caixa(-0.35, W + 0.35, 22, 24.75, v - 1.4, v + 1.4, VERMELHO, PAREDE, refletor([0.55, 0.75, 0.75], 0.9, 22, 26, 0.8), 'frtb');
  }
  // guarda-corpo do belvedere e espelhos d'água na frente
  F.caixa(-7, W + 7, 0, 1.05, -D - 4.6, -D - 4.3, CONC, PAREDE, null, 'frt'); for (const u of [3, W - 21]) { F.caixa(u, u + 18, 0, 0.45, 0.8, 4.2, CONC, PAREDE, null, 'fredt'); F.m.quad(F.pt(u + 0.3, 0.47, 3.9), F.pt(u + 17.7, 0.47, 3.9), F.pt(u + 17.7, 0.47, 1.1), F.pt(u + 0.3, 0.47, 1.1), '#3c5a63', VIDRO); }
}

// ─── Estádio do Pacaembu (Praça Charles Miller): muro em curva com pilastras, janelões e óculos, pórtico de colunas e refletores ───
const PACAEMBU = [[-74.1, 116.3], [-75.9, 22.4], [-76.2, 4.8], [-77.7, -86.8], [-60.7, -87.1], [-51.8, -90.6], [-38, -102.3], [-24.3, -110], [-7.2, -115.6], [10.6, -117.6], [26.2, -116.2], [42.8, -111.4], [56.1, -104.7], [70.9, -93.2], [97.4, -89.8], [100.6, 116.7]]; // o lado sul fecha a volta
function pacaembu(m) {
  const COR = '#efe2c4', SOMBRA = '#cdbd9a', H = 11.5, cx = 11, r = sorteador(19);
  const luz = refletor([1, 0.82, 0.55], 0.85, 0, H, 0.3);
  // a rua lateral, por onde a prova passa, fica 17,6 m acima da praça: os lados assentam na rua e a curva da entrada, na praça. O corpo
  // de trás aparece por cima dela, liso. Tudo é desenhado no nível da rua e a entrada desce no fim
  const F0 = PACAEMBU.findIndex((p) => p[1] < -100), F1 = PACAEMBU.length - 1 - [...PACAEMBU].reverse().findIndex((p) => p[1] < -100), desce = (de) => { for (let k = de + 1; k < m.p.length; k += 3) m.p[k] -= DEGRAU; };
  { const f = new Fachada(m, PACAEMBU[F1], PACAEMBU[F0]); f.ret(0, f.L, H - DEGRAU - 1, H, 0, '#a29a89', PEDRA, [0.1, 0.085, 0.06]); for (let u = 4; u < f.L - 2; u += 7.2) f.caixa(u, u + 1.3, H - DEGRAU - 1, H, 0, 0.45, '#b5ac99', PEDRA, [0.17, 0.145, 0.1], 'fed'); f.caixa(-0.1, f.L + 0.1, H, H + 0.6, -0.8, 0.55, COR, PEDRA, [0.3, 0.25, 0.17], 'ftbr'); }
  for (let i = 0; i < PACAEMBU.length; i++) {
    const de = m.p.length, A = PACAEMBU[i], B = PACAEMBU[(i + 1) % PACAEMBU.length], f = new Fachada(m, B, A), n = Math.max(1, Math.round(f.L / 5.2)), a = f.L / n, meio = A[1] < -100 && Math.abs((A[0] + B[0]) / 2 - cx) < 20;
    f.ret(0, f.L, -20, 1.1, 0.12, '#b9ae98', GRANITO, [0.6, 0.5, 0.34]); f.ret(0, f.L, 1.1, H, 0, COR, PEDRA, luz);
    f.caixa(0, f.L, H - 1.5, H - 1.15, 0, 0.35, COR, PEDRA, luz, 'ftb'); f.caixa(-0.1, f.L + 0.1, H, H + 0.6, -0.8, 0.55, COR, PEDRA, luz, 'ftbr');
    if (!meio) for (let k = 0; k < n; k++) {
      const c = (k + 0.5) * a, acesa = r() < 0.72; f.caixa(k * a - 0.38, k * a + 0.38, 0, H - 1.5, 0, 0.42, COR, PEDRA, luz, 'fed');
      f.caixa(c - 1.05, c + 1.05, 1.9, 7.3, 0, 0.14, SOMBRA, PEDRA, luz, 'fedt'); f.janela(c - 0.82, c + 0.82, 2.1, 7.1, 0.16, acesa, 2, 3);
      f.arco(c, 0.5, 0.2, 8.75, 0, 0.16, SOMBRA, PEDRA, luz, 8, 0, Math.PI * 2); for (let j = 0; j < 8; j++) { const t = (q) => f.pt(c + 0.5 * Math.cos(q * Math.PI / 4), 8.75 + 0.5 * Math.sin(q * Math.PI / 4), 0.05); m.quad(f.pt(c, 8.75, 0.05), t(j), t(j + 1), f.pt(c, 8.75, 0.05), acesa ? '#ffd9a0' : '#1d2630', PAREDE, acesa ? [1.3, 0.95, 0.5] : [0.06, 0.08, 0.12]); }
    }
    if (i >= F0 && i < F1) desce(de);
  }
  if (!m.aberto) m.tampa(PACAEMBU.filter((_, i) => i <= F0 || i >= F1), H - 0.4, '#6d695f'); const de = m.p.length; if (!m.aberto) m.tampa(PACAEMBU.slice(F0, F1 + 1), H - 0.4, '#6d695f');
  // pórtico no meio da curva, virado para a praça
  const P = new Fachada(m, [cx + 21, -118.2], [cx - 21, -118.2]), l2 = refletor([1, 0.84, 0.58], 1.05, 0, 16, 0.45);
  P.caixa(0, 42, 0, 15.5, -6, 0, COR, PEDRA, l2, 'fedt'); P.ret(3.6, 38.4, 0.2, 12, 0.03, '#5a4630', PEDRA, refletor(QUENTE, 0.8, 0, 13, 0.35));
  for (let i = 0; i < 8; i++) { const c = 3.6 + i * 34.8 / 7; P.caixa(c - 0.75, c + 0.75, 0, 12, 0, 2.2, COR, PEDRA, l2, 'fed'); if (i < 7) P.janela(c + 1.2, c + 34.8 / 7 - 1.2, 0.3, 4.2, 0.08, true, 3, 2); }
  P.caixa(1.2, 40.8, 12, 14.4, 0, 2.6, COR, PEDRA, l2, 'fedtb'); P.caixa(0.6, 41.4, 14.4, 15, 0, 3, COR, PEDRA, l2, 'fedtb'); P.caixa(15, 27, 15, 17.6, -1, 1.8, COR, PEDRA, l2, 'fedtr');
  for (let k = 0; k < 3; k++) P.caixa(-1 - k * 0.4, 43 + k * 0.4, -0.6 - k * 0.18, 0 - k * 0.18, 0, 3.6 + k * 0.45, '#a29a8a', GRANITO, null, 'fedt');
  { const t = (q, R, v) => P.pt(21 + R * Math.cos(q * Math.PI / 12), 16.2 + R * Math.sin(q * Math.PI / 12), v); for (let j = 0; j < 24; j++) m.quad(P.pt(21, 16.2, 1.86), t(j, 1.05, 1.86), t(j + 1, 1.05, 1.86), P.pt(21, 16.2, 1.86), '#fff6de', PAREDE, [1, 0.95, 0.85]); P.caixa(20.94, 21.06, 16.2, 17, 1.86, 1.92, '#222', METAL, null, 'f'); P.caixa(21, 21.6, 16.14, 16.26, 1.86, 1.92, '#222', METAL, null, 'f'); }
  desce(de);
  // quatro torres de refletores (o brilho delas marca o estádio de longe)
  for (const [x, z] of [[-62, -52], [84, -52], [-62, 78], [84, 78]]) {
    const F = new Fachada(m, [x - 0.6, z], [x + 0.6, z]); F.caixa(0.1, 1.1, 0, 34, -0.5, 0.5, '#9aa0a5', METAL, null, 'fred'); F.caixa(-3, 4.2, 33, 39, -0.5, 0.2, '#4b5056', METAL, null, 'fredtb');
    for (let i = 0; i < 5; i++) for (let j = 0; j < 4; j++) for (const v of [0.24, -0.54]) { const u = -2.6 + i * 1.32, y = 33.4 + j * 1.36, q = v > 0 ? [u, u + 1] : [u + 1, u]; F.ret(q[0], q[1], y, y + 1.05, v, '#ffffff', PAREDE, [2, 1.95, 1.85]); }
  }
}

// ─── Copan: a onda de 115 m com as lâminas horizontais (brises) ───
function copan(m) {
  const p = CONTORNOS.copan.p, H = 115, AND = 3.2, N = Math.floor((H - 6) / AND), r = sorteador(23), FRENTE = lados(m, p), COR = '#d9d4c8';
  for (const f of FRENTE) {
    // a frente é a curva de fora, virada para o norte (lado da Av. Ipiranga): só ela tem brises
    const [a, b] = [f.o, f.pt(f.L, 0, 0)], frente = f.L > 1.2 && f.v[1] < 0.2 && (a[1] + b[2]) / 2 < -9 + Math.max(0, -(a[0] + 28)) * 1.35 && !(a[0] > 46 || b[0] > 46.5 && a[0] > 40);
    f.ret(0, f.L, -8, 6, 0, '#8b867c', PEDRA, refletor(QUENTE, 0.5, 0, 6)); f.ret(0, f.L, 6, H, 0, frente ? '#8d877b' : '#c2bbac', PAREDE, BRANCA.map((v) => v * (frente ? 0.05 : 0.1)));
    if (frente) f.janela(0.2, f.L - 0.2, 0.6, 4.6, 0.05, true, Math.round(f.L / 3), 1);
    const n = Math.max(1, Math.round(f.L / 3.3)), w = f.L / n;
    for (let k = 0; k < N; k++) {
      const y = 6 + k * AND, lum = BRANCA.map((v) => v * (0.2 + 0.16 * Math.sin(k * 0.55) ** 2));
      if (frente) { f.caixa(-0.05, f.L + 0.05, y, y + 1.05, 0, 1.25, COR, PAREDE, lum, 'ftb'); f.ret(0, f.L, y + 1.55, y + 1.8, 1.05, COR, PAREDE, lum); }
      else if (f.L > 3) f.ret(0.4, f.L - 0.4, y + 1.2, y + 2.6, 0.03, APAGADA, PAREDE);
      if (f.L > 1.6) for (let i = 0; i < n; i++) if (r() < 0.42) f.ret(i * w + 0.35, (i + 1) * w - 0.35, y + (frente ? 1.06 : 1.2), y + (frente ? 3.1 : 2.6), 0.06, r() < 0.3 ? '#dfe8ee' : ACESA, PAREDE, brilho(0.45 + 0.7 * r()));
    }
  }
  m.tampa(p, H, '#77746c'); const c = giro([8, -6], [1, 0], 26, 8); prisma(m, c, H, H + 5.5, '#b9b3a6', PAREDE, BRANCA.map((v) => v * 0.14));
}

// ─── Altino Arantes: torre branca em degraus, nervuras verticais e coroa iluminada, 161 m ───
function altino(m) {
  const eixo = [0.677, -0.736], C = [1.8, 3], r = sorteador(29), COR = '#e9e6dc', branco = (y) => BRANCA.map((v) => v * (y < 60 ? 0.18 : 0.2 + 0.42 * Math.min(1, (y - 60) / 85)));
  const degraus = [[CONTORNOS.altino.p, -10, 62], [giro(C, eixo, 33, 21), 62, 100], [giro(C, eixo, 27, 17), 100, 121], [giro(C, eixo, 20, 13.5), 121, 134], [giro(C, eixo, 13, 10.5), 134, 143.5], [giro(C, eixo, 8, 7.4), 143.5, 150]];
  degraus.forEach(([p, y0, y1], d) => {
    for (const f of lados(m, p)) {
      f.ret(0, f.L, y0, y1, 0, COR, PEDRA, branco); f.caixa(-0.3, f.L + 0.3, y1 - 1.3, y1 + 0.5, 0, 0.5, COR, PEDRA, branco, 'ftbed'); if (f.L < 3) continue;
      const n = Math.max(1, Math.round(f.L / 3.1)), w = f.L / n, b = Math.max(y0, 0) + 2.4, t = y1 - 2.2;
      for (let i = 0; i < n; i++) { // faixa escura de janelas de cima a baixo entre as nervuras; por cima, as janelas acesas
        const u0 = i * w + 0.75, u1 = (i + 1) * w - 0.75; f.ret(u0, u1, b, t, 0.04, '#4a5058', PAREDE, (y) => branco(y).map((v) => v * 0.35)); f.caixa(i * w - 0.3, i * w + 0.3, b, t + 0.8, 0, 0.4, COR, PEDRA, branco, 'fedt');
        for (let y = b + 0.8; y < t - 2; y += 3.9) { f.caixa(u0, u1, y - 0.9, y - 0.1, 0.04, 0.12, COR, PEDRA, (q) => branco(q).map((v) => v * 0.8), 'f'); if (r() < 0.36) f.ret(u0 + 0.1, u1 - 0.1, y + 0.1, y + 2.4, 0.08, ACESA, PAREDE, brilho(0.6 + 0.8 * r())); }
      }
    }
    m.tampa(p, y1, '#8a877e'); if (d > 1) for (const [x, z] of p) { const F = new Fachada(m, [x - 0.5, z + 0.5], [x + 0.5, z + 0.5]); F.caixa(0, 1, y1, y1 + 2.6, -1, 0, COR, PEDRA, branco, 'fredt'); }
  });
  const oct = (R) => Array.from({ length: 8 }, (_, i) => [C[0] + R * Math.cos(i * Math.PI / 4), C[1] + R * Math.sin(i * Math.PI / 4)]);
  prisma(m, oct(3), 150, 155.5, COR, PEDRA, [1.5, 1.42, 1.25]); prisma(m, oct(2), 155.5, 158.6, COR, PEDRA, [1.7, 1.6, 1.4]); prisma(m, oct(0.35), 158.6, 172, '#c9ccd0', METAL, [0.5, 0.5, 0.5]); prisma(m, oct(0.7), 172, 173.2, '#ff3b2a', PAREDE, [2, 0.5, 0.4]);
}

// ─── Teatro da Av. Brigadeiro (1929): cinco portas com marquise, cinco janelas em arco entre colunas, balaustrada e frontão ───
function teatro(m) {
  const p = CONTORNOS.teatro.p, COR = '#efe3cb', CLARO = '#fbf3e2', H = 14.6;
  for (const f of lados(m, p)) f.ret(0, f.L, -6, 12.5, 0, '#a79c88', PAREDE); m.tampa(p, 12.5, '#6b675f');
  const F = new Fachada(m, p[0], p[p.length - 1]), L = F.L, luz = refletor([1, 0.8, 0.5], 0.62, 0, 17, 0.4), forte = refletor([1, 0.84, 0.58], 0.78, 4, 18, 0.5);
  F.caixa(-0.12, L + 0.12, -6, H, -2, 0.15, COR, PEDRA, luz, 'fedt'); F.caixa(-0.05, L + 0.05, -6, 0.9, 0, 0.35, '#8a7f70', GRANITO, luz, 'fedt'); F.ret(0.2, L - 0.2, 0.9, 4.6, 0.18, '#dccdaf', FAIXA, luz);
  const n = 5, g = 2.9, w = (L - 2 * g) / n;
  for (let i = 0; i < n; i++) {
    const c = g + (i + 0.5) * w, R = 1.12;
    // térreo: porta de madeira e vidro com luz de dentro
    F.caixa(c - 1.42, c + 1.42, 0, 3.75, 0.15, 0.42, CLARO, PEDRA, luz, 'fedt'); F.janela(c - 1.18, c + 1.18, 0.05, 3.5, 0.45, true, 4, 3); F.caixa(c - 0.08, c + 0.08, 0, 3.5, 0.45, 0.55, '#5a3a22', PAREDE, null, 'fed');
    // andar nobre: janela em arco com moldura, sacada de balaústres
    F.caixa(c - R - 0.28, c - R, 6.35, 10.1, 0.15, 0.5, CLARO, PEDRA, forte, 'fed'); F.caixa(c + R, c + R + 0.28, 6.35, 10.1, 0.15, 0.5, CLARO, PEDRA, forte, 'fed'); F.arco(c, R, 0.28, 10.1, 0.15, 0.5, CLARO, PEDRA, forte);
    F.janela(c - R, c + R, 6.35, 10.1, 0.22, true, 4, 4); F.meiaLua(c, R, 10.1, 0.22, '#ffd9a0', PAREDE, [0.8, 0.58, 0.3]); F.caixa(c - R, c + R, 10.02, 10.18, 0.22, 0.34, CLARO, PEDRA, forte, 'ftb'); F.caixa(c - 0.05, c + 0.05, 6.35, 11.2, 0.22, 0.3, '#4a3020', METAL, null, 'fed'); F.caixa(c - 0.22, c + 0.22, 11.1, 11.75, 0.15, 0.66, CLARO, PEDRA, forte, 'fedt');
    F.caixa(c - R - 0.5, c + R + 0.5, 5.85, 6.1, 0.15, 1.05, CLARO, PEDRA, forte, 'fedtb'); F.caixa(c - R - 0.5, c + R + 0.5, 6.95, 7.1, 0.85, 1.05, CLARO, PEDRA, forte, 'fredtb'); for (let k = 0; k < 9; k++) { const u = c - R - 0.4 + k * (2 * R + 0.8) / 8; F.caixa(u - 0.07, u + 0.07, 6.1, 6.95, 0.88, 1.02, CLARO, PEDRA, forte, 'fred'); }
  }
  // colunas pareadas do andar nobre, com base e capitel
  for (let i = 0; i <= n; i++) { const c = g + i * w; for (const d of i === 0 ? [0] : i === n ? [0] : [-0.32, 0.32]) { const k = 10, R = 0.23; for (let a = 0; a < k; a++) { const q = (t) => [c + d + R * Math.cos(Math.PI * (1 - t / k)), 0.42 + R * Math.sin(Math.PI * (1 - t / k))], [u0, v0] = q(a), [u1, v1] = q(a + 1); m.quad(F.pt(u0, 6.3, v0), F.pt(u1, 6.3, v1), F.pt(u1, 11.9, v1), F.pt(u0, 11.9, v0), CLARO, PEDRA, forte); } F.caixa(c + d - 0.31, c + d + 0.31, 5.85, 6.3, 0.15, 0.74, CLARO, PEDRA, forte, 'fedt'); F.caixa(c + d - 0.33, c + d + 0.33, 11.9, 12.35, 0.15, 0.78, CLARO, PEDRA, forte, 'fedb'); } }
  // corpos das pontas, um pouco à frente, com janela retangular e medalhão
  for (const c of [g / 2, L - g / 2]) { F.caixa(c - 1.3, c + 1.3, 0.9, H, 0.15, 0.5, COR, PEDRA, luz, 'fedt'); F.caixa(c - 0.72, c + 0.72, 6.6, 10, 0.5, 0.64, CLARO, PEDRA, forte, 'fedtb'); F.janela(c - 0.54, c + 0.54, 6.8, 9.8, 0.67, true, 2, 4); F.caixa(c - 0.95, c + 0.95, 10.1, 10.4, 0.5, 0.95, CLARO, PEDRA, forte, 'fedtb'); F.arco(c, 0.36, 0.16, 11.25, 0.5, 0.66, CLARO, PEDRA, forte, 14, 0, Math.PI * 2); F.ret(c - 0.6, c + 0.6, 1.3, 3.6, 0.53, '#51402c', METAL); }
  // entablamento, cornija com dentículos, balaustrada e frontão curvo no meio
  F.caixa(-0.1, L + 0.1, 5.1, 5.55, 0.15, 0.62, CLARO, PEDRA, luz, 'fedtb'); F.caixa(-0.1, L + 0.1, 12.35, 13.3, 0.15, 0.7, COR, PEDRA, forte, 'fedb'); for (let u = 0.2; u < L - 0.2; u += 0.62) F.caixa(u, u + 0.28, 13.02, 13.3, 0.7, 1, CLARO, PEDRA, forte, 'fedb'); F.caixa(-0.45, L + 0.45, 13.3, 13.75, 0.1, 1.25, CLARO, PEDRA, forte, 'fedtb');
  F.caixa(0, L, 13.75, 14, 0.15, 0.6, CLARO, PEDRA, forte, 'fedt'); F.caixa(0, L, 15, 15.2, 0.15, 0.6, CLARO, PEDRA, forte, 'fredtb'); for (let u = 0.3; u < L - 0.2; u += 0.44) if (Math.abs(u - L / 2) > 3.7) F.caixa(u - 0.08, u + 0.08, 14, 15, 0.28, 0.46, CLARO, PEDRA, forte, 'fred'); for (let i = 0; i <= n; i++) { const c = g + i * w; F.caixa(c - 0.32, c + 0.32, 14, 15.45, 0.12, 0.68, CLARO, PEDRA, forte, 'fredt'); }
  F.caixa(L / 2 - 3.6, L / 2 + 3.6, 13.75, 16.2, -0.3, 0.75, COR, PEDRA, forte, 'fredt'); F.arco(L / 2, 2.9, 0.45, 15.7, 0.3, 1.05, CLARO, PEDRA, forte, 14, 0.18, Math.PI - 0.18); F.meiaLua(L / 2, 2.95, 15.7, 0.7, COR, PEDRA, forte, 14); F.arco(L / 2, 0.75, 0.2, 16.6, 0.7, 0.95, CLARO, PEDRA, forte, 16, 0, Math.PI * 2);
  // marquise de ferro e vidro com a luz por baixo
  F.caixa(g - 0.6, L - g + 0.6, 4.35, 4.62, 0.15, 2.5, '#4a3a2c', METAL, [0.3, 0.22, 0.12], 'fedt'); F.m.quad(F.pt(g - 0.5, 4.34, 0.2), F.pt(L - g + 0.5, 4.34, 0.2), F.pt(L - g + 0.5, 4.34, 2.45), F.pt(g - 0.5, 4.34, 2.45), '#fff0cf', PAREDE, [1.7, 1.4, 0.95]);
  for (let u = g - 0.3; u < L - g + 0.3; u += 0.7) F.caixa(u, u + 0.16, 4.4, 4.56, 2.5, 2.58, '#ffe2a6', PAREDE, [2, 1.6, 0.95], 'f'); for (let k = 0; k < 2; k++) F.caixa(g - 1 - k * 0.3, L - g + 1 + k * 0.3, -6, 0.05 - k * 0.15, 0, 1.1 + k * 0.45, '#a49a8a', GRANITO, luz, 'fedt');
}

// ─── Prédio da chegada (Av. Paulista, 900): escadaria, torre com faixas de concreto e a antena de treliça ───
function gazeta(m) {
  const p = CONTORNOS.gazeta.p, eixo = [0.7612, 0.6486], r = sorteador(37), CONC = '#cbc4b6', frente = [-55.79, 25.97], fim = [-10.43, 64.74];
  const F = new Fachada(m, frente, fim), L = F.L, B = 5.4, luz = refletor([1, 0.88, 0.66], 0.7, 0, 30, 0.3);
  // base: parede do terreno inteiro atrás da escadaria
  prisma(m, p.map(([x, z]) => { const u = (x - frente[0]) * F.u[0] + (z - frente[1]) * F.u[1], v = (x - frente[0]) * F.v[0] + (z - frente[1]) * F.v[1]; const q = F.pt(u, 0, Math.min(v, -15)); return [q[0], q[2]]; }), -8, B, '#9d968a', PEDRA, luz, '#a39c90');
  const esc = 18; for (let k = 0; k < esc; k++) F.caixa(5, L - 5, k ? (k - 0.2) * B / esc : -5, (k + 1) * B / esc, -15, -1.5 - k * 13.5 / esc, '#b9b2a5', PEDRA, [0.34, 0.29, 0.2], 'ft'); for (const u of [3.6, L / 2 - 0.35, L - 5]) F.caixa(u, u + 1.4, -5, B + 0.9, -15, -1.2, '#aca493', PEDRA, luz, 'fedt');
  // lojas dos lados e saguão envidraçado no alto da escada
  F.caixa(8, L - 8, B, B + 7.5, -40, -17, CONC, PEDRA, luz, 'fedt'); for (let i = 0; i < 12; i++) { const a = (L - 18) / 12, u = 9 + i * a; F.janela(u + 0.15, u + a - 0.15, B + 0.2, B + 5.4, -16.95, true, 3, 2, 0.9); F.caixa(u - 0.2, u + 0.2, B, B + 7.5, -17, -16.2, CONC, PEDRA, luz, 'fed'); } F.caixa(6.5, L - 6.5, B + 7.5, B + 8.7, -41, -15.4, CONC, PEDRA, luz, 'fredtb');
  // torre: 17 andares altos, janela corrida entre peitoris de concreto, nervuras e quinas chanfradas
  const T0 = B + 8.7, T1 = 85, w = 34, d = 30, c = F.pt(L / 2, 0, -33), h = [[-w / 2 + 4, -d / 2], [w / 2 - 4, -d / 2], [w / 2, -d / 2 + 5], [w / 2, d / 2 - 5], [w / 2 - 4, d / 2], [-w / 2 + 4, d / 2], [-w / 2, d / 2 - 5], [-w / 2, -d / 2 + 5]].map(([a, b]) => [c[0] + F.u[0] * a + F.v[0] * b, c[2] + F.u[1] * a + F.v[1] * b]);
  const N = 18, A = (T1 - T0) / N, lt = refletor([1, 0.9, 0.7], 0.62, T0, T1, 0.42);
  for (const f of lados(m, h)) {
    f.ret(0, f.L, T0, T1, 0, '#39414a', PAREDE, [0.05, 0.06, 0.08]); const n = Math.max(1, Math.round(f.L / 2.9)), a = f.L / n;
    for (let k = 0; k < N; k++) { const y = T0 + k * A; f.caixa(-0.1, f.L + 0.1, y, y + 1.55, 0, 0.5, CONC, PAREDE, lt, 'ftb'); for (let i = 0; i < n; i++) if (r() < 0.45) f.ret(i * a + 0.12, (i + 1) * a - 0.12, y + 1.56, y + A - 0.05, 0.05, r() < 0.5 ? '#eef3f5' : ACESA, PAREDE, brilho(0.5 + 0.8 * r())); }
    for (let i = 0; i <= n; i += n) f.caixa(i * a - 0.45, i * a + 0.45, T0, T1 + 1.4, 0, 0.8, CONC, PAREDE, lt, 'fedt'); f.caixa(0, f.L, T1, T1 + 1.4, -0.4, 0.6, CONC, PAREDE, lt, 'frtb');
  }
  m.tampa(h, T1, '#77746c'); prisma(m, giro([c[0], c[2]], eixo, 14, 11), T1, T1 + 6, '#b3ac9f', PAREDE, [0.22, 0.2, 0.15]);
  // antena de treliça, 60 m, com a luz colorida que se vê da avenida toda
  const y0 = T1 + 6, HA = 60, n = 12, q = (k) => { const R = 4.6 * (1 - 0.86 * k / n); return giro([c[0], c[2]], eixo, R * 2, R * 2); }, ouro = (y) => { const t = (y - y0) / HA; return [1.7, 1.15 - 0.5 * t, 0.5 - 0.3 * t]; };
  const barra = (a, b, e) => { const dx = b[0] - a[0], dz = b[2] - a[2], v = Math.hypot(dx, dz) || 1, s = [e * (dz / v || 1), 0, e * (-dx / v || 0)], t = [e * (dx / v), 0, e * (dz / v)]; const g = (P, i, j) => [P[0] + s[0] * i + t[0] * j, P[1], P[2] + s[2] * i + t[2] * j]; m.quad(g(a, -1, 0), g(a, 1, 0), g(b, 1, 0), g(b, -1, 0), '#e8e2d2', METAL, ouro); m.quad(g(a, 1, 0), g(a, -1, 0), g(b, -1, 0), g(b, 1, 0), '#e8e2d2', METAL, ouro); };
  for (let k = 0; k < n; k++) { const a = q(k), b = q(k + 1), ya = y0 + HA * k / n, yb = y0 + HA * (k + 1) / n; for (let i = 0; i < 4; i++) { const j = (i + 1) % 4, A3 = [a[i][0], ya, a[i][1]], B3 = [b[i][0], yb, b[i][1]], A4 = [a[j][0], ya, a[j][1]], B4 = [b[j][0], yb, b[j][1]], dx = 0.24; barra(A3, B3, dx); barra(A3, B4, 0.13); barra(A4, B3, 0.13); const f = new Fachada(m, a[j], a[i]); f.caixa(0, f.L, ya - 0.15, ya + 0.15, -0.12, 0.12, '#e8e2d2', METAL, ouro, 'frtb'); } }
  prisma(m, giro([c[0], c[2]], eixo, 0.5, 0.5), y0 + HA, y0 + HA + 9, '#e8e2d2', METAL, [1.4, 0.6, 0.3]); prisma(m, giro([c[0], c[2]], eixo, 1.3, 1.3), y0 + HA + 9, y0 + HA + 10.3, '#ff3b2a', PAREDE, [2, 0.4, 0.3]);
}

// ─── Esquina da Ipiranga com a São João: poste de ferro trabalhado com as duas placas de rua abertas como um livro ───
function esquina(m) {
  const FERRO = '#3a4a42', luz = [0.16, 0.2, 0.17], oct = (R, y0, y1, cor = FERRO, l = luz, cam = METAL) => prisma(m, Array.from({ length: 10 }, (_, i) => [R * Math.cos(i * Math.PI / 5), R * Math.sin(i * Math.PI / 5)]), y0, y1, cor, cam, l, cor);
  oct(0.62, -2, 0.5, '#8d867b', null, GRANITO); oct(0.4, 0.5, 0.95); oct(0.26, 0.95, 1.5); oct(0.15, 1.5, 6.1); oct(0.24, 3.05, 3.25); oct(0.24, 6.1, 6.35); oct(0.34, 6.35, 6.5);
  for (const [R, y0, y1] of [[0.3, 6.5, 6.75], [0.42, 6.75, 7.25], [0.33, 7.25, 7.6]]) oct(R, y0, y1, '#fff0c8', [2, 1.65, 1.05], PAREDE); oct(0.4, 7.6, 7.75); oct(0.12, 7.75, 8.15);
}
const PLACAS = [['Av. Ipiranga', 1], ['Av. São João', -1]];
function placas() {
  const c = document.createElement('canvas'); c.width = 1024; c.height = 512; const g = c.getContext('2d');
  PLACAS.forEach(([t], i) => { const y = i * 256; g.fillStyle = '#f4f1e6'; g.fillRect(0, y, 1024, 256); g.fillStyle = '#143a8c'; g.fillRect(14, y + 14, 996, 228); g.strokeStyle = '#f4f1e6'; g.lineWidth = 5; g.strokeRect(32, y + 32, 960, 192); g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = 'bold 132px Georgia, "Times New Roman", serif'; g.fillText(t, 512, y + 134, 900); });
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  const p = [], uv = [], ix = [], face = (a, b, y0, y1, i, inv) => { const k = p.length / 3, v0 = i ? 0 : 0.5; p.push(a[0], y0, a[1], b[0], y0, b[1], b[0], y1, b[1], a[0], y1, a[1]); uv.push(0, v0, 1, v0, 1, v0 + 0.5, 0, v0 + 0.5); ix.push(...(inv ? [k, k + 2, k + 1, k, k + 3, k + 2] : [k, k + 1, k + 2, k, k + 2, k + 3])); };
  // abertas em V, uma de cada lado do poste; o verso repete o nome
  for (const [i, [, s]] of PLACAS.entries()) { const a = [s * 0.2, 0.05], b = [s * 3.7, 1.25], [e, d] = s > 0 ? [a, b] : [b, a], n = [-(d[1] - e[1]), d[0] - e[0]], L = Math.hypot(...n), o = n.map((v) => v / L * 0.05); face([e[0] + o[0], e[1] + o[1]], [d[0] + o[0], d[1] + o[1]], 3.7, 4.6, i); face([d[0] - o[0], d[1] - o[1]], [e[0] - o[0], e[1] - o[1]], 3.7, 4.6, i); }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); geo.setIndex(ix); geo.computeVertexNormals();
  return new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: t, side: THREE.FrontSide }));
}

// lugar: [lat, lng]; assento: que altura do chão vale para o prédio ('pista' = a da prova ao lado dele; 'alto' ou 'baixo' = a do
// terreno em volta, medida em `base` ou na zona); ver: distância (m) em que passa a ser desenhado; zona: contorno onde não entra prédio, casa nem árvore do mapa antigo; limpa: a praça em frente, também sem casa nem árvore
export const MARCOS = [
  { id: 'masp', nome: 'MASP', faz: masp, assento: 'alto', ver: 900, base: giro([0, 0], [0.7212, 0.6927], 86, 40), zona: giro([-17, 18], [0.7212, 0.6927], 120, 110), limpa: AREA_DO_MASP, acima: ALTURA_DO_CHAO },
  { id: 'pacaembu', nome: 'Estádio do Pacaembu', faz: pacaembu, assento: 'pista', ver: 1100, zona: PACAEMBU, limpa: [[-62, -300], [98, -300], [98, -112], [-62, -112]] },
  { id: 'copan', nome: 'Edifício Copan', faz: copan, assento: 'baixo', ver: 1300, zona: CONTORNOS.copan.p },
  { id: 'altino', nome: 'Edifício Altino Arantes', faz: altino, assento: 'baixo', ver: 1800, zona: CONTORNOS.altino.p },
  { id: 'teatro', nome: 'Teatro da Brigadeiro', faz: teatro, assento: 'pista', ver: 500, zona: CONTORNOS.teatro.p },
  { id: 'gazeta', nome: 'Avenida Paulista, 900', faz: gazeta, assento: 'pista', ver: 1500, zona: CONTORNOS.gazeta.p }
].map((q) => ({ ...q, lugar: CONTORNOS[q.id].lugar }));
export const ESQUINA = { lugar: [-23.5422929, -46.6403522], ver: 260 };

// placa marrom e cartão com o nome: só os lugares do mapa oficial da prova, um aviso cada (o mapa trazia 212 pontos em 15 km: lojas,
// bustos, pracinhas). Aparecem onde o corredor enxerga o lugar (metros medidos com os prédios da frente contando), e não no ponto mais perto,
// que às vezes é atrás de um quarteirão
export const AVISOS = [
  { id: 'pacaembu', em: 1580 }, { id: 'esquina', em: 8080 }, { id: 'copan', em: 10412 }, { id: 'altino', em: 11010 },
  { id: 'teatro', em: 13080 }, { id: 'gazeta', em: 15075 }, { id: 'masp', em: 15160 }
];
const THEATRO = /^th?eatro municipal/i; // modelo à parte (theatro.js): vale o ponto do mapa
export function placasDosMarcos(lista, pista) {
  const fica = lista.flatMap((p) => (p.tipo !== 'ponto' ? [p] : THEATRO.test(p.nome) ? [{ ...p, nome: 'Theatro Municipal' }] : []));
  for (const a of AVISOS) {
    const q = a.id === 'esquina' ? { ...ESQUINA, nome: 'Esquina da Ipiranga com a São João' } : MARCOS.find((k) => k.id === a.id), c = pista.paraLocal(...q.lugar);
    const m = a.em, e = pista.em(m), dx = c.x - e.x, dz = c.z - e.z, s = m - 25, lado = Math.sign(dx * Math.cos(e.ang) + dz * Math.sin(e.ang)) || 1;
    fica.push({ s: fica.some((p) => p.lado === lado && Math.abs(p.s - s) < 12) ? s + 14 : s, sPonto: m, lado, tipo: 'ponto', nome: q.nome, categoria: 'monumento', dist: Math.hypot(dx, dz) });
  }
  return fica.sort((p, q) => p.s - q.s);
}

export function dentroDe(x, z, p) { let d = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) if ((p[i][1] > z) !== (p[j][1] > z) && x < (p[j][0] - p[i][0]) * (z - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) d = !d; return d; }
export function geometriaDoMarco(faz, aberto = false) { const m = new Malha(); m.aberto = aberto; faz(m); if (faz === masp) avenidaDoMasp(m); if (faz === pacaembu) for (let i = 3; i < m.l.length; i += 4) m.l[i] = 0.5; return m.geometria(); }

// ids: só estes marcos (Meia de São Paulo); sem ele, os da Virada
export function criarMarcos({ pista, altura, ids = null, aberto = false }) {
  const itens = MARCOS.filter((q) => !ids || ids.includes(q.id)).map((q) => { const c = pista.paraLocal(...q.lugar), zona = q.zona.map(([x, z]) => [c.x + x, c.z + z]); return { ...q, x: c.x, z: c.z, zona, limpa: q.limpa?.map(([x, z]) => [c.x + x, c.z + z]), caixa: [Math.min(...zona.map((p) => p[0])) - 1, Math.min(...zona.map((p) => p[1])) - 1, Math.max(...zona.map((p) => p[0])) + 1, Math.max(...zona.map((p) => p[1])) + 1] }; });
  const grupo = new THREE.Group(); grupo.name = 'marcos'; let placa = null;
  const ocupa = (x, z) => itens.some((q) => x > q.caixa[0] && z > q.caixa[1] && x < q.caixa[2] && z < q.caixa[3] && dentroDe(x, z, q.zona) || !!q.limpa && dentroDe(x, z, q.limpa));
  return {
    itens, grupo, ocupa,
    // prédio do mapa antigo no lugar de um marco: o centro dele cai no contorno, ou é o próprio (a maior parte dos cantos coincide)
    cobrePredio(pts) {
      const cx = pts.reduce((t, q) => t + q[0], 0) / pts.length, cz = pts.reduce((t, q) => t + q[1], 0) / pts.length; if (ocupa(cx, cz)) return true;
      return itens.some((q) => Math.hypot(q.x - cx, q.z - cz) < 160 && pts.filter(([x, z]) => dentroDe(x, z, q.zona) || q.zona.some((p) => Math.hypot(p[0] - x, p[1] - z) < 0.7)).length >= pts.length * 0.6);
    },
    montar(material) {
      for (const q of itens) {
        const g = geometriaDoMarco(q.faz, aberto), h = (q.base ? q.base.map(([x, z]) => [q.x + x, q.z + z]) : q.zona).map(([x, z]) => altura(x, z)), perto = pista.pertoDe(q.x, q.z, 400), y = q.assento === 'pista' ? pista.em(perto.s).y : q.assento === 'alto' ? Math.max(...h) + (q.acima || 0) : Math.min(...h);
        const m = q.malha = new THREE.Mesh(g, material); m.name = 'marco-' + q.id; m.position.set(q.x, y, q.z); m.updateMatrixWorld(true); m.matrixAutoUpdate = false; m.castShadow = false; m.receiveShadow = false; m.visible = false; grupo.add(m); q.chao = y; q.triangulos = g.index.count / 3;
      }
      { // a esquina: na calçada, fora do cruzamento
        const c = pista.paraLocal(...ESQUINA.lugar), p = pista.pertoDe(c.x, c.z, 60), q = pista.em(p.s), r = [Math.cos(q.ang), Math.sin(q.ang)]; let lugar = null;
        for (let ds = 0; ds <= 40 && !lugar; ds += 1) for (const [s, l] of [[p.s + ds, 1], [p.s - ds, 1], [p.s + ds, -1], [p.s - ds, -1]]) { const e = pista.em(s), x = e.x + Math.cos(e.ang) * l * 7.4, z = e.z + Math.sin(e.ang) * l * 7.4; if (pista.pertoDe(x, z, 60).dist > 7.1 && !lugar) lugar = { x, z, y: e.y, ang: e.ang, lado: l, s }; }
        if (lugar) { const m = new THREE.Mesh(geometriaDoMarco(esquina), material); placa = placas(); placa.name = 'placas-da-esquina'; m.name = 'marco-esquina'; m.add(placa); m.position.set(lugar.x, lugar.y + 0.1, lugar.z); m.rotation.y = -lugar.ang; m.updateMatrixWorld(true); m.visible = false; grupo.add(m); itens.push({ id: 'esquina', nome: 'Esquina da Ipiranga com a São João', x: lugar.x, z: lugar.z, ver: ESQUINA.ver, zona: [], caixa: [0, 0, 0, 0], malha: m, chao: lugar.y, triangulos: m.geometry.index.count / 3 + 8, lugar: lugar }); }
      }
    },
    // em volta do MASP (src/cidade/avenidaMasp.js): chão nivelado, prédios e árvores
    nivelar: (altura) => nivelDoMasp(itens[0].x, itens[0].z, altura),
    vizinhos() { const q = itens[0]; return q.chao === undefined ? [] : vizinhosDoMasp().map((b) => { const p = b.p.map(([x, z]) => [q.x + x, q.z + z]), h = p.map(([x, z]) => altura(x, z)), rua = Math.max(q.chao - 0.05, ...h) > q.chao + 1 ? Math.max(...h) : q.chao - 0.05; return { aneis: [p], fundo: Math.min(rua, ...h) - 0.5, rua, h: b.h, tipo: b.tipo, s: pista.total || 0, dist: 90 }; }); },
    arvores: () => (itens[0].chao === undefined ? [] : ARVORES_DO_MASP.map(([x, z]) => [itens[0].x + x, itens[0].chao, itens[0].z + z])),
    // abertura na contagem da largada: 2,6 s de câmera em frente ao MASP, que fica 460 m atrás da largada. t: segundos de contagem
    abertura(t, camera) {
      const q = itens[0]; if (!(t >= 0 && t < 2.6) || !q.malha) return false; const k = t / 2.6, u = -96 + 14 * k, v = 40 - 3 * k, X = (a, b) => q.x + a * 0.7212 - b * 0.6927, Z = (a, b) => q.z + a * 0.6927 + b * 0.7212;
      q.malha.visible = true; camera.position.set(X(u, v), q.chao + 15 - 3 * k, Z(u, v)); camera.lookAt(X(-6, 3), q.chao + 10.5, Z(-6, 3)); return true;
    },
    atualizar(x, z) { for (const q of itens) if (q.malha) q.malha.visible = Math.hypot(q.x - x, q.z - z) < q.ver; },
    info: () => itens.map((q) => ({ id: q.id, nome: q.nome, x: +q.x.toFixed(1), z: +q.z.toFixed(1), chao: q.chao && +q.chao.toFixed(1), triangulos: q.triangulos })),
    descartar() { placa?.geometry.dispose(); placa?.material.map.dispose(); placa?.material.dispose(); }
  };
}
