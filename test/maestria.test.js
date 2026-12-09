import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  CUSTO_INCREMENTAL, LIMIAR, NUM_ESTRELAS,
  estrelas, progressoEstrela, pontosRitmo,
  estadoMaestria, efeitosMaestria, paceComMaestria, rotuloEstrelas
} from '../src/maestria.js';
import { XP_TOTAL } from '../src/perfil.js';

describe('LIMIAR e CUSTO_INCREMENTAL', () => {
  it('deve ter 5 estrelas', () => assert.equal(NUM_ESTRELAS, 5));

  it('LIMIAR deve ser cumulativo e crescente', () => {
    for (let i = 1; i < LIMIAR.length; i++)
      assert.ok(LIMIAR[i] > LIMIAR[i - 1], `LIMIAR[${i}] deve ser maior que LIMIAR[${i-1}]`);
  });

  it('CUSTO_INCREMENTAL[0] deve ser menor que CUSTO_INCREMENTAL[4]', () => {
    assert.ok(CUSTO_INCREMENTAL[0] < CUSTO_INCREMENTAL[4]);
  });
});

describe('estrelas()', () => {
  it('0 pontos → 0 estrelas', () => assert.equal(estrelas(0), 0));
  it('negativo → 0 estrelas', () => assert.equal(estrelas(-10), 0));
  it('undefined → 0 estrelas', () => assert.equal(estrelas(undefined), 0));

  it('exatamente no limiar[0] → 1 estrela', () => assert.equal(estrelas(LIMIAR[0]), 1));
  it('limiar[0] − 1 → 0 estrelas', () => assert.equal(estrelas(LIMIAR[0] - 1), 0));

  it('exatamente no limiar[1] → 2 estrelas', () => assert.equal(estrelas(LIMIAR[1]), 2));
  it('exatamente no limiar[4] → 5 estrelas (máximo)', () => assert.equal(estrelas(LIMIAR[4]), 5));
  it('além do limiar[4] → 5 estrelas (não passa de 5)', () => assert.equal(estrelas(LIMIAR[4] + 999999), 5));
});

describe('progressoEstrela()', () => {
  it('0 pontos → 0', () => assert.equal(progressoEstrela(0), 0));
  it('metade do primeiro limiar → ~0,5', () => {
    const meio = LIMIAR[0] / 2;
    assert.ok(Math.abs(progressoEstrela(meio) - 0.5) < 0.01);
  });
  it('exatamente em LIMIAR[0] → 0 (início da estrela 2)', () => {
    // Acabou de ganhar ★1; agora progresso na ★2 = 0
    assert.equal(progressoEstrela(LIMIAR[0]), 0);
  });
  it('todas as estrelas → 1', () => assert.equal(progressoEstrela(LIMIAR[4]), 1));
  it('além de todas → 1 (não passa de 1)', () => assert.equal(progressoEstrela(LIMIAR[4] + 1000), 1));
});

describe('pontosRitmo()', () => {
  it('XP abaixo de XP_TOTAL → 0', () => assert.equal(pontosRitmo(XP_TOTAL - 1), 0));
  it('XP igual a XP_TOTAL → 0', () => assert.equal(pontosRitmo(XP_TOTAL), 0));
  it('XP acima de XP_TOTAL → diferença', () => {
    assert.equal(pontosRitmo(XP_TOTAL + 1000), 1000);
  });
});

describe('estadoMaestria()', () => {
  it('perfil vazio → sem maestria, todas as estrelas em 0', () => {
    const m = estadoMaestria({ xp: 0 });
    assert.equal(m.ritmo.estrelas, 0);
    assert.equal(m.res.estrelas, 0);
    assert.equal(m.rec.estrelas, 0);
    assert.equal(m.temMaestria, false);
  });

  it('Elite completo sem pós-Elite → Ritmo ainda 0', () => {
    const m = estadoMaestria({ xp: XP_TOTAL });
    assert.equal(m.ritmo.estrelas, 0);
    assert.equal(m.temMaestria, false);
  });

  it('XP pós-Elite suficiente para ★1 Ritmo', () => {
    const m = estadoMaestria({ xp: XP_TOTAL + LIMIAR[0] });
    assert.equal(m.ritmo.estrelas, 1);
    assert.equal(m.temMaestria, true);
  });

  it('Res e Rec independentes do XP', () => {
    const m = estadoMaestria({ xp: 0, eixos: { res: LIMIAR[1], rec: LIMIAR[0] } });
    assert.equal(m.res.estrelas, 2);
    assert.equal(m.rec.estrelas, 1);
  });
});

describe('efeitosMaestria()', () => {
  it('sem estrelas → sem efeito', () => {
    const e = efeitosMaestria(0, 0, 0);
    assert.equal(e.reducaoPace, 0);
    assert.equal(e.reducaoLimiar, 0);
    assert.equal(e.reducaoPerda, 0);
  });

  it('5 estrelas de Ritmo → −5 s/km', () => {
    assert.equal(efeitosMaestria(5, 0, 0).reducaoPace, 5);
  });

  it('3 estrelas de Res → −6 pp no limiar', () => {
    assert.equal(efeitosMaestria(0, 3, 0).reducaoLimiar, 6);
  });

  it('4 estrelas de Rec → −0,20 no fator de perda', () => {
    assert.equal(efeitosMaestria(0, 0, 4).reducaoPerda, 0.20);
  });
});

describe('paceComMaestria()', () => {
  it('sem estrelas → pace inalterado', () => {
    assert.equal(paceComMaestria(300, { xp: 0 }), 300);
  });

  it('1 estrela de Ritmo → pace −1 s/km', () => {
    const perfil = { xp: XP_TOTAL + LIMIAR[0] };
    assert.equal(paceComMaestria(300, perfil), 299);
  });

  it('5 estrelas de Ritmo → pace −5 s/km', () => {
    const perfil = { xp: XP_TOTAL + LIMIAR[4] };
    assert.equal(paceComMaestria(185, perfil), 180);
  });

  it('pace nunca fica negativo', () => {
    const perfil = { xp: XP_TOTAL + LIMIAR[4] };
    assert.equal(paceComMaestria(3, perfil), 0);
  });
});

describe('rotuloEstrelas()', () => {
  it('0 → ☆☆☆☆☆', () => assert.equal(rotuloEstrelas(0), '☆☆☆☆☆'));
  it('3 → ★★★☆☆', () => assert.equal(rotuloEstrelas(3), '★★★☆☆'));
  it('5 → ★★★★★', () => assert.equal(rotuloEstrelas(5), '★★★★★'));
});
