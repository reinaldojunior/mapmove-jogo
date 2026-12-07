// Regras puras da contagem do Strava (testadas em test/strava.test.js). Arquivo com "_" na pasta api:
// a Vercel não o publica como endereço, só a função api/strava.js o usa.

export const KM_DIA_MAX = 21;
// corrida e caminhada (trilha a pé conta como caminhada)
export const TIPOS_VALIDOS = new Set(['Run', 'TrailRun', 'VirtualRun', 'Walk', 'Hike']);
// 6,5 m/s = 2:34/km de média: mais rápido que o recorde mundial dos 5 km. Acima disso não foi a pé
// (bicicleta ou carro gravados como corrida): a atividade fica na lista, mas não vale km.
export const VELOCIDADE_MAX_A_PE = 6.5;

export const ehValida = (a) => TIPOS_VALIDOS.has(a.sport_type || a.type) && a.distance > 0;

// por que uma atividade não vale km (null = vale)
export function motivoInvalida(a) {
  const seg = Number(a.moving_time || a.elapsed_time || 0);
  if (seg > 0 && a.distance / seg > VELOCIDADE_MAX_A_PE) return 'ritmo_de_veiculo';
  return null;
}

// transforma as atividades novas (já sem as contadas) nas linhas gravadas, aplicando o limite de km por dia.
// `porDia` = km válidos já contados em cada dia (é atualizado). `suspeitas` recebe o que vai para a auditoria.
export function linhasDasAtividades(novasAtiv, userId, porDia = {}) {
  return [...novasAtiv].sort((a, b) => a.start_date.localeCompare(b.start_date)).map((a) => {
    const dia = a.start_date_local.slice(0, 10), km = a.distance / 1000;
    const motivo = motivoInvalida(a);
    const valido = motivo ? 0 : Math.max(0, Math.min(km, KM_DIA_MAX - (porDia[dia] || 0)));
    porDia[dia] = (porDia[dia] || 0) + valido;
    return {
      activity_id: a.id, user_id: userId, dia, km: +km.toFixed(2), km_valido: +valido.toFixed(2), nome: a.name,
      tipo: a.sport_type || a.type, inicio: a.start_date, segundos: a.moving_time, motivo, manual: !!a.manual
    };
  });
}

// o que registrar na auditoria (sem tirar nada do jogador além do que motivoInvalida já disse)
export function auditoriaDasLinhas(linhas) {
  return linhas.filter((l) => l.motivo || l.manual).map((l) => ({
    user_id: l.user_id, origem: 'strava', ref: String(l.activity_id),
    motivos: [l.motivo, l.manual ? 'atividade_manual' : null].filter(Boolean),
    dados: { km: l.km, km_valido: l.km_valido, segundos: l.segundos, tipo: l.tipo, dia: l.dia }
  }));
}
