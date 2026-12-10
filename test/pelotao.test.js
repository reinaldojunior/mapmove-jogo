import test from 'node:test';
import assert from 'node:assert/strict';
import * as PL from '../src/pelotao.js';

const seq = (vals) => { let i = 0; return () => vals[i++ % vals.length]; };

test('pelotão: ritmos entre 7% mais rápido e 45% mais lento', () => {
  const l = PL.criarPelotao(50, 360, seq([0, 0.5, 0.99, 0.3]));
  assert.equal(l.length, 50);
  for (const c of l) { assert.ok(c.pace >= 360 * 0.93 - 1e-9 && c.pace <= 360 * 1.45 + 1e-9); assert.ok(Math.abs(c.d) <= 3.3); }
});

test('mais rápidos andam mais e todos ficam dentro da rua', () => {
  const l = PL.criarPelotao(2, 360, seq([0, 0.99, 0.5]));
  l[0].s = l[1].s = 0;
  for (let i = 0; i < 100; i++) PL.avancarPelotao(l, 0.1, i * 0.1, { s: -100, d: 0 }, () => 0.5);
  const rapido = l.reduce((a, b) => (a.pace < b.pace ? a : b)), lento = l.find((c) => c !== rapido);
  assert.ok(rapido.s > lento.s);
  for (const c of l) assert.ok(Math.abs(c.d) <= 3.4);
});

test('colocação e ultrapassagens', () => {
  const l = [{ s: 100 }, { s: 50 }, { s: 10 }].map((c) => ({ ...c, passado: false }));
  let r = PL.colocacao(l, 60);
  assert.equal(r.posicao, 2); assert.equal(r.total, 4); assert.equal(r.ultrapassagens, 2);
  r = PL.colocacao(l, 60);
  assert.equal(r.ultrapassagens, 0); // não conta de novo
  r = PL.colocacao(l, 120);
  assert.equal(r.posicao, 1); assert.equal(r.ultrapassagens, 1);
  assert.equal(PL.lider(l, 120), 120);
});

test('resultado final: pódio geral 1º a 3º; pódio por idade a partir do 4º', () => {
  // 3º geral: pódio geral (sem pódio por idade)
  const l = [{ s: 100, faixa: 1 }, { s: 90, faixa: 2 }, { s: 80, faixa: 1 }, { s: 10, faixa: 1 }];
  const r = PL.resultadoFinal(l, 85, 1);
  assert.deepEqual(r, { geral: 3, total: 5, faixa: null, totalFaixa: 4 });
  assert.deepEqual(PL.premioColocacao(r, '10K').map((i) => i.xp), [105]);
  assert.ok(PL.mensagemFinal(r).some((t) => t.includes('Pódio geral')));
  // 5º geral, faixa 1: os da faixa 1 que estão no pódio geral (1º e 3º) não contam; só o 4º (faixa 1) está na frente
  const l2 = [{ s: 100, faixa: 1 }, { s: 95, faixa: 2 }, { s: 90, faixa: 1 }, { s: 80, faixa: 1 }, { s: 10, faixa: 1 }];
  const r2 = PL.resultadoFinal(l2, 70, 1);
  assert.deepEqual(r2, { geral: 5, total: 6, faixa: 2, totalFaixa: 5 });
  const p2 = PL.premioColocacao(r2, '10K');
  assert.deepEqual(p2.map((i) => i.xp), [53]);
  assert.ok(PL.mensagemFinal(r2).some((t) => t.includes('pódio por idade')));
  const longe = PL.mensagemFinal({ geral: 80, total: 121, faixa: 5, totalFaixa: 15 });
  assert.ok(longe.some((t) => t.includes('quase pegou pódio')));
  assert.equal(PL.premioColocacao({ geral: 30, faixa: 6 }, '21K').length, 0);
  assert.deepEqual(PL.premioColocacao({ geral: 4, faixa: 1 }, "21K").map((i) => i.rotulo), ["Pódio por idade (1º na faixa)"]); // 4º geral: entra no pódio da faixa
});

// pelotão diante de obstáculos: pula os baixos, contorna os altos
import { npcObstaculos, fatorTropecoNpc, NPC_OBST } from '../src/pelotao.js';
const acerta = () => 0.99; // nunca erra
test('pelotão: pula a barreira na frente e volta ao chão', () => {
  const c = { s: 100, d: 0, alvoD: 0, y: 0 };
  const barreira = { s: 101.5, d: 0, larg: 3.6, prof: 0.5, h: 1.08 };
  npcObstaculos(c, [barreira], 1 / 60, acerta);
  assert.ok(c.y > 0 && c.vy > 0, 'começou o pulo');
  let maxY = 0;
  for (let i = 0; i < 120; i++) { npcObstaculos(c, [], 1 / 60); maxY = Math.max(maxY, c.y); }
  assert.ok(maxY > barreira.h, `passa por cima (${maxY.toFixed(2)} m)`);
  assert.equal(c.y, 0);
});
test('pelotão: contorna o ciclista pelo lado mais perto e não pula', () => {
  const c = { s: 100, d: 0.3, alvoD: 0.3, y: 0 };
  npcObstaculos(c, [{ s: 108, d: 0, larg: 0.9, prof: 1.8, h: 2.3 }], 1 / 60, acerta);
  assert.equal(c.y, 0);
  assert.ok(c.alvoD > 0.9, `vai para a direita (${c.alvoD})`);
  const d2 = { s: 100, d: -3.2, alvoD: -3.2, y: 0 };
  npcObstaculos(d2, [{ s: 108, d: -3, larg: 1.5, prof: 2, h: 2 }], 1 / 60, acerta);
  assert.ok(d2.alvoD > -3 && d2.alvoD <= 3.4, `sem espaço na beira, passa pelo outro lado (${d2.alvoD})`);
});
test('pelotão: ignora o que já ficou para trás ou está longe da faixa dele', () => {
  const c = { s: 100, d: 0, alvoD: 0, y: 0 };
  npcObstaculos(c, [{ s: 95, d: 0, larg: 0.8, prof: 0.8, h: 0.95 }, { s: 105, d: 3, larg: 0.8, prof: 0.8, h: 0.95 }], 1 / 60);
  assert.equal(c.y, 0); assert.equal(c.alvoD, 0);
});
test('pelotão: quem erra o obstáculo esbarra e corre mais devagar por uns segundos', () => {
  const c = { s: 100, d: 0, alvoD: 0, y: 0 }, cone = { s: 104, d: 0, larg: 0.8, prof: 0.8, h: 0.95 };
  npcObstaculos(c, [cone], 1 / 60, () => 0); // errou
  assert.equal(c.y, 0);
  c.s = 103.8; npcObstaculos(c, [cone], 1 / 60, () => 0.99); // o sorteio é um só por obstáculo
  assert.equal(fatorTropecoNpc(c), NPC_OBST.fatorLento);
  for (let i = 0; i < 60 * (NPC_OBST.lento + 0.1); i++) npcObstaculos(c, [], 1 / 60);
  assert.equal(fatorTropecoNpc(c), 1);
});
