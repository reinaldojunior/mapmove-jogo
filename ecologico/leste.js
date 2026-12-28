// Margem de lá, a leste da mata: campo de grama, caminho dos pedestres, postes de arco da avenida, cerca entre o campo e a pista de bicicross.
// VISTO: Street View de abril de 2025 (campo e avenida), satélite de 2026 e drone sem data. MEDIDO no satélite: cantos do campo, falhas de terra, cerca. APROXIMADO: altura da tela (4 m) e dos gols.
import * as THREE from 'three';
import { V, pinta, caixa, barra } from '../taquaral/pecas.js';
import { conjunto } from './alturas.js';
import { CAMINHO_N, zCiclo } from './norte.js';
import { CAMPO, paraMundo } from './leste-lugares.js';

const mix = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k], [SO, NO, NE, SE] = CAMPO;
export const POSTES_LESTE = [[148, 3.1], [184, 3.1], [219, 3.1], [252, 3.1], [297, -2.9], [344, 3.1], [379, 3.1], [412, 3.1]].map(([x, d]) => [x, zCiclo(x) + d]), PLACA = [207, zCiclo(207) + 2.7];
export const CERCA_BMX = [[-22.5, -36.4], [-41, -33.4], [-54.6, -20.6], [-56.4, 2], [-55.4, 16], [-50, 25]].map((p) => paraMundo(...p));
export const GOLS = [[mix(SO, NO, 0.47), mix(SE, NE, 0.47)], [mix(SE, NE, 0.47), mix(SO, NO, 0.47)]].map(([a, b]) => { const p = mix(a, b, 0.05), l = Math.hypot(b[0] - a[0], b[1] - a[1]); return { p, d: [(b[0] - a[0]) / l, (b[1] - a[1]) / l] }; });
// muros para quem anda: as telas do fundo e do lado do lago; o lado da ciclovia é aberto
export const MUROS_LESTE = [[mix(SO, NO, 0.93), SO, 'a tela do campo'], [SO, SE, 'a tela do campo'], [SE, mix(SE, NE, 0.93), 'a tela do campo'], ...CERCA_BMX.slice(1).map((b, i) => [CERCA_BMX[i], b, 'a cerca'])], TOCOS_LESTE = [...POSTES_LESTE.map(([x, z]) => [x, z, 0.3]), [...PLACA, 0.2], ...GOLS.flatMap(({ p, d }) => [-1, 1].map((k) => [p[0] - d[1] * 2.6 * k, p[1] + d[0] * 2.6 * k, 0.2]))];

export function leste(L, telas, { CORES, marca, fita, arcoAzul, solo }) {
  const verde = 0x2d5f45, fixa = (g) => { g.userData.fixo = true; L.push(g); return g; }, b = (p, q, r, cor) => fixa(barra(V(...p), V(...q), r, cor, r, 5));
  // caminho de asfalto escuro dos pedestres (2,4 m), que se junta à ciclovia ao lado da arquibancada
  const curva = new THREE.CatmullRomCurve3(CAMINHO_N.map(([x, z]) => V(x, 0, z))).getPoints(110).map((p) => [p.x, p.z]); { const f = fita(curva, 2.4, 0.07, CORES.ciclo); f.userData.piso = true; L.push(f); }
  // tela do campo: alta nos fundos e no lado do lago (satélite e drone); aberta para a ciclovia
  const tela = (a, c, h, passo = 2.8) => { const d = Math.hypot(c[0] - a[0], c[1] - a[1]), n = Math.max(1, Math.round(d / passo)); for (let i = 0; i <= n; i++) { const p = mix(a, c, i / n), y = solo(...p); b([p[0], y - 0.2, p[1]], [p[0], y + h, p[1]], h > 3 ? 0.05 : 0.035, verde); if (i) { const q = mix(a, c, (i - 1) / n), w = solo(...q); for (const e of h > 3 ? [h, h / 2] : [h]) b([q[0], w + e, q[1]], [p[0], y + e, p[1]], 0.025, verde); const g = new THREE.BufferGeometry(), l = d / n; g.setAttribute('position', new THREE.Float32BufferAttribute([q[0], w, q[1], p[0], y, p[1], p[0], y + h, p[1], q[0], w, q[1], p[0], y + h, p[1], q[0], w + h, q[1]], 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, l, 0, l, h, 0, 0, l, h, 0, h], 2)); g.computeVertexNormals(); telas.push([g, 'v']); } } };
  for (const [a, c] of [[SO, NO], [SE, NE]]) { tela(a, mix(a, c, 0.93), 4); } tela(SO, SE, 4);
  // gols brancos sem rede e as falhas de terra na frente deles (a do oeste é a maior)
  for (const { p, d } of GOLS) { const n = [-d[1], d[0]], q = (k, r = 0) => [p[0] + n[0] * k + d[0] * r, p[1] + n[1] * k + d[1] * r], y = solo(...p), br = 0xf0f2f1; for (const k of [-2.6, 2.6]) { const [x, z] = q(k), [u, v] = q(k, -1); b([x, y - 0.3, z], [x, y + 2.3, z], 0.055, br); b([x, y + 2.3, z], [u, solo(u, v), v], 0.03, br); } const [x0, z0] = q(-2.6), [x1, z1] = q(2.6); b([x0, y + 2.3, z0], [x1, y + 2.3, z1], 0.055, br); }
  const mancha = (x, z, a, c, giro, cor = 0xa9744e) => { const g = new THREE.CircleGeometry(1, 22), p = g.attributes.position; for (let i = 1; i < p.count; i++) { const k = 0.8 + 0.34 * Math.abs(Math.sin(i * 2.3 + x)); p.setXY(i, p.getX(i) * k, p.getY(i) * k); } g.rotateX(-Math.PI / 2); g.scale(a, 1, c); g.rotateY(giro); g.translate(x, 0.035, z); g.computeVertexNormals(); const f = marca(pinta(g, cor), CORES.terra); f.userData.piso = true; L.push(f); };
  mancha(198.6, -67.6, 4.2, 1.9, 0.2); mancha(240.4, -76.6, 1.8, 1.1, 0.3); mancha(231, -80, 2.8, 1.4, 0.4, 0x8d7b52);
  // cerca de mourões brancos com arames, do campo até a arquibancada
  { const P = CERCA_BMX; for (let i = 1; i < P.length; i++) { const n = Math.round(Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]) / 2.6); for (let k = i > 1 ? 1 : 0; k <= n; k++) { const p = mix(P[i - 1], P[i], k / n), y = solo(...p); fixa(caixa(0.11, 1.75, 0.11, [p[0], y + 0.8, p[1]], 0xdcdcd5)); if (k) { const q = mix(P[i - 1], P[i], (k - 1) / n), w = solo(...q); for (const h of [0.4, 0.8, 1.2, 1.55]) b([q[0], w + h, q[1]], [p[0], y + h, p[1]], 0.008, 0x8b9094); } } } }
  // postes com o arco azul no gramado e a placa que proíbe carros e motos
  POSTES_LESTE.forEach(([x, z], i) => { const n = L.length; arcoAzul(L, x, z, 0.05, 0.3 + (i % 2) * 0.06); conjunto(L, n, x, z); });
  { const [x, z] = PLACA, n = L.length; L.push(barra(V(x, 0, z), V(x, 2.9, z), 0.04, 0xb9bfc4), caixa(0.62, 0.9, 0.03, [x, 2.55, z], 0xf1f1ee), caixa(0.62, 0.24, 0.035, [x, 2.88, z], 0xc23a40), caixa(0.62, 0.18, 0.035, [x, 2.19, z], 0xc23a40)); const a = new THREE.TorusGeometry(0.16, 0.028, 6, 20).translate(x, 2.52, z - 0.03); L.push(pinta(a, 0xc23a40)); conjunto(L, n, x, z); }
  // a trilha da margem de cá segue em volta do lago (só para ver de longe)
  { const t = [[186, 21.4], [230, 32], [262, 39.5], [300, 47], [340, 55], [372.8, 62], [393.7, 54], [414.7, 42.5], [446, 12], [464, -1], [500, -14], [528, -25]]; const f = fita(new THREE.CatmullRomCurve3(t.map(([x, z]) => V(x, 0, z))).getPoints(90).map((p) => [p.x, p.z]), 2.6, 0.06, CORES.trilha); f.userData.piso = true; L.push(f); }
}
