import test from 'node:test'; import assert from 'node:assert/strict';
import { soltar, voa, sopro, lugar, LINHA, VENTO } from '../ecologico/pipa.js';
const vai = (S, s, o, dt = 1 / 60) => { const E = []; for (let t = 0; t < s; t += dt) E.push(...voa(S, dt, typeof o === 'function' ? o(S) : o)); return E; };
test('pipa: sozinha ela se mantém no ar, em qualquer rajada', () => { for (const t0 of [0, 7, 14, 21, 28]) { const S = soltar(t0); assert.ok(!vai(S, 60, {}).includes('caiu')); assert.ok(S.e > 0.6 && S.e < 1.25 && Math.abs(S.a) < 0.1, `${S.e} ${S.a}`); } for (let t = 0; t < 300; t += 0.3) assert.ok(sopro(t) > 0.45 && sopro(t) < 1.2); });
test('pipa: dar linha leva longe e alto, puxar recolhe', () => { const S = soltar(); const E = vai(S, 26, { solta: true }); assert.ok(!E.includes('caiu')); vai(S, 6, {}); assert.ok(S.L > 45 && S.alt > 35, `${S.L} ${S.alt}`); const L = S.L; vai(S, 5, { puxa: true }); assert.ok(S.L < L - 10); vai(S, 60, { puxa: true }); assert.equal(S.L, LINHA[0]); });
test('pipa: volta inteira, rasante e de lado a lado valem; repetir vale menos; bico para baixo cai', () => {
  const S = soltar(); vai(S, 14, { solta: true }); vai(S, 4, {}); const E = vai(S, 2.8, { lado: 1 }); assert.ok(E.includes('volta'), 'uma volta'); assert.ok(!E.includes('caiu')); const p = S.pontos; vai(S, 3, {}); const F = vai(S, 2.8, { lado: 1 }).filter((e) => e === 'volta'); assert.ok(F.length); assert.ok(S.pontos - p < 200);
  const R = soltar(); vai(R, 14, { solta: true }); let baixo = false; const vira = (S, q) => Math.max(-1, Math.min(1, (q - S.bico) * 3)); assert.ok(vai(R, 16, (S) => { if (S.alt < 5.5) baixo = true; return { lado: vira(S, baixo ? 0 : 2.9), puxa: baixo }; }).includes('rasante'));
  const Q = soltar(); vai(Q, 10, { solta: true }); assert.ok(vai(Q, 20, (S) => ({ lado: vira(S, 3) || 0.13 })).includes('caiu')); assert.equal(Q.fase, 'caiu'); assert.deepEqual(voa(Q, 0.1), []);
  const D = soltar(); vai(D, 9, { solta: true }); let k = 1; assert.ok(vai(D, 30, (S) => { if (S.a * k > 0.55) k = -k; return { lado: vira(S, k * 1.35) }; }).includes('varrida'), 'de lado a lado');
});
test('pipa: a linha inteira não alcança a rede elétrica nem sai de cima do lago', () => { assert.ok(LINHA[1] < 60); const [x, y, z] = lugar({ a: 0, e: 0, L: 10 }, [0, 0, 0]); assert.ok(Math.hypot(x, z) > 9.99 && y === 0 && z < 0 && Math.sign(x) === Math.sign(VENTO)); });
