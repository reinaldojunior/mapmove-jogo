// Árvores do parque: seis formas (duas tipuanas de copa em guarda-chuva, sibipiruna alta, mangueira fechada, florida e jerivá), cada uma em três
// níveis de detalhe. Tudo é escolhido árvore por árvore a cada poucos metros: uma malha por forma e nível, só com o que está à vista.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { folhagem, textura } from '../cenario-50m/materiais.js';
import { V } from './pecas.js';
import { noPoligono } from './mundo.js';

const acaso = (x, z) => { const v = Math.sin(x * 12.9898 + z * 78.233) * 43758.5453; return v - Math.floor(v); };
const sorteio = (s) => () => (s = (s * 16807) % 2147483647) / 2147483647;
const ruido = (x, z) => { const i = Math.floor(x), j = Math.floor(z), f = x - i, g = z - j, u = f * f * (3 - 2 * f), v = g * g * (3 - 2 * g), m = (a, b, t) => a + (b - a) * t; return m(m(acaso(i, j), acaso(i + 1, j), u), m(acaso(i, j + 1), acaso(i + 1, j + 1), u), v); };
const UP = V(0, 1, 0);

// prancha de folhas: a foto do atlas (Poly Haven, CC0) mais três desenhos nossos no canto vazio: flores, folha de palmeira e um quadradinho cheio para o tronco de longe
const UVF = { fina: [0.01, 0.01, 0.48, 0.48], flor: [0.503, 0.503, 0.246, 0.246], palma: [0.502, 0.753, 0.496, 0.121], cheio: [0.52, 0.94, 0.01, 0.01] };
async function prancha() {
  const base = (await textura('/cenario-50m/verde.webp')).image, c = document.createElement('canvas'); c.width = c.height = 1024; const x = c.getContext('2d'), R = sorteio(77); x.drawImage(base, 0, 0, 1024, 1024); x.clearRect(512, 512, 512, 512);
  { x.save(); x.beginPath(); x.rect(514, 514, 252, 252); x.clip(); const flor = (cx, cy, s, l) => { x.save(); x.translate(cx, cy); x.rotate(R() * 6.3); for (let k = 0; k < 5; k++) { x.rotate(1.2566); x.fillStyle = `hsl(0 0% ${l - (k % 2) * 9}%)`; x.beginPath(); x.ellipse(s * 0.62, 0, s * 0.7, s * 0.42, 0, 0, 7); x.fill(); } x.fillStyle = `hsl(0 0% ${l - 38}%)`; x.beginPath(); x.arc(0, 0, s * 0.22, 0, 7); x.fill(); x.restore(); };
    for (let i = 0; i < 26; i++) { const a = i * 2.39996, d = 100 * Math.sqrt((i + 0.3) / 26), px = 640 + Math.cos(a) * d, py = 640 + Math.sin(a) * d, r = 13 + R() * 9; x.strokeStyle = '#5b4a3c'; x.lineWidth = 1.6; x.beginPath(); x.moveTo(640, 640); x.lineTo(px, py); x.stroke(); for (let k = 0; k < 13; k++) { const b = k * 2.4, e = r * Math.sqrt((13 - k) / 13); flor(px + Math.cos(b) * e, py + Math.sin(b) * e, 6 + R() * 3.5, 50 + (13 - k < 5 ? 34 : k * 2.6) + R() * 12); } } x.restore(); }
  for (let i = 0; i < 64; i++) { const t = i / 63, px = 518 + t * 490, w = 56 * Math.sin(Math.PI * Math.min(1, (t * 58 + 8) / 68)) ** 0.6; for (const s of [-1, 1]) { x.fillStyle = `rgb(${66 + (i * 37) % 44},${108 + (i * 53) % 46},${34 + (i * 29) % 22})`; x.beginPath(); x.moveTo(px - 3, 833); x.quadraticCurveTo(px + 13, 833 + s * w * 0.55, px + 24, 833 + s * w); x.quadraticCurveTo(px + 20, 833 + s * w * 0.45, px + 4, 833); x.fill(); } } x.fillStyle = '#93a052'; x.fillRect(516, 831, 494, 4);
  x.fillStyle = '#fff'; x.fillRect(516, 940, 60, 60);
  const t = new THREE.CanvasTexture(c); t.flipY = false; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}

function construir() { // junta quadriláteros com normal e cor próprias
  const p = [], n = [], u = [], c = []; const quad = (q, N, uv, cor) => { for (const i of [0, 1, 2, 0, 2, 3]) { p.push(q[i].x, q[i].y, q[i].z); const m = Array.isArray(N) ? N[i] : N; n.push(m.x, m.y, m.z); u.push(...uv[i]); const k = Array.isArray(cor[0]) ? cor[i] : cor; c.push(...k); } };
  return { quad, geo() { const g = new THREE.BufferGeometry(); for (const [k, a, s] of [['position', p, 3], ['normal', n, 3], ['uv', u, 2], ['color', c, 3]]) g.setAttribute(k, new THREE.Float32BufferAttribute(a, s)); return g; } };
}
const cantos = ([u, v, l, a]) => [[u, v + a], [u + l, v + a], [u + l, v], [u, v]], CHEIO = Array(4).fill(UVF.cheio.slice(0, 2)), CASCA = [0.105, 0.08, 0.056];

// galho em tubo por uma linha de pontos; `lados` 0 = nem desenha
function tubo(M, pts, r0, r1, lados, cor = CASCA, raiz = 1) {
  const n = pts.length - 1, anel = pts.map((p, i) => { const d = pts[Math.min(n, i + 1)].clone().sub(pts[Math.max(0, i - 1)]).normalize(), a = d.clone().cross(V(0.31, 0.1, 1)).normalize(), b = d.clone().cross(a), r = r0 + (r1 - r0) * i / n; return Array.from({ length: lados }, (_, k) => { const t = k / lados * 6.28318, N = a.clone().multiplyScalar(Math.cos(t)).addScaledVector(b, Math.sin(t)); return [p.clone().addScaledVector(N, r * (i ? (i === 1 ? 1 + (raiz - 1) * 0.5 : 1) : raiz)), N]; }); });
  for (let i = 0; i < n; i++) for (let k = 0; k < lados; k++) { const j = (k + 1) % lados, q = [anel[i][j], anel[i][k], anel[i + 1][k], anel[i + 1][j]]; M.quad(q.map((a) => a[0]), q.map((a) => a[1]), CHEIO, cor); }
}
const curva = (a, b, barriga, n, R) => { const m = a.clone().lerp(b, 0.5).add(barriga), L = []; for (let i = 0; i <= n; i++) { const t = i / n; L.push(a.clone().multiplyScalar((1 - t) ** 2).addScaledVector(m, 2 * t * (1 - t)).addScaledVector(b, t * t).add(V(R() - 0.5, 0, R() - 0.5).multiplyScalar(i && i < n ? 0.09 : 0))); } return L; };

// formas em "unidade de árvore": copa com ~3,2 de raio; a altura e o raio reais vêm da planta
const FORMAS = {
  tipuana: { troncos: 3, abre: 0.34, garfo: 2.3, bolas: 19, raio: 2.6, meio: 5.0, sobe: 1.5, bola: [1.15, 0.5], folha: 'fina', tom: [0.8, 1.0, 0.95], gross: 0.17 },
  tipuana2: { troncos: 2, abre: 0.42, garfo: 1.7, bolas: 21, raio: 2.7, meio: 4.6, sobe: 2.0, bola: [1.1, 0.52], folha: 'fina', tom: [0.9, 1.02, 0.85], gross: 0.19 },
  alta: { troncos: 1, abre: 0.1, garfo: 2.9, bolas: 17, raio: 1.95, meio: 4.9, sobe: 2.9, bola: [1.05, 0.72], folha: 'fina', tom: [0.66, 0.9, 0.9], gross: 0.24 },
  mangueira: { troncos: 1, abre: 0.08, garfo: 1.9, bolas: 15, raio: 2.1, meio: 3.9, sobe: 2.1, bola: [1.45, 1.1], folha: 'fina', tom: [0.56, 0.8, 0.8], gross: 0.27 },
  florida: { troncos: 2, abre: 0.2, garfo: 1.9, bolas: 17, raio: 2.3, meio: 4.7, sobe: 1.7, bola: [0.98, 0.6], folha: 'flor', tom: [1, 1, 1], gross: 0.15 } };

function arvore(F, semente, folhas, tam, lados, galhos = true) { // devolve [copa, tronco]
  const R = sorteio(semente), C = construir(), T = construir(), bolas = [], pontas = [];
  for (let i = 0; i < F.troncos; i++) { const a = i / F.troncos * 6.283 + R() * 0.9, base = V(Math.cos(a), 0, Math.sin(a)).multiplyScalar(F.troncos > 1 ? 0.2 : 0), alto = F.garfo * (0.92 + R() * 0.3), topo = V(Math.cos(a) * (F.abre * 1.5 + 0.12), alto, Math.sin(a) * (F.abre * 1.5 + 0.12)); if (lados) tubo(T, curva(base.setY(-0.5), topo, V((R() - 0.5) * 0.3, 0, (R() - 0.5) * 0.3), lados > 4 ? 6 : 2, R), F.gross * (F.troncos > 1 ? 0.92 : 1.25), F.gross * 0.66, lados, CASCA, 1.7); pontas.push([topo, a]); }
  for (let i = 0; i < F.bolas; i++) { const t = i / (F.bolas - 1), a = i * 2.39996 + R() * 0.5, d = F.raio * Math.sqrt(t) * (0.9 + R() * 0.2), o = V(Math.cos(a) * d, F.meio + F.sobe * (1 - t * t) * (0.75 + R() * 0.4) + (R() - 0.5) * 0.9, Math.sin(a) * d), r = F.bola[0] * (0.68 + R() * 0.62) * (1.08 - 0.22 * t); bolas.push([o, r, r * F.bola[1] / F.bola[0]]);
  }
  // galhos em dois andares: do garfo saem poucos galhos grossos, e cada um se divide para os tufos do lado dele
  if (lados && galhos) { const LG = F.troncos === 1 ? 4 : 5, ramos = Array.from({ length: LG }, () => []); for (const b of bolas) ramos[Math.floor((Math.atan2(b[0].z, b[0].x) / 6.28318 + 1) * LG) % LG].push(b);
    for (const L of ramos) { if (!L.length) continue; const c = L.reduce((m, b) => m.add(b[0]), V(0, 0, 0)).divideScalar(L.length), p = pontas.reduce((m, q) => (q[0].distanceTo(c) < m.distanceTo(c) ? q[0] : m), pontas[0][0]).clone().add(V(0, -0.3, 0)), no = p.clone().lerp(c, 0.52).add(V((R() - 0.5) * 0.3, -0.12, (R() - 0.5) * 0.3)), n = lados > 4 ? 5 : 2;
      tubo(T, curva(p, no, V(c.x * 0.1, -0.1, c.z * 0.1), n, R), F.gross * 0.6, F.gross * 0.34, lados > 4 ? 6 : 3); L.forEach((b, k) => { if (lados < 5 && k > 1) return; tubo(T, curva(no.clone().lerp(p, 0.08), b[0].clone().add(V(0, -b[2] * 0.2, 0)), V((R() - 0.5) * 0.4, -0.1 - R() * 0.2, (R() - 0.5) * 0.4), lados > 4 ? 4 : 2, R), F.gross * 0.27, 0.022, lados > 4 ? 4 : 3); }); } }
  const alto = F.meio + F.sobe + F.bola[1], baixo = F.meio - F.bola[1] * 1.2, uv = cantos(UVF[F.folha]), centro = V(0, F.meio - 0.6, 0), flor = F.folha === 'flor';
  for (let i = 0; i < folhas; i++) { const [b, r, h] = bolas[i % bolas.length], y = 1 - 1.62 * ((i * 0.618034 + R() * 0.15) % 1), a = i * 2.39996 + R(), s = Math.sqrt(Math.max(0, 1 - y * y)), D = V(s * Math.cos(a), y, s * Math.sin(a)), fundo = i % 6 === 0 ? 0.45 : i % 7 === 1 ? 1.06 + R() * 0.22 : 0.7 + R() * 0.36, o = V(b.x + D.x * r * fundo, b.y + D.y * h * fundo, b.z + D.z * r * fundo);
    const N = D.clone().multiplyScalar(0.62).add(o.clone().sub(centro).normalize().multiplyScalar(0.5)).add(V(0, 0.18, 0)).normalize(), vira = D.clone().multiply(V(1, r / h, 1)).add(V(R() - 0.5, R() * 0.7 - 0.1, R() - 0.5)).normalize(), U = vira.clone().cross(Math.abs(vira.y) > 0.9 ? V(1, 0, 0) : UP).normalize(), W = U.clone().cross(vira), g = R() * 6.28, p = U.clone().multiplyScalar(Math.cos(g)).addScaledVector(W, Math.sin(g)), q = W.clone().multiplyScalar(Math.cos(g)).addScaledVector(U, -Math.sin(g)), e = tam * (0.78 + R() * 0.5);
    // sombra própria assada na cor: escuro por dentro e por baixo de cada tufo, claro no alto; o sol vem depois, da normal
    const Q = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([m, n]) => o.clone().addScaledVector(p, m * e).addScaledVector(q, n * e)), cor = Q.map((v) => { const t = Math.max(0, Math.min(1, (v.y - baixo) / (alto - baixo))), l = Math.max(0, Math.min(1, (v.y - b.y) / h * 0.5 + 0.5)), k = (0.34 + 0.4 * t + 0.42 * l) * (fundo < 0.6 ? 0.45 : 1) * (0.92 + R() * 0.16) * (flor ? 0.92 : 0.98); return [k * F.tom[0] * (0.88 + 0.16 * l), k * F.tom[1], k * F.tom[2] * (flor ? 1 : 0.8)]; });
    C.quad(Q, N, uv, cor); }
  return [C.geo(), T.geo()];
}
function jeriva(n) { // tronco liso e folhas plumosas em arco: as novas em pé, as velhas caídas
  const h = 7.4, [u0, v0, l, a] = UVF.palma, R = sorteio(5), C = construir(), T = construir(), nf = [26, 18, 11][n], seg = [6, 4, 2][n];
  tubo(T, curva(V(0, -0.5, 0), V(0.12, h, 0.05), V(0.16, 0, -0.1), [7, 3, 1][n], R), 0.2, 0.13, [9, 5, 3][n], n ? [0.17, 0.145, 0.115] : [0.3, 0.26, 0.2]); tubo(T, [V(0.12, h - 0.1, 0.05), V(0.12, h + 0.5, 0.05)], 0.17, 0.07, [7, 4, 3][n], [0.12, 0.2, 0.06]);
  for (let i = 0; i < nf; i++) { const g = i * 2.39996 + R() * 0.3, id = (i + 0.5) / nf, el = 1.35 - id * 1.55, L = 2.9 + R() * 0.5, d = V(Math.cos(g), 0, Math.sin(g)), s = V(-d.z, 0, d.x), P = [V(0.12, h + 0.3, 0.05)]; let ang = el; for (let k = 1; k <= seg; k++) { P.push(P[k - 1].clone().addScaledVector(d, Math.cos(ang) * L / seg).add(V(0, Math.sin(ang) * L / seg, 0))); ang -= (1.55 - id * 0.35) / seg * (0.5 + k / seg); }
    const tom = 1.0 - id * 0.42, w = [0.5, 0.52, 0.6][n]; for (let k = 0; k < seg; k++) for (const m of n < 2 ? [-1, 1] : [0]) { const t0 = k / seg, t1 = (k + 1) / seg, q = (p, o) => p.clone().addScaledVector(s, o * w).add(V(0, -Math.abs(o) * 0.24, 0)), N = V(d.x * 0.3, 0.85, d.z * 0.3).addScaledVector(s, m * 0.4).normalize(), cor = [t0, t1, t1, t0].map((t) => { const c = tom * (0.62 + 0.4 * t); return [c * (0.82 + id * 0.3), c, c * 0.72]; }), [A, B] = [P[k], P[k + 1]];
      if (m) C.quad([A, B, q(B, m), q(A, m)], N, [[u0 + t0 * l, v0 + a / 2], [u0 + t1 * l, v0 + a / 2], [u0 + t1 * l, v0 + a / 2 * (1 + m)], [u0 + t0 * l, v0 + a / 2 * (1 + m)]], cor); else C.quad([q(A, -1), q(B, -1), q(B, 1), q(A, 1)], N, [[u0 + t0 * l, v0], [u0 + t1 * l, v0], [u0 + t1 * l, v0 + a], [u0 + t0 * l, v0 + a]], cor); } }
  return [C.geo(), T.geo()];
}
function moita(n) { const F = { ...FORMAS.mangueira, folha: 'fina' }, g = arvore({ ...F, bolas: 5, raio: 1.5, meio: 0.9, sobe: 0.9, bola: [1.5, 1.3], tom: [0.5, 0.72, 0.6] }, 23, n, 1.15, 0)[0]; return g; }

const DIST = [[62, 170, 1500], [45, 115, 900], [22, 80, 600]], DET = [[520, 0.5, 230, 0.76, 60, 1.38], [330, 0.62, 130, 0.98, 46, 1.55], [240, 0.72, 100, 1.1, 36, 1.7]];
const NOMES = ['tipuana', 'tipuana2', 'alta', 'mangueira', 'florida', 'jeriva', 'moita'];

export async function criarArvores(P, uTempo, { nivel = 0, casca, longeDaLagoa = 70 } = {}) {
  const N = Math.min(2, nivel), D = DET[N], folha = await prancha(), mat = folhagem(folha, uTempo, 0.3), grupo = new THREE.Group(), copas = [], TIPO = NOMES.map(() => []); mat.alphaToCoverage = true;
  { const antes = mat.onBeforeCompile; mat.onBeforeCompile = (sh, rr) => { antes(sh, rr); sh.vertexShader = sh.vertexShader.replace('#include <color_vertex>', '#include <color_vertex>\n#ifdef USE_INSTANCING_COLOR\n if (uv.y > 0.9 && uv.x > 0.5) vColor.rgb = color.rgb;\n#endif'); sh.fragmentShader = sh.fragmentShader.replace('#include <lights_physical_fragment>', '#include <lights_physical_fragment>\n material.specularColor *= 0.2; material.specularF90 = 0.12; // folha não espelha o céu'); }; mat.customProgramCacheKey = () => 'folhagem-parque'; } // a cor da copa não tinge o tronco
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), p = V(0, 0, 0), e = V(0, 0, 0), c = new THREE.Color();
  const nova = (k, x, y, z, ex, ey, giro, cor, R, H) => TIPO[k].push({ x, y, z, R, H, m: Float32Array.from(m4.compose(p.set(x, y, z), q.setFromAxisAngle(UP, giro), e.set(ex, ey, ex)).elements), c: cor });
  for (const arv of P.D.arvores) { /* 4º número: forma escolhida à mão; .alto: altura medida (lugares de serviço), negativa = palmeira; .cor: cor da copa */ const [x, z, R, forma] = arv, H = arv.alto || 0, r = acaso(x, z), s = acaso(z, x), t = acaso(x + 3.1, z - 7.7), g = ruido(x * 0.021, z * 0.021), y = P.altura(x, z) - 0.05;
    // vizinhas costumam ser da mesma espécie; floridas e jerivás aparecem espalhadas, mais perto da água e dos caminhos
    let k = g < 0.3 ? 3 : g < 0.44 ? (t < 0.6 ? 2 : 3) : g > 0.72 ? 2 : r < 0.5 ? 0 : 1; if (t > 0.945) k = 5; else if (t > 0.885) k = 4; else if (t < 0.12) k = 2; if (k === 3 && R < 3.4) k = 0; if (k === 4 && P.semFlor?.some(([a, b, c, d]) => x > a && x < c && z > b && z < d)) k = 1; if (forma !== undefined) k = forma; else if (H < 0) k = 5; else if (H) k = H < 0.85 ? 0 : t < 0.62 ? 3 : r < 0.5 ? 0 : 1;
    if (k === 5) { const h = H ? -H : 1.15 + r * 0.5; nova(5, x, y, z, H ? R / 3.2 : 0.92 + s * 0.2, h, r * 6.28, [0.85 + s * 0.25, 0.92, 0.85], 3.2, 8.5 * h); copas.push({ x, z, r: 2.1, h: 7.3 * h }); continue; }
    const h = H ? H * (0.94 + r * 0.12) : [1.72, 1.66, 2.05, 1.5, 1.5][k] * (0.84 + r * 0.36) * (0.82 + R / 22), ex = R / 3.2 * (k === 2 ? 0.94 : 1.1), T = (0.82 + s * 0.3) * (H ? 0.88 : 1), sec = (s * 7) % 1 * (H ? 0.55 : 1);
    nova(k, x, y, z, ex, h, r * 6.28, arv.cor ? arv.cor : k === 4 ? (s < 0.62 ? [1.0, 0.27 + sec * 0.14, 0.52 + sec * 0.14] : [1.1, 0.72, 0.05]) : [T * (0.86 + sec * 0.24), T * (0.98 + sec * 0.06), T * (1.0 - sec * 0.25)], 3.4 * ex, 7.6 * h); copas.push({ x, z, r: R * [1, 1.02, 0.84, 1, 0.86][k], h: [5.7, 5.5, 6.2, 5, 5.5][k] * h }); }
  { const VIAS = P.D.linha.filter((o) => ['cycleway', 'footway', 'service'].includes(o.t.highway)).flatMap(({ p, t }) => p.slice(1).map((b, i) => [p[i], b, t.width === '10' ? 3.2 : t.highway === 'service' ? 3 : 1.7])), naVia = (x, z, r) => VIAS.some(([[a, b], [c, d], w]) => { const u = c - a, v = d - b, t = Math.max(0, Math.min(1, ((x - a) * u + (z - b) * v) / (u * u + v * v || 1))); return Math.hypot(x - a - u * t, z - b - v * t) < w + r; });
    const poe = (x, z, k) => { if (P.margem(x, z) > 3) { const a = k * (0.8 + acaso(x, z) * 0.5), r = acaso(z, x); nova(6, x, 0, z, 0.95 * a, 0.9 * a, r * 6.3, [0.8 + r * 0.4, 0.9 + r * 0.25, 0.8 + r * 0.4], 3 * a, 3 * a); } }, lim = P.D.limite; // mata fechada na divisa
    const den = (x, z) => { let k = false; for (let i = 0, j = lim.length - 1; i < lim.length; j = i++) { const [a, b] = lim[i], [f, d] = lim[j]; if ((b > z) !== (d > z) && x < (f - a) * (z - b) / (d - b) + a) k = !k; } return k; };
    for (let i = 0; i < lim.length; i++) { const [ax, az] = lim[i], [bx, bz] = lim[(i + 1) % lim.length], L = Math.hypot(bx - ax, bz - az), nx = -(bz - az) / (L || 1), nz = (bx - ax) / (L || 1), s = den((ax + bx) / 2 + nx * 3, (az + bz) / 2 + nz * 3) ? -1 : 1; for (let d = 0; d < L; d += 3.4) { const o = s * (0.5 + acaso(ax + d, az) * 2.5); const em = (q) => [ax + (bx - ax) * d / L + nx * q, az + (bz - az) * d / L + nz * q]; if (P.semSebe?.some((p) => noPoligono(...em(0), p))) continue; for (const [q, k] of [[o, 1], [o - s * 3, 1], [o + s * 4, 1], [o - s * 5, 1], [o - s * 1.5, 0.55], [o + s * 2, 0.55]]) if (!naVia(...em(q), 3.6 * k) && !P.semCerca?.(...em(q))) { poe(...em(q), k); break; } } /* a cerca viva desvia da ciclovia e dos caminhos */ } }
  for (const o of P.moitas || []) nova(6, o.x, o.y, o.z, o.a, o.a * o.h, o.c * 40, [0.55 + o.c * 0.5, 0.68 + o.c * 0.34, 0.55], 3 * o.a, 3 * o.a); // arbustos da beira da lagoa
  // malhas: de perto a casca tem foto própria (duas peças); no meio e longe, copa e tronco numa peça só
  const faz = (geo, material, L, tronco) => { const m = new THREE.InstancedMesh(geo, material, Math.max(1, L.length)); if (!tronco) m.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(Math.max(1, L.length) * 3), 3); m.frustumCulled = false; m.matrixAutoUpdate = false; m.count = 0; m.castShadow = !!tronco; m.receiveShadow = !!tronco; m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); grupo.add(m); return m; };
  const enche = (m, L, tom) => { const a = m.instanceMatrix.array, b = m.instanceColor?.array; for (let i = 0; i < L.length; i++) { a.set(L[i].m, i * 16); if (b) b.set(L[i].c, i * 3); } m.count = L.length; m.visible = L.length > 0; m.instanceMatrix.clearUpdateRanges(); m.instanceMatrix.addUpdateRange(0, L.length * 16); m.instanceMatrix.needsUpdate = true; if (b) { m.instanceColor.clearUpdateRanges(); m.instanceColor.addUpdateRange(0, L.length * 3); m.instanceColor.needsUpdate = true; } };
  const M = NOMES.map((n, k) => { const L = TIPO[k]; if (n === 'moita') { const g = moita([64, 44, 32][N]), esp = faz(moita(14), mat, L), E = L.filter((a) => P.margem(a.x, a.z) < 14); esp.visible = false; return { L, E, n: [[faz(g, mat, L)]], esp }; }
    const G = n === 'jeriva' ? [jeriva(0), jeriva(1), jeriva(2)] : [0, 1, 2].map((i) => arvore(FORMAS[n], 11 + k * 37, D[i * 2], D[i * 2 + 1], [7, 4, 3][i], !(N && i === 2))), um = (g) => mergeGeometries(g); const longe = um(G[2]), esp = faz(longe, mat, L); esp.visible = false; const E = L.filter((a) => P.margem(a.x, a.z) < 9 || P.aguas.some(({ p, cx }) => a.x > cx[0] - longeDaLagoa && a.x < cx[1] + longeDaLagoa && a.z > cx[2] - longeDaLagoa && a.z < cx[3] + longeDaLagoa && p.some(([x, z]) => Math.hypot(x - a.x, z - a.z) < longeDaLagoa)));
    return { L, E, esp, n: [[faz(G[0][0], mat, L), faz(G[0][1], casca, L, true)], [faz(um(G[1]), mat, L)], [faz(longe, mat, L)]] }; });
  const fr = new THREE.Frustum(), mv = new THREE.Matrix4(), bola = new THREE.Sphere(), ult = { x: 1e9, z: 0, y: 0, d: V(0, 0, 0), f: 0 }, dir = V(0, 0, 0);
  function atualizar(cam) { // só refaz a escolha quando a câmera anda 1,5 m ou gira ~3°; a folga do recorte cobre o intervalo
    cam.updateMatrixWorld(); cam.getWorldDirection(dir); const C = cam.position; if (Math.hypot(C.x - ult.x, C.z - ult.z) < 1.5 && Math.abs(C.y - ult.y) < 1.5 && dir.dot(ult.d) > 0.9986 && Math.abs(cam.fov - ult.f) < 1) return; Object.assign(ult, { x: C.x, y: C.y, z: C.z, f: cam.fov }); ult.d.copy(dir);
    fr.setFromProjectionMatrix(mv.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse)); const [a, b, f] = DIST[N].map((v, i) => (i < 2 ? v * api.aperto : v));
    for (const T of M) { const S = T.n.map(() => []), so = T.n.length === 1; for (const o of T.L) { const d = Math.hypot(o.x - C.x, o.z - C.z); if (d > (so ? f * 0.45 : f)) continue; bola.center.set(o.x, o.y + o.H * 0.5, o.z); bola.radius = Math.max(o.R, o.H * 0.55) + 2 + d * 0.06; if (!fr.intersectsSphere(bola) && d > 26) continue; S[so ? 0 : d < a ? 0 : d < b ? 1 : 2].push(o); } T.n.forEach((ms, i) => ms.forEach((m) => enche(m, S[i]))); }
    ultEsp = false;
  }
  // para o espelho: só as árvores do lado para onde a câmera olha (o reflexo mostra o mesmo rumo, de cabeça para baixo)
  let ultEsp = false; const noEspelho = (cam) => { if (ultEsp) return; ultEsp = true; const C = cam.position, l = Math.hypot(dir.x, dir.z) || 1, fx = dir.x / l, fz = dir.z / l, meio = Math.min(3.1, Math.atan(Math.tan(cam.fov * Math.PI / 360) * cam.aspect) + 0.12 + Math.abs(dir.y) * 0.9), k = Math.cos(meio);
    for (const T of M) if (T.esp) enche(T.esp, T.E.filter((o) => { const x = o.x - C.x, z = o.z - C.z, d = Math.hypot(x, z); return d < 24 || x * fx + z * fz > k * d - o.R; })); };
  // no espelho da lagoa entram as versões de longe das árvores em volta dela: a onda esconde a diferença
  const api = { aperto: 1, refaz() { ult.x = 1e9; }, grupo, copas, material: mat, atualizar, lista: (k) => TIPO[k], tipos: () => NOMES.map((n, k) => n + ' ' + TIPO[k].length).join(', '), espelho(liga, cam) { if (liga) noEspelho(cam); for (const T of M) { if (!T.esp) continue; T.esp.visible = liga && T.esp.count > 0; T.n.forEach((ms) => ms.forEach((m) => { m.visible = !liga && m.count > 0; })); } } }; return api;
}
