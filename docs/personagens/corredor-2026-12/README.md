# Corredor Mapmove novo (12/2026)

Piloto dos personagens refeitos: corpo proporcional, rosto sorrindo e **medidas pensadas para os itens da loja**.
Está ligado no jogo **só na branch de teste** (`src/itensPadrao.js`); publicar depende da aprovação do dono. O arquivo pronto é `corredor.glb` (378 KB; o atual usa
três arquivos, ~3,2 MB), a prancha com cada item vestido é `provador-corredor.jpg` e a passada inteira, `corrida-fases.jpg`.

## Passo a passo

1. **Imagens** (Higgsfield, 8,5 créditos): frente, lateral direita e costas (`vistas.jpg`), com o bloco de pose do `CLAUDE.md`.
2. **3D** (Meshy, `multi-image-to-3d`, 30 créditos): 14.000 triângulos, textura 2048.
3. **Proporção** (Blender, grátis): `proporcao.py entrada saida 0.87 1.2` = cabeça 13% menor e canela 20% mais grossa.
4. **Esqueleto** (Meshy, 5 créditos), no modelo já corrigido. A animação "Idle" do Meshy (3 créditos) ficou curvada e não é usada.
5. **Correção do esqueleto**: `esqueleto.mjs`. O Meshy pôs o tornozelo direito 4 cm atrás e o esquerdo 5 cm à frente do centro da
   perna; o pé dobrava fora do lugar e o tênis saía da meia. As juntas da perna vão para o centro medido na malha, e a perna
   direita (juntas e pesos) vira o espelho da esquerda. **Conferir isso em todo personagem novo antes de animar.**
6. **Animações**: `passa.mjs` leva `Run_02` (Maratonista), `Walking` (Meshy) e `jumping_jacks`, `Cheer_with_Both_Hands_Up`,
   `Run_Jump_and_Roll` (Corredora) pela **direção** de cada osso, e o pé pela direção do **tênis na malha** (o osso da ponta do
   Maratonista aponta 19° para fora e o tênis só 4°). Copiar o número do giro entorta pé e tornozelo.
   Depois `parado.mjs` cria o clipe `Parado` e `chao.mjs` encosta os pés no chão em cada clipe. `pes.mjs` mede o resultado.
7. **Textura e luz**: `pinta.py` tira a mancha acima da meia, os riscos na coxa e refaz retas as faixas laterais da camiseta e do
   short; `coxa.mjs` alisa a luz embaixo da barra do short.
8. **Tênis**: `tenis.mjs` corta reto na altura da meia e separa dois materiais: `tenis` (o dele; some com o da loja) e `meia` (o
   pedaço que entra no cano; **só aparece com o tênis da loja**). Também calcula o encaixe do tênis da loja em cada pé.
9. **Arquivo final**: `final.mjs entrada.glb corredor.glb 1024 <clipes>` (WebP + Draco).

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
