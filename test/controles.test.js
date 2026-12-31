import test from 'node:test';
import assert from 'node:assert/strict';

const ouvintes = {}; globalThis.window ??= {}; globalThis.window.addEventListener = (k, f) => { (ouvintes[k] ??= []).push(f); };
const { criarControles } = await import('../src/controles.js');
function montar(ativo) {
  const na = {}, acoes = []; let presos = 0; for (const k of Object.keys(ouvintes)) delete ouvintes[k];
  const area = { addEventListener: (k, f) => { na[k] = f; }, setPointerCapture: () => { presos++; }, getBoundingClientRect: () => ({ left: 0, width: 200 }) };
  const c = criarControles({ area, onAcao: (a) => acoes.push(a), ativo });
  const tecla = (key, alvo = {}, mais = {}) => { let engoliu = false; for (const f of ouvintes.keydown) f({ key, target: { closest: (s) => (alvo.campo && /input/.test(s) ? {} : null) }, preventDefault: () => { engoliu = true; }, ...mais }); return engoliu; };
  return { c, na, acoes, tecla, presos: () => presos, baixar: () => na.pointerdown({ target: { closest: () => null }, pointerId: 1, clientX: 50, clientY: 50 }) };
}

test('controles: na corrida o dedo e as teclas valem', () => {
  const t = montar(() => true);
  t.baixar(); assert.equal(t.presos(), 1);
  assert.equal(t.tecla('g'), true); assert.equal(t.tecla(' '), true); assert.deepEqual(t.acoes, ['gel', 'pular']);
});

test('controles: nos menus não prendem o dedo nem engolem letras (o código do amigo saía sem A, C, D, E, G, P, S e W)', () => {
  const t = montar(() => false);
  t.baixar(); assert.equal(t.presos(), 0);
  for (const k of ['a', 'c', 'd', 'e', 'g', 's', 'w', ' ', 'ArrowLeft', 'ArrowUp']) assert.equal(t.tecla(k), false, k);
  assert.deepEqual(t.acoes, []);
  t.tecla('p'); assert.deepEqual(t.acoes, ['pausa']); // P continua tirando da pausa
});

test('controles: digitando num campo ou com Ctrl, nenhuma tecla é do jogo, nem na corrida', () => {
  const t = montar(() => true);
  assert.equal(t.tecla('p', { campo: true }), false); assert.equal(t.tecla('c', {}, { ctrlKey: true }), false); assert.deepEqual(t.acoes, []);
});
