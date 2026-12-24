# Corrida da Virada: revisão da prova inteira (24/12/2026)

Quatro agentes percorreram a prova (0 a 4, 4 a 8, 8 a 12 e 12 a 15,3 km) e um leu o código antes de publicar. Tudo abaixo vale só para a
cidade nova: `?cidade=original` e as outras provas continuam iguais. Percurso, GPS, altimetria, física, colisões, penalidades, recordes e
ranking não mudaram: são todas correções de desenho.

| Onde | O que se via | Causa | Conserto |
|---|---|---|---|
| Prova toda | Morros e valas com casas subindo ladeira | O relevo de satélite inclui o topo dos prédios | `src/cidade/relevo.js`: tira os prédios (janela de 260 m) e acerta pela altitude do percurso. Ladeira falsa acima de 5%: de 12,7% da prova para nenhuma |
| 3,70 km | Parede de asfalto na calçada | O Minhocão está no mapa por cima da prova e descia até o chão | O pedaço que cruza a prova saiu (`semAArea`, `src/cidade/index.js`) |
| 5,9 a 6,4 km | Parede verde ao lado | A outra pista da avenida está no mapa como ponte | Ponte que corre ao lado da prova vira rua comum |
| Esquinas | Emenda reta clara/escura | Dois asfaltos diferentes | Um só (`asfaltoDasFaixas`) e quina em leque |
| 8,19 e 10,99 km | Linha azul atravessando a rua | A prova passa duas vezes na esquina | A linha de uma passagem some dentro da rua da outra (`naRuaDeOutra`) |
| 14 bocas de rua (ex.: 4,45 e 12,46 km) | Rua do mapa terminando embaixo da calçada, ou num vão de grama | Na rua que cruza a prova os dois lados se anulavam e a calçada não abria | Cada lado abre por si e o asfalto vai da pista até a rua (`bocasDaCalcada`, `desenharFita`) |
| 10,0 e 11,0 km | Perna do pórtico e semáforo na pista | Caíam na curva | `lugarDoPortico` e `lugarDoSemaforo` (só o desenho anda; o km conta no mesmo ponto) |
| 15,3 km | Mato e casa na rua depois da chegada | O terreno do satélite subia ali | `src/cidade/pontas.js` |
| Largada | MASP sozinho num gramado | O mapa da prova não chega até lá | `src/cidade/avenidaMasp.js`: avenida, calçadas, postes, parque e prédios em volta |
| Prova toda | Sol e nuvens claras de noite, luz de loja acesa na neblina, prédio cego | Regras feitas para o dia | `src/ceu.js`, `src/cidade/leve.js`, `src/cidade/fachadas.js` |
| Rede ruim | Prova sem prédios se um arquivo não baixasse | Erro no carregamento | Sem os modelos da cidade a prova abre no cenário original; sem o mapa, na cidade nova com prédios genéricos |

## Inspetor e robô

| | Antes da revisão | Agora |
|---|---|---|
| Inspetor, trechos com defeito na prova inteira | 340 | 341, todos de encaixe entre ruas vizinhas |
| Chão, rua, prédio ou poste em cima da prova | 2 trechos depois da chegada | 0 |
| Robô perfeito, 3:00/km | 0 saídas | 0 |
| Robô que guia como gente, 5:00/km | 0 | 0 |
| Robô que guia como gente, 3:00/km | 20 | 16 |

Três itens novos, só na cidade nova: `poste-na-pista`, `predio-sobre-pista` e `parede-ao-lado`.

## Ficou como está

- A reta final cruza a Paulista na diagonal: é o traçado do GPS. Mudar exige autorização.
- O posto de água do km 10 fica em parte na rua: o corredor interage com ele.
- Faixa de pedestre torta em 11,99 km, pedaço de grama no asfalto em 12,44 km e calçada um pouco alta em 14,5 km: pequenos, só desenho.
- Falta medir a fluidez no celular (`?fps=1`) perto dos km 2, 12,2 e 12,5.
