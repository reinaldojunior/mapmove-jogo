# Mapmove Run — diagnóstico da qualidade gráfica (fase 1: auditoria, sem implementar)

21/12/2026. Nada do jogo foi alterado para este documento. As medições abaixo foram feitas no navegador de teste
(Chromium com renderização por software, emulando um Pixel 7). Esse navegador conta corretamente chamadas de desenho,
triângulos, texturas e shaders, mas **não mede FPS, memória de GPU nem temperatura de um celular de verdade**.
Esses três números só saem medindo num celular real (ver "Como medir no celular", no fim).

## 1. Diagnóstico da arquitetura atual

| Área | Como está hoje | Onde |
|---|---|---|
| Motor | Three.js r187 (WebGL 2), Vite 8, PWA (vite-plugin-pwa) | `package.json` |
| Renderizador | `WebGLRenderer({ antialias: true })` (MSAA), saída sRGB, tone mapping ACES + saturação 1,25 no mesmo passe, exposição 0,97 | `src/main.js:136` |
| Pós-processamento | Nenhum (sem SSAO, bloom, correção de cor ou passe de profundidade) | — |
| Luz | 1 hemisférica + 1 direcional (sol) + ambiente refletido: `RoomEnvironment` (uma sala, intensidade 0,3) nas provas sem Mundo Real; nas com Mundo Real, um degradê de céu fixo (mesmas cores em qualquer clima e hora) | `src/main.js:160-178`, `src/main.js:5783` |
| Sombras | 1 mapa de 1024×1024 PCF suave, numa caixa de 48×48 m que segue o corredor; desligadas na qualidade baixa; mancha oval sob quem pisa no chão | `src/main.js:172-195` |
| Materiais | 146 `MeshStandardMaterial`, 21 Lambert, 20 Basic e 4 shaders próprios; muitos só com cor por vértice, sem textura | todos os `src/*.js` |
| Texturas | Desenhadas na hora em canvas (asfalto gasto, calçada, capim, terra, casca, folhas, água), de 256 a 1024 px, com normal map tirado do próprio desenho; foto de satélite (`satelite.jpg`) por prova; nenhuma textura comprimida (KTX2/Basis) | `teste-grafico/texturas.js`, `rustica-nova/texturas.js` |
| Terreno | Mundo Real: relevo real em pedaços, malha de perto com passo de 2,5 a 5 m e malha de longe de 12,5 a 25 m, conforme a qualidade | `src/mundoReal.js:17` |
| Vegetação | Árvores feitas por código (tronco e galhos em cilindro, copa de 12 a 30 cartões com textura de folhas), em `InstancedMesh`, com versão perto/longe e fade; tufos de grama e cana instanciados | `src/mundoReal.js:536`, `src/grama.js` |
| Construções | Reconstrução urbana feita por código: casas, sobrados e galpões em 3 níveis de detalhe (LOD0/1/2), uma `InstancedMesh` por parte; fachada num atlas de 256×256 (ou 128×96 nas casas do Mundo Real) | `src/construcoesUrbanas.js`, `src/mundoReal.js:800` |
| Céu e névoa | Cúpula com shader (degradê, brilho do sol e nuvens de ruído que andam com o vento); névoa linear (`THREE.Fog`) de 220 a 2400 m no Mundo Real, mais curta na chuva | `src/ceu.js`, `src/main.js:5777` |
| Água | `MeshStandardMaterial` com normal map rolando; reflete o `RoomEnvironment` (uma sala), não o céu da prova | `src/main.js:3471`, `src/mundoReal.js:429` |
| Modelos GLB | Atletas, cães, capivaras e carros do Meshy (0,6 a 1,8 MB cada), com Draco | `public/modelos/` |
| Qualidade | 3 níveis (alta, média, baixa): resolução (1,75 / 1,25 / 1), sombra, passo do terreno, raio, grama e folhas; desce sozinho abaixo de 40 FPS e sobe acima de 57 | `src/main.js:200`, `src/main.js:7428` |
| Offline | Pré-cache só do código; modelos, dados da prova e sons em cache de execução (30 dias) | `vite.config.*` |

### Medições (navegador de teste, qualidade alta, depois de assentar)

| Lugar | Chamadas de desenho | Triângulos | Texturas | Programas de shader |
|---|---|---|---|---|
| Interlagos, 0,2 km | 131 | 257 mil | 79 | 149 |
| Interlagos, 1,3 km (Reta Oposta) | 169 | 321 mil | 83 | 153 |
| Meia de Indaiatuba, 1,5 km (cidade) | 352 | 487 mil | 79 | 104 |
| Meia de Indaiatuba, 6,0 km | 199 | 279 mil | 95 | 106 |

Carga até a largada: 33 a 35 s no navegador de teste (por software; num celular deve ser bem menos, mas precisa medir).

## 2. Principais limitações encontradas

Em ordem do quanto pesam na imagem:

1. **A luz ambiente não acompanha o céu.** Nas provas sem Mundo Real ela vem de um `RoomEnvironment` (uma sala),
   fraco (0,3) e cinza. Nas com Mundo Real é um degradê fixo, com as mesmas cores no sol, no nublado e na chuva. Por
   isso tudo parece "plástico chapado": asfalto, carros, água e janelas não refletem o céu que está na tela, e o clima
   muda o céu mas não muda a luz dos objetos.
2. **Não há oclusão de ambiente (AO) em lugar nenhum.** Pé de casa, base de árvore, meio-fio e encontro do muro com o
   chão ficam com a mesma luz que o resto. Isso é o que mais faz os objetos parecerem "apoiados por cima" do cenário.
3. **A sombra só existe numa caixa de 48 m em volta do corredor.** Casas, árvores e arquibancadas mais longe não têm
   sombra, então a cena perde profundidade justamente onde o olho olha (a frente da pista).
4. **Texturas desenhadas em canvas, sem material de verdade.** O asfalto e a calçada estão bons de perto, mas o
   resto (grama, terra, concreto, paredes, telhados) tem pouca variação, quase nenhum mapa de rugosidade e repetição
   visível. Sem compressão (KTX2), cada textura de 1024 ocupa ~5,3 MB de GPU, o que impede usar mais e maiores.
5. **Vegetação de cartões com luz de cartão.** A copa é feita de planos com a normal de cada plano, então a luz não
   "arredonda" a copa: de lado ela some, de frente fica toda igual. É o principal motivo das árvores parecerem
   recortes.
6. **Construções com pouco detalhe e pouca variedade.** O atlas de fachada é minúsculo (256×256 ou 128×96), há poucos
   tipos de telhado e quase nenhuma diferença entre casa, comércio e galpão além do tamanho e da cor.
7. **Névoa linear de uma cor só.** A transição para o horizonte é uma faixa lisa; não há perspectiva aérea (o longe
   ficar azulado e com menos contraste aos poucos), então a profundidade some de repente.
8. **Muitos programas de shader (100 a 190).** Cada combinação de material vira um programa. Em celular de entrada
   isso causa travadas na primeira vez que algo aparece (compilação no meio da corrida) e pesa na memória.
9. **A qualidade baixa economiza pouco.** Nas medições, média e baixa desenharam praticamente o mesmo número de
   triângulos e chamadas. A baixa muda a resolução e tira a sombra, mas o terreno e a vegetação ficam iguais por
   bastante tempo (a remontagem é aos poucos). Precisa confirmar no celular, mas é forte indício de que o celular
   fraco está pagando quase o preço da média.

O que **não** é o problema: número de polígonos e resolução. A cena já tem 250 a 490 mil triângulos, o que está no
limite de um celular de entrada; aumentar isso piora o desempenho sem resolver nenhum dos 9 itens acima.

## 3. O que dá para melhorar com a arquitetura atual

Tudo isto cabe no Three.js r187 e no sistema de qualidade que já existe, sem trocar de motor:

- **Luz ambiente vinda do céu da prova:** gerar o mapa de ambiente (PMREM) a partir do próprio shader do céu,
  uma vez por clima ou hora do dia, em todas as provas. O Mundo Real já gera um degradê de céu assim
  (`src/main.js:5783`); falta ligar às cores do céu de verdade e ao clima.
- **AO assada (pré-calculada):** escurecer por vértice os pés das casas, muros e meios-fios na hora de montar; manchas
  de AO no chão sob árvores, casas, arquibancadas e carros (como a sombra de contato que já existe). Custo de GPU
  quase zero.
- **Sombra em dois níveis:** a atual, nítida, perto do corredor, mais uma segunda, grossa e barata, que só é
  recalculada de vez em quando e cobre ~250 m à frente. Na qualidade baixa, só as manchas de AO.
- **Normais de copa esférica nas árvores:** apontar a normal de cada folha para fora do centro da copa. A copa passa
  a ter lado iluminado e lado na sombra. Muda o visual das árvores sem um triângulo a mais.
- **Névoa com perspectiva aérea:** névoa exponencial que pega a cor do horizonte do céu e muda com a altura, no
  mesmo shader dos materiais (via `onBeforeCompile`, já usado em 6 arquivos).
- **Materiais com mapa de rugosidade:** asfalto molhado na chuva (rugosidade baixa nas manchas), concreto, terra e
  grama com rugosidade e normal próprios.
- **Fachadas melhores:** atlas de 1024 com 6 a 8 tipos (casa térrea, sobrado, comércio com porta de enrolar, galpão,
  prédio baixo), janelas que refletem o céu, 3 ou 4 formas de telhado; o sorteio por casa já existe.
- **Menos programas de shader:** juntar materiais parecidos e pré-compilar na tela de carga
  (`renderer.compileAsync`), para não travar na primeira aparição.
- **Qualidade baixa de verdade:** reduzir mesmo terreno, vegetação e casas na baixa, e trocar de nível de uma vez
  (não aos poucos) quando o medidor de FPS manda descer.

## 4. O que exige ferramentas novas ou mudança maior

- **Texturas de material de verdade (PBR):** conjuntos fotográficos de asfalto, calçada, grama, terra e concreto com
  cor, normal, rugosidade e AO. Exigem baixar bibliotecas CC0 (ex.: ambientCG ou Poly Haven). **Esses sites não estão
  liberados na rede desta sessão**, então ou você libera o endereço, ou baixa e me entrega os arquivos.
- **Compressão KTX2 (Basis):** precisa do conversor (`toktx` ou `basisu`) e do leitor que acompanha o Three.js. Corta
  a memória de GPU das texturas em 4 a 6 vezes e é o que permite subir a qualidade dos materiais sem travar.
- **Modelos de árvore e construção feitos em ferramenta 3D** (Blender ou gerador como Meshy): copas e fachadas com
  mais forma do que o código consegue, com LOD e impostor (foto da árvore para longe) prontos.
- **Pós-processamento (SSAO de tela, bloom suave):** caro para celular de entrada. Proponho só na qualidade alta e
  só se a prova de conceito mostrar que a AO assada não basta.
- **Medição em celular real:** para FPS, memória de GPU e temperatura de verdade, um celular de entrada conectado ao
  Chrome no computador (depuração remota), ou o `?fps=1` que já existe com um registro do tempo de quadro.

## 5. Plano por etapas

| Etapa | O que | Depende de |
|---|---|---|
| 0 | Medição de base em 1 celular de entrada e 1 intermediário (FPS médio e pior, memória, tempo de carga, temperatura após 10 min) | celular real |
| 1 | Luz: ambiente vindo do céu, névoa com perspectiva aérea, ajuste do sol por hora e clima | nada |
| 2 | AO assada (pés das casas, muros, meio-fio, manchas sob árvores e objetos) e sombra de dois níveis | nada |
| 3 | Vegetação: normais de copa esférica, mais formatos e espécies, transição de LOD mais suave, distribuição em grupos | nada (melhor ainda com modelos novos) |
| 4 | Materiais: rugosidade e normal certos, asfalto molhado na chuva, água refletindo o céu; depois texturas PBR em KTX2 | ferramentas e texturas da seção 4 |
| 5 | Construções: atlas de fachadas e tipos de telhado, diferença casa/comércio/galpão/prédio usando os dados que já existem | nada (atlas pode ser desenhado ou gerado) |
| 6 | Desempenho: pré-compilar shaders, juntar materiais, baixa de verdade, troca de nível de uma vez | nada |

As etapas 1, 2 e 3 são as de maior ganho visual por custo e não dependem de nada externo.

## 6. Impacto estimado no desempenho

Estimativas a confirmar na etapa 0, com celular real:

| Melhoria | GPU por quadro | Memória | Carga |
|---|---|---|---|
| Ambiente do céu (PMREM) | ~0 (só troca a textura) | +1 a 2 MB | +50 a 150 ms por clima |
| Névoa com perspectiva aérea | baixo (+poucas contas por pixel) | 0 | 0 |
| AO assada por vértice e manchas | ~0 (só desenho de manchas, instanciadas) | +poucos MB | +100 a 300 ms |
| Sombra de dois níveis | médio na alta (+1 passe a cada N quadros); desligada na baixa | +1 a 4 MB | 0 |
| Normais de copa esférica | 0 | 0 | ~0 |
| Texturas PBR em KTX2 | baixo a médio (mais amostras por pixel) | **menos** que hoje, com compressão | + download (cache offline) |
| Atlas de fachada 1024 | ~0 | +1 a 2 MB (KTX2) | +download pequeno |
| Pré-compilar shaders | 0 | 0 | +0,5 a 2 s na tela de carga, sem travar na corrida |
| SSAO de tela (só alta, opcional) | **alto** (1 a 3 ms num celular bom) | +8 a 16 MB | 0 |

Offline: tudo o que for arquivo novo (texturas KTX2, atlas, modelos) entra no cache de execução que já existe
(`assets-binarios` / `dados-prova`), com o limite de entradas revisto.

## 7. Proposta de prova de conceito

- **Lugar:** Meia de Indaiatuba, 1,5 km (rua de cidade com asfalto, calçada, gramado, casas, árvores e público, e a
  cena mais pesada medida: 352 chamadas, 487 mil triângulos).
- **Escopo:** só as etapas 1 a 3 aplicadas ali: ambiente do céu, névoa com perspectiva aérea, AO assada, sombra de
  dois níveis e normais de copa esférica. Sem texturas externas.
- **Comparação justa:** as duas versões no mesmo código, escolhidas por um parâmetro de teste no endereço (ex.:
  `?gfx=2`), que não muda a versão publicada. Mesma câmera fixa (o modo de câmera de teste que já existe), mesma
  posição, mesmo horário, clima travado em sol, mesma qualidade. 3 enquadramentos: visão do corredor, vista de lado
  da rua e vista alta. Capturas reais do jogo, lado a lado.
- **Números junto das fotos:** chamadas de desenho, triângulos, texturas e programas de shader de cada versão, e o
  robô da prova com 0 penalidades (a lógica da corrida não muda).
- **Regras:** branch separada, nada na main, nada publicado, sem tocar em corrida, GPS, Portal/Supabase, penalidades
  ou provas publicadas.

## Como medir no celular (etapa 0)

O jogo já tem `?fps=1` (média do último segundo, pior quadro, qualidade e triângulos). Para a base, basta abrir
`jogo.mapmove.com.br/?fps=1` num celular de entrada, correr 5 minutos da mesma prova e anotar (ou fotografar) o
mostrador a cada minuto. Memória de GPU e temperatura precisam da depuração remota do Chrome com o celular ligado
ao computador.
