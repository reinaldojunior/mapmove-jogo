# Corredora nova (12/2026)

Refaz a Corredora Rosa da loja (o dono reclamou das pernas fortes demais e dos ombros curtos). **Só as imagens estão prontas**; o 3D no Meshy
(30 créditos do modelo + 5 do esqueleto) espera a aprovação do visual.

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

## Medidas (com a cabeça a 0,83 e 1,75 m)

| Parte | Ela | Padrão dos itens | O que fazer |
|---|---|---|---|
| Cabeça, largura × fundo | 18,2 × 20,4 cm | 17–18 × 21 cm | boné, viseira, bandana e óculos: os mesmos |
| Cintura | ~28 cm de largura | 32 × 24 cm | pochete no tamanho dela (`itens-corpo.py`, sem custo) |
| Punho | mais fino | – | relógio no tamanho dela (idem) |
| Tênis | ~26 cm de comprimento | 31 cm | encaixe calculado por pé (`tenis.mjs`) |
