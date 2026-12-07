-- Desfaz 20261207_etapa1_protecao.sql e volta o banco ao estado de 07/12/2026 (antes da etapa 1).
-- As colunas novas e as tabelas de auditoria e histórico são apagadas junto com o que registraram.
-- Publicar o código antigo do jogo (e da api/strava.js) ANTES de rodar isto.
begin;
drop trigger if exists jogo_corridas_validar on public.jogo_corridas;
drop trigger if exists jogo_perfis_proteger on public.jogo_perfis;
drop trigger if exists jogo_fantasmas_validar on public.jogo_fantasmas;
drop function if exists public.jogo_corridas_validar(), public.jogo_perfis_proteger(), public.jogo_fantasmas_validar(),
  public.jogo_corrida_revisar(bigint, boolean, text), public.jogo_iniciar_corrida(text), public.jogo_pace_do_xp(numeric),
  public.jogo_km_maximo(text), public.jogo_auditar(uuid, text, text, text[], jsonb);
drop table if exists public.jogo_auditoria, public.jogo_corridas_sessoes, public.jogo_perfis_historico;
drop index if exists public.jogo_corridas_sessao, public.jogo_corridas_cliente;
alter table public.jogo_corridas drop column if exists sessao_id, drop column if exists cliente_id,
  drop column if exists tempo_real_s, drop column if exists suspeita, drop column if exists invalidada;
alter table public.jogo_strava_atividades drop column if exists motivo, drop column if exists manual;

create or replace function public.jogo_corridas_limite() returns trigger language plpgsql security definer set search_path to '' as $function$
begin
  if (select count(*) from public.jogo_corridas where user_id = new.user_id and criado_em > now() - interval '1 hour') >= 20 then
    raise exception 'muitas corridas em pouco tempo';
  end if;
  return new;
end $function$;
revoke all on function public.jogo_corridas_limite() from public;
create trigger jogo_corridas_limite before insert on public.jogo_corridas for each row execute function public.jogo_corridas_limite();

create or replace function public.jogo_ranking(p_periodo text default 'semana', p_amigos boolean default false)
returns table(posicao bigint, nome text, foto text, pontos bigint, corridas bigint, eu boolean)
language sql stable security definer set search_path to '' as $function$
  with desde as (
    select case when p_periodo = '30dias' then now() - interval '30 days'
      else (date_trunc('week', now() at time zone 'America/Sao_Paulo') at time zone 'America/Sao_Paulo') end as t
  ), soma as (
    select c.user_id, sum(c.pontos)::bigint pontos, count(*)::bigint corridas
    from public.jogo_corridas c, desde
    where c.criado_em >= desde.t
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
create or replace function public.jogo_meus_amigos() returns table(nome text, foto text, pontos_semana bigint)
language sql stable security definer set search_path to '' as $function$
  select split_part(coalesce(p.nome, 'Corredor'), ' ', 1), p.foto,
    coalesce((select sum(c.pontos) from public.jogo_corridas c where c.user_id = a.amigo_id
      and c.criado_em >= (date_trunc('week', now() at time zone 'America/Sao_Paulo') at time zone 'America/Sao_Paulo')), 0)::bigint
  from public.jogo_amigos a left join public.jogo_perfis p on p.user_id = a.amigo_id
  where a.user_id = auth.uid() order by 3 desc;
$function$;
create or replace function public.jogo_semana_passada() returns table(semana date, posicao bigint)
language sql stable security definer set search_path to '' as $function$
  with lim as (
    select (date_trunc('week', now() at time zone 'America/Sao_Paulo') at time zone 'America/Sao_Paulo') as fim
  ), soma as (
    select c.user_id, sum(c.pontos) pontos from public.jogo_corridas c, lim
    where c.criado_em >= lim.fim - interval '7 days' and c.criado_em < lim.fim group by c.user_id
  ), ordem as (select soma.user_id, rank() over (order by soma.pontos desc) posicao from soma)
  select ((select fim from lim) - interval '7 days')::date, ordem.posicao from ordem where ordem.user_id = auth.uid();
$function$;

-- permissões como estavam
grant insert, references, trigger, truncate on public.jogo_corridas to authenticated;
grant insert, update, references, trigger, truncate on public.jogo_perfis to authenticated;
grant references, trigger, truncate on public.jogo_perfis to anon;
grant insert, references, trigger, truncate on public.jogo_fantasmas to authenticated;
grant references, trigger, truncate on public.jogo_amigos to authenticated;
grant references, trigger, truncate on public.jogo_amigos, public.jogo_corridas, public.jogo_fantasmas, public.jogo_perfis to service_role;
commit;
