#!/usr/bin/env bash
# Testa a migração da etapa 1 num Postgres local (nunca no Supabase de produção).
# Uso: PGHOST=/caminho/do/socket PGPORT=5499 supabase/teste/rodar.sh
set -euo pipefail
cd "$(dirname "$0")/../.."
P="psql -U ${PGUSER:-postgres} -v ON_ERROR_STOP=1 -q"
SAIDA=$(mktemp -d)
for db in antes depois desfeito; do
  $P -c "drop database if exists etapa1_$db" -c "create database etapa1_$db" >/dev/null 2>&1
  $P -d etapa1_$db -f supabase/teste/base-producao.sql -f supabase/teste/dados-antigos.sql >/dev/null
done
$P -d etapa1_depois -f supabase/migrations/20261207_etapa1_protecao.sql 2>&1 | grep -v NOTICE || true
$P -d etapa1_desfeito -f supabase/migrations/20261207_etapa1_protecao.sql -f supabase/migrations/20261207_etapa1_protecao.desfazer.sql 2>&1 | grep -v NOTICE || true
for db in antes depois desfeito; do $P -d etapa1_$db -f supabase/teste/ranking.sql > "$SAIDA/$db.txt"; done
echo "== ranking antes x depois (só nome e foto podem mudar) =="
diff <(cut -d'|' -f1,2,5- "$SAIDA/antes.txt") <(cut -d'|' -f1,2,5- "$SAIDA/depois.txt") && echo "pontos, posições e corridas iguais"
echo "== ranking antes x desfeito (o nome corrigido fica) =="
diff <(cut -d'|' -f1,2,5- "$SAIDA/antes.txt") <(cut -d'|' -f1,2,5- "$SAIDA/desfeito.txt") && echo "pontos, posições e corridas iguais"
echo "== testes da etapa 1 =="
$P -d etapa1_depois -f supabase/teste/etapa1.sql 2>&1 | sed -E 's/^psql:[^:]*:[0-9]+: //' | grep -E '^(NOTICE|[0-9]|ERROR)'
echo "== corridas reais reenviadas depois da migração =="
$P -c "drop database if exists etapa1_reenvio" -c "create database etapa1_reenvio" >/dev/null 2>&1
$P -d etapa1_reenvio -f supabase/teste/base-producao.sql -f supabase/teste/dados-antigos.sql -f supabase/migrations/20261207_etapa1_protecao.sql >/dev/null 2>&1
$P -d etapa1_reenvio -f supabase/teste/reenvio.sql 2>&1 | sed -E 's/^psql:[^:]*:[0-9]+: //' | grep -v '^$'
