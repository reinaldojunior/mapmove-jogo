import { test } from 'node:test';
import assert from 'node:assert/strict';
import { bandeiraDoPosto, adiante, BAND } from '../src/bandeiras.js';

test('bandeiras: amarela com obstáculo depois do posto, azul com alguém chegando, enrolada sem motivo', () => {
  assert.equal(bandeiraDoPosto({ dPosto: 80, obstaculos: [1050], posto: 1000, azul: false }), 'amarela');
  assert.equal(bandeiraDoPosto({ dPosto: 80, obstaculos: [1050], posto: 1000, azul: true }), 'amarela');
  assert.equal(bandeiraDoPosto({ dPosto: 80, obstaculos: [1300], posto: 1000, azul: true }), 'azul');
  assert.equal(bandeiraDoPosto({ dPosto: 80, obstaculos: [], posto: 1000, azul: false }), null);
  assert.equal(bandeiraDoPosto({ dPosto: BAND.antes + 50, obstaculos: [1050], posto: 1000, azul: true }), null);
  assert.equal(adiante(4200, 50, 4293), 143);
});
