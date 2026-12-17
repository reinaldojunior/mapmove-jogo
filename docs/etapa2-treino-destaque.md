# Etapa 2: treino do dia em destaque

Branch `etapa2-treino-destaque`, criada a partir da `etapa1-protecao` (71306ab). Nada publicado, nada aplicado no
Supabase. Esta etapa não muda o banco nem as regras do treino.

## Antes

- O treino do dia era um dos 6 atalhos pequenos da home ("Treino do dia", com o selo "grátis").
- Para treinar: abrir o painel e tocar "Fazer treino grátis". Ninguém era lembrado do treino ao abrir o jogo.
- Depois de feito, o painel mostrava só o botão de comprar o extra; não havia "feito" nem "amanhã".
- A conclusão era uma barra de 1,7 s ("Executando…") e depois um texto parado.

## Depois

| Parte | O que faz |
| --- | --- |
| Cartão em destaque | Entre o JOGAR e os atalhos. Com o grátis disponível: selo "grátis", nome, intensidade, pace no nível e XP. Feito: verde, "✓ Treino feito · +XP", "Amanhã: <nome>" e a meta da sequência. Tocar abre o painel de sempre. Os outros 5 atalhos continuam. |
| Pop-up do dia | Uma vez por dia (dia local), na primeira abertura, só com o grátis disponível. Mostra nome, para que serve, treino, intensidade, pace, XP e a sequência. "EXECUTAR TREINO" faz o treino grátis direto; "Agora não", tocar fora ou Esc fecham. |
| Quando o pop-up não aparece | Grátis já feito; já mostrado hoje; fora da tela inicial (corrida, loja, ranking); com um painel aberto; com convite de amizade pendente; antes de o perfil carregar (com conta, só depois de mesclar com a nuvem). |
| Painel | Faixa verde "✓ Treino feito hoje: <nome> · +XP"; o treino de baixo vira "Treino extra" (Move$); linha "Amanhã: <nome>". |
| Conclusão | Execução curta (1,3 s) com o pace do treino; depois o XP sobe contando, a barra do nível enche, a chama da sequência aparece e o novo nível ganha destaque. Tocar pula. "Continuar" continua. Com "reduzir movimento" no aparelho, vai direto ao resultado, sem animação. |

Regras sem mudança: um grátis por dia que libera à meia-noite, extra por 90 Move$, XP 60·1,08^degrau, bônus da
sequência 3/7/14/30 dias, ciclo da semana sem dois fortes seguidos. O treino extra continua fora do pop-up.

**Preço do treino extra (17/12, pedido do dono: "a compra de treino tem que ficar cada vez mais caro")**:
`precoTreino(degrau, compradosHoje)` em `src/treinos.js` = 90 × 1,05^degrau × 2^(comprados hoje), de 5 em 5. Pelo
nível: Iniciante 90, Intermediário 115, Avançado 145, Sub-elite 195, Elite 290, topo do Elite 450 (o XP do treino
sobe 8% por degrau, o preço 5%). No mesmo dia cada compra dobra (90, 180, 360…); volta à meia-noite. O grátis não
conta como compra. Contagem em `perfil.treinosHoje.c` (conta antiga sem o campo começa em zero).

## Dados

Dois campos novos no perfil (JSON, aparelho e nuvem), pequenos e opcionais:

- `popupTreinoEm`: dia local (AAAA-MM-DD) em que o pop-up apareceu.
- `treinoDoDia`: `{ dia, id, xp }` do grátis feito, para o "✓ Treino feito · +XP".

Contas antigas não têm esses campos: o pop-up aparece normalmente e, se o grátis de hoje já foi feito antes desta
versão, o cartão mostra "✓ Treino feito" sem o XP. Nenhuma migração é necessária; a proteção do perfil da Etapa 1
confere só `xp` e `moves`.

## Arquivos

- `src/treinos.js`: `treinoDoDia`, `sequenciaAtual`, `proximaMetaSequencia`, `diaSeguinte`, `INTENSIDADE`,
  `popupTreinoPendente`, `marcarPopupTreino`; `executarTreino` grava `treinoDoDia` no grátis.
- `src/main.js`: cartão, painel, pop-up (`conferirPopupTreino`) e conclusão animada (`concluirTreino`).
- `index.html`: cartão no lugar do atalho "Treino do dia" (mesmo id `btnTileTreino`), faixa e "amanhã" no painel, pop-up.
- `src/style.css`: estilos do cartão (com versões para telas de até 700 px e 600 px de altura), pop-up e conclusão.
- `test/treino-destaque.test.js`: 6 testes novos.

## Limitações

- O dia do pop-up é salvo no perfil, mas a mescla com a nuvem não junta esse campo: quem joga em dois aparelhos no
  mesmo dia pode ver o pop-up uma vez em cada.
- A conclusão é animação de interface (contagem, barra, chama); não há animação 3D do personagem treinando.
- Missões diárias ficam para a Etapa 3.
