# Parque Ecológico de Indaiatuba (mundo aberto) — em andamento

Página de teste separada: `/ecologico/`. Não mexe no Taquaral, nas corridas nem no ranking. **Não publicado.**
Primeiro pedaço: **Skate Park e o que há em volta**, como estava **antes da reforma** que começou em 9/11/2026. Corrida prevista: Meia de Indaiatuba (falta o dono confirmar).

## Referências (só consulta; nenhuma foto está no repositório)
Sem Mini World neste parque (decisão do dono).
- Fotos de drone da pista: **sem data**. Uma de cima e uma inclinada deram as medidas; uma rente ao chão e uma mais aberta serviram para conferir.
- Street View de **abril de 2025**: vista da rua, cores.
- Foto aérea recente, **sem data**: cores e itens em volta (quadra, academia, arquibancada pequena, fachada azul do half).
- Prefeitura de Indaiatuba: half pipe com 4 m de altura, flat de 4,2 m, raio de 3,6 m, vão livre de 11,4 m.

## Como foi medido
Cerca de 90 pontos iguais na foto de cima e na inclinada, resolvidos juntos (posição das duas câmeras e dos pontos). A escala vem do vão de 11,4 m. Erro mediano: 0,6 e 0,8 pixel; em metros, alguns centímetros na posição e perto de 10 cm na altura.
As câmeras das outras fotos saíram dos mesmos pontos e estão em `PRE`, em `main.js`: `?foto=cima|inclinada|rua|baixa|aberta|geral` mostra o jogo do mesmo ponto da foto.
Quadro: x acompanha a avenida, z cresce para a avenida, y = 0 no piso. Ainda não ligado ao mapa da corrida.

## Aproximado
Largura e número de degraus das escadas do half; altura da avenida (2,5 m); aparelhos da academia, vagas, carros e árvores; construções do outro lado da avenida (não feitas).
De fora de propósito: logotipos e letreiros (regra de "sem marcas").

## Arquivos
`skatepark.js` (pista: cada peça é um perfil lateral esticado na largura), `entorno.js`, `main.js`. Teste: `test/ecologicoSkate.test.js`.
