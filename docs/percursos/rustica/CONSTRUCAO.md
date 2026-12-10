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

## Revisão (10/12/2026)

Folha de contato: [revisao.png](revisao.png). Commits da revisão: ver `git log` depois de 33071fe.

**O que foi conferido e está certo**: tudo novo atrás de `prova.terra` (diff desde o `main`); a `curvasGuiadas()` só
liga para `prova.terra` (fica, confirmado pelo dono); nada na altura da cabeça (arco a 4,6–5,9 m como o pórtico,
cabos a ≥ 18 m, placas e estacas em d = 9, cavaleiros a 11–16 m, fora da cerca); bichos, cavaleiros e bandeira sem
logo. Troca de prova na mesma sessão (Rústica → Meia de Indaiatuba, comparada com a Meia aberta do zero): nenhum
objeto da fazenda visível, poeira escondida, batedor escondido, moto e carro líder de volta, travessas normais,
asfalto e árvores normais; a única diferença na cena era o `InstancedMesh` dos cones (criado na primeira vez que
sai um cone, em qualquer prova). Sons em loop param no `pararLoops` (chegada, sair, recomeçar).

**Problemas achados e corrigidos**

| Gravidade | Problema | Correção |
|---|---|---|
| alta (visual) | Cavaleiro de blocos: o tronco ia até a altura da cabeça e a escondia; o chapéu (aba de 1,04 m) parecia flutuar; as faixas refletivas do batedor (raio 0,42 m num tronco de 0,2 m) pareciam discos | tronco até os ombros, pescoço, cabeça inteira acima dele, aba de 0,52 m e copa encostada na cabeça; faixas rentes ao colete; ombros e osso do braço ajustados |
| média | Batedor andava colado na vaca (d = 1,2 fixo, a 0,45 m dela) e atravessava a poça | `FZ.dDoBatedor`: passa no d livre (1,2 m de folga) de vaca, bezerro, poça e trator parado, a 1,5 m/s de lado; o pelotão desvia do d atual dele, dos dois lados (antes só checava a direita). Teste novo |
| média | Cabeça da vaca quadrada; barbela era uma placa reta | testa, cara e focinho arredondados; barbela elipsoide |
| média (desempenho) | `tabuaComTexto` com 6 materiais: cada face era um desenho (placa da Rota 13 desenhos, cada estaca de km 7, arco 7); o pior trecho do 10K dava **+25** | um material nas 6 faces; os dois lados do carreador numa malha só. Pior trecho do 10K agora **+14** desenhos (+14,2 mil triângulos); s ≈ 300 (torres e cabos): +8 e +20 mil |
| média | Quero-quero 0,6 m atrás do pé ficava embaixo do aviso "Corre!" no pé da tela | corre ao lado do pé, 0,9 m à frente e 1 m para o lado do ninho |
| baixa | Respingos de barro (0,12–0,22 m, marrom quase da cor da estrada, borda macia) quase não apareciam | 0,2–0,32 m, mais escuros, borda dura, sobem mais; 16 por pisada (6 freando). Espelho d'água da poça menos cinza e com 14 lados |
| baixa | Geometria e textura próprias não eram descartadas (galinhas, ninho, arco, estacas; carreadores montados duas vezes por prova) | `descartar` na entidade (chamado ao sair da lista e no `limparEntidades`) e descarte dos carreadores de terra no `definirTravessas` |

**Resultados**: `npm test` 343 passando (era 342; +1 do batedor); `npm run build` ok. Robô a 4:00/km: 6K e 10K até
a chegada com **0 penalidade** (10K rodado 4 vezes; tropeços só em cachorro, cone e ciclista sorteados, e uma vez no
trator, que o robô não prevê sempre). Console sem erro. iPhone 13 (6K) e Pixel 7 (10K) emulados: largada sem erro.

**Para o dono decidir**: modelos do Meshy do cavalo e da vaca (o plano B fica até lá); a cabeça do cavalo de blocos
ainda é uma caixa (não foi pedido mexer); na qualidade baixa a poeira tem só 48 partículas e a poeira do batedor e
dos NPCs recicla os respingos em ~0,5 s.
