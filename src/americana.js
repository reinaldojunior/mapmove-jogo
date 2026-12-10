// Corrida de Americana: as três surpresas do mapa (Princesa Tecelã, Lago do Botânico e a maria-fumaça).
// Onde fica cada uma (por coordenada, como na fazenda da Rústica) e as contas puras: faixas ocupadas ao lado da rua,
// prédios do mapa que saem, trem, patos e garças. Sem Three.js; testado em test/americana.test.js.
// O que foi feito e por quê: docs/percursos/americana/CONSTRUCAO.md.
import { pontoNoPoligono } from './osm.js';
import { direita } from './pista.js';

// lago do Jardim Botânico (OSM "Lago do Botânico"), o espelho d'água mais perto do 5K e os pontos na rua
export const LAGO_BOTANICO = [-22.75775, -47.35378];
export const ESPELHO_5K = [-22.74611, -47.33741];
export const RUA_FABRICA = [-22.75002, -47.34031]; // volta da avenida, calçada do lado de fora (sem prédio do mapa)
export const RUA_TREM = [-22.74474, -47.33302]; // começo do trecho do trem, na reta depois do retorno do 5K (o trilho de verdade fica a 330–580 m)

// [tipo, lat, lon, fração da distância no jogo, lado (-1 = esquerda, +1 = direita, 0 = do lado do lago), extra]
// O s vem da coordenada (a passagem mais perto da fração); a fração só escolhe entre as passagens repetidas
export const SURPRESAS_AMERICANA = {
  '5K': [
    ['lago', ...ESPELHO_5K, 0.383, 0, { placa: 'LAGO · NÃO ALIMENTE OS PATOS' }],
    ['trem', ...RUA_TREM, 0.540, -1],
    ['fabrica', ...RUA_FABRICA, 0.730, -1]
  ],
  '10K': [
    ['lago', ...LAGO_BOTANICO, 0.337, 0, { placa: 'JARDIM BOTÂNICO' }],
    ['trem', ...RUA_TREM, 0.765, -1],
    ['fabrica', ...RUA_FABRICA, 0.862, -1]
  ],
  '21K': [
    ['lago', ...LAGO_BOTANICO, 0.318, 0, { placa: 'JARDIM BOTÂNICO' }],
    ['trem', ...RUA_TREM, 0.885, -1],
    ['fabrica', ...RUA_FABRICA, 0.931, -1]
  ]
};

// medidas (m). d = afastamento do eixo da rua; a calçada acaba em 7,6 m (LIMITE_CALCADA): tudo daqui fica além dela
// fábrica: 46 m de frente, 22 m de fundo, fachada a 16 m do eixo (mais longe, a câmera em retrato não a pega);
// rolos de tecido e varais entre 9,5 e 13 m
export const FABRICA = { comp: 46, prof: 22, dFrente: 16, altura: 8, chamine: 32, dRolos: 10.2, dVaral: 12.6, apito: 140 };
// espelho d'água na frente do lago de verdade (que fica a 60–90 m, atrás de árvores e prédios): 64 m × 18 m
export const LAGO = { comp: 64, d0: 13, d1: 31, dPlaca: 10, raio: 120 };
// trilho paralelo à rua, de 55 m antes a 290 m depois do ponto onde o trem sai (sA). Cabe entre dois prédios do mapa
// (o da esquina antes do trecho e o de ~300 m depois); o corredor e o trem se cruzam perto de sA + 155
export const TREM = {
  d: 21, atras: 55, frente: 290, bitola: 1.6,
  surge: 240, // a cabeça do trem aparece 240 m à frente do corredor (a neblina acaba em 230 m)
  vMin: 12, fator: 0.55, // m/s do mundo: 55% do corredor, no mínimo 12 (o mundo anda 6× mais rápido)
  // [tipo, comprimento]: locomotiva, tênder e dois vagões de passageiros, com 0,8 m de engate entre eles
  carros: [['locomotiva', 9.2], ['tender', 5.6], ['vagao', 11], ['vagao', 11]], engate: 0.8,
  apitoLonge: 200, apitoPerto: 55 // apita quando surge e de novo ao chegar perto do corredor
};
TREM.comp = TREM.carros.reduce((t, [, c]) => t + c, 0) + TREM.engate * (TREM.carros.length - 1);

// s de uma surpresa: a passagem do percurso perto da coordenada (até `raio` m) cujo s é o mais perto da fração
export function pontoDaSurpresa(pista, lat, lon, fracao, raio = 25) {
  const qs = pista.passagensPerto(lat, lon, raio);
  if (!qs.length) return null;
  const alvo = fracao * pista.total;
  return qs.reduce((a, b) => (Math.abs(b.s - alvo) < Math.abs(a.s - alvo) ? b : a));
}

// lista das surpresas de uma distância, ordenada por s: [{ tipo, s, lado, extra, ... }]. Lago: s e lado vêm da projeção
// do centro do lago na rua (`distLago` = a quantos metros ele fica). Trem: `sA` (onde o corredor faz o trem sair) e
// `s0`–`s1` (o trilho desenhado)
export function surpresasDaProva(pista, rotulo, cfg = SURPRESAS_AMERICANA) {
  const lista = [];
  for (const [tipo, lat, lon, fracao, lado0, extra = {}] of cfg?.[rotulo] || []) {
    const q = pontoDaSurpresa(pista, lat, lon, fracao, tipo === 'lago' ? LAGO.raio : 25);
    if (!q) continue;
    const el = { tipo, s: q.s, lado: lado0 || Math.sign(q.d) || 1, extra, lat, lon, fracao };
    if (tipo === 'lago') el.distLago = Math.abs(q.d);
    if (tipo === 'trem') Object.assign(el, trilho(q.s));
    lista.push(el);
  }
  return lista.sort((a, b) => a.s - b.s);
}

export const trilho = (s) => ({ sA: s, s0: s - TREM.atras, s1: s + TREM.frente });

// faixas ao lado da rua ocupadas por cada surpresa: { s0, s1, lado, d0, d1 } (d0–d1 = afastamento do eixo, do lado `lado`).
// Ali não nasce árvore, prédio genérico, poste nem banco (a torcida da calçada, em 7,75 m, fica)
export function faixasDasSurpresas(lista) {
  return lista.map((el) => {
    if (el.tipo === 'fabrica') return { tipo: el.tipo, s0: el.s - FABRICA.comp / 2 - 6, s1: el.s + FABRICA.comp / 2 + 6, lado: el.lado, d0: 8.5, d1: FABRICA.dFrente + FABRICA.prof + 6 };
    if (el.tipo === 'lago') return { tipo: el.tipo, s0: el.s - LAGO.comp / 2 - 4, s1: el.s + LAGO.comp / 2 + 4, lado: el.lado, d0: 8.5, d1: LAGO.d1 + 4 };
    return { tipo: el.tipo, s0: el.s0, s1: el.s1, lado: el.lado, d0: 9.5, d1: TREM.d + 5 };
  });
}

// ponto do mundo (x, z) dentro da faixa (com `margem` m a mais em volta). Vale em qualquer passagem do percurso pelo
// lugar (o 21K passa duas vezes pela fábrica e pelo trilho): a conta é feita na passagem da surpresa
export function dentroDaFaixa(pista, f, x, z, margem = 0) {
  const sm = (f.s0 + f.s1) / 2, meio = (f.s1 - f.s0) / 2 + margem, e = pista.em(sm);
  if (Math.hypot(x - e.x, z - e.z) > meio + f.d1 + margem + 20) return false;
  const q = pista.projetar(x, z, sm, meio + 10, meio + 10);
  if (q.s < f.s0 - margem || q.s > f.s1 + margem) return false;
  const dd = f.lado * q.d;
  if (dd < f.d0 - margem || dd > f.d1 + margem) return false;
  const p = pista.em(q.s), [rx, rz] = direita(p.ang);
  return Math.hypot(p.x + rx * q.d - x, p.z + rz * q.d - z) < 2; // a projeção é de verdade (não a ponta da janela)
}
export const ocupado = (pista, faixas, x, z, margem = 0) => faixas.some((f) => dentroDaFaixa(pista, f, x, z, margem));
// trecho da beira (s da prova, lado) na frente do espelho d'água e nos 25 m antes dele: ali a grade da torcida não é
// posta (rente ao chão, o lago ficava escondido atrás dela)
export const naBeiraDoLago = (lista, s, lado) => lista.some((el) => el.tipo === 'lago' && el.lado === lado
  && s > el.s - LAGO.comp / 2 - 25 && s < el.s + LAGO.comp / 2 + 6);

// prédio do mapa (contorno em metros locais) em cima de uma faixa: algum canto dentro dela ou algum ponto da faixa
// dentro dele. Esses prédios não são desenhados (a fábrica, o lago e o trilho ficam no lugar)
export function predioNaFaixa(pista, f, pts) {
  if (pts.some(([x, z]) => dentroDaFaixa(pista, f, x, z))) return true;
  for (let s = f.s0; s <= f.s1; s += 4) {
    const p = pista.em(s), [rx, rz] = direita(p.ang);
    for (let d = f.d0; d <= f.d1; d += 3) if (pontoNoPoligono(p.x + rx * f.lado * d, p.z + rz * f.lado * d, pts)) return true;
  }
  return false;
}

// ─── maria-fumaça ───
// vem de frente, contra o sentido da prova: quando o corredor passa por sA, a cabeça surge `TREM.surge` m à frente dele,
// além da neblina (sem passar da ponta do trilho), e anda para trás no trilho a `velTrem` m/s
export const disparaTrem = (sCorredor, t) => sCorredor >= t.sA && sCorredor < t.sA + 40;
export const cabecaAoSurgir = (sCorredor, t) => Math.min(sCorredor + TREM.surge, t.s1 - TREM.comp - 1);
export const velTrem = (vCorredor) => Math.max(TREM.vMin, TREM.fator * vCorredor);
// onde o corredor e o trem se cruzam, se os dois mantiverem a velocidade
export const encontroDoTrem = (sDisparo, vCorredor) => sDisparo + (TREM.surge * vCorredor) / (vCorredor + velTrem(vCorredor));
// centro de cada carro (s) com a cabeça (frente da locomotiva) em `sCabeca`; o trem anda para s menor
export function carrosDoTrem(sCabeca) {
  let a = sCabeca;
  return TREM.carros.map(([tipo, comp]) => { const c = { tipo, s: a + comp / 2, comp }; a += comp + TREM.engate; return c; });
}
// acabou: a cauda passou 15 m atrás do corredor (fora da câmera) ou chegou na ponta do trilho
export const tremAcabou = (sCabeca, sCorredor, t) => sCabeca + TREM.comp < sCorredor - 15 || sCabeca < t.s0 + 2;

// ─── bichos do lago ───
// patos nadando em elipses dentro do espelho d'água; os filhotes vão em fila atrás da mãe. Devolve { s, d, rumo }
// relativos ao centro do lago (s ao longo da rua, d para fora dela) e o rumo (0 = para +s, π/2 = para +d)
export const PATOS = [
  { fase: 0, giro: 0.11, a: 18, b: 4.2, filhotes: 3 },
  { fase: 2.4, giro: -0.09, a: 13, b: 3.2, filhotes: 4 },
  { fase: 4.1, giro: 0.08, a: 22, b: 5.0, filhotes: 0 },
  { fase: 1.2, giro: -0.12, a: 9, b: 2.6, filhotes: 0 }
];
export function patoEm(p, t, atraso = 0) { // atraso: filhote k vai 1,1·k m atrás da mãe
  // `atraso` m atrás na elipse, medidos pelo arco em passos de 25 cm (com o raio médio, nas pontas da elipse os
  // filhotes ficavam amontoados uns em cima dos outros)
  let th = p.fase + p.giro * t;
  for (let resta = atraso; resta > 1e-6; resta -= 0.25) th -= (Math.sign(p.giro) * Math.min(0.25, resta)) / Math.max(0.5, Math.hypot(p.a * Math.sin(th), p.b * Math.cos(th)));
  const s = Math.cos(th) * p.a, d = Math.sin(th) * p.b;
  const vs = -Math.sin(th) * p.a * Math.sign(p.giro), vd = Math.cos(th) * p.b * Math.sign(p.giro);
  return { s, d, rumo: Math.atan2(vd, vs) };
}
// garças em pé na margem; com o corredor a `GARCA.voa` m levantam voo, para longe da rua e para a frente. Voltam ao
// lugar quando o corredor está longe (a mais de `GARCA.volta` m)
// escala: o modelo tem 1,6 m até a cabeça; a garça-branca de verdade tem ~1 m (0,78 → 1,25 m, ainda visível da rua)
export const GARCA = { voa: 75, volta: 320, tempo: 9, escala: 0.78 };
export function vooDaGarca(t) {
  const k = Math.max(0, t);
  return { s: 5 * k, d: 3.2 * k, y: Math.min(18, 1.8 * k + 0.55 * k * k), asa: Math.sin(k * 10) * 0.9, fim: k > GARCA.tempo };
}
