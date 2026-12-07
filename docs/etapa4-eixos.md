# Etapa 4: pace em eixos (Ritmo, Resistência, Recuperação e Forma da semana)

Branch `etapa4-eixos`, criada a partir da `etapa3-missoes` (fcd01be). Nada publicado, nada aplicado no Supabase: esta
etapa não precisa de mudança no banco.

## Escolha principal: só bônus, nada piora

A auditoria deixou para você decidir "quanto o Elite pode demorar". Para não decidir por você, esta etapa **não mexe
no XP, nos níveis, no pace dos degraus nem no prazo até o Elite**. Os eixos novos só dão bônus pequenos: quem joga como
hoje tem o jogo de sempre, e quem treina de um jeito específico ganha uma vantagem pequena e explicada.

## Antes

- Uma só alavanca: o XP define o pace. Os 40 treinos têm tipo (leve, forte, longo, regenerativo), mas o tipo era só
  texto.
- Energia quebra abaixo de 30%, gasto fixo, gel +35 e isotônico +15 para todos.
- Parado 3 dias: perde 20% do degrau por dia, igual para todos.

## Depois

| Eixo | Sobe com | Efeito (máximo com 5 "degraus" de bônus) |
| --- | --- | --- |
| Ritmo | Todo XP, como hoje | O pace do nível, sem mudança |
| Resistência | Treinos longos (100% do XP do treino), leves (25%), provas de 10K concluídas (50% do XP), 21K e 42K (100%), atividade de 8 km ou mais no Strava (10 por km) | Energia só quebra abaixo de 30% − 2 por degrau (até 20%) e gasta 1% menos por degrau (até −5%) |
| Recuperação | Treinos regenerativos (100%), leves (25%), treino do dia com 3+ dias seguidos (+20%) | Perde 10% menos forma parado por degrau (até −50%); gel e isotônico dão 2% mais energia por degrau (até +10%) |
| Forma da semana | Dias ativos nos últimos 14 (treino do dia, corrida de 1 km ou mais, Strava) | 6 dias: pace 1% mais rápido; 10 dias: 2% |

- **Degrau de bônus:** os pontos extras de Resistência ou Recuperação divididos pelo custo do degrau atual de XP. Ou
  seja: quanto de "nível" a mais aquele lado do corpo tem.
- **Teto:** 5 degraus de bônus (−5% de gasto, por exemplo). Nada decide a corrida sozinho.
- **Na tela:**
  - o painel do treino ganhou o cartão "Sua evolução", com os 4 eixos e o efeito de cada um em palavras;
  - cada treino diz o que treina ("treina Resistência"), inclusive no pop-up do dia;
  - a conclusão do treino e o fim da corrida mostram "🫁 Resistência +N" e "💤 Recuperação +N";
  - o pace da home já inclui a Forma da semana.

## Simulação de 80 dias (código, não jogadores reais)

Mesmas rotinas da auditoria: novato (só o treino grátis), médio (treino + 10K perfeita 3 vezes por semana) e veterano
(treino 6 dias, 21K perfeita 2 vezes por semana e Strava 10 km em 5 dias).

| Perfil | Nível no dia 80 (antes = depois) | Elite (antes = depois) | Resistência | Recuperação | Forma | Pace com a forma | Energia no fim de 21K sem gel |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Novato | Sub-elite 8, 15.656 XP | não chega | +1,7 (quebra 26,6%) | +3,9 (perda −39%, gel +7,8%) | 14/14, +2% | 3:51 → 3:46 | 32% → 33% |
| Médio | Elite 7, 37.346 XP | dia 46 | +2,0 | +3,5 | 14/14, +2% | 3:18 → 3:14 | 42% → 43% |
| Veterano | Elite 8, 46.334 XP | dia 37 | +4,3 (quebra 21,5%) | +3,0 | 12/14, +2% | 3:14 → 3:10 | 43% → 46% |

XP, nível e dia do Elite são idênticos aos da Etapa 3 (rodei a mesma simulação nas duas branches). O ganho fica em
1–3% de energia ao fim de uma 21K e até 2% de pace, mais a quebra mais tarde e a perda de forma menor.

## Dados

- Campo novo no perfil: `eixos: { res, rec, dias }`. `res` e `rec` são os pontos extras; `dias` guarda até 28 dias
  ativos.
- Conta antiga começa com tudo em zero: efeito nenhum, igual a antes. Nada é convertido nem perdido.
- O XP nunca é alterado pelos eixos.

## Arquivos

- `src/eixos.js` (novo): ganhos por tipo, bônus em degraus, efeitos, Forma da semana e textos da tela.
- `src/regras.js`: `gastarEnergia` (opção `fator`), `fatorEnergia` e `velocidadeAlvo` (quebra configurável). Os
  padrões são os de antes.
- `src/perfil.js`: `xpComDestreino`, `registrarCorrida` e `aplicarStrava` aceitam `fatorPerda` (padrão 1 = antes).
- `src/main.js`: efeitos aplicados na largada (energia, quebra, gel, isotônico e pace com a forma); eixos registrados
  no treino, na corrida e no Strava; cartão "Sua evolução".
- `index.html`, `src/style.css`; `test/eixos.test.js` (7 testes).

## Limitações e decisões em aberto

- **Forma da semana** foi feita só como bônus (0 a +2%). A auditoria sugeria ±3% e trocar a regra dos 3 dias parado;
  isso pune quem joga pouco e mexe no equilíbrio, então ficou para você decidir.
- **Pelotão:** continua acompanhando o pace do jogador (com a forma). O "pelotão com nível próprio por divisão" é da
  Etapa 5.
- **Alerta do servidor:** a proteção da Etapa 1 marca (sem punir) `pace_acima_do_nivel` quando o pace fica abaixo de
  85% do pace do nível com gel. Gel o tempo todo + tênis de carbono + forma de 2% pode chegar perto desse limite. Isso
  só aparece na auditoria, sem efeito no ranking.
- **Maestria** depois do Elite (estrelas por eixo) é da Etapa 7.
- O bônus é medido pelo custo do degrau atual: quem sobe de nível sem treinar o eixo vê o bônus diminuir aos poucos.
  É de propósito: o eixo precisa acompanhar o nível.
