-- Mapmove Run · Melhores tempos de cada prova (top 5 de todos os tempos, por prova e distância)
-- Depende da etapa 1 (20261207_etapa1_protecao.sql). Pode rodar antes de publicar o jogo: a coluna nova é opcional
-- e o jogo antigo continua gravando sem ela.
-- As corridas antigas não têm a prova anotada (o 5K existe no Parque do Mirim e na Vikings Run): o ranking começa
-- a partir das corridas gravadas pelo jogo novo.
-- Desfazer: supabase/migrations/20261210_recordes_prova.desfazer.sql

begin;

do $$ begin
  if to_regclass('public.jogo_corridas_sessoes') is null or to_regprocedure('public.jogo_auditar(uuid, text, text, text[], jsonb)') is null then
    raise exception 'Aplique antes a etapa 1 (20261207_etapa1_protecao.sql). Nada foi alterado.';
  end if;
end $$;

-- prova da corrida (slug do Portal, ex.: vikings-run-2027-2027-01-23); null = treino ou corrida antiga
alter table public.jogo_corridas add column if not exists prova text;
alter table public.jogo_corridas drop constraint if exists jogo_corridas_prova_formato;
alter table public.jogo_corridas add constraint jogo_corridas_prova_formato check (prova is null or prova ~ '^[a-z0-9-]{1,80}$');
grant insert (prova) on public.jogo_corridas to authenticated;
create index if not exists jogo_corridas_prova_tempo on public.jogo_corridas (prova, modo, tempo_s) where prova is not null and concluiu;

-- top 5 da prova e distância: o melhor tempo de cada jogador, só corrida concluída, com pelo menos 90% da distância
-- da prova, não invalidada e sem marca grave da etapa 1 (sem largada no servidor ainda vale: pode ter sido falta de
-- rede). Também devolve a linha do próprio jogador quando ele está fora do top 5.
create or replace function public.jogo_recordes_prova(p_prova text, p_modo text)
returns table(posicao bigint, nome text, foto text, tempo_s integer, quando timestamptz, eu boolean)
language sql stable security definer set search_path to '' as $function$
  with rotulo as (
    select (select replace(m[1], ',', '.')::numeric from regexp_match(coalesce(p_modo, ''), '(\d+(?:[.,]\d+)?)\s*[kK]') m) as km
  ), validas as (
    select c.user_id, c.tempo_s, c.criado_em
    from public.jogo_corridas c, rotulo r
    where c.prova = p_prova and c.modo = p_modo and c.concluiu and not c.invalidada
      and c.tempo_s > 0 and r.km is not null and c.km >= r.km * 0.9
      and not (coalesce(c.suspeita, '{}') && array['sessao_invalida', 'modo_diferente', 'tempo_real_curto', 'pontos_altos', 'pace_acima_do_nivel'])
  ), melhor as (
    select distinct on (v.user_id) v.user_id, v.tempo_s, v.criado_em
    from validas v order by v.user_id, v.tempo_s, v.criado_em
  ), ordem as (
    select m.*, rank() over (order by m.tempo_s, m.criado_em) as posicao from melhor m
  )
  select o.posicao, split_part(coalesce(p.nome, 'Corredor'), ' ', 1), p.foto, o.tempo_s, o.criado_em, o.user_id = auth.uid()
  from ordem o left join public.jogo_perfis p on p.user_id = o.user_id
  where o.posicao <= 5 or o.user_id = auth.uid()
  order by o.posicao;
$function$;
revoke all on function public.jogo_recordes_prova(text, text) from public;
grant execute on function public.jogo_recordes_prova(text, text) to anon, authenticated;

commit;
