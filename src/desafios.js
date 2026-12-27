// ─── Desafios de Domínio ──────────────────────────────────────────────────────
// Conquistas avançadas verificadas no fim de cada corrida.
// Armazenadas em perfil.desafios[id] = { data }.

export const CATEGORIAS = { estrategia: 'Estratégia', consistencia: 'Consistência', dominio: 'Domínio' };

export const DESAFIOS = [
  // Estratégia
  { id: 'corrida-limpa', categoria: 'estrategia', nome: 'Corrida limpa',
    desc: 'Conclua uma prova oficial sem tropeços nem penalidades.', moves: 25 },
  { id: 'hidratacao-perfeita', categoria: 'estrategia', nome: 'Hidratação perfeita',
    desc: 'Conclua uma prova com hidratação ≥ 95% tendo pegado pelo menos 2 copos.', moves: 25 },
  { id: 'reserva-de-gel', categoria: 'estrategia', nome: 'Reserva de gel',
    desc: 'Conclua uma prova de 10km ou mais com pelo menos 1 gel sobrando.', moves: 25 },
  // Consistência
  { id: 'recorde-pessoal', categoria: 'consistencia', nome: 'Novo recorde',
    desc: 'Melhore seu recorde pessoal em qualquer prova oficial.', moves: 20 },
  { id: 'meia-maratona', categoria: 'consistencia', nome: 'Meeiro',
    desc: 'Conclua uma meia-maratona completa (21km ou mais).', moves: 20 },
  { id: 'treino-reta', categoria: 'consistencia', nome: 'Treineiro',
    desc: 'Conclua um treino de reta com pelo menos 500 pontos.', moves: 20 },
  // Domínio
  { id: 'rival-superado', categoria: 'dominio', nome: 'Fantasma vencido',
    desc: 'Vença um desafio de fantasma em qualquer percurso.', moves: 30 },
  { id: 'remontada', categoria: 'dominio', nome: 'Remontada',
    desc: 'Suba pelo menos 5 posições no pelotão durante uma prova.', moves: 30 },
  { id: 'chegada-colada', categoria: 'dominio', nome: 'Chegada coladinha',
    desc: 'Termine a menos de 1 segundo de um rival do pelotão.', moves: 30 },
];

// Verifica quais desafios foram atingidos numa corrida.
// ctx: { prova, concluiu, tropecos, penal, agua, coposPegos, postos, dist, geis,
//         geral, posicaoPior, desafioAtivo, tempoReal, desafioTempo,
//         quebrou_recorde, pontos, pelotao, pistaTotal }
export function verificar(ctx) {
  const c = [];
  if (ctx.prova && ctx.concluiu && ctx.tropecos === 0 && ctx.penal === 0)
    c.push('corrida-limpa');
  if (ctx.prova && ctx.concluiu && ctx.agua >= 95 && ctx.coposPegos >= 2 && ctx.postos >= 2)
    c.push('hidratacao-perfeita');
  if (ctx.prova && ctx.concluiu && ctx.dist >= 10000 && ctx.geis >= 1)
    c.push('reserva-de-gel');
  if (ctx.quebrou_recorde)
    c.push('recorde-pessoal');
  if (ctx.prova && ctx.concluiu && ctx.dist >= 20900)
    c.push('meia-maratona');
  if (!ctx.prova && (ctx.pontos || 0) >= 500) // (o treino de reta não tem chegada: exigir `concluiu` deixava o desafio impossível)
    c.push('treino-reta');
  if (ctx.concluiu && ctx.desafioAtivo && ctx.tempoReal < ctx.desafioTempo)
    c.push('rival-superado');
  if (ctx.prova && ctx.concluiu && ctx.geral != null && ctx.posicaoPior != null
    && ctx.posicaoPior - ctx.geral >= 5)
    c.push('remontada');
  if (ctx.prova && ctx.concluiu && Array.isArray(ctx.pelotao)
    && ctx.pelotao.some((npc) => chegadaColada(npc, ctx.tempoReal, ctx.pistaTotal)))
    c.push('chegada-colada');
  return c;
}

// Distância que o NPC ainda teria para percorrer, convertida em segundos.
function chegadaColada(npc, tempoReal, pistaTotal) {
  if (!pistaTotal || !npc.pace) return false;
  const mps = 1000 / npc.pace;
  return Math.abs(pistaTotal - npc.s) / mps < 1;
}

// Registra desafios recém-concluídos em perfil.desafios. Retorna só os novos (não repetidos).
export function registrar(perfil, ids, data) {
  if (!perfil.desafios) perfil.desafios = {};
  const dia = data || new Date().toISOString().slice(0, 10);
  return ids.filter((id) => {
    if (perfil.desafios[id]) return false;
    perfil.desafios[id] = { data: dia };
    return true;
  });
}

// Concede Move$ pelos desafios recém-conquistados. Retorna total concedido.
export function aplicarRecompensas(perfil, novos) {
  let total = 0;
  for (const id of novos) {
    const d = DESAFIOS.find((x) => x.id === id);
    if (d?.moves) { perfil.moves = (perfil.moves || 0) + d.moves; total += d.moves; }
  }
  return total;
}

export const concluidos = (perfil) => Object.keys(perfil?.desafios || {});
export const porId = (id) => DESAFIOS.find((d) => d.id === id) || null;
