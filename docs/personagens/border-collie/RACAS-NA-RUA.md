# Raças do cachorro que cruza a rua (16/12)

Pedido: "em todos os mapas faça uma variação dos cachorros que cruzam as ruas, tem mais modelos no jogo que usei para o
mirim".

- O cachorro que cruza a rua (`cachorro()` em `src/main.js`) sorteia a raça entre as que já baixaram: Border Collie,
  Caramelo, Dobermann, Labrador e Weimaraner (`public/modelos/cao-meshy.glb` e `cao-1..4.glb`, as mesmas da corrida do
  parque). Vale em todas as provas, menos o parque (capivara) e o autódromo (pneu).
- Comportamento, caixa de colisão (1,5 × 0,6 × 0,95 m), gatilho e motivo do tropeço não mudam: só o desenho.
- Peso: as quatro raças somam ~4,8 MB, baixados uma vez (ficam no cache de modelos do app). Fora do parque elas baixam
  ao fundo, sem segurar a largada (`carregarRacas(false)`); até chegarem, vem o Border Collie. No parque a largada
  continua esperando por elas; se já estavam baixando ao fundo, passa a esperar as que faltam. Cada uma tem ~10 mil
  triângulos, como o Border Collie: o desenho não pesa mais, e o número de cachorros na rua é o mesmo.

![Meia 6K: Dobermann, Caramelo e Labrador na mesma rua (teste com seis cachorros parados de propósito)](racas-na-rua.jpg)

Testes: `npm test` e `npm run build` ok; Meia 6K no jogo (seis cachorros forçados à frente do corredor, raças
sorteadas, sem erro na página).
