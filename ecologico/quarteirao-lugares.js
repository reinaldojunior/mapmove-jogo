// O quarteirão a leste da alça: campo de aeromodelismo, mata, lago do Córrego Barnabé, velódromo, prédios de ensino, terreiro e estacionamentos. Só dados e contas; quem monta é quarteirao.js e quem dá a altura é quarteirao-relevo.js.
// MEDIDO: contornos do OpenStreetMap (água, mata, pista, velódromo, ruas, ciclovias; © colaboradores, ODbL) e, onde ele não tem, a imagem de satélite de 2026 mandada pelo dono, encaixada no quadro do parque (erro de 1 a 4 m).
// ALTURAS: satélite Copernicus, ponto de 30 m (scripts/ecologico/relevo-do-quarteirao.mjs). APROXIMADO: altura dos prédios, das arquibancadas e da inclinação da pista do velódromo, espécies e lugar exato das árvores da mata.
// Medidas em metros no quadro do parque: x para o leste, z para o sul, zero de altura no piso da pista de skate.
import { EIXO_ALCA2, RUA2, CALCADA, MEIA, dentroDe, naRua, paralela } from './alca-lugares.js';
import { guiaLa } from './avenida-norte-lugares.js';
import { curvaAv } from './entorno.js';
import * as B from './velodromo-lugares.js';
import * as F from './fiec-lugares.js';
import * as N from './avenida-leste-lugares.js';

export { dentroDe, paralela };
const li = (t) => Math.max(0, Math.min(1, t)); export const sv = (t) => { t = li(t); return t * t * (3 - 2 * t); };
export const acaso = (i, k = 0) => { const v = Math.sin((i + 1) * 91.7 + k * 47.3) * 43758.5453; return v - Math.floor(v); };
/** linha cheia de pontos, macia, um a cada `n` metros */
export const macia = (P, n = 3) => { const L = []; for (let i = 0; i + 1 < P.length; i++) { const p0 = P[Math.max(0, i - 1)], p1 = P[i], p2 = P[i + 1], p3 = P[Math.min(P.length - 1, i + 2)], q = Math.max(1, Math.round(Math.hypot(p2[0] - p1[0], p2[1] - p1[1]) / n)); for (let k = 0; k < q; k++) { const t = k / q; L.push([0, 1].map((c) => 0.5 * (2 * p1[c] + (p2[c] - p0[c]) * t + (2 * p0[c] - 5 * p1[c] + 4 * p2[c] - p3[c]) * t * t + (3 * p1[c] - p0[c] - 3 * p2[c] + p3[c]) * t ** 3))); } } L.push(P[P.length - 1].slice(0, 2)); return L; };
/** [distância até a linha, ponto dela, lado (+1 = à direita de quem anda), metros andados] */
export function ate(P, x, z) { let m = 1e9, r = null, s = 0; for (let i = 1; i < P.length; i++) { const [a, b] = P[i - 1], u = P[i][0] - a, v = P[i][1] - b, l = Math.hypot(u, v), t = li(((x - a) * u + (z - b) * v) / (l * l || 1)), px = a + u * t, pz = b + v * t, d = Math.hypot(px - x, pz - z); if (d < m) { m = d; r = [d, px, pz, Math.sign(u * (z - b) - v * (x - a)) || 1, s + l * t]; } s += l; } return r; }
/** distância até um contorno fechado: negativa do lado de dentro */
export function beira(Q, x, z) { let m = 1e9; for (let i = 0, j = Q.length - 1; i < Q.length; j = i++) { const [a, b] = Q[j], u = Q[i][0] - a, v = Q[i][1] - b, t = li(((x - a) * u + (z - b) * v) / (u * u + v * v || 1)); m = Math.min(m, Math.hypot(a + u * t - x, b + v * t - z)); } return dentroDe(Q, x, z) ? -m : m; }
export const comprimento = (P) => P.reduce((s, p, i) => (i ? s + Math.hypot(p[0] - P[i - 1][0], p[1] - P[i - 1][1]) : 0), 0);
/** pontos a passo igual, sem perder os cantos da ponta */
export const denso2 = (P, n) => { const T = comprimento(P), k = Math.max(1, Math.round(T / n)), L = []; let i = 1, s = 0; for (let j = 0; j <= k; j++) { const alvo = T * j / k; while (i < P.length - 1 && s + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]) < alvo) { s += Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); i++; } const l = Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]), t = Math.min(1, (alvo - s) / l); L.push([P[i - 1][0] + (P[i][0] - P[i - 1][0]) * t, P[i - 1][1] + (P[i][1] - P[i - 1][1]) * t]); } return L; };
/** para a direita de quem anda, em cada ponto */
export const normais = (P) => P.map((_, i) => { const a = P[Math.max(0, i - 1)], b = P[Math.min(P.length - 1, i + 1)], u = b[0] - a[0], v = b[1] - a[1], l = Math.hypot(u, v) || 1; return [-v / l, u / l]; });
const giro = (cx, cz, a) => (u, v) => [cx + u * Math.cos(a) - v * Math.sin(a), cz + u * Math.sin(a) + v * Math.cos(a)];

// ─── água ───
export const NIVEL_LAGOA = -7.8; // satélite: 7,8 m abaixo da pista de skate, 4,3 m abaixo do lago de cima
export const LAGOA = macia([[603.7, -89.8], [608.6, -78.2], [611.5, -77.4], [614.5, -76.6], [619, -75.8], [632, -79.4], [643, -85.6], [645.6, -88.6], [641, -90.4], [632, -93], [628.6, -96.4], [632, -99.2], [645, -100.6], [657, -100.8], [665.4, -99], [669, -95.8], [675, -93.6], [690, -94.6], [725, -99], [785.2, -108.1], [830, -111.6], [855.2, -111.1], [878.8, -104.6], [908.5, -122.4], [934.7, -150], [954.2, -172], [991, -187.6], [1043.4, -214.3], [1075.8, -222.3], [1105, -218], [1129.6, -213], [1136, -219], [1138.4, -246.6], [1139.4, -270], [1135.3, -303.1], [1127, -326], [1101.4, -328.8], [1047.7, -328.6], [1028, -320], [1000.4, -304.1], [980.5, -290.2], [962.9, -274.7], [951, -267.8], [941, -271], [926.6, -288.5], [907.4, -303.1], [891, -317.6], [883.4, -320], [872.4, -308.4], [880.1, -293.7], [889.4, -278.1], [899.3, -261.6], [914.8, -242.8], [921.6, -228], [920.4, -213.1], [905, -196], [890.5, -180.1], [867.8, -157.6], [846.4, -142.8], [826.9, -137], [780, -130], [729.8, -122.9], [690, -120.4], [654.1, -118.4], [634.4, -108.2], [623.2, -102], [612, -98.4], [608.9, -95.2], [606.2, -91.4]], 5).slice(0, -1);
/** por onde ninguém passa: 1,6 m para fora da água */
export const BEIRA_LAGOA = LAGOA.filter((_, i) => i % 2 === 0).map(([x, z], i, L) => { const a = L[(i + L.length - 1) % L.length], b = L[(i + 1) % L.length], u = b[0] - a[0], v = b[1] - a[1], l = Math.hypot(u, v) || 1; return [x - v / l * 1.6, z + u / l * 1.6]; }).map(([x, z]) => [Math.max(593.2, x), z]);
/** contorno fechado com os cantos arredondados */
const lisa = (P, n) => macia([...P, P[0]], n).slice(0, -1);
export const LAGO_SUL = lisa([[794.2, 244.9], [801.1, 243.1], [814.6, 233.4], [814.4, 225.4], [807.8, 207.4], [807.3, 194.1], [811.1, 182.2], [824.6, 157], [809.5, 151], [742.9, 160], [736.6, 171.9], [742.9, 192.5], [759.8, 235.1], [770.7, 247.5]], 4), NIVEL_SUL = -3.4; // o lago do outro lado da avenida, só vista
export const LAGO_LESTE = lisa([[1255.1, -220.5], [1208.2, -227.1], [1190, -240], [1183, -252], [1184, -269.6], [1196.3, -274.3], [1222.1, -256.1], [1261.5, -244.4], [1304.2, -229.3], [1338, -228.8], [1338, -204], [1325, -204.1]], 4), NIVEL_LESTE = -10.7; // depois da avenida do fundo, só vista

// a segunda rua da alça é a barragem: a água sai por baixo dela e corre por uma laje lisa até as pedras da lagoa (queda-da-alca.js). MEDIDO no satélite de 2026: a laje começa em (593.6, -78.7), avança 13,6 m para o leste-nordeste e tem 12,4 m de largura; APROXIMADO: alturas (perspectiva das fotos do dono)
export const QUEDA = { o: [593.6, -78.7], c: 0.9205, s: -0.3907, fim: 13.6, m: 6.2, y0: -6.2, y1: -6.75 };
/** [metros água abaixo, metros para o sul] → parque, e de volta */
export const daQueda = (u, v) => [QUEDA.o[0] + QUEDA.c * u - QUEDA.s * v, QUEDA.o[1] + QUEDA.s * u + QUEDA.c * v], naQueda = (x, z) => { const a = x - QUEDA.o[0], b = z - QUEDA.o[1]; return [a * QUEDA.c + b * QUEDA.s, -a * QUEDA.s + b * QUEDA.c]; };
/** bocas debaixo da rua e a mureta de balaústres em cima, na beira da calçada (um pilar por ponto) */
export const BOCA_QUEDA = { z0: -83.6, z1: -73.4 }, BALAUSTRE_QUEDA = (() => { const B = [[593.14, -70.6], [593.09, -74.1], [593.32, -79.25], [593.91, -84.96], [594.45, -88.9]], L = []; for (let i = 0; i <= 10; i++) { const z = -70.6 - 1.83 * i; let k = 1; while (k < B.length - 1 && B[k][1] > z) k++; const [a, b] = [B[k - 1], B[k]]; L.push([a[0] + (b[0] - a[0]) * (z - a[1]) / (b[1] - a[1]), z]); } return L; })();
/** x da beira da calçada em cima da queda */
export const beiraDaQueda = (z) => { const R = BALAUSTRE_QUEDA; let i = 1; while (i < R.length - 1 && R[i][1] > z) i++; const [a, b] = [R[i - 1], R[i]]; return a[0] + (b[0] - a[0]) * (z - a[1]) / (b[1] - a[1]); };
/** cova da queda, com a parte debaixo da calçada: o gramado antigo desce ali, senão aparece dentro das bocas */
export const naCova = (x, z) => z > -91 && z < -70 && x > beiraDaQueda(z) - 4.6 && x < 612;
/** dentro dos muros da laje */
export const naLaje = (x, z) => { const [u, v] = naQueda(x, z); return x > beiraDaQueda(z) && u < 17 && Math.abs(v) < 7.3; };
/** quem anda não entra na laje nem pula a mureta */
const BEIRA_QUEDA = [BALAUSTRE_QUEDA.at(-1), daQueda(1.2, -7.1), daQueda(15.8, -7.1)], BEIRA_QUEDA_S = [BALAUSTRE_QUEDA[0], daQueda(1.5, 7.2), daQueda(16.4, 7.2)];
/** altura da rua por cima da queda, lida dos dois lados do vão: no meio o chão está cavado até o fundo da lagoa */
export const topoDaRua = (alto, z = -82) => { const t = Math.max(0, Math.min(1, (z + 97) / 31)); return alto(591, -97) * (1 - t) + alto(591, -66) * t; };
/** pedaço das duas avenidas entre o fim do mapa antigo e o começo do novo: [linha, de, até] */
export const EMENDA_MAPA = [[[650, 670, 690, 710, 730, 744].map((x) => [x, guiaLa(x)]), -14.6, 0], [[650, 670, 690, 706].map((x) => [x, curvaAv(x) + 11]), -5.3, 5.3]];
// ─── ruas ───
/** guia da avenida de lá, do lado do parque: emenda na que já existe em x = 740 */
export const GUIA_N = macia([[728, guiaLa(728)], ...N.GUIA_LESTE], 4);
/** linha da avenida de lá a uma fração da largura (0 = guia do parque, 1 = guia dos prédios), mais `d` metros para dentro da cidade */
export const naAvenida = (t, d = 0) => normais(GUIA_N).map(([a, b], i) => { const [x, z] = GUIA_N[i], m = N.LARGURA(x) * t + d; return [x - a * m, z - b * m]; });
/** guia do lado do parque inteira: a da avenida e, de x = 1000 em diante, a da alça que vem da avenida do fundo */
export const BEIRA_N = macia([...N.GUIA_LESTE.filter(([x]) => x < 1001), ...N.BEIRA_ALCA], 4);
/** meio da ciclovia do sul: emenda em x = 700 e chega ao traçado medido em x = 800 */
export const CICLO_S = macia([[690, curvaAv(690) + 1.95], [700, curvaAv(700) + 1.95], [716, 146.2], [735, 142.2], [760, 135], [796, 127.2], [832, 121.7], [870, 115.2], [901.9, 107.1], [926, 98.8], [951, 89.4], [996.5, 71.3], [1025.6, 59.7], [1064.4, 43], [1080, 32], [1092.4, 20.6], [1111.9, 1.5], [1124, -10.4], [1131.6, -19.6]], 4);
/** meio do asfalto da avenida do sul (10,4 m), que segue para leste depois da avenida do fundo */
export const EIXO_S = macia([...paralela(CICLO_S, 9.05).filter((_, i) => i % 4 === 0).slice(0, -2), [1139, -9.6], [1163.9, -27], [1177, -36], [1207.4, -50], [1233.6, -60], [1269.5, -69], [1340, -74]], 4);
/** avenida do fundo: as duas pistas (7,4 m) e o canteiro no meio */
/** entre a ponte e a esquina as duas pistas da avenida do fundo ficam mais para leste do que no primeiro contorno (satélite e sete telas de 2025): metros a mais em cada z */
const LESTE_O = [[-186, 0], [-205, 1.1], [-221, 2.5], [-240, 2.9], [-262, 2.8], [-281, 2.5], [-298, 1.9], [-312, 1.3], [-325, 0.5], [-334, 0]], LESTE_L = [[-172, 0], [-190, 1.5], [-205, 2.4], [-240, 3], [-281, 2.7], [-310, 1.6], [-330, 1.1], [-346, 0.4], [-355, 0]];
const puxa = (P, T) => P.map(([x, z]) => { for (let i = 1; i < T.length; i++) { const [a, u] = T[i - 1], [b, v] = T[i]; if (z <= a && z >= b) return [x + u + (v - u) * sv((a - z) / (a - b)), z]; } return [x, z]; });
export const PISTA_O = puxa(macia([[1141, -14], [1144.6, -28.8], [1146.4, -45], [1145.6, -60], [1144, -81], [1143.9, -110], [1144.9, -143.1], [1147.4, -176], [1152, -210.3], [1154.6, -242.9], [1155.8, -277.6], [1157.4, -321.7], [1157.6, -368]], 4), LESTE_O);
/** perto da esquina a pista do lago é mais larga do lado do canteiro (satélite e telas): metros a mais em cada z */
export const folgaFundo = (z) => 1.25 * sv((-194 - z) / 26) * (1 - sv((-346 - z) / 10) * 0.4);
export const PISTA_L = puxa(macia([[1161, -31], [1159, -47.3], [1157, -63.7], [1156.8, -93.7], [1158, -143], [1161, -176], [1165.1, -207], [1168.4, -240.3], [1169.8, -277.5], [1172, -321], [1172.8, -345], [1177, -357], [1186, -371]], 4), LESTE_L);
/** alça de saída da avenida do fundo para a avenida de lá */
export const LIGA_N = paralela(BEIRA_N, -N.LARGA_ALCA / 2).filter(([x]) => x > 1021).reverse();
/** a trilha de terra que sai da avenida e passa atrás do velódromo, e a rua que entra pelo estacionamento da arquibancada e desce até a Fiec */
export const ANEL = macia([[1144, -178], [1138.8, -182.3], [1123, -189.6], [1108, -195.2], [1077.7, -201.6], [1056.3, -199.6], [1021.2, -188.4], [998.7, -177.3], [978.5, -163.9], [967.9, -150.3], [964.9, -133.6], [963.4, -108], [962.3, -90]], 3);
export const ACESSO = macia([[1141, -101], [1128, -99.6], [1110, -97], [1086, -88], [1060, -80], [1030, -73], [1010, -69.5], [1001, -65.6], [997.4, -58], [996.6, -46], [996.6, -10], [997, 20], [997.6, 50], [999.4, 68]], 3);
/** trilhas de terra do gramado a leste da avenida do fundo (mapa aberto; a primeira aparece no satélite) */
export const TRILHAS_O = [[[1170, -297], [1201, -289], [1244, -279], [1289, -269], [1325, -260]], [[1163, -165], [1165, -171], [1178, -178], [1190, -180], [1225, -180.6], [1260, -181]], [[1165, -202], [1170, -196], [1178, -186], [1190, -180]]];
export const SERVICO = [[ANEL, 3.2], [ACESSO, 5.6]];
/** trilha de terra na margem sul da água e o caminho que corta o gramado do leste */
export const TRILHA_B = macia([[598.6, -11.1], [596, -36], [595.4, -58], [599, -65], [610, -69], [622.5, -71], [634.8, -75.4], [667.2, -84.6], [696.6, -90.6], [740, -96.4], [790, -101.6], [839, -105], [854.4, -104.6], [866, -100.4], [880, -97.4], [896.7, -105], [916.2, -119.6], [930.3, -130], [943, -142], [961, -148.6], [967.9, -150.3]], 3);
export const ATALHO = macia([[962.3, -92], [957, -88], [938, -80], [918, -56], [905, -28], [901, -4], [903, 20], [907, 46], [913, 68], [920.6, 97]], 3);
/** caminho de pedestres da margem de lá; começa na calçada da segunda rua da alça */
export const PASSEIO_N = macia([[641.6, -174.6], [652, -175.6], [670, -176.6], [688, -177], [706, -179.4], [718, -182.4], [728, guiaLa(728) + 13], [748.8, -191.5], [771, -206.1], [795.4, -229.4], [845, -286], [867.3, -310.6], [875, -319], [880.2, -323.6], [905.3, -341.5], [926.8, -356.2], [942.4, -363.2], [971.7, -369], [1005.3, -370], [1020, -370.4], [1030, -371.8], [1037, -372]], 4); // caminho de pedestres da margem de lá
/** passeio de dentro do parque ao longo da avenida do sul, entre a grade e a ciclovia: traçado do mapa aberto, conferido nas fotos de drone; a ponta oeste foi puxada até a calçada da rua da alça como ela está no jogo */
export const PASSEIO_S = macia([[683.2, 138.4], [692, 133.6], [708, 129.6], [727, 127], [754, 123.6], [782, 120.4], [808, 117], [835, 113.4], [866, 106], [896, 97.4], [925, 88], [937, 83.4], [950, 79], [963, 74.4], [975, 69.4], [984, 66.2], [990, 66], [995.8, 67.4]], 3);
/** rua que sobe para o norte e bocas do lado de lá (só vista) */
export const RUAS_FORA = [[macia(N.PRIMAVERAS, 3), 8.4], [macia([[1092.8, -384], [1093, -420], [1094, -466]], 3), 7], [macia([[1156, -379], [1157, -420], [1158, -466]], 3), 11], [macia([[944, 103], [958, 108.4], [972, 115], [981, 121], [989, 129.4], [997, 143], [1001, 155], [1004, 172], [1004.6, 200], [1004, 262]], 4), 7.4], [macia([[1078, 52], [1061, 82], [1040, 122], [1029, 160], [1027, 210], [1027, 262]], 5), 7.4], [macia([[1163, -28], [1168.4, -19], [1181.4, 2], [1205.2, 41.7], [1214, 56], [1228, 77], [1243, 100]], 4), 7], [macia(N.CAMELIAS, 3), 7], [macia(N.RETORNO, 3), 9], [macia(N.HELENA, 4), 6], // rua que contorna o centro de cultura
  [macia([[1224, -55], [1231, -67], [1237, -71], [1268, -79], [1272, -83], [1272, -93], [1270, -117], [1264, -140], [1261, -154], [1256, -163], [1248, -166.4], [1232, -167], [1201, -165.4], [1166, -165.4]], 4), 6.4],
  // ruas do bairro do sul, pelo mapa aberto
  ...[[[1209, 48], [1220, 43], [1243, 32], [1269, 23], [1286, 18], [1311, 15], [1340, 12]], [[1207, 46], [1202, 54], [1186, 66], [1162, 89], [1140, 119], [1122, 155], [1113, 184], [1108, 216]], [[1340, 77], [1319, 78], [1295, 82], [1281, 84], [1251, 97], [1243, 100], [1228, 113], [1196, 148], [1189, 162], [1174, 197], [1168, 222]], [[1174, 197], [1113, 184], [1048, 167], [1038, 165], [1029, 162.6]], [[1338, 143], [1300, 148], [1284, 155], [1266, 167], [1247, 189], [1237, 209]]].map((P) => [macia(P, 5), 7])];
/** primeira rua do bairro do sul dentro de RUAS_FORA */
export const BAIRRO = 10;

// ─── campo de aeromodelismo e chão batido ───
export const PISTA_AERO = [[691.3, 53], [698.4, 51.8], [682.9, -38.8], [675.8, -37.5]], EIXO_AERO = [[679.4, -38.2], [694.9, 52.4]], MEIA_AERO = 3.6;
/** manchas de terra do campo: [x, z, raio a, raio b, giro, cor, força] */
const CINZA_T = 0x8f8578, LARANJA_T = 0xb98a55, PALHA = 0x9a9257;
export const TERRAS = [[624, 14, 7, 16, 0.1, 0xb39f8a, 0.85], [636, 36, 26, 9, 0.5, CINZA_T, 0.75], [655, 60, 30, 8, 0.55, CINZA_T, 0.8], [690, 82, 14, 10, 0, 0xa28a70, 0.6], [702, 114, 13, 9, 0.2, LARANJA_T, 0.9], [688, 108, 10, 5, 0.2, LARANJA_T, 0.5], [672, 58, 8, 22, 0.1, PALHA, 0.6], [664, 12, 6, 26, -0.15, PALHA, 0.5], [702, -28, 3.4, 34, 0.12, 0x7d7a45, 0.6], [632, -22, 14, 6, 0, PALHA, 0.5], [804, -16, 18, 13, 0.4, 0x7d6b4a, 0.6], [800, 84, 14, 9, 0, 0x74603f, 0.5], [946, -300, 42, 24, -0.7, 0x857a5c, 0.6], [978, -322, 26, 14, -0.4, 0x8f8562, 0.55], [896, -262, 16, 34, 0.5, 0x7b7867, 0.6], [1004, -100, 10, 15, 0.5, 0xb59b78, 0.8], [942, 52, 12, 8, 0, 0xb27f5a, 0.7]];
export const BOSQUE_L = [[757.8, 138.3], [741, 112], [728.6, 88.3], [737.3, 63.9], [743, 50], [735, 36], [733.7, -3], [716.4, -6.2], [712.1, -17.4], [724.4, -32.9], [719.4, -62.4], [698.9, -68], [694.1, -79.6], [693, -86], [729.6, -91], [790, -96], [853, -99], [869, -92], [884, -67.3], [874.1, -46.4], [870.4, -32.6], [865.3, -22.9], [863.1, -7.2], [866.8, 20], [865.2, 41.1], [861.9, 56.7], [856.1, 75.8], [834.4, 99.9], [829.9, 118], [795.4, 122], [768, 128]];
const CLAREIRAS = [[812, -66, 20], [802, -20, 11], [799, 84, 8]];
/** a mata da margem de lá, entre a água e a avenida */
export const BOSQUE_N = [[646, -174], [688, -172], [728, -174], [748, -166], [742, -140], [724, -131], [684, -128], [652, -127], [640, -140]];
/** brejo: capim alto, taboa e arbustos */
export const BREJO = [[874, -300], [888, -276], [902, -254], [916, -238], [918, -214], [890, -186], [862, -160], [836, -150], [800, -146], [810, -190], [838, -236], [858, -276]];

// ─── velódromo, arquibancada e Secretaria: velodromo-lugares.js; Fiec: fiec-lugares.js ───
export { B, F, N };
export const PREDIOS_E = F.PREDIOS_E;
export const QUADRA_TERRA = [[926.5, -62], [935, -72], [947, -79], [962, -86], [971, -70], [976, -46], [980, -25], [953, -16], [936, -10], [927, -13], [922, -38]]; // terreiro de terra vermelha com as beiras gastas
export const LOTES = [{ q: [[928.5, 17], [995.4, -2], [995.6, 47], [954.5, 66], [933.4, 66]] }];
/** fileiras de vagas: [começo, fim, para que lado abre (+1 = direita)]; os riscos e os carros parados são APROXIMADOS */
const FILAS = [[[935, 19.4], [991, 3.4], 1], [[937, 39], [990, 24], -1], [[937, 40], [990, 25], 1], [[938, 62], [950, 60], -1], [[991, 122], [1022, 108], 1], [[1000, 100], [1030, 88], 1]];
export const VAGAS_L = (() => { const riscos = [], carros = []; FILAS.forEach(([a, b, s], f) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), u = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], n = [-u[1] * s, u[0] * s], k = Math.floor(l / 2.6), em = (t, d) => [a[0] + u[0] * t + n[0] * d, a[1] + u[1] * t + n[1] * d]; for (let i = 0; i <= k; i++) { riscos.push({ a: em(i * 2.6, 0), b: em(i * 2.6, 4.9) }); if (i < k && acaso(i, f + 20) < 0.42) carros.push([...em((i + 0.5) * 2.6, 2.5), Math.floor(acaso(i, f + 30) * 6), Math.atan2(n[0], n[1]) + (acaso(i, f + 40) > 0.6 ? Math.PI : 0)]); } }); return { riscos, carros }; })();
export const LOTE_FORA = [[1008.8, 158.8], [1024.7, 153.7], [1037.5, 112], [1058, 70], [1050.1, 73], [1034.2, 77.6], [980, 99], [966, 105], [983.8, 116.2], [999.4, 133.5]]; // do outro lado da avenida

// ─── até onde se anda ───
const kS = paralela(CICLO_S, 2.35), kN = paralela(BEIRA_N, 0.45);
/** o quarteirão novo: guia da avenida de lá, guia da avenida do fundo e guia da ciclovia do sul */
export const LIMITE_L = [[600, -185.4], ...[620, 640, 660, 680, 700, 716, 728].map((x) => [x, guiaLa(x) + 0.45]), ...kN.filter(([x]) => x > 739), ...paralela(PISTA_O, -3.9).reverse().filter(([, z]) => z > -317 && z < -31), ...[...kS].reverse().filter(([x]) => x > 704 && x < 1131), ...[700, 690, 680, 670, 660, 640, 600, 560].map((x) => [x, curvaAv(x) + 4.3]), ...paralela(EIXO_ALCA2, -MEIA - 1.4).filter(([, z]) => z < 138 && z > -178)];
export const noLimiteL = (x, z) => x > 560 && x < 1160 && z > -385 && z < 152 && dentroDe(LIMITE_L, x, z);
/** onde o chão novo substitui o velho: a leste da calçada da segunda rua da alça */
/** debaixo da segunda rua da alça e da calçada dela, na beira do quarteirão: o gramado antigo desce ali, senão os triângulos dele furam o gramado novo em dentes escuros */
export const sobACalcada = (x, z) => { if (x < 575 || x > 700 || z > 60 && z > curvaAv(x) - 9 || z < -100 && z < guiaLa(x) + 16) return false; const [d, , , lado] = naRua(RUA2, x, z); return lado > 0 && d > 1.2; };
export const noNovo = (x, z, folga = 0) => { if (x < 560) return false; if (x >= 744) return true; if (z > 60 && z > curvaAv(x) - 0.6 - folga) return x > 703 + folga; if (z < -100 && z < guiaLa(x) + 6.2 + folga) return x > 742 + folga; if (x > 700) return true; const [d, , , lado] = naRua(RUA2, x, z); return lado > 0 && d > MEIA + CALCADA - 0.4 + folga; };

// ─── árvores: [x, z, raio, altura, forma, tinta, espécie] ───
const T = (x, z, r, h, n) => [x, z, r, h, 0, undefined, n], longe = (P, x, z) => ate(P, x, z)[0];
const naRuaS = (x, z) => SERVICO.some(([P, l]) => longe(P, x, z) < l / 2 + 1.6), semeia = (Q, p, f) => { const L = [], xs = Q.map((q) => q[0]), zs = Q.map((q) => q[1]); let n = 0; for (let z = Math.min(...zs); z < Math.max(...zs); z += p * 0.9) for (let x = Math.min(...xs) + (n % 2) * p / 2; x < Math.max(...xs); x += p, n++) { const u = x + (acaso(n, 1) - 0.5) * p * 0.8, v = z + (acaso(n, 2) - 0.5) * p * 0.8; if (dentroDe(Q, u, v)) { const t = f(u, v, n); if (t) L.push(t); } } return L; };
const MISTURA = ['mata', 'mata', 'sibipiruna', 'mata', 'larga', 'mata', 'tipuana', 'mata', 'mangueira', 'mata', 'larga', 'seca'];
export const MATA_L = semeia(BOSQUE_L, 7.6, (x, z, n) => { if (CLAREIRAS.some(([a, b, r]) => Math.hypot(a - x, b - z) < r + acaso(n, 5) * 3) || longe(TRILHA_B, x, z) < 4.2) return null; const e = MISTURA[Math.floor(acaso(n, 3) * MISTURA.length)], b = beira(BOSQUE_L, x, z) > -8; return T(x, z, 3.6 + acaso(n, 4) * 1.9, (b ? 7 : 9.4) + acaso(n, 6) * 4.4, e); });
export const MATA_N = semeia(BOSQUE_N, 7, (x, z, n) => { if (longe(PASSEIO_N, x, z) < 4 || x < 700 && naRua(EIXO_ALCA2, x, z)[0] < 11 || beira(LAGOA, x, z) < 3) return null; return T(x, z, 3.4 + acaso(n, 4) * 1.8, 8 + acaso(n, 6) * 4, MISTURA[Math.floor(acaso(n, 7) * MISTURA.length)]); });
/** árvores espalhadas da margem de lá, a leste da mata (o satélite mostra dezenas; o lugar de cada uma é sorteio) */
export const MATA_R = semeia([[748, -176], [772, -196], [800, -214], [822, -206], [846, -186], [858, -164], [838, -152], [800, -146], [760, -138], [746, -148]], 9.5, (x, z, n) => (acaso(n, 21) < 0.16 || longe(PASSEIO_N, x, z) < 4.5 || beira(LAGOA, x, z) < 3 ? null : T(x, z, 2.8 + acaso(n, 24) * 1.9, 6 + acaso(n, 26) * 3.4, ['larga', 'sibipiruna', 'mata', 'mangueira', 'tipuana'][Math.floor(acaso(n, 27) * 5)])));
const SOLTAS = [[626, 53, 3, 6.4], [631, 60, 3.2, 6.8], [642, 70, 3.2, 7], [651, 76, 3, 6.6], [668, 86, 3.4, 7.4], [674, 96, 3.6, 7.6], [677, 104, 3.2, 7], [681, 115, 2.6, 6], [683, 124, 2.2, 5.4], [605, 1, 2, 4.8], [607, 8, 2.2, 5], [611, 31, 2.4, 5.4], [720, 124, 2.6, 6], [737, 121, 2.4, 5.8], [726, 60, 2.6, 6.2], [741, 57, 2.8, 6.4], [706, 26, 1.2, 3.2], [880, 97, 4.4, 8.4], [873, 104, 3.4, 7], [886, 93, 3, 6.4], [905, 92, 2.8, 6], [934, 87, 3, 6.2], [962, 73, 2.6, 5.6], [1050, 38, 4, 7.6], [1057, 32, 2.8, 6], [1068, 20, 3.4, 7], [1078, 8, 3.6, 7.4], [1090, -4, 3.8, 7.4], [1100, -12, 3, 6.4],
  [1022, -58, 3.4, 6.6], [1030, -61, 3.6, 7], [1039, -63, 3.6, 7], [1052, -68, 4, 7.6], [1007, -80, 4.2, 8], [1012, -88, 3.2, 6.4], [1005, -38, 3.2, 6.6], [1097, -79, 3, 5.6], [1104, -77, 2.8, 5.4], [1108, -108, 3.6, 7.4], [1094, -100, 3, 6], [1122, -110, 3, 6.4],
  [1112, -126, 2.6, 5.6], [1110, -136, 2.8, 6], [1112, -147, 2.8, 6], [1116, -157, 2.4, 5.4], [1092.6, -120, 2.4, 5], [1103, -124.6, 2.2, 4.8], [1066, -190, 4.6, 8.8], [1074, -187, 4.8, 9], [1082, -184, 4.2, 8], [1090, -186, 3.6, 7], [992, -160, 4.2, 8], [985, -152, 4.4, 8.4], [996, -152, 4, 7.6], [981, -142, 3.8, 7.6], [987, -138, 3.6, 7], [982, -128, 3.4, 6.8], [999, -166, 3.8, 7.4], [978, -118, 3, 6.4], [1006, -160, 3.4, 6.8],
  [1050, -210, 3.2, 6.4], [1056, -213, 3.4, 6.6], [1070, -216, 3, 6], [1083, -215, 3.4, 6.8], [1098, -212, 3.4, 6.6], [1113, -210, 3.8, 7.2], [1119, -206, 3.4, 6.8], [1135, -204, 2.6, 5.6], [972, -176, 3, 6], [950, -160, 2.8, 5.8], [946, -92, 3, 6.4], [975, -100, 3.6, 7],
  [919.3, -329.2, 4, 7.4], [946, -343.3, 3.2, 6.6], [965, -337.2, 3.8, 7.2], [945, -355, 3, 6.4], [956, -326, 4, 7.4], [1007, -360.5, 3.2, 6.6], [1001, -334, 3, 6.2], [988, -318, 5, 8.6], [996, -313, 4.4, 8], [979, -319, 3.2, 6.4], [962.6, -293.8, 2.4, 5], [975, -341, 1.8, 4.2], [980, -330, 1.6, 4], [904, -320, 2, 4.8], [1037.4, -347.7, 3, 6.4], [1047.7, -353, 3.4, 6.8], [1093, -336, 3.4, 6.6], [1110, -337, 4.6, 8.2], [1119, -335, 4.4, 8], [1126, -340, 3, 6.2], [1062, -342, 2.8, 5.8], [1080, -340, 2.8, 5.8],
  [853, -262, 3.6, 7], [861, -285, 5.4, 9.4], [869, -280, 4.4, 8], [845, -270, 4.6, 8.4], [857, -271, 4, 7.6], [887, -291, 3, 6.4], [878, -250, 4.6, 8.4], [836, -258, 3.8, 7.4], [826, -246, 4.4, 8.2], [816, -238, 4.6, 8.4], [806, -224, 4, 7.6], [840, -232, 4.4, 8], [850, -238, 3.6, 7], [830, -222, 3.4, 6.8], [866, -226, 3.4, 6.6], [894, -224, 4, 7.4], [904, -230, 3.8, 7], [888, -214, 3.6, 6.6], [848, -204, 3.6, 7], [866, -226.5, 3, 6]];
/** perto do velódromo e da Fiec valem as árvores medidas de novo (ARVORES_V e ARVORES_F), não estas */
const refeito = (x, z) => { const [u, v] = B.noVelo(x, z), [p, q] = F.naFiec(x, z); return (u > -72 && u < 116 && v > -68 && v < 92) || (p > -40 && p < 116 && q > -40 && q < 62) || (p > -121 && p < -88 && q > 50 && q < 83); };
/** ponto do canteiro da avenida do fundo na altura z: t = 0 na guia da pista do lago, 1 na da outra pista */
const noCanteiro = (z, t) => { const em = (P) => { const i = Math.max(1, P.findIndex((p) => p[1] <= z)), [a, b] = [P[i - 1], P[i]]; return a[0] + (b[0] - a[0]) * (z - a[1]) / (b[1] - a[1]); }, a = em(PISTA_O) + 3.95 + folgaFundo(z), b = em(PISTA_L) - 3.95; return [a + (b - a) * t, z]; };
/** ciprestes finos e altos em grupos no canteiro da avenida do fundo: [x, z, altura, raio]; os grupos são os das fotos, o lugar de cada um é APROXIMADO */
export const CIPRESTES = (() => { const L = []; let s = 0; for (let i = 1; i < PISTA_O.length; i++) { const [x, z] = PISTA_O[i], e = ate(PISTA_L, x, z); s += Math.hypot(x - PISTA_O[i - 1][0], z - PISTA_O[i - 1][1]); if (z > -52 || z < -354) continue; const n = Math.floor(s / 4); if (z < -196 || n % 6 > 3 || acaso(n, 71) < 0.12) continue; const t = 0.42 + acaso(n, 72) * 0.16; L.push([x + (e[1] - x) * t, z + (e[2] - z) * t, 7.4 + acaso(n, 73) * 4.4, 0.62 + acaso(n, 74) * 0.3]); } N.CANTEIRO_L.ciprestes.forEach((z, i) => L.push([...noCanteiro(z, 0.66 + acaso(i, 79) * 0.08), 9.4 + acaso(i, 73) * 3, 0.56 + acaso(i, 74) * 0.14])); return L; })();
export const ARCOS_FUNDO = N.CANTEIRO_L.arcos.map((z) => noCanteiro(z, 0.5));
/** arvorezinhas tortas da calçada da avenida do fundo, uma a cada 15 m */
const DA_CALCADA = PISTA_O.map(([x, z], i) => [x, z, i]).filter(([, z, i]) => i % 4 === 1 && z < -34 && z > -322 && Math.abs(z + 200) > 14 && Math.abs(z + 176) > 9 && Math.abs(z + 100) > 8).map(([x, z, i]) => T(x - 4.6 + acaso(i, 75) * 0.3, z, 1.7 + acaso(i, 76) * 0.8, 4.4 + acaso(i, 77) * 1.6, 'moca'));
const MEDIDAS = [...B.ARVORES_V.map(([u, v, r, h], i) => T(...B.doVelo(u, v), r, h, ['larga', 'mangueira', 'sibipiruna', 'larga'][Math.floor(acaso(i, 78) * 4)])), ...F.ARVORES_F.map(([p, q, r, h, n]) => T(...F.daFiec(p, q), r, h, n)), ...F.PALMAS_F.map(([p, q, h]) => T(...F.daFiec(p, q), 2.7, h, 'palmeira')), ...F.PALMEIRAS_F.map(([p, q]) => T(...F.daFiec(p, q), 1.7, 4.3, 'palmeira'))];
/** mata baixa do outro lado da avenida do fundo, que nas telas esconde o pé do prédio cor de tijolo */
const MATA_FUNDO = Array.from({ length: 19 }, (_, i) => T(i < 13 ? 1185.5 + acaso(i, 91) * 5 : 1190 + acaso(i, 91) * 14, i < 13 ? -300 + i * 10.4 + acaso(i, 92) * 4 : -226 + (i - 13) * 9 + acaso(i, 92) * 4, 3.6 + acaso(i, 93) * 1.5, 6.6 + acaso(i, 94) * 2.6, ['larga', 'mangueira', 'sibipiruna'][i % 3])).filter(([x, z]) => beira(LAGO_LESTE, x, z) > 1.5);
const DE_FORA = [...MATA_FUNDO, ...N.PLANTAS_LA.map((t) => T(...t)), ...semeia([[836, 150], [940, 118], [985, 150], [994, 262], [836, 262], [826, 200]], 19, (x, z, n) => (longe(RUAS_FORA[3][0], x, z) < 9 ? null : T(x, z, 3.6 + acaso(n, 1) * 1.8, 7 + acaso(n, 2) * 3, ['tipuana', 'larga', 'seca'][n % 3]))), ...semeia([[706, 166], [732, 166], [742, 200], [766, 262], [706, 262]], 15, (x, z, n) => T(x, z, 3.4 + acaso(n, 1) * 1.6, 7 + acaso(n, 2) * 3, ['sibipiruna', 'larga', 'mangueira'][n % 3])), ...semeia([[1180, -360], [1250, -360], [1336, -330], [1336, -290], [1240, -270], [1188, -290]], 18, (x, z, n) => T(x, z, 3.6 + acaso(n, 1) * 1.6, 7 + acaso(n, 2) * 3, ['larga', 'sibipiruna'][n % 2])), ...semeia([[1188, -214], [1215, -214], [1262, -206], [1300, -192], [1300, -178], [1188, -176]], 10, (x, z, n) => (acaso(n, 31) < 0.2 ? null : T(x, z, 3.4 + acaso(n, 1) * 1.8, 6.4 + acaso(n, 2) * 3.4, ['larga', 'mata', 'sibipiruna'][n % 3]))), ...semeia([[1182, -200], [1330, -190], [1330, -90], [1270, -84], [1262, -170], [1182, -172]], 20, (x, z, n) => T(x, z, 3.6 + acaso(n, 1) * 1.6, 7 + acaso(n, 2) * 3, ['larga', 'tipuana'][n % 2]))];
export const ARVORES_L = [...MATA_L, ...MATA_N, ...MATA_R, ...SOLTAS.filter(([x, z]) => !refeito(x, z)).map((t, i) => T(...t, ['larga', 'sibipiruna', 'tipuana', 'larga', 'mangueira', 'sibipiruna'][Math.floor(acaso(i, 11) * 6)])).filter(([x, z]) => !naRuaS(x, z) && beira(LAGOA, x, z) > 1.4), ...MEDIDAS, ...DA_CALCADA, ...DE_FORA].map((t) => { for (const [P, m] of [[CICLO_S, 3.4], [PASSEIO_S, 2.6], [PASSEIO_N, 2.6]]) { const [d, a, b] = ate(P, t[0], t[1]); if (d < m) { const l = d || 1; t = [a + (t[0] - a) / l * m, b + (t[1] - b) / l * m, ...t.slice(2)]; } } return t; }); // nenhum tronco em cima da ciclovia nem dos passeios
/** arbustos: [x, z, raio]; beira da mata, brejo e barranco da água */
export const MOITAS_L = [...N.MOITAS_LA, ...semeia(BREJO, 7.4, (x, z, n) => (beira(LAGOA, x, z) < 0.6 || acaso(n, 8) < 0.3 ? null : [x, z, 1.5 + acaso(n, 1) * 1.9])), ...BOSQUE_L.flatMap(([x, z], i) => { const [a, b] = BOSQUE_L[(i + 1) % BOSQUE_L.length], k = Math.max(1, Math.round(Math.hypot(a - x, b - z) / 7)); return Array.from({ length: k }, (_, j) => [x + (a - x) * j / k + (acaso(i * 9 + j, 1) - 0.5) * 3, z + (b - z) * j / k + (acaso(i * 9 + j, 2) - 0.5) * 3, 1.5 + acaso(i * 9 + j, 3) * 1.6]); }).filter(([x, z]) => longe(TRILHA_B, x, z) > 3.4 && longe(CICLO_S, x, z) > 5), ...LAGOA.filter(([x, z], i) => i % 3 === 0 && Math.hypot(x - 876, z + 315) > 10 /* na frente da mureta fica limpo */).map(([x, z], i) => [x, z, 1.3 + acaso(i, 5) * 1.7, i]).filter(([x, z, , i]) => acaso(i, 6) > 0.45 && x > 612 && x < 1130 && longe(TRILHA_B, x, z) > 5).map(([x, z, r]) => [x, z, r]), ...Array.from({ length: 46 }, (_, i) => { const n = i < 17, k = n ? i : i - 17, u = n ? 5.2 + k * 0.66 : -1.4 + k * 0.54; return [...daQueda(u + acaso(i, 401) * 0.6, n ? -7.1 - acaso(i, 402) * 2.1 : 7.1 + acaso(i, 402) * 1.5), 0.95 + acaso(i, 403) * 0.75]; }) /* mato dos dois lados da queda d'água */];

// ─── postes e placas ───
export const emLinha = (P, passo, d, de = 0) => { const L = []; let falta = de; for (let i = 1; i < P.length; i++) { const [a, b] = P[i - 1], u = P[i][0] - a, v = P[i][1] - b, l = Math.hypot(u, v); while (falta < l) { L.push([a + u * falta / l - v / l * d, b + v * falta / l + u / l * d, Math.atan2(v, u)]); falta += passo; } falta -= l; } return L; };
/** [x, z, giro da rua] */
export const POSTES_SUL = emLinha(CICLO_S, 34, 3.05, 26), POSTES_FUNDO = PISTA_O.map(([x, z]) => { const e = ate(PISTA_L, x, z); return [(x + e[1]) / 2, (z + e[2]) / 2, Math.PI / 2]; }).filter(([, z], i) => i % 8 === 4 && z < -40 && z > -196), POSTES_TRILHA_L = emLinha(ATALHO, 32, 2.2, 14);
// luz dos três caminhos que ficavam escuros (pedido do dono, 01/01/2027; lugares nossos, no padrão do lado antigo): postes na rua de acesso do velódromo e balizas de 0,7 m, a cada 15 m, na trilha da lagoa e no anel em volta do velódromo
/** calçada do lado de fora do muro: do estacionamento da Fiec até o pátio do velódromo, a 3 m do eixo da rua (APROXIMADO: no satélite a rua do mapa cobre a beira) */
export const temCalcadaA = ([x, z]) => x < 1016 && z < -4.5, CALCADA_A = [3.02, 4.8];
/** poste com a base fora da calçada e o braço mais comprido onde ela passa: [x, z, rumo, braço] */
export const POSTES_ACESSO = emLinha(ACESSO, 30, 3.6, 22).map((p, i) => [p, emLinha(ACESSO, 30, 5.5, 22)[i]]).filter(([[, z]]) => z < 52).map(([p, q]) => (temCalcadaA(p) ? [...q, 3.9] : [...p, 2.2]));
export const BALIZAS_L = [[TRILHA_B, 0.8], [ANEL, 1.35]].flatMap(([P, meia]) => { const L = [], livre = ([x, z]) => beira(LAGOA, x, z) > 1.5 && ![[TRILHA_B, 0.8], [ANEL, 1.35], [ATALHO, 0.75], [PASSEIO_N, 1.15], [ACESSO, 3]].some(([R, m]) => longe(R, x, z) < m + 0.6) && !ARVORES_L.some(([a, b]) => Math.hypot(a - x, b - z) < 1.2) && !POSTES_TRILHA_L.some(([a, b]) => Math.hypot(a - x, b - z) < 9) && !L.some(([a, b]) => Math.hypot(a - x, b - z) < 11);
  const A = emLinha(P, 2.5, meia + 0.9, 3), C = emLinha(P, 2.5, -meia - 0.9, 3); for (let i = 0, falta = 0; i < A.length; i++) { if (i < falta) continue; const q = [C[i], A[i]].find((o) => o && livre(o)); if (q) { L.push([+q[0].toFixed(1), +q[1].toFixed(1), 'baliza']); falta = i + 6; } } return L; });

// ─── paredes: [ponto, ponto, nome] ───
const quadro = (x, z, w, d, a) => { const g = giro(x, z, a); return [g(-w / 2, -d / 2), g(w / 2, -d / 2), g(w / 2, d / 2), g(-w / 2, d / 2)]; }, anel = (P, n) => P.map((p, i) => [p, P[(i + 1) % P.length], n]);
/** a grade da Secretaria e do estacionamento, na divisa com a calçada da avenida do fundo: do portão do túnel até o portão dos carros, e dali até a esquina da Fiec */
const divisa = paralela(PISTA_O, -8), daDivisa = (v0, v1) => divisa.filter(([x, z]) => { const v = B.noVelo(x, z)[1]; return v > v0 && v < v1; });
export const CERCA_AV = [[B.doVelo(96.4, 1.9), ...daDivisa(4, 56.6).reverse()], [...daDivisa(74.6, 132)].reverse()];
const muros = (L) => L.flatMap((P) => P.slice(1).map((p, i) => [P[i], p, '']));
/** muretas de balaústres da avenida do fundo, [ponta, ponta]: a do lado do lago e a do outro lado */
export const PONTES_FUNDO = [[PISTA_O, -7.15, N.PONTE_FUNDO.lago], [PISTA_L, 6.5, N.PONTE_FUNDO.leste]].map(([P, d, [z0, z1]]) => { const R = paralela(P, d), em = (z) => { const i = Math.max(1, R.findIndex((p) => p[1] <= z)), [a, b] = [R[i - 1], R[i]]; return [a[0] + (b[0] - a[0]) * (z - a[1]) / (b[1] - a[1]), z]; }; return [em(z1), em(z0)]; });
export const MUROS_L = [...anel(BEIRA_LAGOA, ''), ...PREDIOS_E.flatMap(([x, z, w, d, , a]) => anel(quadro(x, z, w + 0.4, d + 0.4, a), '')), ...B.PAREDES_V.map(([a, b]) => [B.doVelo(...a), B.doVelo(...b), '']), ...muros(CERCA_AV), ...muros([B.CERCA_A.map((p) => B.doVelo(...p)), B.MURETA_E.map((p) => B.doVelo(...p)), ...F.GRADES_F.map((P) => P.map((p) => F.daFiec(...p))), ...[...F.CERCA_F, ...F.SEGURA_F].map((P) => P.map((p) => F.daFiec(...p))), ...N.BALAUSTRES.slice(1, 4).map(([P]) => P), PONTES_FUNDO[0], BALAUSTRE_QUEDA, BEIRA_QUEDA, BEIRA_QUEDA_S])];
/** lugares do mapa: [nome, x, z, raio] */
export const LUGARES_L = [['Velódromo', 1044, -139, 50], ['Arquibancada do Velódromo', ...B.doVelo(1, 36), 14], ['Secretaria de Esportes', ...B.doVelo(78, 24), 26], ['Fiec', ...F.daFiec(24, 16), 48], ['Pista de Aeromodelismo', 687, 8, 46], ['Mata do Córrego', 790, 0, 62], ['Trilha do Córrego', 740, -97.4, 20], ['Lagoa do Barnabé', 1040, -204, 46], ['Gramado do Leste', 898, 30, 34], ['Terreiro de Terra', 952, -48, 26]];
export const VISTA_L = { 'Velódromo': [...B.doVelo(13, 7), ...B.doVelo(-30, -8)], 'Arquibancada do Velódromo': [...B.doVelo(1, 40.4), ...B.doVelo(0, 0)], 'Secretaria de Esportes': [...B.doVelo(100.5, 22), ...B.doVelo(80, 26)], Fiec: [...F.daFiec(6, 46), ...F.daFiec(20, 20)], 'Pista de Aeromodelismo': [705.5, 20.5, 683, -14], 'Mata do Córrego': [728, 22, 760, 10], 'Trilha do Córrego': [690, -91.4, 740, -112], 'Lagoa do Barnabé': [1030, -194, 1050, -250], 'Gramado do Leste': [908, 58, 900, -20], 'Terreiro de Terra': [936, -4, 954, -50] };
export const CREDITO = 'Quarteirão do velódromo: contornos © colaboradores do OpenStreetMap (ODbL); alturas Copernicus DEM';
