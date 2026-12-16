# Corrida Rústica de Indaiatuba realista (camada urbana, malha e chão)

**Situação: na branch `claude/passagem-markdown-file-8tylqv`, para teste. Publicar só com "publicar". Inclui a correção das árvores em rua da Meia e do Mirim.** Segunda prova do
pedido de 15/12 ("Vamos deixar todas realistas, fazer o mesmo processo das ruas no mirim sendo a primeira"). A Rústica
já tinha o Mundo Real de terra (`/rustica-nova/`); faltavam a camada urbana, a malha e a passada do inspetor.

## O que mudou para quem corre

- **Casas e ruas de verdade** perto da prova: 46 casas (Google Open Buildings e CBERS-4A) e 26 ruas do OpenStreetMap. A
  malha de ruas tem 19 ruas e 10 cruzamentos. A principal é a **rodovia ao lado da largada e da chegada**, a 9–27 m da
  estrada de terra e 1 a 4 m abaixo dela, em aterro.
- **Ida e volta no mesmo nível (largada e chegada)**: a volta passa a 5–17 m da ida, e cada uma tinha a sua altura.
  O chão entre as duas fazia degrau de até 1,8 m e subia por cima da beira da estrada. Agora as duas passagens usam a
  média, como na cidade, e a grama entre elas fica a ±0,3 m da estrada.
- **Árvore no meio da rodovia (6K, 6,1 km)**: a mata do satélite chegava até o asfalto. Agora árvore e capim do Mundo
  Real não nascem no asfalto da malha nem nos lotes das casas. A cerca de arame da fazenda e a torcida saem de cima da
  rodovia.
- A ambulância branca ao lado da chegada continua (é de propósito).
- Não mudam: posição do corredor, distância, inclinação sentida (vem do GPS), obstáculos, ranking e Supabase. Tudo é
  desenho (altura do chão na tela, casas, ruas e enfeites).

## Como funciona

- `public/urbano/10-corrida-rustica-de-indaiatuba-2027-01-10/percurso.json`: `scripts/urbano/percurso.py` (com
  `DADOS=public/rustica-nova/dados.json`; o script passou a aceitar a variável `DADOS`).
- `malha-6K.json` e `malha-10K.json`: `scripts/urbano/malha.py --terra`, com os eixos `scripts/urbano/eixos/rustica-6k.json`
  e `rustica-10k.json`.
- **`malha.py --terra` (opção nova)**: não preenche o vão entre a faixa da prova e as calçadas. Na cidade esse
  preenchimento fecha a fresta entre a calçada da rua e a calçada da prova. Na terra, a ida e a volta ficam a 12–15 m uma
  da outra, e sobrava uma tira de pasto que virava calçada solta no meio da grama (10K, 1,1 km: 10,8 m²).
- `src/mundoReal.js`:
  - a média de altura das passagens lado a lado (ida e volta) vale também na terra. Antes era só na cidade, e a
    Rústica é a única prova de terra com Mundo Real;
  - `pedacoDe` e `arvoresEm`: as árvores de um pedaço do chão, como são montadas (para o inspetor).
- `src/main.js`:
  - a prova ganha `urbano:`;
  - `semArvoreNaTerra`: na terra, árvore e capim do Mundo Real não nascem no lote da reconstrução nem no asfalto da
    malha (o tronco e 1,5–3 m em cruz). Na cidade continua `semArvoreNaCidade`;
  - a cerca de arame (`foraDaRua`) e, na terra, a torcida (onde ficam as pessoas, até 1,2 m fora da grade) saem de cima
    do asfalto da malha.
- `scripts/inspecao/inspetor.mjs`:
  - na terra, "chão sobre a pista" mede até 5 m do eixo, que é a beira da estrada de terra de 10 m. Antes media até
    7,4 m (a calçada da cidade), e o barranco além da estrada contava como defeito: 73 falsos;
  - **item novo `arvore-na-rua-urbana`**: tronco de árvore do Mundo Real no asfalto da malha, até `--vista` metros da
    prova. Com a correção desligada, acusa a árvore da chegada da 6K.

## Testes

Inspetor (`node scripts/inspecao/inspetor.mjs --prova 10-corrida-rustica-de-indaiatuba-2027-01-10`, com camada urbana e
malha):

| | 6K | 10K |
|---|---|---|
| chão sobre a pista | 0 (antes: 2, degrau da ida e volta em 1,60 km) | 0 (antes: 3, em 1,22 / 1,24 / 8,57 km) |
| pista debaixo d'água, urbano sobre a pista, bocas soltas | 0 | 0 |
| árvore na rua urbana (item novo) | 0 | 0 |
| sobreposições, calçada sobre asfalto | 0 (ruas antigas, sem malha: 1 de 108 m² e 1 de 0,6 m²) | 0 |
| frestas urbanas | 40 (4,1 m²) | 63 (56,9 m²) |

**Frestas que sobram.** Todas ficam a 7,7–8 m do eixo, entre a borda da faixa da prova (o inspetor conta 7,4 m como
piso) e o acostamento da rodovia. Onde a estrada de terra corre ao lado da rodovia (largada e chegada), aparece a grama
entre as duas. As maiores são 34,7 m² no km 8,8 e 13,6 m² no km 0,58, ambas da 10K. Nas fotos do jogo é a margem de
grama e terra entre a estrada e o aterro, sem buraco. Antes do `--terra` eram menos m² (10K: 31 frestas, 13,9 m²),
porque ali havia pedaços de calçada solta no pasto. Ficam registradas como limitação. O inspetor continua contando:
não foi mudado para escondê-las.

- Corrida completa do robô (`SLUG=10-corrida-rustica-de-indaiatuba-2027-01-10 node
  docs/auditoria-ruas/ferramentas/corrida-objetos.mjs`, pace 5:00): 6K e 10K chegaram, **0 penalidades**, 0 erros de
  página (1733 e 2719 objetos olhados).
  - Na primeira rodada havia 17 objetos no asfalto da rodovia: a grade da torcida, a 8,6–8,9 m do eixo. Na segunda,
    depois da correção, sobram 2 por distância:
    - a placa da prova no km 0,18, com a base 0,4 m abaixo do asfalto;
    - os cavaleiros parados numa rua que cruza a estrada (6K 5,44 km, 10K 8,64 km). O robô mede 0,3–0,9 m de folga
      pela caixa do grupo; na foto estão apoiados.
  - Os 2 erros de console são uma foto de perfil de um site que a rede do ambiente de teste bloqueia, não do jogo.
- `npm test`: 400 testes, todos passam. `npm run build`: ok.

**Meia de Indaiatuba e Mirim (já publicados), com estas mudanças:**
- Meia: resumo de superfícies idêntico ao da Etapa 5 (`etapa5/inspetor.json`) nas 3 distâncias. Os demais trechos são os
  mesmos; só variou o valor de um `boca-solta` antigo, que oscila de uma rodada para outra.
- Mirim: os mesmos 5 frestas de 0,3 m².
- **Árvore em rua da malha na Meia e no Mirim**: o item novo achou árvores antigas no asfalto da malha das duas, todas
  já publicadas assim. Eram Meia 24 (6K), 25 (10K) e 37 (21K) e Mirim 3 (5K e 10K, km 4,27–4,36, de 120 a 160 m da
  prova). O filtro da cidade (`semArvoreNaCidade`) nunca olhava o asfalto da malha. Corrigido com aprovação ("Sim",
  15/12): ele passou a usar a mesma checagem da terra (`arvoreNaRuaDaMalha`). Exemplo: Meia 6K, km 4,42, árvore no
  meio de uma rua a 14 m da prova.
- Nova rodada depois disso: 0 árvores em rua nas três provas. O resto continua igual: Meia igual à Etapa 5 nas 3
  distâncias, Mirim com as mesmas 5 frestas, Rústica com os mesmos números da tabela acima.

## Teste no celular de 16/12: casa no meio da pista, casa de madeira e rodovia deformada

Pedido: "um pouco antes dessa quilometragem [2,40 km] tem uma casa bem no meio da pista", "na largada tem uma casa branca
de alvenaria... se der pra mudar pra uma casa de madeira, pra deixar um negócio mais rústico" e "a pista ao lado, logo
no começo da corrida, está muito deformada".

![Depois: largada (casa de madeira), 120 m e 240 m (rodovia lisa), 2,37 km (sem casa na estrada)](rustica-casas-rodovia-depois.jpg)

- **Casa no meio da pista (6K, 2,40 km).** Era uma casa do Google Open Buildings. O filtro de segurança da camada urbana
  (`src/construcoesUrbanas.js`) só olhava a **frente** do lote (o lado virado para a rua mais perto no mapa). Essa casa
  dá a frente para uma rua a 20 m, do outro lado; o fundo, onde fica a casa, caía em cima da prova.
  - Correção: além da regra antiga (frente a 8 m, sem mudança), agora o **lote inteiro** (cantos, meios e o centro) fica
    fora da calçada da prova (7,4 m do eixo). Invadindo pouco (a rua do jogo é mais larga que a de verdade), o lote se
    afasta da prova até 6 m; mais que isso, a casa sai.
  - Efeito em todas as provas com camada urbana:

    | Prova | Casas afastadas | Casas tiradas |
    |---|---|---|
    | Rústica 6K / 10K | 1 / 2 | 1 (a do km 2,40) / 0 |
    | Meia 6K / 10K / 21K | 3 / 4 / 4 | 0 |
    | Mirim 5K e 10K | 1 | 1 |

    As da Meia e do Mirim também invadiam a calçada da prova (já publicadas assim).
- **Inspetor, item novo `casa-sobre-pista`**: peça de casa (instanciada) a mais de 0,5 m acima da prova até 7,4 m do eixo.
  Com o filtro antigo acusa a casa do km 2,396–2,400; com o novo, zero em todas as provas. O inspetor também passou a
  zerar a esfera envolvente das peças instanciadas a cada trecho (sem isso, o raio não achava as casas).
- **Casas de madeira** (prova na terra, `rustico`): as casas da camada urbana da Rústica viram casa de madeira da roça:
  tábuas em pé com mata-junta, porta de tábua e janela de duas folhas, telha de barro, térrea, sem laje, caixa d'água,
  muro e portão; o quintal é de terra batida. A casa branca de laje da largada (que encostava na estrada, a 4,3 m do eixo
  da chegada da 10K) virou de madeira e foi afastada.
- **Rodovia deformada (largada, até ~500 m)**: a rodovia da malha corre a 9–27 m da estrada de terra. Na terra, o chão
  passa do nível da estrada ao relevo real entre 4,8 e 22 m do eixo, e a rodovia pegava a altura dessa transição: subia e
  descia conforme a distância até a prova. Além disso, a regra das bocas (rua que cruza a prova encosta no nível dela)
  puxava a beira da rodovia para baixo: o asfalto tombava 1,1 m para o lado da prova (240 m), e o chão, com o asfalto de
  verdade da foto de satélite, ficava por cima da beira (a "rampa escura").
  - Correção (`src/malhaUrbana.js`, só com `altR`, que é passado só na terra): a rua que corre junto da prova segue o
    **relevo real** (`mundo.alturaRelevo`), alisado ao longo dela, e não é mais puxada para o nível da prova. O relevo
    tem grade de 20–30 m e não vê o aterro, então a diferença para a estrada de terra fica limitada a um talude de 1:2
    (da beira da estrada, 5 m do eixo, até a beira do asfalto). As ruas que cruzam a prova continuam como antes.
  - Resultado aos 240 m: o asfalto ficou nivelado de um lado ao outro (antes −0,25 a +0,85 m; agora 0,75–0,82 m) e o chão
    não passa mais por cima dele.
  - Meia e Mirim não mudam (sem `altR`): superfícies do inspetor idênticas às publicadas.

Inspetor completo (todas as provas com Mundo Real, todas as distâncias): Meia com as superfícies idênticas às da
publicação (`inspetor-publicacao-2026-12-15.json`: 109/153/272 frestas, mesma sobreposição e calçada sobre asfalto) e os
mesmos tipos de achado de antes; Mirim com as mesmas 5 frestas; Rústica 6K 39 frestas (4,1 m²) e 10K 62 (56,8 m²), antes
40 e 63; nenhum defeito novo; `casa-sobre-pista` zero em todas. `npm test` e `npm run build`: ok.

## Limitações e pendências

- A rodovia mostra uma borda escura fina (a saia da malha) na beira de fora; de longe, onde a malha sobe acima do chão
  grosso, ela aparece mais.
- Uma placa da prova (km 0,18) fica no acostamento da rodovia, com a base 0,4 m abaixo do asfalto.
- Frestas da beira da rodovia: ver acima.
