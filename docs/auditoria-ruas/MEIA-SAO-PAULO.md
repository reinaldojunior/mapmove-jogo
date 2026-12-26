# Meia de São Paulo — 15K e 21K (Mundo Vivo, publicada em 26/12/2026)

Prova `meia-de-sao-paulo` em `src/main.js`. Percurso do GPX de 2026 mandado pelo dono: largada no Ibirapuera (Obelisco), 23 de Maio,
Sé, Viaduto do Chá, República, Minhocão ida e volta, Rio Branco e chegada na Praça Charles Miller. Publicada em 26/12/2026.

## Referência de posição

O dono pediu o Mini World (themini.world) como referência do que existe em volta da prova. Dele saiu só **posição e tamanho da copa** das
árvores, medidos numa vista de cima e cruzados com o OpenStreetMap (lagos, piscinas e prédios tirados). Nenhuma imagem, modelo ou textura
dele está no repositório nem no jogo, e o script que consulta o site não foi guardado aqui. Prédios, ruas e gramados: © OpenStreetMap (ODbL).
Prédios, árvores e monumentos do jogo são feitos por código, no modelo aprovado nos 50 m da largada (`/meia-sp-50m/`).

## O que só esta prova tem

| O quê | Onde |
|---|---|
| Árvores uma a uma (130 m de cada lado), em 3 níveis de folha pela distância | `src/meiaSP.js`, `public/mundo/meia-de-sao-paulo/arvores.json` |
| Obelisco, Monumento às Bandeiras, Auditório, Catedral da Sé | `src/meiaSP.js` (contorno do OSM, altura real) |
| Theatro Municipal, Copan, Altino Arantes, Pacaembu, esquina Ipiranga × São João | os da Corrida da Virada, sem os refletores da noite |
| Praça Charles Miller nivelada: o satélite espalhava o morro das laterais por cima dela e do estádio | `nivelarPraca` |
| Prédios de todas as alturas com fachada e loja (nas outras provas, só de 12 m para cima); recuo de cimento em vez de grama | `prediosDeDia`, `mapaCalcado` |
| Placas só de ruas e de lugares conhecidos, uma vez cada, sem nome de patrocinador | `placasDaMeiaSP` |
| A prova corre dentro da rua de verdade: em avenida larga, cruzamento e elevado a calçada da prova vira asfalto | `scripts/meia-sp/ruas.py` → `src/meiaSPRuas.json` |
| A outra mão dos viadutos Rio Branco e Pacaembu também sobe | `scripts/meia-sp/maos.py` → `src/meiaSPMaos.json`, `src/meiaSP.js` |
| Onde a alça encontra o Minhocão, sem mureta atravessada | `abreNaAlca` em `src/viaduto.js` |
| Piso em volta: passeios, largos, leito da ferrovia e as esplanadas do Obelisco e das Bandeiras, em janela de 512 m que anda com o corredor | `scripts/meia-sp/pisos.py` + `pisos-marcos.json` → `pisos.json`; `pisoFino`, `PISO_GLSL` |
| Prédios com pátio (210) e prédio aparado a 9,3 m do eixo em vez de sumir (236) | `scripts/meia-sp/patios.py` |
| Escola, igreja e comércio ficam com o prédio do mapa, sem a construção genérica | `colocarLocais` |
| Vale do Anhangabaú 8 m abaixo do Viaduto do Chá | trecho `vale: true` em `src/meiaSPTabuleiros.json`, posto à mão |
| Sem semáforo na 23 de Maio, nos elevados e debaixo de viaduto | `semaforosDoPercurso` |

## Tabuleiros (viadutos em que a prova passa por cima)

`scripts/meia-sp/tabuleiros.py` calcula a altura e grava `src/meiaSPTabuleiros.json`: Brigadeiro (6,70–7,15 km), Minhocão (9,89–12,71 e
12,74–15,07), Rio Branco (16,69–17,23) e Pacaembu (18,53–19,08). `pista.elevarPorTabela` sobe a pista, `src/viaduto.js` desenha. O script
também conserta a altitude onde o satélite mediu o viaduto em vez da rua. **Rodar uma vez só**, sobre o arquivo recém-saído do altímetro.
Os 13 viadutos por cima da 23 de Maio vêm do mapa (`viadutosPorCima`).

## Como refazer a camada urbana

`FORA_VIAS` tira do mapa a via que já é o tabuleiro da prova (senão aparece rua dobrada).

```
export UA_OSM=race-map-builder/1.0
VIADUTOS=943033535+172433908,16652218,33968289,60724276,28725768+28885049,237529449,211456024,942902847,96124518+96124528,153878962,23000024,16975744,234827311 \
FORA_VIAS=936492980,936492982,13972584,13972603,936492979,679365052,679365055,936492981,131681593,453860212,453860211,453860213,453860214,679365054,679365056,679365053,14409517,15078594,230624850,38583165,936855636,678690303,15807957,48651855,23059203,935900294,679365059,226030555,48802843,995894739,997426061 \
SEM_PATIO=1 SEM_CBERS=1 SEM_CASAS=1 python3 scripts/urbano/percurso.py meia-de-sao-paulo <pasta>
python3 scripts/urbano/malha.py public/urbano/meia-de-sao-paulo/percurso.json --eixo scripts/urbano/eixos/meiasp-21k.json --raio 250 --saida public/urbano/meia-de-sao-paulo/malha-21K.json
```

Ordem depois do `percurso.py`: `maos.py` (tira do chão a outra mão dos viadutos e o fosso do Obelisco, que o mapa marca como água), `viadutos.py`
(alonga os viadutos por cima da prova até cobrirem as duas mãos e descerem em rampa; sobe os dois ao lado dela, 2,2 e 7,9 km), as duas malhas,
`ruas.py`, `pisos.py <osm-tudo.json>` e `patios.py <relacoes.json>`. O `relacoes.json` são os prédios "relation" da API do OpenStreetMap
(`[{ tags, fora, dentro }]`), mais a subestação da Marechal Deodoro (way 421477039, sem etiqueta de prédio), posta como `industrial` de 14 m. No
`public/osm/`, também foram tirados à mão o anel de água do Obelisco e somados 272 prédios em volta do estádio (do `osm-tudo.json`).

## Alças do Minhocão e peso

- Onde duas passagens da prova se juntam (9,85, 11,1, 12,7 e 14,9 km): `src/juncao.js` põe asfalto por baixo das duas (sobrava fresta) e
  `src/viaduto.js` (`abreNaAlca`) tira mureta, poste e montante que cairiam na pista da outra e rebaixa a laje.
- `src/fatiar.js` corta os 6 km de tabuleiro em quadrados de 240 m. Na qualidade média e baixa, prédio a mais de 1200 e 650 m não é desenhado.
  Pior ponto na baixa, 21K: 427 desenhos e 688 mil triângulos (limite 728 e 730 mil; antes, 1.419 e 1,14 milhão).

## Luz, cores, sombras e faixas de pedestre

Só nesta prova; as outras continuam com a luz e as cores de antes.

- **Luz** (`luzDeSaoPaulo`, main.js): sol dourado a nordeste, a 48°, e claridade de céu mais quente. **Cores** do chão em `TONS_SP` (materiais da
  prova) e `TOM_URBANO_SP` (ruas do lado); `aplicarClima` tira o tom, põe a cor do clima e o tom entra de novo. Na chuva, toda rua escurece junto.
- **Sombra comprida** (`src/sombraLonga.js`): a sombra de verdade só alcança 24 m em volta do corredor. Prédios e árvores são deitados numa imagem de
  360 m (1024 px; 512 na baixa), redesenhada a cada 45 m, e o material tira a luz direta ali. Parede e telhado não a recebem. Nublado: mais fraca.
- **Faixas de pedestre** (`scripts/meia-sp/faixas.py <osm-tudo.json>` → `faixas.json`, `meiaSP.faixas`): 594 lugares do OpenStreetMap a até 150 m da
  prova. Do mapa sai só o lugar: a faixa é desenhada **reta, de guia a guia**, com linha de retenção e tinta gasta, e recua se cair no cruzamento.
  Seguir o risco diagonal do mapa deixava as listras tortas e por cima da linha azul (reprovado pelo dono). As faixas inventadas das travessas
  ficam desligadas aqui. Rodar por último, depois de `patios.py`.
- **Moto batedora** (`src/motoBatedora.js`, todas as provas): 2 desenhos e 7,3 mil triângulos. Pedido para o Meshy em `docs/personagens/moto-batedora/`.
- Para fotografar com o mesmo tempo: `__dbg.clima('sol')` no console (só no servidor de dev).

## O que é estimativa

- Altura de prédio sem número no mapa e o desenho das fachadas (o OSM não traz foto de fachada).
- Detalhe das esculturas do Monumento às Bandeiras e da Catedral: volume e medidas reais, ornamento simplificado.
- Altura dos tabuleiros: 5,5 a 6,5 m sobre a rua. Vale do Anhangabaú: 8 m.
- Largura e contorno das esplanadas do Obelisco e das Bandeiras (medidos numa vista de cima); altura de 5 prédios com pátio.
