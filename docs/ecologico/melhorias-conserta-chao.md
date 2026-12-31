# Chão e água do Parque Ecológico (conserta-chao, 28/12/2026)

- **Água** (`lago.js`): o lago mostra a imagem de verdade do que está em volta, vista de baixo da superfície (céu, copas, prédios, barranco, ruína e deck), quebrada por ondas de três tamanhos e borrada com o vento. No lugar saíram os prédios de cabeça para baixo de `predios.js`, a causa das listras. A cor é a medida no satélite de 2026 (52, 79, 83). **Aproximado**: tamanho das ondas, força do reflexo, largura do raso.
- **Peso da água**: a imagem é pequena (metade da tela no computador; 36 % e 25 % nos aparelhos mais simples, refeita a cada 2 ou 3 quadros). Nela cada árvore é um retrato de 2 triângulos, tudo numa chamada só. Medido: 11 a 16 chamadas de desenho e 100 a 190 mil triângulos por imagem. Não testado em celular de verdade.
- **Grama por cima do piso** (`relevo.js`, `anotaPisos` e `cede`): o piso seguia o relevo nos pontos dele e o gramado nos da grade; entre os pontos um passava por cima do outro. Agora a grade desce só o que falta para ficar 6 cm abaixo de cada piso. Vale para todo piso do parque; saíram os remendos por lugar. Medido nas malhas prontas: 174.701 pontos de piso cobertos (de 1,34 milhão) antes, 0 depois.
- **Avenida do oeste**: acabava em corte reto em z = -112, escondida pelo morro; agora sobe com ele.
- **Bosque e figueira**: o chão de folha seca é cor do próprio terreno, em manchas que somem na grama (forma das manchas: aproximada).
- **Guias** da avenida de lá e da ciclovia do oeste ganharam a face de frente.
- **Licenças**: nada novo de fora; tudo feito no código. O corte pelo plano da água usa a mesma conta do Reflector do three.js (MIT).
