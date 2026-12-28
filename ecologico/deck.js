// Deck de madeira do lago. MEDIDO no satélite de 2026 (erro de 1 a 2 m): 42 x 5,4 m, encostado na margem, com uma passarela de concreto em cada ponta.
// VISTO: fotos de 2022, 2023 e 2019 e outras sem data: tábuas no comprimento, guarda-corpo de três tábuas, bancos de prancha sobre toras, pilares, escoras nas pontas e plantas na água.
// APROXIMADO: altura do piso (1,5 m acima da água, pela proporção com o guarda-corpo) e o lugar de cada banco. O chão em volta continua o do satélite.
import * as THREE from 'three';
import { V, caixa, barra, juntar, pinta } from '../taquaral/pecas.js';

export const DECK = { x0: 369.7, x1: 411.9, z0: 38.3, z1: 43.7, y: -2.0, boca: 3.4 };
const D = DECK, RAMPAS = [{ x0: D.x0, x1: D.x0 + D.boca, fim: 56, ate: 47.5 }, { x0: D.x1 - D.boca, x1: D.x1, fim: 48, ate: 47 }];
export const PASSARELAS = [[[371.4, 55.6], [371.3, 58.5], [372.4, 62]], [[410.2, 47.8], [408.2, 50], [404.6, 51.8]]];
export const BANCOS_DECK = [[401.5, 39.8], [395, 39.8], [388.4, 39.8], [381.6, 39.8], [375, 39.8], [391.6, 41.9], [383, 41.9], [398.6, 41.9]];
export const naRampa = (x, z) => RAMPAS.find((r) => x >= r.x0 && x <= r.x1 && z >= D.z1 && z <= r.fim);
export const noDeck = (x, z) => (x >= D.x0 && x <= D.x1 && z >= D.z0 && z <= D.z1) || !!naRampa(x, z);
export function pisoDeck(x, z, solo) { if (x < 369 || x > 413 || z < 38 || z > 57) return null; if (z <= D.z1) return x >= D.x0 && x <= D.x1 && z >= D.z0 ? D.y : null; const r = naRampa(x, z); if (!r) return null; const m = (r.x0 + r.x1) / 2, k = (z - D.z1) / (r.fim - D.z1); return Math.max(solo(x, z) + 0.05, D.y * (1 - k) + (solo(m, r.fim) + 0.06) * k); }
export const MUROS_DECK = [[[D.x0, D.z0], [D.x1, D.z0]], [[D.x0, D.z0], [D.x0, D.z1]], [[D.x1, D.z0], [D.x1, D.z1]], [[D.x0 + D.boca, D.z1], [D.x1 - D.boca, D.z1]], ...RAMPAS.flatMap((r) => [r.x0, r.x1].map((x) => [[x, D.z1], [x, r.ate]]))];
export const TOCOS_DECK = [...BANCOS_DECK.flatMap(([x, z]) => [[x - 0.65, z, 0.3], [x + 0.65, z, 0.3]]), [367.6, 47.6, 0.2], [374.6, 57.4, 0.35], [406.4, 48.4, 0.35]];

function tabuas() { // 6 x 5,4 m de tábuas arroxeadas, com emendas e pregos
  const W = 1024, H = 1024, c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'); let s = 7; const R = () => (s = (s * 16807) % 2147483647) / 2147483647, n = 34, h = H / n;
  for (let j = 0; j < n; j++) { const o = R() * W, l0 = 420 + R() * 180, s0 = s; for (const volta of [-W, 0]) { s = s0; let x = o + volta; for (const l of [l0, W - l0]) { const t = 0.78 + R() * 0.42, q = R(); g.fillStyle = `rgb(${[118 + q * 22, 92 + q * 12, 86 - q * 4].map((v) => v * t | 0)})`; g.fillRect(x, j * h, l, h); for (let k = 0; k < 7; k++) { g.fillStyle = `rgba(${R() > 0.5 ? '40,26,24' : '190,165,150'},${0.05 + R() * 0.09})`; g.fillRect(x, j * h + R() * h, l, 1 + R() * 2.5); } g.fillStyle = 'rgba(22,14,14,.85)'; g.fillRect(x + l - 2, j * h, 3, h); g.fillStyle = 'rgba(30,20,20,.8)'; for (const u of [8, l - 11]) for (const v of [0.28, 0.72]) g.fillRect(x + u, (j + v) * h - 1.5, 3, 3); x += l; } } /* a tábua que passa da borda continua do outro lado: a emenda da imagem não aparece no piso */ g.fillStyle = 'rgba(20,12,12,.9)'; g.fillRect(0, j * h - 1.5, W, 3); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; return t;
}
// peças que vão junto com o resto do parque: passarelas de concreto, placa branca e lixeiras
export function passarelas(L, { CORES, marca, fita, solo }) {
  const conc = 0xb9b4a8, fixa = (g) => { g.userData.fixo = true; L.push(marca(g, CORES.concreto)); };
  for (const r of RAMPAS) { const P = [], n = 16, q = (x, y, z) => [x, y, z], Y = (z) => pisoDeck((r.x0 + r.x1) / 2, z, solo); for (let i = 0; i < n; i++) { const a = D.z1 + (r.fim - D.z1) * i / n, b = D.z1 + (r.fim - D.z1) * (i + 1) / n, ya = Y(a + 1e-6), yb = Y(b - 1e-6), A = r.x0, B = r.x1; P.push(...q(A, ya, a), ...q(A, yb, b), ...q(B, yb, b), ...q(A, ya, a), ...q(B, yb, b), ...q(B, ya, a)); for (const [x, s] of [[A, -1], [B, 1]]) { const fa = Math.min(ya, solo(x, a)) - 0.5, fb = Math.min(yb, solo(x, b)) - 0.5, T = [q(x, ya, a), q(x, fa, a), q(x, fb, b), q(x, yb, b)]; P.push(...(s < 0 ? [T[0], T[1], T[2], T[0], T[2], T[3]] : [T[0], T[2], T[1], T[0], T[3], T[2]]).flat()); } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.computeVertexNormals(); fixa(pinta(g, conc)); // meio-fio baixo no trecho alto
    for (const x of [r.x0 + 0.1, r.x1 - 0.1]) { const a = D.z1 + 0.1, b = r.ate; fixa(barra(V(x, Y(a) + 0.09, a), V(x, Y(b) + 0.09, b), 0.13, conc, 0.13, 4)); }
    fixa(caixa(D.boca, 1.9, 0.35, [(r.x0 + r.x1) / 2, D.y - 1.0, D.z1 + 0.2], conc)); }
  for (const P of PASSARELAS) { const Q = P.flatMap((p, i) => (i ? [0.25, 0.5, 0.75, 1].map((k) => [P[i - 1][0] + (p[0] - P[i - 1][0]) * k, P[i - 1][1] + (p[1] - P[i - 1][1]) * k]) : [p])), g = fita(Q, 2.8, 0, conc), p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, solo(p.getX(i), p.getZ(i)) + 0.055); g.computeVertexNormals(); fixa(g); }
  { const y = solo(367.6, 47.6); fixa(barra(V(367.6, y - 0.2, 47.6), V(367.6, y + 2.9, 47.6), 0.04, 0xd8dad6)); fixa(caixa(0.05, 0.7, 1.0, [367.6, y + 2.75, 47.6], 0xf2f3ee)); }
  for (const [x, z] of [[374.6, 57.4], [406.4, 48.4]]) { const y = solo(x, z); fixa(barra(V(x, y - 0.1, z), V(x, y + 1.0, z), 0.035, 0x1d6b3a)); fixa(caixa(0.42, 0.55, 0.32, [x, y + 0.85, z], 0x1c7a40)); }
}
export const GARRAFA = [405.2, 37]; // a mesma de segredos.js
export function criarDeck({ solo, agua }) {
  const g = new THREE.Group(), L = [], ESC = 0x3d2a26, ESC2 = 0x4a332d, y = D.y, cx = (w, h, l, p, c) => L.push(caixa(w, h, l, p, c)), LX = D.x1 - D.x0, LZ = D.z1 - D.z0; g.name = 'deck';
  { const m = new THREE.Mesh(new THREE.PlaneGeometry(LX, LZ).rotateX(-Math.PI / 2).translate((D.x0 + D.x1) / 2, y, (D.z0 + D.z1) / 2), new THREE.MeshStandardMaterial({ map: tabuas(), roughness: 0.72 })); m.material.map.repeat.set(LX / 6, 1); m.receiveShadow = true; g.add(m); }
  // vigas de borda e o fundo do piso
  cx(LX + 0.16, 0.3, 0.1, [(D.x0 + D.x1) / 2, y - 0.16, D.z0 - 0.03], 0x5c3a31); cx(LX + 0.16, 0.3, 0.1, [(D.x0 + D.x1) / 2, y - 0.16, D.z1 + 0.03], 0x5c3a31); for (const x of [D.x0 - 0.03, D.x1 + 0.03]) cx(0.1, 0.3, LZ, [x, y - 0.16, (D.z0 + D.z1) / 2], 0x5c3a31); cx(LX, 0.05, LZ, [(D.x0 + D.x1) / 2, y - 0.09, (D.z0 + D.z1) / 2], 0x3a2925);
  // guarda-corpo: mourões a cada 0,95 m, duas tábuas e a tampa deitada
  const lado = (a, b) => { const d = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.round(d / 0.95), eixoX = a[1] === b[1], m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; for (let i = 0; i <= n; i++) cx(0.12, 1.32, 0.12, [a[0] + (b[0] - a[0]) * i / n, y + 0.42, a[1] + (b[1] - a[1]) * i / n], i % 3 ? ESC : ESC2); for (const [h, alt, esp, c] of [[0.4, 0.17, 0.045, ESC2], [0.76, 0.17, 0.045, 0x503830], [1.1, 0.05, 0.17, 0x5d4238]]) cx(eixoX ? d + 0.12 : esp, alt, eixoX ? esp : d + 0.12, [m[0], y + h, m[1]], c); };
  const f = 0.08; lado([D.x0 + f, D.z0 + f], [D.x1 - f, D.z0 + f]); lado([D.x0 + D.boca, D.z1 - f], [D.x1 - D.boca, D.z1 - f]); lado([D.x0 + f, D.z0 + f], [D.x0 + f, D.z1 - f]); lado([D.x1 - f, D.z0 + f], [D.x1 - f, D.z1 - f]);
  // bancos: prancha grossa sobre duas toras
  for (const [x, z] of BANCOS_DECK) { cx(2.1, 0.09, 0.42, [x, y + 0.46, z], 0x7a4a3a); for (const s of [-0.7, 0.7]) L.push(barra(V(x + s, y, z), V(x + s, y + 0.42, z), 0.17, 0x33241f, 0.16, 9)); }
  // pilares, travessas e escoras das pontas
  for (let i = 0; i <= 14; i++) { const x = D.x0 + 0.5 + (LX - 1) * i / 14; cx(0.16, 0.24, LZ - 0.2, [x, y - 0.42, (D.z0 + D.z1) / 2], ESC); for (const z of [D.z0 + 0.45, (D.z0 + D.z1) / 2, D.z1 - 0.45]) { const pe = Math.min(solo(x, z), agua) - 0.6; if (z === (D.z0 + D.z1) / 2 && i % 2) L.push(barra(V(x, pe, z), V(x, y - 0.3, z), 0.15, 0x3a2c27, 0.15, 8)); else cx(0.3, y - 0.3 - pe, 0.3, [x, (y - 0.3 + pe) / 2, z], i % 14 ? 0x5b4a40 : 0x7d756a); } }
  for (const x of [D.x0 + 0.5, D.x1 - 0.5]) for (const s of [-1, 1]) L.push(barra(V(x, agua + 0.15, 41 + s * 0.4), V(x, y - 0.35, 41 + s * 2.5), 0.05, 0x6a4c40), barra(V(x, agua + 0.2, 41 + s * 2.2), V(x - Math.sign(x - 390) * 1.6, y - 0.35, 41 + s * 2.2), 0.05, 0x6a4c40));
  g.add(juntar(L));
  // plantas na água, encostadas do lado de fora
  // cada planta é uma roseta de aguapé: folhas arredondadas e curvas em pecíolos curtos, com nervura clara e beira mais escura; uma malha só, repetida
  { const P = [], K = [], I = [], N = [], v = (x, y, z, c) => { P.push(x, y, z); K.push(...c); return P.length / 3 - 1; }; for (let f = 0; f < 7; f++) { const a = f * 2.39996, d = f < 2 ? 0.1 : 0.24 + (f % 3) * 0.05, alt = f < 2 ? 0.26 : 0.2 - f * 0.016, deita = f < 2 ? 0.45 : 0.95, c = Math.cos(a), q = Math.sin(a), l = 0.92 + (f * 5 % 4) * 0.07, em = (u, w, h) => { const r = d + u * deita * 0.62; return [c * r - q * w, alt + u * (1 - deita) * 0.8 + h, q * r + c * w]; }; // u = da haste à ponta, w = para os lados
      const VERDE = [0.075 * l, 0.17 * l, 0.03 * l], CLARO = [0.17 * l, 0.29 * l, 0.075 * l], BEIRA = [0.05 * l, 0.115 * l, 0.02 * l], HASTE = [0.16, 0.24, 0.07], ini = [0, 1, 2, 3, 4].map((k) => { const u = k / 4 * 0.3, larg = [0.03, 0.115, 0.14, 0.105, 0.012][k], cai = -0.055 * (k / 4) ** 2; return [v(...em(u, -larg, 0.03 + cai), BEIRA), v(...em(u, -larg * 0.5, 0.006 + cai), VERDE), v(...em(u, 0, cai), CLARO), v(...em(u, larg * 0.5, 0.006 + cai), VERDE), v(...em(u, larg, 0.03 + cai), BEIRA)]; });
      for (let k = 0; k < 4; k++) for (let j = 0; j < 4; j++) { const A = ini[k], B = ini[k + 1]; I.push(A[j], A[j + 1], B[j + 1], A[j], B[j + 1], B[j]); } const p0 = v(c * 0.03, -0.12, q * 0.03, HASTE), p1 = v(...em(0, 0.02, 0), HASTE), p2 = v(...em(0, -0.02, 0), HASTE); I.push(p0, p1, p2); }
    const e = new THREE.BufferGeometry(); e.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); e.setAttribute('color', new THREE.Float32BufferAttribute(K, 3)); e.setIndex(I); e.computeVertexNormals(); { const n = e.attributes.normal; for (let i = 0; i < n.count; i++) if (n.getY(i) < 0) n.setXYZ(i, -n.getX(i), -n.getY(i), -n.getZ(i)); }
    let s = 11; const R = () => (s = (s * 16807) % 2147483647) / 2147483647, L = [], c = new THREE.Color(), o = new THREE.Object3D(); for (const [cxx, cz, a, b, n] of [[384, 36.4, 7, 1.5, 104], [405, 36.8, 3.2, 1.3, 46], [371, 37.4, 1.6, 0.9, 18]]) for (let i = 0; i < n; i++) { const t = R() * 6.283, d = Math.sqrt(R()), x = cxx + Math.cos(t) * a * d, z = cz + Math.sin(t) * b * d, k = 0.75 + R() * 0.6, giro = R() * 6.28, luz = R(); if (Math.hypot(x - GARRAFA[0], z - GARRAFA[1]) > 0.75) L.push([x, z, k, giro, luz]); } // a água em volta da garrafa com bilhete fica livre
    const m = new THREE.InstancedMesh(e, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.62, side: THREE.DoubleSide }), L.length); L.forEach(([x, z, k, giro, luz], i) => { o.position.set(x, agua - 0.02, z); o.rotation.set((luz - 0.5) * 0.16, giro, 0); o.scale.setScalar(k); o.updateMatrix(); m.setMatrixAt(i, o.matrix); m.setColorAt(i, c.setRGB(0.85 + luz * 0.5, 0.85 + (giro % 1) * 0.3, 0.8)); }); m.castShadow = m.receiveShadow = true; m.computeBoundingSphere(); m.name = 'aguapés do deck'; g.add(m); }
  return g;
}
