import test from 'node:test'; import assert from 'node:assert/strict';
globalThis.document ??= { createElement: () => ({ getContext: () => new Proxy({}, { get: () => () => ({ width: 1 }), set: () => true }) }) };
const E = await import('../ecologico/entorno.js'), { solo, soloLonge } = await import('../ecologico/relevo.js'), O = await import('../ecologico/lago-oeste-lugares.js'), { naRuaOeste } = await import('../ecologico/alturas.js'), { eixoOeste } = await import('../ecologico/oeste.js');
const passos = (P, p = 1) => P.flatMap((b, i) => { if (!i) return [b]; const a = P[i - 1], n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / p); return Array.from({ length: n }, (_, k) => [a[0] + (b[0] - a[0]) * (k + 1) / n, a[1] + (b[1] - a[1]) * (k + 1) / n]); });

test('lago de cima: abaixo da rua da ponte, mais alto que o da pista, com fundo por baixo da água toda', async () => {
  const { NIVEL_LAGO } = await import('../ecologico/alturas.js'); assert.ok(O.NIVEL_OESTE < naRuaOeste(-57) - 0.5 && O.NIVEL_OESTE > NIVEL_LAGO + 0.8);
  for (let x = -520; x < -92; x += 6) for (let z = -66; z < 150; z += 4) { const d = O.daAgua(x, z); if (d < -1.5) assert.ok(solo(x, z) < O.NIVEL_OESTE - 0.4, `fundo raso em ${x}, ${z}`); if (d > 1.5 && d < 20 && x > O.LIMITE_O) assert.ok(solo(x, z) > O.NIVEL_OESTE + 0.1, `água por cima da grama em ${x}, ${z}`); }
});
test('caminhos de cima: dá para andar neles inteiros, sem degrau, sem água e sem tronco no meio', () => {
  for (const P of O.CAMINHOS_O) { let y = null; for (const [x, z] of passos(P)) { if (x < O.LIMITE_O + 1) break; assert.ok(O.daAgua(x, z) > 1.2, `caminho na água em ${x}, ${z}`); if (x < eixoOeste(Math.min(z, 42)) - 33) assert.ok(O.noParqueO(x, z), `barrado em ${x}, ${z}`); const h = solo(x, z); if (y !== null) assert.ok(Math.abs(h - y) < 0.24, `degrau de ${(h - y).toFixed(2)} em ${x}, ${z}`); y = h; } }
  for (const [x, z] of E.ARVORES) if (x < -92 && z > -80) for (const P of O.CAMINHOS_O) assert.ok(O.longeDaLinha(P, x, z) > 1.5, `tronco no caminho em ${x}, ${z}`);
});
test('parque de cima: a ponte, a ciclovia e a avenida do sul ficaram na mesma altura; o resto segue o satélite', async () => {
  const { altoLonge } = await import('../ecologico/alturas.js');
  for (let z = -72; z < 42; z += 3) { const x = eixoOeste(z) - 31.1; assert.ok(Math.abs(solo(x, z) - naRuaOeste(z)) < 0.02, `ciclovia em z ${z}`); }
  for (const [x, z] of [[-150, 30], [-200, 40], [-160, 20]]) assert.ok(Math.abs(solo(x, z) - altoLonge(x, z)) < 0.6, `${x}, ${z}`);
  for (let x = -230; x < -92; x += 2) for (let z = 0; z < 100; z += 2) assert.ok(Math.abs(soloLonge(x, z) - soloLonge(x + 0.5, z)) < 0.3, `degrau no gramado em ${x}, ${z}`);
});
test('nenhuma árvore dentro da água, da avenida de cima ou em cima do poste', () => {
  for (const [x, z] of O.ARVORES_PO) { assert.ok(O.daAgua(x, z) > 0.5, `na água ${x}, ${z}`); if (x > -231) assert.ok(z > O.beiraAvO(x), `na avenida ${x}, ${z}`); for (const [a, b] of O.POSTES_O) assert.ok(Math.hypot(a - x, b - z) > 1.2, `no poste ${x}, ${z}`); }
  assert.ok(O.ARVORES_PO.length > 150 && O.ARVORES_PO.length < 420);
});
