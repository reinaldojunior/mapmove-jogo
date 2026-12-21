# Pedido para o pen.dev — novo menu do Mapmove Run

Como usar: no pen.dev, novo arquivo, anexe `menu-atual.png` e `provas-atual.png` (desta pasta) e cole o texto abaixo.
Depois de escolher a versão, exporte o quadro em HTML/CSS (ou mande o `.pen`) para eu levar para o jogo.

---

Redesenhe o menu de um jogo de corrida para celular chamado **Mapmove Run** ("Corra percursos reais": o jogador corre
provas de rua reais, com o mapa e a altimetria de verdade). As duas imagens anexadas são o menu atual: mantenha a
identidade (céu azul, cidade ao fundo, rua em perspectiva, botões "3D" com borda escura e brilho em cima, tipografia
de game), mas deixe mais limpo, com hierarquia clara e menos coisas disputando atenção.

**Formato**: 2 telas, quadros de celular 390 × 844 (retrato), com área segura em cima e embaixo.
Faça **2 versões** de cada tela (A: fiel ao estilo atual, só reorganizada; B: mais ousada), lado a lado.

**Cores (use como variáveis)**
- noite `#061440` (contorno e texto escuro), fundo `#0b1d3a`
- azul `#1e6bff`, azul claro `#1e88ff`
- amarelo `#ffd21f` com laranja `#ff9f1c` no degradê (botão principal)
- verde `#34c759` (grátis, bônus), vermelho `#ff3b30` (avisos), branco `#ffffff`
- vidro `rgba(10, 22, 44, 0.62)` para painéis sobre o cenário

**Fontes**: títulos e números em *Barlow Condensed Black Italic* (900 itálico); botões e nomes em *Lilita One*;
textos em *Baloo 2* (600/700/800).

## Tela 1 — Início
Do topo para baixo, com estes textos:
1. Barra do topo: chip do jogador (foto redonda, "Iniciante 1", barra de XP "0 / 100 XP", e "Entrar" quando não está
   logado), moedas "M$ 0" e botão "?" (como jogar). Hoje o "Entrar" fica espremido ao lado do nível: separe.
2. Logo "MAPMOVE" branco / "RUN" amarelo, linha pontilhada terminando num pino de mapa vermelho, e "Corra percursos reais".
3. Palco do personagem: deixe um espaço retangular vazio para o boneco 3D (ele é renderizado pelo jogo; **não desenhe
   pessoa**, só uma silhueta cinza de corredor como marcação). Ritmo do jogador: "7:00 /km" e "próximo nível 6:48".
4. Botão principal **"JOGAR »"** grande, amarelo, com a prova escolhida embaixo: "Meia de Indaiatuba · Indaiatuba".
5. Cartão "TREINO DO DIA": ícone de calendário com check, "Corre-caminha", "Leve · 8:16/km", "+60 XP" e selo "GRÁTIS".
6. Atalhos (hoje são 6 numa fileira e ficam apertados): Treino de reta, Missões (selo "0/3"), Personagem, Loja,
   Ranking, Conta. Sugira um jeito melhor (ex.: 4 principais + "mais", ou barra inferior de abas), sem tirar nenhum.
7. Rodapé de créditos, pequeno: "Mapa © colaboradores do OpenStreetMap · Imagens CBERS-4A/INPE · Construções: Google
   Open Buildings (CC BY 4.0)".

## Tela 2 — Escolha a prova
1. Botão voltar e título "ESCOLHA A PROVA".
2. Cidades: Indaiatuba (selecionada), Piracicaba, Americana, Campinas, Sorocaba. Hoje é uma grade grande demais:
   prefira uma fileira rolável de pílulas.
3. Provas da cidade, com bolinha de dificuldade: "Meia de Indaiatuba" (amarela = média, selecionada), "Parque do Mirim"
   (verde = fácil), "Rústica de Indaiatuba" (vermelha = difícil).
4. Cartão da prova: mapa escuro com o traçado em branco brilhante, ponto verde "largada" e bandeira quadriculada
   "chegada"; selos "Percurso real · GPS" e "Média"; título "MEIA DE INDAIATUBA"; "Indaiatuba · percurso e altimetria
   reais"; gráfico de altimetria "Altimetria · 21K · ↗ 200 m"; "No jogo, 1 km leva 1 minuto a 6:00/km".
5. "ESCOLHA A DISTÂNCIA": 6K (↗ 36 m), 10K (↗ 70 m), 21K (↗ 200 m, selecionado com borda amarela).
6. Botão principal amarelo fixo embaixo: "CORRER".

## Regras
- Toques de pelo menos 48 px; nada encostado na borda (margem lateral 16–20 px); texto legível sobre o cenário.
- Sem logotipos ou marcas reais (nada de marca em roupa, tênis ou ícones); nenhuma foto de pessoa real.
- Ícones no estilo atual: desenho simples, contorno escuro grosso, preenchimento chapado.
- Nomeie as camadas em português (ex.: "botao-jogar", "cartao-treino", "atalho-loja") para virar código depois.
