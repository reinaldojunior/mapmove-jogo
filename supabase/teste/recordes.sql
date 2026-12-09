-- Testes dos melhores tempos por prova (rodar depois de base-producao.sql, dados-antigos.sql, etapa 1 e
-- 20261210_recordes_prova.sql). Grava como o jogo grava (papel authenticated) e lê como o jogo lê.
\set ON_ERROR_STOP 1
\pset format unaligned
\pset tuples_only on
create or replace function pg_temp.eu(p text) returns void language sql as $$ select set_config('request.jwt.claim.sub', p, false) $$;
create or replace function pg_temp.correr(u text, prova text, modo text, km numeric, tempo int, concluiu boolean default true) returns void
  language plpgsql as $$ begin
  perform set_config('request.jwt.claim.sub', u, false);
  insert into public.jogo_corridas (user_id, modo, pontos, km, tempo_s, concluiu, prova) values (u::uuid, modo, round(km * 100), km, tempo, concluiu, prova);
end $$;
grant execute on all functions in schema pg_temp to authenticated;
\set A '00000000-0000-0000-0000-00000000000a'
\set B '00000000-0000-0000-0000-00000000000b'
\set C '00000000-0000-0000-0000-00000000000c'
\set D '00000000-0000-0000-0000-00000000000d'
\set VK 'vikings-run-2027-2027-01-23'
\set MI 'corrida-upar-2026-11-28'
-- Bruno e os atletas extras com nível alto (tempos rápidos não ficam marcados como acima do nível)
update public.jogo_perfis set perfil = jsonb_set(perfil, '{xp}', '40000') where user_id = :'B';
set role authenticated;
-- Vikings 5K: Ana corre duas vezes (vale a melhor), Bruno, Duda; Corredor sem nome
select pg_temp.correr(:'A', :'VK', '5K', 4.92, 1500);
select pg_temp.correr(:'A', :'VK', '5K', 4.92, 1400);
select pg_temp.correr(:'B', :'VK', '5K', 4.92, 1450);
select pg_temp.correr(:'D', :'VK', '5K', 4.92, 1300);
select pg_temp.correr(:'C', :'VK', '5K', 4.92, 1600);
-- não valem: não concluiu, distância curta (concluiu falso no aparelho), outra prova com o mesmo 5K
select pg_temp.correr(:'B', :'VK', '5K', 2.10, 400, false);
select pg_temp.correr(:'B', :'VK', '5K', 3.00, 900, true);
select pg_temp.correr(:'B', :'MI', '5K', 4.94, 1000);
reset role;
\echo == 1 Vikings 5K visto pela Ana (Duda, Ana, Bruno, Corredor) ==
set role authenticated; select pg_temp.eu(:'A') \g /dev/null
select posicao, nome, tempo_s, eu from public.jogo_recordes_prova(:'VK', '5K');
reset role;
\echo == 2 Parque do Mirim 5K (só o Bruno; o 5K da Vikings não entra) ==
set role anon;
select posicao, nome, tempo_s, eu from public.jogo_recordes_prova(:'MI', '5K');
reset role;
\echo == 3 corrida invalidada pela revisão sai do ranking (Duda) ==
update public.jogo_corridas set invalidada = true where user_id = :'D' and prova = :'VK';
set role anon; select posicao, nome, tempo_s from public.jogo_recordes_prova(:'VK', '5K'); reset role;
\echo == 4 marca grave (tempo real curto) não entra; sem largada no servidor entra ==
update public.jogo_corridas set suspeita = array['tempo_real_curto'] where user_id = :'A' and tempo_s = 1400;
set role anon; select posicao, nome, tempo_s from public.jogo_recordes_prova(:'VK', '5K'); reset role;
\echo == 5 top 5 e a linha de quem está fora dele ==
insert into auth.users (id, email, raw_user_meta_data) select ('00000000-0000-0000-0000-0000000001' || lpad(i::text, 2, '0'))::uuid, 'x' || i || '@t', jsonb_build_object('full_name', 'Atleta' || i) from generate_series(1, 6) i;
insert into public.jogo_perfis (user_id, nome, perfil, codigo) select ('00000000-0000-0000-0000-0000000001' || lpad(i::text, 2, '0'))::uuid, 'x', '{"xp":40000}', 'X' || i || 'XXXXX' from generate_series(1, 6) i;
set role authenticated;
select pg_temp.correr('00000000-0000-0000-0000-0000000001' || lpad(i::text, 2, '0'), :'VK', '5K', 4.92, 1100 + i * 10) from generate_series(1, 6) i \g /dev/null
select pg_temp.eu(:'C') \g /dev/null
select posicao, nome, tempo_s, eu from public.jogo_recordes_prova(:'VK', '5K');
reset role;
\echo == 6 prova com formato estranho é recusada ==
set role authenticated;
do $$ begin
  perform pg_temp.correr('00000000-0000-0000-0000-00000000000a', 'X; drop', '5K', 4.9, 1500);
  raise notice 'ERRO: aceitou';
exception when check_violation then raise notice 'recusada (ok)'; end $$;
reset role;
\echo == 7 jogo antigo (sem a coluna prova) continua gravando ==
set role authenticated; select pg_temp.eu(:'B') \g /dev/null
insert into public.jogo_corridas (user_id, modo, pontos, km, tempo_s, concluiu) values (:'B', '10K', 900, 9.5, 3000, true);
reset role;
select 'gravou: ' || count(*) from public.jogo_corridas where user_id = :'B' and modo = '10K' and prova is null and criado_em > now() - interval '1 minute';
