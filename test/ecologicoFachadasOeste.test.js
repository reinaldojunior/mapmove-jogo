// Miudezas das fachadas do trecho da farmácia à esquina do muro branco: sem nome, dentro do limite de peso e sem nada na cabeça de quem anda na calçada.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { CORES, curvaAv } from '../ecologico/entorno.js';
import { MUROS_COMERCIO } from '../ecologico/comercio.js';
import { fachadasOeste, vidrosOeste } from '../ecologico/fachadasOeste.js';
const pecas = [], vidros = []; fachadasOeste(pecas, vidros, { CORES, curvaAv, marca: (g, m) => { g.userData.m = m; return g; } });
const tri = (g) => (g.index ? g.index.count : g.attributes.position.count) / 3;

test('fachadas do oeste: cabem no limite de triângulos e de chamadas de desenho', () => {
  const g = vidrosOeste(vidros, () => 0); let n = 0; for (const p of pecas) n += tri(p); for (const m of g.children) n += tri(m.geometry);
  assert.ok(n > 5000 && n < 25000, `${n} triângulos`); assert.ok(g.children.length <= 6);
  assert.ok(vidros.length > 10); for (const [tipo, a, b, h0, h1] of vidros) { assert.ok(['mostra', 'claro', 'azul'].includes(tipo), tipo); assert.ok(h1 > h0 && Math.hypot(b[0] - a[0], b[1] - a[1]) > 0.2); }
});
test('fachadas do oeste: só números de verdade, no trecho certo e fora do asfalto', () => {
  for (const g of pecas) { const p = g.attributes.position, c = g.attributes.color; assert.ok(c && c.count === p.count); for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i); assert.ok(Number.isFinite(x + y + z)); assert.ok(x > -70 && x < 256, `x ${x}`); assert.ok(y > 6 || z > curvaAv(x) + 12.6, `no asfalto em ${x.toFixed(1)}, ${z.toFixed(1)}`); } }
});
test('fachadas do oeste: sem nome, marca nem letra desenhada', () => {
  const s = readFileSync(new URL('../ecologico/fachadasOeste.js', import.meta.url), 'utf8'); assert.ok(!/fillText|strokeText|https?:|www\.|\.com\b/i.test(s)); assert.ok(!/from '\.\/comercio\.js'/.test(s), 'import em círculo');
});
test('fachadas do oeste: as muretas novas também seguram quem anda', () => {
  for (const [a, b] of [[[26.4, 84.4], [22.7, 87]], [[81.2, 87.75], [83.7, 85.7]]]) assert.ok(MUROS_COMERCIO.some(([p, q]) => p[0] === a[0] && p[1] === a[1] && q[0] === b[0] && q[1] === b[1]));
});
