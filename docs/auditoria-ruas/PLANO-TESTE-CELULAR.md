# Plano de teste em celular real — malha unificada da 6K

O teste daqui (Chromium com GPU de software) mostra se a página quebra e quanto a malha pesa em triângulos e chamadas de
desenho, mas **não serve como medida de desempenho**. Este plano é para rodar em celulares de verdade antes de qualquer
aprovação de publicação.

## Onde rodar

- Build da branch `claude/malha-unificada` (prévia da Vercel da branch, ou `npm run build && npx vite preview --host` na
  mesma rede Wi-Fi do celular). **Não** usar a produção (jogo.mapmove.com.br) — a malha não está lá.
- Duas URLs, mesma prova e mesma distância, para comparar:
  - **Sem malha (referência):** `/?urbano=1&fps=1`
  - **Com malha:** `/?urbano=1&malha=unificada&fps=1`
- Prova: Meia Maratona de Indaiatuba, distância **6K** (a única autorizada). Mesmo personagem, clima limpo.
- `?fps=1` liga o medidor no canto da tela: fps médio, pior quadro (ms), nível de qualidade, triângulos, chamadas de
  desenho e tempo de montagem do cenário urbano. Não muda nada no jogo.

## Aparelhos (mínimo 3)

| Faixa | Exemplo | Por quê |
|---|---|---|
| Entrada Android | Galaxy A0x / Moto E (2–3 GB RAM) | onde memória e fps estouram primeiro |
| Intermediário Android | Galaxy A5x / Moto G (4–6 GB) | a maior parte dos corredores |
| iPhone | iPhone 11 ou mais novo | Safari/WebKit (memória por aba mais apertada) |

Cada aparelho com bateria acima de 50 %, sem modo economia, brilho médio, outras abas fechadas.

## O que medir em cada aparelho (com e sem malha)

| Item | Como | Critério para aprovar |
|---|---|---|
| **Carregamento** | cronômetro do toque em "Correr" até o corredor andar; anotar também o "urbano N+M ms" do medidor | com malha no máximo +1,5 s em relação à referência |
| **FPS** | anotar fps e "pior" a cada km (0, 1, 2, 3, 3,9 viaduto, 5, chegada) | fps médio da malha ≥ referência − 5; sem pior quadro acima de 100 ms fora do carregamento |
| **Nível de qualidade** | o nome do nível no medidor (o jogo baixa sozinho quando cai de 40 fps) | não baixar mais que um nível em relação à referência |
| **Memória** | Android: `chrome://inspect` → Memory (heap) no início e na chegada; iPhone: Safari → Desenvolvedor → Linha do tempo | com malha no máximo +60 MB; sem crescer entre o km 1 e a chegada |
| **Estabilidade** | correr a 6K inteira 2 vezes seguidas (voltar ao menu e correr de novo) | sem recarregar a aba, sem tela preta, sem travar; a segunda corrida com fps parecido com a primeira |
| **Aquecimento** | 3 corridas seguidas no aparelho de entrada | fps da terceira no máximo 10 % menor que o da primeira |

## O que olhar na tela (visual)

- Largada, cruzamentos do km 1,8 e 2,4, avenida dupla, viaduto do km 3,9 (sabidamente plano; ver
  [`PROPOSTA-VIADUTO-KM39.md`](PROPOSTA-VIADUTO-KM39.md)), chegada.
- Chão aparecendo entre rua e calçada (fresta), calçada piscando por cima do asfalto (sobreposição), poste ou placa
  no meio da rua, degrau entre a malha nova e a rua antiga na borda.
- Anotar o km e tirar print do que achar.

## Como registrar

Uma linha por aparelho e por modo:

```
aparelho | modo (ref/malha) | carregamento (s) | urbano (ms) | fps km0/1/2/3/3,9/5/chegada | pior (ms) | nível | memória início/fim (MB) | travou? | observações
```

## Decisão

- Tudo dentro dos critérios nos três aparelhos → pode seguir para pedido de aprovação de publicação.
- Algum critério estourado → não publicar; o próximo passo é reduzir a malha (célula maior na triangulação, menos
  paredes na borda) e repetir.
