# Interlagos (corrida-em-interlagos) — modo realista

Percurso: volta do autódromo no sentido da F1 (4K = 1 volta, 8K = 2, 12K = 3), largada na reta dos boxes.
Percurso em `public/locais/corrida-em-interlagos.json` (raceway do OSM, `scripts/percurso/volta-interlagos.py`).

## O que tem
- Mundo Real (relevo Copernicus, cobertura WorldCover, satélite Sentinel S2A_23KLP_20261103), `public/mundo/corrida-em-interlagos/`.
- Camada urbana (150 m em volta: casas, ruas, lagos) e malha 4K/8K/12K em `public/urbano/corrida-em-interlagos/`.
- Sem pneus e sem eucaliptos na pista; sem árvores até 170 m da pista (pedido do dono: "nem tem árvore lá").
- Pista de F1: asfalto liso, **sem tracejado, sem linha azul e sem acostamento**; beira de grama; **zebras vermelhas e
  brancas só no lado de dentro das curvas** (giro > ~11° em 40 m). Ruas internas (boxes, kart) sem calçada de concreto.
  Código: `zebrasDoAutodromo`, `matPistaF1`, `matBeiraF1` em `src/main.js`; `autodromo` em `src/construcoesUrbanas.js`.

## Inspetor (modo do jogo publicado, 4K)
22 trechos de fresta-urbana (151 m², ≤ 200 m da prova) e 2 urbano-rente-calcada (≤ 4 cm); 0 chão-sobre-pista,
0 asfalto-sobreposto, 0 calçada-sobre-asfalto. 8K: 14 chão-sobre-pista (≤ 16 cm) e 1 urbano-sobre-pista (16 cm).
Robô: 4K/8K/12K chegam ao fim, 0 penalidades, 0 erros de página.

## Pendências
- Telhados brancos longos dos boxes, arquibancadas da reta e faixas verde/branca de escape (referência: foto aérea
  da Wikipedia, só como referência, não está no repositório).
- Rodar o inspetor também em 8K/12K no modo do jogo depois da última mudança visual (só 4K foi refeito).

## Auditoria com agentes (24/12/2026)
Cinco agentes olharam a volta inteira (0–1450, 1450–2900, 2900–4293 m), as voltas 2 e 3 com chuva e efeitos, e o código. Só análise; os
consertos abaixo foram feitos depois, juntos. **Traçado, distância, altimetria, física, penalidades, recordes e ranking não mudaram.**

| Defeito | Causa | Conserto |
|---|---|---|
| Ruas internas do mapa abriam a faixa verde e pareciam continuação da pista (17 lugares; pior: 1,88 km, saída da Ferradura) | camada urbana chegava até 7,4 m do eixo | no autódromo elas param a 18 m e não atravessam arquibancada nem boxes (`CORTE`, `livreDasEstruturas`) |
| Tiras pretas e rampas soltas cortando as colinas | parede em pé da beira da rua com a luz invertida; altura das ruas somava a rampa entre trechos duas vezes | luz de chão na beira, sem a segunda soma, no máximo 60 cm acima do chão |
| Paredões no meio do morro (até 17,9 m em 1 m) | a rampa entre dois trechos só procurava o vizinho a 25 m | procura até 100 m (`circuito` em `src/mundoReal.js`) |
| Corredor no ar ou enterrado nas voltas 2 e 3 (até 31 cm) e chão por cima da faixa verde | a altura da volta repetida copiava a amostra mais perto | altura interpolada da 1ª volta |
| Torcida enterrada no km 3 (até 1,6 m) e atravessando o muro da reta | aterro de rua até 9 m do eixo; reserva do muro começava 5 cm depois da grade | as ruas não mexem no chão até 12 m do eixo; reserva desde 7 m |
| Safety car atravessava o muro dos boxes em toda volta | muro sem abertura | vão de entrada em 221–253 m, com a frente do carro virada para ele |
| Quem já chegou seguia reto e atravessava o muro | posição reta depois do total | segue pela pista (só desenho) |
| Pista seca na chuva | o material da pista de corrida ficou fora da troca | brilho e cor de molhado |
| Faixa verde e linha branca sumiam 33 m antes da chegada | a conta de largura cedia lugar à "rua atrás da largada", que aqui não existe | largura inteira no desenho (`emendaDaVolta`) |
| Curvas de 1,63, 1,80 e outras sem leitura; cones de rua no lugar | | placas de seta azul e amarela por fora, sem pneu e sem nome de curva |
| Fiscais enterrados (até 4,8 m) | altura da pista, não do chão | altura do chão, a no máximo 11 m do eixo |
| Pórtico sumia na virada das voltas; pelotão só aparecia no "VAI"; arco-íris fora do quadro; "MAPMOVE" espelhado na passarela; tela do alambrado virava pontinhos; quadriculada a 25 cm do chão; placas de praças do bairro | | corrigidos |
| Sem o arquivo do mapa: ruas genéricas cruzando a pista, sem telão nem helicóptero | | corrigido |
| Celular: a cena era desenhada de novo para o telão mesmo com ele atrás do corredor; fiscais recriados a cada largada | | só com telão no quadro; bonecos reaproveitados |

Medido depois: corredor a no máximo 3 cm do asfalto nas três voltas (antes 31 cm); inspetor em 4K e 8K com 0 rua ou chão sobre a pista, 0 árvore em
rua interna (antes 28) e só frestas pequenas longe da pista; física igual à do ar: com o mesmo
sorteio, a versão de publicação e a do ar dão a volta idêntica a 3:00, 4:00 e 5:00/km (posição e penalidades). Nas outras provas as alturas
e a geometria saem iguais (o que mudou só liga em Interlagos).

Itens novos no inspetor (só Interlagos): `rua-na-beira`, `corredor-fora-do-asfalto`, `degrau-no-morro`, `fiscal-enterrado`.

Decisão do dono, não mexido: contador "Volta 2/3" no painel (recurso novo); 8K e 12K terminam ~6 m antes do pórtico e o 4K ~2 m depois
(vem do comprimento do percurso).
