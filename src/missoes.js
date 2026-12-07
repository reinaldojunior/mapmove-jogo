// Missões diárias e semanais, baús e prêmios. Funções puras (testadas em test/missoes.test.js).
// Missão dá só Move$ e itens (nunca XP: o XP já vem da corrida ou do treino que cumpre a missão).
// Contam o treino do dia (grátis) e as corridas no jogo; o modo de teste (percurso ajustado) e o Strava não contam.

import { diaLocal, semanaDe } from './treinos.js';
import { ITENS } from './loja.js';

// conta(e) = quanto o evento soma; meta = quanto precisa; km: mostra o progresso em km
const M = (id, nome, meta, moves, conta, km = false) => ({ id, nome, meta, moves, conta, km });
const prova = (e) => e.tipo === 'corrida' && e.prova;
const provaFeita = (e) => prova(e) && e.concluiu;

export const MISSOES = {
  // diárias
  'treino-dia': M('treino-dia', 'Faça o treino do dia', 1, 5, (e) => (e.tipo === 'treino' && !e.comprado ? 1 : 0)),
  'km-2': M('km-2', 'Corra 2 km no jogo', 2000, 5, (e) => (e.tipo === 'corrida' ? e.metros : 0), true),
  'km-3': M('km-3', 'Corra 3 km no jogo', 3000, 5, (e) => (e.tipo === 'corrida' ? e.metros : 0), true),
  'corridas-2': M('corridas-2', 'Faça 2 corridas de 500 m ou mais', 2, 5, (e) => (e.tipo === 'corrida' && e.metros >= 500 ? 1 : 0)),
  'agua': M('agua', 'Pegue todos os copos de água numa prova', 1, 5, (e) => (prova(e) && e.copos > 0 && e.coposPegos >= e.copos ? 1 : 0)),
  'sem-tropeco': M('sem-tropeco', 'Termine uma prova sem tropeçar', 1, 5, (e) => (provaFeita(e) && e.tropecos === 0 ? 1 : 0)),
  'sem-penal': M('sem-penal', 'Termine uma prova sem penalidade', 1, 5, (e) => (provaFeita(e) && e.penalidades === 0 ? 1 : 0)),
  // semanais
  'treinar-5': M('treinar-5', 'Faça o treino do dia em 5 dias', 5, 15, () => 0), // conta dias distintos (diasTreino)
  'provas-2': M('provas-2', 'Conclua 2 provas', 2, 15, (e) => (provaFeita(e) ? 1 : 0)),
  'top10': M('top10', 'Chegue entre os 10 primeiros numa prova', 1, 15, (e) => (provaFeita(e) && e.geral > 0 && e.geral <= 10 ? 1 : 0)),
  'km-15': M('km-15', 'Corra 15 km no jogo', 15000, 15, (e) => (e.tipo === 'corrida' ? e.metros : 0), true),
  'sem-penal-2': M('sem-penal-2', 'Termine 2 provas sem penalidade', 2, 15, (e) => (provaFeita(e) && e.penalidades === 0 ? 1 : 0))
};
const VOLUME = ['km-2', 'corridas-2', 'km-3'];
const ESTRATEGIA = ['agua', 'sem-tropeco', 'sem-penal'];
const SEMANA_C = ['top10', 'km-15', 'sem-penal-2'];

// escolha do dia/semana: a mesma para todo mundo, varia com a data
const numero = (dia) => Math.round(Date.parse(`${dia}T12:00:00`) / 86400000);
export function missoesDoDia(dia) {
  const n = numero(dia);
  return ['treino-dia', VOLUME[n % VOLUME.length], ESTRATEGIA[Math.floor(n / 3) % ESTRATEGIA.length]];
}
export function missoesDaSemana(segunda) {
  return ['treinar-5', 'provas-2', SEMANA_C[Math.floor(numero(segunda) / 7) % SEMANA_C.length]];
}

// estado das missões no perfil; troca de dia ou de semana começa do zero (baú pronto fica guardado em bausPendentes)
export function estado(perfil, agora = Date.now()) {
  const dia = diaLocal(agora), semana = semanaDe(dia), m = perfil.missoes || {};
  return {
    dia, semana,
    d: m.dia === dia ? { ...m.d } : {},
    s: m.semana === semana ? { ...m.s } : {},
    diasTreino: m.semana === semana ? [...(m.diasTreino || [])] : [],
    bauDia: m.dia === dia && !!m.bauDia,
    bauSemana: m.semana === semana && !!m.bauSemana
  };
}

// lista para a tela: nome, progresso, meta, feita
export function resumo(perfil, agora = Date.now()) {
  const e = estado(perfil, agora);
  const item = (id, prog) => {
    const m = MISSOES[id], p = Math.min(m.meta, prog || 0);
    return { id, nome: m.nome, meta: m.meta, prog: p, feita: p >= m.meta, moves: m.moves, km: m.km };
  };
  const diarias = missoesDoDia(e.dia).map((id) => item(id, e.d[id]));
  const semanais = missoesDaSemana(e.semana).map((id) => item(id, id === 'treinar-5' ? e.diasTreino.length : e.s[id]));
  return {
    diarias, semanais,
    feitasDia: diarias.filter((x) => x.feita).length, feitasSemana: semanais.filter((x) => x.feita).length,
    baus: (perfil.bausPendentes || []).length
  };
}

// evento do jogo: { tipo: 'treino', comprado } ou { tipo: 'corrida', metros, prova, concluiu, tropecos, penalidades, copos, coposPegos, geral }
// devolve o perfil com o progresso, os Move$ das missões que acabaram de ser cumpridas e os baús liberados
export function registrar(perfil, ev, agora = Date.now()) {
  const e = estado(perfil, agora), concluidas = [], baus = [];
  let moves = 0, mudou = false;
  const avancar = (lista, prog, ids) => {
    for (const id of ids) {
      if (id === 'treinar-5') continue; // conta à parte, por dias distintos
      const m = MISSOES[id], antes = prog[id] || 0;
      if (antes >= m.meta) continue;
      const soma = m.conta(ev);
      if (!soma) continue;
      prog[id] = Math.min(m.meta, antes + soma);
      mudou = true;
      if (prog[id] >= m.meta) { concluidas.push({ id, nome: m.nome, moves: m.moves, lista }); moves += m.moves; }
    }
  };
  const doDia = missoesDoDia(e.dia), daSemana = missoesDaSemana(e.semana);
  avancar('dia', e.d, doDia);
  avancar('semana', e.s, daSemana);
  // treinar 5 dias: dias distintos com o treino do dia
  if (ev.tipo === 'treino' && !ev.comprado && daSemana.includes('treinar-5') && !e.diasTreino.includes(e.dia)) {
    const antes = e.diasTreino.length;
    e.diasTreino.push(e.dia);
    mudou = true;
    if (antes < 5 && e.diasTreino.length >= 5) { const m = MISSOES['treinar-5']; concluidas.push({ id: m.id, nome: m.nome, moves: m.moves, lista: 'semana' }); moves += m.moves; }
  }
  const feitas = (ids, prog) => ids.every((id) => (id === 'treinar-5' ? e.diasTreino.length >= 5 : (prog[id] || 0) >= MISSOES[id].meta));
  const pend = [...(perfil.bausPendentes || [])];
  if (!e.bauDia && feitas(doDia, e.d)) { e.bauDia = true; pend.push({ tipo: 'dia', ref: e.dia }); baus.push('dia'); }
  if (!e.bauSemana && feitas(daSemana, e.s)) { e.bauSemana = true; pend.push({ tipo: 'semana', ref: e.semana }); baus.push('semana'); }
  if (!mudou && !baus.length) return { perfil, concluidas, baus, moves: 0 }; // nada contou: o perfil fica igual
  return {
    perfil: {
      ...perfil, moves: perfil.moves + moves, bausPendentes: pend,
      missoes: { dia: e.dia, d: e.d, semana: e.semana, s: e.s, diasTreino: e.diasTreino, bauDia: e.bauDia, bauSemana: e.bauSemana }
    },
    concluidas, baus, moves
  };
}

// ── baús ──
export const BAU = {
  dia: { nome: 'Baú do dia', moves: [10, 20], consumivel: [['gel', 1], ['isotonico', 1]], chanceItem: 0.05 },
  semana: { nome: 'Baú da semana', moves: [40, 60], consumivel: [['gel', 3], ['isotonico', 2]], chanceItem: 0.25 }
};
// item de coleção: um acessório da loja que a pessoa ainda não tem (bandana, viseira…); com todos, vira Move$
const ITENS_BAU = ITENS.filter((it) => it.cat === 'visual' && it.preco != null).map((it) => it.id);

export function abrirBau(perfil, aleatorio = Math.random) {
  const pend = [...(perfil.bausPendentes || [])];
  if (!pend.length) return { erro: 'Nenhum baú para abrir' };
  const b = pend.shift(), def = BAU[b.tipo] || BAU.dia;
  const [min, max] = def.moves;
  let moves = min + Math.floor(aleatorio() * (max - min + 1));
  const [cons, qtd] = def.consumivel[Math.floor(aleatorio() * def.consumivel.length)];
  const consumiveis = { ...(perfil.consumiveis || {}), [cons]: (perfil.consumiveis?.[cons] || 0) + qtd };
  let inventario = perfil.inventario || {}, itemGanho = null, extraItem = 0;
  if (aleatorio() < def.chanceItem) {
    const faltam = ITENS_BAU.filter((id) => !inventario[id]);
    if (faltam.length) { itemGanho = faltam[Math.floor(aleatorio() * faltam.length)]; inventario = { ...inventario, [itemGanho]: { bau: true } }; }
    else { extraItem = 25; moves += extraItem; }
  }
  return {
    perfil: { ...perfil, moves: perfil.moves + moves, consumiveis, inventario, bausPendentes: pend },
    bau: { tipo: b.tipo, ref: b.ref, nome: def.nome, moves, consumivel: cons, qtd, item: itemGanho, extraItem }
  };
}
