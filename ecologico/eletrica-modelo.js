// Elétrica da ciclovia: cestinha de arame na frente, farol, guidão alto, bateria embaixo do piso, banco no cano, garupa e molas.
// Feita no código a partir de uma foto mandada pelo dono (30/12/2026), só como referência: sem marca, sem letra e sem adesivo. APROXIMADO: medidas (não há ficha), tudo em metros, frente = +z, chão = 0.
import * as THREE from 'three';
import { mergeGeometries, toCreasedNormals } from 'three/addons/utils/BufferGeometryUtils.js';
import { V, pinta, barra, tubo, malhaDe } from '../taquaral/pecas.js';

export const RAIO_E = 0.215, FRENTE_E = [RAIO_E, 0.53], TRAS_E = [RAIO_E, -0.5], BANCO_E = [0.755, -0.25], PUNHO_E = [0.3, 1.035, 0.17], PISO_E = 0.345, FAROL_E = [0.875, 0.475], LANTERNA_E = [0.545, -0.725];
const PRETO = 0x17181a, PLASTICO = 0x232528, BORRACHA = 0x1b1b1c, METAL = 0x4a4d52, CINZA = 0x8e9297, TINTA = 0xffffff;

/** roda em pé no plano yz, centro na origem; cubo largo = a do motor, atrás */
function roda(det, motor) {
  const n = [12, 20, 28][det], L = [pinta(new THREE.TorusGeometry(RAIO_E - 0.041, 0.041, det ? 8 : 5, n).rotateY(Math.PI / 2), BORRACHA), pinta(new THREE.CylinderGeometry(motor ? 0.075 : 0.042, motor ? 0.075 : 0.042, motor ? 0.1 : 0.085, det ? 16 : 8).rotateZ(Math.PI / 2), motor ? PLASTICO : METAL)];
  if (!det) { L.push(pinta(new THREE.CylinderGeometry(0.15, 0.15, 0.02, 10).rotateZ(Math.PI / 2), PRETO)); return L; }
  L.push(pinta(new THREE.CylinderGeometry(0.153, 0.153, 0.052, n, 1, true).rotateZ(Math.PI / 2), PRETO), pinta(new THREE.TorusGeometry(0.148, 0.011, 5, n).rotateY(Math.PI / 2).translate(0.024, 0, 0), PLASTICO), pinta(new THREE.TorusGeometry(0.148, 0.011, 5, n).rotateY(Math.PI / 2).translate(-0.024, 0, 0), PLASTICO));
  const s = new THREE.Shape(); s.moveTo(0.034, -0.022); s.quadraticCurveTo(0.09, -0.03, 0.15, 0.012); s.lineTo(0.15, 0.05); s.quadraticCurveTo(0.09, 0.02, 0.034, 0.02); // raio largo e curvo, seis por roda
  for (let k = 0; k < 6; k++) L.push(pinta(new THREE.ExtrudeGeometry(s, { depth: 0.026, bevelEnabled: false, curveSegments: 3 }).translate(0, 0, -0.013).rotateZ(k * Math.PI / 3).rotateY(Math.PI / 2), PRETO));
  L.push(pinta(new THREE.CylinderGeometry(0.014, 0.014, motor ? 0.19 : 0.16, 6).rotateZ(Math.PI / 2), CINZA)); return L;
}
/** para-lama: arco com as beiras viradas, do ângulo a0 ao a1 (0 = para a frente, sobe para trás) */
const paralama = ([y, z], r, larg, a0, a1, cor, det) => { const f = (d) => malhaDe((u, v) => { const a = a0 + (a1 - a0) * v, k = (u - 0.5) * 2, q = r + d - 0.03 * k * k; return V(k * larg / 2, y + Math.sin(a) * q, z + Math.cos(a) * q); }, det ? 6 : 2, det ? 14 : 5), a = pinta(f(0), cor), b = f(-0.005), i = b.index.array; for (let q = 0; q < i.length; q += 3) [i[q + 1], i[q + 2]] = [i[q + 2], i[q + 1]]; b.computeVertexNormals(); return [a, pinta(b, PRETO)]; };
/** bloco de cantos redondos: planta em caixa arredondada, bordas chanfradas */
function bloco(w, h, l, r, [x, y, z], cor, det, incl = 0, chanfro = 0.02) {
  const s = new THREE.Shape(), a = w / 2 - chanfro, b = l / 2 - chanfro, q = Math.min(r, a, b); s.moveTo(-a + q, -b); s.lineTo(a - q, -b); s.quadraticCurveTo(a, -b, a, -b + q); s.lineTo(a, b - q); s.quadraticCurveTo(a, b, a - q, b); s.lineTo(-a + q, b); s.quadraticCurveTo(-a, b, -a, b - q); s.lineTo(-a, -b + q); s.quadraticCurveTo(-a, -b, -a + q, -b);
  return pinta(toCreasedNormals(new THREE.ExtrudeGeometry(s, { depth: h - chanfro * 2, bevelEnabled: true, bevelSize: chanfro, bevelThickness: chanfro, bevelSegments: det > 0 ? 2 : 1, curveSegments: det ? 4 : 1 }).translate(0, 0, chanfro - h / 2).rotateX(Math.PI / 2 + incl).translate(x, y, z), 0.9), cor);
}
const mola = (a, b, r, voltas, det) => { if (!det) return [barra(a, b, r, PRETO, r, 5)]; const d = b.clone().sub(a), P = Array.from({ length: voltas * 6 + 1 }, (_, i) => { const t = i / (voltas * 6), w = t * voltas * Math.PI * 2; return a.clone().addScaledVector(d, t).add(V(Math.cos(w) * r, 0, Math.sin(w) * r)); }); return [pinta(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(P), voltas * 7, 0.005, 4), PRETO), barra(a, b, r * 0.55, METAL, r * 0.55, 6)]; };

/** corpo sem as rodas. TINTA (branco puro) recebe a cor de cada uma */
function corpo(det) {
  const L = [], p = (...g) => L.push(...g.flat()), n = det ? 10 : 5, eixo = V(0, 1, -0.32).normalize(), sobre = (y, x = 0, fora = 0) => V(x, y, 0.415 - (y - 0.56) * 0.3 + fora); // linha da coluna de direção
  // garfo com sanfona, coroa e coluna
  for (const l of [1, -1]) { p(barra(V(l * 0.068, FRENTE_E[0], FRENTE_E[1]), V(l * 0.068, 0.4, 0.468), 0.017, TINTA, 0.017, n)); const a = V(l * 0.068, 0.39, 0.471), b = V(l * 0.068, 0.555, 0.419); if (det > 0) for (let i = 0; i < 9; i++) { const c = a.clone().lerp(b, i / 9), e = a.clone().lerp(b, (i + 1) / 9), m = c.clone().lerp(e, 0.5); p(barra(c, m, 0.02, PRETO, 0.028, 8), barra(m, e, 0.028, PRETO, 0.02, 8)); } else p(barra(a, b, 0.025, PRETO, 0.025, 5)); if (det) p(pinta(new THREE.CylinderGeometry(0.021, 0.021, 0.012, 12).rotateZ(Math.PI / 2).translate(l * 0.09, 0.36, 0.482), 0xe07a1e)); }
  p(bloco(0.185, 0.035, 0.07, 0.03, [0, 0.565, 0.415], PRETO, det, 0.3), barra(sobre(0.55), sobre(0.84), 0.024, TINTA, 0.024, n), barra(sobre(0.6), sobre(0.655), 0.031, PRETO, 0.031, n));
  // tubo que desce para o piso e caixa da bateria, com a tampa canelada
  p(tubo([V(0, 0.64, 0.375), V(0, 0.5, 0.35), V(0, 0.33, 0.285)], 0.03, TINTA, n), bloco(0.265, 0.18, 0.58, 0.07, [0, 0.238, 0.045], TINTA, det, 0, 0.028), bloco(0.225, 0.016, 0.5, 0.055, [0, 0.331, 0.045], PLASTICO, det, 0, 0.007));
  if (det) { for (let i = 0; i < 9; i++) p(pinta(new THREE.BoxGeometry(0.15, 0.005, 0.007).translate(0, 0.341, 0.25 - i * 0.03), PRETO)); p(bloco(0.271, 0.008, 0.586, 0.072, [0, 0.27, 0.045], PRETO, 1, 0, 0.003)); }
  // cano do banco, selim largo, garupa
  p(barra(V(0, 0.32, -0.185), V(0, 0.56, -0.225), 0.026, TINTA, 0.026, n), barra(V(0, 0.55, -0.223), V(0, 0.69, -0.246), 0.019, PRETO, 0.019, n), barra(V(0, 0.535, -0.221), V(0, 0.56, -0.225), 0.033, PRETO, 0.033, n));
  p(pinta(malhaDe((u, v) => { const a = u * Math.PI * 2, f = v * Math.PI, s = Math.sin(f) ** 0.6, c = Math.cos(a), w = 0.128 * (1 - 0.3 * Math.max(0, c)), h = Math.cos(f); return V(-Math.sin(a) * s * w, 0.7 + h * (h > 0 ? 0.055 : 0.05) + (c < 0 ? 0.014 * c * c * s : 0) * (h > 0 ? 1 : 0), BANCO_E[1] + 0.005 + c * s * 0.142); }, [10, 16, 24][det], [5, 8, 10][det]), PLASTICO));
  p(bloco(0.17, 0.05, 0.3, 0.05, [0, 0.605, -0.52], PLASTICO, det, 0.03, 0.02), bloco(0.15, 0.03, 0.42, 0.03, [0, 0.567, -0.49], PRETO, det, 0.03, 0.008), tubo([V(0, 0.44, -0.205), V(0, 0.52, -0.27), V(0, 0.555, -0.36)], 0.02, TINTA, n), bloco(0.1, 0.032, 0.02, 0.01, [0, LANTERNA_E[0], LANTERNA_E[1] + 0.012], 0xb3201c, det, 0, 0.004));
  if (det) p(tubo([V(0.088, 0.575, -0.36), V(0.092, 0.585, -0.6), V(0.06, 0.59, -0.7), V(-0.06, 0.59, -0.7), V(-0.092, 0.585, -0.6), V(-0.088, 0.575, -0.36)], 0.008, PRETO, 5));
  // braço de trás, molas, pedaleiras da garupa e descanso recolhido
  for (const l of [1, -1]) { p(barra(V(l * 0.075, 0.235, -0.2), V(l * 0.08, TRAS_E[0], TRAS_E[1]), 0.016, TINTA, 0.014, n), mola(V(l * 0.095, 0.26, -0.5), V(l * 0.075, 0.545, -0.42), 0.02, 8, det)); if (det) p(barra(V(l * 0.08, 0.25, -0.42), V(l * 0.17, 0.252, -0.42), 0.011, BORRACHA, 0.011, 6)); }
  if (det) p(barra(V(0.1, 0.17, -0.19), V(0.125, 0.15, -0.42), 0.009, METAL, 0.009, 5), barra(V(0.125, 0.15, -0.42), V(0.15, 0.145, -0.43), 0.012, BORRACHA, 0.012, 5));
  p(paralama(FRENTE_E, RAIO_E + 0.028, 0.095, 0.35, 2.55, TINTA, det), paralama(TRAS_E, RAIO_E + 0.03, 0.105, 0.75, 3.3, TINTA, det));
  // farol, guidão alto, manoplas, alavancas, painel e cabos
  p(bloco(0.12, 0.105, 0.135, 0.035, [0, FAROL_E[0], 0.41], PRETO, det, Math.PI / 2 - 0.12, 0.018), bloco(0.1, 0.012, 0.112, 0.03, [0, FAROL_E[0] - 0.001, 0.464], CINZA, det, Math.PI / 2 - 0.12, 0.004), bloco(0.078, 0.01, 0.09, 0.024, [0, FAROL_E[0], 0.471], 0xeef1f2, det, Math.PI / 2 - 0.12, 0.003));
  for (const l of [1, -1]) { p(tubo([V(0, 0.835, 0.335), V(l * 0.05, 0.85, 0.335), V(l * 0.085, 0.93, 0.31), V(l * 0.12, 1.02, 0.275), V(l * 0.18, 1.045, 0.24), V(l * 0.35, PUNHO_E[1], 0.145)], 0.012, PRETO, det ? 7 : 4), barra(V(l * 0.245, 1.0415, 0.2045), V(l * 0.36, 1.0345, 0.1395), 0.018, BORRACHA, 0.018, n)); if (det) p(bloco(0.04, 0.035, 0.045, 0.012, [l * 0.215, 1.04, 0.226], PRETO, 1, 0, 0.006), tubo([V(l * 0.21, 1.035, 0.25), V(l * 0.25, 1.028, 0.262), V(l * 0.345, 1.02, 0.212)], 0.006, METAL, 4), tubo([V(l * 0.2, 1.03, 0.25), V(l * 0.13, 0.97, 0.36), V(l * 0.04, 0.8, 0.395), V(l * 0.035, 0.66, 0.4)], 0.0045, PRETO, 4)); }
  if (det) p(bloco(0.075, 0.03, 0.06, 0.015, [0, 0.965, 0.33], PRETO, 1, 0.5, 0.006), barra(V(0, 0.85, 0.335), V(0, 0.96, 0.33), 0.011, PRETO, 0.011, 6), barra(V(0.034, 0.66, 0.4), V(0.09, 0.24, 0.52), 0.0045, PRETO, 0.0045, 4));
  // cestinha de arame, com o aro reforçado e o suporte
  { const y0 = 0.585, y1 = 0.8, C = (u, v) => { const a = u * Math.PI * 2, w = 0.125 + 0.035 * v, d = 0.085 + 0.032 * v, c = Math.cos(a), s = Math.sin(a), e = 0.55; return V(Math.sign(c) * Math.abs(c) ** e * w, y0 + (y1 - y0) * v, 0.605 + Math.sign(s) * Math.abs(s) ** e * d); }, aro = (v, r) => pinta(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(Array.from({ length: 20 }, (_, i) => C(i / 20, v)), true), det ? 28 : 12, r, det > 1 ? 4 : 3, true), PRETO); p(aro(1, 0.007), aro(0, 0.005)); if (det) p(aro(0.75, 0.0026), aro(0.5, 0.0026), aro(0.25, 0.0026)); const m = [10, 22, 30][det]; for (let i = 0; i < m; i++) p(barra(C(i / m, 0), C(i / m, 1), 0.0026, PRETO, 0.0026, 3)); for (let i = -4; i <= 4; i += det ? 1 : 4) p(barra(V(i * 0.026, y0, 0.525), V(i * 0.026, y0, 0.685), 0.0026, PRETO, 0.0026, 3)); if (det) for (const z of [0.56, 0.605, 0.65]) p(barra(V(-0.12, y0, z), V(0.12, y0, z), 0.0026, PRETO, 0.0026, 3)); p(bloco(0.09, 0.012, 0.12, 0.01, [0, 0.71, 0.475], PRETO, det, Math.PI / 2, 0.003), barra(V(0, 0.74, 0.365), V(0, 0.74, 0.48), 0.012, PRETO, 0.012, 5)); for (const l of [1, -1]) p(barra(V(l * 0.055, y0, 0.62), V(l * 0.06, 0.565, 0.43), 0.0055, PRETO, 0.0055, 4)); }
  return L;
}
/** só a pintura muda de cor; o resto guarda +2 na cor para o material saber */
export const so = (g) => { const c = g.attributes.color.array; for (let i = 0; i < c.length; i += 3) if (c[i] + c[i + 1] + c[i + 2] < 2.9999) { c[i] += 2; c[i + 1] += 2; c[i + 2] += 2; } return g; };
export function tinge(m) { m.onBeforeCompile = (s) => { s.vertexShader = s.vertexShader.replace('#include <color_vertex>', '#include <color_vertex>\n if (color.r > 1.5) vColor.rgb = color.rgb - 2.0;'); }; m.customProgramCacheKey = () => 'tinge-branco'; return m; }
const une = (L) => so(mergeGeometries(L.map((g) => (g.index ? g.toNonIndexed() : g))));
/** { perto, longe, rodaF, rodaT }: rodas com o eixo na origem */
export function eletricaDaCiclovia(nivel = 0) {
  const d = nivel ? 1 : 2, em = (L, [y, z]) => L.map((g) => g.translate(0, y, z)); return { perto: une(corpo(d)), rodaF: une(roda(d, false)), rodaT: une(roda(d, true)), longe: une([...corpo(0), ...em(roda(0, false), FRENTE_E), ...em(roda(0, true), TRAS_E)]) };
}
