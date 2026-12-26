# Cinco tipos de corredor (26/12/2026)

Pedido do dono: "Quero mais 6", com "alguns estereótipos de pessoas". Ele escolheu cinco, aprovou as imagens e o gasto ("Pode gerar").
Prontos em 3D **na branch de teste**; publicar no jogo oficial depende do ok dele. A graça vem do jeito e do hobby, nunca de raça, região ou religião.

| Personagem | id no jogo e corpo dos itens | arquivo | peso |
|---|---|---|---|
| Tiozão do Churrasco | `tiozao` | `tiozao.glb` | 331 KB |
| Blogueira Fitness | `blogueira` | `blogueira.glb` | 322 KB |
| Marombeiro | `marombeiro` | `marombeiro.glb` | 318 KB |
| Roqueiro | `roqueiro` | `roqueiro.glb` | 372 KB |
| Vovó Maratonista | `vovo` | `vovo.glb` | 343 KB |

Frentes aprovadas: `<nome>.jpg`; as três vistas mandadas ao Meshy: `<nome>-vistas.jpg`. Pessoas inventadas, sem marcas. 1,75 m, as seis animações dos outros
personagens, e entram na loja livres.

Gasto: 7,5 créditos do Higgsfield (2,5 das frentes, 5 das laterais e costas) e 175 do Meshy (30 do modelo e 5 do esqueleto por personagem), como aprovado.

## Passo a passo

É o dos exóticos (`../exoticos-2026-12/README.md`). Em `ferramentas/` estão só os arquivos novos ou mudados e as medidas (`corpos.json`, `tecidos.json`). O que mudou:

- **Cabeça na medida** (`proporcao.py`): Tiozão e Vovó vieram cabeçudos; reduzidos até o boné e os óculos encaixarem.
- **Marombeiro**: o corpo veio 15 cm atrás do centro do esqueleto (`tronco.dz` em `esqueleto.mjs`). `regata.mjs` prende o pano no tronco e `asa.mjs` reparte a pele da
  axila, medindo pela superfície do corpo; sem os dois, a cava subia com o braço e a axila virava uma asa vermelha na foto de comemoração.
- **Blogueira**: `acha-rabo.mjs` e `rabo.mjs` dão um osso próprio ao rabo de cavalo, que balança e sai por cima da alça do boné. `boca.py` traz de volta o sorriso da imagem
  aprovada (o Meshy apagou a boca). Ordem: `pinta.py`, `boca.py`, `fecha.sh`. `alisa.mjs` alisa a malha da legging.
- **Manchas soltas** (`apaga` em `tecidos.json`): pingo branco da meia na canela (Roqueiro, Marombeiro) e cor do short na pele atrás do joelho (Vovó) recebem a cor da pele em volta.
- Conferir sempre: `alto.sh` (braços no alto), corrida de lado com o joelho dobrado, e canela dos dois lados. Parado de frente não mostra esses defeitos.

## Itens da loja (`encaixe.json`, `src/itensTipos.js`)

Relógio e pochete refeitos sobre cada corpo; boné, viseira, bandana, óculos e tênis são os do Corredor em outra posição. `gera-encaixe.py` escreve os dois arquivos do jogo e
`test/itensPadrao.test.js` confere.

## Trabalhos

- Higgsfield (frente): Tiozão d7d03f0c-46f0-4b65-b155-ad9915d0ae65; Blogueira 92e9ebe9-7c31-4c7d-a901-72bd8ba0ddb8; Marombeiro 8aec03e3-5c03-46eb-814f-b3f80f21357e;
  Roqueiro ced5d795-dfc2-4504-a07d-835c56ef5bce; Vovó 1d29ca9d-4a4d-40bc-893e-4d2130fc1c3a.
- Meshy (modelo / esqueleto): Tiozão 01a2b303-5029-751d-9b9f-8b8a2c31b54c / 01a2b305-d1f5-70ce-9d11-dce088fa3167;
  Blogueira 01a2b303-fe32-773b-bd2c-b61311a5ac09 / 01a2b306-50f7-736e-975d-2da99f1830f4;
  Marombeiro 01a2b303-e3aa-7099-9407-e246f635c39f / 01a2b305-d16d-7567-a042-245ab2406014;
  Roqueiro 01a2b303-e392-7727-97ac-1346c76076da / 01a2b305-d1d3-7622-b79b-29b5db96ed81;
  Vovó 01a2b303-fe34-77a8-a72f-b1e1e848610a / 01a2b306-5106-762c-9536-921d0d3fa40b.
