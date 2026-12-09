import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { divisaoPorXp, NOMES_DIVISAO, PACE_DIVISAO, limitesNPC, encontrarRival } from '../src/ligas.js';
import { criarPelotao } from '../src/pelotao.js';

describe('divisaoPorXp', () => {
  it('XP 0 → Iniciante (0)', () => assert.equal(divisaoPorXp(0), 0));
  it('XP 1321 → Iniciante (0)', () => assert.equal(divisaoPorXp(1321), 0));
  it('XP 1322 → Intermediário (1)', () => assert.equal(divisaoPorXp(1322), 1));
  it('XP 3866 → Intermediário (1)', () => assert.equal(divisaoPorXp(3866), 1));
  it('XP 3867 → Avançado (2)', () => assert.equal(divisaoPorXp(3867), 2));
  it('XP 10195 → Sub-elite (3)', () => assert.equal(divisaoPorXp(10195), 3));
  it('XP 31730 → Elite (4)', () => assert.equal(divisaoPorXp(31730), 4));
  it('XP null/undefined → Iniciante', () => { assert.equal(divisaoPorXp(null), 0); assert.equal(divisaoPorXp(undefined), 0); });
});

describe('NOMES_DIVISAO', () => {
  it('tem 5 divisões', () => assert.equal(NOMES_DIVISAO.length, 5));
  it('índice 0 é Iniciante', () => assert.equal(NOMES_DIVISAO[0], 'Iniciante'));
  it('índice 4 é Elite', () => assert.equal(NOMES_DIVISAO[4], 'Elite'));
});

describe('limitesNPC', () => {
  it('Iniciante: min=360, max=480', () => { const l = limitesNPC(0); assert.equal(l.min, 360); assert.equal(l.max, 480); });
  it('Elite: min=180, max=225', () => { const l = limitesNPC(4); assert.equal(l.min, 180); assert.equal(l.max, 225); });
  it('índice fora do range usa o último', () => { const l = limitesNPC(99); assert.deepEqual(l, limitesNPC(PACE_DIVISAO.length - 1)); });
});

describe('criarPelotao com limites de divisão', () => {
  it('todos os NPCs ficam dentro do range da divisão Elite', () => {
    const limites = limitesNPC(4); // Elite 180–225
    const rnd = () => 0.5;
    const lista = criarPelotao(20, 200, rnd, limites);
    for (const c of lista) {
      assert.ok(c.pace >= limites.min && c.pace <= limites.max,
        `pace ${c.pace} fora de [${limites.min}, ${limites.max}]`);
    }
  });
  it('sem limites funciona como antes (pace livre)', () => {
    const rnd = () => 0.5;
    const lista = criarPelotao(10, 300, rnd, null);
    // pace = 300 * (0.93 + 0.5^0.7 * 0.52) — deve ser ~300*1.32 sem clamp
    assert.ok(lista.every((c) => c.pace > 0));
  });
  it('lista tem n elementos', () => assert.equal(criarPelotao(15, 240).length, 15));
});

describe('encontrarRival', () => {
  const lista = [
    { eu: false, nome: 'Alice', pontos: 1000 },
    { eu: false, nome: 'Bob',   pontos: 800 },
    { eu: true,  nome: 'Você',  pontos: 600 },
    { eu: false, nome: 'Carol', pontos: 400 },
  ];
  it('retorna quem está logo acima', () => assert.equal(encontrarRival(lista)?.nome, 'Bob'));
  it('retorna null quando já é 1º', () => {
    const top = [{ eu: true, nome: 'Você', pontos: 999 }, { eu: false, nome: 'Bob', pontos: 500 }];
    assert.equal(encontrarRival(top), null);
  });
  it('retorna null quando não está na lista', () => assert.equal(encontrarRival([{ eu: false }]), null));
});
