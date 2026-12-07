import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as EX from '../src/eixos.js';
import * as P from '../src/perfil.js';
import * as R from '../src/regras.js';

const hora = (dia, h = '12:00') => Date.parse(`${dia}T${h}:00`);
const neutro = { energiaBaixa: 30, fatorGasto: 1, fatorPerda: 1, fatorRecarga: 1, fatorPace: 1 };
const so = (e) => ({ energiaBaixa: e.energiaBaixa, fatorGasto: e.fatorGasto, fatorPerda: e.fatorPerda, fatorRecarga: e.fatorRecarga, fatorPace: e.fatorPace });

test('conta antiga ou nova: nenhum efeito, o jogo é o de antes', () => {
  const antiga = P.lerPerfil(JSON.stringify({ versao: 1, xp: 8773, moves: 586, ultimaCorrida: 0 }));
  assert.deepEqual(so(EX.efeitos(antiga)), neutro);
  assert.deepEqual(so(EX.efeitos(P.perfilNovo())), neutro);
  // regras com os padrões continuam iguais
  assert.equal(R.fatorEnergia(25), R.fatorEnergia(25, 30));
  assert.equal(R.gastarEnergia(80, 1), R.gastarEnergia(80, 1, { fator: 1 }));
  assert.deepEqual(P.xpComDestreino(5000, hora('2026-12-01'), hora('2026-12-07')), P.xpComDestreino(5000, hora('2026-12-01'), hora('2026-12-07'), 1));
});

test('treino: o tipo decide o eixo; forte é Ritmo (só XP); comprado não conta como dia ativo', () => {
  const p = P.perfilNovo();
  assert.equal(EX.registrar(p, { tipo: 'treino', tipoTreino: 'longo', xp: 100, sequencia: 1 }).res, 100);
  assert.equal(EX.registrar(p, { tipo: 'treino', tipoTreino: 'regen', xp: 100, sequencia: 1 }).rec, 100);
  const leve = EX.registrar(p, { tipo: 'treino', tipoTreino: 'leve', xp: 100, sequencia: 1 });
  assert.deepEqual([leve.res, leve.rec], [25, 25]);
  const forte = EX.registrar(p, { tipo: 'treino', tipoTreino: 'forte', xp: 100, sequencia: 1 }, hora('2026-12-07'));
  assert.deepEqual([forte.res, forte.rec], [0, 0]);
  assert.deepEqual(forte.perfil.eixos.dias, ['2026-12-07']);
  // sequência de 3+ dias: +20% em Recuperação
  assert.equal(EX.registrar(p, { tipo: 'treino', tipoTreino: 'forte', xp: 100, sequencia: 3 }).rec, 20);
  const comprado = EX.registrar(p, { tipo: 'treino', tipoTreino: 'forte', xp: 100, sequencia: 5, comprado: true });
  assert.equal(comprado.perfil, p); // nada muda
  // o XP do perfil não é tocado
  assert.equal(EX.registrar(p, { tipo: 'treino', tipoTreino: 'longo', xp: 100 }).perfil.xp, p.xp);
});

test('provas longas e Strava de 8 km+ dão Resistência; veículo não conta', () => {
  const p = P.perfilNovo();
  assert.equal(EX.registrar(p, { tipo: 'corrida', xp: 600, rotulo: '21K', concluiu: true, metros: 21100 }).res, 600);
  assert.equal(EX.registrar(p, { tipo: 'corrida', xp: 300, rotulo: '10K', concluiu: true, metros: 10000 }).res, 150);
  assert.equal(EX.registrar(p, { tipo: 'corrida', xp: 300, rotulo: '10K', concluiu: false, metros: 4000 }).res, 0);
  assert.equal(EX.registrar(p, { tipo: 'corrida', xp: 200, rotulo: '5K', concluiu: true, metros: 5000 }).res, 0);
  assert.equal(EX.registrar(p, { tipo: 'corrida', xp: 5, rotulo: undefined, concluiu: false, metros: 600 }).perfil, p); // reta curta: nada
  const s = EX.registrar(p, { tipo: 'strava', atividades: [
    { km_valido: 10, inicio: '2026-12-05T09:00:00Z' }, { km_valido: 5, inicio: '2026-12-06T09:00:00Z' },
    { km_valido: 30, inicio: '2026-12-06T15:00:00Z', motivo: 'ritmo_de_veiculo' }] });
  assert.equal(s.res, 100);
  assert.equal(s.perfil.eixos.dias.length, 2);
});

test('bônus em degraus com teto de 5 e efeitos nos limites', () => {
  const xp = P.XP_INICIO[10];
  const custo = P.custoDegrau(10);
  const p = { ...P.perfilNovo(), xp, eixos: { res: custo * 2, rec: custo * 50, dias: [] } };
  const e = EX.efeitos(p);
  assert.ok(Math.abs(e.res - 2) < 1e-9);
  assert.equal(e.rec, 5);
  assert.equal(e.energiaBaixa, 26);
  assert.ok(Math.abs(e.fatorGasto - 0.98) < 1e-9);
  assert.equal(e.fatorPerda, 0.5);
  assert.ok(Math.abs(e.fatorRecarga - 1.1) < 1e-9);
  // energia: com a quebra em 26%, a 27% ainda corre inteiro
  assert.equal(R.fatorEnergia(27, e.energiaBaixa), 1);
  assert.ok(R.fatorEnergia(27) < 1);
  // perda de forma pela metade
  const parado = P.xpComDestreino(xp, hora('2026-11-27'), hora('2026-12-07'));
  const comRec = P.xpComDestreino(xp, hora('2026-11-27'), hora('2026-12-07'), e.fatorPerda);
  assert.ok(comRec.perdido > 0 && Math.abs(comRec.perdido - parado.perdido / 2) <= 1);
});

test('forma da semana: 6 dias ativos em 14 = 1%, 10 = 2%; dias antigos não contam; só ajuda', () => {
  const dias = (n, ate = '2026-12-07') => Array.from({ length: n }, (_, k) => new Date(hora(ate) - k * 86400000).toLocaleDateString('sv'));
  const com = (n, ate) => ({ ...P.perfilNovo(), eixos: { res: 0, rec: 0, dias: dias(n, ate) } });
  assert.equal(EX.formaDaSemana(com(5), hora('2026-12-07')).bonus, 0);
  assert.equal(EX.formaDaSemana(com(6), hora('2026-12-07')).bonus, 0.01);
  assert.equal(EX.formaDaSemana(com(10), hora('2026-12-07')).bonus, 0.02);
  assert.equal(EX.formaDaSemana(com(10, '2026-11-01'), hora('2026-12-07')).dias, 0);
  assert.equal(EX.paceComForma(300, com(10), hora('2026-12-07')), Math.round(300 / 1.02));
  assert.ok(EX.efeitos(com(0)).fatorPace === 1);
});

test('lista de dias não cresce sem limite e o perfil salvo/lido mantém os eixos', () => {
  let p = P.perfilNovo();
  for (let k = 0; k < 90; k++) p = EX.registrar(p, { tipo: 'treino', tipoTreino: 'longo', xp: 60, sequencia: 1 }, hora('2026-09-01') + k * 86400000).perfil;
  assert.ok(p.eixos.dias.length <= 28);
  assert.equal(p.eixos.res, 90 * 60);
  assert.deepEqual(P.lerPerfil(JSON.stringify(p)).eixos, p.eixos);
  assert.ok(JSON.stringify(p.eixos).length < 600);
});

test('descrição para a tela: 4 eixos, sem números quebrados', () => {
  const l = EX.descrever(P.perfilNovo());
  assert.deepEqual(l.map((e) => e.id), ['ritmo', 'res', 'rec', 'forma']);
  for (const e of l) assert.ok(e.efeito && !/NaN|undefined/.test(e.efeito + e.valor));
});
