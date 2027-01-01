// O lado de lá da Av. Eng. Fábio Roberto Barnabé, do supermercado (x = 738) até a esquina da avenida do fundo (x = 1155): só números. O chão está em quarteirao-chao.js, as peças em avenida-leste.js.
// MEDIDO: 45 telas do Street View mandadas pelo dono (abril de 2025; uma de março de 2023), cada uma encaixada no satélite pelo mapinha dela (erro de centímetros entre elas), e cada muro, poste e palmeira cruzado de duas ou mais telas (erro de 0,3 a 1,5 m); ruas e telhados pelo satélite.
// APROXIMADO: fundos dos prédios, nível da água do córrego, casas atrás do primeiro muro, espécie das árvores. Nada de marca, nome de loja, anúncio, bandeira ou pichação: placas, painéis e totem ficaram lisos.
const li = (t) => Math.max(0, Math.min(1, t)), sv = (t) => { t = li(t); return t * t * (3 - 2 * t); };

// ─── ruas ───
/** guia da avenida do lado do parque, de x = 740 para o leste */
export const GUIA_LESTE = [[740, -206.2], [752, -211], [768, -221.4], [783, -234.2], [801.1, -253.1], [832.4, -286.2], [855.6, -309.2], [875.9, -328.6], [893, -344.6], [905, -354.6], [925, -367], [945, -376], [957, -379], [970, -380.2], [985, -380.7], [1000, -380.5], [1020, -380.2], [1047, -379.3], [1060, -377.8], [1080, -376], [1100, -375.4], [1130, -373.6], [1160, -371.6], [1220, -372], [1340, -379]];
/** largura do asfalto, de guia a guia: 14,65 m na frente do mercado (baia de ônibus), 10,9 m, em três faixas, dali para a frente, e 9,6 m na curva da lanchonete (postes e guia das telas) */
export const LARGURA = (x) => 14.65 - 3.75 * sv((x - 742) / 23) - 1.3 * sv((x - 872) / 28) * (1 - sv((x - 950) / 35));
/** a guia do parque onde a alça da avenida do fundo encosta: sai da avenida em x = 1000 e termina na avenida do fundo */
export const BEIRA_ALCA = [[1010, -379.2], [1022, -377.4], [1035, -375.6], [1048, -372.9], [1060, -370.6], [1074, -367.5], [1099, -360.5], [1115, -355], [1127, -349], [1137, -344.3], [1147, -337], [1151, -332.6], [1153.3, -327], [1153.8, -318]];
export const LARGA_ALCA = 7.3;
export const PRIMAVERAS = [[850.5, -314], [845.5, -322], [840.5, -329], [827, -346], [803.5, -375.6], [781, -403], [766, -428], [750, -462]];
/** retorno: sai da avenida depois da ponte, dá a volta por cima do córrego e entra na Rua das Primaveras */
export const RETORNO = [[897, -357], [887, -360], [877, -361.8], [869, -365], [858, -376.5], [846, -389.5], [837, -394.3], [827, -393], [815, -386], [804, -378]];
export const CAMELIAS = [[1003, -390.5], [990, -392], [978, -395.2], [965, -398.2], [951, -402], [933, -408], [911.5, -415.6], [880, -428.3], [866, -434.5], [848, -446], [836, -458]];
export const HELENA = [[911, -416], [911, -466]];
/** altura da Rua das Camélias: mais alta que a avenida, encontra com ela em x = 987 (poste e gramado das telas) */
export const ALTO_CAMELIAS = [[911, 1.7], [933, 1.3], [951, 0.9], [965, 0.1], [976, -0.7], [987, -1.5], [1003, -1.9]];
// calçadas soltas da guia: [linha, meia largura]
export const TRILHO_N = [[924, -379.8], [935, -385.3], [945, -388.4], [955, -391.4], [964, -393.7], [972, -392.4], [981, -390.7]]; // corta o gramado e vira a calçada da rua de cima
/** guia do pé do barranco, da rua de cima até a avenida */
export const GUIA_BARRANCO = [[966, -401.7], [978, -398.8], [990, -395.5], [1000, -393.3], [1010, -392.1], [1022, -391.4]];
export const CANTO_O = [[822.6, -291.8], [835.3, -304.4], [842.6, -311.7], [844.2, -314.2], [843.6, -317.2], [842.1, -319.6], [837.1, -326.6], [830, -335.6], [828.3, -334.3], [834.6, -325.5], [836.4, -320], [837.4, -314], [834.6, -308], [820.6, -294]];
export const MEIO_FIO_O = [[828.3, -334.3], [834.6, -325.5], [836.4, -320], [837.4, -314], [834.6, -308], [826.6, -299.8]]; // beirada do gramado alto da esquina
export const CANTO_L = [[854.4, -323.3], [851.6, -320.8], [849.8, -321.8], [848.9, -324.4], [843.9, -331.4], [838, -339], [839.8, -340.4], [846.4, -332.6], [852.6, -325.2]];
export const CANTO_R = [[898.8, -363.8], [902.6, -366.6], [901.2, -368.9], [886, -369.2], [885.4, -367], [893, -366]];
export const BOCA_R = [[888.4, -353], [899, -363.8], [893, -366], [884, -365.8], [880, -361], [880, -357]];
/** onde a calçada e a guia de lá param: bocas de rua */
export const BOCAS_N = [[842.6, 851.6], [888, 899], [979.8, 1022], [1087, 1099], [1150, 1164.5]];

// ─── água ───
/** o córrego a céu aberto entre a Rua das Primaveras e o retorno; passa por baixo da avenida e cai na lagoa */
export const CORREGO = [[862.6, -334.6], [857.6, -341.6], [850.6, -353.4], [841.6, -368.4], [828.6, -381.4], [817.6, -392.2], [811.6, -388], [821, -378.8], [833.6, -366.6], [843.6, -351.4], [851.4, -338.6], [856.8, -331.6]], NIVEL_CORREGO = -7.4;
/** muretas de balaústres das pontes: [pontas, vãos, desenho leve?] */
export const BALAUSTRES = [[[[857.8, -330.6], [866, -337.6]], 5], [[[871.6, -310.4], [873.7, -312.8]], 1], [[[873.7, -312.8], [877.3, -316.6]], 2], [[[877.3, -316.6], [881.2, -322]], 3], [[[824.6, -385.8], [811.2, -377.1]], 7, 1], [[[818.8, -394.9], [805.4, -386.1]], 7, 1]];

// ─── lotes ───
export const LOTE_R = [[881, -369], [900.6, -369.4], [927, -385], [917, -405], [893, -402], [868, -386]];
/** alto do barranco, onde fica o muro branco; e o do galpão de arquibancada */
export const CRISTA = [921, 986, -468, -420.5, 6.6], CRISTA_G = [988, 1038, -468, -431, 8.7];
/** quintal: chão de lote sem gramado */
export const QUINTAIS = [[[740, -236], [765, -243], [798, -283], [812, -304], [824, -300], [831, -309], [829, -321], [800, -355], [760, -400], [740, -462]], [[1063, -409], [1090, -409], [1090, -470], [1063, -470]], [[1100, -411], [1152, -411], [1152, -470], [1100, -470]], [[866, -437], [905, -428], [905, -470], [840, -470]], [[818, -428], [846, -402], [864, -420], [836, -447]]];
/** chão do quarteirão das torres (y por x): acompanha a rua */
export const QUADRA_O = [[760, -236], [766, -240], [800, -279], [816, -296], [824, -297.6], [833, -305], [835, -314], [832, -323], [808, -354], [770, -380], [745, -330], [745, -262]], ALTO_O = [[766, 0.1], [798, -0.5], [815, -1.1], [833, -1.75]];

// ─── muros e prédios ───
export const MURO_MARROM = [[765.8, -242.7], [798.3, -283]], TOPO_MARROM = [10.2, 12.9];
export const FRENTE_BRANCA = [[796.6, -285.6], [812.4, -304.2]];
/** muro branco baixo, com a curva da esquina */
export const MURO_BRANCO = [[812.4, -304.2], [814, -301.7], [819.5, -301], [820, -299.5], [823.4, -298.5], [826.4, -299.2], [828.8, -300.7], [830.5, -305], [831.7, -308.4], [832.2, -312], [831, -316], [829.2, -321.5], [822, -328.8], [811, -341.5]];
/** canto da lanchonete na avenida e o rumo da frente comprida */
export const LANCHONETE = { x: 903.6, z: -374.6, a: Math.atan2(-9.4, 16), l: 18.6, f: 14 };
export const MURO_TIJOLO = [[1062.9, -409], [1062.9, -390.9], [1083.7, -391.1], [1087, -393.4], [1088, -398], [1088, -409]];
/** só vista, no lugar dos prédios de sorteio que havia aqui: [x, z, comprimento, largura, altura, giro, parede, telhado, laje?] */
export const VISTA_LA = [[840.4, -424, 36.8, 23, 6.2, 0.766, 0xe9e7e0, 0xf0f0ec, 1], [940, -436.5, 20, 30, 4.2, 0, 0xe4e4de, 0x6f86a0], [966, -429.4, 31, 15, 3.8, 0, 0xf0f0ec, 0xf2f2ee, 1], [1069.6, -417.4, 12.4, 15, 6.8, 0, 0xe6e2d2, 0xa86148], [1081.4, -417.4, 10, 15, 6.2, 0, 0xe2cfa0, 0xb0603f], [1074.6, -438, 22, 20, 5.6, 0, 0xd9cbb2, 0xa5573d], [1111, -420, 20, 16, 4.4, 0, 0xefe9dc, 0xb5573a], [1137, -420.6, 26, 17, 4.8, 0, 0xe3d6ba, 0xa84e34], [1112, -443, 22, 20, 5.2, 0, 0xe9e0cc, 0xa86148], [1138, -444, 25, 20, 6.4, 0, 0xd8d4c9, 0xb0b2b0, 1], [892, -445, 25, 18, 4.6, 0, 0xe9e0cc, 0xa5573d], [1181, -411, 23, 18, 5.2, 0, 0xece6d8, 0xb5573a]];

// ─── postes, placas ───
/** postes de concreto com cruzeta: [x, z, altura, transformador?, luz? (1 = braço para a avenida, 2 = dos dois lados)] */
export const POSTES_LA = [[780.9, -250.5, 9.8, 0, 1], [814.8, -284.9, 9.8, 0, 1], [824.5, -295, 9.8, 1, 0], [841.4, -311.8, 9.8, 0, 1], [876.5, -344, 10.5, 0, 1], [908.6, -369.2, 10, 0, 1], [940, -384.8, 10.4, 0, 1], [975.2, -391.1, 10, 0, 2], [1019.5, -392.6, 10, 0, 1], [1063.5, -388.9, 11, 0, 1], [1104, -388, 10, 0, 1], [1140, -385, 10, 0, 1]];
/** postes da rua de cima e das travessas, sem fio para a avenida: [x, z, altura] */
export const POSTES_SOLTOS = [[839.3, -321.5, 10.4], [976.6, -401.1, 10], [921, -390, 9.4], [1148.6, -361, 9.6]];
export const MADEIRAS = [[833.4, -315.1, 7.9], [850.9, -330.4, 6.2], [1145.1, -327.9, 6.5]];
/** postes de arco azul: do lado do parque, no gramado de cima e no canteiro da avenida do fundo */
export const ARCOS_L = [[789.8, -234.2], [829.7, -274.3], [847.2, -333], [890, -332.8], [926, -360.3], [962.5, -373.3], [951.3, -395.2], [1007, -375], [1050, -371.2], [1099.6, -357.9]];
/** canteiro da avenida do fundo (telas de 2025 e satélite): z de cada cipreste e de cada poste de arco */
export const CANTEIRO_L = { ciprestes: [-354, -343.5, -335.5, -326.6, -318, -309, -289.4, -281, -273, -268.4, -261, -247, -240.5, -226, -217.5, -208, -200.5], arcos: [-362, -335, -297.7, -262.5, -227] };
/** mureta de balaústres dos dois lados da avenida do fundo, onde ela passa por cima da água: [z de, z até] */
export const PONTE_FUNDO = { lago: [-270.6, -261.6], leste: [-281, -254] };
/** postes de madeira e de concreto do lado do lago, na avenida do fundo: z de cada um; o de -208 tem transformador */
export const POSTES_LAGO = [-208.3, -244.2, -280.2, -322.1];
/** cartaz liso da esquina, totem liso da lanchonete, placas aéreas e ponto de ônibus */
export const CARTAZ = { a: [834.5, -308.6], b: [833.2, -316.4], h: 3.2, y: 3 }, TOTEM = { x: 939.2, z: -391.7 }, PONTO = { x: 764, z: -237, a: -0.76 };

// ─── plantas ───
const P = (x, z, r, h) => [x, z, r, h, 'palmeira'];
export const PLANTAS_LA = [
  // coqueiros de tronco anelado na frente do muro marrom, jerivás na frente do prédio branco
  P(770.2, -248.1 + 1.6, 1.9, 7.4), P(772.8, -250.6, 1.9, 8), P(777.8, -255.6, 1.9, 8.4), P(785.2, -264.4, 1.9, 7.8), P(793.2, -267.4, 1.9, 8.6), P(795.6, -271.2, 1.9, 7.6), P(798.6, -275.4, 1.9, 7),
  P(799.6, -284.6, 1.6, 5.2), P(801, -286.2, 1.6, 5.6), P(804, -287, 2.5, 8.2), P(808.4, -292.6, 2.4, 7.6), P(811.4, -296, 2.3, 7.2), P(815.4, -298.4, 2.4, 7.8), P(806.2, -290.4, 1.6, 3), P(812.8, -298.2, 1.6, 2.8), P(817, -308, 3, 10.4), P(822.6, -310, 2.8, 9.2), P(832.6, -320.4, 2.4, 6.3), P(811.4, -345, 2.3, 6), P(805.8, -352, 2.3, 6.4),
  // lanchonete e gramado de cima
  P(942.8, -393, 2.9, 9), P(927.6, -394, 2.5, 8), P(934, -396, 2.3, 6.6),
  // córrego, triângulo do retorno e Rua das Primaveras
  [871.3, -352, 4.6, 8.6, 'mangueira'], [877, -354.6, 1.7, 4.2, 'moca'], [867.4, -345, 2, 4.8, 'larga'], [844.4, -340, 3.4, 7.2, 'sibipiruna'], [833.4, -353.4, 3.2, 7, 'larga'], [823.4, -367, 2.8, 6.4, 'larga'], [847, -375, 3.8, 7.6, 'mangueira'], [855.4, -363.4, 4.6, 8.4, 'larga'], [815.4, -356.6, 3.2, 7, 'sibipiruna'], [805.8, -372, 2.6, 6, 'larga'],
  [787.4, -412, 4.6, 8.6, 'mangueira'], [794, -404.6, 5, 9, 'larga'], [803, -409, 4.4, 8.4, 'sibipiruna'], [809, -402, 4, 8, 'mata'], [817, -407.6, 4.8, 8.8, 'larga'], [822, -414, 4.2, 8.2, 'mangueira'], [797, -420, 5, 9.2, 'larga'], [806, -428, 5, 9.4, 'mata'], [792, -432, 5, 9, 'sibipiruna'], [800, -441, 4.6, 8.8, 'larga'], [813, -420, 4.4, 8.6, 'mata'], [869, -400, 4.6, 7.6, 'mangueira'], [833, -401.6, 2.8, 6, 'larga'], [790.6, -366, 3.4, 7, 'larga'], [782, -376, 3.6, 7.2, 'sibipiruna'], [772, -392, 4, 7.8, 'larga'],
  // barranco
  [947, -415.6, 5.4, 9.8, 'tipuana'], [935.6, -416, 4, 6.4, 'mangueira'], [955.6, -455, 5, 9, 'larga'], [1026.7, -419, 4, 6.4, 'tipuana'], [1014.6, -412, 3.2, 5.6, 'larga'], [1045.6, -461, 5, 9, 'larga'],
  // esquina de lá, triângulo da alça e depois da avenida do fundo
  [1094, -401, 1.8, 4.4, 'moca'], [1128.5, -363.6, 3, 5.2, 'mangueira'], [1143.4, -357.4, 5, 8.6, 'larga'], [1148.4, -347, 0.9, 2.6, 'moca'], [1166, -393, 3.4, 6.6, 'larga'], [1191, -383, 6, 9.6, 'tipuana'], [1190, -351, 5, 8.4, 'mangueira'],
  // fileira de tronco claro na grama da calçada da alça
  [1080.8, -364.2, 2.2, 7.8, 'moca'], [1088, -362.2, 1.9, 6.4, 'moca'], [1103.6, -357.6, 2, 7, 'moca'], [1116.6, -352.6, 1.8, 6, 'moca'], [1131.4, -345.4, 2.4, 7.9, 'moca']];
/** moitas: [x, z, raio] */
export const MOITAS_LA = [[767.6, -241.4, 1.3], [769, -244.4, 1.4], [774.6, -252.8, 1.1], [780.8, -258.4, 1.2], [788.4, -267.2, 1.1], [800.6, -288.2, 1.4], [803.4, -290.6, 1.6], [806.6, -294.4, 1.5], [809.4, -297.8, 1.5], [811.6, -300.6, 1.4], [815.6, -300.2, 1.3], [818, -299.4, 1.2], [824, -327, 1.2], [813, -339.6, 1.3], [899.6, -388, 1.3], [928, -383.4, 1.5], [1064.6, -396, 1.2], [1072, -403, 1.4], [1081, -400, 1.2], [1103, -404, 1.5], [1112, -407, 1.8], [1124, -406, 1.6], [1136, -407, 1.7], [1147, -404, 1.4], [927, -419.6, 1.5], [958, -419.4, 1.1], [964, -419.2, 1.2], [971, -419.2, 1.1], [979, -419.4, 1.2]];
/** cercas vivas aparadas: [contorno, altura] */
export const SEBES = [[[[798.4, -277.4], [801.4, -280.6], [799.4, -283.2], [796.8, -280.2]], 1.1], [[[801.6, -281.6], [806.2, -286.8], [811.6, -292.8], [816.4, -297.2], [815.2, -298.4], [810.2, -294.2], [804.8, -288.2], [800.2, -282.9]], 0.62], [[[904.9, -370.7], [910, -372.2], [924, -380.6], [923.2, -382], [909.4, -373.8], [904.6, -373.6]], 1.05], [[[884.4, -369.6], [899.4, -369.9], [899.2, -371.2], [884.2, -370.9]], 0.95], [[[925.4, -381.6], [933.6, -385.8], [939.6, -389.6], [940.4, -391.4], [938, -394], [931, -391.4], [924.4, -386.4]], 1.25]];
