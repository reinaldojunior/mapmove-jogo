// Junta num lugar só o que o parque tem de serviço: praças de alimentação, portões e Guarda, Oficina de Bondes e área de piquenique. O main.js fala só com este módulo.
import { criarAlimentacao, abrirPracas, semCerca, ARVORES, PRIMEIRA, SEGUNDA } from './alimentacao.js';
import { criarPortoes, abrirGuarda, PATIO, GUARDA } from './portoes.js';
import { criarOficina, abrirOficina, OFICINA } from './oficina.js';
import { criarPiquenique, PIQUENIQUE } from './piquenique.js';
import { criarEstacionamento, abrirEstacionamento, ajustaAvenida, semCasaNaRua, LANCHE } from './estacionamento.js';
import { criarEspacoCrianca, abrirEspacoCrianca, LAJE } from './espaco-crianca.js';
import { empurraDe, dentroDa, povoar } from './construcao.js';
import { noPoligono } from './mundo.js';
import { COPAS } from './copas.js';
// a altura medida (4º número destas listas) vai como propriedade: nas outras árvores do parque o 4º número é a forma
const comAltura = ([x, z, r, h]) => (h === undefined ? [x, z, r] : Object.assign([x, z, r], { alto: h }));

export { ajustaAvenida, semCasaNaRua };
export function abrirServicos(D) { // antes de ler o parque: divisa, chão e as copas medidas no lugar das espalhadas
  abrirGuarda(D); abrirPracas(D); abrirOficina(D); abrirEstacionamento(D); abrirEspacoCrianca(D); const em = ({ p, menos = [] }, x, z) => noPoligono(x, z, p) && !menos.some((m) => noPoligono(x, z, m)); D.arvores = [...D.arvores.filter(([x, z]) => !COPAS.some((c) => em(c, x, z))), ...COPAS.flatMap((c) => c.t).map(comAltura)]; }
export function criarServicos(P, { nivel = 0, criarCarro } = {}) {
  const ali = criarAlimentacao({ nivel }), por = criarPortoes(P), of = criarOficina({ criarCarro }), pic = criarPiquenique(), est = criarEstacionamento({ nivel }), cri = criarEspacoCrianca({ nivel }), T = [ali, por, of, pic, est, cri], junta = (k) => T.flatMap((o) => o[k] || []), caixas = junta('caixas'), obst = junta('obst'), gente = junta('gente'), polis = [...junta('polis'), ...ali.pisos], em = (x, z, L) => L.some((p) => noPoligono(x, z, p));
  P.semCerca = (x, z) => semCerca(x, z) || por.semCerca(x, z);
  // o filtro do parque tira toda árvore de cima de piso; as do levantamento que ficam em chão livre das praças e do pátio voltam depois dele
  const plantadas = [...ARVORES, ...por.arvores, ...est.arvores, ...cri.arvores].map(comAltura), ficam = P.D.arvores.filter(([x, z]) => em(x, z, [...ali.polis, PATIO]) && em(x, z, polis) && !em(x, z, [...of.polis, ...por.vaos, ...ali.pisos]) && !caixas.some((b) => dentroDa(b, x, z, 1.1)) && !obst.some(([a, b, r]) => Math.hypot(a - x, b - z) < r + 0.8) && !plantadas.some(([a, b]) => Math.hypot(a - x, b - z) < 2.6));
  return { alimentacao: ali, portoes: por, oficina: of, piquenique: pic, estacionamento: est, crianca: cri, semSebe: [...est.semSebe, ...cri.semSebe], piso: (x, z) => est.piso(x, z) ?? cri.piso(x, z), grupos: [ali.g1, ali.g2, ...por.partes, of.g, pic.g, est.g, cri.g], cerca: por.cerca, polis, obst, gente, caixas, predios: por.predios, arvores: [...plantadas, ...ficam], empurra: empurraDe(caixas), povoar: (povo) => { povoar(povo, gente, [1, 0.62, 0.42][nivel] ?? 1); cri.poeCriancas(povo); }, animar: cri.animar,
    lugares: [['Praça de Alimentação', PRIMEIRA.x, PRIMEIRA.z, 46], ['Praça do Portão 2', SEGUNDA.x, SEGUNDA.z, 22], ['Oficina de Bondes', OFICINA.x, OFICINA.z, 26], ['Guarda Municipal', GUARDA.x, GUARDA.z, 40], ['Área de Piquenique', PIQUENIQUE.x, PIQUENIQUE.z, 16], ['Estacionamento do Portão 5', -722, -130, 62], ['Espaço Criança', LAJE.x, LAJE.z, 16]],
    vista: { 'Praça de Alimentação': [553, -371.4], 'Praça do Portão 2': [-104.6, -213.6], 'Oficina de Bondes': OFICINA.VISTA, 'Guarda Municipal': GUARDA.VISTA, 'Área de Piquenique': PIQUENIQUE.VISTA, 'Estacionamento do Portão 5': LANCHE.em(-6, 11), 'Espaço Criança': cri.VISTA } };
}
