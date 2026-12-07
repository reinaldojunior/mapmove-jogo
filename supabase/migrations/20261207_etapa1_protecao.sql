-- Mapmove Run · Etapa 1: proteger resultados, perfil e ranking
-- Aplicar no Supabase ANTES de publicar o código desta etapa (o jogo novo manda sessao_id e cliente_id; a função
-- api/strava.js nova grava motivo e manual). O jogo antigo continua funcionando com este banco.
-- Nada aqui pune jogador: só recusa dado impossível (que o jogo nunca manda) e marca o que é suspeito
-- para revisão humana (tabela jogo_auditoria). Corrida só sai do ranking quando alguém a invalida à mão.
-- Desfazer: supabase/migrations/20261207_etapa1_protecao.desfazer.sql

begin;

-- ── 1. Permissões: o jogador só escreve as colunas que o jogo usa ───────────────────────────────────────────
-- TRUNCATE ignora o RLS: nenhum papel do app precisa dele. TRIGGER e REFERENCES também não.
revoke truncate, trigger, references on public.jogo_amigos, public.jogo_corridas, public.jogo_fantasmas, public.jogo_perfis
  from anon, authenticated, service_role;
revoke all on public.jogo_perfis from anon;
-- corridas: id, criado_em e os campos de auditoria são do servidor
revoke insert on public.jogo_corridas from authenticated;
-- perfis: o código de convite só a função jogo_meu_codigo cria; nome e foto o servidor tira da conta Google
revoke insert, update on public.jogo_perfis from authenticated;
grant insert (user_id, nome, foto, perfil, atualizado_em), update (user_id, nome, foto, perfil, atualizado_em)
  on public.jogo_perfis to authenticated;
revoke insert on public.jogo_fantasmas from authenticated;
grant insert (user_id, prova, rotulo, tempo_s, passo_s, amostras) on public.jogo_fantasmas to authenticated;

-- ── 2. Auditoria: tudo que parecer estranho fica registrado, sem mexer no jogador ───────────────────────────
create table if not exists public.jogo_auditoria (
  id bigint generated always as identity primary key,
  criado_em timestamptz not null default now(),
  user_id uuid references auth.users(id) on delete cascade,
  origem text not null check (origem in ('corrida', 'perfil', 'strava', 'fantasma', 'revisao')),
  ref text,
  motivos text[] not null default '{}',
  dados jsonb not null default '{}'::jsonb,
  revisado boolean not null default false,
  nota text
);
create index if not exists jogo_auditoria_user on public.jogo_auditoria (user_id, criado_em desc);
create index if not exists jogo_auditoria_pendente on public.jogo_auditoria (criado_em desc) where not revisado;
alter table public.jogo_auditoria enable row level security; -- sem política: só o painel (postgres) e o servidor leem
grant select, insert, update on public.jogo_auditoria to service_role; -- api/strava.js registra atividades suspeitas

create or replace function public.jogo_auditar(p_user uuid, p_origem text, p_ref text, p_motivos text[], p_dados jsonb)
returns void language sql security definer set search_path to '' as $$
  insert into public.jogo_auditoria (user_id, origem, ref, motivos, dados) values (p_user, p_origem, p_ref, p_motivos, coalesce(p_dados, '{}'::jsonb));
$$;
revoke all on function public.jogo_auditar(uuid, text, text, text[], jsonb) from public, anon, authenticated;

-- ── 3. Sessão de corrida: o servidor anota a hora da largada ───────────────────────────────────────────────
-- O relógio do jogo corre no máximo 6x o relógio real (ESCALA_TEMPO; o passo do quadro é limitado a 0,05 s),
-- então uma prova de 1 h de jogo leva pelo menos 10 min de verdade. Isso só dá para conferir com a hora do servidor.
create table if not exists public.jogo_corridas_sessoes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  modo text not null,
  iniciada_em timestamptz not null default now(),
  usada_em timestamptz
);
create index if not exists jogo_corridas_sessoes_user on public.jogo_corridas_sessoes (user_id, iniciada_em desc);
alter table public.jogo_corridas_sessoes enable row level security; -- sem política: só pelas funções abaixo

create or replace function public.jogo_iniciar_corrida(p_modo text)
returns uuid language plpgsql security definer set search_path to '' as $$
declare eu uuid := auth.uid(); v uuid;
begin
  if eu is null then raise exception 'entre com o Google'; end if;
  if (select count(*) from public.jogo_corridas_sessoes where user_id = eu and iniciada_em > now() - interval '1 hour') >= 60 then
    raise exception 'muitas largadas em pouco tempo';
  end if;
  -- limpeza: largadas sem chegada com mais de 2 dias
  delete from public.jogo_corridas_sessoes where user_id = eu and usada_em is null and iniciada_em < now() - interval '2 days';
  insert into public.jogo_corridas_sessoes (user_id, modo) values (eu, left(coalesce(trim(p_modo), ''), 40)) returning id into v;
  return v;
end $$;
revoke all on function public.jogo_iniciar_corrida(text) from public, anon;
grant execute on function public.jogo_iniciar_corrida(text) to authenticated;

-- ── 4. Corridas: campos novos e validação no servidor ──────────────────────────────────────────────────────
alter table public.jogo_corridas
  add column if not exists sessao_id uuid,
  add column if not exists cliente_id uuid,
  add column if not exists tempo_real_s integer,
  add column if not exists suspeita text[] not null default '{}',
  add column if not exists invalidada boolean not null default false;
create unique index if not exists jogo_corridas_sessao on public.jogo_corridas (sessao_id) where sessao_id is not null;
create unique index if not exists jogo_corridas_cliente on public.jogo_corridas (user_id, cliente_id) where cliente_id is not null;
grant insert (user_id, modo, pontos, km, tempo_s, concluiu, sessao_id, cliente_id) on public.jogo_corridas to authenticated;

-- pace (s/km) do degrau de quem tem `xp` (cópia de src/perfil.js: NIVEIS, DEGRAUS e XP_INICIO)
create or replace function public.jogo_pace_do_xp(p_xp numeric)
returns integer language sql immutable set search_path to '' as $$
  select case when coalesce(p_xp, 0) >= 60751 then 180 else (
    select p.pace from unnest(
      array[0,100,214,344,492,661,854,1073,1323,1608,1933,2304,2727,3209,3758,4384,5098,5912,6840,7898,9104,10478,12045,13831,15867,18188,20834,23851,27290,31210,35679,40774,46582,53203],
      array[420,408,396,384,372,360,351,342,333,324,315,308,300,293,285,278,270,264,259,253,248,242,236,231,225,221,216,212,207,203,198,194,189,185]
    ) as p(xp, pace) where p.xp <= greatest(coalesce(p_xp, 0), 0) order by p.xp desc limit 1) end
$$;

-- distância máxima aceita para o modo: o número do rótulo ("21K", "Mirim 5K") + 15% + 500 m; treino e outros, 60 km
create or replace function public.jogo_km_maximo(p_modo text)
returns numeric language sql immutable set search_path to '' as $$
  select coalesce(
    (select replace(m[1], ',', '.')::numeric * 1.15 + 0.5 from regexp_match(coalesce(p_modo, ''), '(\d+(?:[.,]\d+)?)\s*[kK]') m),
    60)
$$;

-- limites (ver docs/etapa1-protecao.md)
--   recusa (impossível no jogo): pace < 2:00/km com 500 m ou mais; tempo zerado com distância; km acima da prova
--   marca como suspeita (só auditoria): sem sessão, sessão de outro jogo, tempo real curto, pontos altos,
--   pace muito acima do nível, volume do dia alto
create or replace function public.jogo_corridas_validar()
returns trigger language plpgsql security definer set search_path to '' as $$
declare
  s record; motivos text[] := '{}'; pace numeric; xp numeric; pace_gel numeric; hoje timestamptz;
  dia_n bigint; dia_pts bigint;
begin
  new.criado_em := now();
  new.invalidada := false;
  new.tempo_real_s := null;
  new.modo := left(coalesce(nullif(trim(new.modo), ''), 'treino'), 40);

  -- limite de envio (já existia): 20 corridas por hora
  if (select count(*) from public.jogo_corridas where user_id = new.user_id and criado_em > now() - interval '1 hour') >= 20 then
    raise exception 'muitas corridas em pouco tempo';
  end if;

  -- repetida (o jogo reenviou): ignora sem erro e registra
  if (new.sessao_id is not null and exists (select 1 from public.jogo_corridas where sessao_id = new.sessao_id))
     or (new.cliente_id is not null and exists (select 1 from public.jogo_corridas where user_id = new.user_id and cliente_id = new.cliente_id))
     or exists (select 1 from public.jogo_corridas c where c.user_id = new.user_id and c.modo = new.modo and c.pontos = new.pontos
                and c.km = new.km and c.tempo_s = new.tempo_s and c.criado_em > now() - interval '30 minutes') then
    perform public.jogo_auditar(new.user_id, 'corrida', null, array['duplicada'],
      jsonb_build_object('modo', new.modo, 'pontos', new.pontos, 'km', new.km, 'tempo_s', new.tempo_s, 'sessao_id', new.sessao_id));
    return null;
  end if;

  -- impossível no jogo: recusa
  if new.km >= 0.05 and coalesce(new.tempo_s, 0) <= 0 then raise exception 'corrida sem tempo'; end if;
  if new.km > public.jogo_km_maximo(new.modo) then raise exception 'distância acima da prova'; end if;
  pace := case when new.km > 0 then new.tempo_s / new.km end;
  if new.km >= 0.5 and pace < 120 then raise exception 'ritmo impossível no jogo'; end if;

  -- sessão de largada
  if new.sessao_id is null then
    motivos := array_append(motivos, 'sem_sessao');
  else
    select * into s from public.jogo_corridas_sessoes where id = new.sessao_id;
    if not found or s.user_id <> new.user_id then
      motivos := array_append(motivos, 'sessao_invalida');
      new.sessao_id := null;
    else
      new.tempo_real_s := extract(epoch from now() - s.iniciada_em)::integer;
      if s.usada_em is null then update public.jogo_corridas_sessoes set usada_em = now() where id = s.id; end if;
      if s.modo <> new.modo then motivos := array_append(motivos, 'modo_diferente'); end if;
      -- o relógio do jogo anda no máximo 6x o real: folga de 10% e 15 s
      if new.tempo_real_s < new.tempo_s / 6.0 * 0.9 - 15 then motivos := array_append(motivos, 'tempo_real_curto'); end if;
    end if;
  end if;

  -- pontos acima do que as corridas reais mostram (teto antigo continua recusando acima de 400/km + 600)
  if new.pontos > new.km * 300 + 900 then motivos := array_append(motivos, 'pontos_altos'); end if;

  -- muito mais rápido que o nível do perfil (com gel o tempo todo, folga de 15%)
  if new.km >= 1 then
    select (perfil->>'xp')::numeric into xp from public.jogo_perfis
      where user_id = new.user_id and jsonb_typeof(perfil->'xp') = 'number';
    pace_gel := public.jogo_pace_do_xp(xp) * 390.0 / 450.0;
    if pace < pace_gel * 0.85 then motivos := array_append(motivos, 'pace_acima_do_nivel'); end if;
  end if;

  -- volume do dia (horário de Brasília)
  hoje := date_trunc('day', now() at time zone 'America/Sao_Paulo') at time zone 'America/Sao_Paulo';
  select count(*), coalesce(sum(pontos), 0) into dia_n, dia_pts from public.jogo_corridas where user_id = new.user_id and criado_em >= hoje;
  if dia_n + 1 > 40 or dia_pts + new.pontos > 40000 then motivos := array_append(motivos, 'volume_dia_alto'); end if;

  new.suspeita := motivos;
  if cardinality(motivos) > 0 and motivos <> array['sem_sessao'] then
    perform public.jogo_auditar(new.user_id, 'corrida', new.id::text, motivos,
      jsonb_build_object('modo', new.modo, 'pontos', new.pontos, 'km', new.km, 'tempo_s', new.tempo_s,
        'tempo_real_s', new.tempo_real_s, 'pace', round(pace), 'xp', xp));
  end if;
  return new;
end $$;
revoke all on function public.jogo_corridas_validar() from public, anon, authenticated;

drop trigger if exists jogo_corridas_limite on public.jogo_corridas;
drop trigger if exists jogo_corridas_validar on public.jogo_corridas;
create trigger jogo_corridas_validar before insert on public.jogo_corridas for each row execute function public.jogo_corridas_validar();
drop function if exists public.jogo_corridas_limite();

-- revisão humana: invalidar (tira do ranking) ou reabilitar uma corrida. Só pelo painel ou servidor.
create or replace function public.jogo_corrida_revisar(p_id bigint, p_invalidar boolean, p_nota text)
returns void language plpgsql security definer set search_path to '' as $$
declare u uuid;
begin
  update public.jogo_corridas set invalidada = p_invalidar where id = p_id returning user_id into u;
  if u is null then raise exception 'corrida não encontrada'; end if;
  update public.jogo_auditoria set revisado = true, nota = p_nota where origem = 'corrida' and ref = p_id::text;
  perform public.jogo_auditar(u, 'revisao', p_id::text, array[case when p_invalidar then 'invalidada' else 'reabilitada' end],
    jsonb_build_object('nota', p_nota));
end $$;
revoke all on function public.jogo_corrida_revisar(bigint, boolean, text) from public, anon, authenticated;
grant execute on function public.jogo_corrida_revisar(bigint, boolean, text) to service_role;

-- ── 5. Ranking: corrida invalidada por revisão não conta (nenhuma é invalidada sozinha) ─────────────────────
create or replace function public.jogo_ranking(p_periodo text default 'semana', p_amigos boolean default false)
returns table(posicao bigint, nome text, foto text, pontos bigint, corridas bigint, eu boolean)
language sql stable security definer set search_path to '' as $function$
  with desde as (
    select case when p_periodo = '30dias' then now() - interval '30 days'
      else (date_trunc('week', now() at time zone 'America/Sao_Paulo') at time zone 'America/Sao_Paulo') end as t
  ), soma as (
    select c.user_id, sum(c.pontos)::bigint pontos, count(*)::bigint corridas
    from public.jogo_corridas c, desde
    where c.criado_em >= desde.t and not c.invalidada
      and (not p_amigos or c.user_id = auth.uid() or c.user_id in (select a.amigo_id from public.jogo_amigos a where a.user_id = auth.uid()))
    group by c.user_id
  ), ordem as (
    select s.*, rank() over (order by s.pontos desc) posicao from soma s
  )
  select o.posicao, split_part(coalesce(p.nome, 'Corredor'), ' ', 1), p.foto, o.pontos, o.corridas, o.user_id = auth.uid()
  from ordem o left join public.jogo_perfis p on p.user_id = o.user_id
  where o.posicao <= 50 or o.user_id = auth.uid()
  order by o.posicao;
$function$;

create or replace function public.jogo_meus_amigos()
returns table(nome text, foto text, pontos_semana bigint)
language sql stable security definer set search_path to '' as $function$
  select split_part(coalesce(p.nome, 'Corredor'), ' ', 1), p.foto,
    coalesce((select sum(c.pontos) from public.jogo_corridas c where c.user_id = a.amigo_id and not c.invalidada
      and c.criado_em >= (date_trunc('week', now() at time zone 'America/Sao_Paulo') at time zone 'America/Sao_Paulo')), 0)::bigint
  from public.jogo_amigos a left join public.jogo_perfis p on p.user_id = a.amigo_id
  where a.user_id = auth.uid() order by 3 desc;
$function$;

create or replace function public.jogo_semana_passada()
returns table(semana date, posicao bigint)
language sql stable security definer set search_path to '' as $function$
  with lim as (
    select (date_trunc('week', now() at time zone 'America/Sao_Paulo') at time zone 'America/Sao_Paulo') as fim
  ), soma as (
    select c.user_id, sum(c.pontos) pontos from public.jogo_corridas c, lim
    where c.criado_em >= lim.fim - interval '7 days' and c.criado_em < lim.fim and not c.invalidada group by c.user_id
  ), ordem as (select soma.user_id, rank() over (order by soma.pontos desc) posicao from soma)
  select ((select fim from lim) - interval '7 days')::date, ordem.posicao from ordem where ordem.user_id = auth.uid();
$function$;

-- ── 6. Perfil: nome e foto vêm da conta Google; valores impossíveis recusados; saltos registrados ───────────
create table if not exists public.jogo_perfis_historico (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  em timestamptz not null default now(),
  xp numeric, moves numeric
);
create index if not exists jogo_perfis_historico_user on public.jogo_perfis_historico (user_id, em desc);
alter table public.jogo_perfis_historico enable row level security; -- sem política

create or replace function public.jogo_perfis_proteger()
returns trigger language plpgsql security definer set search_path to '' as $$
declare
  meta jsonb; xp_novo numeric; xp_velho numeric; mv_novo numeric; mv_velho numeric; xp_24h numeric; motivos text[] := '{}';
begin
  new.atualizado_em := now();
  -- nome e foto do ranking: os da conta Google, nunca o e-mail e nunca o que o aparelho mandar
  select u.raw_user_meta_data into meta from auth.users u where u.id = new.user_id;
  if meta is not null then
    new.nome := coalesce(nullif(meta->>'full_name', ''), nullif(meta->>'name', ''), 'Corredor');
    new.foto := coalesce(nullif(meta->>'avatar_url', ''), nullif(meta->>'picture', ''));
  end if;
  if new.nome is not null and new.nome like '%@%' then new.nome := 'Corredor'; end if;

  if jsonb_typeof(new.perfil) is distinct from 'object' then raise exception 'perfil inválido'; end if;
  if length(new.perfil::text) > 20000 then raise exception 'perfil grande demais'; end if;
  if new.perfil ? 'xp' and (jsonb_typeof(new.perfil->'xp') <> 'number' or (new.perfil->>'xp')::numeric < 0) then raise exception 'perfil inválido: xp'; end if;
  if new.perfil ? 'moves' and (jsonb_typeof(new.perfil->'moves') <> 'number' or (new.perfil->>'moves')::numeric < 0) then raise exception 'perfil inválido: moves'; end if;

  xp_novo := (new.perfil->>'xp')::numeric; mv_novo := (new.perfil->>'moves')::numeric;
  if tg_op = 'UPDATE' then
    xp_velho := case when jsonb_typeof(old.perfil->'xp') = 'number' then (old.perfil->>'xp')::numeric end;
    mv_velho := case when jsonb_typeof(old.perfil->'moves') = 'number' then (old.perfil->>'moves')::numeric end;
  end if;
  if xp_novo is not distinct from xp_velho and mv_novo is not distinct from mv_velho then return new; end if;

  -- saltos (só registro): uma maratona completa com bônus rende ~1.200 XP; um treino no topo, ~760
  if xp_velho is null and xp_novo > 20000 then motivos := array_append(motivos, 'perfil_inicial_alto'); end if;
  if xp_novo - xp_velho > 3000 then motivos := array_append(motivos, 'xp_salto'); end if;
  if mv_novo - mv_velho > 600 then motivos := array_append(motivos, 'moves_salto'); end if;
  select h.xp into xp_24h from public.jogo_perfis_historico h
    where h.user_id = new.user_id and h.em > now() - interval '24 hours' and h.xp is not null order by h.em limit 1;
  if xp_novo - coalesce(xp_24h, xp_velho) > 8000 then motivos := array_append(motivos, 'xp_dia_alto'); end if;

  insert into public.jogo_perfis_historico (user_id, xp, moves) values (new.user_id, xp_novo, mv_novo);
  if cardinality(motivos) > 0 then
    perform public.jogo_auditar(new.user_id, 'perfil', null, motivos,
      jsonb_build_object('xp_antes', xp_velho, 'xp', xp_novo, 'moves_antes', mv_velho, 'moves', mv_novo));
  end if;
  return new;
end $$;
revoke all on function public.jogo_perfis_proteger() from public, anon, authenticated;
drop trigger if exists jogo_perfis_proteger on public.jogo_perfis;
create trigger jogo_perfis_proteger before insert or update on public.jogo_perfis for each row execute function public.jogo_perfis_proteger();

-- ── 7. Fantasma: ritmo impossível recusado (o fantasma não entra no ranking, mas aparece para o amigo) ──────
create or replace function public.jogo_fantasmas_validar()
returns trigger language plpgsql security definer set search_path to '' as $$
declare fim numeric := new.amostras[cardinality(new.amostras)];
begin
  new.criado_em := now();
  if fim >= 500 and new.tempo_s / (fim / 1000.0) < 120 then raise exception 'ritmo impossível no jogo'; end if;
  if fim > 50000 then raise exception 'distância acima da prova'; end if;
  return new;
end $$;
revoke all on function public.jogo_fantasmas_validar() from public, anon, authenticated;
drop trigger if exists jogo_fantasmas_validar on public.jogo_fantasmas;
create trigger jogo_fantasmas_validar before insert on public.jogo_fantasmas for each row execute function public.jogo_fantasmas_validar();

-- ── 8. Strava: motivo de não contar e atividade manual (gravados pela função api/strava.js) ──────────────────
alter table public.jogo_strava_atividades
  add column if not exists motivo text,
  add column if not exists manual boolean not null default false;

-- nome e foto dos perfis que já existem passam pelo gatilho (tira o e-mail de quem aparecia com ele no ranking)
update public.jogo_perfis set nome = nome;

-- marca as corridas que já existem como "antes da etapa 1" (nenhuma vira suspeita retroativamente)
update public.jogo_corridas set suspeita = array['anterior_etapa1'] where sessao_id is null and suspeita = '{}';

-- o servidor (chave de serviço, nunca no aparelho) precisa ler as corridas para revisar
grant select on public.jogo_corridas, public.jogo_corridas_sessoes, public.jogo_perfis_historico to service_role;

commit;
