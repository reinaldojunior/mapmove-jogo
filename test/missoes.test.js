import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as M from '../src/missoes.js';
import * as T from '../src/treinos.js';
import { perfilNovo, lerPerfil } from '../src/perfil.js';

const hora = (dia, h = '12:00') => Date.parse(`${dia}T${h}:00`);
const corrida = (o = {}) => ({ tipo: 'corrida', metros: 1000, prova: false, concluiu: false, tropecos: 0, penalidades: 0, copos: 0, coposPegos: 0, geral: 0, ...o });
const prova = (o = {}) => corrida({ prova: true, concluiu: true, metros: 5000, copos: 2, coposPegos: 2, geral: 40, ...o });

test('escolha: 3 diárias (sempre o treino do dia) e 3 semanais, iguais para todos e variando com a data', () => {
  const vistos = new Set();
  for (let k = 0; k < 21; k++) {
    const dia = T.diaLocal(hora('2026-12-07') + k * 86400000), ids = M.missoesDoDia(dia);
    assert.equal(ids.length, 3); assert.equal(ids[0], 'treino-dia'); assert.equal(new Set(ids).size, 3);
    assert.deepEqual(M.missoesDoDia(dia), ids);
    ids.forEach((i) => vistos.add(i));
    const sem = M.missoesDaSemana(T.semanaDe(dia));
    assert.equal(sem.length, 3); assert.equal(sem[0], 'treinar-5');
  }
  assert.ok(vistos.size >= 6, 'as diárias variam');
  assert.equal(T.semanaDe('2026-12-07'), '2026-12-07'); // segunda
  assert.equal(T.semanaDe('2026-12-13'), '2026-12-07'); // domingo
  assert.equal(T.semanaDe('2027-01-01'), '2026-12-28');
});

test('progresso por km, prêmio só uma vez, sem XP', () => {
  const dia = '2026-12-07'; // diária de volume do dia
  const vol = M.missoesDoDia(dia)[1];
  let p = { ...perfilNovo(), moves: 0 };
  const xp0 = p.xp;
  let total = 0, vezes = 0;
  for (let i = 0; i < 5; i++) {
    const r = M.registrar(p, corrida({ metros: 1200 }), hora(dia, '10:0' + i));
    p = r.perfil; total += r.moves;
    vezes += r.concluidas.filter((c) => c.id === vol).length;
  }
  assert.equal(vezes, 1);
  assert.equal(p.xp, xp0);
  assert.equal(M.resumo(p, hora(dia)).diarias.find((x) => x.id === vol).feita, true);
  assert.equal(p.moves, total);
});

test('modo comprado não conta o treino do dia; treino grátis conta para a diária e para os 5 dias da semana', () => {
  let p = perfilNovo();
  let r = M.registrar(p, { tipo: 'treino', comprado: true }, hora('2026-12-07'));
  assert.equal(r.concluidas.length, 0);
  r = M.registrar(p, { tipo: 'treino', comprado: false }, hora('2026-12-07'));
  assert.deepEqual(r.concluidas.map((c) => c.id), ['treino-dia']);
  p = r.perfil;
  // repetir no mesmo dia não paga de novo nem conta outro dia
  r = M.registrar(p, { tipo: 'treino', comprado: false }, hora('2026-12-07', '20:00'));
  assert.equal(r.moves, 0);
  assert.equal(M.resumo(r.perfil, hora('2026-12-07')).semanais[0].prog, 1);
  for (const d of ['2026-12-08', '2026-12-09', '2026-12-10']) p = M.registrar(p, { tipo: 'treino' }, hora(d)).perfil;
  r = M.registrar(p, { tipo: 'treino' }, hora('2026-12-11'));
  assert.ok(r.concluidas.some((c) => c.id === 'treinar-5' && c.moves === 15));
  // semana nova: zera
  assert.equal(M.resumo(r.perfil, hora('2026-12-14')).semanais[0].prog, 0);
});

test('virada do dia zera as diárias; baú do dia fica guardado até abrir; nunca dois baús do mesmo dia', () => {
  const dia = '2026-12-09';
  let p = perfilNovo();
  p = M.registrar(p, { tipo: 'treino' }, hora(dia)).perfil;
  for (let i = 0; i < 3; i++) p = M.registrar(p, prova({ metros: 5000 }), hora(dia, `1${i}:00`)).perfil;
  const res = M.resumo(p, hora(dia));
  assert.equal(res.feitasDia, 3);
  assert.equal(res.baus, 1);
  p = M.registrar(p, prova(), hora(dia, '22:00')).perfil;
  assert.equal(p.bausPendentes.filter((b) => b.tipo === 'dia').length, 1);
  // dia seguinte: diárias do zero, baú de ontem continua para abrir
  const amanha = M.resumo(p, hora('2026-12-10', '00:01'));
  assert.equal(amanha.feitasDia, 0);
  assert.equal(amanha.baus, 1);
  const a = M.abrirBau(p, () => 0.5);
  assert.ok(a.bau.moves >= 10 && a.bau.moves <= 20);
  assert.equal(a.perfil.moves, p.moves + a.bau.moves);
  assert.equal(a.perfil.bausPendentes.length, 0);
  assert.equal(M.abrirBau(a.perfil).erro, 'Nenhum baú para abrir');
});

test('modo estratégia: sem tropeço / sem penalidade só em prova concluída; top 10 pelo resultado geral', () => {
  const ev = M.MISSOES;
  assert.equal(ev['sem-tropeco'].conta(prova({ tropecos: 1 })), 0);
  assert.equal(ev['sem-tropeco'].conta(prova({ concluiu: false })), 0);
  assert.equal(ev['sem-tropeco'].conta(corrida()), 0); // treino de reta não é prova
  assert.equal(ev['sem-penal'].conta(prova()), 1);
  assert.equal(ev['agua'].conta(prova({ coposPegos: 1 })), 0);
  assert.equal(ev['top10'].conta(prova({ geral: 10 })), 1);
  assert.equal(ev['top10'].conta(prova({ geral: 11 })), 0);
  assert.equal(ev['top10'].conta(prova({ geral: 0 })), 0);
});

test('baú: conteúdo dentro das faixas, item de coleção só da loja e que a pessoa não tem; com todos vira Move$', () => {
  const base = { ...perfilNovo(), moves: 0, bausPendentes: [{ tipo: 'semana', ref: '2026-12-07' }] };
  const r = M.abrirBau(base, () => 0.01); // sai item
  assert.ok(r.bau.item);
  assert.equal(r.perfil.inventario[r.bau.item].bau, true);
  assert.ok(r.perfil.consumiveis.gel === 3);
  const cheio = { ...base, inventario: { viseira: { comprado: 60 }, bandana: { comprado: 40 } } };
  const r2 = M.abrirBau(cheio, () => 0.01);
  assert.equal(r2.bau.item, null);
  assert.equal(r2.bau.extraItem, 25);
  assert.equal(r2.perfil.moves, 40 + 25);
});

test('conta antiga sem missões: começa do zero e salva/ler mantém o estado', () => {
  const antiga = lerPerfil(JSON.stringify({ versao: 1, xp: 8773, moves: 586, ultimaCorrida: 0 }));
  const res = M.resumo(antiga, hora('2026-12-07'));
  assert.equal(res.feitasDia, 0); assert.equal(res.baus, 0);
  const r = M.registrar(antiga, { tipo: 'treino' }, hora('2026-12-07'));
  const lido = lerPerfil(JSON.stringify(r.perfil));
  assert.equal(M.resumo(lido, hora('2026-12-07')).feitasDia, 1);
  assert.equal(lido.moves, 591);
  // evento sem efeito não muda o perfil
  const r2 = M.registrar(r.perfil, corrida({ metros: 0 }), hora('2026-12-07'));
  assert.equal(r2.perfil, r.perfil);
});

test('folga: 1 grátis por semana segura a sequência; as compradas cobrem o resto; sem folga zera', () => {
  let p = { ...perfilNovo(), moves: 200 };
  for (const d of ['2026-12-07', '2026-12-08']) p = T.executarTreino(p, { agora: hora(d) }).perfil;
  assert.equal(p.sequencia, 2);
  // pula 09, treina 10: a folga da semana cobre
  let r = T.executarTreino(p, { agora: hora('2026-12-10') });
  assert.equal(r.sequencia, 3); assert.equal(r.folgas, 1); assert.deepEqual(r.perfil.folgasUsadas, ['2026-12-07']);
  assert.equal(r.bonus, 10); // bônus de 3 dias continua
  p = r.perfil;
  assert.equal(T.folgaDaSemanaLivre(p, hora('2026-12-11')), false);
  // pula 11 de novo, mesma semana, sem folga comprada: zera
  assert.equal(T.executarTreino(p, { agora: hora('2026-12-12') }).sequencia, 1);
  // com uma folga comprada: segura e gasta a comprada
  const c = T.comprarFolga(p);
  assert.equal(c.perfil.moves, p.moves - 60); assert.equal(c.perfil.folgasExtras, 1);
  r = T.executarTreino(c.perfil, { agora: hora('2026-12-12') });
  assert.equal(r.sequencia, 4); assert.equal(r.perfil.folgasExtras, 0);
  // limite de folgas guardadas e saldo
  let q = { ...p, moves: 1000 };
  for (let i = 0; i < 3; i++) q = T.comprarFolga(q).perfil;
  assert.ok(T.comprarFolga(q).erro);
  assert.ok(T.comprarFolga({ ...p, moves: 10 }).erro);
  // conta antiga sem campos de folga funciona
  const antiga = lerPerfil(JSON.stringify({ versao: 1, xp: 100, moves: 0, ultimaCorrida: 0, sequencia: 5, ultimoDiaTreino: '2026-12-05' }));
  assert.equal(T.sequenciaAtual(antiga, hora('2026-12-07')), 5); // 06 coberto pela folga da semana de 30/11
  assert.equal(T.folgasPendentes(antiga, hora('2026-12-07')), 1);
});
