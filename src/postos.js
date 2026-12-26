// Postos de combustível das provas: modelo 3D novo (docs/personagens/posto/) em três cores, sem nome nem logotipo de rede,
// de frente para a rua da prova e com o terreno reservado (casa, árvore, prédio e outra fachada não entram nele).
// Cada lugar é o vão livre mais perto do ponto do mapa (OpenStreetMap): fora das ruas, dos prédios e da calçada, em todas
// as distâncias da prova. Vai em latitude e longitude porque o metro muda de uma distância para a outra.
export const POSTOS = {
  '1-meia-maratona-de-indaiatuba-2026-12-13': [[-23.10028, -47.22577, 'verde'], [-23.089242, -47.226228, 'amarelo']],
  '9-maratona-sorocaba-novembro-azul-2026-11-21': [[-23.47715, -47.44272, 'azul'], [-23.48238, -47.43928, 'amarelo'], [-23.48946, -47.44032, 'verde'], [-23.49308, -47.446952, 'azul'], [-23.51043, -47.453459, 'amarelo']],
  'circuito-de-corridas-pague-menos-2-etapa-americana-2027-2027-03-14': [[-22.752476, -47.3481, 'amarelo'], [-22.747616, -47.33842, 'azul'], [-22.75326, -47.34626, 'verde'], [-22.745746, -47.358419, 'amarelo']],
  'circuito-de-corridas-pague-menos-4-etapa-ribeirao-preto-2027-2027-06-13': [[-21.188687, -47.798150, 'amarelo'], [-21.191610, -47.798083, 'verde'], [-21.204277, -47.793516, 'azul'], [-21.206769, -47.791805, 'verde', true]],
  'corrida-da-virada-sp': [[-23.530502, -46.66072, 'verde'], [-23.522922, -46.652689, 'amarelo'], [-23.53192, -46.64544, 'azul'], [-23.534696, -46.643439, 'verde'], [-23.539516, -46.639939, 'amarelo'], [-23.552372, -46.637939, 'azul'], [-23.565735, -46.647547, 'verde']]
};
export const MODELO_DO_POSTO = { amarelo: 'postoAmarelo', verde: 'postoVerde', azul: 'postoAzul' };
export const coresDaProva = (slug) => [...new Set((POSTOS[slug] || []).map((p) => p[2]))];
export const LOTE = { frente: 15.8, fundo: 18, piso: 0.35 }; // tamanho do modelo no jogo (m); piso = altura do asfalto dele acima da base
export const CALCADA = 7.6; // fim da calçada da prova
const LONGE = 25; // m do eixo: daqui em diante costuma haver outra rua no meio, então o posto não ganha entrada até a calçada

// centro, giro e eixos (u ao longo da rua, f da rua para dentro do lote) de cada posto perto do percurso
export function lugaresDosPostos(pista, lista = [], alcance = 130) {
  const r = [];
  for (const [la, lo, cor, semEntrada] of lista) {
    const c = pista.paraLocal(la, lo), q = pista.pertoDe(c.x, c.z, alcance + 20); if (!q || !(q.dist <= alcance)) continue;
    const p = pista.em(q.s), d = Math.hypot(c.x - p.x, c.z - p.z); if (d < CALCADA + LOTE.fundo / 2) continue; // esta distância passa por cima: fica sem ele
    const fx = (c.x - p.x) / d, fz = (c.z - p.z) / d;
    r.push({ s: q.s, d, modelo: MODELO_DO_POSTO[cor], semEntrada: !!semEntrada || d > LONGE, x: c.x, z: c.z, px: p.x, pz: p.z, ux: fz, uz: -fx, fx, fz, giro: Math.atan2(-fx, -fz) });
  }
  return r;
}
// o ponto cai no lote de um posto ou na entrada dele, até a calçada?
export const noPosto = (lugares, x, z, folga = 0) => lugares.some((l) => {
  const dx = x - l.px, dz = z - l.pz, a = dx * l.ux + dz * l.uz, d = dx * l.fx + dz * l.fz;
  return Math.abs(a) < LOTE.frente / 2 + folga && d > (l.semEntrada ? l.d - LOTE.fundo / 2 - folga : CALCADA - 2) && d < l.d + LOTE.fundo / 2 + folga;
});
// da rua até o fundo do lote, com folga: o prédio sorteado na beira da rua não fica dentro nem na frente do posto
export const naFrenteDoPosto = (lugares, x, z, folga = 6) => lugares.some((l) => {
  const dx = x - l.px, dz = z - l.pz, d = dx * l.fx + dz * l.fz;
  return Math.abs(dx * l.ux + dz * l.uz) < LOTE.frente / 2 + folga && d > 0 && d < l.d + LOTE.fundo / 2 + folga;
});
// o prédio (contorno pts) pisa no lote de algum posto? Vale o canto dele dentro do lote e também o lote dentro dele, sem canto nenhum
const noContorno = (x, z, p) => { let d = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) if ((p[i][1] > z) !== (p[j][1] > z) && x < (p[j][0] - p[i][0]) * (z - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) d = !d; return d; };
export function predioNoPosto(lugares, pts) {
  if (!lugares.length) return false;
  if (pts.some(([x, z]) => noPosto(lugares, x, z))) return true;
  for (const l of lugares) for (let a = -4; a <= 4; a++) for (let b = -4; b <= 4; b++) if (noContorno(l.x + (l.ux * a * LOTE.frente + l.fx * b * LOTE.fundo) / 8, l.z + (l.uz * a * LOTE.frente + l.fz * b * LOTE.fundo) / 8, pts)) return true;
  return false;
}
// altura da base do modelo: o asfalto dele fica 10 cm acima do ponto mais alto do terreno (a mureta cobre o resto)
export function baseDoPosto(l, chao) {
  let m = -Infinity;
  for (const a of [-1, 0, 1]) for (const b of [-1, 0, 1]) m = Math.max(m, chao(l.x + l.ux * a * LOTE.frente / 2 + l.fx * b * LOTE.fundo / 2, l.z + l.uz * a * LOTE.frente / 2 + l.fz * b * LOTE.fundo / 2));
  return m + 0.1 - LOTE.piso;
}
// entrada de concreto da calçada até o lote, do chão ao piso do posto: { pos, idx } de uma grade simples (null = sem entrada)
export function entradaDoPosto(l, chao, { larg = 13, sobe = 0.05 } = {}) {
  const d0 = CALCADA - 0.1, d1 = l.d - LOTE.fundo / 2 + 0.3; if (l.semEntrada || d1 - d0 < 0.5) return null;
  const nd = Math.max(2, Math.ceil((d1 - d0) / 2)), na = 6, pos = [], idx = [], alto = baseDoPosto(l, chao) + LOTE.piso;
  for (let i = 0; i <= nd; i++) for (let j = 0; j <= na; j++) {
    const d = d0 + (d1 - d0) * i / nd, a = (j / na - 0.5) * larg, x = l.px + l.ux * a + l.fx * d, z = l.pz + l.uz * a + l.fz * d;
    const y = chao(x, z) + sobe, t = i / nd; pos.push(x, y + (alto - y) * t * t, z);
    if (i && j) { const k = i * (na + 1) + j, e = k - 1, c = k - na - 1, g = c - 1; idx.push(g, e, c, c, e, k); }
  }
  return { pos, idx };
}
