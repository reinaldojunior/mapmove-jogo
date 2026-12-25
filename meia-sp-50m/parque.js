// Peças da largada da Meia de São Paulo (trecho de aprovação de 50 m): árvores, palmeiras, muros, casas do parque, Obelisco, auditório,
// carros e prédios ao fundo. Tudo feito por código, com as texturas do Mundo Vivo (Poly Haven, CC0).
import * as THREE from 'three';
import { Malha, P, sorteio } from '../cenario-50m/rua.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z), cor = (h) => new THREE.Color(h), UP = V(0, 1, 0);
const ESC = [2.4, 2, 2.4, 1.7, 2.6, 1.6, 1.7, 1.2, 2.5, 2.4];

// ponto do plano: x para a direita, f para a frente, y para cima
export const pt = (x, f, y = 0) => V(x, y, -f);

// quadrilátero com a normal calculada e a textura em metros
function face(M, a, b, c, d, cam, tinta, esc = 1) {
  const N = b.clone().sub(a).cross(d.clone().sub(a)).normalize(), e = ESC[cam] * esc, U = b.clone().sub(a), l = U.length() || 1; U.divideScalar(l); const W = N.clone().cross(U), t = Array.isArray(tinta) ? tinta : [tinta, tinta, tinta, tinta];
  M.quad([a, b, c, d], N, [a, b, c, d].map((p) => { const q = p.clone().sub(a); return [(q.dot(U) + a.x * 0.31 + a.z * 0.17) / e, -(q.dot(W) + a.y) / e]; }), t, cam);
}
function caixa(M, o, ux, uz, w, h, l, cam, tinta, { topo = tinta, pe = 0.72 } = {}) { // o = centro da base; ux, uz = eixos no chão
  const q = (i, j, y) => o.clone().addScaledVector(ux, i * w / 2).addScaledVector(uz, j * l / 2).addScaledVector(UP, y), b = tinta.clone().multiplyScalar(pe), k = [b, b, tinta, tinta];
  face(M, q(-1, 1, 0), q(1, 1, 0), q(1, 1, h), q(-1, 1, h), cam, k); face(M, q(1, -1, 0), q(-1, -1, 0), q(-1, -1, h), q(1, -1, h), cam, k);
  face(M, q(1, 1, 0), q(1, -1, 0), q(1, -1, h), q(1, 1, h), cam, k); face(M, q(-1, -1, 0), q(-1, 1, 0), q(-1, 1, h), q(-1, -1, h), cam, k); face(M, q(-1, 1, h), q(1, 1, h), q(1, -1, h), q(-1, -1, h), cam, topo);
}

// guias e muros ao longo de linhas medidas na planta
export function muros(guias) {
  const M = new Malha(), TOM = { guia: [P.concreto, 0xfffaf0, 1.35], muro: [P.concreto, 0xffe9c6, 1.7], pedra: [P.cimento, 0xfff0d6, 1.35], tijolo: [P.tijolo, 0xe99a62, 1.1] };
  for (const g of guias) {
    const [cam, h, k] = TOM[g.t], c = cor(h).multiplyScalar(k), pe = c.clone().multiplyScalar(g.t === 'guia' ? 0.85 : 0.62);
    for (let i = 0; i < g.p.length - 1; i++) {
      const A = g.p[i], B = g.p[i + 1], a = pt(A[0], A[1], A[2]), b = pt(B[0], B[1], B[2]), d = b.clone().sub(a).setY(0), l = d.length(); if (l < 0.02) continue; d.divideScalar(l);
      const n = V(-d.z, 0, d.x).multiplyScalar(g.l / 2), q = (p, s, y) => p.clone().addScaledVector(n, s).addScaledVector(UP, y), ha = A[3], hb = B[3], b0 = g.t === 'guia' ? -0.05 : -0.6;
      face(M, q(a, 1, b0), q(b, 1, b0), q(b, 1, hb), q(a, 1, ha), cam, [pe, pe, c, c]); face(M, q(b, -1, b0), q(a, -1, b0), q(a, -1, ha), q(b, -1, hb), cam, [pe, pe, c, c]); face(M, q(a, 1, ha), q(b, 1, hb), q(b, -1, hb), q(a, -1, ha), cam, c);
      if (g.t === 'pedra' || (g.t === 'muro' && g.l > 0.5)) { const m = a.clone().lerp(b, 0.5).addScaledVector(UP, (ha + hb) / 2 - 0.03); caixa(M, m, d, n.clone().normalize(), l * 0.78, 0.26, g.l * 1.25, cam, c.clone().multiplyScalar(1.12), { pe: 0.8 }); }
    }
  }
  return M;
}

// porta escura no muro do mausoléu
export function portas(M, muro) {
  for (const i of [13, 15]) { const A = muro.p[i], B = muro.p[i + 1], a = pt(A[0], A[1], A[2]), b = pt(B[0], B[1], B[2]), d = b.clone().sub(a).setY(0).normalize(); caixa(M, a.lerp(b, 0.5), d, V(-d.z, 0, d.x), 1.1, 2.3, 0.72, P.madeira, cor(0x3a2a20)); }
}

// casa do parque: paredes, janelas, porta e telhado de duas águas de telha metálica clara
export function casas(lista) {
  const M = new Malha(), parede = cor(0xfff4e2).multiplyScalar(1.1), teto = cor(0xf6f0e4).multiplyScalar(1.2), vao = cor(0x27303a);
  for (const c of lista) {
    const q = c.p.map(([x, f]) => pt(x, f, c.y)), l01 = q[0].distanceTo(q[1]), l12 = q[1].distanceTo(q[2]), k = l01 > l12 ? [0, 1, 2, 3] : [1, 2, 3, 0], [a, b, d, e] = k.map((i) => q[i]), h = c.h, sobe = (p, y) => p.clone().addScaledVector(UP, y);
    const topo = c.t === 'cabine' || c.t === 'pergola' ? 0.35 : 1.3, m1 = sobe(b.clone().lerp(d, 0.5), h + topo), m2 = sobe(a.clone().lerp(e, 0.5), h + topo), pe = parede.clone().multiplyScalar(0.7);
    if (c.t !== 'pergola') {
      for (const [p, r] of [[a, b], [b, d], [d, e], [e, a]]) { face(M, p, r, sobe(r, h), sobe(p, h), P.pintada, [pe, pe, parede, parede]);
        const dir = r.clone().sub(p), l = dir.length(); dir.divideScalar(l); const n = dir.clone().cross(UP).normalize(), nj = Math.max(1, Math.floor(l / 2.6));
        for (let i = 0; i < nj; i++) { const u = l * (i + 0.5) / nj, o = p.clone().addScaledVector(dir, u).addScaledVector(n, 0.03), porta = i === Math.floor(nj / 2) && l > 6, w = porta ? 0.5 : 0.62, y0 = porta ? 0.05 : 1.05, y1 = porta ? 2.15 : Math.min(h - 0.35, 2.05), z = (s, y) => o.clone().addScaledVector(dir, s * w).addScaledVector(UP, y); face(M, z(-1, y0), z(1, y0), z(1, y1), z(-1, y1), P.liso, vao); face(M, z(-1.12, y0 - 0.12).addScaledVector(n, 0.02), z(1.12, y0 - 0.12).addScaledVector(n, 0.02), z(1.12, y0).addScaledVector(n, 0.02), z(-1.12, y0).addScaledVector(n, 0.02), P.concreto, parede); } }
      face(M, sobe(b, h), sobe(d, h), m1, m1, P.pintada, parede); face(M, sobe(e, h), sobe(a, h), m2, m2, P.pintada, parede);
    } else { const u = b.clone().sub(a), L = u.length(), w = d.clone().sub(b).multiplyScalar(0.92); u.divideScalar(L); for (let i = 0; i <= 8; i++) for (const s of [0, 1]) caixa(M, a.clone().addScaledVector(u, 0.4 + (L - 0.8) * i / 8).addScaledVector(w, s ? 1 : 0.08), u, w.clone().normalize(), 0.16, h, 0.16, P.concreto, cor(0x8f8a82)); }
    const beira = 0.35, U = b.clone().sub(a).normalize().multiplyScalar(beira), W = e.clone().sub(a).normalize().multiplyScalar(beira), A = sobe(a, h - 0.1).sub(U).sub(W), B = sobe(b, h - 0.1).add(U).sub(W), C = sobe(d, h - 0.1).add(U).add(W), E = sobe(e, h - 0.1).sub(U).add(W), X = m1.clone().add(U), Y = m2.clone().sub(U), tt = c.t === 'pergola' ? cor(0x9a958d) : teto;
    face(M, A, B, X, Y, P.aco, tt); face(M, C, E, Y, X, P.aco, tt.clone().multiplyScalar(0.9)); face(M, B, A, Y, X, P.aco, tt.clone().multiplyScalar(0.4)); face(M, E, C, X, Y, P.aco, tt.clone().multiplyScalar(0.4));
  }
  return M;
}

// auditório: cunha de concreto branco, baixa na frente sul e alta ao norte, com a marquise vermelha
export function auditorio({ p, y }) {
  const M = new Malha(), [NE, NO, SO, SE] = p.map(([x, f]) => pt(x, f, y - 1)), br = cor(0xfffaf0).multiplyScalar(1.32), pe = br.clone().multiplyScalar(0.75), s = (q, h) => q.clone().addScaledVector(UP, h), H = 23, h = 4.5;
  const par = (a, b, ha, hb) => { const n = 10; for (let i = 0; i < n; i++) { const t = i / n, u = (i + 1) / n, A = a.clone().lerp(b, t), B = a.clone().lerp(b, u); face(M, A, B, s(B, ha + (hb - ha) * u), s(A, ha + (hb - ha) * t), P.pintada, [pe, pe, br, br], 1.6); } };
  par(SE, NE, h, H); par(NE, NO, H, H); par(NO, SO, H, h); par(SO, SE, h, h); face(M, s(SO, h), s(SE, h), s(NE, H), s(NO, H), P.pintada, br, 2);
  const c = SO.clone().lerp(SE, 0.55), u = SE.clone().sub(SO).normalize(), n = u.clone().cross(UP).normalize(), v = cor(0xd9431f).multiplyScalar(1.3); let a = [c.clone().addScaledVector(u, -4), c.clone().addScaledVector(u, 4)].map((q) => s(q, 3.4));
  for (let i = 1; i <= 8; i++) { const o = c.clone().addScaledVector(n, i * 1.5), hh = 3.4 + Math.sin(i / 8 * Math.PI) * 1.2 + i * 0.35, w = 4 - i * 0.28, b = [s(o.clone().addScaledVector(u, -w), hh), s(o.clone().addScaledVector(u, w), hh)]; face(M, b[0], b[1], a[1], a[0], P.liso, v); face(M, a[0], a[1], b[1], b[0], P.liso, v.clone().multiplyScalar(0.7)); a = b; }
  return M;
}

// Obelisco: 72 m de pedra clara, com fiadas, painéis em relevo e a porta na base (desenho genérico, sem texto)
export function obelisco({ x, f, y, giro, h }) {
  const c = document.createElement('canvas'); c.width = 512; c.height = 2048; const k = c.getContext('2d'), R = sorteio(5); k.fillStyle = '#e2d3b4'; k.fillRect(0, 0, 512, 2048);
  for (let j = 0; j < 72; j++) for (let i = 0; i < 7; i++) { const o = R() * 11 - 5; k.fillStyle = `rgb(${240 + o},${224 + o},${193 + o})`; k.fillRect(i * 73.2 + (j % 2) * -36 + 1, j * 28.4 + 1, 71.6, 26.8); } k.fillStyle = 'rgba(90,66,40,.05)'; for (let i = 0; i < 90; i++) { const u = R() * 512; k.fillRect(u, R() * 1500, 2 + R() * 7, 160 + R() * 500); }
  // a imagem inteira cobre o monumento; a base é a parte de baixo
  const fig = (u, v, e) => { k.fillStyle = 'rgba(84,58,34,.62)'; k.beginPath(); k.ellipse(u, v - 34 * e, 8 * e, 10 * e, 0, 0, 7); k.fill(); k.beginPath(); k.moveTo(u - 13 * e, v - 22 * e); k.lineTo(u + 13 * e, v - 22 * e); k.lineTo(u + 9 * e, v + 30 * e); k.lineTo(u - 9 * e, v + 30 * e); k.fill(); k.strokeStyle = 'rgba(84,58,34,.62)'; k.lineWidth = 5 * e; k.beginPath(); k.moveTo(u + 11 * e, v - 18 * e); k.lineTo(u + 27 * e * (R() < 0.5 ? 1 : -1), v - (30 * R()) * e); k.stroke(); k.fillStyle = 'rgba(255,240,210,.35)'; k.fillRect(u - 10 * e, v - 20 * e, 4 * e, 46 * e); };
  for (const [u, v] of [[150, 1640], [235, 1610], [330, 1650], [190, 1730], [290, 1740], [370, 1735]]) fig(u, v, 1.05); for (let j = 0; j < 7; j++) { k.fillStyle = 'rgba(84,58,34,.4)'; k.fillRect(110 + R() * 20, 1812 + j * 13, 250 + R() * 60, 5); }
  k.fillStyle = '#241a14'; k.beginPath(); k.moveTo(205, 2048); k.lineTo(205, 1955); k.arc(256, 1955, 51, Math.PI, 0); k.lineTo(307, 2048); k.fill(); k.lineWidth = 8; k.strokeStyle = '#f0e0bd'; k.stroke();
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; const g = new THREE.CylinderGeometry(3.3 * Math.SQRT2, 4.5 * Math.SQRT2, h - 5, 4, 1, true).toNonIndexed(), u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setX(i, u.getX(i) * 4); g.rotateY(Math.PI / 4); g.computeVertexNormals(); t.wrapS = THREE.RepeatWrapping;
  const ponta = new THREE.ConeGeometry(3.3 * Math.SQRT2, 5, 4, 1).toNonIndexed(); ponta.rotateY(Math.PI / 4); ponta.computeVertexNormals(); const G = new THREE.Group(), a = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ map: t, roughness: 0.75 })), b = new THREE.Mesh(ponta, new THREE.MeshStandardMaterial({ color: 0xefdfc0, roughness: 0.75 })); a.position.y = (h - 5) / 2; b.position.y = h - 2.5; a.castShadow = b.castShadow = a.receiveShadow = true; G.add(a, b); G.position.copy(pt(x, f, y)); G.rotation.y = giro; return G;
}

// ─── árvores ───
// copa de folhas em cartões sobre um miolo escuro; r = 4 m (a instância escala). `n` = cartões
export function geoArvore(semente, n, tam) {
  const R = sorteio(semente), C = new Malha(), T = new Malha(), bolhas = []; for (let i = 0; i < 7; i++) { const a = i * 2.4 + R(), d = i ? 1.3 + R() * 1.0 : 0; bolhas.push([V(Math.cos(a) * d, 4.9 + (i ? R() * 1.5 - 0.7 : 1.1), Math.sin(a) * d), 1.75 + R() * 0.65]); }
  const centro = V(0, 4.7, 0), claro = (q, k = 1) => { const t = THREE.MathUtils.smoothstep(q.y, 2.6, 7.9); return new THREE.Color().setRGB((0.26 + 0.62 * t) * k, (0.40 + 0.68 * t) * k, (0.26 + 0.30 * t) * k); };
  for (let i = 0; i < n; i++) {
    const [b, r] = bolhas[i % bolhas.length], z = 1 - 1.9 * ((i * 0.618034 + R() * 0.2) % 1), a = i * 2.39996 + R(), s = Math.sqrt(Math.max(0, 1 - z * z)), D = V(s * Math.cos(a), z, s * Math.sin(a)), o = b.clone().addScaledVector(D, r * 0.92), N = o.clone().sub(centro).normalize().lerp(D, 0.45).normalize();
    const fr = D.clone().add(V(R() - 0.5, R() * 0.5, R() - 0.5)).normalize(), U = fr.clone().cross(Math.abs(fr.y) > 0.9 ? V(1, 0, 0) : UP).normalize(), W = U.clone().cross(fr), gi = R() * 6.28, u = U.clone().multiplyScalar(Math.cos(gi)).addScaledVector(W, Math.sin(gi)), w = W.clone().multiplyScalar(Math.cos(gi)).addScaledVector(U, -Math.sin(gi)), e = tam * (0.8 + R() * 0.45);
    const q = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([i, j]) => o.clone().addScaledVector(u, i * e).addScaledVector(w, j * e)); C.quad(q, N, [[0.01, 0.49], [0.49, 0.49], [0.49, 0.01], [0.01, 0.01]], q.map((p) => claro(p, 0.9 + R() * 0.24)), 0);
  }
  const casco = (raio, seg, ane, y0, dy, k) => { for (let j = 0; j < ane; j++) for (let i = 0; i < seg; i++) { const p = (i, j) => { const a = i / seg * 6.2832, b = j / ane * Math.PI; return V(Math.sin(b) * Math.cos(a) * raio * (0.94 + 0.12 * Math.sin(a * 3 + b * 4)), y0 - Math.cos(b) * dy, Math.sin(b) * Math.sin(a) * raio); }, q = [p(i + 1, j), p(i, j), p(i, j + 1), p(i + 1, j + 1)], N = q[0].clone().add(q[2]).multiplyScalar(0.5).sub(V(0, y0, 0)).normalize(); T.quad(q, N, [[0, 0], [1, 0], [1, 1], [0, 1]], q.map((v) => { const c = claro(v, k); return c.setRGB(c.r * 0.16, c.g * 0.30, c.b * 0.07); }), 0); } }; casco(2.0, 7, 4, 5.25, 1.35, 0.55);
  const galho = (a, b, r0, r1, m = 5) => { const d = b.clone().sub(a).normalize(), e1 = d.clone().cross(V(0.3, 0.1, 1)).normalize(), e2 = d.clone().cross(e1), c0 = cor(0x4a3526), p = (o, r, i) => o.clone().addScaledVector(e1, Math.cos(i / m * 6.2832) * r).addScaledVector(e2, Math.sin(i / m * 6.2832) * r); for (let i = 0; i < m; i++) { const q = [p(a, r0, i + 1), p(a, r0, i), p(b, r1, i), p(b, r1, i + 1)], N = q[0].clone().add(q[1]).multiplyScalar(0.5).sub(a).normalize(); T.quad(q, N, [[0, 0], [1, 0], [1, 1], [0, 1]], c0, 0); } };
  galho(V(0, -0.2, 0), V(0.12, 2.3, 0.05), 0.27, 0.2); for (let i = 0; i < 3; i++) { const a = i * 2.1 + R(); galho(V(0.12, 2.2, 0.05), V(Math.cos(a) * 1.5, 4.2, Math.sin(a) * 1.5), 0.15, 0.08, 4); }
  return [C.geometria(), T.geometria()];
}
// palmeira: tronco anelado e folhas compridas desenhadas por código
export function texturaPalma() { const c = document.createElement('canvas'); c.width = 128; c.height = 512; const x = c.getContext('2d'); for (let i = 0; i < 46; i++) { const y = 505 - i * 10.2, w = 61 * Math.sin(Math.PI * Math.min(1, (i + 5) / 52)) ** 0.55; for (const s of [-1, 1]) { x.strokeStyle = `rgb(${70 + (i * 37) % 46},${116 + (i * 53) % 48},${34 + (i * 29) % 22})`; x.fillStyle = x.strokeStyle; x.beginPath(); x.moveTo(64, y + 4); x.quadraticCurveTo(64 + s * w * 0.55, y - 14, 64 + s * w, y - 30); x.quadraticCurveTo(64 + s * w * 0.5, y - 25, 64, y - 4); x.fill(); } } x.strokeStyle = '#8b9a48'; x.lineWidth = 5; x.beginPath(); x.moveTo(64, 512); x.lineTo(64, 10); x.stroke(); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; }
export function geoPalmeira(h = 10) {
  const C = new Malha(), T = new Malha(), R = sorteio(3), m = 8, c0 = cor(0x9a8d78), ra = (y) => 0.2 + 0.09 * Math.exp(-y * 1.4) + 0.03 * Math.sin(y * 0.55);
  for (let j = 0; j < 9; j++) for (let i = 0; i < m; i++) { const y0 = (h - 1) * j / 9 - (j ? 0 : 0.2), y1 = (h - 1) * (j + 1) / 9, p = (i, y) => V(Math.cos(i / m * 6.2832) * ra(y), y, Math.sin(i / m * 6.2832) * ra(y)), q = [p(i + 1, y0), p(i, y0), p(i, y1), p(i + 1, y1)], N = q[0].clone().add(q[1]).setY(0).normalize(), k = j % 2 ? 1 : 0.86; T.quad(q, N, [[0, 0], [1, 0], [1, 1], [0, 1]], c0.clone().multiplyScalar(k), 0); }
  for (let i = 0; i < m; i++) { const p = (i, y, r) => V(Math.cos(i / m * 6.2832) * r, y, Math.sin(i / m * 6.2832) * r), q = [p(i + 1, h - 1, 0.19), p(i, h - 1, 0.19), p(i, h + 0.1, 0.1), p(i + 1, h + 0.1, 0.1)]; T.quad(q, q[0].clone().add(q[1]).setY(0).normalize(), [[0, 0], [1, 0], [1, 1], [0, 1]], cor(0x6f9a3c), 0); }
  for (let i = 0; i < 24; i++) { const a = i * 2.4, el = 1.25 - (i % 6) * 0.3 + R() * 0.12, L = 3.2 + R() * 0.6, d = V(Math.cos(a), 0, Math.sin(a)), s = V(-d.z, 0, d.x), eixo = (t) => V(0, h - 0.1, 0).addScaledVector(d, L * t * Math.cos(el * (1 - t * 0.6)) * 0.95).addScaledVector(UP, L * (Math.sin(el) * t - 1.15 * t * t)), n = 5;
    for (let k = 0; k < n; k++) for (const l of [-1, 1]) { const t0 = k / n, t1 = (k + 1) / n, A = eixo(t0), B = eixo(t1), w = 0.46, cai = (t) => -0.32 * Math.sin(Math.PI * Math.min(1, t + 0.15)), a1 = A.clone().addScaledVector(s, l * w).addScaledVector(UP, cai(t0)), b1 = B.clone().addScaledVector(s, l * w).addScaledVector(UP, cai(t1)), N = V(d.x * 0.35, 0.9, d.z * 0.35).addScaledVector(s, l * 0.35).normalize(), c = cor(0xffffff).multiplyScalar(0.8 + t1 * 0.55); C.quad(l > 0 ? [A, B, b1, a1] : [B, A, a1, b1], N, (l > 0 ? [[0.5, t0], [0.5, t1], [1, t1], [1, t0]] : [[0.5, t1], [0.5, t0], [0, t0], [0, t1]]), c, 0); } }
  return [C.geometria(), T.geometria()];
}
// moita da base das palmeiras e fileiras: usa a copa menor
export function instancias(cena, geo, mat, L, { sombra = true, recebe = true, tons = null } = {}) {
  const m = new THREE.InstancedMesh(geo, mat, L.length), q = new THREE.Quaternion(), M4 = new THREE.Matrix4(), c = new THREE.Color(); L.forEach((o, i) => { M4.compose(o.p, q.setFromAxisAngle(UP, o.ry || 0), o.e); m.setMatrixAt(i, M4); if (tons) m.setColorAt(i, c.copy(tons(o, i))); }); m.castShadow = sombra; m.receiveShadow = recebe; m.frustumCulled = false; cena.add(m); return m;
}

// prédios ao fundo: posição, tamanho e altura do OpenStreetMap; janelas feitas na conta
export function predios(cena, L) {
  const g = new THREE.BoxGeometry(1, 1, 1); g.translate(0, 0.5, 0); const mat = new THREE.MeshStandardMaterial({ roughness: 0.8 }), TONS = [0xe9dcc6, 0xd9c3a3, 0xc99f7c, 0xf1ebe0, 0xb7a690, 0xa7bac2, 0xd2b48f, 0xe3d3bd].map(cor), R = sorteio(9);
  mat.onBeforeCompile = (s) => {
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vM; varying vec3 vNo;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvM = position * vec3(length(instanceMatrix[0].xyz), length(instanceMatrix[1].xyz), length(instanceMatrix[2].xyz)); vNo = normal;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vM; varying vec3 vNo;').replace('#include <color_fragment>', `#include <color_fragment>
      if (abs(vNo.y) < 0.5) { float u = abs(vNo.x) > 0.5 ? vM.z : vM.x; vec2 c = vec2(u / 3.1, vM.y / 3.0), d = abs(fract(c) - 0.5), f = fwidth(c); float j = (1.0 - smoothstep(0.30 - f.x, 0.30 + f.x, d.x)) * (1.0 - smoothstep(0.24 - f.y, 0.24 + f.y, d.y)); float sorte = fract(sin(dot(floor(c), vec2(12.99, 78.2))) * 43758.5); diffuseColor.rgb = mix(diffuseColor.rgb, mix(vec3(0.05, 0.08, 0.11), vec3(0.16, 0.22, 0.27), sorte), j * 0.82); diffuseColor.rgb *= 1.0 - 0.14 * step(0.46, d.y); }`);
  };
  instancias(cena, g, mat, L.map(([x, f, a, b, h, r]) => ({ p: pt(x, f, -6), e: V(a, h + 6, b), ry: r })), { sombra: false, recebe: false, tons: () => TONS[Math.floor(R() * TONS.length)] });
}

// carro genérico, sem marca
export function geoCarro() {
  const M = new Malha(), c = cor(0xffffff), v = cor(0x10161c), per = [[-2.05, 0.32], [2.05, 0.32], [2.1, 0.72], [1.15, 0.92], [0.45, 1.42], [-1.05, 1.44], [-1.75, 0.98], [-2.1, 0.92]], w = 0.86; // perfil: comprimento, altura
  for (let i = 0; i < per.length; i++) { const [a, y0] = per[i], [b, y1] = per[(i + 1) % per.length], alto = (y0 + y1) / 2 > 1.0, vidro = alto && Math.abs(y1 - y0) > 0.3, e0 = y0 > 1.2 ? 0.8 : 1, e1 = y1 > 1.2 ? 0.8 : 1; face(M, V(-w * e0, y0, -a), V(w * e0, y0, -a), V(w * e1, y1, -b), V(-w * e1, y1, -b), P.liso, vidro ? v : c); }
  for (const s of [-1, 1]) { const q = (a, y) => V(s * w * (y > 1.2 ? 0.8 : 1), y, -a), F = (a, b, d, e, k) => (s > 0 ? face(M, a, b, d, e, P.liso, k) : face(M, b, a, e, d, P.liso, k)); F(q(-2.05, 0.32), q(2.05, 0.32), q(2.1, 0.72), q(-2.1, 0.92), c); F(q(-1.75, 0.95), q(1.15, 0.92), q(0.45, 1.42), q(-1.05, 1.44), v);
    for (const z of [-1.3, 1.3]) for (let i = 0; i < 8; i++) { const a0 = i / 8 * 6.2832, a1 = (i + 1) / 8 * 6.2832, o = (a) => V(s * 0.89, 0.32 + Math.sin(a) * 0.32, -z + Math.cos(a) * 0.32), m = V(s * 0.89, 0.32, -z); s > 0 ? face(M, m, o(a1), o(a0), m, P.liso, v) : face(M, m, o(a0), o(a1), m, P.liso, v); } }
  return M.geometria();
}
