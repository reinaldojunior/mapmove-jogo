# Reconstrução urbana no percurso inteiro da Meia (21K, 10K e 6K)

Branch `claude/reconstrucao-urbana`. Só aparece com `?urbano=1`. Nada foi publicado na produção.

## Como é gerado

```bash
python3 scripts/urbano/percurso.py 1-meia-maratona-de-indaiatuba-2026-12-13 <pasta de trabalho>
```

1. **Faixa:** 150 m para cada lado dos três percursos, dividida em 89 quadrados de 300 m.
2. **OSM:** baixado uma vez. O Overpass estava fora do ar, então veio da API oficial em pedaços de 1 km.
3. **Google Open Buildings:** lido em fluxo uma vez (67.571 prédios na área) e repartido entre os quadrados.
4. **CBERS-4A:** lido por janela em cada quadrado. A Esri não entra.
5. **Classificação:** o mesmo `classificar.py` do quarteirão de teste roda em cada quadrado. Cada casa fica no quadrado onde está o centro dela, então não há casa repetida.
6. **Saída:** `public/urbano/<slug>/percurso.json`, com **16.979 casas**, **884 ruas** e 89 quadrados.
   - Tamanho: 929 KB, ou **342 KB compactado** (o que o celular baixa).
   - Tempo de geração: uns 25 min.

## O que muda no jogo (só com `?urbano=1`)

- As casas são as do Open Buildings, na posição e no tamanho reais. O telhado sai do CBERS.
- As ruas do bairro têm asfalto e calçada.
- Dentro dos quadrados não entram as casinhas antigas nem os prédios genéricos do jogo.
- Árvores: só saem de dentro dos lotes.
- Ficam como sempre:
  - os prédios do OSM (galpões, condomínios);
  - a torcida, as grades e toda a decoração da prova.
- Desempenho:
  - grade espacial de 100 m;
  - teto de instâncias por LOD;
  - ruas em pedaços de 250 m, e o pedaço longe do corredor some.
- Segurança: nenhuma casa a menos de 8 m do eixo da rua da prova.
- Sem internet: `/urbano/` entrou na regra de cache dos dados de prova, que é sempre a versão mais nova e usa o cache só sem rede.
- O medidor `?fps=1` mostra o tempo de montagem (`urbano … ms`).

## Medidas

| Item | Valor |
|---|---|
| Montagem das casas (no computador de teste) | 615 ms, durante a tela de carregamento |
| Câmera do jogo (km 0,75 a 18) | +24 a +34 chamadas, +10 a +37 mil triângulos |
| FPS no celular do dono, km 0,75 (quarteirão de teste) | igual com e sem `urbano` (~15, celular fraco) |
| Robô 21K inteiro, com `urbano` | 2 penalidades (km 3,17 e 8,49) |
| Robô 21K inteiro, sem `urbano` | as mesmas 2 penalidades nos mesmos pontos: já existiam e não vêm das casas |
| `npm test` | 374/374 |

## Fotos

Vista aérea do km 0,75:

![Vista aérea do km 0,75](imagens/percurso-aerea-km075.jpg)

Câmera do jogo, com `urbano`:

![Câmera do jogo, com urbano (km 0,75 / 2,5 / 5,2)](imagens/percurso-jogo-1.jpg)
![Câmera do jogo, com urbano (km 9 / 14 / 18)](imagens/percurso-jogo-2.jpg)

Mesmos pontos sem `urbano`, para comparar:

![Mesmos pontos sem urbano](imagens/percurso-jogo-sem-urbano.jpg)

## Erros achados e corrigidos nesta etapa

1. **Galpões grandes sumiam dentro da área nova.** O filtro antigo escondia todo prédio do OSM dentro dela. Agora só esconde o que a camada nova desenha.
2. **A decoração da beira da pista sumia dentro da área nova.** O filtro escondia torcida e grades junto com os prédios genéricos (o defeito já existia no quarteirão de teste). Agora só os prédios genéricos saem.

## Limitações

- Boa parte do 21K corre por avenidas com terreno vazio dos lados. Ali o Open Buildings não tem casa, e os prédios genéricos que o jogo inventava saem. Fica mais fiel e mais vazio.
- A altura continua estimada (1 ou 2 andares).
- Os quintais do fundo aparecem como grama.
- Para publicar, os créditos do Google e do INPE precisam continuar no menu. Com `?urbano=1` eles já aparecem.
