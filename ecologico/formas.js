// Ajudas para erguer peças numa planta própria (girada em relação ao parque): quadrados que já saem virados para o lado certo, caixas, barras, faixas ao longo de uma linha e a folha única de letreiros.
import * as THREE from 'three';
import { V, barra, caixa } from '../taquaral/pecas.js';

const C1 = new THREE.Color();
export const malha = (T, cor) => { const g = new THREE.BufferGeometry(); C1.set(cor); g.setAttribute('position', new THREE.Float32BufferAttribute(T, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(Float32Array.from(T, (_, i) => [C1.r, C1.g, C1.b][i % 3]), 3)); g.computeVertexNormals(); return g; };
/** dois triângulos a, b, c, d, virados para o lado n */
export function quadro4(T, a, b, c, d, [nx, ny, nz]) {
  const u = [c[0] - a[0], c[1] - a[1], c[2] - a[2]], v = [d[0] - b[0], d[1] - b[1], d[2] - b[2]], k = (u[1] * v[2] - u[2] * v[1]) * nx + (u[2] * v[0] - u[0] * v[2]) * ny + (u[0] * v[1] - u[1] * v[0]) * nz;
  if (k >= 0) T.push(...a, ...b, ...c, ...a, ...c, ...d); else T.push(...a, ...c, ...b, ...a, ...d, ...c); return k >= 0;
}
export const CIMA = [0, 1, 0];
/** planta(u, v) → [x, z]; giro = quanto ela está girada; Y = altura do zero dela. P = peças por material; F = folha de letreiros */
export function obraEm({ P, planta, giro, Y, letreiros }) {
  const c = Math.cos(giro), s = Math.sin(giro), dir = (u, y, v) => [u * c - v * s, y, u * s + v * c], p = (u, y, v) => { const [x, z] = planta(u, v); return [x, Y + y, z]; }, vp = (u, y, v) => V(...p(u, y, v));
  const o = { p, dir, P,
    /** caixa de canto a canto */
    cx(u0, u1, y0, y1, v0, v1, cor, m = 'liso', gira = 0) { P[m].push(caixa(Math.abs(u1 - u0), y1 - y0, Math.abs(v1 - v0), p((u0 + u1) / 2, (y0 + y1) / 2, (v0 + v1) / 2), cor, -giro - gira)); },
    ba(a, b, r, cor, r1 = r, n = 5, m = 'liso') { P[m].push(barra(vp(...a), vp(...b), r, cor, r1, n)); },
    /** quadro de quatro pontos [u, y, v] virado para (nu, ny, nv) */
    q(T, a, b, c, d, n) { quadro4(T, p(...a), p(...b), p(...c), p(...d), dir(...n)); },
    poe(m, T, cor) { if (T.length) P[m].push(malha(T, cor)); },
    chapa(m, a, b, c, d, n, cor) { const T = []; o.q(T, a, b, c, d, n); P[m].push(malha(T, cor)); },
    /** pedaço da folha de letreiros num quadro: a, b, c, d = embaixo à esquerda, embaixo à direita, em cima à direita, em cima à esquerda de quem lê */
    letreiro(nome, a, b, c, d) { letreiros.poe(nome, p(...a), p(...b), p(...c), p(...d)); },
    /** polígono plano na altura y (contorno [u, v]), virado para cima ou para baixo */
    laje(m, R, y, cor, cima = 1) { const e = new THREE.ShapeGeometry(new THREE.Shape(R.map(([u, v]) => new THREE.Vector2(u, -v)))).toNonIndexed().attributes.position, T = []; for (let i = 0; i < e.count; i += 3) { const t = [0, 1, 2].map((k) => p(e.getX(i + k), typeof y === 'function' ? y(e.getX(i + k), -e.getY(i + k)) : y, -e.getY(i + k))); T.push(...t[0], ...t[cima > 0 ? 1 : 2], ...t[cima > 0 ? 2 : 1]); } P[m].push(malha(T, cor)); },
    /** parede ao longo de uma linha [u, v]; fora = lado para onde olha (+1 = direita de quem anda); y0 e y1 podem ser funções (i) */
    pano(m, L, y0, y1, fora, cor, de = 0) { const f = (y, i) => (typeof y === 'function' ? y(i) : y), T = []; for (let i = 1; i < L.length; i++) { const [a, b] = [L[i - 1], L[i]], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, n = [-(b[1] - a[1]) / l * fora, 0, (b[0] - a[0]) / l * fora], A = [a[0] + n[0] * de, a[1] + n[2] * de], B = [b[0] + n[0] * de, b[1] + n[2] * de]; o.q(T, [A[0], f(y0, i - 1), A[1]], [B[0], f(y0, i), B[1]], [B[0], f(y1, i), B[1]], [A[0], f(y1, i - 1), A[1]], n); } P[m].push(malha(T, cor)); } };
  return o;
}

/** folha única com todos os letreiros e painéis pintados: um desenho só, uma chamada só */
export function folhaDeLetreiros(nivel, W, H, desenhos) {
  const k = [1, 0.75, 0.5][nivel], c = document.createElement('canvas'); c.width = W * k; c.height = H * k; const g = c.getContext('2d'); g.scale(k, k); const area = {}; for (const [n, x, y, w, h, faz] of desenhos) { area[n] = [x, y, w, h]; g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); g.translate(x, y); faz(g, w, h); g.restore(); }
  const T = [], U = []; return { poe(nome, a, b, cc, d) { const [x, y, w, h] = area[nome], u0 = (x + 1.5) / W, u1 = (x + w - 1.5) / W, v0 = 1 - (y + h - 1.5) / H, v1 = 1 - (y + 1.5) / H; T.push(...a, ...b, ...cc, ...a, ...cc, ...d); U.push(u0, v0, u1, v0, u1, v1, u0, v0, u1, v1, u0, v1); },
    /** pedaço de t0 a t1 da largura do desenho: para letreiro em parede curva */
    fatia(nome, t0, t1, a, b, cc, d) { const [x, y, w, h] = area[nome], u0 = (x + 1.5 + (w - 3) * t0) / W, u1 = (x + 1.5 + (w - 3) * t1) / W, v0 = 1 - (y + h - 1.5) / H, v1 = 1 - (y + 1.5) / H; T.push(...a, ...b, ...cc, ...a, ...cc, ...d); U.push(u0, v0, u1, v0, u1, v1, u0, v0, u1, v1, u0, v1); },
    malha() { const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(T, 3)); q.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); q.computeVertexNormals(); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; const m = new THREE.Mesh(q, new THREE.MeshStandardMaterial({ map: t, roughness: 0.78, transparent: true, alphaTest: 0.35, polygonOffset: true, polygonOffsetFactor: -0.5, polygonOffsetUnits: -1 })); m.material.transparent = false; m.receiveShadow = true; m.name = 'letreiros do quarteirão'; return m; } };
}

/** tela de arame soldado branca: painéis com mourões; devolve uma malha só. L = [[pontos [x, z], altura do pé (x, z), altura]] */
export function telaBranca(P, L, passo = 2.5) {
  const T = [], U = []; for (const [pts, pe, h] of L) for (let i = 1; i < pts.length; i++) { const [a, b] = [pts[i - 1], pts[i]], l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(l / passo)); for (let k = 0; k < n; k++) { const e = [k / n, (k + 1) / n].map((t) => { const x = a[0] + (b[0] - a[0]) * t, z = a[1] + (b[1] - a[1]) * t; return [x, pe(x, z), z]; }), [A, B] = e, w = l / n; P.liso.push(barra(V(A[0], A[1] - 0.2, A[2]), V(A[0], A[1] + h + 0.05, A[2]), 0.035, 0xeef0ee, 0.035, 4)); if (i === pts.length - 1 && k === n - 1) P.liso.push(barra(V(B[0], B[1] - 0.2, B[2]), V(B[0], B[1] + h + 0.05, B[2]), 0.035, 0xeef0ee, 0.035, 4)); T.push(...A, ...B, B[0], B[1] + h, B[2], ...A, B[0], B[1] + h, B[2], A[0], A[1] + h, A[2]); U.push(0, 0, w, 0, w, h, 0, 0, w, h, 0, h); } }
  const N = 128, c = document.createElement('canvas'); c.width = c.height = N; const g = c.getContext('2d'); g.strokeStyle = 'rgba(244,246,245,0.8)'; g.lineWidth = 1.5; for (let x = 0; x <= N; x += N / 16) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, N); g.stroke(); } g.strokeStyle = 'rgba(244,246,245,0.95)'; g.lineWidth = 3; for (let y = 0; y <= N; y += N / 4) { g.beginPath(); g.moveTo(0, y); g.lineTo(N, y); g.stroke(); }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; t.colorSpace = THREE.SRGBColorSpace; const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(T, 3)); q.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); q.computeVertexNormals(); const m = new THREE.Mesh(q, new THREE.MeshStandardMaterial({ map: t, transparent: true, depthWrite: false, side: THREE.DoubleSide, roughness: 0.8 })); m.name = 'telas brancas do quarteirão'; m.renderOrder = 2; return m;
}
