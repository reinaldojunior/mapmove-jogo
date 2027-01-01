// Fogos do show de drones (drones.js): bombas que abrem atrás e embaixo das figuras e leques de faíscas que saem da lagoa. Desenho nosso, só luz: tudo é conta da placa de vídeo, sem nada guardado de um quadro para o outro.
import * as THREE from 'three';
import { NIVEL_LAGOA } from './quarteirao-lugares.js';
import { telaCerta } from './pontosDeLuz.js';

export const BOMBAS = [9, 6, 4], RAIOS = [130, 76, 44], RASTRO = [9, 6, 4], LEQUES = [[655, -110], [683, -109], [712, -110], [742, -113], [772, -118]] /* na água: [x, z] */, FAISCAS = [90, 50, 26];
export const PERIODO = 4.6, SUBIDA = 1.15; // s entre um estouro e outro do mesmo tubo; s subindo
export function criarFogos({ nivel = 0, camadas = [], centro, escala, uE, uR, uAlto }) {
  const P = [], F = [], G = [], B = BOMBAS[nivel], R = RAIOS[nivel], K = RASTRO[nivel];
  for (let b = 0; b < B; b++) for (let i = 0; i < R; i++) { const y = 1 - 2 * (i + 0.5) / R, a = i * 2.39996; for (let k = 0; k < K; k++) { P.push(0, 0, 0); F.push(a, y, k / K, b); G.push(0, i / R); } }
  LEQUES.forEach(([x, z], b) => { for (let i = 0; i < FAISCAS[nivel]; i++) for (let k = 0; k < K; k++) { P.push(x, NIVEL_LAGOA, z); F.push(i / FAISCAS[nivel], ((i * 7919) % 101) / 101, k / K, b); G.push(1, i % 2); } });
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('raio', new THREE.Float32BufferAttribute(F, 4)); g.setAttribute('tipo', new THREE.Float32BufferAttribute(G, 2));
  const u = { uT: { value: 0 }, uF: { value: 0 }, uR, uAlto, uC: centro, uE };
  const o = new THREE.Points(g, new THREE.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, vertexShader: /* glsl */`attribute vec4 raio; attribute vec2 tipo; uniform float uT, uF, uAlto, uE; uniform vec2 uR; uniform vec3 uC; varying vec3 vC;
    float h1(float n) { return fract(sin(n * 127.1 + 3.7) * 43758.5453); }
    vec3 tom(float h) { return h < 0.3 ? vec3(1.0, 0.62, 0.16) : h < 0.5 ? vec3(1.0, 0.16, 0.12) : h < 0.64 ? vec3(1.0, 0.25, 0.62) : h < 0.78 ? vec3(0.25, 1.0, 0.5) : h < 0.9 ? vec3(0.3, 0.6, 1.0) : vec3(1.0, 0.95, 0.85); }
    void main() { vec3 p; float f = 0.0, tam = 1.05; vec3 c;
      if (tipo.x < 0.5) { // bomba: sobe riscando e abre
        float s = uT / ${PERIODO.toFixed(2)} + h1(raio.w * 3.1) + raio.w * 0.37, n = floor(s), t = fract(s) * ${PERIODO.toFixed(2)}, q = h1(n * 7.3 + raio.w * 13.0), q2 = h1(n * 3.9 + raio.w * 29.0), q3 = h1(n * 11.7 + raio.w * 5.0), liga = step(h1(n * 1.7 + raio.w * 41.0), uF * 1.02);
        float e = uE / ${escala.toFixed(1)}, lado = ((raio.w + 0.5) / ${B.toFixed(1)} - 0.5) * 2.0 * 78.0 + (q - 0.5) * 26.0, alto = mix(-48.0, -26.0, q2) + 52.0 * q * smoothstep(50.0, 88.0, abs(lado)); /* no meio, sempre embaixo da figura */ vec3 meio = uC + vec3(uR.x, 0.0, uR.y) * lado * e - vec3(-uR.y, 0.0, uR.x) * (24.0 + 26.0 * q3) + vec3(0.0, max(alto * e, 8.0 - uC.y), 0.0);
        if (t < ${SUBIDA.toFixed(2)}) { float a = t - raio.z * 0.3 - tipo.y * 0.05, k = clamp(a / ${SUBIDA.toFixed(2)}, 0.0, 1.0); p = vec3(meio.x, mix(${NIVEL_LAGOA.toFixed(1)}, meio.y, 1.0 - (1.0 - k) * (1.0 - k)), meio.z); f = a > 0.0 && tipo.y < 0.12 ? 0.8 * (1.0 - raio.z) : 0.0; c = vec3(1.0, 0.75, 0.4); }
        else { float chora = step(0.68, q3), a = t - ${SUBIDA.toFixed(2)} - raio.z * mix(0.42, 0.75, chora), r = sqrt(1.0 - raio.y * raio.y); vec3 d = vec3(cos(raio.x) * r, raio.y, sin(raio.x) * r); float v = mix(24.0, 38.0, q) * mix(0.6, 1.0, e) * (0.93 + 0.14 * h1(tipo.y * 91.0)); p = meio + d * v * (1.0 - exp(-1.9 * a)) - vec3(0.0, mix(1.5, 3.0, chora) * a * a, 0.0); float vida = mix(2.0, 2.7, chora); f = a > 0.0 ? 2.3 * pow(max(0.0, 1.0 - a / vida), 1.3) * (1.0 - raio.z * 0.8) : 0.0; float pisca = smoothstep(0.55, 0.85, a / vida); f *= mix(1.0, step(0.5, fract(sin(tipo.y * 411.0 + floor(uT * 14.0) * 7.7) * 43.7)) * 1.5, pisca); c = mix(tom(q), vec3(1.0, 0.72, 0.3), chora); if (raio.y > 0.0 && chora < 0.5) c = mix(c, tom(h1(q * 9.0)), step(0.6, q2)); c = mix(vec3(1.0, 0.97, 0.9), c, smoothstep(0.0, 0.28, a)); }
        f *= liga; }
      else { // leque de faíscas saindo da água
        float s = uT / 7.0 + raio.w * 0.11, t = fract(s) * 7.0, n = floor(s), liga = step(0.5, uF) * step(h1(n * 5.0), 0.8), sai = raio.x * 2.6, a = t - sai - raio.z * 0.26, g = (fract(raio.x * 9.0) - 0.5) * 1.15 + (raio.y - 0.5) * 0.14, v = 25.0 + 7.0 * raio.y; p = position + vec3(0.0, 0.0, 0.0); p.xz += uR * sin(g) * v * a; p.y += cos(g) * v * a - 5.4 * a * a; f = a > 0.0 && p.y > position.y ? 2.2 * (1.0 - raio.z * 0.75) * (1.0 - smoothstep(1.6, 2.9, a)) * liga : 0.0; c = mix(vec3(1.0, 0.45, 0.22), vec3(1.0, 0.85, 0.5), exp(-a * 1.4)); tam = 1.25; }
      vec4 v = viewMatrix * vec4(p, 1.0); float d = max(0.1, -v.z), q = tam * projectionMatrix[1][1] * uAlto * 0.5 / d, m = 2.0 * uAlto / 720.0; vC = c * f * min(1.0, uF * 2.5) * mix(0.4, 1.0, smoothstep(0.1, 1.0, q / m)); gl_Position = projectionMatrix * v; gl_PointSize = clamp(q, m, uAlto * 0.05); if (f < 0.01 || uF < 0.01) gl_Position = vec4(2.0, 2.0, 2.0, 1.0); }`,
    fragmentShader: 'varying vec3 vC; void main() { float r = length(gl_PointCoord - 0.5) * 2.0; if (r > 1.0) discard; float k = 1.0 - r; gl_FragColor = vec4(vC * (k * k * 0.8 + (1.0 - smoothstep(0.1, 0.5, r)) * 0.6), 1.0); }' }));
  o.name = 'fogos do show'; o.frustumCulled = false; o.renderOrder = 4; o.visible = false; o.onBeforeRender = telaCerta(uAlto); for (const c of camadas) o.layers.enable(c);
  return { o, get luzes() { return P.length / 3; }, atualizar(dt, forca) { u.uF.value = forca; o.visible = forca > 0.01; u.uT.value = (u.uT.value + dt) % 9200; } };
}
