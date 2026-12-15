# Etapa 5 — a prova sobe no elevado (cenário e inclinação)

**Situação: feito na branch `claude/malha-unificada`, não publicado.** Autorizado em 15/12 ("E começar etapa 5", opção
"Cenário e inclinação"). **Testado no celular e aprovado pelo usuário (15/12: "Testei, ficou bom").** Aprovar não
é publicar: vai para a `main` só com "publicar". Plano de origem: [`PROPOSTA-VIADUTO-KM39.md`](PROPOSTA-VIADUTO-KM39.md).

## O que mudou para quem corre

Elevado Agostinho de Mello Gonçalves, onde a avenida da prova passa por cima da rua de baixo:

| Distância | Rua de baixo | Subida | Em cima (6 m) | Descida | Inclinação sentida (pico) |
|---|---|---|---|---|---|
| 6K | 3,893 km | 3,750–3,880 km (130 m) | 3,880–3,910 km | 3,910–3,990 km (80 m) | +8% / −10% |
| 10K | 7,709 km | 7,570–7,695 km (125 m) | 7,695–7,725 km | 7,725–7,805 km (80 m) | +8% / −10% |
| 21K | 17,417 km | 17,275–17,405 km (130 m) | 17,405–17,430 km | 17,430–17,510 km (80 m) | +8% / −10% |

- A prova sobe **6 m** sobre a rua de baixo (vão livre de ~4,5 m debaixo das vigas, como no viaduto que já existia).
- O corredor **sente** a subida e a descida: a inclinação da corrida (`pista.inc`) recebe a da rampa só nesse trecho
  (mesma janela de ~40 m e mesmo limite de ±12% do GPS). Fora das rampas, nada muda. Exceção autorizada à regra de não
  alterar a lógica da corrida, só neste trecho.
- Posição do corredor no plano, distância, GPS, map matching, ranking, Supabase: nada muda. Só a altura (y) ao longo de
  ~250 m e a inclinação nas rampas.

## Como funciona

- `elevadosSobreRuas` (src/osm.js): procura as pontes do mapa em que a prova passa e por baixo das quais cruza uma rua
  (as mesmas travessas do jogo). Só nas provas com `elevados: true` (hoje só a Meia de Indaiatuba); nenhum outro
  percurso muda.
- `pista.elevar` (src/pista.js): o trecho do elevado vira um viaduto como os que o jogo já tinha (aterro com muro de
  contenção, pórticos, vigas, barreira, postes; câmera que não entra no tabuleiro), com três opções novas por trecho:
  - `altura` (6 m), `rampaMax` (150 m) e `margem` (12 m de topo plano de cada lado da rua de baixo);
  - `limites`: metros onde outra rua chega na prova (do mapa e da camada urbana). **A rampa acaba 6 m antes da primeira
    delas**, no chão. Sem isso, a alça da descida (21K, 17,52 km) e a rua lateral batiam no muro da rampa a 2 m de
    altura. Por isso a descida tem só ~80 m (a alça está a ~90 m do fim da ponte) e é mais inclinada que a subida;
  - `sentir`: a rampa usa um perfil de inclinação quase constante (pico 1,25 × a média; a curva suave dos outros
    viadutos dá 1,5 ×) e entra na inclinação da corrida.
- `main.js`: com o Mundo Real, a altura do desenho passa a ser chão do relevo + elevação (antes o relevo apagava a
  elevação); a calçada da prova não abre "boca" para a rua de baixo onde a prova está elevada (antes aparecia um buraco
  na calçada em cima do vão).

## Validação

- **Inspetor** (sem opção = jogo publicado: camada urbana + malha), as três distâncias:
  igual à lista publicada ([`inspetor-publicacao-2026-12-15.json`](inspetor-publicacao-2026-12-15.json)):
  6K 109 frestas (9,4 m²), 10K 153 (29,8 m²), 21K 272 (73,3 m²); 1 sobreposto e 1 calçada sobre asfalto em cada (ver
  pendências); mesmos trechos de chão sobre pista, bocas e rentes. Diferenças: na 6K sumiu um "rente" em 3,888 km (a
  calçada ali subiu); na 10K apareceu a boca de 4,436 km, que já está na lista do MALHA-10K.md e entra e sai conforme o
  tempo de montagem. Nenhum defeito novo. Resultado: [`etapa5/inspetor.json`](etapa5/inspetor.json).
- **Item novo no inspetor** (`rua-no-muro`): rua da camada urbana chegando na prova onde ela está elevada. A rua de
  baixo, que passa de um lado ao outro com 4,5 m ou mais, não conta. Testado na rampa antiga (150 m, sem `limites`):
  acusou 21K 17,521 km (alça, 2,22 m) e 17,560 km (rua lateral, 0,34 m)
  ([`etapa5/inspetor-rua-no-muro-rampa-antiga.txt`](etapa5/inspetor-rua-no-muro-rampa-antiga.txt)). Na versão final: 0
  nas três distâncias.
- **Corrida completa** com o robô (docs/auditoria-ruas/ferramentas/corrida-objetos.mjs): 

  | Distância | Chegou | Penalidades do robô | Erros da página | Objetos flutuando / enterrados |
  |---|---|---|---|---|
  | 6K | sim | 0 | 0 | 1 / 5 (o 1 é a placa escondida, ver abaixo) |
  | 10K | sim | 0 | 0 | 2 / 5 (os 2 na largada, 0,22 m: longe do elevado; as rodadas da malha já tinham 1) |
  | 21K | sim | 2 (3,2 e 8,5 km) | 0 | 0 / 6 |
  | 21K publicada (comparação) | sim | 1 (3,2 km) | 0 | 0 / 6 |

  Nenhuma penalidade perto do elevado; as do robô são sorteio dos obstáculos (uma primeira rodada da 21K parou com 3
  em 2,7, 3,2 e 5,6 km, também longe do elevado; repetida, chegou).
- `npm test` (400/400) e `npm run build`: ok.
- A ferramenta de corrida passou a medir só o que aparece: a placa de rua de 3,77 km (6K), escondida na rampa, era
  contada como "flutuando" porque a caixa do grupo inclui filhos invisíveis.

## Fotos

Câmera livre na 21K, mesmos ângulos na versão publicada (em cima) e na branch (embaixo): subindo, no alto, da rua de
baixo e de lado. Antes, a rua de baixo cruzava a prova no mesmo nível (com cones e faixa); agora passa por baixo do vão.

![antes e depois](etapa5/antes-depois-21k.jpg)

## Limitações e pendências

- **O elevado do outro sentido continua no chão.** A avenida se divide antes do elevado; a pista do outro sentido passa
  por outra ponte, a ~130 m da prova, que a malha desenha reta na altura do chão cruzando a rua de baixo. É dela o
  asfalto sobreposto (~90 m²) e a calçada sobre asfalto (~21 m²) que continuam na lista nas três distâncias. Subir essa
  ponte pede rampas, aterro e muro na própria malha (não é a prova): fica para uma etapa própria, se quiser.
- A descida tem pico de ~10% porque a alça chega na avenida a ~90 m do fim da ponte (a rampa tem de acabar antes dela).
  A subida fica em ~8%.
- Placa de nome de rua que cai na rampa (ex.: 6K 3,77 km) fica escondida enquanto a prova está acima de 0,3 m, como
  já era nos outros viadutos.
- Só a Meia de Indaiatuba tem `elevados`; nas outras provas nenhuma ponte do mapa muda.
