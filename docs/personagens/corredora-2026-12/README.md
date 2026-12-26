# Corredora nova (12/2026)

Refaz a Corredora Rosa da loja (o dono reclamou das pernas fortes demais e dos ombros curtos). Ligada no jogo **só na branch de teste**
(`public/modelos/corredora-rosa-2.glb`, `src/itensPadrao.js`, corpo `corredora`); publicar depende da aprovação do dono.
Gasto: 3 créditos do Higgsfield (imagens) e 35 do Meshy (30 do modelo, 5 do esqueleto).

- `frente.jpg`, `lado.jpg`, `costas.jpg`: imagens do Higgsfield (3 créditos no total: 3 frentes, 1 correção, lateral e costas, 0,5 cada), como vão para o Meshy.
- `prancha.jpg`: as mesmas, com a cabeça no tamanho final.
- `itens-nela.jpg`: boné, bandana e óculos da loja por cima da imagem, na escala certa (`ferramentas/veste.mjs` e `cobre.py`).

## O que o Corredor ensinou e já entrou no pedido

| Erro no Corredor | Aqui |
|---|---|
| Cabeça grande | o gerador insiste em 6 cabeças de altura, mesmo pedindo 7,5: encolher para **0,83** a partir do pescoço, no 3D, antes do esqueleto |
| Canela fina | "calves with healthy natural thickness" no pedido; conferir no 3D |
| Tornozelo do esqueleto fora do lugar | pés paralelos, com a ponta para a câmera, tornozelo embaixo do joelho |
| Item da loja não encaixava | cabelo baixo, preso na nuca **abaixo da borda do boné e do nó da bandana**; teste com os itens antes de gastar no 3D |
| Desenho parecido com marca no tênis | tênis todo branco, só a borda da sola colorida |

O rabo de cavalo fica solto das costas para virar uma peça que segue a cabeça (e pode balançar), sem grudar na camiseta.

## Passo a passo (ferramentas em `ferramentas/` e nas do Corredor)

1. Meshy `multi-image-to-3d` com as três vistas, 14.000 triângulos, textura 2048.
2. `proporcao-moca.py entrada saida 0.83` (Blender): cabeça na medida padrão com o queixo inteiro; o rabo de cavalo é achado pela ligação da malha **e pela
   cor** (a ponta encostava na camiseta e a malha é uma peça só), recolocado no elástico, afastado das costas e solto da gola.
3. Meshy `rigging`, 1,75 m. `sonda-ossos.mjs` compara cada junta com o centro da perna; `esqueleto.mjs` recebe joelho, tornozelo e ponta do pé medidos.
4. `remendo-uv.mjs`: os triângulos que fecharam o buraco do cabelo saíram com a textura esticada; passam a usar um ponto só.
5. `passa.mjs` (andar, correr, polichinelo, comemorar, pular), `parado.mjs`, `chao.mjs`.
6. `rabo.mjs`: osso próprio para o rabo de cavalo e balanço calculado em cada animação (mola, gravidade, limite para não entrar nas costas).
7. `pinta-moca.py`: tira a mancha branca da canela, os riscos do short e da camiseta, os fios claros; preenche o fundo da textura (sem isso o branco vaza nas emendas).
8. `coxa.mjs`, `tenis.mjs`, `final.mjs` (textura 1024, 349 KB).

## Itens da loja

| Item | Como ficou |
|---|---|
| Boné, viseira, bandana | refeitos sobre a cabeça dela (`itens-cabeca.py` com o centro da cabeça em 0,0 / 0,0055): os do Corredor afundavam no cabelo dos lados |
| Óculos | o mesmo arquivo, 1,2 cm para trás (`encaixe.mjs`) |
| Relógio, pochete | refeitos sobre o punho e a cintura dela (`itens-corpo-moca.py`) |
| Tênis | os mesmos arquivos, encaixe calculado por pé (28 cm, contra 31 do Corredor) |

Os encaixes estão em `encaixe.json` (o teste `test/itensPadrao.test.js` confere com o código).
