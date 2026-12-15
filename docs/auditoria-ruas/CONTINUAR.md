# Para continuar (passagem de sessão)

Branch: `claude/malha-unificada` (repo reinaldojunior/portal-corrida). Ler nesta ordem:
1. `CLAUDE.md` (regras do projeto; inspetor antes de publicar cenário)
2. `docs/auditoria-ruas/MALHA-6K.md` (estado atual: malha unificada na 6K inteira de Indaiatuba, números e pendências)
3. Se precisar de contexto: `RELATORIO.md` (auditoria), `MEDIDOR.md` (Etapa 1), `MALHA-PILOTO.md` (piloto)

## Regras combinadas com o usuário (valem até ele dizer outra coisa)
- Não alterar a `main`, não fazer merge, não publicar, não mexer no Supabase, nem no GPS/map matching/percursos.
- A malha só liga com `?urbano=1&malha=unificada`; o modo tradicional não pode mudar.
- Cálculo pesado fica fora do celular (gerador Python); o jogo recebe a geometria pronta.
- Não corrigir viaduto/aterro à força: é a Etapa 5 (caso do km 3,9 documentado no MALHA-6K.md).
- Não expandir para 10K/21K sem aprovação. Responder em português, curto, com a causa.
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
- **Aguardando nova autorização** antes de qualquer implementação. Proibido: Etapa 5, 10K/21K, main, publicar, mesclar.

## Comandos
Servidor: `npx vite --port 5191 --strictPort`. Python: `pip install shapely mapbox_earcut`.
Gerar, medir e comparar: ver "Como reproduzir" no MALHA-6K.md. Linha de base (antes) já salva em
`docs/auditoria-ruas/malha-6k/inspetor-antes.json`; vista 320 m em `comparativo-320m.json`.
