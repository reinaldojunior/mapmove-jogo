# Corredor de Colete (30/11/2026)

**Tirado do jogo em 06/12/2026** (junto com o Corredor liso), a pedido do dono. O `.glb` saiu de `public/modelos/`
(fica no histórico do git); quem tinha escolhido um dos dois volta para o Corredor Mapmove. O método abaixo continua
servindo para outros modelos sem esqueleto.

Modelo do Meshy **sem esqueleto** (~10 mil triângulos, texturas 1024), enviado em pose T/A. Arquivo no jogo:
`public/modelos/corredor-colete.glb` (id `corredorColete` em `PERSONAGENS`).

## Como foi feito

1. **Esqueleto e animações da Corredora Rosa** (`scripts/modelos/transferir-esqueleto.cjs`, roda no navegador com
   Playwright e o servidor do Vite ligado; a Rosa e o modelo novo ficam numa pasta servida, ex.: `public/tmp-novos/`):
   - o modelo novo é posto na altura da Rosa (1,70 m), centrado e com os pés no chão;
   - cada ponto recebe os pesos de osso dos 6 pontos mais perto da Rosa em pose de repouso (encaixe por eixo, para os
     braços abertos caírem nos braços dela);
   - a malha da Rosa é trocada pela nova numa cópia limpa da Rosa, que é exportada com as animações dela
     (corrida, polichinelo, comemoração, salto, caminhada).
   - Cuidado: o esqueleto Mixamo tem uma escala de 1/100 entre a malha e os ossos; o script usa a transformação real
     de repouso (`A0`) e exporta de uma cópia sem `skeleton.pose()` (senão o quadril sai com a escala duplicada).
2. **Marcas apagadas da textura** (`scripts/modelos/apagar-marcas.py`, regiões em `corredor-colete/marcas-apagadas.json`):
   montanha do peito e das costas, texto das mangas, montanha do shorts e das meias, desenhos amarelos do tênis e o
   relógio. Cada região é uma caixa no corpo (metros, pés em y=0, frente +z); só os texels que passam no critério
   (cinza/claro, claro azulado, amarelo ou mais escuro) são pintados com a cor do tecido em volta.
3. **Texturas em WebP** (`scripts/modelos/texturas-webp.py`): 2,6 MB → 1,8 MB.

`animacoes.png`: corrida, polichinelo e comemoração com a textura limpa.

## Os outros dois (corredora de top azul e corredor de camiseta preta)

Vieram com 445 mil e 231 mil triângulos. Reduzir aqui exige refazer a textura, e as roupas escuras ficam com pintas
(o atlas original é picotado). Pedido ao dono: exportar do Meshy com Remesh ~10 mil (como o colete) e repetir os
passos acima.
