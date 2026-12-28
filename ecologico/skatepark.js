// Skate Park do Parque Ecológico de Indaiatuba, como estava ANTES da reforma que começou em 9/11/2026 (reabre no 1º trimestre de 2027).
// Medido na foto de drone de cima (as fotos de drone não têm data; mostram a pista pintada de azul, igual ao Street View de abril de 2025).
// ESCALA: o half pipe tem vão livre de 11,4 m (informado pela Prefeitura de Indaiatuba), que na foto são 212 px → 18,6 px por metro.
// Quadro da pista, em metros: x para a direita da foto (acompanha a avenida), z para baixo da foto, y para cima. Origem: canto de cima à esquerda da foto.
// Tudo o que é "aproximado" está marcado. Sem Mini World: alturas vêm das fotos de rua, não de medida.
import * as THREE from 'three';
import { V, pinta, caixa, barra, tubo, malhaDe, juntar, matDuplo } from '../taquaral/pecas.js';

export const ESCALA = 18.6, m = (px) => px / ESCALA;
// retângulo da foto (px) → metros
export const R = (x0, y0, x1, y1) => ({ x0: m(x0), z0: m(y0), x1: m(x1), z1: m(y1) });

export const COR = { piso: 0x8e9391, azul: 0x5fc3ee, azulHalf: 0x46aee6, preto: 0x2a2e36, cinza: 0x92979a, cinzaEsc: 0x767c80, branco: 0xf1f3f2, roxo: 0x4c58c4, terra: 0xa0623f, caminho: 0xa8ac9f };

// a laje da pista (concreto liso) e o quadro do half pipe
export const LAJE = R(45, 230, 1240, 775), LAJE_HALF = R(70, 105, 372, 440);
export const HALF = { x0: m(118), x1: m(330), z0: m(112), z1: m(368), alto: 4, flat: 4.2, raio: 3.6, deckE: m(70), deckD: m(372) };

// ─── peças (px da foto de cima; h em metros, das fotos de rua e de drone; cada peça foi conferida em foto ampliada) ───
// t: caixa | rampa (sobe para o lado `d`) | quarter (curva, sobe para `d`) | pir | escada | trap (rampa em trapézio: base `r`, topo `topo`=[x0,x1] na borda `d`) | parede (painel fino)
export const PECAS = [
  // ── lado oeste: rampa longa inclinada (sobe para oeste), painel azul-roxo no alto e caixa de topo azul
  { n: 'rampa oeste, trecho de cima (com logotipo na foto)', t: 'quarter', r: R(79, 447, 156, 575), h: 1.5, d: 'w', raio: 3.2, cor: COR.cinza },
  { n: 'rampa oeste, trecho de baixo (mais estreito)', t: 'quarter', r: R(79, 575, 109, 752), h: 1.5, d: 'w', raio: 3.2, cor: COR.cinza },
  { n: 'painel azul-roxo no alto da rampa oeste', t: 'parede', r: R(44, 441, 68, 752), y0: 1.3, h: 2.6, cor: COR.roxo },
  { n: 'rampa azul (oeste): pintada de azul, sobe para o norte', t: 'rampa', r: R(148, 510, 227, 581), h: 0.9, d: 'n', cor: COR.azul },
  { n: 'rampa cinza ao lado da azul (oeste), sobe para o norte', t: 'rampa', r: R(227, 510, 281, 581), h: 0.9, d: 'n', cor: COR.cinza },
  // ── degraus baixos e rampa com faixa azul (embaixo, no meio)
  { n: 'degraus baixos (base)', t: 'caixa', r: R(300, 714, 536, 748), h: 0.35, cor: COR.preto, topo: COR.cinza },
  { n: 'degrau azul 1', t: 'caixa', r: R(349, 714, 364, 745), h: 0.36, cor: COR.azul, topo: COR.azul },
  { n: 'degrau azul 2', t: 'caixa', r: R(364, 714, 428, 745), h: 0.36, cor: COR.azul, topo: COR.azul },
  { n: 'degrau azul 3', t: 'caixa', r: R(472, 714, 493, 745), h: 0.36, cor: COR.azul, topo: COR.azul },
  { n: 'bloco alto central dos degraus', t: 'caixa', r: R(372, 700, 478, 714), h: 0.6, cor: COR.preto, topo: COR.azul },
  { n: 'borda azul da frente', t: 'caixa', r: R(298, 748, 540, 758), h: 0.03, cor: COR.azul, topo: COR.azul },
  { n: 'rampa em trapézio (sobe para o sul)', t: 'trap', r: R(380, 553, 483, 591), h: 0.45, d: 's', topo: [m(410), m(445)], cor: COR.cinzaEsc },
  { n: 'passarela azul 1', t: 'caixa', r: R(410, 591, 446, 626), h: 0.45, cor: COR.azul, topo: COR.azul },
  { n: 'passarela azul 2', t: 'caixa', r: R(410, 627, 446, 656), h: 0.3, cor: COR.azul, topo: COR.azul },
  { n: 'passarela azul 3', t: 'caixa', r: R(410, 660, 446, 700), h: 0.15, cor: COR.azul, topo: COR.azul },
  { n: 'pirâmide do meio', t: 'pir', r: R(635, 510, 731, 606), h: 0.55, cor: COR.cinza, tampa: COR.azul },
  // ── grupo de cima, no meio
  { n: 'plataforma alta ao lado do quarter', t: 'caixa', r: R(371, 228, 433, 290), h: 1.1, cor: COR.cinzaEsc, topo: COR.cinza },
  { n: 'rampa da plataforma (sobe para o norte)', t: 'rampa', r: R(371, 290, 433, 369), h: 1.1, d: 'n', cor: COR.cinza },
  { n: 'degrau baixo ao pé da plataforma', t: 'caixa', r: R(368, 369, 431, 405), h: 0.2, cor: COR.cinza, topo: COR.cinza },
  { n: 'caixa azul ao pé do quarter', t: 'caixa', r: R(371, 409, 433, 444), h: 0.02, cor: COR.azul, topo: COR.azul },
  { n: 'quarter grande do meio (faixa azul)', t: 'quarter', r: R(433, 232, 580, 410), h: 2.0, d: 'n', raio: 2.6, cor: COR.cinza, faixa: [R(472, 240, 546, 408), COR.azul] },
  { n: 'deck do quarter (lado direito)', t: 'caixa', r: R(580, 232, 616, 410), h: 2.0, cor: COR.cinza, topo: COR.cinza },
  { n: 'funbox: deck alto', t: 'caixa', r: R(618, 234, 706, 267), h: 1.1, cor: COR.cinzaEsc, topo: COR.cinza },
  { n: 'funbox: rampa côncava', t: 'rampa', r: R(618, 267, 706, 309), h: 1.1, d: 'n', cor: COR.cinza },
  { n: 'funbox: piso intermediário', t: 'caixa', r: R(618, 309, 706, 369), h: 0.5, cor: COR.cinzaEsc, topo: COR.cinza, faixa: [R(620, 309, 702, 346), COR.azul] },
  { n: 'funbox: degraus baixos', t: 'caixa', r: R(618, 382, 706, 411), h: 0.2, cor: COR.cinza, topo: COR.cinza },
  { n: 'placa azul e borracha preta ao pé do funbox', t: 'caixa', r: R(612, 412, 702, 440), h: 0.04, cor: COR.preto, topo: COR.preto, faixa: [R(612, 412, 702, 422), COR.azul] },
  { n: 'banco 1 (sobe para o norte)', t: 'rampa', r: R(725, 237, 794, 315), h: 0.9, d: 'n', cor: COR.cinza },
  { n: 'banco 2 (sobe para o norte)', t: 'rampa', r: R(725, 320, 794, 415), h: 0.9, d: 'n', cor: COR.cinza },
  // ── grupo da direita, em cima
  { n: 'ondinha (kicker curvo)', t: 'quarter', r: R(952, 248, 1016, 283), h: 0.55, d: 'n', raio: 1.6, cor: COR.cinza },
  { n: 'caixa baixa (funbox pequena)', t: 'caixa', r: R(883, 300, 975, 358), h: 0.5, cor: COR.cinzaEsc, topo: COR.cinza },
  { n: 'bloco azul da caixa baixa', t: 'caixa', r: R(960, 323, 1002, 342), h: 0.7, cor: COR.preto, topo: COR.azul },
  { n: 'pirâmide pequena (hip)', t: 'pir', r: R(933, 371, 1017, 417), h: 0.45, cor: COR.cinza },
  { n: 'ledge azul comprido', t: 'caixa', r: R(848, 415, 1090, 435), h: 0.45, cor: COR.preto, topo: COR.azul },
  { n: 'caixa azul 1', t: 'caixa', r: R(885, 432, 960, 458), h: 0.4, cor: COR.preto, topo: COR.azul },
  { n: 'caixa azul 2', t: 'caixa', r: R(975, 432, 1050, 458), h: 0.4, cor: COR.preto, topo: COR.azul },
  // ── parede curva da direita e plataforma do canto
  { n: 'rampa leste longa', t: 'quarter', r: R(1165, 248, 1242, 564), h: 1.7, d: 'e', raio: 3.2, cor: COR.cinza },
  { n: 'plataforma da direita', t: 'caixa', r: R(909, 578, 1140, 775), h: 0.03, cor: COR.cinza, topo: 0x9aa09d },
  { n: 'rampa leste do canto (sem o logotipo)', t: 'quarter', r: R(1140, 578, 1242, 775), h: 1.5, d: 'e', raio: 3.0, cor: COR.cinza },
  { n: 'caixa dupla (hubba) 1', t: 'caixa', r: R(927, 542, 973, 576), h: 0.6, cor: COR.cinza, topo: COR.cinza },
  { n: 'caixa dupla (hubba) 2', t: 'caixa', r: R(990, 542, 1032, 576), h: 0.6, cor: COR.cinza, topo: COR.cinza },
  { n: 'ponta azul da plataforma', t: 'caixa', r: R(930, 577, 1030, 587), h: 0.55, cor: COR.azul, topo: COR.azul },
  { n: 'degraus com corrimão (esquerda da plataforma)', t: 'escada', r: R(865, 590, 910, 626), h: 0.5, d: 'e', n: 2, cor: COR.cinza },
  { n: 'ledge azul da direita 1', t: 'caixa', r: R(863, 636, 957, 650), h: 0.4, cor: COR.preto, topo: COR.azul },
  { n: 'banco cinza 2', t: 'rampa', r: R(866, 655, 910, 690), h: 0.4, d: 'e', cor: COR.cinza },
  { n: 'ledge azul da direita 2', t: 'caixa', r: R(863, 690, 958, 716), h: 0.45, cor: COR.preto, topo: COR.azul },
  { n: 'ledge azul da direita 3', t: 'caixa', r: R(863, 757, 958, 768), h: 0.3, cor: COR.preto, topo: COR.azul },
];

// corrimãos brancos: [começo px, fim px, altura da base (m), altura do corrimão (m)]; base acompanha a peça onde estão
export const BARRAS = [
  [[390, 491], [475, 491], 0, 0.45], [[921, 491], [1015, 491], 0, 0.45],                 // barras soltas no chão
  [[233, 507], [288, 530], 0.55, 0.9], [[222, 575], [288, 570], 0.55, 0.9],              // caixa de topo azul (oeste)
  [[440, 625], [488, 622], 0.4, 0.9],                                                     // passarela azul
  [[620, 240], [620, 395], 1.1, 1.0], [[620, 400], [704, 400], 0.2, 1.0],                // funbox: lado oeste e frente
  [[728, 245], [728, 312], 0.9, 1.0], [[728, 332], [728, 412], 0.9, 1.0],                // bancos
  [[925, 520], [1040, 518], 0.6, 1.0],                                                    // caixa dupla
  [[1243, 252], [1243, 560], 1.7, 1.0], [[1243, 580], [1243, 772], 1.5, 1.0],            // parede leste (corrimão duplo na foto)
  [[866, 592], [908, 592], 0.5, 1.0], [[866, 622], [908, 622], 0.5, 1.0],                // degraus da plataforma
];

// ─── geometria ───
const lim = (x, a, b) => Math.max(a, Math.min(b, x));
const larg = (r) => r.x1 - r.x0, prof = (r) => r.z1 - r.z0, cx = (r) => (r.x0 + r.x1) / 2, cz = (r) => (r.z0 + r.z1) / 2;
const cax = (r, h, cor, y0 = 0) => caixa(larg(r), h - y0, prof(r), [cx(r), y0 + (h - y0) / 2, cz(r)], cor);

// extrusão de um perfil 2D [(d, y)] ao longo do retângulo: d cresce na direção `dir`
function perfil(r, dir, pts, cor) {
  const sh = new THREE.Shape(pts.map(([d, y]) => new THREE.Vector2(d, y))), L = dir === 'n' || dir === 's' ? prof(r) : larg(r), W = dir === 'n' || dir === 's' ? larg(r) : prof(r);
  const g = new THREE.ExtrudeGeometry(sh, { depth: W, bevelEnabled: false }); // d em x, y em y, largura em z (0..W)
  g.translate(0, 0, -W / 2);
  // d cresce para o lado em que a peça SOBE
  const rot = { e: 0, w: Math.PI, s: -Math.PI / 2, n: Math.PI / 2 }[dir]; g.rotateY(rot);
  const o = { e: [r.x0, r.z1 - W / 2], w: [r.x1, r.z0 + W / 2], s: [r.x0 + W / 2, r.z0], n: [r.x0 + W / 2, r.z1] }[dir];
  // `perfil` mede d a partir do lado baixo; o lado baixo é o oposto de `dir`
  g.translate(o[0], 0, o[1] - (dir === 'e' || dir === 'w' ? 0 : 0));
  return pinta(g, cor);
}
const rampaPts = (L, h) => [[0, 0], [L, 0], [L, h]];
// quarter: sai do chão em `d=0` até a altura `h` no fim, com um trecho vertical de 25 cm
function quartPts(L, h, raio, n = 16) {
  const r = Math.min(raio, L * 0.98), vert = Math.max(0, h - r), pts = [[0, 0]]; const x0 = L - r;
  for (let i = 1; i <= n; i++) { const a = (i / n) * Math.PI / 2; pts.push([x0 + Math.sin(a) * r, r - Math.cos(a) * r]); }
  if (vert > 0) pts.push([L, h]);
  pts.push([L, 0]); return pts;
}

// colunas de degraus
function escada(r, h, dir, n, cor) {
  const L = dir === 'n' || dir === 's' ? prof(r) : larg(r), out = [];
  for (let i = 0; i < n; i++) {
    const a = i / n * L, b = (i + 1) / n * L, y = h * (i + 1) / n;
    const rr = dir === 'e' ? { x0: r.x0 + a, x1: r.x0 + b, z0: r.z0, z1: r.z1 } : dir === 'w' ? { x0: r.x1 - b, x1: r.x1 - a, z0: r.z0, z1: r.z1 } : dir === 's' ? { x0: r.x0, x1: r.x1, z0: r.z0 + a, z1: r.z0 + b } : { x0: r.x0, x1: r.x1, z0: r.z1 - b, z1: r.z1 - a };
    out.push(cax(rr, y, cor));
  }
  return out;
}
// rampa em trapézio: base = retângulo r; o lado `d` (alto) estreita para topo=[xa, xb] e sobe h
function trap(r, h, d, topo, cor) {
  const B = [[r.x0, r.z0], [r.x1, r.z0], [r.x1, r.z1], [r.x0, r.z1]], zt = d === 's' ? r.z1 : r.z0, T = [[topo[0], zt], [topo[1], zt]];
  const alto = d === 's' ? [[B[3], [topo[0], r.z1]], [B[2], [topo[1], r.z1]]] : null; void alto;
  const P = d === 's' ? [[r.x0, 0, r.z0], [r.x1, 0, r.z0], [topo[1], h, r.z1], [topo[0], h, r.z1], [r.x0, 0, r.z1], [r.x1, 0, r.z1]] : [[r.x0, 0, r.z1], [r.x1, 0, r.z1], [topo[1], h, r.z0], [topo[0], h, r.z0], [r.x0, 0, r.z0], [r.x1, 0, r.z0]];
  const ix = [[0, 1, 2], [0, 2, 3], [0, 3, 4], [1, 5, 2], [3, 2, 5], [3, 5, 4]], pos = []; for (const t of ix) for (const i of t) pos.push(...P[i]);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.computeVertexNormals(); return pinta(g, cor);
}
function pir(r, h, topo, cor, tampa) {
  const out = [], w = larg(r), p = prof(r), t = Math.min(w, p) * 0.3;
  // tronco de pirâmide: quatro rampas + tampa
  const alto = new THREE.BufferGeometry(); // pirâmide truncada com a base do tamanho da peça
  const hw = w / 2, hp = p / 2, tw = w * 0.18, tp = p * 0.18, H = h;
  const P = [[-hw, 0, -hp], [hw, 0, -hp], [hw, 0, hp], [-hw, 0, hp], [-tw, H, -tp], [tw, H, -tp], [tw, H, tp], [-tw, H, tp]], ix = [[0, 1, 5, 4], [1, 2, 6, 5], [2, 3, 7, 6], [3, 0, 4, 7], [4, 5, 6, 7]];
  const pos = []; for (const q of ix) { const a = q.map((i) => P[i]); for (const k of [[0, 1, 2], [0, 2, 3]]) for (const j of k) pos.push(...a[j]); }
  alto.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); alto.computeVertexNormals(); alto.translate(cx(r), 0, cz(r));
  out.push(pinta(alto, cor));
  if (tampa) out.push(caixa(tw * 2, 0.04, tp * 2, [cx(r), H + 0.02, cz(r)], tampa));
  return out;
}

export function criarPista() {
  const lista = [], g = new THREE.Group();
  // laje
  lista.push(cax(LAJE, 0.05, COR.piso)); lista.push(cax(LAJE_HALF, 0.05, COR.piso));
  for (const p of PECAS) {
    const r = p.r;
    if (p.t === 'caixa') { lista.push(cax(r, p.h, p.cor)); if (p.topo !== p.cor) lista.push(caixa(larg(r), 0.03, prof(r), [cx(r), p.h + 0.015, cz(r)], p.topo)); }
    else if (p.t === 'rampa') lista.push(perfil(r, p.d, rampaPts(p.d === 'n' || p.d === 's' ? prof(r) : larg(r), p.h), p.cor));
    else if (p.t === 'quarter') lista.push(perfil(r, p.d, quartPts(p.d === 'n' || p.d === 's' ? prof(r) : larg(r), p.h, p.raio), p.cor));
    else if (p.t === 'pir') lista.push(...pir(r, p.h, 0, p.cor, p.tampa));
    else if (p.t === 'trap') lista.push(trap(r, p.h, p.d, p.topo, p.cor));
    else if (p.t === 'parede') lista.push(caixa(larg(r), p.h - p.y0, prof(r), [cx(r), p.y0 + (p.h - p.y0) / 2, cz(r)], p.cor));
    else if (p.t === 'escada') lista.push(...escada(r, p.h, p.d === 'n' ? 'n' : p.d, p.n, p.cor));
    if (p.faixa) { const [fr, cor] = p.faixa; lista.push(caixa(larg(fr), 0.015, prof(fr), [cx(fr), p.t === 'caixa' ? p.h + 0.045 : (p.h || 0.1) * 0.25 + 0.03, cz(fr)], cor)); }
  }
  // corrimãos brancos (poste a cada ~1,6 m, barra de cima e barra do meio)
  for (const [a, b, y0, alt] of BARRAS) {
    const A = V(m(a[0]), y0, m(a[1])), B = V(m(b[0]), y0, m(b[1])), n = Math.max(1, Math.round(A.distanceTo(B) / 1.6));
    lista.push(barra(V(A.x, y0 + alt, A.z), V(B.x, y0 + alt, B.z), 0.03, COR.branco)); if (alt > 0.6) lista.push(barra(V(A.x, y0 + alt * 0.55, A.z), V(B.x, y0 + alt * 0.55, B.z), 0.02, COR.branco));
    for (let i = 0; i <= n; i++) { const t = i / n; lista.push(barra(V(A.x + (B.x - A.x) * t, y0, A.z + (B.z - A.z) * t), V(A.x + (B.x - A.x) * t, y0 + alt, A.z + (B.z - A.z) * t), 0.02, COR.branco)); }
  }
  // half pipe: duas curvas de raio 3,6 m, flat de 4,2 m, 4 m de altura (medidas da Prefeitura); plataformas pretas de 4 m com guarda-corpo
  const H = HALF, L = H.x1 - H.x0, W = H.z1 - H.z0, r = H.raio, pf = [[H.x0, H.alto], [H.x0, r]];
  for (let i = 1; i <= 18; i++) { const a = Math.PI + (i / 18) * Math.PI / 2; pf.push([H.x0 + r + Math.cos(a) * r, r + Math.sin(a) * r]); }
  for (let i = 0; i <= 18; i++) { const a = 1.5 * Math.PI + (i / 18) * Math.PI / 2; pf.push([H.x1 - r + Math.cos(a) * r, r + Math.sin(a) * r]); }
  pf.push([H.x1, H.alto]);
  { // superfície azul (faixa ao longo de z)
    const pos = []; for (let i = 1; i < pf.length; i++) { const [xa, ya] = pf[i - 1], [xb, yb] = pf[i]; pos.push(xa, ya + 0.08, H.z0, xb, yb + 0.08, H.z0, xb, yb + 0.08, H.z1, xa, ya + 0.08, H.z0, xb, yb + 0.08, H.z1, xa, ya + 0.08, H.z1); }
    const gs = new THREE.BufferGeometry(); gs.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); gs.computeVertexNormals(); lista.push(pinta(gs, COR.azulHalf));
  }
  const dE = { x0: H.deckE, x1: H.x0, z0: H.z0 - 0.4, z1: H.z1 + 0.4 }, dD = { x0: H.x1, x1: H.deckD, z0: H.z0 - 0.4, z1: H.z1 + 0.4 };
  lista.push(cax(dE, 4.0, COR.preto), cax(dD, 4.0, COR.preto));
  for (const z of [H.z0, H.z1]) { // lados pretos (a estrutura debaixo da curva)
    const sh = new THREE.Shape([new THREE.Vector2(H.x0, 0), ...pf.map(([x, y]) => new THREE.Vector2(x, y)), new THREE.Vector2(H.x1, 0)]); const gg = new THREE.ShapeGeometry(sh); gg.translate(0, 0, z); lista.push(pinta(gg, COR.preto));
  }
  // guarda-corpos pretos no alto dos decks e escada
  const guarda = (x0, x1, z0, z1, y = 4.0) => { const a = V(x0, y + 1.1, z0), b = V(x1, y + 1.1, z1); lista.push(barra(a, b, 0.03, COR.preto)); lista.push(barra(V(x0, y + 0.55, z0), V(x1, y + 0.55, z1), 0.025, COR.preto)); const n2 = Math.max(2, Math.round(Math.hypot(x1 - x0, z1 - z0) / 1.6)); for (let i = 0; i <= n2; i++) { const t = i / n2, x = x0 + (x1 - x0) * t, z = z0 + (z1 - z0) * t; lista.push(barra(V(x, y, z), V(x, y + 1.1, z), 0.03, COR.preto)); } };
  guarda(dE.x0, dE.x1, dE.z0, dE.z0); guarda(dE.x0, dE.x1, dE.z1, dE.z1); guarda(dE.x0, dE.x0, dE.z0, dE.z1);
  guarda(dD.x0, dD.x1, dD.z0, dD.z0); guarda(dD.x0, dD.x1, dD.z1, dD.z1); guarda(dD.x1, dD.x1, dD.z0, dD.z1);
  // escadas pretas de 4 m (foto de cima e foto inclinada de drone): cada plataforma tem a sua, ao norte, descendo para longe do half
  //  esquerda: patamar no canto de cima da plataforma e lance ao longo do lado norte, descendo para leste (20 degraus)
  //  direita: lance ao longo do lado leste da plataforma, descendo para o sul (20 degraus). APROXIMADO: largura (2 m e 1,4 m) e número de degraus.
  const zN = dE.z0, patE = { x0: H.deckE + 0.1, x1: H.deckE + 1.7, z0: zN - 2.1, z1: zN }, lanceE = { x0: patE.x1, x1: patE.x1 + 6.2, z0: zN - 2.1, z1: zN - 0.1 };
  lista.push(cax(patE, 4.0, COR.preto), ...escada(lanceE, 4.0, 'w', 20, COR.preto));
  const patD = { x0: dD.x1, x1: dD.x1 + 1.4, z0: zN - 0.0, z1: zN + 1.5 }, lanceD = { x0: dD.x1, x1: dD.x1 + 1.4, z0: patD.z1, z1: patD.z1 + 5.8 };
  lista.push(cax(patD, 4.0, COR.preto), ...escada(lanceD, 4.0, 'n', 20, COR.preto));
  const corrimao = (a, b, ya, yb) => { lista.push(barra(V(a[0], ya + 1.0, a[1]), V(b[0], yb + 1.0, b[1]), 0.03, COR.preto)); for (const t of [0, 0.5, 1]) lista.push(barra(V(a[0] + (b[0] - a[0]) * t, ya + (yb - ya) * t, a[1] + (b[1] - a[1]) * t), V(a[0] + (b[0] - a[0]) * t, ya + (yb - ya) * t + 1.0, a[1] + (b[1] - a[1]) * t), 0.025, COR.preto)); };
  for (const z of [lanceE.z0, lanceE.z1]) corrimao([lanceE.x0, z], [lanceE.x1, z], 4.0, 0.2);
  for (const x of [lanceD.x0, lanceD.x1]) corrimao([x, lanceD.z0], [x, lanceD.z1], 4.0, 0.2);
  g.add(juntar(lista.map((q) => (q.index ? q.toNonIndexed() : q)), matDuplo));
  g.userData.metricas = { largura: L, vao: L };
  return g;
}
