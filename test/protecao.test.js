// Etapa 1: proteção de resultados. Regras puras do Strava, forma com corridas reais, dados enviados ao ranking
// e conferência de que a migração do Supabase usa as mesmas tabelas do jogo.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as P from '../src/perfil.js';
import * as S from '../api/_stravaRegras.js';
import { dadosDaCorrida, ganhoStrava } from '../src/conta.js';

const DIA = 86400000;
const ativ = (id, km, seg, inicio, extra = {}) => ({
  id, distance: km * 1000, moving_time: seg, start_date: inicio, start_date_local: inicio.slice(0, 19), sport_type: 'Run', name: 'x', ...extra
});


test('Strava: limite de velocidade a pé é 6,5 m/s', () => {
  assert.equal(S.motivoInvalida(ativ(1, 10, 1600, '2026-12-01T10:00:00Z')), null); // 2:40/km, recorde dos 10 km é 2:37
  assert.equal(S.motivoInvalida(ativ(1, 30, 1800, '2026-12-01T10:00:00Z')), 'ritmo_de_veiculo'); // 30 km em 30 min
  assert.equal(S.motivoInvalida(ativ(1, 5, 0, '2026-12-01T10:00:00Z')), null); // sem tempo: não dá para saber, vale
  assert.ok(S.ehValida(ativ(1, 5, 1500, '2026-12-01T10:00:00Z')));
  assert.ok(!S.ehValida(ativ(1, 5, 1500, '2026-12-01T10:00:00Z', { sport_type: 'Ride' })));
});

test('Strava: limite de 21 km por dia continua, veículo e manual registrados', () => {
  const porDia = { '2026-12-01': 5 };
  const linhas = S.linhasDasAtividades([
    ativ(3, 10, 3600, '2026-12-01T18:00:00Z', { manual: true }),
    ativ(2, 12, 4000, '2026-12-01T08:00:00Z'),
    ativ(4, 40, 2400, '2026-12-01T20:00:00Z')
  ], 'u', porDia);
  assert.deepEqual(linhas.map((l) => [l.activity_id, l.km_valido, l.motivo]), [[2, 12, null], [3, 4, null], [4, 0, 'ritmo_de_veiculo']]);
  assert.equal(porDia['2026-12-01'], 21);
  const a = S.auditoriaDasLinhas(linhas);
  assert.deepEqual(a.map((x) => [x.ref, x.motivos]), [['3', ['atividade_manual']], ['4', ['ritmo_de_veiculo']]]);
});

test('forma: corrida no Strava conta como dia de corrida (antes o jogador perdia forma correndo na rua)', () => {
  const agora = Date.parse('2026-12-07T12:00:00Z');
  const perfil = { ...P.perfilNovo(), xp: 8773, moves: 100, ultimaCorrida: agora - 10 * DIA };
  const novas = [{ km: 8, km_valido: 8, inicio: new Date(agora - 1 * DIA).toISOString() }];
  const antes = P.xpComDestreino(perfil.xp + 80, perfil.ultimaCorrida, agora); // como era: XP somado, forma caindo
  const depois = P.aplicarStrava(perfil, novas);
  assert.equal(depois.ultimaCorrida, agora - 1 * DIA);
  assert.equal(P.xpComDestreino(depois.xp, depois.ultimaCorrida, agora).perdido, 0, 'corredor ativo não perde forma');
  assert.ok(antes.perdido > 0, 'no jogo antigo perdia');
  // até a atividade ele ficou 9 dias sem correr: essa perda é aplicada, igual a uma corrida no jogo
  assert.equal(depois.xp, P.xpComDestreino(8773, perfil.ultimaCorrida, agora - DIA).xp + 80);
  assert.equal(depois.moves, 108);
  assert.equal(depois.kmStrava, 8);
});

test('forma: XP e Move$ iguais ao cálculo antigo quando não há perda; veículo não conta para a forma', () => {
  const agora = Date.parse('2026-12-07T12:00:00Z');
  const perfil = { ...P.perfilNovo(), xp: 500, moves: 10, ultimaCorrida: agora - DIA };
  const novas = [{ km: 12, km_valido: 12, inicio: new Date(agora - 2 * 3600e3).toISOString() }, { km: 15, km_valido: 9, inicio: new Date(agora - 3600e3).toISOString() }];
  const g = ganhoStrava(novas);
  const d = P.aplicarStrava(perfil, novas);
  assert.equal(d.xp, 500 + g.xp);
  assert.equal(d.moves, 10 + g.moves);
  const carro = P.aplicarStrava(perfil, [{ km: 30, km_valido: 0, motivo: 'ritmo_de_veiculo', inicio: new Date(agora).toISOString() }]);
  assert.equal(carro.ultimaCorrida, perfil.ultimaCorrida);
  assert.equal(carro.xp, 500);
  // atividade antiga (sincronizada depois de jogar) não volta a última corrida para trás
  const velha = P.aplicarStrava({ ...perfil, ultimaCorrida: agora }, [{ km: 5, km_valido: 5, inicio: new Date(agora - 2 * DIA).toISOString() }]);
  assert.equal(velha.ultimaCorrida, agora);
  // servidor antigo, sem "inicio": soma como antes
  assert.equal(P.aplicarStrava(perfil, [{ km: 5, km_valido: 5 }]).xp, 550);
});

test('ranking: a corrida leva a largada e o código próprio só quando existem', () => {
  const u = { id: 'u1' };
  const base = { modo: '21K', pontos: 5519.7, km: 20.934, tempo: 6165.4, concluiu: true };
  assert.deepEqual(dadosDaCorrida(u, base), { user_id: 'u1', modo: '21K', pontos: 5520, km: 20.93, tempo_s: 6165, concluiu: true });
  const d = dadosDaCorrida(u, { ...base, sessao: 's', clienteId: 'c' });
  assert.equal(d.sessao_id, 's');
  assert.equal(d.cliente_id, 'c');
});

test('migração: tabela de pace e XP no banco igual à do jogo', () => {
  const sql = readFileSync(new URL('../supabase/migrations/20261207_etapa1_protecao.sql', import.meta.url), 'utf8');
  const arrays = [...sql.matchAll(/array\[([\d,]+)\]/g)].map((m) => m[1].split(',').map(Number));
  assert.deepEqual(arrays[0], P.XP_INICIO);
  assert.deepEqual(arrays[1], P.DEGRAUS.map((d) => d.pace));
  assert.ok(sql.includes(`>= ${P.XP_TOTAL} then ${P.PACE_MAXIMO}`));
  // 2:00/km: mais rápido que o Elite com gel em descida o tempo todo (o jogo nunca manda)
  assert.ok(120 < P.PACE_MAXIMO * 390 / 450 * 0.8);
});
