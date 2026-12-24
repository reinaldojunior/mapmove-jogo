# Easter eggs de Ribeirão Preto — proposta para o dono aprovar um por um

**Situação (24/12/2026):** os cinco primeiros (1 a 5) foram aprovados e estão prontos na branch de teste, sem publicar. As ideias 6 a 10
não foram aprovadas nem construídas. Gasto no Higgsfield: 88,5 créditos (`docs/personagens/segredos-ribeirao/`).

Os nº 2 a 5 ficam em `src/segredosRibeirao.js` (testes em `test/segredosRibeirao.test.js`). Medido em 412 × 839, no meio da pista:

| Segredo | Tempo com 0,3% ou mais da tela livre, a 3:00/km | A 5:00/km | Peso na qualidade baixa |
|---|---|---|---|
| 2. Curupira | 5 s | 4,5 s | +5,3 mil triângulos, 2 desenhos |
| 3. Cano | 2 s | 3,5 s | +6,9 mil, 4 desenhos (com os respingos) |
| 4. Relógio e capivara | 2,5 s | 4,5 s | +11,4 mil, 7 desenhos |
| 5. Pantera e Leão | 4 s | 4 s | +18 mil, 4 desenhos |

Pior ponto da prova na baixa com tudo ligado: 584 mil triângulos e 457 desenhos (limites: 729.788 e 728).

## 1. O que decidiu o lugar de cada um

- **Metro** = metro do GPS (total 5.051). O `s` do jogo pode dar um pouco diferente (em Americana ficou ~2% menor): usar a
  **coordenada**, como em `src/americana.js`, e não o metro.
- **O lado bom é o esquerdo, na prova inteira.** Pelo OpenStreetMap, o canteiro central com o córrego do Retiro Saudoso fica
  sempre à esquerda, na ida e na volta. Em Campinas o lado direito foi o problema (minimapa e HUD por cima). Só uma ideia
  fica à direita (a 6, porque é um lugar real).
- **Espaço livre no canteiro** (medido no mapa, a partir do eixo da pista; a calçada do jogo acaba em 7,6 m):

| Trecho | Livre à esquerda |
|---|---|
| 0–800 m (Maurílio Biagi, ida) | 8,5 a ~20 m (córrego a 22–27 m) |
| 1.100–2.350 m (Francisco Junqueira) | estreito: 8,5 a ~10 m (córrego a 10–15 m) |
| 2.500–4.200 m (Maurílio Biagi, volta) | 8,5 a ~11 m, ciclovia a 11–19 m, de novo grama até o córrego (22–31 m) |
| 4.450–5.050 m (reta final) | 8,5 a ~20 m |

- **A pista do outro lado do canteiro é a própria prova na volta.** Nada pode andar nem ficar nela.
- **Tempo na tela** (o mundo anda 6× mais rápido; tela em pé com ~32° de largura, medida em Campinas). Objeto parado a 9,5 m
  do eixo, visto de 150 m até sair pela borda (33 m): **3,5 s a 3:00/km, 5,8 s a 5:00/km, 8,2 s a 7:00/km**. Por isso:
  objeto parado precisa ter uns 3 m e ser entendido em 2 s; os melhores **andam junto com o corredor**, e aí o tempo é igual
  em qualquer ritmo.
- **Fatos**: as páginas foram conferidas pelo resumo da busca (o acesso direto a sites está fechado nesta sessão). Antes de
  escrever um fato na tela, abrir a página citada.

## 2. Regras iguais para todos

1. Descobre-se **olhando**. Sem botão, sem parar, sem placa e **sem aviso antes**. Só depois de passar aparece uma linha curta
   no aviso que já existe (`aviso()`, 1,5 s), como prêmio de quem viu. No máximo 5 na prova.
2. Fora da pista e da calçada (além de 8,5 m do eixo); o que voa fica a 12 m ou mais de altura. Nada é obstáculo nem dá ponto,
   XP ou vantagem. Coleção de descobertas fica para outra fase (sem Supabase).
3. Tirar a grade da torcida só na frente do segredo (como `semTorcida` de Campinas), senão ela esconde o que é baixo.
4. Sem marca, escudo, patrocinador ou nome de escola; sem rosto de pessoa real; sem bebida alcoólica.
5. Carrega por proximidade, funciona sem internet, só nesta prova (flag própria).
6. **Só é aceito com foto da câmera do jogo** e medição (`scripts/teste/medir-surpresas.mjs`): ≥ 0,3% da tela livre por ≥ 2 s a
   3:00/km (≈ 67 m), sem o HUD por cima.

Pesos abaixo são **estimativa**; o já medido é: as surpresas de Campinas ficaram em até +9 desenhos e +23 mil triângulos no pior trecho.

## 3. As 10 ideias

### ⭐ 1. O aviãozinho do menino da fazenda — PILOTO
- **Vê:** um aviãozinho antigo de bambu e pano alcança o corredor pela esquerda, voa junto por uns segundos e sobe até sumir.
- **Cidade:** Santos Dumont cresceu na fazenda de café Arindeúva, na região de Ribeirão Preto, para onde a família foi em 1879
  [1][2]; ali dirigia máquinas a vapor aos 7 anos e locomotivas aos 12, segundo o livro dele [3]. O avião é o Demoiselle, que
  ele não patenteou; os planos saíram de graça em 1910 [4].
- **Onde:** m 2.560–3.000, esquerda, sobre o canteiro (14 m do eixo, 12–16 m de altura). Começo em -21.19598, -47.79857; m 2.900 em
  -21.19876, -47.7973. Trecho quase reto, longe do viaduto.
- **Descobre:** ouve o motorzinho, ele entra pela borda ~50 m à frente e fica ~6 s em qualquer ritmo. Depois: "✈️ Um menino da
  região sonhava em voar: Santos Dumont".
- **Reaproveita:** o voo de `helicoptero.js`, o som `aeromodelo` de `som.js`. Modelo em código.
- **Higgsfield:** não. **Peso:** baixo (~1,5 mil triângulos, 2–3 desenhos).
- **Risco:** baixo. Piloto só em silhueta (chapéu e terno, sem rosto). Diferente dos aeromodelos de Campinas, que rodam em círculo;
  aqui é um avião de época que acompanha o corredor.

- **Feito** (`src/aviaozinho.js`, testes em `test/aviaozinho.test.js`): começa no metro 2.531 do jogo; 2,8 mil triângulos, 3 desenhos. Na câmera do
  jogo (412 × 839) ocupa de 0,3% a 0,46% da tela livre por ~7 s, a 3:00 e a 5:00/km. **Mudou do projeto:** voa a 64 m ou mais à
  frente (a 46 m ficava escondido atrás do painel de cima), a 7,5 m à esquerda do corredor, e na despedida vai para o meio do céu
  (as árvores o cobriam). A distância se ajusta à altura da tela; em celular pequeno (360 × 640) ele aparece menor.

### ⭐ 2. O Curupira corre ao contrário
- **Vê:** um menino de cabelo de fogo sai de trás de uma árvore, corre na grama junto com o jogador e some numa roda de folhas;
  as pegadas que ficam apontam para o lado errado.
- **Cidade:** o parque ao lado (a 209 m da pista, no m 906) é chamado de Parque Curupira por causa da escultura de Thirso Cruz [5][6]; no mapa
  ela fica a ~516 m, na altura do m 671. Os pés virados e o cabelo de fogo são da lenda [7]; uma lei paulista de 1970 fez dele o
  símbolo do guardião das florestas e dos animais [8].
- **Onde:** m 600–720, esquerda (10–12 m do eixo), de -21.19837, -47.79694 a -21.19758, -47.7974; o parque fica à direita, mas ali há muro de
  condomínio a 25 m e o minimapa.
- **Descobre:** aparece ~45 m à frente e corre ~4 s na velocidade do corredor. Depois: "👣 As pegadas foram para um lado. O Curupira,
  para o outro".
- **Reaproveita:** pessoas de `bonecos.js`/`campinasModelos.js`, partículas de `poeira.js` (folhas = tom novo).
- **Higgsfield:** recomendado, 1 personagem (pose A do CLAUDE.md; pés normais no modelo e virados no jogo, para não quebrar o
  esqueleto — suposição a testar). Dá para fazer em código, mais simples.
- **Peso:** médio (até ~10 mil triângulos e ~650 KB, como `capivara.glb`; meta: 5 mil).
- **Risco:** médio. Desenho próprio: não copiar a escultura (tem autor) nem o mascote da COP30. Nada de assustador; vestido de folhas.
- **Feito:** corre a 8,7 m do eixo, à frente do corredor o bastante para caber na tela de qualquer celular (a conta usa a largura da tela e a
  posição do corredor); vira, acena de costas para onde vai e some nas folhas. **Mudou do projeto:** aparece numa roda de folhas em vez de
  sair de trás de uma árvore (as árvores da faixa saem para dar para ver) e tem 3,3 m, porque com 1,4 m virava um pontinho.

### ⭐ 3. O cano lendário
- **Vê:** um cano grosso de cobre sai do gramado, treme, e solta um jato de água para dentro do córrego quando o corredor chega.
- **Cidade:** existe a lenda de um cano secreto por baixo da cidade [9] (na lenda, de chope: **no jogo só sai água e a bebida não é
  citada**). E a cidade é abastecida pelo Aquífero Guarani [10]; água de poço de Ribeirão foi datada em cerca de 230 mil anos [11].
- **Onde:** m 1.450, esquerda (9,5 m do eixo), -21.19101, -47.79761; o córrego está a ~11 m, o jato cai nele.
- **Descobre:** cano de ~2,5 m, treme a 90 m, jato de ~4 m a 60 m. Depois: "🚰 O cano lendário existe! E a água tem uns 230 mil anos".
- **Reaproveita:** partícula `agua` (`poeira.js`) e som `corrego`. **Higgsfield:** não. **Peso:** muito baixo (~600 triângulos).
- **Risco:** baixo. Escrever "água de poço da cidade", não "a água da torneira": o estudo datou poços. Trecho estreito: conferir o
  córrego desenhado no lugar.
- **Feito:** treme a 145 m e jorra a 115 m. **Mudou do projeto:** a água sobe ~4,6 m acima da boca, como poço que jorra, e cai no córrego; o jato
  deitado do projeto ficava só meio segundo visível a 3:00/km. O pé do cano fica na parede de lá do canal, a 13,3 m do eixo.

### ⭐ 4. O relógio de rua que se rende ao calor
- **Vê:** um relógio de rua marca a temperatura daquela corrida; embaixo, uma capivara na sombra de um guarda-sol, com ventilador.
- **Cidade:** a região já teve máximas de 35 a 38 °C em pleno inverno [12] e sensação de 41 °C prevista na cidade [13]; as
  capivaras são vizinhas de verdade (campus da USP e Parque Olhos d'Água) [14][15].
- **Onde:** m 3.450, esquerda (9,5–11 m do eixo), -21.20283, -47.7943.
- **Descobre:** número grande de LED (painel de 3 × 2 m, base a 2,6 m, fora da pista). A frase muda com o clima sorteado: calorão
  32° → "🥵 32°? Em Ribeirão isso é fresquinho"; frio 12° → "🧊 12°?! A capivara foi buscar casaco".
- **Reaproveita:** `clima.js` (temperatura já existe), `capivara.glb` + `quadrupede.js`. **Higgsfield:** não.
- **Peso:** baixo/médio (capivara: 10,3 mil triângulos e 638 KB, só um exemplar; melhor uma versão reduzida).
- **Risco:** baixo. Não achei fonte de relógio de rua nesta avenida: é mobiliário inventado. Capivara já existe em Campinas e em
  Indaiatuba; aqui a piada é o calor. Sem falar de carrapato.
- **Feito:** painel de 4,3 × 2,75 m com a temperatura sorteada da corrida, a 10,6 m do eixo, com a base a 4 m do chão. A capivara é a 3D do jogo (a que cruza
  a pista na prova do parque), deitada na toalha com as patas esticadas e óculos escuros, 1,55 vez maior para dar para ver correndo. O arquivo
  é `capivara-leve.glb` (309 KB; o original tem 653 KB), com a mesma malha e a mesma cor. A primeira versão usava a capivara de código de Campinas, e **o
  dono achou feia**: não voltar a ela. Com 15° ou menos ela some e o recado conta que foi buscar casaco; com chuva e tempo ameno há recados próprios.

### ⭐ 5. A Pantera e o Leão fazem as pazes
- **Vê:** dois mascotes de pelúcia, uma pantera e um leão, com camiseta lisa de corrida, batem as mãos quando o corredor passa.
- **Cidade:** "Pantera" é o apelido do Botafogo-SP [16], que joga no Estádio Santa Cruz (~226 m à direita, no m 4.870), e "Leão do Norte" o
  do Comercial [17]. O clássico se chama Come-Fogo e é patrimônio cultural da cidade por lei de 2014 [18].
- **Onde:** m 4.800, esquerda (9,5–12 m do eixo), -21.20479, -47.79231.
- **Descobre:** dois bonecos de ~2,3 m, visíveis de longe na reta final; a batida acontece a 50 m, com confete. Depois: "🐾 Pantera e Leão
  correndo juntos: só aqui!".
- **Reaproveita:** torcida e confete do pódio (`podio.js`). **Higgsfield:** recomendado, 2 mascotes (pose A). **Peso:** médio/alto
  (até ~20 mil triângulos e ~1,3 MB; meta: metade).
- **Risco:** médio. Sem escudo, sem nome dos clubes na tela e **sem as cores deles**. Rivalidade séria (já houve clássico com torcida
  única), por isso são amigos e ninguém ganha.
- **Feito:** esperam de frente e batem as mãos com confete desde os 90 m. **Mudou do projeto:** quando o corredor chega, viram e correm
  ~3 s ao lado dele (parados, saíam da tela cedo demais). Roxo com turquesa e dourado com verde-limão: não são as cores dos clubes.

### 6. O monotrilho da minicidade (1º reserva)
- **Vê:** um trenzinho de um trilho só sai da estação de uma cidade em miniatura e vem até a beira da avenida, com crianças acenando.
- **Cidade:** é real: há ali uma minicidade educativa de uma escola, de 1992, com prefeitura, banco e prefeito-mirim [19][20]. O
  monotrilho e a estação estão no OpenStreetMap; **não achei notícia nem foto dele**.
- **Onde:** m 3.117–3.140, **direita**, de 96 m a 22 m da pista (trilho de verdade), -21.20056, -47.79603.
- **Descobre:** sai quando o corredor está a ~200 m; a 22 m do eixo ele deixa a tela já a 77 m (2,2 s a 3:00/km).
- **Reaproveita:** conta do bonde de `campinas.js`, bonecos. **Higgsfield:** não. **Peso:** baixo/médio (~4 mil).
- **Risco:** médio. Sem o nome da escola; lado do HUD; precisa de uma foto do lugar antes. Combinar com quem faz os pontos reais.

### 7. A xícara gigante
- **Vê:** uma xícara de café de 3 m solta fumaça no gramado, ao lado de pés de café carregados de frutos vermelhos.
- **Cidade:** Ribeirão era a "Capital do Café", na terra roxa, com a ferrovia Mogiana desde 1883 [21][22]. Em junho é colheita [23].
- **Onde:** m 350, esquerda (10–16 m), -21.20027, -47.79566. **Descobre:** fumaça vista de longe. Depois: "☕ Bom dia da Capital do Café!".
- **Reaproveita:** partícula `vapor`; pés de café em instancing. **Higgsfield:** não. **Peso:** baixo (~3 mil).
- **Risco:** baixo. É cenário mais do que segredo. Parecida, no espírito, com a barraca de caldo de cana de Campinas.

### 8. O trator sem motorista
- **Vê:** um trator anda sozinho no canteiro, com um drone por cima, e dá uma buzinada para o corredor.
- **Cidade:** Capital do Agronegócio e sede de uma grande feira de tecnologia agrícola [24]; em 2026 ela mostrou máquinas sem
  operador e drones [25].
- **Onde:** m 3.700–3.850, esquerda (10,5 m), -21.20471, -47.79297. **Descobre:** anda junto por ~5 s.
- **Reaproveita:** trator de `fazendaModelos.js` (hoje o tratorista vem junto: separar) e `buzinaTrator`. **Higgsfield:** não.
- **Peso:** baixo. **Risco:** baixo; cor sem lembrar fabricante, sem nome da feira. O trator já apareceu na Rústica.

### 9. O bolo de aniversário
- **Vê:** antes da chegada, um bolo enorme acende as velas.
- **Cidade:** Ribeirão faz aniversário em 19 de junho (fundada em 1856), seis dias depois da prova, com bolo tradicional na
  Praça XV [26][27].
- **Onde:** m 4.940, esquerda (12 m), -21.20374, -47.79305. **Descobre:** bolo de 3 m. Depois: "🎂 Parabéns, Ribeirão!".
- **Reaproveita:** confete. **Higgsfield:** não. **Peso:** baixo (~1,5 mil).
- **Risco:** baixo. **Não pôr o número**: em 2027 são 171 anos, que no Brasil lembra golpe. Muito perto do 5 (140 m): escolher um dos dois.

### 10. O mural da terra roxa
- **Vê:** embaixo do viaduto, uma pintura mostra o café virando cana e a cana virando cidade, com um corredor escondido no meio.
- **Cidade:** café e terra roxa [21]; a região segue como principal produtora de cana do Estado [28].
- **Onde:** sob o Viaduto Ayrton Senna, m ~1.040 (-21.19465, -47.79816) e de novo na volta, m 2.374 (-21.19433, -47.79836).
- **Reaproveita:** textura em canvas, como os letreiros de Campinas. **Higgsfield:** opcional. **Peso:** baixo (1 textura de 1.024).
- **Risco:** médio para baixo: debaixo do viaduto é escuro e passa rápido (~2 s). Desenho próprio, sem imitar Portinari (tem direito
  autoral) nem homenagear piloto. Falta confirmar onde há parede ou pilar.

## 4. Minha escolha

- **5 melhores:** Aviãozinho (1), Curupira (2), Cano lendário (3), Relógio do calor (4), Pantera e Leão (5). Ficam espalhados: m 660,
  1.450, 2.560–3.000, 3.450 e 4.800.
- **Piloto: Aviãozinho (1).** Sem Higgsfield, leve, fato bem documentado, lado livre da tela e prova logo a parte mais difícil: um
  segredo que acompanha o corredor e aparece igual a 3:00 e a 7:00/km. Se passar na medição, o Curupira usa a mesma conta.
- **Ordem depois:** 3 → 4 (sem crédito) → 2 → 5 (dependem do custo do Higgsfield: 3 personagens no total).

## 5. Pesquisado e deixado de fora

| Tema | Motivo |
|---|---|
| Chope, choperia, pinguim | álcool e marca; sobrou só a lenda do cano, com água |
| Festival de rock da cidade | marca; em 2027 está marcado para 31/07, não junho; e o jogo já tem a capivara baterista |
| Corrida de carros de rua (2010–2015) | não achei prova de que passou por estas avenidas; a única pista livre é a volta da prova |
| Trem do café | Americana já tem a maria-fumaça |
| Dinossauro/fóssil na pedreira | pegadas conhecidas são de Araraquara; não achei nada na pedreira do parque |
| Araras no céu | não achei fonte para Ribeirão |
| Feira do livro | é real, mas em agosto/setembro e no Centro |
| Ex-jogador médico do Botafogo-SP | fato confirmado, mas é pessoa real (imagem) |
| "Um sol para cada um" e gírias locais | não achei fonte de que seja expressão da cidade |
| Capivaras no córrego do Retiro | não achei registro ali; por isso a capivara do 4 é piada, não "fato do lugar" |

## 6. Fontes

1. FAPESP: https://agencia.fapesp.br/santos-dumont-e-o-centenario-do-primeiro-voo-do-aviao/5718
2. Gazeta do Povo: https://www.gazetadopovo.com.br/brasil/henrique-dumont-o-pai-de-santos-dumont-foi-o-rei-do-cafe-no-brasil/
3. *Os Meus Balões* (PDF; trecho visto só em citação de outros sites): https://projetos.uel.br/bibliotecacomum/bc-texto/obras/vo000004.pdf · https://portal.sescsp.org.br/online/artigo/compartilhar/3527_O+HOMEM+VOA
4. https://www.nsctotal.com.br/ciencia-e-tecnologia/santos-dumont-projeto-aviao-demoiselle · https://en.wikipedia.org/wiki/Santos-Dumont_Demoiselle
5. https://www.acidadeon.com/ribeiraopreto/cotidiano/morre-o-artista-plastico-thirso-cruz-autor-de-diversas-esculturas-de-ribeirao-preto/
6. Inventário da Prefeitura: https://www.ribeiraopreto.sp.gov.br/portal/pdf/adm02202109.pdf · posição: OpenStreetMap (© colaboradores, ODbL)
7. https://www.todamateria.com.br/curupira/
8. Lei de 11/09/1970: https://www.al.sp.gov.br/repositorio/legislacao/lei/1970/lei-0A-11.09.1970.html
9. https://www.acidadeon.com/120-anos/capital-do-chope-dos-imigrantes-a-contemporaneidade-das-artesanais-em-ribeirao-preto/
10. https://www.acidadeon.com/ribeiraopreto/cotidiano/vai-faltar-agua-em-ribeirao-preto-estudo-inedito-revela-o-futuro-do-aquifero-guarani-ate-2050/
11. FAPESP: https://agencia.fapesp.br/chuvas-nao-conseguem-repor-toda-a-agua-consumida-do-aquifero-guarani-alerta-estudo/53000
12. https://www.gazetasp.com.br/cotidiano/forte-onda-de-calor-no-estado-deve-durar-ate-sexta-feira/
13. https://www.acidadeon.com/ribeiraopreto/cotidiano/sensacao-termica-pode-chegar-a-41c-em-ribeirao-preto/
14. https://crmvsp.gov.br/carrapato-estrela-infesta-parque-em-ribeirao-preto-sp/
15. https://www.acidadeon.com/ribeiraopreto/politica/parque-na-zona-sul-de-ribeirao-preto-deve-ser-reaberto-apos-quatro-anos-veja-quando/
16. https://en.wikipedia.org/wiki/Botafogo_Futebol_Clube_(SP)
17. https://en.wikipedia.org/wiki/Comercial_Futebol_Clube_(Ribeir%C3%A3o_Preto)
18. Artigo da UFF: https://periodicos.uff.br/esportesociedade/article/download/66022/39791/246956
19. Prefeitura: https://www.ribeiraopreto.sp.gov.br/portal/noticia/em-visita-a-prefeitura-de-ribeirao-preto-prefeita-mirim-convida-para-aniversario-da-coclandia
20. https://thmais.com.br/cidades/ribeirao-preto/coclandia-comemora-33-anos-com-festa/
21. Prefeitura, *Filhos do Café*: https://www.ribeiraopreto.sp.gov.br/portal/pdf/cultura85202111.pdf
22. https://www.tribunaribeirao.com.br/a-cidade-sob-os-trilhos-2/
23. https://aegro.com.br/blog/colheita-de-cafe-2025/
24. https://www.uai.com.br/cidades/2026/01/09/essa-cidade-do-interior-paulista-e-chamada-de-california-brasileira-e-conquista-com-sua-qualidade-de-vida/
25. https://www.band.com.br/agro/noticias/agrishow-encerra-com-foco-em-pulverizacao-inteligente-e-maquinas-autonomas-202605040853
26. https://www.dci.com.br/dci-sp/feriado-em-ribeirao-preto-hoje-pelo-170-anos-tem-festa-veja-programacao/
27. https://www.acidadeon.com/ribeiraopreto/lazer-e-cultura/com-esquadrilha-da-fumaca-ribeirao-preto-anuncia-primeiras-atracoes-do-aniversario-de-170-anos/
28. https://www.novacana.com/noticias/cana-ribeirao-preto-perde-area-cultivada-sp-080714 (notícia de 2014)

Contas de lado, distância e largura: `lados.py`, nesta pasta (lê `../tiles` e `../corrida.json`).
