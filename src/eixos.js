// Evolução em eixos (etapa 4): Ritmo, Resistência, Recuperação e Forma da semana. Funções puras (test/eixos.test.js).
//
// Ritmo é o XP de sempre: pace, níveis e prazos não mudam. Resistência e Recuperação são pontos EXTRAS que vêm do
// tipo de treino e de prova; viram bônus pequenos, medidos em "degraus" (quantos degraus de XP os pontos extras
// comprariam no nível atual), com teto de 5. Sem pontos extras o jogo é exatamente o de antes: contas antigas
// começam em zero e não perdem nada. A Forma da semana só soma (até +2% de pace); a perda de forma de 3 dias parado
// continua como era.

import { situacao, custoDegrau } from './perfil.js';
import { diaLocal } from './treinos.js';

export const BONUS_MAX = 5; // em degraus
// quanto do XP de cada atividade vira ponto extra do eixo
export const GANHO = {
  treino: { longo: { res: 1 }, regen: { rec: 1 }, leve: { res: 0.25, rec: 0.25 }, forte: {} },
  prova: { '10K': 0.5, '21K': 1, '42K': 1 }, // Resistência, só em prova concluída
  stravaKmLongo: 8, stravaResPorKm: 10, // atividade de 8 km ou mais: 10 pontos de Resistência por km
  sequenciaRec: 0.2 // treino do dia com 3+ dias seguidos: +20% do XP em Recuperação
};
// efeitos por degrau de bônus
export const EFEITO = {
  quebraPorDegrau: 2, // a quebra de energia começa 2 pontos mais tarde (30% → 20% com 5 degraus)
  gastoPorDegrau: 0.01, // gasta 1% menos energia (até −5%)
  perdaPorDegrau: 0.1, // perde 10% menos forma parado (até −50%)
  recargaPorDegrau: 0.02 // gel e isotônico dão 2% mais energia (até +10%)
};
export const FORMA = { janela: 14, faixas: [[10, 0.02], [6, 0.01]] }; // dias ativos nos últimos 14 → pace mais rápido

const base = (p) => ({ res: 0, rec: 0, dias: [], ...(p.eixos || {}) });

export const bonusDegraus = (extra, xp) => Math.min(BONUS_MAX, Math.max(0, (extra || 0) / custoDegrau(situacao(xp).indice)));

// dias ativos (treino do dia, corrida de 1 km ou mais, Strava) nos últimos 14 dias
export function formaDaSemana(perfil, agora = Date.now()) {
  const hoje = Date.parse(`${diaLocal(agora)}T12:00:00`);
  const dias = base(perfil).dias.filter((d) => { const k = Math.round((hoje - Date.parse(`${d}T12:00:00`)) / 86400000); return k >= 0 && k < FORMA.janela; });
  const faixa = FORMA.faixas.find(([min]) => dias.length >= min);
  return { dias: dias.length, bonus: faixa ? faixa[1] : 0 };
}

// tudo o que o jogo usa; xp = XP de forma (com a perda de quem ficou parado)
export function efeitos(perfil, { xp = perfil.xp, agora = Date.now() } = {}) {
  const e = base(perfil), res = bonusDegraus(e.res, xp), rec = bonusDegraus(e.rec, xp), forma = formaDaSemana(perfil, agora);
  return {
    res, rec, forma,
    energiaBaixa: 30 - EFEITO.quebraPorDegrau * res,
    fatorGasto: 1 - EFEITO.gastoPorDegrau * res,
    fatorPerda: 1 - EFEITO.perdaPorDegrau * rec,
    fatorRecarga: 1 + EFEITO.recargaPorDegrau * rec,
    fatorPace: 1 / (1 + forma.bonus) // pace em s/km: menor é mais rápido
  };
}
// pace do nível com a Forma da semana
export const paceComForma = (pace, perfil, agora) => Math.round(pace * efeitos(perfil, { agora }).fatorPace);

// evento: { tipo: 'treino', tipoTreino, xp, sequencia } | { tipo: 'corrida', xp, rotulo, concluiu, metros } | { tipo: 'strava', atividades }
export function registrar(perfil, ev, agora = Date.now()) {
  const e = base(perfil);
  let res = 0, rec = 0, ativo = false;
  if (ev.tipo === 'treino') {
    const g = GANHO.treino[ev.tipoTreino] || {};
    res += (g.res || 0) * ev.xp; rec += (g.rec || 0) * ev.xp;
    if (!ev.comprado && ev.sequencia >= 3) rec += GANHO.sequenciaRec * ev.xp;
    ativo = !ev.comprado;
  } else if (ev.tipo === 'corrida') {
    if (ev.concluiu && GANHO.prova[ev.rotulo]) res += GANHO.prova[ev.rotulo] * ev.xp;
    ativo = ev.metros >= 1000;
  } else if (ev.tipo === 'strava') {
    for (const a of ev.atividades || []) {
      if (a.motivo) continue; // ritmo de veículo não conta
      const km = Math.max(0, Number(a.km_valido) || 0);
      if (km >= GANHO.stravaKmLongo) res += GANHO.stravaResPorKm * km;
      if (km > 0) {
        const d = Date.parse(a.inicio || '');
        if (Number.isFinite(d)) e.dias = [...e.dias, diaLocal(d)];
      }
    }
  }
  res = Math.round(res); rec = Math.round(rec);
  let dias = ativo ? [...e.dias, diaLocal(agora)] : e.dias;
  dias = [...new Set(dias)].sort().slice(-FORMA.janela * 2); // guarda pouco: só o que a janela pode usar
  if (!res && !rec && dias.length === base(perfil).dias.length && dias.every((d, i) => d === base(perfil).dias[i])) return { perfil, res: 0, rec: 0 };
  return { perfil: { ...perfil, eixos: { res: e.res + res, rec: e.rec + rec, dias } }, res, rec };
}

// textos para a tela
export function descrever(perfil, { xp = perfil.xp, agora = Date.now() } = {}) {
  const f = efeitos(perfil, { xp, agora }), st = situacao(xp);
  const pct = (x) => `${String(Math.round(x * 1000) / 10).replace('.', ',')}%`;
  return [
    { id: 'ritmo', nome: 'Ritmo', valor: st.rotulo, efeito: 'Seu pace. Sobe com todo XP: treinos, provas e Strava.' },
    { id: 'res', nome: 'Resistência', valor: `+${f.res.toFixed(1).replace('.', ',')}`, nivel: f.res / BONUS_MAX,
      efeito: f.res > 0.05 ? `A energia só quebra abaixo de ${Math.round(f.energiaBaixa)}% e gasta ${pct(1 - f.fatorGasto)} menos.` : 'Treinos longos, provas de 10K ou mais e corridas de 8 km+ no Strava.' },
    { id: 'rec', nome: 'Recuperação', valor: `+${f.rec.toFixed(1).replace('.', ',')}`, nivel: f.rec / BONUS_MAX,
      efeito: f.rec > 0.05 ? `Perde ${pct(1 - f.fatorPerda)} menos forma parado; gel e isotônico rendem ${pct(f.fatorRecarga - 1)} mais.` : 'Treinos regenerativos e leves e a sequência de treinos.' },
    { id: 'forma', nome: 'Forma da semana', valor: `${f.forma.dias}/14 dias`, nivel: f.forma.dias / 14,
      efeito: f.forma.bonus ? `Pace ${pct(f.forma.bonus)} mais rápido por estar ativo.` : `Fique ativo em ${FORMA.faixas[1][0]} dos últimos 14 dias para correr 1% mais rápido (10 dias: 2%).` }
  ];
}
