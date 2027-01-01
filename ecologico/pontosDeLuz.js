// Pontos de luz da noite no quarteirão do velódromo (velodromo-luz.js, drones.js): miolo claro e brilho em volta, a lista inteira num desenho só. Nenhuma luz de verdade.
import * as THREE from 'three';

/** acerta o tamanho do ponto para a tela em que está sendo desenhado: a do jogo ou a imagem refletida na lagoa, que é menor */
const alt = new THREE.Vector2();
export const telaCerta = (u) => (r) => { u.value = r.getRenderTarget()?.height ?? r.getDrawingBufferSize(alt).y; };
/** n pontos com lugar, cor e tamanho (m) próprios. miolo = quanto o meio é claro; minimo = pontos da tela (720 linhas) que ele ocupa mesmo de longe */
export function criarPontos(n, { nome, miolo = 1, minimo = 2.6, maximo = 0.2 } = {}) {
  const g = new THREE.BufferGeometry(), a = (k, t) => { const q = new THREE.BufferAttribute(new Float32Array(n * t), t); q.setUsage(THREE.DynamicDrawUsage); g.setAttribute(k, q); return q; }, lugar = a('position', 3), cor = a('cor', 3), tam = a('tam', 1), u = { uAlto: { value: 720 }, uF: { value: 0 } };
  const m = new THREE.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: `attribute vec3 cor; attribute float tam; uniform float uAlto, uF; varying vec3 vC; void main() { vec4 v = modelViewMatrix * vec4(position, 1.0); float d = max(0.1, -v.z), q = tam * projectionMatrix[1][1] * uAlto * 0.5 / d, m = ${minimo.toFixed(2)} * uAlto / 720.0; vC = cor * uF * mix(0.6, 1.0, smoothstep(0.0, m, q)); gl_Position = projectionMatrix * v; gl_PointSize = clamp(q, m, uAlto * ${maximo.toFixed(2)}); if (tam * uF < 0.004) gl_Position = vec4(2.0, 2.0, 2.0, 1.0); }`,
    fragmentShader: `varying vec3 vC; void main() { float r = length(gl_PointCoord - 0.5) * 2.0; if (r > 1.0) discard; float halo = pow(1.0 - r, 2.5) * 0.62, meio = (1.0 - smoothstep(0.1, 0.34, r)) * ${miolo.toFixed(2)}, f = max(vC.r, max(vC.g, vC.b)); gl_FragColor = vec4(vC * halo + mix(vC, vec3(f), 0.6) * meio, 1.0); }` });
  const o = new THREE.Points(g, m); o.name = nome; o.frustumCulled = false; o.visible = false; o.renderOrder = 4; o.onBeforeRender = telaCerta(u.uAlto);
  return { o, lugar, cor, tam, n, forca(v) { u.uF.value = v; o.visible = v > 0.004; }, mudou() { lugar.needsUpdate = cor.needsUpdate = tam.needsUpdate = true; } };
}
export const passa = (a, b, x) => { const k = Math.max(0, Math.min(1, (x - a) / (b - a))); return k * k * (3 - 2 * k); };
/** cor que vai direto para a tela: as luzes daqui não passam pela conversão de cor dos materiais, então a cor escrita no código é a que aparece */
export const crua = (h) => new THREE.Color().setHex(h, THREE.LinearSRGBColorSpace);
