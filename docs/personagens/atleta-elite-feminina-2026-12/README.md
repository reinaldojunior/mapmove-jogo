# Corredora de Elite (26/12/2026)

Versão feminina do Atleta de Elite (`docs/personagens/atleta-elite-2026-12/`), pedida pelo dono: mesma regata coral com faixa azul, bermuda preta, meia e
tênis brancos. Rosto inventado, sem marcas. **O dono escolheu a opção 1** (`opcoes.jpg`; vistas em `frente.jpg`, `lado.jpg`, `costas.jpg`). Pronta em 3D e
ligada no jogo **só na branch de teste**, no lugar da antiga Corredora (`public/modelos/atleta-elite-ela.glb`, corpo `eliteEla` em `src/itensPadrao.js`; o id
continua `corredora` para quem já jogava com ela). Com ela, os quatro personagens do jogo estão refeitos. Publicar depende da aprovação do dono.

Gasto: 2,5 créditos do Higgsfield e 35 do Meshy (30 do modelo, 5 do esqueleto), como aprovado.

- Trabalhos no Higgsfield (`nano_banana_3`, 3:4): opções 531608aa-1067-4f2b-b608-93c1d1295a63 (escolhida), 98ee90a7-b678-4070-8023-ad705200dd9a e
  2164a99c-7ded-492d-9ee7-0a67a3a74a7c; lateral b9626c89-655c-46bd-8377-18beed5ce80d e costas c73c067d-5dd9-46fc-8fcd-7de7fe2b7ef1.

## Passo a passo (ferramentas em `ferramentas/`, nas do Atleta de Elite, da Corredora e do Corredor)

1. Na frontal o coque aparecia de lado, embaixo da orelha; nas outras vistas ele é central. O pedaço foi apagado da frontal antes de mandar ao Meshy
   (senão saem dois coques). `multi-image-to-3d`, 14.000 triângulos.
2. `proporcao-elite-ela.py m1.glb m2.glb 0.85 1.08`: coque 20% menor e mais perto da nuca, cabeça na medida padrão (17,8 cm de largura), canela 8% mais
   grossa. Ficou com ombro de 44 cm e quadril de 37 cm.
3. Meshy `rigging`, 1,75 m. O tornozelo veio certo; joelho e ponta do pé ajustados: `esqueleto.mjs` com
   `[[0.100,0.518,0.000],[0.121,0.125,-0.055],[0.140,0.042,0.050]]`.
4. `passa.mjs`, `parado.mjs`, `chao.mjs`, iguais aos do Atleta de Elite.
5. `pinta-elite-ela.py`: riscos coral no colo, faixa azul da camiseta com borda reta, riscos da bermuda.
6. `coxa.mjs`, `tenis.mjs 0.115`, `ombro.mjs` e `final.mjs` (textura 1024, 323 KB).

Conferindo com `perto.mjs` de longe aparecem pontinhos avermelhados no cabelo: é só da ferramenta (mipmap). O jogo lê a textura sem misturar as peças vizinhas.

## Itens da loja (`encaixe.json`)

Boné, viseira, bandana e óculos são os do Corredor com outro encaixe (cabeça 4 cm mais para trás em relação ao osso e um pouco mais funda). O coque fica
abaixo do boné e do nó da bandana. Relógio e pochete foram refeitos sobre o corpo dela (`corpo-moca.py`); os tênis só têm outro encaixe.
