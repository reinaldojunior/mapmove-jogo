-- Mapmove Run · Foto escolhida pelo jogador (Google, Strava ou o rosto do personagem) no ranking e nos amigos
-- Depende da etapa 1 (20261207_etapa1_protecao.sql), que já deve estar aplicada.
-- Ordem: publicar o jogo (traz public/avatares/*.png e a api/strava.js que grava a foto do Strava) e depois rodar isto.
-- Nenhuma imagem é guardada no banco: só o endereço da foto do Strava, que o próprio Strava hospeda.
-- Desfazer: supabase/migrations/20261209_foto_escolhida.desfazer.sql

begin;

-- sem a etapa 1 o gatilho novo quebraria o salvar do perfil: para tudo antes de mudar qualquer coisa
do $$ begin
  if to_regclass('public.jogo_perfis_historico') is null or to_regprocedure('public.jogo_auditar(uuid, text, text, text[], jsonb)') is null then
    raise exception 'Aplique antes a etapa 1 (20261207_etapa1_protecao.sql). Nada foi alterado.';
  end if;
end $$;

-- foto do atleta no Strava (gravada pela api/strava.js ao conectar; só o servidor lê esta tabela)
alter table public.jogo_strava add column if not exists foto text;

-- o gatilho do perfil passa a respeitar a escolha (antes: sempre a do Google)
create or replace function public.jogo_perfis_proteger()
returns trigger language plpgsql security definer set search_path to '' as $$
declare
  meta jsonb; fonte text; foto_strava text; personagem text; xp_novo numeric; xp_velho numeric; mv_novo numeric; mv_velho numeric; xp_24h numeric; motivos text[] := '{}';
begin
  new.atualizado_em := now();
  -- nome e foto do ranking: os da conta Google, nunca o e-mail e nunca um endereço que o aparelho mandar
  select u.raw_user_meta_data into meta from auth.users u where u.id = new.user_id;
  if meta is not null then
    new.nome := coalesce(nullif(meta->>'full_name', ''), nullif(meta->>'name', ''), 'Corredor');
    new.foto := coalesce(nullif(meta->>'avatar_url', ''), nullif(meta->>'picture', ''));
  end if;
  -- foto escolhida pelo jogador (perfil.fotoFonte): a do Strava conectado ou o rosto do personagem do jogo.
  -- O aparelho só manda a escolha; o endereço sai daqui (Strava: gravado pela api/strava.js; avatar: imagem fixa do jogo).
  -- Sem Strava conectado ou com valor estranho, fica a do Google.
  fonte := case when jsonb_typeof(new.perfil->'fotoFonte') = 'string' then new.perfil->>'fotoFonte' end;
  if fonte = 'strava' then
    select s.foto into foto_strava from public.jogo_strava s where s.user_id = new.user_id;
    if foto_strava ~ '^https://[A-Za-z0-9.-]+\.(cloudfront\.net|strava\.com)/[A-Za-z0-9/._-]+$' then new.foto := foto_strava; end if;
  elsif fonte = 'avatar' then
    personagem := coalesce(case when jsonb_typeof(new.perfil->'personagem') = 'string' then new.perfil->>'personagem' end, 'portal');
    if personagem ~ '^[A-Za-z]{1,30}$' then new.foto := 'https://jogo.mapmove.com.br/avatares/' || personagem || '.png'; end if;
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

-- perfis que já existem: ninguém escolheu nada ainda, então nada muda (todo mundo continua com a do Google)

commit;
