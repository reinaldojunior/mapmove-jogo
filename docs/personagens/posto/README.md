# Posto de combustível (dezembro de 2026)

Modelo 3D dos postos das avenidas, no lugar do `posto.glb` antigo (colunas tortas, cobertura derretida). Um modelo só, em três
cores: amarelo com vermelho, verde e amarelo com azul. **Só as cores** lembram as redes de verdade: sem nome, sem logotipo, sem totem.

| Passo | Ferramenta | Créditos |
|---|---|---|
| Imagem de referência (`referencia.webp`) | Higgsfield, `nano_banana_3`, tarefa `6c998c43` | 0,75 |
| Imagem para 3D, 20 mil triângulos, PBR | Higgsfield, `hyper3d_rodin_v2_5_fast_image_to_3d`, tarefa `5a5dc07d` | 3 |
| Três pinturas e versão leve | scripts desta pasta | 0 |
| **Total** | | **3,75** |

Pedido da imagem: posto genérico pequeno, cobertura branca com faixa vermelha, quatro bombas e loja de conveniência com vidro; sem
logotipo, texto, carro ou gente; vista de três quartos, fundo cinza-claro.

## Como refazer ou criar outra cor

1. `node ferramentas/tira.mjs bruto.glb PASTA`: tira a textura e a malha do GLB original.
2. `python3 ferramentas/mapa.py PASTA`: diz em que ponto do posto cai cada pixel da textura.
3. `python3 ferramentas/pinta.py PASTA`: pinta por região (testeira, loja, bombas) e limpa os respingos do asfalto. Cor nova = uma linha em `T`.
4. `node ferramentas/leve.mjs bruto.glb cor-X.png posto-X.glb 0.12 0.006 1024`: 6,2 mil triângulos, faces retas, WebP e Draco (cerca de 140 KB).

(Os `.mjs` usam as mesmas dependências de `scripts/modelos/otimiza.mjs`; os `.py`, numpy, scipy e Pillow.)

## No jogo

`src/postos.js` guarda o lugar de cada posto por prova, com o terreno reservado (nada de casa, árvore ou prédio em cima) e a entrada de
concreto até a calçada. O jogo só baixa as cores usadas na prova escolhida.

Sem o Mundo Real (Sorocaba no ar, ou prova sem rede), o posto usa o mesmo lote, no chão plano. Prédio genérico, árvore, banco e grade da
torcida não entram no lote nem na entrada (`posicionarCenario`): antes, em Sorocaba, prédio nascia dentro do posto.
