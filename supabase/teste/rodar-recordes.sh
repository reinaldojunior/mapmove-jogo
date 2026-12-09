#!/usr/bin/env bash
# Testa os melhores tempos por prova num Postgres local (nunca no Supabase de produção).
# Uso: PGHOST=/caminho/do/socket PGPORT=5499 supabase/teste/rodar-recordes.sh
set -euo pipefail
cd "$(dirname "$0")/../.."
P="psql -U ${PGUSER:-postgres} -v ON_ERROR_STOP=1 -q"
$P -c "drop database if exists recordes" -c "create database recordes" >/dev/null 2>&1
$P -d recordes -f supabase/teste/base-producao.sql -f supabase/teste/dados-antigos.sql \
  -f supabase/migrations/20261207_etapa1_protecao.sql -f supabase/migrations/20261209_foto_escolhida.sql \
  -f supabase/migrations/20261210_recordes_prova.sql 2>&1 | grep -v NOTICE || true
$P -d recordes -f supabase/teste/recordes.sql 2>&1 | sed -E 's/^psql:[^:]*:[0-9]+: //'
echo "== desfazer =="
$P -d recordes -f supabase/migrations/20261210_recordes_prova.desfazer.sql 2>&1 | grep -v NOTICE || true
$P -d recordes -At -c "select 'coluna prova: ' || count(*) from information_schema.columns where table_name = 'jogo_corridas' and column_name = 'prova'" \
  -c "select 'função: ' || count(*) from pg_proc where proname = 'jogo_recordes_prova'" -c "select 'corridas: ' || count(*) from public.jogo_corridas"
