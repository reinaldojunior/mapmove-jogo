// Strava do Mapmove Run: conectar a conta e transformar corridas reais em XP.
// O jogador manda o token da sessão Google (Supabase); aqui confirmamos quem é, guardamos os tokens do Strava
// (só esta função lê, com a chave de serviço) e devolvemos as corridas novas, cada uma contada uma vez só.
// Variáveis na Vercel: STRAVA_CLIENT_ID, STRAVA_CLIENT_SECRET, SUPABASE_SERVICE_KEY.

import { ehValida, linhasDasAtividades, auditoriaDasLinhas } from './_stravaRegras.js';

const SUPABASE_URL = 'https://ssfsxdmzbubvygctdjgf.supabase.co';
const SUPABASE_PUBLICA = 'sb_publishable_s2yoUApfYl_ZvSUkqYYrVw_uXwKsybM';

const db = (caminho, opcoes = {}) => fetch(`${SUPABASE_URL}/rest/v1/${caminho}`, {
  ...opcoes,
  headers: { apikey: process.env.SUPABASE_SERVICE_KEY, Authorization: `Bearer ${process.env.SUPABASE_SERVICE_KEY}`, 'Content-Type': 'application/json', ...(opcoes.headers || {}) }
});

async function quemE(req) {
  const token = (req.headers.authorization || '').replace(/^Bearer /, '');
  if (!token) return null;
  const r = await fetch(`${SUPABASE_URL}/auth/v1/user`, { headers: { apikey: SUPABASE_PUBLICA, Authorization: `Bearer ${token}` } });
  return r.ok ? r.json() : null;
}

async function stravaToken(corpo) {
  const r = await fetch('https://www.strava.com/oauth/token', {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ client_id: process.env.STRAVA_CLIENT_ID, client_secret: process.env.STRAVA_CLIENT_SECRET, ...corpo })
  });
  const j = await r.json();
  if (!r.ok) throw new Error(j.message || `Strava ${r.status}`);
  return j;
}

async function conexao(userId) {
  const r = await db(`jogo_strava?user_id=eq.${userId}&select=*`);
  const [c] = await r.json();
  return c || null;
}

// token válido (renova e grava quando está para vencer)
async function comToken(c, userId) {
  if (c.expires_at >= Date.now() / 1000 + 60) return c;
  const t = await stravaToken({ refresh_token: c.refresh_token, grant_type: 'refresh_token' });
  const novo = { ...c, access_token: t.access_token, refresh_token: t.refresh_token, expires_at: t.expires_at };
  await db(`jogo_strava?user_id=eq.${userId}`, { method: 'PATCH', body: JSON.stringify({ access_token: novo.access_token, refresh_token: novo.refresh_token, expires_at: novo.expires_at }) });
  return novo;
}

// foto do atleta no Strava (só o endereço, hospedado pelo próprio Strava); sem foto o Strava manda um caminho
// relativo ("avatar/athlete/large.png"), que vira '' para não perguntar de novo
const fotoDoAtleta = (a) => [a?.profile, a?.profile_medium].find((f) => /^https:\/\/[^\s"'<>]+$/.test(f || '')) || '';
// grava à parte: se a coluna ainda não existir no banco, só a foto fica de fora (a conexão não falha)
const gravarFoto = (userId, foto) => db(`jogo_strava?user_id=eq.${userId}`, { method: 'PATCH', body: JSON.stringify({ foto }) }).catch(() => {});

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  try {
    const acao = (req.query.acao || '').toString();
    if (acao === 'config') return res.json({ clientId: process.env.STRAVA_CLIENT_ID || null });
    const u = await quemE(req);
    if (!u?.id) return res.status(401).json({ erro: 'Entre com o Google para usar o Strava.' });

    if (acao === 'status') {
      let c = await conexao(u.id);
      // conectado antes de a foto ser guardada: busca uma vez no Strava
      if (c && 'foto' in c && c.foto == null) {
        try {
          c = await comToken(c, u.id);
          const r = await fetch('https://www.strava.com/api/v3/athlete', { headers: { Authorization: `Bearer ${c.access_token}` } });
          if (r.ok) { c.foto = fotoDoAtleta(await r.json()); await gravarFoto(u.id, c.foto); }
        } catch { /* fica sem a foto do Strava */ }
      }
      return res.json({ conectado: !!c, nome: c?.nome || null, desde: c?.conectado_em || null, foto: c?.foto || null });
    }

    if (acao === 'conectar') {
      const code = (req.body?.code || '').toString();
      if (!code) return res.status(400).json({ erro: 'Código do Strava ausente.' });
      const t = await stravaToken({ code, grant_type: 'authorization_code' });
      if (!/activity:read/.test(t.scope || req.body?.scope || 'activity:read')) return res.status(400).json({ erro: 'Permita ver as atividades no Strava.' });
      const nome = [t.athlete?.firstname, t.athlete?.lastname].filter(Boolean).join(' ');
      await db('jogo_strava?on_conflict=user_id', {
        method: 'POST', headers: { Prefer: 'resolution=merge-duplicates' },
        body: JSON.stringify({ user_id: u.id, athlete_id: t.athlete?.id, nome, access_token: t.access_token, refresh_token: t.refresh_token, expires_at: t.expires_at, conectado_em: new Date().toISOString(), ultima_sync: null })
      });
      const foto = fotoDoAtleta(t.athlete);
      await gravarFoto(u.id, foto);
      return res.json({ conectado: true, nome, foto: foto || null });
    }

    if (acao === 'desconectar') {
      await db(`jogo_strava?user_id=eq.${u.id}`, { method: 'DELETE' });
      return res.json({ conectado: false });
    }

    if (acao === 'sincronizar') {
      let c = await conexao(u.id);
      if (!c) return res.json({ conectado: false, novas: [] });
      c = await comToken(c, u.id);
      // vale desde a meia-noite (horário de Brasília, UTC-3) do dia em que conectou
      const BRT = 3 * 3600, conectou = Math.floor(new Date(c.conectado_em).getTime() / 1000);
      const depois = Math.floor((conectou - BRT) / 86400) * 86400 + BRT;
      const r = await fetch(`https://www.strava.com/api/v3/athlete/activities?after=${depois}&per_page=100`, { headers: { Authorization: `Bearer ${c.access_token}` } });
      if (!r.ok) throw new Error(`Strava ${r.status}`);
      const atividades = (await r.json()).filter(ehValida);
      if (!atividades.length) return res.json({ conectado: true, novas: [] });
      // já contadas
      const ids = atividades.map((a) => a.id).join(',');
      const ja = await (await db(`jogo_strava_atividades?activity_id=in.(${ids})&select=activity_id`)).json();
      const contadas = new Set(ja.map((x) => Number(x.activity_id)));
      const novasAtiv = atividades.filter((a) => !contadas.has(a.id)).sort((a, b) => a.start_date.localeCompare(b.start_date));
      if (!novasAtiv.length) return res.json({ conectado: true, novas: [] });
      // limite de km por dia (somando o que já foi contado no dia)
      const dias = [...new Set(novasAtiv.map((a) => a.start_date_local.slice(0, 10)))];
      const usados = await (await db(`jogo_strava_atividades?user_id=eq.${u.id}&dia=in.(${dias.join(',')})&select=dia,km_valido`)).json();
      const porDia = {};
      for (const x of usados) porDia[x.dia] = (porDia[x.dia] || 0) + Number(x.km_valido);
      // ritmo de veículo não vale km; atividade manual vale, mas fica registrada para revisão
      const novas = linhasDasAtividades(novasAtiv, u.id, porDia);
      const gravar = (linhas) => db('jogo_strava_atividades?on_conflict=activity_id', {
        method: 'POST', headers: { Prefer: 'resolution=ignore-duplicates,return=representation' },
        body: JSON.stringify(linhas)
      });
      let ins = await gravar(novas);
      // banco ainda sem as colunas motivo e manual (função publicada antes da migração): grava do jeito antigo
      if (!ins.ok) ins = await gravar(novas.map(({ motivo, manual, ...n }) => n));
      const gravadas = new Set((await ins.json()).map((x) => Number(x.activity_id)));
      const audit = auditoriaDasLinhas(novas.filter((n) => gravadas.has(n.activity_id)));
      if (audit.length) await db('jogo_auditoria', { method: 'POST', body: JSON.stringify(audit) }).catch(() => {});
      await db(`jogo_strava?user_id=eq.${u.id}`, { method: 'PATCH', body: JSON.stringify({ ultima_sync: new Date().toISOString() }) });
      return res.json({ conectado: true, novas: novas.filter((n) => gravadas.has(n.activity_id)).map(({ user_id, ...n }) => n) });
    }
    if (acao === 'lista') {
      const r = await db(`jogo_strava_atividades?user_id=eq.${u.id}&select=activity_id,dia,km,km_valido,nome,tipo,inicio,segundos,motivo&order=dia.desc,inicio.desc.nullslast&limit=30`);
      return res.json({ atividades: await r.json() });
    }
    return res.status(400).json({ erro: 'Ação desconhecida.' });
  } catch (e) {
    return res.status(500).json({ erro: e.message || 'Erro no Strava.' });
  }
}
