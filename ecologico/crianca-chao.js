// Pisos do Parque da Criança: piso xadrez, praça com canteiros e quadras pintadas, calçada do labirinto, frente do castelo em faixas coloridas, calçadão vermelho e cinza, beira da piscina e os caminhos de concreto.
// Os pisos dos patamares são planos, em altura própria (o chão embaixo é uma grade de 2,5 m e faria a beira ondular); os outros acompanham o terreno. Medidas em crianca-lugares.js.
import * as THREE from 'three';
import * as K from './crianca-lugares.js';
import { CORES } from './entorno.js';
import { denso } from './quarteirao-chao.js';

const CLARO = '#d9cfc4', VERM = 0xa8484a, CINZA = 0x9a9c98, AMAR = 0xd2b76a, CONC = 0xbdb6a7;
/** recorta o polígono P pelo polígono convexo R (Sutherland–Hodgman) */
export function recorta(P, R) {
  const area = R.reduce((s, p, i) => { const q = R[(i + 1) % R.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0), L = area < 0 ? [...R].reverse() : R; let O = P;
  for (let i = 0; i < L.length && O.length; i++) { const a = L[i], b = L[(i + 1) % L.length], lado = (p) => (b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0]), N = []; for (let j = 0; j < O.length; j++) { const p = O[j], q = O[(j + 1) % O.length], s = lado(p), t = lado(q); if (s >= 0) N.push(p); if (s * t < 0) { const k = s / (s - t); N.push([p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k]); } } O = N; }
  return O;
}
const { ALTO, BAIXO } = K;

export function pisosDaCrianca(p, alto) {
  const C = new THREE.Color(), M = K.noMundo;
  /** chapas planas [contorno (u, v), cor] numa altura só; `y` também pode ser função de (x, z) */
  const planas = (mat, L, y, { saia = 0, contorno = null, mapa = null } = {}) => { const T = [], KR = [], Y = typeof y === 'function' ? y : () => y, poe = (x, h, z, c) => { T.push(x, h, z); KR.push(c.r, c.g, c.b); };
    for (const [R, cor] of L) { if (R.length < 3) continue; const W = M(R), a = W.reduce((s, q, i) => { const t = W[(i + 1) % W.length]; return s + q[0] * t[1] - t[0] * q[1]; }, 0), V = a > 0 ? [...W].reverse() : W; C.set(cor); const e = new THREE.ShapeGeometry(new THREE.Shape(V.map(([x, z]) => new THREE.Vector2(x, -z)))), q = e.attributes.position, ix = e.index; for (let i = 0; i < ix.count; i++) { const k = ix.getX(i), x = q.getX(k), z = -q.getY(k); poe(x, Y(x, z), z, C); }
      if (saia) V.forEach((A, i) => { const B = V[(i + 1) % V.length], ya = Y(...A), yb = Y(...B); poe(A[0], ya, A[1], C); poe(A[0], ya - saia, A[1], C); poe(B[0], yb - saia, B[1], C); poe(A[0], ya, A[1], C); poe(B[0], yb - saia, B[1], C); poe(B[0], yb, B[1], C); }); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(T, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(KR, 3)); g.computeVertexNormals(); p.por[mat].push(g); if (contorno) p.contornos.push({ Q: M(contorno), h: 0.05, mapa }); };
  // ── brinquedos: quadrados de 3,5 m em cinco cores
  { const L = [], P = 3.5; for (let i = -7; i < 6; i++) for (let j = 10; j < 24; j++) { const a = i * P, b = j * P, R = recorta([[a, b], [a + P, b], [a + P, b + P], [a, b + P]], K.XADREZ); if (R.length > 2) L.push([R, K.COR_XADREZ[(((i + 2 * j) % 5) + 5) % 5]]); } planas('pista', L, ALTO + 0.02, { contorno: K.XADREZ, mapa: '#d8a24a' }); planas('concreto', [[K.XADREZ, 0xa9abad]], ALTO + 0.005, { saia: 0.9 }); }
  // ── praça cinza, quadra verde de moldura vermelha, quadra azul e canteiros
  planas('concreto', [[K.PRACA, 0xb4b6b9]], ALTO + 0.01, { saia: 0.9, contorno: K.PRACA, mapa: '#c9cacc' });
  { const q = K.QUADRA_VERDE, m = [0, 1].map((k) => q.reduce((s, a) => s + a[k] / 4, 0)), dentro = q.map(([u, v]) => [m[0] + (u - m[0]) * 0.83, m[1] + (v - m[1]) * 0.85]); planas('pista', [[q, 0xb23238]], ALTO + 0.02); planas('pista', [[dentro, 0x3f9a55]], ALTO + 0.026); planas('pista', [[K.QUADRA_AZUL, 0x3f93c8]], ALTO + 0.02); }
  // amarelinha na quadra azul
  { const o = [22.2, 53.6], x = [0.998, -0.077], y = [0.077, 0.998], q = (a, b, w, h) => [[a, b], [a + w, b], [a + w, b + h], [a, b + h]].map(([s, t]) => [o[0] + x[0] * s + y[0] * t, o[1] + x[1] * s + y[1] * t]), N = []; let s = 0; [1, 2, 1, 2, 1, 2, 1].forEach((n, i) => { if (n === 1) N.push([q(s, -0.36, 0.72, 0.72), K.COR_XADREZ[i % 4 === 3 ? 0 : i % 4]]); else N.push([q(s, 0.02, 0.72, 0.72), K.COR_XADREZ[(i + 1) % 3]], [q(s, -0.74, 0.72, 0.72), K.COR_XADREZ[(i + 2) % 3]]); s += 0.78; }); planas('pista', N, ALTO + 0.028); }
  for (const R of K.CANTEIROS) planas('terraSolta', [[R, 0x6a5a48]], ALTO + 0.09);
  // ── labirinto: terra batida por dentro e a calçada redonda vermelha e cinza
  { const { u, v, calcada: [r0, r1] } = K.LABIRINTO, a = (i, n) => i / n * Math.PI * 2, L = []; for (let i = 0; i < 48; i++) { const q = (r, k) => [u + Math.cos(a(k, 48)) * r, v + Math.sin(a(k, 48)) * r]; L.push([[q(r0, i), q(r1, i), q(r1, i + 1), q(r0, i + 1)], (i >> 1) % 2 ? VERM : CINZA]); } planas('bloquete', L, ALTO + 0.014); const roda = (r, n) => Array.from({ length: n }, (_, i) => [u + Math.cos(a(i, n)) * r, v + Math.sin(a(i, n)) * r]); planas('terraSolta', [[roda(r0 + 0.02, 48), 0xbfae94]], ALTO + 0.008, { contorno: roda(r1, 40), mapa: '#c9b79f' }); planas('concreto', [[roda(2.5, 24), 0xd8cdb6]], ALTO + 0.016); }
  // ── pátio de dentro do castelo
  planas('bloquete', [[K.PATIO, 0xaaa89f]], ALTO + 0.004, { contorno: K.PATIO, mapa: CLARO });
  // ── frente do castelo: três faixas em arco (vermelha, cinza, amarela) e listras retas dentro da roda
  { const [cu, cv, R] = K.RODA_F, L = [], n = 60, q = (r, i) => [cu + Math.cos(i / n * Math.PI * 2) * r, cv + Math.sin(i / n * Math.PI * 2) * r], noChao = (x, z) => alto(x, z) + 0.06, parte = (P, cor) => { const O = recorta(P, K.FRENTE); if (O.length > 2) L.push([O, cor]); };
    for (let i = 0; i < n; i++) { parte([q(R, i), q(R + 9, i), q(R + 9, i + 1), q(R, i + 1)], CINZA); [[2.3, VERM], [2.3, CINZA], [2.2, AMAR]].reduce((r, [w, cor]) => { parte([q(r - w, i), q(r, i), q(r, i + 1), q(r - w, i + 1)], cor); return r - w; }, R); }
    const r = R - 6.8, roda = Array.from({ length: n }, (_, i) => q(r, i)); for (let k = 0; k < 11; k++) for (let b = cv - 12; b < cv + 12; b += 2) { const a = cu - 12 + k * 2.2, O = recorta([[a, b], [a + 2.2, b], [a + 2.2, b + 2], [a, b + 2]], roda); if (O.length > 2) parte(O, [CINZA, VERM, CINZA, AMAR, CINZA, VERM, AMAR, CINZA, VERM, CINZA, AMAR][k]); }
    planas('bloquete', L, noChao); p.contornos.push({ Q: M(K.FRENTE), h: 0.06, mapa: '#c98f78' }); }
  // ligação da frente até a calçada da avenida
  p.fita('bloquete', denso(M([[116.6, 98.2], [117.4, 103.4]]), 1), -4.6, 4.6, 0.055, CINZA, { mapa: CLARO });
  // ── calçadão: trechos de 6 m, vermelho e cinza
  { const L = denso(M(K.CALCADAO), 1.5); for (let i = 0; i < L.length - 1; i += 4) p.fita('bloquete', L.slice(i, i + 5), -1.35, 1.35, 0.06, (i >> 2) % 2 ? VERM : CINZA, { mapa: '#c98f78', grama: 0.4 }); }
  // ── beira da piscina, com o buraco da água, e o fundo azul
  { const Q = K.DECK, e = new THREE.Shape(M(Q).map(([x, z]) => new THREE.Vector2(x, -z))); e.holes.push(new THREE.Path(M(K.PISCINA).map(([x, z]) => new THREE.Vector2(x, -z)))); const g = new THREE.ShapeGeometry(e).toNonIndexed(), q = g.attributes.position, T = [], n = new Float32Array(q.count * 3); C.set(0xcfc4ad); for (let i = 0; i < q.count; i++) { T.push(q.getX(i), BAIXO, -q.getY(i)); n.set([C.r, C.g, C.b], i * 3); } const o = new THREE.BufferGeometry(); o.setAttribute('position', new THREE.Float32BufferAttribute(T, 3)); o.setAttribute('color', new THREE.Float32BufferAttribute(n, 3)); o.computeVertexNormals(); p.por.concreto.push(o); p.contornos.push({ Q: M(Q), h: 0.05, mapa: '#e2dccf' }, { Q: M(K.PISCINA), h: 0.05, mapa: '#4fb6e6' }); }
  // ── borda do tanque do toboágua
  { const T = K.TOBOAGUA, m = [0, 1].map((k) => T.piscina.reduce((s, a) => s + a[k] / T.piscina.length, 0)), abre = (f) => T.piscina.map(([u, v]) => { const l = Math.hypot(u - m[0], v - m[1]); return [m[0] + (u - m[0]) * (l + f) / l, m[1] + (v - m[1]) * (l + f) / l]; }), A = abre(0), B = abre(2.3); planas('concreto', A.map((a, i) => { const k = (i + 1) % A.length; return [[a, B[i], B[k], A[k]], 0xcfc4ad]; }), T.nivel + 0.03, { contorno: B, mapa: '#e2dccf' }); p.contornos.push({ Q: M(A), h: 0.05, mapa: '#4fb6e6' });
    // caminho e degraus do lado das rampas
    p.fita('concreto', denso(M([K.doToboagua(-1, 7.2), K.doToboagua(10, 5.9), K.doToboagua(37, 5.9)]), 1.5), -0.95, 0.95, 0.06, CONC, { mapa: CLARO, grama: 0.4 }); p.fita('concreto', denso(M([K.doToboagua(51, 6.4), K.doToboagua(56.2, 6.8)]), 1.5), -0.95, 0.95, 0.06, CONC, { mapa: CLARO, grama: 0.4 }); planas('concreto', [[[[66, -5], [73.5, -5], [73.5, 8.4], [66, 8.4]].map((q) => K.doToboagua(...q)), 0xb79a70]], K.calha(66) - 0.42, { saia: 1.4, contorno: [[66, -5], [73.5, -5], [73.5, 8.4], [66, 8.4]].map((q) => K.doToboagua(...q)), mapa: CLARO }); }
  // ── caminhos de concreto claro
  const naEscada = ([x, z]) => { const [u, v] = K.naCrianca(x, z), e = K.ESCADA_K; return Math.abs(u - e.a[0]) < 2.2 && v > e.a[1] && v < e.b[1]; }, noAlto = ([x, z]) => { const [u, v] = K.naCrianca(x, z); return u > 70.4 && v > 51.6; };
  for (const [P, m] of K.CAMINHOS_K) p.fita('concreto', denso(M(P), 1.6), -m, m, 0.055, CONC, { mapa: CLARO, grama: 0.35, corta: m > 1.4 ? noAlto : naEscada });
  for (const R of [[[72, 33.3], [75.6, 33.3], [75.6, 39.7], [72, 39.7]], [[37, 4.8], [51, 5.4], [51, 7.5], [37, 7]].map((q) => K.doToboagua(...q)), [[56, 5.7], [66, 5.8], [66, 7.9], [56, 7.8]].map((q) => K.doToboagua(...q))]) p.contornos.push({ Q: M(R), h: 0.05, mapa: CLARO }); // degraus: a grama não nasce
  // passagem entre a piscina e o gramado: laje inclinada, com a parede dela
  { const { u0, u1, v0, v1 } = K.RAMPA, L = []; for (let v = v0; v < v1 - 0.1; v += (v1 - v0) / 20) { const w = v + (v1 - v0) / 20; L.push([[[u0, v], [u1, v], [u1, w], [u0, w]], CONC]); } planas('concreto', L, (x, z) => K.naRampa(K.naCrianca(x, z)[1]) + 0.01, { saia: 1.2, contorno: [[u0, v0], [u1, v0], [u1, v1], [u0, v1]], mapa: CLARO }); }
}
/** altura do piso do Parque da Criança onde ele não é o terreno; null = vale o terreno (e os pisos que o acompanham) */
const noR = (R, u, v) => { let d = false; for (let i = 0, j = R.length - 1; i < R.length; j = i++) { const [a, b] = R[i], [c, e] = R[j]; if ((b > v) !== (e > v) && u < (c - a) * (v - b) / (e - b) + a) d = !d; } return d; };
export function pisoDaCrianca(x, z, escada) {
  const [u, v] = K.naCrianca(x, z); if (u < -84 || u > 112 || v < -6 || v > 106) return null;
  if (noR(K.PISCINA, u, v)) return K.fundoDaPiscina(u, v); if (u > K.DECK[0][0] && u < K.DECK[1][0] && v > K.DECK[0][1] && v < K.DECK[2][1]) return BAIXO;
  const r = K.RAMPA; if (u > r.u0 && u < r.u1 && v > r.v0 && v < r.v1) return K.naRampa(v) + 0.01;
  const e = K.ESCADA_K; if (Math.abs(u - e.a[0]) < e.m && v >= e.a[1] && v <= e.b[1]) return escada(v);
  if (noR(K.PLATAFORMA.R, u, v)) return K.PLATAFORMA.y;
  const [s, d] = K.noToboagua(u, v); if (s > 66 && s < 73.5 && d > -5 && d < 8.4) return K.calha(66) - 0.42; if (noR(K.TOBOAGUA.piscina, u, v)) return K.TOBOAGUA.nivel - 0.42;
  const L = K.LABIRINTO; if (Math.hypot(u - L.u, v - L.v) < L.calcada[1]) return ALTO + 0.014; if (noR(K.XADREZ, u, v)) return ALTO + 0.02; if (noR(K.PRACA, u, v) || noR(K.PATIO, u, v)) return ALTO + 0.01; return null;
}
