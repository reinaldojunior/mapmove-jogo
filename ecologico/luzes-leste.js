// Luzes quentes da noite no lado leste do parque (x >= 200). Só dados: [x, z, tipo], em metros (x = leste, z = sul). Quem desenha as peças é outro arquivo.
// baliza = poste baixinho de 0,7 m na grama, a cerca de 1 m da borda do piso, luz para baixo; chao = refletor embutido na grama, de baixo para cima numa árvore.
// Lugares calculados sobre os caminhos do jogo: fora de piso, água, campo e pista, e a mais de 9 m dos postes que já existem (lampadas(), em noite.js). Escolha nossa, não é réplica do parque real.
export const LUZES_LESTE = [
  // volta do lago
  [203.7, 22.7, 'baliza'], [218.6, 26.1, 'baliza'], [233.4, 29.4, 'baliza'], [248.2, 32.8, 'baliza'], [263, 36.2, 'baliza'], [277.9, 39.5, 'baliza'],
  [292.7, 42.7, 'baliza'], [307.6, 45.9, 'baliza'], [322.4, 49, 'baliza'], [337.3, 52.1, 'baliza'], [352.2, 55.8, 'baliza'], [366, 63.7, 'baliza'],
  [380.8, 58.1, 'baliza'], [395.2, 53.7, 'baliza'], [411.2, 52.5, 'baliza'], [420.2, 39, 'baliza'], [430.4, 28.2, 'baliza'], [440.4, 16.7, 'baliza'],
  [451.1, 5.7, 'baliza'], [464.2, -3.2, 'baliza'], [478.5, -9, 'baliza'], [492.9, -14, 'baliza'], [507.5, -18.7, 'baliza'], [522.1, -22.8, 'baliza'],
  [536.5, -27.2, 'baliza'], [552.5, -30.5, 'baliza'], [561.7, -16.4, 'baliza'], [565.6, -1.8, 'baliza'],
  // caminho do deck ao estacionamento
  [388, 67.8, 'baliza'], [403.9, 66.8, 'baliza'], [418.9, 69.5, 'baliza'], [433.9, 72.2, 'baliza'], [448.9, 74, 'baliza'], [464.2, 75.6, 'baliza'],
  [479.3, 76.9, 'baliza'], [494.6, 77.7, 'baliza'], [509.8, 78.5, 'baliza'],
  // caminho do bosque, do lado do parque
  [201.8, 70, 'baliza'], [215, 78.1, 'baliza'], [227.4, 86.1, 'baliza'], [240.8, 91.1, 'baliza'], [255.3, 94.7, 'baliza'], [269.9, 98.3, 'baliza'],
  [284.5, 101.5, 'baliza'], [299.1, 104.7, 'baliza'], [313.8, 107.8, 'baliza'], [328.4, 110.9, 'baliza'], [343.1, 113.8, 'baliza'], [357.8, 116.5, 'baliza'],
  [372.6, 119, 'baliza'], [387.4, 121.4, 'baliza'], [402.2, 123.6, 'baliza'], [417, 125.8, 'baliza'], [431.9, 127.8, 'baliza'], [446.7, 129.7, 'baliza'],
  [461.6, 131.7, 'baliza'], [476.5, 133.6, 'baliza'], [491.3, 137.2, 'baliza'],
  // gramado na frente dos motorhomes
  [434.2, -126.6, 'baliza'], [448.4, -129.4, 'baliza'], [462.6, -132.3, 'baliza'],
  [468, 23, 'chao', 0.3], [458.6, 19.4, 'chao', 0.3], [457.8, 26.4, 'chao', 0.3], [464.4, 29.4, 'chao', 0.3], // Figueira centenária, em volta do tronco; o quarto número é a força (fracos: os quatro se somam)
  [391.3, -150.2, 'chao'], // chorão verde-claro ao lado da escada da pista
  [551.3, 56.5, 'chao'], // árvore do estacionamento
  [251.8, -41.4, 'chao'], // árvore da margem de lá, perto do campo
  [365.8, -62.6, 'chao'], // árvore da margem de lá, atras da pista de bicicross
];
