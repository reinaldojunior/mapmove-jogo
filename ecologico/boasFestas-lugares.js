// Jardim iluminado de fim de ano em frente à Prefeitura: onde fica cada enfeite. Só números, para o jogo e para os testes.
// MEDIDO: posição, altura e direção de cada peça pela foto de drone de 2026, com a câmera calibrada no satélite (2 m de erro no meio, um pouco mais na área do gelo; dois cristais e um urso que caíam em cima da guia vieram para a grama, como na foto).
// VISTO: 24 fotos de 2026 (dono do jogo): desenho e cor de cada peça. APROXIMADO: o avesso das peças, a caixa dourada e o ritmo em que as peças acendem.
// TROCADO a pedido do dono, que não quer nada de Natal: o letreiro diz BOAS FESTAS, no pedestal há uma estrela, as bengalas são colunas listradas, os pinheiros são flocos de gelo num mastro, a bola oca é um aro com estrela, as renas são capivaras acesas e os postes não têm bola.
const G = Math.PI / 180;
export const temFestas = (d = new Date(), forca = null) => (forca !== null && forca !== undefined ? +forca === 1 : d.getMonth() === 11 || (d.getMonth() === 0 && d.getDate() <= 6)); // a mesma época do palco; ?festas=0 ou 1 força
// [x, z, giro da frente (0 = virada para a avenida da Prefeitura, 90 = leste)]
export const PORTAIS = [[597.1, 80.3, 190 * G, 5.2], [582.4, 140.25, -90 * G, 5.4]]; // o último número é a distância entre as colunas
export const CHAPEU = [592.4, 118.8], CARROSSEL = [595.9, 93.6], RODA = [608, 125.6, -72 * G], BARCO = [574.2, 129.6, 12 * G], ESTRELA = [605.4, 86.4, 180 * G], ARO = [592.7, 130.5, -28 * G], MORANGO = [581.2, 112.1, 10 * G], POLTRONA = [602.3, 92.4, 200 * G], BALAO = [590.2, 98], CAIXA = [573.4, 144.4, 20 * G];
export const TRENZINHO = [[599.9, 136.4], [602.5, 136.4], [605.2, 136.35], [607.9, 136.3]]; // locomotiva virada para oeste
export const MILK = [[589.9, 135.8, 176 * G, 0], [588, 93, 4 * G, 1]], CARRINHO = [614.6, 130.1, 6 * G], LANCHES = [[608.1, 114.8, 40 * G, 0], [577.8, 117.4, 30 * G, 1]], GUARDASOL = [607.2, 106.6, 34 * G], CARROCA = [576.4, 122.8, 28 * G], TOLDO = [579, 104.8, 175 * G];
export const BALOES = [[598.4, 125.6, 0], [606, 97.6, 1]];
export const BORBOLETAS = [ // [x, z, giro, tamanho, desenho]
  [581.8, 135.5, -25 * G, 1, 0], [576.5, 107.8, 15 * G, 0.85, 1], [582, 124.1, -30 * G, 0.9, 2], [605, 128.8, 10 * G, 1.05, 3], [601.1, 113.4, 160 * G, 1, 4], [593.8, 107.8, 60 * G, 0.9, 5], [576.6, 97.7, 200 * G, 0.85, 6], [616.3, 86.8, 190 * G, 0.85, 7]];
export const ASAS = [587.2, 128.2, -28 * G];
export const ARCO = [622.5, 94.2, 6 * G], TUNEL = [622.7, 133.6, -62 * G];
export const URSOS = [[639.6, 113, 58 * G, 0], [633.3, 128.6, 4 * G, 1], [646.7, 124.2, 74 * G, 2], [652.3, 108, 78 * G, 3]];
export const BONECOS = [[629.5, 92.4, 0, 4.3], [633.3, 92.4, 0, 4.8], [636.9, 95.1, 0, 3.2], [636.2, 131.8, 0, 3.4], [639.9, 131.4, 0, 5.4], [643.8, 131, 0, 4.4]];
export const CRISTAIS = [[623.2, 107.6, 3.2], [624, 102.2, 2.6], [627.5, 105.6, 2.6], [629.2, 117.4, 3.2], [628.2, 126.6, 3.5], [629.7, 135.2, 2.7], [633.4, 114.6, 3.2], [636.3, 104.2, 2.3], [633.8, 97.4, 2], [646.7, 107.3, 3.6], [643.2, 97, 2.2], [655, 121.4, 3.1], [657, 129, 4], [660.7, 122.6, 2.7], [658.8, 114.4, 2.4], [641.2, 122, 2.2]];
export const FLOCOS = [[629.7, 101.1, 3.1, 'branco'], [639.6, 98.2, 3.3, 'gelo'], [638.1, 118.9, 3.5, 'azul'], [652.8, 112.7, 3.5, 'ceu']];
export const CAPIVARAS_L = [[538.2, 110.7, 60, 3, 1], [541.7, 116.9, 200, 2.6, 0], [552, 122.5, 30, 2.8, 1], [546.4, 110, 150, 3.4, 0], [554.8, 115.3, 20, 2.6, 1], [554.1, 109.3, 240, 2.6, 1], [551.1, 103.6, 100, 2.8, 0], [561.6, 107.6, 40, 3.2, 1], [565.3, 101.8, 80, 4, 0], [568.4, 104.4, 70, 3.1, 1]].map(([x, z, g, h, frio]) => [x, z, g * G, h, frio]);
// trem de luz que se atravessa a pé, no canteiro entre as duas ruas da alça: paredes dos dois lados, a palmeira da entrada fica dentro
// MEDIDO nas fotos de drone de 29/12/2026 que mostram o trem inteiro: 8 vagões, uns 99 m, passa da faixa de pedestres; `juntas` = onde começa e acaba cada vagão
export const TREM = { z0: 43.6, z1: -55, larg: 3.4, juntas: [43.6, 28.4, 15.6, 3, -7, -21, -32, -46, -55], vagoes: ['branco', 'verde', 'vermelho', 'branco', 'verde', 'vermelho', 'branco', 'vermelho'] };
const EIXO_TREM = [[50, 595.2], [41, 593.4], [28.4, 591.4], [15.6, 589.4], [3, 587.6], [-7, 586.2], [-21, 583.9], [-32, 582.2], [-46, 580.2], [-55, 578.9], [-90, 574]]; // bem no meio do canteiro, com a mesma sobra de grama dos dois lados
export const eixoDoTrem = (z) => { const T = EIXO_TREM; for (let i = 1; i < T.length; i++) if (z >= T[i][0]) { const t = (T[i - 1][0] - z) / (T[i - 1][0] - T[i][0]); return T[i - 1][1] + (T[i][1] - T[i - 1][1]) * t; } return T[T.length - 1][1]; };
const noLado = ([x, z, g], u, w = 0) => [x + u * Math.cos(g) + w * Math.sin(g), z - u * Math.sin(g) + w * Math.cos(g)];
// por onde não se passa: [x, z, raio]. Os portais, o arco, o túnel e o trem do canteiro são para atravessar
export const TOCOS_FESTAS = [...PORTAIS.flatMap((p) => [-1, 1].map((s) => [...noLado(p, s * p[3] / 2), 0.42])), [...CHAPEU, 1.25], [...CARROSSEL, 2.75], ...[-1, 1].flatMap((w) => [-1, 1].map((u) => [...noLado(RODA, u * 2.1, w * 1.25), 0.3])), [...noLado(RODA, 0), 1.3], ...[-2.3, 0, 2.3].map((u) => [...noLado(BARCO, u), 1.2]), [...noLado(ARO, -0.9), 0.3], [...noLado(ARO, 0.9), 0.3], [MORANGO[0], MORANGO[1], 0.9], [POLTRONA[0], POLTRONA[1], 0.8], [...BALAO, 0.6], [CAIXA[0], CAIXA[1], 0.95], ...TRENZINHO.map(([x, z]) => [x, z, 1.15]),
  ...[...MILK, CARRINHO, ...LANCHES, GUARDASOL, CARROCA, TOLDO].flatMap((p) => [-0.75, 0.75].map((u) => [...noLado(p, u), 0.75])), ...BALOES.map(([x, z]) => [x, z, 0.3]), ...BORBOLETAS.map(([x, z]) => [x, z, 0.3]), [...noLado(ASAS, 0), 0.5], ...[-1, 1].map((s) => [...noLado(ARCO, s * 1.95), 0.55]), ...[-1, 1].flatMap((s) => [-0.8, 0, 0.8].map((w) => [...noLado(TUNEL, s * 1.75, w), 0.4])),
  ...URSOS.map(([x, z]) => [x, z, 1.5]), ...BONECOS.map(([x, z, , h]) => [x, z, h * 0.23]), ...CRISTAIS.map(([x, z]) => [x, z, 0.8]), ...FLOCOS.map(([x, z]) => [x, z, 0.3]), ...CAPIVARAS_L.map(([x, z]) => [x, z, 0.8])];
// paredes do trem, com o vão de um vagão para o outro aberto: dá para entrar e sair por ele
export const PAREDES_TREM = [-1, 1].flatMap((s) => TREM.vagoes.flatMap((_, i) => { const a = TREM.juntas[i] - (i ? 0.55 : 0), b = TREM.juntas[i + 1] + 0.55, p = (k) => { const z = a + (b - a) * k / 3; return [eixoDoTrem(z) + s * TREM.larg / 2, z]; }; return [0, 1, 2].map((k) => [p(k), p(k + 1), 'o trem de luz']); }));
