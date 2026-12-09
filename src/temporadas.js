// Temporadas: ciclos de 8 semanas com trilha de recompensas e troféu.
// Pontos de temporada são separados de XP — zernam na virada. Funções puras (testadas em test/temporadas.test.js).

export const DURACAO_SEMANAS = 8;

// Marcos da trilha (igual para todos na mesma divisão; jogadores avançados têm os mesmos marcos)
export const MARCOS = [
  { id: 'marcos-1', pontos: 300,  recompensa: { moves: 150 } },
  { id: 'marcos-2', pontos: 800,  recompensa: { moves: 300 } },
  { id: 'marcos-3', pontos: 1500, recompensa: { moves: 500, bau: true } },
  { id: 'marcos-4', pontos: 3000, recompensa: { moves: 800, titulo: 'corredor-de-temporada' } },
  { id: 'marcos-5', pontos: 6000, recompensa: { moves: 1200, bau: true, titulo: 'elite-da-temporada' } },
];

// pontos ganhos por fonte de evento
export const PONTOS = { corrida: 30, missaoSemanal: 50, desafioDia: 80 };

// Âncora: primeira segunda-feira de 2026 (UTC); temporadas rodam de 8 em 8 semanas
const EPOCH = 1736035200000; // 2026-01-05T00:00:00Z
const SEMANA_MS = 7 * 24 * 60 * 60 * 1000;
export const TEMPORADA_MS = DURACAO_SEMANAS * SEMANA_MS;

// número da temporada (1-indexed), datas de início/fim e semana local (1-indexed, 1–8)
export function temporadaAtual(agora = Date.now()) {
  const elapsed = agora - EPOCH;
  if (elapsed < 0) return { numero: 0, inicio: EPOCH, fim: EPOCH + TEMPORADA_MS, semanaLocal: 0 };
  const numero = Math.floor(elapsed / TEMPORADA_MS) + 1;
  const inicio = EPOCH + (numero - 1) * TEMPORADA_MS;
  const fim = inicio + TEMPORADA_MS;
  const semanaLocal = Math.floor((agora - inicio) / SEMANA_MS) + 1;
  return { numero, inicio, fim, semanaLocal };
}

// acumula pontos de temporada no perfil (não reseta aqui — a virada é tratada externamente)
export function ganharPontos(perfil, fonte) {
  const pts = PONTOS[fonte] ?? 0;
  if (!pts) return { perfil, ganhos: 0 };
  return { perfil: { ...perfil, pontosTemporada: (perfil.pontosTemporada || 0) + pts }, ganhos: pts };
}

// verifica quais marcos foram atingidos pela primeira vez com os pontos atuais
export function verificarMarcos(perfil) {
  const pts = perfil.pontosTemporada || 0;
  const feitos = perfil.marcosTemporada || [];
  const novos = MARCOS.filter((m) => pts >= m.pontos && !feitos.includes(m.id));
  if (!novos.length) return { perfil, novos: [] };
  return { perfil: { ...perfil, marcosTemporada: [...feitos, ...novos.map((m) => m.id)] }, novos };
}

// aplica recompensas dos marcos recém-atingidos ao perfil
export function aplicarRecompensasMarcos(perfil, novosMarcos) {
  let p = { ...perfil };
  const linhas = [];
  for (const m of novosMarcos) {
    const r = m.recompensa;
    if (r.moves) { p = { ...p, moves: (p.moves || 0) + r.moves }; linhas.push(`+${r.moves} Move$ (marco de temporada)`); }
    if (r.bau) { p = { ...p, bausTemporada: (p.bausTemporada || 0) + 1 }; linhas.push('🎁 Baú de temporada liberado'); }
    if (r.titulo) {
      const ts = [...(p.titulosTemporada || [])];
      if (!ts.includes(r.titulo)) ts.push(r.titulo);
      p = { ...p, titulosTemporada: ts };
    }
  }
  return { perfil: p, linhas };
}

// reseta pontos e marcos da temporada (chamada na virada); preserva trofeus anteriores
export function virarTemporada(perfil, { numero, posicaoFinal = null } = {}) {
  const trofeus = [...(perfil.trofeusTemporada || [])];
  const marcos = perfil.marcosTemporada || [];
  if (numero && marcos.length) {
    trofeus.push({ temporada: numero, marcos: marcos.length, posicao: posicaoFinal });
  }
  return { ...perfil, pontosTemporada: 0, marcosTemporada: [], titulosTemporada: [], trofeusTemporada: trofeus };
}

// detecta virada de temporada e reseta o perfil se necessário; idempotente
export function verificarViradaTemporada(perfil, agora = Date.now()) {
  const { numero } = temporadaAtual(agora);
  const anterior = perfil.temporadaNumero;
  if (!anterior) {
    // primeiro uso: apenas registra o número atual, sem resetar
    return { perfil: { ...perfil, temporadaNumero: numero }, mudou: false };
  }
  if (anterior === numero) return { perfil, mudou: false };
  // virada (pode ser mais de uma temporada passada)
  let p = perfil;
  for (let n = anterior; n < numero; n++) p = virarTemporada(p, { numero: n });
  return { perfil: { ...p, temporadaNumero: numero }, mudou: true, anterior };
}

// progresso na trilha: retorna índice do próximo marco (ou null se tudo atingido)
export function progressoTrilha(perfil) {
  const pts = perfil.pontosTemporada || 0;
  const feitos = perfil.marcosTemporada || [];
  const proximo = MARCOS.find((m) => !feitos.includes(m.id));
  if (!proximo) return { completo: true, pts, proximo: null, pct: 1 };
  return { completo: false, pts, proximo, pct: Math.min(1, pts / proximo.pontos) };
}
