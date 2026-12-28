// Orla dos pedalinhos do Parque Taquaral: piso até a água, mastros, grade e cisnes no lugar medido
import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs';
const ctx = new Proxy({}, { get: (o, k) => (k in o ? o[k] : () => ({ addColorStop() {}, width: 10, data: new Uint8ClampedArray(4) })), set: (o, k, v) => { o[k] = v; return true; } });
globalThis.document ??= { createElement: () => ({ width: 1, height: 1, getContext: () => ctx, style: {} }), createElementNS: () => ({ style: {}, addEventListener() {}, removeEventListener() {}, set src(_) {} }) };
const { criarPier, PIER } = await import('../taquaral/barcos.js'), { lerParque, noPoligono, NIVEL_AGUA } = await import('../taquaral/mundo.js');
const O = criarPier({ nivel: 1 }), P = lerParque(JSON.parse(fs.readFileSync(new URL('../public/taquaral/parque.json', import.meta.url), 'utf8')));
const noST = (x, z) => { const [ax, az] = PIER.a, [bx, bz] = PIER.b, u = [(bx - ax) / O.C, (bz - az) / O.C]; return [(x - ax) * u[0] + (z - az) * u[1], -(x - ax) * u[1] + (z - az) * u[0]]; };
test('os cisnes parados ficam na água, encostados na beira e sem um entrar no outro', () => {
  assert.equal(O.parados.length, 25); for (const [x, z] of O.parados) { const t = noST(x, z)[1]; assert.ok(!noPoligono(x, z, O.poli) && P.altura(x, z) < NIVEL_AGUA && t - PIER.beira > 1.5 && t - PIER.beira < 2.1, `${x} ${z}`); }
  for (let i = 1; i < O.parados.length; i++) assert.ok(Math.hypot(O.parados[i][0] - O.parados[i - 1][0], O.parados[i][1] - O.parados[i - 1][1]) > 1.87);
});
test('nada da cobertura na altura da cabeça de quem anda no piso', () => { assert.ok(PIER.trava > 2.3 && PIER.ponta > PIER.trava); });
test('embarque no piso, saída na água; mastro e grade barram, piso livre não', () => {
  assert.ok(noPoligono(...O.embarque, O.poli)); assert.ok(P.altura(...O.saida) < NIVEL_AGUA - 1);
  const m = { x: O.mastros[4][0] + 0.1, y: 0.07, z: O.mastros[4][1] }; O.empurra(m); assert.ok(Math.hypot(m.x - O.mastros[4][0], m.z - O.mastros[4][1]) > 0.35);
  const [ex, ez] = O.embarque, l = { x: ex, y: 0.07, z: ez }; O.empurra(l); assert.deepEqual([l.x, l.z], [ex, ez]);
  const [gx, gz] = O.P(O.C + 3, PIER.beira - 0.1), g = { x: gx, y: 0.07, z: gz }; O.empurra(g); assert.ok(Math.hypot(g.x - gx, g.z - gz) > 0.05); const alto = { x: gx, y: 1.3, z: gz }; O.empurra(alto); assert.equal(alto.x, gx);
});
test('quem cai na água sobe pela beira, virado para a terra', () => { const [x, z] = O.P(51, PIER.beira + 0.6), a = O.subida(x, z); assert.ok(noPoligono(x + Math.sin(a) * 2, z - Math.cos(a) * 2, O.poli)); assert.equal(O.subida(...O.P(51, 12)), null); });
