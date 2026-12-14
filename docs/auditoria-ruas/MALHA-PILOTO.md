# Etapa 2 — Malha urbana unificada (piloto: 6K de Indaiatuba, km 3,9)

Branch `claude/malha-unificada`. Nada foi para a `main`, nada foi publicado. A malha só aparece com
`?urbano=1&malha=unificada`. Sem esse parâmetro, o jogo monta exatamente o mesmo cenário de antes: a rodada "antes"
abaixo foi feita com o código novo e deu os mesmos números da linha de base da Etapa 1.

## O que mudou

**Antes.** Cada trecho de rua era um quadrilátero e cada esquina era outra peça. As emendas entre elas deixavam:
- frestas, por onde o chão aparece;
- asfalto em cima de asfalto;
- calçada em cima do asfalto.

**Agora.** A área inteira é calculada fora do celular, no gerador `scripts/urbano/malha.py`, e gravada pronta em
`public/urbano/<slug>/malha.json`. São três superfícies únicas:

| Superfície | Como é formada |
|---|---|
| Asfalto | União das faixas de todas as ruas do mesmo nível. Cada cruzamento é arredondado só entre as ruas que chegam nele, então o canteiro da pista dupla e a rua paralela vizinha continuam abertos. |
| Canteiro (grama) | O vão entre as duas pistas da avenida de pista dupla, menos o asfalto. A rua que atravessa o canteiro abre o canteiro. |
| Calçada | Faixa de 2,5 m em volta do asfalto da cidade, menos o asfalto e o canteiro. |

As três superfícies são uma **partição** do plano: nenhum ponto pertence a duas delas.
- Vão de rua a rua com menos de 40 m² vira calçada, ou grama quando encosta mais no canteiro ou na ponte.
- Ponte e viaduto ficam numa camada própria, sem se unir à rua de baixo.
- Tudo é triangulado em grade de 4 m e os vértices da emenda são os mesmos dos dois lados.
- Cada borda solta vira guia (calçada encostando no asfalto) ou saia (para baixo).

**No celular** (`src/malhaUrbana.js`, 50 a 70 ms) ficam só as contas leves:
- **Altura de cada vértice:** o perfil da rua a que ele pertence, ou a altura do cruzamento. O perfil fica preso na altura do cruzamento até a beira da área dele, então não há degrau.
- **Corte na faixa da prova, ponto a ponto:**
  - a rua que cruza a prova vem até a beira do asfalto dela;
  - a rua paralela, a calçada e o canteiro param na calçada da prova.
- **O chão acompanha a malha inteira** (vértices, meio dos lados e centro de cada triângulo), não só o eixo das ruas.

Pintura das faixas, bocas na calçada da prova, GPS, map matching, Supabase, percurso e lógica da corrida: sem
alteração.

## Resultado do inspetor (mesmos parâmetros nas duas rodadas)

Rodada: 6K inteira, `--vista 200`, medidor oficial da Etapa 1. A área medida é a caixa da malha menos 15 m de borda,
no jogo x 1337 a 1854 e z −2942 a −2663. JSON completo em [`malha-piloto/comparativo-6k.json`](malha-piloto/comparativo-6k.json).

| Na área do piloto | Antes | Depois |
|---|---|---|
| Frestas reais | 237 (311,7 m²) | **10 (2,1 m²)** |
| Asfalto sobreposto | 23 (731,5 m²) | **1 (89,9 m²)** |
| Calçada sobre asfalto | 43 (645,4 m²) | **1 (22,1 m²)** |
| Ilhas cercadas (informativo) | 9 (1.220 m²) | 4 (648 m²) |

| 6K inteira | Antes | Depois |
|---|---|---|
| Frestas reais | 1.495 | 1.275 |
| Asfalto sobreposto | 66 | 54 |
| Calçada sobre asfalto | 125 | 83 |
| Ilhas (informativo) | 50 | 45 |
| Defeitos antigos (chão sobre a pista, boca solta, urbano sobre a pista, chão sobre rua urbana) | 1 | 1 (o mesmo; nenhum novo) |

A malha gerada, medida sozinha e plana, tem 0 frestas, 0 sobreposições, 0 calçadas sobre asfalto e 4 ilhas.

### O que sobra, e por quê

1. **1 asfalto sobreposto (90 m²) e 1 calçada sobre asfalto (22 m²) no cruzamento grande.**
   - Na mesma área, antes eram 4 sobreposições (415 m²) e 8 calçadas sobre asfalto (101 m²).
   - É o viaduto passando por cima do cruzamento.
   - O tabuleiro vai reto de uma cabeceira à outra, e onde cruza a rua de baixo ainda está a menos de 0,6 m dela.
   - Não é emenda da malha: é altura de ponte. Separar os níveis (o tabuleiro subir sobre a rua de baixo) é a **Etapa 5** do plano (acessos e viadutos com níveis); não mexi nisso aqui.
2. **10 frestas de 0,06 a 0,6 m² (2,1 m² no total).**
   - Ficam onde duas ruas lado a lado estão em níveis diferentes: a alça no aterro e a rua de baixo, com até 3,3 m de desnível.
   - A malha está ligada, mas a faixa entre elas fica quase vertical (um talude), e o medidor, olhando de cima, conta isso como parede.
   - Também é assunto de níveis (Etapa 5).
3. **Ilhas (informativo).** As 4 que restam são ilhas e miolos de verdade, cercados de pista. Nenhuma foi fechada à força.
4. **Emenda na borda do piloto.**
   - Na faixa de 15 m em volta da caixa, onde a malha nova encontra as ruas antigas, apareceram 9 frestas (40 m²) e 10 sobreposições (95 m²). Antes eram 2 frestas e nenhuma sobreposição.
   - É a costura entre o sistema antigo e o novo, e só existe enquanto o piloto cobre uma área só.
   - Na expansão, a malha cobre a prova inteira e essa costura deixa de existir.

### Mudança visual a conferir

Nos 3,95 km, ao lado da calçada da prova, agora aparece o asfalto real da rua que corre junto dela. Antes ali ficava o
chão de terra, e o medidor contava como fresta. A geometria agora está certa, mas um poste da prova fica na beira desse
asfalto. Ver [`malha-piloto/jogo-3945m-antes-depois.jpg`](malha-piloto/jogo-3945m-antes-depois.jpg) (o tempo
nublado/sol muda sozinho entre as rodadas; não tem relação com a malha).

## Imagens (mesmos enquadramentos antes e depois)

As vistas aéreas são as superfícies extraídas do jogo de verdade, com os defeitos do inspetor em círculos. Não é imagem
de satélite.

- Área inteira: [`aerea-antes.png`](malha-piloto/aerea-antes.png) / [`aerea-depois.png`](malha-piloto/aerea-depois.png)
- Cruzamento complexo: [`zoom-cruzamento-antes.png`](malha-piloto/zoom-cruzamento-antes.png) / [`zoom-cruzamento-depois.png`](malha-piloto/zoom-cruzamento-depois.png)
- Alça e ponte junto da prova: [`zoom-ponte-antes.png`](malha-piloto/zoom-ponte-antes.png) / [`zoom-ponte-depois.png`](malha-piloto/zoom-ponte-depois.png)
- Câmera do jogo, celular: [`jogo-3850m-antes-depois.jpg`](malha-piloto/jogo-3850m-antes-depois.jpg), [`jogo-3945m-antes-depois.jpg`](malha-piloto/jogo-3945m-antes-depois.jpg)

## Testes e build

- `test/malha-urbana.test.js`: 6 testes. O gerador roda em redes de teste e a malha é medida com o medidor oficial; precisa de 0 frestas, 0 sobreposições e 0 calçadas sobre asfalto:
  - cruzamento em T, em X e torto;
  - avenida de pista dupla: o canteiro fica, sem asfalto por cima;
  - ruas paralelas a 9 m: a calçada separa as duas;
  - viaduto: camada própria, e a rua de baixo segue inteira;
  - rotatória: anel e braços ligados, ilha aberta;
  - no jogo: o corte na faixa da prova e a altura no nível da prova.
- `test/superficies.test.js`: novo teste. O medidor deixava de contar lasca de piso plana e fina como parede. A correção mudou pouco a linha de base: na janela da auditoria, 444 viraram 441 frestas; na 6K inteira o total não mudou (1.495).
- `npm test`: 399 testes, todos passam.
- `npm run build`: ok. O `malha.json` (1,09 MB) vai junto, mas só é baixado com `&malha=unificada`.

## Como reproduzir

Dependências: Python 3 com `pip install shapely mapbox_earcut`.

1. Gerar a malha:
   ```
   python3 scripts/urbano/malha.py public/urbano/1-meia-maratona-de-indaiatuba-2026-12-13/percurso.json \
     --caixa=1368,-434,1915,-125 --saida public/urbano/1-meia-maratona-de-indaiatuba-2026-12-13/malha.json
   ```
2. Rodar o inspetor antes e depois (servidor de dev na porta 5191):
   ```
   node scripts/inspecao/inspetor.mjs --prova 1-meia-maratona-de-indaiatuba-2026-12-13 --dist 6K --urbano --json antes.json
   node scripts/inspecao/inspetor.mjs --prova 1-meia-maratona-de-indaiatuba-2026-12-13 --dist 6K --malha --json depois.json
   ```
3. Comparar:
   ```
   node scripts/inspecao/compara-malha.mjs antes.json depois.json public/urbano/1-meia-maratona-de-indaiatuba-2026-12-13/malha.json \
     --desloca 45.95,2522.55 --saida comparativo.json
   ```
4. Imagens:
   - `docs/auditoria-ruas/ferramentas/extrai.mjs` (geometria do jogo);
   - `vista-malha.py` (vista aérea com os defeitos);
   - `foto-jogo.mjs` (câmera do jogo).

## Próximo passo (aguardando aprovação)

A expansão não foi feita. Se aprovado:
1. Gerar a malha da prova inteira, o que também acaba com a costura da borda.
2. Repetir a comparação em todas as distâncias.
3. Depois, Etapa 5 (níveis de viaduto), que resolve o que sobrou acima.
