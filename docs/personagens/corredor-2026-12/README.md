# Corredor Mapmove novo (12/2026)

Piloto dos personagens refeitos: corpo proporcional, rosto sorrindo e **medidas pensadas para os itens da loja**.
Ainda **não está no jogo**: entra só depois da aprovação do dono. O arquivo pronto é `corredor.glb` (445 KB; o atual usa
três arquivos, ~3,2 MB) e a prancha com cada item vestido é `provador-corredor.jpg`.

## Passo a passo

1. **Imagens** (Higgsfield, 8,5 créditos): frente, lateral direita e costas (`vistas.jpg`), com o bloco de pose do `CLAUDE.md`.
2. **3D** (Meshy, `multi-image-to-3d`, 30 créditos): 14.000 triângulos, textura 2048.
3. **Proporção** (Blender, grátis): `proporcao.py entrada saida 0.87 1.2` = cabeça 13% menor e canela 20% mais grossa.
4. **Esqueleto** (Meshy, 5 créditos), no modelo já corrigido. A animação "Idle" do Meshy (3 créditos) ficou curvada e não é usada.
5. **Animações**: `monta.mjs` copia osso a osso `Run_02` (Maratonista) e `jumping_jacks`, `Cheer_with_Both_Hands_Up`,
   `Run_Jump_and_Roll` (Corredora). `parado.mjs` cria o clipe `Parado` (em pé, respirando) sobre a pose de repouso.
6. **Textura**: `pinta.py` tira a mancha acima da meia, os riscos na coxa e refaz reta a faixa lateral da camiseta.
7. **Tênis**: `tenis.mjs` separa o tênis dele num material `tenis` (some quando calça o da loja), completa a meia por dentro
   do cano e calcula o encaixe do tênis da loja em cada pé.
8. **Arquivo final**: `final.mjs junto5.glb corredor.glb 1024 <clipes>` (WebP + Draco).

As ferramentas `.mjs` rodam na raiz do projeto e precisam, fora do `package.json`:
`npm i --no-save @gltf-transform/core @gltf-transform/extensions @gltf-transform/functions draco3dgltf sharp`.
`provador.mjs` e `poses.mjs` usam o servidor de dev na porta 5191.

## Itens da loja refeitos (`itens/`)

Os itens antigos esticados ficavam feios (boné quadrado, óculos longe do rosto, bandana dura). Boné, viseira, bandana,
óculos, relógio e pochete foram refeitos por código **sobre o contorno medido no corpo dele** (raios contra a malha), sem
custo: `corpo.mjs corredor.glb corpo.json` tira as medidas; `itens-cabeca.py` e `itens-corpo.py` (Python do Blender, com
`base.py` e `corpo.json` na mesma pasta) gravam os GLB. Os dois tênis são os modelos de antes, só encaixados.

- Cada item já sai nas coordenadas do osso dele, em "alturas do corredor": posição zero, giro zero, tamanho 1 (`encaixe.json`).
- A **pochete dobra com a camiseta**: na corrida a camiseta se afasta até 2 cm do quadril (`mexe.mjs`) e uma cinta rígida
  sumia vista de trás. O GLB leva os pesos do esqueleto em `_JOINTS`/`_WEIGHTS`; no jogo ela é ligada ao esqueleto do corpo.
- `provador.mjs` com `NOVOS=bone,...` e `ITENS=<pasta>` veste os itens novos.

## Medida padrão (molde dos próximos personagens, com 1,75 m)

| Parte | Medida |
|---|---|
| Cabeça na altura da testa, com cabelo baixo | 17–18 cm de largura × 21 cm de fundo |
| Do osso `Head` ao topo do cabelo | 25 cm |
| Tênis dele | 12 cm × 31 cm |
| Cintura, na linha da pochete | 32 cm × 24 cm |

Personagem novo com a mesma medida usa os mesmos itens. Cabelo volumoso fura o boné e a bandana: manter baixo ou preso.
