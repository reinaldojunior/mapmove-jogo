// Detalhes da pista: uso, emendas e coisas pequenas dentro da cerca branca. Nada aqui muda a forma das rampas nem a colisão.
// VISTO na foto de cima (8, drone sem data), com o lugar medido nela: placa de concreto clara atrás do mini half, tampa de caixa no gramado, grelha junto da ponta nordeste,
//   folhas secas ao pé da mini rampa, da mesa azul e no vão oeste, manchas avermelhadas da plataforma, tinta gasta no fundo do mini half, terra vermelha que invade a beira norte,
//   emendas claras no piso do leste, raízes no canteiro nordeste, base de concreto dos postes. VISTO no Street View de abril de 2025 (3): cone laranja perto da corcova.
// APROXIMADO: malha das juntas do piso, marcas de roda, tinta raspada nos caixotes e caixa de luz dos postes.
import * as THREE from 'three';
import { V, pinta, caixa, barra, juntar } from '../taquaral/pecas.js';
import { LAJE as Q } from './perfis.js';

const LX = Q.x1 - Q.x0, LZ = Q.z1 - Q.z0;
const sorteio = (s) => () => (s = (s * 16807) % 2147483647) / 2147483647;

// uma imagem só, desenhada em metros da pista: cada plano usa o pedaço que fica em cima dele
function desenho(W) {
  const c = document.createElement('canvas'), m = W / LX; c.width = W; c.height = Math.round(LZ * m); const g = c.getContext('2d'), r = sorteio(4711); g.scale(m, m); g.translate(-Q.x0, -Q.z0); g.lineCap = g.lineJoin = 'round';
  const mancha = (x, z, R, cor, a, ry = R) => { g.save(); g.translate(x, z); g.scale(1, ry / R); const d = g.createRadialGradient(0, 0, 0, 0, 0, R); d.addColorStop(0, `rgba(${cor},${a})`); d.addColorStop(0.6, `rgba(${cor},${a * 0.5})`); d.addColorStop(1, `rgba(${cor},0)`); g.fillStyle = d; g.fillRect(-R, -R, 2 * R, 2 * R); g.restore(); };
  const risco = (p, l, cor) => { g.strokeStyle = cor; g.lineWidth = l; g.beginPath(); p.forEach(([x, z], i) => (i ? g.lineTo(x, z) : g.moveTo(x, z))); g.stroke(); };
  // tom irregular do concreto
  for (let i = 0; i < 70; i++) mancha(Q.x0 + r() * LX, Q.z0 + r() * LZ, 1.2 + r() * 3.6, i % 3 ? '52,54,48' : '238,238,226', 0.035 + r() * 0.05, 0.8 + r() * 2);
  // juntas de dilatação: panos de uns 5 m
  for (let x = Q.x0 + 5; x < Q.x1; x += 5.02) { risco([[x, Q.z0], [x, Q.z1]], 0.022, 'rgba(48,50,46,.42)'); risco([[x + 0.02, Q.z0], [x + 0.02, Q.z1]], 0.012, 'rgba(240,240,230,.2)'); }
  for (let z = Q.z0 + 4.96; z < Q.z1 - 1; z += 4.96) risco([[Q.x0, z], [Q.x1, z]], 0.022, 'rgba(48,50,46,.42)');
  // emendas e trincas finas, mais claras no leste
  for (const [x, z, n, a] of [[60.2, 18.6, 9, 1.3], [57.4, 20.4, 7, 0.1], [40.5, 33, 6, 2.2], [27.5, 36.2, 7, 0.5], [13.5, 28.4, 5, 1.0], [54, 39.5, 6, 0.3], [44.2, 21.5, 6, 1.7]]) { const p = [[x, z]]; let d = a; for (let i = 0; i < n; i++) { d += (r() - 0.5) * 0.9; const [u, v] = p.at(-1); p.push([u + Math.cos(d) * 0.9, v + Math.sin(d) * 0.9]); } risco(p, 0.05, 'rgba(236,236,224,.28)'); risco(p, 0.014, 'rgba(50,50,46,.5)'); }
  // remendos de argamassa
  for (const [x, z, w, h] of [[34.6, 30.1, 1.3, 0.7], [16.8, 33.2, 0.9, 0.9], [44.0, 40.6, 1.6, 0.6], [58.9, 33.4, 1.0, 1.4]]) { g.fillStyle = 'rgba(214,214,202,.3)'; g.strokeStyle = 'rgba(60,60,56,.28)'; g.lineWidth = 0.02; g.beginPath(); g.roundRect(x, z, w, h, 0.09); g.fill(); g.stroke(); }
  // marcas de roda: pares de riscos curvos onde se passa mais
  for (let i = 0; i < 90; i++) { const [x, z, s] = [[12, 31, 5], [20, 41, 5], [30, 32, 7], [43, 34, 6], [46, 31, 4], [60, 27, 4], [55, 41, 4], [10, 41, 3]][i % 8], u = x + (r() - 0.5) * 2 * s, v = z + (r() - 0.5) * s * 1.2, a = (r() - 0.5) * 1.1 + (i % 4 ? 0 : 1.4), l = 0.7 + r() ** 2 * 4.2, k = (r() - 0.5) * 0.12 * l; for (const e of [-0.09, 0.09]) { g.strokeStyle = `rgba(28,28,30,${0.1 + r() * 0.17})`; g.lineWidth = 0.022 + r() * 0.02; g.beginPath(); g.moveTo(u - Math.sin(a) * e, v + Math.cos(a) * e); g.quadraticCurveTo(u + Math.cos(a) * l / 2 - Math.sin(a) * (e + k), v + Math.sin(a) * l / 2 + Math.cos(a) * (e + k), u + Math.cos(a) * l - Math.sin(a) * e, v + Math.sin(a) * l + Math.cos(a) * e); g.stroke(); } }
  // pé das rampas e das muretas escurecido
  for (const [a, b, c2, d] of [[7.4, 29.7, 7.4, 34.5], [6.3, 37.5, 6.3, 47], [41.7, 17.4, 41.7, 21.5], [41.7, 23.2, 41.7, 27.3], [44.8, 28.1, 58.5, 28.1], [46.5, 27.1, 58.5, 27.1], [14.1, 47.0, 27, 47.0], [31.4, 28.8, 36.4, 28.8], [12.5, 34.5, 12.5, 37.4]]) for (let i = 1; i <= 14; i++) risco([[a, b], [c2, d]], i * 0.055, 'rgba(40,40,36,.02)');
  // manchas vistas na foto de cima
  for (const [x, z, R, a, k] of [[56.6, 39.2, 2.6, 0.2, 1.2], [58.6, 38.0, 1.8, 0.16, 1], [54.2, 41.2, 1.7, 0.12, 1.1], [57.6, 43.4, 1.5, 0.1, 0.8]]) mancha(x, z, R, '142,92,66', a, k);
  for (const [x, z, R] of [[24.7, 18.7, 0.9], [26.8, 21.9, 0.8], [24.0, 22.3, 0.7], [26.4, 25.0, 0.8], [26.6, 19.4, 0.6]]) mancha(x, z, R, '96,116,120', 0.08, R * 1.6);
  for (let i = 0; i < 34; i++) mancha(31.6 + r() * 17.5, Q.z0 + r() * 0.35, 0.25 + r() * 0.6, '168,92,56', 0.2, 0.18 + r() * 0.2); // terra vermelha da beira norte
  g.fillStyle = 'rgba(30,30,28,.2)'; for (let i = 0; i < 150; i++) { g.beginPath(); g.arc(Q.x0 + r() * LX, Q.z0 + r() * LZ, 0.01 + r() * 0.02, 0, 7); g.fill(); } // chicletes e pingos
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
function planos() { // [x0, z0, x1, z1, altura do piso]: chão, fundo do mini half, fundo da mini rampa, plataforma
  const P = [], U = [], N = []; for (const [a, b, c, d, y] of [[Q.x0, Q.z0, Q.x1, Q.z1, 0.004], [23.45, 17.4, 27.25, 27.2, 0.024], [31.6, 21.3, 36.4, 23.3, 0.024], [48.7, 36.7, 61.85, 46.95, 0.804]]) for (const [x, z] of [[a, b], [a, d], [c, d], [a, b], [c, d], [c, b]]) { P.push(x, y, z); N.push(0, 1, 0); U.push((x - Q.x0) / LX, 1 - (z - Q.z0) / LZ); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); return g;
}

export function detalhesPista({ nivel = 0 } = {}) {
  const g = new THREE.Group(), L = [], F = [], r = sorteio(90210); g.name = 'detalhesPista';
  const uso = new THREE.Mesh(planos(), new THREE.MeshStandardMaterial({ map: desenho(nivel > 1 ? 1024 : nivel ? 2048 : 4096), transparent: true, depthWrite: false, roughness: 0.95, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 })); uso.receiveShadow = true; g.add(uso);
  // ── placa de concreto atrás do mini half, tampa de caixa e grelha
  L.push(caixa(1.8, 0.06, 1.55, [22.7, 0.0, 16.45], 0xcfc6a6), caixa(0.5, 0.07, 0.5, [21.3, 0.0, 10.92], 0xbfc0b8), caixa(0.36, 0.075, 0.36, [21.3, 0.0, 10.92], 0xa9aba4), caixa(1.6, 0.03, 0.3, [62.08, 0.006, 16.87], 0x8d9089)); for (let i = 0; i < 24; i++) L.push(caixa(0.03, 0.032, 0.24, [61.36 + i * 0.0625, 0.008, 16.87], 0x2e3134));
  // ── postes: base de concreto e caixa de luz
  for (const [x, z] of [[10.0, 8.7], [21.2, 15.0], [41.7, 14.4], [61.3, 14.4], [9.6, 49.9], [35.7, 50.0], [60.1, 50.0]]) { const b = new THREE.CylinderGeometry(0.24, 0.28, 0.18, 10).translate(x, 0.07, z); L.push(pinta(b, 0xb4b4aa), caixa(0.2, 0.3, 0.13, [x, 1.15, z + 0.14], 0xa7adb1), caixa(0.14, 0.22, 0.015, [x, 1.15, z + 0.21], 0x8f969b), barra(V(x + 0.05, 0.1, z + 0.13), V(x + 0.05, 1.02, z + 0.13), 0.014, 0x8f969b)); }
  // ── cone laranja do lado de fora da corcova, na grama
  L.push(caixa(0.36, 0.04, 0.36, [12.9, 0.02, 47.7], 0x2b2c30), pinta(new THREE.CylinderGeometry(0.03, 0.14, 0.6, 12).translate(12.9, 0.33, 47.7), 0xe5602a), pinta(new THREE.CylinderGeometry(0.068, 0.095, 0.14, 12).translate(12.9, 0.38, 47.7), 0xf2f1ea));
  // ── raízes à mostra no canteiro nordeste
  for (let i = 0; i < 7; i++) { const a = i * 0.9 + 0.3, l = 0.5 + r() * 0.6, x = 64.8, z = 13.9; L.push(barra(V(x, 0.06, z), V(x + Math.cos(a) * l, 0.0, z + Math.sin(a) * l), 0.055, 0x7a614b, 0.018)); }
  // ── tinta raspada na beira dos caixotes: manchas chapadas no topo, sem mudar a peça
  const raspa = (x0, x1, z, y, n) => { for (let i = 0; i < n; i++) { const x = x0 + r() * (x1 - x0), l = 0.12 + r() * 0.7, w = 0.018 + r() * 0.03; F.push(pinta(new THREE.PlaneGeometry(Math.min(l, x1 - x), w).rotateX(-Math.PI / 2).translate(x + Math.min(l, x1 - x) / 2, y + 0.004, z - Math.sign(z - 28) * w / 2), [0x9aa3a4, 0xb9c0bf, 0x6f7a7f][i % 3])); } }, n = nivel ? 0.5 : 1;
  raspa(44.8, 58.5, 27.24, 0.69, 26 * n); raspa(44.8, 58.5, 28.0, 0.69, 26 * n); raspa(47.1, 51.2, 29.38, 0.3, 10 * n); raspa(52.2, 56.3, 29.38, 0.3, 10 * n); raspa(46.05, 51.0, 42.52, 1.09, 12 * n); raspa(46.05, 51.0, 44.15, 1.09, 12 * n);
  // ── folhas secas: ao pé das peças (foto de cima) e debaixo das árvores do jardim
  const FOLHA = [0x8a5a2f, 0xa9783c, 0x6f4a2a, 0xb58d4a, 0x7d6b35], folhas = (x, z, dx, dz, q, y = 0.012) => { for (let i = 0; i < q * [1, 0.6, 0.3][nivel]; i++) { const t = 0.02 + r() * 0.022, f = new THREE.CircleGeometry(t, 4).scale(0.75, 1.7, 1); f.rotateX(-Math.PI / 2 + (r() - 0.5) * 0.7); f.rotateY(r() * 6.3); f.translate(x + (r() + r() - 1) * dx, y + r() * 0.012, z + (r() + r() - 1) * dz); F.push(pinta(f, FOLHA[r() * 5 | 0])); } };
  folhas(24.9, 27.5, 1.3, 0.18, 60); folhas(6.4, 38.0, 0.8, 0.5, 26, 0.05); folhas(4.6, 42.05, 1.2, 0.6, 60); folhas(3.2, 27.6, 1.6, 0.8, 40); folhas(43.0, 22.3, 1.0, 0.6, 26); folhas(65.8, 17.9, 0.7, 0.35, 0);
  for (const [x, z, R] of [[31.3, 12.6, 2.6], [37.9, 11.4, 1.7], [43.5, 11.6, 1.4], [51.5, 11.2, 2.0], [55, 12.8, 2.0], [63.5, 12.6, 2.0]]) folhas(x, z, R, R * 0.7, 80, 0.035);
  const mole = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -1 }), solta = (l) => l.map((q) => (q.index ? q.toNonIndexed() : q));
  g.add(juntar(solta(L))); const f = juntar(solta(F), mole); f.castShadow = false; g.add(f); return g;
}
