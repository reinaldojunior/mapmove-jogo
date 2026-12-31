import test from 'node:test';
import assert from 'node:assert/strict';
import * as D from '../src/desafioDia.js';

// Dezembro 2026 começa numa terça. Dez 7=segunda(1), 8=terça(2), 9=quarta(3), 13=domingo(0).
const SEGUNDA_07_12_2026 = new Date('2026-12-07T12:00:00Z').getTime();
const TERCA_08_12_2026   = new Date('2026-12-08T12:00:00Z').getTime();
const QUARTA_09_12_2026  = new Date('2026-12-09T12:00:00Z').getTime();
const DOMINGO_13_12_2026 = new Date('2026-12-13T12:00:00Z').getTime();

const provasFixture = [
  { slug: 'prova-a', distancias: ['5K', '10K', '21K'] },
  { slug: 'prova-b', distancias: ['5K', '10K'] },
  { slug: 'prova-c', distancias: ['10K', '21K'] },
];

test('sementeHoje: retorna número baseado na data UTC', () => {
  const s = D.sementeHoje(QUARTA_09_12_2026);
  assert.equal(s, 20261209);
  // dias diferentes → sementes diferentes
  assert.notEqual(D.sementeHoje(SEGUNDA_07_12_2026), D.sementeHoje(DOMINGO_13_12_2026));
});

test('desafioDeHoje: determinístico para a mesma data', () => {
  const d1 = D.desafioDeHoje(provasFixture, QUARTA_09_12_2026);
  const d2 = D.desafioDeHoje(provasFixture, QUARTA_09_12_2026);
  assert.equal(d1.prova.slug, d2.prova.slug);
  assert.equal(d1.distancia, d2.distancia);
});

test('desafioDeHoje: distância varia por dia da semana', () => {
  const seg = D.desafioDeHoje(provasFixture, SEGUNDA_07_12_2026);
  assert.equal(seg.distancia, '5K');

  const ter = D.desafioDeHoje(provasFixture, TERCA_08_12_2026);
  assert.equal(ter.distancia, '10K');

  const dom = D.desafioDeHoje(provasFixture, DOMINGO_13_12_2026);
  assert.equal(dom.distancia, '21K');
});

test('participouHoje / registrarParticipacao', () => {
  const p0 = {};
  assert.equal(D.participouHoje(p0, QUARTA_09_12_2026), false);
  const p1 = D.registrarParticipacao(p0, QUARTA_09_12_2026);
  assert.equal(D.participouHoje(p1, QUARTA_09_12_2026), true);
  // outro dia: ainda não participou
  assert.equal(D.participouHoje(p1, SEGUNDA_07_12_2026), false);
});

const climasFixture = [
  { id: 'sol',    peso: 3, temp: 24, umidade: 55, chuva: 0, vento: 2, nuvens: 0.35 },
  { id: 'chuva',  peso: 2, temp: 19, umidade: 95, chuva: 1, vento: 4, nuvens: 0.95 },
  { id: 'frio',   peso: 1, temp: 12, umidade: 60, chuva: 0, vento: 3, nuvens: 0.4  },
];

test('climaDeHoje: determinístico para a mesma data', () => {
  const c1 = D.climaDeHoje(climasFixture, QUARTA_09_12_2026);
  const c2 = D.climaDeHoje(climasFixture, QUARTA_09_12_2026);
  assert.equal(c1.id, c2.id);
  assert.equal(c1.temp, c2.temp);
  assert.ok(typeof c1.ventoDe === 'number');
});

test('climaDeHoje: dias diferentes produzem climas possivelmente diferentes', () => {
  const c1 = D.climaDeHoje(climasFixture, SEGUNDA_07_12_2026);
  const c2 = D.climaDeHoje(climasFixture, DOMINGO_13_12_2026);
  // sementes diferentes: ao menos uma propriedade muda (id, temp ou ventoDe)
  assert.ok(c1.id !== c2.id || c1.temp !== c2.temp || Math.abs(c1.ventoDe - c2.ventoDe) > 0.001);
});

test('climaDeHoje: resultado sempre é um dos climas do array', () => {
  const c = D.climaDeHoje(climasFixture, TERCA_08_12_2026);
  assert.ok(climasFixture.some((x) => x.id === c.id));
  // temp dentro de ±2 do base
  const base = climasFixture.find((x) => x.id === c.id).temp;
  assert.ok(Math.abs(c.temp - base) <= 2);
});

test('rotuloDia: retorna dia da semana em pt-BR', () => {
  const rot = D.rotuloDia(TERCA_08_12_2026);
  assert.ok(rot.includes('Terça'));
  assert.ok(rot.includes('8'));
});

test('desafioDeHoje: só pede distância que a prova tem, em todos os dias de um ano', () => {
  const provas = Object.keys(D.DISTANCIAS).map((slug) => ({ slug }));
  for (let d = 0; d < 366; d++) { const x = D.desafioDeHoje(provas, Date.UTC(2026, 11, 27 + d, 12)); assert.ok(D.DISTANCIAS[x.prova.slug].includes(x.distancia), `${x.prova.slug} ${x.distancia}`); }
  assert.equal(D.distanciaPossivel('circuito-de-corridas-pague-menos-3-etapa-campinas-2027-2027-04-18', '21K'), '10K');
  assert.equal(D.distanciaPossivel('corrida-em-interlagos', '10K'), '8K');
});

test('toda prova do sorteio tem as distâncias listadas', async () => {
  const { readFileSync } = await import('node:fs'); const main = readFileSync(new URL('../src/main.js', import.meta.url), 'utf8');
  const bloco = main.slice(main.indexOf('const PROVAS = ['), main.indexOf('const PROVAS_DO_DESAFIO')), partes = bloco.split(/\n  \{ slug: '/).slice(1);
  assert.ok(partes.length > 10); for (const p of partes) { const slug = p.slice(0, p.indexOf("'")); if (!p.includes('foraDoDesafio: true')) assert.ok(D.DISTANCIAS[slug], slug); }
});
