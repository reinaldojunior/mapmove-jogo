// O lado de lá da avenida da margem norte, do supermercado até a esquina da ponte: onde fica cada coisa. Só números, para o jogo e para os testes. O desenho está em avenida-norte.js.
// MEDIDO: satélite das telas enviadas pelo dono do jogo (30/12/2026), encaixado na alça e conferido na esquina da ponte, 600 m depois (sobra de 2 a 4 m, corrigida aqui). VISTO: 52 telas do Street View de abril de 2025.
// SEM NOME de propósito: supermercado, restaurantes, painel, prédios e placas de rua. O grafite do muro é desenho nosso.
// APROXIMADO: alturas (contadas em andares e degraus), o que há atrás dos muros, casas das ruas de cima.
import { guiaNorte, guiaSul, noCanteiroN } from './norte.js';
import { AVENIDA_N } from './alca-lugares.js';

export const LARGURA_AV = 14.6; // da boca da alça para o leste: três faixas e a de estacionar
// ruas que sobem e as duas de cima: [linha do meio, meia largura, calçada]
export const RUAS_N = [
  [[[-72.5, -103.3], [-72.8, -155], [-74, -262]], 4.3, 2.4], [[[-9, -99], [-6.4, -151], [-3.4, -262]], 3.9, 2.4], [[[53.6, -92], [56.4, -149], [61, -262]], 3.9, 2.4], [[[111, -90.6], [113, -149], [118, -262]], 4.3, 2.6], [[[178, -149], [182, -262]], 3.7, 2.2], [[[240, -148], [246, -266]], 3.7, 2.2],
  [[[-231, -169], [-160, -168], [-88, -166.4], [-65, -163.4], [0, -159.5], [60, -154.2], [110, -152], [180, -150], [235, -148.4], [262, -147.6], [280, -151], [296, -156], [303, -162], [306, -171], [310, -209], [317, -260]], 4.4, 2.2],
  [[[246, -266], [317, -260], [375, -254], [450, -244], [504, -246], [548, -249]], 4.2, 2.2],
  [[[-152, -99.5], [-157.4, -110.5], [-158, -168], [-156, -262]], 3.9, 2.4], [[[-159, -111.2], [-170, -113.7], [-182, -115.3], [-231, -118.3]], 3.9, 2.2],
  // atrás do supermercado (01/01/2027; linhas do mapa aberto, que batem com o satélite de 2026; larguras medidas no satélite, calçadas APROXIMADAS): a avenida de lado que continua morro acima, a rua das casas, a travessa e a rua de dentro dos condomínios
  [[[599, -256.5], [608, -266], [618, -280], [628.6, -297], [638, -315], [642, -331], [646, -347], [646.6, -361], [647, -375], [643, -400], [634, -428], [617, -460]], 4.6, 1.9], [[[567, -256], [570, -265], [573, -309], [576, -353], [578.6, -405], [581, -458]], 3.7, 1.8], [[[513, -357], [545, -355], [576, -353], [610, -350], [646, -347]], 3.7, 1.8], [[[638, -315], [657, -313], [688, -311], [715, -308.7], [742, -306.6]], 2.9, 1.3]];
/** o que fica entre essas ruas: lotes [contorno, cor], casas [x, z, largura, fundo] (planta do mapa aberto), piscinas e quadra. Lugares do satélite; cores e alturas APROXIMADAS */
export const LOTES_M = [[[[505, -464], [576.5, -462], [574, -405], [571.5, -353], [565, -258.5], [505, -253]], 0xa9a294], [[[581, -262], [596, -262], [606, -274], [618, -293], [629, -313], [634, -331], [637.5, -341], [582, -346]], 0xb3ab99], [[[586, -362], [591, -443], [612, -447], [622, -434], [630, -412], [636.5, -390], [639.5, -372], [639, -354]], 0xaaa48f], [[[607, -255], [624, -270], [634, -286], [643, -303], [660, -308], [742.4, -302], [742.4, -237], [700, -237], [640, -238]], 0xcfc5b0], [[[645, -318], [649.5, -331], [653, -345], [654, -360], [742.4, -352], [742.4, -311]], 0x6f8049], [[[654, -366], [650, -396], [640, -430], [626, -462], [742.4, -462], [742.4, -358]], 0xa39d92]];
export const JARDINS_M = [[[612, -256], [628, -268], [640, -286], [645, -284], [640, -262], [630, -250]], [[668, -262], [690, -262], [690, -250], [668, -250]], [[724, -262], [741, -262], [741, -250], [724, -250]], [[640, -256], [650, -268], [664, -268], [664, -258]], [[695, -266], [695, -292], [690, -300], [684, -302], [692, -284]], [[656, -366], [652, -392], [668, -388], [672, -366]], [[590, -364], [594, -388], [606, -388], [606, -362]], [[583, -322], [585, -341], [600, -340], [600, -322]]];
export const PISCINAS_M = [[[673.6, -292.6], [680.6, -300.4], [690.6, -289], [683.4, -281]], [[545, -384], [555, -383.6], [554.6, -380], [545, -380.6]], [[557, -400.6], [565.2, -401], [565.2, -395.4], [557, -396.6]]], QUADRA_M = [[714, -355], [728, -353.4], [726.6, -341.4], [712.6, -343]], PATIO_M = [[700, -374], [726, -385], [738, -398], [716, -446], [690, -430], [700, -402]];
export const CASAS_M = [[571, -441.9, 8.6, 14.8], [571, -428.6, 8.2, 4.9], [563.4, -420.5, 20.3, 8.2], [562.9, -410.2, 20.5, 8.4], [556.7, -395.4, 30, 11.2], [566.4, -373.2, 10.6, 20.3], [550.9, -374.3, 17, 19], [532.1, -375.6, 15.5, 20.3], [531.7, -393.1, 12.6, 7.6], [537.1, -403, 20.7, 8], [537.9, -413, 20.7, 8], [538.6, -422.8, 20.7, 7.9], [536.8, -434.3, 16.6, 9.4], [537.3, -446.1, 16.5, 9.4], [551.3, -439, 8.4, 20.7], [561.2, -438.7, 8.3, 20.6], [556.8, -313, 22.4, 7.6], [556, -303.4, 22.2, 8.2], [555.4, -294.4, 22, 7.8], [554.9, -285.4, 21.4, 8], [554.2, -275.8, 21.5, 8.6], [557.5, -265, 9.6, 8.4], [545.6, -265.4, 10.4, 9], [525.7, -266, 21, 12.6], [529, -278.5, 21.6, 8.4], [529.3, -288.7, 21.3, 8.4], [529.8, -298.9, 21.2, 9.2], [530.5, -309.1, 21.3, 9.2], [531.3, -318.9, 21.8, 8.5], [526, -337.4, 11.2, 21.4]];
/** árvores dos lotes: [x, z, raio da copa], onde o satélite mostra copa */
export const ARVORES_M = [[651, -345, 4], [652.5, -334, 3.6], [690, -321, 4], [694, -329, 3.6], [708, -320, 4], [713, -327, 3.4], [668, -349, 3.6], [699, -350, 3.4], [623, -268, 3.6], [634, -276, 3.8], [645, -262, 3.4], [633, -258, 3.6], [676, -256, 3], [732, -256, 3.2], [585.5, -326, 3.2], [586.5, -337, 3], [592, -370, 3.6], [596, -384, 3.8], [603, -364, 3.2], [604, -428, 3.8], [598, -438, 3.6], [611, -422, 3.4], [657, -374, 3.6], [663, -386, 3.8], [670, -374, 3.2]];
/** o que passa para o outro lado da emenda do terreno (x = 742,5) e é desenhado junto com o quarteirão novo */
export const LOTES_ML = [[[[742.2, -351.9], [760, -350.6], [796, -347], [808, -336], [814, -324], [806, -314], [780, -313], [766, -310.4], [742.2, -311.2]], 0x6f8049], [[[742.2, -358.1], [768, -359], [775, -372], [764, -400], [752, -424], [742.2, -446]], 0xa39d92], [[[742.2, -302], [766, -300.6], [768, -296], [742.2, -262]], 0xcfc5b0]], RUA_ML = [[741.8, -306.6], [752, -306], [766, -305.2]];
/** comércio de telhado claro de frente para a Rua das Primaveras: [x, z, comprimento, largura, altura, giro] */
export const COMERCIO_M = [[733, -379, 30, 15, 7, -0.5], [703, -446, 17, 30, 7.4, -0.42]];
// a avenida depois da esquina da ponte, para oeste: [linha do meio] e meia largura, medidas guia a guia no satélite de 2026 (as 40 telas encaixadas entre si, erro de 1 a 2 m). Larga até x = -155 porque a faixa que vem da ponte ainda corre junto. Só vista
// CORRIGIDO em 31/12/2026: tudo isto estava 11 m ao sul do lugar (conferido no satélite e no mapa aberto, que batem entre si). A leste a avenida acompanha a margem do lago do jogo, que fica como está; por isso o acerto entra aos poucos, da esquina da ponte até x = -155
const ACERTO = [[-71, 0], [-85, 2.5], [-100, 5.2], [-120, 8.4], [-140, 10.6], [-155, 11]];
/** quantos metros para o norte o lado oeste foi levado, em cada x */
export const acerto = (x) => { if (x >= -71) return 0; for (let i = 1; i < ACERTO.length; i++) if (x >= ACERTO[i][0]) { const [a, b] = [ACERTO[i - 1], ACERTO[i]]; return a[1] + (b[1] - a[1]) * (x - a[0]) / (b[0] - a[0]); } return 11; };
export const AVENIDA_O = [[-71, -94.3], [-85, -92.6], [-100, -91.2], [-120, -90.5], [-140, -87.6], [-155, -84.6], [-170, -81.4], [-180, -78.4], [-200, -69.2], [-231, -55]].map(([x, z]) => [x, z - acerto(x)]), MEIA_O = [9, 9.4, 10.4, 10.5, 10.3, 9.8, 8, 6.2, 6, 5.8];
export const CURVA_PONTE = [[-78.2, -75.4], [-78.7, -79.6], [-80.6, -83], [-84.4, -85.2], [-90, -86], [-100, -86]]; // guia da faixa que sai da ponte e entra na avenida
export const CASA_ARCOS = { x0: -97, x1: -80.6, z0: -124.8, z1: -111.2 }; // dois andares, branca, janelas em arco no de cima; VISTA de longe em duas telas de abril de 2025
export const BOCAS = [[-76.8, -68.2], [-13, -5], [49.6, 57.6], [106.6, 115.4]]; // onde a calçada da avenida se abre
// canto redondo de cada boca: [rua, lado (-1 = oeste), onde a guia da avenida começa a virar, x da guia da rua, z da guia da avenida, quanto entra, largura da calçada]. O raio (2 a 3,4 m) é nosso: no satélite o canto é redondo, mas a copa e a sombra não deixam medir
const GP = guiaNorte(-36) - 0.35;
export const CANTOS_N = [[0, -1, -79.4, -76.8, null, 2.2, 2.8], [0, 1, -65, -68.2, () => GP, 3.3, 4.05], ...[[1, -16.3, -13, -1.7, -5, 3.3, 4.2], [2, 46.3, 49.6, 60.9, 57.6, 3.3, 4.2], [3, 103.3, 106.6, 118, 115.4, 2.5, 3]].flatMap(([i, a, b, c, d, r, w]) => [[i, -1, a, b, guiaNorte, 3.3, 4.2], [i, 1, c, d, guiaNorte, r, w]])];
const foraDoCanto = (x, z) => CANTOS_N.some(([, , xa, xe, g, r]) => { if (!g || (x - xa) * (x - xe) > 0) return false; const u = (x - xa) / (xe - xa); return z > g(x) - r * (1 - Math.sqrt(1 - u * u)); });
// avenida de lado que sobe entre a caixa d'água e o terreno vazio: beira de cá, beira de lá e o canteiro
export const LADO_A = [[487, -200.6], [503.7, -208.6], [515, -219], [531.8, -231.5], [548.6, -243.9], [566, -256]], LADO_B = [[541, -200.8], [547, -214], [559, -226], [583, -241.6], [599.6, -255], [612.6, -267]], CANTEIRO_LADO = [[517, -208], [525.7, -214.3], [541.4, -224.6], [552.5, -231.8], [568.2, -243.1], [577.3, -252.6]];
export const CAIXA_DAGUA = [563, -215], MERCADO = { x0: 575, x1: 704.5, z: -209, fundo: 27, rampa: [661, 672], escada: [688, 691.2], muro: [691.4, 729.4] };
// pátio do supermercado: plano (fotos de abril de 2025: o topo do muro da ponta leste fica reto, na altura da câmera, 2,4 m acima da rua) a 2,85 m; o satélite dá 3,0 m junto da caixa d'água. A rua desce 0,8 m na frente dele
export const topoMercado = (x) => { const l = limiteNorte(x), [a, b] = MERCADO.escada; return x < a ? Math.min(-207.3, l - 2.2) : x < b ? l - 4.1 : l - 0.55; }; // onde o barranco acaba e o pátio começa; depois da escada é muro direto na calçada
export const muroMercado = (x) => (x < MERCADO.rampa[1] || x > MERCADO.escada[0] ? 0 : 0.5 + (x - MERCADO.rampa[1]) * 0.055); // altura do muro atrás do barranco
export const patioMercado = () => 2.85, FUNDO_PATIO = -222;
// carros parados de frente para a avenida, no pátio do supermercado: [x, z, modelo, giro]; a ordem e os claros são das telas de abril de 2025
export const CARROS_MERCADO = [578.4, 581.6, 584.8, 588.2, 601.6, 609.6, 618, 620.9, 623.8, 626.7, 632, 634.9, 637.8, 640.7, 643.6, 654.4, 676.6, 679.6, 685.4, 693.8, 697, 709.6, 712.6, 718.6].map((x, i) => [x, i === 3 ? -214.6 : x > 700 ? -216.7 - (x - 709.6) * 0.34 : (x > 664 ? -209.6 - (x - 664) * 0.13 : -209.6) - (i % 3) * 0.12, [1, 1, 4, 0, 3, 2, 1, 0, 2, 4][i % 10], Math.PI / 2 + ((i * 7) % 5 - 2) * 0.012]);
const g = guiaNorte;
// muro do condomínio: alto e reto junto da calçada a oeste; depois, mureta, barranco de grama e muro atrás, até a curva da escadaria
export const MURO_RETO = [117.5, 158], MURO_RECUO = [158, 246], ESCADA = [257, g(257) - 3.4, 0.36];
export const TORRES_AMARELAS = [[135, -115.5, 27, 17, 33], [180.6, -129.5, 27, 17, 33]], TORRE_BRANCA = [83, -131, 30, 25, 37];
export const MURO_BRANCO = [60.4, 105]; // muro liso de 6 m
export const CASA_AMARELA = [8.4, -107.4], CERCA_VIVA = [-3, 23], GRAFITE = [23.4, 43.6];
export const BAR = [-37.6, -15.2], TIJOLINHO = [-65, -44]; // restaurantes, de x a x
export const TERRENO = [314, 482], PAINEL = [314.6, g(314.6) - 9.4, 0.9], CHORAO = [307, g(307) - 6.4];
export const MONTE = [461, 485] /* barro remexido na esquina, de x a x */, TERRA_LADO = [[491, -207], [503, -215.4], [514, -225.6], [528, -236]] /* o mesmo barro, subindo pela rua de lado */, TERRA_NUA = [[457, -209, 23, 5.5, -0.28], [479, -226, 9, 6, 0.4], [359, -192, 8, 5, 0.5], [434, -222, 6, 9, 0.2], [500, -224, 7, 3.4, -0.7], [342, -205, 9, 4, 0]];
export const POSTES_LUZ = [-52, -18, 16, 47, 73, 100, 128, 158, 189, 220, 253, 284, 315, 347, 380, 412, 445, 476, 552, 586, 620, 654, 682.4, 712]; // de concreto, com os fios, na calçada
export const BARCOS_N = [130, 172, 214, 256, 298, 340, 382, 424, 462]; // postes brancos de braço azul no canteiro da ciclovia
export const zPoste = (x) => (x > 640 ? guiaLa(x) - 15.2 : g(x) - (x < -40 ? 1.15 : 0.55)); // na esquina a guia fica mais para dentro: o poste estava meio no asfalto
// nada da cidade genérica em cima disto
const longe = (P, x, z) => { let m = 1e9; for (let i = 1; i < P.length; i++) { const [a, b] = [P[i - 1], P[i]], u = b[0] - a[0], v = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * u + (z - a[1]) * v) / (u * u + v * v))); m = Math.min(m, Math.hypot(x - a[0] - u * t, z - a[1] - v * t)); } return m; };
export const longeDaRuaN = (x, z) => Math.min(...RUAS_N.map(([P, l]) => longe(P, x, z) - l), longe(LADO_A, x, z), longe(CANTEIRO_LADO, x, z) - 9, longe(LADO_B, x, z));
export const livreNorte = (x, z, r = 0) => longeDaRuaN(x, z) > r + 1.6 && !(x > 306 - r && x < 520 + r && z > -250 - r) && !(z > -146 - r && x > -84) && !(x > -210 - r && x < -78 + r && z > -166) /* terreno, pátio do galpão e casas dos muros */ && !(x > 540 && x < 720 && z > -252 - r) && !(x > 66 - r && x < 104 + r && z > -196) && !(x > 122 - r && x < 172 + r && z > -198);
// [x, z, raio, altura, , tom, espécie]
const rua = (x, r, h, e) => [x, g(x) - 1.5, r, Math.max(e === 'mangueira' ? 7 : 6.4, h), 3, undefined, e]; // na foto há mudas mais baixas; aqui a copa passa acima da cabeça de quem anda na calçada
export const ARVORES_NORTE = [
  [-14.4, -103.4, 3.4, 8.4], [46.2, g(46.2) - 6, 2.6, 6, 3, undefined, 'mangueira'], [26.5, g(26.5) - 7.4, 2.6, 8.4, 4, undefined, 'palmeira'], rua(33, 1.5, 3.4, 'moca'), rua(68, 1.5, 4.4, 'moca'), rua(82, 1.6, 4.2, 'moca'), rua(94, 1.5, 4.8, 'seca'), [101, -114, 2.6, 10, 4, undefined, 'palmeira'], [101.4, -119, 2.6, 9.4, 4, undefined, 'palmeira'], [104, -130, 3, 8],
  rua(119.6, 2.4, 5.4, 'mangueira'), rua(124.6, 1.5, 4), rua(138.5, 2.8, 7), rua(151, 1.9, 5, 'mangueira'), rua(163, 2, 5), rua(176, 1.6, 6, 'moca'), rua(197, 1.8, 6), rua(209, 2.4, 7), rua(217, 2.8, 7.6), rua(229, 2.6, 7.4), rua(242, 2.3, 5.6, 'mangueira'),
  [263, g(263) - 6, 2, 4.6], [272, g(272) - 5, 2.4, 5], [279, g(279) - 4.4, 2, 4], [288.6, g(288.6) - 2.2, 2.2, 5], [309, g(309) - 9, 3, 7],
  [438, -236, 5, 9], [444, -232, 4.4, 8], [431, -233, 4, 8], [450, -236, 4, 7.6], [401, -221, 3.4, 6], [396, -208, 3, 5.4], [411, -243, 3.4, 7], [376, -243, 3, 6.4], [488, -238, 3, 7], [503, -238, 3.4, 7.6],
  [549, -204.8, 1.4, 3.8, 3, undefined, 'moca'], [594.5, -205.2, 2, 5], [627, -205.6, 2.2, 5.4], [652, -205.8, 2, 5]];
// renque fechado ao longo da ciclovia, do lado do parque, em frente ao supermercado (satélite e fotos)
export const ARVORES_MERCADO = Array.from({ length: 24 }, (_, i) => { const f = i % 2, x = 653 + (i >> 1) * 4.7 + f * 2.2, b = x < 690 ? -187.4 - (x - 650) * 0.075 : x < 712 ? -190.4 - (x - 690) * 0.236 : -195.6 - (x - 712) * 0.371; return [x, b + (f ? 16 : 10) + (i * 7 % 5) * 0.4, 3 + (i * 3 % 4) * 0.25, 7.6 + (i * 5 % 4) * 0.6]; });
// margem de cá da avenida que segue para oeste e fundo da vista: no satélite é mata do parque
export const CIPRESTES = [[28.6, g(28.6) - 9, 9], [30.6, g(30.6) - 9.4, 10], [32.6, g(32.6) - 9, 9.4], [455, -252, 8], [462, -251.6, 9], [469, -251.4, 8.6], [476, -251.4, 9.4], [483, -251.6, 8.8], [490, -252, 9.2], [-62, g(-36) - 5.2, 4], [-66.4, g(-36) - 9, 4.4]];
// ── achados do Street View de abril de 2025 que faltavam (posições aproximadas): [x, z, braço para a rua, quantos painéis]; [x, z, tipo]; [x, z, bambu?]
export const PORTICOS = [[546, g(546) - 1.2, 6, 1], [71, g(71) - 1, 6.6, 2]];
export const PLACAS = [[45, -83.2, 'losango'], [-40.6, -84.75, 'pedestre'], [486, -204.4, 'sentido'], [469, g(469) - 0.6, 'proibido'], [-15.6, g(-15.6) - 0.8, 'sentido']];
export const SEMAFORO_N = [-6.4, -90]; // em cima da ponta do canteiro, com o braço sobre a avenida (lugar aproximado)
export const TOUCEIRAS = [[572, -181], [577, -181.2, 1], [582.6, -180.8], [588, -181, 1], [593.4, -180.6], [598.6, -181, 1], [604, -180.6]];
export const MURO_LADEIRA = [[574, -227], [597, -245]];
// ── quem anda a pé: atravessa a avenida e segue pela calçada até os muros. Ruas que sobem, terreno e lojas são só vista.
export const guiaLa = (x) => beiraAv(x);
const beiraAv = (x) => { let i = 1; while (i < AVENIDA_N.length - 1 && AVENIDA_N[i][0] < x) i++; const [a, b] = [AVENIDA_N[i - 1], AVENIDA_N[i]]; return a[1] + (b[1] - a[1]) * (x - a[0]) / (b[0] - a[0]); };
/** até onde se vai para o norte, em cada x */
export const limiteNorte = (x) => (x < -66 ? -87 : x < -36 ? -106.8 : x < 108 ? g(x) - 3.4 : x < 478 ? g(x) - 2.8 : x < 490 ? g(478) - 2.8 + (beiraAv(490) - 17 - g(478) + 2.8) * (x - 478) / 12 : x < 543 ? beiraAv(x) - 17 : beiraAv(x) - 16.9);
/** onde a calçada de lá acaba e o morro começa a subir (relevo.js); a oeste da ponte, a beira da calçada da avenida que segue */
export const beiraDoMorro = (x) => { if (x >= -66) return limiteNorte(x) - 0.4; let i = 1; while (i < AVENIDA_O.length - 1 && AVENIDA_O[i][0] > x) i++; const [a, b] = [AVENIDA_O[i - 1], AVENIDA_O[i]], t = Math.min(1, Math.max(-0.2, (x - a[0]) / (b[0] - a[0]))); return a[1] + (b[1] - a[1]) * t - (MEIA_O[i - 1] + (MEIA_O[i] - MEIA_O[i - 1]) * t) * 1.06 - 3.2; };
/** na avenida ou na calçada de lá, também a leste da alça, onde o resto do lado de lá é fechado */
export const naAvenidaNorte = (x, z) => x > 470 && z < beiraAv(x) + 1.2 && z > limiteNorte(x);
/** quanto o piso pintado fica acima do terreno: asfalto e calçada */
export const pisoDaAvenida = (x, z) => { if (x < -67 || x > 720 || z > -76) return 0; if (x >= 480) { const d = beiraAv(x) - z; return d < 0 || d > 17.4 ? 0 : d > 14.6 && (x > 543 || x < 497) || x < 487 && z < -200 ? 0.17 : 0.09; } if (x < -36) return z < -103.35 ? 0.2 : z < -85.3 ? 0.084 : 0; if (z > guiaSul(x)) return 0; if (noCanteiroN(x, z)) return 0.2; if (z > g(x)) return 0.08; return BOCAS.some(([a, b]) => x > a && x < b) || foraDoCanto(x, z) ? 0.1 : 0.21; };
export const TOCOS_AVENIDA = [...PORTICOS.map(([x, z]) => [x, z, 0.15]), ...PLACAS.map(([x, z]) => [x, z, 0.1]), ...TOUCEIRAS.map(([x, z, t]) => [x, z, t ? 0.6 : 0.35]), ...POSTES_LUZ.map((x) => [x, zPoste(x), 0.2]), [...SEMAFORO_N, 0.32], [-60, g(-36) - 1, 0.32], [96, g(96) - 1, 0.1], [226, g(226) - 1.6, 0.1], [221, g(221) - 1.2, 0.1], ...[-3.8, 58.6, 104.6].map((x) => [x, g(x) - 1.3, 0.1]), ...Array.from({ length: 7 }, (_, i) => { const x = 41.8 + i * 1.25; return [x, g(x) - 0.5 - Math.max(0, i - 4) * 0.8, 0.12]; })];
