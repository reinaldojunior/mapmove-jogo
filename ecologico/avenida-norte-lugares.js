// O lado de lá da avenida da margem norte, do supermercado até a esquina da ponte: onde fica cada coisa. Só números, para o jogo e para os testes. O desenho está em avenida-norte.js.
// MEDIDO: satélite das telas enviadas pelo dono do jogo (30/12/2026), encaixado na alça e conferido na esquina da ponte, 600 m depois (sobra de 2 a 4 m, corrigida aqui). VISTO: 52 telas do Street View de abril de 2025.
// SEM NOME de propósito: supermercado, restaurantes, painel, prédios e placas de rua. O grafite do muro é desenho nosso.
// APROXIMADO: alturas (contadas em andares e degraus), o que há atrás dos muros, casas das ruas de cima.
import { guiaNorte } from './norte.js';

export const LARGURA_AV = 14.6; // da boca da alça para o leste: três faixas e a de estacionar
// ruas que sobem e as duas de cima: [linha do meio, meia largura, calçada]
export const RUAS_N = [
  [[[-66, -103], [-66.5, -155], [-68, -262]], 4.3, 2.4], [[[-6.5, -98.6], [-4, -151], [-1, -262]], 3.9, 2.4], [[[55.5, -92], [58, -149], [63, -262]], 3.9, 2.4], [[[111, -90.6], [113, -149], [118, -262]], 4.3, 2.6], [[[178, -149], [182, -262]], 3.7, 2.2], [[[240, -148], [246, -266]], 3.7, 2.2],
  [[[-82, -155.4], [0, -151], [60, -149], [110, -149], [180, -149], [235, -148.4], [262, -147.6], [280, -151], [296, -156], [303, -162], [306, -171], [310, -209], [317, -260]], 4.4, 2.2],
  [[[246, -266], [317, -260], [375, -254], [450, -244], [504, -246], [548, -249]], 4.2, 2.2]];
export const BOCAS = [[-70.6, -61.4], [-10.8, -2.2], [51.2, 59.8], [106.2, 115.8]]; // onde a calçada da avenida se abre
// avenida de lado que sobe entre a caixa d'água e o terreno vazio: beira de cá, beira de lá e o canteiro
export const LADO_A = [[487, -200.6], [503.7, -208.6], [515, -219], [531.8, -231.5], [548.6, -243.9], [566, -256]], LADO_B = [[541, -200.8], [547, -214], [559, -226], [581.3, -242.6], [597, -256], [610, -268]], CANTEIRO_LADO = [[517, -208], [525.7, -214.3], [541.4, -224.6], [552.5, -231.8], [568.2, -243.1], [577.3, -252.6]];
export const CAIXA_DAGUA = [563, -215], MERCADO = { x0: 575, x1: 707, z: -212, fundo: 24 };
const g = guiaNorte;
// muro do condomínio: alto e reto junto da calçada a oeste; depois, mureta, barranco de grama e muro atrás, até a curva da escadaria
export const MURO_RETO = [117.5, 158], MURO_RECUO = [158, 246], ESCADA = [257, g(257) - 3.4, 0.36];
export const TORRES_AMARELAS = [[137, -115.5, 27, 17, 33], [187, -128, 27, 17, 33]], TORRE_BRANCA = [83, -131, 30, 25, 37];
export const MURO_BRANCO = [61.4, 105]; // muro liso de 6 m
export const CASA_AMARELA = [8.4, -107.4], CERCA_VIVA = [-1.4, 23], GRAFITE = [23.4, 45];
export const BAR = [-35, -12], TIJOLINHO = [-59.5, -40.5]; // restaurantes, de x a x
export const TERRENO = [314, 482], PAINEL = [314.6, g(314.6) - 9.4, 0.9], CHORAO = [303, g(303) - 5.4];
export const MONTE = [461, 485] /* barro remexido na esquina, de x a x */, TERRA_LADO = [[491, -207], [503, -215.4], [514, -225.6], [528, -236]] /* o mesmo barro, subindo pela rua de lado */, TERRA_NUA = [[457, -209, 23, 5.5, -0.28], [479, -226, 9, 6, 0.4], [359, -192, 8, 5, 0.5], [434, -222, 6, 9, 0.2], [500, -224, 7, 3.4, -0.7], [342, -205, 9, 4, 0]];
export const POSTES_LUZ = [-52, -18, 16, 47, 73, 100, 128, 158, 189, 220, 253, 284, 315, 347, 380, 412, 445, 476]; // de concreto, com os fios, na calçada
export const BARCOS_N = [130, 172, 214, 256, 298, 340, 382, 424, 462]; // postes brancos de braço azul no canteiro da ciclovia
export const zPoste = (x) => g(x) - 0.55;
// nada da cidade genérica em cima disto
const longe = (P, x, z) => { let m = 1e9; for (let i = 1; i < P.length; i++) { const [a, b] = [P[i - 1], P[i]], u = b[0] - a[0], v = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * u + (z - a[1]) * v) / (u * u + v * v))); m = Math.min(m, Math.hypot(x - a[0] - u * t, z - a[1] - v * t)); } return m; };
export const longeDaRuaN = (x, z) => Math.min(...RUAS_N.map(([P, l]) => longe(P, x, z) - l), longe(LADO_A, x, z), longe(CANTEIRO_LADO, x, z) - 9, longe(LADO_B, x, z));
export const livreNorte = (x, z, r = 0) => longeDaRuaN(x, z) > r + 1.6 && !(x > 306 - r && x < 520 + r && z > -250 - r) && !(z > -146 - r && x > -84) && !(x > 540 && x < 720 && z > -252 - r) && !(x > 66 - r && x < 104 + r && z > -196) && !(x > 122 - r && x < 172 + r && z > -198);
// [x, z, raio, altura, , tom, espécie]
const rua = (x, r, h, e) => [x, g(x) - 1.5, r, h, 3, undefined, e];
export const ARVORES_NORTE = [
  rua(-1.2, 1.6, 4.4, 'moca'), [-11.4, -108.4, 3.4, 8.4], [48.6, g(48.6) - 4.6, 3, 6, 3, undefined, 'mangueira'], [26.5, g(26.5) - 7.4, 2.6, 8.4, 4, undefined, 'palmeira'], rua(33, 1.5, 3.4, 'moca'), rua(68, 1.5, 4.4, 'moca'), rua(82, 1.6, 4.2, 'moca'), rua(94, 1.5, 4.8, 'seca'), [101, -114, 2.6, 10, 4, undefined, 'palmeira'], [101.4, -119, 2.6, 9.4, 4, undefined, 'palmeira'], [104, -130, 3, 8],
  rua(119.6, 2.4, 5.4, 'mangueira'), rua(124.6, 1.5, 4), rua(138.5, 2.8, 7), rua(151, 1.9, 5, 'mangueira'), rua(163, 2, 5), rua(176, 1.6, 6, 'moca'), rua(197, 1.8, 6), rua(209, 2.4, 7), rua(217, 2.8, 7.6), rua(229, 2.6, 7.4), rua(242, 2.3, 5.6, 'mangueira'),
  [263, g(263) - 6, 2, 4.6], [272, g(272) - 5, 2.4, 5], [279, g(279) - 4.4, 2, 4], [288.6, g(288.6) - 2.2, 2.2, 5], [309, g(309) - 9, 3, 7],
  [438, -236, 5, 9], [444, -232, 4.4, 8], [431, -233, 4, 8], [450, -236, 4, 7.6], [401, -221, 3.4, 6], [396, -208, 3, 5.4], [411, -243, 3.4, 7], [376, -243, 3, 6.4], [488, -238, 3, 7], [503, -238, 3.4, 7.6],
  [549, -204.8, 1.4, 3.8, 3, undefined, 'moca'], [594.5, -207, 2, 5], [627, -205.6, 2.2, 5.4], [652, -205.8, 2, 5], [680, -206, 2.2, 5.4]];
export const CIPRESTES = [[28.6, g(28.6) - 9, 9], [30.6, g(30.6) - 9.4, 10], [32.6, g(32.6) - 9, 9.4], [455, -252, 8], [462, -251.6, 9], [469, -251.4, 8.6], [476, -251.4, 9.4], [483, -251.6, 8.8], [490, -252, 9.2], [-57, g(-36) - 5.2, 4], [-61, g(-36) - 9, 4.4]];
