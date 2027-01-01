// Aviõezinhos da pista de aeromodelismo do Parque Ecológico: os quatro modelos no relevo e nas árvores de verdade do quarteirão.
import { test } from 'node:test'; import assert from 'node:assert/strict'; import { readFileSync } from 'node:fs';
import { ARGOLAS, ARGOLAS_PLANADOR, MODELOS, PILOTO, PISTA, RAIO, TERMICAS, TETO, afunda, criarTopo, criarVoo, daPista, naPista, passou, sustenta } from '../ecologico/voo.js';
import * as Q from '../ecologico/quarteirao-lugares.js'; import { lerAlturas } from '../ecologico/quarteirao-relevo.js';
const b = readFileSync(new URL('../public/ecologico/quarteirao.bin', import.meta.url)), { alto } = lerAlturas(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength)), TIPOS = Object.keys(MODELOS), dt = 1 / 30;
const mapa = criarTopo({ x0: 556, z0: -400, w: 640, h: 580 }); for (const [x, z, r, h] of Q.ARVORES_L) mapa.copa(x, z, r, alto(x, z), h); for (const [x, z, w, d, h, a] of Q.PREDIOS_E) for (let u = -w / 2; u <= w / 2; u += 0.5) for (let v = -d / 2; v <= d / 2; v += 0.5) mapa.copa(x + u * Math.cos(a) - v * Math.sin(a), z + u * Math.sin(a) + v * Math.cos(a), 0.6, alto(x, z), h);
const mundo = { base: (x, z) => Math.max(alto(x, z), Q.NIVEL_LAGOA), molhado: (x, z) => alto(x, z) < Q.NIVEL_LAGOA - 0.03, dentro: Q.noLimiteL, topo: mapa.topo, seguros: ARGOLAS };
const novo = (tipo, o = {}) => { const S = criarVoo({ ...mundo, ...o }); assert.ok(S.escolhe(tipo)); return S; };
const roda = (S, s, c, para) => { const E = []; for (let t = 0; t < s; t += dt) { const e = S.anda(dt, typeof c === 'function' ? c(S) : c); if (e) E.push(e); assert.ok(Number.isFinite(S.x + S.y + S.z + S.ang + S.rola + S.v), 'conta quebrada'); if (e && e === para) break; } return E; };
const noAr = (tipo, o) => { const S = novo(tipo, o); S.decola(); assert.ok(roda(S, 10, {}, 'decolou').includes('decolou'), tipo); roda(S, MODELOS[tipo].ajuda + 0.2, {}); assert.equal(S.fase, 'ar', tipo); return S; };
const rumo = (S, x, z) => { const d = Math.atan2(x - S.x, S.z - z) - S.ang; return Math.atan2(Math.sin(d), Math.cos(d)); }, campo = { base: () => 0, molhado: () => false, dentro: () => true, topo: () => -99 };

test('aviões: decolam da pista e sobem sem tocar em nada; parado não obedece', () => {
  for (const t of TIPOS) { const S = novo(t), [x, z] = [S.x, S.z]; roda(S, 1, { sobe: 1, vira: 1 }); assert.deepEqual([S.fase, S.x, S.z], ['chao', x, z]); const [s, l] = naPista(x, z); assert.ok(s > 30 && s < PISTA && Math.abs(l) < 0.01); S.decola(); while (S.fase === 'corre') S.anda(dt); assert.ok(naPista(S.x, S.z)[0] > 8, `${t} descola antes do fim da pista`); roda(S, 3, {}); assert.equal(S.fase, 'ar'); assert.ok(S.alt > 5, `${t} ${S.alt}`); }
});
test('aviões: só se troca parado na pista, e cada um tem nome, texto e notas', () => {
  const S = novo('bi'); assert.equal(S.tipo, 'bi'); assert.equal(S.escolhe('nada'), false); S.decola(); roda(S, 1, {}); assert.equal(S.escolhe('treino'), false); assert.equal(S.tipo, 'bi');
  assert.deepEqual(TIPOS, ['treino', 'esporte', 'bi', 'planador']); for (const m of Object.values(MODELOS)) { assert.ok(m.nome && m.sobre.length < 100); assert.deepEqual(Object.keys(m.notas), ['Velocidade', 'Curva', 'Subida', 'Facilidade']); for (const n of Object.values(m.notas)) assert.ok(n >= 1 && n <= 5); }
});
test('aviões: cada um voa do seu jeito', () => {
  const mede = (t) => { const S = novo(t, campo), [x0, z0] = [S.x, S.z]; S.decola(); while (S.fase === 'corre') S.anda(dt); const corrida = Math.hypot(S.x - x0, S.z - z0); roda(S, 9, {}); const v = S.v; let a = 1e9, z = -1e9; roda(S, 9, () => { a = Math.min(a, S.x); z = Math.max(z, S.x); return { vira: 1 }; }); roda(S, 3, {}); const y = S.y; roda(S, 1.5, { sobe: 1 }); return { corrida, v, curva: z - a, sobe: S.y - y }; }, M = Object.fromEntries(TIPOS.map((t) => [t, mede(t)]));
  assert.ok(M.esporte.v > M.treino.v * 1.3 && M.bi.v < M.treino.v * 0.85, JSON.stringify(M)); assert.ok(M.bi.curva < M.treino.curva * 0.75); assert.ok(M.esporte.sobe > M.treino.sobe * 1.4 && M.bi.sobe < M.treino.sobe); assert.ok(M.esporte.corrida > M.treino.corrida * 1.5 && M.bi.corrida < M.treino.corrida);
});
test('planador: sem motor perde altura, e ganha no ar quente', () => {
  const S = noAr('planador', campo), y = S.y; roda(S, 12, {}); assert.ok(S.y < y - 5 && S.y > y - 14, `${y} → ${S.y}`); // plana, não despenca
  const A = noAr('planador', campo); roda(A, 3, { sobe: -1 }); assert.ok(A.v > 14, 'mergulho dá velocidade'); roda(A, 8, { sobe: 1 }); assert.ok(A.v < 9.5, 'puxar demais tira velocidade'); assert.ok(afunda(20) > afunda(11) && afunda(11, 0.9) > afunda(11));
  for (const [x, z] of TERMICAS) { const T = noAr('planador', campo); Object.assign(T, { x: x + 12, z, y: 20, ang: 0 }); const h = T.y; roda(T, 25, (q) => ({ vira: Math.max(-1, Math.min(1, rumo(q, x + Math.sin(Math.atan2(q.x - x, q.z - z) + 0.85) * 12, z + Math.cos(Math.atan2(q.x - x, q.z - z) + 0.85) * 12) * 2)) })); assert.ok(T.y > h + 12, `ar quente ${x}: ${T.y - h}`); assert.ok(sustenta(x, z, 10) > 3 && sustenta(x + 60, z, 10) < 0.1 && sustenta(x, z, 57) === 0); }
});
test('aviões: respeitam o teto e quem não vira não sai do parque', () => { for (const t of TIPOS) { const S = noAr(t); let fora = 0, max = 0; for (let q = 0; q < 80; q += dt) { S.anda(dt, { sobe: S.alt < 25 ? 1 : 0 }); if (S.fase === 'caiu') break; if (!Q.noLimiteL(S.x, S.z)) fora++; max = Math.max(max, S.y); } assert.equal(fora, 0, `${t} saiu do parque`); const A = noAr(t, campo); roda(A, 40, { sobe: 1 }); assert.ok(A.y <= TETO + 2, `${t} teto ${A.y}`); } });
test('aviões: bater na árvore derruba, água molha, e recomeçar volta para a pista', () => {
  for (const t of ['treino', 'esporte', 'bi']) { const S = noAr(t, { ...campo, topo: (x, z) => (z < -120 ? 40 : -99) }); assert.ok(roda(S, 20, {}, 'bateu').includes('bateu'), t); assert.equal(S.motivo, 'copa'); roda(S, 8, { sobe: 1 }); assert.equal(S.fase, 'caiu'); assert.ok(S.alt < 0.05); S.reinicia(); assert.equal(S.fase, 'chao'); assert.equal(S.motivo, null); assert.equal(S.tipo, t); }
  const A = noAr('treino', { ...campo, molhado: () => true }); assert.ok(roda(A, 25, { sobe: -1 }, 'bateu').includes('bateu')); assert.equal(A.motivo, 'agua');
});
test('aviões: pouso na mão em chão firme', () => { for (const t of TIPOS) { const S = noAr(t, campo); assert.ok(roda(S, 40, { sobe: -1 }, 'pousou').includes('pousou'), t); roda(S, 9, {}); assert.equal(S.fase, 'parado', t); assert.equal(S.v, 0); } });
test('aviões: o botão Pousar leva de volta à pista de qualquer lugar, sem encostar em árvore ou telhado', () => {
  let s = 5; const R = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (const t of TIPOS) for (let k = 0; k < 5; k++) { const S = noAr(t); Object.assign(S, { x: ARGOLAS[k * 2][0], z: ARGOLAS[k * 2][1], y: ARGOLAS[k * 2][2] + 14, ang: R() * 6.28 }); S.pousa(); let raspa = 0; const E = []; for (let q = 0; q < 130; q += dt) { const e = S.anda(dt, {}); if (e) E.push(e); if (S.fase === 'pouso' && S.y < mapa.topo(S.x, S.z) - 1) raspa++; if (e === 'pronto') break; } assert.deepEqual(E, ['pousou', 'pronto'], `${t} ${k}: ${E} ${S.fase}`); assert.ok(raspa < 6, `${t} ${k} raspou ${raspa}`); assert.equal(S.fase, 'chao'); }
});
test('argolas: no parque, acima do chão e das copas, e as voltas dão para completar', () => {
  for (const L of [ARGOLAS, ARGOLAS_PLANADOR]) for (const [x, z, y] of L) { assert.ok(Q.noLimiteL(x, z), `${x},${z}`); let h = mundo.base(x, z); for (let i = -4; i <= 4; i++) for (let j = -4; j <= 4; j++) h = Math.max(h, mapa.topo(x + i, z + j)); assert.ok(y - RAIO > h + 0.3, `argola ${x},${z}: ${y} e ${h.toFixed(1)}`); }
  for (const t of ['treino', 'esporte', 'bi']) { const S = noAr(t); let n = 0; for (let q = 0; q < 200 && n < ARGOLAS.length; q += dt) { const [x, z, y] = ARGOLAS[n], a = { x: S.x, y: S.y, z: S.z }; S.anda(dt, { vira: Math.max(-1, Math.min(1, rumo(S, x, z) * 2.5)), sobe: Math.max(-1, Math.min(1, (y - S.y) * 0.5)) }); assert.notEqual(S.fase, 'caiu', `${t} caiu indo para a argola ${n + 1}`); if (passou(a, S, ARGOLAS[n])) n++; } assert.equal(n, ARGOLAS.length, `${t} passou em ${n}`); }
  const [x, z, y] = ARGOLAS[0]; assert.ok(passou({ x: x - 5, y, z }, { x: x + 5, y, z }, ARGOLAS[0])); assert.ok(!passou({ x: x - 5, y: y + 9, z }, { x: x + 5, y: y + 9, z }, ARGOLAS[0]));
});
test('pista: quem pilota fica na grama, ao lado', () => { const [s, l] = naPista(...PILOTO); assert.ok(s > 0 && s < PISTA && Math.abs(l) > 4 && Math.abs(l) < 9); const [a, b2] = naPista(...daPista(20, 3)); assert.ok(Math.abs(a - 20) + Math.abs(b2 - 3) < 1e-9); });
