# Lições dos outros mapas e conferência de Ribeirão Preto

Guardião de qualidade, 24/12/2026. Só leitura no repositório; nada foi gerado, publicado nem aberto em navegador.

- `SLUG` = `circuito-de-corridas-pague-menos-4-etapa-ribeirao-preto-2027-2027-06-13`
- `G` = `scripts/inspecao/guardiao` (scripts de medida; rodam sem servidor, a partir da raiz: `node G/viadutos.mjs SLUG`, `node G/leito.mjs SLUG`, `node G/casas.mjs SLUG`, `python3 G/casas-rua.py`, `python3 G/area-malha.py malha.json`; os outros citados no texto foram medidas únicas de Ribeirão e não estão guardados)
- **MEDIDO** = saiu de conta em Python/Node sobre os arquivos. **LIDO** = está no código, nos docs ou no git. **SUPOSIÇÃO** = ainda precisa ser visto no jogo.
- Cada item termina com **CONFERIR** (comando + limite). Passou do limite, reprova.

## 0. Ficha de Ribeirão (medida)

| O quê | Valor | Fonte |
|---|---|---|
| Pontos do GPS | 89, a cada 64 m (mediana; 11 a 97 m) | `G/gps.py` |
| Comprimento | 5.030 m no GPS, **5.006 m na pista do jogo**, 5,05 km no Portal | `G/gps.py`, `G/jogo.mjs` |
| Altitude (GPS) | 534,9 a 544,1 m; sobe 9,4 m; rampa máxima 3,5% entre pontos, 1,6% no jogo | idem |
| Largada × chegada | 12 m uma da outra, mesmo sentido (2° de diferença) | `G/retorno.mjs` |
| Pino do Portal × largada do GPS | **1.275 m**; o pino nunca chega a menos de 933 m do percurso | `G/gps.py` |
| Ida × volta | nunca se cruzam nem se colam; 21 a 27 m entre eixos de ~1,04 a 2,40 km, ~51 m no resto (até 72 m) | `G/canal.py` |
| Córrego do Retiro Saudoso | **entre a ida e a volta em 189 de 189 amostras**; a 10–12 m do eixo no trecho estreito, ~25 m no resto | `G/canal.py` |
| Dobras falsas, pontos repetidos | **nenhum** | `G/gps.py` |

### Régua dos metros (use sempre a do jogo)
O briefing cita 2,15 / 2,37 / 4,29 km. Cada fonte usa uma régua; quem posicionar pelo número erra até ~50 m. **Posicione por lat/lon** (`pista.localizar` / `pista.passagensPerto`), nunca por metro copiado de tabela.

| Lugar | A prova passa | Metro do jogo |
|---|---|---|
| Viaduto Ayrton Senna | **POR BAIXO, duas vezes** | 1.062 (ida) e 2.342 (volta) |
| Av. Antônio Diederichsen (2 pontes) | **POR BAIXO, duas vezes** | 1.316 (ida) e 2.114 (volta) |
| Afluente, ponte da Av. Dr. Francisco Junqueira | por cima da água | 1.597 |
| Córrego no retorno norte | por cima da água, **fora da ponte do mapa (13 m)** | 1.708 |
| Galeria (tubo) | por cima, sem nada a desenhar | 3.994 |
| Dois cruzamentos com semáforo (pontes só sobre o canal) | **no mesmo nível** | 3.998 e 4.041 (volta); 4.408 e 4.446 (ida) |
| Córrego no retorno sul | por cima da água, na ponte (20 m) | 4.238 |

## Os que mais voltaram (ler antes de tudo)

1. **Chão, rua ou calçada por cima da pista** – Meia 10K/21K, Rústica, Mirim, Vikings, Interlagos, Americana, Campinas (item 2.1).
2. **Ponte/viaduto na altura errada** – Meia km 3,9, Campinas, Virada (3 vezes), Sorocaba (item 3.1).
3. **Ida e volta lado a lado com alturas diferentes** – Meia 10K/21K, Rústica, Vikings, Sorocaba, Virada (item 3.4).
4. **Coisa dentro do asfalto** (árvore, poste, banco, casa, cone) – Rústica, Meia, Mirim, Interlagos, Virada (item 2.4).
5. **Relevo do satélite inventando morro ou buraco** – Virada, Mirim, Interlagos, Meia (item 1.1).
6. **Surpresa que ninguém vê** – Campinas, Virada, Interlagos (item 5.1).
7. **Água enterrada ou acima da pista** – Mirim, Campinas (item 3.2).
8. **Placa demais ou com nome errado** – Virada, Campinas (item 6.1).

## 1. Dados e relevo

### 1.1 Ladeira falsa: o relevo mede telhado e copa
- **O jogador via:** avenida plana subindo e descendo; encosta atrás da esquina; reta dos boxes afundando 5 m.
- **Causa:** o relevo de 30 m enxerga o topo de tudo.
- **Onde:** Virada (`src/cidade/relevo.js`; ladeira >5% caiu de 12,7% para 0), Mirim (copa, `MATA=1`), Interlagos (`db02963`).
- **Vale para Ribeirão? SIM.** MEDIDO: a prova sobe 9 m no GPS, mas o leito que o jogo desenha sobe **27 m**, com rampa até **4,4%** e erro de até **1,9 m** contra o GPS. `MATA=1` já foi usado e não bastou.
- **Evitar:** usar `chaoSemPredios` (já existe, hoje só entra com a cidade nova, `mundoReal.js` linha 139). Com ele, MEDIDO: sobe 10 m, máximo 1,2%, erro 0,4 m. **Atenção:** ele muda a altura dos viadutos (item 3.1).
- **CONFERIR:** `node G/leito.mjs` → rampa >3% em 0% do percurso, máximo ≤ 2,5%, erro contra o GPS ≤ 0,6 m.

### 1.2 GPS com dobra, espeto ou troca de pista
- **Via:** boneco em zigue-zague; corredor preso indo e voltando (Sorocaba 42K, km 40,55).
- **Causa:** GPS ruim ou ajuste às ruas pegando a rua ao lado.
- **Onde:** Virada (14 dobras, `723f8ef`, `docs/percursos/virada/CURVAS.md`), Sorocaba (`docs/percursos/PUBLICACAO-CONTROLADA.md`).
- **Vale? POUCO.** MEDIDO: sem dobra, espeto nem cruzamento; mediana de 1,3 m da pista certa; giro somado 635° (360° são dos dois retornos). Só um desvio suave (+16°/−17°) no GPS 824–862 m, quando a prova passa para a pista de acesso até ~980 m.
- **Evitar:** o GPS não muda. Não ajustar às ruas (`?percurso=ajustado`): aqui só traria risco.
- **CONFERIR:** `python3 G/gps.py` → 0 cruzamentos; pares S >30° = 0.

### 1.3 Largada ou chegada no lugar errado
- **Via:** pórtico longe do lugar real; na Virada um recuo de 525 m foi feito (`16758a4`) e desfeito (`6141ab0`).
- **Vale? SIM, como aviso ao dono.** O pino do Portal (Av. Maurílio Biagi, 1331) fica a **1.275 m** da largada do GPS.
- **Evitar:** não mover GPS nem pino. O jogo segue o GPS. O dono decide se corrige o pino no Portal.
- **CONFERIR:** `python3 G/gps.py`, linha "pino-largada"; a resposta do dono por escrito antes de publicar.

### 1.4 Folha errada de dados
- **Via:** cor de outra cidade; relevo faltando (Americana).
- **Causa:** cena ou folha fixa no script.
- **Vale? NÃO, já conferido.** MEDIDO: cena `S2B_23KKS_20261020`, `relevo.bin` com 133.152 bytes = 292×228×2, cobertura sem célula zero, cor média [55, 66, 39] igual à de Americana e Campinas.
- **CONFERIR ao regenerar:** `cena` com `23KKS`; tamanho do `relevo.bin` = w×h×2; 0 células de cobertura com valor 0.

### 1.5 Prova sem quarteirões
- **Via:** avenida de cidade grande com vazio dos lados.
- **Causa:** a foto CBERS do INPE é bloqueada pela rede da sessão.
- **Onde:** Virada (`ff4d65c`), depois resolvida com a cidade própria.
- **ATUALIZADO 24/12: resolvido.** Agora são 25 áreas, 976 ruas e **2.502 casas**; a cor do telhado é estimada (sem a foto do INPE). Fica um defeito menor: 98 casas (3,9%) têm mais de 10 m² em cima do asfalto de rua (sem contar via de serviço), contra 0,9 a 1,2% em Campinas, Americana e Indaiatuba (`python3 G/casas-rua.py`); só 8 estão a menos de 60 m da prova.
- **Vale? SIM, já aconteceu.** Na 1ª geração o arquivo saiu com 980 ruas e **0 casas, 0 quadrados** (Americana 11.101 casas, Campinas 4.073). Sobram as casinhas do satélite, que só entram a 32 m ou mais do eixo, e 50 prédios do OSM a menos de 60 m.
- **Evitar:** liberar `data.inpe.br` nas configurações de rede **ou** construir a frente da avenida por código. Decidir antes de gerar a malha: a calçada depende de haver casa perto.
- **CONFERIR:** `python3 G/urbano.py` → casas > 0, ou plano da frente aprovado; nenhum vazio > 60 m seguidos sem prédio a 12–40 m do lado direito, fora mata e parque.

### 1.6 Polígono malformado
- **Via:** lagoa em cunhas (Taquaral, Campinas): relação do OSM lida em pedaços soltos.
- **Vale? QUASE NÃO.** MEDIDO: nenhum polígono aberto ou inválido a até 400 m. Só o "Villas do Parque" tem 4 contornos (4 prédios).
- **CONFERIR:** `python3 G/lugares.py` → "abertos 0" e "válido=True" em tudo.

### 1.7 Refazer em cascata
- **Causa:** mudou um arquivo e os outros ficaram velhos.
- **Evitar:** ordem fixa: percurso → osm → mundo → urbano → eixo → malha. Mudou um, refaz os de baixo.
- **CONFERIR:** datas dos arquivos nessa ordem; `primeiro ponto do eixo` = primeiro ponto do GPS (≤ 1 m).

## 2. Ruas e malha

### 2.1 Chão, rua ou calçada por cima da pista
- **Via:** dentes de grama, faixa cinza, asfalto cortado.
- **Causa:** chão, travessa e reconstrução com alturas próprias.
- **Vale? SIM**, com risco maior nos dois retornos e no trecho estreito.
- **Evitar:** malha única por distância (`malha.py`); nunca peça solta de rua.
- **CONFERIR:** `node scripts/inspecao/inspetor.mjs --prova SLUG --dist 5K --json saida.json --fotos pasta` → 0 em `chao-sobre-pista`, `urbano-sobre-pista`, `boca-solta`, `rua-no-muro`, `pista-debaixo-dagua`, `casa-sobre-pista`. **Ver antes o item 3.1: o inspetor acusa viaduto legítimo.**

### 2.2 Frestas e asfalto sobre asfalto
- **Via:** risco verde entre rua e calçada; brilho de duas camadas.
- **Onde:** `docs/auditoria-ruas/RELATORIO.md`, `MALHA-*.md`.
- **Vale? SIM.** Não existe `malha-5K.json` ainda: sem ela o jogo usa as ruas antigas, com emendas.
- **CONFERIR (até 200 m, `--vista 200`):** asfalto sobreposto 0 e calçada sobre asfalto 0 fora de viaduto; frestas ≤ 191 e ≤ 17 m² (nível de Campinas 5K).

### 2.3 Rua paralela colada na prova
- **Via:** rodovia tombando 1,1 m (Rústica); rua interna dentro da calçada (Interlagos).
- **Vale? SIM, forte.** MEDIDO: em **~430 m** há rua paralela com eixo a 3–10,4 m do eixo da prova. 225 m são da **marginal "Avenida Maurílio Biagi" (residencial)**, à direita na volta: 11–14 m do eixo entre 2,5 e 3,4 km e **5–8 m perto de 4,1 km**, ou seja, dentro da calçada da prova (7,4 m).
- **Segundo efeito, MEDIDO:** a marginal tem o mesmo nome, então `pistasDuplas` acha que ela é a outra pista da avenida (2.495–3.430 e 4.060–4.145 m, lado direito). O canteiro verdadeiro, com o córrego, está à **esquerda**.
- **Evitar:** na faixa da prova, a marginal entra como parte da mesma superfície; ignorar gêmea com mesmo sentido de trânsito.
- **CONFERIR:** `node G/jogo.mjs`, linhas "dupla" → nenhuma com lado 1; inspetor `urbano-rente-calcada` = 0.

### 2.4 Coisa dentro do asfalto
- **Via:** casa no meio da pista (Rústica 2,40 km, `17ba3e0`), árvore (Rústica 6,1 km; Interlagos 28), poste (24) e banco (11) na malha.
- **Causa:** o filtro olhava só o centro ou a frente do objeto.
- **Vale? SIM.** ATUALIZADO 24/12, com a regra do próprio jogo (`node G/casas.mjs`): a menos de 80 m da prova ficam 266 casas, **9 somem** porque a frente cai a menos de 8 m (metros 1.163, 1.299, 1.846, 1.986, 2.047, 2.216, 2.269, 2.399 e 3.467) e 1 é afastada (3.236). Nenhuma fica na pista; o preço é um lote vazio em cada ponto; prédios do OSM mais perto: 8,2 m (2.172 m do GPS), 8,4 a 8,7 m (1.170 a 1.192 m). **5 prédios ficam a menos de 11 m**: fachada, toldo ou letreiro novo invade a calçada.
- **Evitar:** testar o contorno inteiro; nada fixo a menos de 7,9 m do eixo.
- **CONFERIR:** `python3 G/urbano.py` → "casas invadindo" = 0; `SLUG=... node docs/auditoria-ruas/ferramentas/corrida-objetos.mjs objetos.json 'urbano=1' 5K 300` → 0 objeto a < 7,6 m.

### 2.5 Depois da chegada e antes da largada
- **Via:** a rua reta de 80 m atravessa quarteirão (Meia 6K, Virada); fita da largada por cima do fim (Interlagos).
- **Vale? SIM.** A chegada fica **12 m atrás da largada**, no mesmo sentido. Os 30 m de rua atrás da largada caem em cima dos últimos metros, e os dois pórticos ficam quase colados.
- **CONFERIR:** foto em 0, 20, 4.960 e 5.000 m: um asfalto só, pórticos sem se atravessar, pelotão sem gente dentro de estrutura.

### 2.6 Quina com cones, faixa e dois tons
- **Via:** cone, fiscal ou linha azul atravessando a pista (Virada, `cruzamentosLimpos`).
- **Vale? SIM**, nos dois retornos. MEDIDO: 17 dos 20 semáforos do OSM caem a menos de 3 m do eixo (é o nó do cruzamento, não o poste).
- **CONFERIR:** nenhum poste de semáforo a menos de 7,9 m do eixo; fotos em 1.690–1.730 e 4.190–4.280 m do jogo.

### 2.7 Estacionamento virando rua e rua que acaba no nada
- **Vale? SIM.** MEDIDO: 231 vias de serviço na camada urbana, 16 corredores de estacionamento a menos de 60 m do eixo, 51 pontas soltas a menos de 250 m. ATUALIZADO 24/12: com `SEM_PATIO=1`, **0 estacionamento e 0 garagem** viram rua; ficam 53 pontas soltas a menos de 250 m, 15 delas a menos de 60 m (metros da prova 911, 916, 1.152, 1.366, 1.515, 1.791, 2.199, 2.407, 2.454, 2.523, 2.765, 3.164, 3.631, 4.260 e 4.370).
- **Evitar:** tirar `parking_aisle` e `driveway` na geração.
- **CONFERIR:** `python3 G/lugares.py`, linha "vias especiais"; na camada pronta, 0 `parking_aisle` a < 60 m.

### 2.8 Calçada que some da malha (NOVO, achado em Ribeirão)
- **Via:** buraco no lugar de quase toda calçada, sem erro nenhum na geração.
- **Causa:** `S0.difference(canal)` em `scripts/urbano/malha.py` devolveu uma `GeometryCollection` (515 polígonos e 3 linhas soltas). O `.boundary` desse tipo é vazio, e `particao()` perde o contorno da calçada.
- **Vale? Aconteceu no commit `fce8b32`; consertado na cópia de trabalho (malha das 17:52).** MEDIDO: antes, 171.144 m² declarados e **11.730 m² desenhados (sumia 93%)**; agora 152.066 = 152.066 m².
- **Outra prova com o mesmo defeito, já publicada:** Interlagos (4K, 8K e 12K) está sem **1.375 m² de grama** (11.138 no ar, 12.513 com a `malha.py` nova). Regerar Interlagos muda a prova publicada: só com ordem do dono. As outras 11 malhas publicadas saem iguais, byte a byte, com a `malha.py` nova.
- **Evitar:** depois de cada `difference`, ficar só com `Polygon`/`MultiPolygon`. PROVADO na cópia: a calçada volta a 171.144 = 171.144 m². A `malha.py` agora tem trava: para com erro se a área dos triângulos fugir mais de 2% (ou 5 m²).
- **CONFERIR:** `python3 G/area-malha.py public/urbano/SLUG/malha-5K.json` contra o `m2` que a `malha.py` imprime.

## 3. Pista dupla, córrego no canteiro e viaduto

### 3.1 Ponte e viaduto na altura errada
- **Via:** rua atravessando a pista onde devia passar por cima (Meia km 3,9); parede (Minhocão, Virada 3,70 km); viaduto falso (Sorocaba, R. Ubirajara); Campinas com 490 m² pendentes.
- **Causa:** o mapa só marca o vão; a rampa é rua comum. A altura sai do relevo.
- **Vale? É O MAIOR RISCO.** O código dos elevados (`elevados`, `viaduto.js`) é para a prova **em cima** da ponte. Aqui ela passa **embaixo, 4 vezes**. ATUALIZADO 24/12: `src/ribeirao.js` já desenha os 2 viadutos, sem cruzamento no chão. Medido (`node G/viadutos.mjs --pontos`): Ayrton Senna vão 5,65 m, rampa 1,7%, 6 apoios; Diederichsen vão 5,65 m, 5 apoios, **rampa 12,7%** (no commit `fce8b32` ela ficava sem nenhum apoio, 174 m no ar: nenhum par de colunas a ±4,6 m cabia fora das ruas de baixo; consertado com outros desenhos de apoio). O que segue é a medida de antes do conserto:
  - `viadutosDoPercurso` e `elevadosSobreRuas` devolvem **vazio**;
  - `encontrarTravessas` trata Ayrton Senna e Diederichsen como **cruzamento no chão**: abre boca de rua e põe placa;
  - altura livre se o tabuleiro for reto entre as pontas: Ayrton Senna **9,6 m** com o relevo atual e **6,7 m** com o corrigido; Diederichsen **3,9 m** e **2,5 m**. **2,5 m é altura da cabeça: proibido.**
- **Câmera (LIDO):** `ajustarCameraViaduto` só conhece os tabuleiros da própria pista. Num tabuleiro da camada urbana a câmera, 4,3 m acima, entra no concreto.
- **Inspetor (LIDO, `inspetor.mjs` linhas 151–156):** o raio desce de 30 m e lê só o primeiro objeto. Um viaduto correto será acusado como `urbano-sobre-pista` **e esconde defeito real embaixo dele**.
- **Evitar:** lista explícita das 4 passagens por baixo, com altura fixa: fundo da viga ≥ 5,5 m (mesmo gabarito de `viaduto.js`), pilar ≥ 7,9 m do eixo e fora do canal; tirar as 4 da lista de travessas e placas; registrar os tabuleiros na câmera; ensinar ao inspetor a regra "vão livre".
- **CONFERIR:** `node G/jogo.mjs` → sem travessa a 1.062, 1.313, 2.123 e 2.342; `node G/leito.mjs` → vão ≥ 5,5 m; fotos 60, 30 e 0 m antes de cada um, e uma embaixo; inspetor com item novo (vão < 5,5 m reprova; raio a partir de 4 m para ver o chão).

### 3.2 Córrego sumindo no canteiro
- **Via:** água enterrada (Mirim, 2,4 m debaixo do chão); lagoa de Campinas que ninguém via.
- **Causa (LIDO):** o chão é nivelado até 38 m do eixo; a malha enche de grama todo vão de até 24 m entre pistas; o córrego é uma fita de 2,2 m rente ao chão, sem canal.
- **Vale? SIM, e não há precedente.** MEDIDO: **98% do córrego está a menos de 38 m do eixo** e o vão de até 24 m cobre o trecho estreito. Sem obra nova, o córrego vira fita azul na grama ou some.
- `beiraDagua` não resolve: depende de água no WorldCover, que tem só 0,2% aqui.
- **Evitar:** canal próprio seguindo a linha do OSM (way 823997679), talude ou parede, fundo e água abaixo da pista, recortado do canteiro da malha. No trecho estreito sobram ~13 m entre os asfaltos: canal estreito, com defensa. **Não achei a largura nem a profundidade reais: não inventar medida "real".**
- **CONFERIR:** `python3 G/canal.py`; em 20 pontos: água 1,5 a 3,5 m abaixo da pista; beira do canal ≥ 7,9 m do eixo; água visível ≥ 0,3% da tela livre em ≥ 60% do percurso.

### 3.3 Prova passando por cima da água sem ponte
- **Via (SUPOSIÇÃO):** com o canal aberto, asfalto flutuando no ar.
- **Vale? SIM, em 3 pontos:** 1.597, 1.708 e 4.238 m do jogo. O pior é **1.708**: o GPS corta o retorno 13 m antes da ponte dos carros, por cima de uma passarela (way 974421680). Não há ponte de rua embaixo do corredor.
- **Evitar:** tabuleiro próprio, da largura da pista com calçada, nos três; guarda-corpo ≤ 1,1 m, fora da pista.
- **CONFERIR:** `chao-sobre-pista` = 0 e `pista-debaixo-dagua` = 0; foto lateral dos três.

### 3.4 Ida e volta lado a lado
- **Via:** degrau ou serrote no canteiro (10K 2,5–2,85 km; Virada 10,95 km com 57%); uma pista cobrindo a outra.
- **Vale? MÉDIO.** MEDIDO: a diferença entre as pernas é de até 0,7 m no GPS e 0,75 m no leito desenhado (0,19 m com o relevo corrigido). Não há colagem (0 amostras) nem S no canteiro.
- **Evitar:** manter `passadasNivel: 6`; com canal no meio, cada margem desce para a água, sem ligar as pistas por rampa.
- **CONFERIR:** `node G/leito.mjs` → pernas a <30 m com diferença ≤ 0,3 m; `node G/jogo.mjs` → "coladas 0".

### 3.5 Ponte "de nível" virando muro
- **Via:** parede verde (Virada 5,9–6,4 km: rua ao lado marcada como ponte).
- **Vale? SIM.** MEDIDO: nos ways 1416873981 e 1416873983, a ponte entra **19 a 20 m na faixa da prova**, no mesmo nível (diferença de −0,2 a +0,5 m), com semáforo. Outras 6 pontes curtas (15 a 24 m) ficam só no canteiro.
- **Evitar:** cortar a ponte na beira do canal; o resto é rua comum na malha.
- **CONFERIR:** `python3 G/chaves.py` → "dentro da faixa" = 0 m para ponte de nível; inspetor `asfalto-sobreposto` = 0 em 3.980–4.060 e 4.390–4.460 m.

### 3.6 Retorno fechado
- **Via:** boneco saindo da pista e tomando penalidade (Americana, Vikings, Rústica 10K, Meia 21K).
- **Vale? SIM.** MEDIDO: norte 180° com raio de **10 m** (1.700 m); sul 181° com raio de 15 m (4.260 m), em duas viradas. O sul sozinho não passa do limite de curva automática (1,26 rad contra 1,75); quem o pega é a soma (163°). `retornoGuiado: true` já está na entrada nova: manter.
- **CONFERIR:** robô a 4:00/km, 5 corridas → 0 penalidade; nenhum obstáculo de 70 m antes a 40 m depois.

## 4. Prédios e arquitetura

### 4.1 Prédio cego, genérico ou pendurado
- **Via:** caixa colorida sem janela; loja pendurada na ladeira (Virada).
- **Vale? SIM.** 109 prédios no OSM; só 44 dos 120 a menos de 150 m têm altura.
- **CONFERIR:** 0 prédio sem janela a < 60 m; base ≤ 0,3 m do chão nos 4 cantos; altura estimada anotada como estimada.

### 4.2 Monumento no lugar ou tamanho errado
- **Via:** Theatro a 5,9 m do eixo, em cima da calçada; praça 17,6 m acima do chão (Pacaembu); MASP sozinho no gramado.
- **Vale? SIM.** O estádio Santa Cruz está a **225 m**: não vai aparecer grande da pista.
- **CONFERIR:** monumento ≥ 9,5 m do eixo; medida com fonte ou "estimada"; foto a 80, 40 e 0 m.

### 4.3 Marca escondida em modelo ou textura
- **Vale? SIM, muito:** a avenida tem concessionárias, lanchonetes e lojas com nome no mapa; o estádio só aparece com nome de patrocinador.
- **CONFERIR:** `grep -riE "havan|shell|citro|kia|harley|mcdonald|savegnago|subway|eurobike|nicnet|coc\b" public/osm/SLUG.json public/urbano/SLUG src/ribeirao*` → 0; olhar cada textura.

## 5. Marcos e surpresas

### 5.1 Surpresa que ninguém vê
- **Via:** a lagoa de Campinas nunca entrava na câmera; Theatro de costas; surpresa atrás da torcida, de árvore ou de placa.
- **Vale? SIM.** O lado esquerdo é o do canal nos dois sentidos: bom para surpresa, desde que o item 3.2 exista.
- **CONFERIR:** `node scripts/teste/medir-surpresas.mjs` adaptado → ≥ 0,3% da tela livre por ≥ 40 m; entre 9,5 e 28 m do eixo; sem torcida, árvore nem placa nos 70–150 m antes.

### 5.2 Surpresas umas nas outras ou dentro de casa
- **CONFERIR:** `node scripts/checar-sobreposicao.mjs --falhar` → 0; faixa de cada surpresa em `bloqueado` e `evitar`.

### 5.3 Altura da cabeça, som e aprovação
- Nada baixo sobre a pista; o que voa, ≥ 9 m, **e aqui também fora dos 4 viadutos**. Som com pico ≤ 0,65.
- **Nada é construído antes de o dono aprovar a lista** (briefing). Sem aprovação escrita, reprovo a etapa.

## 6. Placas e tela

### 6.1 Placa demais, errada ou com marca
- **Via:** 206 placas na Virada, reduzidas a 8 (`4e55f0c`); teatro com nome de patrocinador; pílula tampando a pista (`65532b0`).
- **Vale? SIM.** MEDIDO: hoje sairiam **23 placas**. Erradas: "Shop COC" (marca), "Prefeitura Municipal da COClândia" e "Teatro de Arena Família Cury" (minicidade de escola, não são os lugares reais), e "Viaduto Ayrton Senna" duas vezes como rua que cruza.
- **Evitar:** tirar esses 3 pontos; ponto turístico só com lugar real a ≤ 60 m. Não confundir com o Theatro Pedro II, que não está no percurso.
- **CONFERIR:** `node G/jogo.mjs`, "placas" → ≤ 8 de ponto/rua principal, 0 marca, 0 COClândia, 0 placa de viaduto como cruzamento.

### 6.2 Nome da prova
- `nome` e `curto` novos em `src/main.js` estão certos ("Corrida de Ribeirão Preto"). `dados.json` ainda guarda o nome com patrocinador; **conferir** que não aparece na tela.

## 7. Desempenho no celular

### 7.1 Travar em 22–25 fps
- **Causa:** processador, por objetos demais (~3 mil na Virada); na baixa, pouco é desligado.
- **Vale? SIM:** canal nos 5 km, 4 tabuleiros e frente de avenida são tudo novo.
- **Limites (qualidade baixa):** ≤ 728 desenhos e ≤ 729.788 triângulos na cena (`docs/graficos/theatro.md`), meta de 500 mil; surpresas ≤ +25 desenhos e ≤ +40 mil triângulos; malha ≤ 1 MB compactada; textura ≤ 10 MB.
- **CONFERIR:** `__dbg.orcamento()` em 0, 1.060, 1.320, 1.700, 2.340, 3.140 e 4.240 m; `?fps=1` num celular de verdade (o emulador não vale).

### 7.1b Medir a qualidade errada
- **Causa:** no código, qualidade **0 é a alta** e 2 é a baixa. Medir com `qualidade(0)` dá ~1,1 milhão de triângulos e parece estourar o limite.
- **Via:** `__dbg.qualidade(2)` e `mapmove-qualidade` = 2 antes de contar; esperar 45 quadros de 0,1 s depois de pular de metro.

### 7.1c Animal ou boneco feito de blocos quando já existe o 3D
- **Causa:** a capivara do relógio de Ribeirão foi feita de peças de código para poupar peso, e o jogo já tinha uma 3D bonita. O dono reprovou.
- **Via:** olhar `public/modelos/` antes de desenhar por código; se o arquivo pesar, `scripts/modelos/otimiza.mjs` reduz sem mudar a aparência.

### 7.1d Segredo que ninguém vê
- **Causa:** a 3:00/km o mundo passa a 33 m por segundo e, em pé, o que está a 9 m do eixo sai da tela a ~24 m. Boneco parado de 3 m fica menos de 1 s visível.
- **Via:** acompanhar o corredor por alguns segundos (`adianteNaBeira`) ou ser alto, contra o céu. Medir a tela livre antes de aceitar.

### 7.2 Memória que não volta
- **Via:** InstancedMesh e textura sem `dispose` ao trocar de prova.
- **CONFERIR:** abrir Ribeirão, voltar, abrir a Meia, 3 vezes: `renderer.info.memory` não cresce.

## 8. Publicação

### 8.1 Teste quebrado (já aconteceu)
- ATUALIZADO 24/12: consertado do jeito certo, **461 passam, 0 falhas**. Antes: 456 passavam e 1 falhava: `test/cidade.test.js:27` exige um único `foraDoDesafio: true` em `src/main.js`, e a entrada nova de Ribeirão criou o segundo. A versão gravada no git tem 1.
- **Evitar:** atualizar o teste para dizer quais provas ficam fora (Virada e Ribeirão), não apagar a conferência.
- **CONFERIR:** `npm test` → 0 falhas; `npm run build` ok.

### 8.2 Outras provas mudando junto
- **CONFERIR:** inspetor das outras provas antes e depois, com o mesmo resultado; tudo de Ribeirão atrás de `ribeirao: true`.

### 8.3 Publicar sem querer ou sem internet
- `push` na `main` publica sozinho. As pastas `osm`, `mundo` e `urbano` já ficam guardadas para jogar sem internet; uma pasta nova precisa entrar na lista do `vite.config.js`.
- **CONFERIR:** abrir a prova, desligar a rede, recarregar e correr até o fim. Publicar só com a ordem do dono.

### 8.4 Comentário e licença
- Comentário no meio da linha quebrou o nome das distâncias em Sorocaba (`3831bdb`).
- **CONFERIR:** a tela mostra "5K"; toda foto ou modelo novo com licença anotada em `docs/graficos/cidade-licencas.md`.

## 9. O que não conferi

- Nada foi visto no jogo rodando: inspetor, robô, fotos e fps ficam para as próximas etapas.
- As alturas dos viadutos são conta minha (reta entre as pontas do vão no relevo), não medida de campo. Não achei a altura real de nenhum dos dois.
- Não achei a largura nem a profundidade reais do canal.
- Li só por cima: `openbuildings.py`, `exportar.py`, `docs/percursos/etapa2` a `etapa4`, `docs/PASSAGEM-*.md` e os dois docs iniciais do piloto de São Paulo.
- Não abri navegador nem servidor: o canal, os viadutos e as casas foram medidos nos dados e no código, não vistos na tela.

## 10. Portões

Na ordem. Reprovou num, conserta antes de ir para o próximo. `G` = pasta `guardiao/`; `SLUG` = o da prova. Coluna "Hoje": cópia de trabalho de 24/12, 18h UTC (depois do commit `fce8b32`).

| # | O que conferir | Comando | Limite | Hoje |
|---|---|---|---|---|
| 1 | Testes do jogo | `npm test` | 0 falhas | passa (461) |
| 2 | Percurso igual ao GPS | `python3 G/eixo.py` | eixo a ≤ 3,5 m do GPS; 5.006 m ± 10 | passa (3,23 m; 5.011 m) |
| 3 | Relevo do leito | `node G/leito.mjs`, linha "com chaoSemPredios" | rampa máx ≤ 2,5%; erro ≤ 0,6 m | passa (1,2%; 0,4 m) |
| 4 | Malha inteira | `python3 G/area-malha.py public/urbano/SLUG/malha-5K.json` | área desenhada = `m2` que a geração imprime, ± 1%, em toda superfície | passa |
| 5 | Viadutos | `node G/viadutos.mjs` | vão ≥ 5,5 m; vão entre apoios ≤ 45 m; pilar ≥ 7,9 m do eixo e fora do asfalto; rampa ≤ 8% | passa (rampa 4,1% depois de alongar 45 m) |
| 6 | Canal | `python3 G/obras.py` | 0 m² na faixa da prova e no asfalto; beira ≥ 8,3 m do eixo | passa (0; 8,39 m) |
| 7 | Casas e ruas | `node G/casas.mjs`; `python3 G/casas-rua.py`; `python3 G/eixo.py` | 0 casa na pista; ≤ 2% com > 10 m² no asfalto (sem `service`); 0 estacionamento | passa (0,0% sem `service`) |
| 8 | Cenário no jogo | `node scripts/inspecao/inspetor.mjs --prova SLUG --urbano --fotos <pasta>` | 0 defeito de chão, rua, vão, pilar e canal; olhar as pontes de nível em 1.596, 4.245, 4.425 e 4.465 m | passa; pontes olhadas |
| 9 | Placas e marcas | `node G/jogo.mjs`, "placas" (nomes diferentes) | ≤ 8 nomes; 0 marca; 0 viaduto como cruzamento | passa (a Diederichsen saiu: `POR_CIMA` em `src/ribeirao.js`) |
| 10 | Surpresas da cidade | lista `EASTER-EGGS.md` | aprovada pelo dono antes de construir; 0 marca, 0 rosto real | 5 aprovadas e publicadas |
| 11 | Corrida e celular | robô, 5 corridas; `?fps=1` em celular de verdade | 0 penalidade por cenário; ≤ 728 desenhos e ≤ 729.788 triângulos; fps ≥ 22 | 0 penalidade do robô a 5:00 e a 4:00/km; pior ponto 471 desenhos e 674 mil triângulos; falta o celular |
| 12 | Outras provas e publicação | regerar as malhas publicadas numa cópia e comparar; inspetor das outras; `npm run build` | arquivos publicados idênticos; build ok; ordem do dono para a `main` | 11 de 14 iguais; Interlagos muda se for regerada |

## 11. Lições novas, da construção de Ribeirão (24/12/2026)

- **Avenida que passa por cima não ganha placa de rua** na prova (`POR_CIMA` em `src/ribeirao.js`).
- **Rampa de viaduto:** medir com `viadutos.mjs` antes da malha; se passar de 8%, alongar com `VIADUTOS=…:45:45` em `percurso.py`.
- **Casa sobre asfalto:** `LIMPA_PISTA=1` tira as que têm mais de 10 m² sobre rua (98 em Ribeirão).
- **Lago que não existe:** o WorldCover é de 2021. Rodar `scripts/urbano/agua-seca.py SLUG --ver` e conferir com o satélite.
- **Desenhos por quadro:** cones, fiscais e faixa de cada esquina têm de estar num grupo só (`esquinaJunta` em `src/main.js`); sem isso o pior
  ponto tinha 990 desenhos, com isso 418.
- **Opção de prova tem de chegar em `prova`:** `ribeirao: true` na ficha não valia nada até entrar no objeto montado em `src/main.js`.
- **Torcida é mais funda que a grade:** as pessoas ficam até 3,4 m atrás dela. Perto de água, vala ou viaduto, conferir onde elas pisam.
- **Boca de rua:** a calçada da prova abre mais do que a rua cobre; pavimentar a abertura (já feito na Virada e em Ribeirão).
- **Olhar de lado e de cima, não só da câmera do corredor:** o inspetor deu zero com 64 trechos de gente na água. Foto em 6 pontos por prova.
- **O céu livre é estreito:** na tela em pé o painel cobre os 20% de cima e o horizonte fica a 35%. O que voa a 12 m só aparece a uns 64 m ou
  mais à frente; mais perto fica atrás do painel. Conferir com foto da câmera do jogo em 412 × 839 e 360 × 640.

## 12. Lições da correção da Run for Girls (25/12/2026)

- **Penalidade do robô não é nota de rodapé.** A prova foi ao ar com "uma penalidade em cada distância (retorno da avenida)" escrita no documento.
  O jogador caiu no mesmo lugar no primeiro dia. Penalidade do robô no traçado = corrigir antes de publicar.
- **Prova com meia-volta precisa de `retornoGuiado`**; se o GPS vai e volta na mesma linha, também de `curvasSeguras`. Provar com o robô a 3:00,
  4:00, 5:00 e 6:00/km, com 0,25 s de reação, em todas as distâncias.
- **Malha de ruas + avenida dupla:** não desenhar `pistasDuplas` por cima. Se tirar o desenho, manter a lista: ela é que impede a torcida de ficar na outra pista.
- **Opções de chão das provas novas:** começar sempre com `curvasFechadas`, `encostasSuaves`, `passadasNivel: 6`, `buscaLarga` e `cruzamentosLimpos`.
- **`boca-solta` do inspetor pode ser cone dentro da pista**: olhar a foto antes de tratar como rua torta.
- **Material novo com `onBeforeCompile` igual ao de outro:** dar `customProgramCacheKey`, senão o three usa o programa do outro e a mudança não aparece.
- **O inspetor imprime só os 8 piores trechos de cada tipo**: para comparar antes e depois, usar os totais ou `--json`.

## 13. Ida e volta pela mesma rua: separar as mãos (25/12/2026, Run for Girls)

- **O GPS que vai e volta na mesma linha não serve cru para o jogo**: a meia-volta tem raio 0, os dois sentidos se cruzam de frente e o corredor não sabe
  de que lado correr. Pedido do dono: "se vai fazer uma volta na mesma rua, tinha que dividir a rua". Quem faz isso é
  `node scripts/percurso/separar-ida-volta.mjs <slug>`: cada mão vai para a sua pista do OpenStreetMap (ou metade da rua, com 10,5 m entre os eixos), a
  volta sempre à esquerda de quem vai, a meia-volta vira um arco de ~5 m de raio e a ponta estica ou encolhe para a distância total ficar a mesma.
- **O original não se perde**: `dados/percursos/<slug>.json` guarda o GPS do Portal; o script reescreve `public/locais` e a cópia do percurso em `public/mundo`
  (sem ela o Mundo Real recusa a prova).
- **Depois de separar, refazer tudo que depende do eixo**: `scripts/urbano/eixos`, as três malhas (`malha.py`), o lado e o afastamento das surpresas
  (`livre-ao-lado.mjs` acusa a outra mão da prova) e o inspetor.
- **Rotatória no meio da avenida**: se a volta contorna pela direita da ida, as duas se cruzariam na entrada e na saída; o script troca os lados (`trocarIlhas`).
- **Cor da inclinação com as mãos lado a lado**: uma sobe (vinho) e a outra desce (azul), e parece asfalto trocado. `maosSeparadas` desliga a cor; o painel continua avisando.
- **Rio ao lado da avenida**: o Mundo Real desenhava cada mancha de água num nível só (a mediana de quilômetros de rio), e o Piracicaba ficava até 4 m
  acima da mão que passou a correr na margem. `rioEmDesnivel: true` na linha da prova faz o rio acompanhar o relevo (média de ±120 m) e ficar 2 m abaixo da
  rua perto dela. **CONFERIR:** `pista-debaixo-dagua` = 0 e `agua-no-canteiro` = 0.
- **Inspetor sem `--urbano`**: essa opção liga as ruas antigas, sem a malha (`?malha=0`), e acusa dezenas de sobreposições que ninguém vê no jogo. O modo
  publicado é o sem opção nenhuma; no JSON, `malha` não pode ser `null`.
- **Teste que chama a função com o argumento errado passa sempre**: o de "nenhuma outra passagem na faixa" dava x/z a quem espera latitude e longitude. Ver o teste falhar uma vez antes de confiar.
