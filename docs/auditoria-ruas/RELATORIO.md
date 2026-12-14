# Auditoria de geometria das ruas — complexo esportivo de Indaiatuba (largada da 6K)

Etapa de investigação. Nenhum código do jogo foi alterado; esta pasta só tem documentação, imagens técnicas e as
ferramentas usadas para medir. Janela analisada: 547 × 308 m centrada no metro 60 da 6K (lat −23,135703, lon −47,245425),
norte para cima.

Arquivos desta pasta:

| Arquivo | O que é |
|---|---|
| `diagrama-largada-6k.png` | Vista técnica de cima: asfalto, calçada, faixa da prova, eixos OSM, nós e defeitos marcados |
| `jogo-urbano-largada-6k.jpg` | Câmera de cima do jogo com `?urbano=1` (o modo da foto do celular) |
| `jogo-ruas-osm-largada-6k.jpg` | Câmera de cima do jogo com `?percurso=ajustado&ruas=osm` |
| `ferramentas/extrai.mjs` | Abre o jogo no navegador, extrai os triângulos do asfalto/calçada urbanos e refaz a rede de ruas |
| `ferramentas/diagrama.py` | Rasteriza os triângulos a 25 cm e mede sobreposição, calçada sobre asfalto e frestas |

Legenda do diagrama: cinza = asfalto urbano; bege = calçada; faixa azul-clara = pista da prova (7,6 m de cada lado);
linhas finas = eixos OSM (vermelho = motorway, laranja = parking_aisle); círculo azul = esquina construída;
X vermelho = esquina pulada (perto da prova); vermelho cheio = dois asfaltos sobrepostos na mesma altura;
laranja cheio = calçada por cima do asfalto; magenta = fresta (buraco < 40 m² entre superfícies).

A imagem de satélite (Esri) usada na comparação foi mandada só no chat e não está no repositório.

## 1. Qual sistema desenha a imagem

O jogo tem três jeitos de desenhar rua:

| Modo | Como liga | Arquivos | Desenha |
|---|---|---|---|
| Tradicional | padrão | `main.js` (fita), `travessas.js`, `osm.js` | Fita do GPS + bocas de travessas |
| Ruas do mapa | `?percurso=ajustado&ruas=osm` (fica guardado no localStorage `mapmove-percurso`/`mapmove-ruas`) | `percursoAjustado.js`, `ruasOSM.js`, `public/percursos/`, `public/ruas/` | Percurso ajustado ao eixo OSM + tocos de 50 m das ruas que cruzam |
| Reconstrução urbana | `?urbano=1` (só na branch `claude/reconstrucao-urbana`) | `construcoesUrbanas.js`, `redeRuas.js`, `public/urbano/<slug>/percurso.json` | Rede inteira de ruas, esquinas, calçadas, canteiros |

A tela da foto do celular é **fita do GPS + reconstrução urbana**. Evidências:

- O medidor mostra `urbano 2785+464 ms` e não mostra `· ruas OSM`.
- Os dois modos não convivem: com `percurso=ajustado` o `criarMundo` lança
  "percurso do jogo não bate com o dos dados do mundo" (`src/mundoReal.js:88`), porque o percurso ajustado tem outro
  número de pontos. Sem mundo não existe reconstrução urbana. O mundo fica plano e só aparecem a pista e os tocos de
  50 m (`jogo-ruas-osm-largada-6k.jpg`).

## 2. Arquivos e funções envolvidos

- `scripts/urbano/percurso.py`: baixa o OSM e grava as ruas. `LARG` (linha 101) define quais `highway` entram e com
  que largura. Cada rua vira `[largura, pontos, tipo, ponte, mão, faixas]`.
- `src/redeRuas.js`, `montarRede`: junta as ruas por coordenada igual, parte onde 3+ se encontram, emenda continuações
  e calcula cada esquina. Ordena as ruas pelo ângulo, cruza os meios-fios vizinhos e recua cada rua (`tau`, linhas
  115–117, limitado a 30 m e a 45% do comprimento). Depois monta o contorno e as curvas da esquina.
- `src/construcoesUrbanas.js`:
  - linha 188: regra `pular`. Uma esquina a menos de BEIRA+3 m da prova não é construída.
  - linhas 276–279: corte da rua contra a faixa da prova (`lim`, `foraPas`).
  - linha 537 em diante: bocas e alturas na beira da prova.
  - Também desenha calçada, acostamento, canteiro e pintura, e faz o carimbo do chão.
- `src/main.js`: fita da prova e `bocasDaCalcada`. `src/mundoReal.js`: chão e conversão jogo→dados.

## 3. Problemas nos dados do OSM

Os ways da caixa foram baixados direto da API do OSM.

1. **Estacionamentos só existem como linhas.** Na caixa não há polígono `amenity=parking` nem área pavimentada
   (`area:highway`). Os estacionamentos do complexo aparecem só como `service=parking_aisle`, com 37 corredores num raio
   de 450 m. Uma parte do estacionamento grande não tem corredor nenhum mapeado. *Origem: dado do OSM.*
2. **Motorway fora da lista.** Há 1 `motorway_link` (o acesso à rodovia). O `LARG` não inclui `motorway` nem
   `motorway_link`, então esse acesso não é desenhado. Duas ruas `service` se ligam só a ele e terminam no nada.
   *Origem: filtro do `percurso.py`, não o OSM.*
3. **Nós muito próximos na frente do estádio.** Há cruzamentos a ~10 m um do outro: rotatória pequena, alças e
   acessos. *Origem: dado do OSM (correto, mas denso).*
4. **O que está certo:**
   - Os ways desenhados compartilham nós.
   - Há 0 cruzamentos sem nó na mesma altura.
   - O eixo da prova fica a 1,1 m (mediana) e no máximo 4,2 m do eixo OSM. Isso não causa os defeitos.

## 4. Problemas de topologia (rede montada)

Na janela há 114 esquinas: 104 construídas e 10 puladas.

1. **Esquinas puladas na prova.** A prova não faz parte da rede. Toda esquina a menos de ~10 m dela é pulada
   (`construcoesUrbanas.js:188`), o recuo das ruas é desfeito e cada rua é só cortada na faixa da prova.
   - Uma avenida paralela termina 10 m ou mais antes da pista.
   - O cruzamento largo e canalizado da realidade vira um corte reto.
   - *Origem: regra do jogo.*
2. **Ruas curtas engolidas.** Com nós a ~10 m, o recuo de cada esquina (até 45% do trecho) consome quase toda a rua
   entre elas. Sobra uma lasca ou nada. *Origem: algoritmo da esquina com dado denso.*
3. **Corredor de estacionamento tratado como rua.** Cada `parking_aisle` vira rua de 5 m com meio-fio, calçada dos
   dois lados e esquina em cada encontro. *Origem: regra do `percurso.py`/`montarRede`, que não distinguem
   estacionamento de rua.*

## 5. Problemas na malha (triângulos)

Medido no rasterizador a 25 cm, na janela inteira:

| Medida | Valor |
|---|---|
| Asfalto urbano | 30.138 m² |
| Calçada | 20.004 m² |
| Asfalto sobre asfalto na mesma altura (pisca/z-fighting) | 99 m² |
| Calçada por cima do asfalto | 21 m² |
| Frestas (buracos < 40 m² entre superfícies) | 912 frestas, 340 m² |

- As frestas se concentram nas bocas em T dos corredores de estacionamento e entre esquinas próximas.
  - *Origem: cada rua e cada esquina é um pedaço de malha separado (quads por trecho + contorno por esquina).*
  - Onde o recuo é limitado (`tau` ≤ 45% do trecho), o quad da rua e o contorno da esquina não se encostam.
- A sobreposição vermelha fica perto da esquina pulada onde a pista dupla se junta: duas ruas cortadas pela prova se
  cruzam sem esquina.

## 6. Defeito só visual × defeito geométrico

| Defeito visto | Tipo | Causa |
|---|---|---|
| Asfalto acabando de repente | Geométrico | Corte pela faixa da prova (esquina pulada) e motorway_link ausente |
| Rua desconectada | Geométrico | Esquina pulada; ruas `service` que só ligam no motorway_link |
| Calçada irregular | Geométrico | Calçada por trecho de corredor de estacionamento; esquinas engolidas |
| Grama entre superfícies que deviam se ligar | Geométrico (dado + regra) | Estacionamento sem polígono vira corredores com calçada e grama entre eles; frestas |
| Encontro de ruas estranho | Geométrico | Nós densos, recuo limitado, prova fora da rede |
| Curvas de acesso e alças | Geométrico | Alças curtas engolidas; acesso à rodovia (motorway_link) não desenhado |
| Emendas da malha | Geométrico | Malhas separadas por trecho/esquina (frestas e sobreposição) |
| Pisca no asfalto | Visual (efeito de geometria) | Dois asfaltos na mesma altura |

Todos os defeitos geométricos estão no modo urbano. A fita da prova em si está alinhada.

## 7. Melhor solução técnica (geral, para todas as provas)

1. **Superfícies por união de polígonos, não por pedaços soltos.**
   - Gerar o asfalto de cada área como a união 2D de todas as ruas, esquinas e estacionamentos.
   - Gerar a calçada como faixa ao redor do asfalto, menos o asfalto.
   - Usar biblioteca de recorte robusta (Clipper, por exemplo), e só depois triangular.
   - Isso acaba com frestas e sobreposição por construção, em qualquer cruzamento.
2. **A prova entra na rede.**
   - A faixa da prova vira um polígono da mesma união; não se corta mais rua com ela.
   - Assim a esquina com a prova existe, em vez de ser pulada.
   - A pista continua sendo a fita atual por cima, sem mexer na posição do corredor.
3. **Juntar nós próximos.** Agrupar nós a menos de ~12 m numa esquina só, para não engolir trechos curtos.
4. **Estacionamento como área pavimentada.**
   - Usar `amenity=parking`/`area:highway` quando existirem.
   - Senão, juntar os `parking_aisle` vizinhos num polígono (união com folga das vagas), sem meio-fio interno e sem
     calçada.
5. **Incluir `motorway`/`motorway_link`** com nível de ponte/viaduto (`layer`/`bridge`), sem ligar com o que passa por
   baixo.
6. **Verificação automática.**
   - Novo item no inspetor que rasteriza as superfícies urbanas e acusa frestas, sobreposição e calçada sobre asfalto
     (o mesmo método do `diagrama.py`).
   - Testes de unidade da união e do agrupamento de nós.

Ordem sugerida: 6 primeiro (para medir), depois 1, 3, 2, 4 e 5. Cada passo é medido antes e depois na 6K, 10K e 21K.

## 8. Arquivos a modificar (etapa futura)

- `scripts/urbano/percurso.py`: estacionamento, motorway, níveis.
- `src/redeRuas.js`: agrupamento de nós; prova como parte da rede.
- `src/construcoesUrbanas.js`: união de polígonos e triangulação; fim da regra `pular`.
- `scripts/inspecao/inspetor.mjs`: itens de fresta, sobreposição e calçada sobre asfalto.
- Nova dependência de recorte de polígonos (pequena, só no modo urbano).
- `src/main.js` só se as bocas da calçada precisarem acompanhar.

Tudo continua atrás de `?urbano=1`; o jogo publicado não muda.

## 9. Testes a criar

- `test/redeRuas.test.js`:
  - cruzamento em T, em X e oblíquo sem fresta;
  - nós a 8 m viram uma esquina só;
  - rua curta entre duas esquinas não some.
- `test/superficies.test.js` (novo):
  - união sem buraco;
  - área de asfalto igual à soma menos as interseções;
  - calçada nunca sobre asfalto.
- Estacionamento: corredores paralelos viram uma área só, sem calçada interna.
- Inspetor:
  - fresta = 0;
  - sobreposição na mesma altura = 0;
  - prova inteira, todas as distâncias.
- Casos que já funcionam e não podem quebrar: retorno colado, ida e volta na mesma rua, ruas paralelas, viaduto
  sobre a prova, largada/chegada.

## 10. Riscos para as outras provas

- **Retornos e ida e volta:** a faixa da prova unida à rede não pode fechar o canteiro entre as duas mãos. É preciso
  testar com o retorno da 10K/21K.
- **Pontes e viadutos:** a união só pode juntar superfícies do mesmo nível. Senão o viaduto "derrete" na rua de baixo.
- **Desempenho no celular:** a carga urbana hoje leva ~2,8 s. A união de polígonos tem de rodar no script de dados
  (pré-calculada no `percurso.json`), não no aparelho.
- **Sorocaba, Americana, Campinas e Mirim:** o `percurso.json` delas precisa ser regerado e inspecionado. O modo
  "ruas do mapa" continua incompatível com o Mundo Real e ficaria como está.
- **Corredor e medidor:** a pista e a posição do corredor não mudam; o medidor e os testes atuais ficam iguais.
