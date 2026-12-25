# Meia de São Paulo — largada, 50 m para aprovação

Página de teste em `/meia-sp-50m/` (fora do cache do app; não usa conta, prova, ranking nem Supabase). Mostra os 50 primeiros metros
da Meia de São Paulo (Av. Pedro Álvares Cabral, entre o Obelisco e o Auditório Ibirapuera) no jeito do Mundo Vivo.

## Como foi feito
- **Posição**: GPS da prova (21K e 15K largam juntos). Origem na largada; `x` para a direita, `f` para a frente, em metros.
- **Planta**: ruas, ilhas, muros, casas, postes e árvores medidos numa vista de referência do Mini World, corrigida para metros, e
  conferidos com o OpenStreetMap (Obelisco a 1–2,5 m do lugar). A imagem de referência não entra no repositório nem no jogo.
- **Árvores**: achadas uma a uma na referência (posição e tamanho de copa); depois de ~200 m, onde ela acaba, a mata é estimada.
- **Relevo**: a avenida desce à frente; a praça do Obelisco fica ~7,5 m acima.
- **Prédios ao fundo**: posição e altura do OpenStreetMap (© colaboradores do OpenStreetMap, ODbL); fachada genérica.
- **Materiais, torcida e corredor**: os mesmos de `cenario-50m/`. Obelisco, palmeiras, muros, auditório e casas são feitos por código.

Refazer os dados: `scripts/meia-sp-50m/` (`arvores.py`, depois `cena.py`), com `PASTA_MEIA_SP` apontando para a pasta da referência.

## Limites conhecidos
- O ponto de largada do GPS cai na guia da ilha das palmeiras (erro de 3 a 5 m); o corredor larga no meio da pista ao lado.
- Lados que a vista de referência não mostra são estimados. Não há lojas neste trecho.
- O cenário termina ~90 m atrás da largada: estacionamento e Oca não foram feitos.
