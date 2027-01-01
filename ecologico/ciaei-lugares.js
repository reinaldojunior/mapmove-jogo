// CIAEI (teatro, Secretaria Municipal de Educação e pátio): só dados e contas. Por fora quem desenha é ciaei.js; por dentro, ciaei-dentro.js.
// MEDIDO: paredes da plateia, da torre e do bloco comprido pelo OpenStreetMap; saguão em curva, pavilhão da ponta, muro vermelho, guarita e todas as alturas pela conta de duas fotos aéreas do dono (encaixe de 1 a 3 m).
// APROXIMADO: janelas, telas brancas e pilares (fotos do chão), cor da torre (nas fotos mais novas ela está desbotada), tudo que fica debaixo do bloco comprido.
import { CERCAS, PREDIOS } from './pedalinhos-mapa.js';
import { macia } from './quarteirao-lugares.js';

/** nível do pátio: o do portão da rua de serviço, no satélite, e o que fecha com a altura das janelas do saguão nas fotos. A avenida fica uns 3,5 m acima, e o gramado desce até ele */
export const CHAO_C = 0;
/** plateia, com as duas pontas da frente mais salientes que o meio */
export const PLATEIA = PREDIOS.ciaei, PLATEIA_H = 10.2;
/** torre do palco: reta do lado da plateia, com um dente no meio, e em curva do lado do lago; a ponta do lado do portão fica no ar, sobre um pilar redondo */
export const TORRE = { reta: [[1187.6, -142.1], [1213.7, -134.9], [1213.8, -131.7], [1232.8, -123.6]], curva: macia([[1233.6, -125.3], [1228.6, -132.8], [1222.4, -138.4], [1214.6, -143.3], [1205.4, -147.2], [1195.5, -149.7], [1186.2, -150.4]], 2), h: 19.6, vao: 9.5 };
/** fica com a parte do contorno em que f(x, z) >= 0 */
export const corta = (R, f) => R.flatMap((a, i) => { const b = R[(i + 1) % R.length], fa = f(...a), fb = f(...b), t = fa / (fa - fb), m = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; return fa >= 0 ? (fb >= 0 ? [a] : [a, m]) : fb >= 0 ? [m] : []; });
const F = (() => { const [a, b] = [TORRE.reta[2], TORRE.reta[3]], l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; })();
/** metros ao longo da frente da torre, do dente (0) à ponta (20,7) */
export const naTorre = (x, z) => (x - TORRE.reta[2][0]) * F[0] + (z - TORRE.reta[2][1]) * F[1];
export const daTorre = (s, d = 0) => [TORRE.reta[2][0] + F[0] * s - F[1] * d, TORRE.reta[2][1] + F[1] * s + F[0] * d]; // d = para fora, do lado da plateia
export const PERNA = 10.2, TORRE_R = [...TORRE.reta, ...TORRE.curva], PERNA_R = corta(TORRE_R, (x, z) => PERNA - naTorre(x, z));
/** cubo amarelo do pé da torre, no lado do lago */
export const CUBO = { R: [[1185.5, -160.6], [1195.6, -160.4], [1195.5, -149.4], [1185.8, -150.2]], h: 1.9 };
/** saguão: linha de fora da faixa branca, do oeste para o leste */
export const SAGUAO = { curva: macia([[1173.6, -111.6], [1177, -107.5], [1181.4, -104.6], [1189.2, -101.3], [1198.6, -98.9], [1207.4, -98.1], [1214, -98.7], [1219.6, -100.2]], 1.4), de: 2, ate: 6.9, teto: 5.8 };
/** afasta a curva do saguão para dentro (d > 0) */
export const recua = (L, d) => L.map(([x, z], i) => { const a = L[Math.max(0, i - 1)], b = L[Math.min(L.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [x + (b[1] - a[1]) / l * d, z - (b[0] - a[0]) / l * d]; });
export const CAIXA_ROXA = [[1196.9, -101.6], [1197.5, -96.7], [1202.2, -96.1], [1202.4, -100.9]];
/** vidro do saguão e a ponta do leste, de vidro, por onde se entra */
export const VIDRO_S = recua(SAGUAO.curva, 1.1), PONTA_S = [VIDRO_S[VIDRO_S.length - 1], [1216.5, -110.9]];
export const SAGUAO_R = [...VIDRO_S, [1216.6, -111.1], ...PLATEIA.slice(0, 5).reverse(), [1179.2, -119.1], [1176.2, -116]];
export const PORTA = { a: [1218.1, -104.3], b: [1217.2, -107.9], fora: [1221.4, -105.3] };

// ─── bloco comprido da Secretaria, em planta própria: u = do oeste para o leste (0 a 15,6), v = para o sul (+) e para o lago (−) ───
export const BLOCO = { x: 1236.1, z: -101.9, a: -0.2111, w: 15.6, fim: -60, baixo: 2.9, piso: 3.2, teto: 6.2, h: 6.6 };
const C = Math.cos(BLOCO.a), S = Math.sin(BLOCO.a);
export const doBloco = (u, v) => [BLOCO.x + u * C - v * S, BLOCO.z + u * S + v * C], noBloco = (x, z) => { const a = x - BLOCO.x, b = z - BLOCO.z; return [a * C + b * S, -a * S + b * C]; };
const ret = (u0, u1, v0, v1) => [[u0, v0], [u1, v0], [u1, v1], [u0, v1]].map((q) => doBloco(...q));
/** partes do bloco no chão, onde não se passa; entre elas é pátio coberto */
export const TERREO = { azul: [0.3, 15.3, -6.2, 0], vidro: [7.6, 15.3, -19.6, -14.2], salas: [0.8, 14.8, -46, -24] };
export const PAVILHAO = [0, 15.6, 0, 18.9], BAIXO = [15.9, 23.8, 9, 18.2], BAIXO2 = [16.4, 23.8, 5.6, 9];
export const ANEXO = { vermelho: [[1249.3, -127.1], [1260.1, -129.6], [1259.1, -134.4], [1248.3, -132]], branco: [[1259.1, -134.4], [1256.9, -145.2], [1249.9, -143.7], [1248.3, -132]], terraco: [[1256.9, -145.2], [1254.6, -159], [1247.7, -157.5], [1249.9, -143.7]] };
export const MURO_V = [[1235.7, -81.2], [1250, -83.2], [1264.8, -85.4]], GUARITA_C = { x: 1264.4, z: -107.4, a: -0.35 };
/** telhadinho branco entre o saguão e a Secretaria */
export const TOLDO = [[1226.5, -90.6], [1225.1, -100.6], [1228.6, -103.2], [1235.2, -102.6], [1235.4, -96.8], [1236.1, -91.8]];

// ─── pisos ───
export const PATIO_C = [[1222.6, -71.6], [1235.2, -78.4], [1236.4, -81.4], [1236.6, -86.4], doBloco(0, 15), doBloco(0, 0), doBloco(0.3, -6.2), doBloco(15.6, -6.2), doBloco(15.6, -14.2), doBloco(7.6, -14.2), doBloco(7.6, -19.6), doBloco(7.6, -24), doBloco(0, -29.6), [1227.2, -130.8], [1225.4, -132.6], [1223.5, -128.2], [1214.4, -131.6], [1212.2, -131.4], [1216.7, -111], [1218.7, -101.4], [1222.4, -96], [1222, -86], [1221.2, -78]];
export const ROTA_PORTAO = [[1268.4, -112.6], [1262, -113.4], [1256, -113.2], [1249.2, -114.6]], ANEL_S = [...recua(SAGUAO.curva, -2.6), ...SAGUAO.curva.slice().reverse()];
/** pátio de baixo, entre a torre e o bloco comprido: um andar abaixo (fotos do chão mostram a escada e a grade branca); a altura é pelo satélite, que cai do lado do lago */
export const CHAO_B = -3, PATIO_B = [doBloco(0.4, -37), doBloco(0.4, -62), [1217, -165], [1205, -157], [1209.6, -147.4], [1217, -143.6], [1222.8, -139.8], [1226.3, -137.8]];
export const ESCADA_C = (() => { const a = [1228.55, -130.4], b = [1226.95, -137.9], l = Math.hypot(b[0] - a[0], b[1] - a[1]); return { a, b, l, m: 1.25 }; })();
/** tudo que fica plano, no nível do pátio de cima */
export const PLANO_C = [[1171, -112.5], ...recua(SAGUAO.curva, -3.4).slice(1), [1224, -98], [1231, -90], [1235.6, -84.4], [1264.4, -88.2], [1263.4, -99], [1262, -112], [1261.6, -130], [1258.2, -146], doBloco(15.8, -26), doBloco(0, -26), [1229, -128], [1223, -130], [1213, -138], [1190, -144], [1176, -131]];
/** gramado limpo da frente, até a guia da avenida (foto): sem árvore grande */
export const GRAMADO_C = [[1172, -108], [1172, -40], [1190, -44], [1222, -58], [1250, -68], [1276, -74], [1276, -90], [1262, -92], [1236, -98], [1214, -94]];
/** arvorezinhas da calçada da avenida (Street View) */
export const MUDAS_C = [[1213.4, -65.2, 1.5, 3.4], [1221.6, -68.6, 1.9, 3.9], [1247.5, -78.6, 1.7, 3.6], [1258, -80.8, 1.5, 3.3]];
export const mudaNova = (x, z) => x > 1150 && x < 1285 && z < -140 && z > -232;
export const LUZES_GRAMA = [[1174.6, -100], [1181.6, -94.6], [1190.6, -91], [1200.6, -89.4], [1211.6, -90.4]];
export const PALMEIRAS_C = [[1261.9, -134.6, 4.6], [1261.3, -138.2, 5.2], [1260.6, -141.6, 4.9], [1260, -145, 5.5], [1258.8, -150.4, 4.7], [1258, -154.4, 5.1]];
/** tela branca da avenida (OpenStreetMap) e a do lado do portão (foto aérea) */
export const TELA_C = CERCAS.ciaei.slice(0, 5).concat([[1164.7, -140]]), TELA_G = [[1264.8, -85.4], [1266.6, -91.6], [1266.4, -101.5]];
export const CORRIMAOS = [[[1222.3, -74.2], [1221.3, -84], [1221.9, -93.4]], [[1235.8, -81.6], [1236.1, -89]], [[1265.4, -116.4], [1262.6, -128.6], [1260.5, -130.2]]];
export const BANCOS_C = [[1221.2, -116, 1.36], [1220.2, -121, 1.36], [1256.5, -115.6, 0.1], [1253, -115.9, 0.1]];
const inteiro = ([u0, u1, v0, v1]) => ret(u0, u1, v0, v1);
/** contornos por onde ninguém passa */
export const SOLIDOS = [PLATEIA, PERNA_R, CUBO.R, SAGUAO_R, CAIXA_ROXA, ...Object.values(TERREO).map(inteiro), ...[PAVILHAO, BAIXO, BAIXO2].map(inteiro), ...Object.values(ANEXO)];

/** por onde se anda em volta do prédio; fora daqui o chão é gramado */
export const naObra = (x, z) => x > 1164 && x < 1268 && z < -66 && z > -166;
