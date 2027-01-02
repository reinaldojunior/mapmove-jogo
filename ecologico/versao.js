// O parque aberto no aplicativo fica dias na memória do celular: ao voltar para ele, a tela ainda era a de antes da última publicação. Aqui, quem volta
// ao parque com uma versão nova no ar recarrega uma vez e continua no mesmo lugar (lugar.js guarda a posição). Nunca no meio de um jogo.
export const arquivoDoParque = (html) => html.match(/\/assets\/ecologico-[\w-]+\.js/)?.[0] ?? null;
export function ficarNaNova({ livre, rodando = document.querySelector('script[src*="/assets/ecologico-"]')?.getAttribute('src'), recarrega = () => location.reload() }) {
  if (!rodando || /[?&][xz]=/.test(location.search)) return; let vendo = false;
  document.addEventListener('visibilitychange', async () => {
    if (document.visibilityState !== 'visible' || vendo || navigator.onLine === false || !livre()) return; vendo = true;
    try {
      const r = await fetch('/ecologico/', { cache: 'no-store' }); if (!r.ok) return; const pagina = r.clone(), nova = arquivoDoParque(await r.text()); if (!nova || nova === rodando) return;
      if (sessionStorage.getItem('ecologico-trocou') === nova) return; await (await caches.open('paginas')).put('/ecologico/', pagina); // a recarga já acha a página nova, mesmo com a internet lenta
      if (livre()) { sessionStorage.setItem('ecologico-trocou', nova); recarrega(); }
    } catch { /* sem internet ou sem armazenamento: fica como está */ } finally { vendo = false; }
  });
}
