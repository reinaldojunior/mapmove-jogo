# Corrida Rústica de Indaiatuba: o que foi construído e o que mudou em relação ao DESIGN.md

Prova `10-corrida-rustica-de-indaiatuba-2027-01-10` (6K e 10K), modo `terra`. **Em construção, não publicada.**
Especificação: [DESIGN.md](DESIGN.md). Aqui fica só o que saiu diferente no jogo real, e por quê.

## Onde está cada coisa

| Arquivo | O quê |
|---|---|
| `src/fazenda.js` | Tabela dos elementos (coordenadas), posição `s` de cada um, superfície do chão, desvio do pelotão, contas do trator, galinhas, quero-quero e lama. Sem Three.js; testes em `test/fazenda.test.js`. |
| `src/fazendaModelos.js` | Plano B (seção 11.5): cavalo, arreio, cavaleiros (batedor, xadrez, amazona), vaca Nelore, quero-quero, ninho, trator, galinha, porteira, pedra e taboa, tudo de blocos. Cavalo, vaca e quero-quero têm ossos com os mesmos nomes do `rigarQuadrupede`, para `animarQuadrupede` servir igual ao modelo do Meshy. |
| `src/poeira.js` | Poeira, barro e fumaça num único `THREE.Points` (1 desenho). |
| `src/som.js` | Passos por superfície e os sons sintetizados da seção 10b.2. |
| `src/regras.js` | `naPoca` (teste em `test/regras.test.js`). |
| `src/main.js` | Bloco "FAZENDA" (antes do cenário do OpenStreetMap) e ganchos em `passo`, `desenharPelotao`, `posicionarCenario`, travessas e `construirOSM`. Tudo atrás de `prova.terra`. |
| `dados/percursos/10-corrida-rustica-de-indaiatuba-2027-01-10.json` | Cópia do percurso (padrão dos outros). |

Modelos do Meshy: `carregarFazenda` procura `/modelos/cavalo.glb` e `/modelos/vaca.glb` (HEAD; o Vite devolve o
`index.html` para arquivo que não existe, por isso confere o tipo). Se existirem, entram no lugar do plano B
(`rigarQuadrupede` com 2,15 m e 1,75 m; o cavaleiro de blocos senta na altura do lombo medida no modelo). Sem eles,
plano B, sem erro no console.

## Diferenças em relação ao DESIGN.md

1. **Posição dos elementos (critério 1, tolerância de 15 m)**. O `s` vem da coordenada (`pista.passagensPerto`),
   como a seção 2 manda, mas no jogo ele fica até ~50 m longe de `fração × total`: o `s` do jogo é ~2% menor que o do
   GPS e a diferença não é uniforme (a pista do jogo junta as idas e voltas). A coordenada é a referência certa; o
   teste confere 55 m da fração e a ordem da tabela.
2. **Trator J8 do 10K não aparece**. Ele cai em s ≈ 4020, a 20 m do posto de água padrão de 4 km (a prova não tem
   posto marcado no KML, então os postos são a cada 2 km). Pela regra 1.2 (elemento a menos de 40 m de um posto é
   pulado, sem mudar de lugar), o 10K fica com **4 tratores** e não 5. A travessa de terra dele também não é desenhada.
3. **Ida e volta coincidem em alguns trechos**. A pista do jogo junta passagens repetidas (6K 1200–1600 com
   4735–5085; 10K 100–500 com 9311–9715 e 1250–1300). Ali as duas passagens são a mesma estrada (0 m), e não
   paralelas a 14–24 m como a tabela supunha. Nada mudou de lugar; a conferência dos cavaleiros (`pertoDe ≥ 11 m`,
   empurra até 16 m) continua valendo.
4. **Asfalto da rodovia**. Calculado no jogo pela via `primary` do mapa (seção 10b.1): 6K **5960–6250 m** (fração
   0,953–0,999, o DESIGN esperava 0,922–0,998). No 10K o jogo não encontra trecho: a reta final passa a 11–13 m da
   rodovia (a pista do jogo usa a estrada da ida), então o 10K termina todo na terra. O asfalto do 6K é desenhado por
   cima da terra (opcional O8) e tem passo de asfalto e nenhuma poeira.
5. **Retornos de 140° viram curva automática na fazenda**. O 10K tem dois retornos fechados (~7515 m e ~8500 m).
   A 4:00/km o robô de teste (o mesmo usado nas outras provas) saía da pista nos dois e tomava 2 penalidades, com ou
   sem os elementos novos: era do traçado. `curvasGuiadas()` passou a valer também para `prova.terra` (já valia para
   o autódromo e o percurso ajustado): retorno acima de ~100° é feito sozinho, com staff e cones na curva, e nada é
   sorteado de 70 m antes a 40 m depois de cada curva. Com isso, 10K e 6K inteiros a 4:00/km com 0 penalidade.
6. **Quero-quero colado no calcanhar**. A 3,2 m atrás do corredor (DESIGN) ele fica fora da câmera (a câmera está
   7,6 m atrás e 4,3 m acima; o chão a 4,4 m dela está abaixo do quadro). Passou a 0,6 m atrás e 1,0 m para o lado do
   ninho, onde aparece ao lado do pé. Saltinho de 0,09 m (e não 0,15) para a asa aberta nunca passar de 0,55 m.
7. **Proporções do plano B**. Galinha: o DESIGN pede esfera 0,3 × 0,24 × 0,22 e 0,6 m × 0,55 m; com a cabeça e as
   pernas, o corpo ficou com raios 0,22 × 0,17 × 0,16 para fechar 0,6 m de comprimento e ≤ 0,55 m de altura.
   Cavalo: pescoço mais baixo para as orelhas ficarem em 2,15 m (com o pescoço do esboço passavam de 2,4 m).
8. **Tamanho da poeira**. O tamanho do ponto usa a escala física da câmera (altura da tela ÷ (2 × tan(fov/2))) em
   vez do 300 fixo: com 300 a partícula ficava do mesmo tamanho em qualquer celular e muito pequena em tela alta.
   O vento leva a poeira para o lado contrário de onde ele vem (`clima.ventoDe` é a direção de onde sopra, como em
   `fatorVento`), a 0,3 × a força.
9. **Pelotão e o batedor**. O cavalo anda; o pelotão o alcança por trás. Além do desvio da seção 3 (0 a 6 m antes),
   `desviarPelotao` ganhou `atras` (6 m depois) e há uma trava dura: ninguém fica a menos de 1,05 m de lado do cavalo
   dentro de ±3,5 m. Sem isso, NPC atravessava o cavalo nas ultrapassagens.
10. **Quem anima o quero-quero e as galinhas**. O DESIGN põe a perseguição no `anima(t)`; aqui a lógica (gatilhos,
    avisos, sons, pontos) fica num `passo(dt, vMundo)` da entidade, chamado no laço de `passo()` antes do `anima`,
    que só mexe nos ossos. Mesmo resultado; o `passo` recebe o `dt` real (o `anima` só recebe o relógio).
11. **Galinhas**: o bando inteiro é um grupo `decor` que desenha as 8 aves (3 `InstancedMesh`); cada ave é uma
    entidade sem objeto (`tipo: 'galinha'`) só para a colisão. Ao espalhar, elas usam campos próprios (`fs`, `fd`) e
    não `vs`, que o laço geral de entidades já usa para mover carros.
12. **Orçamento (seção 12)**. Medido no jogo com `__dbg.orcamento()` (desenha com e sem os objetos da fazenda),
    qualidade alta: pior trecho do 10K (vaca + trator + batedor + carreadores, s ≈ 2140) **+24 desenhos** e
    +12,8 mil triângulos; mais triângulos em s ≈ 300 (torres + cabos + cavaleiros): +8 desenhos, +28,8 mil.
    Qualidade baixa: +5 a +14 desenhos. Para caber nos 25: as duas rodas de cada eixo do trator são uma malha só
    (giram juntas), rodas, porteira, placa, pedras e taboas não fazem sombra, carreador a mais de 300 m some, e a
    sombra de contato dos bichos só aparece quando não há sombra de verdade (qualidade baixa).
13. **Extras feitos**: O8 (asfalto da rodovia, item 4), O1 (arco de eucalipto com a tábua `LARGADA · CHEGADA` e
    estacas de km em `d = +9`), O3 (placa da Rota dos Cavaleiros e do antigo ramal, com dormentes e trilho) e O4
    (6 torres treliçadas de 32 m em `InstancedMesh` e cabos em `LineSegments`). Nos cabos a flecha ficou em 2,5 m
    e não 4 m: com 4 m o condutor mais baixo (21 m) descia a 17 m no meio do vão, abaixo dos 18 m pedidos. A placa
    usa a primeira passagem do percurso perto do guidepost (a ida).
14. **Não feito (opcional ou só visual)**: relincho (sem arquivo, o DESIGN manda não sintetizar), "toc" de NPC na
    ponte, desvio visual de NPC perto de galinha, charrete do cronômetro, O2, O5, O6, O7 e O9.

## Testes

- `npm test`: 342 testes (332 de antes + 10 novos: 1 em `regras.test.js`, 9 em `fazenda.test.js`).
- Robô (`rob-fz.mjs`, passo fixo de 1/60 s, pace 4:00/km, desvia de obstáculo e pula galinha): ver o relatório final
  da etapa no ESTADO.md.
