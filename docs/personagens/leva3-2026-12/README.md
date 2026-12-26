# Terceira leva de personagens (26/12/2026)

O dono escolheu seis e viu as imagens. O 3D foi aprovado para quatro: Coelho, Triatleta, Bailarina e Executivo Atrasado. O Vira-lata Caramelo e o Pé Grande ficaram
**de fora por decisão dele**; as imagens estão guardadas aqui (`caramelo.jpg`, `pegrande.jpg`). Os quatro estão **no jogo de teste (branch)**, ainda não publicados.

| Personagem | id no jogo e corpo dos itens | arquivo | peso |
|---|---|---|---|
| Coelho | `coelho` | `coelho.glb` | 363 KB |
| Triatleta | `triatleta` | `triatleta.glb` | 341 KB |
| Bailarina | `bailarina` | `bailarina.glb` | 323 KB |
| Executivo Atrasado | `executivo` | `executivo.glb` | 342 KB |

Frentes: `<nome>.jpg`; as três vistas mandadas ao Meshy: `<nome>-vistas.jpg`. Pessoas inventadas, sem marcas. As seis animações dos outros personagens; livres na loja.

Gasto: 3 créditos do Higgsfield nas seis frentes, 4 nas laterais e costas dos quatro, e 140 do Meshy (30 do modelo e 5 do esqueleto por personagem), como aprovado.

## O que mudou no passo a passo

É o dos exóticos e dos tipos (`../exoticos-2026-12/README.md`, `../tipos-2026-12/README.md`). Em `ferramentas/` estão só os arquivos novos ou mudados e as medidas.

- **Orelha não conta na altura** (Coelho): `topo` em `corpos.json` faz `proporcao.py` escrever `corpo.txt` (0,9021 = altura até o alto da cabeça sobre a altura total).
  O esqueleto, o tênis e os itens usam essa fração (`CORPO_FR`), e no jogo ela é o campo `corpo` do personagem em `PERSONAGENS`. Sem isso o Coelho ficaria 10% menor que os outros.
- **Saia** (`saia.mjs`, Bailarina): cada ponto do pano segue as duas coxas, com mistura contínua e mais larga atrás. Só com o peso do Meshy a frente virava um bico quando o joelho subia.
- **Manga** (`manga.mjs`, Coelho e Executivo): a parte de baixo da manga segue o braço; sem isso abria em V com o braço no alto. **Não usar** na Bailarina nem no Triatleta: rasga o pano.
- **Gravata reta** (`tiras` em `tecidos.json`) e **gola sem dentes** (`gola`, borda na distância ao eixo do pescoço). A região da gola tem de excluir a boca: branco do dente
  também é "branco" e o queixo do Coelho saiu pintado na primeira vez.
- **Manchas soltas** (`apaga`): pingos pretos da meia na canela e pedaços de sobrancelha na testa do Executivo.
- **Fio claro no short escuro**: `pinta.py` agora preenche o lado de fora de cada pedaço da textura com a cor de dentro.
- Conferir sempre: braços no alto, corrida de lado com o joelho dobrado e canela dos dois lados.

## Itens da loja (`encaixe.json`, `src/itensLeva3.js`)

Relógio e pochete refeitos sobre cada corpo; óculos e tênis são os do Corredor em outra posição. Boné, viseira e bandana do Coelho foram feitos sobre a cabeça dele, com as orelhas
para fora. `gera-encaixe.py` escreve os dois arquivos e `test/itensPadrao.test.js` confere.

## Loja mais leve

`src/vitrine.js` guarda na memória só os cinco últimos personagens vistos (`GUARDADOS`); antes guardava todos. Na corrida só o personagem escolhido é carregado.

## Trabalhos

- Higgsfield (frente): Caramelo 85939800-0821-4b6a-b175-a5ae7f3c7513; Coelho c0ffc800-24ac-46ca-abb8-3df22337f406; Pé Grande 38a3a066-4d6d-4122-aaca-4a084807087d;
  Triatleta cae123b2-23ef-4c47-930a-138fd76e662f; Bailarina 65752627-ca02-4c8b-8b26-8d5da0b4d924; Executivo f5cd14c1-46e3-4f51-8cc2-fecd4a1217f3.
- Higgsfield (lado / costas): Coelho 50915339-8307-47d5-ae7b-926a3d1e25ed / f68d5c2a-ddc8-46aa-bbf3-fee9bd4bd335;
  Triatleta 527457e8-d5b9-4731-82f2-0b50579674cd / 885fe60d-0b48-405c-868e-2fad3e27c23f;
  Bailarina 90527457-7b8e-47af-ab1f-02db1a155767 / 42a9dafb-2a23-4d42-9930-957e7f3ded99;
  Executivo 6b30cb05-d885-43ac-9c16-94908d3453d0 / 1f318528-145a-4d9b-8df5-cfe6f3185e09.
- Meshy (modelo / esqueleto): Coelho 01a2b33c-e2e0-7748-b55c-4a6a47188af5 / 01a2b33f-fb00-7466-b9e6-8da0fb792c98;
  Triatleta 01a2b33c-e27b-7131-96b6-f72c06dda987 / 01a2b33f-faa6-706c-b34f-1104acb9ed3c;
  Bailarina 01a2b33c-e294-71dd-95b5-0bc9f1e89928 / 01a2b33f-fb04-70b7-9e47-c81d494c30e2;
  Executivo 01a2b33c-e28f-775c-a828-6eabaa36f7b3 / 01a2b33f-fbbf-77cb-83cf-2deb6e7478e5.
