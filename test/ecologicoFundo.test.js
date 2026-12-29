import test from 'node:test';
import assert from 'node:assert/strict';
import { FUNDURA, TONA, VAGAO, VAO, altoDoFundo, daBeira, dentroDoVagao, doVagao, noVagao, passaNoFundo } from '../ecologico/fundo.js';
import { RUINA } from '../ecologico/ruina.js';
import { preso } from '../ecologico/nadar.js';

const anda = (de, ate, n = 200) => { for (let i = 0; i <= n; i++) { const k = i / n, p = doVagao(...de.map((v, j) => v + (ate[j] - v) * k)); if (!passaNoFundo(p.x, p.y, p.z)) return de.map((v, j) => +(v + (ate[j] - v) * k).toFixed(2)); } return true; };
test('vagão: no fundo do lago, perto da ruína, todo debaixo d’água e longe das margens', () => {
  assert.ok(Math.hypot(VAGAO.x - RUINA.x, VAGAO.z - RUINA.z) < 16); for (const x of [-1.5, 1.5]) for (const z of [-5.8, 0, 5.8]) { const p = doVagao(x, VAO.alto + 0.3, z); assert.ok(p.y < TONA - 1, 'coberto'); assert.ok(daBeira(p.x, p.z) > 3, 'longe da margem'); assert.ok(!preso(p.x, p.z), 'fora da ruína e da ilhota'); const r = noVagao(p.x, p.y, p.z); assert.ok(Math.abs(r.x - x) + Math.abs(r.z - z) < 1e-6); }
});
test('vagão: dá para atravessar de ponta a ponta e entrar pelo rombo, mas não pelas paredes', () => {
  assert.equal(anda([0, 1.3, 7], [0, 1.3, -7]), true, 'porta a porta'); assert.equal(anda([3, 1.2, 0], [0, 1.2, 0]), true, 'rombo');
  assert.equal(anda([-3, 1.3, -1.8], [0, 1.3, -1.8]), true, 'chapa que caiu'); assert.equal(anda([0.62, 4, 1.2], [0.62, 1.3, 1.2]), true, 'teto que cedeu');
  for (const z of [-3, 3]) for (const s of [-1, 1]) assert.notEqual(anda([s * 3, 1.3, z], [0, 1.3, z]), true, 'parede'); assert.notEqual(anda([-3, 1.2, 0], [0, 1.2, 0]), true, 'lado fechado'); assert.notEqual(anda([0, 4, 2], [0, 1.2, 2]), true, 'teto');
  const m = doVagao(0, 1.2, 0), f = doVagao(0, 1.2, 6); assert.ok(dentroDoVagao(m.x, m.y, m.z)); assert.ok(!dentroDoVagao(f.x, f.y, f.z));
});
test('fundo: mais raso na beira, sobe até a terra e nunca passa da fundura', () => { for (let i = 0; i < 400; i++) { const x = -40 + i * 1.4, z = -60 + (i * 37) % 100, y = altoDoFundo(x, z); if (daBeira(x, z) > 0) assert.ok(y < TONA - 1.1 && y > TONA - FUNDURA - 0.4); } assert.ok(altoDoFundo(20, 40) > TONA); });
test('motorhome: nada na tela conta que dá para entrar', async () => { const { readFileSync } = await import('node:fs'); assert.ok(!/Entrar no motorhome/.test(readFileSync(new URL('../ecologico/main.js', import.meta.url), 'utf8'))); });
