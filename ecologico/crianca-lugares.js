// Parque da Criança, no canto do Lago dos Pedalinhos. Só dados e contas; quem monta é crianca.js (e crianca-pecas.js, crianca-bichos.js, crianca-agua.js).
// VISTO em 22 fotos mandadas pelo dono (aéreas de 2017 a 2026 e fotos do chão; valem as mais novas quando as cores mudaram). MEDIDO: a planta saiu da foto aérea de cima posta em escala pelo contorno da piscina, dos prédios e da cerca
// do OpenStreetMap; erro de 1 a 1,5 m. APROXIMADO: os níveis dos patamares (o satélite de altura é de antes da obra) e as alturas dos prédios e brinquedos, tiradas das pessoas que aparecem nas fotos.
// Tudo aqui está em (u, v): u = metros ao longo da piscina, na direção do castelo; v = metros do lado do lago para o lado da avenida de lá. O zero é o canto da piscina perto da ponte branca.
import { beira, dentroDe, sv } from './quarteirao-lugares.js';

export const ZERO = [1327.6, -269.4], GIRO = 0.2206;
const C = Math.cos(GIRO), S = Math.sin(GIRO), li = (t) => Math.max(0, Math.min(1, t)), mix = (a, b, t) => a + (b - a) * t;
export const daCrianca = (u, v) => [ZERO[0] + u * C - v * S, ZERO[1] - u * S - v * C], naCrianca = (x, z) => { const a = x - ZERO[0], b = z - ZERO[1]; return [a * C - b * S, -a * S - b * C]; };
export const noMundo = (L) => L.map(([u, v]) => daCrianca(u, v));

// ─── níveis ───
export const BAIXO = -7.6, ALTO = -4.9, AGUA = BAIXO - 0.06, FUNDO = BAIXO - 0.5;
const arco = (cu, cv, r, a0, a1, n) => Array.from({ length: n + 1 }, (_, i) => { const a = a0 + (a1 - a0) * i / n; return [cu + Math.cos(a) * r, cv + Math.sin(a) * r]; });
const PI = Math.PI;
/** piscina: 49 × 29 m, cantos redondos */
export const PISCINA = [...arco(2.6, 2.6, 2.6, PI, PI * 1.5, 5), ...arco(46.9, 2.6, 2.6, PI * 1.5, PI * 2, 5), ...arco(46.4, 26.8, 2.6, 0, PI / 2, 5), ...arco(2.6, 25.9, 2.6, PI / 2, PI, 5)];
/** fundo da piscina: rampa de 5 m da beira até meio metro de água */
export const fundoDaPiscina = (u, v) => { const d = -beira(PISCINA, u, v); return d <= 0 ? BAIXO : mix(BAIXO - 0.02, FUNDO, li(d / 4.6)); };
/** calçadão da piscina e, depois das coberturas, o terreno dos quiosques */
export const DECK = [[-1.7, -5.2], [60.6, -5.2], [60.6, 32], [-1.7, 32]];
/** patamar de cima: pisos dos brinquedos, praça, labirinto, pátio do castelo */
export const PATAMAR = [[-9.6, 51.4], [-2.2, 46], [-1.5, 39.7], [11, 39.7], [32, 40.4], [60, 41.4], [76, 43.4], [92, 52], [104, 54], [112, 56], [108, 62.5], [99.5, 67], [91, 74], [88.4, 80.5], [80, 77], [64, 79.6], [40, 80], [17, 81], [-14, 82.4], [-20.4, 80], [-22.4, 73], [-15, 59]];

// ─── pisos ───
/** piso xadrez dos brinquedos e o murinho branco em volta do alto dele */
export const XADREZ = [[-21, 74], [-19.6, 78.2], [-14, 81], [14, 79], [16.5, 75], [13.6, 56], [11, 41], [-10, 52], [-14, 60]];
export const MURINHO = [[-15.6, 63], [-19, 70], [-21.1, 74], [-21, 76.4], [-19.6, 78.6], [-17, 80.2], [-14, 81.1], [0, 80.1], [14.2, 79]];
export const COR_XADREZ = [0xe3bf3e, 0xb23238, 0x3f8f58, 0x3f8fc4, 0xa9abad];
export const PRACA = [[11, 40.2], [13.6, 56], [16.5, 75], [37, 73.4], [38.8, 68], [39, 58], [43, 51.6], [49.6, 48.4], [53, 47.4], [60, 47.6], [60, 42]];
/** canteiros da praça: folhagem baixa com flor, beirada amarela clara */
export const CANTEIROS = [[[16.4, 53.4], [18.4, 53.2], [20.6, 71.6], [18.6, 72]], [[16.6, 46], [17, 48], [37.2, 45.2], [36.8, 43]], [[35, 49.6], [37.2, 50], [38, 55], [37.2, 60], [37.4, 65], [38.2, 69.4], [36.2, 69.6], [35.2, 65], [35, 60], [35.8, 55]]];
export const QUADRA_VERDE = [[20.4, 57.4], [33, 56.4], [34, 70.6], [21.4, 71.6]], QUADRA_AZUL = [[20, 51], [30.4, 50.2], [30.9, 55.8], [20.5, 56.6]];
export const GUARDASOIS = [[23.6, 61, 0xf2f0ea], [30.4, 60.6, 0x2d5fb0], [24.3, 67.6, 0x2d5fb0], [31, 67.2, 0xf2f0ea]];

// ─── labirinto de cerca viva ───
export const LABIRINTO = { u: 53, v: 63, alto: 1.5, /** [raio do meio, largura, aberturas (graus a partir do lado da avenida, virando para o castelo)] */ aneis: [[3.1, 0.7, [-4, 167]], [5.1, 0.7, [-142, 63]], [7.1, 0.7, [-31, 143]], [9.1, 0.7, [-112, 67]], [11.1, 0.75, [-12.6, 171]], [13, 1, [-43, -162, 92]]], vao: 1.7, calcada: [13.7, 16.2] };
/** dentro de alguma cerca do labirinto, com folga f */
export const naSebe = (u, v, f = 0.14) => { const a = u - LABIRINTO.u, b = v - LABIRINTO.v, r = Math.hypot(a, b); if (r > 14.5 || r < 2) return false; const g = Math.atan2(a, b) * 180 / PI; return LABIRINTO.aneis.some(([R, w, ab]) => Math.abs(r - R) < w / 2 + f && !ab.some((q) => { let d = Math.abs(g - q) % 360; if (d > 180) d = 360 - d; return d * PI / 180 * R < LABIRINTO.vao / 2 - f; })); };

// ─── castelo ───
export const CASTELO = { fora: [[90.2, 80.8], [91.2, 75.3], [99, 68], [107.5, 63.5], [116.3, 61.3]], dentro: [[86.9, 79.6], [88.3, 73.6], [96.6, 65.3], [106.1, 60.2], [115.3, 58]], /** torres: [u, v, raio, altura até o cone, tipo] */ torres: [[91.2, 75.3, 1.15, 7.6, 1], [99, 68, 1.15, 7.6, 1], [90.2, 80.8, 0.75, 5.4, 0], [116.3, 61.3, 0.75, 5.4, 0]], parede: 4.6 };
/** chão da frente do castelo: desce da calçada da avenida até o portão */
const DESCE = (v) => mix(-4.72, -2.45, li((v - 70) / 29));
export const FRENTE = [[90.4, 82], [91.6, 76], [99, 69], [107.5, 64.4], [116, 62.4], [120.6, 66], [123, 74], [123.6, 86], [121.6, 98.6], [112.6, 99], [104, 98.6], [96, 93], [92, 88]];
export const RODA_F = [113, 82.5, 18.6];

// ─── prédios: cantos no sentido de quem dá a volta ───
export const LANCHONETE = [[19.4, 78.6], [36, 77], [37.4, 88], [20.6, 89.8]], PLATAFORMA = { R: [[16.6, 75.4], [38, 73.6], [39.4, 88.6], [17.8, 90.4]], y: -3.95 }, SANITARIOS = [[21, 93.6], [34.6, 92.4], [35.2, 99.6], [21.6, 100.8]];
export const CASA_B = [[74, 54.4], [87.4, 50.6], [90.6, 61.4], [77.2, 65.4]], CASA_C = [[95.6, 45.6], [106.4, 46.6], [105.4, 56.6], [94.4, 55.8]], GALPAO = [[-17.2, 25], [-20.6, 21.6], [-8.8, 7], [-4.9, 11.4]];
/** quiosques: [u, v] do meio, telhado de duas águas 3,6 × 4,6; o grande fica na beira do lago */
export const QUIOSQUES = [[68.5, 28], [69, 20.4], [70, 12.4], [71.4, 4.6], [75.8, 28.4], [76.4, 21], [77.2, 13], [78.2, 5.2], [83.4, 29], [84.3, 22], [85.2, 14.4], [86.2, 6]], QUIOSQUE_G = [64, 0.6, 5.4, 7.4];

// ─── toboágua ───
export const TOBOAGUA = { base: [-28.2, 39.6], dir: [-0.5318, 0.8469], comp: 66, pista: 1.62, cores: [0xc8322f, 0x2f8f4a, 0xe8792b, 0x2b4fb0], piscina: [[-37.6, 34.6], [-38.4, 31.4], [-37, 28], [-33.6, 25.6], [-29.2, 25.4], [-25, 27.6], [-21.6, 31.8], [-20, 36.6], [-21.8, 41.2], [-27, 43.4], [-33.6, 39.4]], nivel: -6.9 };
{ const T = TOBOAGUA; T.lado = [T.dir[1], -T.dir[0]]; } // para o lado da escada
/** [metros ao longo, metros para o lado da escada] */
export const noToboagua = (u, v) => { const T = TOBOAGUA, a = u - T.base[0], b = v - T.base[1]; return [a * T.dir[0] + b * T.dir[1], a * T.lado[0] + b * T.lado[1]]; };
export const doToboagua = (s, d) => { const T = TOBOAGUA; return [T.base[0] + s * T.dir[0] + d * T.lado[0], T.base[1] + s * T.dir[1] + d * T.lado[1]]; };
/** altura da calha: sai quase plana do alto, cai mais forte no começo e chega rasa na água (foto do pé da rampa) */
export const calha = (s) => { const t = li(s / TOBOAGUA.comp); return mix(-6.55, -0.15, t ** 1.18 + 0.045 * Math.sin(t * PI * 3) * (1 - t)); };

// ─── caminhos de concreto: [linha, meia largura] ───
export const RAMPA = { u0: -4.7, u1: -2.3, v0: 9, v1: 49.4 }; // passagem entre a piscina e o gramado, sobe da beira do lago ao piso xadrez
export const naRampa = (v) => mix(BAIXO, ALTO, li((v - RAMPA.v0) / (RAMPA.v1 - RAMPA.v0)));
export const ESCADA_K = { a: [73.8, 33.4], b: [73.8, 39.6], m: 1.75, n: 15 };
export const CAMINHOS_K = [[[[-3.5, -7.6], [-3.5, 9]], 1.2], [[[-4.6, 33], [-12, 33.2], [-19.4, 34]], 0.9], [[[-4.6, 19.5], [-9.6, 17]], 0.8], [[[60, 43.4], [68, 43.2], [75, 43.6], [84, 45.6], [90.4, 51.2], [93, 58]], 1.5], [[[61.9, 42], [61.9, 32], [61.9, -5]], 1.1], [[[62, 32.2], [73.8, 32.6], [92, 34.2], [102, 35.4], [106.6, 37.6], [109.4, 42], [110.4, 50], [108.4, 56.4], [104.6, 58.6]], 1.15], ...[24.6, 16.6, 8.8].map((v) => [[[61.9, v], [74, v + 0.5], [88, v + 1.4]], 0.7]), [[[88.6, 32.6], [89.4, 20], [91, 4]], 0.8], ...[[72.6, 73.6], [80.4, 81.2]].map(([a, b]) => [[[a, 31.8], [b, 3.4]], 0.7])];
/** calçadão vermelho e cinza que sai do pátio do castelo e acompanha a avenida até o alto do toboágua */
export const CALCADAO = [[90, 70.5], [84.4, 72.6], [79, 73.2], [73.4, 76.6], [66, 81.4], [58, 85.4], [46, 89.2], [39.6, 90.6], [30, 91], [18, 92], [8, 95], [-4, 98], [-20, 100.6], [-40, 103], [-55, 104.4]];
export const PATIO = [[90.6, 52], [98, 57.6], [105.6, 58.2], [108, 60.2], [99.4, 69.2], [91.8, 76.3], [88.6, 79.6], [86, 79], [84.8, 72], [78.6, 68.4], [73.4, 68.6], [70.4, 66], [76.4, 66.8], [91.4, 62.4], [88, 50]];

// ─── cercas de tela verde: [linha, altura] ───
export const CERCAS_K = [[[[-1.6, 32.3], [-1.6, -5.2]], 1.8], [[[-1.6, 38.2], [20, 39.1], [40, 39.9], [60, 40.9]], 1.9], [[[60.8, 40.8], [60.8, 33.4]], 1.9], [[[-1.6, 32.3], [-1.6, 38.2]], 1.9]];
/** sebe escura da beira do lago */
export const SEBE_K = [[-1.4, -5.3], [60, -5.3]];
export const CAIXA_DAGUA = [2.5, 101.6];
export const MASTROS = [[8, 82.6], [28.6, 37], [50, 45.4], [92.4, 30], [118.6, 57.8], [-3, 36.4], [30, -7], [68.6, 42], [-34, 79], [84, 82], [-46, 42]];
/** palmeiras triangulares em fileiras, palmeiras da praça e sibipirunas da avenida */
export const PALMEIRAS = [...Array.from({ length: 12 }, (_, i) => [-50 + i * 5.2, 97.4 - i * 0.32 + (i % 2)]), ...Array.from({ length: 9 }, (_, i) => [-45 + i * 5, 92.4 - i * 0.2 + (i % 3) * 0.6]), ...Array.from({ length: 9 }, (_, i) => { const [u, v] = doToboagua(12 + i * 5.4, 9.6 + (i % 2) * 0.8); return [u, v]; }), ...Array.from({ length: 7 }, (_, i) => { const [u, v] = doToboagua(20 + i * 5.6, 13.4 + (i % 2)); return [u, v]; })];
export const PALMEIRAS_P = [[35.9, 52.2], [36.6, 57.4], [36.2, 62.4], [37, 67.2], [41, 84.2], [47, 82.6], [72.4, 40.6], [66.4, 38.6], [79.6, 39.8], [84, 41.4], [88.4, 42.6], [71, 50], [71.8, 57]];
export const SIBIPIRUNAS = Array.from({ length: 16 }, (_, i) => [-62 + i * 9.9, 107 - (i % 3) * 0.5]).filter(([u]) => !(u > 100 && u < 124));

// ─── chão: patamares e barrancos por cima do relevo do satélite (usado só por scripts/ecologico/relevo-dos-pedalinhos.mjs) ───
const plano = (h, R, y, folga, some, u, v) => { const d = beira(R, u, v) - folga; return d > some ? h : mix(typeof y === 'function' ? y(u, v) : y, h, sv(d / some)); };
export function chaoCrianca(h, x, z) {
  const [u, v] = naCrianca(x, z); if (u < -84 || u > 134 || v < -16 || v > 112) return h;
  { const [s, d] = noToboagua(u, v), T = TOBOAGUA; if (s > 0.5 && s < T.comp + 14) { const y = s > T.comp - 1 ? calha(T.comp) - 0.35 : calha(s) - 0.55, k = Math.max(0, -3.6 - d, d - 8.4) + Math.max(0, s - T.comp - 8) * 1.2; h = mix(y, h, sv(k / 9) ); } }
  h = plano(h, TOBOAGUA.piscina, TOBOAGUA.nivel, 2.6, 5, u, v);
  h = plano(h, PATAMAR, ALTO - 0.05, 0.3, 8, u, v);
  h = plano(h, [[15, 75], [39.6, 73.4], [40.6, 91], [16, 92]], (a, b) => mix(ALTO - 0.05, -3.97, sv((b - 76) / 12)), 0, 3, u, v); h = plano(h, SANITARIOS, -3.25, 1.2, 2.6, u, v);
  h = plano(h, FRENTE, (a, b) => DESCE(b), 1, 4, u, v);
  // gramado entre o piso xadrez e a passagem: acompanha a rampa
  if (u < -2.4 && u > -16 && v > RAMPA.v0 && v < RAMPA.v1 + 1) h = mix(naRampa(v) - 0.04, h, sv((-4.9 - u) / 9));
  h = plano(h, GALPAO, BAIXO + 0.05, 1.6, 4, u, v);
  const baixo = BAIXO - 0.05;
  if (u >= 61.4) { if (v < 40.5) h = mix(baixo, h, Math.max(li((v - 32.8) / 6.8), sv((u - 91) / 9), sv((1 - v) / 7))); }
  else if (u > -4.9 && v < 39.7 && v > -7.2) { const y = v < -5.3 ? mix(baixo, h, sv((-5.3 - v) / 1.9)) : v < 32.6 ? baixo : v < 37.9 ? mix(baixo + 0.55, -6.05, li((v - 32.6) / 5.3)) : mix(-6.05, ALTO - 0.05, li((v - 37.9) / 1.8)); h = u < -2.6 ? mix(h, y, li((u + 4.9) / 2.3)) : y; }
  { const d = beira(PISCINA, u, v); if (d < 1.4) h = Math.min(h, mix(BAIXO - 1.2, baixo, li(d / 1.4 + 0.2))); } { const d = beira(TOBOAGUA.piscina, u, v); if (d < 0.8) h = Math.min(h, TOBOAGUA.nivel - 1.3 + 1.2 * li(d / 0.8)); }
  return h;
}
/** dentro da cerca do Parque da Criança: aqui nenhuma árvore solta é sorteada */
export const TERRENO_K = [[-78, 106], [-66, 82], [-46, 48], [-42, 30], [-30, 20], [-14, 4], [-4, -8], [62, -8], [96, -8], [112, 14], [124, 40], [126, 62], [126, 101], [96, 104], [40, 106], [-40, 109]];
export const naCercaK = (x, z, f = 0) => { const [u, v] = naCrianca(x, z); return u > -80 - f && u < 128 + f && v > -9 - f && v < 110 + f && (dentroDe(TERRENO_K, u, v) || (f > 0 && beira(TERRENO_K, u, v) < f)); };
