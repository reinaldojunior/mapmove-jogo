// Corrida de Campinas: as surpresas do mapa em volta da Lagoa do Taquaral (Parque Portugal). Concha Acústica com uma
// banda, Planetário com o relógio de sol, barraca de caldo de cana e água de coco, bandeiras da Esplanada das Nações,
// pelada no campinho, academia ao ar livre da terceira idade, aeromodelos, domingo no gramado (ciclovia, sorvete,
// pipoca, piquenique, pipas), bondinho do Taquaral, Lago do Café e a lagoa com a caravela, o chafariz, pedalinhos de
// cisne, gansos e capivaras.
// Onde fica cada uma (por coordenada, como em Americana) e as contas puras: faixas ocupadas ao lado da rua, bonde,
// pedalinhos, gansos, aviões, bola, ciclistas e pipas. Sem Three.js; testado em test/campinas.test.js.
// O que foi feito e por quê: docs/percursos/campinas/CONSTRUCAO.md.
import { pontoDaSurpresa, dentroDaFaixa, ocupado, predioNaFaixa, patoEm } from './americana.js';

export { dentroDaFaixa, ocupado, predioNaFaixa };

// coordenadas do OpenStreetMap (as de verdade) e os pontos escolhidos na rua
export const CARAVELA = [-22.87333, -47.04653]; // "Caravela Anunciação" (atração), ancorada na lagoa, a ~57 m da rua
export const CHAFARIZ = [-22.87319, -47.04779]; // "Chafariz" (jato d'água na lagoa), ~104 m
export const CONCHA = [-22.87493, -47.05343]; // "Concha Acústica", ~180 m (do lado da avenida de baixo)
export const PLANETARIO = [-22.87588, -47.05813]; // "Planetário de Campinas", ~182 m
export const RELOGIO_SOL = [-22.87704, -47.05829]; // "Relógio de Sol", ~62 m
export const BARRACA = [-22.87956, -47.06308]; // "Barraca de Pastel, Caldo de Cana e Água de Coco", ~14 m (na rotatória)
export const ESTACAO_BONDINHO = [-22.87259, -47.04889]; // "Estação do Bondinho", ~28 m
export const ESPLANADA = [-22.87620, -47.05923]; // "Esplanada das Nações" (mastros), ~158 m
export const CAMPOS_FUTEBOL = [-22.87711, -47.06072]; // "Campos de Futebol", ~88 m
export const ACADEMIA = [-22.87282, -47.04984]; // "Academia Pública", ~25 m (no lugar do trilho do bonde)
export const TERCEIRA_IDADE = [-22.87329, -47.06126]; // "Centro de Convivência da 3a idade", ~43 m
export const PISTA_AERO = [-22.87291, -47.06180]; // "Pista de aeromodelismo", ~41 m
export const LAGO_CAFE = [-22.87080, -47.04757]; // "Lago do Café" (centro), a beira fica a 29 m da pista de cima
// pontos na rua: a barraca, as bandeiras, o campinho, a academia e o planetário ficam onde a câmera do jogo os mostra.
// No 5K o parque fica à direita, onde o minimapa e o HUD de cima tampam o céu e a tela em pé só mostra a beira de longe:
// por isso eles vão para logo depois das curvas (o que fica do lado de fora da curva aparece de frente na chegada) e
// mais perto da rua. O trecho do bonde começa na reta da avenida de cima, à beira do parque, e termina perto da estação
// de verdade. *_VOLTA: a segunda volta do 10K (sentido contrário, o parque à esquerda, o lado livre da tela)
export const RUA_PLANETARIO = [-22.87795, -47.05907]; // a cúpula 150 m depois do lugar antigo, na saída da curva
export const RUA_BARRACA = [-22.87406, -47.06083];
export const RUA_BONDE = [-22.87341, -47.05279];
export const RUA_ESPLANADA = [-22.87340, -47.05684];
export const RUA_PELADA = [-22.87910, -47.06172];
export const RUA_ACADEMIA = [-22.87498, -47.06040];
export const RUA_ESPLANADA_VOLTA = [-22.87805, -47.06249];
export const RUA_PELADA_VOLTA = [-22.87474, -47.06043];
export const RUA_ACADEMIA_VOLTA = [-22.87424, -47.06065];
export const RUA_DOMINGO = [-22.87265, -47.05887];

// [tipo, lat, lon, fração da distância no jogo, lado (-1 = esquerda, +1 = direita, 0 = do lado da coordenada), extra]
// O s vem da coordenada (a passagem mais perto da fração); a fração só escolhe entre as passagens repetidas. O 10K dá
// duas voltas (a segunda no sentido contrário): as bandeiras, o campinho, a academia, os aeromodelos e o planetário
// ficam na segunda volta (a mesma rua, do lado esquerdo de quem volta, onde o céu da tela fica livre do HUD); o Lago do
// Café fica na pista de cima da avenida (só o 10K passa nela; no 5K ele aparece do outro lado da avenida dupla, que não
// deixa trazê-lo para mais perto)
export const SURPRESAS_CAMPINAS = {
  '5K': [
    ['concha', ...CONCHA, 0.196, 0],
    ['planetario', ...RUA_PLANETARIO, 0.314, 1],
    ['pelada', ...RUA_PELADA, 0.369, 1],
    ['academia', ...RUA_ACADEMIA, 0.514, 1],
    ['barraca', ...RUA_BARRACA, 0.535, 1],
    ['aero', ...PISTA_AERO, 0.578, 0, { voo: 90 }],
    ['domingo', ...RUA_DOMINGO, 0.647, 1],
    ['esplanada', ...RUA_ESPLANADA, 0.689, 1],
    ['bonde', ...RUA_BONDE, 0.766, 1],
    ['cafe', ...LAGO_CAFE, 0.864, 0, { d0: 26, desloc: 14 }],
    ['lagoa', ...CARAVELA, 0.897, 0]
  ],
  '10K': [
    ['concha', ...CONCHA, 0.107, 0],
    ['barraca', ...RUA_BARRACA, 0.290, 1],
    ['domingo', ...RUA_DOMINGO, 0.350, 1],
    ['bonde', ...RUA_BONDE, 0.414, 1],
    ['lagoa', ...CARAVELA, 0.485, 0],
    ['cafe', ...LAGO_CAFE, 0.531, 0, { d0: 12, desloc: -14 }],
    ['aero', ...PISTA_AERO, 0.688, 0],
    ['academia', ...RUA_ACADEMIA_VOLTA, 0.713, -1],
    ['pelada', ...RUA_PELADA_VOLTA, 0.719, -1],
    ['esplanada', ...RUA_ESPLANADA_VOLTA, 0.762, -1],
    ['planetario', ...PLANETARIO, 0.845, 0]
  ]
};
// raio da busca da passagem: o planetário e a concha ficam a ~180 m da rua
const RAIO = { concha: 200, planetario: 200, lagoa: 80, aero: 60, cafe: 200 };

// medidas (m). d = afastamento do eixo da rua; a calçada acaba em 7,6 m (LIMITE_CALCADA): tudo daqui fica além dela
// Concha Acústica: palco de 13 × 7 m (1,1 m de altura) com a concha de 7,5 m de raio, a frente do palco a 13 m do eixo;
// a banda toca com o corredor de 70 m antes a 30 m depois
export const CONCHA_AC = { larg: 13, prof: 7, alt: 1.1, raio: 7.5, dFrente: 13, giro: 0.45, toca: 70, para: 30 };
// Planetário: cúpula de 9 m de raio sobre o tambor, centro a 28 m do eixo; o relógio de sol no jardim da frente,
// 24 m depois (o de verdade fica 47 m depois, onde a placa da rua cairia em cima dele)
export const PLANETARIO_M = { raio: 9.5, dCentro: 28, relogio: { ds: 24, d: 11.5 } };
// barraca: 4,4 m de frente, 2,6 m de fundo, o balcão a 9,6 m do eixo (fora da calçada e da colisão)
export const BARRACA_M = { comp: 4.4, prof: 2.6, d: 9.6 };
// Esplanada das Nações: 10 mastros de 8 m a cada 4,6 m, a 11,5 m do eixo, numa calçada de pedra
export const ESPLANADA_M = { n: 10, passo: 4.6, d: 11.5, altura: 8, larg: 1.8, alt: 1.2 };
// campinho de 36 × 20 m (o comprido ao longo da rua), da beira a 11 m do eixo; 5 jogadores de cada time
export const PELADA = { comp: 36, larg: 20, d0: 11, porTime: 5, gol: 22 };
// academia: 5 aparelhos e 4 pessoas (de 9,5 a 16 m do eixo); acenam com o corredor a 35 m
export const ACADEMIA_M = { comp: 24, d0: 9.5, d1: 16, acena: 35 };
// aeromodelos: 3 aviões (2,4 m de asa) em círculos e um oito no céu, de 9 a 16,5 m de altura, voando por cima da rua
// (o centro do voo fica no eixo; sobre a rua sempre acima de 9 m, longe da cabeça); o piloto em pé na grama, a 11 m do
// eixo, do lado da pista de aeromodelismo. A 44 m do eixo e a 17–32 m de altura a câmera do jogo não mostrava nenhum
// avião: do lado direito o céu da tela fica atrás do minimapa e do HUD. `extra.voo`: o voo fica tantos metros depois do
// piloto (no 5K a pista de aeromodelismo fica antes de uma curva de 90° à direita, e só depois dela a câmera olha
// para aquele lado)
export const AERO = { dCentro: 0, dPiloto: 11, zumbido: 160 };
export const vooAero = (el) => el.extra?.voo ?? 0;
export const AVIOES = [
  { tipo: 'circulo', ds: -10, raio: 22, h: 12, v: 15, fase: 0 },
  { tipo: 'circulo', ds: 12, raio: 16, h: 15, v: -12, fase: 2 },
  { tipo: 'oito', ds: 0, raio: 20, h: 11, v: 13, fase: 1 }
];
// domingo no gramado: 190 m de ciclovia vermelha (d 10–12,6) com ciclistas e patinadores, carrinho de sorvete e
// pipoqueiro com fila (d 14–16), piquenique (d 17–24) e pipas no céu (d 26–40, 14–22 m de altura)
export const DOMINGO = { comp: 190, d0: 10, d1: 12.6, faixas: [10.65, 11.95], dLonge: 26 };
export const CICLISTAS = [
  { tipo: 'bici', v: 5.5, fase: 0 }, { tipo: 'bici', v: 5.5, fase: 0.37 }, { tipo: 'bici', v: 4.6, fase: 0.71 },
  { tipo: 'patins', v: 3.2, fase: 0.2 }, { tipo: 'patins', v: 3.0, fase: 0.58 }
];
// Lago do Café: espelho de 48 × 22 m com duas garças na beira e uma tartaruga tomando sol numa pedra. `d0` (do lado de
// quem passa) e `desloc` (centro em relação ao s da passagem) vêm da tabela
export const LAGO_CAFE_M = { comp: 48, larg: 22 };
// bondinho: trilho de bitola métrica a 12 m do eixo, de 40 m antes a 340 m depois do ponto onde o bonde sai (sA).
// O bonde espera parado com a frente 90 m à frente de sA; quando o corredor passa por sA ele toca o sino e sai na
// mesma direção a 50% da velocidade do corredor (no mínimo 3 m/s do mundo): o corredor o alcança perto de sA + 180
export const BONDE = { d: 12, atras: 40, frente: 340, bitola: 1.0, espera: 90, fator: 0.5, vMin: 3, comp: 9.4, sinoPerto: 28, poste: 2.3, fio: 4.6 };
// lagoa trazida para a vista: espelho d'água de 96 m × 32 m (d 12–44) seguindo a rua, com o centro no s da caravela
// (48 m depois já vem a rua que cruza e a curva da esquina). A lagoa de verdade começa a ~40 m da rua ali.
// Na câmera do jogo (retrato) a rua chega na lagoa fazendo a curva para o lado dela e o minimapa cobre o horizonte
// à direita: só a ponta de depois do espelho e o que fica perto da beira aparecem (revisão de 12/2026). Por isso a
// caravela fica na metade de depois, a 22 m do eixo, com a proa para quem vem e um pouco virada para a rua (`rumo`:
// ds, dd), e o chafariz perto da beira
export const LAGOA = { comp: 96, d0: 12, d1: 44, desloc: 0,
  caravela: { ds: 20, d: 22, comp: 20, larg: 6, rumo: [-1, -0.55] }, chafariz: { ds: -4, d: 17.5 } };

// placas de ponto turístico do mapa (e o cartão "Ponto turístico") dos lugares que já viraram surpresa: saem em
// Campinas. Ficavam na beira, na frente da surpresa (Caravela, Chafariz, Lago do Café) ou apontavam para o lugar de
// verdade, longe da surpresa trazida para perto (Planetário "→ 180 m"; o cartão da Concha Acústica aparecia no km 4,05,
// do outro lado da lagoa, e a concha fica no km 1,06)
export const PONTOS_COM_SURPRESA = ['Caravela Anunciação', 'Chafariz', 'Lago do Café', 'Planetário de Campinas', 'Concha Acústica'];
export const semPlacaDaSurpresa = (placas) => placas.filter((p) => p.tipo !== 'ponto' || !PONTOS_COM_SURPRESA.includes(p.nome));

// aviso de cada surpresa (emoji + texto) e quantos metros antes dela ele aparece
export const AVISOS = {
  concha: ['🎺 Concha Acústica: tem banda tocando!', 90],
  planetario: ['🔭 Planetário de Campinas e o relógio de sol', 110],
  barraca: ['🥤 Caldo de cana e água de coco geladinhos!', 70],
  esplanada: ['🚩 Bandeiras da Esplanada das Nações', 90],
  pelada: ['⚽ Pelada no campinho: gooool!', 20],
  academia: ['💪 Academia ao ar livre: a turma da 3ª idade acenando!', 40],
  aero: ['✈️ Aeromodelos voando no Taquaral', 140],
  domingo: ['🍦 Domingo no parque: sorvete, pipoca e pipas', 90],
  bonde: ['🚋 Bondinho do Taquaral', 0],
  cafe: ['🐢 Lago do Café: garças e uma tartaruga tomando sol', 70],
  lagoa: ['⛵ Caravela na Lagoa do Taquaral', 150]
};

// lista das surpresas de uma distância, ordenada por s: [{ tipo, s, lado, extra, lat, lon, fracao, ... }]. Para as que
// usam a coordenada de verdade, s e lado vêm da projeção dela (`distReal` = a quantos metros ela fica); bonde: `sA` e
// o trilho `s0`–`s1`; lagoa e Lago do Café: `sC` (centro do espelho)
export function surpresasDaProva(pista, rotulo, cfg = SURPRESAS_CAMPINAS) {
  const lista = [];
  for (const [tipo, lat, lon, fracao, lado0, extra = {}] of cfg?.[rotulo] || []) {
    const q = pontoDaSurpresa(pista, lat, lon, fracao, RAIO[tipo] ?? 25);
    if (!q) continue;
    const el = { tipo, s: q.s, lado: lado0 || Math.sign(q.d) || 1, extra, lat, lon, fracao, distReal: Math.abs(q.d) };
    if (tipo === 'bonde') Object.assign(el, trilhoBonde(q.s));
    if (tipo === 'lagoa') el.sC = q.s + LAGOA.desloc;
    if (tipo === 'cafe') el.sC = q.s + (extra.desloc || 0);
    lista.push(el);
  }
  return lista.sort((a, b) => a.s - b.s);
}

export const trilhoBonde = (s) => ({ sA: s, s0: s - BONDE.atras, s1: s + BONDE.frente });
// d de dentro e de fora do Lago do Café
export const cafeD = (el) => { const d0 = el.extra?.d0 ?? 12; return [d0, d0 + LAGO_CAFE_M.larg]; };

// faixas ao lado da rua ocupadas por cada surpresa: { tipo, s0, s1, lado, d0, d1 }. Ali não nasce árvore, prédio
// genérico, poste nem banco (a torcida da calçada, em 7,75 m, fica, menos na beira das lagoas e na frente da barraca)
export function faixasDasSurpresas(lista) {
  return lista.map((el) => {
    const f = { tipo: el.tipo, lado: el.lado, d0: 8.5 }, s = el.s;
    switch (el.tipo) {
      case 'concha': return { ...f, s0: s - CONCHA_AC.larg / 2 - 5, s1: s + CONCHA_AC.larg / 2 + 5, d1: CONCHA_AC.dFrente + CONCHA_AC.prof + CONCHA_AC.raio * 0.2 + 6 };
      case 'planetario': { const P = PLANETARIO_M; return { ...f, s0: s - P.raio - 5, s1: s + Math.max(P.raio + 5, P.relogio.ds + 4), d1: P.dCentro + P.raio + 5 }; }
      case 'barraca': return { ...f, s0: s - BARRACA_M.comp / 2 - 2, s1: s + BARRACA_M.comp / 2 + 2, d1: BARRACA_M.d + BARRACA_M.prof + 2 };
      case 'esplanada': { const m = (ESPLANADA_M.n - 1) * ESPLANADA_M.passo / 2 + 4; return { ...f, s0: s - m, s1: s + m, d1: ESPLANADA_M.d + 4 }; }
      case 'pelada': return { ...f, s0: s - PELADA.comp / 2 - 5, s1: s + PELADA.comp / 2 + 5, d1: PELADA.d0 + PELADA.larg + 4 };
      case 'academia': return { ...f, s0: s - ACADEMIA_M.comp / 2 - 3, s1: s + ACADEMIA_M.comp / 2 + 3, d1: ACADEMIA_M.d1 + 3 };
      case 'aero': return { ...f, s0: s - 6, s1: s + 6, d1: AERO.dPiloto + 3 };
      case 'domingo': return { ...f, s0: s - DOMINGO.comp / 2 - 4, s1: s + DOMINGO.comp / 2 + 4, d1: DOMINGO.dLonge };
      case 'bonde': return { ...f, s0: el.s0, s1: el.s1, d0: 9.5, d1: BONDE.d + BONDE.poste + 1.5 };
      case 'cafe': { const [d0, d1] = cafeD(el); return { ...f, s0: el.sC - LAGO_CAFE_M.comp / 2 - 4, s1: el.sC + LAGO_CAFE_M.comp / 2 + 4, d0: Math.max(8.5, d0 - 3.5), d1: d1 + 4 }; }
      default: return { ...f, s0: el.sC - LAGOA.comp / 2 - 4, s1: el.sC + LAGOA.comp / 2 + 4, d1: LAGOA.d1 + 4 };
    }
  });
}

// trecho da beira (s da prova, lado) sem a grade da torcida: na frente da lagoa e do Lago do Café quando ele fica
// perto (e nos 25 m antes: rente ao chão, a água e os bichos ficavam escondidos atrás da grade), na frente da barraca
// (a grade ficava colada no balcão), da ciclovia do domingo (as bicicletas ficavam atrás dela) e da academia (a
// turma que acena ficava escondida atrás da grade)
export function semTorcida(lista, s, lado) {
  return lista.some((el) => el.lado === lado && (
    (el.tipo === 'lagoa' && s > el.sC - LAGOA.comp / 2 - 25 && s < el.sC + LAGOA.comp / 2 + 6)
    || (el.tipo === 'cafe' && cafeD(el)[0] < 15 && s > el.sC - LAGO_CAFE_M.comp / 2 - 25 && s < el.sC + LAGO_CAFE_M.comp / 2 + 6)
    || (el.tipo === 'domingo' && Math.abs(s - el.s) < DOMINGO.comp / 2 + 4)
    || (el.tipo === 'academia' && Math.abs(s - el.s) < ACADEMIA_M.comp / 2 + 3)
    || (el.tipo === 'barraca' && Math.abs(s - el.s) < BARRACA_M.comp / 2 + 5)));
}

// ─── bondinho ───
// sai quando o corredor passa por sA (só uma vez); anda para s maior a `velBonde` m/s e para na ponta do trilho
export const disparaBonde = (sCorredor, t) => sCorredor >= t.sA && sCorredor < t.sA + 40;
export const frenteAoSair = (t) => t.sA + BONDE.espera;
export const velBonde = (vCorredor) => Math.max(BONDE.vMin, BONDE.fator * vCorredor);
export const fimDoBonde = (t) => t.s1 - 3; // onde a frente para (o trilho tem para-choque na ponta)
// frente do bonde `tempo` s depois de sair, com o corredor a `vCorredor` m/s
export const frenteDoBonde = (t, tempo, vCorredor) => Math.min(fimDoBonde(t), frenteAoSair(t) + velBonde(vCorredor) * Math.max(0, tempo));
// onde o corredor alcança a frente do bonde, se os dois mantiverem a velocidade (null: o bonde chega antes na ponta)
export function encontroDoBonde(t, vCorredor) {
  const vb = velBonde(vCorredor);
  if (vCorredor <= vb) return null;
  const s = t.sA + (BONDE.espera * vCorredor) / (vCorredor - vb);
  return s <= fimDoBonde(t) ? s : null;
}

// ─── lagoa: pedalinhos de cisne e gansos (as contas de elipse e da fila são as dos patos de Americana) ───
// pedalinhos: dois na água aberta além da caravela e três na metade de antes (longe do chafariz): { centro: [ds, d]
// (ds a partir do centro do espelho), a, b, fase, giro }
export const PEDALINHOS = [
  { centro: [18, 34], a: 12, b: 4.5, fase: 0, giro: 0.08 },
  { centro: [18, 34], a: 12, b: 4.5, fase: 3.1, giro: 0.08 },
  { centro: [-18, 26], a: 12, b: 6, fase: 0, giro: -0.07 },
  { centro: [-18, 26], a: 12, b: 6, fase: 2.1, giro: -0.07 },
  { centro: [-18, 26], a: 12, b: 6, fase: 4.2, giro: -0.07 }
];
// gansos em fila na grama da ponta de cá da lagoa (andando devagar numa volta pequena); capivaras na ponta de lá,
// uma pastando em pé, uma deitada e um filhote
export const GANSOS = { centro: [-42, 12.6], a: 4.2, b: 1.6, fase: 0, giro: 0.09, n: 5, passo: 1.1 };
export const CAPIVARAS = [
  { ds: 38, d: 12.4, rumo: 2.6, tipo: 'pe', escala: 1 },
  { ds: 42.5, d: 14.6, rumo: 3.6, tipo: 'deitada', escala: 1 },
  { ds: 39.4, d: 14.2, rumo: 2.2, tipo: 'pe', escala: 0.55 }
];
export const pedalinhoEm = (p, t) => { const q = patoEm(p, t); return { s: p.centro[0] + q.s, d: p.centro[1] + q.d, rumo: q.rumo }; };
// ganso k da fila (0 = o da frente)
export function gansoEm(t, k) {
  const g = GANSOS, q = patoEm(g, t, k * g.passo);
  return { s: g.centro[0] + q.s, d: g.centro[1] + q.d, rumo: q.rumo };
}
// (ds, d) dentro da água do espelho (elipse de comp × (d1 − d0), centro em dc), com `folga` m de sobra até a beira
export function naElipse(ds, d, comp, d0, d1, folga = 0) {
  const dc = (d0 + d1) / 2, a = comp / 2 - folga, b = (d1 - d0) / 2 - folga;
  return a > 0 && b > 0 && (ds / a) ** 2 + ((d - dc) / b) ** 2 < 1;
}
export const naAgua = (ds, d, folga = 0) => naElipse(ds, d, LAGOA.comp, LAGOA.d0, LAGOA.d1, folga);

// ─── aeromodelos ───
// posição de um avião t s depois do começo (ds ao longo da rua, d para fora dela, a partir do centro do voo; y acima do
// chão), rumo (0 = para +s) e inclinação nas curvas
export function aviaoEm(a, t) {
  const w = a.v / a.raio, th = a.fase + w * t;
  if (a.tipo === 'oito') { // lemniscata: oito deitado ao longo da rua
    const k = 1 + Math.sin(th) ** 2, s = (a.raio * 1.6 * Math.cos(th)) / k, d = (a.raio * 1.6 * Math.sin(th) * Math.cos(th)) / k;
    const th2 = th + 0.01 * Math.sign(w), k2 = 1 + Math.sin(th2) ** 2;
    const s2 = (a.raio * 1.6 * Math.cos(th2)) / k2, d2 = (a.raio * 1.6 * Math.sin(th2) * Math.cos(th2)) / k2;
    return { s: a.ds + s, d, y: a.h + 2 * Math.sin(th * 2), rumo: Math.atan2(d2 - d, s2 - s), incl: -0.5 * Math.cos(th) * Math.sign(w) };
  }
  const s = a.ds + a.raio * Math.cos(th), d = a.raio * Math.sin(th);
  return { s, d, y: a.h + 1.5 * Math.sin(th * 3), rumo: th + (Math.sign(w) * Math.PI) / 2, incl: 0.45 * Math.sign(w) };
}

// ─── pelada: a bola vai e volta entre os dois times (de um gol ao outro), com um quique ───
// ds ao longo do campo (−comp/2 … comp/2), d no meio da largura, y da bola; `gol`: perto do gol (s maior)
export function bolaEm(t) {
  const P = PELADA, per = 5.2, k = (t % (2 * per)) / per, ida = k < 1, f = ida ? k : 2 - k;
  const ds = (-0.38 + 0.76 * f) * P.comp, quique = Math.abs(Math.sin(f * Math.PI * 3)) * (1 - Math.abs(f - 0.5)) * 2.2;
  return { ds, d: (P.larg / 2) * (0.5 + 0.35 * Math.sin(t * 0.9)), y: 0.11 + quique, ida };
}

// ─── domingo: volta da ciclovia (duas faixas ligadas nas pontas) ───
// u (0–1) ao longo da volta → { ds, d, rumo } (rumo 0 = para +s); de ida na faixa de dentro, de volta na de fora
export function naCiclovia(u) {
  const D = DOMINGO, L = D.comp - 8, r = (D.faixas[1] - D.faixas[0]) / 2, curva = Math.PI * r, total = 2 * L + 2 * curva;
  let x = (((u % 1) + 1) % 1) * total;
  const dm = (D.faixas[0] + D.faixas[1]) / 2;
  if (x < L) return { ds: -L / 2 + x, d: D.faixas[0], rumo: 0 };
  x -= L;
  if (x < curva) { const a = x / r; return { ds: L / 2 + r * Math.sin(a), d: dm - r * Math.cos(a), rumo: a }; }
  x -= curva;
  if (x < L) return { ds: L / 2 - x, d: D.faixas[1], rumo: Math.PI };
  x -= L;
  const a = x / r;
  return { ds: -L / 2 - r * Math.sin(a), d: dm + r * Math.cos(a), rumo: Math.PI + a };
}
export const voltaDaCiclovia = () => { const D = DOMINGO; return 2 * (D.comp - 8) + Math.PI * (D.faixas[1] - D.faixas[0]); };
// pipas: { ds, d (onde fica o menino), longe (quanto a pipa vai para fora da rua), h, fase }
export const PIPAS = [
  { ds: -60, d: 19, longe: 14, h: 18, fase: 0 },
  { ds: 5, d: 21, longe: 17, h: 22, fase: 1.7 },
  { ds: 55, d: 18.5, longe: 12, h: 15, fase: 3.1 }
];
export function pipaEm(p, t, vento = 0.5) {
  return { ds: p.ds + 2.2 * Math.sin(t * 0.5 + p.fase), d: p.d + p.longe + 1.5 * Math.sin(t * 0.37 + p.fase * 2), y: p.h + 1.8 * Math.sin(t * 0.8 + p.fase) * (0.6 + vento), giro: 0.35 * Math.sin(t * 1.3 + p.fase) };
}
