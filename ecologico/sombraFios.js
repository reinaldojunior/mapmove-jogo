// Sombra dos fios da rua. O fio tem 4 cm e o mapa de sombras tem pontos de 3 a 6 cm: a linha saía serrilhada. Aqui cada fio vira uma fita macia no chão, no lugar exato em que o sol a põe.
// A largura e a força vêm da conta do sol de verdade: ele tem meio grau de largura, então a sombra borra 9 mm por metro de distância. Fio alto = sombra mais larga e mais clara. De noite é a Lua que faz a sombra: ela fica no mesmo rumo e tem o mesmo meio grau.
import * as THREE from 'three';

// fios = [[ax, ay, az], [bx, by, bz], raio], já na altura final; `sol` = direção do sol; `piso(x, z)` = altura do chão
export function fitasDosFios(fios, sol, piso) {
  const P = [], Q = [], I = [], no = (x, y, z) => { let t = (y - piso(x, z)) / sol.y, u = x, v = z; for (let k = 0; k < 4; k++) { u = x - sol.x * t; v = z - sol.z * t; t = (y - piso(u, v)) / sol.y; } return [u, v, t]; }; // onde o raio que passa pelo fio encontra o chão
  for (const [a, b, r] of fios) { const d = Math.hypot(b[0] - a[0], b[2] - a[2]), n = Math.max(1, Math.ceil(d / 0.3)), pts = Array.from({ length: n + 1 }, (_, i) => { const k = i / n; return no(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k); }), [p, q] = [pts[0], pts[n]], l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, nx = -(q[1] - p[1]) / l, nz = (q[0] - p[0]) / l, de = P.length / 3;
    for (const [x, z, t] of pts) { const borra = t * 0.0093, w = r + borra / 2 + 0.012, f = Math.min(0.85, 2 * r / borra * 1.15); for (const s of [-1, 0, 1]) { const u = x + nx * w * s, v = z + nz * w * s; P.push(u, piso(u, v) + 0.035, v); Q.push(s, f); } }
    for (let i = 0; i < n; i++) for (const s of [0, 1]) { const o = de + i * 3 + s; I.push(o, o + 1, o + 3, o + 1, o + 4, o + 3); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(P.map((_, i) => (i % 3 === 1 ? 1 : 0)), 3)); g.setAttribute('fio', new THREE.Float32BufferAttribute(Q, 2)); g.setIndex(I); return g;
}
// `piso` é o chão de quem anda e não sabe da altura desenhada de calçadas, separadores e canteiros: a fita ficava enterrada neles e a sombra parava na guia.
// Aqui cada ponto da fita sobe até a face desenhada mais alta (até meio metro) e anda na direção do sol o tanto que essa altura pede.
export function assentarNasMalhas(geo, malhas, sol) {
  const p = geo.attributes.position, n = p.count, c = 1; let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; if (!n) return;
  for (let i = 0; i < n; i++) { const x = p.getX(i), z = p.getZ(i); x0 = Math.min(x0, x); x1 = Math.max(x1, x); z0 = Math.min(z0, z); z1 = Math.max(z1, z); }
  const W = Math.floor((x1 - x0) / c) + 1, H = Math.floor((z1 - z0) / c) + 1, cabeca = new Int32Array(W * H).fill(-1), prox = new Int32Array(n), alto = new Float32Array(n);
  for (let i = 0; i < n; i++) { const k = Math.floor((p.getZ(i) - z0) / c) * W + Math.floor((p.getX(i) - x0) / c); prox[i] = cabeca[k]; cabeca[k] = i; }
  const v = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()], [A, B, C] = v;
  for (const o of malhas) { const q = o.geometry.attributes.position, ix = o.geometry.index, t = ix ? ix.count : q.count; o.updateWorldMatrix(true, false); const parada = o.matrixWorld.equals(new THREE.Matrix4());
    for (let j = 0; j + 2 < t; j += 3) { for (let k = 0; k < 3; k++) { v[k].fromBufferAttribute(q, ix ? ix.getX(j + k) : j + k); if (!parada) v[k].applyMatrix4(o.matrixWorld); }
      const a0 = Math.min(A.x, B.x, C.x), a1 = Math.max(A.x, B.x, C.x), b0 = Math.min(A.z, B.z, C.z), b1 = Math.max(A.z, B.z, C.z); if (a1 < x0 || a0 > x1 || b1 < z0 || b0 > z1) continue;
      const ux = B.x - A.x, uy = B.y - A.y, uz = B.z - A.z, wx = C.x - A.x, wy = C.y - A.y, wz = C.z - A.z, D = ux * wz - wx * uz; if (Math.abs(D) < 1e-5) continue; const nx = uy * wz - uz * wy, nz = ux * wy - uy * wx; if (nx * nx + nz * nz > D * D * 0.5) continue; // só faces deitadas
      const i1 = Math.min(W - 1, Math.floor((a1 - x0) / c)), k1 = Math.min(H - 1, Math.floor((b1 - z0) / c));
      for (let kz = Math.max(0, Math.floor((b0 - z0) / c)); kz <= k1; kz++) for (let kx = Math.max(0, Math.floor((a0 - x0) / c)); kx <= i1; kx++) for (let i = cabeca[kz * W + kx]; i >= 0; i = prox[i]) { const x = p.getX(i) - A.x, z = p.getZ(i) - A.z, s = (x * wz - wx * z) / D, r = (ux * z - x * uz) / D; if (s < -1e-4 || r < -1e-4 || s + r > 1.0002) continue; const h = A.y + uy * s + wy * r - p.getY(i) + 0.035; if (h > alto[i] && h < 0.5) alto[i] = h; } } }
  for (let i = 0; i < n; i++) if (alto[i]) p.setXYZ(i, p.getX(i) + sol.x / sol.y * alto[i], p.getY(i) + alto[i], p.getZ(i) + sol.z / sol.y * alto[i]);
  p.needsUpdate = true; geo.computeBoundingSphere();
}
// Fios que passam rente a muro e fachada (o lado de lá da avenida norte): a sombra sobe pela parede, então cada ponto do fio procura a primeira face que o raio do sol encontra, deitada ou em pé.
export function fitasNasFaces(fios, malhas, sol) {
  const P = [], N = [], Q = [], I = [], pts = [], cad = [], e1 = new THREE.Vector3(-sol.z, 0, sol.x).normalize(), e2 = new THREE.Vector3().crossVectors(sol, e1), c = 1; // e1 e e2: o plano de frente para o sol
  for (const [a, b, r] of fios) { const u = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]), n = Math.max(1, Math.ceil(u.length() / 0.3)), de = pts.length; u.addScaledVector(sol, -u.dot(sol)).normalize(); u.cross(sol); for (let i = 0; i <= n; i++) { const k = i / n, x = a[0] + (b[0] - a[0]) * k, y = a[1] + (b[1] - a[1]) * k, z = a[2] + (b[2] - a[2]) * k; pts.push({ x, y, z, a: x * e1.x + z * e1.z, b: x * e2.x + y * e2.y + z * e2.z, d: x * sol.x + y * sol.y + z * sol.z, r, u, t: 60, n: null }); } cad.push([de, n]); }
  let a0 = 1e9, a1 = -1e9, b0 = 1e9, b1 = -1e9, z0 = 1e9, z1 = -1e9, x0 = 1e9, x1 = -1e9; if (!pts.length) return null; for (const p of pts) { a0 = Math.min(a0, p.a); a1 = Math.max(a1, p.a); b0 = Math.min(b0, p.b); b1 = Math.max(b1, p.b); z0 = Math.min(z0, p.z); z1 = Math.max(z1, p.z); x0 = Math.min(x0, p.x); x1 = Math.max(x1, p.x); }
  const W = Math.floor((a1 - a0) / c) + 1, H = Math.floor((b1 - b0) / c) + 1, cabeca = new Int32Array(W * H).fill(-1), prox = new Int32Array(pts.length); pts.forEach((p, i) => { const k = Math.floor((p.b - b0) / c) * W + Math.floor((p.a - a0) / c); prox[i] = cabeca[k]; cabeca[k] = i; });
  const v = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()], s = [[0, 0, 0], [0, 0, 0], [0, 0, 0]], [A, B, D] = s;
  for (const o of malhas) { const q = o.geometry.attributes.position, ix = o.geometry.index, m = ix ? ix.count : q.count; o.updateWorldMatrix(true, false); const cx = new THREE.Box3().setFromObject(o); if (cx.min.z > z1 + 1 || cx.max.x < x0 - 40 || cx.min.x > x1 + 40 || cx.max.z < z0 - 70) continue; // longe dos fios
    for (let j = 0; j + 2 < m; j += 3) { for (let k = 0; k < 3; k++) v[k].fromBufferAttribute(q, ix ? ix.getX(j + k) : j + k).applyMatrix4(o.matrixWorld); if (v[0].z > z1 + 1 && v[1].z > z1 + 1 && v[2].z > z1 + 1) continue; // a sombra vai para longe do sol: o que está antes dos fios não conta
      for (let k = 0; k < 3; k++) { s[k][0] = v[k].dot(e1); s[k][1] = v[k].dot(e2); s[k][2] = v[k].dot(sol); }
      const l0 = Math.min(A[0], B[0], D[0]), l1 = Math.max(A[0], B[0], D[0]), h0 = Math.min(A[1], B[1], D[1]), h1 = Math.max(A[1], B[1], D[1]); if (l1 < a0 || l0 > a1 || h1 < b0 || h0 > b1) continue; const ux = B[0] - A[0], uy = B[1] - A[1], wx = D[0] - A[0], wy = D[1] - A[1], T = ux * wy - wx * uy; if (Math.abs(T) < 1e-7) continue;
      const i1 = Math.min(W - 1, Math.floor((l1 - a0) / c)), k1 = Math.min(H - 1, Math.floor((h1 - b0) / c)); let n = null;
      for (let kz = Math.max(0, Math.floor((h0 - b0) / c)); kz <= k1; kz++) for (let kx = Math.max(0, Math.floor((l0 - a0) / c)); kx <= i1; kx++) for (let i = cabeca[kz * W + kx]; i >= 0; i = prox[i]) { const p = pts[i], x = p.a - A[0], y = p.b - A[1], g = (x * wy - wx * y) / T, h = (ux * y - x * uy) / T; if (g < -1e-4 || h < -1e-4 || g + h > 1.0002) continue; const t = p.d - A[2] - (B[2] - A[2]) * g - (D[2] - A[2]) * h; if (t < 0.4 || t >= p.t) continue; // 0,4 m: a ferragem do próprio poste não conta
        if (!n) { n = new THREE.Vector3().subVectors(v[1], v[0]).cross(new THREE.Vector3().subVectors(v[2], v[0])).normalize(); if (n.dot(sol) < 0) n.negate(); } p.t = t; p.n = n; } } }
  for (const [de, n] of cad) { let antes = null; for (let i = 0; i <= n; i++) { const p = pts[de + i]; if (!p.n || p.n.dot(sol) < 0.05) { antes = null; continue; } const borra = p.t * 0.0093, w = p.r + borra / 2 + 0.012, f = Math.min(0.85, 2 * p.r / borra * 1.15), base = P.length / 3, nu = p.n.dot(p.u), ns = p.n.dot(sol); for (const k of [-1, 0, 1]) { const t = p.t - w * k * -nu / ns; P.push(p.x + p.u.x * w * k - sol.x * t + p.n.x * 0.035, p.y + p.u.y * w * k - sol.y * t + p.n.y * 0.035, p.z + p.u.z * w * k - sol.z * t + p.n.z * 0.035); N.push(p.n.x, p.n.y, p.n.z); Q.push(k, f); }
    if (antes !== null && Math.abs(pts[de + i - 1].t - p.t) < 0.9) for (const k of [0, 1]) { const o = antes + k; I.push(o, o + 1, base + k, o + 1, base + k + 1, base + k); } antes = base; } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('fio', new THREE.Float32BufferAttribute(Q, 2)); g.setIndex(I); return g;
}
// quanto da luz do chão vem do sol (ou da Lua) em relação ao meio-dia: 1 de dia, um pouco menos no fim da tarde, quando o céu clareia a sombra
export const forcaDaSombra = (luz, ceu) => { const f = (q) => q / (q + 0.5); return Math.min(1, f(luz / Math.max(0.01, ceu)) / f(3.8 / 1.4)); };
export function criarSombraDosFios(fios, sol, piso, luz) {
  const uLuz = { value: 1 };
  const m = new THREE.ShadowMaterial({ color: 0x0a0d14, opacity: 0.6, side: THREE.DoubleSide, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -6 });
  m.onBeforeCompile = (s) => { s.uniforms.uLuz = uLuz; s.vertexShader = s.vertexShader.replace('void main() {', 'attribute vec2 fio; varying vec2 vFio; varying float vLonge;\nvoid main() {\n vFio = fio;').replace('#include <fog_vertex>', '#include <fog_vertex>\n vLonge = length(mvPosition.xyz);');
    // onde já há sombra de poste ou de árvore a do fio some (não escurece duas vezes); de longe ela se desfaz antes de cintilar
    s.fragmentShader = s.fragmentShader.replace('void main() {', 'uniform float uLuz; varying vec2 vFio; varying float vLonge;\nvoid main() {').replace('( 1.0 - getShadowMask() )', 'getShadowMask() * vFio.y * smoothstep(1.0, 0.15, abs(vFio.x)) * uLuz * (1.0 - smoothstep(45.0, 110.0, vLonge))'); };
  const o = new THREE.Mesh(fitasDosFios(fios, sol, piso), m); o.name = 'sombra dos fios'; o.receiveShadow = true; o.castShadow = false; o.renderOrder = 1; o.addEventListener('added', () => { const M = []; o.parent.traverse((q) => { if (q.isMesh && q !== o && !q.isInstancedMesh && !q.isSkinnedMesh && q.visible && ![q.material].flat().some((k) => !k || k.transparent) && q.geometry.attributes.position?.isBufferAttribute) M.push(q); }); assentarNasMalhas(o.geometry, M, sol);
    const F = []; o.parent.traverse((q) => { if (q.userData.fios) F.push(...q.userData.fios); }); const G = F.length && fitasNasFaces(F, M.filter((q) => !q.userData.eFio), sol); if (G) { const p = new THREE.Mesh(G, m); p.name = 'sombra dos fios nas paredes'; p.receiveShadow = true; p.renderOrder = 1; if (luz) p.onBeforeRender = claro; o.add(p); } }); // quem tem `userData.fios` já está na cena
  const claro = (_, cena) => { uLuz.value = forcaDaSombra(luz.intensity, cena.environmentIntensity); }; if (luz) o.onBeforeRender = claro; return o;
}
