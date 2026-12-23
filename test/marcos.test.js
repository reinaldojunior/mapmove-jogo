// Pontos turísticos da Corrida da Virada feitos por código (src/cidade/marcos.js). Documento: docs/graficos/marcos.md
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { MARCOS, ESQUINA, AVISOS, geometriaDoMarco, placasDosMarcos, criarMarcos, dentroDe } from '../src/cidade/marcos.js';
import { PistaReal } from '../src/pista.js';
import { JANELA } from '../src/percursoAjustado.js';
import { LIMITE_CALCADA } from '../src/regras.js';

const percurso = Object.values(JSON.parse(fs.readFileSync('public/percursos/corrida-da-virada-sp.json')).distancias)[0].percurso;
const pista = new PistaReal(percurso, { exagero: 0, janela: JANELA });
const geos = Object.fromEntries(MARCOS.map((q) => [q.id, geometriaDoMarco(q.faz)]));

test('os lugares da imagem oficial estão todos na lista (o Theatro Municipal é o modelo à parte)', () => {
  assert.deepEqual(MARCOS.map((q) => q.id).sort(), ['altino', 'copan', 'gazeta', 'masp', 'pacaembu', 'teatro']); assert.equal(ESQUINA.lugar.length, 2);
  for (const nome of [...MARCOS.map((q) => q.nome)]) assert.ok(!/renault|mercado livre|gazeta|santander/i.test(nome), nome);
});

test('cabem no orçamento: um desenho cada, até 15 mil triângulos, 35 mil somados, sem número inválido', () => {
  let soma = 0;
  for (const [id, g] of Object.entries(geos)) { const n = g.index.count / 3; soma += n; assert.ok(n > 500 && n <= 15000, `${id}: ${n}`); assert.ok(g.attributes.position.array.every(Number.isFinite), id); g.computeBoundingBox(); }
  assert.ok(soma <= 35000, `${soma}`);
  const alto = (id) => geos[id].boundingBox.max.y; assert.ok(alto('copan') > 105 && alto('copan') < 130); assert.ok(alto('altino') > 140 && alto('altino') < 185); assert.ok(alto('masp') > 18 && alto('masp') < 32);
});

test('nenhuma parede entra na pista nem na calçada da prova', () => {
  for (const q of MARCOS) {
    const c = pista.paraLocal(...q.lugar), P = geos[q.id].attributes.position; let menor = 1e9;
    for (let i = 0; i < P.count; i++) { if (P.getY(i) > 6 || P.getY(i) < -1) continue; const x = c.x + P.getX(i), z = c.z + P.getZ(i), d = pista.pertoDe(x, z, 60).dist; if (d < menor) menor = d; }
    assert.ok(menor >= LIMITE_CALCADA, `${q.id}: parede a ${menor.toFixed(2)} m do eixo`);
  }
});

test('o nome aparece com o lugar à frente e já desenhado, e os nomes com marca do mapa saem', () => {
  const antiga = ['Mercado Livre Arena Pacaembu', 'Teatro Renault', 'Teatro Gazeta', 'Edifício Copan', 'Praça Charles Miller', 'Teatro Municipal de São Paulo'].map((nome, i) => ({ s: 1000 * (i + 1), lado: 1, tipo: 'ponto', nome }));
  const lista = placasDosMarcos([...antiga, { s: 50, lado: 1, tipo: 'rua', nome: 'Rua Copan' }], pista), nomes = lista.map((p) => p.nome);
  for (const n of ['Mercado Livre Arena Pacaembu', 'Teatro Renault', 'Teatro Gazeta']) assert.ok(!nomes.includes(n), n);
  for (const n of ['Praça Charles Miller', 'Teatro Municipal de São Paulo', 'Rua Copan', 'MASP', 'Edifício Copan', 'Edifício Altino Arantes', 'Estádio do Pacaembu', 'Teatro da Brigadeiro', 'Avenida Paulista, 900', 'Esquina da Ipiranga com a São João']) assert.ok(nomes.includes(n), n);
  assert.equal(nomes.filter((n) => n === 'Edifício Copan').length, 1); for (let i = 1; i < lista.length; i++) assert.ok(lista[i].s >= lista[i - 1].s);
  for (const a of AVISOS) for (const s of a.em) { const q = a.id === 'esquina' ? ESQUINA : MARCOS.find((k) => k.id === a.id), c = pista.paraLocal(...q.lugar), e = pista.em(s), dx = c.x - e.x, dz = c.z - e.z, f = dx * Math.sin(e.ang) - dz * Math.cos(e.ang); assert.ok(f > 0, `${a.id} em ${s} m fica para trás`); assert.ok(Math.hypot(dx, dz) < q.ver, `${a.id} em ${s} m ainda não aparece`); }
});

test('tiram do caminho só o que está no lugar deles, nunca a pista', () => {
  const m = criarMarcos({ pista, altura: () => 0 }); for (const q of m.itens) assert.ok(m.ocupa(q.x, q.z) || !dentroDe(q.x, q.z, q.zona), q.id);
  for (let s = 0; s <= pista.total; s += 5) { const e = pista.em(s); assert.ok(!m.ocupa(e.x, e.z), `pista em ${s} m`); }
});
