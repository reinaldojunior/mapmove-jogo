# Reconstrução urbana 3D — Etapa 2: prova de conceito num quarteirão

Data: 13/12/2026. Branch `claude/reconstrucao-urbana` (a partir da `claude/reconstrucao-urbana-etapa1`, que vem da
`claude/mundo-real-meia`). **Nada publicado**: a camada só liga com `?urbano=1` no endereço; sem isso o jogo fica igual.

## Quarteirão

- 21K da Meia de Indaiatuba, na curva do km 0,75: centro em −23,13125, −47,24973, 100 × 100 m.
- No quadrado:
  - a fileira de sobradinhos geminados ao norte da rua;
  - as casas e os comércios do lado sul;
  - a ponta do primeiro galpão.
- O OSM tem só **2 prédios** no recorte (galpões); as ~40 casas não existem no OSM. Por isso o CBERS é indispensável.

## O que foi feito

| Passo | Arquivo | Resultado |
|---|---|---|
| Recorte | `scripts/urbano/extrair.py` | OSM (Overpass ou, se estiver fora do ar, a API oficial), CBERS-4A 01/09/2025 recortado por janela e reprojetado no plano do Mundo Real (1 m, informação de 2 m) e Esri só como referência visual, fora do repositório. |
| Cruzamento e classificação | `scripts/urbano/classificar.py` | 42 lotes do CBERS + 1 galpão do OSM confirmado (99% de ocupação no CBERS). |
| Exportação | `scripts/urbano/exportar.py` → `public/urbano/<slug>/quarteirao.json` | 2,3 KB. |
| Jogo | `src/construcoesUrbanas.js` | Modelos próprios feitos por código, 3 LODs, InstancedMesh. |
| Ligação | `src/main.js` (atrás de `URBANO`), `src/mundoReal.js` (só expõe `deDados`, leitura) | Ver abaixo. |

**Como a classificação funciona:**
1. Construído = não vegetação, não sombra, fora do leito e da calçada.
2. Cada pixel fica com a rua mais perto (divisão de Voronoi), o que separa os lotes de fundo com fundo.
3. A largura do lote ao longo da rua vem da repetição da cor dos telhados (autocorrelação; deu 8–9 m).
4. Telha: vermelho/verde ≥ 1,25.
5. Laje × simples: brilho relativo aos outros lotes do quarteirão, porque o CBERS puxa para o magenta e a cor absoluta engana.
6. Andares: o CBERS não mede. Lote estreito e fundo vira sobrado com 70% de chance (sorteio fixo por posição).

**Modelos:**
- casa telha (duas águas);
- casa laje (platibanda e caixa d'água);
- casa simples/comércio (fibrocimento de uma água);
- galpão (contorno real do OSM, parede de painel, telhado metálico);
- muro de 1,8 m e portão de garagem em cada lote;
- recuo de garagem nos lotes fundos.

A fachada é uma textura de módulo de 4 m × 3 m (porta e janela no térreo, janela em cima), aplicada pela posição em metros. Não estica, qualquer que seja o tamanho da casa.

**Evitar duplicação:**
- Com `?urbano=1`, `semArvoreNaCidade` devolve "ocupado" dentro do quarteirão. Assim não entra casinha do `casas.png` nem árvore ali.
- O prédio genérico de beira de rua (molde) some dentro do quarteirão.
- O prédio OSM antigo cujo centro cai no quarteirão não é desenhado, porque a camada nova desenha o galpão.

## Imagens

- `imagens/recorte-cbers-osm.jpg`: o recorte CBERS com as ruas e os prédios do OSM.
- `imagens/classes-cbers.jpg`: lotes detectados por classe sobre o CBERS.
- `imagens/aerea-antes-depois.jpg`: vista aérea no jogo, antes (casinhas soltas a cada 10 m) e depois.

Na câmera normal do jogo, o quarteirão fica de 60 a 160 m à direita de uma avenida larga e quase não entra no quadro, antes e depois. Por isso a comparação é aérea.

## Critérios da Etapa 1 (item 13)

| # | Critério | Resultado | Situação |
|---|---|---|---|
| 1 | Prédios OSM no lugar (≤ 2 m) | 1/1 galpão confirmado pelo CBERS (99%) | OK, mas amostra mínima |
| 2 | Cobertura ≥ 80% do telhado do CBERS | **89%** | OK |
| 3 | Falso positivo ≤ 10% | 0,8% contra a máscara do próprio CBERS | Medida circular: precisa de conferência visual sua |
| 4 | Classe certa ≥ 80% | Conferência visual com a Esri: fileira de telha, fileira mista e lado sul de fibrocimento coerentes; estimativa 75–85% | **Precisa da sua conferência** |
| 5 | Nada na rua | 0 m² de lote no leito das ruas do OSM | OK |
| 6 | Sem duplicação | Casinhas, prédio genérico e galpão antigo saem do quarteirão (foto aérea) | OK |
| 7 | Desempenho | +13 a +18 chamadas de desenho (com sombra), +1,5 a 2,8 mil triângulos, +2,3 KB de download, nenhum modelo 3D a baixar | OK nos números; **FPS em celular real não medido** (o teste roda em GPU de software) |
| 8 | Jogo intacto | `npm test` 374/374; robô no 21K com `?urbano=1`, km 0 a 2,5: **penal 0** | OK |
| 9 | Desligável | Sem `?urbano=1` nada é carregado nem criado (código atrás de `URBANO`); só `deDados` (leitura) foi exposto no Mundo Real | OK |
| 10 | Visual aprovado | — | **Aguardando você** |

## Limitações vistas no teste

- **Ruas do quarteirão não aparecem.** No modo cidade do Mundo Real, o chão fora da prova é gramado, então as casas ficam "no gramado". Para ficar real, falta desenhar as ruas e calçadas do OSM em volta (a rua entre as duas fileiras, por exemplo).
- **Lote de 8–9 m.** Na Esri, os sobradinhos desta rua parecem ter ~6 m de frente. A autocorrelação achou 8–9 m; dá para restringir a faixa ou usar 2 sinais (cor e sombra).
- **Altura e andares são sorteados.** O CBERS a 2 m não mede altura.
- **Cena CBERS de 09/2025.** O que mudou depois não aparece.
- **Esri desalinhada.** A referência visual fica uns 10 m fora perto do galpão (imagem inclinada); o CBERS e o OSM batem entre si.

## Próximo passo sugerido (Etapa 3, depende da sua aprovação)

1. Ruas e calçadas do OSM no quarteirão (chão), para tirar o gramado.
2. Ajustar a largura dos lotes (faixa 5–9 m) e conferir de novo com você.
3. Testar no celular de verdade (`?urbano=1` numa prévia da Vercel) e medir o FPS.
4. Depois, ampliar para o trecho do percurso (gerar por pedaços de 100 m) e incluir a regra de cache offline de `/urbano/`.
