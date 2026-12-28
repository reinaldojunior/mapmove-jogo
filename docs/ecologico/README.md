# Parque Ecológico de Indaiatuba (mundo aberto) — em andamento

Página de teste separada: `/ecologico/` (`ecologico/index.html`). Não mexe no Taquaral, nas corridas nem no ranking. **Ainda não publicado.**
Primeiro pedaço: **Skate Park e o que há em volta**. Corrida onde o parque deve aparecer: a Meia de Indaiatuba (6K, 10K e 21K passam dentro dele); falta o dono confirmar.

## Referências (só consulta; nenhuma foto está no repositório)
Sem Mini World neste parque (decisão do dono). Fontes: fotos de drone da pista (6, **sem data**, pista pintada de azul), Street View de **abril de 2025**, Street View de **outubro de 2016** (só a arquibancada),
foto de drone do conjunto (**sem data, recente**, usada para cores e entorno) e satélite do Google (**sem data, antigo**: mostra a pista de antes do half atual; não usado para cores).
Dados da Prefeitura de Indaiatuba: o **half pipe** tem 4 m de altura, flat de 4,2 m, raio de 3,6 m e vão livre de 11,4 m. A pista **fechou para reforma em 9/11/2026** (reabre no 1º trimestre de 2027, com uma pista de freestyle anexa).
A réplica é da pista **como estava antes da reforma**.

## Medidas
- **Escala**: vão de 11,4 m do half = 212 px na foto de cima → 18,6 px por metro (`ESCALA` em `skatepark.js`). Conferido sobrepondo a foto e o jogo.
- Quadro: x para a direita da foto de cima, z para baixo, origem no canto de cima à esquerda. Para pôr no mapa real, girar para a avenida (≈ 21° a oeste do eixo norte-sul) e usar o centro do "Centro de Esportes Radicais" do OpenStreetMap (−23,0880, −47,2250). Ainda não ligado.
- **Aproximado**: alturas (vêm das fotos de rua), rampas e ledges (formas simplificadas), degraus das escadas do half (20 de 0,2 m), logotipos da Prefeitura (deixados de fora), **posição e tamanho da quadra, da academia, do estacionamento e da arquibancada pequena**, árvores, número de carros.

## Arquivos
`ecologico/skatepark.js` (pista), `ecologico/entorno.js` (cerca, arquibancada, quadra, academia, estacionamento, painéis solares, avenida), `ecologico/main.js` (cena e câmeras `?foto=cima|drone|rua|geral|quadra|half`).
Teste: `test/ecologicoSkate.test.js`. Rodar: `npx vite --port 5191 --strictPort` e abrir `/ecologico/`.
