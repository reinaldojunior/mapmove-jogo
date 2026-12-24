# Corrida da Virada: prédios comuns com janela, loja e telhado (23/12/2026)

Autorizado pelo dono do projeto em 23/12/2026 ("Os prédios vão ficar assim mesmo? Tá feio" → "Faça isso"): refazer os prédios da
prova inteira, só na branch, sem publicar e sem créditos. Desde 24/12 são o padrão da prova; `?cidade=original` mostra como era.

Código: `src/cidade/fachadasArte.js` (desenhos) e `src/cidade/fachadas.js` (volumes, material, luz das lojas, cimento).
Teste: `test/fachadas.test.js`.

## Como funciona

- **O que é real**: contorno, posição e altura de cada prédio, do OpenStreetMap (6,6 mil). **O que é inventado**: fachada, cor, lojas e
  luzes. São tipos genéricos, não cópias dos prédios de verdade; os nomes das lojas são só o ramo (PADARIA, CAFÉ, LIVRARIA…), sem marca.
- **Desenho por código**: 26 imagens de 256 px (128 px na qualidade baixa), cada uma um vão × um andar. Nada é baixado.
- **Tipo pelo bairro e pela altura**: Centro com prédio antigo e moderno de concreto; Pacaembu, Bom Retiro e Bela Vista com residencial de
  sacada e janela, e sobrado; Paulista com torre de vidro. Os metros de cada bairro estão em `BAIRROS`.
- **Vãos inteiros**: o número de janelas é arredondado por fachada, então nenhuma é cortada na quina. Fachada curva conta como uma só.
- **Janela acesa**: sorteio por janela, com um cômodo falso atrás do vidro que anda conforme o olhar.
- **Parede encostada em outro prédio** é cega (empena), como na cidade.
- **Detalhe por distância da pista**: até 45 m, marquise, toldo, sacada e luz da loja na calçada; até 60 m, cornija; até 160 m, térreo com
  loja ou portaria; além disso, só janelas. Casa de máquinas, caixa-d'água e antena até 260 m.
- **Cimento no lugar da grama** entre os prédios (`mapaCalcado` + `mundo.calcar`). Parque, mata, gramado e água do mapa continuam como eram.
- **Nada na pista**: nenhuma parede, toldo ou sacada chega a menos de 7,9 m do eixo (o teste mede a prova inteira). Sem colisão.
- **Área do Theatro**: os volumes lisos saíram dos GLB. `scripts/cidade/fachadas.py` grava só o contorno em `indice.json` (`predios`) e o
  jogo levanta as paredes igual ao resto da prova.

## Peso

Desenhos e triângulos por quadro, com a versão anterior (só pontos turísticos) entre parênteses:

| Metro | Desenhos | Triângulos |
|---|---|---|
| 20 (Paulista) | 544 (537) | 1,12 mi |
| 7.500 | 325 (310) | 0,54 mi |
| 8.100 (São João) | 737 (718) | 1,09 mi |
| 10.420 (Copan) | 425 (402) | 0,84 mi |
| 11.600 (Theatro) | 190 | 0,40 mi |
| 13.090 (Brigadeiro) | 393 (376) | 0,90 mi |
| 15.080 (Paulista) | 661 (630) | 1,18 mi |

De 1 a 6% mais desenhos; os triângulos ficam na mesma faixa de antes (até 1,14 mi). Um material só, um desenho por quarteirão de 240 m.
Montagem ~1 s no computador de teste, uma vez, durante o carregamento. Memória: ~32 MB de geometria e ~9 MB de imagem.
**No celular do usuário (Samsung, qualidade baixa): 22 a 25 FPS** nos km 12,2 e 12,5, com esta versão. Pouco: ver abaixo.

## Alívio para o celular (`src/cidade/leve.js`)

O gargalo é o processador: três quartos do quadro eram o navegador percorrendo ~3 mil objetos e mandando ~500 desenhos. Medido no km 12,3,
qualidade baixa, com a corrida andando:

| | Antes | Agora |
|---|---|---|
| Objetos na cena | 4.946 | 3.408 |
| Desenhos por quadro | 506 | 407 |
| Tempo do código por quadro (computador de teste) | 11,8 a 12,5 ms | 7,7 a 8,6 ms |

- Cones, fiscais e faixa de cada esquina, postes e comércios do mapa: peças iguais num desenho só. Picape do cronômetro: 87 peças → uma por cor.
- O que nunca se move não é mais percorrido a cada quadro (`congelar`). Esquina a mais de 320 m não é desenhada (o cone teria 2 pixels).
- Saíram os prédios genéricos coloridos do cenário antigo: os do mapa já estão lá.
- Na qualidade baixa, a HUD fica sem o desfoque atrás das pílulas e botões.
- Tudo só com `?cidade=nova`. As fotos de antes e depois diferem em 0,03% dos pontos (o granulado sorteado do asfalto).
- `?fps=1` mostra também "código X ms": se for quase o quadro inteiro, o limite é o processador; se for pouco, é a placa de vídeo.
- **Falta medir de novo no celular.**

## Ladeira

O prédio tem um piso só (o canto mais perto da pista), mas perto da prova cada loja assenta na altura da rua dela, em degraus, e a sobra em
cima vira mais um andar de janela. Sem isso as lojas ficavam penduradas acima da calçada (km 11,8).

## Limites conhecidos

- Quem define altura e contorno é o mapa: prédio sem altura no mapa usa a estimativa de sempre.
- A paisagem dos parques é a do jogo, igual à de antes. O canteiro central só ganhou um verde mais escuro à noite (`CANTEIRO_NOITE` em
  `src/main.js`, só com `?cidade=nova`).
- A marquise fica numa altura só, mesmo em ladeira.
