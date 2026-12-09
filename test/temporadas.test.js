import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../src/temporadas.js';

// 2026-01-05 = EPOCH (início da temporada 1)
const EPOCH = 1736035200000;
const SEM = 7 * 24 * 60 * 60 * 1000;

test('temporadaAtual: semana e número calculados corretamente', () => {
  // No EPOCH: temporada 1, semana 1
  const t1 = T.temporadaAtual(EPOCH);
  assert.equal(t1.numero, 1);
  assert.equal(t1.semanaLocal, 1);

  // 7 semanas depois: ainda temporada 1, semana 8
  const t2 = T.temporadaAtual(EPOCH + 7 * SEM);
  assert.equal(t2.numero, 1);
  assert.equal(t2.semanaLocal, 8);

  // 8 semanas depois: temporada 2, semana 1
  const t3 = T.temporadaAtual(EPOCH + 8 * SEM);
  assert.equal(t3.numero, 2);
  assert.equal(t3.semanaLocal, 1);
});

test('ganharPontos: acumula corretamente; fonte inválida não adiciona', () => {
  const p0 = { pontosTemporada: 0 };
  const r1 = T.ganharPontos(p0, 'corrida');
  assert.equal(r1.ganhos, T.PONTOS.corrida);
  assert.equal(r1.perfil.pontosTemporada, T.PONTOS.corrida);

  const r2 = T.ganharPontos(r1.perfil, 'desafioDia');
  assert.equal(r2.perfil.pontosTemporada, T.PONTOS.corrida + T.PONTOS.desafioDia);

  const r3 = T.ganharPontos(r2.perfil, 'desconhecido');
  assert.equal(r3.ganhos, 0);
  assert.equal(r3.perfil.pontosTemporada, r2.perfil.pontosTemporada);
});

test('verificarMarcos: novos marcos retornados e marcados no perfil', () => {
  const p = { pontosTemporada: 800, marcosTemporada: [] };
  const r = T.verificarMarcos(p);
  // deve ter atingido marcos-1 (300) e marcos-2 (800)
  assert.equal(r.novos.length, 2);
  assert.ok(r.perfil.marcosTemporada.includes('marcos-1'));
  assert.ok(r.perfil.marcosTemporada.includes('marcos-2'));

  // segunda chamada: não repete
  const r2 = T.verificarMarcos(r.perfil);
  assert.equal(r2.novos.length, 0);
});

test('aplicarRecompensasMarcos: aplica moves e baú corretamente', () => {
  const marco3 = T.MARCOS[2]; // marcos-3: moves + bau
  const r = T.aplicarRecompensasMarcos({ moves: 100 }, [marco3]);
  assert.equal(r.perfil.moves, 100 + marco3.recompensa.moves);
  assert.equal(r.perfil.bausTemporada, 1);
  assert.ok(r.linhas.some((l) => l.includes('Move$')));
  assert.ok(r.linhas.some((l) => l.includes('Baú')));
});

test('virarTemporada: reseta pontos e marcos, preserva troféus', () => {
  const perfil = { pontosTemporada: 2000, marcosTemporada: ['marcos-1', 'marcos-2'], trofeusTemporada: [], moves: 500 };
  const r = T.virarTemporada(perfil, { numero: 1, posicaoFinal: 42 });
  assert.equal(r.pontosTemporada, 0);
  assert.deepEqual(r.marcosTemporada, []);
  assert.equal(r.trofeusTemporada.length, 1);
  assert.equal(r.trofeusTemporada[0].temporada, 1);
  assert.equal(r.trofeusTemporada[0].marcos, 2);
  assert.equal(r.moves, 500); // preservado
});

test('verificarViradaTemporada: detecta virada e reseta pontos', () => {
  const T2_START = EPOCH + 8 * SEM + 1000; // início da temporada 2
  const perfil = { pontosTemporada: 500, marcosTemporada: ['marcos-1'], temporadaNumero: 1 };
  const r = T.verificarViradaTemporada(perfil, T2_START);
  assert.equal(r.mudou, true);
  assert.equal(r.perfil.temporadaNumero, 2);
  assert.equal(r.perfil.pontosTemporada, 0);
  assert.deepEqual(r.perfil.marcosTemporada, []);
  // troféu da temporada 1 preservado
  assert.equal(r.perfil.trofeusTemporada?.length, 1);
  assert.equal(r.perfil.trofeusTemporada[0].temporada, 1);
});

test('verificarViradaTemporada: mesma temporada não altera perfil', () => {
  const perfil = { pontosTemporada: 100, temporadaNumero: 1 };
  const r = T.verificarViradaTemporada(perfil, EPOCH + 1000);
  assert.equal(r.mudou, false);
  assert.equal(r.perfil.pontosTemporada, 100); // inalterado
});

test('verificarViradaTemporada: primeira abertura registra número sem resetar', () => {
  const perfil = { pontosTemporada: 200 }; // sem temporadaNumero
  const r = T.verificarViradaTemporada(perfil, EPOCH + 1000);
  assert.equal(r.mudou, false);
  assert.equal(r.perfil.temporadaNumero, 1);
  assert.equal(r.perfil.pontosTemporada, 200); // preservado
});

test('progressoTrilha: retorna próximo marco e porcentagem', () => {
  const p1 = { pontosTemporada: 0 };
  const pg1 = T.progressoTrilha(p1);
  assert.equal(pg1.completo, false);
  assert.equal(pg1.proximo.id, 'marcos-1');
  assert.equal(pg1.pct, 0);

  const p2 = { pontosTemporada: 150, marcosTemporada: [] };
  const pg2 = T.progressoTrilha(p2);
  assert.ok(pg2.pct > 0 && pg2.pct < 1);

  // tudo atingido
  const p3 = { pontosTemporada: 9999, marcosTemporada: T.MARCOS.map((m) => m.id) };
  assert.equal(T.progressoTrilha(p3).completo, true);
});
