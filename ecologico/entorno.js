// O que fica em volta do Skate Park. Mesmo quadro da pista (skatepark.js): metros, x ao longo da avenida, z para a avenida.
// MEDIDO nas fotos: cerca, caminho, bancos, postes, painéis solares, arquibancada comprida, ciclovia (foto de cima mais aberta); quadra, academia e arquibancada pequena (foto aérea recente).
// APROXIMADO: altura da avenida (2,5 m, pela altura da câmera do Street View), árvores, carros, aparelhos da academia, vagas.
import * as THREE from 'three';
import { V, pinta, caixa, barra, juntar } from '../taquaral/pecas.js';
import { COR } from './skatepark.js';

export const CORES = { grama: 0x5d6a42, asfalto: 0x55565a, trilha: 0x77716e, ciclo: 0x4a4a4d, vermelho: 0xb9524a, quadra: 0x3d93d6, linha: 0xeaf2fb, muro: 0x4aa5e2, verde: 0x2e6b46, pisoVerde: 0x4d9a62, amarelo: 0xe9b32c, terra: 0x9a6a4a, concreto: 0xb5b3aa, painel: 0x26324c };
const rect = (x0, z0, x1, z1) => ({ x0, z0, x1, z1 });
// superfície de foto de cada cor (vivo.js): grama, asfalto, concreto ou terra; o resto é liso
const SUPERFICIE = new Map(); const marca = (g, cor) => { g.userData.m = SUPERFICIE.get(cor) || 'liso'; return g; };
const cax = (r, h, cor, y0 = 0) => marca(caixa(r.x1 - r.x0, h - y0, r.z1 - r.z0, [(r.x0 + r.x1) / 2, (y0 + h) / 2, (r.z0 + r.z1) / 2], cor), cor);
const rnd = (i, k = 0) => { const v = Math.sin((i + 1) * 127.1 + k * 311.7) * 43758.5453; return v - Math.floor(v); };

export const CERCA = [[-3.1, 5.0], [16.5, 5.6], [43.1, 7.7], [68.2, 8.9], [67.8, 49.5], [-2.8, 49.7]];
export const ARQUIB = rect(12.2, 55.55, 55.9, 60.95), QUADRA = rect(-30.8, 34.4, -12.3, 47.0), ACADEMIA = rect(-10.9, 38.2, -3.4, 47.8), ARQUIB_PEQ = rect(-24.5, 52.3, -15.7, 55.4), SOLAR = rect(75.9, 16.6, 89.7, 39.3);
export const ALTO_AV = 2.5;
// a ciclovia e a avenida fazem uma curva leve: z da borda em função de x
export const curvaAv = (x) => 62.65 + 0.00068 * (x - 31.5) ** 2;
// altura do terreno: plano na pista, sobe do caminho até a avenida
export const solo = (x, z) => { const a = 55.2, b = curvaAv(x) - 0.4, t = Math.max(0, Math.min(1, (z - a) / (b - a))); return ALTO_AV * t * t * (3 - 2 * t); };

const fita = (pts, larg, y, cor) => { const P = [], n = pts.map((p, i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], d = Math.hypot(b[0] - a[0], b[1] - a[1]); return [-(b[1] - a[1]) / d * larg / 2, (b[0] - a[0]) / d * larg / 2]; }); for (let i = 1; i < pts.length; i++) { const q = (k, s) => [pts[k][0] + s * n[k][0], y, pts[k][1] + s * n[k][1]]; P.push(q(i - 1, 1), q(i, 1), q(i, -1), q(i - 1, 1), q(i, -1), q(i - 1, -1)); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P.flat(), 3)); g.computeVertexNormals(); return marca(pinta(g, cor), cor); };
const faixaAv = (d, larg, y, cor, x0 = -250, x1 = 310) => { const p = []; for (let x = x0; x <= x1 + 0.01; x += Math.min(4, x1 - x0)) p.push([x, curvaAv(x) + d]); return fita(p, larg, y, cor); };
const suave = (pts, n = 40) => new THREE.CatmullRomCurve3(pts.map(([x, z]) => V(x, 0, z))).getPoints(n).map((p) => [p.x, p.z]);
export const CAMINHO = suave([[-90, 49.2], [-32.3, 48.6], [-10, 50.6], [17.3, 52.6], [55, 53.0], [93.7, 53.8], [150, 56]]), CORREGO = suave([[-90, -22], [-40, -14], [5, -8.5], [37, -5], [65, -2.7], [99, 2.4], [150, 12]]);
const linha = (pts, y, r, cor, L) => { for (let i = 1; i < pts.length; i++) L.push(barra(V(pts[i - 1][0], y, pts[i - 1][1]), V(pts[i][0], y, pts[i][1]), r, cor)); };
const alambrado = (pts, h, passo, cor, L, malha, cm) => { for (let i = 1; i < pts.length; i++) { const [a, b] = [pts[i - 1], pts[i]], d = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.round(d / passo); for (let k = 0; k <= n; k++) { const x = a[0] + (b[0] - a[0]) * k / n, z = a[1] + (b[1] - a[1]) * k / n; L.push(barra(V(x, 0, z), V(x, h, z), 0.035, cor)); } linha([a, b], h, 0.025, cor, L); const g = new THREE.PlaneGeometry(d, h); g.rotateY(-Math.atan2(b[1] - a[1], b[0] - a[0])); g.translate((a[0] + b[0]) / 2, h / 2, (a[1] + b[1]) / 2); const uv = g.attributes.uv; for (let k = 0; k < uv.count; k++) uv.setXY(k, uv.getX(k) * d / 1, uv.getY(k) * h / 1); malha.push([g, cm]); } };
function telaDe(cor, fechada) { const c = document.createElement('canvas'); c.width = c.height = 128; const k = c.getContext('2d'); k.strokeStyle = cor; k.lineWidth = fechada ? 3 : 4; for (let i = 0; i <= 128; i += fechada ? 8 : 16) { k.beginPath(); k.moveTo(i, 0); k.lineTo(i, 128); k.stroke(); } for (let i = 0; i <= 128; i += 32) { k.beginPath(); k.moveTo(0, i); k.lineTo(128, i); k.stroke(); } const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; t.colorSpace = THREE.SRGBColorSpace; return new THREE.MeshStandardMaterial({ map: t, transparent: true, side: THREE.DoubleSide, roughness: 0.9, depthWrite: false }); }
function poste(L, x, z, alt, y0 = 0, cor = 0xc9ced2) { L.push(barra(V(x, y0, z), V(x, y0 + alt, z), 0.11, cor, 0.06, 8), barra(V(x - 0.8, y0 + alt + 0.25, z), V(x + 0.8, y0 + alt + 0.25, z), 0.035, cor), barra(V(x, y0 + alt - 0.35, z), V(x - 0.8, y0 + alt + 0.25, z), 0.03, cor), barra(V(x, y0 + alt - 0.35, z), V(x + 0.8, y0 + alt + 0.25, z), 0.03, cor)); for (const k of [-0.8, 0, 0.8]) L.push(caixa(0.5, 0.34, 0.12, [x + k, y0 + alt + 0.42, z], 0xf0f2f3)); }

// bancos do jardim: [x, z, giro]
export const BANCOS = [[7.6, 6.4, 0], [10.2, 6.4, 0], [12.7, 6.5, 0], [27.6, 11.2, 0], [30.4, 10.9, 0], [34.3, 10.9, 0], [38.4, 10.8, 0], [46.6, 12.4, 0.35], [50.6, 13.8, 0.25], [54.2, 14.2, 0.05], [59.8, 14.2, 0]];
// carros: [x, z, modelo] (aprox.)
export const VAGAS = [[-15, 11.3, 0], [-15, 18.8, 2], [-15, 26.3, 1], [-30.7, 13.8, 3], [-30.7, 16.3, 1], [-30.7, 23.8, 0], [-30.7, 28.8, 4]];
for (const [m, L] of Object.entries({ grama: [CORES.grama], asfalto: [CORES.asfalto, CORES.trilha, CORES.ciclo], concreto: [CORES.concreto, COR.caminho, 0xaaa79d, 0x5db0dc, CORES.muro, CORES.quadra, CORES.pisoVerde, 0x4c97dc], terra: [CORES.terra] })) for (const c of L) SUPERFICIE.set(c, m);

// `mats` = superfícies de foto; `sai.pecas` recebe tudo que não é grama, para a imagem de onde a grama nasce
export function criarEntorno(mats, sai = {}) {
  const g = new THREE.Group(), L = [], telas = [];
  // ── terreno: gramado plano que sobe até a avenida
  { const P = [], cor = [], c = new THREE.Color(), nx = 80, nz = 44, X = (i) => -250 + i * 7, Z = (i, j) => (j < 16 ? 47.3 + j * 0.5 : 55.3 + (curvaAv(X(i)) - 55.3) * (j - 16) / 28); const p = (i, j) => [X(i), solo(X(i), Z(i, j)) - 0.02, Z(i, j)]; for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) P.push(p(i, j), p(i, j + 1), p(i + 1, j + 1), p(i, j), p(i + 1, j + 1), p(i + 1, j)); const t = new THREE.BufferGeometry(); t.setAttribute('position', new THREE.Float32BufferAttribute(P.flat(), 3)); t.computeVertexNormals(); L.push(marca(pinta(t, CORES.grama), CORES.grama)); }
  // ── caminho de asfalto ao longo da cerca, ciclovia (beiras vermelhas, tracejado amarelo), canteiro e avenida
  L.push(fita(CAMINHO, 3.4, 0.03, CORES.trilha));
  const y = ALTO_AV; L.push(faixaAv(1.95, 5.0, y - 0.01, CORES.concreto), faixaAv(1.95, 3.9, y + 0.02, CORES.ciclo), faixaAv(0.12, 0.25, y + 0.03, CORES.vermelho), faixaAv(3.78, 0.25, y + 0.03, CORES.vermelho)); for (let x = -88; x < 148; x += 3.2) L.push(faixaAv(1.95, 0.12, y + 0.035, 0xe6b63a, x, x + 1.5));
  L.push(faixaAv(5.1, 1.4, y + 0.05, CORES.grama), faixaAv(11, 10.4, y, CORES.asfalto), faixaAv(6.2, 0.15, y + 0.015, 0xe9e9e6)); for (let x = -88; x < 148; x += 7) L.push(faixaAv(9.4, 0.12, y + 0.015, 0xe9e9e6, x, x + 3)); L.push(faixaAv(18, 3.6, y + 0.05, CORES.grama), faixaAv(26, 12.4, y, CORES.asfalto), faixaAv(60, 56, y - 0.02, CORES.concreto));
  // ── arquibancada comprida: encostada no barranco, degraus azuis que sobem para a avenida; mureta azul e corrimão branco do lado da pista; escada no meio
  { const a = ARQUIB, r = (z0, z1) => rect(a.x0, z0, a.x1, z1); L.push(cax(r(a.z0, a.z0 + 2.0), 1.0, CORES.concreto, -0.2)); const n = 3; for (let i = 0; i < n; i++) L.push(cax(r(a.z0 + 2.0 + i * 0.75, a.z0 + 2.75 + i * 0.75), 1.4 + i * 0.4, 0x5db0dc, -0.2)); L.push(cax(r(a.z0 + 4.25, a.z1), 2.42, CORES.concreto, -0.2));
    L.push(cax(rect(a.x0, a.z0 - 0.12, a.x1, a.z0), 1.02, CORES.muro, -0.2)); for (const x of [a.x0 - 0.3, a.x1]) { const pts = [[a.z0 - 0.1, 1.15], [a.z0 + 2, 1.3], [a.z0 + 4.3, 2.55], [a.z1, 2.55]]; for (let i = 1; i < pts.length; i++) { const [z0, h0] = pts[i - 1], [z1, h1] = pts[i], s = new THREE.Shape([new THREE.Vector2(-z0, -0.2), new THREE.Vector2(-z1, -0.2), new THREE.Vector2(-z1, h1), new THREE.Vector2(-z0, h0)]), e = new THREE.ExtrudeGeometry(s, { depth: 0.3, bevelEnabled: false }); e.rotateY(Math.PI / 2); e.translate(x, 0, 0); L.push(pinta(e, CORES.muro)); } }
    for (const [x0, x1] of [[a.x0, 31.5], [35.4, a.x1]]) { for (const h of [1.5, 1.95]) linha([[x0, a.z0], [x1, a.z0]], h, 0.03, 0xf1f3f2, L); for (let x = x0; x <= x1; x += 2.5) L.push(barra(V(x, 1, a.z0), V(x, 1.95, a.z0), 0.03, 0xf1f3f2)); }
    // acesso: patamar que avança para o caminho, rampa para oeste e degraus para leste
    L.push(cax(rect(31.2, 54.5, 35.4, a.z0), 1.0, CORES.concreto, -0.2)); for (let i = 0; i < 4; i++) L.push(cax(rect(35.4 + i * 0.35, 54.5, 35.75 + i * 0.35, a.z0), 0.8 - i * 0.2, CORES.concreto, -0.2)); { const s = new THREE.Shape([new THREE.Vector2(23.3, 0), new THREE.Vector2(31.2, 0), new THREE.Vector2(31.2, 1)]), e = new THREE.ExtrudeGeometry(s, { depth: 1.0, bevelEnabled: false }); e.translate(0, 0, 54.5); L.push(pinta(e, CORES.concreto)); }
    L.push(barra(V(23.3, 0.95, 54.55), V(31.2, 1.95, 54.55), 0.03, 0xf1f3f2), barra(V(31.2, 1.95, 54.55), V(35.4, 1.95, 54.55), 0.03, 0xf1f3f2), barra(V(35.4, 1.95, 54.55), V(36.9, 1.1, 54.55), 0.03, 0xf1f3f2)); for (const [x, h] of [[23.3, 0], [27.2, 0.5], [31.2, 1], [35.4, 1], [36.9, 0.15]]) L.push(barra(V(x, h, 54.55), V(x, h + 0.95, 54.55), 0.03, 0xf1f3f2)); }
  // ── arquibancada pequena da quadra (azul, encostada no barranco, corrimão no alto)
  { const a = ARQUIB_PEQ; for (let i = 0; i < 4; i++) { const p = (a.z1 - a.z0) / 4; L.push(cax(rect(a.x0, a.z0 + i * p, a.x1, a.z0 + (i + 1) * p), 0.45 * (i + 1), i % 2 ? 0x45a4e4 : 0x2f93da, -0.2)); } L.push(cax(rect(a.x0, a.z1, a.x1, a.z1 + 0.2), 1.95, CORES.muro, -0.2)); for (const h of [2.4, 2.85]) L.push(barra(V(a.x0, h, a.z1 + 0.1), V(a.x1, h, a.z1 + 0.1), 0.03, 0xaeb6bb)); for (let i = 0; i <= 4; i++) { const x = a.x0 + (a.x1 - a.x0) * i / 4; L.push(barra(V(x, 1.9, a.z1 + 0.1), V(x, 2.85, a.z1 + 0.1), 0.03, 0xaeb6bb)); } }
  // ── cerca branca em volta da pista
  alambrado([...CERCA, CERCA[0]], 2.0, 2.5, 0xf1f3f2, L, telas, 'b');
  // ── jardim ao norte: caminho de concreto, terra vermelha, bancos
  L.push(fita(suave([[-1.2, 29], [-1.2, 12], [-0.4, 7.6], [6, 7.2], [15, 7.7], [20, 8.5], [24.6, 11.6], [32, 12.3], [42, 12.2], [48, 14.2], [52, 15.4], [60, 15.6], [67.2, 15.6]], 90), 1.9, 0.02, COR.caminho));
  L.push(cax(rect(-2.9, 11, 1.5, 47), 0.015, 0xaaa79d), cax(rect(31, 13.6, 48, 17.35), 0.015, CORES.terra), cax(rect(48, 16.6, 66.5, 17.35), 0.012, CORES.terra));
  for (const [x, z, a] of BANCOS) { const c = Math.cos(a), s = Math.sin(a), q = (dx, dz) => [x + dx * c + dz * s, z - dx * s + dz * c]; const [bx, bz] = q(0, -0.25); L.push(caixa(1.7, 0.09, 0.45, [x, 0.45, z], 0xa9ada0, a), caixa(1.7, 0.42, 0.07, [bx, 0.72, bz], 0xa9ada0, a)); for (const k of [-0.6, 0.6]) { const [px, pz] = q(k, 0); L.push(caixa(0.1, 0.42, 0.4, [px, 0.21, pz], 0x9a9d92, a)); } }
  // ── casinha baixa encostada na rampa oeste (telhado claro ondulado), piso verde, academia azul, quadra
  L.push(cax(rect(-0.55, 29.8, 1.5, 47), 2.05, 0x3b7fc0), cax(rect(-0.62, 33, -0.55, 45), 1.7, 0x2c5f99, 0.2)); for (let i = 0; i < 58; i++) { const z = 29.75 + i * 0.3; const s = caixa(2.45, 0.05, 0.16, [0.35, 2.2, z], 0xe4e8ea); L.push(s); } L.push(caixa(2.45, 0.04, 17.4, [0.35, 2.15, 38.4], 0xd4dadd));
  L.push(cax(rect(-11, 27.6, -3.3, 38.2), 0.03, CORES.pisoVerde), cax(rect(-12.4, 33, -3.3, 48.2), 0.02, CORES.concreto), cax(ACADEMIA, 0.04, 0x4c97dc));
  for (let i = 0; i < 7; i++) { const x = ACADEMIA.x0 + 1.3 + (i % 3) * 2.4, z = ACADEMIA.z0 + 1.6 + Math.floor(i / 3) * 3.0, c = i % 2 ? CORES.amarelo : 0x2f5f9e; L.push(barra(V(x, 0, z), V(x, 1.7, z), 0.05, c), barra(V(x - 0.5, 1.5, z), V(x + 0.5, 1.5, z), 0.04, c), barra(V(x - 0.4, 0.45, z - 0.5), V(x - 0.4, 0.45, z + 0.5), 0.05, CORES.amarelo), barra(V(x + 0.4, 0.45, z - 0.5), V(x + 0.4, 0.45, z + 0.5), 0.05, CORES.amarelo), caixa(0.9, 0.08, 0.3, [x, 0.5, z], CORES.amarelo)); }
  { const q = QUADRA, cz = (q.z0 + q.z1) / 2; L.push(cax(rect(q.x0 - 0.2, q.z0 - 0.3, q.x1 + 0.3, q.z1 + 1.9), 0.02, CORES.concreto), cax(q, 0.045, CORES.quadra)); const ln = (r) => L.push(cax(r, 0.055, CORES.linha)); const e = 0.08, a = rect(q.x0 + 1, q.z0 + 1, q.x1 - 1, q.z1 - 1); ln(rect(a.x0, a.z0, a.x1, a.z0 + e)); ln(rect(a.x0, a.z1 - e, a.x1, a.z1)); ln(rect(a.x0, a.z0, a.x0 + e, a.z1)); ln(rect(a.x1 - e, a.z0, a.x1, a.z1));
    // meia quadra: tabela do lado norte, linha de 3 em arco
    const cx = (q.x0 + q.x1) / 2, arco = []; for (let i = 0; i <= 28; i++) { const t = i / 28 * Math.PI; arco.push([cx - Math.cos(t) * 6.6, q.z0 + 2.2 + Math.sin(t) * 6.6]); } L.push(fita(arco, 0.08, 0.056, CORES.linha)); for (const x of [cx - 2.4, cx + 2.4]) ln(rect(x, a.z0, x + e, a.z0 + 5.6)); ln(rect(cx - 2.4, a.z0 + 5.6, cx + 2.4 + e, a.z0 + 5.6 + e));
    L.push(barra(V(cx, 0, q.z0 + 0.4), V(cx, 3.3, q.z0 + 0.4), 0.09, 0xeceff0), barra(V(cx, 3.2, q.z0 + 0.4), V(cx, 3.4, q.z0 + 1.7), 0.06, 0xeceff0), caixa(1.8, 1.05, 0.05, [cx, 3.45, q.z0 + 1.75], 0xf4f6f7)); const aro = new THREE.TorusGeometry(0.23, 0.02, 5, 16); aro.rotateX(Math.PI / 2); aro.translate(cx, 3.05, q.z0 + 2.05); L.push(pinta(aro, 0xd9592b));
    alambrado([[q.x1, q.z1], [q.x1, q.z0], [q.x0, q.z0], [q.x0, q.z1], [q.x1, q.z1]], 3.2, 3.0, CORES.verde, L, telas, 'v'); }
  // ── estacionamento ao norte da quadra (aprox.)
  L.push(cax(rect(-42, 8, -12.4, 33.6), 0.02, CORES.trilha)); for (let i = 0; i < 9; i++) { const z = 10 + i * 2.5; L.push(cax(rect(-17.4, z, -12.6, z + 0.1), 0.03, 0xe8e8e4), cax(rect(-33, z, -28.4, z + 0.1), 0.03, 0xe8e8e4)); }
  // ── painéis solares: 4 fileiras dentro da cerca verde
  for (let i = 0; i < 4; i++) { const x = 78.5 + i * 2.52, e = new THREE.BoxGeometry(1.75, 0.05, 17); e.rotateZ(0.2); e.translate(x, 0.95, 28.5); L.push(pinta(e, CORES.painel)); for (let k = 0; k <= 16; k++) { const b = new THREE.BoxGeometry(1.75, 0.01, 0.03); b.rotateZ(0.2); b.translate(x, 0.985, 20.05 + k * 1.06); L.push(pinta(b, 0xb9c3cf)); } for (const z of [21, 28.5, 36]) L.push(barra(V(x, 0, z), V(x, 0.95, z), 0.05, 0x9aa0a5)); }
  { const s = SOLAR; alambrado([[s.x0, s.z0], [s.x1, s.z0], [s.x1, s.z1], [s.x0, s.z1], [s.x0, s.z0]], 2.2, 2.8, CORES.verde, L, telas, 'v'); }
  // ── postes: três refletores no jardim e junto da cerca do sul; postes da avenida
  for (const [x, z] of [[10.0, 8.7], [21.2, 15.0], [41.7, 14.4], [61.3, 14.4], [9.6, 49.9], [35.7, 50.0], [60.1, 50.0], [-22, 23.8]]) poste(L, x, z, 11.2);
  for (const x of [-20, 31.8, 62, 92]) poste(L, x, curvaAv(x) - 0.9, 9, ALTO_AV);
  // ── trilha do outro lado (perto do córrego) e o córrego
  L.push(fita(CORREGO, 3.0, 0.02, CORES.trilha)); L.push(fita(suave([[-90, -48], [-30, -36], [20, -30], [60, -27], [100, -22], [150, -14]]), 13, 0.02, 0x4a6157));
  const por = {}; for (const q of L) (por[q.userData.m || 'liso'] ||= []).push(q); sai.pecas = L.filter((q) => q.userData.m !== 'grama');
  for (const [m, l] of Object.entries(por)) g.add(juntar(l.map((q) => (q.index ? q.toNonIndexed() : q)), mats[m]));
  const redes = { b: telaDe('rgba(243,245,244,1)', true), v: telaDe('rgba(38,82,58,1)', false) }; for (const [geo, k] of telas) g.add(new THREE.Mesh(geo, redes[k]));
  return g;
}

// árvores: [x, z, raio da copa, altura] em metros, lidos nas fotos (tamanhos aproximados)
export const ARVORES = [
  [31.3, 12.6, 3.0, 6.5], [37.9, 10.6, 1.9, 5], [43.5, 11.2, 1.4, 4.2], [51.5, 10, 2.0, 5], [55, 12.2, 2.2, 5], [63.5, 11.4, 2.0, 4.8], [70.2, 13.5, 2.2, 4.5], [70.3, 37, 3.2, 5], [72, 43.5, 2.6, 4.5],
  [-26, 5, 7, 10], [-13.8, 31.4, 5.2, 8.5], [-7.5, 14, 4.2, 8], [-9, 22, 4.4, 8], [-27, 30, 3.8, 6], [-33.5, 38, 3.4, 6], [-8.7, 56.2, 5.5, 8.5], [-4, 58.6, 3.4, 7], [-34, 57, 4.5, 7.5], [25.5, 61.7, 1.9, 6.6], [8.3, 48.2, 0.9, 2.6], [34.5, 48.2, 0.8, 2.4], [44, 61.7, 1.5, 4.4], [59, 60.4, 1.6, 4.4],
  [-20, -8, 5, 8], [0, -16, 5, 9], [30, -19, 6, 9], [58, -14, 6, 10], [84, -10, 5, 8], [110, 20, 6, 9], [104, 44, 6, 9], [-55, -4, 7, 10], [-60, 24, 6, 9], [-52, 50, 5, 8], [100, -8, 6, 9], [120, 0, 7, 10],
];

// horizonte (aproximado, não medido): faixa de copas e alguns prédios ao longe, para o parque não acabar numa linha reta de grama
export function criarHorizonte() {
  const W = 4096, H = 512, AL = 90, m = H / AL, c = document.createElement('canvas'); c.width = W; c.height = H; const k = c.getContext('2d'), R = (i, n) => rnd(i, n);
  // torres residenciais claras em grupos, como no Street View de abril de 2025 (lugar e desenho aproximados)
  for (let i = 0; i < 27; i++) { const x = ((i / 3 | 0) + 0.2 + (i % 3) * 0.2 + R(i, 1) * 0.12) / 9 * W, w = 58 + R(i, 2) * 62, h = (30 + R(i, 3) * 24) * m, t = 205 + R(i, 4) * 24; k.fillStyle = `rgb(${t},${t - 3},${t - 12})`; k.fillRect(x, H - h, w, h); k.fillRect(x + w * 0.35, H - h - 14, w * 0.3, 14); k.fillStyle = `rgb(${t - 26},${t - 24},${t - 26})`; k.fillRect(x + w * 0.72, H - h, w * 0.28, h); k.fillStyle = 'rgba(96,112,134,.5)'; for (let y = H - h + 9; y < H - 60; y += 16) for (let u = 6; u < w - 9; u += 14) k.fillRect(x + u, y, 8, 8); }
  k.globalCompositeOperation = 'source-atop'; k.fillStyle = 'rgba(206,220,232,.34)'; k.fillRect(0, 0, W, H); k.globalCompositeOperation = 'source-over'; // névoa da distância
  for (const [n, base, alto, cor] of [[230, 96, 22, [134, 152, 124]], [320, 58, 22, [104, 128, 86]], [420, 26, 20, [82, 108, 62]]]) for (let i = 0; i < n; i++) { const x = (i + R(i, n)) / n * W, r = 14 + R(i, n + 1) * alto, y = H - base - R(i, n + 2) * 16, t = 0.9 + R(i, n + 3) * 0.2; k.fillStyle = `rgb(${cor.map((v) => v * t | 0)})`; for (const d of [0, -W, W]) { k.beginPath(); k.ellipse(x + d, y, r * 1.1, r, 0, 0, 7); k.fill(); k.fillRect(x + d - r * 1.05, y, r * 2.1, H - y); } }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.RepeatWrapping; t.repeat.x = 2; t.anisotropy = 4; const q = new THREE.Mesh(new THREE.CylinderGeometry(300, 300, AL, 72, 1, true).translate(33, AL / 2 - 2, 30), new THREE.MeshBasicMaterial({ map: t, side: THREE.BackSide, alphaTest: 0.5, fog: false, toneMapped: false })); q.name = 'horizonte'; return q;
}
