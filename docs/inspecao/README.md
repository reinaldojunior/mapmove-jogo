# Inspetor do cenário

`scripts/inspecao/inspetor.mjs` abre o jogo de verdade num navegador sem tela, larga em cada distância da prova e
percorre o percurso inteiro (a cada 2 m, de uma beira da calçada à outra), sem depender de alguém ver o defeito no celular.

| Tipo | O que acusa | Caso que deu origem |
|---|---|---|
| `chao-sobre-pista` | a malha do chão do Mundo Real acima do asfalto ou da calçada da prova (mais de 5 cm) | 10K, 2,6 km: grama em dente de serra; duas passagens da prova lado a lado com ~2 m de diferença, o chão segue a mais alta |
| `boca-solta` | pedaço de rua transversal do jogo (tira de 34 m, faixa de pedestre) a mais de 15 cm da pista | 10K, 602 m: plano cinza 1,3 m acima da pista na curva fechada |
| `urbano-sobre-pista` | rua, calçada, lago ou campo da reconstrução urbana (`?urbano=1`) em cima da prova | (prevenção) |

Uso, com o servidor de dev rodando:

```
npm run inspecionar
node scripts/inspecao/inspetor.mjs --prova 1-meia-maratona-de-indaiatuba-2026-12-13 --dist 10K --urbano --fotos /tmp/insp
```

Opções: `--prova`, `--dist 5K,10K`, `--urbano`, `--passo 2`, `--ate <m>`, `--fotos <pasta>` (print na câmera do jogo no
começo de cada trecho) e `--falhar` (código 1 se houver defeito). Um defeito novo visto no celular vira um tipo novo aqui.
