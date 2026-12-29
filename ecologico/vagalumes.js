// Vaga-lumes: só enfeite da noite (pedido do dono: "um brilho"). Manchas irregulares na beira do lago, na borda do bosque, embaixo da Figueira e perto da ruína; cada um pisca no seu ritmo.
// Tudo anda na placa de vídeo, num desenho só. Ficam de 0,3 a 1,9 m do chão (mais baixos na margem), fora do piso, da água e de perto das lâmpadas (no escuro é que se veem).
import * as THREE from 'three';
import { NIVEL_LAGO } from './alturas.js';

const FARTO = 0.92; // acerta o total de pontos do parque inteiro
const acaso = (i, k) => { const v = Math.sin((i + 1) * 91.7 + k * 47.3) * 43758.5453; return v - Math.floor(v); };
// lugares de vaga-lume de verdade: úmido, sombra e pouca luz. Cada grupo: [x, z, raio, cheio, baixo]; cheio multiplica os pontos do grupo (de 0,3 a 2,3) e baixo = 1 deixa rente à grama alta da margem
const LUGARES = [
  // margem de cá, do lado do córrego até a ruína: capim alto e copas da beira
  [-37, -31, 8, 1.3, 1], [-27, -28, 7, 0.6, 1], [-11, -28, 9, 1.8, 1], [3, -25, 8, 2, 1], [11, -20, 6, 0.8, 1], [24, -15, 6, 1.4, 1], [32, -11, 4, 0.8, 1], [41, -8, 4, 0.7, 1], [-9, -17, 5, 0.4, 0],
  // de frente para a ruína, na margem de lá: mata fechada, o canto mais cheio do oeste
  [36, -51, 7, 1.9, 1], [46, -46, 6, 2.1, 1], [57, -42, 6, 1.1, 1], [28, -58, 7, 0.7, 0], [62, -55, 8, 0.8, 0], [84, -64, 6, 0.4, 0], [4, -67, 8, 0.6, 0], [97, -40, 7, 0.5, 1],
  // beira do lago embaixo das copas soltas, com trechos vazios entre um e outro
  [84, -7, 4, 0.4, 1], [108, -6, 5, 0.8, 1], [141, 4, 6, 1.2, 1], [158, 9, 5, 0.6, 1], [190, 17, 5, 0.7, 1], [213, 23, 6, 1.3, 1], [268, 33, 5, 0.4, 1], [318, 42, 6, 0.8, 1], [334, 45, 5, 1.2, 1],
  // Bosque dos Ipês: a borda sombreada e as clareiras de dentro
  [108, 14, 6, 1.6, 0], [119, 18, 6, 1.9, 0], [133, 20, 6, 0.8, 0], [152, 25, 7, 1.7, 0], [176, 30, 7, 0.9, 0], [112, 34, 8, 1.2, 0], [128, 42, 8, 0.7, 0], [147, 46, 8, 1.3, 0], [170, 52, 8, 0.6, 0], [186, 44, 6, 0.4, 0],
  // borda da mata ao sul do lago, junto do caminho de dentro
  [345, 76, 8, 0.6, 0], [366, 88, 9, 1.4, 0], [392, 80, 8, 1.7, 0], [412, 96, 9, 0.8, 0], [438, 84, 9, 1.2, 0], [452, 112, 8, 0.5, 0],
  // Volta da Figueira: embaixo da copa da centenária, das duas grandes e na beira ali perto
  [452, 27, 8, 2.1, 0], [466, 35, 8, 2.3, 0], [476, 22, 7, 1.7, 0], [457, 42, 7, 1.4, 0], [470, 53, 8, 1.6, 0], [507, 51, 8, 0.9, 0], [490, 38, 7, 0.4, 0], [436, 21, 5, 1.4, 1], [424, 31, 4, 0.7, 1], [407, 48, 4, 1, 1],
  // ponta do lago, longe das duas ruas: poucos
  [500, -20, 5, 0.8, 1], [519, -28, 5, 1.1, 1], [541, -40, 5, 0.4, 1],
  // margem de lá: só quatro manchas soltas (o brilho some além de 130 m)
  [170, -45, 7, 0.9, 1], [238, -32, 5, 0.5, 1], [430, -98, 7, 1, 1], [486, -111, 7, 0.6, 1],
];
export function grupos() { return LUGARES.map((l) => [...l]); }
export function sorteia({ solo, naGrama, lampadas = [], por = 34 }) {
  const P = [], S = []; grupos().forEach(([x, z, r, cheio = 1, baixo = 0], g) => { for (let i = 0, n = Math.round(por * cheio * FARTO); i < n; i++) {
    const k = g * 211 + i, a = acaso(k, 1) * 6.28318, d = r * acaso(k, 2) ** 0.62, u = x + Math.cos(a) * d, v = z + Math.sin(a) * d, y = solo(u, v); // mais juntos no meio, ralos na borda
    if (y < NIVEL_LAGO + 0.12 || !naGrama(u, v) || lampadas.some((l) => Math.hypot(l[0] - u, l[2] - v) < 6)) continue;
    P.push(u, y + 0.55 + acaso(k, 3) ** (baixo ? 2.2 : 1.4) * (baixo ? 0.55 : 1.1), v); S.push(acaso(k, 4) * 6.28318, 0.55 + acaso(k, 5) * 0.7, 0.75 + acaso(k, 6) * 0.6); } }); return { P, S };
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
