# Parque Taquaral de mundo aberto

Guia para quem continuar o parque (pessoa ou Claude em outra conta). Atualizado em 27/12/2026. A parte técnica de cada lugar, com medidas e licenças,
está em `docs/taquaral/README.md`.

## Se um dia for continuar em outra conta, cole isto

> Trabalhe no repositório `reinaldojunior/mapmove-jogo`. Busque o ramo `claude/passagem-markdown-file-8tylqv` e crie o seu a partir dele:
> `claude/parque-conta-2`. Leia nesta ordem: `CLAUDE.md`, `docs/PARQUE-TAQUARAL.md` e `docs/taquaral/README.md`.
> Faça só os itens da lista "Próximos itens", um de cada vez, começando pelo primeiro. Siga as referências reais (tem que ser uma réplica) e me mostre
> cada item com a referência à esquerda e o que foi criado à direita. Responda curto e em português. Envie só para o seu ramo e não publique na `main`.

## O que é

- O Parque Portugal (Lagoa do Taquaral, Campinas) inteiro, livre para explorar antes da largada. Só existe na **Corrida de Campinas**.
- Na escolha da prova há dois botões: **Correr agora** e **Conhecer o parque**. O passeio não tem limite de tempo (pedido do dono em 28/12/2026), não é obrigatório e não dá vantagem.
- É uma página própria (`/taquaral/`). Não mexe na corrida, no GPS, na distância nem no ranking.
- **Situação: só no ramo de teste, ainda não publicado.** Falta testar em celular de verdade.

## O que já existe

| Lugar | O que dá para fazer | Arquivo em `taquaral/` |
|---|---|---|
| Lagoa e margens | Pular, mergulhar e nadar em quatro estilos | `mundo.js`, `beira.js`, `nado.js` |
| Caravela Anunciação | Subir a bordo | `caravela.js` |
| Concha Acústica | Subir no palco e nas fileiras da arquibancada (refeita em 27/12/2026) | `concha.js` |
| Estacionamento do Portão 5 | Sair pelo portal e andar entre os canteiros, a lanchonete e o trailer | `estacionamento.js`, `portoes.js` |
| Pedalinhos e píer | Dirigir o cisne ou o barco pirata | `barcos.js` |
| Tirolesa | Atravessar a lagoa ou soltar no meio | `tirolesa.js`, `capacete.js` |
| Taquaralzinho | Brincar, pular na cama elástica | `parquinho.js` |
| Bondinho | Dirigir, tocar o sino, descer onde quiser | `trilho.js`, `bonde.js` |
| Antigo Kartódromo | Pista de caminhada e ciclovia, como é hoje; o botão "Correr de kart" faz aparecer a bateria de 3 voltas com 10 pilotos | `pista-lazer.js`, `bateria.js`, `kart.js` |
| Pista de skate | Manobras, transfer e pontos em 2 minutos. No Comply, Boneless, Nollie, Wallride, Wallplant, Powerslide, paradas (Primo, Casper, Pogo), 6 metas escondidas (lista em `docs/ecologico/README.md`) e vãos com nome (Por cima da mesa 500, Rampa lateral inteira 500, Escada abaixo 400, De um caixote ao outro 250; nomes nossos). Botão "Manobras" ensina cada uma | `skatista.js`, `skate.js`, `manobras.js`, `ajudaSkate.js` |
| Quadras | Chutar, arremessar na cesta | `quadras.js` |
| Piscinas | Nadar na grande, andar na redonda | `piscinas.js` |
| Ginásio de Esportes | Assistir ao vôlei e sacar | `ginasio.js`, `volei.js` |
| Planetário e Relógio de Sol | Sessão com o céu real de Campinas | `planetario.js`, `ceu.js` |
| ParCão | Jogar a bolinha para o cachorro | `parcao.js`, `passada.js` |
| Esplanada das Nações | Subir a rampa e hastear as bandeiras | `esplanada.js` |
| Praças de alimentação, portões, Guarda, Oficina de Bondes e piquenique | Visitar | `servicos.js` (chama `alimentacao.js`, `portoes.js`, `oficina.js`, `piquenique.js`) |
| Museu Dinâmico de Ciências e Centro de Convivência | Visitar, entrar no pátio do museu | `museu.js`, `convivencia.js` |
| Aeromodelismo | Pilotar o aviãozinho | `aeromodelo.js`, `voo.js` |
| Campos de futebol e futebol americano | Jogar a pelada | `campos.js`, `pelada.js` |

No parque todo: gente, bichos e sons (`povo.js`, `bichos.js`, `sons.js`), árvores, grama e folhas (`arvores.js`, `grama.js`, `detalhes.js`), o personagem
escolhido no jogo com os itens da loja (`personagem.js`) e o mapa que leva direto a qualquer lugar.

> **Regra do dono (27/12/2026): perguntar antes de mexer em qualquer lugar**, mostrando a referência ao lado do jogo e o ano da foto. Na caravela não se mexe.

## Próximos itens

> 27/12/2026: o dono decidiu **não** dividir com outra conta. Estes itens ficam na primeira conta, para depois que os dois agentes terminarem.
> As orientações para duas contas abaixo só valem se ele mudar de ideia.

Estes pontos estão vazios ou simples demais no jogo (conferido em 27/12/2026, vista de cima contra o Mini World) e ninguém está mexendo neles.
Posições em metros da prova, `x, z`.

| Ordem | Item | Onde | O que a referência mostra | Hoje no jogo |
|---|---|---|---|---|
| 1 | **Estacionamento grande** do Portão 5 | −731, −135 | Faixas de carros separadas por canteiros compridos com palmeiras e árvores, poucos carros | **Feito** em 27/12/2026, com o portal e o trecho da avenida ao lado (`estacionamento.js`) |
| 2 | ~~Pátio murado~~ **Espaço Criança** (feito) | −843, 171 | Não é murado: é a laje de 500 m² inaugurada em agosto de 2022, com brinquedo dos golfinhos, areia, linhas coloridas, labirinto e amarelinha | `taquaral/espaco-crianca.js` |
| 3 | **Avenida em volta do parque** | contorno todo | Ciclovia vermelha, canteiro central com palmeiras, faixas de pedestre, carros e casas de frente | Feito só ao lado do estacionamento do Portão 5; no resto, asfalto e casas simples |
| 4 | **Estacionamentos menores** | −46, −227 · −531, 182 · −1008, 408 | Vagas pintadas, árvores e carros | Asfalto liso |
| 5 | **Peças pequenas** | ver `ponto` no `parque.json` | Nove bebedouros, mesa de xadrez (438, −35), sanitário do bosque (−48, −176), mirante (142, −236) | Não existem |

No item 3, não mexer no traçado da corrida: ele é de outra página e não muda.

**Para as duas contas não se atrapalharem**

- Cada item num arquivo novo, com nome próprio: `estacionamentos.js`, `patio.js`, `avenida.js`, `miudezas.js`.
- **Não mexer** nestes arquivos, que estão em obra na primeira conta: `alimentacao.js`, `portoes.js`, `oficina.js`, `piquenique.js`, `servicos.js`, `construcao.js`,
  `museu.js`, `convivencia.js`, `voo.js`, `campos.js`, `pelada.js`. Alguns ainda não estão no GitHub.
- No `main.js`, só acrescentar linhas novas, sem mudar nem reformatar as que existem.
- Portões, guaritas e a cerca são da primeira conta: nos estacionamentos, deixar livre a passagem até o portão.
- Enviar só para `claude/parque-conta-2`. A primeira conta confere, junta tudo no ramo de teste e avisa o dono.

**O que o ambiente da outra conta precisa**: acesso a este repositório e a rede liberada para `themini.world` e `tiles.themini.world` (vista de cima) e
`museuvirtualcampinas.com.br` (fotos reais). As imagens de referência não estão no repositório; cada conta busca as suas.

## Regras que não mudam

1. **Só publicar na `main` quando o dono disser "publicar", a cada vez.** Todo o resto vai para o ramo de teste.
2. Não alterar Supabase, dados dos jogadores, recordes nem o Portal. Nunca colar senhas ou chaves.
3. **Tem que ser uma réplica.** Seguir as fotos reais e conferir a localização. O que não tiver prova fica anotado como aproximado.
4. Fotos, Google, Street View, Mini World, museu e guias são **só referência**: nunca entram no repositório nem no jogo. No jogo entram medidas.
5. Sem marcas, patrocínio, bandeiras de países nem nomes de pessoas reais.
6. Nada na altura da cabeça.
7. Higgsfield e Meshy gastam crédito: mostrar o custo e esperar o sim. Mostrar a imagem antes do 3D.
8. Som, foto de superfície ou movimento novo só com a licença conferida e anotada.
9. Quem não é humano não usa capacete. No skate, ninguém usa.

## Como criar um lugar novo

1. **Juntar referências**: contorno no `public/taquaral/parque.json` (OpenStreetMap), vista de cima do Mini World no zoom máximo e fotos reais.
2. **Medir** em metros da prova: x para leste, z para o sul, zero em lat −22,87573, lon −47,053165.
3. **Criar um arquivo só dele** em `taquaral/`, com o que é aproximado escrito no começo. Conta (física, regras) separada do desenho, para dar para testar.
4. **Ligar no `main.js`**, em linhas próprias:
   - piso em `PISOS` (tira grama e folhas), obstáculos em `OBST`, prédios em `PREDIOS`;
   - nome e posição em `LUGARES` (aparece no mapa);
   - `recorte.junta(alcance, peça)` para sumir de longe; na margem da lagoa, também em `reflete`; longe da água, em `longeDaAgua`;
   - árvores novas entram depois do filtro de `P.D.arvores` e antes de `criarArvores`, senão o filtro as apaga.
5. **Botões e telas**: servir em pé e deitado. Não usar `@media (orientation)`, `vw`, `vh` nem `env(safe-area-inset-*)` (ver "Em pé ou deitado" no README técnico).
6. **Comparar** com a referência, corrigir e mostrar ao dono.
7. **Teste** em `test/`, seção curta no README técnico, `npm test` e `npx vite build`.

### Comparação com a referência

Toda prévia é um par: **referência à esquerda, jogo à direita**, no mesmo ângulo e na mesma escala. Para vista de cima, câmera ao sul do lugar olhando para o norte,
inclinada 50°, com `fov` 20. As imagens ficam fora do repositório.

## Desempenho

- Limite para cada lugar novo: cerca de **120 mil triângulos** a mais perto dele, no nível do celular (`?q=1`).
- Hoje o celular desenha de 540 mil a 1,2 milhão por quadro; antes da melhoria chegava a quase 3 milhões. O mais pesado é a beira da lagoa, pelo reflexo.
- O parque mede os quadros por segundo e ajusta a qualidade sozinho (`desempenho.js`).

## Como testar

```
npx vite --port 5191 --strictPort      # abrir http://localhost:5191/taquaral/
npm test
npx vite build
```

| No endereço | Para que serve |
|---|---|
| `?q=0`, `1` ou `2` | Fixa a qualidade: computador, celular ou leve |
| `?fps=1` | Mostra os quadros por segundo e o peso |
| `?quem=vovo` | Troca o personagem |
| `?tela=h` ou `v` | Abre deitado ou em pé (só em tela de toque) |
| `?foto=1` | Para o jogo e deixa montar fotos por `window.__taq` |

## O que falta

1. ~~Juntar o trabalho dos dois agentes~~ Feito em 27/12/2026: 1% a 8% a mais de triângulos nos lugares que já existiam, medido deitado no nível celular; o lugar mais pesado continua sendo o Chafariz (1,49 milhão).
2. **Teste em celular de verdade**, principalmente no iPhone e dentro do aplicativo: `?fps=1` e um print.
3. Depois da aprovação do dono, publicar.
4. Ideias ainda sem aprovação: missões de exploração.
5. Em espera, a pedido do dono: refazer a **Corrida de Campinas** com o Mundo Vivo e o parque novo ao lado da rua, começando por uma amostra de 500 m na caravela.

**Fotos que ajudariam**: estações do bondinho, base do Relógio de Sol, pista de patinação e costas da escultura vermelha.
