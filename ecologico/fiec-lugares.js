// Fiec (escola técnica municipal), ao sul do velódromo: só dados e contas. Quem desenha é fiec.js.
// MEDIDO: planta pelo satélite de 2026 do dono; alturas pela foto de drone dele (a câmera foi calculada a partir dos cantos do ginásio, que o satélite dá: ginásio de 42 × 30 m com 8,2 m de altura, bloco da ponta com 6,4 m).
// VISTO: cores, faixas, painéis e portas nas 4 fotos do prédio e nas da avenida (abril de 2025). APROXIMADO: janelas do lado da avenida, tamanho do pórtico azul do arco, plantas e canteiros.
// Medidas na planta do prédio: p = para o leste ao longo do ginásio, q = para o sul (frente da rua), em metros a partir do canto noroeste do ginásio.
export const FIEC = { x: 1023.4, z: -12.6, a: -0.241 };
const C = Math.cos(FIEC.a), S = Math.sin(FIEC.a);
export const daFiec = (p, q) => [FIEC.x + p * C - q * S, FIEC.z + p * S + q * C], naFiec = (x, z) => { const a = x - FIEC.x, b = z - FIEC.z; return [a * C + b * S, -a * S + b * C]; };
/** blocos: canto e canto na planta, altura, faixa azul do alto (metros) e tinta dela.
 * MEDIDO em 01/01/2027: os telhados de trás, com a foto de drone do dono achatada na altura deles e posta ao lado do satélite (câmera refeita por oito cantos conhecidos, erro de até 4 pixels). `laje` é a laje clara mais alta, de parede azul; entre `lesteO` e `lesteE` fica o pátio aberto; `arcos` é a torre bege. APROXIMADO: altura dos anexos do fundo (`fundoA`, `fundoB`) e dos telhados baixos */
export const AZUL = 0x1b2f7d, AZUL_VIVO = 0x2453b8, AZUL_CLARO = 0x3f86c6;
export const BLOCOS = {
  ginasio: { p0: 0, p1: 42.2, q0: 0, q1: 30, h: 8.2, faixa: 2.3, cor: AZUL }, ponta: { p0: -20, p1: -3, q0: -1, q1: 36, h: 6.4, faixa: 1.5, cor: AZUL }, anexo: { p0: -26, p1: -20, q0: 22, q1: 35.6, h: 3.5, faixa: 0.95, cor: AZUL }, maquinas: { p0: -25, p1: -20, q0: 14.4, q1: 21, h: 2.4 },
  norte: { p0: 0, p1: 43, q0: -32, q1: -2.4, h: 5.9, faixa: 0.8, cor: AZUL_VIVO }, oeste: { p0: -13, p1: 0, q0: -28, q1: -2.4, h: 4.7, faixa: 0.8, cor: AZUL }, baixo: { p0: 43, p1: 55, q0: -32, q1: 5, h: 5, faixa: 0.9, cor: AZUL_VIVO }, laje: { p0: 55, p1: 70, q0: -34.6, q1: 3.4, h: 7.6, faixa: 2.3, cor: AZUL_CLARO }, meio: { p0: 70, p1: 78, q0: -33.4, q1: 5, h: 5.5, faixa: 1, cor: AZUL_VIVO }, fundoA: { p0: 44.4, p1: 54.8, q0: -37, q1: -32, h: 4.6, faixa: 1.2, cor: AZUL }, fundoB: { p0: 57.6, p1: 72, q0: -38.8, q1: -34.6, h: 4.9, faixa: 1, cor: AZUL }, entrada: { p0: 46, p1: 80, q0: 5, q1: 17.5, h: 4.5, faixa: 1.4, cor: AZUL_VIVO }, leste: { p0: 78, p1: 112, q0: -33, q1: -11.4, h: 5.7, faixa: 1.7, cor: AZUL }, lesteO: { p0: 78, p1: 83.4, q0: -11.4, q1: -1, h: 5.25, faixa: 1.7, cor: AZUL }, lesteE: { p0: 89, p1: 112, q0: -11.4, q1: -1, h: 5.25, faixa: 1.7, cor: AZUL }, arco: { p0: 80.4, p1: 85.6, q0: -1, q1: 3, h: 10.4 }, arcos: { p0: 112.3, p1: 116.1, q0: -20.4, q1: -14.6, h: 9.6 }, vermelho: { p0: 60.4, p1: 68.2, q0: 17.3, q1: 22.4, h: 7.5 } };
/** no formato dos outros prédios: [x, z, comprimento, largura, altura, giro] */
export const PREDIOS_E = Object.values(BLOCOS).map((b) => [...daFiec((b.p0 + b.p1) / 2, (b.q0 + b.q1) / 2), b.p1 - b.p0, b.q1 - b.q0, b.h, FIEC.a]);
/** cilindro branco alto, no canto dos fundos */
export const TORRE_F = { p: -22.6, q: -3.4, r: 1.45, h: 12 };
/** os dez vãos do ginásio, da esquerda para a direita de quem olha da rua; a coluna da direita de cada um leva a cor do seguinte */
export const VAOS = [0x43264f, 0xb5202a, 0xe2621b, 0xd79a1e, 0x157a55, 0x1d6590, 0x2446a5, 0x3a2450, 0xb5202a, 0xe2621b], COLUNA_FIM = 0xf0b51e;
/** parede dos fundos do bloco da ponta: pilares pintados, do norte para o sul */
export const PILARES_O = [0xe59a5c, 0xc95a7c, 0x9a7aa8, 0x6fb0d2, 0x2f8f93, 0x1f7f54, 0xe3b94a, 0xe08a4d, 0xb86a86];
// ─── chão da frente ───
/** pátio de baixo: asfalto plano, do estacionamento até o canto do ginásio. A calçada da avenida fica uns 2,6 m acima dele (satélite; pela foto da rua dá de 2,1 a 2,5) */
export const PATIO_F = [[-44, 57], [-41.5, 43], [-37, 36.6], [-28, 38.4], [-20.6, 38], [-3, 38], [-2.6, 34.2], [41.6, 34.2], [45, 33.8], [45.2, 37.4], [43, 41.8], [38, 45.6], [32, 48.2], [22, 51.6], [6, 54.6], [-10, 56.6], [-26, 58.6]];
/** asfalto de cima, na frente da porta vermelha, e a passagem de concreto do portão, no canto do ginásio */
export const PATIO_A = [[48.4, 28.6], [51, 26.4], [58, 25.4], [72, 25.4], [84, 25], [95, 21.5], [97, 25.4], [88, 31.2], [79, 35.6], [66, 38], [54, 39.6], [49.4, 39.4], [48.4, 35]], PASSAGEM_F = [[42.8, 30.2], [48.6, 27.8], [48.8, 32.4], [45.2, 35.6], [44.6, 38.4], [40.8, 36.8], [42.4, 34]];
/** calçada de concreto encostada nos prédios */
export const CALCADA_F = [[[-26.6, 36], [-3, 36], [-3, 37.7], [-26.6, 37.7]], [[-2.6, 30], [43.6, 30], [43.6, 34], [-2.6, 34]]];
/** faixa listrada de pedestres por fora da curva */
export const LISTRAS_F = [[-31, 57.7], [-18, 56.3], [-4, 54.4], [8, 52.6], [22, 49.7], [32, 45.9], [38.4, 41.8], [42, 38], [44, 33.8]];
/** grades brancas: por dentro da faixa listrada, e a do portão entre a ponta e a rua, com a folha aberta */
export const GRADES_F = [[[-2.6, 37.8], [-2.45, 45.2], [-5.5, 44.2]], [[-2.3, 48.8], [-2.2, 52.6], [8, 51], [21.6, 48], [31, 44.1], [36.8, 40.4], [40.2, 36.8], [41.7, 34.2]]];
/** canteiros com guia pintada: [p, q, comprimento, giro, cor da guia] */
export const CANTEIROS_F = [[20.5, 37.2, 27, 0.02, 0xe8bd22], [17, 42.4, 19, 0.03, 0xb0342c]], MASTROS_F = [[16.4, 35.2], [18.6, 35.2], [20.8, 35.2]];
/** vagas da frente: traço comprido e os carros de través */
export const VAGAS_F = { a: [-30, 49.6], b: [-6.4, 47.2], n: 9, carros: [1, 2, 3, 4, 7] };
/** praça da porta vermelha: piso avermelhado, rampa branca, palmeirinhas e bancos */
export const PRACA_F = [[51, 17.6], [78, 17.6], [78, 23.8], [70, 25], [58, 25], [51, 23.8]], PALMEIRAS_F = [[56.6, 21.6], [72.4, 21.6]];
/** pórtico vermelho da entrada do estacionamento: [p, q] do meio, comprimento, giro */
export const PORTICO_F = { p: -99, q: 56, w: 21, d: 6.4, h: 4.6, a: 0.02 };
/** rua curta que passa debaixo do pórtico e chega na ciclovia, com a faixa de pedestres */
export const ENTRADA_F = [[-109.6, 51], [-97, 51], [-96.8, 62], [-94, 71], [-87, 79.4], [-118, 82.6], [-112.4, 73], [-109.8, 63]], FAIXA_F = [[-112.4, 74.6], [-92, 72.8]];
/** palmeiras altas no gramado, junto da ciclovia: lugares APROXIMADOS */
export const PALMAS_F = [[-86, 72, 8.2], [-68, 67.4, 7.6], [-122, 78, 8]];
/** cerca branca do estacionamento */
export const CERCA_F = [[[-96, 60.4], [-88, 60.4], [-80, 58.8], [-62, 56.6], [-52, 57.6], [-46, 61.4], [-44.6, 56.4]] /* a última ponta é o portão de correr, aberto: a rua do velódromo sai na avenida (satélite) */, [[-109.4, 55], [-103, 6], [-68, 2.6], [-33, 1]]];
/** cerca da rua: em cima da mureta azul-clara, na beira da calçada (satélite e foto da rua). O vão é a cabeça da escada */
export const RUA_F = [[[-38, 66.7], [-31, 67.4], [-15, 65.3], [0, 63.3], [12, 61.4], [20, 60], [23.3, 59.3]], [[25.9, 58.7], [34, 56.4], [43.6, 52.4]]], MURETA_F = 0.36;
/** calçada da avenida, da cerca até a ciclovia (a beira de fora é a própria beira dela) */
export const PASSEIO_F = [[-36.6, 67.2], [-31, 67.5], [-15, 65.4], [0, 63.4], [12, 61.5], [20, 60.1], [34, 56.5], [43.6, 52.5], [50, 48.8]];
/** escada da calçada até a faixa listrada, com corrimão branco dos dois lados. VISTO: o desnível, a mureta e o corrimão (fotos da rua) e a mancha de concreto no barranco (satélite, p = 25 a 27). APROXIMADO: largura, número de degraus e o patamar do meio */
export const ESCADA_F = { p: 24.6, m: 1.2, q0: 51.2, q1: 59.1, n: 14, piso: 0.32, patamar: 1.5 };
/** lances e patamares: [q de, q até, degraus já subidos no começo, no fim] */
export const LANCES_F = (() => { const { q0, q1, n, piso, patamar } = ESCADA_F, k = n / 2, a = q0 + k * piso, b = a + patamar, c = b + k * piso; return [[q0, a, 0, k], [a, b, k, k], [b, c, k, n], [c, q1 + 0.3, n, n]]; })();
/** alturas do pé e da cabeça da escada, tiradas do chão */
export const pontasEscada = (alto) => [alto(...daFiec(ESCADA_F.p, ESCADA_F.q0 - 0.4)) + 0.075, alto(...daFiec(ESCADA_F.p, ESCADA_F.q1 + 0.7)) + 0.1];
/** altura de quem está na escada (null = fora dela): sobe pela linha dos degraus, sem solavanco */
export function altoEscadaF(x, z, [y0, y1]) { const [p, q] = naFiec(x, z), E = ESCADA_F; if (Math.abs(p - E.p) > E.m || q < E.q0 || q > E.q1 + 0.3) return null; for (const [a, b, i, j] of LANCES_F) if (q <= b) return y0 + (y1 - y0) / E.n * Math.min(j, i + (j > i ? (q - a) / E.piso + 0.6 : 0)); return y1; }
/** muro de arrimo com guarda-corpo entre o pátio de baixo e o asfalto de cima (foto de drone) */
export const MURO_F = [[45.9, 35.2], [47.2, 39.6], [46.8, 44.4]];
/** o que segura quem anda: a cerca da rua, os lados da escada e o muro de arrimo */
export const SEGURA_F = [...RUA_F, ...[-1, 1].map((s) => [[ESCADA_F.p + s * ESCADA_F.m, ESCADA_F.q0], [ESCADA_F.p + s * ESCADA_F.m, ESCADA_F.q1 + 0.2]]), MURO_F];
export const ARVORES_F = [[-58, 60, 3, 6.4, 'larga'], [-51, 63.6, 3.2, 6.8, 'ipeRosa'], [-24, 63, 3.4, 7.4, 'ipeRosa'], [18.2, 57.4, 4, 9, 'ipeRosa'], [33.4, 57.3, 2.2, 5.4, 'ipeRosa'], [40, 54.6, 1.9, 5, 'ipeRosa'], [51, 45.6, 3.6, 7.8, 'mangueira'], [59, 42.4, 3.8, 7.6, 'larga'], [70, 41, 3.4, 7, 'sibipiruna'], [86, 12, 2.8, 5.8, 'larga'], [96, 6, 3, 6.2, 'larga'], [104, 8, 2.6, 5.4, 'moca'], [-31.4, -14, 4.4, 8.6, 'larga'], [-36, -22, 4, 8, 'sibipiruna']];
