// Run for Girls (Piracicaba): as surpresas ("easter eggs") ao lado da prova, todas em lugares de verdade do percurso:
// a pescadora do Rio Piracicaba, a torcida mirim da escola, o vôlei da Área de Lazer do Trabalhador, as capivaras e o
// skate do Parque da Rua do Porto, o peixe no tambor da Rua do Porto, a piracema na ponte, o mini-engenho de cana, a
// pamonha da chegada, a rotatória da bandeirada, o cavalete do Salão de Humor e o santuário (só no 15K).
// Onde fica cada uma (por coordenada, como em Americana e Campinas), as faixas ocupadas ao lado da rua, os avisos e as
// contas puras. Sem Three.js; testado em test/runforgirls.test.js. Os modelos estão em src/rfg/*.js.
// O que foi feito e por quê: docs/percursos/runforgirls/CONSTRUCAO.md.
import { pontoDaSurpresa, dentroDaFaixa, ocupado, predioNaFaixa } from './americana.js';

export { dentroDaFaixa, ocupado, predioNaFaixa };

// [tipo, lat, lon, fração da distância no jogo, lado (-1 = esquerda, +1 = direita), extra]
// As coordenadas são pontos do próprio percurso (os km de cada uma vêm do GPS da prova) e `lado` diz de que lado da rua
// fica o lugar de verdade. O s vem da coordenada (a passagem mais perto da fração); a fração só escolhe entre as passagens
// repetidas (ida e volta pela mesma avenida; a rotatória e a ponte aparecem mais de uma vez).
// A ida e a volta correm em mãos separadas (separar-ida-volta.mjs): à esquerda de quem corre, onde há a outra mão, o
// conjunto fica depois dela (`d` 22 ou 23); os da volta ficam à direita. Confira com docs/auditoria-ruas/ferramentas/livre-ao-lado.mjs.
export const SURPRESAS_RFG = {
  '5K': [
    ['pescadora', -22.7214, -47.67324, 0.4363, -1, { d: 22 }],
    ['torcida', -22.72283, -47.67205, 0.476, 1],
    ['pamonha', -22.70592, -47.67689, 0.95, 1]
  ],
  '10K': [
    ['pescadora', -22.72141, -47.67324, 0.2199, -1, { d: 22 }],
    ['torcida', -22.72283, -47.67205, 0.2398, 1],
    ['volei', -22.72628, -47.66861, 0.2938, -1],
    ['capivaras', -22.72757, -47.66608, 0.3298, 1, { d: 34, ds: 20 }],
    ['skate', -22.72695, -47.66614, 0.3368, -1],
    ['peixe', -22.72586, -47.66644, 0.3498, 1],
    ['piracema', -22.72529, -47.66632, 0.3563, -1, { d: 22, ds: -10 }],
    ['bandeirada', -22.71882, -47.6743, 0.4713, -1, { passagem: 0, d: 22, ds: -25 }],
    ['bandeirada', -22.7185, -47.67479, 0.5662, -1, { passagem: 1, repete: true }],
    ['piracema', -22.72512, -47.66631, 0.6855, 1, { volta: true }],
    ['engenho', -22.72541, -47.66773, 0.7065, 1],
    ['pamonha', -22.70604, -47.67693, 0.9733, 1]
  ],
  '15K': [
    ['pescadora', -22.72142, -47.67322, 0.1476, -1, { d: 22 }],
    ['torcida', -22.72285, -47.67203, 0.161, 1],
    ['volei', -22.72634, -47.66855, 0.1973, -1],
    ['capivaras', -22.72749, -47.66607, 0.2214, 1, { d: 37, ds: 10 }],
    ['skate', -22.72687, -47.66615, 0.2261, -1],
    ['peixe', -22.72578, -47.66642, 0.2349, 1],
    ['piracema', -22.72521, -47.6663, 0.2392, -1, { d: 22 }],
    ['bandeirada', -22.71873, -47.6743, 0.3167, -1, { passagem: 0, d: 23, ds: -25 }],
    ['cavalete', -22.71624, -47.67015, 0.3523, 1, { versao: 0 }],
    ['santuario', -22.71572, -47.66781, 0.3691, 1],
    ['cavalete', -22.71714, -47.67153, 0.4093, 1, { versao: 1, ds: -20 }],
    ['bandeirada', -22.71833, -47.67426, 0.4301, -1, { passagem: 1, repete: true }],
    ['bandeirada', -22.7184, -47.67486, 0.7079, -1, { passagem: 2, repete: true }],
    ['piracema', -22.72485, -47.66628, 0.7871, 1, { volta: true }],
    ['engenho', -22.72541, -47.66787, 0.8039, 1],
    ['pamonha', -22.70652, -47.6771, 0.9783, 1]
  ]
};
// raio da busca da passagem (m): a coordenada é do próprio percurso; só as repetidas pedem a fração
const RAIO = { bandeirada: 45, piracema: 40, santuario: 40, cavalete: 40 };

// medidas dos conjuntos (m): `larg` ao longo da rua (centrada no s), `prof` para dentro do parque, `d` = onde a frente
// do conjunto fica em relação ao eixo da rua (a calçada acaba em 7,6 m: tudo daqui fica além dela). Valem para as
// faixas ocupadas; são as medidas dos modelos (src/rfg/): o teste confere que cada modelo cabe aqui.
export const OVOS = {
  pescadora: { larg: 20.4, prof: 17.2, d: 8.8 },
  torcida: { larg: 13.5, prof: 4, d: 8.8 },
  volei: { larg: 18, prof: 11.4, d: 8.8 },
  capivaras: { larg: 20, prof: 14.8, d: 8.8 },
  skate: { larg: 18, prof: 11.2, d: 8.8 },
  peixe: { larg: 12.2, prof: 6.2, d: 8.8 },
  piracema: { larg: 18, prof: 11, d: 8.8 },
  engenho: { larg: 12.6, prof: 6.4, d: 8.8 },
  pamonha: { larg: 6.9, prof: 3, d: 8.8 },
  bandeirada: { larg: 21, prof: 12, d: 8.8 },
  cavalete: { larg: 10, prof: 5, d: 8.8 },
  santuario: { larg: 17, prof: 18.5, d: 8.8 }
};

// os modelos são desenhados em escala de desenho animado e a câmera em pé do jogo só mostra uma faixa estreita ao lado
// da rua: tudo vai 25% maior para ler de longe (as faixas ocupadas já contam isso)
export const ESCALA = 1.25;

// placas do mapa dos lugares que viraram surpresa: sem elas a placa da Rua do Porto ficaria na frente do peixe
export const PONTOS_COM_SURPRESA = ['Parque Regional de Lazer do Bongue', 'Parque da Rua do Porto', 'Rua do Porto'];
export const semPlacaDaSurpresa = (placas) => placas.filter((p) => p.tipo !== 'ponto' || !PONTOS_COM_SURPRESA.some((n) => (p.nome || '').includes(n)));

// aviso de cada surpresa (emoji + texto) e quantos metros antes dela ele aparece
export const AVISOS = {
  pescadora: ['🎣 Pescaria no Rio Piracicaba: fisgou!', 70],
  torcida: ['💜 A torcida da escola está aqui!', 70],
  volei: ['🏐 Vôlei na Área de Lazer do Trabalhador', 70],
  capivaras: ['🦫 Capivaras do Parque da Rua do Porto: não alimente!', 70],
  skate: ['🛹 Pista de skate: olha a manobra!', 60],
  peixe: ['🐟 Rua do Porto: peixe no tambor, o prato da casa!', 80],
  piracema: ['🐠 Piracema: o peixe para aqui!', 60],
  engenho: ['🌾 Piracicaba e a cana: o mini-engenho', 70],
  pamonha: ['🌽 Pamonha quentinha na chegada!', 90],
  bandeirada: ['🏁 Praça das Bandeiradas: bandeirada!', 70],
  cavalete: ['✏️ Salão de Humor: você virou cartum!', 70],
  santuario: ['🔔 Santuário de N. S. dos Prazeres', 70]
};

// lista das surpresas de uma distância, ordenada por s: [{ tipo, s, lado, extra, lat, lon, fracao, distReal }]
export function surpresasDaProva(pista, rotulo, cfg = SURPRESAS_RFG) {
  const lista = [];
  for (const [tipo, lat, lon, fracao, lado0, extra = {}] of cfg?.[rotulo] || []) {
    const q = pontoDaSurpresa(pista, lat, lon, fracao, RAIO[tipo] ?? 25);
    if (!q) continue;
    lista.push({ tipo, s: q.s + (extra.ds || 0), lado: lado0 || Math.sign(q.d) || 1, extra, lat, lon, fracao, distReal: Math.abs(q.d) });
  }
  return lista.sort((a, b) => a.s - b.s);
}

// faixas ao lado da rua ocupadas por cada surpresa: { tipo, s0, s1, lado, d0, d1 }. Ali não nasce árvore, prédio genérico,
// poste nem banco (a grade da torcida, em 7,75 m, fica, menos na frente da pescadora e do peixe no tambor)
// afastamento da frente do conjunto em relação ao eixo da rua (`extra.d`: avenida de pista dupla, rua do parque no meio)
export const dDaSurpresa = (el) => el.extra?.d ?? OVOS[el.tipo].d;
export function faixasDasSurpresas(lista) {
  return lista.filter((el) => !el.extra?.repete).map((el) => { // `repete`: a mesma rotatória em outra passagem (o conjunto é um só)
    const m = OVOS[el.tipo];
    const d = dDaSurpresa(el), larg = m.larg * ESCALA, prof = m.prof * ESCALA;
    return { tipo: el.tipo, lado: el.lado, s0: el.s - larg / 2 - 3, s1: el.s + larg / 2 + 3, d0: d > 12 ? d - 3 : 8.5, d1: d + prof + 2 };
  });
}

// trecho da beira (s da prova, lado) sem a grade da torcida: a grade rente ao chão esconderia o conjunto
export function semTorcida(lista, s, lado) {
  return lista.some((el) => !el.extra?.repete && el.lado === lado && Math.abs(s - el.s) < OVOS[el.tipo].larg * ESCALA / 2 + 4);
}

// ─── contas puras ───
// (as passagens `repete` só trocam a luz e dão o aviso: o conjunto fica na primeira, na ilha da rotatória)
// a bandeirada passa por três luzes conforme o corredor passou pela rotatória: 0 vermelho, 1 amarelo, 2 verde
export const estagioDaBandeirada = (passagens, sCorredor) => passagens.filter((s) => sCorredor > s + 30).length;
// o aviso reabilita quando o corredor passa dessa distância depois do ponto (volta repetida)
export const REABILITA_AVISO = 150;
