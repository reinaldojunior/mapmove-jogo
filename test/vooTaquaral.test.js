// Aviãozinho do Taquaral: decola, sobe, vira, bate, recomeça e pousa (na mão e sozinho).
import { test } from 'node:test'; import assert from 'node:assert/strict'; import { readFileSync } from 'node:fs';
import { criarVoo, PISTA, ARGOLAS, passou, V } from '../taquaral/voo.js'; import { noPoligono } from '../taquaral/mundo.js';
const LIM = JSON.parse(readFileSync(new URL('../public/taquaral/parque.json', import.meta.url))).limite, dt = 1 / 30, dentro = (x, z) => noPoligono(x, z, LIM);
const roda = (S, s, c, para) => { const E = []; for (let t = 0; t < s; t += dt) { const e = S.anda(dt, c); if (e) E.push(e); assert.ok(Number.isFinite(S.x + S.y + S.z + S.ang + S.rola), 'conta quebrada'); if (e === para) break; } return E; };
const noAr = (o = {}) => { const S = criarVoo({ dentro, ...o }); S.decola(); assert.ok(roda(S, 8, {}, 'decolou').includes('decolou')); roda(S, 3.4, {}); assert.equal(S.fase, 'ar'); return S; };

test('voo: parado até decolar; depois sobe e desce no comando', () => {
  const S = criarVoo({ dentro }), [x, z] = [S.x, S.z]; roda(S, 2, { sobe: 1 }); assert.deepEqual([S.fase, S.x, S.z], ['chao', x, z]);
  const A = noAr(), y = A.y; roda(A, 1.5, { sobe: 1 }); assert.ok(A.y > y + 3, `subiu ${A.y - y}`); const alto = A.y; roda(A, 1, { sobe: -1 }); assert.ok(A.y < alto); roda(A, 60, { sobe: 1 }); assert.ok(A.y <= V.teto + 0.5, 'respeita o teto');
});
test('voo: vira para o lado do botão', () => { for (const l of [-1, 1]) { const A = noAr({ dentro: () => true }), a = A.ang; roda(A, 0.8, { vira: l, sobe: 1 }); assert.ok(Math.sign(A.ang - a) === l, `lado ${l}`); } });
test('voo: bater em árvore derruba, e recomeçar volta para a cabeceira', () => {
  const A = noAr(), E = [Math.sin(A.ang), -Math.cos(A.ang)], a = [A.x + E[0] * 30, A.z + E[1] * 30], chao = (x, z, f = 1) => (Math.hypot(x - a[0], z - a[1]) < 6 * f ? 30 : 0);
  const S = noAr({ chao, dentro: () => true }); const ev = roda(S, 8, {}, 'bateu'); assert.ok(ev.includes('bateu')); assert.equal(S.fase, 'caiu'); assert.equal(S.motivo, 'copa'); roda(S, 6, { sobe: 1 }); assert.equal(S.fase, 'caiu'); assert.ok(S.y < 0.05, 'cai até o chão');
  const ini = criarVoo({ dentro }); S.reinicia(); assert.equal(S.fase, 'chao'); assert.ok(Math.hypot(S.x - ini.x, S.z - ini.z) < 0.01 && S.motivo === null);
});
test('voo: pouso na mão, no chão firme é pouso e na água é queda', () => {
  const A = noAr({ dentro: () => true }); assert.ok(roda(A, 20, { sobe: -1 }, 'pousou').includes('pousou')); roda(A, 8, {}); assert.equal(A.fase, 'parado'); assert.equal(A.v, 0);
  const B = noAr({ dentro: () => true, solo: () => 'agua' }); assert.ok(roda(B, 20, { sobe: -1 }, 'bateu').includes('bateu')); assert.equal(B.motivo, 'agua');
});
test('voo: o botão Pousar leva de volta à pista de qualquer lugar', () => {
  let s = 5; const R = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let k = 0; k < 12; k++) { const S = noAr(); for (let i = 0; i < 20; i++) roda(S, 1, { vira: Math.floor(R() * 3) - 1, sobe: S.y < 18 ? 1 : 0 }); assert.equal(S.fase, 'ar'); S.pousa(); const E = roda(S, 120, {}, 'pousou'); assert.ok(E.includes('pousou'), `volta ${k}`); assert.ok(Math.hypot(S.x - PISTA.x, S.z - PISTA.z) < PISTA.fora + 4); roda(S, 25, {}, 'pronto'); assert.equal(S.fase, 'chao'); }
});
test('voo: quem não vira não vai embora do parque', () => { const S = noAr(); let longe = 0; for (let t = 0; t < 90; t += dt) { S.anda(dt, { sobe: S.y < 25 ? 1 : 0 }); if (!dentro(S.x, S.z)) longe++; } assert.equal(longe, 0); });
test('argolas: dentro do parque e contam só quando o avião passa por dentro', () => { for (const [x, z] of ARGOLAS) assert.ok(dentro(x, z)); const [x, z, y] = ARGOLAS[0]; assert.ok(passou({ x: x - 5, y, z }, { x: x + 5, y, z }, ARGOLAS[0])); assert.ok(!passou({ x: x - 5, y: y + 9, z }, { x: x + 5, y: y + 9, z }, ARGOLAS[0])); });
