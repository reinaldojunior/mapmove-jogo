// Sombra dos fios da rua. O fio tem 4 cm e o mapa de sombras tem pontos de 3 a 6 cm: a linha saía serrilhada. Aqui cada fio vira uma fita macia no chão, no lugar exato em que o sol a põe.
// A largura e a força vêm da conta do sol de verdade: ele tem meio grau de largura, então a sombra borra 9 mm por metro de distância. Fio alto = sombra mais larga e mais clara. De noite é a Lua que faz a sombra: ela fica no mesmo rumo e tem o mesmo meio grau.
import * as THREE from 'three';

// fios = [[ax, ay, az], [bx, by, bz], raio], já na altura final; `sol` = direção do sol; `piso(x, z)` = altura do chão
export function fitasDosFios(fios, sol, piso) {
  const P = [], Q = [], I = [], no = (x, y, z) => { let t = (y - piso(x, z)) / sol.y, u = x, v = z; for (let k = 0; k < 4; k++) { u = x - sol.x * t; v = z - sol.z * t; t = (y - piso(u, v)) / sol.y; } return [u, v, t]; }; // onde o raio que passa pelo fio encontra o chão
  for (const [a, b, r] of fios) { const d = Math.hypot(b[0] - a[0], b[2] - a[2]), n = Math.max(1, Math.ceil(d / 0.8)), pts = Array.from({ length: n + 1 }, (_, i) => { const k = i / n; return no(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k); }), [p, q] = [pts[0], pts[n]], l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, nx = -(q[1] - p[1]) / l, nz = (q[0] - p[0]) / l, de = P.length / 3;
    for (const [x, z, t] of pts) { const borra = t * 0.0093, w = r + borra / 2 + 0.012, f = Math.min(0.85, 2 * r / borra * 1.15); for (const s of [-1, 0, 1]) { const u = x + nx * w * s, v = z + nz * w * s; P.push(u, piso(u, v) + 0.035, v); Q.push(s, f); } }
    for (let i = 0; i < n; i++) for (const s of [0, 1]) { const o = de + i * 3 + s; I.push(o, o + 1, o + 3, o + 1, o + 4, o + 3); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(P.map((_, i) => (i % 3 === 1 ? 1 : 0)), 3)); g.setAttribute('fio', new THREE.Float32BufferAttribute(Q, 2)); g.setIndex(I); return g;
}
// quanto da luz do chão vem do sol (ou da Lua) em relação ao meio-dia: 1 de dia, um pouco menos no fim da tarde, quando o céu clareia a sombra
export const forcaDaSombra = (luz, ceu) => { const f = (q) => q / (q + 0.5); return Math.min(1, f(luz / Math.max(0.01, ceu)) / f(3.8 / 1.4)); };
export function criarSombraDosFios(fios, sol, piso, luz) {
  const uLuz = { value: 1 };
  const m = new THREE.ShadowMaterial({ color: 0x0a0d14, opacity: 0.85, side: THREE.DoubleSide, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -6 });
  m.onBeforeCompile = (s) => { s.uniforms.uLuz = uLuz; s.vertexShader = s.vertexShader.replace('void main() {', 'attribute vec2 fio; varying vec2 vFio; varying float vLonge;\nvoid main() {\n vFio = fio;').replace('#include <fog_vertex>', '#include <fog_vertex>\n vLonge = length(mvPosition.xyz);');
    // onde já há sombra de poste ou de árvore a do fio some (não escurece duas vezes); de longe ela se desfaz antes de cintilar
    s.fragmentShader = s.fragmentShader.replace('void main() {', 'uniform float uLuz; varying vec2 vFio; varying float vLonge;\nvoid main() {').replace('( 1.0 - getShadowMask() )', 'getShadowMask() * vFio.y * smoothstep(1.0, 0.15, abs(vFio.x)) * uLuz * (1.0 - smoothstep(45.0, 110.0, vLonge))'); };
  const o = new THREE.Mesh(fitasDosFios(fios, sol, piso), m); o.name = 'sombra dos fios'; o.receiveShadow = true; o.castShadow = false; o.renderOrder = 1; if (luz) o.onBeforeRender = (_, cena) => { uLuz.value = forcaDaSombra(luz.intensity, cena.environmentIntensity); }; return o;
}
