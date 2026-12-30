// Luzes quentes do lado oeste (x < 200), só dados: [x, z, tipo], em metros (x = leste, z = sul).
// baliza: poste de 0,7 m na grama, a 0,6–1,2 m do piso, luz para baixo. chao: refletor na grama, luz para cima (árvore ou ruína).
// Escolha nossa, onde os postes de noite.js não chegam (mais de 9 m); não é medida do parque de verdade.
export const LUZES_OESTE = [
  // trilha do lago
  [-45.8, -11.9, 'baliza'], [154.2, 10.4, 'baliza'], [167.3, 13.9, 'baliza'], [180.5, 17.3, 'baliza'], [193.5, 20.6, 'baliza'],
  // caminho do bosque
  [-48.6, 47.7, 'baliza'], [-35.6, 46.6, 'baliza'], [69.4, 50.7, 'baliza'], [82.7, 50.8, 'baliza'], [95.8, 51.6, 'baliza'], [109.1, 53.3, 'baliza'], [122.1, 55.6, 'baliza'], [135.2, 57.8, 'baliza'], [148.3, 60.3, 'baliza'], [161.3, 62.3, 'baliza'], [174.3, 64.1, 'baliza'], [187.6, 66.4, 'baliza'],
  // ciclovia oeste e ponte
  [-55.6, -23.7, 'baliza'], [-53.9, -37.1, 'baliza'], [-50.6, -49.8, 'baliza'],
  // ciclovia da margem norte
  [-45.3, -76.7, 'baliza'], [-32.4, -79.9, 'baliza'], [56.2, -70.7, 'baliza'], [69.6, -70.4, 'baliza'], [82.8, -70.5, 'baliza'], [96.3, -71.2, 'baliza'],
  // ruina
  [44.5, -40.5, 'chao'], [40.5, -42, 'chao'],
  // guapuruvu
  [42.9, -9.6, 'chao'], [25.9, -14.6, 'chao'],
  // arvore da beira do lago
  [-43.4, -18.9, 'chao'], [12.3, -19.9, 'chao'], [-26.7, -25.4, 'chao'], [3.6, -23.9, 'chao'],
  // bosque dos Ipes
  [130.6, 61.9, 'chao'], [170.4, 62.8, 'chao'], [182.1, 26.2, 'chao'], [116.7, 50.9, 'chao'], [153.9, 55.5, 'chao'], [107.7, 14, 'chao'], [134.8, 20.3, 'chao'], [153.9, 25.8, 'chao'],
  // arredores da quadra
  [-42.2, 56, 'chao'], [-9.5, 34.4, 'chao'], [-24.7, 9, 'chao'],
];
