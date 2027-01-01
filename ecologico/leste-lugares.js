// Margem de lá, a leste da mata: lugares do campo de futebol, da pista de bicicross e das árvores. Só dados e contas, para o relevo, o lago e as peças usarem os mesmos números.
// MEDIDO: campo e pista no OpenStreetMap, conferidos no satélite de 2026 e em três fotos de drone (sem data, com a pintura nova); árvores no mesmo satélite. Erro de 1 a 3 m.
const rnd = (i, k) => { const v = Math.sin((i + 1) * 63.7 + k * 29.3) * 43758.5453; return v - Math.floor(v); };
// ── campo de grama com dois gols: cantos sudoeste, noroeste, nordeste e sudeste
export const CAMPO = [[196.2, -49.5], [189.5, -80.8], [240.6, -91.6], [247.3, -60.3]];
// ── pista de bicicross: quadro próprio, s ao longo das retas (cresce para a largada), t atravessado (cresce para o lago)
export const GIRO = 16.2 * Math.PI / 180, CENTRO = [320, -90]; const C = Math.cos(GIRO), S = Math.sin(GIRO);
export const paraMundo = (s, t) => [CENTRO[0] + C * s + S * t, CENTRO[1] - S * s + C * t];
export const paraPista = (x, z) => { const a = x - CENTRO[0], b = z - CENTRO[1]; return [C * a - S * b, S * a + C * b]; };
export const AREA = { s0: -58, s1: 80, t0: -37, t1: 34 }, ARQ = { s0: -17.5, s1: 31, t0: -40, t1: -36.2 }; // retângulo da pista e arquibancada (fundo e ponta do oeste pelo satélite de 01/01/2027: 3,8 m de fundo, e atrás dela passa o caminho dos pedestres)
export const ARVORES_LESTE = [
  // mata fechada na beira do lago, entre a ruína e o campo
  ...Array.from({ length: 13 }, (_, i) => [130 + (i % 7) * 6.6 + rnd(i, 1) * 3, -44.5 - (i / 7 | 0) * 6.4 - rnd(i, 2) * 3, 4.8 + rnd(i, 3) * 1.6, 8.4 + rnd(i, 4) * 3, [2, 0, 1][i % 3], [0.56, 0.64, 0.44]]), [168.4, -55, 5.2, 8.6, 0, [0.6, 0.68, 0.46]],
  // pomar de árvores novas a oeste do campo
  ...Array.from({ length: 22 }, (_, i) => [152 + (i % 6) * 5.8 + rnd(i, 5) * 2.4, -61.5 - (i / 6 | 0) * 4.6 - rnd(i, 6) * (i > 17 ? 0.4 : 1.6), 1.7 + rnd(i, 7) * 0.7, 3.8 + rnd(i, 8) * 1.2, 1, [0.72, 0.76, 0.5]]).filter(([x, , ]) => x < 186.5),
  // fila de árvores baixas entre o campo e o caminho da ciclovia (Street View de abril de 2025), algumas amareladas
  ...[[186, -83.2], [192, -84.9], [198, -86.4], [204.5, -87.6], [210, -90.4], [217, -91], [222, -93.6], [229, -95], [235, -98.4], [241.6, -99.6], [247.5, -103.4], [253, -105.8]].map(([x, z], i) => [x, z, 2 + rnd(i, 9) * 0.8, 4.6 + rnd(i, 10) * 1.3, i % 3 ? 1 : 0, i % 4 === 1 ? [1.02, 0.86, 0.44] : [0.66, 0.72, 0.48]]),
  // beira do lago, do campo até depois da pista
  ...[[180, -38.6, 4.2], [187, -37.4, 3.6], [194, -37.2, 3.4], [203, -36, 2.8], [213, -35.6, 3.2], [226, -31.6, 2.4], [250, -41.4, 3.6], [256, -27.4, 2.6], [268, -41.6, 4.4], [276, -45.6, 4.8], [284, -42.6, 4.6], [292, -36.6, 3.6], [300, -40.8, 4], [308, -43.8, 4.6], [316, -45.4, 4.4], [324, -48.6, 4.6], [332, -50.4, 4.2], [340, -53.6, 4.6], [348, -55.4, 4.8], [356, -59.4, 4.8], [364, -62.6, 5], [371, -67.6, 5], [378, -73.4, 5.2], [384, -80.4, 5], [378, -84.6, 4.6], [391, -88.4, 5], [397, -96, 4.8]].map(([x, z, r], i) => [x, z, r, 7 + r * 0.75 + rnd(i, 11) * 1.6, [2, 0, 1, 2, 3][i % 5], [[0.52, 0.6, 0.42], [0.66, 0.68, 0.42], [0.58, 0.64, 0.4]][i % 3]]),
  // a grande de copa fechada na curva do oeste e as que ficam em volta da largada
  [262.4, -103.4, 8.2, 11, 0, [0.42, 0.5, 0.34]], [399, -128, 5.6, 9], [404, -113, 5, 8.4], [386, -102.6, 4.2, 7.4], [391.6, -96.6, 4.4, 7.6],
  [...paraMundo(60, 3.4), 7, 22, 2, [0.62, 0.72, 0.5]], // o eucalipto alto ao lado da cabine de largada
  ...[[76, -36.6, 4.4, 7.6], [83.5, -38.4, 4.8, 8.2]].map(([s, t, r, h]) => [...paraMundo(s, t), r, h, 3, [0.98, 1.08, 0.5]]), // os dois chorões verde-claros ao lado da escada (foto da rua)
  [351, -139, 3.7, 5, 0, [0.6, 0.72, 0.42], 'arbusto'], [346.6, -138.6, 3, 4, 0, [0.6, 0.72, 0.42], 'arbusto'], // moita grande encostada na ponta do prédio da pista (foto da rua)
  // do outro lado da avenida
  ...[[235.2, -134.4, 3.4], [238, -141, 4.2], [262, -142, 3.4], [276, -146.8, 3], [286, -149, 3.4], [304, -155.6, 4.2]].map(([x, z, r]) => [x, z, r, 5.4 + r * 0.5]),
];
const entre2 = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
// gols do campo: `p` no meio da linha, `d` para dentro do campo
export const GOLS = (([SO, NO, NE, SE], mix) => [[mix(SO, NO, 0.47), mix(SE, NE, 0.47)], [mix(SE, NE, 0.47), mix(SO, NO, 0.47)]])(CAMPO, entre2).map(([a, b]) => { const p = entre2(a, b, 0.05), l = Math.hypot(b[0] - a[0], b[1] - a[1]); return { p, d: [(b[0] - a[0]) / l, (b[1] - a[1]) / l] }; });
