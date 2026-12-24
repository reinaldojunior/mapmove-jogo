# Piloto de São Paulo: arquitetura técnica final

> 23/12/2026: o recuo errado da largada foi desfeito (`docs/percursos/virada/CURVAS.md`). Os metros citados aqui são da contagem antiga.

Corrida da Virada, trecho do Theatro Municipal. 22/12/2026. Complementa `plano-sao-paulo-piloto.md` e responde às dez
exigências. **Nada foi implementado e nenhum crédito foi gasto.** Os testes de ferramenta citados rodaram fora do projeto.

## 1. Percurso, separado do visual

São dois trabalhos, com autorizações, commits e arquivos diferentes. A cidade é construída em latitude e longitude: se o
traçado for corrigido depois, o Theatro não sai do lugar. O piloto não altera nenhum arquivo de percurso.

### Origem dos 549 m excedentes

O traçado, sem o meu recuo errado da largada, mede **15.549 m** pelo eixo da rua. A prova oficial tem 15.000 m.

| Parcela | Metros | Como foi medida |
|---|---|---|
| Oscilação da linha (GPS e ajuste às ruas) | 163 | Menor caminho a até 1,5 m do eixo: 15.386 m |
| Curvas feitas pelo meio da rua | 265 | Menor caminho a até 7 m do eixo: 15.121 m |
| **Sem explicação ainda** | **121** | O que sobra até 15.000 m |

A medição de prova de rua segue o menor caminho possível, cortando as curvas; o jogo segue o eixo. Os 7 m supõem rua de 14 m
de largura, o que não vale para todas. É uma estimativa, não um certificado.

**Onde nasce a sobra.** A imprensa publicou o local das placas de quilômetro de 2025, mas com a ordem trocada; eu as
ordenei pela posição no percurso:

| Placa | Local | No nosso traçado | Diferença |
|---|---|---|---|
| 4 | Pacaembu × Mário de Andrade | 4,11 km | +106 m |
| 7 | Rio Branco, Terminal Princesa Isabel | 7,08 km | +80 m |
| 8 | Ipiranga, 60 m antes da São João | 8,20 km | +200 m |
| 13 | Brigadeiro × Praça Pérola Byington | 13,62 km | +620 m |
| 14 | Brigadeiro × Treze de Maio | 14,64 km | +640 m |
| Chegada | Paulista, 900 | 15,55 km | +549 m |

Cerca de 420 m aparecem **entre os km 8 e 13, no centro**, onde há mais curvas. Falta conferir esse trecho com a lista
oficial de ruas. Os sites com a lista estão bloqueados na rede daqui.

**Largada.** O [regulamento oficial](https://static.saosilvestre.com.br/uploads/2025/09/Regulamento-Sao-Silvestre-V.F.-24.09.2025.pdf)
diz: Paulista, entre Frei Caneca e Augusta. O GPX de 2025 larga exatamente ali. O meu recuo levou a largada para a altura
do MASP, 520 m antes, e precisa ser desfeito.

**Preservado:** distância oficial de 15 km, altimetria, ranking, recordes e penalidades. Nenhum ajuste de traçado será feito
para fechar a conta nem para ajudar o cenário.

## 2. Theatro Municipal

> **Feito na etapa 2** (22/12/2026). O que vale é `theatro.md`: medidas, triângulos, encaixe e o que é suposição. Duas coisas abaixo
> mudaram por decisão do dono do projeto: a geometria **não** é encurtada, deformada nem escondida, e o conflito com a calçada é
> resolvido com uma grade de evento só visual. O modelo foi feito por código em Python, sem Blender.

**Base medida no OSM:** planta de 88,3 × 54,7 m, com 46 cantos; corpo de 20,5 m e volume central de 29,8 m de altura. As
alturas de cada elemento virão da proporção em fotos frontais, usando a largura conhecida da fachada como régua. As fotos
são só consulta; nenhuma entra no jogo.

Tudo abaixo é **geometria**, modelada por código no Blender:

| Elemento | Como é construído | Triângulos |
|---|---|---|
| Fachada principal | Térreo de pedra em faixas, três arcos centrais, dois corpos laterais salientes ("MVSICA" e "DRAMA"), friso com "THEATRO MVNICIPAL" em relevo | 14 mil |
| Laterais | Ritmo de arcos, pilastras e cornija seguindo os recortes reais da planta | 12 mil |
| Fundos | Volume e vãos simplificados | 3 mil |
| Cúpula e caixa do palco | Cúpula metálica com nervuras e base, e o volume alto atrás | 5 mil |
| Escadaria | Degraus reais em toda a frente | 1 mil |
| Colunas | Granito avermelhado no andar nobre; pedra em anéis no térreo; base e capitel | 7 mil |
| Balaustradas | Balcão e coroamento, com balaústres individuais perto | 8 mil |
| Atlantes, medalhões e grupos de bronze | Silhueta esculpida e simplificada | 10 mil |
| **Total** | Médio: 15 mil. Longe: 2 mil | **60 mil** |

Vidros recuados 40 cm, com moldura e luz interna. Materiais: arenito ocre, granito avermelhado, bronze, metal e vidro.

**Ponto fraco conhecido:** estátuas feitas por código ficam simplificadas. Se não convencerem, eu mostro o problema e o custo antes
de propor outra saída.

### O que o corredor vê de verdade

A fachada principal aponta para o mesmo lado em que a prova corre. Calculado sobre a planta e o traçado:

- O Theatro aparece à frente em cerca de **260 m** do trecho, livre de prédios nos últimos 60 m antes da lateral.
- O corredor vê os **fundos, a lateral direita e a cúpula**. Ele passa a 12 m da parede.
- A **fachada principal fica atrás dele**: só aparece virando a câmera, na foto lateral e na aérea.

Por isso a lateral e a cúpula recebem o mesmo cuidado da frente. Se a fachada de frente for indispensável na câmera de corrida,
o Pacaembu, visível à frente por 300 m, é a alternativa. O piloto só muda com a sua decisão.

**Conflito de espaço:** um corpo lateral do Theatro, de 6 m de comprimento, fica a 5,9 m do eixo, e a calçada jogável vai até
7,6 m. ~~Esse corpo será encurtado em até 2 m.~~ (Fica inteiro; grade de evento visual em volta.) Outros cinco prédios da Praça Ramos ficam a menos de 3 m do eixo, porque ali
a linha passa 5,5 m fora do centro da rua. As fachadas deles recuam até o limite da calçada. O traçado não muda.

## 3. Fachadas por regras

Cada prédio é montado de baixo para cima, em volume, a partir do contorno e da altura reais:

1. **Térreo (4 a 5 m):** a frente para a rua é dividida em vãos de 3 a 6 m. Cada vão recebe loja com vitrine, porta de
   aço fechada, entrada do edifício com marquise, garagem ou galeria. Letreiros genéricos, sem marca real.
2. **Corpo:** o número de andares vem da altura. Cada família tem seu ritmo de janelas, peitoril, pilares, brises e sacadas.
3. **Topo:** cornija, platibanda, andar recuado, casa de máquinas, caixa-d'água e antena.
4. **Empena:** parede sem janela onde o prédio encosta no vizinho, traço muito comum no centro.

| Família | Marca visual | Material |
|---|---|---|
| Eclético (até 1930) | Cornija, balcão de ferro, janela alta | Reboco e pedra |
| Art déco | Linhas verticais, topo escalonado | Pó de pedra |
| Modernista | Faixas de janela, brise, pilotis | Concreto e pastilha |
| Residencial | Sacadas, janelas pequenas, áreas de serviço | Pastilha e pintura |
| Comercial | Cortina de vidro, térreo alto | Vidro e alumínio |
| Sobrado com loja | Dois andares, porta de aço, telhado | Reboco e telha |
| Galpão ou garagem | Vãos largos, rampa | Concreto |

- **Geometria real a menos de 40 m:** janela recuada 25 cm, sacada, marquise, cornija e brise. De 40 a 120 m, só os volumes
  grandes. Depois, volume simples com textura.
- **Vitrine com profundidade:** um cálculo no material simula o interior da loja, sem modelar móveis.
- **Sem repetição:** família, cor, ritmo, térreo e topo são sorteados de forma fixa por prédio; vizinhos não podem repetir a
  combinação. Um teste automático reprova se repetirem.
- **Revisão individual:** só 44 prédios ficam a menos de 40 m. Eles terão ficha própria, revista um a um.

O estilo dos prédios comuns é inferido. O OSM não informa a fachada real.

## 4. Iluminação pré-calculada

Material emissivo só faz o próprio objeto parecer aceso. O piloto calcula a luz que **sai** dele e chega ao resto:

1. **Fontes reais na cena do Blender:** postes, vitrines, janelas acesas, refletores do Theatro e luar, com cor,
   intensidade e tamanho.
2. **Cálculo:** o Cycles segue os raios, com sombra, luz rebatida e oclusão, e grava a luz recebida por cada ponto de chão
   e parede numa textura própria (*lightmap*, segundo conjunto de coordenadas).
3. **No celular:** cor final = cor do material × luz gravada + reflexo + brilho próprio. É uma leitura de textura a mais; a quantidade
   de postes não pesa.
4. **Quem se move:** a luz também é gravada em pontos a cada 5 m da rua (sondas). Corredor e pelotão recebem a luz do ponto em
   que estão: mais claros sob o poste, mais escuros entre dois.
5. **Reflexos:** três imagens do entorno, gravadas ao longo do trecho, dão reflexo coerente a vidro e metal.
6. **Material próprio:** a cidade nova ignora as luzes em tempo real do jogo, para não iluminar duas vezes.

**Já testado aqui, com cena mínima:** a gravação de 512 × 512 levou 3 segundos no processador, com sombra correta, e uma
textura de 1024 × 1024 virou KTX2 de 128 KB. Isso prova a ferramenta, não o visual final.

**Prova na entrega:** uma captura com todo brilho próprio desligado. Se o chão e as paredes continuarem iluminados, a luz é real.

**Limite:** a luz é fixa. Não pisca nem muda com o clima.

## 5. Métricas de desempenho

**Correção:** os 565 mil triângulos que informei estavam errados para baixo. Repeti a contagem com a cena estável:

| Cena atual, câmera do corredor | Triângulos | Chamadas |
|---|---|---|
| Qualidade alta | 1,65 milhão | 1.040 a 1.230 |
| Qualidade média | 1,43 milhão | 1.058 |
| Qualidade baixa | 1,05 milhão | 1.021 |

Na alta, com as sombras incluídas, **três itens somam cerca de 1,2 milhão**: modelos prontos de comércio (483 mil), prédios antigos (415 mil) e
casinhas automáticas (320 mil). A cidade nova ocupa esse lugar no trecho.

| Limite do piloto | Alta | Média | Baixa |
|---|---|---|---|
| Triângulos visíveis da cidade, com sombra | 300 mil | 160 mil | 80 mil |
| Triângulos da cena inteira | 900 mil | 700 mil | 500 mil |
| Chamadas da cidade | 60 | 45 | 30 |
| Chamadas da cena inteira | não passar da atual | idem | idem |
| Memória de texturas da cidade | 40 MB | 20 MB | 10 MB |
| Download total do piloto | 6 MB | 6 MB | 6 MB |
| FPS mediano no celular do usuário | 40 | 40 | 30 |
| Pior 1% dos quadros | 24 FPS | 24 FPS | 20 FPS |

**FPS:** no mesmo celular, 60 segundos em cada cenário, três vezes, com `?fps=1`. O novo também não pode perder mais de 5% do
FPS do original. Estourar qualquer limite reprova o piloto.

## 6. Higgsfield

Zero crédito. O piloto usa OSM, Blender, materiais feitos por código e, se a rede for liberada, Poly Haven e ambientCG (CC0).
Qualquer uso futuro terá pedido próprio, com motivo, quantidade e preço.

## 7. Capturas

Um único script abre o jogo duas vezes, no original e no novo, e fotografa com tudo igual: aparelho simulado, lente de 60°,
hora, clima, qualidade e posição.

| Foto | Posição | Direção |
|---|---|---|
| Corredor | -23,545142, -46,638015, câmera normal do jogo | Sentido da prova: lateral e cúpula |
| Lateral | -23,545939, -46,638775, a 1,7 m do chão | Fachada principal, a 43 m |
| Aérea | Mesmo ponto da primeira, 55 m acima | Trecho inteiro |

As posições são geográficas, para não mudarem se a largada for corrigida. Cada foto sai com a versão do código e o endereço usado.
Nenhum render do Blender será apresentado como resultado.

## 8. Avaliação da qualidade

A vista aérea e a corrida são notas separadas, e **as duas precisam passar**.

| Aérea | Corredor |
|---|---|
| Quarteirões fechados, sem gramado indevido | Theatro reconhecível pela lateral e cúpula |
| Volumes e alturas variados | Térreos com loja, porta e vitrine legíveis |
| Theatro e praça na posição certa | Pista, obstáculos e placares fáceis de ver |
| Luz concentrada nas ruas | Luz muda ao passar pelos postes |
| Passagem suave para o cenário antigo | Nenhum prédio surgindo de repente |

Além das três fotos: sequência do corredor a cada 50 m nos 450 m e um link para o usuário correr o trecho. O usuário vê a foto
do corredor sem legenda; se não reconhecer o lugar, está reprovado.

## 9. Alternar entre original e novo

- **Desde 24/12/2026 a cidade nova é o padrão desta prova** (`cidadePadrao: 'nova'` na ficha). `?cidade=original` volta ao cenário
  original. As outras provas não têm cidade nova. O atalho `?largar` continua exigindo `?cidade=nova` escrito no endereço.
- O código antigo de prédios, chão e casinhas fica intacto. No modo novo ele deixa de desenhar apenas dentro da área do piloto.
- Fora da área, no modo novo, os prédios antigos continuam iguais, divididos em blocos para o celular pular os que não
  aparecem.
- Se um arquivo da cidade nova falhar (3 tentativas cada, 45 s no total) ou a montagem der erro, o jogo volta sozinho ao original,
  com o relevo real no lugar.
- Nas outras provas nenhum arquivo novo é baixado. Um teste automático confere isso.

## 10. Limite do piloto

450 m, de (-23,5444, -46,6384) a (-23,5475, -46,6399), com até 150 m para cada lado. O gerador recusa prédio fora dessa área.
Nenhum outro trecho começa sem aprovação.

## Arquitetura

```
OSM + relevo ─► classificar ─► fachadas + Theatro + chão ─► luz (Cycles) ─► GLB + KTX2
               (scripts/cidade, roda aqui, fora do jogo)                        │
                                                                                ▼
main.js ── cidade nova? ─── src/cidade ─► blocos por proximidade ─► 3 níveis de detalhe
   └────── ?cidade=original ─► cenário original, sem mudança
```

## Lista exata de arquivos

### Novos

| Arquivo | Função |
|---|---|
| `src/cidade/index.js` | Liga, carrega, informa a área coberta e descarta |
| `src/cidade/blocos.js` | Proximidade e níveis de detalhe |
| `src/cidade/materiais.js` | Material com luz gravada, reflexo e vitrine |
| `src/cidade/luz.js` | Sondas para corredor e pelotão |
| `scripts/cidade/extrair.py` | Lê OSM e relevo da área |
| `scripts/cidade/classificar.py` | Família e variação de cada prédio |
| `scripts/cidade/fichas.json` | Fichas dos 44 prédios próximos |
| `scripts/cidade/fachadas.py` | Gera os prédios comuns |
| `scripts/cidade/theatro.py` | Modela o Theatro |
| `scripts/cidade/entorno.py` | Shopping Light, viaduto, chão, árvores e mobiliário |
| `scripts/cidade/materiais.py` | Gera as texturas |
| `scripts/cidade/luz.py` | Grava luz, sondas e reflexos |
| `scripts/cidade/exportar.mjs` | Comprime e grava os blocos |
| `scripts/cidade/capturas.mjs` | Fotos original e novo |
| `scripts/cidade/medir.mjs` | Triângulos, chamadas, texturas e download |
| `public/cidade/corrida-da-virada-sp/` | `indice.json`, `sondas.json`, `theatro.glb`, `bloco-*.glb`, `*.ktx2` |
| `public/basis/basis_transcoder.js` e `.wasm` | Leitor de KTX2, copiado do Three.js |
| `test/cidade.test.js` | Área, alternância, repetição, limites e outras provas intactas |
| `docs/graficos/cidade-licencas.md` | Origem e licença de cada dado |

### Alterados

| Arquivo | Mudança |
|---|---|
| `src/main.js` | Campo `cidade` na entrada desta prova; leitura de `?cidade=nova`; criar e descartar a camada; não desenhar prédio, casinha e comércio antigos dentro da área; blocos do antigo no modo novo; luz do corredor pelas sondas |
| `vite.config.js` | Guardar `/cidade/` para uso offline e não baixar `/basis/` para quem não usa |
| `package.json` e `package-lock.json` | `ktx2-encoder` (MIT), só para gerar arquivos; não vai para o jogo |

### Não mudam

`src/mundoReal.js`, `src/construcoesUrbanas.js`, `src/pista.js`, `src/regras.js`, `src/recordes.js`,
`src/percursoAjustado.js`, `public/percursos/`, `public/locais/`, os dados das outras provas, Portal e Supabase.

### Trabalho separado: percurso

Só com autorização própria, para desfazer o recuo da largada: `public/locais/`, `public/percursos/`, `public/osm/`,
`public/mundo/` e `public/urbano/`, apenas nos arquivos de `corrida-da-virada-sp`, e o comentário dela em `src/main.js`.

## Riscos que continuam

1. Estátuas e ornamentos feitos por código podem ficar simples demais.
2. Os limites de triângulos e FPS são metas até serem medidos no celular.
3. Sem os sites de materiais liberados, a pedra e o reboco terão menos realismo.
4. A lista oficial de ruas do centro ainda precisa ser conferida.
5. A reprodução de obras em 3D para uso comercial merece consulta a um advogado.
