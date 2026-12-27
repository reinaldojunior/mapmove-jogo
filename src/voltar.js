// Botão voltar do Android (e Esc no computador). Sem isto ele fechava o jogo em qualquer tela, até no meio da corrida.
// `naRaiz()` diz se a tela inicial está limpa: ali o voltar sai do jogo, como em todo app. No resto, `voltar()` recua um passo.
// Quem segura o botão é o CloseWatcher, feito para isso; no Android sem ele (Firefox, navegador antigo), uma entrada no histórico.
// Devolve `acertar`, que deve ser chamada quando a tela muda.
export function ligarVoltar({ naRaiz, voltar, janela = window }) {
  const { CloseWatcher, document, history, navigator } = janela;
  const comHistorico = !CloseWatcher && /Android/.test(navigator.userAgent);
  let guarda = null;
  const recuar = () => { guarda = null; if (!naRaiz()) voltar(); acertar(); };
  function acertar() {
    if (CloseWatcher) {
      if (naRaiz()) { guarda?.destroy(); guarda = null; } else if (!guarda) { guarda = new CloseWatcher(); guarda.onclose = recuar; }
    } else if (comHistorico && !guarda && !naRaiz()) {
      // fechou pelo botão da tela: a entrada fica, e na tela inicial o primeiro voltar só gasta ela
      history.pushState({ voltar: true }, ''); guarda = {};
    }
  }
  if (comHistorico) janela.addEventListener('popstate', recuar);
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !e.repeat && !naRaiz()) { e.preventDefault(); voltar(); } });
  acertar();
  return acertar;
}
