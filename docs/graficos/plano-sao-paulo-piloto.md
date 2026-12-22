# Reconstrução visual de São Paulo: diagnóstico e plano do piloto

Corrida da Virada (`corrida-da-virada-sp`), 22/12/2026. **Nada daqui foi implementado.** Aguarda autorização.
Os números saíram do código, dos dados do OpenStreetMap (OSM) baixados e do jogo rodando neste branch.

## 1. Diagnóstico do cenário atual

| Pergunta | O que foi encontrado |
|---|---|
| De onde vem a geometria dos prédios | Contorno do OSM levantado em linha reta, com um telhado plano por cima (`malhaDePredios`, `src/main.js`) |
| A altura é real? | Quase sempre: 31.211 dos 32.204 prédios da região (97%) têm altura no OSM |
| Existe informação de estilo? | Quase nenhuma: andares em 272 prédios, cor em 70, material em 7. 31.289 são só "yes" |
| Partes 3D do OSM | Há 468 volumes detalhados na região (torre, recuo, cobertura). **O jogo ignora todos** |
| Fachadas | **Uma única** textura de 128 × 256 px (quadradinhos) e 6 cores para os 7.037 prédios da prova |
| Materiais | Um material para tudo: vidro, concreto, tijolo e pedra refletem igual |
| Terreno | Relevo Copernicus de 30 m. O chão da cidade é **pintado de verde de propósito** |
| Ruas e calçadas | A pista tem calçada própria; entre a calçada e o prédio não existe nada, só o chão verde |
| LOD | Os prédios são uma malha só, de cerca de 225 mil triângulos: sem nível de detalhe e sem descarte do que está fora da tela |
| Luz | Uma luz que acompanha o corredor e janelas acesas por sorteio. Nenhum poste, vitrine ou monumento ilumina |

## 2. Causas da baixa qualidade

1. **O jogo apaga os prédios colados na rua.** Tudo com um canto a menos de 9 m do eixo, ou o centro a menos de 12 m, é
   removido. São cerca de 190 prédios da região, entre eles o **Theatro Municipal**. Em São Paulo é
   justamente essa a fachada que o corredor vê.
2. **O chão vira gramado.** `gerar-mundo-real.py` troca a cor da área urbana pela cor de pasto. A regra foi feita para
   provas do interior e está errada para o centro de São Paulo.
3. **Fachada única.** Não há térreo, loja, sacada, cobertura nem topo; a janela tem o mesmo tamanho em todo prédio.
4. **Nenhum ponto turístico foi modelado.** O nome aparece numa placa marrom e o prédio é uma caixa, ou nem existe.
5. **Luz sem fonte.** A cena é azul por igual, sem sombra de contato e sem profundidade.
6. **O tipo de quarteirão nunca foi classificado.** A camada urbana depende das imagens CBERS (`data.inpe.br`), que a
   rede daqui bloqueia: ela saiu com 0 casas e 0 quarteirões.

Conclusão: ajustar o que existe não resolve. Contorno, altura e posição são bons e ficam; tudo o que é visto precisa ser
trocado.

### Dois erros meus no traçado

- **O recuo de 525 m na largada está errado.** Ele sai até 40 m do eixo da Paulista. No mapa oficial, a distância da
  largada à esquina da Consolação é 35% da distância da largada à chegada. Com o GPX de 2025, sem recuo, dá 41%; com o
  recuo, 155%. O GPX já estava certo.
- **Os 15 km não estão validados.** Sem o recuo o traçado mede 15,55 km, 0,55 km acima do oficial. Falta achar a sobra.

### O MASP não fica no percurso

Pelo GPX e pelo mapa oficial, a prova larga depois do MASP e chega antes dele. O MASP fica a 464 m da largada, fora do
caminho do corredor. Passar por ele exigiria mudar o traçado, o que as regras proíbem.

| Ponto | Distância do percurso | km (sem o recuo) | Como aparece |
|---|---|---|---|
| Viaduto do Chá | 0 m na ponta | 11,90 | O corredor cruza a entrada; o viaduto se abre para o lado |
| Estádio do Pacaembu | 0 m | 1,79 | Ao lado |
| Theatro Municipal | 6 m | 11,86 | Do lado direito, em destaque |
| Shopping Light | 11 m | 11,98 | Do lado esquerdo |
| Edifício Itália | 50 m | 10,67 | Torre em primeiro plano |
| Copan | 166 m | 10,65 | Entre os prédios |
| Martinelli | 247 m | 11,77 | No horizonte |
| Catedral da Sé | 348 m | 13,21 | Provavelmente encoberta |
| Altino Arantes | 382 m | 11,77 | No horizonte |
| MASP | 464 m | 0,00 | Fora do percurso, atrás da largada |

## 3. Nova arquitetura

Uma **camada nova de cidade**, separada do código atual e ligada só nesta prova. As outras provas não mudam.

1. **Preparo fora do jogo (Python):** lê OSM e relevo, classifica cada prédio, monta a geometria e grava blocos de
   cerca de 100 m, prontos para o celular. O jogo só carrega e desenha.
2. **Prédios comuns por regras:** térreo, corpo e topo separados. Famílias previstas: eclético do centro (1900–1930),
   art déco, modernista com brise, residencial com sacada, comercial de vidro, sobrado com loja e galpão. A escolha usa
   altura, tamanho, vizinhança e as poucas etiquetas que existem. É **inferência**, não cópia de cada prédio.
3. **Pontos turísticos modelados um a um**, por código no Blender, nas medidas reais e na posição do OSM.
4. **Chão urbano:** calçada até a parede, guia, praça e canteiro onde o mapa mostra. Fim do verde automático.
5. **Prédio colado na rua deixa de ser apagado.** A pista continua igual; a fachada é cortada só onde invade a pista.
6. **Luz pré-calculada:** poste, vitrine e luz de monumento gravados na geometria, sem custo por luz no celular.

## 4. Tecnologias e fontes

| Item | Uso | Licença ou situação |
|---|---|---|
| OpenStreetMap | contorno, altura, partes 3D, ruas, árvores | ODbL; o crédito já está no jogo |
| Copernicus DEM e Sentinel-2 | relevo e cor geral | uso livre com crédito, já em uso |
| Wikimedia Commons | **só consulta visual** de proporção e detalhe | nenhuma foto entra no jogo |
| Poly Haven e ambientCG | materiais PBR prontos | CC0; **os dois sites estão bloqueados na rede daqui** |
| Blender (`bpy` 5.3.1) | modelar, juntar e otimizar | existe no PyPI; ainda não instalado nem testado aqui |
| KTX2 | textura comprimida na memória da placa | o Three.js já traz o leitor; falta testar o conversor |

## 5. Produção de modelos e materiais

- **Theatro Municipal:** corpo central, colunas, arcos, cúpula, escadaria e estátuas simplificadas. Meta: 25 mil
  triângulos perto, 6 mil no médio e 800 longe.
- **Shopping Light e Viaduto do Chá:** fachada e guarda-corpo próprios.
- **Fachadas comuns:** pelo menos 7 famílias com 4 variações cada, num atlas compartilhado.
- **Materiais do piloto:** asfalto, calçada, concreto, pedra, reboco, vidro, metal e telhado. Cor, relevo e um mapa
  único de rugosidade, metal e oclusão. Asfalto molhado fica fora do piloto.

**Higgsfield (preço consultado, nada gerado; saldo de 193,56 créditos):**

| Item | Preço | Proposta |
|---|---|---|
| Imagem de textura | 0,75 crédito cada | até 24 imagens, **18 créditos**, só para fachada e pedra |
| Modelo 3D com PBR | 25 créditos cada | **não usar**: gerador não garante proporção de prédio real |

Teto pedido: **20 créditos**. Dos 100 autorizados antes, 3 já foram usados. Com a Poly Haven liberada, o gasto cai.

## 6. Trecho do piloto

**Theatro Municipal: 450 m, km 11,66 a 12,11**, pelas ruas Conselheiro Crispiniano, Praça Ramos de Azevedo e Coronel
Xavier de Toledo. O Theatro fica à direita, a entrada do Viaduto do Chá e o Shopping Light à esquerda, tudo em menos de
200 m. Em volta há 267 prédios até 150 m, 254 com altura conhecida, sendo 44
a menos de 40 m.

O MASP não serve de piloto porque não está no percurso. O segundo trecho sugerido é Edifício Itália e Copan.

## 7. Desempenho

Medido hoje no ponto do piloto, ao lado do Theatro, em qualidade alta (contagem do Three.js, que não depende da placa):

| Medida | Hoje, corredor | Hoje, aérea | Meta do piloto |
|---|---|---|---|
| Triângulos desenhados, cena inteira | 565 mil | 664 mil | não passar de hoje |
| Chamadas de desenho, cena inteira | 767 | 1.067 | não passar de hoje; ideal abaixo de 500 |
| Texturas carregadas | 109 | 110 | até 125, as novas comprimidas |
| Programas de shader | 96 | 98 | até 105 |
| Memória de textura da cidade nova | — | — | até 40 MB |
| Download do piloto | — | — | até 6 MB |
| FPS no celular do usuário | a medir | — | não pior que hoje, e 40 ou mais |

A cena já é pesada: a cidade nova só cabe se a malha única de prédios (cerca de 225 mil triângulos, desenhada inteira o
tempo todo) sair. É dela que vem o espaço para o Theatro e as fachadas.

A última coluna são **metas, não resultados**. A máquina de trabalho não tem placa de vídeo, então o FPS só vale medido no celular, com
`?fps=1`, comparando a versão atual e o piloto no mesmo ponto. A qualidade desce sozinha nos três níveis que já existem.

## 8. Arquivos

**Novos:** `src/cidade/` (carregar, materiais, luz), `scripts/cidade/` (classificar, gerar, marcos),
`public/cidade/corrida-da-virada-sp/` (blocos, atlas e marcos), `docs/graficos/cidade-licencas.md`, testes da camada.

**Alterados:** `src/main.js` (ligar a camada só nesta prova e não desenhar os prédios antigos no trecho),
`src/mundoReal.js` (chão urbano por opção), `vite.config.js` (guardar `/cidade/` para uso offline) e, na etapa 0, os
arquivos de percurso desta prova.

**Não mudam:** as outras provas, Portal, Supabase, ranking, recordes, penalidades e regras de pista.

## 9. Riscos e limites

1. **"Reconhecer São Paulo" vale para marcos, volumes, ruas e estilo.** Cada prédio comum não será a cópia do real: não
   há dado de fachada, e copiar do Google Street View não é permitido.
2. **Direitos de imagem de obras.** Copan e outras obras modernas têm autor com direito vigente, e nome e marca de
   lugares têm dono. O Municipal, de 1911, é o caso mais tranquilo. Uso comercial merece consulta a um advogado.
3. **A pista do jogo é mais larga que algumas ruas do centro.** Pode faltar espaço entre fachada, calçada e público.
4. **Celular fraco** pode ficar com a versão simples dos prédios.
5. **Offline:** só funciona no trecho já carregado uma vez, como hoje.
6. **Rede:** sem Poly Haven ou ambientCG, os materiais saem de código e do Higgsfield.

## 10. Critérios de aprovação

O piloto só é apresentado se passar em todos:

1. Percurso, distância, altimetria e penalidades idênticos antes e depois do piloto, por teste automático.
2. Theatro a até 2 m da posição do OSM, com altura e largura a até 5% da referência.
3. Nenhum gramado entre calçada e prédio, exceto praça e canteiro do mapa.
4. Nenhuma fachada igual em prédios vizinhos, e no máximo 10% de repetição em cada foto.
5. Inspetor sem defeito novo no trecho; robô a 3:00 e a 6:00/km com 0 penalidade.
6. Três capturas reais do jogo (corredor, lateral e aérea), ao lado das mesmas três da versão atual.
7. Metas da seção 7 cumpridas, com o FPS medido no celular do usuário.
8. **Teste cego:** o usuário vê a foto do corredor sem legenda e diz onde é. Se não reconhecer, está reprovado.

## Ordem de trabalho, com parada para aprovação

- **Etapa 0:** desfazer o recuo da largada e achar a sobra de 0,55 km.
- **Etapa 1:** chão urbano e volumes corretos no trecho, sem textura. Mostra as três fotos.
- **Etapa 2:** Theatro, Shopping Light e viaduto.
- **Etapa 3:** fachadas e materiais.
- **Etapa 4:** luz, árvores e mobiliário; medição no celular e entrega.
