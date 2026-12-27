// Pedalinhos: cisne largo de dois lugares e barco pirata, como nas fotos da lagoa; píer de coberturas azuis no lugar medido.
import * as THREE from 'three';
import { V, caixa, barra, tubo, malhaDe as malhaCheia, juntar, pinta } from './pecas.js';
import { vestir, CAM, NIVEL_AGUA } from './mundo.js';
import { placa } from './parquinho.js';

// versão leve (barcos longe da câmera e no espelho da água): a mesma forma com um terço das divisões
let DET = 1; const nd = (n) => Math.max(1, n < 4 ? n : Math.max(4, Math.round(n * DET))), malhaDe = (p, a, b) => malhaCheia(p, nd(a), nd(b)); const leve = (f) => { DET = 0.36; const g = f(); DET = 1; return g; };
const B = 0xf7f6f2, bola = (r, cor, x, y, z, n0 = 12, n = nd(n0)) => pinta(new THREE.SphereGeometry(r, n, Math.ceil(n * 0.75)), cor).translate(x, y, z);
const gente = (x, z, y, pele, cab, camisa) => [pinta(new THREE.CapsuleGeometry(0.17, 0.34, nd(4), nd(10)), camisa).translate(x, y + 0.32, z), pinta(new THREE.CapsuleGeometry(0.2, 0.2, nd(4), nd(10)).scale(1.02, 1, 1.05), 0xf2701d).translate(x, y + 0.42, z), bola(0.125, pele, x + 0.03, y + 0.86, z), pinta(new THREE.SphereGeometry(0.14, nd(12), nd(8), 0, 6.3, 0, 1.7).rotateZ(0.25), cab).translate(x, y + 0.885, z), barra(V(x + 0.05, y + 0.06, z + 0.09), V(x + 0.55, y + 0.12, z + 0.09), 0.08, 0x33415c, 0.07, 8), barra(V(x + 0.05, y + 0.06, z - 0.09), V(x + 0.55, y + 0.12, z - 0.09), 0.08, 0x33415c, 0.07, 8), barra(V(x + 0.02, y + 0.52, z + 0.2), V(x + 0.45, y + 0.4, z + 0.12), 0.05, camisa, 0.04, 7), barra(V(x + 0.02, y + 0.52, z - 0.2), V(x + 0.45, y + 0.4, z - 0.12), 0.05, camisa, 0.04, 7)];
// tubo de raio variável ao longo de uma curva no plano x-y: raio(v) devolve [no plano, para os lados]
function pescoco(pts, raio, cor) { const c = new THREE.CatmullRomCurve3(pts), q = V(0, 0, 0), t = V(0, 0, 0); return pinta(malhaDe((u, v) => { c.getPointAt(v, q); c.getTangentAt(v, t); const a = -u * 6.28318, [r, l] = raio(v); return V(q.x - t.y * Math.cos(a) * r, q.y + t.x * Math.cos(a) * r, Math.sin(a) * l); }, 20, 34), cor); }
const passa = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); }, tabela = (T, v) => { let i = 1; while (i < T.length - 1 && v > T[i][0]) i++; const [a, ...p] = T[i - 1], [b, ...q] = T[i], t = passa(a, b, v); return p.map((x, k) => x + (q[k] - x) * t); };

export function geoCisne(ocupado) { // +x é a frente; ~3,1 m. Corpo largo moldado, asas em gomos nas laterais e pescoço que nasce da proa e volta para trás
  const L = [], TRAS = -1.5, W = (x) => 0.84 * Math.sqrt(Math.max(0, 1 - Math.max(0, (x - 0.1) / 1.5) ** 2.7)) * (1 - 0.06 * passa(-1, TRAS, x)), ponta = (f) => 1 - Math.abs(2 * f - 1) ** 1.25;
  // flutuador embaixo e o friso preto em volta
  const volta = (k) => { const q = []; for (let i = 0; i <= 26; i++) q.push([TRAS + (1.6 - TRAS) * Math.sin(i / 26 * 1.5708), 1]); const r = [...q, ...q.slice(0, -1).reverse().map(([x]) => [x, -1])]; return r.map(([x, s]) => [x * (k < 1 && x > 0 ? 0.985 : 1), W(Math.min(x, 1.5999)) * s * k]); }, PL = volta(1), PB = volta(0.93), n = PL.length;
  L.push(pinta(malhaDe((u, v) => { const i = Math.min(n - 1, Math.round(u * (n - 1))), [a, b] = [PL[i], PB[i]]; return V(a[0] + (b[0] - a[0]) * v, 0.17 - 0.5 * v, a[1] + (b[1] - a[1]) * v); }, n - 1, 3), 0xe4e4df), pinta(malhaDe((u, v) => V(TRAS, 0.17 - 0.5 * v, (u * 2 - 1) * W(TRAS) * (1 - 0.07 * v)), 2, 2), 0xe4e4df));
  const fri = PL.map(([x, z]) => V(x, 0.18, z * 1.012)); L.push(tubo(DET < 1 ? fri.filter((_, i) => i % 3 === 0 || i === n - 1) : fri, 0.032, 0x1f2022, nd(6)), barra(fri[0], fri[n - 1], 0.032, 0x1f2022, 0.032, 6));
  // laterais: três gomos que engrossam para trás e terminam em pontas
  const FRENTE = 0.16, alto = (x) => { const t = Math.max(0, FRENTE - x); return 0.52 + 0.3 * passa(0, 0.5, t) + 0.16 * Math.min(1, t / 1.6) + 0.17 * ponta((t / 0.56) % 1) * passa(0.05, 0.3, t); }, asa = (s, dentro) => pinta(malhaDe((u, v) => { const x = TRAS + (FRENTE + 0.02 - TRAS) * v, h = alto(x), y = 0.19 + (h - 0.19) * u, gomo = Math.abs(Math.sin(3.1416 * (3 * u + 0.35 * (x + 0.6)))) ** 0.55, f = passa(FRENTE, FRENTE - 0.45, x), z = dentro ? W(x) - 0.2 : W(x) + 0.095 * gomo * f - 0.13 * passa(0.72, 1, u) * f; return V(x, dentro ? 0.2 + (h - 0.21) * u : y, s * z); }, 26, 44), dentro ? 0xe3e2dc : B);
  for (const s of [-1, 1]) L.push(asa(s, false), asa(s, true), pinta(malhaDe((u, v) => { const x = TRAS + (FRENTE + 0.02 - TRAS) * v, h = alto(x), f = passa(FRENTE, FRENTE - 0.45, x); return V(x, h + 0.035 * Math.sin(u * 3.1416), s * (W(x) - 0.2 + u * (0.2 - 0.13 * f))); }, 5, 44), B));
  // traseira: três pontas, mais altas nos cantos
  const at = (z) => { const k = z / W(TRAS); return 0.86 + 0.16 * k * k + 0.2 * ponta(((k + 1) * 1.5) % 1); }; L.push(pinta(malhaDe((u, v) => { const z = (u * 2 - 1) * W(TRAS), h = at(z * 0.999); return V(TRAS - 0.1 * Math.abs(Math.sin(3.1416 * 3 * v)) ** 0.55 * (1 - Math.abs(u * 2 - 1) ** 6), 0.19 + (h - 0.19) * v, z); }, 30, 20), B), pinta(malhaDe((u, v) => { const z = (u * 2 - 1) * (W(TRAS) - 0.02), h = at(z * 0.999); return V(TRAS + 0.2 * v, h - 0.02 * v, z); }, 30, 1), B), pinta(malhaDe((u, v) => { const z = (u * 2 - 1) * (W(TRAS) - 0.02), h = at(z * 0.999); return V(TRAS + 0.2, 0.2 + (h - 0.22) * v, z); }, 30, 1), 0xe3e2dc));
  // convés da frente, que sobe para o pescoço, com a boca redonda da cabine
  L.push(pinta(malhaDe((u, v) => { const x = 0.42 + v * 1.178, w = W(x), k = u * 2 - 1; return V(x, 0.19 + (0.36 + 0.42 * (1 - k * k)) * (1 - v) ** 0.8 * (1 - 0.35 * Math.abs(k) ** 4) * Math.min(1, w * 3), -k * w); }, 22, 18), B));
  for (const s of [-1, 1]) L.push(pinta(malhaDe((u, v) => { const x = FRENTE + v * 0.3, h = 0.52 + (0.42 - 0.52) * v; return V(x, 0.19 + (h - 0.19) * u, s * (W(x) - 0.02 * u)); }, 4, 6), B), pinta(malhaDe((u, v) => { const x = FRENTE + v * 0.3, h = 0.52 + (0.42 - 0.52) * v; return V(x, h, s * (W(x) - 0.02 - 0.18 * u)); }, 2, 6), B));
  // cabine: piso, banco e volantes
  L.push(caixa(1.75, 0.04, 1.3, [-0.45, 0.14, 0], 0x8a8f90), caixa(0.05, 0.5, 1.28, [0.44, 0.36, 0], 0x74797a), caixa(0.5, 0.18, 1.26, [-0.52, 0.3, 0], 0xdedcd4), caixa(0.14, 0.5, 1.26, [-0.82, 0.55, 0], 0xdedcd4), caixa(0.5, 0.4, 1.26, [-1.12, 0.38, 0], 0xe3e2dc));
  for (const z of [-0.32, 0.32]) L.push(pinta(new THREE.TorusGeometry(0.15, 0.02, nd(7), nd(20)).rotateY(Math.PI / 2).rotateZ(0.55), 0x17181a).translate(0.12, 0.76, z), barra(V(0.42, 0.56, z), V(0.13, 0.75, z), 0.024, 0x17181a), barra(V(0.12, 0.76, z - 0.14), V(0.12, 0.76, z + 0.14), 0.014, 0x17181a));
  // pescoço em S e cabeça; medidas tiradas da foto pelo comprimento do barco
  const T = [[0, 0.16, 0.5], [0.12, 0.34, 0.5], [0.25, 0.3, 0.36], [0.4, 0.2, 0.23], [0.55, 0.16, 0.175], [0.7, 0.145, 0.155], [0.83, 0.15, 0.16], [0.92, 0.17, 0.165], [1, 0.13, 0.13]];
  L.push(pescoco([[1.42, 0.26], [1.12, 0.5], [0.82, 0.88], [0.5, 1.22], [0.24, 1.54], [0.18, 1.84], [0.36, 2.05], [0.58, 2.02], [0.7, 1.86]].map(([x, y]) => V(x, y, 0)), (v) => tabela(T, v), B), bola(0.132, B, 0.7, 1.86, 0, 14));
  L.push(pinta(new THREE.SphereGeometry(1, 16, 11).scale(0.27, 0.088, 0.105).rotateZ(-1.02), 0xf2a01c).translate(0.82, 1.67, 0), bola(0.035, 0xf2a01c, 0.955, 1.45, 0, 8)); for (const s of [-1, 1]) L.push(pinta(new THREE.SphereGeometry(1, 10, 8).scale(0.052, 0.034, 0.02).rotateZ(-0.7), 0x17325c).translate(0.67, 1.93, s * 0.146), bola(0.016, 0x6db4e6, 0.675, 1.93, s * 0.163, 6));
  if (ocupado) L.push(...gente(-0.6, -0.31, 0.38, 0xb98361, 0x2a1c14, 0xc33a34), ...gente(-0.6, 0.31, 0.38, 0xd6a582, 0x4a2f1c, 0x3a4657));
  return juntar(L).geometry;
}
export function geoPirata() { // madeira escura, castelo na popa e mastro
  const L = [], M = 0x7a4a22, E = 0x4e2d14, meia = (x) => 0.82 * Math.max(0.0, 1 - Math.max(0, x / 1.75) ** 2.4) ** 0.6 * (x < -1.3 ? 0.92 : 1), topo = (x) => 0.62 + 0.22 * Math.max(0, x) ** 2 * 0.5 + (x < -0.7 ? 0.42 : 0);
  L.push(pinta(malhaDe((u, v) => { const x = -1.6 + v * 3.32, a = Math.PI * u; return V(x, topo(x) - (topo(x) + 0.24) * Math.sin(a) ** 0.6, Math.cos(a) * meia(x)); }, 18, 34), M)); L.push(pinta(malhaDe((u, v) => { const a = Math.PI * u, t = topo(-1.6), y = t - (t + 0.24) * Math.sin(a) ** 0.6; return V(-1.6 - 0.05 * Math.sin(a) * v, y + (t - y) * v, Math.cos(a) * meia(-1.6)); }, 18, 4), M), caixa(0.05, 0.3, 0.9, [-1.63, 0.68, 0], 0xc79a3a), caixa(0.05, 0.22, 0.24, [-1.65, 0.68, -0.26], 0x23303a), caixa(0.05, 0.22, 0.24, [-1.65, 0.68, 0.26], 0x23303a), caixa(0.06, 0.08, 1.5, [-1.62, 1.02, 0], 0xc79a3a), caixa(2.9, 0.06, 1.3, [-0.1, 0.22, 0], 0x9a6a3a), caixa(0.8, 0.07, 1.45, [-1.18, 0.98, 0], 0x9a6a3a));
  for (const s of [-1, 1]) { L.push(barra(V(-1.58, 1.3, s * 0.72), V(-0.75, 1.25, s * 0.8), 0.04, 0xc79a3a), barra(V(-0.7, 0.68, s * 0.83), V(1.0, 0.75, s * 0.66), 0.045, 0xc79a3a)); for (const x of [-1.5, -1.15, -0.8]) L.push(barra(V(x, 1, s * 0.75), V(x, 1.3, s * 0.75), 0.025, 0xc79a3a)); for (const x of [-0.4, 0.15, 0.65]) L.push(caixa(0.2, 0.16, 0.06, [x, 0.42, s * (meia(x) - 0.04)], E), barra(V(x, 0.42, s * (meia(x) - 0.05)), V(x, 0.42, s * (meia(x) + 0.13)), 0.045, 0x1d1e20, 0.045, 8)); }
  L.push(barra(V(0.35, 0.2, 0), V(0.35, 3.0, 0), 0.055, E, 0.035, 8), barra(V(0.35, 2.3, -0.75), V(0.35, 2.3, 0.75), 0.032, E), barra(V(1.45, 0.9, 0), V(2.25, 1.35, 0), 0.045, E, 0.025, 7), pinta(malhaDe((u, v) => V(0.36 + Math.sin(v * 3.1) * 0.16, 2.28 - v * 1.15, (u - 0.5) * 1.35), 8, 6), 0xe9dfc6), pinta(malhaDe((u, v) => V(0.345 + Math.sin(v * 3.1) * 0.16, 2.28 - v * 1.15, (0.5 - u) * 1.35), 8, 6), 0xe9dfc6), ...gente(-0.42, -0.3, 0.42, 0xd6a582, 0x2a1c14, 0x3f7a5a), ...gente(-0.42, 0.3, 0.42, 0xa8744f, 0x1c1410, 0xd8b03a));
  return juntar(L).geometry;
}

// rotas: [x, z, raio, velocidade, fase]; piratas usa a mesma forma
export function criarPedalinhos(rotas, piratas, parados) {
  const g = new THREE.Group(), mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.3, side: THREE.DoubleSide }), mad = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.75, side: THREE.DoubleSide }), M = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), p = V(0, 0, 0), um = V(1, 1, 1);
  // cada tipo tem a malha caprichada (perto) e a leve (longe); a cada quadro os barcos se repartem entre as duas pela distância
  const tipo = (f, n, m) => { const [a, b] = [f(), leve(f)].map((geo) => { const i = new THREE.InstancedMesh(geo, m, n); i.castShadow = i.receiveShadow = true; i.frustumCulled = false; i.count = 0; g.add(i); return i; }); b.castShadow = false; return { a, b, na: 0, nb: 0 }; };
  const cis = tipo(() => geoCisne(true), rotas.length, mat), pir = tipo(geoPirata, piratas.length, mad), par = tipo(() => geoCisne(false), parados.length, mat), TP = [cis, pir, par], PERTO2 = 17 * 17;
  const meu = new THREE.Mesh(par.a.geometry, mat); meu.castShadow = true; meu.frustumCulled = false; meu.visible = false; g.add(meu); const agora = rotas.concat(piratas).map(() => [0, 0]);
  return { g, meu, agora, andar(s, olho) {
    for (const t of TP) t.na = t.nb = 0; const bota = (t) => { const d = (p.x - olho.x) ** 2 + (p.z - olho.z) ** 2; if (d < PERTO2) t.a.setMatrixAt(t.na++, M); else t.b.setMatrixAt(t.nb++, M); };
    const anda = (I, L, k0) => L.forEach(([x, z, r, v, f], i) => { const a = f + s * v / r, k = Math.sign(v); agora[k0 + i][0] = p.x = x + Math.cos(a) * r; agora[k0 + i][1] = p.z = z + Math.sin(a) * r * 0.7; p.y = NIVEL_AGUA + 0.03 + Math.sin(s * 1.7 + f) * 0.03; M.compose(p, q.setFromEuler(e.set(Math.sin(s * 1.3 + f) * 0.025, -Math.atan2(Math.cos(a) * 0.7 * k, -Math.sin(a) * k), 0)), um); bota(I); }); anda(cis, rotas, 0); anda(pir, piratas, rotas.length);
    parados.forEach(([x, z, a], i) => { M.compose(p.set(x, NIVEL_AGUA + 0.03 + Math.sin(s * 1.5 + i * 1.3) * 0.02, z), q.setFromEuler(e.set(Math.sin(s * 1.2 + i) * 0.015, a, 0)), um); bota(par); });
    for (const t of TP) { t.a.count = t.na; t.b.count = t.nb; t.a.instanceMatrix.needsUpdate = t.b.instanceMatrix.needsUpdate = true; } } };
}

// píer: 54 m de tábuas na beira, coberturas azuis em ponta e os cisnes amarrados em fila
export const PIER = { a: [359.8, -277], b: [413.2, -286], w: 5.2, atras: 3.6 };
export function criarPier() {
  const g = new THREE.Group(), { a, b, w, atras } = PIER, C = Math.hypot(b[0] - a[0], b[1] - a[1]), u = [(b[0] - a[0]) / C, (b[1] - a[1]) / C], n = [-u[1], u[0]], P = (s, t) => [a[0] + u[0] * s + n[0] * t, a[1] + u[1] * s + n[1] * t], gi = -Math.atan2(u[1], u[0]), VP = (s, y, t) => { const [x, z] = P(s, t); return V(x, y, z); };
  const poli = [P(-0.3, -atras), P(C + 0.3, -atras), P(C + 0.3, w), P(-0.3, w)], tab = [], pec = [], lona = [], N = 9, V0 = C / N, parados = [];
  for (let s = 0.15; s < C; s += 0.3) { const [x, z] = P(s, (w - atras) / 2); tab.push(caixa(0.285, 0.09, w + atras, [x, 0, z], Math.round(s / 0.3) % 4 ? 0xa57a50 : 0x8f6540, gi)); } const lat = P(C / 2, w); tab.push(caixa(C + 0.4, 0.34, 0.14, [lat[0], -0.17, lat[1]], 0x6d4a2c, gi));
  for (let i = 0; i <= N; i++) { for (const t of [0.35, w - 0.25]) pec.push(barra(VP(i * V0, -2.4, t), VP(i * V0, 2.75, t), 0.075, 0xf0f1ef, 0.075, 9)); pec.push(barra(VP(i * V0, 2.7, 0.35), VP(i * V0, 2.7, w - 0.25), 0.05, 0xf0f1ef, 0.05, 7)); }
  for (const t of [0.35, w - 0.25]) pec.push(barra(VP(0, 2.7, t), VP(C, 2.7, t), 0.05, 0xf0f1ef, 0.05, 7));
  for (let i = 0; i < N; i++) { const Q = [VP(i * V0 + 0.04, 2.72, 0.2), VP((i + 1) * V0 - 0.04, 2.72, 0.2), VP((i + 1) * V0 - 0.04, 2.72, w - 0.1), VP(i * V0 + 0.04, 2.72, w - 0.1)], t = VP((i + 0.5) * V0, 4.0, w / 2 + 0.05); for (let k = 0; k < 4; k++) { const p0 = Q[k], p1 = Q[(k + 1) % 4], m = malhaDe((x, y) => { const c = p0.clone().lerp(p1, x).lerp(t, y); c.y -= 0.28 * Math.sin(y * 3.14) + 0.10 * Math.sin(x * 3.14) * (1 - y); return c; }, 6, 6); lona.push(pinta(m, k % 2 ? 0x3558b0 : 0x3f66c4)); } }
  // guarda-corpo do lado da terra, com três passagens
  for (let s = 0; s < C - 0.1; s += V0 / 3) { const k = Math.round(s / (V0 / 3)); if (k % 9 === 4) continue; const e = Math.min(C, s + V0 / 3); pec.push(barra(VP(s, 0, -0.1), VP(s, 1.05, -0.1), 0.04, 0xf0f1ef), barra(VP(e, 0, -0.1), VP(e, 1.05, -0.1), 0.04, 0xf0f1ef), barra(VP(s, 1.03, -0.1), VP(e, 1.03, -0.1), 0.035, 0xf0f1ef), barra(VP(s, 0.55, -0.1), VP(e, 0.55, -0.1), 0.025, 0xf0f1ef)); }
  for (let i = 0; i < 17; i++) { if (i % 6 === 5) continue; const [x, z] = P(2.2 + i * 3.05, w + 1.95); parados.push([x, z, gi - Math.PI / 2 + Math.sin(i * 7.1) * 0.06]); }
  for (const s of [1, -1]) { const p = placa('PEDALINHOS', 4.4, 0.72, { fundo: '#2747a0', px: 192 }), [x, z] = P(V0 * 4.5, s > 0 ? 0.16 : 0.2); p.position.set(x, 2.98, z); p.rotation.y = gi + (s > 0 ? Math.PI : 0); g.add(p); }
  const mT = juntar(tab, vestir(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1 }), CAM.tabua, 1.4, { forca: 0.7 })), mL = juntar(lona, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.7, side: THREE.DoubleSide })); g.add(mT, juntar(pec, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.5 })), mL);
  return { g, poli, parados, P, C, saida: P(V0 * 4.5 + 1.5, w + 12), embarque: P(V0 * 4.5, w - 1.4), giro: Math.atan2(n[0], -n[1]) };
}
