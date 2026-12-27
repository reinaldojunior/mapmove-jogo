import test from 'node:test';
import assert from 'node:assert/strict';
import { quantoGirar, pontoNaTela, caixaNaTela } from '../taquaral/tela.js';

test('virar a tela: só gira quando a escolha é diferente da posição do celular', () => {
  assert.equal(quantoGirar('h', 412, 915), 90); assert.equal(quantoGirar('h', 915, 412), 0); assert.equal(quantoGirar('v', 915, 412), -90); assert.equal(quantoGirar('v', 412, 915), 0); assert.equal(quantoGirar(null, 412, 915), 0); assert.equal(quantoGirar(null, 915, 412), 0);
});
test('virar a tela: o toque cai no lugar certo nos quatro cantos', () => {
  const W = 412, H = 915; // celular em pé com a página deitada: o alto da página fica na direita do aparelho
  assert.deepEqual(pontoNaTela(90, W, H, W, 0), [0, 0]); assert.deepEqual(pontoNaTela(90, W, H, W, H), [H, 0]); assert.deepEqual(pontoNaTela(90, W, H, 0, 0), [0, W]); assert.deepEqual(pontoNaTela(90, W, H, 0, H), [H, W]);
  assert.deepEqual(pontoNaTela(-90, H, W, 0, W), [0, 0]); assert.deepEqual(pontoNaTela(-90, H, W, 0, 0), [W, 0]); assert.deepEqual(pontoNaTela(-90, H, W, H, W), [0, H]); assert.deepEqual(pontoNaTela(0, W, H, 5, 9), [5, 9]);
  assert.deepEqual(caixaNaTela(90, W, H, { left: 300, right: 400, top: 20, bottom: 70 }), [20, 12, 50, 100]);
});
