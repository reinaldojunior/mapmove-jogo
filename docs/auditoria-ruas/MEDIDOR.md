# Etapa 1: medidor de frestas e sobreposições no inspetor

Nenhuma geometria do jogo foi mudada nesta etapa. Mudaram só as ferramentas de inspeção e os testes:

- `scripts/inspecao/superficies.mjs`: a conta, em JavaScript puro, numa grade de 25 cm vista de cima.
- `scripts/inspecao/inspetor.mjs`: com `--urbano`, mede a prova inteira e mostra os 100 m piores de cada tipo.
  `--json arquivo` grava tudo para comparar antes e depois; `--vista` define até quantos metros da prova conta
  (padrão 200).
- `test/superficies.test.js`: 11 casos sintéticos.

```
node scripts/inspecao/inspetor.mjs --prova 1-meia-maratona-de-indaiatuba-2026-12-13 --urbano --json saida.json
node docs/auditoria-ruas/ferramentas/valida-medidor.mjs <extração da janela> saida.json   # confere com a auditoria
```

## O que ele mede

| Tipo | Defeito | Conta como defeito |
|---|---|---|
| `fresta-urbana` | buraco < 40 m² entre superfícies urbanas (asfalto, esquina, calçada, grama) que deviam se encostar | sim |
| `asfalto-sobreposto` | duas peças de asfalto uma sobre a outra, diferença de altura < 0,6 m (ponte não conta) | sim |
| `calcada-sobre-asfalto` | calçada mais alta que o asfalto no mesmo lugar (até 0,6 m) | sim |
| ilha cercada | buraco de 40 a 400 m² todo cercado de piso | não, só informativo |

Uma ilha cercada pode ser ilha de verdade, mas também pode ser grama entre corredores de estacionamento ou um pedaço de
canteiro que faltou.

Detalhes da conta:

- A fita e a calçada da prova (7,6 m de cada lado) contam como piso, porque o jogo as desenha por cima.
- A conta vai por ladrilhos de 250 m com 12 m de margem, para caber na memória sem cortar fresta na emenda.
- Leva de 22 a 28 s por distância, além do que o inspetor já levava.

## Validação com a auditoria (largada da 6K, mesma janela de 547 × 308 m)

| Conta | Frestas | Sobreposição | Calçada sobre asfalto |
|---|---|---|---|
| Auditoria (`diagrama.py`) | 912 (340 m²) | 99 m² | 21 m² |
| Medidor, modo `conta: 'auditoria'` | **912 (340 m²)** | **99 m² (9 manchas)** | **21 m² (8 manchas)** |
| Medidor, mesmo modo em ladrilhos | 919 (340 m²) | 99 m² | 21 m² |
| Medidor como o inspetor usa | **444 (232 m²)** | 99 m² | 21 m² |

O medidor reproduz a auditoria número por número. A diferença dos ladrilhos (+7) são frestas na borda da janela que a
conta de janela única perdia.

A conta do inspetor corrige três pontos da conta da auditoria, cada um com teste:

1. **Serrilhado.** A célula cujo centro caía exatamente na diagonal comum a dois triângulos não entrava em nenhum dos
   dois e virava fresta de 1 célula. Agora vale a regra de borda (a célula entra em um só).
2. **Canto de quarteirão.** O fechamento de 2 m preenche todo canto côncavo de 90° ou mais e chamava isso de fresta.
   Agora a mancha só conta se mais de 70% da borda dela encostar em piso, que é o jeito de uma fresta entre duas peças.
   O teste vale com o quarteirão reto e girado.
3. **Buraco largo e pequeno.** Antes passava sem ser contado. Um buraco < 40 m² todo cercado de piso, mas mais largo
   que 4 m (o fechamento não alcança), agora conta como fresta. Exemplo: pedaço de canteiro que faltou.

Tamanho das frestas que sobraram na janela: 370 de 1 célula, 48 menores que 1 m², 11 de 1 a 5 m² e 15 maiores que 5 m².

As de 1 célula **são reais**: o centro da célula fica a 4,4 cm (mediana) da borda mais próxima. São fissuras de poucos
centímetros entre peças vizinhas, que aparecem em sequência ao longo de uma emenda (por exemplo, a fileira ao longo do
canteiro de grama).

Imagem: `medidor-largada-6k.png`.

- Em cima, a conta da auditoria; embaixo, a do inspetor.
- Magenta = fresta, vermelho = sobreposição, laranja = calçada sobre asfalto, azul-claro = ilha cercada.
- As ilhas marcam a grama entre os corredores dos estacionamentos e o canteiro aberto ao lado da rodovia, dois
  problemas da auditoria.

## Linha de base: meia de Indaiatuba inteira, com `?urbano=1`

Medido até 200 m da prova. Arquivo completo: `linha-base-indaiatuba.json`.

| Distância | Frestas | Sobreposições | Calçada sobre asfalto | Ilhas (informativo) |
|---|---|---|---|---|
| 6K | 1.495 (1.649 m²) | 66 (1.301 m²) | 125 (1.285 m²) | 50 (6.561 m²) |
| 10K | 1.442 (1.651 m²) | 83 (1.359 m²) | 143 (1.675 m²) | 68 (9.877 m²) |
| 21K | 1.797 (2.367 m²) | 89 (1.582 m²) | 168 (1.853 m²) | 79 (12.906 m²) |

- Na 6K, com a conta da auditoria, seriam 3.334 frestas; com a conta nova são 1.495.
- O pior trecho de sobreposição da 6K é o km 3,9 (`sobreposicao-6k-3900m.png`). Ali há um cruzamento denso, com
  esquinas a ~10 m uma da outra, e esquinas puladas ao lado da prova, onde as ruas cortadas se cruzam sem esquina.
  É defeito de verdade, não ponte.
- Os defeitos antigos do inspetor não mudaram:
  - 6K: 1 chão sobre a pista.
  - 10K: 4 bocas soltas e 11 chãos sobre a pista.
  - 21K: 4 bocas soltas e 30 chãos sobre a pista.
  - 0 urbano sobre a pista e 0 chão sobre rua urbana.

## Limites conhecidos

- Mede o piso visto de cima. Desnível entre peças que se encostam (degrau) é com os itens de altura que já existem.
- Usa a altura gravada nos vértices. Longe do corredor o shader sobe o piso (`aDy`), mas perto da prova, onde o
  corredor vê, a altura é a real.
- Buraco cercado maior que 400 m² não é contado: pode ser quarteirão.

## Para as próximas etapas

Cada etapa roda o inspetor com `--urbano --json` e compara com `linha-base-indaiatuba.json`. A meta da malha unificada
é zero frestas e zero sobreposições, menos ilhas, e nenhum item antigo piorando.
