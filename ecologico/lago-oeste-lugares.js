// O parque a oeste da ponte (lago de cima, os dois caminhos e o Bosque das Primaveras), só dados e contas de altura.
// MEDIDO: contorno da água, caminhos e bosque no OpenStreetMap, conferidos na imagem de satélite mandada pelo dono em 30/12/2026 (diferença de 1 a 3 m); copas, faixa de concreto e terra à mostra lidas na mesma imagem.
// Altura do chão: satélite (LONGE, em alturasSatelite.js), o mesmo processo das provas.
// APROXIMADO: nível da água — o satélite dá de 0,4 a 0,8 m abaixo da pista, mas ele borra a margem e a rua da ponte, medida por ele, fica a 1,1 m abaixo; a água não pode passar por cima da rua, então fica 85 cm abaixo dela.
// APROXIMADO: mureta deste lado da ponte (igual à do outro lado, que está nas fotos), postes de luz, árvores ao sul de z = 30 e a oeste de x = -230 (fora da imagem).
import { altoLonge, naRuaOeste } from './alturas.js';
import { eixoOeste } from './oeste.js';
import { NA_AVENIDA } from './cruzamento.js';
import { AVENIDA_O, MEIA_O } from './avenida-norte-lugares.js';

const li = (t) => Math.max(0, Math.min(1, t)), sv = (t) => { t = li(t); return t * t * (3 - 2 * t); };
const liga = (P, x) => { if (x <= P[0][0]) return P[0][1]; for (let i = 1; i < P.length; i++) if (x <= P[i][0]) return P[i - 1][1] + (P[i][1] - P[i - 1][1]) * (x - P[i - 1][0]) / (P[i][0] - P[i - 1][0]); return P[P.length - 1][1]; };
export const longeDaLinha = (P, x, z) => { let m = 1e9; for (let i = 1; i < P.length; i++) { const [a, b] = P[i - 1], u = P[i][0] - a, v = P[i][1] - b, t = li(((x - a) * u + (z - b) * v) / (u * u + v * v || 1)); m = Math.min(m, Math.hypot(a + u * t - x, b + v * t - z)); } return m; };

export const NIVEL_OESTE = naRuaOeste(-57) - 0.85, LIMITE_O = -232;
// a água encosta no muro da ponte entre z = -64 e -49,5
export const MURETA_O = [[-91.45, -49.2], [-91.25, -64.2]];
export const LAGO_O = [[-91.7, -49.7], [-91.7, -63.8], [-100, -66], [-110, -66], [-120, -63.4], [-132.3, -59.6], [-147.9, -52.6], [-176.7, -38.9], [-190.4, -33.3], [-224, -15.2], [-246.1, -2.4], [-266.5, 8.3], [-293.2, 17.4], [-300, 18.5], [-319.2, 18.4], [-342.7, 18.3], [-362.5, 26.1], [-368.4, 32.5], [-377.7, 49.8], [-394.6, 63], [-436.1, 91.8], [-449.3, 99.9], [-480.6, 102.3], [-512.1, 113.2], [-536.3, 134.2], [-540.1, 141.5],
  [-530.1, 149.2], [-517.5, 137.4], [-500.1, 126.6], [-487.7, 122.6], [-483.4, 115.2], [-465.1, 109.9], [-452.3, 112.8], [-437.2, 111.4], [-417.4, 101.1], [-385.9, 79.5], [-364, 66.2], [-344.6, 57.1], [-324.2, 52.4], [-291.4, 47.5], [-258.3, 37.4], [-230.7, 24.2], [-210.4, 16.6], [-187.7, 4.2], [-162.9, -7.8], [-156, -15], [-146.4, -19], [-135.6, -19.2], [-120, -22.6], [-112.1, -24.4], [-109.3, -26.9], [-110.1, -32.9], [-106.2, -39.6], [-101.2, -42.9], [-98.8, -49.6]];
// distância até a água, negativa dentro dela
export function daAgua(x, z) { let m = 1e9, d = false; for (let i = 0, j = LAGO_O.length - 1; i < LAGO_O.length; j = i++) { const [ax, az] = LAGO_O[j], [bx, bz] = LAGO_O[i], u = bx - ax, v = bz - az, t = li(((x - ax) * u + (z - az) * v) / (u * u + v * v)); m = Math.min(m, (ax + u * t - x) ** 2 + (az + v * t - z) ** 2); if (az > z !== bz > z && x < (bx - ax) * (z - az) / (bz - az) + ax) d = !d; } return Math.sqrt(m) * (d ? -1 : 1); }

// caminhos: o de concreto junto da ciclovia, a faixa branca que desce para a beira, a trilha de terra do sul e a do norte, por baixo das copas
export const LATERAL_O = [[-88.9, -76], [-89.6, -70], [-89.5, -64.5], [-90, -57], [-90.1, -49.2], [-91.8, -38], [-93.8, -26.4], [-95.6, -16], [-97.5, -6], [-99.5, 14], [-101.5, 34.6], [-102.9, 41.1], [-105.2, 47], [-109, 52.4]];
export const FAIXA_O = [[-94, -27.4], [-97, -25.2], [-101.5, -20], [-105.6, -15], [-108.4, -13.4], [-118, -13], [-129.4, -12]];
export const TRILHA_O = [[-128.6, -12], [-136, -10], [-150, -4.6], [-163.9, 2.4], [-178, 9.6], [-192.3, 16.6], [-203, 23], [-214.1, 28.6], [-226.4, 34.6], [-250, 43.6], [-270.3, 51.4], [-291, 56.6], [-328.3, 60.5], [-359.5, 72.5], [-431.7, 116]];
export const LIGA_O = [[-97.6, -6], [-102, -10], [-107.6, -13.4]];
export const TRILHA_NO = [[-89.6, -66.4], [-93.4, -70], [-99, -71.8], [-108, -72.8], [-119.7, -71.6], [-134, -67.4], [-150, -60.4], [-170, -51.4], [-191, -42], [-210, -30], [-230, -17.4], [-254.5, -5.6], [-277, 3], [-305.9, 8.6], [-354.4, 17]]; // perto da ponte vai 3 a 6 m ao sul do desenho do satélite: a avenida de cima do jogo passa mais ao sul que a de verdade
export const CAMINHOS_O = [LATERAL_O, FAIXA_O, TRILHA_O, LIGA_O, TRILHA_NO];
// terra à mostra na beira da água (satélite)
export const TERRA_O = [[[-101, -24.6], [-104, -26.4], [-107.6, -25], [-111, -21.6], [-118, -19.8], [-128, -18], [-132, -15.6], [-130, -14], [-119, -15], [-109, -15.6], [-105, -18.4]], [[-161.4, 0.4], [-165, -1.6], [-169, 0.6], [-173, 5], [-170.4, 6.2], [-166, 3.4]], [[-187, 13.6], [-190, 11.6], [-196, 16], [-199.4, 20], [-196, 19.4]], [[-164.6, -58], [-168, -61.6], [-171.8, -60], [-172, -56], [-169, -52.6], [-165.6, -54]]];

// ciclovia do outro lado do parque, junto da avenida do sul (cruzamento.js): do oeste para leste
export const CICLO_SUL_O = [[-256, 106.8], [-209.1, 98.8], [-162.1, 90.8], [-143.4, 87.5], [-124.6, 84], [-115.2, 81.9], [-105.8, 78.7], [-102.8, 76.8], [-98.3, 70.1], [-96.4, 66.4], [-94.9, 62.6], [-94.1, 57.9], [-93.7, 46]];
const cicloSul = (x) => (x < -256 ? 106.8 + (-256 - x) * 0.17 : liga(CICLO_SUL_O, x));
// beira de cá da avenida de cima, com a calçada dela
const BEIRA_AV = [[-540, 95], [-450, 50], [-360, 5], [-295, -20], ...AVENIDA_O.map(([x, z], i) => [x, z + MEIA_O[i] + 4.6]).reverse()];
export const beiraAvO = (x) => liga(BEIRA_AV, x);
const eixoCiclo = (z) => eixoOeste(Math.max(-76, Math.min(z, 42))) + NA_AVENIDA.cicloO;

// chão: a rua da ponte, a ciclovia e a avenida do sul ficam como estão; dali para o oeste vale o satélite, com a cova do lago
export function altoParqueO(x, z, y) {
  if (x > -86) return y; const a = eixoCiclo(z) - 6.3 - 2.6 * sv((-61 - z) / 6) /* o caminho se afasta da ciclovia na ponta de cima */ - x; if (a <= 0) return y; const s = cicloSul(x) - 4 - z; if (s <= 0) return y;
  const w = sv(a / (22 + 26 * sv((-72 - z) / 8))) * sv(s / 26), h = y + (altoLonge(x, z) - y) * w; if (z < beiraAvO(x) - 1 || z > 160) return h;
  const d = daAgua(x, z), N = NIVEL_OESTE; if (d <= 0) return N - (x > -97 && z < -48 ? 1.1 /* fundo já no pé do muro */ : Math.min(1.1, 0.42 * -d)); if (d > 9) return h; return N + (h - N) * (0.3 * sv(d / 1.3) + 0.7 * sv(d / (h - N > 2.4 ? 9 : 7)));
}
// por baixo do caminho da ponte a terra fica atrás do muro
export const sobMuroO = (x, z) => x < -88.9 && x > -91.8 && z > -63.2 && z < -50.2;
// onde se anda: do caminho da ciclovia até 140 m para dentro, sem entrar na água
export const noParqueO = (x, z) => x > LIMITE_O && x < -84 && z > beiraAvO(x) - 0.6 && z < cicloSul(x) + 1.3 && x < eixoCiclo(z) + 1.4 && daAgua(x, z) > 0.7 && !(x < -91 && z < -49 && z > -64.4 && daAgua(x, z) < 1.2);
export const naAguaO = (x, z) => x < -90 && daAgua(x, z) < 0.5;

// postes baixos de luz branca, iguais aos da trilha da pista (aproximados: a copa e a resolução do satélite não deixam contar)
const naLinha = (P, passo, d, x1 = LIMITE_O) => { const R = []; let s = passo * 0.4; for (let i = 1; i < P.length; i++) { const [a, b] = P[i - 1], u = P[i][0] - a, v = P[i][1] - b, l = Math.hypot(u, v); while (s < l) { const x = a + u * s / l - v / l * d, z = b + v * s / l + u / l * d; if (x > x1) R.push([+x.toFixed(1), +z.toFixed(1)]); s += passo; } s -= l; } return R; };
export const POSTES_O = [...naLinha(FAIXA_O.slice(3), 24, -2.1), ...naLinha(TRILHA_O, 24, -2)];

// ── árvores: [x, z, raio da copa, altura, forma, tinta, espécie]
const rnd = (i, k) => { const v = Math.sin((i + 1) * 77.3 + k * 39.1) * 43758.5453; return v - Math.floor(v); };
const VERDES = [[0.5, 0.6, 0.4], [0.56, 0.66, 0.42], [0.46, 0.55, 0.38], [0.62, 0.66, 0.42], [0.52, 0.62, 0.42]], CINZA = [0.72, 0.62, 0.6];
// lidas uma a uma no satélite: beira do sul, gramado do bosque e as primaveras de flor vermelha junto da ciclovia
const LIDAS = [[-155.8, -7.2, 5.6, 8.6], [-161.6, -3.8, 3.8, 6.8], [-184.6, 5.6, 4.8, 7.8], [-176, 2.6, 2.6, 5], [-200.6, 16, 2.6, 5], [-211.6, 21.4, 2.2, 4.4], [-145.4, -12, 1.8, 3.8], [-150, -12.4, 1.7, 3.6], [-132.6, -15.8, 1.6, 3.6],
  [-137.4, -4.6, 2.2, 4.6], [-131.6, 1, 4.2, 7.4], [-125.6, 2, 4.4, 7.6, 1, CINZA], [-128, 7.4, 3, 6], [-138, 5, 2.4, 5], [-139.6, 10.6, 3.1, 6], [-142.6, 13.4, 2, 4.6], [-146.4, 17, 4.6, 7.6], [-152, 11.6, 2.2, 5], [-155.4, 11, 2.1, 4.8], [-116.4, -0.6, 4.6, 8], [-111.6, 8.4, 4, 7], [-122, 14, 3.6, 6.8], [-126.9, 17.4, 3.6, 6.6], [-108.6, 14, 3.2, 6], [-104.8, 20, 5, 8.6], [-112.4, 20.4, 5.8, 9.4, 1, CINZA], [-118, 21, 4, 7.4], [-106, 28, 5.4, 9], [-120.6, 25, 3, 5.8], [-174.4, 22, 1.4, 3.4], [-180, 20.4, 1.2, 3.2], [-178.4, 24.6, 1.4, 3.4], [-162, 24, 1.2, 3.2], [-185, 23, 1.5, 3.6], [-172, 15.4, 1.2, 3], [-98.9, -12.4, 2.4, 5.4],
  ...[[-96.6, -2.2, 3], [-94.6, 1.6, 3.2], [-97.6, 4.6, 2.8], [-94.8, 8.6, 3.6], [-98.4, 12.6, 3.2], [-95.4, 15.6, 3], [-98.6, 0.6, 2.2]].map(([x, z, r]) => [x > -96.7 ? -95.6 : -101.8, z, r, 5.6 + r * 0.35, 4, undefined, 'primavera']),
  [-96.8, -68.6, 3.4, 7.4], [-101.6, -46.8, 3.2, 7], [-97.6, -44, 3.4, 7.2], [-104, -36.4, 3.6, 7.4], [-99, -36.6, 3, 6.4], [-102.6, -30.6, 3, 6.4], [-96.6, -31.8, 2.4, 5.6]];
const longeDosCaminhos = (x, z, m) => CAMINHOS_O.every((P) => longeDaLinha(P, x, z) > m), PLACA = [-109.4, 66.8];
const mata = []; // copas fechadas na margem de cima: o satélite mostra a mata, não os troncos
for (let i = 0, n = 0; i < 28; i++) for (let j = 0; j < 11; j++, n++) { const x = -96 - i * 5 - rnd(n, 1) * 2.6, z = beiraAvO(x) + 1.6 + j * 5 + rnd(n, 2) * 2.4, d = daAgua(x, z); if (z < beiraAvO(x) + 1.4 || d < 2.2 || z > 20 || z > liga([[-240, -8], [-91, -58]], x) + 2 || Math.hypot(x + 169, z + 58) < 7.4 || !longeDosCaminhos(x, z, 1.9)) continue; mata.push([x, z, 3.5 + rnd(n, 3) * 1.9, 7.6 + rnd(n, 4) * 4.4, [2, 0, 1, 2, 3][n % 5], n % 11 === 4 ? CINZA : VERDES[n % 5]]); }
const soltas = []; // o resto do bosque, fora da imagem: mesma quantidade por área do pedaço que se vê
for (let i = 0, n = 0; i < 13; i++) for (let j = 0; j < 6; j++, n++) { const x = -108 - i * 9.6 - rnd(n, 11) * 6, z = 33 + j * 9.4 + rnd(n, 12) * 6; if (z > cicloSul(x) - 7 || z < liga([[-232, 47], [-150, 12], [-108, 0]], x) || Math.hypot(x - PLACA[0], z - PLACA[1]) < 13 || !longeDosCaminhos(x, z, 2.6) || rnd(n, 13) < 0.22) continue; const r = 2.2 + rnd(n, 14) * 2.8; soltas.push([x, z, r, 3.4 + r * 1.05, [0, 1, 2, 3][n % 4], VERDES[(n * 3) % 5], ...(n % 9 === 3 ? ['primavera'] : [])]); }
const fundo = []; // dali para o oeste, só cenário: as duas margens até o fim do lago
for (let i = 0; i < 46; i++) { const x = -238 - i * 6.6 - rnd(i, 21) * 3; for (const s of [0, 1, 2]) { const N = LAGO_O.slice(9, 26).reverse(), S = LAGO_O.slice(26, 42), z = s < 2 ? liga(N, x) - 6 - s * 9 - rnd(i, 22 + s) * 5 : liga(S, x) + 5 + rnd(i, 25) * 14; if (daAgua(x, z) < 3 || !longeDosCaminhos(x, z, 2.2)) continue; fundo.push([x, z, 3.8 + rnd(i, 26 + s) * 2.4, 7.6 + rnd(i, 29 + s) * 4.6, [2, 0, 1][(i + s) % 3], VERDES[(i + s * 2) % 5]]); } }
export const ARVORES_PO = [...LIDAS.filter(([x, z]) => daAgua(x, z) > 0.8), ...mata, ...soltas, ...fundo];
// arbustos fechados na beira da água, onde o satélite mostra verde claro até a margem
export const MOITAS_O = Array.from({ length: 64 }, (_, i) => { const j = i % 32, N = LAGO_O.slice(2, 11), S = LAGO_O.slice(41, 52), P = i < 32 ? N : S, k = j / 32 * (P.length - 1), a = P[k | 0], b = P[(k | 0) + 1], t = k % 1, x = a[0] + (b[0] - a[0]) * t, z = a[1] + (b[1] - a[1]) * t + (i < 32 ? -1.7 : 1.7) * (0.8 + rnd(i, 31) * 0.7); return [x, z, 1 + rnd(i, 32) * 1.1]; }).filter(([x, z], i) => rnd(i, 33) > 0.24 && daAgua(x, z) > 0.4 && longeDosCaminhos(x, z, 2.6));
