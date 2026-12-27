import test from 'node:test';
import assert from 'node:assert/strict';
import * as PD from '../src/pendentes.js';
import { lerPerfil } from '../src/perfil.js';

const caixa = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v) }; };
const corrida = (id, uid = 'a') => ({ id, uid, tipo: 'corrida', dados: { pontos: 1, clienteId: id } });

test('corrida sem internet fica guardada e vai uma vez só quando a rede volta', async () => {
  const st = caixa(), foram = []; let rede = false;
  const enviar = async (p) => { if (!rede) throw new TypeError('Failed to fetch'); foram.push(p.id); };
  PD.guardar(corrida('1'), st); PD.guardar(corrida('1'), st); PD.guardar(corrida('2'), st);
  assert.equal(await PD.reenviar('a', enviar, st), 0); assert.equal(PD.lerPendentes(st).length, 2);
  rede = true; assert.equal(await PD.reenviar('a', enviar, st), 2); assert.deepEqual(foram, ['1', '2']);
  assert.equal(await PD.reenviar('a', enviar, st), 0); assert.deepEqual(PD.lerPendentes(st), []);
});

test('o servidor que já tem a corrida (código repetido) ou a recusa: não insiste; sessão vencida: insiste', async () => {
  const st = caixa(); for (const id of ['1', '2', '3']) PD.guardar(corrida(id), st);
  const erros = { 1: { code: '23505' }, 2: { code: 'P0001' }, 3: { code: 'PGRST301' } };
  await PD.reenviar('a', async (p) => { throw erros[p.id]; }, st);
  assert.deepEqual(PD.lerPendentes(st).map((p) => p.id), ['3']);
});

test('corrida de uma conta não vai pela outra; vale 7 dias e no máximo 20', async () => {
  const st = caixa(); PD.guardar(corrida('1', 'a'), st);
  assert.equal(await PD.reenviar('b', async () => {}, st), 0); assert.equal(PD.lerPendentes(st).length, 1);
  assert.equal(PD.lerPendentes(st, Date.now() + 8 * 864e5).length, 0);
  for (let i = 0; i < 30; i++) PD.guardar(corrida(`x${i}`), st); assert.equal(PD.lerPendentes(st).length, 20);
});

test('aparelho sem armazenamento, ou estragado: não quebra', async () => {
  const st = { getItem() { throw new Error('bloqueado'); }, setItem() { throw new Error('bloqueado'); } };
  assert.equal(PD.guardar(corrida('1'), st), false); assert.equal(await PD.reenviar('a', async () => {}, st), 0);
  const ruim = caixa(); ruim.setItem('mapmove-pendentes', '{'); assert.deepEqual(PD.lerPendentes(ruim), []);
});

test('servidor que não responde: desiste no limite', async () => {
  await assert.rejects(PD.comLimite(new Promise(() => {}), 20), /não respondeu/); assert.equal(await PD.comLimite(Promise.resolve(3), 20), 3);
});

test('perfil com campo estragado volta ao padrão nesse campo e guarda o resto', () => {
  const p = lerPerfil(JSON.stringify({ versao: 1, xp: 700, moves: 5, conquistas: null, medalhas: null, ultimaCorrida: 'ontem', recordes: { a: 1 } }));
  assert.equal(p.xp, 700); assert.equal(p.moves, 5); assert.ok(!('conquistas' in p) && !('medalhas' in p)); assert.equal(p.ultimaCorrida, 0); assert.deepEqual(p.recordes, { a: 1 });
});
