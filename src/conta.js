// Conta Mapmove (Supabase do Portal): login com Google e perfil do jogo salvo na nuvem (tabela jogo_perfis).
// Sem login o jogo continua funcionando com o perfil salvo no aparelho.

import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = 'https://ssfsxdmzbubvygctdjgf.supabase.co';
const SUPABASE_KEY = 'sb_publishable_s2yoUApfYl_ZvSUkqYYrVw_uXwKsybM'; // chave pública (a mesma do Portal)

// Prévia da Vercel (marca posta pelo vite.config.js só no build de prévia): sem login e sem gravar nada no Supabase
// nem no Strava, para testar sem mexer nos dados dos jogadores. Em produção é sempre false.
export const PREVIA = typeof __MAPMOVE_PREVIA__ !== 'undefined' && __MAPMOVE_PREVIA__ === true;
const SEM_GRAVAR = 'Prévia de teste: nada é gravado na conta.';
const naPrevia = () => { if (PREVIA) throw new Error(SEM_GRAVAR); };

let sb = null;
function cliente() {
  if (!sb) sb = createClient(SUPABASE_URL, SUPABASE_KEY, { auth: { persistSession: true, detectSessionInUrl: true, flowType: 'pkce' } });
  return sb;
}

// junta o perfil do aparelho com o da nuvem sem perder progresso:
// fica a base de quem evoluiu mais e somam-se itens e conquistas dos dois
export function mesclarPerfis(local, nuvem) {
  if (!nuvem || typeof nuvem.xp !== 'number') return local;
  if (!local || typeof local.xp !== 'number') return nuvem;
  const peso = (p) => p.xp + (p.treinos || 0) + (p.corridas || 0);
  const [base, outro] = peso(local) >= peso(nuvem) ? [local, nuvem] : [nuvem, local];
  // recordes: em cada percurso vale o melhor tempo dos dois
  const recordes = { ...(outro.recordes || {}) };
  for (const [k, r] of Object.entries(base.recordes || {})) if (!(recordes[k]?.tempo_s < r.tempo_s)) recordes[k] = r;
  const consumiveis = { ...(outro.consumiveis || {}) };
  for (const [k, v] of Object.entries(base.consumiveis || {})) consumiveis[k] = Math.max(v, consumiveis[k] || 0);
  return {
    ...base,
    moves: Math.max(base.moves || 0, outro.moves || 0),
    inventario: { ...(outro.inventario || {}), ...(base.inventario || {}) },
    conquistas: { ...(outro.conquistas || {}), ...(base.conquistas || {}) },
    consumiveis,
    ...(base.recordes || outro.recordes ? { recordes } : {}),
    usando: { ...(outro.usando || {}), ...(base.usando || {}) },
    ultimaCorrida: Math.max(base.ultimaCorrida || 0, outro.ultimaCorrida || 0)
  };
}

export async function usuarioAtual() {
  if (PREVIA) return null;
  try { const { data } = await cliente().auth.getSession(); return data.session?.user || null; } catch { return null; }
}

export function aoMudarLogin(fn) {
  if (PREVIA) return;
  try { cliente().auth.onAuthStateChange((_ev, sessao) => fn(sessao?.user || null)); } catch { /* sem rede */ }
}

export async function entrarComGoogle() {
  naPrevia();
  const { error } = await cliente().auth.signInWithOAuth({
    provider: 'google',
    options: { redirectTo: window.location.origin + window.location.pathname }
  });
  if (error) throw error;
}

// sem internet o servidor não responde e a sessão continuava guardada (a conta voltava ao recarregar): sai ao menos deste aparelho
export async function sair() { const { error } = await cliente().auth.signOut(); if (error) await cliente().auth.signOut({ scope: 'local' }); }

export function dadosDoUsuario(u) {
  const m = u?.user_metadata || {};
  return { nome: m.full_name || m.name || u?.email || 'Corredor', foto: m.avatar_url || m.picture || null };
}

export async function lerPerfilNuvem(u) {
  const { data, error } = await cliente().from('jogo_perfis').select('perfil').eq('user_id', u.id).maybeSingle();
  if (error) throw error;
  return data?.perfil || null;
}

export async function salvarPerfilNuvem(u, perfil) {
  naPrevia();
  const { nome, foto } = dadosDoUsuario(u);
  const { error } = await cliente().from('jogo_perfis')
    .upsert({ user_id: u.id, nome, foto, perfil, atualizado_em: new Date().toISOString() }, { onConflict: 'user_id' });
  if (error) throw error;
}

// ── Strava (via função do servidor api/strava.js) ──
async function tokenAtual() {
  const { data } = await cliente().auth.getSession();
  return data.session?.access_token || null;
}
async function api(acao, corpo) {
  naPrevia();
  const token = await tokenAtual();
  const r = await fetch(`/api/strava?acao=${acao}`, {
    method: corpo ? 'POST' : 'GET',
    headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
    body: corpo ? JSON.stringify(corpo) : undefined
  });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(j.erro || `Erro ${r.status}`);
  return j;
}
export const ESTADO_STRAVA = 'mapmove-jogo-strava';
export async function irParaStrava() {
  const { clientId } = await api('config');
  if (!clientId) throw new Error('Strava ainda não configurado no servidor.');
  const u = new URL('https://www.strava.com/oauth/authorize');
  u.search = new URLSearchParams({ client_id: clientId, redirect_uri: 'https://jogo.mapmove.com.br/', response_type: 'code', approval_prompt: 'auto', scope: 'activity:read', state: ESTADO_STRAVA }).toString();
  window.location.href = u.toString();
}
export const stravaStatus = () => api('status');
export const stravaConectar = (code, scope) => api('conectar', { code, scope });
export const stravaDesconectar = () => api('desconectar', {});
export const stravaSincronizar = () => api('sincronizar', {});
export const stravaLista = () => api('lista');

// XP e Move$ das corridas reais (10 XP e 1 Move$ por km válido; limite diário já aplicado no servidor)
export const XP_POR_KM_REAL = 10;
export function ganhoStrava(novas) {
  const km = novas.reduce((a, n) => a + Number(n.km_valido || 0), 0);
  return { km, xp: Math.round(km * XP_POR_KM_REAL), moves: Math.floor(km) };
}

// ── Ranking de pontos (soma da semana / 30 dias) e amigos ──
// a largada fica anotada no servidor (função jogo_iniciar_corrida): na chegada ele confere se o tempo da prova
// cabe no tempo real que passou. Sem a largada (sem rede na hora) a corrida ainda entra, só fica marcada.
export const iniciarCorridaNuvem = (modo) => rpc('jogo_iniciar_corrida', { p_modo: modo });
export const novoIdCorrida = () => (globalThis.crypto?.randomUUID ? globalThis.crypto.randomUUID() : null);
export function dadosDaCorrida(u, { modo, pontos, km, tempo, concluiu, sessao = null, clienteId = null, prova = null }) {
  const d = {
    user_id: u.id, modo, pontos: Math.max(0, Math.round(pontos)), km: Math.round(km * 100) / 100,
    tempo_s: Math.max(0, Math.round(tempo || 0)), concluiu: !!concluiu
  };
  if (sessao) d.sessao_id = sessao;
  if (clienteId) d.cliente_id = clienteId;
  if (prova) d.prova = prova; // melhores tempos da prova (o 5K existe em mais de uma prova)
  return d;
}
export async function registrarCorridaNuvem(u, corrida) {
  naPrevia();
  const dados = dadosDaCorrida(u, corrida);
  let { error } = await cliente().from('jogo_corridas').insert(dados);
  // banco ainda sem a coluna prova (jogo publicado antes da migração dos melhores tempos): manda sem ela
  if (error && dados.prova && /prova|PGRST204/.test(`${error.code} ${error.message}`)) {
    ({ error } = await cliente().from('jogo_corridas').insert(dadosDaCorrida(u, { ...corrida, prova: null })));
  }
  // banco ainda sem as colunas novas (código publicado antes da migração): manda do jeito antigo
  if (error && (dados.sessao_id || dados.cliente_id) && /sessao_id|cliente_id|PGRST204/.test(`${error.code} ${error.message}`)) {
    ({ error } = await cliente().from('jogo_corridas').insert(dadosDaCorrida(u, { ...corrida, sessao: null, clienteId: null })));
  }
  if (error) throw error;
}
// funções do Supabase que só leem (liberadas na prévia)
const LEITURAS = new Set(['jogo_ranking', 'jogo_ranking_v2', 'jogo_recordes_prova', 'jogo_semana_passada', 'jogo_fantasma', 'jogo_quem_convidou']);
async function rpc(nome, args) {
  if (PREVIA && !LEITURAS.has(nome)) throw new Error(SEM_GRAVAR);
  const { data, error } = await cliente().rpc(nome, args);
  if (error) throw error;
  return data;
}
export const ranking = (periodo = 'semana', amigos = false) => rpc('jogo_ranking', { p_periodo: periodo, p_amigos: amigos });
// ranking por divisão (só jogadores do mesmo nível) ou por prova (modo específico)
export const rankingDivisao = (periodo = 'semana', divisao = null, modo = null) =>
  rpc('jogo_ranking_v2', { p_periodo: periodo, p_divisao: divisao, p_modo: modo });
// melhores tempos de todos os tempos de uma prova e distância (top 5 e a linha do jogador, se estiver fora)
export const recordesDaProva = (prova, modo) => rpc('jogo_recordes_prova', { p_prova: prova, p_modo: modo });
export const semanaPassada = async () => (await rpc('jogo_semana_passada'))?.[0] || null;
export const meuCodigo = () => rpc('jogo_meu_codigo');
export const adicionarAmigo = (codigo) => rpc('jogo_adicionar_amigo', { p_codigo: codigo });
export const meusAmigos = () => rpc('jogo_meus_amigos');
export const linkConvite = (codigo) => `https://jogo.mapmove.com.br/?amigo=${encodeURIComponent(codigo)}`;

// ── Desafio com fantasma: guarda o ritmo da corrida e lê o desafio pelo link ──
export async function salvarFantasma(u, { prova, rotulo, tempo, passo, amostras }) {
  naPrevia();
  const { data, error } = await cliente().from('jogo_fantasmas')
    .insert({ user_id: u.id, prova, rotulo, tempo_s: Math.round(tempo), passo_s: passo, amostras: amostras.map((v) => Math.round(v * 10) / 10) })
    .select('id').single();
  if (error) throw error;
  return data.id;
}
export const lerFantasma = async (id) => (await rpc('jogo_fantasma', { p_id: id }))?.[0] || null;
export const linkDesafio = (id) => `https://jogo.mapmove.com.br/?desafio=${encodeURIComponent(id)}`;
export const quemConvidou = async (codigo) => (await rpc('jogo_quem_convidou', { p_codigo: codigo }))?.[0] || null;
