// Junta num lugar só o que o parque tem de serviço: praças de alimentação, portões e Guarda, Oficina de Bondes e área de piquenique. O main.js fala só com este módulo.
import { criarAlimentacao, abrirPracas, semCerca, ARVORES, PRIMEIRA, SEGUNDA } from './alimentacao.js';
import { criarPortoes, abrirGuarda, PATIO, GUARDA } from './portoes.js';
import { criarOficina, abrirOficina, OFICINA } from './oficina.js';
import { criarPiquenique, PIQUENIQUE } from './piquenique.js';
import { empurraDe, dentroDa, povoar } from './construcao.js';
import { noPoligono } from './mundo.js';

export function abrirServicos(D) { abrirGuarda(D); abrirPracas(D); abrirOficina(D); } // antes de ler o parque: divisa e chão
export function criarServicos(P, { nivel = 0, criarCarro } = {}) {
  const ali = criarAlimentacao({ nivel }), por = criarPortoes(P), of = criarOficina({ criarCarro }), pic = criarPiquenique(), T = [ali, por, of, pic], junta = (k) => T.flatMap((o) => o[k] || []), caixas = junta('caixas'), obst = junta('obst'), gente = junta('gente'), polis = junta('polis'), em = (x, z, L) => L.some((p) => noPoligono(x, z, p));
  P.semCerca = (x, z) => semCerca(x, z) || por.semCerca(x, z);
  // o filtro do parque tira toda árvore de cima de piso; as do levantamento que ficam em chão livre das praças e do pátio voltam depois dele
  const plantadas = [...ARVORES, ...por.arvores], ficam = P.D.arvores.filter(([x, z]) => em(x, z, [...ali.polis, PATIO]) && em(x, z, polis) && !em(x, z, [...of.polis, ...por.vaos]) && !caixas.some((b) => dentroDa(b, x, z, 1.1)) && !obst.some(([a, b, r]) => Math.hypot(a - x, b - z) < r + 0.8) && !plantadas.some(([a, b]) => Math.hypot(a - x, b - z) < 3.4));
  for (const a of P.D.arvores) if (a[0] > 428 && a[0] < 606 && a[1] < -349 || a[0] > -156 && a[0] < -90 && a[1] < -198) a[2] = Math.min(7.5, a[2] * 1.35); else if (a[0] > -640 && a[0] < -500 && a[1] > -275 && a[1] < -145 && !noPoligono(a[0], a[1], PATIO)) a[2] = Math.min(7, a[2] * 1.3); // em volta das praças e da Guarda as copas se encostam
  return { alimentacao: ali, portoes: por, oficina: of, piquenique: pic, grupos: [ali.g1, ali.g2, ...por.partes, of.g, pic.g], cerca: por.cerca, polis, obst, gente, caixas, predios: por.predios, arvores: [...plantadas, ...ficam], empurra: empurraDe(caixas), povoar: (povo) => povoar(povo, gente, [1, 0.62, 0.42][nivel] ?? 1),
    lugares: [['Praça de Alimentação', PRIMEIRA.x, PRIMEIRA.z, 46], ['Praça do Portão 2', SEGUNDA.x, SEGUNDA.z, 22], ['Oficina de Bondes', OFICINA.x, OFICINA.z, 26], ['Guarda Municipal', GUARDA.x, GUARDA.z, 40], ['Área de Piquenique', PIQUENIQUE.x, PIQUENIQUE.z, 16]],
    vista: { 'Praça de Alimentação': [553, -371.4], 'Praça do Portão 2': [-104.6, -213.6], 'Oficina de Bondes': OFICINA.VISTA, 'Guarda Municipal': GUARDA.VISTA, 'Área de Piquenique': PIQUENIQUE.VISTA } };
}
