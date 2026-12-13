# Reconstrução urbana 3D — Etapa 1: auditoria técnica e planejamento

Data: 13/12/2026. Escopo: só leitura, análise e documentação. Nenhum código, script, dado, percurso, terreno,
Supabase ou publicação foi alterado.

**Base analisada:** branch `claude/mundo-real-meia` (commit `2f07fd9`), que ainda **não está na main nem publicada**.
As casinhas do satélite (`casas.png`) só existem nessa branch. A produção roda `b7f04c1` (Rústica fase 2), sem Mundo Real
na Meia. Este documento está na branch `claude/reconstrucao-urbana-etapa1`, criada a partir dela.

Legenda usada em todo o texto:
- **[EXISTE]**: já está no código.
- **[REUSA]**: pode ser aproveitado como está ou com pouca mudança.
- **[DESENVOLVER]**: precisa ser feito.
- **[TESTAR]**: hipótese que precisa de medição antes de decidir.
- **[DÚVIDA]**: ainda não sei; registrado para não inventar.

---

## 1. Arquitetura atual (com referências)

### 1.1 Do Portal até a cena

| Etapa | Onde | O que faz |
|---|---|---|
| Lista de provas | `src/main.js:60-99` (`PROVAS`) | Cada prova tem `slug`, `cidade` e flags. A Meia tem `mundo: '/mundo/1-meia-…/'` (linha 65). |
| Percurso | Supabase `corrida_distancias.percurso` (`[lat, lon, alt]`) | Lido pelo jogo. Correções ficam no jogo (`scripts/percurso/`). **Fora do escopo.** |
| Entorno OSM | `scripts/gerar-osm.py` → `public/osm/<slug>.json` | Baixa a API do OSM em blocos de ~650 m e guarda prédios, vias, áreas, árvores, POIs e pontes. |
| Leitura OSM no jogo | `src/main.js:4990` (`fetch('/osm/…')`) → `prepararOSM` em `src/osm.js:22` | Converte lat/lon para o plano local do jogo (`predios[].pts`). |
| Mundo Real | `scripts/gerar-mundo-real.py` → `public/mundo/<slug>/` | Relevo (Copernicus), satélite (Sentinel-2), cobertura (WorldCover) e `casas.png`. |
| Leitura Mundo Real | `src/mundoReal.js:27` (`carregarDadosMundo`) | Busca `dados.json`, `relevo.bin`, `satelite.jpg`, `cobertura.png` e, se `D.casas`, `casas.png`. |
| Montagem | `src/main.js:5298` (`montarMundo`) → `criarMundo` em `src/mundoReal.js:69` | Passa `cidade: !cfg.terra` e `bloqueado: semArvoreNaCidade`. |

### 1.2 Arquivos do Mundo Real da Meia (`public/mundo/1-meia-maratona-de-indaiatuba-2026-12-13/`)

| Arquivo | Tamanho | Conteúdo |
|---|---|---|
| `dados.json` | 28 KB | Origem `lat0/lon0`, `area` (8,16 × 9,12 km, x −4080…4080, z −4560…4560), grades, percursos, `osm` (`predio`, `rio`), `casas: true` e `creditos`. |
| `relevo.bin` | 372 KB | Int16, grade de 20 m (408 × 456). |
| `satelite.jpg` | 178 KB | Sentinel-2, grade de 10 m (816 × 912). |
| `cobertura.png` | 74 KB | WorldCover, mesma grade de 10 m. |
| `casas.png` | 745 KB | RGB, 816 × 912, célula de 10 m: R = telhado (1 telha, 2 claro), G = ângulo até a rua, B = distância até a rua (m). 84.599 células de telha e 32.834 de laje/claro. |

O texto de créditos já existe em `dados.json` → `creditos`:
"Contém dados Copernicus Sentinel modificados (2026) · Copernicus DEM GLO-30 © DLR/Airbus · ESA WorldCover 2021 (CC BY 4.0)".

### 1.3 Organização do `src/mundoReal.js` (805 linhas)

| Bloco | Linhas | Detalhe |
|---|---|---|
| Níveis de qualidade | 17-21 | `NIVEIS[0..2]`: raio 420/300/240 m, passo da malha 2,5/4/5 m, `passoLonge` 12,5/20/25, `tamEstr` 1024/512/512. |
| Dados e cache em memória | 24-44 | `cache` (Map), `dadosProntos`, `prepararDadosMundo`. |
| Ajuste jogo → dados | 47 | `ajusteAfim`: o jogo usa o percurso; os dados usam tmerc local. `T.para` e `T.de` convertem. |
| Pedaços de chão | 190 | `PED = 100` m. Grade `NPX × NPZ` sobre a área. |
| Chão longe | 199-230 | `matChao(longe)`: malha única da área inteira; os pedaços perto são recortados pela máscara `uMasc`. |
| Casas da fazenda (OSM) | 283 | Só fora da cidade (`cidade ? [] : D.osm.predio`). |
| Árvores | 373-460 | `modeloArvore`, 3 LODs (perto, longe, bolas). |
| `Balde` | 419-434 | Envelope de `InstancedMesh` com capacidade fixa, `frustumCulled = false`, cor por instância. |
| Pedaço | 474-553 | `geoPedaco` e `montarPedaco(pi, pj, ps)`, sorteio determinístico por pedaço (`TX.sorteador`). |
| Casas da cidade | 624-720 | `NIVEIS_CASA`, `matParede`, `geoParede`, `geoTeto`, `montarCasas`, `atualizarCasas`, `encherCasas`. |
| Atualização | 722-760 | `encherBaldes`, `tirarPedaco` (dispose da geometria), `atualizarPedacos`. |
| Nível e API | 762-805 | `usarNivel`, `refazer`, `info`, `descartar`. |

### 1.4 Instâncias, geometria e material (estado atual)

- **[EXISTE]** Tudo o que se repete usa `InstancedMesh` via `Balde`. Cada `Balde` é **uma** chamada de desenho
  (mais uma por mapa de sombra quando `castShadow`).
- **[EXISTE]** Material compartilhado por tipo; a variação vem de cor por instância (`instanceColor`) e escala.
- **[EXISTE]** Fade por distância em shader (`comFade`, `CASA_FADE`) em vez de troca brusca.
- **[EXISTE]** `frustumCulled = false` nos `Balde`: a GPU recebe todas as instâncias mesmo fora da tela.
  Ponto de atenção para performance (ver 8).
- **[EXISTE]** GLBs com Draco: `GLTFLoader` + `DRACOLoader` em `src/main.js:537-539`, decoder em `public/draco/`.
  `public/modelos/` soma 22 MB, quase tudo personagens e cães (0,5–1,3 MB cada). Prédios do jogo como
  `escola.glb` (238 KB), `igreja.glb` (185 KB), `mercado.glb` (147 KB) e `padaria.glb` (138 KB) já são GLBs próprios.

### 1.5 Armazenamento offline (`vite.config.js`)

- **[EXISTE]** PWA com workbox. Precache só de `js, css, html, wasm, webmanifest, woff2`.
- **[EXISTE]** Cache em tempo de uso (CacheFirst):
  - `/modelos/` e `/draco/` → `assets-binarios`, 100 itens, 30 dias;
  - `/osm/`, `/percursos/`, `/ruas/` → `dados-prova`, 100 itens, 7 dias;
  - `.png`/`.jpg` → `imagens`, 150 itens, 30 dias.
- **Lacuna encontrada:** `/mundo/*/dados.json` e `/mundo/*/relevo.bin` **não casam com nenhuma regra**. As imagens do
  mesmo diretório são guardadas; o JSON e o relevo, não.
  - Consequência: sem internet, `carregarDadosMundo` falha. O `catch` limpa o cache e `montarMundo` cai no mundo antigo.
    O jogo não quebra, mas perde o Mundo Real offline.
  - Não afeta produção hoje (a Meia com Mundo Real não está publicada). Deve ser resolvido antes de publicar,
    e a camada urbana nova não pode repetir o problema.

---

## 2. Como funcionam hoje as casas e prédios

Hoje há **quatro fontes** de construção na Meia (na branch de trabalho):

| # | Fonte | Onde | Como é colocada | Limitações |
|---|---|---|---|---|
| 1 | Prédio genérico de beira de rua | `predio()` em `src/main.js:1184`, molde em `:1591` | Caixa com `texJanelas`, 5–22 m, a 19–24 m do eixo, densidade 0,6 na cidade. | Não sabe nada do lugar real. Não confere se cai em cima de prédio OSM (o teste `invade` em `:1666` só olha a pista). **[DÚVIDA]** se há sobreposição visível; precisa conferir em foto. |
| 2 | Prédios OSM | `malhaDePredios` em `src/main.js:3946`, chamado em `:4104` | Extrusão do contorno; base no ponto mais baixo do relevo; altura por `alturaPredio` (`:3934`); telhado plano. Uma malha só, uma chamada de desenho. | Só 78 prédios na Meia (39 `detached`, 24 `yes`, 8 `warehouse`, 6 `apartments`, 1 `roof`). Nenhum com `height`; 1 com `building:levels`. Só vem o que está a 140 m do percurso (`gerar-osm.py:76`). |
| 3 | Fachadas de lugares | `colocarLocais` em `src/main.js:4736` | Igreja, escola, mercado, padaria, posto: GLB próprio no lugar do prédio OSM. | Só POIs com categoria. |
| 4 | Casinhas do satélite | `montarCasas` em `src/mundoReal.js:667` | Uma casinha por célula de 10 m marcada no `casas.png`, virada para a rua mais perto, alinhada a 2,5 m da rua se estiver a menos de 13 m dela. | Detalhes abaixo. |

### 2.1 Como o `casas.png` é gerado (`scripts/gerar-mundo-real.py`, bloco da cidade)

1. Lê o Sentinel-2 original (10 m), **antes** de trocar o fundo urbano por gramado.
2. Classifica cada pixel:
   - **telha**: `r > g·1,12`, `r > 85`, `r − b > 25`;
   - **laje/claro**: luminância > 120 e saturação < 0,25.
3. Restringe a uma zona: `cob == 50` (WorldCover "construído") dilatada, sem árvore (10) nem água (80), e com textura local
   (desvio da luminância em 3×3 > 9). Isso tirou o solo vermelho de loteamento novo.
4. Ruas: Overpass (3 espelhos × 3 tentativas, cache em `/tmp/mundo-real-ruas-<slug>.json`), desenhadas a 2 m com largura
   por tipo (motorway 22 … residencial 9 m).
5. `distance_transform_edt` com índices dá, para cada célula de 10 m, o ângulo até a rua mais perto (canal G) e a distância
   até a borda (canal B). Células a menos de 2,5 m da rua são zeradas.

### 2.2 Como o jogo lê e coloca (`src/mundoReal.js:624-720`)

- Raio e teto por nível (`NIVEIS_CASA`): 900 m / 16.000 casas, 650 m / 9.000, 450 m / 5.000.
- Por pedaço de 100 m, `montarCasas` percorre as células, sorteia o tamanho (7–9,5 × 9–12 m; 15% sobrado 5,6–6,2 m, senão
  2,9–3,4 m) e descarta se:
  - estiver a menos de 32 m do percurso;
  - estiver na água;
  - cair em prédio OSM ou na boca de uma travessa (`bloqueado` = `semArvoreNaCidade`, `src/main.js:5314`).
- Altura da base = mínimo do relevo nos 4 cantos; a caixa da parede tem 0,4 m enterrados para o terreno inclinado.
- Geometria: parede = `BoxGeometry` (12 triângulos), telhado de duas águas (8 triângulos). Duas chamadas de desenho no total
  (+2 de sombra).
- Fachada: textura de canvas 128×96 com uma janela a cada módulo de 4 × 3 m (UV calculado no shader pela escala da instância).

### 2.3 O que a camada atual **não** resolve (motivo do projeto)

- A unidade é a célula de 10 m, não o lote nem o prédio. Um galpão de 40 × 80 m vira ~30 casinhas enfileiradas.
- Não há classificação de tipo (casa, prédio, comércio, galpão); só cor do telhado.
- O tamanho é sorteado, não medido.
- Sem muros, portões ou garagens.
- Sem LOD de geometria: a mesma caixa perto e longe, só com fade no limite.

---

## 3. Integração do CBERS-4A

### 3.1 O que já foi testado nesta sessão **[EXISTE como teste manual, não no repositório]**

- Catálogo: BDC/INPE STAC, `https://data.inpe.br/bdc/stac/v1/search`, coleção **`CB4A-WPM-PCA-FUSED-1`**, ativo `tci`.
- Formato: COG em blocos de 512, EPSG:32723, **2 m**, RGB uint8 (0 = sem dado). Cena inteira ~5 GB, mas a leitura por janela
  via `/vsicurl/` (rasterio/GDAL) baixa só o recorte. Não precisa de token.
- Rede: `data.inpe.br` já está liberado no ambiente. O espelho da AWS (`cbers-pds`) é "requester pays" e deu AccessDenied.
- Melhor cena para Indaiatuba: `CBERS4A_WPM_PCA_RGB321_20250901_203_142` (01/09/2025). Outras: 20260708 (névoa),
  20250801 (escura), 20240725.

### 3.2 O que 2 m permitem e o que não permitem

| Dá para ver | Não dá para ver |
|---|---|
| Mancha de telhado de cada casa (casa típica 8 × 12 m ≈ 4 × 6 pixels) | Portas, janelas, portões |
| Cor do telhado (telha cerâmica, laje, metálico claro) | Muro de 15 cm (só a sombra às vezes) |
| Galpões e prédios grandes com contorno bom | Divisa exata entre duas casas geminadas da mesma cor |
| Quintal, piscina, árvore grande | Número de andares (só por sombra, com erro) |

Por isso o projeto usa o CBERS só para **ocupação, cor de telhado e prédio que falta no OSM**. Portas, janelas e muros
vêm do modelo próprio, por regra.

### 3.3 Integração proposta **[DESENVOLVER]**

- Ler um recorte por janela da cena escolhida, reprojetar para o mesmo plano tmerc da prova (`gerar-mundo-real.py` já faz isso
  com o Sentinel; **[REUSA]** a mesma função de reprojeção).
- Gerar a máscara de telhado a 2 m com a mesma lógica de cor do `casas.png` (**[REUSA]** os limiares como ponto de partida;
  **[TESTAR]** recalibrar, porque o CBERS PCA tem outra resposta de cor que o Sentinel).
- Tudo offline no gerador (Python). O jogo nunca lê CBERS direto.

**[DÚVIDA]** a cena é de 09/2025. Casa construída depois não aparece. O OSM pode estar mais novo ou mais velho que ela.

---

## 4. Método CBERS × OSM

Proposta em ordem, tudo com bibliotecas que já usamos (numpy, scipy.ndimage, rasterio, pyproj, Pillow). **[DESENVOLVER]**

1. **Base OSM**: polígonos `building=*` da área do teste (não só a 140 m do percurso: o `gerar-osm.py` corta aí; o gerador novo
   pede a área inteira do quarteirão ao Overpass).
2. **Máscara CBERS** a 2 m (telha / laje / metálico / nada).
3. **Confirmação**: para cada prédio OSM, a fração do contorno coberta pela máscara.
   - ≥ 50% → confirmado; a cor dominante dentro dele dá o tipo de telhado.
   - < 20% → possivelmente demolido ou desenho errado → **incerto** (fica, mas sem detalhe; ver abaixo).
4. **Faltantes**: máscara CBERS **fora** de qualquer polígono OSM (com 2 m de folga) →
   `ndimage.label` → componentes conexos → filtra por área (≥ 30 m², ≤ 5.000 m²) →
   retângulo mínimo orientado de cada componente (PCA dos pixels; não precisa de OpenCV).
5. **Quebra em lotes**: componente grande de telha vermelha numa quadra residencial é quase sempre fileira de casas geminadas.
   Cortar ao longo da rua em módulos de 8–12 m (a frente típica de lote). **[TESTAR]** se o corte fica crível.
6. **Orientação**: a frente olha para a rua mais perto (**[REUSA]** a transformada de distância já feita para o `casas.png`).
   O eixo maior do retângulo dá o giro fino.

Sem IA pesada: a resolução de 2 m e o tamanho de 100 × 100 m não justificam segmentação por rede neural agora. Se o passo 5
falhar no teste, a alternativa é segmentar por bordas (gradiente) antes de pensar em modelo treinado.

**Dados incertos** (cada prédio sai com um campo `conf` 0–2):
- 2 = OSM confirmado pelo CBERS;
- 1 = só CBERS (formato aproximado);
- 0 = só OSM, sem sinal no CBERS.
O jogo pode desenhar `conf 0` só como volume simples, ou não desenhar. **[TESTAR]** qual fica melhor.

---

## 5. Classificação

Regra simples por pontuação, na ordem; o primeiro que bater vence. **[DESENVOLVER]**

| Classe | Sinal principal | Sinal de apoio |
|---|---|---|
| Galpão / industrial | OSM `warehouse`, `industrial`, `landuse=industrial`; ou área > 600 m² com telhado claro/metálico | Proporção alongada, perto de avenida |
| Prédio residencial | OSM `apartments` ou `building:levels ≥ 4` | Área 200–1.500 m², sombra longa no CBERS **[TESTAR]** |
| Comércio | OSM `commercial`, `retail`, `shop=*` dentro; ou térreo colado na calçada em avenida | POI no ponto |
| Prédio baixo | 2–3 andares por tag; ou área 150–400 m² com laje | — |
| Casa telha | Área 40–250 m², telha | Quadra residencial |
| Casa laje / moderna | Área 40–250 m², laje clara | — |
| Casa simples | Área < 60 m² ou telha escura/irregular | Borda de bairro |

**Tamanho**: do contorno (OSM) ou do retângulo (CBERS).
**Altura**: `height` > `building:levels × 3,0` > tabela da classe com sorteio determinístico.
**[EXISTE]** `alturaPredio` (`src/main.js:3934`) já tem essa lógica de fallback e pode ser a base.

Dados do OSM da Meia hoje: nenhum `height`, um `building:levels`. A altura vai ser quase toda por classe. **Isso é uma
limitação real, não um detalhe.**

---

## 6. Biblioteca de modelos

### 6.1 Proposta de 10 modelos base **[DESENVOLVER]**

| # | Modelo | Pegada nominal | Partes trocáveis |
|---|---|---|---|
| 1 | Casa térrea telha | 8 × 12 m | telhado 2 ou 4 águas, varanda |
| 2 | Sobrado telha | 7 × 12 m | sacada |
| 3 | Casa laje (platibanda) | 8 × 12 m | caixa d'água aparente |
| 4 | Casa moderna | 10 × 14 m | vidro grande, volume deslocado |
| 5 | Casa simples / edícula | 6 × 8 m | sem reboco (bloco) |
| 6 | Comércio de rua | 8 × 15 m | porta de enrolar, toldo, placa lisa sem marca |
| 7 | Prédio baixo (2–3 andares) | 12 × 20 m | térreo comercial ou não |
| 8 | Prédio residencial | 15 × 25 m, módulo de andar | n° de andares por empilhamento |
| 9 | Galpão | módulo de 10 × 20 m | telhado metálico em arco ou duas águas |
| 10 | Industrial / pavilhão | módulo 20 × 40 m | platibanda, docas |

Peças avulsas instanciadas (uma geometria cada): muro (módulo de 1 m), portão de garagem, portão social, grade.

### 6.2 Variação sem muitos arquivos

- **Um GLB por modelo, com 3 LODs dentro** (`<nome>_L0`, `_L1`, `_L2`). Total previsto: 10 GLBs + 1 de peças.
- **Escala não uniforme** dentro de limites por modelo (ex.: casa aceita 0,8–1,3 na largura). Acima disso, troca de modelo.
- **Textura em atlas** única para todos (paredes, telha, laje, metal, vidro, portões) e **um material** compartilhado
  para paredes/teto. **[REUSA]** o truque de UV por escala do `matParede` (`src/mundoReal.js:642`) para não esticar janela.
- **Cor por instância** (`instanceColor`) para pintura de parede e tom do telhado (**[REUSA]** `CORES_PAREDE`).
- **Sorteio determinístico** por id do prédio (hash do OSM id ou da posição), igual ao `TX.sorteador` já usado.
  A mesma casa sai igual em toda partida e em todo aparelho.
- Prédio residencial: um módulo de andar instanciado N vezes + térreo + cobertura.

### 6.3 Como produzir os modelos

| Caminho | Licença | Comentário |
|---|---|---|
| **Procedural em código** (Three.js ou Blender/Python) | Nossa | Mais controle, menor arquivo, sem risco. **Recomendado** para casas, galpões e muros, que são caixas e prismas. |
| Kenney.nl (City Kit, Building Kit) | CC0 | Bom para comparar ou peças; estilo pode destoar. `kenney.nl` está liberado na rede. **[TESTAR]** estilo. |
| Higgsfield / Meshy (imagem → 3D) | Uso comercial conforme o plano assinado **[DÚVIDA]** conferir termos atuais | Malha suja, muitos triângulos, precisa remesh. Ruim para LOD; serve só para peças especiais. |
| OpenGameArt | Varia por arquivo (CC0, CC-BY, GPL) | Conferir item a item; evitar GPL/CC-BY-SA em asset. |

Regra do projeto: sem logos, sem marcas, sem fachada que imite loja real.

---

## 7. Arquitetura recomendada da camada

### 7.1 Princípio

Camada **independente e desligável**: se os arquivos dela não existirem ou falharem, o jogo fica exatamente como hoje.
Ela só **lê** o que o jogo já calcula (altura do terreno, transformação jogo↔dados, posição do corredor, distância à pista).
Nunca escreve em percurso, terreno, relevo, vegetação, obstáculos, ranking, recordes ou Supabase.

### 7.2 Estrutura proposta **[DESENVOLVER]**

```
scripts/urbano/                     (Etapa 2+; nada criado nesta etapa)
  gerar-urbano.py                   OSM + CBERS → classificação → pedaços
public/modelos/urbanos/
  casa-telha.glb … industrial.glb   10 GLBs com 3 LODs cada + pecas.glb
  atlas-urbano.webp                 uma textura para todos
public/urbano/<slug>/
  indice.json                       versão, área, tamanho do pedaço, lista de pedaços, créditos
  p_<i>_<j>.bin                     um arquivo por pedaço de 100 m (registros binários compactos)
src/construcoesUrbanas.js           carrega o índice, os pedaços perto do corredor e monta InstancedMesh
```

Registro por prédio no `.bin` (~16 bytes): x, z (int16, dm), giro (uint8), modelo (uint8), largura, fundo, altura (uint8, 0,25 m),
cor de parede e telhado (uint8 cada, índice de paleta), conf + flags (muro, portão, garagem).

### 7.3 Ligação com o jogo (mínima)

- Uma flag nova em `PROVAS` (ex.: `urbano: '/urbano/<slug>/'`) e uma chamada em `montarMundo` depois de `criarMundo`.
- `criarMundo` precisa expor (só leitura) `altura`, `T`, `perto` e o `PED`. Hoje são internas; a mudança é exportar,
  não alterar. **[TESTAR]** se basta o `mundo.altura` já público.
- Atualização: no mesmo laço que chama `atualizarPedacos` (`src/mundoReal.js:734`).

### 7.4 Evitar prédio duplicado

Com a flag `urbano` ligada:
- desliga as casinhas do `casas.png` (`comCasas = false`);
- desliga `malhaDePredios` só para os prédios que a camada nova já desenha (os dois usam o mesmo OSM id);
- o molde `predio()` de beira de rua some na área coberta;
- as fachadas de `colocarLocais` (igreja, escola…) **têm prioridade**: a camada nova pula polígonos com local.

O mesmo `bloqueado` de hoje (`semArvoreNaCidade`) passa a consultar também a camada nova, para árvore não nascer dentro de casa.

---

## 8. LOD e otimização

### 8.1 Orçamento proposto para celular de entrada **[TESTAR]** todos os números

| | LOD0 (perto) | LOD1 (médio) | LOD2 (longe) |
|---|---|---|---|
| Distância inicial | 0–120 m | 120–350 m | 350–700 m |
| Triângulos por casa | 300–800 (beiral, janelas em relevo, muro, portão) | 40–80 (caixa + telhado) | 12–20 (volume) |
| Sombra | sim | não | não |
| Textura | atlas 1024 | atlas 512 (mip) | só cor |

- **Chamadas de desenho**: uma `InstancedMesh` por (modelo × LOD) visível. 10 modelos × 3 LODs = até 30, mais ~4 de peças.
  Hoje as casinhas são 2. A meta é ≤ 40 chamadas a mais no pior caso.
- **Triângulos**: com 1.500 casas em LOD0 a 500 tri = 750 mil. É alto para celular de entrada. Proposta: raio do LOD0
  curto (≈ 80–120 m) e teto de instâncias por LOD, como o `NIVEIS_CASA` já faz.
- **Memória**: 10 GLBs Draco ~50–150 KB cada + atlas 1024 webp ~300 KB. Total alvo < 2 MB.
- **Culling**: hoje `Balde` usa `frustumCulled = false`. Para a camada nova: uma `InstancedMesh` por pedaço de 100 m com
  `boundingSphere` própria, para o Three.js descartar pedaços fora da tela. **[TESTAR]** custo de mais chamadas × ganho.
- **Carga progressiva**: pedaços de 100 m pela distância, alguns por quadro (**[REUSA]** o padrão de `atualizarCasas`, `:693`).
- **Descarte**: pedaço a mais de raio + 200 m sai do Map (igual ao atual); geometria e material são compartilhados, só se
  liberam em `descartar()`.
- **Níveis do jogo**: os três NIVEIS de qualidade (`usarNivel`, `:762`) mudam raios e tetos.

---

## 9. Estratégia offline

- Regra nova no workbox para `/urbano/` e `/mundo/` (CacheFirst, como `dados-prova`) **[DESENVOLVER]**. Isso também corrige
  a lacuna do `dados.json` e do `relevo.bin` (seção 1.5).
- `/modelos/urbanos/` já cai na regra `assets-binarios`, mas o limite de **100 itens** precisa ser revisto quando somar
  personagens, cães, acessórios e carros. **[DÚVIDA]** quantos itens já são guardados hoje num aparelho de jogador ativo.
- Versão no nome do arquivo ou no `indice.json` para o cache não servir dado velho depois de uma regeração.
- Opção futura: botão "baixar prova para jogar offline" que pré-carrega todos os pedaços do percurso.

---

## 10. Licenças e atribuições

| Fonte | Licença | Uso comercial | Atribuição | Redistribuir dado processado |
|---|---|---|---|---|
| **CBERS-4A WPM (INPE/BDC)** | **CC BY 4.0**, conferido no STAC da coleção `CB4A-WPM-PCA-FUSED-1` (campo `license` e provedor INPE como "licensor") | Sim | "Contém dados CBERS-4A, INPE (CC BY 4.0)" e indicar que foram modificados | Sim, com atribuição |
| **OpenStreetMap** | **ODbL 1.0** | Sim | "© Colaboradores do OpenStreetMap" visível onde o mapa aparece | O jogo (cena 3D) é "produced work": só atribuição. **Mas** o arquivo `public/urbano/<slug>/*.bin` derivado do OSM é um "derivative database" servido publicamente → share-alike: tem que poder ser oferecido sob ODbL. **[DÚVIDA]** jurídica: confirmar o entendimento; a saída prática é declarar os arquivos de dados sob ODbL. |
| **Copernicus DEM GLO-30** | Licença Copernicus DEM (gratuita, comercial permitida) | Sim | "Copernicus DEM GLO-30 © DLR e.V. 2010-2014 e © Airbus Defence and Space GmbH 2014-2018, fornecido pelo programa Copernicus da UE e ESA" **[DÚVIDA]** conferir texto exato | Sim |
| **Sentinel-2** | Aviso legal Copernicus (aberto, gratuito) | Sim | "Contém dados Copernicus Sentinel modificados [ano]" | Sim |
| **ESA WorldCover 2021** | CC BY 4.0 | Sim | "© ESA WorldCover project 2021 / Contains modified Copernicus Sentinel data (2021) processed by ESA WorldCover consortium" | Sim |
| Esri World Imagery | Termos Esri (exigem conta ArcGIS para uso em app) | **Não usar no jogo** | — | Não. Só referência visual interna, como combinado. |
| Google Maps | Termos Google | **Não usar no jogo** | — | Não. |
| Kenney | CC0 | Sim | Opcional | Sim |

- **[EXISTE]** créditos de Sentinel, DEM e WorldCover em `dados.json`.
- **[EXISTE]** crédito do OSM na tela inicial: `index.html:211` ("Mapa © colaboradores do OpenStreetMap", com link).
- **[DESENVOLVER]** o campo `creditos` do `dados.json` (Sentinel, DEM, WorldCover) não é mostrado em lugar nenhum do jogo.
  Antes de publicar qualquer coisa com Mundo Real ou CBERS, esse texto e o do CBERS precisam aparecer (tela inicial ou créditos).
- Não é parecer jurídico. Para a ODbL e os termos das ferramentas de IA, vale uma leitura de advogado antes de escalar.

---

## 11. Riscos técnicos

| Risco | Impacto | Mitigação |
|---|---|---|
| CBERS 2 m não separa casas geminadas | Fileira vira um bloco | Corte em módulos de lote (4.5) e aceitar aproximação |
| OSM sem altura na Meia | Alturas inventadas | Classe + sombra; aceitar que prédio alto pode sair baixo |
| Cena de 2025 desatualizada | Casa que não existe mais / falta casa nova | `conf` e cruzamento com OSM; trocar de cena quando sair melhor |
| Muitos triângulos no LOD0 | Queda de FPS no celular | Raio curto, teto por LOD, medir em aparelho real |
| `frustumCulled = false` | GPU desenha o que não aparece | Instâncias por pedaço com bounding própria |
| Prédio em cima de rua / calçada | Visual quebrado | Mesmo filtro de hoje (`perto().d`, `pista.pertoDe`) + máscara de ruas a 2 m |
| Terreno inclinado | Casa flutuando ou enterrada | Base no mínimo dos cantos + saia enterrada (como hoje) |
| Duplicação com o sistema antigo | Casa dentro de casa | Flag única e regras da seção 7.4 |
| Offline sem `dados.json`/`relevo.bin` | Mundo Real some offline | Regra workbox (seção 9) |
| Alinhamento CBERS × OSM | Deslocamento de alguns metros | Medir; corrigir com deslocamento médio por área se passar de 2 m **[TESTAR]** |
| ODbL share-alike | Obrigação sobre os arquivos de dados | Declarar os `.bin` sob ODbL |
| Overpass instável | Gerador falha | Espelhos + cache (já feito no `gerar-mundo-real.py`) |

---

## 12. Complexidade e sequência

Estimativa em sessões de trabalho (não em dias corridos). **[TESTAR]** toda estimativa.

| Etapa | Entrega | Tamanho |
|---|---|---|
| 2a | Escolher o quarteirão de 100 × 100 m e extrair OSM + recorte CBERS; imagem de comparação | pequeno |
| 2b | Máscara, cruzamento OSM × CBERS, faltantes, classificação; imagem com polígonos coloridos por classe | médio |
| 2c | 3 modelos procedurais primeiro (casa telha, casa laje, galpão) com 3 LODs + muro/portão | médio |
| 2d | `src/construcoesUrbanas.js` ligado por flag só numa página de teste ou numa prova de teste, sem tocar a Meia | médio |
| 2e | Fotos lado a lado (antes/depois, câmera do jogo e aérea) + medição de FPS, chamadas, triângulos e memória | pequeno |
| 3 | Completar 10 modelos, ampliar para o percurso todo, offline, créditos | grande |
| 4 | Publicação (só com "publicar") | — |

**Quarteirão candidato** (para aprovar): no 21K, entre o km 0,5 e o km 1,0, onde há sobradinhos geminados ao lado do
condomínio de galpões. Tem casa e galpão no mesmo quadrado, o que testa a classificação. Alternativa: um quarteirão
residencial denso do 10K (perto do km 1,5), onde as casinhas atuais já foram fotografadas, para comparar antes/depois.

---

## 13. Critérios objetivos para aprovar a prova de conceito

1. **Posição**: ≥ 90% dos prédios OSM confirmados aparecem a ≤ 2 m do lugar certo, sobre a imagem CBERS.
2. **Cobertura**: ≥ 80% da área de telhado do CBERS no quarteirão tem uma construção desenhada em cima.
3. **Falso positivo**: ≤ 10% das construções desenhadas caem onde o CBERS não mostra telhado.
4. **Classe**: conferência manual com a imagem Esri (só referência): ≥ 80% das construções com a classe certa
   (casa / prédio / comércio / galpão).
5. **Nada em cima da rua, da calçada ou do percurso**: zero casos.
6. **Sem duplicação**: zero casa dentro de casa com o sistema antigo ligado ao mesmo tempo (flag ligada).
7. **Performance**, no nível de qualidade mais baixo, na rota do quarteirão:
   - chamadas de desenho a mais ≤ 40;
   - triângulos a mais ≤ 300 mil;
   - FPS cai ≤ 10% em relação ao mesmo trecho hoje (medido no mesmo aparelho/emulação);
   - download a mais ≤ 2 MB (modelos + atlas + dados do quarteirão).
8. **Jogo intacto**: `npm test` sem falha; robô no 10K com penal 0; percurso, terreno, obstáculos e ranking iguais
   (diff limitado aos arquivos novos e à flag).
9. **Desligável**: com a flag desligada, o jogo é idêntico ao de antes (foto igual).
10. **Visual**: fotos da câmera normal do jogo aprovadas pelo dono.

---

## Resumo: existe, reusa, desenvolver, testar

**Existe**
- Mundo Real com relevo, satélite e cobertura, pedaços de 100 m, `Balde`/`InstancedMesh`, fade por distância.
- Três níveis de qualidade.
- Casinhas do `casas.png`.
- Prédios OSM extrudados.
- GLB + Draco.
- PWA com cache de modelos, OSM e imagens.
- Créditos de Sentinel, DEM e WorldCover em `dados.json`.

**Reusa**
- Reprojeção e leitura por janela do gerador.
- Limiares de cor do telhado.
- Transformada de distância à rua.
- `alturaPredio`.
- Truque de UV por escala.
- `CORES_PAREDE`.
- Sorteio determinístico.
- Padrão de carga e descarte por pedaço.
- Filtros de distância à pista.
- Cache Overpass com espelhos.

**Desenvolver**
- Gerador `scripts/urbano/`.
- Cruzamento OSM × CBERS e classificação.
- Corte em lotes.
- 10 modelos com 3 LODs e atlas.
- `src/construcoesUrbanas.js`.
- Formato de pedaço binário.
- Flag e regras anti-duplicação.
- Regras de cache offline (`/urbano/` e `/mundo/`).
- Mostrar no jogo os créditos de Sentinel, DEM, WorldCover e CBERS (o do OSM já aparece).

**Testar**
- Calibração de cor no CBERS.
- Corte de geminadas.
- Alinhamento CBERS × OSM.
- Raios e orçamentos de LOD.
- Culling por pedaço.
- Estilo Kenney × procedural.
- FPS em celular de entrada.

**Dúvidas registradas**
- Sobreposição atual entre o molde `predio()` e os prédios OSM.
- Texto exato da atribuição do Copernicus DEM.
- Leitura jurídica da ODbL para os `.bin`.
- Termos comerciais atuais de Higgsfield/Meshy.
- Ocupação real do cache de 100 itens.
- Idade da cena CBERS frente à realidade.
