# Cidade de Ribeirão: qual caminho usar (arquiteto da cidade, 24/12/2026)

Prova: `circuito-de-corridas-pague-menos-4-etapa-ribeirao-preto-2027-2027-06-13`, só 5K, de dia.
"Fato" = li no código ou contei nos dados. "Suposição" = está marcado assim. Nada foi visto na tela por mim: não subi navegador.
Contas em `cidade-trab/` (conta.py, ob.py, peso.py, peso.mjs, pista.mjs, corte.py, cruza.py, trav.mjs, telhado.py, lugares.py).

## 1. Recomendação (uma só)

**Base = caminho A (Mundo Real + camada urbana + malha), como Campinas. Do caminho B entra só o módulo de fachadas, de dia, numa opção
só desta prova.** Não usar `criarCidade`. Construir à parte duas coisas que nenhum dos dois tem: o córrego em canal e os dois viadutos.

Por quê:
- A já resolve chão, ruas, esquinas, casas com distância certa e inspetor. Já roda em provas publicadas.
- A sozinho não mostra esta avenida: prédio alto vira caixa pastel com uma textura só; galpão, loja de carro e posto não têm desenho próprio.
- B inteiro não serve: `criarCidade` exige `indice.json`, blocos GLB, Theatro, MASP, praça e recorte do chão, tudo de São Paulo.
- As fachadas de B são um módulo separado (`montarFachadas`) e aqui pesam pouco: **206 prédios, 33 desenhos, 12 mil triângulos, 0,9 MB**
  (medido em Node com os prédios reais daqui; na Virada são 6,6 mil prédios).

## 2. O que existe nos dados (fato)

### Prédios do OpenStreetMap
| até | prédios | com andares | com `height` | tipos principais |
|---|---|---|---|---|
| 60 m | 50 | 17 | 0 | sem tipo 25, casa 11, comercial 5, cobertura 3, hotel 2, escritório, escola, público e apartamentos 1 cada |
| 150 m | 120 | 44 | 0 | casa 46, sem tipo 44, apartamentos 13, comercial 6, cobertura 3, hotel 3 |
| 350 m | 318 | 158 | 0 | sem tipo 118, casa 102, apartamentos 69, comercial 10, cobertura 5, escritório 4, hotel 3 |

- `public/osm/<slug>.json` tem só **109** prédios: `gerar-osm.py` corta em 140 m.
- Com 10 andares ou mais: **47** até 350 m, e **40 deles estão além de 140 m**. Hoje essas torres não aparecem.
- 9 prédios de apartamentos não têm o número de andares.

### Google Open Buildings (confiança ≥ 0,7, `rib/urb/geral/ob.json`)
| faixa (não somada) | que não estão no OSM | 600 m² ou mais |
|---|---|---|
| 0 a 60 m | 221 | 21 |
| 60 a 150 m | 603 | 15 |
| 150 a 350 m | 1.919 | 34 |

- Não traz altura. Torre que só está ali vira casa ou loja de 1 ou 2 andares.
- **Quatro "galpões" caem em cima da avenida ou do córrego** (s 1861, 1916, 1942 e 1997; 650 a 1.546 m²; a 1 a 7 m do eixo).
  Suposição: detecção errada. Têm de sair, não ser empurrados. No total, 22 contornos ficam a menos de 9,4 m do eixo.

### Uso
- Carros, motos, pneus e oficinas mapeados: 16 até 60 m e 3 de 60 a 150 m.
- Postos: s 1729, 2058, 3579 e 3954, a 16 a 23 m. Dois têm a cobertura desenhada no mapa.
- Residenciais com contorno perto: Villa Verde (s 535), Parque das Figueiras (s 753), um sem nome (s 2573), Samanbaia (s 2717), a 20 a 26 m;
  Green Park (s 4749), a 9 m. Muro ou cerca: 7 linhas até 150 m, 5 delas até 60 m.

## 3. O que cada caminho mostra nesta avenida

| Elemento | A hoje | B (fachadas) | O que fazer |
|---|---|---|---|
| Torre de 10 a 25 andares | caixa pastel, janela repetida; 40 de 47 nem entram | bom: sacada, janela, caixa-d'água | fachadas + corte de 350 m para prédio alto |
| Concessionária | loja com porta de aço (`texComercio`) | cai em "sobrado" se tiver menos de 9 m | tipo novo `vitrine`, com a camada de vidro que já existe |
| Galpão | caixa de painel de 7 a 10 m | também cai em "sobrado" | tipo novo `galpao`, parede lisa e telhado de metal |
| Posto | bloco cheio de 3,5 m | pulado (`roof`) | cobertura sobre pilares, sem marca |
| Condomínio murado | casas; muro só em casa recuada | não tem | muro liso no contorno de `landuse=residential` |
| Canteiro com córrego | fita de 2,2 m escondida | não tem | canal (passo 5) |
| Pista dupla | funciona: ida e volta usam as duas pistas | igual | nada, só conferir o passo 4 |

`tipoDoPredio` manda para "sobrado" todo prédio com menos de 9 m no bairro, salvo `retail`, `commercial` ou `supermarket`. Na simulação com os
contornos de 200 m² ou mais, 404 de 498 viraram sobrado. Sem os tipos novos, a avenida fica errada.

## 4. O que em B está preso à Virada, à noite ou a São Paulo

| Onde | O que prende | Custo de soltar |
|---|---|---|
| `src/cidade/index.js` `criarCidade` | indice.json, GLB, Theatro, MASP, praça, recorte do chão | não usar |
| `erguer` (mesmo arquivo) | chama `praca`, `marcos` e o cimento do chão | não usar; montar a lista em main.js |
| `fachadas.js` `BAIRROS`, `bairroEm` | metros da Virada | parâmetro `bairro(s)`, padrão atual |
| `fachadas.js` `MISTURA`, `tipoDoPredio` | três bairros paulistanos | mistura `avenida` + `b.tipo` já pronto (o código já aceita `b.tipo`) |
| `materialDasFachadas`, trecho `emissivemap_fragment` | janela acesa e luz de rua **sempre ligadas**, sem chave de dia ou noite | parâmetro `noite` (padrão 1) multiplicando `luzF`; entra na `customProgramCacheKey` |
| `luzNoChao` | noite | não chamar |
| `main.js` `prediosDaProva` | só entra com `cidadeNova` | desvio novo por `prova.fachadas` |

- Tamanho estimado: 20 a 30 linhas em `fachadas.js`, 40 a 60 em `main.js`, mais os tipos novos.
- **Não criar camada nova de textura no começo.** `desenhar(n)` monta todas as camadas para todos: uma a mais aumenta a memória da Virada.
- Risco para provas publicadas: só a Virada usa estes arquivos. Os padrões têm de deixar geometria e shader iguais, e há teste para isso.

### Peso no celular
| Conjunto | Prédios | Desenhos | Triângulos | MB |
|---|---|---|---|---|
| OSM até 140 m (o que há hoje) | 105 | 20 | 6 mil | 0,5 |
| **Recomendado**: OSM até 140 m + 69 altos até 350 m + contornos ≥ 600 m² | 206 | 33 | 12 mil | 0,9 |
| Tudo, casas inclusive | 1.118 | 43 | 37 mil | 3,0 |

- São números da prova inteira, sem sombra e sem os tipos novos. A textura soma cerca de 9 MB na alta e menos na baixa.
- O aparelho do dono faz 22 a 25 FPS na Virada em qualidade baixa e o limite lá é o processador (`docs/graficos/fachadas.md`). Aqui não há
  medida: **não prometer FPS** antes do teste com `?fps=1`.
- As casas pequenas ficam no sistema de A (instâncias com três níveis de distância).

## 5. Avenida, córrego e viadutos: o que o código faz e onde quebra

### Medidas
| Trecho | Entre a ida e a volta | Eixo da prova ao córrego |
|---|---|---|
| Av. Maurílio Biagi | 41 a 69 m | 21 a 41 m |
| Av. Dr. Francisco Junqueira | 22 a 26 m | 10 a 14 m |

A rua da prova tem 4 m para cada lado e a calçada vai a 7,6 m. Na Francisco Junqueira sobram **só 7 a 11 m** entre as duas calçadas.

### Casos
1. **Córrego invisível.** `construcoesUrbanas.js` desenha uma fita de 2,2 m, 5 cm **abaixo** do chão. Na Francisco Junqueira o vão entre as
   pistas é menor que 24 m, então a malha ainda põe grama 20 cm acima do nível da rua. Não há parede nem profundidade. (Lido no código; falta ver na tela.)
2. **Retornos.** A menos de 9,4 m do eixo a fita some (cerca de 60 m no total). Está certo, é galeria, mas o canal precisa de uma boca fechada ali.
3. **Só dois viadutos passam por cima da prova**, cada um com duas pistas e cruzando a ida e a volta:

   | Viaduto | Metros da prova | Comprimento | Menor distância do cruzamento à ponta |
   |---|---|---|---|
   | Ayrton Senna | 1058 e 1069; 2351 e 2361 | 233 e 235 m | 86 m |
   | Av. Antônio Diederichsen | 1314 e 1322; 2125 e 2132 | 154 e 155 m | 47 m |

   As duas pontes perto da Av. Leão XIII (s 4426 e 4464) **não são viaduto**: as pontas são nós da própria Maurílio Biagi. São pontes no nível
   da rua, sobre o córrego. Não levantar.
4. **O que acontece hoje com os viadutos** (é o defeito de Campinas, quatro vezes):
   - o tabuleiro vai reto na altura do chão das pontas e é cortado na beira da prova: asfalto sobre asfalto, piscando;
   - o arquivo de vias não marca ponte, e `encontrarTravessas` devolve travessas em s 1062, 1313, 2123 e 2342: cones, boca aberta e carro
     enterrado debaixo de um viaduto;
   - `viadutosDoPercurso` devolve lista vazia, como deve: a prova não sobe em nenhum.
5. **`src/viaduto.js`** só constrói o viaduto em que o corredor sobe. Servem as medidas, o perfil e `ajustarCameraViaduto`. O viaduto por cima é peça nova.
6. **`semAArea`** já tira ponte que cruza a prova e transforma em rua a ponte que corre ao lado, mas só com `cidadeNova` e só para `trunk`.
   Aqui os viadutos são `secondary`. A ideia serve; a função não.
7. **Cerca de 11 pontes curtas** (9 a 24 m) ligam as pistas sobre o córrego. Hoje são rua reta e o chão desce 0,6 m embaixo. Com o canal, precisam de viga e guarda-corpo.
8. **Via local ao lado da Maurílio Biagi.** `pistasDuplas` toma a via local (11 a 18 m, à direita, s 2495 a 3430 e 4060 a 4145) por "outra pista"
   e desenha canteiro e pista. A malha desenha a mesma via do mapa. Risco de rua dupla no mesmo lugar; olhar `asfalto-sobreposto` no inspetor.

## 6. Sem o INPE

**Fato: a geração de hoje terminou com 0 casas.** O satélite recusou (403), `extrair.py` caiu nos 25 quadrados, `percurso.py` escreveu
"extrair falhou", seguiu e gravou `percurso.json` com `areas: []`. Sem área, `urbano.cobre` é falso e entram casinhas genéricas em tudo.
Esse arquivo não pode ir para publicação.

O que o CBERS decide quando há Open Buildings: só a cor do telhado da casa. Contorno, frente, recuo, loja e galpão vêm do Open Buildings e do OSM.

**Sentinel-2 não serve para decidir casa por casa.** Comparei `casas.png` com a classe do CBERS nas provas prontas:

| Prova | Acerto (telha ou não) | Sem sinal | Telha pelo CBERS, só casas |
|---|---|---|---|
| Campinas | 66% | 14% | 67% |
| Americana | 47% | 13% | 40% |
| Meia de Indaiatuba | 58% | 17% | 55% |

É quase cara ou coroa. Em Ribeirão ele marca 7,4 telhas para cada telhado claro, a maior razão entre as provas de cidade (suposição: terra vermelha).

**Melhor alternativa: regra por tamanho e uso, com sorteio fixo.**
- 600 m² ou mais: metal. Loja na avenida: laje. As duas regras já existem e não usam satélite.
- Casa: 55% telha (perto do meio entre 40% e 67%); o resto, 45% laje e 55% telhado simples (proporção medida nas três provas). Sorteio pela posição, sempre igual.
- Dizer com clareza que a cor do telhado é estimada. Tirar "CBERS-4A/INPE" dos créditos enquanto ele não for usado.
- Quando o INPE abrir, basta gerar de novo. **Atenção:** a cena padrão de `extrair.py` é a 203/142, da região de Indaiatuba. Ribeirão deve estar em
  outra (suposição); achar a cena certa e passar em `CENA=`.
- Imagem Esri continua só para olhar, nunca como dado.

## 7. Passos, em ordem

Regra geral: um passo por vez, testes e inspetor antes do seguinte. Tudo novo fica atrás de opção na linha desta prova em `PROVAS`.

**1. Dados da camada urbana sem CBERS**
- `scripts/urbano/extrair.py`: `SEM_CBERS=1` sai depois de gravar `osm.json`.
- `scripts/urbano/classificar.py`: sem `cbers.npy`, usa a regra do item 6 só no telhado.
- `scripts/urbano/percurso.py`: aceita a falta de `cbers.npy` com essa opção; créditos certos; **termina com erro se algum quadrado falhar ou se der 0 casas**.
- Descartar contorno que toca a pista ou o córrego (os quatro do item 2).
- Testes: mesmo pedido duas vezes dá arquivo igual; 25 áreas; casas na ordem de 800; nenhuma a menos de 7,4 m do eixo. Sem a opção, a classificação de
  um quadrado já guardado de Campinas sai igual.

**2. Prédios altos até 350 m**
- `scripts/gerar-osm.py`: opção para guardar, de 140 a 350 m, só prédio com 4 andares ou mais, ou apartamento, hotel e escritório (69 aqui). Padrão segue 140 m.
- `semCasa` em main.js: nenhuma casinha dentro desses contornos.
- Testes: 40 torres de 10 andares ou mais a mais no arquivo; gerar outra prova sem a opção não muda nada.

**3. Fachadas de dia**
- `src/cidade/fachadas.js`: parâmetros `bairro`, mistura `avenida`, tipos `vitrine` e `galpao` com camadas que já existem; `materialDasFachadas(nivel, noite = 1)`.
- `src/main.js`: `fachadas: 'dia'` na prova; em `prediosDaProva`, desvio que monta a lista (OSM + contornos ≥ 600 m² passados em `predios` do
  percurso.json) e chama `montarFachadas`. Tirar esses contornos de `construcoesUrbanas.js` para não desenhar duas vezes. Se falhar, volta a `malhaDePredios`.
- Posto: cobertura sobre pilares, com base em `roof` + `amenity=fuel`. Muro de condomínio: faixa instanciada, a pelo menos 7,9 m do eixo e com o vão das entradas.
- Conferir `colocarLocais`: o ponto do posto não pode ganhar outra fachada em cima da cobertura.
- Testes: `test/fachadas.test.js` com resumo (hash) da geometria e do shader da Virada iguais aos de antes; com `noite = 0`, emissão zero; nada a menos de
  7,9 m; todo tipo tem desenho; limite de 45 desenhos e 40 mil triângulos.

**4. Malha 5K**
- `eixo-prova.mjs` → `malha.py --eixo` → `malha-5k.json`, **já sem as quatro vias dos dois viadutos**. Se elas entrarem, o asfalto sobreposto volta.
- Verificar a via local do item 5.8. Se dobrar, desligar `duplas` só nesta prova.
- Tirar as quatro vias (171279537, 171279544, 914661495, 914661497) já no `percurso.py`, por opção, e guardá-las num campo `viadutos` do
  percurso.json: a malha e o jogo leem as ruas dali, e o passo 6 usa o campo.
- Testes: `malha-urbana`, `superficies` e inspetor em 5K com `asfalto-sobreposto` e `boca-solta` sem trecho novo.

**5. Córrego em canal** (`src/ribeirao.js`, novo; `ribeirao: true` já está na prova)
- Canal com fundo de água, paredes de concreto, borda e talude de grama. Largura de até 3,6 m na Francisco Junqueira, centrado entre as pistas; mais largo e
  com talude na Maurílio Biagi. **Largura e profundidade reais: não achei** (o mapa não traz). Usar cerca de 1,5 m de fundo como escolha de desenho.
- O chão precisa baixar por baixo: `carimbo` de `construcoesUrbanas.js`, que não mexe a menos de 9 m do eixo. Tirar a grama da malha nessa faixa.
- Fechar com boca de galeria nos retornos (km 1,7 e 4,25). Pontes curtas com viga e guarda-corpo.
- Testes: canal sempre a 9 m ou mais do eixo; nenhuma água acima do chão; inspetor com `chao-sobre-pista` em zero e item novo `canal-coberto`.

**6. Dois viadutos por cima da prova** (`src/ribeirao.js`)
- Tabuleiro com vão livre de 5,5 m, medidas de `viaduto.js`, pilares fora da pista e da calçada (no canteiro ou além de 7,9 m), rampa com aterro e muro nas pontas.
- 5,5 m em 86 m dá cerca de 6% (Ayrton Senna). Em 47 m dá quase 12% (Diederichsen): a rampa tem de continuar na rua depois da ponte.
- Colocar s 1062, 1313, 2123 e 2342 na lista `sob` de `carregarOSM`: sem cone nem carro ali. Registrar o tabuleiro para `ajustarCameraViaduto`.
- Reserva, se não ficar bom: não desenhar as quatro vias. A avenida fica limpa, sem viaduto. **Nunca** deixar o tabuleiro no nível da rua.
- Testes: vão de 5,5 m ou mais em todo o trecho coberto; nenhum pilar a menos de 7,9 m; 0 travessa a 25 m dos cruzamentos; inspetor aceita o tabuleiro alto e acusa o baixo.

**7. Antes de publicar**
- `npm test`, `npm run inspecionar` em todas as provas com Mundo Real, fotos do 5K inteiro, e o dono testa no celular com `?fps=1`, na baixa.
- Limite sugerido: não perder mais de 5% de FPS para a mesma prova sem `fachadas`, sem canal e sem viadutos (mesma regra do piloto).

## 8. Fica só nesta prova
`fachadas: 'dia'`, `ribeirao: true` (canal, viadutos, posto, muros), lista das quatro vias retiradas, prédios altos até 350 m, `SEM_CBERS=1` na geração.
Vale para todas, sem mudar o desenho: `percurso.py` falhar alto quando não há casas.

## 9. O que não verifiquei
- Nada na tela nem no celular. Nenhuma medida de FPS desta prova.
- Se a malha 5K já foi gerada pelo coordenador: ao fechar este arquivo, a pasta `public/urbano` da prova tinha só `percurso.json`.
- Altura real dos viadutos, largura e fundo do córrego, aparência real das concessionárias: não achei nos dados.
- `colocarLocais` só li por cima.
