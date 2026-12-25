# Trecho de 50 m (`/cenario-50m/`)

Página de teste, separada do jogo, com tudo que deu para trazer de material livre depois da análise do DOWNHILL SF
(pedido de dezembro de 2026: torcida nova, texturas e objetos, num cenário de 50 metros). Não usa conta, prova, GPS nem Supabase.
Nada saiu dos arquivos daquele jogo: cada coisa veio da fonte original ou foi feita por código. Nenhum crédito gasto.

A rua tem 50 m e emenda em si mesma: o corredor anda de 0 a 50 e volta, e a torcida muda a cada volta.

## Origem e licença

| O quê | De onde | Licença |
|---|---|---|
| 14 torcedores (6 mulheres, 6 homens, menina e menino) e 13 movimentos por gênero (torcer, palmas, acenar, celular, sentar, correr) | Microsoft Rocketbox | MIT: manter `public/cenario-50m/LICENCAS.txt` junto dos arquivos |
| Asfalto (`clean_asphalt`, `asphalt_02`), calçadas (`hexagonal_concrete_paving`, `concrete_pavement`, `concrete_pavement_02`), grama (`leafy_grass`) | Poly Haven | CC0 |
| Paredes (`yellow_plaster`, `white_stucco_02`, `painted_plaster_wall`, `red_brick`, `white_plaster_02`, `concrete_wall_008`, `blue_plaster_weathered`), porta de aço (`painted_metal_shutter`), telha (`clay_roof_tiles_03`), madeira (`wood_shutter`) | Poly Haven | CC0 |
| Jacarandá (folhas e casca de `jacaranda_tree`; copa e tronco remontados), samambaias, arbustos, vincas, vaso, floreira, banco, cadeira e mesa de bar, lixeira, saco de lixo, poste antigo, armário elétrico | Poly Haven | CC0 |
| Salas atrás das janelas (8 fotos de salas montadas com móveis) | Móveis Poly Haven, montagem nossa no Blender | CC0 |
| Céu e luz (`kloofendal_48d_partly_cloudy_puresky`) | Poly Haven | CC0 |
| Prédios, toldos, sacadas, letreiros (nomes genéricos), grades, faixas, poste e fios, ar-condicionado, bueiros, remendos, escorridos, pétalas | Código do projeto | Do projeto |
| Corredor | Modelo novo do jogo (`public/modelos/corredor.glb`) | Do projeto |

Ficaram de fora: carros (marcas reais), tudo que era do próprio DOWNHILL SF e o ambientCG (o servidor de arquivos dele não está
liberado neste ambiente; as marcas de uso foram desenhadas por código).

## Como funciona

- `gente.js`: os ossos de todos os movimentos ficam numa textura pequena por pessoa; cada pessoa é desenhada por instância, com
  dois níveis de detalhe e cor de camiseta sorteada. Dá para levar para as provas no lugar de `segmentoTorcida` (`src/main.js`).
- `materiais.js`: texturas em camadas (um desenho para todas as paredes, um para todo o chão), vidro com sala atrás, folhagem com
  vento, céu fotográfico que também ilumina a cena.
- `rua.js`: prédios com vãos de verdade, objetos e grades; versão leve (`longe`) para os trechos distantes e para a sombra.
- `marcas.js`: atlas de marcas de uso desenhado por código.
- Regra do projeto mantida: nada na pista na altura da cabeça; árvores e postes só na calçada.

## Peso (medido em 390 × 844, desenhos e triângulos por quadro, sombra incluída)

| Qualidade | Desenhos | Triângulos (menor e maior no trecho) | Só a torcida |
|---|---|---|---|
| Alto | 60 a 64 | 588 mil a 735 mil | 285 mil |
| Médio (padrão no celular) | 42 a 60 | 407 mil a 521 mil | 137 mil |
| Baixo | 36 a 56 | 354 mil a 443 mil | 78 mil |

Para comparar: o limite usado nas provas em qualidade baixa é de 728 desenhos e 729.788 triângulos. FPS em celular de verdade
ainda **não foi medido**: esta máquina não tem placa de vídeo. A própria página mostra o fps no canto.

Download: 5,8 MB no total (2,2 MB são os torcedores e movimentos; 2 MB, o chão).

## Refazer os arquivos

`ferramentas/py/` tem os scripts (Python + Blender como módulo) na ordem: `polyhaven.py` (baixa), `gente.py`, `clipes.py`,
`corrida.py`, `pacote.py` (torcida), `moveis.py`, `jaca.py`, `jaca2.py`, `arvore.py`, `atlas.py`, `emagrece.py`, `objetos.py`
(objetos), `salas.py`, `superficies.py`, `ceu4k.py`. Trabalham numa pasta `./trabalho/`. `ferramentas/foto.mjs` e `pesos.mjs`
tiram foto e medem com o servidor de dev na porta 5191.
