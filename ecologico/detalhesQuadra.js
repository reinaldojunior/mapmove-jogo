// Detalhes da academia, da quadra, da arquibancada pequena e dos banheiros. Só enfeite: não muda colisão nem altura do piso.
// VISTO nas fotos (Street View, abril de 2025): tinta azul gasta e descascada na academia (15 e 16); linha branca na beira do caminho (15);
//   faixa de pedestres do estacionamento perto do portão (15); lixeira verde junto da árvore do canteiro (16 e 18); poste dos aparelhos com base redonda (15 e 16).
// APROXIMADO: lugar exato de cada mancha, trinca e folha; desgaste do garrafão e marcas de bola; parafusos; mochilas e garrafinhas; luz sobre as portas dos banheiros.
// Tinta, sujeira e trincas são chapadas (poucos milímetros, só para não piscar com o piso). Tudo desenhado por código, nenhuma foto.
import * as THREE from 'three';
import { V, pinta, caixa, barra, juntar } from '../taquaral/pecas.js';
import { ALTO_QUADRA, QUADRA_P, APARELHOS, CESTA_POS, pisoDoEntorno } from './pecasEntorno.js';
import { ACADEMIA, ARQUIB_PEQ, CAMINHO, solo, soloBase } from './entorno.js';

const PI = Math.PI, sorteio = (s) => () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
const alto = (x, z) => pisoDoEntorno(x, z) ?? (x > -10.9 && x < -2.95 && z > 28 && z < 48.2 ? 0.042 : solo(x, z) + Math.max(0, 0.032 - soloBase(x, z)));

// ─── desenho transparente deitado no piso: (x, z) em metros dentro do canvas ───
function decalque(x0, z0, x1, z1, y, px, desenha) {
  const w = x1 - x0, d = z1 - z0, c = document.createElement('canvas'); c.width = Math.round(w * px); c.height = Math.round(d * px); const g = c.getContext('2d'); g.scale(px, px); g.translate(-x0, -z0); g.lineCap = g.lineJoin = 'round'; desenha(g);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; const p = new THREE.PlaneGeometry(w, d).rotateX(-PI / 2).translate((x0 + x1) / 2, y, (z0 + z1) / 2);
  const m = new THREE.Mesh(p, new THREE.MeshStandardMaterial({ map: t, transparent: true, roughness: 0.95, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 })); m.receiveShadow = true; m.renderOrder = 2; return m;
}
const lasca = (g, r, x, z, t, cor) => { g.fillStyle = cor; g.beginPath(); const n = 9, a0 = r() * 7; for (let i = 0; i < n; i++) { const a = a0 + i / n * 2 * PI, k = t * (0.45 + r() * 0.75); g.lineTo(x + Math.cos(a) * k * 1.4, z + Math.sin(a) * k); } g.fill(); };
const nevoa = (g, x, z, t, cor, f) => { const d = g.createRadialGradient(x, z, 0, x, z, t); d.addColorStop(0, `rgba(${cor},${f})`); d.addColorStop(1, `rgba(${cor},0)`); g.fillStyle = d; g.fillRect(x - t, z - t, t * 2, t * 2); };
const risca = (g, r, x, z, a, l, larg, cor) => { g.strokeStyle = cor; g.lineWidth = larg; g.beginPath(); g.moveTo(x, z); for (let i = 0; i < l / 0.22; i++) { a += (r() - 0.5) * 0.9; x += Math.cos(a) * 0.22; z += Math.sin(a) * 0.22; g.lineTo(x, z); } g.stroke(); };

function pisoAcademia(px) { // azul lavado, cimento aparecendo onde se pisa e na beira da frente
  const a = ACADEMIA, r = sorteio(41); return decalque(a.x0 + 0.12, a.z0 + 0.05, a.x1, a.z1, 0.044, px, (g) => {
    for (let i = 0; i < 46; i++) nevoa(g, a.x0 + r() * 7.2, a.z0 + r() * 9.6, 0.5 + r() * 1.3, r() < 0.55 ? '176,196,222' : '36,72,124', 0.1 + r() * 0.14);
    for (const [, x, z, , , t] of APARELHOS) { nevoa(g, x, z, t + 0.45, '186,196,206', 0.3); for (let i = 0; i < 16; i++) { const q = r() * 7, d = t * (0.5 + r()); lasca(g, r, x + Math.cos(q) * d, z + Math.sin(q) * d, 0.02 + r() * 0.06, 'rgba(178,180,176,.8)'); } nevoa(g, x, z, 0.3, '120,74,46', 0.3); } // pisada e ferrugem na base
    for (let i = 0; i < 300; i++) { const f = i % 3 ? 1 - r() ** 2.6 : r(); lasca(g, r, a.x0 + r() * 7.2, a.z0 + f * 9.55, 0.01 + r() ** 4 * 0.08, ['rgba(182,182,175,.85)', 'rgba(150,158,166,.75)', 'rgba(196,150,122,.55)'][i % 7 ? i % 2 : 2]); } // mais descascado perto do caminho, com restos alaranjados
    for (let i = 0; i < 12; i++) risca(g, r, a.x0 + r() * 7, a.z0 + r() * 9.4, r() * 7, 0.8 + r() * 2.2, 0.012, 'rgba(38,58,88,.55)');
  });
}
function pisoQuadra(px) { // garrafão gasto, marcas de bola e de tênis, poeira nas beiras
  const r = sorteio(77), C = CESTA_POS; return decalque(-31, 32.4, -13.1, 47.1, ALTO_QUADRA + 0.009, px, (g) => {
    g.beginPath(); for (const p of QUADRA_P) g.lineTo(...p); g.clip();
    for (let i = 0; i < 60; i++) nevoa(g, -31 + r() * 18, 32.4 + r() * 14.7, 0.8 + r() * 2, r() < 0.6 ? '168,196,220' : '28,74,128', 0.07 + r() * 0.1);
    nevoa(g, C.x, C.z + 0.6, 3.2, '196,206,212', 0.36); nevoa(g, C.x + 0.2, 38.9, 1.7, '196,206,212', 0.3); for (const a of [0.5, 1.2, 1.9, 2.6]) nevoa(g, C.x - Math.cos(a) * 6.9, C.z + Math.sin(a) * 6.9, 1.1, '190,204,214', 0.2);
    for (let i = 0; i < 130; i++) { const a = r() * 7, d = r() ** 0.8 * 6.5, x = C.x + Math.cos(a) * d, z = C.z + Math.abs(Math.sin(a)) * d - 1; g.fillStyle = `rgba(40,46,58,${0.05 + r() * 0.1})`; g.beginPath(); g.ellipse(x, z, 0.05 + r() * 0.05, 0.04 + r() * 0.04, a, 0, 7); g.fill(); } // bola suja
    for (let i = 0; i < 70; i++) { const a = r() * 7, x = -29.5 + r() * 15.5, z = 34 + r() * 11.5; g.strokeStyle = `rgba(30,34,44,${0.12 + r() * 0.2})`; g.lineWidth = 0.02 + r() * 0.02; g.beginPath(); g.arc(x, z, 0.2 + r() * 0.5, a, a + 0.5 + r() * 0.6); g.stroke(); } // risco de tênis
    for (let i = 0; i < 170; i++) lasca(g, r, -31 + r() * 18, 32.4 + r() * 14.7, 0.012 + r() ** 3 * 0.09, i % 3 ? 'rgba(178,182,180,.7)' : 'rgba(140,156,170,.6)');
    for (let i = 0; i < 4; i++) { const a = QUADRA_P[i], b = QUADRA_P[(i + 1) % 4]; for (let k = 0; k <= 26; k++) nevoa(g, a[0] + (b[0] - a[0]) * k / 26, a[1] + (b[1] - a[1]) * k / 26, 0.35 + r() * 0.35, '112,92,70', 0.16 + r() * 0.14); }
    for (const [x, z, a, l] of [[-30.4, 39, 0.1, 6], [-26, 33.2, 1.4, 5], [-14, 41, 3.0, 5], [-19, 46.4, -1.7, 3]]) risca(g, r, x, z, a, l, 0.016, 'rgba(26,48,78,.6)');
  });
}

export function detalhesQuadra({ nivel = 0 } = {}) {
  const g = new THREE.Group(), px = [110, 72, 44][nivel] ?? 44, r = sorteio(19), T = [], S = []; g.name = 'detalhesQuadra';
  // fita chapada que acompanha a altura do piso
  const fita = (p, larg, cor, sobe = 0.004) => { const P = []; for (let i = 1; i < p.length; i++) { const [a, b] = [p[i - 1], p[i]], d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / d * larg / 2, nz = (b[0] - a[0]) / d * larg / 2, q = ([x, z], s) => [x + nx * s, alto(x, z) + sobe, z + nz * s]; P.push(q(a, 1), q(b, 1), q(b, -1), q(a, 1), q(b, -1), q(a, -1)); } const o = new THREE.BufferGeometry(); o.setAttribute('position', new THREE.Float32BufferAttribute(P.flat(), 3)); o.setAttribute('normal', new THREE.Float32BufferAttribute(P.flatMap(() => [0, 1, 0]), 3)); T.push(pinta(o, cor)); };
  // ── linha branca na beira do caminho, do lado da academia; falha em alguns pedaços
  { const B = []; for (let i = 1; i < CAMINHO.length; i++) { const [a, b] = [CAMINHO[i - 1], CAMINHO[i]], d = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.ceil(d / 0.8); for (let k = 0; k < n; k++) B.push([a[0] + (b[0] - a[0]) * k / n + (b[1] - a[1]) / d * 1.5, a[1] + (b[1] - a[1]) * k / n - (b[0] - a[0]) / d * 1.5]); } let t = []; for (const p of B.filter(([x]) => x > -46 && x < 66)) { t.push(p); if (r() < 0.07) { if (t.length > 1) fita(t, 0.1, 0xd9d9d2); t = []; } } if (t.length > 1) fita(t, 0.1, 0xd9d9d2); }
  // ── faixa de pedestres do estacionamento, perto do portão
  for (let i = 0; i < 6; i++) fita([[-14.5, 11.3 + i * 0.0 + i * 0.85 + 5.6], [-12.55, 11.3 + i * 0.85 + 5.6]], 0.42, 0xdcdcd6, 0.006);
  // ── trincas e juntas do cimento no passeio e na calçada em volta da quadra
  for (let z = 32.6; z < 48.6; z += 2.0) fita([[-12.95, z], [-11.1, z]], 0.018, 0x7f7c74); for (let i = 0; i < 9; i++) { const x = -30.2 + i * 2.05, z = 47.1 + i * 0.075; fita([[x, z - 1.0 + 0.05], [x - 0.02, z + 0.1]].map(([a, b]) => [a, b + 0.1]), 0.018, 0x7f7c74); }
  for (const [x, z, a, n] of [[-12.9, 35.2, 0.5, 8], [-11.2, 40.3, 2.6, 8], [-12.7, 44.6, 0.9, 9], [-11.5, 47.6, -2.2, 6], [-25.2, 46.95, 0.2, 7], [-17.4, 47.7, 0.1, 8]]) { const p = [[x, z]]; let u = x, v = z, d = a; for (let i = 0; i < n; i++) { d += (r() - 0.5) * 1.1; u += Math.cos(d) * 0.2; v += Math.sin(d) * 0.2; p.push([u, v]); } fita(p, 0.014, 0x66645e); }
  // ── folhas secas que o vento junta nos cantos
  const F = [0x8a5a2c, 0xa9762f, 0x6f4a28, 0xb99a3c, 0x7d6a35]; const folhas = (x0, z0, x1, z1, n, abre = 0.25) => { for (let i = 0; i < n / (1 + nivel); i++) { const k = r(), x = x0 + (x1 - x0) * k + (r() - 0.5) * abre, z = z0 + (z1 - z0) * k + (r() - 0.5) * abre, t = 0.025 + r() * 0.035, o = new THREE.PlaneGeometry(t * 2, t).rotateX(-PI / 2).rotateY(r() * 7).translate(x, alto(x, z) + 0.007, z); T.push(pinta(o.toNonIndexed(), F[i % 5])); } };
  folhas(-10.65, 38.3, -10.65, 47.3, 90); folhas(-10.4, 38.3, -8.4, 38.4, 30); folhas(-7.3, 30.5, -7.6, 35.4, 90, 0.7); folhas(-3.3, 34.5, -3.3, 48, 80, 0.35); folhas(-13.4, 34.4, -13.45, 46.7, 80, 0.4); folhas(-29.6, 33.0, -30.6, 45.5, 70, 0.5); folhas(-29, 32.8, -14, 34.2, 70, 0.4); folhas(-12.7, 33, -12.8, 48, 45, 0.4); folhas(-24.7, 52.1, -16.2, 52.1, 70, 0.4);
  // ── lixeira verde junto da árvore do canteiro: cesto aberto em dois pés
  { const x = -7.4, z = 28.4, c = 0x2f6d46; for (const s of [-1, 1]) S.push(barra(V(x + s * 0.24, 0.02, z), V(x + s * 0.24, 0.86, z), 0.022, 0x23262b)); S.push(pinta(new THREE.CylinderGeometry(0.21, 0.17, 0.5, 14, 1, true).translate(x, 0.56, z).toNonIndexed(), c), pinta(new THREE.CylinderGeometry(0.165, 0.165, 0.02, 14).translate(x, 0.32, z), c), pinta(new THREE.CylinderGeometry(0.205, 0.205, 0.015, 14).translate(x, 0.76, z), 0x1a1c1f), pinta(new THREE.TorusGeometry(0.21, 0.016, 5, 16).rotateX(PI / 2).translate(x, 0.81, z), 0x24573a)); }
  // ── bases aparafusadas
  const base = (x, z, y, t, cor) => { S.push(pinta(new THREE.CylinderGeometry(t, t, 0.016, 14).translate(x, y + 0.008, z), cor)); for (let i = 0; i < 4; i++) { const a = PI / 4 + i * PI / 2; S.push(pinta(new THREE.CylinderGeometry(0.014, 0.014, 0.022, 6).translate(x + Math.cos(a) * t * 0.72, y + 0.026, z + Math.sin(a) * t * 0.72), 0xa9aeb3)); } };
  for (const i of [0, 5, 9, 10]) { const [, x, z] = APARELHOS[i]; base(x, z, 0.04, 0.15, 0x1d2d57); } for (const x of [-6.55, -4.35]) base(x, 36.6, 0.032, 0.12, 0x1d2d57); base(CESTA_POS.x, CESTA_POS.poste, ALTO_QUADRA, 0.24, 0xd9dcde);
  // ── mochilas e garrafinhas: na arquibancada e no canto da quadra
  const mochila = (x, y, z, cor, a) => { const c = Math.cos(a), s = Math.sin(a); S.push(caixa(0.3, 0.36, 0.17, [x, y + 0.18, z], cor, a), caixa(0.24, 0.07, 0.14, [x, y + 0.385, z], cor, a), caixa(0.22, 0.17, 0.06, [x + s * 0.11, y + 0.12, z + c * 0.11], 0x2a2d35, a), barra(V(x - c * 0.05, y + 0.42, z + s * 0.05), V(x + c * 0.05, y + 0.42, z - s * 0.05), 0.012, 0x2a2d35)); }, garrafa = (x, y, z, cor) => S.push(pinta(new THREE.CylinderGeometry(0.032, 0.035, 0.19, 10).translate(x, y + 0.095, z), cor), pinta(new THREE.CylinderGeometry(0.018, 0.022, 0.045, 8).translate(x, y + 0.21, z), 0xf2f2ee));
  { const p = (ARQUIB_PEQ.z1 - ARQUIB_PEQ.z0) / 4, zf = (i) => ARQUIB_PEQ.z0 + (i + 0.62) * p, yf = (i) => 0.45 * (i + 1); mochila(-23.25, yf(2), zf(2), 0x2b5fa8, 0.2); garrafa(-21.25, yf(2), zf(2), 0x37a4c9); mochila(-17.75, yf(1), zf(1), 0xb5383a, -0.3); garrafa(-18.95, yf(1), zf(1), 0xe58a2c); garrafa(-19.12, yf(1), zf(1) + 0.06, 0x7fb84a); mochila(-15.9, ALTO_QUADRA, 34.15, 0x3a3f4a, 0.1); garrafa(-16.3, ALTO_QUADRA, 34.2, 0x37a4c9); }
  // ── luz de parede em cima das portas claras dos banheiros
  for (const z of [12.85, 23.5]) S.push(caixa(0.07, 0.13, 0.3, [1.40, 2.36, z], 0x8d949a), caixa(0.05, 0.09, 0.25, [1.35, 2.35, z], 0xfff6dc));
  const plano = (q) => { const o = q.index ? q.toNonIndexed() : q; o.deleteAttribute('uv'); return o; }, chapado = juntar(T.map(plano), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 })); chapado.castShadow = false; chapado.renderOrder = 1;
  g.add(pisoAcademia(px), pisoQuadra(px * 0.8), chapado, juntar(S.map(plano))); return g;
}
