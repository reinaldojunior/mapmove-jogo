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

export const COR = { piso: 0x9da19d, azul: 0x5fc3ee, azulHalf: 0x46aee6, preto: 0x2a2e36, cinza: 0x92979a, cinzaEsc: 0x767c80, branco: 0xf1f3f2, roxo: 0x4c58c4, terra: 0xa0623f, caminho: 0xa8ac9f };

// a laje da pista (concreto liso) e o quadro do half pipe
export const LAJE = R(45, 230, 1240, 775), LAJE_HALF = R(70, 105, 372, 440);
export const HALF = { x0: m(118), x1: m(330), z0: m(112), z1: m(368), alto: 4, flat: 4.2, raio: 3.6, deckE: m(70), deckD: m(372) };

// ─── peças (px da foto de cima; h em metros, das fotos de rua) ───
// t: caixa | rampa (sobe para o lado `d`) | quarter (curva, sobe para `d`) | pir | escada
export const PECAS = [
  // grupo de cima, à esquerda do meio
  { n: 'plataforma ao lado do quarter', t: 'caixa', r: R(372, 232, 436, 370), h: 1.1, cor: COR.cinzaEsc, topo: COR.cinza },
  { n: 'quarter grande do meio (faixa azul)', t: 'quarter', r: R(436, 232, 616, 410), h: 2.0, d: 'n', raio: 2.4, cor: COR.cinza, faixa: [R(472, 240, 546, 408), COR.azul] },
  { n: 'caixa azul ao pé do quarter', t: 'caixa', r: R(370, 408, 433, 445), h: 0.3, cor: COR.azul, topo: COR.azul },
  { n: 'funbox com rampas', t: 'caixa', r: R(618, 235, 706, 410), h: 1.0, cor: COR.cinza, topo: COR.cinza, faixa: [R(620, 308, 702, 345), COR.azul] },
  { n: 'rampa preta aos pés do funbox', t: 'rampa', r: R(610, 410, 700, 440), h: 0.2, d: 'n', cor: COR.preto },
  { n: 'bancos pequenos 1', t: 'rampa', r: R(725, 240, 790, 312), h: 0.9, d: 'e', cor: COR.cinza },
  { n: 'bancos pequenos 2', t: 'rampa', r: R(725, 335, 790, 415), h: 0.9, d: 'e', cor: COR.cinza },
  // grupo da direita, em cima
  { n: 'kicker', t: 'rampa', r: R(950, 247, 1016, 283), h: 0.5, d: 'n', cor: COR.cinza },
  { n: 'funbox pequena', t: 'rampa', r: R(883, 298, 975, 358), h: 0.5, d: 'e', cor: COR.cinza },
  { n: 'ponta azul da funbox pequena', t: 'caixa', r: R(960, 322, 1000, 345), h: 0.45, cor: COR.azul, topo: COR.azul },
  { n: 'rampa em cunha da T', t: 'rampa', r: R(940, 372, 1020, 415), h: 0.5, d: 'n', cor: COR.cinza },
  { n: 'ledge azul comprido', t: 'caixa', r: R(848, 415, 1090, 432), h: 0.45, cor: COR.preto, topo: COR.azul },
  { n: 'caixa azul 1', t: 'caixa', r: R(888, 432, 960, 457), h: 0.4, cor: COR.preto, topo: COR.azul },
  { n: 'caixa azul 2', t: 'caixa', r: R(975, 432, 1050, 457), h: 0.4, cor: COR.preto, topo: COR.azul },
  // parede curva da direita
  { n: 'curva da parede leste', t: 'quarter', r: R(1170, 250, 1245, 550), h: 1.7, d: 'e', raio: 2.2, cor: COR.cinza },
  // lado oeste e meio
  { n: 'rampa oeste (sem o logotipo)', t: 'quarter', r: R(45, 442, 112, 752), h: 1.5, d: 'w', raio: 2.2, cor: COR.cinza },
  { n: 'kicker com trilhos (oeste)', t: 'rampa', r: R(150, 505, 290, 585), h: 0.55, d: 'n', cor: COR.cinza, faixa: [R(150, 532, 228, 582), COR.azul] },
  { n: 'pirâmide do meio', t: 'pir', r: R(635, 510, 731, 606), h: 0.5, topo: 1.4, cor: COR.cinza, tampa: COR.azul },
  { n: 'pirâmide com escada azul', t: 'pir', r: R(380, 555, 482, 592), h: 0.45, topo: 1.5, cor: COR.cinza },
  { n: 'degraus azuis', t: 'escada', r: R(410, 590, 446, 700), h: 0.45, d: 's', n: 3, cor: COR.azul },
  { n: 'escadaria de baixo (azul)', t: 'escada', r: R(300, 696, 536, 760), h: 0.75, d: 'n', n: 4, cor: COR.cinza, faixa: [R(300, 745, 530, 760), COR.azul] },
  // plataforma baixa do lado direito
  { n: 'plataforma da direita', t: 'caixa', r: R(905, 578, 1140, 775), h: 0.25, cor: COR.cinza, topo: 0xa4a8a4 },
  { n: 'rampa leste (sem o logotipo)', t: 'quarter', r: R(1140, 578, 1240, 775), h: 1.5, d: 'e', raio: 2.2, cor: COR.cinza },
  { n: 'escada com corrimão (direita)', t: 'escada', r: R(870, 598, 905, 640), h: 0.4, d: 'e', n: 2, cor: COR.cinza },
  { n: 'ledge azul da direita 1', t: 'caixa', r: R(865, 635, 958, 648), h: 0.4, cor: COR.preto, topo: COR.azul },
  { n: 'ledge azul da direita 2', t: 'caixa', r: R(865, 688, 958, 716), h: 0.45, cor: COR.preto, topo: COR.azul },
  { n: 'ledge azul da direita 3', t: 'caixa', r: R(865, 757, 958, 768), h: 0.35, cor: COR.preto, topo: COR.azul },
];

// corrimãos soltos (px do começo e do fim; altura 0,5 m) e corrimões das escadas
export const BARRAS = [
  [[390, 491], [475, 491], 0.45], [[921, 491], [1015, 491], 0.45],
  [[233, 507], [288, 530], 0.62], [[222, 575], [288, 570], 0.62],
  [[925, 535], [1040, 520], 0.62], [[440, 625], [488, 625], 0.7],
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
    else if (p.t === 'pir') lista.push(...pir(r, p.topo, p.h, p.cor, p.tampa));
    else if (p.t === 'escada') lista.push(...escada(r, p.h, p.d === 'n' ? 'n' : p.d, p.n, p.cor));
    if (p.faixa) { const [fr, cor] = p.faixa; lista.push(caixa(larg(fr), 0.015, prof(fr), [cx(fr), (p.h || 0.1) * 0.25 + 0.03, cz(fr)], cor)); }
  }
  // corrimãos soltos
  for (const [a, b, h] of BARRAS) {
    const A = V(m(a[0]), h, m(a[1])), B = V(m(b[0]), h, m(b[1]));
    lista.push(barra(A, B, 0.025, COR.branco)); for (const P of [A, B]) lista.push(barra(V(P.x, 0, P.z), P, 0.02, COR.branco));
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
