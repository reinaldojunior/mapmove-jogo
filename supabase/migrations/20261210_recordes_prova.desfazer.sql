-- Desfaz 20261210_recordes_prova.sql: tira a função, o índice e a coluna prova das corridas.
-- Publicar antes o jogo sem o ranking de melhores tempos (o jogo novo manda a coluna prova; sem ela, ele reenvia
-- sem a coluna, então também funciona).
begin;
drop function if exists public.jogo_recordes_prova(text, text);
drop index if exists public.jogo_corridas_prova_tempo;
alter table public.jogo_corridas drop constraint if exists jogo_corridas_prova_formato;
alter table public.jogo_corridas drop column if exists prova;
commit;
