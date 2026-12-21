// botão "Instalar o app" da tela inicial: o jogo vira um ícone no celular (abre em tela cheia e recebe as provas novas
// sozinho, como o site). Android/Chrome: usa o pedido de instalação do próprio navegador (beforeinstallprompt), e o botão
// só aparece quando ele chega. iPhone/iPad no Safari: não há pedido; o botão explica o caminho (Compartilhar ▸ Adicionar à
// Tela de Início). Já instalado (aberto como app): o botão não aparece.
const instalado = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
const ehIOS = () => /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);

export function prepararInstalarApp() {
  const btn = document.getElementById('btnInstalarApp');
  if (!btn || instalado()) return;
  let pedido = null;
  window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); pedido = e; btn.hidden = false; });
  window.addEventListener('appinstalled', () => { pedido = null; btn.hidden = true; });
  if (ehIOS()) btn.hidden = false;
  btn.addEventListener('click', async () => {
    if (pedido) {
      pedido.prompt();
      const { outcome } = await pedido.userChoice.catch(() => ({}));
      if (outcome === 'accepted') btn.hidden = true;
      pedido = null;
      return;
    }
    if (ehIOS()) alert('Para instalar no iPhone: toque em Compartilhar (o quadrado com a seta, embaixo no Safari) e depois em "Adicionar à Tela de Início".');
  });
}
