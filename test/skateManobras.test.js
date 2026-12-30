// Manobras das duas pistas de skate: jeitos de pular, parede e vãos com nome. Cada uma tem de sair jogando, nas duas.
import { test } from 'node:test'; import assert from 'node:assert/strict';
import * as E from '../ecologico/skatista.js'; import * as T from '../taquaral/skatista.js';

const PI = Math.PI, semente = (s = 7) => () => (s = (s * 16807) % 2147483647) / 2147483647, PISTAS = [['Indaiatuba', E, { u: 60, v: 31.5, a: -PI / 2, s: 6 }], ['Campinas', T, { u: 15.6, v: 34, a: 0, s: 6 }]];
const novo = (M, o) => { const k = M.criarSkatista({ tempo: 0, sorte: semente() }); Object.assign(k.S, o); k.S.y = o.y ?? M.relevo(o.u, o.v)[0]; return k; };
const roda = (k, t, c) => { const nomes = new Set(); for (let i = 0; i < t * 60; i++) k.anda(1 / 60, c(i / 60, k.S)).combo.forEach((n) => nomes.add(n)); return nomes; };
const entre = (t, a, b) => t > a && t < b;

test('jeitos de pular: o toque na alavanca escolhe, e quem já vinha com ela para a frente dá o pulo comum', () => {
  for (const [onde, M, o] of PISTAS) { const alto = {};
    for (const [n, y] of Object.entries({ Ollie: () => 0, 'No Comply': (t) => +entre(t, 0.25, 0.55), Boneless: (t) => +(entre(t, 0.1, 0.2) || entre(t, 0.3, 0.5)), Nollie: (t) => -entre(t, 0.25, 0.5) })) { const k = novo(M, o); alto[n] = 0; const N = roda(k, 2.5, (t, S) => { alto[n] = Math.max(alto[n], S.y); return { x: 0, y: y(t), ollie: t < 0.45 }; }); assert.ok(N.has(n) || (n === 'Ollie' && k.S.ganhou?.nomes.includes('Ollie')), `${onde}: ${n} → ${[...N]}`); assert.equal(k.S.caiu || 0, 0, n); }
    assert.ok(alto.Boneless > alto.Ollie + 0.3 && alto.Boneless < alto.Ollie + 0.7, JSON.stringify(alto)); const k = novo(M, o); for (let i = 0; i < 40; i++) k.anda(1 / 60, { x: 0, y: 1 }); assert.ok(!roda(k, 2, (t) => ({ x: 0, y: 1, ollie: t < 0.6 })).has('No Comply'), onde);
    const f = novo(M, o); assert.ok(roda(f, 2.5, (t, S) => ({ x: 0, y: -entre(t, 0.25, 0.5), ollie: t < 0.45, flip: S.modo === 'ar' && entre(S.tAr, 0.12, 0.2) })).has('Nollie Kickflip'), onde);
  }
});
test('parede: de lado anda, de frente bate o pé e volta; sai em pé e a prancha nunca entra nela', () => {
  for (const [M, o, nome, c] of [[E, { u: 14, v: 28.8, a: PI / 2 - 0.35, s: 6 }, 'Wallride', 0.2], [E, { u: 2.7, v: 28.9, a: 0, s: 5 }, 'Wallplant', 0.12], [T, { u: 17.2, v: 11, a: -0.35, s: 6 }, 'Wallride', 0.2], [T, { u: 18.6, v: 6.5, a: -PI / 2, s: 5 }, 'Wallplant', 0.1]]) {
    const k = novo(M, o); let t0 = 0; const N = roda(k, 2.2, (t, S) => { if (S.modo === 'parede') { t0 += 1 / 60; assert.ok(M.relevo(S.u, S.v)[0] <= S.y + 1e-6, 'dentro da parede'); assert.ok(M.relevo(S.u - S.parede.nu * 0.12, S.v - S.parede.nv * 0.12)[0] > S.y + 0.2, 'andando no ar'); } return { x: 0, y: 0, ollie: t < c, grind: S.modo === 'ar' && !t0 }; });
    assert.ok(N.has(nome), `${nome} ${JSON.stringify(o)}: ${[...N]}`); assert.ok(t0 > (nome === 'Wallride' ? 0.4 : 0.2) && t0 < 1.7, String(t0)); assert.equal(k.S.caiu || 0, 0, nome); assert.ok(k.S.metas.parede); }
  const k = novo(E, { u: 14, v: 28.8, a: PI / 2 - 0.35, s: 6 }); let alto = 0, foi = false; roda(k, 2, (t, S) => { if (S.modo === 'parede') foi = true; if (foi && S.modo === 'ar') alto = Math.max(alto, S.y); return { x: 0, y: 0, ollie: t < 0.2 || (S.modo === 'parede' && S.parede.t < 0.3), grind: S.modo === 'ar' && !foi }; }); assert.ok(alto > 1.4, 'pular da parede: ' + alto);
});
// largadas possíveis para cada vão: velocidade, quanto tempo segura o pulo e, nas curvas, quando toca para cima
function* tenta(o, vs, toca) { for (const s of vs) for (let p = 0.05; p < 1.05; p += 0.1) for (const w of toca ? [0.05, 0.2] : [0]) { let ar = 0; yield [{ ...o, s }, (t, S) => { if (S.modo === 'ar') ar += 1 / 60; return { x: 0, y: toca && entre(ar, w, w + 0.1) ? 1 : 0, ollie: t < p }; }]; } }
const V = [5, 6, 7, 8, 9], ROTAS = [[E, { 'Do half para o mini half': [{ u: 10, v: 18.5, a: PI / 2 }, [8, 9, 10], 1], 'Do mini half para a mini rampa': [{ u: 24, v: 22, a: PI / 2 }, V, 1], 'Da mini rampa para a cunha': [{ u: 34, v: 21.6, a: PI }, V, 1], 'Escada abaixo': [{ u: 52, v: 38.5, a: -PI / 2 }, V], 'De caixote em caixote': [{ u: 49, v: 28.7, a: PI / 2 }, V], 'Por cima do telhadinho': [{ u: 48, v: 26.2, a: PI / 2 }, V], 'Por cima do vão': null }],
  [T, { 'Escada abaixo': [{ u: 10.8, v: 4.8, a: PI }, V], 'Por cima da mesa': [{ u: 10, v: 20, a: PI }, V], 'Rampa lateral inteira': [{ u: 3, v: 11, a: PI }, V], 'De um caixote ao outro': [{ u: 5, v: 28.6, a: PI / 2 }, V] }]];
test('vãos: todos têm nome só deles e todos dão para fazer jogando', () => {
  for (const [M, R] of ROTAS) { assert.deepEqual(new Set(M.VAOS.map((v) => v.nome)), new Set(Object.keys(R)));
    for (const [nome, q] of Object.entries(R)) { let foi = 0, n = 0; const L = q ? tenta(...q) : (function* () { for (const s of [6, 7, 8]) for (const a of [0.2, 0.3, 0.4, 0.5, 0.6, 0.8]) for (const v of [38, 39, 40]) yield [{ u: 7.5, v, a: -PI / 2 - a, s }, () => ({ x: 0, y: 0 })]; })(); for (const [o, c] of L) { const k = novo(M, o); roda(k, 3, c); n++; if (k.S.vaos[nome]) foi++; } assert.ok(foi > 0, nome); assert.ok(foi / n > 0.03, `${nome}: ${foi} de ${n}`); } }
});
test('de uma rampa para a outra só com altura: o voo não atravessa deck nem grade', () => {
  for (const s of [7.6, 8, 8.5, 9, 9.5, 10]) for (const p of [0, 0.3, 0.6]) { const k = novo(E, { u: 10, v: 18.5, a: PI / 2, s }); let ant = null, tf = false; roda(k, 3, (t, S) => { if (S.transf) { tf = true; assert.ok(S.y > E.relevo(S.u, S.v)[0] - 0.06); if (ant && (ant[0] - 18) * (S.u - 18) <= 0 && ant[0] !== S.u) assert.ok(S.y > 5.45, 'grade do half: ' + S.y); ant = [S.u]; } return { x: 0, y: S.vert && entre(S.tAr, 0.05, 0.15) ? 1 : 0, ollie: t < p }; }); if (tf) assert.equal(k.S.caiu || 0, 0, `s ${s} p ${p}`); }
});
test('segurar Desliza na ponta de um trilho não repete a manobra', () => { for (const [M, o] of [[E, { u: 24.35, v: 31.9, a: -PI / 2, s: 5 }], [T, { u: 18.2, v: 31, a: 0, s: 5 }]]) { const k = novo(M, o); let mult = 0; roda(k, 4, (t, S) => { mult = Math.max(mult, S.combo.filter((n) => n === '50-50').length); return { x: S.grind ? Math.max(-1, Math.min(1, -(S.eq * 3 + S.eqv * 0.9))) : 0, y: 0, ollie: t < 0.12, grind: t > 0.1 }; }); assert.ok(mult >= 1 && mult <= 2, String(mult)); } });
