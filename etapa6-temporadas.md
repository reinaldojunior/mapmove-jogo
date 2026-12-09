# Etapa 6: Temporadas e eventos

Branch futura: `etapa6-temporadas`, criada a partir de `etapa5-competicao`.
**Não implementada — aguardando aprovação.**

## Dependências

- Etapa 3 (missões, baús, sequência).
- Etapa 5 (divisões, ranking por divisão).

## Visão geral

Dois sistemas novos: **Temporadas** (ciclos de 6–8 semanas com trilha de recompensas e troféu) e
**Desafio do Dia** (prova diária igual para todos, com ranking exclusivo). O que existe hoje (XP, pace,
liga e ranking semanal) continua funcionando normalmente.

## Temporadas

### Duração e tema

- Cada temporada dura 6 a 8 semanas e tem um tema (ex.: "Verão do Corredor", "Corrida Noturna").
- Ao final, o jogador recebe um troféu de temporada baseado na divisão e na posição que atingiu.
- Na virada: XP e pace são preservados. Liga (divisão) e trilha de recompensas são reiniciados.

### Pontos de temporada

- Separados do XP e do Move$. Acumulam durante a temporada e zeram na virada.
- Fontes: completar provas, cumprir missões semanais, participar do Desafio do Dia.
- Não substituem nenhum sistema atual — são uma camada a mais de progressão.

### Trilha de recompensas

- Marcos fixos de pontos de temporada (ex.: 500, 1.500, 3.000, 6.000 …).
- Recompensas: Move$, baús, item cosmético ou título de temporada.
- Trilha igual para todos os jogadores da mesma divisão; marcos mais altos para divisões maiores.

### Troféu da temporada

- Concedido a todos que completaram ao menos um marco.
- Rótulo: divisão + posição final no ranking de pontos de temporada daquela divisão.
- Fica registrado no perfil (campo `trofeus`, dentro de `conquistas`).

## Desafio do Dia

- Uma prova nova a cada dia, igual para todos os jogadores (mesma distância, mesma pista, mesmo clima).
- Ranking exclusivo daquele dia: encerra à meia-noite e não reabre.
- Pontuação separada (pontos de temporada), não entra no ranking semanal de XP.
- Sem modo de teste; a corrida conta normalmente para XP, missões e eixos.
- Clima sorteado no início do dia e fixado para todos (semente no timestamp do dia).

## O que não muda

- XP, pace, níveis, degraus e Move$: idênticos ao que está hoje.
- Ranking semanal e de amigos: continua igual.
- Liga (divisão): reinicia só na virada da temporada, não a cada semana.

## Dados novos no Supabase

| Tabela/campo | Uso |
|---|---|
| `jogo_temporadas` | id, tema, inicio, fim, divisao_config (JSON) |
| `jogo_pontos_temporada` | user_id, temporada_id, pontos, marcos_atingidos |
| `jogo_trofeus_temporada` | user_id, temporada_id, divisao, posicao |
| `jogo_desafio_dia` | data, prova, clima (semente), encerrado |
| `jogo_corridas_desafio` | user_id, data, pontos, tempo_s, concluiu |

Campos novos no perfil (opcionais, compatíveis com contas antigas):
- `pontosTemporada` (número, zera na virada).
- `marcosTemporada` (array de IDs dos marcos atingidos na temporada atual).

## Arquivos novos previstos

- `src/temporadas.js`: lógica de pontos, marcos, troféu e virada.
- `src/desafio.js`: sorteio do desafio do dia (semente), ranking e estado.
- Ajustes em `src/main.js`, `src/conta.js`, `index.html`, `src/style.css`.
- `test/temporadas.test.js`, `test/desafio.test.js`.
- `supabase/migrations/YYYYMMDD_etapa6_temporadas.sql`.

## Decisões em aberto para o dono

1. **Duração exata** da temporada: 6 ou 8 semanas? Data de início?
2. **Marcos da trilha**: quantos por temporada e quais recompensas?
3. **Distância do Desafio do Dia**: fixa (ex.: sempre 10K) ou varia por dia?
4. **Desafio conta para o ranking semanal?** (hoje a proposta é não contar)
5. **Visibilidade do troféu**: só no perfil ou aparece no ranking junto ao nome?
