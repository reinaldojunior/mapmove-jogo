import test from 'node:test';
import assert from 'node:assert/strict';
import * as S from '../ecologico/ciaei-sala.js';
import * as P from '../ecologico/ciaei-programa.js';
import { PORTA } from '../ecologico/ciaei-lugares.js';

const passo = 0.25, chave = (x, z) => `${Math.round(x / passo)},${Math.round(z / passo)}`;
/** tudo o que se alcança andando a partir da entrada, de 25 em 25 cm */
const alcancado = (() => { const visto = new Set(), fila = [[S.CHEGADA.x, S.CHEGADA.z]]; visto.add(chave(...fila[0])); while (fila.length) { const [x, z] = fila.pop(); for (const [u, v] of [[passo, 0], [-passo, 0], [0, passo], [0, -passo]]) { const a = x + u, b = z + v, k = chave(a, b); if (visto.has(k) || !S.pode(a, b)) continue; visto.add(k); fila.push([a, b]); } } return visto; })();
const chega = (x, z, folga = 0.5) => { for (let u = -folga; u <= folga; u += passo) for (let v = -folga; v <= folga; v += passo) if (alcancado.has(chave(x + u, z + v))) return true; return false; };

test('CIAEI: quem entra chega ao saguão, à sala, às duas escadas e à frente do palco', () => {
  assert.ok(S.pode(S.CHEGADA.x, S.CHEGADA.z)); for (const s of [-1, 1]) { assert.ok(chega(s * S.PORTA_X, 23), 'porta ' + s); assert.ok(chega(s * S.PORTA_X, 16.4), 'dentro ' + s); for (const i of [0, 7, 14]) assert.ok(chega(...S.dePolar(S.raio(i), s * S.ESCADA)), `escada ${s} fila ${i}`); } assert.ok(chega(0, 4));
});

test('CIAEI: devagar também se passa: nenhuma linha fina fechada no caminho da porta até a escada', () => {
  for (const s of [-1, 1]) { const x = s * S.PORTA_X; for (let z = 23; z > 16.4; z -= 0.01) assert.ok(S.pode(x, z), `porta ${s}, z ${z.toFixed(2)}`); for (let r = S.raio(14) + 0.9; r > S.R0 - 0.9; r -= 0.01) assert.ok(S.pode(...S.dePolar(r, s * S.ESCADA)), `escada ${s}, raio ${r.toFixed(2)}`); }
});

test('CIAEI: o chão da sala só muda em degrau que dá para subir, e ninguém anda por cima das poltronas nem do palco', () => {
  let maior = 0; for (const k of alcancado) { const [a, b] = k.split(',').map((v) => v * passo); for (const [u, v] of [[passo, 0], [0, passo]]) if (alcancado.has(chave(a + u, b + v))) maior = Math.max(maior, Math.abs(S.chao(a + u, b + v) - S.chao(a, b))); } assert.ok(maior < 0.5, 'degrau de ' + maior.toFixed(2));
  for (const p of S.POLTRONAS.filter((p) => p.bloco < 3 && !p.ponta)) assert.ok(!S.pode(p.x, p.z), `poltrona em ${p.x.toFixed(1)}, ${p.z.toFixed(1)}`); assert.ok(!S.pode(0, -3)); assert.ok(!S.pode(40, 0));
});

test('CIAEI: toda poltrona olha para o palco, fica dentro da sala e quem levanta cai em chão livre', () => {
  assert.ok(S.POLTRONAS.length > 800 && S.POLTRONAS.length < 1100); S.POLTRONAS.forEach((p, i) => { assert.ok(Math.abs(p.x) < S.parede(p.z), 'dentro da parede'); const a = S.olhar(p), d = Math.hypot(p.x, p.z + 3); assert.ok((Math.sin(a) * -p.x - Math.cos(a) * -(p.z + 3)) / d > 0.8, 'olha para o palco'); if (p.bloco < 3) { const o = S.saidaDa(i); assert.ok(S.pode(o.x, o.z), 'saída da ' + i); } });
});

test('CIAEI: as setas trocam de lugar sem cair em cima de ninguém', () => {
  const ocupada = (i) => i % 3 === 0, de = S.POLTRONAS.findIndex((p, i) => p.bloco === 1 && p.fila === 6 && !ocupada(i)); for (const [l, f] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const i = S.vizinha(de, l, f, ocupada); if (i >= 0) { assert.ok(!ocupada(i)); assert.notEqual(i, de); } } assert.ok([[1, 0], [-1, 0]].some(([l, f]) => S.vizinha(de, l, f, ocupada) >= 0));
});

test('CIAEI: três sinais, cortina, três obras com palmas, e outra sessão com outras obras', () => {
  const Z = P.criarPrograma(), L = []; let t = 0, escuro = true; for (; t < 400 && !L.includes('fim'); t += 1 / 30) { const e = P.segue(Z, 1 / 30, { sentado: true }); L.push(...e); if (Z.fase === 'toca' && Z.t > 2) escuro &&= Z.luz < 0.05 && Z.cortina > 0.95; assert.ok([Z.luz, Z.palco, Z.cortina, Z.palmas].every((v) => v >= 0 && v <= 1)); }
  assert.deepEqual(L, ['sinal', 'sinal', 'sinal', 'abre', 'obra', 'palmas', 'obra', 'palmas', 'obra', 'palmas', 'fecha', 'fim']); assert.ok(escuro, 'plateia escura e cortina aberta durante a música'); assert.equal(Z.fase, 'espera'); assert.equal(Z.vez, 1); assert.notEqual(Z.obra, P.ORDEM[0]);
});

test('CIAEI: o terceiro sinal espera quem ainda está no saguão, mas não para sempre', () => {
  const Z = P.criarPrograma(); let t = 0; const ate = (s, naSala) => { for (const fim = t + s; t < fim; t += 1 / 30) P.segue(Z, 1 / 30, { naSala }); }; ate(50, false); assert.equal(Z.fase, 'espera'); assert.equal(Z.sinal, 2); const A = structuredClone(Z); P.segue(A, 1 / 30, { naSala: true }); P.segue(A, 1 / 30, { naSala: true }); assert.equal(A.sinal, 3, 'entrou na sala: toca logo'); ate(70, false); assert.notEqual(Z.fase, 'espera');
});

test('CIAEI: "Próxima música" começa a sessão ou passa adiante', () => {
  const Z = P.criarPrograma(); assert.equal(P.adianta(Z), 'abre'); for (let i = 0; i < 300; i++) P.segue(Z, 1 / 30, {}); assert.equal(Z.fase, 'toca'); assert.equal(P.adianta(Z), 'palmas'); assert.ok(P.segue(Z, 1 / 30, {}).includes('palmas'));
});

test('CIAEI: a saída do teatro dá na porta da rua', () => { const m = [(PORTA.a[0] + PORTA.b[0]) / 2, (PORTA.a[1] + PORTA.b[1]) / 2]; assert.ok(Math.hypot(PORTA.fora[0] - m[0], PORTA.fora[1] - m[1]) < 5); });
