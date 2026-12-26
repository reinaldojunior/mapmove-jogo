# Atleta de elite (26/12/2026)

Personagem novo pedido pelo dono: maratonista de elite, muito leve, regata coral, bermuda justa preta, meia branca e tênis branco.
**O dono escolheu a opção 3** (`frente.jpg`, `lado.jpg`, `costas.jpg`; as três opções em `opcoes.jpg`). Pronto em 3D e ligado no jogo **só na branch de
teste**, no lugar do Maratonista (`public/modelos/atleta-elite.glb`, corpo `elite` em `src/itensPadrao.js`; o id continua `maratonista` para quem já
jogava com ele). Publicar depende da aprovação do dono. Gasto: 2,5 créditos do Higgsfield e 35 do Meshy (30 do modelo, 5 do esqueleto).

- O rosto é inventado. As fotos enviadas serviram só de referência de corpo, cabelo e estilo e não foram mandadas ao gerador, como pede o
  `CLAUDE.md`. Rosto de atleta real só com autorização por escrito dele.
- Sem marcas: a roupa e o tênis das fotos são de uma marca conhecida; aqui tudo é liso.
- Trabalhos no Higgsfield (`nano_banana_3`, 3:4): 8e793c1d-e827-4444-b2bc-e129b776109f, 4ff539eb-fa98-447e-9399-d37b9a4c724b,
  b8663d3e-22fb-4d7c-986b-dcf84eb02f03.

## Passo a passo (ferramentas em `ferramentas/`, nas da Corredora e nas do Corredor)

1. Lateral (9a4f4381-c3f0-48ed-9563-fc2da52b05f6) e costas (3424eb53-d6c0-499d-871d-37fc83828a39) a partir da frontal; Meshy `multi-image-to-3d`,
   14.000 triângulos, textura 2048.
2. `proporcao-elite.py m1.glb m2.glb 0.91 1.13`: cabeça na medida padrão (17 x 21 cm) e canela 13% mais grossa. As normais do Meshy ficam: sem elas o
   rosto fica facetado.
3. Meshy `rigging`, 1,75 m. O tornozelo veio 4 cm fora do lugar de novo: `esqueleto.mjs` com `[[0.116,0.513,-0.022],[0.147,0.125,-0.052],[0.188,0.042,0.045]]`.
4. `passa.mjs`, `parado.mjs`, `chao.mjs`, iguais aos da Corredora.
5. `pinta-elite.py`: mancha branca na canela, faixa azul da camiseta com borda reta, riscos da bermuda e retalho coral na cintura. A cor de cada peça se
   espalha para fora dela na textura: sem isso apareciam linhas claras nas emendas da bermuda quando ele fica longe.
6. `coxa.mjs`, `tenis.mjs 0.115` e `final.mjs` (textura 1024, 323 KB).

7. `ombro.mjs e6.glb t6.glb` antes do `final.mjs`: na comemoração a clavícula subia até 75° e a gola fechava no pescoço, com a pele rasgada. Agora sobe no
   máximo uns 23° e o braço mantém a direção. **Aplicado também no Corredor e na Corredora Rosa**, que tinham o mesmo defeito; usar em todo personagem novo e
   conferir com `perto.mjs` (close na comemoração).

## Itens da loja (`encaixe.json`)

Boné, viseira, bandana e óculos são os do Corredor, sem refazer (a cabeça tem a mesma medida, só está 3 cm mais para trás em relação ao osso). Relógio e
pochete foram refeitos sobre o corpo dele (`corpo-moca.py`); os tênis só têm outro encaixe, porque os pés dele apontam um pouco para fora.
