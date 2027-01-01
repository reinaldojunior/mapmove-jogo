// Roupa de treino para quem está no parque (pedido do dono, 30/12/2026): quem caminha, passeia, pedala, assiste e fica na barreira usa roupa esportiva.
// São os mesmos modelos da torcida (Rocketbox, MIT), só que a roupa é repintada quando o parque abre: jeans vira legging ou calça de tactel com listra, bermuda vira short de corrida,
// camisa de botão vira camiseta lisa e sapato vira tênis. Só aqui: o Taquaral e a torcida das corridas ficam como estavam. A orquestra continua com a roupa dela.
import * as THREE from 'three';
const li = (t) => Math.max(0, Math.min(1, t)), sv = (a, b, x) => { const t = li((x - a) / (b - a)); return t * t * (3 - 2 * t); }, hex = (h) => [h >> 16 & 255, h >> 8 & 255, h & 255];
// perna: cor da calça; barra: até que altura a calça desce (m); listra: cor da lista do lado; afina: quanto a canela fecha; blusa: 1 = tira botão, listra e estampa; tenis: [cor, sola]; casaco: pinta também o pano que não troca de cor
export const TREINO = {
  f001: { perna: 0x1d1f25, listra: 0xd84f7a, barra: 0.1, afina: 0.36, blusa: 1, tenis: [0xf0f0ee, 0xd84f7a], sapato: (r, g, b) => r > b * 0.95 },
  f006: { perna: 0x26304a, listra: 0x57b8c9, barra: 0.1, afina: 0.16, blusa: 0.8, tenis: [0xe9ebee, 0x57b8c9], sapato: (r, g, b) => r > b },
  f012: { perna: 0x202226, listra: 0x4fbf6a, barra: 0.44, blusa: 0.6 },
  f013: { perna: 0x24262c, listra: 0xe6e6e6, barra: 0.1, afina: 0.26, blusa: 0.4 },
  cf001: { perna: 0x2a2d38, listra: 0xe86aa0, barra: 0.08, blusa: 0.5 },
  m002: { perna: 0x1f2a44, listra: 0xf1f1ef, barra: 0.45, blusa: 1 },
  m006: { perna: 0x23262b, listra: 0xf1f1ef, barra: 0.1, afina: 0.14, blusa: 0.5 },
  m007: { perna: 0x1e2024, listra: 0xe0442f, barra: 0.1, afina: 0.14, blusa: 1, casaco: true },
  m012: { perna: 0x202b45, listra: 0xf1f1ef, barra: 0.1, afina: 0.14, blusa: 1, tenis: [0xf0f0ee, 0x2a78cf], sapato: (r, g, b, l) => l < 0.3 },
  m019: { perna: 0x1b1d21, listra: 0xf1f1ef, barra: 0.1, afina: 0.14, blusa: 0.9, tenis: [0xeeeeec, 0x1b1d21], sapato: (r, g, b, l) => b < r * 1.08 || l < 0.16 },
};
/** quem só tem roupa social no modelo cede o lugar a quem já tem roupa de treino */
export const SEM_SALTO = { f022: 'f013', f014: 'f012' };
const W = 512, H = 512, PERNA = new Set([0, 1, 16, 17, 18, 20, 21, 22]);
/** de cada ponto da textura, onde ele fica no corpo em pé: [x, y, z] e o osso, tirado da malha */
export function corpoNaTextura(pos, uv, junta, ix) {
  const P = new Float32Array(W * H * 3), O = new Int16Array(W * H).fill(-1), n = uv.length / 2; if (!n) return { P, O };
  for (let i = 0; i < ix.length; i += 3) {
    const a = ix[i], b = ix[i + 1], c = ix[i + 2]; if (Math.max(uv[a * 2], uv[b * 2], uv[c * 2]) > 0.502) continue; // do meio para lá é a cabeça
    const X = [a, b, c].map((k) => uv[k * 2] * 1024), Y = [a, b, c].map((k) => uv[k * 2 + 1] * H), d = (Y[1] - Y[2]) * (X[0] - X[2]) + (X[2] - X[1]) * (Y[0] - Y[2]); if (Math.abs(d) < 1e-6) continue;
    const x0 = Math.max(0, Math.floor(Math.min(...X) - 1.5)), x1 = Math.min(W - 1, Math.ceil(Math.max(...X) + 1.5)), y0 = Math.max(0, Math.floor(Math.min(...Y) - 1.5)), y1 = Math.min(H - 1, Math.ceil(Math.max(...Y) + 1.5));
    const g = 1.6 / Math.sqrt(Math.abs(d)); // uma beirada a mais, para não sobrar risco na costura
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const u = ((Y[1] - Y[2]) * (x + 0.5 - X[2]) + (X[2] - X[1]) * (y + 0.5 - Y[2])) / d, v = ((Y[2] - Y[0]) * (x + 0.5 - X[2]) + (X[0] - X[2]) * (y + 0.5 - Y[2])) / d, w = 1 - u - v, dentro = u >= 0 && v >= 0 && w >= 0; if (!dentro && (u < -g || v < -g || w < -g)) continue; const k = y * W + x; if (!dentro && O[k] >= 0) continue; for (let q = 0; q < 3; q++) P[k * 3 + q] = pos[a * 3 + q] * u + pos[b * 3 + q] * v + pos[c * 3 + q] * w; O[k] = junta[a * 4]; } }
  return { P, O };
}
/** média do brilho em volta, só dentro da mesma peça: some com costura, botão e estampa e deixa as dobras grandes */
function macio(L, dentro, r) { const A = new Float32Array(W * H), B = new Float32Array(W * H), passa = (de, pesoDe, para, pesoPara, passo, fila) => { for (let i = 0; i < W * H; i += 1) { if (fila(i)) { let s = 0, p = 0; const fim = passo === 1 ? W : H; for (let k = 0; k < fim; k++) { if (!k) { for (let j = 0; j <= r; j++) { s += de[i + j * passo]; p += pesoDe[i + j * passo]; } } else { const e = k + r, t = k - r - 1; if (e < fim) { s += de[i + e * passo]; p += pesoDe[i + e * passo]; } if (t >= 0) { s -= de[i + t * passo]; p -= pesoDe[i + t * passo]; } } para[i + k * passo] = s; pesoPara[i + k * passo] = p; } } } };
  const de = new Float32Array(W * H), p0 = new Float32Array(W * H), p1 = new Float32Array(W * H), p2 = new Float32Array(W * H); for (let i = 0; i < W * H; i++) if (dentro[i]) { de[i] = L[i]; p0[i] = 1; } passa(de, p0, A, p1, 1, (i) => i % W === 0); passa(A, p1, B, p2, W, (i) => i < W); for (let i = 0; i < W * H; i++) B[i] = p2[i] > 0.01 ? B[i] / p2[i] : L[i]; return B; }
function repinta(img, r, geo) {
  const cv = document.createElement('canvas'); cv.width = 1024; cv.height = H; const c = cv.getContext('2d', { willReadFrequently: true }); c.drawImage(img, 0, 0, 1024, H); const D = c.getImageData(0, 0, W, H), d = D.data, at = geo.attributes, uv = new Float32Array(at.uv.count * 2); for (let i = 0; i < at.uv.count; i++) { uv[i * 2] = at.uv.getX(i); uv[i * 2 + 1] = at.uv.getY(i); }
  const { P, O } = corpoNaTextura(at.position.array, uv, at.aJunta.array, geo.index.array), L = new Float32Array(W * H), peca = new Uint8Array(W * H), calca = new Uint8Array(W * H), blusa = new Uint8Array(W * H);
  for (let i = 0; i < W * H; i++) { const k = i * 4, y = P[i * 3 + 1]; L[i] = (d[k] * 0.3 + d[k + 1] * 0.59 + d[k + 2] * 0.11) / 255; if (O[i] < 0) continue; const pano = d[k + 3] < 235, perna = PERNA.has(O[i]), pele = d[k] > d[k + 2] * 1.28 && L[i] > 0.3; const pe = y < 0.13 && perna && r.sapato?.(d[k], d[k + 1], d[k + 2], L[i], pano), barra = y > r.barra || r.barra < 0.2 && (r.sapato ? !pe : d[k + 2] > d[k] * 1.08); if (pe) peca[i] = 3; else if (perna && !pano && barra && y < (r.casaco ? 0.97 : 1.06)) { peca[i] = 1; calca[i] = 1; } else if (pano || r.casaco && d[k] < d[k + 2] * 1.2 && y > (Math.abs(P[i * 3]) > 0.2 ? 0.7 : 0.97)) { peca[i] = 2; blusa[i] = 1; } }
  const Mc = macio(L, calca, 9), Mb = macio(L, blusa, 11), cor = hex(r.perna), lis = hex(r.listra), ten = r.tenis?.map(hex); let mc = 0, nc = 0, mb = 0, nb = 0; for (let i = 0; i < W * H; i++) { if (calca[i]) { mc += L[i]; nc++; } else if (blusa[i]) { mb += L[i]; nb++; } } mc = mc / nc || 0.3; mb = mb / nb || 0.6;
  for (let i = 0; i < W * H; i++) { const k = i * 4, x = P[i * 3], y = P[i * 3 + 1], z = P[i * 3 + 2];
    if (peca[i] === 1) { const s = Math.max(0.62, Math.min(1.5, 1 + (Mc[i] - mc) / mc * 0.45 + (L[i] - Mc[i]) * 0.35)), a = Math.atan2(z + 0.03, Math.abs(x) - 0.1), f = 1 - sv(0.1, 0.17, Math.abs(a)); for (let j = 0; j < 3; j++) d[k + j] = Math.min(255, (cor[j] + (lis[j] - cor[j]) * f * (y < 0.98 ? 1 : 0)) * s); d[k + 3] = 255; }
    else if (peca[i] === 2) { const liso = 0.8 + (Mb[i] - mb) / mb * 0.32, v = (L[i] * (1 - r.blusa) + liso * 0.62 / 0.8 * r.blusa), g = Math.min(255, v * 255); d[k] = d[k + 1] = d[k + 2] = g; d[k + 3] = 128; }
    else if (peca[i] === 3) { const q = y < 0.022 ? ten[1] : ten[0], s = 0.8 + Math.min(0.3, L[i] * 0.4); for (let j = 0; j < 3; j++) d[k + j] = Math.min(255, q[j] * s); d[k + 3] = 255; } }
  c.putImageData(D, 0, 0); cv.src = img.src; /* os sentados acham a pessoa pelo nome do arquivo */ const t = new THREE.CanvasTexture(cv); t.flipY = false; t.colorSpace = THREE.SRGBColorSpace; return t;
}
const prontas = {};
/** veste todo mundo que está pendurado em `raiz` (o grupo que carregarGente devolve, ou o povo) */
export function vestirTreino(raiz) {
  const todas = []; raiz.traverse((m) => { if (m.isInstancedMesh && m.geometry.attributes.aJunta && m.material.map) todas.push(m); }); todas.sort((a, b) => b.geometry.attributes.position.count - a.geometry.attributes.position.count);
  for (const m of todas) { const velha = m.material.map, id = velha.image?.src?.split('/').pop()?.replace('.webp', ''), r = TREINO[id]; if (!r || velha.isCanvasTexture) continue; if (!prontas[id]) { prontas[id] = repinta(velha.image, r, m.geometry); prontas[id].anisotropy = velha.anisotropy; }
    if (r.afina) { const p = m.geometry.attributes.position, j = m.geometry.attributes.aJunta.array; for (let i = 0; i < p.count; i++) { const y = p.getY(i), o = j[i * 4]; if (y < 0.1 || y > 0.62 || !PERNA.has(o) || !o) continue; const s = p.getX(i) > 0 ? 1 : -1, k = 1 - r.afina * sv(0.62, 0.3, y) * sv(0.09, 0.16, y); p.setX(i, s * 0.105 + (p.getX(i) - s * 0.105) * k); p.setZ(i, -0.035 + (p.getZ(i) + 0.035) * k); } p.needsUpdate = true; }
    m.material.map = prontas[id]; if (m.customDepthMaterial) m.customDepthMaterial.map = prontas[id]; }
  return raiz;
}
// ─── roupa de concerto, só dentro do teatro: preto do pescoço aos pés, com as mãos e o rosto de fora ───
const MAOS = new Set([9, 10, 14, 15]), pretas = {};
function pinta_(img, geo) {
  const cv = document.createElement('canvas'); cv.width = 1024; cv.height = H; const c = cv.getContext('2d', { willReadFrequently: true }); c.drawImage(img, 0, 0, 1024, H); const D = c.getImageData(0, 0, W, H), d = D.data, at = geo.attributes, uv = new Float32Array(at.uv.count * 2); for (let i = 0; i < at.uv.count; i++) { uv[i * 2] = at.uv.getX(i); uv[i * 2 + 1] = at.uv.getY(i); }
  const { P, O } = corpoNaTextura(at.position.array, uv, at.aJunta.array, geo.index.array); for (let i = 0; i < W * H; i++) { if (O[i] < 0 || MAOS.has(O[i]) || O[i] === 5) continue; const k = i * 4, x = Math.abs(P[i * 3]), y = P[i * 3 + 1], v = (d[k] * 0.3 + d[k + 1] * 0.59 + d[k + 2] * 0.11) / 255, pele = d[k + 3] > 235 && d[k] > d[k + 2] * 1.22; if (O[i] === 4 && pele && x < 0.1) continue; /* colo e pescoço */ const t = (y < 0.11 ? 0.55 : 1) * (0.7 + v * 0.55); d[k] = 27 * t; d[k + 1] = 28 * t; d[k + 2] = 32 * t; d[k + 3] = 255; }
  c.putImageData(D, 0, 0); cv.src = img.src; const t = new THREE.CanvasTexture(cv); t.flipY = false; t.colorSpace = THREE.SRGBColorSpace; return t;
}
/** veste o grupo e devolve a função que desfaz */
export function roupaDeConcerto(raiz) {
  const L = []; raiz.traverse((m) => { if (m.isInstancedMesh && m.geometry.attributes.aJunta && m.material.map) L.push(m); }); L.sort((a, b) => b.geometry.attributes.position.count - a.geometry.attributes.position.count); const antes = L.map((m) => [m, m.material.map, m.customDepthMaterial?.map]);
  for (const m of L) { const o = m.material.map, id = o.image?.src?.split('/').pop(); pretas[id] ??= pinta_(o.image, m.geometry); pretas[id].anisotropy = o.anisotropy; m.material.map = pretas[id]; if (m.customDepthMaterial) m.customDepthMaterial.map = pretas[id]; }
  return () => { for (const [m, a, b] of antes) { m.material.map = a; if (m.customDepthMaterial) m.customDepthMaterial.map = b; } };
}
