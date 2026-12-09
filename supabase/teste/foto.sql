-- Testes da foto escolhida (rodar depois de base-producao.sql, dados-antigos.sql, etapa 1 e 20261209_foto_escolhida.sql).
-- O jogador logado (papel authenticated) só manda perfil.fotoFonte; o endereço da foto sai do servidor.
\set ON_ERROR_STOP 1
create or replace function pg_temp.eu(p text) returns void language sql as $$ select set_config('request.jwt.claim.sub', p, false) $$;
create or replace function pg_temp.foto(p uuid) returns text language sql as $$ select coalesce(foto, '(nenhuma)') from public.jogo_perfis where user_id = p $$;
grant execute on all functions in schema pg_temp to authenticated;
\set A '00000000-0000-0000-0000-00000000000a'
\set B '00000000-0000-0000-0000-00000000000b'

set role authenticated; select pg_temp.eu(:'A');
update public.jogo_perfis set perfil = perfil - 'fotoFonte' where user_id = :'A';
reset role; select '1 sem escolha (Google)' as caso, pg_temp.foto(:'A');

set role authenticated;
update public.jogo_perfis set perfil = perfil || '{"fotoFonte":"strava"}' where user_id = :'A';
reset role; select '2 Strava sem conexão (Google)' as caso, pg_temp.foto(:'A');

insert into public.jogo_strava (user_id, athlete_id, nome, access_token, refresh_token, expires_at, foto)
  values (:'A', 1, 'Ana', 't', 'r', 0, 'https://dgalywyr863hv.cloudfront.net/pictures/athletes/1/2/3/large.jpg');
set role authenticated;
update public.jogo_perfis set perfil = perfil || '{"fotoFonte":"strava"}' where user_id = :'A';
reset role; select '3 Strava conectado' as caso, pg_temp.foto(:'A');

update public.jogo_strava set foto = 'javascript:alert(1)' where user_id = :'A';
set role authenticated;
update public.jogo_perfis set perfil = perfil || '{"fotoFonte":"strava"}' where user_id = :'A';
reset role; select '4 Strava com endereço estranho (Google)' as caso, pg_temp.foto(:'A');

set role authenticated;
update public.jogo_perfis set perfil = perfil || '{"fotoFonte":"avatar","personagem":"corredora"}' where user_id = :'A';
reset role; select '5 avatar (opção que saiu: Google)' as caso, pg_temp.foto(:'A');

set role authenticated;
update public.jogo_perfis set perfil = perfil || '{"fotoFonte":"avatar","personagem":"../../x"}' where user_id = :'A';
reset role; select '6 avatar com nome estranho (Google)' as caso, pg_temp.foto(:'A');

set role authenticated;
update public.jogo_perfis set perfil = (perfil - 'personagem') || '{"fotoFonte":"avatar"}' where user_id = :'A';
reset role; select '7 avatar sem personagem (Google)' as caso, pg_temp.foto(:'A');

set role authenticated;
update public.jogo_perfis set foto = 'https://golpe.exemplo/x.png', perfil = perfil || '{"fotoFonte":"google"}' where user_id = :'A';
reset role; select '8 aparelho mandando endereço (Google)' as caso, pg_temp.foto(:'A');

set role authenticated; select pg_temp.eu(:'B');
update public.jogo_perfis set perfil = perfil || '{"fotoFonte":"avatar","personagem":"maratonista"}' where user_id = :'B';
reset role; select '9 conta sem foto no Google, com avatar (nenhuma)' as caso, pg_temp.foto(:'B');

select '10 xp e moves intactos' as caso, (perfil->>'xp') || ' / ' || (perfil->>'moves') from public.jogo_perfis where user_id = :'A';
set role authenticated; select pg_temp.eu(:'A');
select '11 ranking da semana' as caso, nome, foto from public.jogo_ranking('semana', false) where nome in ('Ana', 'Bruno');
reset role;
