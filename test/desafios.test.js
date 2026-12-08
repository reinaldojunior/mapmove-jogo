import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { DESAFIOS, verificar, registrar, aplicarRecompensas, concluidos, porId, CATEGORIAS } from '../src/desafios.js';

// ctx base para provas concluídas limpas
const ctxBase = {
  prova: true, concluiu: true,
  tropecos: 0, penal: 0, agua: 100,
  coposPegos: 3, postos: 3, dist: 10100,
  geis: 1, geral: 10, posicaoPior: 10,
  desafioAtivo: false, tempoReal: 3600, desafioTempo: null,
  quebrou_recorde: false, pontos: 600,
  pelotao: [], pistaTotal: 10100,
};

// ── DESAFIOS catálogo ─────────────────────────────────────────────────────────
describe('DESAFIOS', () => {
  it('tem 9 desafios', () => assert.equal(DESAFIOS.length, 9));
  it('cada desafio tem id, nome, desc, categoria, moves', () => {
    for (const d of DESAFIOS) {
      assert.ok(d.id, `id ausente: ${JSON.stringify(d)}`);
      assert.ok(d.nome);
      assert.ok(d.desc);
      assert.ok(['estrategia', 'consistencia', 'dominio'].includes(d.categoria));
      assert.ok(d.moves > 0);
    }
  });
  it('ids únicos', () => {
    const ids = DESAFIOS.map(d => d.id);
    assert.equal(new Set(ids).size, ids.length);
  });
  it('CATEGORIAS tem 3 entradas', () => assert.equal(Object.keys(CATEGORIAS).length, 3));
});

// ── verificar — estratégia ────────────────────────────────────────────────────
describe('verificar — estratégia', () => {
  it('corrida-limpa: sem tropeços e sem penal', () => {
    assert.ok(verificar(ctxBase).includes('corrida-limpa'));
  });
  it('corrida-limpa: NÃO se tiver tropeço', () => {
    assert.ok(!verificar({ ...ctxBase, tropecos: 1 }).includes('corrida-limpa'));
  });
  it('corrida-limpa: NÃO se tiver penal', () => {
    assert.ok(!verificar({ ...ctxBase, penal: 1 }).includes('corrida-limpa'));
  });
  it('corrida-limpa: NÃO se não for prova', () => {
    assert.ok(!verificar({ ...ctxBase, prova: false }).includes('corrida-limpa'));
  });

  it('hidratacao-perfeita: agua>=95 e copos>=2 e postos>=2', () => {
    assert.ok(verificar(ctxBase).includes('hidratacao-perfeita'));
  });
  it('hidratacao-perfeita: NÃO se agua<95', () => {
    assert.ok(!verificar({ ...ctxBase, agua: 94 }).includes('hidratacao-perfeita'));
  });
  it('hidratacao-perfeita: NÃO se coposPegos<2', () => {
    assert.ok(!verificar({ ...ctxBase, coposPegos: 1 }).includes('hidratacao-perfeita'));
  });
  it('hidratacao-perfeita: NÃO se postos<2', () => {
    assert.ok(!verificar({ ...ctxBase, postos: 1, coposPegos: 1 }).includes('hidratacao-perfeita'));
  });

  it('reserva-de-gel: dist>=10000 e geis>=1', () => {
    assert.ok(verificar(ctxBase).includes('reserva-de-gel'));
  });
  it('reserva-de-gel: NÃO se dist<10000', () => {
    assert.ok(!verificar({ ...ctxBase, dist: 9999 }).includes('reserva-de-gel'));
  });
  it('reserva-de-gel: NÃO se geis=0', () => {
    assert.ok(!verificar({ ...ctxBase, geis: 0 }).includes('reserva-de-gel'));
  });
});

// ── verificar — consistência ──────────────────────────────────────────────────
describe('verificar — consistência', () => {
  it('recorde-pessoal: se quebrou_recorde=true', () => {
    assert.ok(verificar({ ...ctxBase, quebrou_recorde: true }).includes('recorde-pessoal'));
  });
  it('recorde-pessoal: NÃO se quebrou_recorde=false', () => {
    assert.ok(!verificar(ctxBase).includes('recorde-pessoal'));
  });

  it('meia-maratona: dist>=20900', () => {
    assert.ok(verificar({ ...ctxBase, dist: 20900 }).includes('meia-maratona'));
  });
  it('meia-maratona: NÃO se dist<20900', () => {
    assert.ok(!verificar(ctxBase).includes('meia-maratona'));
  });
  it('meia-maratona: NÃO se não for prova', () => {
    assert.ok(!verificar({ ...ctxBase, prova: false, dist: 21000 }).includes('meia-maratona'));
  });

  it('treino-reta: !prova, pontos>=500', () => {
    assert.ok(verificar({ ...ctxBase, prova: false, pontos: 500 }).includes('treino-reta'));
  });
  it('treino-reta: NÃO se for prova', () => {
    assert.ok(!verificar({ ...ctxBase, prova: true, pontos: 600 }).includes('treino-reta'));
  });
  it('treino-reta: NÃO se pontos<500', () => {
    assert.ok(!verificar({ ...ctxBase, prova: false, pontos: 499 }).includes('treino-reta'));
  });
});

// ── verificar — domínio ───────────────────────────────────────────────────────
describe('verificar — domínio', () => {
  it('rival-superado: desafio ativo e ganhou', () => {
    assert.ok(verificar({ ...ctxBase, desafioAtivo: true, tempoReal: 3500, desafioTempo: 3600 }).includes('rival-superado'));
  });
  it('rival-superado: NÃO se tempoReal >= desafioTempo', () => {
    assert.ok(!verificar({ ...ctxBase, desafioAtivo: true, tempoReal: 3600, desafioTempo: 3600 }).includes('rival-superado'));
  });
  it('rival-superado: NÃO se desafio inativo', () => {
    assert.ok(!verificar({ ...ctxBase, desafioAtivo: false, tempoReal: 3500, desafioTempo: 3600 }).includes('rival-superado'));
  });

  it('remontada: posicaoPior - geral >= 5', () => {
    assert.ok(verificar({ ...ctxBase, posicaoPior: 15, geral: 10 }).includes('remontada'));
  });
  it('remontada: NÃO se diferença < 5', () => {
    assert.ok(!verificar({ ...ctxBase, posicaoPior: 14, geral: 10 }).includes('remontada'));
  });
  it('remontada: NÃO se posicaoPior null', () => {
    assert.ok(!verificar({ ...ctxBase, posicaoPior: null }).includes('remontada'));
  });

  it('chegada-colada: NPC a menos de 1 segundo', () => {
    // pistaTotal=1000, pace=200s/km → mps=5m/s; npc.s=995 → dif=1m/5m/s=0.2s < 1
    const p = [{ s: 999, pace: 200 }];
    assert.ok(verificar({ ...ctxBase, pelotao: p, pistaTotal: 1000 }).includes('chegada-colada'));
  });
  it('chegada-colada: NÃO se NPC a mais de 1 segundo', () => {
    // npc.s=985 → dif=15m/5m/s=3s > 1
    const p = [{ s: 985, pace: 200 }];
    assert.ok(!verificar({ ...ctxBase, pelotao: p, pistaTotal: 1000 }).includes('chegada-colada'));
  });
  it('chegada-colada: NÃO se pelotao vazio', () => {
    assert.ok(!verificar({ ...ctxBase, pelotao: [], pistaTotal: 1000 }).includes('chegada-colada'));
  });
});

// ── registrar ─────────────────────────────────────────────────────────────────
describe('registrar', () => {
  it('marca desafio novo', () => {
    const p = {};
    const novos = registrar(p, ['corrida-limpa'], '2024-01-01');
    assert.deepEqual(novos, ['corrida-limpa']);
    assert.equal(p.desafios['corrida-limpa'].data, '2024-01-01');
  });
  it('não duplica desafio já concluído', () => {
    const p = { desafios: { 'corrida-limpa': { data: '2024-01-01' } } };
    const novos = registrar(p, ['corrida-limpa']);
    assert.deepEqual(novos, []);
  });
  it('cria perfil.desafios se ausente', () => {
    const p = {};
    registrar(p, ['meia-maratona']);
    assert.ok(p.desafios);
  });
  it('retorna só os novos numa lista mista', () => {
    const p = { desafios: { 'corrida-limpa': { data: '2024-01-01' } } };
    const novos = registrar(p, ['corrida-limpa', 'meia-maratona']);
    assert.deepEqual(novos, ['meia-maratona']);
  });
});

// ── aplicarRecompensas ────────────────────────────────────────────────────────
describe('aplicarRecompensas', () => {
  it('concede moves corretos', () => {
    const p = { moves: 0 };
    const total = aplicarRecompensas(p, ['corrida-limpa', 'meia-maratona']);
    assert.equal(p.moves, 45); // 25 + 20
    assert.equal(total, 45);
  });
  it('acumula sobre saldo existente', () => {
    const p = { moves: 100 };
    aplicarRecompensas(p, ['rival-superado']);
    assert.equal(p.moves, 130);
  });
  it('ignora ids desconhecidos', () => {
    const p = { moves: 0 };
    aplicarRecompensas(p, ['nao-existe']);
    assert.equal(p.moves, 0);
  });
});

// ── concluidos / porId ────────────────────────────────────────────────────────
describe('concluidos', () => {
  it('retorna lista vazia sem desafios', () => assert.deepEqual(concluidos({}), []));
  it('retorna lista de ids concluídos', () => {
    const p = { desafios: { 'corrida-limpa': { data: '2024-01-01' }, 'meeiro': { data: '2024-02-01' } } };
    assert.equal(concluidos(p).length, 2);
  });
  it('porId retorna desafio pelo id', () => {
    assert.equal(porId('corrida-limpa').nome, 'Corrida limpa');
  });
  it('porId retorna null para id inválido', () => {
    assert.equal(porId('inexistente'), null);
  });
});
