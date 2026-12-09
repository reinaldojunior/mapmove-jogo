#!/usr/bin/env bash
# Testa a migração da foto escolhida num Postgres local (nunca no Supabase de produção).
# Uso: PGHOST=/caminho/do/socket PGPORT=5499 supabase/teste/rodar-foto.sh
set -euo pipefail
cd "$(dirname "$0")/../.."
P="psql -U ${PGUSER:-postgres} -v ON_ERROR_STOP=1 -q"
for db in depois desfeito; do
  $P -c "drop database if exists foto_$db" -c "create database foto_$db" >/dev/null 2>&1
  $P -d foto_$db -f supabase/teste/base-producao.sql -f supabase/teste/dados-antigos.sql \
    -f supabase/migrations/20261207_etapa1_protecao.sql -f supabase/migrations/20261209_foto_escolhida.sql 2>&1 | grep -v NOTICE || true
done
echo "== com a migração =="
$P -d foto_depois -f supabase/teste/foto.sql 2>&1 | grep -v '^$\|set_config\|^-\|caso' | sed 's/^ *//'
echo "== depois de desfazer (a foto volta a ser a do Google) =="
$P -d foto_desfeito -f supabase/teste/foto.sql >/dev/null 2>&1
$P -d foto_desfeito -f supabase/migrations/20261209_foto_escolhida.desfazer.sql 2>&1 | grep -v NOTICE || true
$P -d foto_desfeito -c "select split_part(nome, ' ', 1) as nome, coalesce(foto, '(nenhuma)') as foto, perfil->>'fotoFonte' as escolha from public.jogo_perfis order by 1" \
  -c "select (select count(*) from information_schema.columns where table_name = 'jogo_strava' and column_name = 'foto') as coluna_foto_strava"
