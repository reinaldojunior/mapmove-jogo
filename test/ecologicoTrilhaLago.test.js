import test from 'node:test'; import assert from 'node:assert/strict';
globalThis.document ??= { createElement: () => ({ getContext: () => new Proxy({}, { get: () => () => ({ width: 1 }), set: () => true }) }) };
const { CORREGO, ARVORES } = await import('../ecologico/entorno.js'), { POSTES_TRILHA, CARROS_OESTE, TOCOS_OESTE } = await import('../ecologico/oeste.js'), { LUZES_OESTE } = await import('../ecologico/luzes-oeste.js'), { solo } = await import('../ecologico/relevo.js'), { BEIRA } = await import('../ecologico/lago.js');
const em = (P, x) => { for (let i = 1; i < P.length; i++) if (x <= P[i][0]) return P[i - 1][1] + (P[i][1] - P[i - 1][1]) * (x - P[i - 1][0]) / (P[i][0] - P[i - 1][0]); };
const longe = (x, z) => { let m = 1e9; for (let i = 1; i < CORREGO.length; i++) { const [a, b] = CORREGO[i - 1], u = CORREGO[i][0] - a, v = CORREGO[i][1] - b, t = Math.max(0, Math.min(1, ((x - a) * u + (z - b) * v) / (u * u + v * v || 1))); m = Math.min(m, Math.hypot(a + u * t - x, b + v * t - z)); } return m; };
// meio da faixa de terra lido no satélite de 2026, com o print encaixado pela arquibancada, a quadra e a pista
const SATELITE = [[-48, -9.7], [-42, -9.9], [0, -8.2], [12, -7.8], [18, -7.3], [36, -6.9], [54, -5.7], [78, -2.5], [84, -1.8], [90, -1], [102, 1.3], [114, 3.4], [120, 5], [126, 5.8], [132, 7.1], [138, 9.1], [144, 9.6], [150, 11.2]];
test('trilha do lago: no lugar do satélite entre a ponte e o Bosque dos Ipês', () => { for (const [x, z] of SATELITE) assert.ok(Math.abs(em(CORREGO, x) - z) < 0.75, `x ${x}: jogo ${em(CORREGO, x).toFixed(1)}, satélite ${z}`); });
test('trilha do lago: nada em cima dela, e os postes continuam na beira', () => {
  for (const [x, z] of POSTES_TRILHA.slice(1)) assert.ok(longe(x, z) > 1.8 && longe(x, z) < 3, `poste a ${longe(x, z).toFixed(1)} m em ${x}`);
  for (const [x, z, r] of TOCOS_OESTE) assert.ok(longe(x, z) > 1.4 + r, `obstáculo em ${x}, ${z}`);
  for (const [x, z] of LUZES_OESTE) assert.ok(longe(x, z) > 1.7, `luz em ${x}, ${z}`);
  for (const [x, z] of CARROS_OESTE) assert.ok(longe(x, z) > 1.4 + 2.2, `carro em ${x}, ${z}`);
  for (const [x, z] of ARVORES) if (x < 230) assert.ok(longe(x, z) > 1.8, `tronco em ${x}, ${z}`);
});
test('trilha do lago: firme, sem degrau e fora da barreira da água', () => { let y = null; for (let x = -52; x < 230; x += 0.5) { const z = em(CORREGO, x), h = solo(x, z); if (y !== null) assert.ok(Math.abs(h - y) < 0.12, `degrau em ${x}`); y = h; let d = false; for (let i = 0, j = BEIRA.length - 1; i < BEIRA.length; j = i++) if ((BEIRA[i][1] > z) !== (BEIRA[j][1] > z) && x < (BEIRA[j][0] - BEIRA[i][0]) * (z - BEIRA[i][1]) / (BEIRA[j][1] - BEIRA[i][1]) + BEIRA[i][0]) d = !d; assert.ok(!d, `trilha dentro da barreira em ${x}`); } });
