// Pelotão da prova: corredores virtuais com ritmos parecidos com o do jogador (uns mais rápidos, outros mais lentos).
// Aqui só a simulação (posição ao longo do percurso, faixa lateral, ultrapassagens, colocação); o desenho fica no jogo.
// Funções puras, testadas em test/pelotao.test.js.

import { mps, ESCALA_TEMPO, PULO } from './regras.js';

export const FAIXAS = 8; // faixas etárias virtuais: ninguém sabe qual é a sua, só se pegou pódio nela

// cria `n` corredores ao redor da largada; `pace` = pace base do jogador (s/km)
// `limites` = { min, max } em s/km: clamp ao range da divisão do jogador (opcional)
export function criarPelotao(n, pace, rnd = Math.random, limites = null) {
  const lista = [];
  for (let i = 0; i < n; i++) {
    // fator do pace: só uns poucos mais rápidos que o jogador (até 7%), a maioria mais lenta (até ~45%):
    // o pódio é possível usando bem o gel, a água e o tênis
    const f = 0.93 + Math.pow(rnd(), 0.7) * 0.52;
    const paceFinal = limites ? Math.max(limites.min, Math.min(limites.max, Math.round(pace * f))) : pace * f;
    lista.push({
      id: i,
      pace: paceFinal,
      s: -2 - rnd() * 18 + (f < 1 ? 4 : 0), // os mais rápidos largam mais à frente, como no pelotão real
      d: (rnd() * 2 - 1) * 3.3,
      alvoD: 0,
      fase: rnd() * 10, // variação do ritmo ao longo da prova
      modelo: i % 2,
      faixa: Math.floor(rnd() * FAIXAS), // faixa etária virtual (não dizemos qual)
      passado: false
    });
  }
  for (const c of lista) c.alvoD = c.d;
  return lista;
}

// avança o pelotão `dt` segundos (de jogo); desvia do jogador quando está colado nele
// `fator(c)` = efeito do clima naquele corredor (calor e vento), 1 = sem efeito
export function avancarPelotao(lista, dt, t, jogador, rnd = Math.random, fator = null, escala = ESCALA_TEMPO) {
  for (const c of lista) {
    const ritmo = (1 + Math.sin(t * 0.05 + c.fase) * 0.04) * (fator ? fator(c) : 1); // às vezes acelera, às vezes cansa
    c.s += mps(c.pace) * ritmo * escala * dt;
    if (rnd() < dt * 0.15) c.alvoD = Math.max(-3.4, Math.min(3.4, c.d + (rnd() * 2 - 1) * 1.5));
    const ds = c.s - jogador.s, dd = c.d - jogador.d;
    if (Math.abs(ds) < 2.2 && Math.abs(dd) < 1.1) c.alvoD = Math.max(-3.4, Math.min(3.4, jogador.d + (dd >= 0 ? 1.3 : -1.3)));
    c.d += Math.max(-1, Math.min(1, c.alvoD - c.d)) * 1.2 * dt;
  }
}

// obstáculos na frente de um corredor do pelotão: os baixos (cone, cavalete, barreira, bando de galinhas) ele pula,
// com o mesmo pulo do jogador; os altos (bicicleta, cachorro, carro, vaca) ele contorna pelo lado mais perto que caiba
// na rua. `obst` = [{ s, d, larg, prof, h }] perto dele. Mexe em c.y / c.vy (altura do pulo) e c.alvoD (para onde vai)
// Às vezes (erro = 12%) ele se distrai: não pula nem desvia, esbarra e corre mais devagar por uns segundos (lento)
export const NPC_OBST = { olhar: 14, folga: 0.45, pulaAte: 1.15, puloEm: 1.5, borda: 3.4, erro: 0.12, lento: 3, fatorLento: 0.55 };
export const fatorTropecoNpc = (c) => (c.lento > 0 ? NPC_OBST.fatorLento : 1);
export function npcObstaculos(c, obst, dt, rnd = Math.random) {
  if (c.y > 0 || c.vy) { c.vy = (c.vy || 0) + PULO.gravidade * dt; c.y = Math.max(0, (c.y || 0) + c.vy * dt); if (c.y === 0) c.vy = 0; }
  if (c.lento > 0) c.lento = Math.max(0, c.lento - dt);
  for (const o of obst) {
    const ds = o.s - c.s, meia = (o.larg || 1) / 2 + NPC_OBST.folga;
    if (ds < -(o.prof || 0) / 2 || ds > NPC_OBST.olhar || Math.abs(o.d - c.d) > meia) continue;
    // cada obstáculo é sorteado uma vez para cada corredor: vai errar este?
    if (c.visto !== o) { c.visto = o; c.erra = rnd() < NPC_OBST.erro; }
    if (c.erra) {
      if (ds < (o.prof || 0) / 2 + 0.3 && !(c.y > 0)) { c.lento = NPC_OBST.lento; c.erra = false; c.esbarrouEm = o; }
      continue;
    }
    if (o.h != null && o.h <= NPC_OBST.pulaAte) {
      if (!(c.y > 0) && ds < NPC_OBST.puloEm + (o.prof || 0) / 2) { c.vy = PULO.velocidade; c.y = 1e-4; }
      continue;
    }
    const esq = o.d - meia - 0.3, dir = o.d + meia + 0.3, B = NPC_OBST.borda;
    let lado = Math.abs(esq - c.d) <= Math.abs(dir - c.d) ? esq : dir;
    if (Math.abs(lado) > B) lado = lado === esq ? dir : esq;
    c.alvoD = Math.max(-B, Math.min(B, lado));
  }
}

// colocação do jogador (1 = primeiro) e quantos ele acabou de ultrapassar
export function colocacao(lista, sJogador) {
  let frente = 0, novas = 0;
  for (const c of lista) {
    if (c.s > sJogador) { frente++; c.passado = false; }
    else if (!c.passado) { c.passado = true; if (c.s > 1) novas++; } // na largada não conta
  }
  return { posicao: frente + 1, total: lista.length + 1, ultrapassagens: novas };
}

// quem está na frente de todos (jogador ou pelotão)
export const lider = (lista, sJogador) => Math.max(sJogador, ...lista.map((c) => c.s));

// resultado na chegada: colocação geral e na faixa etária do jogador
// Como nas provas de verdade: o pódio geral é 1º, 2º e 3º; o pódio por idade conta a partir do 4º (os três primeiros
// gerais saem da conta da faixa). No pódio geral, `faixa` fica null (não pega os dois pódios)
export const PODIO_GERAL = 3;
export function resultadoFinal(lista, sJogador, faixaJogador) {
  const frente = lista.filter((c) => c.s > sJogador);
  const mesmaFaixa = lista.filter((c) => c.faixa === faixaJogador);
  const geral = frente.length + 1;
  const podio = new Set([...frente].sort((a, b) => b.s - a.s).slice(0, PODIO_GERAL)); // quem está no pódio geral
  return {
    geral, total: lista.length + 1,
    faixa: geral <= PODIO_GERAL ? null : frente.filter((c) => c.faixa === faixaJogador && !podio.has(c)).length + 1,
    totalFaixa: mesmaFaixa.length + 1
  };
}

// XP pela colocação (pódio geral e pódio na faixa), maior nas provas longas
const MULT_PROVA = { '6K': 1, '10K': 1.5, '21K': 2.5, '30K': 3, '42K': 4 };
const XP_GERAL = [120, 90, 70];
const XP_FAIXA = [50, 35, 25];
export function premioColocacao(r, prova) {
  const m = MULT_PROVA[prova] || 1, itens = [];
  if (r.geral <= PODIO_GERAL) itens.push({ rotulo: `${r.geral}º lugar geral`, xp: Math.round(XP_GERAL[r.geral - 1] * m) });
  else if (r.faixa != null && r.faixa <= 3) itens.push({ rotulo: `Pódio por idade (${r.faixa}º na faixa)`, xp: Math.round(XP_FAIXA[r.faixa - 1] * m) });
  return itens;
}

// frase motivacional da chegada
export function mensagemFinal(r) {
  const pct = r.geral / r.total, linhas = [];
  if (r.geral === 1) linhas.push('🏆 Campeão! Você venceu a prova!');
  else if (r.geral <= 3) linhas.push(`🥇 Pódio geral! ${r.geral}º lugar entre ${r.total}.`);
  else if (r.geral <= 5) linhas.push(`🔥 Top 5 geral! ${r.geral}º lugar — o pódio está logo ali.`);
  else if (pct <= 0.1) linhas.push(`💪 Você terminou entre os 10% mais rápidos (${r.geral}º).`);
  else if (pct <= 0.5) linhas.push(`👏 Metade de cima! ${r.geral}º de ${r.total}.`);
  else linhas.push(`🏁 Prova completa: ${r.geral}º de ${r.total}. Cada km conta!`);
  if (r.faixa == null) linhas.push('🏆 No pódio geral você sobe ao pódio principal (o pódio por idade conta a partir do 4º)');
  else if (r.faixa <= 3) linhas.push(`🏅 Você pegou pódio por idade! (${r.faixa}º na sua faixa)`);
  else if (r.faixa <= 5) linhas.push(`😮 Você quase pegou pódio por idade (${r.faixa}º na sua faixa). Continue os treinos para evoluir!`);
  else linhas.push('📈 Continue os treinos: cada nível deixa seu pace mais forte para a próxima.');
  return linhas;
}
