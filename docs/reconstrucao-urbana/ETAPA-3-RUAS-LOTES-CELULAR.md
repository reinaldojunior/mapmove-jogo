# Etapa 3: ruas no quarteirão, lotes mais estreitos e teste no celular

Branch `claude/reconstrucao-urbana`. Só aparece com `?urbano=1`. Nada foi publicado na produção.

## O que mudou

1. **Ruas e calçadas do bairro**
   - As ruas do OSM em volta do quarteirão viram asfalto, com calçada de 2,5 m dos dois lados.
   - Usam as mesmas texturas da rua de teste e acompanham o relevo.
   - O trecho a menos de 14 m do percurso fica de fora, porque a rua da prova já é desenhada pelo jogo.
2. **Piso nos lotes**
   - Cada lote recebe um piso cimentado (garagem e quintal) para tirar o gramado de dentro dele.
3. **Lotes mais estreitos**
   - A largura do módulo agora vem do espectro (FFT) da fachada, procurando entre 5 e 9,5 m.
   - Resultado: 6,2 / 7,3 / 7,4 / 9,0 / 9,9 m. Antes dava 8 a 9 m em todas as fileiras.
   - A fileira de cima (~10 m) confere com a imagem de referência.
4. **Medidor `?fps=1`**
   - Mostra também as chamadas de desenho (`dc`) e a palavra `urbano` quando a reconstrução está ligada.

## Resultados

| Item | Valor |
|---|---|
| Construções | 43 casas + 1 galpão |
| Ruas no arquivo | 7 (4,4 KB no total) |
| Custo da reconstrução (câmera aérea) | +17 chamadas, +5,7 mil triângulos |
| Robô 21K com `?urbano=1` (0 a 2,5 km, ritmo 5:00) | 0 penalidades |
| `npm test` | 374/374 |
| Build | ok |

![Vista alta](imagens/etapa3-aerea-alta.jpg)
![Vista baixa](imagens/etapa3-aerea-baixa.jpg)

## Contornos do Google Open Buildings (pedido do dono, depois da primeira versão)

A imagem da Esri é nítida, mas a licença não permite tirar dados dela para o jogo; ela serve só para conferir.
O Google Open Buildings v3 publica o contorno de cada prédio, tirado de imagem de alta resolução,
com licença aberta (CC BY 4.0 / ODbL).

- `scripts/urbano/openbuildings.py <dados.json> <pasta>`:
  - lê em fluxo o arquivo da célula S2 (2,5 GB compactado para Indaiatuba);
  - guarda só o recorte em `ob.json` (161 prédios), em cerca de 1,5 min.
- `classificar.py`, quando existe `ob.json`:
  - cada contorno com confiança ≥ 0,7 vira uma casa alinhada com a rua mais perto;
  - o retângulo é encolhido até a área real, no máximo 25%, para formas em L não invadirem o vizinho;
  - o CBERS só decide o telhado (telha, laje ou fibrocimento).
- A casa já é o contorno real, então não há recuo inventado. O espaço até a calçada vira garagem com muro e portão quando passa de 1,5 m.
- Resultado: 52 casas + o galpão do OSM; 5,1 KB; +17 chamadas e +5,5 mil triângulos.
- Robô 21K (0 a 2,5 km): 0 penalidades.
- Créditos: com `?urbano=1`, o rodapé do menu mostra "Imagens CBERS-4A/INPE · Construções: Google Open Buildings (CC BY 4.0)".
  Isso precisa continuar quando for publicado.

![Contornos do Open Buildings sobre o CBERS](imagens/etapa3-ob-cbers.jpg)
![Vista alta com Open Buildings](imagens/etapa3-ob-aerea-alta.jpg)
![Vista baixa com Open Buildings](imagens/etapa3-ob-aerea-baixa.jpg)

O que melhorou:
- a fileira de baixo, inclinada ao lado do galpão, ficou no lugar certo;
- terrenos vazios continuam vazios.

O que piorou:
- os quintais do fundo aparecem como grama, porque o Open Buildings só marca o telhado;
- a altura continua estimada, porque a versão com altura (2.5D) só existe no Earth Engine.

## Teste no celular (pendente com o dono)

Abrir a prévia da Vercel com `?urbano=1&fps=1`, escolher a Meia de Indaiatuba 21K e correr até ~0,75 km.

Anotar:
- o FPS e o "pior ms" no trecho do quarteirão;
- o mesmo sem `urbano=1`, para comparar.

## Limitações

- As alturas ainda são estimadas (1 ou 2 andares).
- As ruas são desenhadas só no entorno do quarteirão (área + 30 m).
- A rua paralela ao percurso é a outra pista da avenida (OSM em mão dupla separada).
