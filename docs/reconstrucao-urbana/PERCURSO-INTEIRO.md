# Reconstrução urbana no percurso inteiro da Meia (21K, 10K e 6K)

Branch `claude/reconstrucao-urbana`. Só aparece com `?urbano=1`. Nada foi publicado na produção.

## Como é gerado

```bash
python3 scripts/urbano/percurso.py 1-meia-maratona-de-indaiatuba-2026-12-13 <pasta de trabalho>
```

1. **Faixa:** 150 m para cada lado dos três percursos, dividida em 89 quadrados de 300 m.
2. **OSM:** baixado uma vez. O Overpass estava fora do ar, então veio da API oficial em pedaços de 1 km.
3. **Google Open Buildings:** lido em fluxo uma vez (67.571 prédios na área) e repartido entre os quadrados.
4. **CBERS-4A:** lido por janela em cada quadrado. A Esri não entra.
5. **Classificação:** o mesmo `classificar.py` do quarteirão de teste roda em cada quadrado. Cada casa fica no quadrado onde está o centro dela, então não há casa repetida.
6. **Saída:** `public/urbano/<slug>/percurso.json`, com **16.979 casas**, **884 ruas** e 89 quadrados.
   - Tamanho: 929 KB, ou **342 KB compactado** (o que o celular baixa).
   - Tempo de geração: uns 25 min.

## O que muda no jogo (só com `?urbano=1`)

- As casas são as do Open Buildings, na posição e no tamanho reais. O telhado sai do CBERS.
- As ruas do bairro têm asfalto e calçada.
- Dentro dos quadrados não entram as casinhas antigas nem os prédios genéricos do jogo.
- Árvores: só saem de dentro dos lotes.
- Ficam como sempre:
  - os prédios do OSM (galpões, condomínios);
  - a torcida, as grades e toda a decoração da prova.
- Desempenho:
  - grade espacial de 100 m;
  - teto de instâncias por LOD;
  - ruas em pedaços de 250 m, e o pedaço longe do corredor some.
- Segurança: nenhuma casa a menos de 8 m do eixo da rua da prova.
- Sem internet: `/urbano/` entrou na regra de cache dos dados de prova, que é sempre a versão mais nova e usa o cache só sem rede.
- O medidor `?fps=1` mostra o tempo de montagem (`urbano … ms`).

## Medidas

| Item | Valor |
|---|---|
| Montagem das casas (no computador de teste) | 615 ms, durante a tela de carregamento |
| Câmera do jogo (km 0,75 a 18) | +24 a +34 chamadas, +10 a +37 mil triângulos |
| FPS no celular do dono, km 0,75 (quarteirão de teste) | igual com e sem `urbano` (~15, celular fraco) |
| Robô 21K inteiro, com `urbano` | 2 penalidades (km 3,17 e 8,49) |
| Robô 21K inteiro, sem `urbano` | as mesmas 2 penalidades nos mesmos pontos: já existiam e não vêm das casas |
| `npm test` | 374/374 |

## Fotos

Vista aérea do km 0,75:

![Vista aérea do km 0,75](imagens/percurso-aerea-km075.jpg)

Câmera do jogo, com `urbano`:

![Câmera do jogo, com urbano (km 0,75 / 2,5 / 5,2)](imagens/percurso-jogo-1.jpg)
![Câmera do jogo, com urbano (km 9 / 14 / 18)](imagens/percurso-jogo-2.jpg)

Mesmos pontos sem `urbano`, para comparar:

![Mesmos pontos sem urbano](imagens/percurso-jogo-sem-urbano.jpg)

## Erros achados e corrigidos nesta etapa

1. **Galpões grandes sumiam dentro da área nova.** O filtro antigo escondia todo prédio do OSM dentro dela. Agora só esconde o que a camada nova desenha.
2. **A decoração da beira da pista sumia dentro da área nova.** O filtro escondia torcida e grades junto com os prédios genéricos (o defeito já existia no quarteirão de teste). Agora só os prédios genéricos saem.

## Limitações

- Boa parte do 21K corre por avenidas com terreno vazio dos lados. Ali o Open Buildings não tem casa, e os prédios genéricos que o jogo inventava saem. Fica mais fiel e mais vazio.
- A altura continua estimada (1 ou 2 andares).
- Os quintais do fundo aparecem como grama.
- Para publicar, os créditos do Google e do INPE precisam continuar no menu. Com `?urbano=1` eles já aparecem.

## Casas e comércio perto da prova (pedido do dono depois do teste no celular)

Onde há construção de verdade perto da prova (Google Open Buildings, até 150 m da pista):

| Trecho do 21K | Construções |
|---|---|
| km 0 a 1 | 138 |
| km 1 a 12 | 7 a 50 por km |
| km 12 a 20 | 455 a 1.229 por km |

Do km 1 ao 12 a prova passa pelo distrito industrial: galpões afastados, mata e terreno vazio (conferido na imagem da Esri, só como referência). O bairro denso fica do km 12 em diante, e é nele que a mudança aparece.

O que mudou:
1. **Comércio**
   - Regra: construção colada na calçada (menos de 2,5 m livres na frente) numa avenida ou rua de passagem; numa rua de bairro, só a construção grande colada na calçada (mercadinho, padaria, oficina).
   - Resultado: 2.186 comércios.
   - Fachada nova: porta de aço de enrolar no térreo, faixa de letreiro lisa (sem nome nem marca), janela larga em cima e laje plana.
2. **Galpões do Open Buildings** (área acima de 600 m², 147 no total)
   - Antes: caixas lisas com cara de casa.
   - Agora: painel metálico, 7 a 10 m de altura e telhado de metal.
3. **Desempenho:** +4 chamadas de desenho (loja e galpão, perto e médio).
4. **Robô 21K:** as mesmas 2 penalidades de antes (km 3,17 e 8,49), que existem também sem `urbano`.

Do km 12,9 ao 19,6, na câmera do jogo:

![Câmera do jogo do km 12,9 ao 19,6](imagens/percurso-final-jogo.jpg)

Lojas no km 13,5 e no km 15,2:

![Lojas no km 13,5 e 15,2](imagens/percurso-lojas.jpg)

Vista aérea do km 17,3: bairro à direita da avenida e parque à esquerda.

![Vista aérea do km 17,3](imagens/percurso-aerea-km173.jpg)

## Ruas que cruzam a prova, lagos e campos

Teste no celular (10K, 602 m e 639 m) mostrou dois defeitos:

| O que aparecia | Causa |
|---|---|
| Plano cinza atravessando a pista (602 m) | Já existe no jogo publicado: a boca de cada rua transversal é uma tira reta de 34 m que não segue a curva. Na curva fechada do 10K ela cruza a pista 1,3 m acima do asfalto. |
| Rua do bairro "cortada" no morro (639 m) | Longe do corredor o chão é uma grade de 12,5 a 25 m; a rua seguia o relevo fino e ficava abaixo ou acima dessa grade. Além disso, ela parava a 14 m da prova, por isso ficava solta. |

O que mudou (só com `?urbano=1`):
1. **Ruas transversais**
   - Vão até a beira da calçada da prova (7,4 m do eixo).
   - O trecho do mapa que corre junto da prova (a própria rua do percurso) fica de fora.
   - Com a reconstrução ligada, o jogo não desenha mais a tira cinza reta; cones e fiscal das ruas fechadas continuam.
2. **Altura da rua**
   - Perto do corredor segue o chão fino; longe sobe até a grade grossa (atributo `aDy`, aplicado no shader pela distância, na mesma faixa em que o chão troca de grade).
   - Guia de 12 cm e saia de 1,5 m na beira da calçada, para não aparecer vão.
   - `mundo.alturaVista` (novo, só leitura) dá a altura mais alta que o chão desenhado pode ter num ponto.
3. **Água e campos do OSM no corredor:** 19 lagos e açudes (espelho no nível de 30% das margens), 20 córregos (somem a 9 m da prova, onde passam por galeria) e 31 campos de futebol (grama em faixas e linhas brancas, seguindo o chão).
4. **Mais ruas:** alças e avenidas (trunk, *_link, pedestre) entram; 955 ruas no total.

10K, 590 m e 630 m: antes e depois (pares lado a lado):

![10K 590 e 630 m, antes e depois](imagens/transversais-10k.jpg)

Curva fechada do 10K vista de cima: sem a reconstrução (em cima, as tiras cinza retas do jogo) e com ela (embaixo, as ruas reais chegando à prova):

![Curva do 10K de cima](imagens/transversais-aerea.jpg)

## Ruas da área toda, lagos de verdade e carros nas ruas

1. **Ruas em toda a área do mapa**, não só no corredor das casas: 2.256 ruas (antes 955), 43 lagos, 53 córregos e 56 campos.
2. **Lagos:** com `?urbano=1` o chão afunda 3,6 m dentro de cada lago do OSM (como nos açudes do satélite) e a
   água acompanha o fundo, 30 cm acima, em triângulos de até 6 m. Os pedaços de chão com lago usam sempre a malha fina.
3. **Carros das travessas** (vale para o jogo todo, na branch):
   - só atravessam onde a rua continua dos dois lados (num cruzamento em T o carro cruzava a prova e seguia para o mato ou o lago);
   - seguem o rumo da rua (`incl` em `src/travessas.js`: metros ao longo da prova por metro atravessado); rua mais
     inclinada que ~55° não tem carro;
   - a lista guardada no aparelho mudou de versão (`mapmove-travessas-v2`), para recalcular com o rumo.
4. **Tempo de montagem:** 2,2 s na máquina de teste (antes 0,7 s com menos ruas; chegou a 4,4 s antes de calcular a
   altura longe uma vez por ponto da rua em vez de por vértice).

## Montagem aos poucos e boca das ruas aberta

- **Tempo de carga**: no celular a camada levava 7,1 s, porque as 2.256 ruas da área toda eram montadas de uma vez.
  Agora, na carga, cada rua só é amostrada a cada 3 m e anotada nos pedaços de 250 m por onde passa. A malha
  (alturas, corte junto da prova e calçadas) é feita quando o pedaço chega a até ~220 m do que aparece na tela,
  uns 6 ms por quadro. O primeiro quadro monta o que já aparece na largada.
  No computador de teste a carga caiu de 2,2 s para 0,4 s, mais 0,13 s no primeiro quadro; cada pedaço leva ~9 ms.
  O medidor (`?fps=1`) mostra `urbano <carga>+<primeiro quadro> ms`.
- **Boca da rua aberta**: a rua de verdade que chega na prova não para mais antes da calçada com uma saia
  atravessada. O asfalto dela vai até a beira do asfalto da prova, e a calçada da prova abre naquele trecho
  (`bocasDaCalcada` em `main.js`, a partir de `urbano.bocas()`). A calçada da rua para na calçada da prova, com cada
  lado conferido pelo canto de fora. A ponta é cortada no limite exato, e não na última amostra de 3 m.
  Nos últimos ~4 m, cada beirada fica na altura da prova, que desce ao longo.
- **Rua que continua onde a prova vira** (6K, 260 m, Estrada General Motors): antes, tudo o que corria junto da prova
  até 24 m do eixo era tratado como a própria rua do percurso e cortado. Agora a rua só some onde a beira dela cairia
  em cima da calçada da prova.
- **Avenida de pista dupla**: cada sentido vinha com a largura da avenida inteira (16 m), e as duas se sobrepunham em
  degraus. Agora uma via de mão única tem 55% da largura, ou 3,4 m por faixa quando o mapa informa o número de faixas.
- **Inspetor**: passa a olhar também a faixa da calçada da prova (5,6 a 7,4 m do eixo). O leito de uma rua pode
  chegar ali na altura da pista. Calçada, guia ou saia da rua mais de 15 cm acima é acusada como `urbano-sobre-pista`.

## Ruas como rede, cruzamentos de verdade e chão acompanhando as ruas (etapas A e B)

De cima, as ruas pareciam um monte de remendo, por três causas:

1. Cada trecho do OSM virava uma tira solta, com calçada própria. Nos cruzamentos as tiras se sobrepunham: calçada de
   uma por cima do asfalto da outra, cunhas e bicos.
2. Cada ponto da rua seguia o chão logo abaixo, que vem do relevo do satélite em grade de 30 m. O leito ficava reto
   na altura do lado mais alto. A rua subia e descia em degraus, e as saias de 1,5 m viravam muros.
3. A pista dupla vinha com a largura da avenida inteira em cada sentido (corrigido antes, em `percurso.py`).

O que mudou (só com `?urbano=1`):

- **Rede (`src/redeRuas.js`, com teste)**:
  - Os trechos com um ponto em comum (o mesmo nó do OSM) se ligam. Quando se continuam com a mesma largura e o mesmo
    tipo, viram uma rua só.
  - Onde chegam 3 ou mais ruas há um cruzamento. As ruas são ordenadas pelo ângulo, e cada uma recua até onde a guia
    dela encontra a da vizinha, mais 2,5 m.
  - O asfalto do cruzamento é uma peça única, sem pintura (textura `asfalto(..., semFaixas)`). As esquinas são curvas
    com calçada, guia e saia, que ligam a calçada de uma rua à da outra.
  - Cruzamento em cima da prova, ou que encostaria na calçada dela, não é montado: as ruas vão até o meio e a prova
    as corta, como antes.
- **Perfil de cada rua**:
  - A altura vem do chão sem o ajuste (`mundo.alturaBase`), alisada ao longo de ~15 m.
  - Nas pontas fica presa na altura do cruzamento (média do chão no meio e na boca de cada rua) e, perto da prova, no
    nível dela.
  - A ponte (OSM `bridge`) vai reta de uma ponta à outra, sem seguir o chão nem mexer nele.
  - O leito fica reto de lado a lado e a calçada fica na altura da rua.
- **Chão acompanhando a rua** (`mundo.definirAjuste`, só com a camada urbana):
  - Vale a até ~350 m da prova, onde o chão é a malha fina.
  - Debaixo da rua, da calçada e do cruzamento, o chão fica 12 cm abaixo deles e volta ao chão de verdade em 5 m, como
    um barranco.
  - Grade de 2 m guardada só onde há rua.
  - A rua da prova e a calçada dela (até 9 m do eixo) não mudam.
  - As casas são montadas depois e se apoiam no chão já ajustado.
- **Longe** (malha grossa do chão): o quanto a rua sobe para não afundar no morro passou a ser o maior valor em ~±10 m,
  alisado e igual na largura toda. Antes cada ponto subia diferente e a rua virava escada.

## Tipos de via: pintura, estrada com acostamento e canteiro (etapa C)

Antes, toda rua urbana era igual: a mesma calçada dos dois lados e a mesma textura com as faixas pintadas. Na rua mais
larga que 8 m, a faixa do meio saía fora do centro e a borda da direita sumia.

O que mudou (só com `?urbano=1`):

- **Dados** (`scripts/urbano/percurso.py`): cada rua traz também se é de mão única (os pontos já vêm no sentido do
  trânsito) e quantas faixas tem, quando o OSM informa. A rede só junta duas mãos únicas se forem no mesmo sentido.
- **Pintura** feita de malha, não mais na textura do asfalto, seguindo o Código de Trânsito:
  - amarela no meio das ruas de mão dupla: dupla contínua nas avenidas, tracejada nas outras;
  - branca tracejada entre as faixas do mesmo sentido;
  - borda branca contínua nas avenidas e nas estradas;
  - rua de serviço, vila, rua estreita e rua de bairro de mão única ficam sem pintura;
  - a pintura para antes da boca na prova.
- **Estrada fora da cidade** (sem casa a ~40–80 m): sem calçada. No lugar dela, acostamento de asfalto (2,5 m nas
  avenidas e rodovias, 1,2 m nas outras) e a beira de grama. Os cruzamentos fora da cidade não têm calçada nas
  esquinas.
- **Pista dupla**: no OSM são duas vias de mão única lado a lado, em sentidos opostos. Cada pista acha a outra e põe
  guia e grama até a metade do vão, e as duas juntas fecham o canteiro. O canteiro não chega na calçada da prova e tem a
  ponta fechada antes do cruzamento.

### Chão cobrindo o asfalto das ruas (defeito achado nesta etapa, já existia)

Na rodovia perto do 6K, 240 m, havia buracos no asfalto: era o chão passando por cima dele, até 1,4 m. Causas:

1. Cada célula da grade do chão ficava com a altura da primeira rua que passava perto dela, e não da mais perto. Numa
   rua em rampa, a altura vinha de um ponto 10–15 m adiante.
2. Ruas vizinhas em alturas diferentes (marginal e rodovia, por exemplo) disputavam a mesma célula.
3. Cruzamentos eram carimbados depois das pontes e punham o chão acima do tabuleiro.
4. Rua curta junto da prova (a menos de 13 m) não era carimbada.

Correção:

- a rua mais perto manda;
- debaixo de duas ruas, o chão fica abaixo da mais baixa;
- debaixo do tabuleiro de uma ponte, o chão só pode baixar (0,6 m abaixo dele), e as pontes vêm por último;
- a rua é carimbada a partir de 8,4 m da prova (até 9 m o chão da prova é protegido à parte).

O inspetor ganhou o item `chao-sobre-rua-urbana`: a cada 100 m da prova, varre 100 × 240 m em volta e acusa o chão
mais de 8 cm acima do asfalto de uma rua urbana. Na versão antiga ele acusa os buracos (até 1,4 m).
