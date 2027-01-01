// O percurso da milha desenhado no chão (pedido do dono, 01/01/2027): linha fina e setas laranja, na cor do risco do mapinha, com um brilho que corre para a frente. Só aparece durante a milha.
// Um desenho só para a volta inteira (uma chamada); mostra de 6 m atrás até 130 m à frente de quem corre e some aos poucos.
import * as THREE from 'three';
const crua = (h) => new THREE.Color().setHex(h, THREE.LinearSRGBColorSpace); // a cor escrita no código é a que aparece

const CADA = 6, LARG = 0.62, ALTO = 0.05; // m: distância entre setas, meia largura da seta, folga do piso
export function criarRota({ em, rumo }, fim, piso) {
  const P = [], S = [], T = [], I = [], ponto = (s, d, tipo) => { const [x, z] = em(s), a = rumo(s), X = x + Math.cos(a) * d, Z = z + Math.sin(a) * d; P.push(X, piso(X, Z) + ALTO, Z); S.push(s); T.push(tipo); return P.length / 3 - 1; }, quadro = (a, b, c, d) => I.push(a, b, c, a, c, d);
  let e = null; for (let s = 1; s <= fim - 1; s += 1) { const q = [ponto(s, -0.05, 0), ponto(s, 0.05, 0)]; if (e) quadro(e[0], e[1], q[1], q[0]); e = q; }
  for (let s = 3; s <= fim - 2; s += CADA) for (const l of [-1, 1]) { let a = null; for (const k of [0, 0.5, 1]) { const q = [ponto(s + 0.5 - k * 0.62, l * k * LARG, 1), ponto(s + 0.86 - k * 0.62, l * k * LARG, 1)]; if (a) quadro(a[0], a[1], q[1], q[0]); a = q; } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('aS', new THREE.Float32BufferAttribute(S, 1)); g.setAttribute('aT', new THREE.Float32BufferAttribute(T, 1)); g.setIndex(I);
  const u = { uS: { value: 0 }, uH: { value: 0 }, uC: { value: crua(0xff5a14) } }, m = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4,
    vertexShader: 'attribute float aS, aT; varying float vS, vT; void main() { vS = aS; vT = aT; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: 'uniform float uS, uH; uniform vec3 uC; varying float vS, vT; void main() { float d = vS - uS, a = smoothstep(-6.0, -1.0, d) * (1.0 - smoothstep(75.0, 130.0, d)); if (a < 0.01) discard; float o = pow(0.5 + 0.5 * cos((vS - uH * 13.0) * 0.20944), 5.0); gl_FragColor = vec4(mix(uC, vec3(1.0, 0.86, 0.5), o * 0.7), a * mix(0.5, 0.74 + 0.26 * o, vT)); }' }));
  m.name = 'rota da milha'; m.frustumCulled = false; m.renderOrder = 2; m.visible = false;
  return { m, mostra(s, dt) { m.visible = s !== null; if (s === null) return; u.uS.value = s; u.uH.value += dt; } };
}
