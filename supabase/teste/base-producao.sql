-- Réplica do esquema do jogo no Supabase de produção (lida em 07/12/2026, só leitura), para testar migrações
-- num Postgres local. Inclui um "auth" mínimo do Supabase: papéis anon/authenticated/service_role,
-- auth.users e auth.uid() (lido de request.jwt.claim.sub, como no Supabase).
create extension if not exists pgcrypto;
do $$ begin
  create role anon nologin; exception when duplicate_object then null; end $$;
do $$ begin
  create role authenticated nologin; exception when duplicate_object then null; end $$;
do $$ begin
  create role service_role nologin bypassrls; exception when duplicate_object then null; end $$;
create schema if not exists auth;
grant usage on schema auth to anon, authenticated, service_role;
grant usage on schema public to anon, authenticated, service_role;
create table if not exists auth.users (id uuid primary key, email text, raw_user_meta_data jsonb default '{}'::jsonb);
create or replace function auth.uid() returns uuid language sql stable as
$$ select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
grant execute on function auth.uid() to anon, authenticated, service_role;

create table public.jogo_perfis (
  user_id uuid primary key references auth.users(id) on delete cascade,
  nome text, foto text, perfil jsonb not null default '{}'::jsonb,
  atualizado_em timestamptz not null default now(), codigo text unique);
create table public.jogo_corridas (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  criado_em timestamptz not null default now(), modo text not null,
  pontos integer not null check (pontos >= 0),
  km numeric not null check (km >= 0 and km <= 60),
  tempo_s integer not null default 0 check (tempo_s >= 0),
  concluiu boolean not null default false,
  constraint jogo_corridas_pontos_plausiveis check (pontos::numeric <= km * 400 + 600));
create index jogo_corridas_user_data on public.jogo_corridas (user_id, criado_em desc);
create index jogo_corridas_data on public.jogo_corridas (criado_em desc);
create table public.jogo_amigos (
  user_id uuid not null references auth.users(id) on delete cascade,
  amigo_id uuid not null references auth.users(id) on delete cascade,
  criado_em timestamptz not null default now(), primary key (user_id, amigo_id), check (user_id <> amigo_id));
create table public.jogo_fantasmas (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  prova text not null, rotulo text not null,
  tempo_s integer not null check (tempo_s > 0 and tempo_s < 36000),
  passo_s integer not null default 10 check (passo_s >= 1 and passo_s <= 60),
  amostras real[] not null check (cardinality(amostras) >= 2 and cardinality(amostras) <= 4000),
  criado_em timestamptz not null default now());
create index jogo_fantasmas_user on public.jogo_fantasmas (user_id, criado_em desc);
create table public.jogo_strava (
  user_id uuid primary key references auth.users(id) on delete cascade,
  athlete_id bigint not null, nome text, access_token text not null, refresh_token text not null,
  expires_at bigint not null, conectado_em timestamptz not null default now(), ultima_sync timestamptz);
create table public.jogo_strava_atividades (
  activity_id bigint primary key, user_id uuid not null references auth.users(id) on delete cascade,
  dia date not null, km numeric not null, km_valido numeric not null, criado_em timestamptz not null default now(),
  nome text, tipo text, inicio timestamptz, segundos integer);
create index jogo_strava_atividades_user_dia on public.jogo_strava_atividades (user_id, dia);

alter table public.jogo_perfis enable row level security;
alter table public.jogo_corridas enable row level security;
alter table public.jogo_amigos enable row level security;
alter table public.jogo_fantasmas enable row level security;
alter table public.jogo_strava enable row level security;
alter table public.jogo_strava_atividades enable row level security;

create policy "jogo_amigos: ler os próprios" on public.jogo_amigos for select to authenticated using ((select auth.uid()) = user_id);
create policy "jogo_amigos: remover os próprios" on public.jogo_amigos for delete to authenticated using ((select auth.uid()) = user_id);
create policy "jogo_corridas: criar a própria" on public.jogo_corridas for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "jogo_corridas: ler a própria" on public.jogo_corridas for select to authenticated using ((select auth.uid()) = user_id);
create policy "jogo_fantasmas: criar o próprio" on public.jogo_fantasmas for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "jogo_fantasmas: ler o próprio" on public.jogo_fantasmas for select to authenticated using ((select auth.uid()) = user_id);
create policy "jogo_perfis: alterar o próprio" on public.jogo_perfis for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "jogo_perfis: criar o próprio" on public.jogo_perfis for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "jogo_perfis: ler o próprio" on public.jogo_perfis for select to authenticated using ((select auth.uid()) = user_id);

-- permissões como estão em produção
grant delete, references, select, trigger, truncate on public.jogo_amigos to authenticated;
grant insert, references, select, trigger, truncate on public.jogo_corridas to authenticated;
grant insert, references, select, trigger, truncate on public.jogo_fantasmas to authenticated;
grant references, trigger, truncate on public.jogo_perfis to anon;
grant insert, references, select, trigger, truncate, update on public.jogo_perfis to authenticated;
grant references, trigger, truncate on public.jogo_amigos, public.jogo_corridas, public.jogo_fantasmas, public.jogo_perfis to service_role;
grant all on public.jogo_strava, public.jogo_strava_atividades to service_role;

create or replace function public.jogo_corridas_limite() returns trigger language plpgsql security definer set search_path to '' as $function$
begin
  if (select count(*) from public.jogo_corridas where user_id = new.user_id and criado_em > now() - interval '1 hour') >= 20 then
    raise exception 'muitas corridas em pouco tempo';
  end if;
  return new;
end $function$;
revoke all on function public.jogo_corridas_limite() from public;
create trigger jogo_corridas_limite before insert on public.jogo_corridas for each row execute function public.jogo_corridas_limite();

create or replace function public.jogo_adicionar_amigo(p_codigo text) returns text language plpgsql security definer set search_path to '' as $function$
declare eu uuid := auth.uid(); outro uuid; nome text;
begin
  if eu is null then raise exception 'entre com o Google'; end if;
  select jp.user_id, split_part(coalesce(jp.nome, 'Corredor'), ' ', 1) into outro, nome from public.jogo_perfis jp where jp.codigo = upper(trim(p_codigo));
  if outro is null then raise exception 'código não encontrado'; end if;
  if outro = eu then raise exception 'esse é o seu código'; end if;
  insert into public.jogo_amigos (user_id, amigo_id) values (eu, outro), (outro, eu) on conflict do nothing;
  return nome;
end $function$;

create or replace function public.jogo_fantasma(p_id uuid) returns table(nome text, prova text, rotulo text, tempo_s integer, passo_s integer, amostras real[])
language sql stable security definer set search_path to '' as $function$
  select split_part(coalesce(p.nome, 'Corredor'), ' ', 1), f.prova, f.rotulo, f.tempo_s, f.passo_s, f.amostras
  from public.jogo_fantasmas f left join public.jogo_perfis p on p.user_id = f.user_id
  where f.id = p_id;
$function$;

create or replace function public.jogo_meu_codigo() returns text language plpgsql security definer set search_path to '' as $function$
declare eu uuid := auth.uid(); c text; letras text := 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; i int;
begin
  if eu is null then raise exception 'entre com o Google'; end if;
  select codigo into c from public.jogo_perfis where user_id = eu;
  if c is not null then return c; end if;
  loop
    c := '';
    for i in 1..6 loop c := c || substr(letras, 1 + floor(random() * length(letras))::int, 1); end loop;
    exit when not exists (select 1 from public.jogo_perfis where codigo = c);
  end loop;
  insert into public.jogo_perfis (user_id, codigo) values (eu, c)
    on conflict (user_id) do update set codigo = coalesce(public.jogo_perfis.codigo, excluded.codigo);
  select codigo into c from public.jogo_perfis where user_id = eu;
  return c;
end $function$;

create or replace function public.jogo_meus_amigos() returns table(nome text, foto text, pontos_semana bigint)
language sql stable security definer set search_path to '' as $function$
  select split_part(coalesce(p.nome, 'Corredor'), ' ', 1), p.foto,
    coalesce((select sum(c.pontos) from public.jogo_corridas c where c.user_id = a.amigo_id
      and c.criado_em >= (date_trunc('week', now() at time zone 'America/Sao_Paulo') at time zone 'America/Sao_Paulo')), 0)::bigint
  from public.jogo_amigos a left join public.jogo_perfis p on p.user_id = a.amigo_id
  where a.user_id = auth.uid() order by 3 desc;
$function$;

create or replace function public.jogo_quem_convidou(p_codigo text) returns table(nome text, foto text, ja_amigos boolean, eu_mesmo boolean)
language sql stable security definer set search_path to '' as $function$
  select split_part(coalesce(p.nome, 'Corredor'), ' ', 1), p.foto,
    exists (select 1 from public.jogo_amigos a where a.user_id = auth.uid() and a.amigo_id = p.user_id),
    p.user_id = auth.uid()
  from public.jogo_perfis p where p.codigo = upper(trim(p_codigo));
$function$;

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

revoke all on function public.jogo_adicionar_amigo(text), public.jogo_meu_codigo(), public.jogo_meus_amigos(),
  public.jogo_quem_convidou(text), public.jogo_ranking(text, boolean), public.jogo_semana_passada(), public.jogo_fantasma(uuid) from public;
grant execute on function public.jogo_adicionar_amigo(text), public.jogo_meu_codigo(), public.jogo_meus_amigos(),
  public.jogo_quem_convidou(text), public.jogo_ranking(text, boolean), public.jogo_semana_passada() to authenticated;
grant execute on function public.jogo_fantasma(uuid) to anon, authenticated;
