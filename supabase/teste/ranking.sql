-- saída do ranking vista por cada jogador (para comparar antes e depois da migração)
\pset format unaligned
\pset tuples_only on
set role authenticated;
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-00000000000a', false);
select 'semana', * from public.jogo_ranking('semana', false);
select '30dias', * from public.jogo_ranking('30dias', false);
select 'amigosA', * from public.jogo_ranking('semana', true);
select 'meusAmigosA', * from public.jogo_meus_amigos();
select 'convidou', * from public.jogo_quem_convidou('dddddd');
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-00000000000d', false);
select 'meusAmigosD', * from public.jogo_meus_amigos();
select 'codigoD', public.jogo_meu_codigo();
select 'perfilD', perfil->>'xp' from public.jogo_perfis;
reset role;
