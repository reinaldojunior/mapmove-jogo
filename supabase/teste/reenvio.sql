-- As corridas reais de hoje, mandadas de novo pelo jogo antigo (sem largada) depois da migração:
-- nenhuma pode ser recusada. Mostra o que cada uma ganharia de marca.
\set ON_ERROR_STOP 1
create temp table reenvio as select user_id, modo, pontos, km, tempo_s, concluiu from public.jogo_corridas order by criado_em;
grant select on reenvio to authenticated;
delete from public.jogo_corridas;
do $$ declare r record; n int := 0; begin
  for r in select * from reenvio loop
    perform set_config('request.jwt.claim.sub', r.user_id::text, true);
    set local role authenticated;
    insert into public.jogo_corridas (user_id, modo, pontos, km, tempo_s, concluiu) values (r.user_id, r.modo, r.pontos, r.km, r.tempo_s, r.concluiu);
    reset role;
    n := n + 1;
  end loop;
  assert (select count(*) from public.jogo_corridas) = n, 'alguma corrida real foi recusada';
  raise notice 'reenvio ok: % de % corridas reais aceitas', (select count(*) from public.jogo_corridas), n;
end $$;
\pset format aligned
select array_to_string(suspeita, ',') as marcas, count(*) from public.jogo_corridas group by 1 order by 1;
