# Etapa 1: proteger resultados, perfil e ranking

Branch `etapa1-protecao`, criada a partir da main de 07/12/2026 (87152e2, a versão no ar). Nada foi aplicado no
Supabase de produção nem publicado. Esta é a referência para revisar e, se aprovado, aplicar.

## O que acontecia (antes)

| Problema | Como acontecia |
| --- | --- |
| Ranking aceita qualquer número | O aparelho manda `pontos`, `km` e `tempo_s` direto para a tabela `jogo_corridas`. O único freio era `pontos ≤ 400·km + 600`, `km ≤ 60` e 20 envios por hora: dava para mandar 20 "maratonas" por hora sem correr |
| Data da corrida editável | O aparelho podia mandar `criado_em` e jogar corridas para outra semana do ranking |
| Corrida repetida | Um reenvio (rede caindo e voltando) gravava a mesma corrida de novo |
| Nome falso no ranking | `nome` e `foto` vinham do aparelho; quem não tinha nome no Google aparecia com o e-mail |
| Código de convite | O aparelho podia trocar o próprio código |
| Perfil sem nenhuma conferência | `xp` e `moves` podiam ir como texto, negativos ou com qualquer salto, sem registro |
| Permissões sobrando | `TRUNCATE`, `TRIGGER` e `REFERENCES` liberados para `anon` e `authenticated` (TRUNCATE ignora o RLS) |
| Fantasma impossível | Desafio com uma meia maratona em 10 min era aceito |
| Strava e forma | A sincronização somava XP, mas não atualizava a última corrida: quem corria na rua perdia forma como se estivesse parado |
| Strava e veículo | Uma "corrida" a 60 km/h (bicicleta ou carro gravados como corrida) valia km e XP |

## O que muda (depois)

**Banco** (`supabase/migrations/20261207_etapa1_protecao.sql`)

- **Largada no servidor:** o jogo chama `jogo_iniciar_corrida` ao largar. Na chegada, o servidor mede o tempo real
  (`tempo_real_s`). O relógio do jogo anda no máximo 6x o real, então uma prova de 1 h de jogo precisa de 10 min de verdade.
- **Recusa só o impossível:** pace abaixo de 2:00/km com 500 m ou mais (o Elite com gel faz 2:36), distância acima do
  rótulo da prova + 15% + 500 m (percursos do Portal chegam a +11%), tempo zerado com distância. O teto antigo de pontos continua.
- **Marca, não pune:** `sem_sessao`, `sessao_invalida`, `modo_diferente`, `tempo_real_curto`, `pontos_altos`
  (acima de 300·km + 900), `pace_acima_do_nivel` (mais rápido que o nível com gel o tempo todo, folga de 15%),
  `volume_dia_alto` (mais de 40 corridas ou 40 mil pontos no dia). A corrida entra e conta; vai para `jogo_auditoria`.
- **Revisão humana:** só `jogo_corrida_revisar(id, true|false, nota)` (painel ou servidor) invalida uma corrida.
  Corrida invalidada sai do ranking, dos amigos e do troféu da semana. Nada é invalidado sozinho.
- **Repetidas:** cada corrida leva `cliente_id` e `sessao_id`; o reenvio é ignorado sem erro e registrado.
- **Campos do servidor:** `criado_em`, `id`, `suspeita`, `invalidada` e `tempo_real_s` o aparelho não escreve.
- **Perfil:** nome e foto vêm da conta Google (nunca e-mail); código de convite só pela função; `xp` e `moves`
  precisam ser números ≥ 0; saltos grandes de XP ou Move$ ficam registrados (`jogo_perfis_historico` e auditoria), sem bloquear.
- **Fantasma:** ritmo abaixo de 2:00/km recusado.
- **Permissões:** fora `TRUNCATE`, `TRIGGER` e `REFERENCES` dos papéis do app; `anon` sem nada no perfil.

**Jogo** (`src/main.js`, `src/conta.js`, `src/perfil.js`)

- Largada anotada no servidor e `cliente_id` em cada corrida (só com conta e fora do modo teste, como antes).
- Strava: `aplicarStrava` aplica a forma até a atividade e marca a última corrida com a data dela.
- Lista do Strava avisa "não valeu: ritmo acima do possível a pé".

**Função do Strava** (`api/strava.js`, `api/_stravaRegras.js`)

- Média acima de 6,5 m/s (2:34/km) não vale km (`motivo = ritmo_de_veiculo`); atividade manual vale, mas fica registrada.
- Limite de 21 km por dia mantido.

## Ordem para aplicar (quando aprovado)

1. Rodar a migração no SQL Editor do Supabase (é uma transação: ou entra tudo ou nada).
2. Publicar o código. O jogo e a função do Strava também funcionam se publicados antes da migração
   (voltam a mandar os campos antigos), mas sem as proteções.
3. Desfazer: publicar o código antigo e rodar `20261207_etapa1_protecao.desfazer.sql`.

## Revisar suspeitas

```sql
select a.criado_em, a.origem, a.ref, a.motivos, a.dados, p.nome
from jogo_auditoria a left join jogo_perfis p using (user_id)
where not a.revisado order by a.criado_em desc;
-- tirar do ranking (ou devolver com false)
select jogo_corrida_revisar(123, true, 'motivo da decisão');
```

## Testes

- `npm test`: regras do Strava, forma com corridas reais, dados enviados e tabela de pace igual à do jogo (`test/protecao.test.js`).
- `PGHOST=… PGPORT=… supabase/teste/rodar.sh`: migração num Postgres local com réplica do esquema de produção
  (`supabase/teste/base-producao.sql`) e corridas no formato das reais; compara o ranking antes, depois e desfeito.

## Limites que continuam

- O jogo roda no aparelho: os pontos ainda são calculados nele. O servidor confere plausibilidade e tempo real, não a corrida
  quadro a quadro. Quem gastar o tempo real de uma prova ainda pode mandar pontos inventados dentro do teto.
- O perfil (`xp`, `moves`, itens) continua sendo do aparelho; agora há registro e validação básica, não autoridade do servidor.
  Levar o XP para o servidor é mudança maior (fora desta etapa).
- Jogos antigos ainda abertos (sem largada) seguem entrando, marcados como `sem_sessao`.
- O aviso do Supabase sobre funções `SECURITY DEFINER` inclui funções do Portal (`robo_*`, `admin_*`, `strava_*`), fora do jogo.
