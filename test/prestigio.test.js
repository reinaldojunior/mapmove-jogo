import test from 'node:test';
import assert from 'node:assert/strict';
import * as PR from '../src/prestigio.js';

const estadoOk = { ritmo: { estrelas: 2 }, res: { estrelas: 2 }, rec: { estrelas: 2 } };
const estadoBaixo = { ritmo: { estrelas: 1 }, res: { estrelas: 2 }, rec: { estrelas: 2 } };

test('podePrestigiar: requer ★★ em todos os eixos', () => {
  assert.equal(PR.podePrestigiar(estadoOk), true);
  assert.equal(PR.podePrestigiar(estadoBaixo), false);
  assert.equal(PR.podePrestigiar({ ritmo: { estrelas: 0 }, res: { estrelas: 5 }, rec: { estrelas: 5 } }), false);
});

test('ativarPrestigio: reseta xp, incrementa prestigio, preserva o resto', () => {
  const perfil = { xp: 50000, prestigio: 0, moves: 1200, medalhas: { '10K': { ouro: 2 } }, eixos: { res: 300, rec: 200 } };
  const r = PR.ativarPrestigio(perfil);
  assert.equal(r.perfil.xp, 0);
  assert.equal(r.perfil.prestigio, 1);
  assert.equal(r.nivel, 1);
  assert.equal(r.perfil.moves, 1200);
  assert.deepEqual(r.perfil.medalhas, { '10K': { ouro: 2 } });
  assert.deepEqual(r.perfil.eixos, { res: 300, rec: 200 });
});

test('ativarPrestigio: segundo prestígio incrementa para 2', () => {
  const p1 = PR.ativarPrestigio({ xp: 60000, prestigio: 0 }).perfil;
  const r2 = PR.ativarPrestigio(p1);
  assert.equal(r2.perfil.prestigio, 2);
  assert.equal(r2.nivel, 2);
});

test('rotuloPrestigio: vazio para 0, estrelas para 1-5, máx 5', () => {
  assert.equal(PR.rotuloPrestigio(0), '');
  assert.equal(PR.rotuloPrestigio(undefined), '');
  assert.equal(PR.rotuloPrestigio(1), '✦');
  assert.equal(PR.rotuloPrestigio(3), '✦✦✦');
  assert.equal(PR.rotuloPrestigio(5), '✦✦✦✦✦');
  assert.equal(PR.rotuloPrestigio(10), '✦✦✦✦✦'); // máx 5
});

test('efeitosPrestigio: +2% bonusMove por nível', () => {
  assert.equal(PR.efeitosPrestigio(0).bonusMove, 0);
  assert.equal(PR.efeitosPrestigio(1).bonusMove, 0.02);
  assert.equal(PR.efeitosPrestigio(3).bonusMove, 0.06);
  assert.equal(PR.efeitosPrestigio(undefined).bonusMove, 0);
});
