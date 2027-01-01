// Show de drones de luz ao lado da pista de aeromodelismo (pedido e lugar do dono, 01/01/2027; desenho nosso): eles sobem do gramado entre a pista e a Rua da Alça, formam ciclista, aviãozinho, garça e ipê, e descem. Um desenho só.
// Cada figura é uma lista de traços; cada traço sabe onde fica cada luz naquele instante, então as figuras se mexem: a roda gira, a asa bate, a pétala cai.
import * as THREE from 'three';
import { criarPontos, crua, passa } from './pontosDeLuz.js';

const TAU = Math.PI * 2, acaso = (i, k) => { const v = Math.sin((i + 1) * 91.7 + k * 47.3) * 43758.5453; return v - Math.floor(v); }, mix = (a, b, t) => a + (b - a) * t;
export const QUANTOS = [220, 200, 160], CENTRO = [700, 51, -58] /* na beira da lagoa, 70 m ao norte do meio da pista: quem está nela, na Rua da Alça ou no lago antigo vê a figura de frente, sem torcer o pescoço */, CAMPO = [664, 6], RUMO = [0.169, 0.986] /* de onde levantam voo, em fileiras ao longo da pista */, ESCALA = 38; // luzes por nível; meio do desenho; campo de pouso; metros por unidade do desenho (que vai de uns −1 a 1)
// ─── o programa: nome, segundos parado na figura. Entre uma e outra, PASSA segundos ───
export const SOBE = 11, PASSA = 4.5, DESCE = 10, ESPERA = 75, PRIMEIRO = 10, PROGRAMA = [['roda', 4], ['ciclista', 14], ['aviaozinho', 13], ['garca', 14], ['ipe', 16]];
export const DURA = SOBE + PROGRAMA.reduce((s, [, t]) => s + t, 0) + PASSA * (PROGRAMA.length - 1) + DESCE;
/** em que ponto do show está o segundo t: [figura de onde vem, figura para onde vai, quanto já foi (0 a 1), segundos na figura nova]; −1 = no chão */
export function momento(t) {
  if (t < 0 || t >= DURA) return [-1, -1, 1, 0]; if (t < SOBE) return [-1, 0, t / SOBE, t - SOBE]; let s = SOBE;
  for (let i = 0; i < PROGRAMA.length; i++) { const d = PROGRAMA[i][1]; if (t < s + d) return [i, i, 1, t - s]; s += d; if (i < PROGRAMA.length - 1) { if (t < s + PASSA) return [i, i + 1, (t - s) / PASSA, t - s - PASSA]; s += PASSA; } }
  return [PROGRAMA.length - 1, -1, (t - s) / DESCE, 0];
}

// ─── traços: [quantas partes do total, onde(u de 0 a 1, t, número da luz no traço) → [x, y], cor ou cor(u, t)] ───
const reta = (a, b) => (u) => [mix(a[0], b[0], u), mix(a[1], b[1], u)], roda = (cx, cy, r, w = 0) => (u, t) => [cx + Math.cos(u * TAU - t * w) * r, cy + Math.sin(u * TAU - t * w) * r];
const caminho = (P, fecha = false) => { const Q = fecha ? [...P, P[0]] : P, L = [0]; for (let i = 1; i < Q.length; i++) L.push(L[i - 1] + Math.hypot(Q[i][0] - Q[i - 1][0], Q[i][1] - Q[i - 1][1])); return (u) => { const s = Math.max(0, Math.min(0.9999, u)) * L[L.length - 1]; let i = 1; while (i < L.length - 1 && s > L[i]) i++; const k = (s - L[i - 1]) / (L[i] - L[i - 1] || 1); return [mix(Q[i - 1][0], Q[i][0], k), mix(Q[i - 1][1], Q[i][1], k)]; }; };
const AZUL = 0x2fc8ff, LARANJA = 0xff8a1f, BRANCO = 0xf4f8ff, AMARELO = 0xffcf1f, VERDE = 0x42e07a, ROSA = 0xff5fae, VERM = 0xff4538, MARROM = 0xc9853f;
const junta2 = (a, b, l1, l2, lado) => { const dx = b[0] - a[0], dy = b[1] - a[1], D = Math.min(l1 + l2 - 1e-3, Math.hypot(dx, dy)), k = Math.acos(Math.max(-1, Math.min(1, (l1 * l1 + D * D - l2 * l2) / (2 * l1 * D)))) * lado, r = Math.atan2(dy, dx) + k; return [a[0] + Math.cos(r) * l1, a[1] + Math.sin(r) * l1]; };
function ciclista() {
  const TR = [-0.47, -0.4], FR = [0.47, -0.4], EIXO = [-0.05, -0.4], BANCO = [-0.18, 0.04], FRENTE = [0.31, 0.03], QUADRIL = [-0.2, 0.12], OMBRO = [0.13, 0.47], MAO = [0.38, 0.1], perna = (fase) => (u, t) => { const w = -t * 3.4 + fase, pe = [EIXO[0] + Math.cos(w) * 0.13, EIXO[1] + Math.sin(w) * 0.13], j = junta2(QUADRIL, pe, 0.33, 0.33, 1); return u < 0.5 ? reta(QUADRIL, j)(u * 2) : reta(j, pe)(u * 2 - 1); };
  return [[2, roda(...TR, 0.29, 1.5), AZUL], [2, roda(...FR, 0.29, 1.5), AZUL], [0.5, reta(EIXO, BANCO), LARANJA], [0.55, reta(BANCO, FRENTE), LARANJA], [0.6, reta(FRENTE, EIXO), LARANJA], [0.45, reta(EIXO, TR), LARANJA], [0.5, reta(TR, BANCO), LARANJA], [0.5, reta(FRENTE, FR), LARANJA],
    [1.3, caminho([QUADRIL, [-0.1, 0.34], OMBRO]), BRANCO], [0.9, caminho([OMBRO, [0.22, 0.2], MAO]), BRANCO], [1.1, perna(0), BRANCO], [1.1, perna(Math.PI), 0x9fb4c8], [0.55, roda(0.27, 0.6, 0.075), BRANCO], [0.6, (u) => [0.255 + Math.cos(mix(0.1, 1.05, u) * Math.PI) * 0.125, 0.625 + Math.sin(mix(0.1, 1.05, u) * Math.PI) * 0.115], AMARELO],
    ...[0.32, 0.02, -0.2].map((y, k) => [0.34, (u, t) => { const s = (t * 0.55 + k * 0.37) % 1; return [-0.62 - s * 0.42 - u * 0.16, y]; }, (u, t) => [AZUL, 1 - ((t * 0.55 + k * 0.37) % 1)]])];
}
function aviaozinho() {
  const gira = (f) => (u, t) => { const [x, y] = f(u, t), a = 0.36 + Math.sin(t * 0.9) * 0.12, r = Math.cos(Math.sin(t * 1.1) * 0.5), q = [x, y * r]; return [q[0] * Math.cos(a) - q[1] * Math.sin(a) + 0.05, q[0] * Math.sin(a) + q[1] * Math.cos(a) + Math.sin(t * 1.3) * 0.03]; }, lado = (s) => [[0.62, 0], [0.55, 0.075 * s], [0.27, 0.085 * s], [0.25, 0.72 * s], [0.04, 0.72 * s], [-0.02, 0.085 * s], [-0.47, 0.045 * s], [-0.5, 0.27 * s], [-0.63, 0.27 * s], [-0.66, 0]];
  return [[3.5, gira(caminho(lado(1))), (u) => (Math.abs(u - 0.43) < 0.035 ? VERM : BRANCO)], [3.5, gira(caminho(lado(-1))), (u) => (Math.abs(u - 0.43) < 0.035 ? VERDE : BRANCO)], [0.6, gira((u, t) => [0.68, (u - 0.5) * 0.42 * Math.cos(t * 9)]), AMARELO], [0.5, gira((u) => [0.18 + u * 0.24, 0]), AZUL], [0.5, gira((u) => [-0.63 + u * 0.14, 0]), LARANJA],
    ...[-0.34, 0, 0.34].map((y, k) => [0.5, gira((u, t) => { const s = (t * 0.7 + k * 0.31) % 1; return [-0.76 - s * 0.3 - u * 0.22, y]; }), (u, t) => [AZUL, 1 - ((t * 0.7 + k * 0.31) % 1)]])];
}
function garca() {
  // voando de perfil, pescoço em S, pernas esticadas para trás; as asas ficam sempre acima do corpo, para a figura se ler em qualquer instante da batida
  const b = (t, atraso = 0) => 0.5 + 0.5 * Math.sin(t * 2.4 - atraso), corpo = (f) => (u, t) => { const [x, y] = f(u, t); return [x, y - 0.16 - b(t) * 0.05]; };
  const asa = (dx, esc) => (u, t) => { const a = b(t), p = b(t, 0.9), cot = [0.02 + dx, (0.22 + 0.16 * a) * esc], ponta = [-0.34 + dx - 0.1 * (1 - p), (0.3 + 0.56 * p) * esc], rem = (k) => [mix(-0.2, ponta[0] - 0.02, k) + dx * (1 - k), mix(0.01, ponta[1], k) - Math.sin(k * Math.PI) * 0.1 * esc]; return caminho([[0.2 + dx, 0.07], [0.15 + dx, 0.15 * esc + 0.04], cot, [mix(cot[0], ponta[0], 0.5) + 0.02, mix(cot[1], ponta[1], 0.5) + 0.05 * esc], ponta, rem(0.75), rem(0.5), rem(0.25), [-0.2 + dx, 0.01]])(u); };
  return [[1.7, corpo(caminho([[-0.34, 0.01], [-0.18, 0.06], [0.04, 0.085], [0.22, 0.07], [0.3, 0.015], [0.2, -0.055], [0, -0.085], [-0.2, -0.05]], true)), BRANCO], [1.1, corpo(caminho([[0.3, 0.03], [0.4, 0.04], [0.455, 0.1], [0.43, 0.17], [0.4, 0.23], [0.44, 0.29], [0.52, 0.29], [0.57, 0.26]])), BRANCO], [0.6, corpo(reta([0.59, 0.25], [0.88, 0.19])), AMARELO], [0.1, corpo(reta([0.49, 0.265], [0.505, 0.265])), LARANJA], [0.7, corpo(caminho([[-0.35, 0], [-0.62, -0.02], [-0.92, -0.06]])), LARANJA], [0.6, corpo(caminho([[-0.32, -0.04], [-0.6, -0.07], [-0.88, -0.12]])), LARANJA],
    [3.1, corpo(asa(0, 1)), BRANCO], [1.9, corpo(asa(0.12, 0.86)), 0x7fd0ff], [1.1, (u, t) => [mix(-0.95, 0.95, u), -0.58 + Math.sin(u * 15 - t * 2) * 0.022], AZUL], [0.7, (u, t) => [mix(-0.6, 0.6, u), -0.68 + Math.sin(u * 11 - t * 1.6) * 0.018], 0x1f7fd8]];
}
function ipe() {
  const flor = (u, t) => { const k = passa(7, 10, t + (u % 0.13) * 6); return k < 0.5 ? AMARELO : ROSA; }, nuvem = (cx, cy, rx, ry, k) => [rx * ry * 27, (u, t, j) => { const r = Math.sqrt(u), a = j * 2.39996 + k; return [cx + Math.cos(a) * r * rx + Math.sin(t * 0.8 + cy * 9) * 0.012, cy + Math.sin(a) * r * ry]; }, flor];
  return [[1, caminho([[-0.07, -0.72], [-0.045, -0.45], [-0.05, -0.2], [-0.2, 0.04]]), MARROM], [1, caminho([[0.07, -0.72], [0.045, -0.45], [0.05, -0.2], [0.2, 0.06]]), MARROM], [0.5, caminho([[0, -0.2], [0, 0.1]]), MARROM], nuvem(-0.34, 0.2, 0.27, 0.19, 0), nuvem(0.34, 0.22, 0.27, 0.19, 1), nuvem(0, 0.44, 0.32, 0.22, 2), nuvem(-0.02, 0.16, 0.24, 0.16, 3), nuvem(-0.24, 0.42, 0.18, 0.15, 4), nuvem(0.26, 0.43, 0.18, 0.15, 5),
    [1.4, (u, t) => { const k = Math.floor(u * 997) % 97, s = (t * 0.13 + acaso(k, 3)) % 1; return [(acaso(k, 4) - 0.5) * 1.15 + Math.sin(t * 1.4 + k) * 0.04, mix(0.12, -0.72, s)]; }, flor], [1, (u) => [mix(-0.62, 0.62, u), -0.76 + 0.02 * Math.cos(u * 9)], VERDE]];
}
const aros = () => [[3, roda(0, 0, 0.66, 0.5), AZUL], [2.2, roda(0, 0, 0.46, -0.6), BRANCO], [1.4, roda(0, 0, 0.27, 0.8), LARANJA]];
export const FIGURAS = { roda: aros, ciclista, aviaozinho, garca, ipe };
/** reparte as n luzes pelos traços, conforme o tamanho de cada um, e devolve figura(i, t) → [x, y, cor, força] */
export function montar(nome, n) {
  const T = FIGURAS[nome](), total = T.reduce((s, q) => s + q[0], 0), conta = T.map((q) => Math.max(2, Math.floor(q[0] / total * n))); let falta = n - conta.reduce((a, b) => a + b, 0); for (let i = 0; falta !== 0; i = (i + 1) % T.length) { const k = Math.sign(falta); if (conta[i] + k >= 2) { conta[i] += k; falta -= k; } }
  const L = T.flatMap((q, i) => Array.from({ length: conta[i] }, (_, j) => [q, (j + 0.5) / conta[i], j])), f = (i, t) => { const [[, onde, cor], u, j] = L[i], [x, y] = onde(u, t, j), c = typeof cor === 'function' ? cor(u, t) : cor; return Array.isArray(c) ? [x, y, c[0], c[1]] : [x, y, c, 1]; };
  const ordem = L.map((_, i) => i).sort((a, b) => { const p = f(a, 0), q = f(b, 0); return Math.atan2(p[1], p[0]) - Math.atan2(q[1], q[0]); }); return (i, t) => f(ordem[i], t); // quem está de um lado vai para o mesmo lado da figura seguinte: os caminhos pouco se cruzam
}

/** onde a luz i de n descansa no gramado */
export const pouso = (i, n) => { const col = 20, a = (i % col - (col - 1) / 2) * 1.7, b = (Math.floor(i / col) - (n / col - 1) / 2) * 1.4; return [CAMPO[0] + RUMO[0] * a - RUMO[1] * b, CAMPO[1] + RUMO[1] * a + RUMO[0] * b]; };

export function criarDrones({ nivel = 0, camadas = [], alto = () => 0 }) {
  const n = QUANTOS[nivel], P = criarPontos(n, { nome: 'drones de luz', minimo: 3.6, maximo: 0.06 }), F = PROGRAMA.map(([k]) => montar(k, n)), cores = new Map(), cor = (h) => { let c = cores.get(h); if (!c) cores.set(h, c = crua(h)); return c; }; for (const c of camadas) P.o.layers.enable(c);
  const chao = Array.from({ length: n }, (_, i) => { const [x, z] = pouso(i, n); return [x, alto(x, z) + 0.25, z]; }), demora = Array.from({ length: n }, (_, i) => acaso(i, 7)), fundo = Array.from({ length: n }, (_, i) => (acaso(i, 9) - 0.5) * 2);
  let t = -PRIMEIRO, rumo = null, R = [1, 0], tocou = false, vezes = 0; const p = [0, 0, 0], q = [0, 0, 0], onde = (k, i, s, sai) => { if (k < 0) { sai[0] = chao[i][0]; sai[1] = chao[i][1]; sai[2] = chao[i][2]; return [0.55 + 0.45 * Math.sin(s * 3 + i), 0x9fd8ff]; } const [x, y, c, f] = F[k](i, s); sai[0] = CENTRO[0] + R[0] * x * ESCALA; sai[1] = CENTRO[1] + y * ESCALA; sai[2] = CENTRO[2] + R[1] * x * ESCALA; return [f, c]; };
  const api = { g: P.o, get t() { return t; }, get noAr() { return t >= 0 && t < DURA; }, /** para conferir: pula para o segundo s do show */ vai(s) { t = s; }, /** chamada quando eles levantam voo: (quantas vezes já houve show nesta noite) */ comecou: null,
    atualizar(dt, noite, cam) {
      const f = passa(0.66, 0.9, noite); P.forca(f); if (f <= 0.004) { t = -PRIMEIRO; tocou = false; vezes = 0; return; } if (noite > 0.93 || t >= 0) t += dt; if (t >= DURA) { t = -ESPERA; tocou = false; } if (t >= 0 && !tocou) { tocou = true; api.comecou?.(vezes++); }
      // a figura fica de frente para quem olha, virando devagar
      { const dx = cam.position.x - CENTRO[0], dz = cam.position.z - CENTRO[2], d = Math.hypot(dx, dz); if (d > 20 || rumo === null) { const a = Math.atan2(dx, dz); if (rumo === null || t < 1) rumo = a; else { const g = Math.atan2(Math.sin(a - rumo), Math.cos(a - rumo)); rumo += Math.max(-0.5 * dt, Math.min(0.5 * dt, g)); } } R = [Math.cos(rumo), -Math.sin(rumo)]; }
      const [de, para, k, s] = momento(t); for (let i = 0; i < n; i++) {
        const [fa, ca] = onde(de, i, de === para ? s : PROGRAMA[de]?.[1] + k * PASSA || s, p); let x = p[0], y = p[1], z = p[2], w = fa; const C = cor(ca); let r = C.r, v = C.g, b = C.b;
        if (de !== para) { const a = demora[i] * 0.3, m = passa(a, a + 0.7, k), [fb, cb] = onde(para, i, s, q), D = cor(cb), ar = Math.sin(m * Math.PI), chega = de < 0 ? Math.sqrt(m) : para < 0 ? 1 - Math.sqrt(1 - m) : m; x = mix(x, q[0], chega) + ar * fundo[i] * 7 * R[1]; y = mix(y, q[1], m) + (de >= 0 && para >= 0 ? ar * fundo[i] * 5 : 0); z = mix(z, q[2], chega) - ar * fundo[i] * 7 * R[0]; w = mix(w, fb, m) * (1 - 0.35 * ar); r = mix(r, D.r, m); v = mix(v, D.g, m); b = mix(b, D.b, m); }
        P.lugar.setXYZ(i, x, y, z); P.cor.setXYZ(i, r * w, v * w, b * w); P.tam.setX(i, t < 0 || t >= DURA ? 0.5 : 2.6); } P.mudou(); } };
  return api;
}
