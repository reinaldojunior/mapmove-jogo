import test from 'node:test';
import assert from 'node:assert/strict';
import { ligarVoltar } from '../src/voltar.js';

// navegador de mentira: guarda os ouvintes, o histórico e os CloseWatchers abertos
function navegador({ comClose, ua = 'Android' }) {
  const ouve = {}, abertos = [], pilha = [];
  class CloseWatcher { constructor() { abertos.push(this); } destroy() { abertos.splice(abertos.indexOf(this), 1); } }
  const add = (t, f) => { ouve[t] = f; };
  return {
    CloseWatcher: comClose ? CloseWatcher : undefined, navigator: { userAgent: ua }, document: { addEventListener: add }, addEventListener: add,
    history: { pushState: (s) => pilha.push(s) }, ouve, abertos, pilha,
    // o que o botão do Android faz: fecha a guarda, gasta a entrada do histórico ou, sem nada, sai do jogo
    voltarDoAndroid() {
      if (abertos.length) { const w = abertos.pop(); w.onclose(); return 'ficou'; }
      if (pilha.length) { pilha.pop(); ouve.popstate(); return 'ficou'; }
      return 'saiu';
    }
  };
}
const jogo = (janela) => { const j = { passos: 0 }; j.acertar = ligarVoltar({ janela, naRaiz: () => j.passos === 0, voltar: () => { j.passos--; } }); return j; };

for (const comClose of [true, false]) {
  const nome = comClose ? 'CloseWatcher' : 'histórico';
  test(`voltar (${nome}): na tela inicial sai do jogo; nas outras recua um passo por vez`, () => {
    const n = navegador({ comClose }), j = jogo(n);
    assert.equal(n.voltarDoAndroid(), 'saiu');
    j.passos = 3; j.acertar();
    for (const falta of [2, 1, 0]) { assert.equal(n.voltarDoAndroid(), 'ficou'); assert.equal(j.passos, falta); }
    assert.equal(n.voltarDoAndroid(), 'saiu');
  });
  test(`voltar (${nome}): a mesma tela não empilha guardas`, () => {
    const n = navegador({ comClose }), j = jogo(n);
    j.passos = 1; for (let k = 0; k < 5; k++) j.acertar();
    assert.equal(n.abertos.length + n.pilha.length, 1);
  });
}
test('voltar: fechou pelo botão da tela, o do Android não recua mais nada', () => {
  const n = navegador({ comClose: true }), j = jogo(n);
  j.passos = 1; j.acertar(); j.passos = 0; j.acertar();
  assert.equal(n.voltarDoAndroid(), 'saiu'); assert.equal(j.passos, 0);
  const h = navegador({ comClose: false }), k = jogo(h);
  k.passos = 1; k.acertar(); k.passos = 0; k.acertar();
  assert.equal(h.voltarDoAndroid(), 'ficou'); assert.equal(k.passos, 0); assert.equal(h.voltarDoAndroid(), 'saiu');
});
test('voltar: fora do Android não mexe no histórico, e o Esc recua um passo', () => {
  const n = navegador({ comClose: false, ua: 'iPhone' }), j = jogo(n); let parou = 0;
  j.passos = 2; j.acertar(); assert.equal(n.pilha.length, 0);
  const esc = (repeat) => n.ouve.keydown({ key: 'Escape', repeat, preventDefault: () => { parou++; } });
  esc(false); esc(true); assert.equal(j.passos, 1); esc(false); esc(false); assert.equal(j.passos, 0); assert.equal(parou, 2);
});
