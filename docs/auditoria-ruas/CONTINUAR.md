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
- Aguardando o usuário: aprovar a 6K ou corrigir antes a **costura da borda externa** (270–330 m da prova, frestas
  256 → 406 m²; ver "A nova borda" no MALHA-6K.md; causa ainda não achada).
- Fotos na câmera do jogo desta expansão: não entraram no relatório (`docs/auditoria-ruas/ferramentas/foto-jogo.mjs`).

## Comandos
Servidor: `npx vite --port 5191 --strictPort`. Python: `pip install shapely mapbox_earcut`.
Gerar, medir e comparar: ver "Como reproduzir" no MALHA-6K.md. Linha de base (antes) já salva em
`docs/auditoria-ruas/malha-6k/inspetor-antes.json`; vista 320 m em `comparativo-320m.json`.
