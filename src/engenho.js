// Engenho Central de Piracicaba feito no código: os galpões de tijolo na planta do OpenStreetMap, com telhado de duas águas por vão,
// janelas em arco e as chaminés. Uma malha por material (tijolo, telha e cores por vértice): três desenhos no total.
// As medidas de altura são estimadas; a chaminé maior tem os 41 m publicados. Fatos: docs/auditoria-ruas/MARATONA-PIRACICABA.md.
import * as THREE from 'three';

// `giro` = para onde olha a frente (radianos, 0 = +z do mapa); `naves` = largura de cada vão; `altura` = do chão ao beiral de cada um
export const GALPOES = [
  { nome: 'teatro', onde: [-22.718734, -47.655965], larg: 34.9, prof: 36.9, giro: 0.891, naves: [10.4, 14.1, 10.4], altura: [7, 10.2, 7], porta: 1 },
  { nome: 'galpao', onde: [-22.718378, -47.65568], larg: 43.1, prof: 36, giro: 0.838, naves: [14.4, 14.3, 14.4], altura: [7.6, 7.6, 7.6], porta: 1 },
  { nome: 'fundos', onde: [-22.71826, -47.655992], larg: 20, prof: 62.3, giro: -0.733, naves: [20], altura: [8.6], porta: 0 }
];
export const CHAMINES = [{ onde: [-22.718119, -47.655358], altura: 41, raio: 2.1 }, { onde: [-22.718603, -47.655787], altura: 27, raio: 1.6 }];
export const INCLINA = 0.56; // subida do telhado: m por metro da beirada à cumeeira

const CREME = new THREE.Color(0xe6d6ba), VIDRO = new THREE.Color(0x24333c), VIDRO2 = new THREE.Color(0x5f7f8c), PAU = new THREE.Color(0x2f5a49), PAU2 = new THREE.Color(0x24463a), ESCURO = new THREE.Color(0x3a2a24);

// triângulos soltos: posição, normal, uv (m) e cor
class Faces {
  constructor() { this.p = []; this.n = []; this.u = []; this.c = []; }
  tri(a, b, c, cor, ua = [0, 0], ub = [0, 0], uc = [0, 0]) {
    const ab = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], ac = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
    const n = [ab[1] * ac[2] - ab[2] * ac[1], ab[2] * ac[0] - ab[0] * ac[2], ab[0] * ac[1] - ab[1] * ac[0]], L = Math.hypot(...n) || 1;
    for (const [q, w, k] of [[a, ua, 0], [b, ub, 1], [c, uc, 2]]) { const K = Array.isArray(cor) ? cor[k] : cor; this.p.push(...q); this.n.push(n[0] / L, n[1] / L, n[2] / L); this.u.push(...w); this.c.push(K.r, K.g, K.b); }
  }
  quad(a, b, c, d, cor, ua, ub, uc, ud) { const K = Array.isArray(cor) ? cor : [cor, cor, cor, cor]; this.tri(a, b, c, [K[0], K[1], K[2]], ua, ub, uc); this.tri(a, c, d, [K[0], K[2], K[3]], ua, uc, ud); }
  geometria() {
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(this.n, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(this.u, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(this.c, 3)); g.computeBoundingSphere(); return g;
  }
}
const cinza = (v) => new THREE.Color(v, v, v);
// tom do tijolo: mais escuro no pé da parede, onde a umidade sobe
const tomPe = (y) => cinza(0.66 + 0.34 * Math.max(0, Math.min(1, (y + 0.4) / 3.2)));

// uma parede: `o` = canto esquerdo de quem olha de fora, `t` = direção para a direita, `n` = para fora. ponto(x, y, d) = m ao longo, altura, para fora
const parede = (o, t, n) => (x, y, d = 0) => [o[0] + t[0] * x + n[0] * d, y, o[1] + t[1] * x + n[1] * d];
function pano(F, W, x0, x1, y0, y1, d = 0, cor = null) {
  const c0 = cor || tomPe(y0), c1 = cor || tomPe(y1); const q = (a, b) => [a, b];
  F.quad(W(x0, y0, d), W(x1, y0, d), W(x1, y1, d), W(x0, y1, d), [c0, c0, c1, c1], q(x0, y0), q(x1, y0), q(x1, y1), q(x0, y1));
}
// saliência retangular encostada na parede (pilastra, cornija, peitoril)
function ressalto(F, W, x0, x1, y0, y1, d, cor, base = 0) {
  pano(F, W, x0, x1, y0, y1, d, cor); const q = (a, b) => [a, b], k = cor || tomPe((y0 + y1) / 2);
  F.quad(W(x0, y0, base), W(x0, y0, d), W(x0, y1, d), W(x0, y1, base), k, q(0, y0), q(d, y0), q(d, y1), q(0, y1)); F.quad(W(x1, y0, d), W(x1, y0, base), W(x1, y1, base), W(x1, y1, d), k, q(0, y0), q(d, y0), q(d, y1), q(0, y1));
  F.quad(W(x0, y1, d), W(x1, y1, d), W(x1, y1, base), W(x0, y1, base), k, q(x0, 0), q(x1, 0), q(x1, d), q(x0, d)); F.quad(W(x0, y0, base), W(x1, y0, base), W(x1, y0, d), W(x0, y0, d), k, q(x0, 0), q(x1, 0), q(x1, d), q(x0, d));
}
// contorno em arco (sentido anti-horário para quem olha de fora), a partir do pé esquerdo
export function arco(xc, y0, w, h, folga = 0, n = 8) {
  const r = w / 2 + folga, yr = y0 + h - w / 2, L = [[xc - r, y0 - (folga ? folga * 0.2 : 0)], [xc + r, y0 - (folga ? folga * 0.2 : 0)]];
  for (let i = 0; i <= n; i++) { const a = Math.PI * i / n; L.push([xc + Math.cos(a) * r, yr + Math.sin(a) * r]); }
  return L;
}
// janela (ou porta) em arco: folha afundada, moldura clara para fora, caixilhos e peitoril
function abertura(C, W, xc, y0, w, h, porta = false) {
  const A = arco(xc, y0, w, h), B = arco(xc, y0, w, h, 0.26), D = 0.13, F = 0.03, m = [xc, y0 + h * 0.45];
  const tom = (y) => (porta ? PAU : VIDRO.clone().lerp(VIDRO2, Math.max(0, (y - y0) / h) ** 2));
  for (let i = 0; i < A.length; i++) { const a = A[i], b = A[(i + 1) % A.length]; C.tri(W(...m, F), W(...a, F), W(...b, F), [tom(m[1]), tom(a[1]), tom(b[1])]); }
  for (let i = 1; i < A.length; i++) { // moldura (sem a soleira)
    const j = (i + 1) % A.length, [a, b, c, d] = [A[i], A[j], B[j], B[i]];
    C.quad(W(...a, D), W(...d, D), W(...c, D), W(...b, D), CREME); C.quad(W(...d, D), W(...d, 0), W(...c, 0), W(...c, D), CREME); C.quad(W(...a, F), W(...a, D), W(...b, D), W(...b, F), CREME);
  }
  const fita = (x0, x1, a, b, cor, d = 0.07) => pano(C, W, x0, x1, a, b, d, cor), topo = y0 + h - w / 2;
  if (porta) { for (let k = 1; k < 6; k++) fita(xc - w / 2 + w * k / 6 - 0.03, xc - w / 2 + w * k / 6 + 0.03, y0, topo, PAU2, 0.05); fita(xc - w / 2, xc + w / 2, topo - 0.1, topo + 0.1, PAU2, 0.06); fita(xc - 0.05, xc + 0.05, y0, y0 + h, PAU2, 0.06); }
  else { fita(xc - 0.05, xc + 0.05, y0, y0 + h, CREME); for (const y of [y0 + (topo - y0) * 0.5, topo]) fita(xc - w / 2, xc + w / 2, y - 0.05, y + 0.05, CREME); ressalto(C, W, xc - w / 2 - 0.36, xc + w / 2 + 0.36, y0 - 0.24, y0, 0.28, CREME); }
}
// óculo redondo no alto do frontão
function oculo(C, W, xc, yc, r) {
  const N = 14, em = (k, R) => [xc + Math.cos(k / N * 2 * Math.PI) * R, yc + Math.sin(k / N * 2 * Math.PI) * R];
  for (let k = 0; k < N; k++) { const a = em(k, r), b = em(k + 1, r), c = em(k + 1, r + 0.28), d = em(k, r + 0.28); C.tri(W(xc, yc, 0.03), W(...a, 0.03), W(...b, 0.03), [VIDRO2, VIDRO, VIDRO]); C.quad(W(...a, 0.13), W(...d, 0.13), W(...c, 0.13), W(...b, 0.13), CREME); C.quad(W(...d, 0.13), W(...d, 0), W(...c, 0), W(...c, 0.13), CREME); }
  pano(C, W, xc - 0.05, xc + 0.05, yc - r, yc + r, 0.07, CREME); pano(C, W, xc - r, xc + r, yc - 0.05, yc + 0.05, 0.07, CREME);
}

// galpão com a frente em +z. T = tijolo, R = telha, C = cores
function galpao(T, R, C, { larg, prof, naves, altura, porta }) {
  const PE = -2, zf = prof / 2; let x = -larg / 2; const soma = naves.reduce((a, b) => a + b, 0), k = larg / soma;
  naves.forEach((w0, i) => {
    const w = w0 * k, H = altura[i], sobe = w / 2 * INCLINA, x0 = x, x1 = x + w; x = x1;
    for (const f of [1, -1]) { // frontões: frente e fundos
      const W = f > 0 ? parede([x0, zf], [1, 0], [0, 1]) : parede([x1, -zf], [-1, 0], [0, -1]), q = (a, b) => [a, b];
      pano(T, W, 0, w, PE, 3); pano(T, W, 0, w, 3, H); T.tri(W(0, H), W(w, H), W(w / 2, H + sobe), cinza(1), q(0, H), q(w, H), q(w / 2, H + sobe));
      for (const xp of [0, w]) ressalto(T, W, Math.max(0, xp - 0.45), Math.min(w, xp + 0.45), PE, H - 0.3, 0.3, null);
      // faixa clara acompanhando o telhado e na altura do beiral
      for (const s of [0, 1]) { const a = s ? w : 0, m = w / 2; C.quad(...(s ? [W(m, H + sobe - 0.62, 0.22), W(a, H - 0.62, 0.22), W(a, H - 0.1, 0.22), W(m, H + sobe - 0.1, 0.22)] : [W(a, H - 0.62, 0.22), W(m, H + sobe - 0.62, 0.22), W(m, H + sobe - 0.1, 0.22), W(a, H - 0.1, 0.22)]), CREME); }
      ressalto(C, W, 0, w, H - 0.55, H - 0.2, 0.2, CREME); if (f < 0) continue;
      const alto = H > 9, jl = Math.min(1.7, w * 0.13), n = w > 13 ? 4 : 2;
      if (i === porta || naves.length === 1) abertura(C, W, w / 2, 0, w > 13 ? 3.6 : 3, 4.6, true); else abertura(C, W, w / 2, 1.2, jl * 1.15, 3.5);
      for (let j = 0; j < n; j++) { const lado = j < n / 2 ? -1 : 1, passo = n === 4 ? [0.2, 0.36][j % 2 === (lado < 0 ? 1 : 0) ? 0 : 1] : 0.3; abertura(C, W, w / 2 + lado * w * passo, 1.2, jl, 3.5); }
      if (alto) for (const v of [-0.3, 0, 0.3]) abertura(C, W, w / 2 + w * v, 6, jl * 0.9, 2.5);
      oculo(C, W, w / 2, H + sobe * 0.42, Math.min(0.95, sobe * 0.26));
    }
    // laterais: as duas de fora inteiras; entre vãos de altura diferente, só o pedaço que aparece por cima do telhado do vizinho
    for (const l of [-1, 1]) {
      const viz = altura[i + l], W = l < 0 ? parede([x0, -zf], [0, 1], [-1, 0]) : parede([x1, zf], [0, -1], [1, 0]);
      if (viz == null) {
        pano(T, W, 0, prof, PE, 3); pano(T, W, 0, prof, 3, H); ressalto(C, W, 0, prof, H - 0.55, H - 0.2, 0.2, CREME);
        const n = Math.round(prof / 5.2), p = prof / n; for (let j = 0; j <= n; j++) { ressalto(T, W, Math.max(0, j * p - 0.35), Math.min(prof, j * p + 0.35), PE, H - 0.55, 0.28, null); if (j < n) abertura(C, W, (j + 0.5) * p, 1.3, 1.6, Math.min(4, H - 3)); }
      } else if (viz < H - 0.5) { pano(T, W, 0, prof, viz, H, 0, cinza(0.92)); for (let j = 0; j < 6; j++) { const a = prof * (j + 0.5) / 6; pano(C, W, a - 1.5, a + 1.5, viz + 0.9, H - 0.7, 0.05, VIDRO); } }
    }
    // telhado de duas águas, com beiral; a cumeeira central mais alta leva o lanternim
    const b = 0.6, zb = zf + 0.7, desce = (l) => (altura[i + l] == null || altura[i + l] < H - 0.5 ? b : 0), yb = (l) => H - desce(l) * INCLINA, xm = (x0 + x1) / 2, comp = Math.hypot(w / 2, sobe);
    const agua = (xa, ya, xb, yb2, z0, z1, tom) => { const L = Math.hypot(xb - xa, yb2 - ya); R.quad([xa, ya, z1], [xb, yb2, z1], [xb, yb2, z0], [xa, ya, z0], tom, [z1, 0], [z1, L], [z0, L], [z0, 0]); };
    const TOM = [cinza(0.82), cinza(1), cinza(1), cinza(0.82)];
    agua(x0 - desce(-1), yb(-1) + 0.12, xm, H + sobe + 0.12, -zb, zb, TOM); agua(x1 + desce(1), yb(1) + 0.12, xm, H + sobe + 0.12, zb, -zb, TOM);
    for (const f of [1, -1]) for (const [xa, ya] of [[x0 - desce(-1), yb(-1)], [x1 + desce(1), yb(1)]]) { // testeira
      const z = f * zb, P = [[xa, ya - 0.12, z], [xm, H + sobe - 0.12, z], [xm, H + sobe + 0.13, z], [xa, ya + 0.13, z]]; if ((xa < xm) !== (f > 0)) P.reverse(); C.quad(...P, ESCURO);
    }
    if (H > 9 || naves.length === 1) { // lanternim
      const lw = 1.5, ly = H + sobe - lw * INCLINA, zl = zf - 4, lh = 1.5;
      for (const l of [-1, 1]) { const W = l < 0 ? parede([xm - lw, -zl], [0, 1], [-1, 0]) : parede([xm + lw, zl], [0, -1], [1, 0]); pano(C, W, 0, 2 * zl, ly - 0.1, ly + lh, 0, ESCURO); for (let y = 0.35; y < lh; y += 0.42) pano(C, W, 0, 2 * zl, ly + y, ly + y + 0.16, 0.06, CREME); agua(xm + l * (lw + 0.4), ly + lh - 0.2, xm, ly + lh + 0.75, l < 0 ? -zl - 0.3 : zl + 0.3, l < 0 ? zl + 0.3 : -zl - 0.3, cinza(0.95)); }
      for (const f of [1, -1]) { const W = f > 0 ? parede([xm - lw, zl], [1, 0], [0, 1]) : parede([xm + lw, -zl], [-1, 0], [0, -1]); pano(T, W, 0, 2 * lw, ly - 0.3, ly + lh, 0, cinza(0.9)); T.tri(W(0, ly + lh), W(2 * lw, ly + lh), W(lw, ly + lh + 0.75), cinza(0.9), [0, 0], [3, 0], [1.5, 1]); }
    }
  });
}
// chaminé redonda sobre base quadrada: afina para cima e abre na coroa
export function perfilChamine(h, r) { const b = Math.min(5, h * 0.14), t = r * 0.62; return [[r * 1.02, b], [r * 1.02, b + 0.5], [r * 0.97, b + 0.5], [t, h - 2.6], [t * 1.2, h - 2.3], [t * 1.2, h - 1.9], [t * 1.04, h - 1.7], [t * 1.04, h - 0.9], [t * 1.36, h - 0.5], [t * 1.36, h], [t * 0.8, h]]; }
function chamine(T, C, { altura: h, raio: r }, x, y, z) {
  const N = 18, P = perfilChamine(h, r), v = [0]; for (let i = 1; i < P.length; i++) v.push(v[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]));
  const em = ([R, Y], k) => [x + Math.sin(k / N * 2 * Math.PI) * R, y + Y, z + Math.cos(k / N * 2 * Math.PI) * R], volta = 2 * Math.PI * r;
  for (let i = 1; i < P.length; i++) { const claro = i === 4 || i === 5 || i === 8 || i === 9, tom = cinza(i > 9 ? 0.25 : 1 - 0.3 * Math.max(0, (P[i][1] - h * 0.8) / (h * 0.2))); for (let k = 0; k < N; k++) (claro ? C : T).quad(em(P[i - 1], k), em(P[i - 1], k + 1), em(P[i], k + 1), em(P[i], k), claro ? CREME : tom, [k / N * volta, v[i - 1]], [(k + 1) / N * volta, v[i - 1]], [(k + 1) / N * volta, v[i]], [k / N * volta, v[i]]); }
  const L = r * 1.25, b = P[0][1]; for (const [o, t, n] of [[[x - L, z + L], [1, 0], [0, 1]], [[x + L, z + L], [0, -1], [1, 0]], [[x + L, z - L], [-1, 0], [0, -1]], [[x - L, z - L], [0, 1], [-1, 0]]]) {
    const W0 = parede(o, t, n), W = (a, q, d) => { const p = W0(a, q, d); p[1] += y; return p; }; pano(T, W, 0, 2 * L, -2, 2.2); pano(T, W, 0, 2 * L, 2.2, b); ressalto(C, W, -0.12, 2 * L + 0.12, b - 0.35, b, 0.12, CREME); abertura(C, W, L, 0.6, 1.1, 2.1);
  }
  C.quad([x - L, y + b, z + L], [x + L, y + b, z + L], [x + L, y + b, z - L], [x - L, y + b, z - L], CREME);
}

const TIJOLO = 2.3, TELHA = 2.4; // m por repetição (um pouco maior que o de verdade, para aparecer de longe)
// `lugar(lat, lon)` = { x, z }; `chao(x, z)` = altura do chão desenhado. Devolve { grupo, malhas, triangulos, descartar }
export function criarEngenho({ lugar, chao, texturas = true }) {
  const T = new Faces(), R = new Faces(), C = new Faces(), O = lugar(...GALPOES[0].onde), y0 = chao(O.x, O.z);
  const v = new THREE.Vector3(), m = new THREE.Matrix4(), n3 = new THREE.Matrix3();
  for (const g of GALPOES) {
    const L = [new Faces(), new Faces(), new Faces()], q = lugar(...g.onde); galpao(...L, g);
    m.makeRotationY(g.giro).setPosition(q.x - O.x, nivelDoLote(q, g, chao) - y0, q.z - O.z); n3.getNormalMatrix(m);
    [T, R, C].forEach((D, i) => { const F = L[i]; for (let k = 0; k < F.p.length; k += 3) { v.fromArray(F.p, k).applyMatrix4(m); D.p.push(v.x, v.y, v.z); v.fromArray(F.n, k).applyMatrix3(n3); D.n.push(v.x, v.y, v.z); } for (const a of ['u', 'c']) for (const w of F[a]) D[a].push(w); });
  }
  for (const c of CHAMINES) { const q = lugar(...c.onde); chamine(T, C, c, q.x - O.x, chao(q.x, q.z) - y0, q.z - O.z); }
  const tex = (url, m2) => { if (!texturas || typeof document === 'undefined') return null; const t = new THREE.TextureLoader().load(url); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(1 / m2, 1 / m2); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };
  const mats = [new THREE.MeshStandardMaterial({ map: tex('/texturas/engenho/tijolo.webp', TIJOLO), vertexColors: true, roughness: 0.95 }), new THREE.MeshStandardMaterial({ map: tex('/texturas/engenho/telha.webp', TELHA), vertexColors: true, roughness: 0.95, side: THREE.DoubleSide }), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.7 })];
  const grupo = new THREE.Group(); grupo.name = 'engenho-central'; grupo.position.set(O.x, y0, O.z);
  const malhas = [T, R, C].map((F, i) => { const o = new THREE.Mesh(F.geometria(), mats[i]); o.castShadow = i < 2; o.receiveShadow = true; o.name = ['tijolo', 'telha', 'detalhes'][i]; grupo.add(o); return o; });
  return { grupo, malhas, triangulos: (T.p.length + R.p.length + C.p.length) / 9, descartar() { grupo.removeFromParent(); for (const o of malhas) { o.geometry.dispose(); o.material.map?.dispose(); o.material.dispose(); } } };
}
// o piso do galpão fica na altura do chão da frente dele (o fundo entra no barranco)
function nivelDoLote(q, g, chao) { const fx = Math.sin(g.giro), fz = Math.cos(g.giro), rx = fz, rz = -fx, L = [-0.45, 0, 0.45].map((k) => chao(q.x + fx * g.prof / 2 + rx * g.larg * k, q.z + fz * g.prof / 2 + rz * g.larg * k)); return Math.max(...L); }
// cantos de cada galpão e chaminé no mapa, com `folga` m em volta: para tirar casa, árvore e torcida
export function dentroDoEngenho(lugares, x, z, folga = 0) {
  return lugares.some(({ x: X, z: Z, giro, larg, prof }) => { const dx = x - X, dz = z - Z, a = dx * Math.cos(giro) - dz * Math.sin(giro), b = dx * Math.sin(giro) + dz * Math.cos(giro); return Math.abs(a) < larg / 2 + folga && Math.abs(b) < prof / 2 + folga; });
}
export const lugaresDoEngenho = (lugar) => [...GALPOES.map((g) => ({ ...lugar(...g.onde), giro: g.giro, larg: g.larg, prof: g.prof })), ...CHAMINES.map((c) => ({ ...lugar(...c.onde), giro: GALPOES[0].giro, larg: c.raio * 2.5, prof: c.raio * 2.5 }))];
