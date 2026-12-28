// Concha Acústica (Auditório Beethoven): meia casca branca de 31 m de largura, com a ponta avançada sobre o palco, 10 aletas grossas
// atrás, gradil entre elas, fileira de caixas triangulares no alto e pintura colorida embaixo. Medidas tiradas da vista de cima e das fotos
// recentes; a pintura é um desenho nosso, no mesmo espírito (folhas e formas soltas), não uma cópia do mural.
import * as THREE from 'three';
import { V, caixa, barra, malhaDe, juntar, pinta, matDuplo } from './pecas.js';
import { vestir, CAM, CONCHA, PLATEIA, morro } from './mundo.js';

const PISO = 1.05, H = 15.8, F = 5.4, W = 15.4, D = 8.9, CAPA = 0.69 * H, MURO = 4.9, VAOS = 11, RECUO = 0.2;
const BRANCO = 0xf3f1eb, MOLDURA = 0xe9e4da, PRETO = 0x17161a, NERV = 0x55525a, AREIA = 0xc9ab8b, AREIA2 = 0xb2957a;
const tabela = (T) => (h) => { for (let i = 1; i < T.length; i++) if (h <= T[i][0]) { const [a, b] = T[i - 1], [c, d] = T[i]; return b + (d - b) * Math.max(0, (h - a) / (c - a)); } return 0; };
const fora = tabela([[0, 1], [0.234, 0.832], [0.41, 0.663], [0.576, 0.495], [0.73, 0.327], [0.868, 0.175], [1, 0]].map(([h, w]) => [h * H, w])); // meia largura por fora, de 1 (chão) a 0 (ponta)
const dentro = tabela([[0, 11.45], [1.05, 11.25], [3.3, 10.5], [5.9, 9.4], [8.7, 7.35], [11.1, 5], [13.2, 2.7], [15.1, 0]]);
const frente = (h) => F * Math.pow(Math.max(0, h) / H, 1.5); // a boca se inclina para a plateia
const bojo = (h) => Math.pow(fora(h), 0.76); // as costas são arredondadas, não retas
const casca = (h, a, k = 1) => V(Math.cos(a) * fora(h) * W * k, h, frente(h) - Math.sin(a) * bojo(h) * D * k);
const recuo = (h) => 1 - RECUO * Math.max(0, 1 - h / CAPA); // as paredes entre as aletas ficam para trás
const fundura = (h) => Math.max(0, bojo(h) * D * recuo(h) - 0.35) * (1 - Math.pow(h / 15.1, 14)); // o forro acompanha a parede de fora, por dentro
const forro = (h, a, k = 1) => V(Math.cos(a) * Math.min(dentro(h), fora(h) * W * recuo(h) + 0.6) * k, h, frente(h) - 0.12 - Math.sin(a) * fundura(h) * k);
const TOPO = 15.1, ALTO_PINTURA = 8;

// pintura: folhas, chamas, manchas com dedos e pinceladas soltas, só na parte de baixo
function pintura(L) {
  const c = document.createElement('canvas'); c.width = L; c.height = Math.round(L * 0.1875); const g = c.getContext('2d'), A = c.height, e = A / 100; let s = 77; const R = () => (s = (s * 16807) % 2147483647) / 2147483647, Q = (l) => l[Math.floor(R() * l.length)];
  g.fillStyle = '#f3f1eb'; g.fillRect(0, 0, L, A); g.lineCap = g.lineJoin = 'round'; const AZ = ['#2a78e0', '#1f8fd6', '#2a60cc'], LA = ['#ff7a33', '#fb6a2e', '#ffa53d'], VE = ['#1fae8e', '#27a074', '#17b89a'], LI = ['#a9cf3a', '#c3d62f', '#7dbf45'], CL = ['#49bdf0', '#ffcf45', '#ffae3c'];
  const em = (x, y, r, f) => { g.save(); g.translate(x * e, A - y * e); g.rotate(r); g.scale(e, e); f(); g.restore(); };
  const chama = (x, y, h, w, r, cor) => em(x, y, r, () => { g.fillStyle = cor; g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(-w, -h * 0.25, -w * 0.9, -h * 0.55, w * 0.1, -h); g.bezierCurveTo(w * 0.25, -h * 0.65, w * 1.1, -h * 0.45, 0, 0); g.fill(); });
  const mancha = (x, y, w, h, r, cor) => em(x, y, r, () => { g.fillStyle = cor; g.beginPath(); g.moveTo(-w / 2, 4); g.bezierCurveTo(-w * 0.75, -h * 0.5, -w * 0.45, -h * 1.1, -w * 0.1, -h * 0.92); g.bezierCurveTo(w * 0.12, -h * 0.8, w * 0.2, -h * 1.05, w * 0.42, -h * 0.9); g.bezierCurveTo(w * 0.8, -h * 0.6, w * 0.35, -h * 0.3, w / 2, 4); g.fill();
    g.strokeStyle = '#f3f1eb'; for (let i = 0; i < 3; i++) { const y0 = -h * (0.18 + i * 0.21); g.lineWidth = h * (0.085 - i * 0.012); g.beginPath(); g.moveTo(w * 0.6, y0 + 3); g.quadraticCurveTo(w * 0.2, y0 - h * 0.1, -w * (0.12 + 0.08 * (i % 2)), y0); g.stroke(); } });
  const folha = (x, y, h, r, cor, lado) => em(x, y, r, () => { g.strokeStyle = g.fillStyle = cor; g.lineWidth = 1.5; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(h * 0.12 * lado, -h * 0.5, h * 0.3 * lado, -h); g.stroke(); for (let i = 1; i < 6; i++) { const t = i / 6, px = h * (0.24 * t * (1 - t) + 0.3 * t * t) * lado, py = -h * t, m = h * 0.5 * Math.sin(Math.PI * (0.22 + 0.7 * t)); for (const q of [-1, 1]) { g.beginPath(); g.moveTo(px, py + 1); g.bezierCurveTo(px + q * m * 0.4, py + m * 0.12, px + q * m * 1.05, py - m * 0.2, px + q * m, py - m * 0.62); g.bezierCurveTo(px + q * m * 0.8, py - m * 0.52, px + q * m * 0.45, py - m * 0.4, px, py - h * 0.075); g.fill(); } } });
  const traco = (x, y, h, r, cor, l) => em(x, y, r, () => { g.strokeStyle = cor; g.lineWidth = l; g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(-h * 0.25, -h * 0.35, h * 0.28, -h * 0.6, 0, -h); g.stroke(); });
  // composição: um tema por vão, alternado, com o branco aparecendo entre as formas
  const larg = L / e, w = larg / 11; for (let i = 0; i < 11; i++) { const x = w * (i + 0.5), l = i % 2 ? 1 : -1, tema = [1, 0, 3, 1, 0, 2, 3, 1, 0, 3, 1][i];
    if (tema === 0) { mancha(x - l * w * 0.12, -4, w * 0.62, 58, l * 0.12, AZ[i % 3]); chama(x + l * w * 0.34, -4, 74, w * 0.27, l * 0.22, LA[i % 3]); chama(x + l * w * 0.12, 60, 20, w * 0.09, l * 0.7, LA[(i + 1) % 3]); }
    if (tema === 1) { chama(x - l * w * 0.2, -4, 78, w * 0.36, -l * 0.2, LA[i % 3]); chama(x + l * w * 0.02, -4, 52, w * 0.15, l * 0.2, LA[(i + 2) % 3]); folha(x + l * w * 0.28, 0, 46, l * 0.25, i % 4 ? VE[i % 3] : LI[i % 3], l); chama(x + l * w * 0.3, 44, 26, w * 0.1, l * 0.5, CL[0]); traco(x - l * w * 0.02, 46, 30, l * 0.35, LI[i % 3], 4.2); }
    if (tema === 2) { folha(x - l * w * 0.1, 4, 62, -l * 0.12, VE[i % 3], -l); mancha(x + l * w * 0.33, -4, w * 0.34, 42, -l * 0.1, AZ[(i + 1) % 3]); chama(x - l * w * 0.38, -2, 46, w * 0.13, -l * 0.25, CL[1 + i % 2]); chama(x + l * w * 0.34, 48, 24, w * 0.08, l * 0.4, LA[0]); }
    if (tema === 3) { for (let j = 0; j < 5; j++) traco(x + (j - 2) * w * 0.15, -2, 50 + ((j * 7 + i) % 5) * 7, (j - 2) * 0.13, [CL[0], LI[1], VE[2], LA[2], LI[0]][j], 5.2 - (j % 2) * 1.6); mancha(x - l * w * 0.3, -4, w * 0.3, 34, 0, AZ[i % 3]); chama(x + l * w * 0.42, 20, 50, w * 0.13, l * 0.5, LA[1]); }
    chama(x + w * (0.4 + R() * 0.1), 58 + R() * 12, 12 + R() * 8, w * 0.07, (R() - 0.5) * 1.6, Q([...LA, ...LI, ...AZ])); chama(x + w * 0.5, -4, 40 + R() * 14, w * 0.12, (R() - 0.5) * 0.3, Q(CL)); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}

// frente = +z (para a arquibancada); chão em y = 0
export function criarConcha({ nivel = 0 } = {}) {
  const g = new THREE.Group(); g.name = 'concha'; const P = [], M = [], ang = (i) => Math.PI * i / VAOS;
  // por dentro: forro preto, dez nervuras que se encontram no alto, parede branca com pilastras, janelinhas e portas
  P.push(pinta(malhaDe((u, v) => forro(MURO + (TOPO - MURO) * v, u * Math.PI), 44, 16), PRETO), pinta(malhaDe((u, v) => forro(PISO + (MURO - PISO) * v, u * Math.PI), 44, 1), BRANCO), pinta(malhaDe((u, v) => forro(MURO, u * Math.PI, 1 - v * 0.03), 44, 1), 0xf5f1ea));
  for (let i = 1; i < VAOS; i++) { const a = ang(i), dir = V(Math.cos(a), 0, -Math.sin(a)), tg = V(dir.z, 0, -dir.x);
    const p = (v, s, f) => { const h = MURO + (TOPO - 0.5 - MURO) * v, e = Math.min(1, dentro(h) / 2.4); return forro(h, a).addScaledVector(dir, f ? -0.5 * e : 0).addScaledVector(tg, s * 0.15 * (0.35 + 0.65 * e)); };
    P.push(pinta(malhaDe((u, v) => p(v, u * 2 - 1, 1), 1, 12), NERV), pinta(malhaDe((u, v) => p(v, -1, u), 1, 12), NERV), pinta(malhaDe((u, v) => p(v, 1, u), 1, 12), NERV), barra(forro(PISO, a, 0.985), forro(MURO, a, 0.985), 0.22, 0xf5f1ea, 0.14, 4)); }
  for (let i = 0; i < VAOS; i++) { const a = ang(i + 0.5), ry = Math.atan2(-Math.cos(a) * 0.61, Math.sin(a)), o = forro(PISO + 1.3, a, 0.965);
    if (i % 5 === 0) { P.push(caixa(1.7, 2.6, 0.08, [o.x, o.y, o.z], 0xdcd7ce, ry), caixa(0.05, 2.5, 0.1, [o.x, o.y, o.z], 0x9b958c, ry)); }
    for (const s of [-0.21, 0.21]) { const q = forro(PISO + 1.6, ang(i + 0.5 + s), 0.96); P.push(caixa(0.42, 0.46, 0.09, [q.x, q.y, q.z], 0x8f7b62, ry), caixa(0.32, 0.36, 0.12, [q.x, q.y, q.z], 0x26282c, ry)); } }
  // moldura da frente: chapa grossa, da beira do vão até a borda de fora
  const borda = (l, v, z) => { const h = H * v; return V(l * fora(h) * W, h, frente(h) + z); }, vao = (l, v, z) => { const h = TOPO * v; return V(l * dentro(h), h, frente(h) + z); };
  for (const l of [-1, 1]) for (const [p, q, cor] of [[(v) => vao(l, v, 0.05), (v) => borda(l, v, 0.05), MOLDURA], [(v) => borda(l, v, 0.05), (v) => borda(l, v, -0.75), MOLDURA], [(v) => vao(l, v, 0.05), (v) => vao(l, v, -0.5), 0xf4f0e8], [(v) => vao(l, v, 0.09), (v) => vao(l, v, 0.09).add(V(l * 0.34, 0.16, 0)), 0xf7f4ee], [(v) => vao(l, v, -0.7), (v) => borda(l, v, -0.75), MOLDURA]]) P.push(pinta(malhaDe((u, v) => p(v).lerp(q(v), u), 1, 18), cor));
  // capa do alto e a fileira de caixas triangulares na beira dela
  P.push(pinta(malhaDe((u, v) => casca(CAPA + (H - CAPA) * v, u * Math.PI, 1.03), 40, 6), BRANCO), pinta(malhaDe((u, v) => casca(CAPA - 0.02, u * Math.PI, 1.03 - 0.1 * v), 40, 1), 0xb9b4ab));
  for (let i = 0; i < 12; i++) { const a = Math.PI * (0.1 + 0.8 * i / 11), o = casca(CAPA + 0.1, a, 1.0), dir = V(Math.cos(a) * W, 0, -Math.sin(a) * D).normalize(), tg = V(-dir.z, 0, dir.x), w = 0.5, q = (s, y, r) => o.clone().addScaledVector(tg, s).addScaledVector(dir, r).add(V(0, y, 0));
    const T = [[-w, 0.62], [w, 0.62], [0, -0.1]], face = (a1, b1, c1, cor) => { const k = new THREE.BufferGeometry(); k.setAttribute('position', new THREE.Float32BufferAttribute([a1, b1, c1].flatMap((n) => [n.x, n.y, n.z]), 3)); k.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 1, 0, 0, 1], 2)); k.computeVertexNormals(); return pinta(k, cor); };
    for (let j = 0; j < 3; j++) { const [s0, y0] = T[j], [s1, y1] = T[(j + 1) % 3]; P.push(face(q(s0, y0, -0.2), q(s1, y1, -0.2), q(s1, y1, 0.75), 0xe4e0d8), face(q(s0, y0, -0.2), q(s1, y1, 0.75), q(s0, y0, 0.75), 0xe4e0d8)); }
    P.push(face(...T.map(([s, y]) => q(s * 0.84, 0.26 + (y - 0.26) * 0.84, 0.66)), 0x24252a)); }
  // paredes entre as aletas e aletas, com a pintura: a coordenada corre pelo contorno; nos lados da aleta ela continua para o fundo
  const uvP = (k, f) => { const a = k.attributes.position, b = k.attributes.uv; for (let i = 0; i < a.count; i++) b.setXY(i, f(b.getX(i), a.getX(i), a.getZ(i), a.getY(i)), Math.min(0.995, a.getY(i) / ALTO_PINTURA)); return k.toNonIndexed(); };
  for (let i = 0; i < VAOS; i++) M.push(uvP(malhaDe((u, v) => { const h = CAPA * 1.01 * v, p = casca(h, ang(i), recuo(h)), q = casca(h, ang(i + 1), recuo(h)); return p.lerp(q, u); }, 1, 9), (u) => (i + u) / VAOS));
  for (let i = 1; i < VAOS; i++) { const a = ang(i), dir = V(Math.cos(a) * W, 0, -Math.sin(a) * D).normalize(), tg = V(-dir.z, 0, dir.x), meia = (h) => 0.08 + 0.17 * (1 - h / CAPA), po = (v, s) => casca(CAPA * 1.01 * v, a, 1.005).addScaledVector(tg, s * meia(CAPA * v)), pi = (v, s) => { const h = CAPA * 1.01 * v; return casca(h, a, recuo(h) - 0.012).addScaledVector(tg, s * (meia(h) + 0.28 * (1 - v))); };
    P.push(pinta(malhaDe((u, v) => po(v, u * 2 - 1), 1, 9), BRANCO)); for (const s of [-1, 1]) M.push(uvP(malhaDe((u, v) => po(v, s).lerp(pi(v, s), u), 1, 9), (u, x, z, h) => ((i / VAOS + s * (0.012 + (1 - u) * 0.05 * (1 - Math.min(1, h / CAPA)))) + 1) % 1)); }
  const mural = juntar(M, new THREE.MeshStandardMaterial({ map: pintura(nivel ? 2048 : 3072), roughness: 0.8, side: THREE.DoubleSide })); g.add(mural);
  // laje cinza em volta, com meio-fio, gradil preto entre as aletas e aparelhos de ar
  const meio = (a, k, y) => V(Math.cos(a) * W * k, y, -Math.sin(a) * D * k * 1.04);
  P.push(pinta(malhaDe((u, v) => meio(u * Math.PI, 0.7 + 0.4 * v, 0.16), 40, 1), 0x9d9c99), pinta(malhaDe((u, v) => meio(u * Math.PI, 1.1 + 0.025 * v, 0.2), 40, 1), 0xb59e84), pinta(malhaDe((u, v) => meio(u * Math.PI, 1.125, 0.2 * (1 - v)), 40, 1), 0xa08a72));
  const tela = []; for (let i = 0; i < VAOS; i++) { const p = casca(0, ang(i), 0.9), q = casca(0, ang(i + 1), 0.9), y = 1.55, b = (a1, b1, r = 0.028) => P.push(barra(a1, b1, r, 0x1b1c1f, r, 4)), em = (t, h) => p.clone().lerp(q, t).add(V(0, h, 0)); for (const h of [0.24, 0.85, y]) b(em(0, h), em(1, h)); for (const t of [0.04, 0.36, 0.66, 0.96]) b(em(t, 0.16), em(t, y)); const k = malhaDe((u, v) => em(u, 0.24 + (y - 0.24) * v), 1, 1), L = p.distanceTo(q), c = k.attributes.uv; for (let j = 0; j < 4; j++) c.setXY(j, c.getX(j) * L * 2, c.getY(j) * 2.6); tela.push(k);
    if ([3, 5, 7].includes(i)) { const o = casca(0, ang(i + 0.5), 0.86); P.push(caixa(0.9, 0.75, 0.42, [o.x, 0.6, o.z], 0xe3e3df, ang(i + 0.5) - Math.PI / 2), caixa(0.5, 0.5, 0.46, [o.x, 0.6, o.z], 0x6f7276, ang(i + 0.5) - Math.PI / 2)); } }
  const malha = document.createElement('canvas'); malha.width = malha.height = 64; { const c = malha.getContext('2d'); c.strokeStyle = '#1b1c1f'; c.lineWidth = 3; for (let i = -4; i <= 8; i++) { c.beginPath(); c.moveTo(i * 16, 0); c.lineTo(i * 16 + 64, 64); c.moveTo(i * 16, 64); c.lineTo(i * 16 + 64, 0); c.stroke(); } }
  const tm = new THREE.CanvasTexture(malha); tm.wrapS = tm.wrapT = THREE.RepeatWrapping; const mt = juntar(tela, new THREE.MeshStandardMaterial({ map: tm, transparent: true, alphaTest: 0.2, side: THREE.DoubleSide, roughness: 0.8 })); mt.castShadow = false; g.add(mt);
  // refletor pendurado no alto e quadros nas pontas (sem marca nenhuma)
  P.push(caixa(0.7, 0.75, 0.5, [0, 12.8, frente(12.8) - 0.3], 0xcfc9b8), caixa(0.52, 0.56, 0.52, [0, 12.8, frente(12.8) - 0.26], 0xfff3c8), barra(V(0, 13.1, frente(13.1) - 0.3), V(0, 14.6, frente(14.6) - 0.3), 0.05, NERV));
  for (const l of [-1, 1]) P.push(caixa(1.25, 1.9, 0.06, [l * 11.9, 3.7, frente(3.7) + 0.12], 0x5a2f2f), caixa(1.05, 1.7, 0.08, [l * 11.9, 3.7, frente(3.7) + 0.13], 0x9c8f80), caixa(1.1, 0.95, 0.06, [l * 12.05, 2.1, frente(2.1) + 0.12], 0xe8e6e0));
  // palco e degraus em meia-lua, com corrimão branco dos lados
  DEGRAUS.forEach(([a, b, h], i) => P.push(pinta(new THREE.CylinderGeometry(1, 1, h, 56, 1, false, -Math.PI / 2, Math.PI).scale(a, 1, b).translate(0, h / 2, 0), i ? (i % 2 ? AREIA2 : AREIA) : 0xb0937a)));
  P.push(pinta(new THREE.CylinderGeometry(1, 1, PISO, 40, 1, false, Math.PI / 2, Math.PI).scale(11.4, 1, 6.95).translate(0, PISO / 2, 0.02), 0xb0937a));
  for (const l of [-1, 1]) { const A = V(l * 15.7, 0, 0.9), B = V(l * 19.4, 0, 3.4), em = (t, y) => A.clone().lerp(B, t).add(V(0, y, 0)); for (let i = 0; i < 5; i++) P.push(barra(em(i / 4, 0), em(i / 4, 1), 0.035, 0xe9e7e0)); for (const y of [0.5, 1]) P.push(barra(em(0, y), em(1, y), 0.035, 0xe9e7e0)); }
  g.add(juntar(P.map((k) => (k.index ? k.toNonIndexed() : k)), matDuplo)); return g;
}
// degraus: meia largura, avanço e altura
const DEGRAUS = Array.from({ length: 6 }, (_, i) => [12 + i * 0.72, 6.6 + i * 0.58, PISO - i * 0.175]);
// altura do palco e dos degraus no ponto (l, f) da concha, ou null; e o contorno que não se atravessa (casca, aletas e gradil)
export function pisoConcha(l, f) { if (f <= 0) return Math.hypot(l / 11.4, f / 6.95) < 1 ? PISO : null; for (const [a, b, h] of DEGRAUS) if (Math.hypot(l / a, f / b) < 1) return h; return null; }
export const noMundo = (l, f) => { const s = Math.sin(CONCHA.ang), c = Math.cos(CONCHA.ang); return [CONCHA.x + f * s + l * c, CONCHA.z + f * c - l * s]; };
const arco = (n, f) => Array.from({ length: n + 1 }, (_, i) => f(Math.PI * i / n));
export const PAREDE = [[15.6, 0.5], ...arco(20, (a) => [Math.cos(a) * 15.5, -Math.sin(a) * 9.1]), [-15.6, 0.5], [-10.9, 0.5], ...arco(16, (a) => [-Math.cos(a) * 10.7, -Math.sin(a) * 6.3]), [10.9, 0.5]].map(([l, f]) => noMundo(l, f));

// ---- arquibancada: cinco setores iguais em leque e três lances (10, 10 e 7 fileiras), medidos em vistas de drone enviadas pelo dono e na vista de
// cima. O último lance é pintado de lilás; no chão, "IDOSO" na frente de cada setor e, no fundo de dois deles, as vagas de cadeirante ----
// ângulo a partir do norte, positivo para oeste; quatro corredores separam os setores
const SETOR = 0.241, INICIO = -0.415, FIMA = INICIO + 5 * SETOR, CORREDOR = 0.75;
const LANCES = [32.35, 43.9, 54.9].map((r, k) => ({ r, n: [10, 10, 7][k], passo: 0.98, fundo: 0.56, alto: 0.44 }));
const FILAS = LANCES.flatMap((l, k) => Array.from({ length: l.n }, (_, i) => ({ r: l.r + i * l.passo, k, fundo: l.fundo, alto: l.alto }))), FIM = 66.4;
const polar = (x, z) => { const dx = x - PLATEIA.x, dz = z - PLATEIA.z; return [Math.hypot(dx, dz), Math.atan2(-dx, -dz)]; };
const trechos = (r) => Array.from({ length: 5 }, (_, k) => [INICIO + k * SETOR + (k ? CORREDOR : 0.2) / r, INICIO + (k + 1) * SETOR - (k < 4 ? CORREDOR : 0.2) / r]);
export function pisoPlateia(x, z) { const [r, a] = polar(x, z); if (r < 31.9 || r > 61.3 || a < INICIO || a > FIMA) return null; const f = FILAS.find((o) => Math.abs(r - o.r) <= o.fundo / 2 + 0.03); return f && trechos(f.r).some(([p, q]) => a > p && a < q) ? morro(x, z) + 0.07 + f.alto : null; }
const noChao = (r, a) => [PLATEIA.x - Math.sin(a) * r, PLATEIA.z - Math.cos(a) * r];
// contorno do piso: o leque, o largo da frente e a volta da concha
const noPiso = (r, a) => { if (a > INICIO - 0.03 && a < FIMA + 0.03 && r < FIM) return true; if (a > INICIO - 0.1 && a < FIMA + 0.16 && r < 32.6) return true; const [x, z] = noChao(r, a); return Math.hypot((x + 31) / 20.5, (z + 88) / 17) < 1; };
export const CHAO = Array.from({ length: 128 }, (_, i) => { const a = -Math.PI + 2 * Math.PI * i / 128; let r = FIM + 0.1; while (r > 1 && !noPiso(r, a)) r -= 0.2; return noChao(r, a); });
export function criarArquibancada({ nivel = 0 } = {}) {
  const g = new THREE.Group(); g.name = 'arquibancada'; const Y = (x, z, y) => V(x, morro(x, z) + y, z), sv = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  // chão: cimento claro e gasto, com a terra alaranjada tomando os corredores e a passagem do lado leste; volta da concha em bloquete
  const leque = (a0, a1, r0, r1, n, m, y) => malhaDe((u, v) => { const [x, z] = noChao(r0 + (r1 - r0) * v, a0 + (a1 - a0) * u); return Y(x, z, y); }, n, m);
  const cima = (k) => { k.computeVertexNormals(); if (k.attributes.normal.getY(0) < 0) { const x = k.index.array; for (let i = 0; i < x.length; i += 3) [x[i], x[i + 1]] = [x[i + 1], x[i]]; k.computeVertexNormals(); } return k; };
  const CIM = new THREE.Color(0x85888b), TERRA = new THREE.Color(0xa8653f), cor = new THREE.Color(), terra = (k) => { const p = k.attributes.position, c = k.attributes.color; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), [r, a] = polar(x, z);
    const passa = sv(41, 41.7, r) * (1 - sv(43, 43.7, r)), corr = Math.max(...[1, 2, 3].map((q) => 1 - sv(0.5, 1.3, Math.abs(a - INICIO - q * SETOR) * r))), borra = 0.82 + 0.18 * Math.sin(x * 0.9 + 1.7 * Math.sin(z * 0.5)) * Math.cos(z * 0.7);
    cor.copy(CIM).multiplyScalar(0.86 + 0.14 * sv(30, 36, r) + 0.1 * Math.sin(x * 1.3 + 2 * Math.sin(z * 0.8)) * Math.sin(z * 1.1 + x * 0.4)).lerp(TERRA, (1 - sv(0.27, 0.35, a)) * sv(33, 36, r) * (1 - sv(50, 56, r)) * Math.max(0.3, passa, corr * 0.75) * borra).multiplyScalar(0.94 + 0.06 * Math.sin(x * 0.37 + z * 0.61)); c.setXYZ(i, cor.r, cor.g, cor.b); } return k; };
  const chao = juntar([terra(pinta(cima(leque(INICIO - 0.03, FIMA + 0.03, 32, FIM, nivel ? 72 : 110, 44, 0.07)), 0xffffff)), terra(pinta(cima(leque(INICIO - 0.1, FIMA + 0.16, 13, 32.6, 44, 14, 0.06)), 0xffffff))], vestir(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, side: THREE.DoubleSide }), CAM.concreto, 3.4, { forca: 0.7 }));
  const volta = juntar([pinta(cima(malhaDe((u, v) => { const a = Math.PI * (-0.04 + 1.08 * u), k = 0.95 + 0.5 * v, [x, z] = noMundo(Math.cos(a) * W * k * (1 - 0.12 * v), -Math.sin(a) * (D + 6.2 * v) * (1 - 0.02 * v)); return Y(x, z, 0.045); }, 48, 4)), 0xb09a80)], vestir(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, side: THREE.DoubleSide }), CAM.bloquete, 1.5, { forca: 0.75 }));
  chao.castShadow = volta.castShadow = false; g.add(chao, volta);
  // blocos encostados um no outro, formando fileiras corridas
  const larg = nivel ? 1.3 : 0.65, BL = []; for (const f of FILAS) for (const [a0, a1] of trechos(f.r)) { const n = Math.max(1, Math.round((a1 - a0) * f.r / larg)); for (let k = 0; k < n; k++) BL.push([a0 + (a1 - a0) * (k + 0.5) / n, f, (a1 - a0) * f.r / n - 0.018]); }
  const cx = new THREE.BoxGeometry(1, 1, 1).translate(0, 0.5, 0); { const p = cx.attributes.position, n = cx.attributes.normal, c = []; for (let i = 0; i < p.count; i++) { const k = n.getY(i) > 0.5 ? 1 : p.getY(i) > 0.5 ? 0.66 : 0.34; c.push(k, k * 0.97, k * 0.92); } cx.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); } // lados encardidos, mais escuros perto do chão
  const bl = new THREE.InstancedMesh(cx, vestir(new THREE.MeshStandardMaterial({ roughness: 0.95, vertexColors: true }), CAM.concreto, 1.6, { forca: 0.8 }), BL.length), m = new THREE.Matrix4(), rot = new THREE.Quaternion(), eixo = V(0, 1, 0);
  BL.forEach(([a, f, w], i) => { const t = ((i * 7919) % 97) / 97, u = ((i * 31) % 17) / 17, [x, z] = noChao(f.r, a); bl.setMatrixAt(i, m.compose(V(x, morro(x, z) - 0.05, z), rot.setFromAxisAngle(eixo, a + (t - 0.5) * 0.016), V(w, f.alto + 0.12 + (u - 0.5) * 0.02, f.fundo))); bl.setColorAt(i, f.k === 2 ? cor.setHSL(0.77 + 0.15 * sv(0.6, 0.76, a), 0.13 + u * 0.07, 0.43 + t * 0.13) : cor.setHSL(0.6, 0.02 + u * 0.035, 0.36 + t * 0.2)); }); bl.castShadow = bl.receiveShadow = true; bl.computeBoundingSphere(); g.add(bl);
  // pintura e marcas do chão: faixas em "colchete" e IDOSO, plataforma com três vagas, ralos do largo e as emendas dos corredores
  const faixa = (a0, a1, r0, r1, c, y = 0.085) => pinta(cima(leque(a0, a1, r0, r1, Math.max(1, Math.round((a1 - a0) * r0 / 1.6)), 1, y)), c), M = [], S = [], TINTA = 0xe6e4dc, placa = (am, rm, w, h, u0, u1, v0, v1, vira) => { const k = malhaDe((u, v) => { const [x, z] = noChao(rm + (v - 0.5) * h * vira, am - (u - 0.5) * w * vira / rm); return Y(x, z, 0.105); }, 4, 1), t = k.attributes.uv; for (let i = 0; i < t.count; i++) t.setXY(i, u0 + (u1 - u0) * t.getX(i), v0 + (v1 - v0) * t.getY(i)); S.push(cima(k)); };
  for (let k = 0; k < 5; k++) { const [a0, a1] = trechos(31.2)[k], am = (a0 + a1) / 2, e = 0.09 / 31.2, v = 1.15 / 31.2; M.push(faixa(a0, am - v, 31.1, 31.2, TINTA), faixa(am + v, a1, 31.1, 31.2, TINTA), faixa(a0, a0 + e, 31.2, 32, TINTA), faixa(a1 - e, a1, 31.2, 32, TINTA)); placa(am, 31.18, 2.2, 0.85, 0, 1, 0.5, 1, 1); }
  for (const k of [2, 3]) { const [a0, a1] = trechos(62.8)[k], e = 0.12 / 62.8; M.push(faixa(a0, a1, 61.5, 64.2, 0x77736d, 0.08), faixa(a0, a1, 64.08, 64.2, TINTA, 0.095), faixa(a0, a0 + e, 62.6, 64.08, TINTA, 0.095), faixa(a1 - e, a1, 62.6, 64.08, TINTA, 0.095)); for (const t of [0.2, 0.5, 0.8]) placa(a0 + (a1 - a0) * t, 62.85, 1.35, 1.35, 0, 0.5, 0, 0.5, -1); }
  for (let i = 0; i < 15; i++) { const a = -0.2 + i * 0.07, w = 0.42 / 29.4; M.push(faixa(a - w, a + w, 29.2, 29.6, [0x4a4844, 0x55524d, 0xa9a498, 0x4a4844, 0x8f897e][i % 5], 0.075)); }
  for (let k = 1; k < 5; k++) for (const f of FILAS) { const a = INICIO + k * SETOR, w = CORREDOR / f.r; M.push(faixa(a - w, a + w, f.r - 0.02, f.r + 0.03, 0x6f675d, 0.078)); }
  const tela = document.createElement('canvas'); tela.width = 512; tela.height = 256; { const c = tela.getContext('2d'); c.fillStyle = '#e6e4dc'; c.font = 'bold 112px Arial, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('IDOSO', 256, 68, 480);
    c.translate(0, 128); c.scale(2, 1); c.fillRect(2, 2, 124, 124); c.fillStyle = '#3d6f96'; c.fillRect(10, 10, 108, 108); c.strokeStyle = c.fillStyle = '#eceae2'; c.lineWidth = 8; c.lineCap = c.lineJoin = 'round'; c.beginPath(); c.arc(56, 28, 8, 0, 7); c.fill(); c.beginPath(); c.moveTo(57, 42); c.lineTo(60, 70); c.lineTo(84, 70); c.lineTo(94, 98); c.stroke(); c.beginPath(); c.moveTo(60, 54); c.lineTo(80, 54); c.stroke(); c.beginPath(); c.arc(60, 80, 25, 0.5, 3.9); c.stroke(); }
  const tt = new THREE.CanvasTexture(tela); tt.colorSpace = THREE.SRGBColorSpace; tt.anisotropy = 8; const marcas = juntar(M, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 })), placas = juntar(S, new THREE.MeshStandardMaterial({ map: tt, transparent: true, alphaTest: 0.3, roughness: 0.95, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 })); marcas.castShadow = placas.castShadow = false; g.add(marcas, placas); return g;
}
// quem passeia usa a passagem do meio do leque: os pontos do caminho que caem na arquibancada vão para o meio dela, sem pisar nos blocos
export function ajustarPassagem(linhas) { for (const o of linhas) { if (o.t.surface !== 'concrete' || !o.p.some(([x, z]) => { const [r, a] = polar(x, z); return r > 38 && r < 47 && a > -0.3 && a < 0.6; })) continue;
  const f = o.p.map(([x, z]) => polar(x, z)), a0 = f[0][1], a1 = f.at(-1)[1], n = 14; o.p = Array.from({ length: n + 1 }, (_, i) => noChao(42.35, a0 + (a1 - a0) * i / n)); } }
