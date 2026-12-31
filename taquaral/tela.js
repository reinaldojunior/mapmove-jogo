// Virar a tela: a pessoa escolhe jogar em pé ou deitado, e o parque lembra. O iPhone não deixa o site travar a posição, então quem gira é a página:
// o corpo dela é virado com CSS e, só enquanto está virado, o tamanho da janela, o toque e a posição dos botões passam a responder como se o celular
// já estivesse na posição escolhida. Assim o resto do parque (e qualquer brincadeira nova) não precisa saber que a tela foi girada.
const CHAVE = 'taquaral-tela';

// quer: 'h' deitado, 'v' em pé, null = como o celular estiver. Devolve o giro da página em graus
export const quantoGirar = (quer, W, H) => (quer === 'h' && H > W ? 90 : quer === 'v' && W > H ? -90 : 0);
export const pontoNaTela = (g, W, H, X, Y) => (g === 90 ? [Y, W - X] : g === -90 ? [H - Y, X] : [X, Y]);
export function caixaNaTela(g, W, H, r) { const [a, b] = pontoNaTela(g, W, H, r.left, r.top), [c, d] = pontoNaTela(g, W, H, r.right, r.bottom); return [Math.min(a, c), Math.min(b, d), Math.abs(c - a), Math.abs(d - b)]; }

export function ligarTela(botao, aviso) {
  const de = (k) => { const d = Object.getOwnPropertyDescriptor(window, k); return d?.get ? () => d.get.call(window) : () => (k === 'innerWidth' ? document.documentElement.clientWidth : document.documentElement.clientHeight); };
  const W = de('innerWidth'), H = de('innerHeight'), raiz = document.documentElement, corpo = document.body, toque = matchMedia('(pointer: coarse)'), caixa = Element.prototype.getBoundingClientRect; let giro = 0, quer = null;
  const pedido = new URLSearchParams(location.search).get('tela'); try { quer = pedido || localStorage.getItem(CHAVE); } catch { quer = pedido; } if (quer !== 'h' && quer !== 'v') quer = null;
  Object.defineProperty(window, 'innerWidth', { configurable: true, get: () => (giro ? H() : W()) }); Object.defineProperty(window, 'innerHeight', { configurable: true, get: () => (giro ? W() : H()) });
  Element.prototype.getBoundingClientRect = function () { const r = caixa.call(this); return giro ? new DOMRect(...caixaNaTela(giro, W(), H(), r)) : r; };
  for (const t of ['pointerdown', 'pointermove', 'pointerup', 'pointercancel', 'click']) window.addEventListener(t, (e) => { if (!giro) return; const [x, y] = pontoNaTela(giro, W(), H(), e.clientX, e.clientY); Object.defineProperties(e, { clientX: { value: x }, clientY: { value: y } }); }, true);
  const api = { get giro() { return giro; }, get deitada() { return innerWidth > innerHeight; },
    ajeita() { const w = W(), h = H(); giro = toque.matches ? quantoGirar(quer, w, h) : 0; const vw = giro ? h : w, vh = giro ? w : h; Object.assign(corpo.style, giro ? { position: 'absolute', left: 0, top: 0, width: vw + 'px', height: vh + 'px', transformOrigin: '0 0', transform: giro > 0 ? `translateX(${w}px) rotate(90deg)` : `translateY(${h}px) rotate(-90deg)` } : { position: '', left: '', top: '', width: '', height: '', transformOrigin: '', transform: '' });
      const c = raiz.classList; c.toggle('girada', giro > 0); c.toggle('desgirada', giro < 0); c.toggle('deitada', vw > vh); c.toggle('empe', vw <= vh); c.toggle('baixa', vw > vh && vh <= 480); c.toggle('larga', toque.matches && vw >= 700); raiz.style.setProperty('--w', vw / 100 + 'px'); raiz.style.setProperty('--h', vh / 100 + 'px');
      botao.style.display = toque.matches ? '' : 'none'; botao.lastElementChild.textContent = vw > vh ? 'Em pé' : 'Deitar'; botao.setAttribute('aria-label', vw > vh ? 'Jogar com o celular em pé' : 'Jogar com o celular deitado'); },
    vira() { quer = api.deitada ? 'v' : 'h'; try { localStorage.setItem(CHAVE, quer); } catch { /* sem armazenamento */ } window.dispatchEvent(new Event('resize')); if (giro) aviso(giro > 0 ? 'Vire o celular de lado' : 'Vire o celular em pé'); } };
  window.addEventListener('resize', api.ajeita); botao.onclick = () => api.vira(); api.ajeita(); return api;
}
