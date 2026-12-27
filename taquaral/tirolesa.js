// Tirolesa do Taquaral: duas torres de eucalipto com cobertura de palha e dois cabos por cima da lagoa (ida e volta), nos lugares do
// OpenStreetMap. A descida é só conta: posição ao longo do cabo com barriga, velocidade que cresce e freia no fim.
import { capaceteEscalada } from './capacete.js';
import * as THREE from 'three';
import { V, caixa, barra, juntar, pinta } from './pecas.js';
import { vestir, CAM } from './mundo.js';
import { placa } from './parquinho.js';

export const TORRE = { x: 273.4, z: -300.7 }, OUTRA = { x: 478.4, z: -94.5 }, CHEGADA = { x: 289.4, z: -216.4 };
const MAD = 0x9c6a3c, MAD2 = 0x7d5230, ALTO = 9.4;

// cobertura de palha: quatro águas e a franja caída
function palha(lado, y, alt) { const c = 0xa98d5a, L = [pinta(new THREE.CylinderGeometry(0.25, lado * 0.78, alt, 4, 5).rotateY(Math.PI / 4).translate(0, y + alt / 2, 0), c)]; for (let f = 0; f < 4; f++) { const n = Math.round(lado / 0.07); for (let i = 0; i < n; i++) { const r = Math.sin(i * 12.9 + f * 78.2) * 0.5 + 0.5, u = (i / n - 0.5) * lado * 1.08, h = 0.45 + r * 0.45; L.push(caixa(0.075, h, 0.05, [u, y - h / 2 + 0.06, lado * 0.545 + (i % 3) * 0.03], [0x8c7247, 0xb79a64, 0xa58a55, 0xc7ab74][Math.floor(r * 4)]).rotateY(f * Math.PI / 2)); } } return L; }

function torre(alto, giro, { teto = true, escada = 1 } = {}) { // 4 pés de eucalipto, travas em X, patamares e escada em ziguezague
  const L = [], palhas = [], r = 2.1; for (const [a, b] of [[-r, -r], [r, -r], [r, r], [-r, r]]) L.push(barra(V(a, -0.4, b), V(a, alto + (teto ? 2.9 : 1.1), b), 0.17, MAD, 0.14, 9));
  const K = [[-r, -r], [r, -r], [r, r], [-r, r]], n = Math.max(1, Math.round(alto / 3.1)); for (let k = 0; k < n; k++) for (let i = 0; i < 4; i++) { const y0 = alto * k / n, y1 = alto * (k + 1) / n, a = K[i], b = K[(i + 1) % 4]; L.push(barra(V(a[0], y1 - 0.12, a[1]), V(b[0], y1 - 0.12, b[1]), 0.1, MAD2, 0.1, 7)); if (i !== 2) L.push(barra(V(a[0], y0 + 0.2, a[1]), V(b[0], y1 - 0.2, b[1]), 0.06, MAD, 0.06, 6), barra(V(b[0], y0 + 0.2, b[1]), V(a[0], y1 - 0.2, a[1]), 0.06, MAD, 0.06, 6)); }
  for (let i = 0; i < 17; i++) L.push(caixa(0.29, 0.07, 2 * r + 0.9, [-r - 0.3 + i * 0.3, alto, 0], i % 2 ? 0xa8753f : 0x94632f)); // assoalho
  for (const i of [0, 1, 3]) for (const y of [0.5, 1.05]) L.push(barra(V(K[i][0], alto + y, K[i][1]), V(K[(i + 1) % 4][0], alto + y, K[(i + 1) % 4][1]), 0.055, MAD, 0.055, 7)); // guarda-corpo; o lado do cabo (+z) fica aberto
  L.push(...[-1.4, -0.7, 0, 0.7, 1.4].map((u) => caixa(0.62, 0.06, 1.3, [u, alto + 0.02, r + 0.9], 0xb5532e))); // rampa de saída
  if (escada) for (let k = 0; k < n; k++) { const y0 = alto * k / n, y1 = alto * (k + 1) / n, s = k % 2 ? -1 : 1, z = -r - 0.95, a = V(-s * r, y0, z), b = V(s * r, y1, z); for (const o of [-0.5, 0.5]) L.push(barra(a.clone().add(V(0, 0, o)), b.clone().add(V(0, 0, o)), 0.07, MAD2, 0.07, 6), barra(a.clone().add(V(0, 0.95, o)), b.clone().add(V(0, 0.95, o)), 0.04, MAD, 0.04, 6)); for (let i = 0; i <= 11; i++) { const t = i / 11; L.push(caixa(0.36, 0.05, 1.05, [a.x + (b.x - a.x) * t, y0 + (y1 - y0) * t, z], 0xa8753f)); } L.push(caixa(1.3, 0.07, 1.9, [s * (r + 0.55), y1, z + 0.3], 0x94632f), barra(V(s * (r + 1.1), -0.3, z - 0.5), V(s * (r + 1.1), y1 + 1, z - 0.5), 0.1, MAD, 0.09, 7)); }
  if (teto) palhas.push(...palha(2 * r + 1.6, alto + 2.75, 1.9)); for (const q of [...L, ...palhas]) q.rotateY(giro); return [L, palhas];
}

export function criarTirolesa(P) {
  const g = new THREE.Group(), mad = [], pal = [], fio = [], obst = [], poe = ([L, T], x, z, y = 0) => { for (const q of L) mad.push(q.translate(x, y, z)); for (const q of T) pal.push(q.translate(x, y, z)); };
  const rumo = (a, b) => Math.atan2(b.x - a.x, b.z - a.z), g1 = rumo(TORRE, OUTRA), g2 = rumo(OUTRA, CHEGADA);
  poe(torre(ALTO, g1), TORRE.x, TORRE.z); poe(torre(ALTO, g2), OUTRA.x + 5, OUTRA.z + 3.4); // a outra torre: saída da volta
  const baixo = { x: OUTRA.x - 0.6, z: OUTRA.z - 1.6 }; poe(torre(3.2, g1 + Math.PI, { escada: 1 }), baixo.x, baixo.z); // chegada da ida
  // deque da chegada, na beira da lagoa: tábuas, estacas, guarda-corpo e abrigo de palha
  { const L = [], c = 0x9a6a40; for (let i = 0; i < 44; i++) L.push(caixa(0.33, 0.09, 7.6, [-7.6 + i * 0.35, 0, 0], i % 3 ? c : 0x8a5c36)); for (let i = 0; i < 6; i++) for (const w of [-3.4, 3.4]) L.push(barra(V(-7.4 + i * 2.95, -2.4, w), V(-7.4 + i * 2.95, w > 0 ? 1.05 : 0, w), 0.13, MAD, 0.12, 8)); for (const y of [0.55, 1.02]) L.push(barra(V(-7.4, y, 3.4), V(-2.4, y, 3.4), 0.055, MAD), barra(V(3.4, y, 3.4), V(7.3, y, 3.4), 0.055, MAD)); for (const [u, w] of [[4.3, -2.8], [7.1, -2.8], [7.1, 0.4], [4.3, 0.4]]) L.push(barra(V(u, 0, w), V(u, 2.6, w), 0.11, MAD, 0.1, 8)); const T = palha(4, 2.5, 1.2).map((q) => q.translate(5.7, 0, -1.2)), a = Math.PI / 2 - Math.atan2(289 - 294.6, 219.4 - 211 - 17) ; const gi = -Math.atan2(-14.9, 10.5); for (const q of [...L, ...T]) q.rotateY(gi); poe([L, T], CHEGADA.x, CHEGADA.z, 0.05); void a; }
  // cabos: dois por linha, com barriga
  const linha = (a, b, barriga, nome) => { const d = b.clone().sub(a), H = Math.hypot(d.x, d.z), C = d.length(), lado = V(-d.z / H, 0, d.x / H); const pt = (t, o = 0, s = V(0, 0, 0)) => s.copy(a).addScaledVector(d, t).addScaledVector(lado, o).setY(a.y + d.y * t - 4 * barriga * t * (1 - t)); for (const o of [-0.55, 0.55]) for (let i = 0; i < 40; i++) fio.push(barra(pt(i / 40, o), pt((i + 1) / 40, o), 0.018, 0x3c4146, 0.018, 4)); return { a, b, C, pt, ang: Math.atan2(d.x, -d.z), nome }; };
  const f1 = V(Math.sin(g1), 0, Math.cos(g1)), f2 = V(Math.sin(g2), 0, Math.cos(g2)), A1 = V(TORRE.x, ALTO + 2.55, TORRE.z), B1 = V(baixo.x, 3.2 + 2.55, baixo.z), A2 = V(OUTRA.x + 5, ALTO + 2.55, OUTRA.z + 3.4), B2 = V(CHEGADA.x, 0.1 + 2.7, CHEGADA.z);
  mad.push(barra(V(B2.x, -2, B2.z).addScaledVector(f2, 2.2).addScaledVector(V(f2.z, 0, -f2.x), 1.1), V(B2.x, 3.4, B2.z).addScaledVector(f2, 2.2).addScaledVector(V(f2.z, 0, -f2.x), 1.1), 0.16, MAD, 0.14, 9), barra(V(B2.x, -2, B2.z).addScaledVector(f2, 2.2).addScaledVector(V(f2.z, 0, -f2.x), -1.1), V(B2.x, 3.4, B2.z).addScaledVector(f2, 2.2).addScaledVector(V(f2.z, 0, -f2.x), -1.1), 0.16, MAD, 0.14, 9), barra(V(B2.x, 2.9, B2.z).addScaledVector(f2, 2.2).addScaledVector(V(f2.z, 0, -f2.x), 1.3), V(B2.x, 2.9, B2.z).addScaledVector(f2, 2.2).addScaledVector(V(f2.z, 0, -f2.x), -1.3), 0.12, MAD, 0.12, 8));
  const linhas = [linha(A1, B1, 3.4, 'ida'), linha(A2, B2, 2.6, 'volta')];
  const mM = juntar(mad, vestir(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1 }), CAM.tabua, 1.3, { forca: 0.7, relevo: 1.1 })), mP = juntar(pal, vestir(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, side: THREE.DoubleSide }), CAM.mato, 1.1, { forca: 0.75, relevo: 1.4 })), mF = juntar(fio); mF.castShadow = false; g.add(mM, mP, mF);
  // placas
  for (const [x, z, a] of [[TORRE.x + 4.2, TORRE.z + 2.4, 1.0], [OUTRA.x + 9.6, OUTRA.z + 0.5, 2.2]]) { const p = placa('TIROLESA', 1.9, 0.5, { fundo: '#7a4a24', cor: '#fff3d6' }), q = p.clone(); p.position.set(x, 1.75, z); p.rotation.y = a; q.position.copy(p.position); q.rotation.y = a + Math.PI; p.translateZ(0.05); q.translateZ(0.05); g.add(p, q, juntar([barra(V(x + Math.cos(a) * 0.8, 0, z - Math.sin(a) * 0.8), V(x + Math.cos(a) * 0.8, 2, z - Math.sin(a) * 0.8), 0.06, MAD), barra(V(x - Math.cos(a) * 0.8, 0, z + Math.sin(a) * 0.8), V(x - Math.cos(a) * 0.8, 2, z + Math.sin(a) * 0.8), 0.06, MAD), caixa(1.96, 0.56, 0.07, [0, 0, 0], MAD2).rotateY(a).translate(x, 1.75, z)])); }
  for (const [t, gi, e] of [[TORRE, g1, 1], [{ x: OUTRA.x + 5, z: OUTRA.z + 3.4 }, g2, 1], [baixo, g1 + Math.PI, 1]]) for (const [u, w] of [[-2.1, -2.1], [2.1, -2.1], [2.1, 2.1], [-2.1, 2.1], ...(e ? [[-1.4, -3], [0, -3], [1.4, -3]] : [])]) obst.push([t.x + Math.cos(gi) * u + Math.sin(gi) * w, t.z - Math.sin(gi) * u + Math.cos(gi) * w, 0.5]);
  // roldana e alças que acompanham quem desce, e o capacete
  const carro = juntar([caixa(0.1, 0.16, 0.34, [-0.55, 0.02, 0], 0xb9382c), caixa(0.1, 0.16, 0.34, [0.55, 0.02, 0], 0xb9382c), barra(V(-0.55, 0, 0), V(-0.34, -0.42, 0.02), 0.014, 0x202326), barra(V(0.55, 0, 0), V(0.34, -0.42, 0.02), 0.014, 0x202326), barra(V(-0.55, 0, 0), V(-0.1, -1.35, 0.0), 0.018, 0x202326), barra(V(0.55, 0, 0), V(0.1, -1.35, 0.0), 0.018, 0x202326)]); carro.visible = false; carro.frustumCulled = false; g.add(carro);
  const capacete = juntar(capaceteEscalada({ cor: 0xf5a915 }).map((q) => q.scale(1.14, 1.14, 1.14)), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.32, side: THREE.DoubleSide })); capacete.visible = false; capacete.frustumCulled = false; g.add(capacete);
  // copas no caminho dos cabos saem (o cabo real passa por uma clareira)
  const livra = (x, z, r) => { for (const l of linhas) { const dx = l.b.x - l.a.x, dz = l.b.z - l.a.z, k = ((x - l.a.x) * dx + (z - l.a.z) * dz) / (dx * dx + dz * dz); if (k < -0.03 || k > 1.03) continue; if (Math.hypot(x - l.a.x - dx * k, z - l.a.z - dz * k) < r + 1.4) return false; } return [TORRE, OUTRA, { x: OUTRA.x + 5, z: OUTRA.z + 3.4 }, CHEGADA].every((t) => Math.hypot(x - t.x, z - t.z) > r + 4.5); };
  const poliDeque = [[-7.9, -3.9], [7.9, -3.9], [7.9, 3.9], [-7.9, 3.9]].map(([u, w]) => { const gi = -Math.atan2(-14.9, 10.5); return [CHEGADA.x + Math.cos(gi) * u + Math.sin(gi) * w, CHEGADA.z - Math.sin(gi) * u + Math.cos(gi) * w]; });
  return { g, linhas, obst, carro, capacete, livra, poliDeque, entradas: [{ x: TORRE.x + Math.sin(g1 + 2.6) * 5, z: TORRE.z + Math.cos(g1 + 2.6) * 5, linha: 0 }, { x: OUTRA.x + 7, z: OUTRA.z - 1.6, linha: 1 }], pes: [{ x: TORRE.x, z: TORRE.z }, { x: OUTRA.x + 3, z: OUTRA.z + 1 }], solo: [[OUTRA.x + 8.5, OUTRA.z - 2.6], [CHEGADA.x, CHEGADA.z]] };
}
// velocidade ao longo do cabo: sai devagar, embala e freia no fim (metros por segundo)
export const velCabo = (s, C) => Math.min(2.2 + s * 0.42, 14.5, 2.4 + Math.max(0, C - s) * 0.42);
