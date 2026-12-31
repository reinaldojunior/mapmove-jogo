// Manobras das duas pistas de skate: jeitos de pular, parede e vãos com nome. Cada uma tem de sair jogando, nas duas.
import { test } from 'node:test'; import assert from 'node:assert/strict';
import * as E from '../ecologico/skatista.js'; import * as T from '../taquaral/skatista.js';

const PI = Math.PI, semente = (s = 7) => () => (s = (s * 16807) % 2147483647) / 2147483647, PISTAS = [['Indaiatuba', E, { u: 60, v: 31.5, a: -PI / 2, s: 6 }], ['Campinas', T, { u: 15.6, v: 34, a: 0, s: 6 }]];
const novo = (M, o) => { const k = M.criarSkatista({ tempo: 0, sorte: semente() }); Object.assign(k.S, o); k.S.y = o.y ?? M.relevo(o.u, o.v)[0]; return k; };
const roda = (k, t, c) => { const nomes = new Set(); for (let i = 0; i < t * 60; i++) k.anda(1 / 60, c(i / 60, k.S)).combo.forEach((n) => nomes.add(n)); return nomes; };
const eq0 = (S) => Math.max(-1, Math.min(1, -(S.eq * 3 + S.eqv * 0.9)));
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

test('segurar Desliza na boca das rampas não prende ninguém: sai da ponta, e a mesma manobra no mesmo lugar conta uma vez só', () => {
  for (const [onde, M] of PISTAS) { let n = 0; for (const t of M.TRILHOS.filter((q) => q.tipo === 'lip')) for (const sen of [1, -1]) { const [a, b] = t.p, du = (b[0] - a[0]) / t.L * sen, dv = (b[2] - a[2]) / t.L * sen; if (t.L < 1.2) continue; const k = novo(M, { u: (a[0] + b[0]) / 2, v: (a[2] + b[2]) / 2, y: a[1] + 0.2, a: Math.atan2(du, -dv), s: 3 }); Object.assign(k.S, { modo: 'ar', vu: du * 3, vv: dv * 3, vy: -0.5, tAr: 0.2 });
    let parado = 0, pior = 0, mult = 0; const N = roda(k, 14, (_, S) => { const q = S.combo.filter((c, i) => S.combo.indexOf(c) !== i && c === '50-50').length; mult = Math.max(mult, q); const perto = Math.min(...[a, b].map((e) => Math.hypot(S.u - e[0], S.v - e[2]))) < 0.4 && S.modo !== 'queda'; parado = perto ? parado + 1 / 60 : 0; pior = Math.max(pior, parado); return { x: S.grind || S.para ? eq0(S) : 0, y: 0, grind: true }; }); if (N.has('50-50')) n++; assert.ok(mult <= 1 && pior < 7, `${onde} ${JSON.stringify(t.p[0])}: ${mult} repetidas, ${pior.toFixed(1)} s na ponta`); assert.ok(k.S.mult <= 50); } assert.ok(n >= 2, `${onde}: ${n}`); }
});

// ─── powerslide, manobras paradas e metas escondidas ───
const eq = (S) => Math.max(-1, Math.min(1, -(S.eq * 3 + S.eqv * 0.9)));
test('powerslide: Desliza virando freia de lado até parar, sem cair; soltou, volta a andar reto', () => {
  for (const [onde, M, o] of PISTAS) for (const l of [1, -1]) { const k = novo(M, o); let torto = 0, menor = 9; const N = roda(k, 1.7, (t, S) => { if (S.slide) { torto = Math.max(torto, S.desvio * l); menor = Math.min(menor, S.s); } return { x: entre(t, 0.1, 0.35) ? l : 0, y: 0, grind: entre(t, 0.1, 1.5) }; }); assert.ok(N.has('Powerslide'), onde); assert.ok(torto > 1.3 && menor < 0.6, `${torto} ${menor}`); assert.equal(k.S.caiu || 0, 0);
    roda(k, 1, () => ({ x: 0, y: 0 })); assert.ok(Math.abs(k.S.desvio) < 0.05 && k.S.s > 2); const r = novo(M, o); assert.ok(!roda(r, 1, (t) => ({ x: 0, y: 0, grind: t > 0.1 })).has('Powerslide'), 'sem virar não derrapa'); const p = novo(M, o); assert.ok(!roda(p, 0.5, (t) => ({ x: 1, y: 0, grind: true, ollie: true })).has('Powerslide'), 'com o pulo apertado não derrapa'); }
});
test('manobras paradas: Primo, Casper e Pogo num combo só, sem sair do lugar; sem equilíbrio cai; repetir não multiplica', () => {
  for (const [onde, M, o] of PISTAS) { const c = (t, S, x) => ({ x, y: t < 0.3 ? -1 : 0, grab: entre(t, 0.1, 0.2), flip: [1, 2, 3, 4, 5].some((q) => entre(t, q, q + 0.1)), ollie: entre(t, 6, 6.3) });
    const k = novo(M, { ...o, s: 0 }); let mult = 0, longe = 0; const N = roda(k, 7, (t, S) => { if (S.solo) { mult = Math.max(mult, S.mult); longe = Math.max(longe, Math.hypot(S.u - o.u, S.v - o.v)); } return c(t, S, S.solo ? eq(S) : 0); }); for (const n of ['Primo', 'Casper', 'Pogo']) assert.ok(N.has(n), onde + n); assert.equal(mult, 3); assert.ok(longe < 0.3); assert.ok(k.S.achou.trio); assert.equal(k.S.caiu || 0, 0);
    const r = novo(M, { ...o, s: 0 }); roda(r, 8, (t, S) => ({ x: S.solo ? 1 : 0, y: t < 0.3 ? -1 : 0, grab: entre(t, 0.1, 0.2) })); assert.ok(r.S.caiu >= 1, 'sem equilibrar cai'); assert.equal(r.S.solo, null); }
});
test('metas escondidas: chaves e nomes só delas, cada uma vale uma vez por volta e todas dão para achar jogando', () => {
  for (const [, M] of PISTAS) { assert.equal(M.ESCONDIDAS.length, 6); assert.equal(new Set(M.ESCONDIDAS.map((e) => e.k)).size, 6); for (const e of M.ESCONDIDAS) assert.ok(e.nome && e.dica && !M.METAS.some(([k]) => k === 'x_' + e.k)); }
  const acha = (M, qual, L) => { let foi = 0, n = 0; for (const [o, c, t = 3] of L) { const k = novo(M, o); roda(k, t, c); n++; if (k.S.achou[qual]) { foi++; assert.ok(k.S.metas['x_' + qual]); } } assert.ok(foi / n > 0.05, `${qual}: ${foi} de ${n}`); };
  acha(E, 'flor', E.FLORES.map(([u, v]) => [{ u: u + 3, v, a: -PI / 2, s: 6 }, (t) => ({ x: +entre(t, 0.1, 0.3), y: 0, grind: entre(t, 0.1, 1) })]));
  acha(E, 'capi', [9, 10, 11].map((s) => [{ u: 10, v: 18, a: -PI / 2, s }, (t, S) => ({ x: S.para ? eq(S) : 0, y: S.modo === 'chao' && S.y < 3 ? 0 : 1, grind: S.y > 3.4 || S.modo === 'para' }), 3]));
  const L = []; for (const s of V) for (const p of [0.05, 0.25, 0.45]) for (const v of [34.7, 35.2, 35.8]) for (const d of [1, -1]) L.push([{ u: d > 0 ? 47 : 58, v, a: d * PI / 2, s }, (t) => ({ x: 0, y: 0, ollie: t < p })]); acha(E, 'telha', L);
  const H = [], X = [], Q = []; for (const s of V) { for (const p of [0.05, 0.2, 0.4]) for (const v of [16, 24]) H.push([{ u: 16.7, v, a: v < 20 ? PI : 0, s }, (t) => ({ x: 0, y: 0, ollie: t < p })]); for (const w of [0.3, 0.5, 0.7, 0.9]) for (const d of [1, -1]) X.push([{ u: 10, v: d > 0 ? 20.5 : 31.5, a: d > 0 ? PI : 0, s }, (t) => ({ x: t > w ? 1 : 0, y: 0, grind: t > w })]); for (const b of [-0.5, -0.2, 0.2, 0.5]) for (const u of [16.2, 17.9]) Q.push([{ u, v: 34, a: PI + b, s }, (t) => ({ x: 0, y: 0, ollie: t < 0.4 })]); } acha(T, 'hid', H); acha(T, 'mesa', X); acha(T, 'placa', Q);
  // as que juntam lugares, na mesma volta: vai de um para o outro com o botão "Ir" (Indaiatuba) ou andando (aqui, recolocado)
  const emVolta = (M, passos) => { const k = novo(M, passos[0][0]); for (const [o, t, c] of passos) { k.vaiPara?.(o); Object.assign(k.S, o, { modo: 'chao', y: M.relevo(o.u, o.v)[0] }); roda(k, t, c); } return k.S; }, para = (t, S) => ({ x: S.para ? eq(S) : 0, y: 0, grind: true }), livre = (t) => ({ x: 0, y: 0, ollie: t < 0.2 });
  const b = emVolta(E, [[{ u: 32, v: 23.2, a: PI / 2, s: 0 }, 0.1, livre], [{ u: 24, v: 22, a: PI / 2, s: 7 }, 2, para], [{ u: 26, v: 22, a: -PI / 2, s: 7 }, 2, para], [{ u: 34, v: 21.6, a: PI, s: 6 }, 2, para]]); assert.ok(b.achou.bocas, 'três beiradas'); assert.ok(b.pontos >= 1000);
  const g = emVolta(E, [[{ u: 60, v: 31.5, a: -PI / 2, s: 6 }, 1.5, livre], [{ u: 10, v: 18, a: PI / 2, s: 10.5 }, 2.6, () => ({ x: 0, y: 0 })], [{ u: 24, v: 22, a: PI / 2, s: 8 }, 2, () => ({ x: 0, y: 0 })], [{ u: 34, v: 21.6, a: PI, s: 7 }, 2, () => ({ x: 0, y: 0 })]]); assert.ok(g.achou.lugares, 'a pista inteira; quedas ' + (g.caiu || 0));
  const parede = (o) => [o, 1.6, (t, S) => ({ x: 0, y: 0, ollie: t < 0.2, grind: S.modo === 'ar' })]; assert.ok(emVolta(T, [parede({ u: 17.2, v: 11, a: -0.35, s: 6 }), parede({ u: 4.5, v: 11, a: 0.35, s: 6 })]).achou.lados, 'os dois lados');
  const cano = (u) => [{ u, v: 5, a: PI, s: 6 }, 2.2, (t, S) => ({ x: S.grind ? eq(S) : 0, y: 0, ollie: t < 0.2, grind: t > 0.2 })]; const c1 = emVolta(T, [cano(9.4)]); assert.ok(!c1.achou.corr); assert.ok(emVolta(T, [cano(9.4), cano(12.2)]).achou.corr, 'os dois corrimãos');
});
test('as flores da meta são as do desenho do piso', async () => {
  const { TEMAS } = await import('../ecologico/pintura.js'), P = []; const g = new Proxy({}, { get: (_, k) => (k === 'translate' ? (x, y) => P.push([x, y]) : () => ({ addColorStop() {} })), set: () => true }); let s = 3; const r = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
  const { LAJE } = await import('../ecologico/perfis.js'); TEMAS.grafite.pinta(g, LAJE.x1 - LAJE.x0, LAJE.z1 - LAJE.z0, r, 'piso'); assert.equal(P.length, 70); for (const [u, v] of E.FLORES) assert.ok(P.some(([x, y]) => Math.hypot(LAJE.x0 + x - u, LAJE.z0 + y - v) < 1e-6)); assert.ok(E.FLORES.length > 30);
});
