// Boca da ponte do oeste, do lado do lago da pista: a água do lago de cima passa por baixo da rua, sai por vãos quadrados, corre por uma laje de pedra e cai no lago.
// VISTO em quatro fotos do dono, tiradas da avenida de cima em dezembro de 2026: muro alto e todo branco (mureta também), vãos de cantos cortados com pilares finos no mesmo compasso da mureta, laje bege com pedras soltas, espuma, muro de pedra empilhada na margem de cá, terra vermelha com raízes e uma árvore seca.
// MEDIDO no satélite de 2026: a laje clara fica na metade sul da saída e avança uns 6 m; no norte a água chega escura até o muro.
// APROXIMADO: o quinto vão (o do norte fica atrás das árvores nas fotos), a fundura do túnel e as alturas. A rua e a água vêm do satélite e deixam 2,4 m de muro; nas fotos ele parece ter mais de 3 m, então os vãos daqui são mais baixos que os reais.
import * as THREE from 'three';
import { NIVEL_LAGO, naRuaOeste } from './alturas.js';
import { MURETA } from './norte.js';
import { solo } from './relevo.js';

const [A, B] = MURETA, COMP = Math.hypot(B[0] - A[0], B[1] - A[1]), U = [(B[0] - A[0]) / COMP, (B[1] - A[1]) / COMP], N = [-U[1], U[0]]; // U: ao longo do muro, para o norte; N: para o lago
export const VAOS = 5, PILAR = 0.3, PASSO = (COMP - PILAR) / VAOS, SOLEIRA = NIVEL_LAGO + 0.32, FUNDO = 2.2;
export const doMuro = (s, d) => [A[0] + U[0] * s + N[0] * d, A[1] + U[1] * s + N[1] * d];
const TOPO = () => naRuaOeste(-57), ALTO_VAO = () => TOPO() - 0.72, sv = (t) => { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); };
const rnd = (i, k) => { const v = Math.sin((i + 1) * 57.3 + k * 91.7) * 43758.5453; return v - Math.floor(v); };
const ruido = (x, z) => { const i = Math.floor(x), j = Math.floor(z), a = sv(x - i), b = sv(z - j), r = (p, q) => { const v = Math.sin(p * 127.1 + q * 311.7) * 43758.5453; return v - Math.floor(v); }; return (r(i, j) * (1 - a) + r(i + 1, j) * a) * (1 - b) + (r(i, j + 1) * (1 - a) + r(i + 1, j + 1) * a) * b; };
/** até onde a laje avança no lago, em metros a partir do muro */
export const avanco = (s) => 5.4 - 3.9 * sv((s - 3.6) / 4.4);
/** altura da laje: quase plana na soleira, dois degraus e some na água */
export const alturaDaLaje = (s, d) => { const k = Math.max(0, d) / avanco(s), h = 0.1 * k + 0.16 * sv((k - 0.42) / 0.1) + 0.42 * sv((k - 0.78) / 0.22); return SOLEIRA - h + (d > 0.1 ? (ruido(s * 1.7 + 9, d * 1.7) - 0.5) * 0.2 * Math.min(1, d) * (1 - k * 0.4) : 0); };
/** quem anda ou nada não entra na saída da água: beira das pedras em cima e da laje embaixo */
export const MUROS_BOCA = [[doMuro(-0.2, 0.2), [-50.4, -50.9]], [[-50.4, -50.9], [-45, -50.9]], [[-45, -50.9], [-43.4, -53.4]], [[-43.4, -53.4], doMuro(0.6, 6)], [doMuro(0.6, 6), doMuro(4, 5.6)], [doMuro(4, 5.6), doMuro(8, 2.2)], [doMuro(8, 2.2), doMuro(COMP, 1.9)]].map((m) => [...m, '']);
export const SECA = [-38.4, -68.6]; // árvore sem folha na margem de lá

const geo = (P, C, I, extra) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); if (C) g.setAttribute('color', new THREE.Float32BufferAttribute(C, C.length / P.length === 4 / 3 ? 4 : 3)); for (const [k, v, n] of extra ?? []) g.setAttribute(k, new THREE.Float32BufferAttribute(v, n)); if (I) g.setIndex(I); g.computeVertexNormals(); return g; };
const cor = new THREE.Color(), tom = (hex, k = 1) => { cor.set(hex).multiplyScalar(k); return [cor.r, cor.g, cor.b]; };
// grade em (s, d); f devolve [altura, cor]
function grade(S, D, f, corre) { const P = [], C = [], I = [], F = [], n = D.length; S.forEach((s, i) => D.forEach((d0, j) => { const d = typeof d0 === 'function' ? d0(s) : d0, [x, z] = doMuro(s, d), [y, c, w] = f(s, d); P.push(x, y, z); C.push(...c); if (corre) F.push(s, d, w); if (i && j) { const a = (i - 1) * n + j - 1, b = a + 1, e = i * n + j - 1, g = e + 1; I.push(a, b, g, a, g, e); } })); return geo(P, C, I, corre ? [['corre', F, 3]] : null); }
const seq = (a, b, n) => Array.from({ length: n + 1 }, (_, i) => a + (b - a) * i / n);
function junta(G) { const P = [], C = []; for (let g of G) { if (g.index) g = g.toNonIndexed(); P.push(...g.attributes.position.array); C.push(...g.attributes.color.array); } return geo(P, C); }
// pedra: bola amassada, mais larga que alta, de faces retas
function pedra(i, x, y, z, a, b, c, giro, hex) { const g = new THREE.IcosahedronGeometry(1, 1), p = g.attributes.position, C = [], T = tom(hex, 0.8 + rnd(i, 7) * 0.4); for (let k = 0; k < p.count; k++) { const u = p.getX(k), v = p.getY(k), w = p.getZ(k), q = 1 + 0.2 * Math.sin(u * 3.1 + i) * Math.cos(w * 2.7 + i * 1.7) + 0.1 * Math.sin(v * 5 + i * 2.3), t = (n) => Math.sign(n) * Math.abs(n) ** 0.72; p.setXYZ(k, t(u) * q * a, t(v) * q * b, t(w) * q * c); C.push(...T); } g.deleteAttribute('uv'); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); return g.rotateY(giro).translate(x, y, z); }

function muro() {
  const alto = TOPO() + 0.02, base = NIVEL_LAGO - 0.7, y1 = ALTO_VAO(), f = new THREE.Shape([[-0.3, base], [COMP + 0.3, base], [COMP + 0.3, alto], [-0.3, alto]].map((p) => new THREE.Vector2(...p)));
  for (let i = 0; i < VAOS; i++) { const a = PILAR + i * PASSO - 0.02, b = a + PASSO - PILAR + 0.04, k = 0.16; f.holes.push(new THREE.Path([[a, base + 0.05], [a, y1 - k], [a + k, y1], [b - k, y1], [b, y1 - k], [b, base + 0.05]].map((p) => new THREE.Vector2(...p)))); }
  const M = new THREE.Matrix4().makeBasis(new THREE.Vector3(U[0], 0, U[1]), new THREE.Vector3(0, 1, 0), new THREE.Vector3(N[0], 0, N[1])).setPosition(A[0], 0, A[1]);
  const pecas = [new THREE.ExtrudeGeometry(f, { depth: 0.4, bevelEnabled: false }).translate(0, 0, -0.18), new THREE.BoxGeometry(COMP + 0.5, 0.16, 0.12).translate(COMP / 2, y1 + 0.2, 0.26), new THREE.BoxGeometry(COMP + 0.62, 0.14, 0.2).translate(COMP / 2, alto - 0.04, 0.24)].map((g) => { g = g.index ? g.toNonIndexed() : g; g.setAttribute('color', new THREE.Float32BufferAttribute(Array.from({ length: g.attributes.position.count }, () => tom(0xeceeee)).flat(), 3)); return g; });
  const g = junta(pecas).applyMatrix4(M); g.computeVertexNormals(); return g;
}
// por dentro: paredes, teto e fundo que escurecem até o preto
function tunel() {
  const P = [], C = [], y1 = ALTO_VAO(), y0 = SOLEIRA - 0.3, p = (s, d, y) => { const [x, z] = doMuro(s, d); P.push(x, y, z); C.push(...tom(0x8c8a82, 0.75 * Math.max(0, 1 + (d + 0.1) / 1.5) ** 2)); }, q = (a, b, c, d) => { for (const v of [a, b, c, a, c, d]) p(...v); };
  for (let i = 0; i < VAOS; i++) { const a = PILAR + i * PASSO - 0.02, b = a + PASSO - PILAR + 0.04; for (let k = 0; k < 4; k++) { const e = -0.15 - (FUNDO - 0.15) * k / 4, f = -0.15 - (FUNDO - 0.15) * (k + 1) / 4; q([a, e, y0], [a, f, y0], [a, f, y1], [a, e, y1]); q([b, f, y0], [b, e, y0], [b, e, y1], [b, f, y1]); q([a, e, y1], [a, f, y1], [b, f, y1], [b, e, y1]); } q([a, -FUNDO, y0], [b, -FUNDO, y0], [b, -FUNDO, y1], [a, -FUNDO, y1]); }
  return geo(P, C);
}
const sombra = (d) => (d < 0.05 ? 0.75 * Math.max(0, 1 + d / 1.6) ** 2 : 1);
function laje() { return grade(seq(-1.6, COMP + 0.2, 46), [...seq(-FUNDO, 0, 5), ...Array.from({ length: 22 }, (_, j) => (s) => avanco(s) * 1.08 * (j + 1) / 22)], (s, d) => { const k = d / avanco(s), m = ruido(s * 2.3, d * 2.3), molhada = sv((k - 0.55) / 0.3); cor.set(0xb7a183).lerp(new THREE.Color(0x7f7261), sv((m - 0.45) * 2.4) * 0.8).lerp(new THREE.Color(0x5b5648), molhada * 0.7).multiplyScalar(sombra(d)); return [alturaDaLaje(s, d) - 0.02, [cor.r, cor.g, cor.b]]; }); }
function pedras() {
  const G = []; let i = 0; const TONS = [0x77726a, 0x5e5b55, 0x8a8172, 0x6e675c];
  // muro de pedra empilhada na margem de cá: fiadas deitadas, cada uma um pouco para trás
  for (let c = 0; c < 6; c++) for (let x = -50.5 + (c % 2) * 0.3; x < -44.6 - c * 0.16; i++) { const l = 0.3 + rnd(i, 1) * 0.36; if (-3.32 + c * 0.3 > solo(x + l, -51.2) - 0.15) { x += l * 1.75; continue; } /* não passa do chão de cima */ G.push(pedra(i, x + l, -3.32 + c * 0.3 + rnd(i, 2) * 0.08, -52.95 + c * 0.27 + (rnd(i, 3) - 0.5) * 0.24 - Math.max(0, x + 47) * 0.22, l, 0.17 + rnd(i, 4) * 0.05, 0.42, (rnd(i, 5) - 0.5) * 0.4, TONS[(rnd(i, 6) * 4) | 0])); x += l * 1.75; }
  // soltas na laje e na beira da queda
  for (const [s, d, r] of [[-0.9, 1.4, 0.4], [-1.1, 2.6, 0.5], [-0.8, 3.8, 0.42], [-1.2, 5, 0.56], [0.1, 5.3, 0.34], [1.3, 5.2, 0.44], [2.5, 5.3, 0.28], [3.5, 4.7, 0.4], [4.7, 4.4, 0.26], [5.7, 3.2, 0.34], [7, 2.2, 0.26], [0.2, 3.1, 0.22], [2.2, 3.7, 0.2], [COMP - 0.1, 0.9, 0.5], [COMP + 0.2, 1.8, 0.44]]) { const [x, z] = doMuro(s, d); G.push(pedra(++i, x, Math.max(NIVEL_LAGO - 0.04, alturaDaLaje(s, d)) + r * 0.22, z, r * 1.15, r * 0.6, r * 0.85, rnd(i, 5) * 6, rnd(i, 6) > 0.5 ? 0x8d8271 : 0x6d675c)); }
  return junta(G);
}
// barranco de terra vermelha, com a beira que some na grama; raízes à mostra por cima
const MARGEM = [[-44.6, -53.6], [-43.7, -49.4], [-41.2, -45.3], [-36.6, -42.9], [-32.4, -41.2]].map(([x, z]) => new THREE.Vector3(x, 0, z)), CURVA = new THREE.CatmullRomCurve3(MARGEM, false, 'centripetal');
/** ponto do barranco: t de 0 (ponte) a 1, w metros da água para cima */
const barranco = (t, w) => { const p = CURVA.getPoint(t), d = CURVA.getTangent(t); return [p.x - d.z * w * 1, p.z + d.x * w]; };
function terra() { const P = [], C = [], I = [], nt = 34, nw = 10; for (let i = 0; i <= nt; i++) for (let j = 0; j <= nw; j++) { const t = i / nt, w = -0.7 + 4.6 * j / nw, [x, z] = barranco(t, w), m = ruido(x * 2.1, z * 2.1), n = ruido(x * 0.7 + 5, z * 0.7), alto = 3.3 - 1.5 * sv(t * 1.6) + (n - 0.5) * 2; cor.set(0x8d5a42).lerp(new THREE.Color(0x4f3a2b), m * 0.9); P.push(x, solo(x, z) + 0.07, z); C.push(cor.r, cor.g, cor.b, (1 - sv((w - alto + 0.9) / 0.9)) * sv(t * 14) * (1 - sv((t - 0.5) / 0.22)) * (0.25 + 0.75 * sv((ruido(x * 1.3 + 3, z * 1.3) - 0.22) * 3.4))); if (i && j) { const a = (i - 1) * (nw + 1) + j - 1, b = a + 1, e = a + nw + 1, g = e + 1; I.push(a, b, g, a, g, e); } } const g = geo(P, C, I); if (g.attributes.normal.getY(200) < 0) throw new Error('terra virada'); return g; }
function galho(G, a, dir, l, r, hex, k = 6) { const b = a.clone().addScaledVector(dir, l), g = new THREE.CylinderGeometry(r * 0.68, r, l, k, 1, true).translate(0, l / 2, 0).applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir)).translate(a.x, a.y, a.z); g.setAttribute('color', new THREE.Float32BufferAttribute(Array.from({ length: g.attributes.position.count }, () => tom(hex)).flat(), 3)); g.deleteAttribute('uv'); G.push(g); return b; }
function madeira() {
  const G = [], v = (x, y, z) => new THREE.Vector3(x, y, z); let i = 0;
  for (let k = 0; k < 11; k++) { let t = 0.05 + k * 0.04 + rnd(k, 31) * 0.03, w = 1.9 + rnd(k, 32) * 0.6, [x, z] = barranco(t, w), a = v(x, solo(x, z) + 0.02, z); for (let j = 0; j < 6; j++) { t += (rnd(k * 9 + j, 33) - 0.4) * 0.03; w -= 0.26 + rnd(k * 9 + j, 34) * 0.2; [x, z] = barranco(t, w); const b = v(x, solo(x, z) + 0.05, z), d = b.clone().sub(a), l = d.length(); if (b.y < NIVEL_LAGO + 0.1) break; a = galho(G, a, d.normalize(), l, 0.07 * (1 - j * 0.11), 0x75614e, 5); } }
  const ramo = (a, d, l, r, n) => { const b = galho(G, a, d, l, r, n > 3 ? 0xa0937f : 0xc4b8a6, n > 2 ? 6 : 4); if (!n) return; for (let j = 0, m = n > 3 ? 3 : 2 + (i % 2); j < m; j++, i++) { const w = i * 2.4 + rnd(i, 21), ab = 0.45 + rnd(i, 22) * 0.45, e = v(Math.cos(w), 0, Math.sin(w)).multiplyScalar(ab).addScaledVector(d, 1).normalize(); e.y = e.y * 0.8 + 0.08; ramo(b, e.normalize(), l * (0.62 + rnd(i, 23) * 0.2), r * 0.6, n - 1); } };
  ramo(v(SECA[0], solo(...SECA) - 0.1, SECA[1]), v(0.1, 1, 0.12).normalize(), 1.5, 0.075, 5); return junta(G);
}
// a água que corre: lisa e escura no túnel, em fios de espuma na laje e fervendo onde cai no lago
function corrente(uTempo) {
  const D = [...seq(-FUNDO, 0, 4), ...Array.from({ length: 24 }, (_, j) => (s) => (avanco(s) * 1.0 + 2.6) * (j + 1) / 24)];
  const g = grade(seq(PILAR, COMP - PILAR + 0.02, 40), D, (s, d) => { const a = avanco(s), k = d / a, y = d < a * 1.02 ? Math.max(NIVEL_LAGO + 0.03, SOLEIRA + 0.05 - 0.1 * Math.max(0, k) - 0.16 * sv((k - 0.42) / 0.1) - 0.42 * sv((k - 0.78) / 0.22)) : NIVEL_LAGO + 0.03, borda = sv(Math.min(s - PILAR, COMP - PILAR - s) / 0.4 + (d < 0.1 ? 1 : 0)), fim = 1 - sv((d - a) / 2.4), queda = Math.exp(-(((k - 0.5) / 0.09) ** 2)) * 0.5 + Math.exp(-(((d - a) / 0.75) ** 2)) * 0.9; return [y, [sombra(d), queda, 0], borda * fim]; }, true);
  const m = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.3, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2 });
  m.onBeforeCompile = (s) => { s.uniforms.uT = uTempo; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 corre; attribute vec3 color; varying vec3 vCorre; varying vec2 vLuz;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvCorre = corre; vLuz = color.xy;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
      uniform float uT; varying vec3 vCorre; varying vec2 vLuz;
      float hB(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float nB(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(hB(i), hB(i + vec2(1, 0)), f.x), mix(hB(i + vec2(0, 1)), hB(i + 1.0), f.x), f.y); }`)
      .replace('#include <color_fragment>', `#include <color_fragment>
      { float t = mod(uT, 600.0), a = nB(vec2(vCorre.x * 3.2 + sin(vCorre.y * 1.3) * 0.5, vCorre.y * 0.9 - t * 1.7)), b = nB(vec2(vCorre.x * 8.0, vCorre.y * 2.6 - t * 3.1)), n = a * 0.62 + b * 0.38, e = smoothstep(0.52 - vLuz.y * 0.3, 0.74 - vLuz.y * 0.24, n) * smoothstep(-0.6, 0.5, vCorre.y);
        diffuseColor.rgb = mix(vec3(0.15, 0.2, 0.17), vec3(0.86, 0.9, 0.88), e) * vLuz.x; diffuseColor.a = vCorre.z * (vCorre.y > 0.0 ? mix(0.5 * smoothstep(5.0, 3.0, vCorre.y) + 0.06, 0.94, e) : 0.92); }`)
      .replace('#include <opaque_fragment>', 'outgoingLight *= vLuz.x;\n#include <opaque_fragment>'); };
  const o = new THREE.Mesh(g, m); o.name = 'água da ponte'; o.receiveShadow = true; o.renderOrder = 2; return o;
}
export function criarBocaDaPonte(uTempo) {
  const G = new THREE.Group(); G.name = 'boca da ponte'; G.userData.reflete = true;
  const branco = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.85 }); // tinta branca gasta: escorridos e a faixa úmida perto da água
  branco.onBeforeCompile = (s) => { s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vMuro;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvMuro = position;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
    varying vec3 vMuro; float hM(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); } float nM(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(hM(i), hM(i + vec2(1, 0)), f.x), mix(hM(i + vec2(0, 1)), hM(i + 1.0), f.x), f.y); }`)
    .replace('#include <color_fragment>', `#include <color_fragment>
    { float z = vMuro.z, y = vMuro.y, m = nM(vec2(z * 5.0, y * 0.9)) * 0.6 + nM(vec2(z * 1.3, y * 2.2)) * 0.4, u = 1.0 - smoothstep(${(NIVEL_LAGO + 0.25).toFixed(2)}, ${(NIVEL_LAGO + 0.95).toFixed(2)}, y + m * 0.3); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.42, 0.41, 0.36), smoothstep(0.55, 0.85, m) * 0.3 + u * 0.6); }`); };
  const fosco = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1 }), seco = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95, side: THREE.DoubleSide }), barro = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 });
  for (const [g, m, nome, faz] of [[muro(), branco, 'muro da ponte', 1], [tunel(), seco, 'túnel da ponte', 0], [laje(), seco, 'laje da ponte', 0], [pedras(), fosco, 'pedras da ponte', 1], [terra(), barro, 'terra vermelha', 0], [madeira(), seco, 'árvore seca', 1]]) { const o = new THREE.Mesh(g, m); o.name = nome; o.castShadow = !!faz; o.receiveShadow = true; G.add(o); }
  G.add(corrente(uTempo)); const chao = new THREE.Shape([[-52, 50.9], [-45, 50.9], [-43.6, 53], [-44.5, 55.6], [-52, 55.6]].map((p) => new THREE.Vector2(...p)));
  G.userData.terras = [new THREE.ShapeGeometry(chao).rotateX(-Math.PI / 2).translate(0, NIVEL_LAGO - 1, 0).toNonIndexed()]; return G;
}
