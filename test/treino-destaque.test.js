import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../src/treinos.js';
import { perfilNovo, lerPerfil, XP_INICIO } from '../src/perfil.js';

const DIA = 86400000;
const hora = (dia, h) => Date.parse(`${dia}T${h}:00`);

test('treino do dia: disponível, depois "feito" com o XP ganho, e libera de novo à meia-noite', () => {
  const p0 = { ...perfilNovo(), xp: XP_INICIO[3] };
  const antes = T.treinoDoDia(p0, { agora: hora('2026-12-10', '09:00') });
  assert.equal(antes.gratis, true);
  assert.equal(antes.feito, null);
  assert.equal(antes.xp, T.xpTreino(3));
  assert.ok(antes.intensidade && antes.pace > 0);
  const r = T.executarTreino(p0, { agora: hora('2026-12-10', '09:00'), aleatorio: () => 0.5 });
  const depois = T.treinoDoDia(r.perfil, { agora: hora('2026-12-10', '23:59') });
  assert.equal(depois.gratis, false);
  assert.deepEqual(depois.feito, { dia: '2026-12-10', id: r.treino.id, xp: r.xp });
  assert.equal(depois.treinouHoje, true);
  assert.equal(depois.sequencia, 1);
  // amanhã: o mesmo cálculo da prescrição, para o dia seguinte
  assert.equal(depois.amanha.id, T.prescrever(r.depois.nivel, '2026-12-11', 0).id);
  // meia-noite: grátis de novo, "feito" some, sequência ainda vale (treinou ontem)
  const dia2 = T.treinoDoDia(r.perfil, { agora: hora('2026-12-11', '00:01') });
  assert.equal(dia2.gratis, true);
  assert.equal(dia2.feito, null);
  assert.equal(dia2.sequencia, 1);
  // um dia sem treinar: a folga da semana segura (etapa 3); dois dias na mesma semana: zera
  assert.equal(T.treinoDoDia(r.perfil, { agora: hora('2026-12-12', '08:00') }).sequencia, 1);
  assert.equal(T.treinoDoDia(r.perfil, { agora: hora('2026-12-13', '08:00') }).sequencia, 0);
});

test('treino comprado não marca o treino do dia como feito', () => {
  const p0 = { ...perfilNovo(), xp: 0, moves: 500 };
  const r = T.executarTreino(p0, { comprado: true, agora: hora('2026-12-10', '10:00') });
  assert.equal(r.perfil.treinoDoDia, undefined);
  const s = T.treinoDoDia(r.perfil, { agora: hora('2026-12-10', '11:00') });
  assert.equal(s.gratis, true);
  assert.equal(s.feito, null);
});

test('conta antiga (sem treinoDoDia nem popupTreinoEm): feito sem XP registrado, pop-up conforme o grátis', () => {
  const antiga = lerPerfil(JSON.stringify({ versao: 1, xp: 2400, moves: 40, ultimaCorrida: 0, treinoGratisEm: '2026-12-10', sequencia: 4, ultimoDiaTreino: '2026-12-10' }));
  const s = T.treinoDoDia(antiga, { agora: hora('2026-12-10', '20:00') });
  assert.equal(s.gratis, false);
  assert.equal(s.feito, null); // a UI mostra "Treino feito" sem o XP
  assert.equal(s.sequencia, 4);
  assert.deepEqual(s.meta, { dias: 7, faltam: 3, bonus: 30 });
  assert.equal(T.popupTreinoPendente(antiga, hora('2026-12-10', '20:00')), false);
  assert.equal(T.popupTreinoPendente(antiga, hora('2026-12-11', '07:00')), true);
  // perfil novo (sem conta) também funciona
  assert.equal(T.popupTreinoPendente(perfilNovo(), hora('2026-12-11', '07:00')), true);
  assert.equal(T.treinoDoDia(perfilNovo(), { agora: hora('2026-12-11', '07:00') }).sequencia, 0);
});

test('pop-up: uma vez por dia local, volta no dia seguinte, e não aparece com o grátis feito', () => {
  let p = perfilNovo();
  const manha = hora('2026-12-10', '08:00');
  assert.equal(T.popupTreinoPendente(p, manha), true);
  p = T.marcarPopupTreino(p, manha);
  assert.equal(p.popupTreinoEm, '2026-12-10');
  assert.equal(T.popupTreinoPendente(p, hora('2026-12-10', '23:59')), false);
  assert.equal(T.popupTreinoPendente(p, hora('2026-12-11', '00:00')), true);
  // fez o treino sem o pop-up (pelo painel): no mesmo dia não aparece
  const r = T.executarTreino(perfilNovo(), { agora: manha });
  assert.equal(T.popupTreinoPendente(r.perfil, hora('2026-12-10', '12:00')), false);
  // o campo novo é pequeno e sobrevive a salvar e ler
  assert.equal(lerPerfil(JSON.stringify(p)).popupTreinoEm, '2026-12-10');
});

test('metas da sequência e dia seguinte', () => {
  assert.deepEqual(T.proximaMetaSequencia(0), { dias: 3, faltam: 3, bonus: 10 });
  assert.deepEqual(T.proximaMetaSequencia(13), { dias: 14, faltam: 1, bonus: 60 });
  assert.equal(T.proximaMetaSequencia(30), null);
  assert.equal(T.diaSeguinte('2026-12-31'), '2027-01-01');
  assert.equal(T.diaSeguinte('2028-02-28'), '2028-02-29');
  for (const tipo of ['leve', 'forte', 'longo', 'regen']) assert.ok(T.INTENSIDADE[tipo]);
});

test('regras do treino não mudaram: XP, preço, bônus e um grátis por dia', () => {
  assert.equal(T.PRECO_TREINO, 90);
  assert.deepEqual(T.BONUS_SEQUENCIA, { 3: 10, 7: 30, 14: 60, 30: 150 });
  assert.equal(T.xpTreino(0), 60);
  const r = T.executarTreino(perfilNovo(), { agora: hora('2026-12-10', '08:00') });
  assert.equal(T.executarTreino(r.perfil, { agora: hora('2026-12-10', '09:00') }).erro, 'O treino grátis de hoje já foi feito');
  assert.ok(!T.executarTreino(r.perfil, { agora: hora('2026-12-11', '00:00') }).erro);
});
