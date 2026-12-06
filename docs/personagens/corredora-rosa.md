# Corredora Rosa (30/11/2026)

Modelo enviado já com esqueleto (padrão Mixamo, 24 ossos, ~10 mil triângulos, texturas 1024) e só duas
animações (`Running`, `Walking`). Arquivo no jogo: `public/modelos/corredora-rosa.glb` (id `corredoraRosa`).

O que foi feito (scripts em `scripts/modelos/`, rodar com as dependências `@gltf-transform/*`, `draco3dgltf` e `sharp`
instaladas numa pasta à parte):

1. `logo.mjs entrada.glb saida.glb 0.70 1.02 0.17 0.14`: apaga o texto claro do shorts (faixa de 0,70 a 1,02 m),
   pintando a textura de cor com a média dos vizinhos. A patinha do top ficou (não é marca).
2. `anim.mjs alvo.glb public/modelos/corredora.glb saida.glb Run_02,jumping_jacks,Cheer_with_Both_Hands_Up,Run_Jump_and_Roll Walking`:
   copia as animações da Corredora osso a osso (mesma ordem dos 24 ossos; nomes diferentes). Só o quadril anda,
   na proporção da altura do quadril (1,023).
3. `tex.mjs entrada.glb saida.glb 80`: recomprime as texturas (3,2 MB → 0,7 MB).
4. **Braços alongados (06/12/2026)**: `alongar-bracos.mjs entrada.glb saida.glb 1.3 1.4` (braço × 1,3, antebraço × 1,4).
   Estavam curtos perto das pernas (braço 17 cm e antebraço 15 cm, contra 23 e 26 cm na Corredora, com a mesma altura
   e pernas parecidas): o punho ficava bem acima do quadril. Agora 22 e 22 cm, punho na altura do quadril. Ossos e
   malha andam juntos (a mão não aumenta nem engrossa); as animações só giram os ossos do braço e continuam iguais.

`animacoes.png`: corrida, comemoração e polichinelo copiados para o modelo novo.

Os outros três modelos enviados junto (corredora de top azul, corredor de camiseta preta e corredor de colete azul)
não têm esqueleto e têm logos (de marca esportiva e de montanha) e relógio; dois deles têm 230 mil e 445 mil
triângulos. Ficaram de fora por enquanto.
