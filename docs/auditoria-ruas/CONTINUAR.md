# Para continuar (passagem de sessão)

Branch: `claude/malha-unificada` (repo reinaldojunior/mapmove-jogo). Ler nesta ordem:
1. `CLAUDE.md` (regras do projeto; inspetor antes de publicar cenário)
2. `docs/auditoria-ruas/MALHA-6K.md` (malha unificada na 6K inteira de Indaiatuba, aprovada como candidata)
3. `docs/auditoria-ruas/MALHA-10K.md` (estado atual: a 10K, números, correções e pendências)
4. Se precisar de contexto: `RELATORIO.md` (auditoria), `MEDIDOR.md` (Etapa 1), `MALHA-PILOTO.md` (piloto)

## Regras combinadas com o usuário (valem até ele dizer outra coisa)
- Não alterar a `main`, não fazer merge, não publicar, não mexer no Supabase, nem no GPS/map matching/percursos.
- A malha só liga com `?urbano=1&malha=unificada`; o modo tradicional não pode mudar.
- Cálculo pesado fica fora do celular (gerador Python); o jogo recebe a geometria pronta.
- Não corrigir viaduto/aterro à força: é a Etapa 5 (caso do km 3,9 documentado no MALHA-6K.md).
- 10K autorizada (15/12); 21K autorizada (15/12). Responder em português, curto, com a causa.
- Etapa 5 (elevado): o usuário prefere que a prova **suba de verdade no elevado** (PROPOSTA-VIADUTO-KM39.md), mas a
  implementação ainda NÃO está autorizada.
- Imagens do Google/Esri só como referência, nunca no repositório.

## Onde parou
- 6K inteira pronta e medida (frestas 1.495 → 111, sobreposto 66 → 1, calçada s/ asfalto 125 → 1; costura do piloto sumiu).
- Costura da borda externa corrigida (pegada exata da rua antiga no lugar da caixa larga): frestas na costura
  306 → 63 m²; até 200 m nada mudou. Postes e bancos fora do leito da malha. Corrida completa sem erro, fotos na câmera
  do jogo, ilhas conferidas, proposta do viaduto (PROPOSTA-VIADUTO-KM39.md) e plano de celular (PLANO-TESTE-CELULAR.md).
- 6K aprovada como versão candidata nesta branch (14/12), condicionada à conferência visual e ao teste em celular real.
  Regra de canteiro/beco das ruas antigas NÃO deve ser mexida para fechar os 4 vãos da borda.
- Conferência visual feita; os 3 defeitos achados foram corrigidos com autorização (15/12, só com a malha): malha fora
  de baixo da calçada da prova fora das bocas, prova termina na linha final com a esquina da malha inteira, inspetor com
  `urbano-rente-calcada` e varredura depois da chegada. Sem malha a chegada continua como era. Ver MALHA-6K.md.
- 10K autorizada e feita (15/12): `malha-10K.json` (o jogo carrega a malha da distância escolhida; a 6K segue em
  `malha.json`). Três defeitos novos achados e corrigidos só com a malha: canteiro entre ida e volta em alturas
  diferentes, rua ligando duas passagens com 2,8 m de diferença (a malha não liga passagens que pedem rampa > 12%) e
  grade da torcida escondida atrás da largada (enfeite fica em cima do piso da malha). A 6K foi medida de novo: inspetor
  igual ao aprovado; enterrados 12 → 3. Ver MALHA-10K.md.
- Teste em celular real (Samsung, Chrome) na prévia: "só alguns detalhes". Os prints mostravam grama cobrindo a beira
  da outra passagem na 10K (2,75 e 2,83 km): ida e volta lado a lado com até 2 m de diferença de altura.
- Igualação autorizada e feita (15/12, `src/mundoReal.js`, só modo cidade, vale com e sem malha): onde duas passagens
  correm a até ~16 m uma da outra, o desenho das duas fica na média (some até 30 m, alisado). Diferença nos trechos dos
  prints: até 2,1 m → 0,06 m. A inclinação da corrida vem do GPS e não muda. A Rústica (terra) não muda.
- 21K autorizada e feita (15/12): `malha-21K.json`. Sete defeitos novos achados e corrigidos (avenida 4 vezes, canteiro
  serrilhado, calçada "aberta" por 10 km, trecho repetido, rampa olhando a volta errada, grama em retalhos, canteiro em
  degrau entre passagens em alturas diferentes). Frestas 1.817 → 228, sobrepostos 91 → 1 (viaduto), calçadas 174 → 1.
  6K continua igual à aprovada. Ver MALHA-21K.md.
- Teste em celular real da 21K (15/12): "ficou muito bom".
- **Aprovada (15/12): "Aprovo a malha nas três distâncias"** (6K, 10K e 21K), como versão candidata nesta branch.
  Aprovar não é publicar: nada vai para a `main` sem "publicar".
- **Publicado (15/12, "Publicar", opção "Tudo, malha ligada")**: a `main` recebeu esta branch inteira. Camada urbana e
  malha ligadas por padrão na Meia de Indaiatuba (só ela tem `urbano`); `?urbano=0` e `?malha=0` desligam. O inspetor
  sem opção mede o jogo como publicado (`--urbano` = sem malha, `--sem-urbano` = sem camada urbana).
  Inspetor completo antes de publicar: [`inspetor-publicacao-2026-12-15.json`](inspetor-publicacao-2026-12-15.json).
  Meia igual às medições aprovadas. **Rústica**: 23 (6K) e 50 (10K) trechos de "chão sobre a pista" — os mesmos na
  versão que estava publicada (conferido rodando o inspetor nela com `alturaMalha` exposta); antes o inspetor não os via
  porque, sem `alturaMalha`, descontava 30 cm em toda a largura. Defeito antigo, não novo: fica para corrigir à parte.
- **Etapa 5 autorizada (15/12)**: elevado do km 3,9 (6K) / 7,7 (10K) / 17,4 (21K), com a prova subindo de verdade,
  **cenário e inclinação** (o corredor sente a subida: muda `pista.inc` só nesse trecho, por autorização expressa).
- **Etapa 5 feita na branch (15/12)**, relatório em [`ETAPA-5-ELEVADO.md`](ETAPA-5-ELEVADO.md): a prova sobe 6 m no
  elevado nas três distâncias, rampas até a primeira rua que chega na prova, inclinação sentida. **Testada no celular
  e aprovada (15/12)**; **publicada em 15/12**.
- **Todas realistas (15/12)**: "fazer o mesmo processo das ruas no mirim sendo a primeira". Branch atual:
  `claude/passagem-markdown-file-8tylqv`.
  - **Mirim**: publicado em 15/12 ([`MIRIM.md`](MIRIM.md)).
  - **Rústica**: pronta na branch, aguardando teste e "publicar" ([`RUSTICA.md`](RUSTICA.md)). Os 23/50 trechos de
    "chão sobre a pista" acima foram resolvidos lá: eram 73 falsos (medida até 7,4 m na terra) e 5 de verdade (degrau
    entre a ida e a volta).
  - Próximas: Americana, Campinas, Sorocaba, Vikings…
  - Pendente (precisa aprovação, muda provas publicadas): árvore em rua da malha na Meia e no Mirim, achada pelo item
    novo `arvore-na-rua-urbana` do inspetor.
- Proibido sem a palavra "publicar": main, publicar, mesclar.

## Comandos
Servidor: `npx vite --port 5191 --strictPort`. Python: `pip install shapely mapbox_earcut`.
Gerar, medir e comparar: ver "Como reproduzir" no MALHA-6K.md. Linha de base (antes) já salva em
`docs/auditoria-ruas/malha-6k/inspetor-antes.json`; vista 320 m em `comparativo-320m.json`.
