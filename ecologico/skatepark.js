// Desenho do Skate Park a partir das medidas de perfis.js.
import * as THREE from 'three';
import * as K from '../taquaral/pecas.js';
import { TEMAS, criarMural } from './pintura.js';
import { COR, LAJE, HALF, PECAS, BARRAS, TRONCOS, lerp } from './perfis.js';

export { COR, LAJE, HALF, PECAS, BARRAS };
const { azul: AZ, preto: PT, branco: BR } = COR, { V, juntar, matDuplo } = K;
// pintura nova (pintura.js): `troca` muda a tinta de cada peça e `mural` guarda as paredes que recebem desenho. Sem tema, as cores são as reais.
let troca = (c) => c, mural = null;
const pinta = (g, c) => K.pinta(g, troca(c)), caixa = (w, h, l, p, c, ry) => K.caixa(w, h, l, p, troca(c), ry), barra = (a, b, r, c, ...m) => K.barra(a, b, r, troca(c, 1), ...m);

// ─── geometria ───
const tri = (P, cor) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P.flat(), 3)); g.computeVertexNormals(); return pinta(g, cor); };
const quad = (a, b, c, d, cor) => tri([a, b, c, a, c, d], cor);
// a mesma superfície com desenho: uv = [esquerda → direita de quem olha, baixo → alto]
const quadMural = (qual, a, b, c, d, uv) => { const g = K.pinta(tri([a, b, c, a, c, d], 0xffffff), 0xffffff); g.setAttribute('uv', new THREE.Float32BufferAttribute([uv[0], uv[1], uv[2], uv[0], uv[2], uv[3]].flat(), 2)); (mural[qual] ??= []).push(g); };
const PAREDE = { 'oeste: deck e rampa reta': ['oeste', 3.35, 7.41, -1], 'curva leste longa': ['leste', 62.9, 65.2, 1], 'plataforma alta e curva leste': ['fundo', 61.9, 65.2, 1] }; // peça: [desenho, começo, fim, lado de quem olha]
const comprido = (s) => s.reduce((o, [u, h], i) => (o.push(i ? o[i - 1] + Math.hypot(u - s[i - 1][0], h - s[i - 1][1]) : 0), o), []);
export const medidaMural = (n) => { const [, a, b] = PAREDE[n], p = PECAS.find((q) => q.n === n), s = p.pts.filter(([u]) => u >= a - 1e-6 && u <= b + 1e-6), d = comprido(s); return [p.v1 - p.v0, d[d.length - 1]]; };
function solido(p, L, y0 = 0) {
  const P = (u, h, v) => (p.eixo === 'x' ? [u, h, v] : [v, h, u]), lado = p.lado ?? PT, s = p.pts, c = (u) => (typeof p.cor === 'function' ? p.cor(u) : p.cor), M = mural && PAREDE[p.n], ms = M && s.filter(([u]) => u >= M[1] - 1e-6 && u <= M[2] + 1e-6), md = M && comprido(ms), mt = M && md[md.length - 1];
  for (let i = 1; i < s.length; i++) {
    const [a, ha] = s[i - 1], [b, hb] = s[i]; if (M && a >= M[1] - 1e-6 && b <= M[2] + 1e-6) { const k = ms.indexOf(s[i - 1]), sobe = M[3] > 0, A = sobe ? md[k] / mt : 1 - md[k] / mt, B = sobe ? md[k + 1] / mt : 1 - md[k + 1] / mt, e = sobe ? 0 : 1; quadMural(M[0], P(a, ha, p.v0), P(a, ha, p.v1), P(b, hb, p.v1), P(b, hb, p.v0), [[e, A], [1 - e, A], [1 - e, B], [e, B]]); } else if (!p.pintado?.(ha, hb)) L.push(quad(P(a, ha, p.v0), P(a, ha, p.v1), P(b, hb, p.v1), P(b, hb, p.v0), c((a + b) / 2)));
    for (const v of [p.v0, p.v1]) L.push(quad(P(a, y0, v), P(b, y0, v), P(b, hb, v), P(a, ha, v), lado));
    if (p.borda) for (const v of [p.v0, p.v1]) L.push(barra(V(...P(a, ha, v)), V(...P(b, hb, v)), 0.07, BR, 0.07, 5));
  }
  if (!p.semPonta) for (const [u, h] of [s[0], s[s.length - 1]]) if (h > y0 + 0.03) { L.push(quad(P(u, y0, p.v0), P(u, y0, p.v1), P(u, h, p.v1), P(u, h, p.v0), lado)); if (p.borda || p.bordaU) L.push(barra(V(...P(u, h, p.v0)), V(...P(u, h, p.v1)), 0.07, BR, 0.07, 5)); }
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
  if (mural) { // cada metade do U é uma parede inteira, do meio do fundo até a borda
    const F = [...s]; F.splice(46, 0, [(H.x0 + H.x1) / 2, y]); const d = comprido(F), t = d[d.length - 1], m = d[46];
    for (let i = 1; i < F.length; i++) { const [a, ha] = F[i - 1], [b, hb] = F[i], O = i <= 46, A = O ? 1 - d[i - 1] / m : (d[i - 1] - m) / (t - m), B = O ? 1 - d[i] / m : (d[i] - m) / (t - m), e = O ? 1 : 0; if (d[i] - d[i - 1] > 1e-6) quadMural(O ? 'halfO' : 'halfL', [a, ha, H.z0], [a, ha, H.z1], [b, hb, H.z1], [b, hb, H.z0], [[e, A], [1 - e, A], [1 - e, B], [e, B]]); }
    solido({ ...lisa, v0: H.z0, v1: H.z1, pts: s, cor: COR.azulHalf, semPonta: 1, pintado: () => true }, L);
  } else {
  // faixa quadriculada laranja: é pintura, então a própria parede é cortada em quadrados de cor, sem nada colado por cima
  const Q = 0.105, linhas = [0, 1, 2, 3].map((j) => topo - 0.16 - Q * j) /* medido na foto de perto do half */, recuo = (h) => (h >= y + H.raio ? 0 : H.raio * (1 - Math.cos(Math.asin((y + H.raio - h) / H.raio))));
  const alto = linhas[0], baixo = linhas[3], perfil = [...s.filter(([, h]) => h > alto || h < baixo), ...linhas.flatMap((h) => [[H.x0 + recuo(h), h], [H.x1 - recuo(h), h]])].sort((a, b) => a[0] - b[0] || (a[0] < 10 ? b[1] - a[1] : a[1] - b[1]));
  solido({ ...lisa, v0: H.z0, v1: H.z1, pts: perfil, cor: COR.azulHalf, semPonta: 1, pintado: (a, b) => Math.max(a, b) <= alto + 1e-6 && Math.min(a, b) >= baixo - 1e-6 }, L);
  for (const [x, k] of [[H.x0, 1], [H.x1, -1]]) for (let j = 0; j < 3; j++) for (let i = 0; H.z0 + i * Q < H.z1 - 1e-6; i++) { const [h0, h1] = [linhas[j], linhas[j + 1]], [z0, z1] = [H.z0 + i * Q, Math.min(H.z1, H.z0 + (i + 1) * Q)], [a, b] = [x + k * recuo(h0), x + k * recuo(h1)]; L.push(quad([a, h0, z0], [a, h0, z1], [b, h1, z1], [b, h1, z0], (i + j) % 2 ? COR.azulHalf : COR.laranja)); } // sem tampa: a parede de cima já é vertical
  }
  for (const v of [H.z0, H.z1]) for (let i = 1; i < s.length; i++) L.push(barra(V(...[s[i - 1][0], s[i - 1][1], v]), V(s[i][0], s[i][1], v), 0.05, PT));
  for (const x of [7.35, 12.1]) L.push(caixa(0.08, 0.03, H.z1 - H.z0, [x, y + 0.012 + (x < 7.9 ? 0.05 : 0), (H.z0 + H.z1) / 2], PT));
  for (const [a, b] of [[H.deckE, H.x0 - 0.03], [H.x1 + 0.03, H.deckD]]) solido({ ...lisa, v0: H.z0, v1: H.z1, pts: [[a, topo], [b, topo]], cor: COR.deck }, L);
  // fachada azul do lado da quadra, com portas claras (foto recente; letreiro de fora)
  L.push(caixa(0.06, topo - 0.05, H.z1 - H.z0, [H.deckE - 0.03, topo / 2, (H.z0 + H.z1) / 2], COR.predio));
  if (mural) { const x = H.deckE - 0.063, h = topo - 0.025; quadMural('fachada', [x, 0.025, H.z0], [x, 0.025, H.z1], [x, h, H.z1], [x, h, H.z0], [[0, 0], [1, 0], [1, 1], [0, 1]]); }
  // portas (as claras são venezianas) e janelas altas de veneziana, medidas no Street View de abril de 2025: aqui ficam os banheiros
  for (const [z, c, l] of [[12.85, 0xe8ecee, 0.95], [15.5, 0x2b2d35, 0.85], [21.25, 0x2b2d35, 0.75], [23.5, 0xe8ecee, 0.9]]) { L.push(caixa(0.05, 2.1, l, [H.deckE - 0.07, 1.05, z], c)); if (c === 0xe8ecee) for (let i = 0; i < 12; i++) L.push(caixa(0.02, 0.05, l - 0.2, [H.deckE - 0.1, 0.35 + i * 0.13, z], 0xcdd4d8)); }
  for (const z of [12.8, 13.9, 15.65, 16.8, 19.75, 20.9, 22.65, 23.75]) { L.push(caixa(0.05, 0.5, 0.78, [H.deckE - 0.07, 3.05, z], 0xe8ecee)); for (let i = 0; i < 4; i++) L.push(caixa(0.02, 0.05, 0.66, [H.deckE - 0.1, 2.88 + i * 0.115, z], 0xaab4bb)); }
  const g = (p, alt = 1.08) => { corrimao({ p: p.map(([x, z]) => [x, topo, z]), alt, pr: 1 }, L); for (let i = 1; i < p.length; i++) for (const h of [0.27, 0.54, 0.81]) L.push(barra(V(p[i - 1][0], topo + h, p[i - 1][1]), V(p[i][0], topo + h, p[i][1]), 0.034, PT)); }; // 4 barras de 27 em 27 cm
  g([[H.x0 - 0.1, H.z1 - 0.05], [H.deckE + 0.05, H.z1 - 0.05], [H.deckE + 0.05, H.z0 + 0.05]]); g([[3.3, H.z0 + 0.05], [H.x0 - 0.1, H.z0 + 0.05]]);
  g([[H.x1 + 0.1, H.z1 - 0.05], [H.deckD - 0.05, H.z1 - 0.05], [H.deckD - 0.05, H.z0 + 1.5]]); g([[H.x1 + 0.1, H.z0 + 0.05], [H.deckD, H.z0 + 0.05]]);
  // bancos azuis nos decks, com o guarda-corpo mais alto atrás
  for (const x of [H.deckE + 0.4, H.deckD - 0.4]) for (const z of [14.6, 21.9]) { L.push(caixa(0.4, 0.05, 2.1, [x, topo + 0.45, z], AZ)); for (const k of [-0.8, 0.8]) L.push(caixa(0.3, 0.43, 0.06, [x, topo + 0.21, z + k], PT)); const xf = x < 9 ? H.deckE + 0.05 : H.deckD - 0.05; corrimao({ p: [[xf, topo, z - 1.1], [xf, topo, z + 1.1]], alt: 1.62, pr: 1 }, L); L.push(barra(V(xf, topo + 1.35, z - 1.1), V(xf, topo + 1.35, z + 1.1), 0.034, PT)); }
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

// altura do piso em qualquer ponto da pista (o que estiver mais alto), para quem anda
const noPerfil = (pts, u) => { for (let i = 1; i < pts.length; i++) { const [a, ha] = pts[i - 1], [b, hb] = pts[i]; if (u >= a && u <= b) return lerp(ha, hb, (u - a) / (b - a || 1)); } return 0; };
export function alturaPista(x, z) {
  let h = 0; for (const p of PECAS) { const [u, v] = p.eixo === 'x' ? [x, z] : [z, x]; if (v >= p.v0 && v <= p.v1) h = Math.max(h, noPerfil(p.pts, u)); }
  const H = HALF; if (z > H.z0 && z < H.z1 && x > H.deckE && x < H.deckD) { const d = Math.min(x - H.x0, H.x1 - x), t = H.base + H.alto; h = d <= 0 ? t : d < H.raio ? H.base + H.raio - Math.sqrt(H.raio ** 2 - (H.raio - d) ** 2) : H.base; }
  for (const { b, t, h: m } of TRONCOS) if (x > b[0] && x < b[2] && z > b[1] && z < b[3]) h = Math.max(h, m * Math.min(1, (x - b[0]) / (t[0] - b[0]), (b[2] - x) / (b[2] - t[2]), (z - b[1]) / (t[1] - b[1]), t[3] < b[3] ? (b[3] - z) / (b[3] - t[3]) : 1));
  return h;
}

// tema: undefined = cores reais; 'ipe' | 'lago' | 'rua' = proposta de pintura nova (pintura.js). veste(textura) → material com o grão do concreto
export function criarPista(mat = matDuplo, sai = {}, { tema, veste, leve } = {}) {
  const L = [], g = new THREE.Group(), T = TEMAS[tema], LX = LAJE.x1 - LAJE.x0, LZ = LAJE.z1 - LAJE.z0; let n = 0; mural = T ? {} : null; troca = (c) => c;
  if (T) troca = (c, tubo) => (c === AZ || c === COR.azulHalf ? T.acentos[n % T.acentos.length] : c === PT && !tubo ? T.lado : c === COR.deck ? T.deck : c === COR.predio ? T.acentos[0] : c);
  { // com tema, a chapa pintada (y = 0) cobre a laje: a 2 mm uma da outra a placa de vídeo trocava as duas perto da lente e a pintura sumia. A laje fica 4 cm abaixo e só a beirada (12 cm) chega em cima
    const cx = (LAJE.x0 + LAJE.x1) / 2, cz = (LAJE.z0 + LAJE.z1) / 2, B = 0.12; L.push(caixa(LX, T ? 0.16 : 0.2, LZ, [cx, T ? -0.12 : -0.1, cz], COR.piso));
    if (T) for (const s of [-1, 1]) L.push(caixa(LX, 0.198, B, [cx, -0.101, cz + s * (LZ - B) / 2], COR.piso), caixa(B, 0.198, LZ - 2 * B, [cx + s * (LX - B) / 2, -0.101, cz], COR.piso));
  }
  if (T) quadMural('piso', [LAJE.x0, 0, LAJE.z0], [LAJE.x0, 0, LAJE.z1], [LAJE.x1, 0, LAJE.z1], [LAJE.x1, 0, LAJE.z0], [[0, 1], [0, 0], [1, 0], [1, 1]]);
  L.push(caixa(HALF.deckD - HALF.deckE, 0.2, 17.4 - HALF.z0, [(HALF.deckE + HALF.deckD) / 2, -0.1, (17.4 + HALF.z0) / 2], COR.piso));
  for (const p of PECAS) { n++; solido(p, L); }
  for (const b of BARRAS) corrimao(b, L);
  for (const { b, t, h, lados } of TRONCOS) { n++; tronco(b, t, h, lados, AZ, L); }
  n = 0; halfPipe(L);
  const plano = (q) => (q.index ? q.toNonIndexed() : q); sai.pecas = L; g.add(juntar(L.map(plano), mat));
  if (T) { const H = HALF, d = H.z1 - H.z0, m = H.alto - H.raio + H.raio * Math.PI / 2 + H.flat / 2, MED = { piso: [LX, LZ], halfO: [d, m], halfL: [d, m], fachada: [d, H.base + H.alto - 0.05], ...Object.fromEntries(Object.entries(PAREDE).map(([k, [q]]) => [q, medidaMural(k)])) }; for (const [q, l] of Object.entries(mural)) g.add(juntar(l, criarMural(tema, q, ...MED[q], veste, { fundo: q === 'piso' ? COR.piso : undefined, leve }))); }
  mural = null; troca = (c) => c; return g;
}
