// Luz e água do mergulho (usado por fundo.js): raios de sol, desenho de luz no chão, cor da água que escurece e esverdeia, superfície vista de baixo, partículas e marcas de onda na areia.
// nivel 0 = completo; 1 e 2 (celular) = menos raios, menos partículas e desenho de luz mais simples.
import * as THREE from 'three';

const SOL = 'vec3(0.215, 0.955, 0.205)'; // de onde vem a luz debaixo d'água; os raios e a mancha clara da superfície usam a mesma direção
// cor da água na direção do olhar: clara para cima, escura para o fundo
const AGUA_LONGE = `vec3 corDaAgua(vec3 cor, float y) { return cor * mix(vec3(0.42, 0.56, 0.5), vec3(1.25, 1.32, 1.2), smoothstep(-0.75, 0.65, y)); }
vec3 aguaLonge(vec3 c, vec3 cor, vec3 d) { float l = length(d); vec3 k = exp(-max(0.0, l - 1.2) * vec3(0.17, 0.062, 0.085)) * (1.0 - smoothstep(14.0, 23.0, l)); return c * k + corDaAgua(cor, d.y / max(l, 0.001)) * (1.0 - k); }`;
// rede de luz no chão; no celular mais fraco são só dois riscos cruzados
const rede = (nivel) => nivel > 1 ? `float redeDeLuz(vec2 p, float t) { p += 0.35 * vec2(sin(p.y * 2.7 + t * 0.8), sin(p.x * 2.3 - t * 0.7)); float a = 1.0 - abs(sin(p.x * 1.9 + sin(p.y * 1.6 + t * 0.55) * 1.3 + t * 0.3)), b = 1.0 - abs(sin(p.y * 2.2 + sin(p.x * 1.7 - t * 0.45) * 1.4 - t * 0.22)); return pow(a, 9.0) * 0.32 + pow(b, 9.0) * 0.32 + pow(a * b, 3.0) * 0.9 + 0.06; }`
  : `float redeDeLuz(vec2 q, float t) { float forte = 0.72 + 0.28 * sin(q.x * 0.53 + t * 0.21) * sin(q.y * 0.47 - t * 0.17); q += 0.22 * vec2(sin(q.y * 0.9 + t * 0.3), sin(q.x * 0.8 - t * 0.26)); vec2 p = mod(q * 1.75, 6.28318) - 250.0, i = p; float c = 1.0, T = t * 0.55 + 23.0;
  for (int n = 0; n < ${nivel ? 3 : 4}; n++) { float s = T * (1.0 - 3.5 / float(n + 1)); i = p + vec2(cos(s - i.x) + sin(s + i.y), sin(s - i.y) + cos(s + i.x)); c += 1.0 / length(vec2(p.x / (sin(i.x + s) / 0.005), p.y / (cos(i.y + s) / 0.005))); }
  c = 1.17 - pow(c / ${nivel ? '3.0' : '4.0'}, 1.4); return min(2.4, pow(abs(c), 8.0) * 2.1) * forte + 0.04; }`;
export const luzGLSL = (nivel) => AGUA_LONGE + '\n' + rede(nivel);

// marcas de onda na areia: riscos tortos, com lodo escuro juntado no meio deles; somem de longe para não tremer
const ONDAS = `float ondaDaAreia(vec2 p) { float a = p.x * 0.83 + p.y * 0.56; return sin(a * 25.0 + sin(p.x * 1.7 + p.y * 0.6) * 2.4 + sin(p.y * 3.1 - p.x * 0.9) * 1.1); }
float manchaDaAreia(vec2 p) { return smoothstep(-0.55, 0.75, sin(p.x * 0.43 + sin(p.y * 0.37) * 1.9) + 0.6 * sin(p.y * 0.71 + sin(p.x * 0.53) * 1.4)); }`;
export function marcasDeOnda(m) { const antes = m.onBeforeCompile, chave = m.customProgramCacheKey;
  m.onBeforeCompile = (s, r) => { antes(s, r); s.fragmentShader = s.fragmentShader.replace('void main() {', ONDAS + '\nvoid main() {').replace('#include <color_fragment>', `#include <color_fragment>
      float perto = 1.0 - smoothstep(3.5, 12.0, length(vMu - cameraPosition)), areia = manchaDaAreia(vMu.xz), crista = ondaDaAreia(vMu.xz) * areia * perto;
      diffuseColor.rgb = mix(diffuseColor.rgb * vec3(0.72, 0.78, 0.66), diffuseColor.rgb * vec3(1.45, 1.36, 1.14), areia) * (1.0 + 0.17 * crista);`).replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
      { float e = 0.03; vec2 dq = vec2(ondaDaAreia(vMu.xz + vec2(e, 0.0)), ondaDaAreia(vMu.xz + vec2(0.0, e))) - ondaDaAreia(vMu.xz); normal = normalize(normal - (viewMatrix * vec4(dq.x, 0.0, dq.y, 0.0)).xyz * 0.55 * areia * perto); }`); };
  m.customProgramCacheKey = () => chave() + 'ondas'; return m; }

const FIM = '\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}';
// superfície por baixo: o céu só aparece num disco em cima da cabeça; fora dele a água espelha o fundo escuro
export const superficie = (uT, uLz, uCor) => new THREE.ShaderMaterial({ uniforms: { uT, uLz, uCor }, vertexShader: 'varying vec3 vM; void main() { vec4 w = modelMatrix * vec4(position, 1.0); vM = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
  fragmentShader: `varying vec3 vM; uniform float uT, uLz; uniform vec3 uCor;\n${AGUA_LONGE}
  vec2 inclina(vec2 p) { return vec2(cos(p.x * 1.5 + uT * 0.9 + sin(p.y * 1.2 - uT * 0.6) * 1.3) + 0.6 * cos(p.x * 3.7 - p.y * 1.9 + uT * 1.5) + 0.35 * cos(p.x * 7.3 + p.y * 4.1 - uT * 2.1), cos(p.y * 1.8 - uT * 0.7 + sin(p.x * 1.0 + uT * 0.5) * 1.3) + 0.6 * cos(p.y * 4.3 + p.x * 1.6 - uT * 1.3) + 0.35 * cos(p.y * 8.1 - p.x * 3.3 + uT * 1.9)); }
  void main() { vec3 d = vM - cameraPosition; float l = length(d); vec3 v = d / l; vec2 n = inclina(vM.xz) * 0.075 * (1.0 - smoothstep(6.0, 20.0, l) * 0.7); vec3 r = normalize(v + vec3(n.x, 0.0, n.y));
    float janela = smoothstep(0.6, 0.74, r.y + dot(n, v.xz) * 0.8), beira = janela * (1.0 - smoothstep(0.7, 0.84, r.y)), sol = max(0.0, dot(r, normalize(${SOL})));
    vec3 ceu = mix(uCor * 1.7, vec3(0.62, 0.9, 0.86), 0.8 * uLz) * (0.8 + 0.2 * r.y) + vec3(0.9, 1.0, 0.85) * uLz * (pow(sol, 420.0) * 2.2 + pow(sol, 36.0) * 0.4) + beira * vec3(0.12, 0.2, 0.17) * uLz;
    vec3 espelho = uCor * 0.72 + vec3(0.32, 0.55, 0.46) * uLz * pow(max(0.0, dot(normalize(n + 0.0001), vec2(0.7, 0.7))) * min(1.0, length(n) * 6.0), 4.0) * 0.5;
    gl_FragColor = vec4(aguaLonge(mix(espelho, ceu, janela), uCor, d), 1.0);${FIM}` });
export const aguaEmVolta = (uCor) => new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, uniforms: { uCor }, vertexShader: 'varying vec3 vD; void main() { vD = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', fragmentShader: `uniform vec3 uCor; varying vec3 vD;\n${AGUA_LONGE}\nvoid main() { gl_FragColor = vec4(corDaAgua(uCor, normalize(vD).y), 1.0);${FIM}` });

// raios de sol: faixas inclinadas que sempre mostram a frente para a lente e ficam paradas no lugar delas (dão a volta quando a pessoa anda)
export function raios(uT, uLz, uForca, nivel, R, tona) { const n = [30, 16, 8][nivel], P = [], A = [], I = []; for (let i = 0; i < n; i++) { for (const [u, v] of [[-1, 0], [1, 0], [1, 1], [-1, 1]]) { P.push(R(i, 142), u, R(i, 143)); A.push(v, 0.22 + R(i, 140) ** 2 * 0.95, i * 2.4); } const b = i * 4; I.push(b, b + 1, b + 2, b, b + 2, b + 3); }
  const G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); G.setAttribute('aR', new THREE.Float32BufferAttribute(A, 3)); G.setIndex(I);
  const m = new THREE.Mesh(G, new THREE.ShaderMaterial({ uniforms: { uT, uLz, uForca }, transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending,
    vertexShader: `attribute vec3 aR; uniform float uT; varying vec2 vU; varying float vF; void main() { const float L = 26.0; vec2 c = cameraPosition.xz + mod(position.xz * L - cameraPosition.xz, L) - L * 0.5; vec3 eixo = normalize(${SOL}), topo = vec3(c.x, ${tona.toFixed(1)}, c.y), w = topo - eixo * aR.x * 5.9; vec3 lado = normalize(cross(eixo, cameraPosition - topo + vec3(0.001)));
      w += lado * position.y * aR.y * (0.75 + 0.5 * aR.x); float l = length(topo.xz - cameraPosition.xz); vF = smoothstep(1.2, 4.0, l) * (1.0 - smoothstep(8.5, 12.8, l)) * (0.45 + 0.55 * sin(uT * 0.42 + aR.z) * sin(uT * 0.27 + aR.z * 1.7)); vF = max(0.0, vF); vU = vec2(position.y, aR.x); gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.0); }`,
    fragmentShader: `varying vec2 vU; varying float vF; uniform float uT, uLz, uForca; void main() { float b = 1.0 - vU.x * vU.x, fios = 0.72 + 0.28 * sin(vU.x * 9.0 + uT * 0.6 + vF * 3.0); float a = b * b * fios * pow(1.0 - vU.y, 1.3) * smoothstep(0.0, 0.16, vU.y); gl_FragColor = vec4(vec3(0.5, 0.95, 0.78) * a * vF * 0.3 * uLz * uForca, 1.0); }` })); m.frustumCulled = false; m.name = 'raios de sol'; return m; }

// partículas em suspensão: tudo no cartão de vídeo, em volta da lente
export function suspensao(uT, uLz, nivel, R, tona, fundura) { const n = [420, 220, 90][nivel], P = [], A = []; for (let i = 0; i < n; i++) { P.push(R(i, 170), R(i, 171), R(i, 172)); A.push(R(i, 173)); }
  const G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); G.setAttribute('aK', new THREE.Float32BufferAttribute(A, 1));
  const m = new THREE.Points(G, new THREE.ShaderMaterial({ uniforms: { uT, uLz }, transparent: true, depthWrite: false,
    vertexShader: `attribute float aK; uniform float uT; varying float vA; void main() { const float L = 13.0; vec3 p = vec3(position.x * L + uT * 0.06 + sin(uT * 0.11 + aK * 40.0) * 0.5, 0.0, position.z * L + uT * 0.04 + cos(uT * 0.09 + aK * 31.0) * 0.5); p.xz = cameraPosition.xz + mod(p.xz - cameraPosition.xz, L) - L * 0.5; p.y = ${tona.toFixed(1)} - 0.1 - fract(position.y + uT * 0.004 * (0.5 + aK)) * ${(fundura - 0.2).toFixed(1)} + sin(uT * 0.3 + aK * 50.0) * 0.06;
      vec4 v = viewMatrix * vec4(p, 1.0); float l = length(v.xyz), t = 0.012 + aK * aK * aK * 0.035; vA = smoothstep(0.35, 1.1, l) * (1.0 - smoothstep(3.5, 6.4, l)) * (0.4 + 0.3 * sin(uT * 0.8 + aK * 60.0)) * mix(1.0, 0.55, aK); gl_Position = projectionMatrix * v; gl_PointSize = clamp(t * projectionMatrix[1][1] * 420.0 / l, 1.0, 14.0); }`,
    fragmentShader: `varying float vA; uniform float uLz; void main() { float r = length(gl_PointCoord - 0.5) * 2.0, a = (1.0 - smoothstep(0.15, 1.0, r)) * vA; if (a < 0.01) discard; gl_FragColor = vec4(vec3(0.6, 0.76, 0.6) * (0.25 + 0.75 * uLz), a);${FIM}` })); m.frustumCulled = false; m.name = 'partículas'; return m; }
