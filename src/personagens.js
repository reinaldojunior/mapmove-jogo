// Lista dos personagens do jogo, usada pela corrida e pelo parque do Taquaral
// personagens jogáveis: cada um com as animações de correr, parado e comemorar (yaw corrige a direção do arquivo). humano: false = não usa capacete no parque
const CLIPES_PADRAO = { caminhar: 'Walking', correr: 'Run_02', parado: 'Parado', aquecer: 'jumping_jacks', comemorar: 'Cheer_with_Both_Hands_Up', pular: 'Run_Jump_and_Roll' };
export const PERSONAGENS = {
  portal: { nome: 'Corredor Mapmove', desc: 'Colete de prova e sorriso no rosto: aquece com polichinelos e pula os carros com rolamento.', emoji: '🏃',
    // refeito em 12/2026 (docs/personagens/corredor-2026-12/): medida padrão, com os itens da loja feitos sobre o corpo dele
    padrao: 'corredor',
    arquivo: 'corredor.glb', clipes: CLIPES_PADRAO },
  // Corredora de Elite, feita em 12/2026 (docs/personagens/atleta-elite-feminina-2026-12/) no lugar da antiga Corredora; o id é o mesmo para quem
  // já jogava com ela. O arquivo corredora.glb continua em uso (outros corredores da prova e quem está com a versão antiga)
  corredora: { nome: 'Corredora de Elite', desc: 'Leve e veloz: regata de prova, coque baixo e passada de maratonista. Aquece com polichinelos e pula os carros com rolamento.', emoji: '🏃🏾‍♀️',
    padrao: 'eliteEla',
    // um arquivo com várias animações: estado do jogo → nome da animação no arquivo
    arquivo: 'atleta-elite-ela.glb', clipes: CLIPES_PADRAO },
  corredoraRosa: { nome: 'Corredora Rosa', desc: 'Regata rosa e rabo de cavalo que balança na corrida: aquece com polichinelos e pula os carros com rolamento.', emoji: '🏃‍♀️',
    // refeita em 12/2026 (docs/personagens/corredora-2026-12/), com os itens da loja feitos sobre o corpo dela. O arquivo antigo
    // (corredora-rosa.glb) fica no ar até a versão nova ter chegado a todos
    padrao: 'corredora',
    arquivo: 'corredora-rosa-2.glb', clipes: CLIPES_PADRAO },
  // Atleta de Elite, feito em 12/2026 (docs/personagens/atleta-elite-2026-12/) no lugar do Maratonista; o id é o mesmo para quem já jogava com
  // ele. Os arquivos maratonista-*.glb continuam em uso (outros corredores da prova e quem está com a versão antiga)
  maratonista: { nome: 'Atleta de Elite', desc: 'Leve e veloz: regata de prova, bermuda justa e passada de maratonista. Aquece com polichinelos e pula os carros com rolamento.', emoji: '🏃🏾',
    padrao: 'elite',
    arquivo: 'atleta-elite.glb', clipes: CLIPES_PADRAO },
  // seis personagens exóticos, escolhidos pelo dono (12/2026, docs/personagens/exoticos-2026-12/): mesma altura e mesmos itens dos outros
  androide: { nome: 'Androide', humano: false, desc: 'Corredor de lata, mas com fôlego de sobra: bateria cheia, passada calculada e sorriso discreto. Mede o pace até a segunda casa.', emoji: '🤖',
    padrao: 'androide', arquivo: 'androide.glb', clipes: CLIPES_PADRAO },
  extraterrestre: { nome: 'Extraterrestre', humano: false, desc: 'Veio de longe só para correr: olhos enormes, camiseta roxa e curiosidade por todo posto de hidratação.', emoji: '👽',
    padrao: 'et', arquivo: 'extraterrestre.glb', clipes: CLIPES_PADRAO },
  capivara: { nome: 'Capivara', humano: false, desc: 'A mais tranquila do parque resolveu treinar: regata verde e amarela, passada firme e calma de sobra na largada.', emoji: '🦫', ela: true,
    padrao: 'capivara', arquivo: 'capivara-corredora.glb', clipes: CLIPES_PADRAO },
  onca: { nome: 'Onça-pintada', humano: false, desc: 'Pintas, bigodes e arrancada de quem manda na mata: camiseta turquesa e tênis branco, pronta para o sprint.', emoji: '🐆', ela: true,
    padrao: 'onca', arquivo: 'onca-corredora.glb', clipes: CLIPES_PADRAO },
  neon: { nome: 'Corredora Neon', desc: 'Cabelo rosa e azul e roupa preta com linhas acesas em ciano e magenta: a cara das provas noturnas.', emoji: '⚡', ela: true,
    padrao: 'neon', arquivo: 'corredora-neon.glb', clipes: CLIPES_PADRAO },
  viking: { nome: 'Viking', desc: 'Barba trançada, coque ruivo e regata azul-petróleo: atravessou o mar para buscar a medalha.', emoji: '🪓',
    padrao: 'viking', arquivo: 'viking.glb', clipes: CLIPES_PADRAO },
  // cinco tipos que todo mundo conhece da corrida de rua, escolhidos pelo dono (12/2026, docs/personagens/tipos-2026-12/)
  tiozao: { nome: 'Tiozão do Churrasco', desc: 'Barriguinha, bigode e meia até a canela. Larga rápido demais e jura que treinou a semana inteira.', emoji: '🍖',
    padrao: 'tiozao', arquivo: 'tiozao.glb', clipes: CLIPES_PADRAO },
  blogueira: { nome: 'Blogueira Fitness', desc: 'Conjunto lilás combinando e rabo de cavalo alto que balança na corrida: cabelo impecável até no km 42.', emoji: '🤳', ela: true,
    padrao: 'blogueira', arquivo: 'blogueira.glb', clipes: CLIPES_PADRAO },
  marombeiro: { nome: 'Marombeiro', desc: 'Braço enorme, regata cavada e a perna que ele esqueceu de treinar. Hoje o cardio não escapa.', emoji: '💪',
    padrao: 'marombeiro', arquivo: 'marombeiro.glb', clipes: CLIPES_PADRAO },
  roqueiro: { nome: 'Roqueiro', desc: 'Cabelo comprido, barba, camiseta preta e bermuda jeans cortada: corre no ritmo do solo de guitarra.', emoji: '🎸',
    padrao: 'roqueiro', arquivo: 'roqueiro.glb', clipes: CLIPES_PADRAO },
  vovo: { nome: 'Vovó Maratonista', desc: 'Cabelo branco preso, sorriso largo e fôlego de dar inveja: passa todo mundo na subida.', emoji: '👵', ela: true,
    padrao: 'vovo', arquivo: 'vovo.glb', clipes: CLIPES_PADRAO },
  // terceira leva (docs/personagens/leva3-2026-12/). corpo = altura até o alto da cabeça ÷ altura total: a orelha em pé não encolhe o Coelho
  coelho: { nome: 'Coelho', humano: false, desc: 'Na corrida, "coelho" é quem marca o ritmo. Aqui é de verdade.', emoji: '🐇', corpo: 0.9021,
    padrao: 'coelho', arquivo: 'coelho.glb', clipes: CLIPES_PADRAO },
  triatleta: { nome: 'Triatleta', desc: 'Macaquinho justo e marca de sol. Conta que é triatleta antes do bom-dia.', emoji: '🚴',
    padrao: 'triatleta', arquivo: 'triatleta.glb', clipes: CLIPES_PADRAO },
  bailarina: { nome: 'Bailarina', desc: 'Saia de tule e legging: cruza a chegada na ponta do pé.', emoji: '🩰', ela: true,
    padrao: 'bailarina', arquivo: 'bailarina.glb', clipes: CLIPES_PADRAO },
  executivo: { nome: 'Executivo Atrasado', desc: 'Camisa social, gravata e short. Corre como se fosse perder a reunião.', emoji: '💼',
    padrao: 'executivo', arquivo: 'executivo.glb', clipes: CLIPES_PADRAO }
};
