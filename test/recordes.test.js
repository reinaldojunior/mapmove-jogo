import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { chave, registrarResultado, lerRecorde, todosRecordes, salvarFantasmaNoRecorde, formatarMelhora } from '../src/recordes.js';

// ── chave ─────────────────────────────────────────────────────────────────────
describe('chave', () => {
  it('combina slug e rotulo', () => {
    assert.equal(chave('indaiatuba', '21km'), 'indaiatuba/21km');
  });
  it('retorna treino sem rotulo', () => {
    assert.equal(chave('indaiatuba', null), 'treino');
    assert.equal(chave('indaiatuba', undefined), 'treino');
  });
  it('preserva valores distintos', () => {
    assert.notEqual(chave('indaiatuba', '5km'), chave('indaiatuba', '10km'));
    assert.notEqual(chave('indaiatuba', '21km'), chave('londrina', '21km'));
  });
});

// ── registrarResultado ────────────────────────────────────────────────────────
describe('registrarResultado', () => {
  it('cria primeiro recorde', () => {
    const p = {};
    const r = registrarResultado(p, 'ind/21km', 5400, 257.1);
    assert.equal(r.melhorou, true);
    assert.equal(r.diff_s, null);
    assert.equal(r.anterior, null);
    assert.equal(p.recordes['ind/21km'].tempo_s, 5400);
    assert.equal(p.recordes['ind/21km'].corridas, 1);
  });

  it('melhora recorde existente', () => {
    const p = {};
    registrarResultado(p, 'ind/21km', 5400, 257.1, '2024-01-01');
    const r = registrarResultado(p, 'ind/21km', 5300, 252.4, '2024-02-01');
    assert.equal(r.melhorou, true);
    assert.equal(r.diff_s, 100);
    assert.deepEqual(r.anterior, { tempo_s: 5400, pace_spm: 257.1, data: '2024-01-01' });
    assert.equal(p.recordes['ind/21km'].tempo_s, 5300);
    assert.equal(p.recordes['ind/21km'].corridas, 2);
  });

  it('mantém recorde quando tempo pior', () => {
    const p = {};
    registrarResultado(p, 'ind/21km', 5300, 252.4);
    const r = registrarResultado(p, 'ind/21km', 5500, 261.9);
    assert.equal(r.melhorou, false);
    assert.equal(r.diff_s, 200);
    assert.equal(p.recordes['ind/21km'].tempo_s, 5300);
    assert.equal(p.recordes['ind/21km'].corridas, 2);
  });

  it('mantém recorde quando tempo igual', () => {
    const p = {};
    registrarResultado(p, 'ind/21km', 5300, 252.4);
    const r = registrarResultado(p, 'ind/21km', 5300, 252.4);
    assert.equal(r.melhorou, false);
    assert.equal(p.recordes['ind/21km'].corridas, 2);
  });

  it('recorde novo não herda o fantasma do antigo (corria contra o tempo velho)', () => {
    const p = {};
    registrarResultado(p, 'ind/21km', 5400, 257.1);
    p.recordes['ind/21km'].fantasmaId = 'uuid-1';
    registrarResultado(p, 'ind/21km', 5450, 259); assert.equal(p.recordes['ind/21km'].fantasmaId, 'uuid-1'); // não melhorou: fica
    registrarResultado(p, 'ind/21km', 5300, 252.4); assert.equal(p.recordes['ind/21km'].fantasmaId, null);
    salvarFantasmaNoRecorde(p, 'ind/21km', 'atrasado', 5400); assert.equal(p.recordes['ind/21km'].fantasmaId, null); // envio de uma corrida que já não é o recorde
    salvarFantasmaNoRecorde(p, 'ind/21km', 'certo', 5300); assert.equal(p.recordes['ind/21km'].fantasmaId, 'certo');
  });

  it('sobrescreve fantasmaId ao melhorar se novo fornecido depois', () => {
    const p = {};
    registrarResultado(p, 'ind/21km', 5400, 257.1);
    p.recordes['ind/21km'].fantasmaId = 'uuid-old';
    registrarResultado(p, 'ind/21km', 5300, 252.4);
    salvarFantasmaNoRecorde(p, 'ind/21km', 'uuid-new');
    assert.equal(p.recordes['ind/21km'].fantasmaId, 'uuid-new');
  });

  it('cria perfil.recordes se ausente', () => {
    const p = {};
    registrarResultado(p, 'treino', 300, null);
    assert.ok(p.recordes);
  });

  it('guarda anterior correto', () => {
    const p = {};
    registrarResultado(p, 'k', 1000, 100, '2024-01-01');
    registrarResultado(p, 'k', 900, 90, '2024-02-01');
    assert.equal(p.recordes['k'].anterior.tempo_s, 1000);
    assert.equal(p.recordes['k'].anterior.data, '2024-01-01');
  });
});

// ── lerRecorde ────────────────────────────────────────────────────────────────
describe('lerRecorde', () => {
  it('retorna null para chave inexistente', () => {
    assert.equal(lerRecorde({}, 'nenhuma'), null);
  });
  it('retorna null para perfil sem recordes', () => {
    assert.equal(lerRecorde({}, 'k'), null);
  });
  it('retorna null para perfil null', () => {
    assert.equal(lerRecorde(null, 'k'), null);
  });
  it('retorna recorde existente', () => {
    const p = {};
    registrarResultado(p, 'k', 3600, 171.4);
    const r = lerRecorde(p, 'k');
    assert.equal(r.tempo_s, 3600);
  });
});

// ── todosRecordes ─────────────────────────────────────────────────────────────
describe('todosRecordes', () => {
  it('retorna array vazio sem recordes', () => {
    assert.deepEqual(todosRecordes({}), []);
    assert.deepEqual(todosRecordes(null), []);
  });
  it('retorna todos os recordes com chave incluída', () => {
    const p = {};
    registrarResultado(p, 'ind/21km', 5400, 257.1);
    registrarResultado(p, 'ind/5km', 1500, 300);
    const lista = todosRecordes(p);
    assert.equal(lista.length, 2);
    assert.ok(lista.some((r) => r.chave === 'ind/21km' && r.tempo_s === 5400));
    assert.ok(lista.some((r) => r.chave === 'ind/5km' && r.tempo_s === 1500));
  });
});

// ── salvarFantasmaNoRecorde ───────────────────────────────────────────────────
describe('salvarFantasmaNoRecorde', () => {
  it('associa fantasmaId ao recorde', () => {
    const p = {};
    registrarResultado(p, 'k', 3600, 171.4);
    salvarFantasmaNoRecorde(p, 'k', 'id-do-fantasma');
    assert.equal(lerRecorde(p, 'k').fantasmaId, 'id-do-fantasma');
  });
  it('não falha se chave inexistente', () => {
    const p = {};
    assert.doesNotThrow(() => salvarFantasmaNoRecorde(p, 'nao-existe', 'x'));
  });
  it('não altera outros campos', () => {
    const p = {};
    registrarResultado(p, 'k', 3600, 171.4);
    salvarFantasmaNoRecorde(p, 'k', 'fid');
    assert.equal(lerRecorde(p, 'k').tempo_s, 3600);
  });
});

// ── formatarMelhora ───────────────────────────────────────────────────────────
describe('formatarMelhora', () => {
  it('retorna null para 0', () => assert.equal(formatarMelhora(0), null));
  it('retorna null para negativo', () => assert.equal(formatarMelhora(-10), null));
  it('retorna null para null/undefined', () => {
    assert.equal(formatarMelhora(null), null);
    assert.equal(formatarMelhora(undefined), null);
  });
  it('formata segundos isolados', () => assert.equal(formatarMelhora(45), '−45s'));
  it('formata minutos e segundos', () => assert.equal(formatarMelhora(83), '−1:23'));
  it('formata 2 minutos', () => assert.equal(formatarMelhora(143), '−2:23'));
  it('zero segundos em minutos inteiros', () => assert.equal(formatarMelhora(60), '−1:00'));
  it('arredonda para inteiro', () => assert.equal(formatarMelhora(83.6), '−1:24'));
});
