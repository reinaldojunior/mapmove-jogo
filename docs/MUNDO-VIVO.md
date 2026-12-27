# Mundo Vivo: como criar o mapa de uma prova

Guia para montar uma prova nova do **Mapmove Run** em outra conta do Claude. Escrito em 25/12/2026.

## Cole isto na outra conta

Troque o que está entre `< >` e mande como primeira mensagem, com o repositório conectado:

> Quero criar o mapa de uma prova nova no jogo, no padrão **Mundo Vivo**.
> Repositório: `reinaldojunior/mapmove-jogo`. Comece pela branch `claude/focused-hypatia-4jnyhf` e crie a sua própria branch a partir dela.
> Leia antes: `CLAUDE.md`, `docs/MUNDO-VIVO.md` e `docs/percursos/LICOES-DE-MAPAS.md`.
> Prova: `<nome da corrida>`, cidade `<cidade>`, distâncias `<5K, 10K...>`.
> Percurso: `<nome no Portal, ou o arquivo GPX em anexo>`.
> Siga os passos do guia na ordem. Não publique, não gaste créditos e não crie surpresas sem eu aprovar.
> Me mande foto do jogo assim que o mapa abrir e, no fim, o link de teste.

## O que é

| Camada | O que traz | Situação |
|---|---|---|
| **Percurso** | GPS da prova: traçado, distância e altimetria | base de tudo; o desenho nunca muda isso |
| **Mundo Real** | relevo, mata, água e cor do chão de satélite | em todas as provas publicadas |
| **Camada urbana** | ruas, calçadas, casas e prédios do mapa, em malha única | na maioria das provas |
| **Material do Mundo Vivo** | gente animada na torcida, asfalto e calçada de foto | publicado na Maratona de Piracicaba (5K e 10K); em teste no 5K da Run for Girls e no de Ribeirão (branch de teste) |
| Próximas etapas | fachadas com sala atrás da janela, objetos de rua, voluntários e fiscais novos | ainda não existem nas provas |

O relevo faz parte: cada torcedor pisa no chão daquele ponto, a grade inclina na ladeira e, onde o terreno é mais baixo que a rua, a
torcida sobe num tablado.

**O material do Mundo Vivo ainda não está no jogo publicado (`main`).** Por isso o trabalho começa pela branch acima. Ela também tem
outras coisas que o dono ainda não mandou publicar (karts, postos, corredor novo).

## Regras que não mudam

1. GPS, distância, altimetria, ranking, recordes e penalidades ficam como estão. O cenário é só roupa por cima.
2. Nada na pista na altura da cabeça. Árvores e postes só fora da pista.
3. O Portal e o Supabase são só para leitura.
4. Sem marcas e sem rosto de pessoa real. O nome da prova no jogo não usa a marca do evento ou do patrocinador.
5. Personagens seguem o bloco de pose do `CLAUDE.md`.
6. Higgsfield e Meshy só depois de apresentar o custo e o dono aprovar.
7. Surpresas da cidade: primeiro a lista com o motivo de cada uma, depois a aprovação, depois a construção.
8. Imagem, textura ou modelo de fora só com licença conferida e anotada.
9. `git push` na `main` publica o jogo na hora. Só com um "publica" do dono para aquele conteúdo.
10. Trabalhar em branch própria. Não usar `--force` nem escrever na branch da outra conta.

## O que a outra conta precisa

- **Repositório** `reinaldojunior/mapmove-jogo` conectado, com permissão de escrita.
- **Rede**: além do que já vem liberado (GitHub, npm, PyPI, `*.amazonaws.com`, `*.googleapis.com`), liberar
  `ssfsxdmzbubvygctdjgf.supabase.co` (percurso) e `api.openstreetmap.org` (ruas). Relevo, satélite, cobertura do solo e contorno das casas
  vêm da Amazon e do Google. Opcional: `data.inpe.br` (cor dos telhados) e `overpass-api.de` (ruas mais rápido).
- **Python**: `pip install numpy scipy pillow rasterio pyproj shapely s2sphere mapbox_earcut mgrs`
- **Node**: `npm install`. Os testes de tela usam o Playwright que já vem no ambiente: `export NODE_PATH=/opt/node22/lib/node_modules`

## Passo a passo

A ordem importa: **percurso → entorno → Mundo Real → entrada no jogo → camada urbana → eixo → malha → material**. Mudou um, refaça os
que vêm depois.

```
export UA_OSM=race-map-builder/1.0        # nome genérico para o OpenStreetMap; nunca dados pessoais
W=/tmp/mapa; mkdir -p $W                  # pasta de trabalho, fora do repositório
```

### 1. Percurso

Prova que está no Portal: achar o `slug` e baixar.

```
KEY=$(grep -o "SUPABASE_KEY = '[^']*'" src/conta.js | cut -d"'" -f2)   # chave pública do jogo, só leitura
U=https://ssfsxdmzbubvygctdjgf.supabase.co/rest/v1
curl -sS -G "$U/corridas" -H "apikey: $KEY" --data-urlencode "nome=ilike.*girls*" --data-urlencode "select=slug,nome,cidade"
SL=<slug escolhido>
curl -sS "$U/corridas?slug=eq.$SL&select=nome,cidade,corrida_distancias(rotulo,km,subida_m,percurso)" -H "apikey: $KEY" -o $W/corrida.json
```

Prova que só tem GPX: criar um `slug` próprio e escrever `public/locais/<slug>.json` neste formato (`percurso` = latitude, longitude,
altitude). Na entrada do jogo entra `local: '/locais/<slug>.json'`.

```json
{ "nome": "...", "cidade": "...", "fonte": "...", "corrida_distancias": [
  { "rotulo": "5K", "km": 5.0, "subida_m": 35, "percurso": [[-22.7253, -47.6492, 512.3]] } ] }
```

Os geradores leem uma **lista** com uma corrida dentro. Para usar o arquivo local neles:

```
python3 -c "import json; json.dump([json.load(open('public/locais/$SL.json'))], open('$W/corrida.json', 'w'))"
```

Conferir e contar ao dono, antes de seguir:

- distância medida × anunciada; largada e chegada no lugar certo (o pino do Portal já errou por 1,3 km e por 4 km: **vale o GPS**);
- dobras, espetos e troca de pista no GPS. Se houver mapa oficial da prova, comparar com ele;
- altitude toda em 0: usar `scripts/percurso/altitude-portal.py` depois do passo 3 e refazer o passo 3 com o resultado.
  Opções na mesma linha: `AGUA=1` (ponte reta de uma margem à outra), `RAMPA=6` (corta ladeira falsa acima de 6%) e `PASSAGENS=1` (a mesma
  altura onde a prova passa duas vezes). Se ainda sobrar ladeira ou rua em pé em volta de um cruzamento, `LADEIRA=8 LADO=2` (8% ao longo da prova, 2% de
  uma passagem para a vizinha);
- ida e volta na mesma linha: `node scripts/percurso/separar-ida-volta.mjs <slug>` põe cada sentido na sua pista;
- 10K que é o 5K em duas voltas: `voltas: { '10K': ['5K', 2] }` na entrada, sem arquivo novo.

### 2. Entorno (OpenStreetMap)

```
python3 scripts/gerar-osm.py $W/corrida.json $W/tiles public/osm/$SL.json
```

`FORA_POI='nome|nome'` tira lugares com marca ou errados. `VIADUTOS=` lista vias que passam por cima da prova.

### 3. Mundo Real

Achar a folha do satélite e uma cena com pouca nuvem:

```
python3 -c "import mgrs; print(mgrs.MGRS().toMGRS(<lat>, <lon>, MGRSPrecision=0))"      # Piracicaba dá 23KKQ
curl -sS "https://sentinel-cogs.s3.us-west-2.amazonaws.com/?list-type=2&prefix=sentinel-s2-l2a-cogs/23/K/KQ/2026/10/&delimiter=/" | grep -o "S2[A-C]_23KKQ[^/]*" | sort -u
CENA=S2B_23KKQ_20261020_0_L2A
curl -sS "https://sentinel-cogs.s3.us-west-2.amazonaws.com/sentinel-s2-l2a-cogs/23/K/KQ/2026/10/$CENA/$CENA.json" | grep -o '"eo:cloud_cover": *[0-9.]*'
```

```
MATA=1 python3 scripts/gerar-mundo-real.py $W/corrida.json public/mundo/$SL $SL $CENA
```

**Atenção fora do interior e da capital de São Paulo:** a cobertura do solo está fixa no script na folha `S24W048` (latitude −24 a −21,
longitude −48 a −45). Em outra região, trocar pela folha certa: latitude e longitude arredondadas para baixo, de 3 em 3 graus.

### 4. Entrada no jogo

Em `PROVAS`, no começo de `src/main.js`. Ponto de partida para prova de rua:

```js
{ slug: '<slug>', cidade: '<Cidade>', relevo: 0, nome: 'Corrida de <Cidade>', curto: '<nome curto>', dificuldade: 'media',
  mundo: '/mundo/<slug>/', urbano: '/urbano/<slug>/percurso.json',
  curvasFechadas: true, encostasSuaves: true, passadasNivel: 6, buscaLarga: true, retornoGuiado: true, cruzamentosLimpos: true,
  foraDoDesafio: true },
```

`relevo: 0` não tira o relevo: o chão vem do Mundo Real. Ele só desliga o desenho antigo de ladeira.

| Opção | Quando usar |
|---|---|
| `local` | percurso em `public/locais/`, e não no Portal |
| `retornoGuiado` | a prova tem meia-volta |
| `curvasSeguras` | meia-volta muito fechada ou esquina de 90° colada nela |
| `maosSeparadas` | depois do `separar-ida-volta.mjs` |
| `rioEmDesnivel` | rio que desce ao lado da avenida |
| `rioNoPercurso` | altitude feita com `AGUA=1`: a pista não é levantada pelo nível médio do rio (rio com salto ou cachoeira fazia degrau na avenida) |
| `beiraDagua` | caminho na beira de lago ou represa |
| `pontesDoRio` | a prova atravessa um rio: lista de pontes, `concreto` ou `pensil`, com as duas pontas do mapa (`src/pontes.js`) |
| `leitoDoPercurso` | com `pontesDoRio`: a pista e as ruas em volta seguem a altitude do percurso, não o buraco do rio |
| `vistaDoRio` | a rua corre na beira do rio: abre janelas na torcida para ver a água |
| `corDaAgua` | rio barrento ou água de outra cor |
| `calcadaCede` | a prova volta para uma rua por onde já passou: a calçada não atravessa a pista |
| `voltas`, `malhaDe` | uma distância é N voltas de outra e usa as mesmas ruas |
| `viadutosPorCima` | viadutos que passam por cima da prova, tirados do mapa com `VIADUTOS=` no passo 5; `FORA_VIAS=` tira uma alça que atrapalha |
| `longas` | distâncias que largam em outro lugar: percurso, relevo, mapa e ruas próprios (arquivos `-longas`), sem mexer nas outras (Maratona de Piracicaba) |
| `terra`, `parque`, `autodromo` | estrada de terra, caminho de parque, pista de corrida |
| `foraDoDesafio` | mantém o sorteio do desafio diário das outras provas como está |

Uma opção nova na ficha só vale depois de chegar ao objeto `prova`, montado em `passosDoPercurso`, no mesmo arquivo.

### 5. Camada urbana

```
SEM_PATIO=1 SEM_CBERS=1 LIMPA_PISTA=1 python3 scripts/urbano/percurso.py $SL $W/urbano
python3 scripts/urbano/agua-seca.py $SL --ver       # lago que não existe mais; sem --ver ele corrige (rio barrento parece campo: aí não rodar)
```

Passe as opções na própria linha, nunca com `export`. Com `data.inpe.br` liberado, tire o `SEM_CBERS=1` e informe a cena da região em
`CENA=` (a padrão é a de Indaiatuba). **Confira que o número de casas não é 0.**

### 6. Eixo e malha, uma vez por distância

```
npx vite --port 5191 --strictPort &                  # servidor de teste; deixar ligado
node scripts/urbano/eixo-prova.mjs $SL 5K scripts/urbano/eixos/<cidade>-5k.json
python3 scripts/urbano/malha.py public/urbano/$SL/percurso.json --eixo scripts/urbano/eixos/<cidade>-5k.json --raio 250 --saida public/urbano/$SL/malha-5K.json
```

O jogo acha a malha pelo nome (`malha-<distância>.json`). Rio ou córrego no canteiro e viaduto por cima da prova: seguir o que foi feito em
Ribeirão (`docs/auditoria-ruas/RIBEIRAO.md`, `scripts/urbano/canal.py`, `src/ribeirao.js`).

### 7. Ligar o material do Mundo Vivo

Só depois que as ruas passarem no inspetor. Na entrada da prova:

```js
mundoVivo: { em: ['5K', '10K'], calcada: 'placa' }   // 'placa' = placas de concreto; 'sextavada' = bloquete de seis lados
```

- `em` lista as distâncias que recebem o material; as outras ficam com o visual de sempre.
- `src/torcida.js` cuida da altura, da ladeira, do tablado, das curvas e da entrada dos postos de combustível.
- `src/chaoFoto.js` veste o asfalto e a calçada. Não muda a malha.
- O teste `test/torcida.test.js` lista as provas que usam o material: incluir a nova nele.
- Lugar que precisa ficar sem gente (rio, palco, surpresa): usar as regras de `posicionarCenario`, em `src/main.js`.

### 8. Marcos e surpresas

Apresentar ao dono uma lista curta: o que é, por que tem a ver com a cidade, em que metro aparece, quanto pesa e quanto custa. Exemplos
aprovados: `docs/percursos/ribeirao/EASTER-EGGS.md` e `docs/percursos/runforgirls/CONSTRUCAO.md`. Posicione por latitude e longitude,
nunca por metro copiado de uma tabela.

## Conferência antes de entregar

Não edite `src/` nem `public/` enquanto um destes estiver rodando: o servidor recarrega a página no meio.

| O quê | Comando | Passa quando |
|---|---|---|
| Testes e build | `node --test` e `npx vite build` | tudo passa |
| Chão e ruas | `node scripts/inspecao/inspetor.mjs --prova $SL --json $W/insp.json --fotos $W/fotos` | só frestas pequenas; **não usar `--urbano`** |
| Corrida inteira | `SLUG=$SL node docs/auditoria-ruas/ferramentas/corrida-objetos.mjs $W/robo.json 'x=1' 5K 300` | `chegou: true`, `penal: 0`, `errosPagina: 0` |
| Meias-voltas | o mesmo robô com ritmo 180, 240 e 360 | sem penalidade |
| Torcida | `SLUG=$SL DIST=5K node scripts/inspecao/torcida.mjs` | `naPista` e `tampam` vazios; olhar em foto o que sair em `naAltura` |
| Peso | `SLUG=$SL DIST=5K NIV=2 node scripts/inspecao/peso-torcida.mjs 60,4900,200` | até 728 desenhos e 729.788 triângulos |
| Fotos | `node scripts/teste/fotos.mjs $SL 5K 20 500 1000` | largada, chegada, curvas, ladeiras e viadutos olhados um a um |
| Outras provas | abrir cada uma | iguais a antes |

Penalidade do robô no traçado se corrige antes de entregar. Uma já foi para o jogo como "observação", e o jogador caiu no mesmo lugar no
primeiro dia. O fps em celular de verdade só o dono mede: `?fps=1` no fim do link.

## Entrega e publicação

1. Commit em português e push na branch própria. A Vercel cria sozinha um link de teste para ela, que não grava nada na conta do jogador.
2. Mandar ao dono as fotos, o link e o que ficou estimado (altura de prédio, fachada, largura de rio).
3. Deixar os dados e a entrada da prova em commits separados do resto. Assim dá para levar só a prova nova para a `main`, sem as outras
   coisas que esperam aprovação.
4. Se for publicar antes do material do Mundo Vivo, tirar a linha `mundoVivo`: sem os arquivos dele, a opção não faz nada na `main`.
5. Escrever `docs/auditoria-ruas/<CIDADE>.md` (como refazer, o que é estimativa, conferência) e atualizar `docs/ESTADO.md`.

## Erros que mais se repetiram

- Chão, rua ou calçada por cima da pista, principalmente em meia-volta e em ida e volta lado a lado.
- Viaduto na altura errada. Vão livre mínimo de 5,5 m quando a prova passa por baixo.
- Ladeira que não existe: o relevo de satélite mede telhado e copa de árvore.
- Degrau na pista perto de rio: o jogo sobe o caminho até o nível médio da água (o inspetor acusa como `degrau-na-pista`).
- Meia-volta sem `retornoGuiado`: o corredor passa reto e leva penalidade.
- Casa, poste, banco ou árvore dentro do asfalto ou no meio da torcida.
- Rio acima da pista ou enterrado, e lago que secou.
- Placa demais, com marca ou com nome errado.
- Asfalto trocando de cor no meio da rua.
- Rua em pé ou calçada atravessada onde a prova passa duas vezes (o inspetor acusa como `rua-torta` e `calcada-na-pista`).
- Pórtico de chegada só em cima da largada, com mãos separadas.

A lista completa, com causa e como conferir, está em `docs/percursos/LICOES-DE-MAPAS.md`.

## Onde ler mais

- `docs/ESTADO.md`: situação do projeto e mapa do código.
- `docs/auditoria-ruas/RIBEIRAO.md` e `RUN-FOR-GIRLS.md`: as duas provas feitas do zero, com os comandos usados.
- `docs/cenario-50m/README.md`: de onde vieram a torcida e as texturas, licenças e peso.
- `docs/inspecao/README.md`: o que cada item do inspetor acusa.
