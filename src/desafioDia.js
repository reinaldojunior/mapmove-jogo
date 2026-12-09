// Desafio do Dia: mesma prova + distância + clima para todos os jogadores no mesmo dia (UTC).
// Semente = data UTC inteira (ex.: 20261209). Rankings globais dependem do Supabase (implementação futura).
// Funções puras (testadas em test/desafioDia.test.js).

export const DISTANCIA_PADRAO = '10K';
export const PONTOS_DESAFIO = 80; // pontos de temporada concedidos ao participar

// semente baseada na data UTC (20261209 para 9/12/2026)
export function sementeHoje(agora = Date.now()) {
  const d = new Date(agora);
  return d.getUTCFullYear() * 10000 + (d.getUTCMonth() + 1) * 100 + d.getUTCDate();
}

// LCG determinístico: semente → inteiro em [0, max)
function lcg(semente, max) {
  const v = Math.abs((semente * 1664525 + 1013904223) | 0);
  return v % max;
}

// gerador de números pseudo-aleatórios em [0,1) a partir de uma semente inteira
function lcgSeq(semente) {
  let s = Math.abs(semente | 0) || 1;
  return () => { s = Math.abs((s * 1664525 + 1013904223) | 0) || 1; return s / 0x7FFFFFFF; };
}

// clima fixo do dia: mesmo resultado para todos os jogadores no mesmo dia UTC
// recebe o array CLIMAS de src/clima.js para manter o módulo puro (sem import circular)
export function climaDeHoje(climas, agora = Date.now()) {
  const rnd = lcgSeq(sementeHoje(agora));
  const total = climas.reduce((a, c) => a + c.peso, 0);
  let r = rnd() * total, c = climas[0];
  for (const x of climas) { r -= x.peso; if (r <= 0) { c = x; break; } }
  return { ...c, temp: c.temp + Math.round((rnd() - 0.5) * 4), ventoDe: rnd() * Math.PI * 2 };
}

// gera o desafio do dia a partir da lista de provas disponíveis
export function desafioDeHoje(provas, agora = Date.now()) {
  const semente = sementeHoje(agora);
  const iProva = lcg(semente, provas.length);
  // distância: 5K segunda-feira, 21K domingo, 10K nos demais
  const diaSemana = new Date(agora).getUTCDay(); // 0=dom, 1=seg
  const distancia = diaSemana === 0 ? '21K' : diaSemana === 1 ? '5K' : DISTANCIA_PADRAO;
  return { semente, prova: provas[iProva], distancia, dia: diaSemana };
}

// o jogador já participou do desafio de hoje?
export function participouHoje(perfil, agora = Date.now()) {
  return perfil.ultimoDesafioDia === sementeHoje(agora);
}

// registra a participação (impede segunda tentativa no mesmo dia)
export function registrarParticipacao(perfil, agora = Date.now()) {
  return { ...perfil, ultimoDesafioDia: sementeHoje(agora) };
}

// formata a data do desafio para exibição (dia e dia da semana em pt-BR)
export function rotuloDia(agora = Date.now()) {
  const d = new Date(agora);
  const dias = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'];
  return `${dias[d.getUTCDay()]} ${d.getUTCDate()}/${d.getUTCMonth() + 1}`;
}
