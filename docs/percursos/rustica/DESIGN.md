# Corrida Rústica de Indaiatuba: design do cenário e dos elementos

Prova: `10-corrida-rustica-de-indaiatuba-2027-01-10` (6K e 10K; a CAMINHADA 6K fica fora).
Escrito em 10/12/2026 pelo designer de jogo. O construtor implementa o que está aqui e o revisor confere pelos
critérios da seção 13. Tudo o que não estiver marcado **OPCIONAL** é obrigatório.

Base que já existe (não refazer): modo `terra: true` em `PROVAS` (src/main.js, ainda não commitado): estrada de terra com
sulcos (`texTerra`/`matTerra`), beira de capim (`matBeiraTerra`), pasto seco, cerca de arame a 8,4 m (`cercaDeArame`),
eucaliptos a 18–40 m, sem prédio, sem carro nas travessas, sem carro líder/moto, quase sem torcida.

---

## 1. O lugar e a ideia

A largada fica na Fazenda Espírito Santo, ao lado da Rodovia João Ceccon, numa manhã de janeiro às 7h (época de
chuva: barro nas baixadas). O percurso corre pela **Rota dos Cavaleiros**, trilha equestre feita no **antigo leito do
Ramal de Piracicaba da E. F. Sorocabana** (ferrovia desmontada), e pelas estradas de terra da fazenda, entre pasto,
cercas de arame, fileiras de eucalipto e capões de mata. A linha de transmissão de 138 kV (LT Ramal Morada do Sol, OSM)
cruza o percurso duas vezes. O 10K desce até um córrego (624 m) e sobe 168 m no total: é a prova mais dura do jogo.

O que vai deixar o mapa com cara de interior paulista: bicho na estrada (vaca, galinha-d'angola, quero-quero),
cavaleiros, trator saindo da roça, poeira, barro e a ponte de tábua. Nada de cidade.

### 1.1 Medidas do percurso (GPS do Portal, `corrida.json`, reamostrado a cada 5 m)

| | 6K | 10K |
|---|---|---|
| Distância do GPS | 6.310 m | 10.010 m |
| Distância no jogo (PistaReal suaviza) | ~6,2 km | 9,80 km (visto no HUD) |
| Altitude | 641–672 m | 624–670 m |
| Subida | 58 m | 168 m |
| Trecho comum com a outra distância | 0–3.850 m (largada até a volta do km 3,9) | idem |
| Ida e volta em faixas paralelas (14–24 m) | ida 920–1.640 × volta 4.710–5.430 | ida 10–1.350 × volta 8.530–fim |

**Consequências para o construtor:**

1. **Posição por coordenada, não por metro.** O `s` do jogo é ~2% menor que o do GPS. Cada elemento abaixo tem
   lat/lon (do próprio traçado do GPS) e a **fração** da distância. Resolver assim (função nova
   `pontoDaFazenda(lat, lon, fracao)`): `pista.passagensPerto(lat, lon, 25)` e ficar com a passagem cujo `s` é o mais
   perto de `fracao × pista.total`. O `d` de cada elemento é o do design (não o da projeção).
2. **Faixas paralelas de ida e volta.** Nos trechos da tabela, a outra passagem fica **sempre do lado direito (D)** de
   quem corre, a 7–24 m. Por isso todo cenário fora da pista (cavaleiros, placas) vai do **lado esquerdo (E)** nesses
   trechos, e qualquer coisa fora da pista precisa ficar a **≥ 11 m do eixo de qualquer passagem**
   (`pista.pertoDe(x, z).dist ≥ 11`).
3. Obstáculos e bichos são **entidades por passagem** (`addEntidade` com `s` daquela passagem): só existem quando o
   corredor chega naquele `s`, e somem 25 m depois. Na outra passagem eles não aparecem. Por isso nenhuma poça ou vaca
   foi posta onde a outra passagem fica a menos de 12 m (as mais perto: 14 m). Galinhas e trator podem terminar a
   travessia perto da outra faixa: é enfeite fora da pista dela.

Convenções: `lado` E = esquerda de quem corre = `d` negativo; D = direita = `d` positivo (como em `colocar()`).
"Velocidade de mundo" = `s.v × escalaTempo()` (6 × a real): a 4:00/km o corredor anda 25 m/s no mundo; a 7:30/km,
13,3 m/s. Gatilhos são **por tempo** (`tempo = (e.s − s.s) / max(vMundo, 4)`) para valer em qualquer pace.
Escala do jogo: o atleta tem 2,15 m (`ALTURA_ATLETA`), ~1,23 × o real; bichos e máquinas seguem a mesma escala.

### 1.2 Regras que valem para todos os elementos

- **Nada acima do chão no caminho do corredor**: todo obstáculo começa no chão (`base` 0). Nenhum elemento fica
  pendurado sobre a pista; o quero-quero nunca passa de 0,55 m de altura. Árvores e cavaleiros só fora da pista.
- **Nunca em curva forte**: para todo elemento fixo, `pertoDeCurva(s) === false` (nenhum `curvaEm > 0,6 rad` em ±40 m).
  As posições abaixo foram escolhidas com a curvatura do GPS em ±40 m ≤ 21°.
- **Nunca nos primeiros e últimos 150 m** (`150 ≤ s ≤ pista.total − 150`).
- **Espaço entre elementos de jogo fixos ≥ 120 m** (lista abaixo: mínimo 130 m, quero-quero 1810 → trator 1940 no 6K).
- **Os obstáculos sorteados de sempre** (`gerarPadrao`: cones, cavaletes, moedas, cachorro, ciclista) continuam, mas
  nunca a menos de 60 m de um elemento fixo da fazenda (função `livreDeFixos(s, 60)` somada a `livre()` no laço de
  geração), nem a menos de 40 m da ponte.
- Posto de água a menos de 40 m de um elemento fixo: o elemento é pulado (não muda de lugar).
- Personagens anônimos e sem marca; animais do Meshy pelo bloco de animal do CLAUDE.md (seção 11).
- Celular: geometria e material compartilhados, `InstancedMesh` ou `achatar()` sempre que der; orçamento na seção 12.

---

## 2. Onde fica cada coisa (tabela mestra)

`s GPS` = metros no GPS do Portal (a numeração da 1ª coluna é só referência); `fração` = s/total do GPS; lat/lon do traçado (5 casas ≈ 1 m); `lado` = de onde
vem ou onde fica o elemento. Curva = maior virada do GPS em ±40 m. "Comum" = mesma coordenada nas duas distâncias.

### 2.1 6K

| # | Elemento | s GPS | fração | lat, lon | lado | curva | obs. |
|---|---|---|---|---|---|---|---|
| 1 | Cavaleiros na trilha (grupo) | 300 | 0,048 | -23.06294, -47.26413 | E | 0° | comum; Rota dos Cavaleiros |
| 2 | Quero-quero | 610 | 0,097 | -23.06295, -47.26712 | E | 6° | comum |
| 3 | Lama | 961 | 0,152 | -23.06273, -47.27050 | E | 0° | comum; mata dos dois lados |
| 4 | Galinhas-d'angola | 1161 | 0,184 | -23.06227, -47.27239 | saem da E | 0° | comum; boca de carreador à E |
| 5 | Cavaleiros na trilha | 1490 | 0,236 | -23.06152, -47.27550 | E | 0° | comum |
| 7 | Quero-quero | 1810 | 0,287 | -23.06094, -47.27856 | E | 8° | comum |
| 7b | Trator (J2) | 1940 | 0,307 | -23.06092, -47.27982 | sai da E | 18° | só 6K; nó 13713783885 (carreador de 465 m). No 6K o J7 não serve: a volta do 6K vira bem ali |
| 8 | Vaca | 2195 | 0,348 | -23.06199, -47.28198 | E | 4° | comum; pasto à E, mata à D |
| 9 | Trator (J3) | 2388 | 0,378 | -23.06319, -47.28335 | sai da E | 6° | comum; nó 13713783892 |
| 10 | Cavaleiros na trilha | 2573 | 0,408 | -23.06417, -47.28481 | E | 0° | perto da placa da trilha (guidepost) |
| 11 | Lama | 2700 | 0,428 | -23.06482, -47.28583 | D | 0° | Rota dos Cavaleiros na mata |
| 12 | Lama | 3078 | 0,488 | -23.06665, -47.28748 | E | 1° | comum; baixada (641 m) |
| 13 | Vaca | 3975 | 0,630 | -23.06644, -47.28049 | E | 4° | só 6K |
| 14 | Lama | 4400 | 0,697 | -23.06401, -47.27773 | D | 0° | só 6K |
| 15 | Trator (J6) | 4628 | 0,733 | -23.06207, -47.27697 | sai da E | 0° | só 6K; nó 13713783905 |
| 16 | Cavaleiros na trilha | 5150 | 0,816 | -23.06209, -47.27266 | E | 0° | volta pela Rota (= 10K 8844) |
| 17 | Galinhas-d'angola | 5300 | 0,840 | -23.06240, -47.27124 | saem da E | 0° | = 10K 8994 |
| 18 | Cavaleiros na trilha | 5500 | 0,872 | -23.06276, -47.26933 | E | 5° | = 10K 9200 |
| 19 | Quero-quero | 5600 | 0,887 | -23.06282, -47.26836 | E | 9° | só 6K |
| 20 | Lama | 5750 | 0,911 | -23.06271, -47.26690 | E | 1° | = 10K 9450 |

Totais 6K: lama 5, vaca 2, galinhas 2, quero-quero 3, trator 3, grupos de cavaleiros 5, ponte 0 (o 6K não passa
pelo córrego).

### 2.2 10K

| # | Elemento | s GPS | fração | lat, lon | lado | curva | obs. |
|---|---|---|---|---|---|---|---|
| 1 | Cavaleiros na trilha | 300 | 0,030 | -23.06290, -47.26422 | E | 5° | comum |
| 2 | Quero-quero | 600 | 0,060 | -23.06295, -47.26713 | E | 2° | comum |
| 3 | Lama | 950 | 0,095 | -23.06274, -47.27050 | E | 4° | comum |
| 4 | Galinhas-d'angola | 1150 | 0,115 | -23.06228, -47.27239 | saem da E | 0° | comum |
| 5 | Cavaleiros na trilha | 1480 | 0,148 | -23.06151, -47.27550 | E | 0° | comum |
| 6 | Trator (J7, em X) | 1604 | 0,160 | -23.06125, -47.27668 | sai da E | 2° | só 10K; nó 7825628517 |
| 7 | Quero-quero | 1800 | 0,180 | -23.06092, -47.27856 | E | 5° | comum |
| 8 | Vaca | 2180 | 0,218 | -23.06200, -47.28196 | E | 6° | comum; pasto à E, mata à D |
| 9 | Trator (J3) | 2373 | 0,237 | -23.06322, -47.28331 | sai da E | 8° | comum |
| 10 | Cavaleiros na trilha | 2560 | 0,256 | -23.06427, -47.28474 | E | 1° | |
| 11 | Lama | 2700 | 0,270 | -23.06507, -47.28580 | D | 3° | |
| 12 | Lama | 3080 | 0,308 | -23.06668, -47.28755 | E | 6° | comum; baixada |
| 13 | Trator (J8, bifurcação) | 4057 | 0,405 | -23.06810, -47.27979 | sai da D | 0° | nó 13713910410 |
| 14 | Lama | 4250 | 0,425 | -23.06958, -47.27884 | D | 14° | descida para o córrego |
| 15 | **Ponte de madeira** | 4645 | 0,464 | -23.06958, -47.27807 | — | 21° | fundo do vale (626 m) |
| 16 | Trator (Jd) | 5953 | 0,595 | -23.06327, -47.27636 | sai da E | 10° | nó 13713783831 |
| 17 | Vaca | 6300 | 0,629 | -23.06288, -47.27370 | E | 6° | |
| 18 | Lama | 6480 | 0,647 | -23.06394, -47.27239 | D | 15° | |
| 19 | Trator (J11) | 6618 | 0,661 | -23.06427, -47.27111 | sai da E | 15° | nó 13713910297 |
| 20 | Galinhas-d'angola | 6900 | 0,689 | -23.06530, -47.26923 | saem da D | 6° | saem da mata |
| 21 | Quero-quero | 7900 | 0,789 | -23.06436, -47.26710 | D | 2° | no meio da subida de 11–12% (persegue na subida) |
| 22 | Vaca + bezerro | 8250 | 0,824 | -23.06331, -47.27008 | vaca E, bezerro D | 6° | pasto à E |
| 23 | Cavaleiros na trilha | 8844 | 0,884 | -23.06209, -47.27266 | E | 0° | = 6K 5150 |
| 24 | Galinhas-d'angola | 8994 | 0,899 | -23.06241, -47.27124 | saem da E | 0° | = 6K 5300 |
| 25 | Cavaleiros na trilha | 9200 | 0,919 | -23.06287, -47.26929 | E | 13° | = 6K 5500 |
| 26 | Lama | 9450 | 0,944 | -23.06277, -47.26687 | E | 8° | = 6K 5750 |

Totais 10K: lama 6, vaca 3 (uma com bezerro), galinhas 3, quero-quero 3, trator 5, cavaleiros 5 grupos, ponte 1.

### 2.3 Estrutura sugerida dos dados (em `PROVAS`)

```js
fazenda: {
  // [tipo, lat, lon, fração, lado (-1 = E, +1 = D), extra]
  '6K':  [['cavaleiros', -23.06294, -47.26413, 0.048, -1], ['queroquero', -23.06295, -47.26712, 0.097, -1], ...],
  '10K': [...],
  ponte: { lat: -23.06958, lon: -47.27807, fracao10K: 0.464, comp: 12 },
  torres: [[-23.0672842, -47.2647158], ...],   // OPCIONAL O4
  placaRota: [-23.063480, -47.284006]           // OPCIONAL O3 (guidepost do OSM)
}
```

`elementosDaFazenda(rotulo)` resolve tudo uma vez ao montar a prova (depois de `pista` existir) e devolve
`[{ tipo, s, lado, extra }]` ordenado por `s`; o laço de geração cria cada entidade quando
`s.sMax + 260 ≥ el.s` (os bichos parados e a poça precisam aparecer antes da neblina, que fecha em 230 m; na chuva 160 m).

---

## 3. Cavaleiro batedor (no lugar do carro líder e da moto)

**O que é**: um cavaleiro de colete laranja, a cavalo, abrindo caminho na frente do pelotão. Em prova rural e
cavalgada é o "batedor" que vai na frente; aqui ele faz o papel da moto com giroflex, que não combina com estrada de terra.

**Onde**: a prova inteira, nas duas distâncias. Mesma regra de posição da moto em `desenharLideres`:
`sCavalo = min(frente + 28, s.s + 38)`, onde `frente = PL.lider(pelotao, s.s)`, com `d = +1,2` (um pouco à direita do
meio). Visível quando `sCavalo ∈ (s.s − 15, s.s + 220)` e o modo é `jogando` ou `contagem`. O carro líder
(cronômetro) não tem substituto obrigatório (ver OPCIONAL abaixo).

**Aparência**:
- Cavalo alazão (pelo `#8a4b24`, crina e cauda `#3b2414`, cascos `#2a2a2a`, estrela branca na testa `#f2efe8`),
  2,15 m até a ponta das orelhas, ~3,0 m de comprimento, cernelha a 1,9 m.
- Arreio feito no código (o modelo do Meshy vem sem arreio, regra de animal): manta `#a8322a` 0,75 × 0,03 × 0,72 m,
  sela `#5b3418` 0,6 × 0,12 × 0,55 m com patilha, dois estribos (caixas 0,12 × 0,04 × 0,08 `#3a3a3a`) e rédeas (duas
  linhas finas `#2b1a10` da mão do cavaleiro até a boca do cavalo). Tudo `achatar()` numa malha, filha do osso `corpo`.
- Cavaleiro batedor: homem de chapéu de palha, camisa branca de manga comprida, **colete laranja `#ff7a00` com duas
  faixas refletivas cinza-claro, sem texto**, calça jeans, bota marrom; na mão direita um mastro de 2,2 m `#d9d9d9`
  com bandeira laranja 0,8 × 0,5 m (`#ff7a00`, sem texto) a ~4 m de altura (fora do alcance de qualquer pulo).
- Modelo: cavalo e cavaleiro do Meshy (seção 11); enquanto não chegam, plano B de blocos (seção 11.5).
- Triângulos: cavalo ~6.000 + cavaleiro ~8.000 + arreio/bandeira ~300 (plano B: ~700 + ~250).

**Comportamento**:
- Velocidade = derivada da posição: `vCav = (sCavalo − sAnterior) / dt` (velocidade de mundo).
  `vCav < 1` → parado (`animarQuadrupede(malha, t, false)`; a cada 3–5 s raspa a pata dianteira direita, `coxa1`
  0,5 rad por 0,6 s). `vCav ≥ 1` → galope com `ritmo = clamp(vCav / 18, 0,6, 1,5)`.
- Na contagem e na largada o cavalo fica parado a 38 m à frente da linha, virado para a frente.
- O cavaleiro balança junto (filho do osso `corpo`) e inclina o tronco 0,06 rad no ritmo do galope.
- O pelotão abre: NPCs com `0 < sCavalo − c.s < 6` e `|c.d − 1,2| < 1,6` recebem `alvoD` para o lado com mais espaço
  (mesmo padrão do carro desgovernado, linha ~4839 de main.js, via `desviarPelotao`, seção 10b.3).

**Efeito no jogo**: nenhum. Não é entidade de colisão (como a moto). Nunca fica a menos de 28 m do corredor.

**Som**: cascos sintetizados (`som.cascos(vol, ritmo)`, seção 10b.2), volume `0,22 × max(0, 1 − dist/60)`; parado: mudo.

**Como entra no código**: `desenharBatedor()` chamado de `desenharPelotao()` quando `prova.terra` (em vez de
`desenharLideres`, que já desliga com `!prova.terra`). Grupo único criado uma vez (como `lideres`). Modelo carregado
só em prova `terra` (padrão `carregarCapivara`: `carregarFazenda(slug)`).

**OPCIONAL – charrete do cronômetro**: no lugar do carro líder, a `frente + 52`, uma charrete de duas rodas
(caixa 1,6 × 0,5 × 1,2 m `#7a4e2b`, rodas Ø1,4 m de raios, varais) puxada pelo mesmo cavalo (outra instância), com o
painel do cronômetro (`L.texCrono`) preso na traseira. Só se sobrar orçamento.

---

## 4. Cavaleiros na trilha (cenário)

**O que é**: grupos de 1 a 3 cavaleiros parados na beira da Rota dos Cavaleiros, assistindo à prova e acenando.
Fazem o papel da torcida (que no modo terra é quase zero) e explicam o nome da trilha.

**Onde**: 5 grupos por distância (tabelas 2.1 e 2.2), sempre do lado **E**. Dentro do grupo, cavalos a cada 2,4 m ao
longo da pista, a `d = −(11,0 a 12,5)` (sorteio com semente do `s`), virados para a pista (giro = perpendicular ±25°).
Conferir `pista.pertoDe(x, z).dist ≥ 11` para cada cavalo; se falhar, empurra mais 2 m para fora (máx. 16 m).
A cerca da beira **abre** ±8 m em volta do grupo (a cerca do molde `terra` passo 6 consulta uma lista nova
`aberturasCerca: [{ s, meia: 8, lado: -1 }]`, como `naTravessa` já faz).

Composição por grupo (sorteio com semente do `s`): 1 cavalo (20%), 2 (50%), 3 (30%). Em gráfico baixo (`nivel` 2) no
máximo 2 por grupo. Cores do cavalo por tinta no material (multiplica a textura): alazão (sem tinta), tordilho
(`#d8d4cc`), baio (`#e0b878`), preto (`#4a4440`).

**Aparência**: mesmo cavalo do batedor, com sela e manta (manta sorteada entre `#a8322a`, `#2f5d8a`, `#d9b54a`);
cavaleiros: o modelo "cavaleiro" (camisa xadrez) e, se gerado, "amazona" (seção 11.3). Sem bandeira.

**Comportamento**:
- Cavalo parado: `animarQuadrupede(malha, t + fase, false)` (fase sorteada para não ficarem iguais) e cauda
  espantando mosca (`rabo.rotation.y = sin(t × 1,7 + fase) × 0,4`).
- Aceno: com o corredor a menos de 45 m, o cavaleiro mais perto da pista ergue o braço direito (osso `RightArm`
  ~2,2 rad para cima, `RightForeArm` balançando ±0,4 rad a 6 Hz) por 1,2 s, a cada 3–5 s.
- Cria quando `s.sMax + 260 ≥ s`; entidade `tipo: 'decor'`, `fixo: false` (some 25 m depois).

**Efeito no jogo**: nenhum (fora da pista, sem colisão). +0,15 em `nivelTorcida` por 60 m em volta do grupo
(a torcida de fundo cresce um pouco: eles batem palma).

**Som**: OPCIONAL relincho (`public/som/relincho.mp3`, se existir), uma vez por grupo, com o corredor a 30 m.
Sem arquivo, nada (relincho sintetizado fica ruim).

**Código**: `grupoDeCavaleiros(s, lado, semente)`; reaproveita `cavaloModelo`, `cavaleiroModelo` e
`montarCavaleiro(cavalo, cavaleiro, { batedor })` do item 3.

---

## 5. Terra, poeira e lama

### 5.1 Poeira nos passos

**O que é**: nuvenzinhas de terra levantando nos pés do corredor, do pelotão, do cavalo batedor e do trator.

**Onde**: em toda a estrada de terra. **Não** levanta: na chuva (`clima.chuva`), no asfalto da Rodovia João Ceccon
(6K GPS 5.820–6.295, fração 0,922–0,998; 10K GPS 9.745–9.910, fração 0,973–0,990; ver `superficieEm`, seção 10b.1) e
nas tábuas da ponte.

**Aparência**: um único `THREE.Points` com `ShaderMaterial` (1 draw call), atributos `posicao`, `tam`, `alfa`, `tom`.
Textura: disco suave feito no fragment shader (`alfa × (1 − smoothstep(0,25, 0,5, r))`). Cor por `tom`:
0 = poeira `#d2a77a`, 1 = barro `#5a3a22`, 2 = fumaça do trator `#5b5b5b`. `depthWrite: false`, `transparent`.
Tamanho em tela `tam × 300 / −mvPosition.z`.
Capacidade (anel circular): `nivel` 0 → 160 partículas, 1 → 96, 2 → 48.

**Comportamento** (vida, tamanho, alfa, velocidade em m/s de mundo):

| Fonte | Quando emite | Qtd | Vida | Tamanho | Alfa | Velocidade |
|---|---|---|---|---|---|---|
| Corredor | a cada passo (mesmo ponto onde toca `som.passo`) | 2 | 0,8 s | 0,25 → 1,0 m | 0,38 → 0 | sobe 0,5; para trás 1,5; ±0,3 lateral |
| NPC (só os 8 visíveis mais perto, a < 40 m da câmera) | a cada 0,3 s (fase sorteada) | 1 | 0,8 s | 0,25 → 0,9 | 0,3 → 0 | idem |
| Cavalo batedor | a cada 0,12 s galopando | 2 | 1,0 s | 0,4 → 1,4 | 0,45 → 0 | sobe 0,6 |
| Trator andando | a cada 0,2 s (rodas traseiras) | 1 | 1,2 s | 0,5 → 1,6 | 0,4 → 0 | sobe 0,4 |
| Escapamento do trator | a cada 0,3 s | 1 (`tom` 2) | 1,0 s | 0,2 → 0,7 | 0,5 → 0 | sobe 1,2 |

Vento: todas derivam `0,3 × vento` na direção `clima.ventoDe`. Crescimento e queda do alfa com `easeOut`.

**Efeito no jogo**: nenhum (visual).

**Som**: nenhum próprio (o passo de terra já muda, seção 10b.2).

**Código**: `criarPoeira(max)` → `{ emitir(x, y, z, tipo), atualizar(dt) }`, criado só em prova `terra`;
`emitir` chamado no ponto do passo em `passo(dt)` (onde `som.passo` toca), em `desenharPelotao` e nas entidades.

### 5.2 Poças de lama

**O que é**: poça de barro molhado comprida no sulco do pneu (janeiro é época de chuva).

**Onde**: 5 no 6K e 6 no 10K (tabelas 2.1 e 2.2): baixadas, trechos de mata (sombra, chão úmido) e a descida do córrego.

**Aparência**:
- Elipse irregular: 4,5 m ao longo da pista × 2,8 m de través; centro em `d = lado × 0,9` (cobre `lado × [−0,5; 2,3]`:
  o meio da estrada é pego; passagem livre de 3,5 m do outro lado e de 1,7 m do mesmo lado).
- Duas malhas sobre a fita da estrada, 0,02 m acima, `polygonOffset` mais forte que `matTerra` (fator −2, unidades −6):
  barro `#5a3a22` (roughness 0,55) com borda mais clara `#7a5034` (anel 0,25 m) e dois ou três espelhos d'água
  `#8fa3ad` (opacidade 0,6, roughness 0,15) dentro. Geometria: `CircleGeometry(1, 16)` com raio de cada vértice
  ±15% (3 variantes pré-feitas, sorteadas pela semente), escalada.
- ~64 triângulos por poça, 2 draw calls. Na chuva: escala 1,25 e espelho d'água mais brilhante (opcional).
- Entidade `fixo: true` (some da tela fora de −200…+900 m como os pórticos).

**Comportamento**: parada. Quem passa espirra barro.

**Efeito no jogo** (teste puro `naPoca(c, poca)` em `src/regras.js`, com teste em `test/regras.test.js`):
`((c.d − p.d) / (1,4 + 0,15))² + ((c.s − p.s) / (2,25 + 0,15))² < 1` e `c.y < 0,05`.
- **Entrou correndo** (sem freio): `s.v ×= 0,6` (uma vez por poça), `s.tremor = 0,15`, 10 respingos de barro
  (`tom` 1, balísticos: sobem 2,5 m/s, gravidade −9), aviso `🟤 Lama! Escorregou` (1100 ms), som `som.lama()`.
- **Entrou freando** (deslizou para baixo antes, `s.freio > 0`): `s.v ×= 0,92`, sem tremor, aviso
  `🟤 Passou devagar pela lama`, 4 respingos. É o uso certo do "deslizar para baixo": reduzir o ritmo.
- **Pulou por cima** (`y ≥ 0,05` em toda a passagem): nada.
- Não conta tropeço (`s.tropecos` não muda) e não dá penalidade.
- Conta: a 4:00/km, cair de 4,17 para 2,50 m/s e voltar (aceleração 0,7 m/s²) custa ~0,6 s reais ≈ 3,6 s no
  relógio da prova; o tropeço custa ~7–8 s. A poça vale ~metade de um tropeço.

**Pelotão**: `desviarPelotao(poca, { antes: 35, meia: 1,55 })`: NPCs que iam passar pela poça vão para o lado livre.
O NPC que não conseguir (preso entre outros) passa e solta 4 respingos.

**Som**: `som.lama()` sintetizado: "tchapt" (seção 10b.2).

**Código**: `poca(s, lado, semente)` com `tipo: 'lama'`; no laço de colisão de `passo()`, `if (e.tipo === 'lama')`
usa `naPoca` (não `R.colide`) e marca `e.pisada = true`.

---

## 6. Trator nos cruzamentos

**O que é**: um trator velho de fazenda saindo devagar de um carreador e atravessando a estrada da prova, como os
carros das travessas na cidade.

**Onde**: 6K 3 vezes (s GPS 1940, 2388, 4628); 10K 5 vezes (1604, 2373, 4057, 5953, 6618). Todas em junções reais do
OSM (nós na tabela 2): J7 (só 10K) é encruzilhada em X; J2, J3, J6, Jd, J11 são carreadores à esquerda; J8 é bifurcação
à direita.
Sempre aparece (probabilidade 1, para ser testável), salvo posto de água a < 40 m.

**Cruzamento desenhado** (no lugar de `adicionarPistaTravessa` em prova `terra`):
- Do lado de onde o trator sai: carreador de terra 4,5 m de largura × 26 m, perpendicular, de `d = lado × 4` a
  `lado × 30` (`planoChao` com `matTerra`), sem faixa de pedestre, sem cones, sem fiscal.
- Do outro lado (em T): porteira de madeira aberta (5 réguas horizontais 3,6 m + diagonal, `#c9b48a`; mourões 0,2 × 1,6 m
  `#6b4426`) em `d = −lado × 8,4`, aberta a 100°, e um pedaço de terra de 6 m.
- Na encruzilhada em X (J7) não há porteira: carreador de terra dos dois lados (o da D tem 4,5 × 20 m).
- A cerca abre nos dois lados: os cruzamentos entram em `travessas` com `{ s, lados: [-1, 1], principal: false,
  terra: true }` (o `naTravessa` de `posicionarCenario` já tira cerca e árvore em volta). Como não são `principal`,
  o laço dos carros não usa.

**Aparência do trator** (feito no código, sem marca e sem texto):
- Trator pequeno sem cabine, com arco de proteção: 3,9 m de comprimento, 2,1 m de largura; rodas traseiras Ø1,6 m
  (largura 0,45), dianteiras Ø0,85 m; capô até 1,45 m; banco a 1,55 m; escapamento vertical até 2,6 m; arco de
  proteção até 2,9 m. Cores: lataria vermelha desbotada `#b8452f`, rodas creme `#e8dcc0`, pneus `#222222`, banco e
  volante `#2b2b2b`, escapamento `#444444`.
- Tratorista de blocos (como o ciclista): camisa `#3d6fa8`, chapéu de palha `#e3c98a`, topo a 2,8 m.
- Rodas com cilindros de 16 lados; ~650 triângulos; `achatar()` do corpo (1 malha) + 4 rodas giratórias (4 malhas).
  Frente para +x (como os carros).

**Comportamento**:
- Cria parado quando `s.sMax + 260 ≥ s`, em `d0 = lado × 12` (dentro do carreador, motor ligado, tremendo
  `y += sin(t × 40) × 0,01`, fumacinha).
- Arranca quando `tempo ≤ (12 − 1,2) / V_TRATOR` = 4,5 s, com `V_TRATOR = 2,4 m/s` (devagar: o carro da travessa
  cruza a ~7 m/s). Anda em linha reta na direção de `−lado` e não muda mais de velocidade.
- Quando o corredor chega, o centro do trator está em `d ≈ lado × 1,2`: ocupa `lado × [−0,75; 3,15]`. Passagem livre:
  do lado de lá (`−lado`), com 2,9 m de folga até a beira. Também dá para passar por trás se o corredor estiver muito
  devagar.
- Segue até `d = −lado × 14` e para (entra na porteira); some 25 m depois que o corredor passa.
- Rodas: `rotation.z −= dist / raio` (traseira 0,8; dianteira 0,42).

**Efeito no jogo**: entidade `tipo: 'trator'` (não `'carro'`: o salto alto sobre carro não vale aqui),
`larg 3,9` (ao longo de `d`), `prof 2,1`, `h 2,9` (altura do arco de proteção; não dá para pular). Bateu: tropeço comum (`PERDA_TROPECO`),
motivo `Bateu no trator`.
Aviso na hora que arranca (4,5 s antes): `🚜 Trator cruzando pela esquerda!` / `…pela direita!` ('alerta', 1800 ms).
Passou sem bater: `+20` pontos e aviso `🚜 Passou do trator! +20`.

**Pelotão**: `desviarPelotao(trator, { antes: 30, meia: 2,3 })` enquanto o trator está entre `±5 m` da pista.

**Som**: motor `som.trator(vol)` (loop sintetizado, volume `0,3 × max(0, 1 − dist/150)`, desliga 25 m depois) e
buzina `som.buzinaTrator()` quando arranca.

**Código**: `trator(s, lado)` (como `carro()`), `travessasDaFazenda(lista)` e um bloco novo no laço depois de
"carros saem das vias principais" para o gatilho por tempo.

---

## 7. Vaca na estrada

**O que é**: vaca Nelore (branca, de cupim, a raça do pasto paulista) parada atravessada na estrada de terra.

**Onde**: 6K 2 (2195, 3975); 10K 3 (2180, 6300, 8250 com bezerro). Sempre `lado` E, que nos cinco pontos é o lado do
pasto (a vaca saiu do pasto). Só em trecho de estrada da fazenda (não na Rota).

**Aparência**:
- Vaca do Meshy (seção 11.2): 1,75 m até o alto da cabeça (escala do jogo), 2,6 m de comprimento, 0,85 m de largura.
  Cinza-esbranquiçada `#e9e5dc`, cupim e pescoço `#d8d2c6`, focinho e cascos `#2b2b2b`, chifres curtos `#d6c9a8`.
  `rigarQuadrupede(cena, 1,75)`, ~5.000 triângulos, textura 1024. Sombra de contato `sombraContato(2,6, 1,0)`.
- Bezerro: o mesmo modelo × 0,6, tinta `#c9a27a` (mestiço caramelo).
- Plano B de blocos: seção 11.5.

**Posição**: vaca **atravessada** (corpo perpendicular à pista), centro em `d = lado × 1,0`, cabeça para o lado de
fora (`lado`). Bezerro **paralelo** à pista em `d = −lado × 2,4`, 1 m à frente da vaca.

**Comportamento**: parada pastando: 4 s de cabeça baixa (osso `cabeca` `rotation.z` −0,5, mastigando ±0,05 a 2 Hz),
2 s de cabeça erguida; cauda espantando mosca (`rabo` ±0,5 rad, 1,4 Hz). Quando o corredor passa
(`s.s > e.s + 3`), vira a cabeça para ele (`rotation.y` até 0,6 rad em 0,5 s). Não anda.

**Efeito no jogo**: entidade `tipo: 'vaca'`, `larg 2,6`, `prof 0,9`, `h 2,0` (**não dá para pular**: o pulo chega a
1,84 m e `FOLGA_PE` 0,15; com `h` 2,0 o pé sempre bate). Bezerro: `larg 0,5`, `prof 1,55`, `h 2,0`.
Livre para o corredor (já com a folga de 0,35 m): `d ≤ −0,65 × lado` ou `d ≥ 2,65 × lado`; com bezerro (10K 8250),
corredor de 1,15 m em `d ∈ lado × [−1,8; −0,65]`, ou a beira do lado da vaca.
Bateu: tropeço comum, motivo `Esbarrou na vaca`. Aviso por tempo: `🐄 Vaca na estrada!` 3,5 s antes ('alerta', 1500 ms).

**Pelotão**: `desviarPelotao(vaca, { antes: 35, meia: 1,7 })`.

**Som**: mugido `som.mugido(vol)` (sintetizado; ou `public/som/mugido.mp3` se existir) 2 s antes, volume 0,35.

**Código**: `vaca(s, lado, { bezerro })` no padrão `capivara()` (modelo com `clonarComOssos`, plano B de blocos).

---

## 8. Quero-quero bravo

**O que é**: o quero-quero que defende o ninho no pasto e corre gritando atrás de quem passa perto. Aqui ele **não
voa**: corre pelo chão com as asas meio abertas, dando saltinhos.

**Onde**: 6K 3 (610 E, 1810 E, 5600 E); 10K 3 (600 E, 1800 E, 7900 D, no meio da subida mais íngreme).

**Aparência** (feito no código, ~160 triângulos, 6 malhas):
- 0,43 m de comprimento, 0,37 m de altura em pé (escala do jogo).
- Corpo elipsoide (esfera escalada 0,2 × 0,13 × 0,12) dorso cinza-pardo `#8c8f84`, ombro bronze-esverdeado `#6b7a4a`;
  peito preto `#1a1a1a`; barriga branca `#f2f2ee`; cabeça cinza `#a9aaa4` com garganta preta; topete fino para trás
  (cone 0,07 m `#1a1a1a`); olho vermelho `#d22a1e`; bico rosado `#d9534f` com ponta preta; pernas finas `#d77a7a`
  (0,16 m). Asas: dois leques planos cinza com faixa branca `#f2f2ee` e esporão vermelho `#c0392b`.
- Ninho: rodinha de capim seco (anel `#b9a46a`, Ø0,35 m) com 2 ovos oliva pintados (`#8a7d4a`, 0,06 m) em
  `d = lado × 6,0`. O pássaro espera em `d = lado × 5,0`.

**Comportamento**:
- Esperando: em pé no ninho, cabeça girando, a cada 2 s um "téu-téu" baixinho (volume 0,12).
- Aviso 3 s antes: `🐦 Ninho de quero-quero!`.
- Gatilho: quando `s.s ≥ e.s − 2`, começa a perseguir: cola em `s = s.s − 3,2` e `d = s.d + lado × 0,9`
  (entra suave em 0,3 s), por **1,8 s** ou até ficar 40 m longe do ninho (o que vier antes). Saltinhos
  `y = |sin(t × 18)| × 0,15`; asas batendo ±0,9 rad a 14 Hz, abertas mostrando o branco; pernas a 22 rad/s.
  **Nunca passa de 0,55 m de altura** (ponto mais alto da asa).
- Depois para, fecha as asas e volta andando para o ninho (0,8 m/s); some 25 m depois.

**Efeito no jogo**: não colide (entidade `tipo: 'decor'`, sem `larg/prof`).
Susto que dá gás: enquanto persegue, `alvo × 1,05`. No fim, `+15` pontos e aviso `😅 Fugiu do quero-quero! +15`.
Aviso ao começar: `🐦 Quero-quero bravo! Corre!` ('alerta', 1200 ms).
Pelotão: não reage (só o jogador é perseguido).

**Som**: `som.queroQuero(vol)` sintetizado, um par "qué-ro" a cada 0,32 s durante a perseguição (volume 0,3).

**Código**: `queroQuero(s, lado)`; perseguição no `anima(t)` da entidade, lendo `estado`; o `×1,05` entra no cálculo de
`alvo` em `passo()` (`s.sustoQQ > 0`).

---

## 9. Galinhas-d'angola

**O que é**: bando de galinhas-d'angola ("tô-fraco") atravessando a estrada em fila, gritando.

**Onde**: 6K 2 (1161 da E, 5300 da E); 10K 3 (1150 da E, 6900 da D, 8994 da E).

**Aparência** (no código, sem Meshy):
- 8 aves (6 em `nivel` 2). Cada uma 0,6 m de comprimento × 0,55 m de altura (escala do jogo): corpo redondo
  (esfera achatada 0,3 × 0,24 × 0,22) cinza-chumbo `#3d4248` **com pintas brancas** (textura de canvas 64 × 64,
  ~40 pintas `#f2f2f2` de 2 px); cabeça pequena azul-esbranquiçada `#7fb6d9`; capacete marrom `#b07a3c`
  (cone 0,05 m); barbelas vermelhas `#c8312b`; pernas `#8a8f96`.
- Três `InstancedMesh` por bando: corpos (com a textura), cabeças (cores por vértice) e pernas (2 por ave).
  3 draw calls por bando, ~90 triângulos por ave.

**Comportamento**:
- Esperam escondidas no capim em `d = lado × 7,5` (atrás da beira, antes da cerca), em fila ao longo de `d`.
- Gatilho por tempo: a 2,6 s da chegada do corredor a líder começa a atravessar a `3,2 m/s`, rumo `−lado`; cada uma
  sai 0,22 s depois da da frente (espaço de ~0,85 m). Quando o corredor chega, a fila (~6 m) ocupa
  `≈ lado × [−1; 4,5]`: o lado de lá (`−lado`, além de 1,4 m) está livre, ou se pula.
- Andar: corpo balançando (`y = |sin(t × 16 + k)| × 0,04`), cabeça indo e vindo (±0,05 m), pernas ±0,6 rad.
- Ao chegar em `d = −lado × 9` param e somem 25 m depois.
- Bateu numa: o bando inteiro espalha (cada uma corre para longe do corredor a 6 m/s por 1 s, asas batendo, sem
  subir mais de 0,5 m) e grita o alarme.

**Efeito no jogo**: uma entidade por ave, `tipo: 'galinha'`, `larg 0,45`, `prof 0,6`, `h 0,55` (pulo comum passa
fácil). Bateu: `s.v ×= 0,6` (mais leve que o tropeço: campo novo `perda` na entidade, usado no laço de colisão no lugar
de `R.PERDA_TROPECO` quando existir), conta tropeço, motivo `Tropeçou nas galinhas-d'angola`.
**Só um esbarrão por bando**: ao primeiro, todas do bando ficam `atingido = true`.
Pulou o bando inteiro (passou o `s` delas com `y > 0,55` e sem esbarrar): `+10` pontos, aviso `🐦 Pulou as galinhas! +10`.
Aviso quando começam a atravessar: `🐦 Galinhas-d'angola atravessando!` ('alerta', 1200 ms).

**Pelotão**: não desvia (as galinhas passam entre as pernas); NPC a menos de 0,5 m de uma ave a faz desviar 0,6 m
(efeito só visual).

**Som**: `som.toFraco(vol)` sintetizado: frase "tô-fra-co" de 2 a 3 vozes, repetida a cada 0,8 s com o corredor de
90 m a 20 m; alarme `som.alarmeAngola()` no esbarrão.

**Código**: `bandoDeGalinhas(s, lado, n)` cria as entidades e um objeto de bando compartilhado (gatilho, espalhar).

---

## 10. Ponte de madeira no córrego (só 10K)

**O que é**: pontilhão de tábuas onde a estrada da fazenda cruza o córrego no fundo do vale.

**Por que ali**: o córrego do OSM (`waterway=stream`, way 1512254505) corre paralelo à estrada a 30–47 m, de 10K GPS
4.500 a 4.760, e termina a 40 m da estrada (o OSM está incompleto); o fundo do vale do percurso é em 4.580 (624 m).
O único trecho reto do fundo do vale é 4.605–4.765; a ponte fica em **4.645** (curva ±40 m: 21°), coordenada
**-23.06958, -47.27807**, rumo da pista 318°. O 6K não passa pelo córrego: lá não há ponte.

**Aparência** (no código, padrão da ponte do parque em `marcosDoParque`):
- Tabuleiro de 12 m (`s0 ± 6`) × 8,2 m (a largura da rua): 24 tábuas de 0,45 m (vão de 0,05 m), 0,08 m de espessura,
  3 tons alternados `#9c6a3c` / `#8a5a32` / `#a8774a`, 0,06 m acima da estrada (`ACIMA_RUA`). Material de piso com
  `polygonOffset` forte (como `matVerticePiso`).
- Duas vigas laterais 0,3 × 0,3 m `#6b4426` em `d = ±4,0`, y −0,25; 4 pilares 0,25 × 1,4 m até a água.
- Guarda-corpo dos dois lados em `d = ±4,15`: montantes a cada 2 m (7 por lado) 0,14 × 1,2 × 0,14 m `#6b4426`,
  corrimão 0,12 × 0,12 m `#7a4e2b` a 1,2 m e travessa a 0,6 m.
- Córrego: faixa de água `#2f6f86` (roughness 0,2) de 3 m, perpendicular à pista, de `d = −30` a `d = +50` (do lado D
  ela encosta na faixa do córrego que o jogo já desenha a partir de `osm.rios`), como a água da ponte do parque
  (caixa fina por cima do chão com `polygonOffset`). Embaixo das tábuas, a mesma água (aparece nos vãos).
- Margens: 6 pedras por margem (`IcosahedronGeometry(1, 0)` 0,3–0,7 m, `#8d8478`/`#6f675c`) e 6 touceiras de taboa
  (5 cones finos `#6f8f3a` de 1,4 m com espiga `#6b4a2a`), a 5–12 m do eixo, em `InstancedMesh`.
- Tudo `achatar()`: madeira 1 malha, piso 1 malha, água 1 malha, pedras e taboas 2 `InstancedMesh`. ~1.300
  triângulos, 5 draw calls.
- Cerca e eucalipto saem num raio de 14 m (`areasSemArvore.push([x, z, 14])` e a abertura de cerca ±12 m).

**Comportamento**: parada. Lista `trechosPonte = [[s0 − 6, s0 + 6]]`.

**Efeito no jogo**:
- Passos de madeira dentro do trecho (`superficieEm(s) === 'madeira'`).
- Guarda-corpo segura: dentro do trecho, `|s.d| ≤ 3,75`. Passou disso: o corredor volta para `sinal × 3,75`
  (corrigindo `s.x/s.z` a partir de `emEst(s.s)` e `direita()`), `s.v ×= 0,9`, aviso `🪵 Guarda-corpo!` (no máximo um
  a cada 2 s). Sem penalidade.
- Sem obstáculo sorteado a menos de 40 m da ponte.
- Pelotão: `alvoD` limitado a ±3,4 no trecho.

**Som**: passos `som.passo('madeira')` (seção 10b.2); com NPC na ponte, um "toc" baixo a cada 0,18 s (volume 0,08);
OPCIONAL água correndo `som.corrego(vol)` (ruído filtrado) a menos de 40 m.

**Código**: `marcosDaFazenda()` chamado em `construirOSM()` quando `prova.terra` (como `marcosDoParque()`), com a
ponte vinda de `PROVAS[...].fazenda.ponte`, posicionada pela passagem de `pista.passagensPerto` (como o parque faz).

---

## 10b. Peças comuns (infraestrutura)

### 10b.1 Superfície do chão

`superficieEm(s)` → `'madeira'` dentro de `trechosPonte`; `'asfalto'` nos trechos da rodovia (calculados ao carregar:
trechos de pelo menos 30 m em que alguma via `primary` do `osm.vias` passa a < 6 m do eixo; esperado 6K ~5,70–6,17 km
e 10K ~9,54–9,70 km do jogo); senão `'terra'`; fora da rua (`|d| > MEIA_RUA`) `'capim'`.

### 10b.2 Sons (todos sintetizados em `src/som.js`, sem arquivo; se existir o arquivo opcional, usa o arquivo)

| Função | Receita |
|---|---|
| `passo(superficie)` | aceita `true` (calçada, como hoje) ou texto. `terra`: ruído passa-banda 700 Hz Q 0,7 ganho 0,13 + "crec" de pedrisco passa-alta 2,5 kHz ganho 0,04, 20 ms. `madeira`: seno 150→95 Hz caindo em 0,11 s + ruído passa-banda 450 Hz Q 3 por 0,06 s, ganho 0,22, tom ±8%. `asfalto`: o passo atual (900 Hz). `capim`: passa-baixa 600 Hz ganho 0,08. |
| `cascos(vol, ritmo)` | loop: a cada passada (período `1 / (2,1 × ritmo)` s) três batidas em 0, 0,07 e 0,14 s; cada batida = ruído passa-banda 380 Hz Q 1,5 com queda de 40 ms + seno 120 Hz 30 ms. `vol` 0 desliga. |
| `trator(vol)` | loop: dente de serra 48 Hz + quadrada 96 Hz, modulados em amplitude a 11 Hz ("puc-puc"), passa-baixa 380 Hz; ganho `vol × 0,3`. |
| `buzinaTrator()` | quadrada 300 Hz 0,18 s, pausa 0,08 s, 0,25 s; passa-baixa 1,2 kHz; ganho 0,25. |
| `mugido(vol)` (arquivo opcional `mugido.mp3`) | dente de serra 125→140 Hz (0,25 s) → 105 Hz (1,1 s), vibrato 5 Hz ±3 Hz; passa-baixa abrindo 400→1.200 Hz em 0,3 s e fechando; formantes 700 Hz Q 5 e 1.150 Hz Q 6; 1,3 s; ganho `0,35 × vol`. |
| `queroQuero(vol)` (opcional `quero-quero.mp3`) | um par: nota 1 triangular 2,9→2,3 kHz em 0,11 s, nota 2 2,6→2,1 kHz em 0,09 s, 40 ms entre elas; ataque 5 ms; ganho `0,3 × vol`. |
| `toFraco(vol)` (opcional `galinha-angola.mp3`) | "tô" 0,11 s a 1.150 Hz, pausa 0,05, "fra" 0,07 s a 1.500 Hz com 40% de ruído, pausa 0,03, "co" 0,13 s 1.300→1.050 Hz; onda quadrada → passa-banda 1,6 kHz Q 1,2, modulação de 60 Hz (aspereza); 2–3 vozes com atraso 0–0,35 s e tom ×0,94–1,08; ganho `0,35 × vol`. |
| `alarmeAngola()` | 12 "tchek" (quadrada 1,8 kHz, 40 ms) a cada 70 ms ±20 ms; ganho 0,3. |
| `lama()` | ruído passa-baixa 300 Hz 0,15 s + seno 90→50 Hz 0,12 s; ganho 0,4. |
| `corrego(vol)` OPCIONAL | ruído passa-banda 1,8 kHz Q 0,8 com o ganho oscilando devagar (0,3 Hz ±30%); ganho `vol × 0,12`. |

`pararLoops()` também desliga `cascos`, `trator` e `corrego`.

### 10b.3 `desviarPelotao(e, { antes, meia })`

Para cada NPC com `0 < e.s − c.s < antes` e `|c.d − e.d| < meia + 0,6`: `lado = c.d ≥ e.d ? 1 : −1`, mas se esse lado
não tem espaço até ±3,4, usa o outro; `c.alvoD = clamp(e.d + lado × (meia + 0,9), −3,4, 3,4)` e `c.d += lado × 4 × dt`
(igual ao que já se faz com o carro desgovernado).

### 10b.4 Ganchos de teste (`window.__dbg`, só em desenvolvimento)

`fazenda()` → lista `[{ tipo, s, lado, criado, atingido }]`; `poeira()` → `{ vivas, max }`;
`superficie(s)`; `forcar(tipo, s)` cria o elemento a `s` para teste.

---

## 11. Modelos: pedidos ao Meshy e plano B

Pasta das fichas: `docs/personagens/cavalo/`, `docs/personagens/vaca/`, `docs/personagens/cavaleiro/` (guardar as
imagens geradas como `3-vistas.png`, como `border-collie/`). Arquivos no jogo: `public/modelos/cavalo.glb`,
`vaca.glb`, `cavaleiro.glb`, `cavaleiro-batedor.glb` (e OPCIONAL `amazona.glb`). Carregar só em prova `terra`.

### 11.1 Cavalo (imagem no Higgsfield, 3D no Meshy)

Uma imagem só com as três vistas (lateral principal, frente e costas), bloco de animal do CLAUDE.md. **Sem sela e sem
arreio** (a regra proíbe acessório no animal; sela, manta, estribo e rédea são feitos no código):

> Stylized 3D animated movie style horse, friendly and appealing, original design. A sturdy Brazilian ranch horse
> with a chestnut sorrel coat (warm reddish brown), slightly darker brown mane and tail, a small white blaze on the
> forehead and dark grey hooves. Standing with all four legs straight and apart, clear visible empty space between
> the two front legs and between the two hind legs, legs not crossing, weight even on the four hooves. Head and neck
> raised, looking straight forward, ears up, mouth closed. Tail held slightly away from the body and extended
> backwards, clearly separated from the hind legs, ending above the hocks. No saddle, no bridle, no halter, no reins,
> no saddle blanket, no collar, no tag, no rider, no accessories. Character sheet with three views of the same horse
> in one image: right side view (main, large), front view and back view. Solid neutral clean light gray background,
> studio lighting, sharp focus, the whole animal completely in frame. No logos, no brand marks, no text.

Meshy: Image to 3D (multi-view), **remesh ~6.000 triângulos**, textura 1024, **sem rigging** (o esqueleto é do jogo).

### 11.2 Vaca

> Stylized 3D animated movie style cow, friendly and appealing, original design. A Brazilian Nelore zebu cow:
> light grey-white coat with slightly darker grey on the neck and hump, a prominent hump over the shoulders, long
> droopy ears, short upward horns, loose dewlap skin under the neck, black nose and dark hooves, thin tail with a
> black tuft. Standing with all four legs straight and apart, clear visible empty space between the two front legs
> and between the two hind legs. Head raised level, looking straight forward, the head is the highest point at the
> front of the body, mouth closed. Tail extended straight back, away from the hind legs, not touching the legs. No
> collar, no bell, no ear tag, no halter, no rope, no brand marks on the skin, no accessories. Character sheet with
> three views of the same cow in one image: right side view (main, large), front view and back view. Solid neutral
> clean light gray background, studio lighting, sharp focus, the whole animal completely in frame. No logos, no text.

Meshy: remesh ~5.000 triângulos, textura 1024, sem rigging. No jogo: `rigarQuadrupede(cena, 1,75)`. Se a detecção da
frente errar (o lombo ficar mais alto que a cabeça), usar `{ inverter: true }` (já existe).

### 11.3 Cavaleiros (humanos: bloco de pose A do CLAUDE.md)

O cavaleiro é **um personagem humano separado**, gerado em pose A e com rigging humanoide do Meshy, e sentado no
cavalo pelo código. Montagem de cada pedido: **[vista] + [personagem] + bloco de estilo + bloco de pose** (os dois blocos
são os de `docs/personagens/sorriso-2026-12/README.md`, copiados sem mudar). Vistas: frente primeiro; depois
`Exact 90-degree right side profile view of the same character and outfit, smiling.` e
`Back view seen directly from behind, same character and outfit.` usando a frontal como referência.

`cavaleiro.glb`:

> Adult man around 45 years old, Brazilian countryside horse rider, light brown skin, short black hair with grey at
> the temples, friendly smile, original character not resembling any real person. Wearing a light straw cowboy hat
> with a plain brown band, a red and white checkered long-sleeve button shirt with the sleeves rolled to the elbows,
> plain blue jeans, a plain brown leather belt and plain brown leather riding boots. No sunglasses, no watch, no
> bandana, no cap, nothing in the hands. No logos, no brand marks, plain clothing and boots.

`cavaleiro-batedor.glb`:

> Adult man around 35 years old, light tan skin, short dark brown hair, friendly smile, original character not
> resembling any real person. Wearing a light straw cowboy hat with a plain brown band, a plain white long-sleeve
> shirt, a plain bright orange safety vest with two silver reflective horizontal stripes and no text, plain blue
> jeans and plain brown leather riding boots. No sunglasses, no watch, no bandana, no cap, nothing in the hands.
> No logos, no brand marks, no text, plain clothing and boots.

OPCIONAL `amazona.glb`:

> Adult woman around 35 years old, medium brown skin, long dark hair in a low braid, friendly smile, original
> character not resembling any real person. Wearing a light straw cowboy hat with a plain brown band, a plain olive
> green long-sleeve shirt, plain beige riding trousers and plain brown leather riding boots. No sunglasses, no watch,
> no bandana, no cap, nothing in the hands. No logos, no brand marks, plain clothing and boots.

Meshy: multi-view, remesh ~8.000 (pode ser 10.000, o padrão do CLAUDE.md), textura 1024, rigging humanoide
(~1,75 m), um GLB sem animação obrigatória (o jogo põe a pose). O chapéu de palha não é vendido na loja (não fere a
regra de acessórios).

### 11.4 Como o esqueleto procedural lida com o cavaleiro em cima

`rigarQuadrupede` (src/quadrupede.js) **não pode receber o cavaleiro junto na malha**, por três motivos que estão no código:
1. Ele escala pela altura total (`alturaFinal / altura do modelo`) e tira a barriga (`H × 0,42`), a cabeça (`H × 0,62`)
   e o rabo dessa altura: com um cavaleiro em cima, H vira ~2,9 m e a barriga sobe para cima do lombo.
2. Todo vértice abaixo da barriga vira pata (`coxa`/`canela` do quadrante): as pernas do cavaleiro, penduradas ao
   lado do cavalo, iam galopar junto com as patas.
3. As médias de cada quadrante (centro das patas) iam puxar as patas para o meio, onde ficam as botas do cavaleiro.

Por isso: **cavalo sozinho** no `rigarQuadrupede(cena, 2,15)` e **cavaleiro separado** como filho do osso `corpo`:
- Altura da sela: na malha já rigada, maior `y` dos vértices com `|x + 0,05 L| < 0,08 L` e `|z| < 0,1` (o lombo atrás
  da cernelha) = `dorso`. A sela fica em `dorso + 0,06`; o quadril do cavaleiro em `dorso + 0,16`, `x = −0,05 L`,
  `z = 0`. Como filho de `corpo`, posição local = essa posição menos a posição do osso (`(0, barriga, 0)`).
- Cavaleiro na escala dos atletas (2,15 m em pé), girado para a frente do cavalo (+x); confirmar o sinal do giro no teste.
- Pose sentada por osso (nomes do rig do Meshy, os mesmos de `ACESSORIOS_3D`), aplicada depois do mixer em todo quadro:
  `LeftUpLeg`/`RightUpLeg` coxa para a frente ~1,25 rad e para fora ~0,35 rad (abraçar o barril, largura ~0,75 m);
  `LeftLeg`/`RightLeg` joelho dobrado ~1,3 rad; `LeftFoot`/`RightFoot` −0,2; `Spine` +0,08 para a frente;
  braços descendo da pose A e indo à frente (`LeftArm`/`RightArm` ~0,75 rad para baixo e ~0,6 à frente,
  `LeftForeArm`/`RightForeArm` ~0,9) para as mãos ficarem na rédea, 0,35 m à frente do quadril.
  Batedor: braço direito dobrado para cima segurando o mastro (mastro filho de `RightHand`).
  Os sinais dependem do eixo dos ossos do Meshy: calibrar uma vez numa página de teste (como foi feito com os acessórios).
- Galope: o cavaleiro já sobe e desce com `corpo`; soma `Spine.rotation.x += sin(fase) × 0,06`.
- Ajuste pequeno e opcional em `rigarQuadrupede`: opção `{ caudaLonga: true }` para o cavalo, que manda para o osso
  `rabo` os vértices com `x < −0,42 L` **mesmo abaixo da barriga** (a cauda do cavalo desce até o jarrete e hoje viraria
  pata traseira). Sem a opção, nada muda para cachorro e capivara.

### 11.5 Plano B (enquanto os modelos não chegam ou se falharem)

Mesmo padrão de `capivara()`/`cachorro()`: modelo carregado → usa; senão, blocos com `G.*`, `membro()` e `mat()`.
- **Cavalo de blocos** (~700 triângulos): barril `G.capsula` (raio 0,42, comprimento 1,5, deitado em x) a y 1,35;
  peito e anca `G.esfera`; pescoço `G.capsula` (0,2 × 0,9) inclinado 50° para cima na frente; cabeça `G.caixa`
  0,62 × 0,25 × 0,24 inclinada 25° para baixo, focinho `#5a3018`; orelhas 2 `G.cone` 0,12; crina caixa fina `#3b2414`;
  cauda `G.capsula` 0,08 × 0,8 inclinada −40°; 4 patas com coxa `membro(0,6, 0,1)` + canela `membro(0,6, 0,06)` +
  casco `G.cilindro` 0,08 × 0,12 `#2a2a2a`. Cor `#8a4b24`, estrela `#f2efe8`. Galope igual ao do cachorro de blocos
  (`coxa/canela.rotation.z`), frequência 9 rad/s × ritmo. Arreio igual ao do modelo.
- **Cavaleiro de blocos** (~250 triângulos): tronco `G.capsula` (camisa `#c0392b`; batedor `#ff7a00` com duas faixas
  `#d9d9d9`), cabeça `G.esfera` com pele de `PELES`, chapéu (aba `G.cilindro` r 0,26 × 0,02 + copa r 0,12 × 0,13,
  `#e3c98a`), coxas `membro(0,5)` para a frente, canelas `membro(0,5)` para baixo (jeans `#3b5b8c`), botas `#5a3a22`,
  braços para a rédea.
- **Vaca de blocos** (~600 triângulos): barril `G.capsula` (raio 0,45, comprimento 1,5) `#e9e5dc` a y 1,15; cupim
  `G.esfera` `#d8d2c6` na cernelha; cabeça `G.caixa` 0,5 × 0,3 × 0,26 com focinho `#2b2b2b`; barbela caixa fina;
  orelhas caídas `G.caixa` 0,22 × 0,06 × 0,12; chifres `G.cone` 0,14 `#d6c9a8`; 4 patas `membro(0,45)` + `membro(0,42)`
  e cascos `#3a3a3a`; cauda fina com pompom `#2b2b2b`. Animação de pastar no grupo da cabeça.

---

## 12. Orçamento (celular)

| Elemento | Visíveis ao mesmo tempo (pior caso) | Triângulos | Draw calls |
|---|---|---|---|
| Batedor (cavalo + cavaleiro + arreio) | 1 | ~14.300 | 3 |
| Grupo de cavaleiros (alta / baixa) | 3 / 2 | ~43.000 / ~28.600 | 9 / 6 |
| Poeira | 1 sistema | 2 por partícula (pontos) | 1 |
| Poças | 2 | ~130 | 4 |
| Trator | 1 | ~650 + tratorista ~150 | 6 |
| Vaca + bezerro | 2 | ~10.000 | 4 |
| Quero-quero + ninho | 1 | ~200 | 7 |
| Bando de galinhas | 1 | ~720 | 3 |
| Ponte + córrego | 1 | ~1.300 | 5 |
| **Total extra no pior trecho** (10K 1.150–1.604: galinhas, cavaleiros, trator, batedor) | | **≤ 60.000** | **≤ 25** |

Medir com `renderer.info.render` (seção 13).

---

## 13. Critérios de aceitação (testáveis)

Posição e regras de pista:
1. `__dbg.fazenda()` lista exatamente os elementos das tabelas 2.1 e 2.2 (contagens por tipo e lado), cada um a menos
   de 15 m (em `s`) de `fração × pista.total`.
2. Para todo elemento fixo: `!pertoDeCurva(s)` e `150 ≤ s ≤ pista.total − 150`; entre dois elementos de jogo fixos
   (não conta cavaleiros) ≥ 120 m.
3. Nenhum obstáculo sorteado (`gerarPadrao`) a menos de 60 m de elemento fixo nem a menos de 40 m da ponte.
4. Todo cavalo dos grupos de cavaleiros a ≥ 11 m do eixo de qualquer passagem e do lado E; a cerca some ±8 m em volta.
5. Toda entidade com colisão tem `base` 0 (ou indefinida); o ponto mais alto do quero-quero ≤ 0,55 m em todos os quadros.

Corrida:
6. Piloto automático com desvio simples (se há trator, vaca, poça ou galinhas a menos de 50 m, vai para
   `d = −lado × 2,4`, ou `d = −lado × 1,2` na vaca com bezerro, e volta ao meio depois) completa o 10K a 4:00/km e o 6K a 6:00/km com **0 penalidades** e
   **0 tropeços** de elementos da fazenda (motivos `Bateu no trator`, `Esbarrou na vaca`, `Tropeçou nas galinhas-d'angola`).
7. Corredor parado no meio (`d = 0`, sem desviar, sem pular): bate em toda vaca e em todo trator, pega toda poça.
8. Poça: entrando a 4:00/km sem freio, `v` logo depois = 0,60 × `v` (±0,01) e `s.tropecos` igual; com `s.freio > 0`,
   ≥ 0,90 × `v`; pulando, `v` igual. Teste puro de `naPoca` em `test/regras.test.js` (dentro, borda, fora, no ar).
9. Trator: arranca 4,5 s (±0,1) antes da chegada em qualquer pace de 3:00 a 9:00/km; com o corredor no `s` do trator,
   o centro dele está em `d = lado × 1,2` (±0,4); aviso aparece na hora que arranca; `h` 2,9 (pulo não passa).
10. Vaca: com o pulo no auge (`y` 1,84) a colisão ainda acontece (`h` 2,0).
11. Galinhas: no máximo 1 tropeço por bando; pulando no tempo certo, nenhum; `s.v` cai para 0,6 × no esbarrão.
12. Quero-quero: persegue 1,8 s (±0,1) ou até 40 m do ninho; fica 2,5–4 m atrás do corredor; dá +15 pontos.
13. Ponte (só 10K): `superficieEm(s0) === 'madeira'` em `s0 ± 6`; nesse trecho `|s.d|` nunca passa de 3,75 e não há
    penalidade; no 6K `trechosPonte` é vazio.
14. Batedor: visível em `contagem` e `jogando` nas duas distâncias, parado na contagem, nunca a menos de 28 m do corredor;
    nenhum NPC desenhado a menos de 1,0 m de lado dele dentro de ±3 m de `s` (amostrar 1 vez por segundo no 10K inteiro).

Visual, som e desempenho:
15. Poeira: `__dbg.poeira().vivas ≤ max` do nível; 0 partículas novas na chuva, na ponte e no asfalto da rodovia;
    um único draw call.
16. Sons: cada função da seção 10b.2 toca sem erro com o áudio ligado e não toca nada com o som desligado;
    `pararLoops()` deixa `cascos`, `trator` e `corrego` mudos.
17. Desempenho (Playwright com emulação Pixel 7, `nivel` 2): no 10K em s = 30 (largada) e s = 1.400 (trecho mais cheio),
    `renderer.info.render.calls` ≤ base + 25 e `triangles` ≤ base + 60.000, onde base = mesma cena sem os elementos da
    fazenda (o modo `terra` de hoje). Quadros por segundo ≥ 95% da base.
18. Plano B: com `cavalo.glb`, `vaca.glb` e `cavaleiro*.glb` ausentes, a prova roda inteira com os bonecos de blocos e
    sem erro no console.
19. Capturas de tela para o revisor (pasta `docs/percursos/rustica/img/`): batedor na largada; grupo de cavaleiros;
    poça com respingo; trator no meio da estrada; vaca com bezerro (10K 8250); quero-quero perseguindo; galinhas em
    fila; ponte (10K 4645), cada uma com a lat/lon da tabela.
20. `node --test test/*.test.js` passa e `npx vite build` termina sem erro.

---

## 14. Ordem de construção

Primeiro o que não depende de modelo externo; cada passo termina testável pelos critérios indicados.

| Passo | O quê | Depende de | Critérios |
|---|---|---|---|
| 0 | `fazenda` em `PROVAS`, `pontoDaFazenda`, `elementosDaFazenda`, `livreDeFixos`, `superficieEm`, `desviarPelotao`, ganchos `__dbg`; `som.passo(superficie)` | — | 1, 2, 3 |
| 1 | Poeira (`criarPoeira`) | 0 | 15 |
| 2 | Poças de lama + `naPoca` em `regras.js` + teste + `som.lama` | 0, 1 | 7, 8 |
| 3 | Cruzamentos de terra, porteira e trator + `som.trator`/`buzinaTrator` | 0, 1 | 6, 7, 9 |
| 4 | Galinhas-d'angola + `som.toFraco`/`alarmeAngola` | 0 | 11 |
| 5 | Quero-quero + `som.queroQuero` | 0 | 5, 12 |
| 6 | Ponte e córrego (`marcosDaFazenda`) | 0 | 13 |
| 7 | Vaca de blocos + `som.mugido` | 0 | 7, 10 |
| 8 | Cavalo e cavaleiro de blocos: batedor (`desenharBatedor`) + `som.cascos` | 0, 1 | 14 |
| 9 | Grupos de cavaleiros (blocos) + aberturas da cerca | 8 | 4 |
| 10 | Pedidos ao Meshy (seção 11) → `vaca.glb`, `cavalo.glb`, `cavaleiro*.glb`; carga só em prova `terra`; opção `caudaLonga`; pose sentada | modelos | 14, 18, 19 |
| 11 | Medição de desempenho e capturas | tudo | 17, 19, 20 |
| 12 | Opcionais (seção 15), um por vez | — | — |

---

## 15. Extras OPCIONAIS (só depois do passo 11, se o orçamento da seção 12 sobrar)

**O1 – Arco de largada rústico e marcos de km de madeira.** No lugar do pórtico azul `LARGADA · CHEGADA`: dois
mourões de eucalipto (cilindro r 0,18, 5,9 m, `#8b6a47`) em `d = ±4,6`, travessa de tronco (r 0,16, 10 m) a 5,7 m e
tábua pendurada 4,0 × 0,8 m (`#a8774a`, texto `LARGADA · CHEGADA` em `#3b2414` com `texTexto`) entre 4,6 e 5,4 m de
altura (acima do alcance da cabeça no pulo, 3,94 m, e na mesma altura livre do pórtico atual). Os pórticos de km viram
estacas de madeira na beira (`d = +9,0`, tábua 0,7 × 0,5 m "3 KM"), sem nada sobre a pista.

**O2 – Pilha de doação de alimentos.** Na largada (a inscrição pedia 1 kg de alimento): dois paletes (1,2 × 1,0 ×
0,15 m `#c9a46a`) com ~40 pacotes de 1 kg sem marca (caixas 0,25 × 0,1 × 0,15 m: branco `#f4f1e8` com faixa azul
`#2f6fb5`, marrom `#6b3b22`, amarelo `#e9c46a`) em `InstancedMesh`, e faixa `DOAÇÃO DE ALIMENTOS · 1 kg` em dois
mastros de 1,8 m; em `s = 20`, `d = −10` (lado E, longe da rodovia). ~600 triângulos, 3 draw calls.

**O3 – Placa da Rota dos Cavaleiros e do antigo ramal.** No guidepost do OSM (-23.063480, -47.284006; 6K s GPS 2461,
10K 2448, lado D, a 16–21 m), trazido para `d = +9,0`: poste de 2,2 m `#6b4426` com duas tábuas-seta,
`ROTA DOS CAVALEIROS` (fundo `#2f6b3a`, letra branca) e `ANTIGO RAMAL DE PIRACICABA · E. F. SOROCABANA` (fundo `#8a5a32`,
letra `#f3e6c8`). Ao lado, em `d = +11`: pilha de 6 dormentes velhos (0,2 × 0,15 × 2,0 m `#5a4632`) e um pedaço de
trilho enferrujado (`#7a4a2a`, 3 m) no capim. ~300 triângulos.

**O4 – Torres reais da linha de transmissão.** LT Ramal Morada do Sol (138 kV, circuito duplo, CPFL no OSM): 6 torres
nas coordenadas do OSM: (-23.0672842, -47.2647158), (-23.0649584, -47.2648694), (-23.0633124, -47.2655708),
(-23.0622546, -47.2659818), (-23.0609790, -47.2639354), (-23.0583132, -47.2596186). A linha cruza o percurso no 6K em
s GPS 470 e 5.858 e no 10K em 460 e 9.559; as torres mais perto ficam a 40–61 m, do lado E. Torre treliçada de 32 m
(base 6 × 6 m afinando até 1,6 × 1,6 m a 24 m, três braços de 3,5 m de cada lado a 21, 25 e 29 m, pico do cabo-guarda
a 32 m), ~70 barras finas juntas, ~850 triângulos, `InstancedMesh` (1 draw call), cinza galvanizado `#a7adb3`.
Cabos: 6 condutores + 1 cabo-guarda em catenária (flecha 4 m por vão, 16 segmentos), `LineSegments` `#3a3d40`
(1 draw call). Nada abaixo de 18 m sobre a pista. Sem árvore nem cerca a menos de 6 m da base.

**O5 – Luz de manhã cedo (7h de janeiro) e névoa nas baixadas.** Só em prova `terra`: sol baixo a leste-sudeste
(azimute 108°, elevação 22°) → `SOL_OFFSET` ≈ (26,5; 11,2; 8,6) (x leste, z sul) e o mesmo em
`ceu.material.uniforms.uSol`; luz `#ffd7a8`, intensidade 2,6; céu com horizonte mais quente `#ffe2c4`. Na ida (rumo
oeste) a sombra do corredor vai à frente dele; na volta, sol de frente. Conferir se a câmera de sombra cobre as
sombras compridas (senão aumentar o frustum só neste modo). Névoa rasa: nos trechos abaixo de 640 m (10K
2.950–3.250 e 4.150–4.800 GPS), `fog.near` 50 e `fog.far` 170 com cor `#e9e4d8`, voltando ao normal em 100 m.

**O6 – Gado no pasto.** Vacas paradas atrás da cerca (`d` ±14 a ±30, lado sem a outra passagem), 1 a cada ~400 m onde o
lado é pasto (tabela de uso do solo abaixo), malha estática da vaca (sem esqueleto) em `InstancedMesh` (≤ 12, 1 draw
call), giro sorteado, metade de cabeça baixa (duas variantes de malha).

**O7 – Fardos de feno no lugar do cavalete listrado.** Em `gerarPadrao` na prova `terra`, a `barreira` vira 3 fardos
retangulares lado a lado (1,2 × 0,55 × 0,6 m cada, `#d8b45a` com riscas `#b8923a`), mesma caixa de colisão do cavalete
(`larg 3,6`, `h 1,08` → `h 0,6`, pula fácil). Motivo `Tropeçou no fardo de feno`.

**O8 – (RECOMENDADO) Asfalto de verdade no trecho da rodovia.** A fita do percurso usa `matRua` (sem linha azul) nos
trechos `'asfalto'` de `superficieEm` (6K ~0,92–1,00 da distância; 10K ~0,973–0,990), com 4 m de transição; passos de
asfalto e sem poeira ali. Hoje o modo `terra` pinta tudo de terra, inclusive a Rodovia João Ceccon.

**O9 – Sede da fazenda.** Os 10 prédios do OSM perto da largada (a 50–130 m, ao norte) como galpões simples (paredes
`#efe8da`, barrado `#b07a4a`, telhado de telha `#b5523b` em duas águas, altura 4,5 m), em vez de esconder todos como o
modo `terra` faz hoje. ~20 triângulos cada, `achatar()` numa malha.

### Uso do solo dos dois lados (OSM, a 15 e 30 m) – para O6 e para conferir as escolhas acima

- 6K (principais): pasto dos dois lados em 0–60, 100–140, 1.080–1.140, 1.260–1.380, 2.960–3.040, 3.880–4.340,
  4.400–4.680, 5.060–5.160, 6.240–6.310; mata nos dois lados em 860–960, 2.640–2.860, 5.280–5.360.
- 10K (principais): pasto dos dois lados em 0–60, 600–660, 1.060–1.120, 4.100–4.260, 4.280–4.460, 5.240–5.300, 5.360–5.440,
  6.560–6.640, 8.060–8.220, 8.740–8.860; mata dos dois lados em 4.040–4.080, 5.600–5.660, 7.220–7.280, 8.900–8.960.

---

## 16. Fontes dos números deste documento

- Percurso: `corrida.json` do Portal (GPS, ~70 m entre pontos), reamostrado a cada 5 m; curvatura = virada entre os
  rumos de 25 m antes e 25 m depois, o maior valor em ±40 m.
- OSM bruto (`tiles/*.xml`): junções das trilhas (nós citados), córrego 1512254505, guidepost 13825208612,
  linha 545688814 e suas torres; uso do solo do arquivo do jogo `public/osm/10-corrida-rustica-de-indaiatuba-2027-01-10.json`.
- Código: `src/main.js` (`PROVAS`, `MOLDES`, `posicionarCenario`, `capivara`, `cachorro`, `carro`, `desenharLideres`,
  `marcosDoParque`, laço de `passo`), `src/regras.js` (pulo 1,84 m, `FOLGA_PE`, `PERDA_TROPECO`, `FREIO`),
  `src/quadrupede.js`, `src/som.js`, `src/pista.js` (`passagensPerto`, `pertoDe`).
- Capturas da base atual: `ru-30.png`, `ru-1500.png`, `ru-4200.png` (estrada vermelha com sulcos, cerca a 8,4 m,
  eucaliptos; o 10K aparece com 9,80 km).
