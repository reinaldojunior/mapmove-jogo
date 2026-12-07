-- Testes da etapa 1 (rodar depois de base-producao.sql, dados-antigos.sql e da migração).
-- Cada bloco simula o jogador logado (papel authenticated) como o Supabase faz.
\set ON_ERROR_STOP 1
create or replace function pg_temp.erro(p_sql text) returns text language plpgsql as $$
begin execute p_sql; return 'ok'; exception when others then return sqlerrm; end $$;
create or replace function pg_temp.eu(p text) returns void language sql as $$ select set_config('request.jwt.claim.sub', p, false) $$;
grant execute on all functions in schema pg_temp to authenticated, service_role;

-- A = conta antiga (Ana)
\set A '00000000-0000-0000-0000-00000000000a'
\set D '00000000-0000-0000-0000-00000000000d'

-- 1. corrida normal com largada no servidor: entra limpa
set role authenticated; select pg_temp.eu(:'A');
select public.jogo_iniciar_corrida('6K') as s1 \gset
reset role; update public.jogo_corridas_sessoes set iniciada_em = now() - interval '7 minutes' where id = :'s1';
set role authenticated;
insert into public.jogo_corridas (user_id, modo, pontos, km, tempo_s, concluiu, sessao_id, cliente_id)
  values (:'A', '6K', 2130, 6.12, 2391, true, :'s1', gen_random_uuid());
reset role;
do $$ declare r record; begin
  select * into r from public.jogo_corridas where modo = '6K' and tempo_real_s is not null order by id desc limit 1;
  assert r.suspeita = '{}', 'corrida normal não pode ficar suspeita: ' || r.suspeita::text;
  assert r.tempo_real_s between 400 and 440, 'tempo real medido no servidor';
  assert r.criado_em > now() - interval '1 minute';
  assert (select usada_em from public.jogo_corridas_sessoes where id = r.sessao_id) is not null;
  raise notice '1 ok: corrida normal entra sem suspeita (tempo real % s)', r.tempo_real_s;
end $$;

-- 2. reenvio da mesma corrida (mesma sessão): ignorado sem erro e registrado
set role authenticated;
insert into public.jogo_corridas (user_id, modo, pontos, km, tempo_s, concluiu, sessao_id) values (:'A', '6K', 2130, 6.12, 2391, true, :'s1');
-- reenvio de jogo antigo, sem sessão e com os mesmos números
insert into public.jogo_corridas (user_id, modo, pontos, km, tempo_s, concluiu) values (:'A', '6K', 2130, 6.12, 2391, true);
reset role;
do $$ begin
  assert (select count(*) from public.jogo_corridas where modo = '6K' and pontos = 2130 and criado_em > now() - interval '1 minute') = 1, 'duplicada não pode entrar';
  assert (select count(*) from public.jogo_auditoria where 'duplicada' = any(motivos)) = 2;
  raise notice '2 ok: reenvio ignorado e registrado';
end $$;

-- 3. jogo antigo (sem sessão): entra e conta no ranking, só marcado
set role authenticated;
insert into public.jogo_corridas (user_id, modo, pontos, km, tempo_s, concluiu) values (:'A', '5K', 1445, 4.94, 1434, true);
reset role;
do $$ begin
  assert (select suspeita from public.jogo_corridas order by id desc limit 1) = array['sem_sessao'];
  assert not exists (select 1 from public.jogo_auditoria where 'sem_sessao' = any(motivos)), 'sem sessão sozinho não enche a auditoria';
  raise notice '3 ok: jogo antigo continua entrando';
end $$;

-- 4. corrida mandada direto pela API, logo depois da largada: entra, mas vai para a auditoria
set role authenticated;
select public.jogo_iniciar_corrida('21K') as s2 \gset
insert into public.jogo_corridas (user_id, modo, pontos, km, tempo_s, concluiu, sessao_id) values (:'A', '21K', 5519, 20.93, 4500, true, :'s2');
reset role;
do $$ declare r record; begin
  select * into r from public.jogo_corridas order by id desc limit 1;
  assert 'tempo_real_curto' = any(r.suspeita), r.suspeita::text;
  assert 'pace_acima_do_nivel' = any(r.suspeita), 'Ana (xp 447, nível 6:24/km, com gel 5:33) fazendo 3:35/km: ' || r.suspeita::text;
  assert not r.invalidada, 'nada é invalidado sozinho';
  assert exists (select 1 from public.jogo_auditoria a where a.ref = r.id::text and 'tempo_real_curto' = any(a.motivos));
  raise notice '4 ok: suspeita registrada sem punição (%)', r.suspeita;
end $$;

-- 5. sessão de outro jogador ou de outro modo
set role authenticated; select pg_temp.eu(:'D');
select public.jogo_iniciar_corrida('10K') as s3 \gset
select pg_temp.eu(:'A');
insert into public.jogo_corridas (user_id, modo, pontos, km, tempo_s, concluiu, sessao_id) values (:'A', '10K', 500, 1.0, 300, false, :'s3');
reset role;
do $$ begin
  assert (select suspeita from public.jogo_corridas order by id desc limit 1) @> array['sessao_invalida'];
  assert (select sessao_id from public.jogo_corridas order by id desc limit 1) is null;
  raise notice '5 ok: sessão de outro jogador não vale';
end $$;

-- 6. impossível no jogo: recusado
set role authenticated;
select pg_temp.erro(format($q$insert into public.jogo_corridas (user_id, modo, pontos, km, tempo_s, concluiu) values (%L, '21K', 1000, 5, 400, false)$q$, :'A')) as e \gset
\echo 6a ritmo 1:20/km -> :e
select pg_temp.erro(format($q$insert into public.jogo_corridas (user_id, modo, pontos, km, tempo_s, concluiu) values (%L, '5K', 2000, 12, 4000, true)$q$, :'A')) as e \gset
\echo 6b 12 km num 5K -> :e
select pg_temp.erro(format($q$insert into public.jogo_corridas (user_id, modo, pontos, km, tempo_s, concluiu) values (%L, 'treino', 100, 2, 0, false)$q$, :'A')) as e \gset
\echo 6c sem tempo -> :e
select pg_temp.erro(format($q$insert into public.jogo_corridas (user_id, modo, pontos, km, tempo_s, concluiu) values (%L, '42K', 99999, 42, 12000, true)$q$, :'A')) as e \gset
\echo 6d pontos acima do teto -> :e
select pg_temp.erro(format($q$insert into public.jogo_corridas (user_id, modo, pontos, km, tempo_s, concluiu) values (%L, '21K', 100, 1, 300, false)$q$, :'D')) as e \gset
\echo 6e corrida em nome de outro -> :e
-- 7. campos do servidor: o aparelho não escreve
select pg_temp.erro(format($q$insert into public.jogo_corridas (user_id, modo, pontos, km, tempo_s, concluiu, criado_em) values (%L, '5K', 100, 1, 300, false, now() - interval '3 days')$q$, :'A')) as e \gset
\echo 7a criado_em -> :e
select pg_temp.erro(format($q$insert into public.jogo_corridas (user_id, modo, pontos, km, tempo_s, concluiu, suspeita) values (%L, '5K', 100, 1, 300, false, '{}')$q$, :'A')) as e \gset
\echo 7b suspeita -> :e
select pg_temp.erro($q$update public.jogo_corridas set pontos = 9 where true$q$) as e \gset
\echo 7c alterar corrida -> :e
select pg_temp.erro($q$delete from public.jogo_corridas where true$q$) as e \gset
\echo 7d apagar corrida -> :e
select pg_temp.erro($q$truncate public.jogo_corridas$q$) as e \gset
\echo 7e truncate -> :e
select pg_temp.erro($q$select public.jogo_corrida_revisar(1, true, 'x')$q$) as e \gset
\echo 7f invalidar pelo aparelho -> :e
select pg_temp.erro($q$select count(*) from public.jogo_auditoria$q$) as e \gset
\echo 7g ler auditoria -> :e
select pg_temp.erro($q$select count(*) from public.jogo_corridas_sessoes$q$) as e \gset
\echo 7h ler sessões -> :e
reset role;
do $$ begin
  assert (select count(*) from public.jogo_corridas where criado_em > now() - interval '1 minute') = 4, 'nenhuma corrida recusada pode ter entrado';
  raise notice '6/7 ok: impossíveis recusados e campos do servidor protegidos';
end $$;

-- 8. perfil
set role authenticated; select pg_temp.eu(:'A');
-- conta antiga salvando normal (como o jogo faz: upsert com nome e foto do aparelho)
insert into public.jogo_perfis (user_id, nome, foto, perfil, atualizado_em)
  values (:'A', 'Outro Nome', 'https://x/falso.png', '{"xp":600,"moves":40,"versao":1}', now() - interval '9 days')
  on conflict (user_id) do update set nome = excluded.nome, foto = excluded.foto, perfil = excluded.perfil, atualizado_em = excluded.atualizado_em;
select pg_temp.erro(format($q$update public.jogo_perfis set codigo = 'XXXXXX' where user_id = %L$q$, :'A')) as e \gset
\echo 8a trocar código de convite -> :e
select pg_temp.erro(format($q$update public.jogo_perfis set perfil = '{"xp":-5}' where user_id = %L$q$, :'A')) as e \gset
\echo 8b xp negativo -> :e
select pg_temp.erro(format($q$update public.jogo_perfis set perfil = '{"xp":"9999"}' where user_id = %L$q$, :'A')) as e \gset
\echo 8c xp em texto -> :e
select pg_temp.erro(format($q$update public.jogo_perfis set perfil = '[]' where user_id = %L$q$, :'A')) as e \gset
\echo 8d perfil que não é objeto -> :e
-- salto grande de XP: salva (sem punição) e registra
update public.jogo_perfis set perfil = '{"xp":50000,"moves":5000,"versao":1}' where user_id = :'A';
select pg_temp.erro(format($q$update public.jogo_perfis set perfil = '{"xp":1}' where user_id = %L$q$, :'D')) as e \gset
\echo 8e perfil de outro (linhas afetadas não aparecem, conferido abaixo) -> :e
select public.jogo_meu_codigo() as codigo_a \gset
\echo 8f código da Ana continua -> :codigo_a
reset role;
do $$ declare r record; begin
  select * into r from public.jogo_perfis where user_id = '00000000-0000-0000-0000-00000000000a';
  assert r.nome = 'Ana Teste' and r.foto = 'https://f/a.png', 'nome e foto vêm da conta Google: ' || r.nome;
  assert r.atualizado_em > now() - interval '1 minute', 'data do servidor';
  assert r.codigo = 'AAAAAA';
  assert (r.perfil->>'xp')::int = 50000, 'salto salva';
  assert exists (select 1 from public.jogo_auditoria where origem = 'perfil' and motivos @> array['xp_salto', 'moves_salto']);
  assert (select perfil->>'xp' from public.jogo_perfis where user_id = '00000000-0000-0000-0000-00000000000d') = '8773', 'perfil de outro intocado';
  assert (select nome from public.jogo_perfis where user_id = '00000000-0000-0000-0000-00000000000c') = 'Corredor', 'e-mail fora do ranking';
  raise notice '8 ok: perfil protegido, conta antiga salva, salto só registrado';
end $$;

-- 9. revisão humana: só o servidor invalida; a corrida invalidada sai do ranking
set role service_role;
select public.jogo_corrida_revisar((select max(id) from public.jogo_corridas where 'tempo_real_curto' = any(suspeita)), true, 'teste: largada e chegada no mesmo minuto');
reset role;
do $$ begin
  assert (select count(*) from public.jogo_corridas where invalidada) = 1;
  assert exists (select 1 from public.jogo_auditoria where origem = 'revisao' and motivos = array['invalidada']);
  raise notice '9 ok: revisão manual registrada';
end $$;

-- 10. fantasma
set role authenticated; select pg_temp.eu(:'A');
select pg_temp.erro(format($q$insert into public.jogo_fantasmas (user_id, prova, rotulo, tempo_s, passo_s, amostras) values (%L, 'p', '21K', 600, 10, '{0,10000,21097}')$q$, :'A')) as e \gset
\echo 10a fantasma 21K em 10 min -> :e
select pg_temp.erro(format($q$insert into public.jogo_fantasmas (user_id, prova, rotulo, tempo_s, passo_s, amostras) values (%L, 'p', '6K', 2391, 10, '{0,3000,6120}')$q$, :'A')) as e \gset
\echo 10b fantasma normal -> :e
reset role;

-- 11. Strava: a função do servidor grava motivo e manual
set role service_role;
insert into public.jogo_strava_atividades (activity_id, user_id, dia, km, km_valido, nome, tipo, inicio, segundos, motivo, manual)
  values (1, :'D', current_date, 30, 0, 'carro', 'Run', now(), 900, 'ritmo_de_veiculo', false);
reset role;
\echo 11 ok: colunas do Strava

-- 12. limites de envio continuam
reset role;
do $$ begin
  assert public.jogo_km_maximo('21K') = 24.65 and public.jogo_km_maximo('Mirim 5K') = 6.25 and public.jogo_km_maximo('treino') = 60;
  assert public.jogo_pace_do_xp(0) = 420 and public.jogo_pace_do_xp(447) = 384 and public.jogo_pace_do_xp(8773) = 253 and public.jogo_pace_do_xp(99999) = 180;
  raise notice '12 ok: tabelas de limite iguais às do jogo';
end $$;
