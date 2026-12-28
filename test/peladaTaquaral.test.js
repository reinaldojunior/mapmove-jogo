// Pelada do campo grande do Taquaral: dez minutos de jogo sem travar, sem sumir gente nem bola.
import { test } from 'node:test'; import assert from 'node:assert/strict'; import { criarPelada } from '../taquaral/pelada.js';
test('pelada: joga dez minutos com gols, sem bola parada nem jogador perdido', () => {
  for (const semente of [1, 11, 77]) for (const porTime of [4, 5, 6]) { const p = criarPelada({ semente, porTime }); assert.equal(p.gente.length, porTime * 2); let gols = 0, parada = 0, pior = 0, u = 0, v = 0;
    for (let t = 0; t < 600; t += 1 / 30) { if (p.anda(1 / 30) === 'gol') gols++; for (const q of p.gente) { assert.ok(Math.abs(q.u) < 38 && Math.abs(q.v) < 25, `jogador em ${q.u},${q.v}`); assert.ok(q.vel < 8); } assert.ok(Number.isFinite(p.bola.u + p.bola.v + p.bola.y) && p.bola.y >= 0 && Math.abs(p.bola.u) < 42); parada = Math.hypot(p.bola.u - u, p.bola.v - v) < 0.002 ? parada + 1 / 30 : 0; pior = Math.max(pior, parada); u = p.bola.u; v = p.bola.v; }
    assert.ok(gols > 2 && gols < 40, `gols ${gols}`); assert.equal(p.placar[0] + p.placar[1], gols); assert.ok(pior < 7, `parada ${pior}`); }
});
test('pelada: o corredor chuta a bola para onde corre, e de longe não', () => { const p = criarPelada(); p.bola.u = 5; p.bola.v = 3; assert.equal(p.toca(9, 9, 1, 0, 3), false); assert.equal(p.toca(4.7, 3, 1, 0, 3), true); assert.ok(p.bola.vu > 5 && Math.abs(p.bola.vv) < 1e-6); assert.equal(p.toca(4.7, 3, 1, 0, 0.1), false); });
