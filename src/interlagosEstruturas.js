// Corrida em Interlagos: onde ficam as estruturas do autódromo (arquibancadas, prédio dos boxes, muros, alambrados,
// zebras, faixas, grid, áreas de escape, postos de fiscal). Só contas, sem Three.js (testado em
// test/interlagosEstruturas.test.js); os modelos estão em src/interlagosEstruturasModelos.js.
// Posições: OpenStreetMap (building=grandstand, leisure=bleachers, pit lane, postos numerados) projetadas na pista do
// jogo; cores e proporções das fotos do Wikimedia Commons (fev/2026). O que foi feito e por quê:
// docs/agentes/interlagos-arquibancadas.md.
// Convenção: s ao longo da volta (0 = linha de largada/chegada), d afastamento do eixo (+ direita, − esquerda, no
// sentido da corrida). A volta é anti-horária: o lado de dentro é a esquerda (boxes), o de fora a direita.

// pontos do OpenStreetMap (lat, lng)
export const OSM = {
  // arquibancadas cobertas da reta dos boxes, de frente para os boxes (a maior é o Setor M, perto do S)
  arq1: [[-23.702916, -46.70033], [-23.703792, -46.700086], [-23.703827, -46.700233], [-23.70295, -46.700477]],
  arq2: [[-23.703975, -46.700023], [-23.704489, -46.699894], [-23.704536, -46.700119], [-23.704023, -46.700248]],
  arqM: [[-23.704647, -46.700094], [-23.704603, -46.699889], [-23.706019, -46.699526], [-23.706063, -46.699731]],
  // Setor A: descoberto, na curva que leva à reta (Subida dos Boxes)
  setorA: [[-23.700262, -46.700737], [-23.700284, -46.700642], [-23.699663, -46.700474], [-23.698734, -46.700224],
    [-23.698079, -46.700048], [-23.698058, -46.700144], [-23.699674, -46.700579]],
  // postos de fiscal numerados (building=yes, name=1..14)
  postos: { 1: [-23.705594, -46.699567], 2: [-23.706613, -46.698352], 4: [-23.705174, -46.695319], 5: [-23.703892, -46.695319],
    6: [-23.701055, -46.694288], 7: [-23.699979, -46.694234], 8: [-23.699454, -46.695357], 9: [-23.69912, -46.696032],
    11: [-23.702191, -46.699983], 12: [-23.700386, -46.700026], 13: [-23.700661, -46.69844], 14: [-23.698183, -46.699468] }
};

// trechos da volta (m), conferidos com os nomes das curvas do OSM na pista do jogo (volta de 4293 m)
export const TRECHOS = {
  retaInicio: 3950, // fim da Subida dos Boxes: começa a reta (Setor A à direita)
  retaFim: 560, // entrada do S do Senna
  boxes: [125, 556], // muro dos boxes, pit lane e prédio (à esquerda)
  entradaBox: [221, 253], // vão no muro da pit lane por onde o safety car entra (src/safetyCar.js: ele atravessava o muro)
  predio: [150, 548], // garagens do prédio dos boxes
  retaOposta: [1030, 1600], // da saída da Curva do Sol até a freada do Lago
  passarela: 552 // passarela sobre a pista, antes do S (OSM: bridge=yes)
};

// lugares reservados para os telões (outro agente monta): nada daqui ocupa esses espaços.
// lado/d: centro da base; largura ao longo da pista; altura livre do chão
export const TELOES = [
  { nome: 'arquibancada principal', s: 305, d: 22, lado: 1, largura: 18, altura: 26 }, // vão entre as arquibancadas 1 e 2
  { nome: 'fim da Reta Oposta', s: 1585, d: 24, lado: 1, largura: 20, altura: 22 }, // de frente para quem chega no Lago
  { nome: 'Subida dos Boxes', s: 3895, d: 28, lado: 1, largura: 20, altura: 22 } // antes do Setor A
];

// arquibancadas: [nome, coberta, s0, s1, d0, d1, lado, tipo]. As da reta vêm do OSM (s/d recalculados na pista do
// jogo por arquibancadasDoMapa); as outras são as provisórias dos GPs (S do Senna, Reta Oposta e Junção), em
// metal, descobertas, atrás da área de escape
export const ARQ_PROVISORIAS = [
  { nome: 'S do Senna', coberta: false, s0: 585, s1: 655, d0: 24, d1: 36, lado: 1, tipo: 'metal' },
  { nome: 'Reta Oposta', coberta: false, s0: 1430, s1: 1545, d0: 14, d1: 27, lado: 1, tipo: 'metal' },
  { nome: 'Junção', coberta: false, s0: 3420, s1: 3478, d0: 16, d1: 28, lado: 1, tipo: 'metal' }
];

export const BEIRA = 7.6; // fim do asfalto desenhado (LIMITE_CALCADA)
export const MURO_RETA = 9.3; // muro com alambrado dos dois lados da reta dos boxes
export const ARMCO = 10.2; // guard-rail no resto da volta

export const mod = (s, v) => ((s % v) + v) % v;
// s dentro do trecho [a, b] da volta (o trecho pode passar pela largada: a > b)
export const noTrecho = (s, a, b, v) => { const x = mod(s, v); return a <= b ? x >= a && x <= b : x >= a || x <= b; };

// comprimento da volta: o 8K e o 12K repetem a volta do 4K
export function comprimentoDaVolta(total, volta4k = 4293) { return total / Math.max(1, Math.round(total / volta4k)); }

// s e d de um ponto do mapa na primeira volta
export function noPercurso(pista, volta, ll) {
  const q = pista.localizar(ll[0], ll[1]);
  return { s: mod(q.s, volta), d: q.d };
}

// faixa (s0..s1, d0..d1) ocupada por um polígono do mapa; s1 < s0 quando passa pela largada
function faixaDoPoligono(pista, volta, pts) {
  const q = pts.map((ll) => noPercurso(pista, volta, ll));
  const ref = q[0].s;
  const rel = q.map((p) => { let x = p.s - ref; if (x > volta / 2) x -= volta; if (x < -volta / 2) x += volta; return x; });
  const ds = q.map((p) => Math.abs(p.d));
  return { s0: mod(ref + Math.min(...rel), volta), s1: mod(ref + Math.max(...rel), volta), d0: Math.min(...ds), d1: Math.max(...ds), lado: Math.sign(q[0].d) || 1 };
}

export function arquibancadasDoMapa(pista, volta) {
  const r = (nome, k, extra) => ({ nome, ...faixaDoPoligono(pista, volta, OSM[k]), ...extra });
  const a1 = r('Arquibancada 1', 'arq1', { coberta: true, tipo: 'principal' });
  const a2 = r('Arquibancada 2', 'arq2', { coberta: true, tipo: 'principal' });
  const m = r('Setor M', 'arqM', { coberta: true, tipo: 'principal' });
  const a = r('Setor A', 'setorA', { coberta: false, tipo: 'concreto' });
  // a frente das cobertas encosta no alambrado da reta (como nas fotos); o fundo segue o mapa
  for (const x of [a1, a2, m]) { x.d0 = MURO_RETA + 1.6; x.d1 = Math.max(x.d1, x.d0 + 16); }
  a.d0 = Math.max(13, a.d0 - 2);
  return [a1, a2, m, a];
}

// quanto a pista vira (rad/m) em s, média de ±10 m
export function curvatura(pista, volta, s) {
  const em = (x) => pista.em(Math.min(pista.total, Math.max(0, mod(x, volta)))).ang;
  const a = em(s - 10), b = em(s + 10);
  return Math.atan2(Math.sin(b - a), Math.cos(b - a)) / 20;
}

// zebras: no lado de dentro das curvas (|k| > kDentro) e também no de fora nas curvas fechadas (|k| > kFora), em
// trechos de no mínimo 12 m. Cada uma: { s0, s1, lado }
export function zebrasDaVolta(pista, volta, { passo = 2, kDentro = 0.0075, kFora = 0.017, min = 12 } = {}) {
  const out = [];
  for (const [lado, lim, fora] of [[-1, kDentro, false], [1, kDentro, false], [-1, kFora, true], [1, kFora, true]]) {
    let ini = null;
    const fecha = (s) => { if (ini !== null && s - ini >= min) out.push({ s0: ini - 3, s1: s + 3, lado }); ini = null; };
    for (let s = 0; s <= volta; s += passo) {
      const k = curvatura(pista, volta, s);
      // vira para a esquerda (k < 0): dentro = esquerda; fora = direita
      const ladoDentro = k < 0 ? -1 : 1;
      const ok = Math.abs(k) > lim && (fora ? -ladoDentro === lado : ladoDentro === lado) && !noTrecho(s, TRECHOS.retaInicio, TRECHOS.retaFim - 10, volta);
      if (ok && ini === null) ini = s;
      else if (!ok) fecha(s);
    }
    fecha(volta);
  }
  return out.sort((a, b) => a.s0 - b.s0);
}

// áreas de escape além da beira: asfalto (S do Senna e Junção) ou brita (Lago, Bico de Pato, Pinheirinho)
export const ESCAPES = [
  { s0: 575, s1: 660, lado: 1, d1: 22, tipo: 'asfalto' }, // fora do S (para quem passa reto na freada)
  { s0: 690, s1: 760, lado: -1, d1: 18, tipo: 'asfalto' },
  { s0: 1625, s1: 1715, lado: 1, d1: 20, tipo: 'brita' }, // Descida do Lago
  { s0: 2390, s1: 2440, lado: -1, d1: 16, tipo: 'brita' }, // Laranjinha
  { s0: 2665, s1: 2760, lado: 1, d1: 16, tipo: 'brita' }, // Pinheirinho
  { s0: 2985, s1: 3045, lado: -1, d1: 16, tipo: 'brita' }, // Bico de Pato
  { s0: 3480, s1: 3545, lado: 1, d1: 15, tipo: 'asfalto' } // Junção
];

// muros de concreto (além dos da reta) onde o mapa tem barrier=wall perto da pista
export const MUROS = [
  { s0: 568, s1: 668, lado: 1, d: 23, tipo: 'mural' }, // S do Senna, por fora: muro alto com mural abstrato, entre o escape e a arquibancada
  { s0: 905, s1: 1025, lado: 1, d: 12, tipo: 'concreto' }, // Curva do Sol, por fora
  { s0: 1030, s1: 1250, lado: 1, d: 12, tipo: 'concreto' }, // começo da Reta Oposta
  { s0: 3560, s1: 3850, lado: 1, d: 12, tipo: 'concreto' } // Café / Subida dos Boxes, por fora
];

// livre(s, d) para as ruas internas do mapa: metros até a arquibancada ou a área dos boxes mais perto (negativo: dentro dela). Uma rua
// passava por baixo da arquibancada da Reta Oposta e atravessava o muro (1510 a 1650 m)
export function livreDasEstruturas(pista) {
  const V = comprimentoDaVolta(pista.total);
  const zonas = [...arquibancadasDoMapa(pista, V), ...ARQ_PROVISORIAS].map((a) => ({ s0: a.s0 - 6, s1: a.s1 + 6, lado: a.lado, d: a.d1 + 5 }));
  zonas.push({ s0: TRECHOS.boxes[0] - 35, s1: TRECHOS.boxes[1] + 30, lado: -1, d: 45 });
  return (s, d) => {
    let m = 1e3; const sv = mod(s, V);
    for (const z of zonas) {
      if (Math.sign(d) !== z.lado) continue;
      const L = mod(z.s1 - z.s0, V), u = mod(sv - z.s0, V), fora = u <= L ? -Math.min(u, L - u) : Math.min(u - L, V - u); // < 0: dentro do trecho
      m = Math.min(m, Math.max(fora, Math.abs(d) - z.d));
    }
    return m;
  };
}

// curvas marcadas com placas de seta por fora: trechos com raio abaixo de ~165 m e giro de mais de ~35°, fora da reta dos boxes
export function curvasMarcadas(pista, volta, { passo = 2, k = 0.006, giro = 0.6 } = {}) {
  const out = [];
  for (const lado of [-1, 1]) {
    let ini = null, soma = 0;
    const fecha = (s) => { if (ini !== null && Math.abs(soma) >= giro) out.push({ s0: ini, s1: s, fora: -lado, giro: soma }); ini = null; soma = 0; };
    for (let s = 0; s <= volta; s += passo) {
      const c = curvatura(pista, volta, s);
      if (Math.sign(c) === lado && Math.abs(c) > k && !noTrecho(s, TRECHOS.retaInicio, TRECHOS.retaFim, volta)) { if (ini === null) ini = s; soma += c * passo; } else fecha(s);
    }
    fecha(volta);
  }
  return out.sort((a, b) => a.s0 - b.s0);
}

// tudo junto, na pista do jogo
export function planoDeInterlagos(pista) {
  const volta = comprimentoDaVolta(pista.total);
  const arquibancadas = [...arquibancadasDoMapa(pista, volta), ...ARQ_PROVISORIAS.map((a) => ({ ...a }))];
  const postos = Object.entries(OSM.postos).map(([n, ll]) => {
    const q = noPercurso(pista, volta, ll), lado = Math.sign(q.d) || 1;
    return { n: Number(n), s: q.s, lado, d: lado * Math.max(Math.abs(q.d), 11) };
  });
  const zebras = zebrasDaVolta(pista, volta);
  // faixas ocupadas (o cenário genérico — pneus, eucaliptos, torcida da beira — não nasce nelas)
  const ocupadas = [
    { s0: TRECHOS.retaInicio - 30, s1: TRECHOS.retaFim, lado: 1, dMin: 0, dMax: 60 },
    { s0: 4140, s1: TRECHOS.boxes[1] + 4, lado: -1, dMin: 0, dMax: 60 },
    ...arquibancadas.map((a) => ({ s0: a.s0 - 4, s1: a.s1 + 4, lado: a.lado, dMin: 0, dMax: a.d1 + 8 })),
    ...MUROS.map((m) => ({ s0: m.s0, s1: m.s1, lado: m.lado, dMin: m.d - 1.5, dMax: m.d + 2 })),
    ...ESCAPES.map((e) => ({ s0: e.s0, s1: e.s1, lado: e.lado, dMin: 0, dMax: e.d1 + 1 })),
    ...postos.map((p) => ({ s0: p.s - 5, s1: p.s + 5, lado: p.lado, dMin: Math.abs(p.d) - 3, dMax: Math.abs(p.d) + 3 }))
  ];
  return { volta, arquibancadas, postos, zebras, escapes: ESCAPES, muros: MUROS, teloes: TELOES, ocupadas };
}

// o ponto (s do jogo, d) cai numa faixa ocupada pelas estruturas?
export function ocupado(plano, s, d) {
  if (!plano) return false;
  const lado = Math.sign(d), ad = Math.abs(d);
  return plano.ocupadas.some((f) => f.lado === lado && ad >= f.dMin && ad <= f.dMax && noTrecho(s, f.s0, f.s1, plano.volta));
}

// o ponto (x, z) fica perto de outro trecho da pista (longe de sProprio na volta)? Para não pôr muro, guard-rail ou
// escape em cima de outra passagem
export function pertoDeOutroTrecho(pista, volta, x, z, sProprio, raio) {
  const q = pista.pertoDe(x, z, raio + 20);
  if (q.dist >= raio) return false;
  const ds = Math.abs(mod(q.s, volta) - mod(sProprio, volta));
  return Math.min(ds, volta - ds) > 40;
}
