// O fundo do parque: morros baixos com bairro e mata, em fileiras cada vez mais longe, até uma crista azulada. Cada fileira é uma cortina desenhada; entre uma e outra vai o chão do morro.
// VISTO: imagens de drone sem data (casas claras de telha de barro no meio de copas escuras, dos dois lados do vale; torres espalhadas só ao norte e a oeste; vale aberto a leste; crista lisa e azulada no fim).
// MEDIDO: a altura do morro na beira do mapa vem do satélite (alturas.js). APROXIMADO: quanto sobe dali em diante, cada casa e cada copa (sorteio nosso).
import * as THREE from 'three';
import { altoLonge } from './alturas.js';

const rnd = (i, k) => { const v = Math.sin((i + 1) * 78.23 + k * 37.7) * 43758.5453; return v - Math.floor(v); };
const tela = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
// copas pintadas (serve também às árvores de rua de cidade.js): bolinhas de folha, escuras embaixo e claras no alto, nunca um círculo só
export const TONS_COPA = [[52, 72, 34], [62, 82, 38], [44, 64, 32], [78, 88, 44], [70, 92, 44], [92, 92, 52], [50, 74, 42], [150, 98, 118]];
export function copaPintada(px, tom, s) { const [c, g] = tela(px, px), R = (k) => rnd(s * 91 + k, 5), n = 74, lobos = Array.from({ length: 6 }, (_, i) => [0.5 + (R(i) - 0.5) * 0.5, 0.42 + (R(i + 9) - 0.5) * 0.34, 0.2 + R(i + 17) * 0.1]);
  g.fillStyle = 'rgb(48,40,30)'; g.fillRect(px * 0.48, px * 0.6, px * 0.04, px * 0.4);
  for (let i = 0; i < n; i++) { const [lx, ly, lr] = lobos[i % 6], t = i / n, a = R(i + 30) * 6.283, d = Math.sqrt(R(i + 130)) * lr, x = lx + Math.cos(a) * d * 1.15, y = ly + Math.sin(a) * d - (t - 0.5) * 0.12, alto = 1 - y / 0.78, l = (0.42 + alto * 0.55 + t * 0.28) * (0.86 + R(i + 230) * 0.28), r = (0.075 - t * 0.032) * px; g.fillStyle = `rgb(${tom.map((v, k) => Math.min(255, v * l * (k === 2 ? 1.05 - t * 0.1 : 1)) | 0)})`; g.beginPath(); g.ellipse(x * px, y * px, r * 1.2, r * 0.8, R(i + 330) * 3, 0, 7); g.fill(); for (let j = 0; j < 5; j++) { const q = i * 5 + j, b = R(q + 500) * 6.283; g.fillRect((x * px + Math.cos(b) * r * 1.35) | 0, (y * px + Math.sin(b) * r) | 0, px / 60, px / 60); } }
  return c; }

// prancha: quatro fileiras de 47 m de altura por 760 m de comprimento, uma embaixo da outra, e as janelas que acendem de noite
const FAIXAS = 4, ALTO = 47, COMPR = 760;
function prancha(nivel) {
  const W = nivel ? 2048 : 4096, H = W / 4, h = H / FAIXAS, m = h / ALTO, [c, g] = tela(W, H), [l, gl] = tela(W / 2, H / 2), copas = TONS_COPA.flatMap((t, i) => [0, 1].map((k) => copaPintada(nivel ? 48 : 96, t, i * 2 + k))), mx = W / COMPR; gl.fillStyle = '#000'; gl.fillRect(0, 0, W / 2, H / 2); gl.scale(0.5, 0.5);
  const roda = (x, w, f) => { for (const d of [0, -W, W]) if (x + d < W + w && x + d > -w) f(x + d); };
  const PAREDE = ['#e9e2d4', '#efeae0', '#dccdb2', '#d9c09c', '#cfd0cc', '#e6d8c4', '#c9a98c', '#f2efe8'], TELHA = ['#a5573d', '#96492f', '#b0664a', '#8a4a37', '#9c6a55', '#8b8a86'];
  for (let f = 0; f < FAIXAS; f++) { const y0 = f * h, chao = y0 + h - 1; g.save(); g.beginPath(); g.rect(0, y0 + 2, W, h - 2); g.clip();
    const copa = (i, x, r, base, claro) => { const im = copas[(rnd(i, f + 41) > 0.985 ? 14 : Math.floor(rnd(i, f + 40) * 14)) + (rnd(i, f + 42) > 0.5 ? 1 : 0) * 0], s = r * 2.5 * mx, sy = r * 2.4 * m; g.globalAlpha = 1; roda(x, s, (X) => g.drawImage(im, X - s / 2, base - sy, s, sy)); }, casa = (i, x, w, alto, base) => { const X = x * 1, L = w * mx, A = alto * m, lado = 0.62 + rnd(i, 7) * 0.2, telhado = (1.1 + rnd(i, 8) * 0.7) * m, laje = rnd(i, 9) > 0.8; roda(X, L * 1.4, (q) => { g.fillStyle = PAREDE[Math.floor(rnd(i, 3) * 8)]; g.fillRect(q, base - A, L, A + h); g.fillStyle = 'rgba(50,48,60,.3)'; g.fillRect(q + L * lado, base - A, L * (1 - lado), A + h); if (laje) { g.fillStyle = 'rgba(70,66,66,.55)'; g.fillRect(q, base - A, L, m * 0.35); if (i % 3 === 0) { g.fillStyle = '#4f7fae'; g.fillRect(q + L * 0.2, base - A - 1.4 * m, 1.7 * mx, 1.4 * m); } } else { g.fillStyle = TELHA[Math.floor(rnd(i, 4) * 6)]; g.beginPath(); g.moveTo(q - 0.5 * mx, base - A); g.lineTo(q + L * 0.16, base - A - telhado); g.lineTo(q + L * 0.86, base - A - telhado); g.lineTo(q + L + 0.5 * mx, base - A); g.fill(); g.fillStyle = 'rgba(30,18,14,.35)'; g.fillRect(q - 0.4 * mx, base - A, L + 0.8 * mx, m * 0.3); }
      for (let a = 0; a < Math.round(alto / 3); a++) for (let k = 0; k < 3; k++) { if (rnd(i * 7 + k, a + 60) < 0.3) continue; const jx = q + L * (0.1 + k * 0.29), jy = base - A + (0.75 + a * 3) * m; g.fillStyle = '#3c444a'; g.fillRect(jx, jy, 1.5 * mx, 1.2 * m); if (rnd(i * 5 + k, a + 80) > 0.5) { gl.fillStyle = ['#ffc977', '#ffdca4', '#f4f2ea'][(i + k) % 3]; gl.fillRect(jx, jy, 1.6 * mx, 1.3 * m); } } }); };
    // de trás para a frente: copas do alto, casas, copas da frente. f = 0 mata com pouca casa; 1 e 2 bairro; 3 crista de mata
    const planos = f === 0 ? 4 : f === 3 ? 3 : 6, passo = [0, 1.9, 1.7, 0][f];
    for (let p = 0; p < planos; p++) { const base0 = chao - (planos - 1 - p) * (f === 3 ? 2 : f ? passo + 0.4 : 2) * m, n = f === 3 ? 150 : f === 0 ? 120 : 62; for (let i = 0; i < n; i++) { const id = i + p * 200 + f * 2000, x = (i + rnd(id, 1)) / n * W, onda = Math.sin(x / W * 6.283 * 3 + f * 2 + p) * 1.4 + Math.sin(x / W * 6.283 * 7 + p * 2) * 0.8, base = base0 - onda * m; if (f === 3 || f === 0 && (p > 1 || rnd(id, 2) > 0.2)) copa(id, x, 3.6 + rnd(id, 6) ** 2 * 4.2, base, 1); else { if (rnd(id, 2) > 0.12) casa(id, x, 8 + rnd(id, 5) * 5.5, rnd(id, 6) > 0.94 ? 9.5 : rnd(id, 6) > 0.62 ? 6 : 3.3, base); if (rnd(id, 10) > 0.46) copa(id + 77, x + 9 * mx, 2.6 + rnd(id, 11) * 3.4, base + 1.2 * m, 1); } } g.fillStyle = `rgba(150,172,190,${f === 3 ? 0.1 : 0.05})`; g.globalCompositeOperation = 'source-atop'; g.fillRect(0, y0, W, h); g.globalCompositeOperation = 'source-over'; }
    g.restore(); }
  const t = new THREE.CanvasTexture(c), e = new THREE.CanvasTexture(l); for (const q of [t, e]) { q.colorSpace = THREE.SRGBColorSpace; q.wrapS = THREE.RepeatWrapping; q.anisotropy = nivel ? 2 : 6; } return [t, e];
}
// cada fileira: [distância (1 = beira do mapa), subida em m, fileira da prancha, tamanho]
const FILEIRAS = [[1.0, 0, 0, 0.9], [1.06, 4, 1, 1], [1.13, 9, 2, 1], [1.21, 14, 1, 1], [1.3, 19, 2, 1], [1.41, 24, 1, 1], [1.55, 29, 3, 1], [1.76, 35, 3, 1.25], [2.1, 43, 3, 1.7]];
const li = (t) => Math.max(0, Math.min(1, t));
// quanto o morro sobe em cada rumo: mais ao sul e ao norte (as duas encostas do vale), pouco a leste, onde o vale abre
const sobe = (a) => { const s = Math.sin(a), c = Math.cos(a); return (s > 0 ? 1.05 * s ** 0.8 : 0.9 * (-s) ** 0.8) * 0.75 + 0.3 + 0.18 * li(-c) + 0.13 * Math.sin(a * 5 + 1) + 0.08 * Math.sin(a * 11 + 2.4); };
/** leva(x, z): empurra a volta para mais longe de um lado (quarteirao.js abre o leste); prancha: usa as imagens de outro horizonte já feito */
export function horizonte([cx, cz], nivel = 0, { leva, prancha: pronta } = {}) {
  const [map, emissiveMap] = pronta ?? prancha(nivel), N = 96, P = [], Q = [], U = [], K = [], I = [], beira = (a, k) => { const u = Math.cos(a), v = Math.sin(a), r = k / Math.hypot(u / 585, v / (v > 0 ? 440 : 585)); const p = [cx + 10 + u * r, cz + v * r]; return leva ? leva(...p) : p; };
  FILEIRAS.forEach(([k, up, f, t], j) => { let s = rnd(j, 3) * COMPR, ant = null; const ini = P.length / 3; for (let i = 0; i <= N; i++) { const a = i / N * 6.28318, [x, z] = beira(a, k), [x0, z0] = beira(a, 1); if (ant) s += Math.hypot(x - ant[0], z - ant[1]); ant = [x, z]; const y = altoLonge(x0, z0) - 4 + up * sobe(a + j * 0.013), l = 0.88 + 0.24 * rnd(i, j + 20); // a última volta fecha sobre a primeira
      for (const w of [0, 1]) { P.push(x, y + w * ALTO * t, z); Q.push(-Math.cos(a) * 0.55, 0.8, -Math.sin(a) * 0.55); U.push(s / COMPR / t, 1 - (f + (w ? 0.012 : 0.985)) / FAIXAS); K.push(l, l, l); }
      P.push(x, y + 0.5, z); Q.push(0, 1, 0); U.push(0.3, 1 - 0.99 / FAIXAS); K.push(l * 0.9, l, l * 0.8); // o chão do morro entre uma fileira e a outra
      if (i) { const b = ini + i * 3; I.push(b - 3, b, b + 1, b - 3, b + 1, b - 2); if (j) { const q = b - (N + 1) * 3 + 2; I.push(q - 3, b - 1, b + 2, q - 3, b + 2, q); } } } });
  const g = new THREE.BufferGeometry(); for (const [n, a, d] of [['position', P, 3], ['normal', Q, 3], ['uv', U, 2], ['color', K, 3]]) g.setAttribute(n, new THREE.Float32BufferAttribute(a, d)); g.setIndex(I);
  const m = new THREE.MeshStandardMaterial({ map, emissiveMap, emissive: 0xffffff, emissiveIntensity: 0, roughness: 1, alphaTest: 0.4, side: THREE.DoubleSide, vertexColors: true, userData: { janela: 1.1 } }); m.alphaToCoverage = true;
  m.onBeforeCompile = (s) => { s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\nnormal = normalize(vNormal); nonPerturbedNormal = normal;').replace('#include <lights_physical_fragment>', '#include <lights_physical_fragment>\n material.specularColor *= 0.1; material.specularF90 = 0.0;'); }; m.customProgramCacheKey = () => 'horizonte-ecologico';
  const q = new THREE.Mesh(g, m); q.name = 'horizonte'; q.frustumCulled = false; return q;
}
