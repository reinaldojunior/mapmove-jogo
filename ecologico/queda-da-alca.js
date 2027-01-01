// Queda d'água da alça, perto da pista de aeromodelismo: a água do lago de cima passa por baixo da rua, corre por uma laje lisa de concreto e cai sobre as pedras, na lagoa de baixo.
// VISTO em duas fotos do dono, à noite, da margem do norte (01/01/2027; só referência): laje lisa, sem degraus ("Não tem degraus"), quase plana, com a água em lençol fino; canto seco do lado do norte; pedras grandes com espuma na ponta; muros baixos cobertos de mato; mureta de balaústres em cima do muro liso da rua; cano na margem do sul; pedras claras na grama.
// MEDIDO no satélite de 2026: lugar, giro (23°), comprimento e largura da laje, muro claro do sul e a fileira de espuma na ponta (QUEDA, em quarteirao-lugares.js).
// APROXIMADO: altura da laje (tirada da perspectiva das fotos, erro de uns 50 cm), as três bocas debaixo da rua (no escuro não se veem), altura dos muros e lugar de cada pedra e moita.
import * as THREE from 'three';
import { caixa, pinta } from '../taquaral/pecas.js';
import * as Q from './quarteirao-lugares.js';

const { sv, daQueda } = Q, { fim: FIM, m: M, y0: Y0, y1: Y1 } = Q.QUEDA, rnd = (i, k = 0) => Q.acaso(i, k + 410), AZULADO = 0x93a5b4, MURO = 0x8b8b87, TOMBO = 0.95;
const ruido = (x, z) => { const i = Math.floor(x), j = Math.floor(z), a = sv(x - i), b = sv(z - j), r = (p, q) => { const v = Math.sin(p * 127.1 + q * 311.7) * 43758.5453; return v - Math.floor(v); }; return (r(i, j) * (1 - a) + r(i + 1, j) * a) * (1 - b) + (r(i, j + 1) * (1 - a) + r(i + 1, j + 1) * a) * b; };
/** até onde a laje vai em cada ponto da largura: a ponta é comida pela água */
const ponta = (v) => FIM + 0.25 + 0.55 * ruido(v * 0.9 + 7, 3);
/** altura da laje: uma rampa só, sem nenhum degrau */
export const laje = (u) => Y0 + (Y1 - Y0) * Math.max(0, u) / FIM;
/** de (ao longo, altura, para o lado) para o parque */
const leva = (g) => { const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const [x, z] = daQueda(p.getX(i), p.getZ(i)); p.setX(i, x); p.setZ(i, z); } g.computeVertexNormals(); return g; };
const seq = (a, b, n) => Array.from({ length: n + 1 }, (_, i) => a + (b - a) * i / n), C = new THREE.Color();
/** malha de n x m pontos, solta em triângulos: f(i, j) = [x, y, z], cor(x, y, z) = tinta */
const pano = (A, B, f, cor) => { const T = [], K = [], q = A.map((a) => B.map((b) => f(a, b))); for (let i = 1; i < A.length; i++) for (let j = 1; j < B.length; j++) for (const p of [q[i - 1][j - 1], q[i - 1][j], q[i][j], q[i - 1][j - 1], q[i][j], q[i][j - 1]]) { T.push(...p); cor(...p); K.push(C.r, C.g, C.b); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(T, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(K, 3)); return g; };
/** pedra do rio: bola amassada, cheia de quinas */
const amassa = (i, a, b, c) => 1 + 0.2 * Math.sin(a * 2.3 + i) * Math.cos(c * 2.1 + i * 1.7) + 0.13 * Math.sin(b * 3.7 + i * 2.3 + a * 2.9) + 0.09 * Math.sin(c * 6.1 + i * 3.1) * Math.cos(a * 5.3 - b * 4.7), chapada = (v) => (v > 0.55 ? 0.55 + (v - 0.55) * 0.35 : v);
const naPedra = (i, r, a, b, c) => { const q = r * amassa(i, a, b, c), x = a * q * 1.2, z = c * q, g = rnd(i, 5) * 6; return [x * Math.cos(g) + z * Math.sin(g), chapada(b) * q * 0.95, z * Math.cos(g) - x * Math.sin(g)]; };
const pedra = (i, x, y, z, r, cor, n = 2) => { const g = new THREE.IcosahedronGeometry(1, n), p = g.attributes.position; for (let k = 0; k < p.count; k++) { const [a, b, c] = naPedra(i, r, p.getX(k), p.getY(k), p.getZ(k)); p.setXYZ(k, x + a, y + b, z + c); } g.computeVertexNormals(); return pinta(g, C.set(cor).multiplyScalar(0.8 + rnd(i, 6) * 0.4).clone()); };
/** muro com o alto em ladeira lisa, de u0 a u1 */
const muro = (u0, u1, v, esp, alto, base, cor) => { const n = Math.ceil((u1 - u0) / 1.2), g = new THREE.BoxGeometry(u1 - u0, 1, esp, n, 1, 1).translate((u0 + u1) / 2, 0.5, v), p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, p.getY(i) > 0.5 ? alto(p.getX(i)) + (ruido(p.getX(i) * 1.3, v) - 0.5) * 0.1 : base); return pinta(leva(g.toNonIndexed()), cor); };
/** pedras grandes da ponta: [ao longo, para o lado, raio]; a água cobre estas três */
const GRANDES = [[15, 0.7, 0.95], [15.4, -3.3, 0.9], [14.7, 4.9, 0.85]];

const GLSL = `
  float hQ(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
  float nQ(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(hQ(i), hQ(i + vec2(1, 0)), f.x), mix(hQ(i + vec2(0, 1)), hQ(i + 1.0), f.x), f.y); }`;
/** água: lençol fino na laje, espuma onde cai e a que se espalha na lagoa. corre = [para o lado, ao longo]; jeito = [espuma, quanto cobre] */
function agua(uTempo) {
  const T = [], K = [], J = [], W = Q.NIVEL_LAGOA, poe = (A, B, f) => { const q = A.map((a) => B.map((b) => f(a, b))); for (let i = 1; i < A.length; i++) for (let j = 1; j < B.length; j++) for (const [p, c, t] of [q[i - 1][j - 1], q[i - 1][j], q[i][j], q[i - 1][j - 1], q[i][j], q[i][j - 1]]) { T.push(...p); K.push(...c); J.push(...t); } };
  const L = seq(-M + 0.02, M - 0.02, 26), seco = (u, v) => sv((u - 7.6) / 2.4) * sv((-0.4 - 0.68 * (u - 8.8) - v) / 0.9 + 0.5); // canto do norte, onde quase não corre água
  // na laje
  poe(seq(0, 1, 30), L, (t, v) => { const u = -3 + (ponta(v) + 3) * t; return [[u, laje(u) + 0.05, v], [v, u], [0.3 + 0.35 * sv((u - 9) / 5), 1 - 0.9 * seco(u, v)]]; });
  // cai da ponta até a lagoa e se espalha
  poe(seq(0, 1, 7), L, (t, v) => { const u0 = ponta(v), y0 = laje(u0) + 0.05; return [[u0 + TOMBO * t, y0 + (W + 0.03 - y0) * (0.25 * t + 0.75 * t * t), v], [v, u0 + 1.6 * t], [0.8 + 0.2 * t, 1 - 0.8 * seco(u0, v)]]; });
  poe(seq(0, 1, 12), L, (t, v) => { const u0 = ponta(v) + TOMBO - 0.05, k = 1 + 0.35 * t; return [[u0 + 5.4 * t, W + 0.045, v * k], [v, u0 + 1.6 + 5.4 * t], [1 - 0.75 * t, (1 - sv(t * 1.08)) * (1 - 0.55 * seco(u0, v)) * (1 - sv((Math.abs(v) - M + 1) / 1) * 0.7 * t)]]; });
  // manto colado nas três pedras grandes (a mesma forma da pedra, um dedo acima)
  GRANDES.forEach(([u, v, r], i) => { const [x0, z0] = daQueda(u, v); poe(seq(0, 1, 8), seq(0, Math.PI * 2, 18), (t, a) => { const s = Math.sin(t * 1.9), c = Math.cos(t * 1.9), [dx, dy, dz] = naPedra(i, r * 1.05, Math.cos(a) * s, c, Math.sin(a) * s), q = Q.naQueda(x0 + dx, z0 + dz); return [[q[0], W + 0.14 + r * 0.32 + dy, q[1]], [q[1] + s * Math.sin(a) * 0.6, u + 1 + t * 2.2], [0.5 + 0.3 * t, 0.9 * sv((1 - t) * 4)]]; }); });
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(T, 3)); g.setAttribute('corre', new THREE.Float32BufferAttribute(K, 2)); g.setAttribute('jeito', new THREE.Float32BufferAttribute(J, 2)); leva(g);
  const m = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.35, transparent: true, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2 }), acesa = m.userData.acesa = { uL: { value: 0 }, uTl: { value: 0 } }; // luz da noite (aguasDancantes.js)
  m.onBeforeCompile = (s) => { s.uniforms.uT = uTempo; Object.assign(s.uniforms, acesa); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec2 corre, jeito; varying vec2 vCo, vJe;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvCo = corre; vJe = jeito;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nuniform float uT, uL, uTl; varying vec2 vCo, vJe;${GLSL}`)
      .replace('#include <color_fragment>', `#include <color_fragment>
      float tq = mod(uT, 600.0), x1 = vCo.x + sin(vCo.y * 0.6) * 0.18, nq = nQ(vec2(x1 * 1.5, vCo.y * 0.55 - tq * 1.5)) * 0.36 + nQ(vec2(x1 * 5.0, vCo.y * 1.3 - tq * 2.7)) * 0.36 + nQ(vec2(x1 * 14.0, vCo.y * 2.6 - tq * 4.6)) * 0.28;
      float eq = smoothstep(0.66 - vJe.x * 0.42, 0.9 - vJe.x * 0.34, nq), fio = smoothstep(0.58, 0.74, nQ(vec2(vCo.x * 3.6, 4.0))) * smoothstep(0.2, 0.6, nq);
      float cobre = mix(fio * 0.7, 1.0, smoothstep(0.1, 0.75, vJe.y)) * smoothstep(0.0, 0.25, vJe.y);
      diffuseColor.rgb = mix(vec3(0.16, 0.25, 0.25), vec3(0.84, 0.89, 0.88), eq); diffuseColor.a = mix(0.5 * (1.0 - smoothstep(14.6, 15.4, vCo.y)), 0.94, eq) * cobre;`)
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n{ vec3 k = mix(vec3(0.04, 0.5, 1.0), vec3(0.8, 0.16, 0.95), 0.5 + 0.5 * sin(uTl * 0.3 + vCo.x * 0.35)); totalEmissiveRadiance += uL * k * (0.03 + eq * 0.6); }'); };
  const o = new THREE.Mesh(g, m); o.name = "queda d'água da alça"; o.receiveShadow = true; o.renderOrder = 2; return o;
}
/** P = peças por material; yRua(z) = altura da calçada em cima da queda; tocos = o que barra quem anda */
export function queda({ P, uTempo, alto, tocos, nivel = 0 }) {
  const W = Q.NIVEL_LAGOA, FUNDO = W - 1.3, yRua = (z) => Q.topoDaRua(alto, z), R = Q.BALAUSTRE_QUEDA, conc = P.concreto, { z0, z1 } = Q.BOCA_QUEDA, TETO = Y0 + 1.5;
  // ── laje: concreto molhado, manchado; a frente some na água, no escuro
  conc.push(leva(pano(seq(0, 1, 20), seq(-M, M, 20), (t, v) => { const u = -3.6 + (ponta(v) + 3.6) * t; return [u, laje(u) + (ruido(u * 1.3, v * 1.3) - 0.5) * 0.05, v]; }, (u, y, v) => C.set(0x77746a).lerp(new THREE.Color(0x4e4f49), sv((ruido(u * 0.8, v * 0.8) - 0.3) * 2)).multiplyScalar(u < 0.4 ? 0.35 : 1))), leva(pano([0, 1], seq(-M, M, 20), (t, v) => [ponta(v) - 0.15 * t, t ? FUNDO : laje(ponta(v)), v], () => C.set(0x45463f))));
  // ── muros dos lados: o do sul claro, o do norte gasto e cor de terra na ponta
  conc.push(muro(-3.3, 16, M + 0.28, 0.56, (u) => -4.1 - 2.5 * sv((u + 3.3) / 19), FUNDO, 0x77735f), muro(-3, 10, -M - 0.25, 0.5, (u) => -3.9 - 1.9 * sv((u + 2) / 14), FUNDO, 0x726d5d), muro(10, 15.4, -M - 0.25, 0.5, (u) => -5.3 - 1.6 * sv((u - 9.5) / 6.2), FUNDO, 0x7a6c5b));
  // caixa entre dois pontos da beira da calçada, com o alto (e, sem yb, o pé) acompanhando a rua
  const na = Q.beiraDaQueda;
  const reta = (w, za, zb, pe, topo, cor, dx = 0) => { const g = new THREE.BoxGeometry(w, 1, 1).toNonIndexed(), p = g.attributes.position, xa = na(za), xb = na(zb); for (let i = 0; i < p.count; i++) { const k = p.getZ(i) + 0.5, z = za + (zb - za) * k, y = p.getY(i) > 0 ? topo : pe; p.setXYZ(i, p.getX(i) + dx + xa + (xb - xa) * k, typeof y === 'function' ? y(z) : y, z); } g.computeVertexNormals(); return pinta(g, cor); }, sobre = (d) => (z) => yRua(z) + d;
  // ── debaixo da rua: muro liso, três bocas escuras
  { const ZS = R.at(-1)[1], ZN = R[0][1], l = (z1 - z0) / 3, por = (w, a, b, pe, topo, cor, dx) => { const n = Math.max(1, Math.round((b - a) / 3)); for (let i = 0; i < n; i++) conc.push(reta(w, a + (b - a) * i / n, a + (b - a) * (i + 1) / n, pe, topo, cor, dx)); };
    por(0.5, ZS, ZN, TETO, sobre(0.1), MURO); por(0.5, ZS, z0, FUNDO, TETO, MURO); por(0.5, z1, ZN, FUNDO, TETO, MURO); for (const k of [1, 2]) por(0.5, z0 + l * k - 0.2, z0 + l * k + 0.2, FUNDO, TETO, MURO); por(0.06, z0, z1, FUNDO, TETO, 0x0b0d0e, -0.21); }
  // ── mureta de balaústres, como a das outras pontes do parque
  const torno = new THREE.LatheGeometry([[0.062, 0.3], [0.04, 0.37], [0.066, 0.46], [0.036, 0.63], [0.036, 0.71], [0.06, 0.8]].map(([r, v]) => new THREE.Vector2(r, v)), nivel ? 4 : 6), liso = P.liso;
  for (let i = 0; i < R.length; i++) { const [x, z] = R[i], [xa, za] = R[Math.max(0, i - 1)], [xb, zb] = R[Math.min(R.length - 1, i + 1)]; liso.push(caixa(0.3, 1.5, 0.3, [x, yRua(z) + 0.4, z], AZULADO, Math.atan2(xb - xa, zb - za))); if (!i) continue; liso.push(reta(0.28, za, z, sobre(0), sobre(0.5), AZULADO), reta(0.28, za, z, sobre(1), sobre(1.16), AZULADO)); const g = Math.atan2(x - xa, z - za), l = Math.hypot(x - xa, z - za), n = 9; for (let j = 0; j < n; j++) { const q = za + (z - za) * (0.5 + ((j + 0.5) / n - 0.5) * (1 - 0.34 / l)), px = na(q), m = yRua(q) + 0.2; liso.push(nivel > 1 ? caixa(0.1, 0.56, 0.1, [px, m + 0.55, q], 0xf0f1ef, g) : pinta(torno.clone().scale(1.35, 1, 1.35).translate(px, m, q), 0xf0f1ef)); } }
  // ── pedras: as grandes debaixo da espuma, as miúdas em volta, as da margem e as claras na grama
  const pd = [0x5d5950, 0x6f6a5f, 0x4d4b45], solta = (i, u, v, r, y, cor = pd[i % 3]) => { const [x, z] = daQueda(u, v); conc.push(pedra(i, x, y, z, r, cor, r > 0.45 && !nivel ? 3 : nivel ? 1 : 2)); };
  GRANDES.forEach(([u, v, r], i) => solta(i, u, v, r, W + 0.12 + r * 0.32)); for (let i = 0; i < 22; i++) { const v = -M + 0.3 + i * (2 * M - 0.4) / 22 + (rnd(i, 1) - 0.5) * 0.5, r = 0.24 + rnd(i, 2) * 0.34; solta(i + 5, ponta(v) + 0.5 + rnd(i, 3) * 1.5, v, r, W + r * (0.15 + rnd(i, 4) * 0.4)); }
  for (const [u, v, r] of [[16.3, 6.5, 0.6], [17.1, 7.3, 0.5], [17.9, 7.5, 0.34], [15.9, -6.6, 0.55], [16.6, -7.1, 0.4]]) solta(Math.round(u * 9), u, v, r, W + r * 0.3);
  for (let i = 0; i < 10; i++) { const t = i / 9, x = 606.3 - 4.6 * t + (rnd(i, 11) - 0.5) * 0.7, z = -95.6 - 2.8 * t + (rnd(i, 12) - 0.5) * 0.9, r = 0.26 + rnd(i, 13) * 0.24; conc.push(pedra(i + 40, x, alto(x, z) + r * 0.2, z, r, 0xa39a89, nivel ? 1 : 2)); tocos.push([x, z, r]); }
  // ── cano na margem do sul, logo depois do muro
  { let v = 6.9; while (v < 12 && alto(...daQueda(17.3, v)) < W + 1) v += 0.15; const y = W + 0.85, g = new THREE.CylinderGeometry(0.3, 0.3, 1.5, 14, 1, true).rotateX(Math.PI / 2).translate(17.3, y, v), f = new THREE.CircleGeometry(0.27, 14).rotateY(Math.PI).translate(17.3, y, v - 0.68), a = new THREE.RingGeometry(0.24, 0.34, 14).rotateY(Math.PI).translate(17.3, y, v - 0.75); conc.push(pinta(leva(g.toNonIndexed()), 0x8f8c82), pinta(leva(a.toNonIndexed()), 0x9a978c), pinta(leva(f.toNonIndexed()), 0x101314)); }
  return agua(uTempo);
}
