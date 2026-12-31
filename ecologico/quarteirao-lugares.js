// O quarteirão a leste da alça: campo de aeromodelismo, mata, lago do Córrego Barnabé, velódromo, prédios de ensino, terreiro e estacionamentos. Só dados e contas; quem monta é quarteirao.js e quem dá a altura é quarteirao-relevo.js.
// MEDIDO: contornos do OpenStreetMap (água, mata, pista, velódromo, ruas, ciclovias; © colaboradores, ODbL) e, onde ele não tem, a imagem de satélite de 2026 mandada pelo dono, encaixada no quadro do parque (erro de 1 a 4 m).
// ALTURAS: satélite Copernicus, ponto de 30 m (scripts/ecologico/relevo-do-quarteirao.mjs). APROXIMADO: altura dos prédios, das arquibancadas e da inclinação da pista do velódromo, espécies e lugar exato das árvores da mata.
// Medidas em metros no quadro do parque: x para o leste, z para o sul, zero de altura no piso da pista de skate.
import { EIXO_ALCA2, CALCADA, MEIA, dentroDe, naRua, paralela } from './alca-lugares.js';
import { guiaLa } from './avenida-norte-lugares.js';
import { curvaAv } from './entorno.js';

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
export const LAGOA = macia([[593, -90], [593, -74], [602, -73], [609, -73.6], [616, -74], [640, -81], [667.2, -90], [725, -99], [785.2, -108.1], [830, -111.6], [855.2, -111.1], [878.8, -104.6], [908.5, -122.4], [934.7, -150], [954.2, -172], [991, -187.6], [1043.4, -214.3], [1075.8, -222.3], [1105, -218], [1129.6, -213], [1136, -219], [1138.4, -246.6], [1139.4, -270], [1135.3, -303.1], [1127, -326], [1101.4, -328.8], [1047.7, -328.6], [1028, -320], [1000.4, -304.1], [980.5, -290.2], [962.9, -274.7], [951, -267.8], [941, -271], [926.6, -288.5], [907.4, -303.1], [891, -317.6], [883.4, -320], [872.4, -308.4], [880.1, -293.7], [889.4, -278.1], [899.3, -261.6], [914.8, -242.8], [921.6, -228], [920.4, -213.1], [905, -196], [890.5, -180.1], [867.8, -157.6], [846.4, -142.8], [826.9, -137], [780, -130], [729.8, -122.9], [690, -120.4], [654.1, -118.4], [634.4, -108.2], [623.2, -102], [612, -97.4], [607, -91.4], [600, -90.6]], 5).slice(0, -1);
/** por onde ninguém passa: 1,6 m para fora da água */
export const BEIRA_LAGOA = LAGOA.filter((_, i) => i % 2 === 0).map(([x, z], i, L) => { const a = L[(i + L.length - 1) % L.length], b = L[(i + 1) % L.length], u = b[0] - a[0], v = b[1] - a[1], l = Math.hypot(u, v) || 1; return [x - v / l * 1.6, z + u / l * 1.6]; }).map(([x, z]) => [Math.max(593.2, x), z]);
export const LAGO_SUL = [[794.2, 244.9], [801.1, 243.1], [814.6, 233.4], [814.4, 225.4], [807.8, 207.4], [807.3, 194.1], [811.1, 182.2], [824.6, 157], [809.5, 151], [742.9, 160], [736.6, 171.9], [742.9, 192.5], [759.8, 235.1], [770.7, 247.5]], NIVEL_SUL = -3.4; // o lago do outro lado da avenida, só vista
export const LAGO_LESTE = [[1255.1, -220.5], [1208.2, -227.1], [1190, -240], [1183, -252], [1184, -269.6], [1196.3, -274.3], [1222.1, -256.1], [1261.5, -244.4], [1304.2, -229.3], [1338, -228.8], [1338, -204], [1325, -204.1]], NIVEL_LESTE = -10.7; // depois da avenida do fundo, só vista

// a segunda rua da alça é a barragem: a água sai por baixo dela numa caixa de concreto (satélite de 2026: x 593 a 610, z -90 a -74) e cai do lago de cima para o de baixo. Os degraus são APROXIMADOS: de cima só se vê a caixa escura e o murinho do sul.
export const CAIXA = { x0: 592.4, x1: 611, z0: -90.4, z1: -73.6, degraus: 6 };
// ─── ruas ───
const OSM_N = [[797, -257], [828.5, -290.2], [851.7, -313.2], [872.2, -332.8], [903.7, -359.5], [925.7, -372.5], [945.4, -380], [965.7, -382.6], [1000, -382.4], [1033.9, -379], [1093.1, -377.8], [1155.9, -373.4], [1220, -376], [1340, -385]];
/** guia da avenida de lá, do lado do parque: emenda na que já existe em x = 740 */
export const GUIA_N = macia([[728, guiaLa(728)], [740, -206.9], [752, -213], [768, -223.6], ...paralela(OSM_N, 5.6).slice(0, -1), [1340, -379]], 4);
/** meio da ciclovia do sul: emenda em x = 700 e chega ao traçado medido em x = 800 */
export const CICLO_S = macia([[690, curvaAv(690) + 1.95], [700, curvaAv(700) + 1.95], [716, 146.2], [735, 142.2], [760, 135], [796, 127.2], [832, 121.7], [870, 115.2], [901.9, 107.1], [926, 98.8], [951, 89.4], [996.5, 71.3], [1025.6, 59.7], [1064.4, 43], [1080, 32], [1092.4, 20.6], [1111.9, 1.5], [1124, -10.4], [1131.6, -19.6]], 4);
/** meio do asfalto da avenida do sul (10,4 m), que segue para leste depois da avenida do fundo */
export const EIXO_S = macia([...paralela(CICLO_S, 9.05).filter((_, i) => i % 4 === 0).slice(0, -2), [1139, -9.6], [1163.9, -27], [1177, -36], [1207.4, -50], [1233.6, -60], [1269.5, -69], [1340, -74]], 4);
/** avenida do fundo: as duas pistas (7,4 m) e o canteiro no meio */
export const PISTA_O = macia([[1141, -14], [1144.6, -28.8], [1146.4, -45], [1145.6, -60], [1144, -81], [1143.9, -110], [1144.9, -143.1], [1147.4, -176], [1152, -210.3], [1154.6, -242.9], [1155.4, -277.6], [1155.4, -321.7], [1155.6, -368]], 4);
export const PISTA_L = macia([[1161, -31], [1159, -47.3], [1157, -63.7], [1156.8, -93.7], [1158, -143], [1161, -176], [1165.1, -207], [1168.4, -240.3], [1169.4, -277.5], [1170, -321], [1171, -345], [1171.4, -368]], 4);
/** alça de saída da avenida do fundo para a avenida de lá */
export const LIGA_N = macia([[1155.6, -318], [1151, -331], [1143.6, -340.6], [1132, -349.6], [1117, -356.8], [1103, -361.4], [1085, -365.8], [1062, -371], [1034, -376.6]], 4);
/** ruas de serviço do quarteirão: [linha, largura, asfalto?] */
export const ANEL = macia([[1144, -178], [1138.8, -182.3], [1123, -189.6], [1108, -195.2], [1077.7, -201.6], [1056.3, -199.6], [1021.2, -188.4], [998.7, -177.3], [978.5, -163.9], [967.9, -150.3], [964.9, -133.6], [963.4, -108], [962.3, -90]], 3);
export const ACESSO = macia([[1141, -101], [1128, -99.6], [1110, -97], [1086, -88], [1060, -80], [1030, -73], [1010, -69.5], [1001, -65.6], [997.4, -58], [996.6, -46], [996.6, -10], [997, 20], [997.6, 50], [999.4, 68]], 3);
export const SERVICO = [[ANEL, 6.4], [ACESSO, 5.6]];
/** trilha de terra na margem sul da água e o caminho que corta o gramado do leste */
export const TRILHA_B = macia([[598.6, -11.1], [596, -36], [595.4, -58], [599, -65], [610, -69], [622.5, -71], [634.8, -75.4], [667.2, -85.4], [696.6, -93.4], [740, -97.4], [790, -101.6], [839, -105], [854.4, -104.6], [866, -100.4], [880, -97.4], [896.7, -105], [916.2, -119.6], [930.3, -130], [943, -142], [961, -148.6]], 3);
export const ATALHO = macia([[962.3, -92], [957, -88], [938, -80], [918, -56], [905, -28], [901, -4], [903, 20], [907, 46], [913, 68], [920.6, 97]], 3);
export const PASSEIO_N = macia([[728, guiaLa(728) + 13], [748.8, -191.5], [771, -206.1], [795.4, -229.4], [868.6, -309.3], [905.3, -341.5], [926.8, -356.2], [942.4, -363.2], [971.7, -369], [1005.3, -370], [1034, -369]], 4); // caminho de pedestres da margem de lá
/** rua que sobe para o norte e bocas do lado de lá (só vista) */
export const RUAS_FORA = [[macia([[846, -322], [822, -346], [789.4, -389.5], [770, -424], [752, -462]], 5), 9], [macia([[1094, -384], [1095, -420], [1097, -466]], 6), 7], [macia([[1156, -379], [1157, -420], [1158, -466]], 6), 11], [macia([[950, 110], [975, 124], [989, 138.3], [996, 156], [1001, 200], [1004, 262]], 5), 7.4], [macia([[1078, 52], [1061, 82], [1040, 122], [1029, 160], [1027, 210], [1027, 262]], 5), 7.4], [macia([[1168.4, -19], [1181.4, 2], [1205.2, 41.7], [1230, 84], [1262, 140]], 5), 7]];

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

// ─── velódromo ───
// MEDIDO: linha do OpenStreetMap ajustada a duas retas e dois semicírculos com erro médio de 0,6 m: volta de 265 m no meio do piso, uns 250 m na beira de dentro.
export const VELO = { x: 1042.33, z: -137.51, a: -0.3811, reta: 28.76, raio: 23.86, meia: 4, nivel: -2.3, avental: 4.6 };
export const noVelo = (x, z) => { const c = Math.cos(VELO.a), s = Math.sin(VELO.a), dx = x - VELO.x, dz = z - VELO.z; return [dx * c + dz * s, -dx * s + dz * c]; }; // [ao longo, para o lado]
export const doVelo = giro(VELO.x, VELO.z, VELO.a);
/** distância com sinal até o meio da pista: negativa para dentro */
export const daPista = (u, v) => Math.hypot(Math.max(0, Math.abs(u) - VELO.reta), v) - VELO.raio;
/** inclinação: 11° nas retas e 24° no meio das curvas (aproximado, pista de concreto ao ar livre) */
export const inclina = (u, v) => { const k = Math.max(0, Math.abs(u) - VELO.reta), t = k / (Math.hypot(k, v) || 1); return Math.tan((11 + 13 * sv(li((Math.abs(u) - VELO.reta + 14) / 14) * 0.45 + t * 0.55)) * Math.PI / 180); };
/** altura do piso do velódromo acima do nível dele; null = fora da pista */
export function altoVelo(x, z) { const [u, v] = noVelo(x, z); if (Math.abs(u) > 62 || Math.abs(v) > 34) return null; const d = daPista(u, v), M = VELO.meia; if (d > M + 0.35) return null; if (d < -M) return 0.05; return 0.05 + inclina(u, v) * Math.min(d + M, 2 * M) * (0.82 + 0.18 * li((d + M) / (2 * M))); }
/** entradas por cima da beirada: a laje clara do nordeste (satélite) sobe até a borda da curva; a do sul, na frente da arquibancada, é APROXIMADA. [ao longo, para o lado] na borda, meia largura, metros de rampa */
export const PORTOES = [[56.6, 0.8, 5.6, 13], [2, 28.6, 2.2, 3.6]];
/** quanto a rampa sobe em (x, z), acima do nível do velódromo; null = fora dela */
export const naRampa = (x, z) => { const [u, v] = noVelo(x, z); if (Math.abs(u) > 72 || Math.abs(v) > 48) return null; for (const [a, b, m, comp] of PORTOES) { const c = Math.max(-VELO.reta, Math.min(VELO.reta, a)), l = Math.hypot(a - c, b), nx = (a - c) / l, nz = b / l, d = (u - c) * nx + v * nz - VELO.raio - VELO.meia, s = -(u - c) * nz + v * nx; if (d >= -0.1 && d < comp && Math.abs(s) < m) { const r = VELO.raio + VELO.meia - 0.05; return altoVelo(...doVelo(c + nx * r, nz * r)) * (1 - Math.max(0, d) / comp); } } return null; };
export const GRADE_VELO = (() => { const R = VELO.raio + VELO.meia + 0.45, P = [], n = 34; for (let i = 0; i <= n; i++) { const t = -Math.PI / 2 + i / n * Math.PI; P.push([VELO.reta + Math.cos(t) * R, Math.sin(t) * R]); } for (let k = 1; k < 20; k++) P.push([VELO.reta - k * VELO.reta / 10, R]); for (let i = 0; i <= n; i++) { const t = Math.PI / 2 + i / n * Math.PI; P.push([-VELO.reta + Math.cos(t) * R, Math.sin(t) * R]); } for (let k = 1; k < 20; k++) P.push([-VELO.reta + k * VELO.reta / 10, -R]); return P.map((p, i) => [p, P[(i + 1) % P.length]]).filter(([p, q]) => !PORTOES.some(([a, b, m]) => Math.hypot((p[0] + q[0]) / 2 - a, (p[1] + q[1]) / 2 - b) < m)).map((s) => s.map((p) => doVelo(...p))); })();
export const LAJE_MEIO = { u: 2.2, v: -4.2, w: 17.6, d: 7.4 }; // laje clara no meio do gramado
/** arquibancadas cobertas: a comprida, reta, ao sul (OpenStreetMap 1512614906) e a curva, a leste (1512614907) */
export const ARQ_SUL = { p: [[1025, -96.9], [1086, -119.2]], fundo: 8.6, degraus: 6, nivel: -1.7 }, ARQ_LESTE = { p: [[1111.8, -125], [1113.8, -137], [1115.6, -149], [1118.6, -162.4]], fundo: 11, degraus: 6, nivel: -2 };
export const REDONDO = [1060, -92.4, 9.4]; // pátio redondo de piso escuro atrás da arquibancada comprida
export const CASINHA = { x: 1031.6, z: -170.4, w: 8.4, d: 6, a: -0.24, h: 3.2 };

// ─── prédios de ensino, terreiro e estacionamentos ───
const E = -0.241; // giro do conjunto
/** [x, z, comprimento, largura, altura, giro, parede, telhado, nome do aviso] */
export const PREDIOS_E = [[1035.5, -35.5, 53, 30, 5.4, E, 0xd8d2c4, 0x9c9c98], [1093.5, -47, 58, 34, 6.4, E, 0xe2dccd, 0xa6a6a2], [1078, -30, 26, 24, 7.4, E, 0xcfc8b9, 0xb0aea8], [1083, -14.6, 33, 15, 5, E, 0xd8d2c4, 0x9a9a96], [1048.6, -1.6, 39, 27, 8.8, E, 0xe9e7e0, 0xf2f2ee], [1015.8, 7.4, 16.8, 33.4, 6.8, E, 0xdcd6c8, 0x93938f]].map((p) => [...p]);
export const NIVEL_ENSINO = 5.2;
export const PATIO_ENSINO = [[1003, -46], [1030, -58], [1062, -70], [1122, -84], [1134, -78], [1134, -34], [1122, -18], [1098, -2], [1076, 22], [1052, 36], [1034, 38], [1004, 30]];
export const TERREIRO_E = [[1007, -88], [1040, -84], [1050, -78], [1082, -86], [1110, -93], [1132, -96], [1134, -86], [1100, -80], [1062, -66], [1016, -60], [1006, -66]]; // chão claro de areia e pedrisco
export const QUADRA_TERRA = [[929, -67], [962, -86], [980, -25], [938, -12]]; // terreiro de terra vermelha com as beiras gastas
export const LOTES = [{ q: [[928.5, 17], [994, -1.6], [994.6, 46.6], [954.5, 66], [933.4, 66]] }, { q: [[1000.6, 33.4], [1030.8, 27.8], [1035, 40.4], [1002, 54]] }];
/** fileiras de vagas: [começo, fim, para que lado abre (+1 = direita)]; os riscos e os carros parados são APROXIMADOS */
const FILAS = [[[935, 19.4], [991, 3.4], 1], [[937, 39], [990, 24], -1], [[937, 40], [990, 25], 1], [[938, 62], [950, 60], -1], [[1003, 51.4], [1031, 40.6], -1], [[991, 122], [1022, 108], 1], [[1000, 100], [1030, 88], 1]];
export const VAGAS_L = (() => { const riscos = [], carros = []; FILAS.forEach(([a, b, s], f) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), u = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], n = [-u[1] * s, u[0] * s], k = Math.floor(l / 2.6), em = (t, d) => [a[0] + u[0] * t + n[0] * d, a[1] + u[1] * t + n[1] * d]; for (let i = 0; i <= k; i++) { riscos.push({ a: em(i * 2.6, 0), b: em(i * 2.6, 4.9) }); if (i < k && acaso(i, f + 20) < 0.42) carros.push([...em((i + 0.5) * 2.6, 2.5), Math.floor(acaso(i, f + 30) * 6), Math.atan2(n[0], n[1]) + (acaso(i, f + 40) > 0.6 ? Math.PI : 0)]); } }); return { riscos, carros }; })();
export const LOTE_FORA = [[1008.8, 158.8], [1024.7, 153.7], [1037.5, 112], [1058, 70], [1050.1, 73], [1034.2, 77.6], [980, 99], [966, 105], [983.8, 116.2], [999.4, 133.5]]; // do outro lado da avenida

// ─── até onde se anda ───
const kS = paralela(CICLO_S, 2.35), kN = paralela(GUIA_N, 0.45);
/** o quarteirão novo: guia da avenida de lá, guia da avenida do fundo e guia da ciclovia do sul */
export const LIMITE_L = [[600, -185.4], ...[620, 640, 660, 680, 700, 716, 728].map((x) => [x, guiaLa(x) + 0.45]), ...kN.filter(([x]) => x > 732 && x < 1036), ...paralela(LIGA_N, -4.2).reverse().filter(([x]) => x > 1040 && x < 1146), ...paralela(PISTA_O, -3.9).reverse().filter(([, z]) => z > -322 && z < -31), ...[...kS].reverse().filter(([x]) => x > 704 && x < 1131), ...[700, 690, 680, 670, 660, 640, 600, 560].map((x) => [x, curvaAv(x) + 4.3]), ...paralela(EIXO_ALCA2, -MEIA - 1.4).filter(([, z]) => z < 138 && z > -178)];
export const noLimiteL = (x, z) => x > 560 && x < 1146 && z > -385 && z < 152 && dentroDe(LIMITE_L, x, z);
/** onde o chão novo substitui o velho: a leste da calçada da segunda rua da alça */
export const noNovo = (x, z, folga = 0) => { if (x < 560) return false; if (x >= 744) return true; if (z > 60 && z > curvaAv(x) - 0.6 - folga) return x > 703 + folga; if (z < -100 && z < guiaLa(x) + 6.2 + folga) return x > 742 + folga; const [d, , , lado] = naRua(EIXO_ALCA2, x, z); return x > 700 || lado > 0 && d > MEIA + CALCADA - 0.4 + folga; };

// ─── árvores: [x, z, raio, altura, forma, tinta, espécie] ───
const T = (x, z, r, h, n) => [x, z, r, h, 0, undefined, n], longe = (P, x, z) => ate(P, x, z)[0];
const naRuaS = (x, z) => SERVICO.some(([P, l]) => longe(P, x, z) < l / 2 + 1.6), semeia = (Q, p, f) => { const L = [], xs = Q.map((q) => q[0]), zs = Q.map((q) => q[1]); let n = 0; for (let z = Math.min(...zs); z < Math.max(...zs); z += p * 0.9) for (let x = Math.min(...xs) + (n % 2) * p / 2; x < Math.max(...xs); x += p, n++) { const u = x + (acaso(n, 1) - 0.5) * p * 0.8, v = z + (acaso(n, 2) - 0.5) * p * 0.8; if (dentroDe(Q, u, v)) { const t = f(u, v, n); if (t) L.push(t); } } return L; };
const MISTURA = ['mata', 'mata', 'sibipiruna', 'mata', 'larga', 'mata', 'tipuana', 'mata', 'mangueira', 'mata', 'larga', 'seca'];
export const MATA_L = semeia(BOSQUE_L, 7.6, (x, z, n) => { if (CLAREIRAS.some(([a, b, r]) => Math.hypot(a - x, b - z) < r + acaso(n, 5) * 3) || longe(TRILHA_B, x, z) < 4.2) return null; const e = MISTURA[Math.floor(acaso(n, 3) * MISTURA.length)], b = beira(BOSQUE_L, x, z) > -8; return T(x, z, 3.6 + acaso(n, 4) * 1.9, (b ? 7 : 9.4) + acaso(n, 6) * 4.4, e); });
export const MATA_N = semeia(BOSQUE_N, 7, (x, z, n) => { if (longe(PASSEIO_N, x, z) < 4 || x < 700 && naRua(EIXO_ALCA2, x, z)[0] < 11 || beira(LAGOA, x, z) < 3) return null; return T(x, z, 3.4 + acaso(n, 4) * 1.8, 8 + acaso(n, 6) * 4, MISTURA[Math.floor(acaso(n, 7) * MISTURA.length)]); });
const SOLTAS = [[626, 53, 3, 6.4], [631, 60, 3.2, 6.8], [642, 70, 3.2, 7], [651, 76, 3, 6.6], [668, 86, 3.4, 7.4], [674, 96, 3.6, 7.6], [677, 104, 3.2, 7], [681, 115, 2.6, 6], [683, 124, 2.2, 5.4], [605, 1, 2, 4.8], [607, 8, 2.2, 5], [611, 31, 2.4, 5.4], [720, 124, 2.6, 6], [737, 121, 2.4, 5.8], [726, 60, 2.6, 6.2], [741, 57, 2.8, 6.4], [706, 26, 1.2, 3.2], [880, 97, 4.4, 8.4], [873, 104, 3.4, 7], [886, 93, 3, 6.4], [905, 92, 2.8, 6], [934, 87, 3, 6.2], [962, 73, 2.6, 5.6], [1050, 38, 4, 7.6], [1057, 32, 2.8, 6], [1068, 20, 3.4, 7], [1078, 8, 3.6, 7.4], [1090, -4, 3.8, 7.4], [1100, -12, 3, 6.4],
  [1022, -58, 3.4, 6.6], [1030, -61, 3.6, 7], [1039, -63, 3.6, 7], [1052, -68, 4, 7.6], [1007, -80, 4.2, 8], [1012, -88, 3.2, 6.4], [1005, -38, 3.2, 6.6], [1097, -79, 3, 5.6], [1104, -77, 2.8, 5.4], [1108, -108, 3.6, 7.4], [1094, -100, 3, 6], [1122, -110, 3, 6.4],
  [1112, -126, 2.6, 5.6], [1110, -136, 2.8, 6], [1112, -147, 2.8, 6], [1116, -157, 2.4, 5.4], [1092.6, -120, 2.4, 5], [1103, -124.6, 2.2, 4.8], [1066, -190, 4.6, 8.8], [1074, -187, 4.8, 9], [1082, -184, 4.2, 8], [1090, -186, 3.6, 7], [992, -160, 4.2, 8], [985, -152, 4.4, 8.4], [996, -152, 4, 7.6], [981, -142, 3.8, 7.6], [987, -138, 3.6, 7], [982, -128, 3.4, 6.8], [999, -166, 3.8, 7.4], [978, -118, 3, 6.4], [1006, -160, 3.4, 6.8],
  [1050, -210, 3.2, 6.4], [1056, -213, 3.4, 6.6], [1070, -216, 3, 6], [1083, -215, 3.4, 6.8], [1098, -212, 3.4, 6.6], [1113, -210, 3.8, 7.2], [1119, -206, 3.4, 6.8], [1135, -204, 2.6, 5.6], [972, -176, 3, 6], [950, -160, 2.8, 5.8], [946, -92, 3, 6.4], [975, -100, 3.6, 7],
  [919.3, -329.2, 4, 7.4], [946, -343.3, 3.2, 6.6], [965, -337.2, 3.8, 7.2], [945, -355, 3, 6.4], [956, -326, 4, 7.4], [1007, -360.5, 3.2, 6.6], [1001, -334, 3, 6.2], [988, -318, 5, 8.6], [996, -313, 4.4, 8], [979, -319, 3.2, 6.4], [962.6, -293.8, 2.4, 5], [975, -341, 1.8, 4.2], [980, -330, 1.6, 4], [904, -320, 2, 4.8], [1037.4, -347.7, 3, 6.4], [1047.7, -353, 3.4, 6.8], [1093, -336, 3.4, 6.6], [1110, -337, 4.6, 8.2], [1119, -335, 4.4, 8], [1126, -340, 3, 6.2], [1062, -342, 2.8, 5.8], [1080, -340, 2.8, 5.8],
  [853, -262, 3.6, 7], [861, -285, 5.4, 9.4], [869, -280, 4.4, 8], [845, -270, 4.6, 8.4], [857, -271, 4, 7.6], [887, -291, 3, 6.4], [878, -250, 4.6, 8.4], [836, -258, 3.8, 7.4], [826, -246, 4.4, 8.2], [816, -238, 4.6, 8.4], [806, -224, 4, 7.6], [840, -232, 4.4, 8], [850, -238, 3.6, 7], [796, -214, 4.4, 8.2], [784, -206, 4, 7.6], [776, -198, 3.8, 7.4], [830, -222, 3.4, 6.8], [866, -226, 3.4, 6.6], [894, -224, 4, 7.4], [904, -230, 3.8, 7], [888, -214, 3.6, 6.6], [812, -206, 3.4, 6.8], [848, -204, 3.6, 7], [768, -184, 3.6, 7], [790, -186, 3.8, 7.2], [820, -180, 3.4, 6.6], [760, -160, 3.4, 6.8], [782, -156, 3.6, 7], [842, -174, 3, 6]];
const CALCADAS = [...Array.from({ length: 14 }, (_, i) => PISTA_O[8 + i * 6]).filter(Boolean).map(([x, z], i) => { const e = ate(PISTA_L, x, z); return T((x + e[1]) / 2, (z + e[2]) / 2, 2.7, 8 + acaso(i, 9) * 2.4, 'palmeira'); }).filter(([, z]) => z > -198 || z < -318)];
const DE_FORA = [...semeia([[752, -420], [820, -300], [850, -330], [905, -400], [905, -462], [752, -462]], 17, (x, z, n) => (RUAS_FORA.some(([P, l]) => longe(P, x, z) < l / 2 + 4) || longe(GUIA_N, x, z) < 22 ? null : T(x, z, 3.4 + acaso(n, 1) * 1.6, 7 + acaso(n, 2) * 3, 'larga'))), ...semeia([[836, 150], [940, 118], [985, 150], [994, 262], [836, 262], [826, 200]], 19, (x, z, n) => (longe(RUAS_FORA[3][0], x, z) < 9 ? null : T(x, z, 3.6 + acaso(n, 1) * 1.8, 7 + acaso(n, 2) * 3, ['tipuana', 'larga', 'seca'][n % 3]))), ...semeia([[706, 166], [732, 166], [742, 200], [766, 262], [706, 262]], 15, (x, z, n) => T(x, z, 3.4 + acaso(n, 1) * 1.6, 7 + acaso(n, 2) * 3, ['sibipiruna', 'larga', 'mangueira'][n % 3])), ...semeia([[1180, -360], [1250, -360], [1336, -330], [1336, -290], [1240, -270], [1188, -290]], 18, (x, z, n) => T(x, z, 3.6 + acaso(n, 1) * 1.6, 7 + acaso(n, 2) * 3, ['larga', 'sibipiruna'][n % 2])), ...semeia([[1182, -200], [1330, -190], [1330, -90], [1270, -84], [1262, -170], [1182, -172]], 20, (x, z, n) => T(x, z, 3.6 + acaso(n, 1) * 1.6, 7 + acaso(n, 2) * 3, ['larga', 'tipuana'][n % 2]))];
export const ARVORES_L = [...MATA_L, ...MATA_N, ...SOLTAS.map((t, i) => T(...t, ['larga', 'sibipiruna', 'tipuana', 'larga', 'mangueira', 'sibipiruna'][Math.floor(acaso(i, 11) * 6)])).filter(([x, z]) => !naRuaS(x, z) && beira(LAGOA, x, z) > 1.4), ...CALCADAS, ...DE_FORA];
/** arbustos: [x, z, raio]; beira da mata, brejo e barranco da água */
export const MOITAS_L = [...semeia(BREJO, 7.4, (x, z, n) => (beira(LAGOA, x, z) < 0.6 || acaso(n, 8) < 0.3 ? null : [x, z, 1.5 + acaso(n, 1) * 1.9])), ...BOSQUE_L.flatMap(([x, z], i) => { const [a, b] = BOSQUE_L[(i + 1) % BOSQUE_L.length], k = Math.max(1, Math.round(Math.hypot(a - x, b - z) / 7)); return Array.from({ length: k }, (_, j) => [x + (a - x) * j / k + (acaso(i * 9 + j, 1) - 0.5) * 3, z + (b - z) * j / k + (acaso(i * 9 + j, 2) - 0.5) * 3, 1.5 + acaso(i * 9 + j, 3) * 1.6]); }).filter(([x, z]) => longe(TRILHA_B, x, z) > 3.4 && longe(CICLO_S, x, z) > 5), ...LAGOA.filter((_, i) => i % 3 === 0).map(([x, z], i) => [x, z, 1.3 + acaso(i, 5) * 1.7, i]).filter(([x, z, , i]) => acaso(i, 6) > 0.45 && x > 612 && x < 1130 && longe(TRILHA_B, x, z) > 5).map(([x, z, r]) => [x, z, r])];

// ─── postes e placas ───
const emLinha = (P, passo, d, de = 0) => { const L = []; let falta = de; for (let i = 1; i < P.length; i++) { const [a, b] = P[i - 1], u = P[i][0] - a, v = P[i][1] - b, l = Math.hypot(u, v); while (falta < l) { L.push([a + u * falta / l - v / l * d, b + v * falta / l + u / l * d, Math.atan2(v, u)]); falta += passo; } falta -= l; } return L; };
/** [x, z, giro da rua] */
export const POSTES_SUL = emLinha(CICLO_S, 34, 3.05, 26), POSTES_NORTE = emLinha(GUIA_N, 34, -15.1, 20).filter(([x]) => x < 1130), POSTES_FUNDO = PISTA_O.map(([x, z]) => { const e = ate(PISTA_L, x, z); return [(x + e[1]) / 2, (z + e[2]) / 2, Math.PI / 2]; }).filter(([, z], i) => i % 8 === 4 && z < -40), POSTES_ANEL = emLinha(ANEL, 30, 4.4, 12), POSTES_TRILHA_L = emLinha(ATALHO, 32, 2.2, 14);

// ─── paredes: [ponto, ponto, nome] ───
const quadro = (x, z, w, d, a) => { const g = giro(x, z, a); return [g(-w / 2, -d / 2), g(w / 2, -d / 2), g(w / 2, d / 2), g(-w / 2, d / 2)]; }, anel = (P, n) => P.map((p, i) => [p, P[(i + 1) % P.length], n]);
export const MUROS_L = [...anel(BEIRA_LAGOA, ''), ...GRADE_VELO.map(([a, b]) => [a, b, '']), ...PREDIOS_E.flatMap(([x, z, w, d, , a]) => anel(quadro(x, z, w + 0.4, d + 0.4, a), '')), ...anel(quadro(CASINHA.x, CASINHA.z, CASINHA.w + 0.3, CASINHA.d + 0.3, CASINHA.a), '')];
/** lugares do mapa: [nome, x, z, raio] */
export const LUGARES_L = [['Velódromo', 1042, -137, 52], ['Arquibancada do Velódromo', 1053, -105, 14], ['Pista de Aeromodelismo', 687, 8, 46], ['Mata do Córrego', 790, 0, 62], ['Trilha do Córrego', 740, -97.4, 20], ['Lagoa do Barnabé', 1040, -204, 46], ['Gramado do Leste', 898, 30, 34], ['Terreiro de Terra', 952, -48, 26]];
export const VISTA_L = { 'Velódromo': [...doVelo(71.5, 0.8), ...doVelo(10, 0)], 'Arquibancada do Velódromo': [1040, -99.5, 1046, -130], 'Pista de Aeromodelismo': [697, 64, 687, 8], 'Mata do Córrego': [728, 22, 760, 10], 'Trilha do Córrego': [690, -91.4, 740, -112], 'Lagoa do Barnabé': [1030, -194, 1050, -250], 'Gramado do Leste': [908, 58, 900, -20], 'Terreiro de Terra': [936, -4, 954, -50] };
export const CREDITO = 'Quarteirão do velódromo: contornos © colaboradores do OpenStreetMap (ODbL); alturas Copernicus DEM';
