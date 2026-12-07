# Etapa 3: missões diárias e semanais, baú e proteção da sequência

Branch `etapa3-missoes`, criada a partir da `etapa2-treino-destaque` (b897772). Nada publicado, nada aplicado no
Supabase: esta etapa não precisa de mudança no banco.

## Antes

- As únicas "missões" valiam dentro de uma corrida (copos de água, sem tropeço, sem penalidade, 1 km no treino).
- Nenhum objetivo do dia ou da semana, nenhum baú.
- Um dia sem treino zerava a sequência (e os bônus de 3, 7, 14 e 30 dias).

## Depois

**Missões do dia (3)**, iguais para todos e trocadas à meia-noite (dia local):

| Vaga | Opções (varia com a data) | Prêmio |
| --- | --- | --- |
| 1 | Faça o treino do dia (o grátis) | 5 Move$ |
| 2 | Corra 2 km no jogo · Corra 3 km no jogo · Faça 2 corridas de 500 m ou mais | 5 Move$ |
| 3 | Pegue todos os copos de água numa prova · Termine uma prova sem tropeçar · Termine uma prova sem penalidade | 5 Move$ |

As 3 feitas liberam o **Baú do dia**: 10 a 20 Move$, mais 1 gel ou 1 isotônico; 5% de chance de um item de coleção.

**Missões da semana (3)**, de segunda a domingo (a mesma semana do ranking):

| Vaga | Opções | Prêmio |
| --- | --- | --- |
| 1 | Faça o treino do dia em 5 dias | 15 Move$ |
| 2 | Conclua 2 provas | 15 Move$ |
| 3 | Chegue entre os 10 primeiros numa prova · Corra 15 km no jogo · Termine 2 provas sem penalidade | 15 Move$ |

As 3 feitas liberam o **Baú da semana**: 40 a 60 Move$, mais 3 géis ou 2 isotônicos; 25% de chance de item de coleção.

- **Item de coleção:** um acessório da loja que a pessoa ainda não tem (hoje: viseira e bandana, que já têm modelo
  3D). Quem já tem todos ganha 25 Move$ no lugar.
- **Baú guardado:** baú liberado e não aberto continua guardado depois da meia-noite ou do domingo. O atalho mostra
  "🎁 baú" pulsando.
- **Sem XP:** missão e baú não dão XP. O XP já vem da corrida ou do treino que cumpre a missão (risco "XP pago duas
  vezes" da auditoria).
- **O que conta:** o treino do dia grátis (o extra comprado não conta) e as corridas no jogo (provas e treino de reta).
  Não contam as provas no modo de teste (percurso ajustado), regra igual à do ranking, nem o Strava (ver limitações).
- **Sem prêmio duplicado:** cada missão paga uma vez ao chegar na meta; cada baú tem uma referência (dia ou semana) e
  um sinal de "já liberado".

**Proteção da sequência**

- Uma **folga grátis por semana** (segunda a domingo): um dia sem treino não quebra a sequência; o dia de folga não
  conta como dia da sequência.
- **Folga extra:** 60 Move$, até 3 guardadas, gasta quando a folga da semana já foi usada.
- Se os dias sem treino passam do que as folgas cobrem, a sequência zera como antes, sem gastar nada.
- A folga é gasta quando a pessoa volta a treinar. O painel do treino avisa "a folga segura a sequência: treine
  hoje" e a conclusão do treino mostra "Uma folga segurou sua sequência".

**Tela**

- Novo atalho **Missões** na home: o 6º atalho, no lugar que o treino do dia deixou na Etapa 2. O selo mostra 0/3,
  1/3… ✓, ou "🎁 baú".
- Painel de missões com barras de progresso (km mostrados em km), botão "Abrir baú" e a proteção da sequência
  (folga da semana e compra de folga extra).
- Baú: sacode, abre e mostra o conteúdo item a item. Com "reduzir movimento", abre direto.
- A missão cumprida aparece no fim da corrida e na conclusão do treino ("🎯 Missão do dia: … · +5 Move$").

## Dados

Campos novos no perfil (JSON do aparelho e da nuvem), todos opcionais:

- `missoes`: `{ dia, d, semana, s, diasTreino, bauDia, bauSemana }`, o progresso do dia e da semana.
- `bausPendentes`: `[{ tipo: 'dia' | 'semana', ref }]`.
- `folgasUsadas` (segundas-feiras das semanas em que a folga grátis foi usada, as 8 últimas) e `folgasExtras`.

Conta antiga sem esses campos começa do zero. A proteção do perfil da Etapa 1 confere `xp` e `moves`: o maior ganho de
uma vez (baú da semana com item repetido, até 85 Move$) fica bem abaixo do alerta de salto de 600 Move$.

Sobre a "tabela nova" prevista na auditoria: não foi criada. O progresso fica no perfil, como o treino do dia, e os
prêmios são Move$ e itens, que já moram no perfil. Uma tabela só traria garantia de verdade junto com a validação de
moedas no servidor, que é outra etapa.

## Arquivos

- `src/missoes.js` (novo): catálogo, escolha do dia e da semana, `registrar`, `resumo`, `abrirBau`.
- `src/treinos.js`: `semanaDe`, `cobrirFolgas`, `folgaDaSemanaLivre`, `comprarFolga`, `folgasPendentes`; a sequência
  usa as folgas em `executarTreino` e em `sequenciaAtual`.
- `src/main.js`: eventos de missão no fim da corrida (fora do modo de teste) e no treino, painel, baú e folga.
- `index.html`: atalho Missões, painel e tela do baú. `src/style.css`: estilos.
- `test/missoes.test.js` (8 testes); `test/treino-destaque.test.js` ajustado: um dia sem treino agora não zera a
  sequência.

## Limitações e decisões em aberto

- O Strava não conta para as missões. É uma das perguntas em aberto da auditoria; liga com uma linha em `missoes.js`
  quando você decidir.
- Prêmios e moedas continuam no perfil do aparelho: a validação de Move$ no servidor não faz parte desta etapa.
- Quem joga em dois aparelhos no mesmo dia: a mescla do perfil fica com o progresso do aparelho com mais XP, e o do
  outro pode se perder.
- As missões são sorteadas por data entre 3 opções por vaga; com o tempo pode ficar repetitivo (risco citado na
  auditoria). Ampliar o catálogo é simples.
