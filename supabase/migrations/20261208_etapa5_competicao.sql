-- Etapa 5: competição nivelada — ranking por divisão e por prova.
-- Não altera tabelas existentes; só adiciona uma nova função de leitura.
-- Desfazer: DROP FUNCTION public.jogo_ranking_v2;

-- ── jogo_ranking_v2: ranking com filtro opcional por divisão e por modo de prova ──────────────────────────
-- Divisão = nível do jogador calculado pelo XP do perfil (mesmo critério de src/perfil.js):
--   0 Iniciante   (XP <  1322)
--   1 Intermediário (1322 ≤ XP < 3867)
--   2 Avançado    (3867 ≤ XP < 10195)
--   3 Sub-elite   (10195 ≤ XP < 31730)
--   4 Elite       (XP ≥ 31730)
create or replace function public.jogo_ranking_v2(
  p_periodo  text    default 'semana',
  p_divisao  int     default null,     -- null = todos os níveis; 0–4 = filtrar pela divisão
  p_modo     text    default null      -- null = todas as corridas; ex.: '21K' = só essa prova
)
returns table(
  posicao   bigint,
  nome      text,
  foto      text,
  pontos    bigint,
  corridas  bigint,
  eu        boolean,
  divisao   int
)
language sql stable security definer set search_path to '' as $function$
  with desde as (
    select case
      when p_periodo = '30dias' then now() - interval '30 days'
      else (date_trunc('week', now() at time zone 'America/Sao_Paulo') at time zone 'America/Sao_Paulo')
    end as t
  ),
  -- divisão de cada jogador calculada do XP salvo no perfil
  div_jogador as (
    select
      user_id,
      case
        when coalesce((perfil->>'xp')::numeric, 0) >= 31730 then 4
        when coalesce((perfil->>'xp')::numeric, 0) >= 10195 then 3
        when coalesce((perfil->>'xp')::numeric, 0) >= 3867  then 2
        when coalesce((perfil->>'xp')::numeric, 0) >= 1322  then 1
        else 0
      end as divisao
    from public.jogo_perfis
  ),
  soma as (
    select c.user_id,
      sum(c.pontos)::bigint  as pontos,
      count(*)::bigint       as corridas
    from public.jogo_corridas c, desde
    where c.criado_em >= desde.t
      and not c.invalidada
      -- filtro por modo/prova: compara com o sufixo "21K", "10K" etc. dentro do campo modo
      and (p_modo is null or c.modo ilike ('%' || p_modo || '%'))
    group by c.user_id
  ),
  -- filtrar por divisão (se informada) e calcular ranking
  ordem as (
    select s.user_id, s.pontos, s.corridas,
      coalesce(d.divisao, 0) as divisao,
      rank() over (order by s.pontos desc) as posicao
    from soma s
    left join div_jogador d on d.user_id = s.user_id
    where p_divisao is null or coalesce(d.divisao, 0) = p_divisao
  )
  select
    o.posicao,
    split_part(coalesce(p.nome, 'Corredor'), ' ', 1),
    p.foto,
    o.pontos,
    o.corridas,
    o.user_id = auth.uid(),
    o.divisao
  from ordem o
  left join public.jogo_perfis p on p.user_id = o.user_id
  where o.posicao <= 50 or o.user_id = auth.uid()
  order by o.posicao;
$function$;

grant execute on function public.jogo_ranking_v2(text, int, text) to authenticated, anon;
