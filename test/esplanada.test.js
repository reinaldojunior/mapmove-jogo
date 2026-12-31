import test from 'node:test';
import assert from 'node:assert/strict';
import * as E from '../taquaral/esplanada.js';

test('esplanada: a rampa sobe e desce sem degrau que trave', () => {
  let antes = E.piso(...E.em(-30, 0)), maior = 0; for (let s = -30; s <= 30; s += 0.25) { const h = E.piso(...E.em(s, 0)); assert.ok(h !== null, `sem piso em ${s}`); assert.ok(Math.abs(h - antes) < 0.1, `degrau em ${s}`); maior = Math.max(maior, h); antes = h; }
  assert.ok(Math.abs(maior - 0.06 - E.ALTO) < 0.02); assert.ok(Math.abs(E.rampa(-12) - E.rampa(12)) < 1e-9); assert.equal(E.rampa(E.MEIO), 0);
});
test('esplanada: do lado, pela grama, também dá para subir', () => { for (const s of [-15, 0, 15]) for (const l of [-1, 1]) { let antes = 0.06; for (let n = 9.5; n >= 0; n -= 0.1) { const h = E.piso(...E.em(s, l * n)); assert.ok(Math.abs(h - antes) < 0.3, `salto em ${s},${l * n}: ${h - antes}`); antes = h; } } });
test('esplanada: mastros nas duas curvas, sem fechar o caminho do meio', () => {
  assert.equal(E.MASTROS.length, 72); for (const m of E.MASTROS) { const [s, n] = E.local(...m.p); assert.ok(Math.abs(s) < E.MEIO); assert.ok(Math.abs(n) > 2.4 && Math.abs(n) < E.meia(s)); assert.ok(Math.abs(m.y - E.piso(...m.p)) < 0.05, 'pé do mastro no piso'); }
  for (let i = 1; i < E.MASTROS.length; i++) { const a = E.MASTROS[i - 1], b = E.MASTROS[i]; if (a.l === b.l && Math.sign(a.s) === Math.sign(b.s)) assert.ok(Math.hypot(a.p[0] - b.p[0], a.p[1] - b.p[1]) > 1.1); }
});
test('esplanada: hastear só no centro; ponto de chegada livre', () => {
  assert.ok(E.podeHastear(...E.em(1.5, 0))); assert.ok(!E.podeHastear(...E.em(10, 0))); assert.ok(!E.podeHastear(...E.VISTA));
  for (const lugar of [E.VISTA, E.emG(1, 11.5)]) for (const [x, z, r] of E.OBST) assert.ok(Math.hypot(x - lugar[0], z - lugar[1]) > r + 0.6, `obstáculo em ${x},${z}`);
});
test('esplanada: fora dela o piso é o do parque; a patinação tem piso e passagem', () => {
  assert.equal(E.piso(0, 0), null); assert.equal(E.piso(-624, 200), null); for (let u = -18; u <= 18; u += 1) assert.ok(E.piso(...E.emG(u, 0)) !== null);
  for (const [x, z, r] of E.OBST) for (let u = -18; u <= 18; u += 0.5) { const [a, b] = E.emG(u, 0); assert.ok(Math.hypot(a - x, b - z) > r, 'meio da pista livre'); }
});
