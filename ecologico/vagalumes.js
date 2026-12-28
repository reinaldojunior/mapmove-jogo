// Vaga-lumes: só enfeite da noite (pedido do dono: "um brilho"). Grupos soltos na grama da beira do lago, do bosque, da Figueira e dos jardins; cada um pisca no seu ritmo.
// Tudo anda na placa de vídeo, num desenho só. Ficam de 0,3 a 1,9 m do chão, fora do piso, da água e de perto das lâmpadas (no escuro é que se veem).
import * as THREE from 'three';
import { CAMINHO, CORREGO } from './entorno.js';

const acaso = (i, k) => { const v = Math.sin((i + 1) * 91.7 + k * 47.3) * 43758.5453; return v - Math.floor(v); };
// meio de cada grupo: [x, z, raio]
export function grupos() {
  const L = [[450, 30, 13], [478, 38, 11], [440, 44, 10], [34, 7, 9], [18, 4, 8], [58, 6, 8], [80, 40, 9], [540, 5, 12], [548, -12, 9], [535, -150, 12], [560, 118, 11], [10, -78, 11], [60, -84, 11], [210, 40, 12], [250, 62, 12]];
  const anda = (P, passo, lados) => { let falta = passo / 2, n = 0; for (let i = 1; i < P.length; i++) { const [a, b] = P[i - 1], u = P[i][0] - a, v = P[i][1] - b, c = Math.hypot(u, v); while (falta < c) { const t = falta / c, d = lados[n++ % lados.length]; L.push([a + u * t - v / c * d, b + v * t + u / c * d, 8]); falta += passo; } falta -= c; } };
  anda(CORREGO, 21, [6.5, -6]); anda(CAMINHO, 23, [-7, 7.5]); return L;
}
export function sorteia({ solo, naGrama, lampadas = [], por = 34 }) {
  const P = [], S = []; grupos().forEach(([x, z, r], g) => { for (let i = 0; i < por; i++) { const k = g * 97 + i, a = acaso(k, 1) * 6.28318, d = r * Math.sqrt(acaso(k, 2)), u = x + Math.cos(a) * d, v = z + Math.sin(a) * d; if (!naGrama(u, v) || lampadas.some((l) => Math.hypot(l[0] - u, l[2] - v) < 3.2)) continue; P.push(u, solo(u, v) + 0.55 + acaso(k, 3) ** 1.6 * 1.1, v); S.push(acaso(k, 4) * 6.28318, 0.55 + acaso(k, 5) * 0.7, 0.75 + acaso(k, 6) * 0.6); } }); return { P, S };
}
export function criarVagalumes({ solo, naGrama, lampadas, nivel = 0, uTempo }) {
  const { P, S } = sorteia({ solo, naGrama, lampadas, por: [64, 48, 28][nivel] ?? 48 }), g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('jeito', new THREE.Float32BufferAttribute(S, 3));
  const u = { uTempo, uForca: { value: 0 }, uAlto: { value: 800 } }, m = new THREE.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: `attribute vec3 jeito; uniform float uTempo, uForca, uAlto; varying float vB;
void main() { float f = jeito.x, t = uTempo; vec3 p = position + vec3(sin(t * 0.31 + f) * 1.1 + sin(t * 0.83 + f * 3.0) * 0.3, sin(t * 0.7 + f * 2.0) * 0.25, cos(t * 0.27 + f) * 1.1 + cos(t * 0.71 + f * 5.0) * 0.3);
  vec4 v = modelViewMatrix * vec4(p, 1.0); float d = -v.z, pulso = pow(max(0.0, sin(t * jeito.y * 1.5 + f * 7.0)), 1.1);
  vB = uForca * (0.1 + 0.9 * pulso) * (1.0 - smoothstep(70.0, 130.0, d)) * smoothstep(0.6, 1.8, d);
  gl_Position = projectionMatrix * v; gl_PointSize = clamp(jeito.z * 0.85 * projectionMatrix[1][1] * uAlto * 0.5 / max(d, 0.1), 3.0, uAlto * 0.085); if (vB < 0.01) gl_Position = vec4(2.0, 2.0, 2.0, 1.0); }`,
    fragmentShader: `varying float vB; void main() { float r = length(gl_PointCoord - 0.5) * 2.0; if (r > 1.0) discard; float halo = pow(1.0 - r, 2.4) * 0.5, miolo = 1.0 - smoothstep(0.04, 0.13, r); gl_FragColor = vec4((vec3(0.62, 0.95, 0.2) * halo + vec3(1.0, 1.0, 0.62) * miolo) * vB, 1.0); }` });
  const o = new THREE.Points(g, m); o.name = 'vagalumes'; o.frustumCulled = false; o.visible = false; o.renderOrder = 3; const alt = new THREE.Vector2();
  return { g: o, total: P.length / 3, atualizar(noite, renderer) { const k = Math.max(0, Math.min(1, (noite - 0.58) / 0.27)); u.uForca.value = k * k * (3 - 2 * k); o.visible = k > 0; if (k > 0) u.uAlto.value = renderer.getDrawingBufferSize(alt).y; } };
}
