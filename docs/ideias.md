# Ideias guardadas — Mapmove Run

## Perlin noise (ruído de Perlin)

Técnica para gerar valores "aleatórios" que mudam aos poucos (vizinhos parecidos, ondas suaves), em vez do
sorteio solto do `Math.random()`. Soma de várias camadas (oitavas): grandes e lentas para a forma geral,
pequenas e rápidas para o detalhe.

Onde poderia entrar no jogo:
- Grama e terra com manchas naturais de cor (sem textura repetida).
- Árvores, torcida e prédios em grupos e vazios naturais ao longo da pista (hoje o sorteio é ponto a ponto).
- Morros do fundo com relevo de verdade.
- Nuvens se mexendo devagar no céu.
- Asfalto com variação de tom e desgaste.

## Shaders

Pequenos programas que rodam na placa de vídeo (GPU) e decidem a forma (vertex shader) e a cor de cada pixel
(fragment shader) de tudo que aparece na tela. No Three.js os materiais já são shaders prontos; dá para
escrever os próprios (`ShaderMaterial`) ou mexer nos prontos (`onBeforeCompile`).

Onde poderia entrar no jogo:
- Água do lago com ondas e reflexo se mexendo.
- Grama balançando com o vento (vertex shader), sem custo de animar cada folha.
- Céu com degradê e nuvens (junto com o Perlin noise).
- Asfalto quente com "miragem" no horizonte em dia de sol.
- Linhas de velocidade e brilho quando toma o gel; tela piscando quando a energia está baixa.
- Contorno (outline) no corredor para destacar do cenário.

Cuidado: shader pesado derruba o FPS no celular; testar sempre no aparelho mais simples.

## Ferramentas 3D (do vídeo do André Elias)

- **Blender** (grátis): editor 3D completo. Para o jogo: ajustar modelos do Meshy/Higgsfield (tirar polígonos,
  corrigir textura, juntar animações num GLB só), criar cenário próprio (Prefeitura, Parque Mall) e exportar GLB.
- **Assets 3D prontos**: modelos já feitos, muitos grátis (Kenney, Quaternius, Poly Pizza, Sketchfab com licença
  CC0/CC-BY). Bons para cenário (bancos, postes, carros, placas) no estilo low-poly do jogo. Conferir a licença.
- **AccuRIG** (ActorCore, grátis): coloca esqueleto automático em personagem humano, alternativa ao rig do Meshy.
- **Mixamo** (Adobe, grátis): rig automático + biblioteca enorme de animações (correr, pular, comemorar, tropeçar,
  alongar). Fluxo: personagem em pose A → Mixamo → baixar cada animação em FBX → Blender → GLB.

## Pendentes

- Reformular pontos, XP e Move$ (inspirado no Subway Surfers: multiplicador por missões, moedas na pista,
  moeda rara/chaves para continuar, ranking).
- Garrafinha de água na loja (só hidrata, mais barata que o isotônico).
- Ranking semanal e geral.
- Modelos da Prefeitura e do Parque Mall; percurso dos 42K de Piracicaba.

## Interlagos — surpresas aprovadas (escolhidas uma a uma em 20/12/2026)

Entram (fazer uma de cada vez, sem agentes):
1. **Helicóptero de TV**: branco e azul, sem marcas, passa bem alto de vez em quando, com barulho de rotor.
2. **Safety car**: carro esportivo sem marcas, giroflex aceso, puxa o pelotão **em cada volta** por um trecho e
   entra nos boxes.
3. **Arco-íris**: quando a chuva para, **em todas as provas** (não só Interlagos).
4. **Bandeiras com significado**: fiscais nos postos — azul quando alguém vem passar, amarela perto de obstáculo,
   quadriculada na chegada.
5. **Pódio**: só quando o jogador fica entre os 3 primeiros; pódio da F1 com confete.
6. **Karts**: karts rodando no kartódromo ao lado, só cenário, fora do percurso.
7. **Poças na chuva**: só em Interlagos; pisar espirra água e reduz um pouco o ritmo.

Ficaram fora: pit stop, vácuo, placas com o nome das curvas, fiscal atravessando, pedaço de carro, mancha de óleo,
carrinho de mecânico.

Outros pendentes anotados: grama da curva depois da Reta Oposta parecendo pista (penalidade no km 1,84); gesto de
virar e pular com um dedo; avisos de lugar histórico grandes; mural da torre de vidro; "caminho da JCL".

## Do jogo "Low Sun" (texto de tela enviado em 12/2026; só as ideias, nada copiado)

- **Rival com nome**: um corredor que aparece sempre, com provocação curta e revanche.
- **Bônus de raspão**: pontos por passar bem perto de um obstáculo sem encostar.
- **Gravar o trecho**: salvar alguns segundos da corrida para compartilhar.
- **Uma luz quente forte por cena**: na Corrida da Virada, os postes e o Theatro aceso (etapa de iluminação).
- Percurso curto (1 km) explica boa parte da qualidade visual dele: vale mais um trecho muito bem feito do que 16 km médios.

## Interlagos: sugestões da auditoria (24/12/2026, só com autorização)

- "Volta 2/3" no painel, nas provas de 8K e 12K (hoje só aparece o km).
- Freada nas curvas do autódromo (na branch, não publicada): o aviso "Curva fechada: freando" repete dezenas de vezes a 3:00/km, o pelotão
  freia em dobro e ela vale também para a Vikings (+83 s no 5K a 3:00/km): acertar isso antes de publicar.
- A direção nova que vem com essa freada precisa de ajuste: com o robô de reação humana (0,25 s), a 3:00/km foram 20 penalidades na volta
  (22 na versão do ar) e, a 5:00/km, o S do Senna passou de 0 em 41 tentativas (no ar) para 11 em 38.
- Prédio dos boxes: base até o chão no fundo (hoje até 15 m de vão, só se vê de longe).

## Corrida da Virada: depois do Theatro (cada item só com autorização)

- ~~Janelas, lojas e entradas nos outros prédios~~ **feito na prova inteira e publicado em 24/12** (23/12/2026, `docs/graficos/fachadas.md`).
- Iluminação definitiva: refletores no Theatro, postes e janelas acesas. Hoje a frente e a lateral da rua ficam escuras à noite.
- Esculturas mais caprichadas no alto do Theatro.
- Foto do telhado visto de cima e da lateral da praça: trocam as partes estimadas por reais (lista em `docs/graficos/theatro.md`).
- ~~Interlagos e Corrida da Virada não abriam sem internet~~: corrigido em `vite.config.js`, publicado em 24/12.
- Fotos que ajudariam: lateral voltada para a Praça Ramos e o telhado visto de cima.
- FPS no celular: 22 a 25 na qualidade baixa (23/12/2026). Primeiro alívio na branch (`src/cidade/leve.js`); falta o usuário medir de novo.
- Pontos turísticos do mapa oficial: feitos em 23/12/2026 na branch (`docs/graficos/marcos.md`). Fotos ajudariam a refinar MASP, Pacaembu e Copan.
- Praça Charles Miller em frente ao estádio: feita em 23/12/2026 na branch (`docs/graficos/marcos.md`). Fotos ajudariam a acertar postes, vagas e árvores.
- Árvores e postes do canteiro da Paulista na reta final.
- Reta final na diagonal da Paulista: é o traçado do GPS; endireitar só com autorização.
- Distância 15K não dá bônus de conclusão nem tem aba própria no ranking (entra em "Todas"): decisão do dono do projeto.
- Pequenos desenhos que ficaram: lista no fim de `docs/graficos/revisao-da-prova.md`.

## Ribeirão Preto (24/12/2026, só com autorização)

- Dez surpresas da cidade, com lugar, peso e risco de cada uma: `docs/percursos/ribeirao/EASTER-EGGS.md`. Os nº 1 a 5 (aviãozinho, Curupira, cano, relógio com a capivara, Pantera e Leão) estão publicados desde 24/12/2026; as outras cinco não foram aprovadas.
- Câmera de 2,6 s no Estádio Santa Cruz durante a contagem (como o MASP na Virada): o estádio fica a 225 m e não aparece correndo.
- Fachadas de dia nos prédios altos.

## Interlagos: grama que falta (achado em 24/12/2026)

- A malha publicada perdeu 1.375 m² de grama (11%) por um defeito do gerador, já corrigido em `scripts/urbano/malha.py`. Gerar de novo só com
  autorização, porque a prova está no ar.

## Mundo Vivo: do trecho de 50 m para as provas (25/12/2026, só com autorização)

- Torcida, asfalto e calçada novos: em teste no 5K da Run for Girls e no de Ribeirão (`mundoVivo` em PROVAS). Falta levar para as outras
  distâncias e provas. Campinas usa cor de time: a camiseta aceita a cor.
- Voluntários, fiscais e torcida mirim ainda são os bonecos antigos: trocar pelos mesmos modelos da torcida.
- Paredes com as texturas novas; janelas com sala atrás nos prédios da reconstrução urbana (prédio em ladeira precisa de base).
- Tela de créditos com a licença do Rocketbox (MIT) quando a torcida entrar no jogo.

## Sensação de jogo: tropeço, pouso e vibração (publicado em 25/12/2026)

Ideias do site gamedev-cheatsheet.com (39 conceitos, sem modelos nem texturas) e do dono. Código em `src/impacto.js`; vale para todas as provas.

- **Tropeço** (feito): a câmera treme com ruído suave, começa forte e para em 0,5 s. Antes era um sorteio novo a cada quadro.
- **Pouso do pulo** (feito): a câmera cede 16 cm e volta em 0,4 s, com um anel de poeira no pé (respingo na chuva, terra na estrada de terra).
- **Vibração do celular** (feita, pedido do dono): toque curto no tropeço (cone, cachorro, capivara) e forte na batida (carro, bicicleta, barreira, mesa...).
  Esbarrar em outro atleta não vibra. Só no Android: o iPhone não deixa página da internet vibrar.
- **Fora, o dono não quis agora**: o boneco travar por um instante na batida.
- **Não usar**: proteção depois da batida (mudaria tropeços e tempo da prova).
- **Ainda possível**: a câmera virar igual em celular lento e rápido (`1 - Math.exp(-4 * dt)` no lugar de `Math.min(1, dt * 4)`).

Nada disso mexe em velocidade, relógio, distância ou penalidade.

## Maratona de Piracicaba: pontos conhecidos e surpresas

Os cinco pontos (Engenho Central, Barcos do Divino, bonecos pescadores, carro da pamonha e pedalinhos) foram autorizados e feitos em 25/12/2026,
publicados em 26/12/2026: `docs/auditoria-ruas/MARATONA-PIRACICABA.md`.

As seis surpresas (peixe que para, Cobrona, boneco que não era boneco, chaminé, Noiva da Colina e duelo de cururu) também foram autorizadas, feitas e
publicadas: mesmo documento.

Reservas, sem autorização: a bola que escapa do campo de futebol (km 0,4) e volta sozinha para o gol; um lápis gigante desenha a caricatura do corredor na parede do Engenho (Salão Internacional de Humor, desde 1974).

## Provas com GPS no Portal que ainda não estão no jogo (consulta de 25/12/2026)

- **Ainda vai acontecer**: 2ª Maratona de Piracicaba, 02/05/2027 (5K, 10K, 21K, 30K e 42K). O GPS vem sem altitude: usar o relevo real. O 42K mede 41,2 km.
- **Já aconteceram, estado de SP**: Corrida do Alvinegro, Piracicaba (5K, 10K, 15K); Pague Menos 8ª etapa, Valinhos (5K, 10K); Corrida Unimed
  Americana (5K, 10K).
- **Já aconteceram, outros estados**: Ilumina Running Energisa, Campo Grande (3K, 5K, 10K); Hoka Sunset Run, Manaus (5K, 10K); WTR Serra do Mar,
  Petrópolis (30K, montanha); Noel Night Run, Chapecó (5K); Rústica de Getúlio Vargas (5K); Night Run Ampére (5K); Desafio das Araucárias, Campo
  Erê (5K); CDS Night Run, Coronel Domingos Soares (5K); Corrida Villa Milani, São Domingos (5K); Desafio Jaborá (5K, o GPS mede 4,7 km).
- Campo Grande e Manaus têm trechos longos sem ponto de GPS (753 m e 277 m): conferir o traçado antes.

## Personagens alternativos (pedido do dono em 26/12/2026)

"Modelos alternativos e exóticos, 6 modelos, não tão extravagantes", com aprovação das imagens **antes** de gerar o 3D. O dono aprovou os seis ("Sim, faça todos"):
Androide, Extraterrestre, Capivara, Onça-pintada, Corredora Neon e Viking. **Feitos em 26/12/2026**, com todos os itens da loja, **publicados no mesmo dia** com o
ok do dono: `docs/personagens/exoticos-2026-12/README.md`. Em seguida ele pediu mais seis.

**Segunda leva ("Quero mais 6", 26/12/2026)**, com "alguns estereótipos de pessoas". O dono escolheu cinco: **Tiozão do Churrasco, Blogueira Fitness, Marombeiro,
Roqueiro e Vovó Maratonista**, aprovou as imagens e o gasto. **Feitos em 3D em 26/12/2026**, com todos os itens da loja, **publicados no mesmo dia**
com o ok dele (`docs/personagens/tipos-2026-12/README.md`). Recusados: Lobo-guará, Bicho-preguiça e
Estátua Grega. Vaga do sexto em aberto: Executivo Atrasado, Surfista, Astronauta, Samurai, Zumbi do km 35 ou Pirata. A graça vem do
jeito e do hobby da pessoa, nunca de raça, região ou religião. Evitar capacete, chapéu, capa, saia longa, bico e
focinho comprido: atrapalham os itens da loja ou a animação.

**Ideias para a próxima leva** (o dono perguntou "Quais mais dá pra criar?", 26/12/2026; falta ele escolher). Preço por personagem: 1,5 crédito do Higgsfield e 35 do Meshy.
Tipos de corredor: Executivo Atrasado, Médica de Plantão, Surfista, Gamer, Skatista, Professor de Ioga, Garçom, Noivo Fujão. Fantasia: Vira-lata Caramelo (em pé, como a Capivara),
Astronauta, Zumbi do km 35, Samurai, Pirata, Múmia, Super-herói inventado. Época do ano: Papai Noel de Verão, Folião de Carnaval, Caipira de Festa Junina.
Sugestão para os seis: Caramelo, Executivo, Médica, Surfista, Astronauta e Zumbi.
**Outros modelos** (ele pediu mais opções além dessas, 26/12/2026; mesmo preço). Bichos em pé, como a Capivara: Coelho (na corrida, "coelho" é quem marca o ritmo), Gato Laranja, Panda,
Tartaruga, Leão, Raposa. Gente: Triatleta, Trilheiro, Estreante, Entregador, Goleiro de Várzea, Bailarina, Lutador de Jiu-jítsu, Mecânico, Bombeiro (sem capacete), Chef de Cozinha.
Fantasia: Pé Grande, Gladiador, Vampiro (sem capa), Ninja (rosto de fora), Elfo. Sugestão: Coelho, Pé Grande, Triatleta, Bailarina, Entregador e Goleiro de Várzea.

**Terceira leva (26/12/2026)**: o dono escolheu Vira-lata Caramelo, Coelho, Pé Grande, Triatleta, Bailarina e Executivo Atrasado. Vistas as imagens, pediu o 3D de quatro:
**Coelho, Triatleta, Bailarina e Executivo Atrasado**, com todos os itens da loja (`docs/personagens/leva3-2026-12/README.md`), **publicados em 26/12/2026** com o ok dele.
Caramelo e Pé Grande ficaram de fora por decisão dele; as imagens estão guardadas (1 crédito do Higgsfield e 35 do Meshy cada, se um dia pedir).

**Quarta leva (26/12/2026)**: ele pediu "Criar mais" e aprovou gerar as imagens dos seis (`docs/personagens/leva4-2026-12/`; **falta ele escolher quais viram 3D**): **Bicho-Preguiça** (a preguiça mais rápida do mundo), **Múmia**
(descansou 3 mil anos, agora ninguém segura), **Carteiro** (anos de treino fugindo de cachorro bravo), **Garçom** (colete e gravata borboleta, corre sem derrubar nada), **Médica de
Plantão** (largou direto de um plantão de 36 horas) e **Noiva em Fuga** (vestido curto e tênis). Imagens dos seis: 3 créditos do Higgsfield. O 3D vem depois, só dos aprovados: 1 do
Higgsfield e 35 do Meshy cada.

**Provas oficiais de pista no velódromo** (feitas, pedido do dono, 01/01/2027; publicado): velocidade, velocidade por equipes, keirin, perseguição por equipes, omnium e madison. Guardado para depois, se ele quiser: os 200 m de classificação da velocidade e mais ciclistas no computador.

**Carro antigo com a bicicleta no suporte** (feito, pedido do dono, 01/01/2027; publicado): vaga em frente à entrada do velódromo.

**Bicicleta no velódromo** (feita, pedido do dono, 01/01/2027; publicado): contra o relógio, volta livre, perseguição e corrida de 3 voltas com vácuo. Guardado para depois, se ele quiser: duas pessoas de verdade na mesma corrida e os outros jogadores verem quem pedala.

**Atrações da noite no quarteirão do velódromo** (feitas, escolhidas pelo dono, 01/01/2027; publicado): velódromo aceso com três ciclistas de luz, show de drones ao lado da pista de aeromodelismo e águas dançantes na lagoa, perto do velódromo.

**Queda d'água da alça sem degraus** (feito, pedido do dono com fotos, 01/01/2027; publicado em 02/01/2027): laje lisa, pedras com espuma na ponta e mureta de balaústres. Detalhes em `docs/ecologico/README.md`.

**Drone com visão de óculos na pista de aeromodelismo** (feito, pedido do dono, 01/01/2027; publicado em 02/01/2027): quinto da lista depois dos quatro aviões, câmera dentro do drone e percurso de 16 portais. Detalhes em `docs/ecologico/README.md`.

**Corrida de drones** (feita, aprovada pelo dono, 02/01/2027; publicada em 02/01/2027): três rivais, duas voltas nos 16 portais, três níveis, luzes à noite e pódio. Nada vai para ranking nem conta. Detalhes em `docs/ecologico/README.md`.

**Ideias dos dois agentes de propostas para o quarteirão do velódromo** (01/01/2027; só propostas, esperando o dono escolher):
- Luz (as balizas da trilha da lagoa e do caminho em volta do velódromo, e os postes da rua de acesso, já foram feitos em 01/01/2027): jardim de luz no gramado ao lado da trilha, balizamento da pista de aeromodelismo, prédios da Fiec e da Secretaria acesos, túnel do velódromo com luz azul, cone de luz nos postes da avenida.
- Vida (torcida, patos, capivaras, gente e bicicletas já foram feitos em 01/01/2027; o dono não quis o resto): garças, seis carimbos novos no guia, ciclistas treinando no velódromo quando ninguém joga, foguete de garrafa PET no pátio da Fiec, buzina do carro antigo e joão-de-barro no poste.
- Já feitas: velódromo aceso e cascata acesa. O som da mata e da lagoa era defeito e foi consertado.
