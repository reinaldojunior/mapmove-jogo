// O gramado das letras, em frente à Prefeitura, do outro lado da avenida. Só números, para o jogo e para os testes.
// MEDIDO: letras, borboletas, poste e casinha em duas fotos de drone de 2026 calibradas em separado (as duas deram o mesmo lugar, com até 1,6 m de diferença) e no satélite; copas, estacionamento, ruas e telhados no satélite.
// SIMPLES a pedido do dono: a Prefeitura, o calçadão e o estacionamento são só volumes e chão, para fechar o quarteirão. Alturas, janelas e fundos são nossos.
// APROXIMADO: a cor das letras de dia (só há fotos de noite, com luz azul e vermelha vinda do chão) e o desenho miúdo das asas.
const G = Math.PI / 180;
export const LETRAS_E = [610.4, 183.2], LETRAS_A = [592.6, 181.8]; // o pé do E e o do último A
const LX = LETRAS_A[0] - LETRAS_E[0], LZ = LETRAS_A[1] - LETRAS_E[1];
export const COMPRIDO = Math.hypot(LX, LZ), GIRO = Math.PI - Math.atan2(-LZ, -LX);
export const noLetreiro = (u, w = 0) => [LETRAS_E[0] + (LX * u + LZ * w) / COMPRIDO, LETRAS_E[1] + (LZ * u + LX * w) / COMPRIDO]; // u = do E para o A, w = para a avenida
// [letra, começo, fim] em metros ao longo da frase, lidos na foto de cima
export const FRASE = [['E', 57, 163], ['U', 185, 300], ['♥', 355, 560], ['I', 617, 652], ['N', 680, 790], ['D', 818, 930], ['A', 945, 1067], ['I', 1093, 1132], ['A', 1155, 1280], ['T', 1272, 1378], ['U', 1398, 1517], ['B', 1535, 1645], ['A', 1655, 1772]].map(([c, a, b]) => [c, (a - 57) / 1715 * COMPRIDO, (b - 57) / 1715 * COMPRIDO]);
export const BASE_LETRAS = { u0: -0.5, u1: COMPRIDO + 1.1, w0: -0.7, w1: 1.7, alto: 0.36 };
export const POSTE_SOLAR = [597.8, 184.3], CASINHA = [628.9, 174.7, -Math.atan2(5, -8.2), 9.4, 4.2]; // [x, z, giro, comprimento, fundo]
// [x, z, giro da frente (180 = virada para a avenida), tamanho, desenho, abertura das asas, inclinação do corpo]
export const BORBOLETAS_L = [[618.2, 173.7, 172 * G, 1.45, 0, 0.45, 0.5], [610.7, 167.6, 100 * G, 1.2, 1, 0.75, 0.95], [604, 170.8, 196 * G, 1.2, 2, 0.5, 0.45], [589.4, 173.9, 250 * G, 1.25, 3, 0.5, 0.5], [595.3, 166.8, 186 * G, 1.2, 4, 0.85, 1.15], [584.6, 167.1, 118 * G, 1.3, 5, 0.5, 0.45]];
// ruas e pátios: quadriláteros [canto, canto, canto, canto] em volta, com a cor
export const ESTACIONA_P = [[558, 200.5], [648, 197], [630.5, 250], [549, 214]];
export const ACESSO = [[626, 157], [634, 162], [640.5, 168.6], [644.4, 177], [645.6, 187], [644.6, 198]], RUA_P = [[658, 156], [655, 168], [650.4, 184], [645, 202], [639, 222], [631.6, 249]];
export const CALCADAO = [[[663, 157], [696, 157], [678, 200], [655.4, 200]], [[655.4, 200], [678, 200], [698, 240], [640, 230.6]], [[640, 230.6], [698, 240], [682, 292], [634, 252]]];
export const CARROS_P = [[566, 203.4], [571, 205], [586.6, 224.4], [592, 226.8], [597.4, 229], [604, 214.4], [577.6, 222], [581, 208.6], [613, 200], [618.4, 200.6], [571.8, 219.6], [608.6, 233.4]].map(([x, z], i) => [x, z, (i * 5) % 6, 1.2 + (i % 2) * Math.PI]);
// copas do satélite: [x, z, raio, altura, , , tipo]
const P = (x, z, h) => [x, z, 2.7, h, 4, undefined, 'palmeira'], A = (x, z, r, h, n) => [x, z, r, h, Math.round(x) % 3, [0.52, 0.64, 0.42], ...(n ? [n] : [])];
export const ARVORES_LETRAS = [P(599, 167.4, 11.5), P(594.6, 165, 12), P(578, 169.8, 11), P(567.8, 172.8, 8), P(566, 166.2, 7), P(603.8, 164.6, 8.4), P(621.6, 165.4, 7), P(550, 163.6, 10), P(555.4, 167.6, 9.4), P(546.6, 168, 9),
  A(617.4, 187.4, 6.2, 10, 'mangueira'), A(611.6, 185.8, 3.4, 7.4), A(620, 177.6, 3.4, 7.2), A(590, 191, 4.4, 8.4, 'mangueira'), A(585, 188.4, 3.2, 7), A(576, 191.4, 3, 6.8), A(579, 196, 3.2, 7), A(638, 179, 3.6, 7.8), A(629.6, 187.6, 2.2, 5.6), A(601.6, 197, 2.4, 6),
  A(552.6, 176.6, 3.6, 7.2), A(557, 184.6, 3, 6.6), A(554, 193.6, 3.6, 7.4), A(547.4, 198.4, 2.2, 5.8), A(548.4, 206, 3, 6.4), A(563.4, 198.6, 3.2, 7),
  A(627.6, 220.6, 4, 8), A(619.6, 219, 2.4, 6), A(609.6, 214, 3.1, 6.8), A(634, 208.6, 4.4, 8.6, 'mangueira'), A(625, 239, 3.6, 7.4), A(585, 219, 2.1, 5.4), A(584.6, 238.8, 2, 5.6), A(576.4, 236.2, 2.6, 6.4), A(568, 231.8, 2.6, 6.2),
  ...[[666, 167.6], [663.4, 180], [660, 191], [654.6, 200], [650.6, 213], [647, 224]].map(([x, z]) => P(x, z, 9.6))];
// até onde se anda: o gramado, da calçada da avenida até a beira do estacionamento, sem passar da rua de acesso
const BORDA = [[541.6, 150], [541.6, 199], [556, 199], [644, 196], [643.4, 180], [639, 170.4], [631, 163], [622, 157.6], [622, 150]];
export const noGramadoDasLetras = (x, z) => { if (x < 541 || x > 645 || z < 149 || z > 200) return false; let d = false; for (let i = 0, j = BORDA.length - 1; i < BORDA.length; j = i++) { const [a, b] = [BORDA[i], BORDA[j]]; if (a[1] > z !== b[1] > z && x < (b[0] - a[0]) * (z - a[1]) / (b[1] - a[1]) + a[0]) d = !d; } return d; };
export const SOBE = 0.14; // o gramado desta quadra (comercio-leste.js) fica 14 cm acima do terreno
// o degrau de concreto das letras: dá para subir nele
export const pisoDasLetras = (x, z) => { if (z < 178 || z > 186 || x < 590 || x > 612) return 0; const dx = x - LETRAS_E[0], dz = z - LETRAS_E[1], u = (dx * LX + dz * LZ) / COMPRIDO, w = (dz * LX - dx * LZ) / COMPRIDO; return u > BASE_LETRAS.u0 && u < BASE_LETRAS.u1 && w > BASE_LETRAS.w0 && w < BASE_LETRAS.w1 ? BASE_LETRAS.alto : 0; };
const casinha = (u, w) => { const [x, z, g] = CASINHA; return [x + u * Math.cos(g) + w * Math.sin(g), z - u * Math.sin(g) + w * Math.cos(g)]; };
export const TOCOS_LETRAS = [...FRASE.flatMap(([, a, b]) => (b - a > 0.7 ? [0.28, 0.72] : [0.5]).map((t) => [...noLetreiro(a + (b - a) * t), 0.34])), [...POSTE_SOLAR, 0.2], ...[-3.2, -1.1, 1.1, 3.2].map((u) => [...casinha(u, 0), 2.1])], TOCOS_BORBOLETAS = BORBOLETAS_L.map(([x, z]) => [x, z, 0.35]);
