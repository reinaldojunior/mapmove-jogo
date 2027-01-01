// Parque da Criança: labirinto com saída, patamares, piscina rasa, toboágua que só desce, castelo com a passagem livre e nada de marca ou nome de terceiros.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import * as K from '../ecologico/crianca-lugares.js';
import * as P from '../ecologico/pedalinhos-lugares.js';
import { lerAlturasP } from '../ecologico/pedalinhos-relevo.js';
import { dentroDe } from '../ecologico/quarteirao-lugares.js';
import { giroDoBalde, CICLO } from '../ecologico/crianca-agua.js';
import { BALDE, BENGALAS, BOLAS, BRINQUEDOS, COGUMELOS, PELICANOS, SAPOS } from '../ecologico/crianca-bichos.js';

const b = readFileSync('public/ecologico/pedalinhos.bin'), { alto } = lerAlturasP(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength)), em = (u, v) => alto(...K.daCrianca(u, v));

test('o quadro do parque vai e volta', () => { for (const [u, v] of [[0, 0], [53, 63], [-40, 90]]) { const [a, c] = K.naCrianca(...K.daCrianca(u, v)); assert.ok(Math.abs(a - u) < 1e-9 && Math.abs(c - v) < 1e-9); } });

test('dá para ir de fora ao centro do labirinto, e ele não tem atalho pela cerca', () => {
  const L = K.LABIRINTO, p = 0.25, n = 130, id = (i, j) => j * n + i, W = (i) => (i - n / 2) * p, visto = new Uint8Array(n * n), fila = [[2, 2]]; visto[id(2, 2)] = 1; let passos = 0, chegou = null;
  while (fila.length && !chegou) { const nova = []; for (const [i, j] of fila) for (const [a, c] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const x = i + a, y = j + c; if (x < 0 || y < 0 || x >= n || y >= n || visto[id(x, y)] || K.naSebe(L.u + W(x), L.v + W(y))) continue; visto[id(x, y)] = 1; nova.push([x, y]); if (Math.hypot(W(x), W(y)) < 1.2) chegou = passos; } passos++; fila.splice(0, fila.length, ...nova); }
  assert.ok(chegou, 'o centro não tem saída'); assert.ok(chegou * p > 45, `caminho de só ${chegou * p} m`);
});

test('os patamares estão na altura certa e a piscina é rasa', () => {
  for (const [u, v] of [[27, 60], [0, 68], [53, 50.5]]) assert.ok(Math.abs(em(u, v) - K.ALTO) < 0.25, `${u},${v}: ${em(u, v)}`); for (const [u, v] of [[57, 20], [70, 16], [80, 10]]) assert.ok(Math.abs(em(u, v) - K.BAIXO) < 0.25, `${u},${v}: ${em(u, v)}`);
  for (let u = 1; u < 48; u += 3) for (let v = 1; v < 28; v += 3) { const f = K.fundoDaPiscina(u, v); assert.ok(f <= K.BAIXO && f >= K.BAIXO - 0.51); assert.ok(em(u, v) < f - 0.05, `o chão fura o fundo da piscina em ${u},${v}`); }
  for (let v = K.RAMPA.v0; v < K.RAMPA.v1 - 1; v++) assert.ok((K.naRampa(v + 1) - K.naRampa(v)) < 0.09, 'a passagem é ladeira, não degrau');
});

test('o toboágua só desce e termina na água', () => {
  const T = K.TOBOAGUA; for (let s = 1; s <= T.comp; s++) assert.ok(K.calha(s) > K.calha(s - 1), `sobe em ${s}`); assert.ok(K.calha(0) > T.nivel && K.calha(0) < T.nivel + 0.6); assert.ok(dentroDe(T.piscina, ...K.doToboagua(-1.5, 0))); assert.equal(T.cores.length, 4);
  for (let s = 4; s < T.comp - 2; s += 4) assert.ok(em(...K.doToboagua(s, 0)) < K.calha(s) - 0.15, `o barranco cobre a calha em ${s}`);
});

test('bichos dentro da piscina, brinquedos no piso xadrez, e ninguém em cima de ninguém', () => {
  const A = [...COGUMELOS.map((q) => [...q.slice(0, 2), 1.6]), ...SAPOS.map((q) => [...q.slice(0, 2), 1.8]), ...PELICANOS.map((q) => [...q.slice(0, 2), 2]), [...BALDE, 1.5], ...BENGALAS.map((q) => [...q.slice(0, 2), 0.3]), ...BOLAS.map((q) => [...q.slice(0, 2), 0.65])]; for (const [u, v] of A) assert.ok(dentroDe(K.PISCINA, u, v), `${u},${v}`);
  for (const [n, u, v] of BRINQUEDOS) assert.ok(dentroDe(K.XADREZ, u, v), n); for (const L of [A, BRINQUEDOS.map(([, u, v, , r]) => [u, v, Math.max(0.6, r)])]) L.forEach(([u, v, r], i) => L.slice(i + 1).forEach(([a, c, q]) => assert.ok(Math.hypot(u - a, v - c) > (r + q) * 0.9, `${u},${v} e ${a},${c}`)));
});

test('o balde enche, vira uma vez por ciclo e volta', () => { let virou = 0, antes = 0; for (let t = 0; t < CICLO; t += 0.02) { const [g] = giroDoBalde(t); if (g > 2 && antes <= 2) virou++; antes = g; } assert.equal(virou, 1); assert.ok(Math.abs(giroDoBalde(0.5)[0]) < 0.05); });

test('árvores do Parque da Criança fora dos pisos, dos prédios e das calhas', () => {
  for (const [x, z] of P.ARVORES_K) { const [u, v] = K.naCrianca(x, z); for (const [n, R] of Object.entries({ xadrez: K.XADREZ, lanchonete: K.LANCHONETE, sanitarios: K.SANITARIOS, B: K.CASA_B, C: K.CASA_C, piscina: K.PISCINA, frente: K.FRENTE, patio: K.PATIO })) assert.ok(!dentroDe(R, u, v), `${n}: ${u.toFixed(1)},${v.toFixed(1)}`); const [s, d] = K.noToboagua(u, v); assert.ok(!(s > -1 && s < 74 && Math.abs(d) < 5), `calha: ${s},${d}`); assert.ok(Math.hypot(u - K.LABIRINTO.u, v - K.LABIRINTO.v) > 13.6); }
});

test('sem marca, número de porta ou personagem de outros donos', () => { for (const f of ['lugares', 'chao', 'pecas', 'bichos', 'agua']) { const t = readFileSync(`ecologico/crianca-${f}.js`, 'utf8'); assert.doesNotMatch(t, /3379|petra|lilo|stitch|disney|prefeitura de|pensando em/i, f); } });
