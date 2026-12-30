// O balão da ponte: a passagem de carro dos dois lados, a travessia do bicicross e o estacionamento de lá
import { test } from 'node:test'; import assert from 'node:assert/strict';
globalThis.document ??= { createElement: () => ({ width: 0, height: 0, getContext: () => new Proxy({}, { get: () => () => {}, set: () => true }) }) };
const { curvaAv, ARVORES, CORES } = await import('../ecologico/entorno.js'), { solo } = await import('../ecologico/relevo.js'), C = await import('../ecologico/cruzamento.js'), O = await import('../ecologico/oeste.js'), N = await import('../ecologico/norte.js'), AV = await import('../ecologico/avenida-norte-lugares.js'), A = await import('../ecologico/alca-lugares.js');
const pecas = []; C.cruzamento(pecas, { CORES, marca: (g, m) => { g.userData.m = m; return g; }, curvaAv, eixo: O.eixoOeste, alto: O.alturaOeste });

test('saída do balão: 4,4 m livres da guia da ciclovia até o canteiro, que acaba antes de x = -5, e a ciclovia sem barriga', () => {
  for (let x = -44; x <= 4; x += 1) { const g = curvaAv(x) + 4.9; let z = g + 0.3; while (z < g + 12 && !C.altoDaIlha(x, z, O.eixoOeste)) z += 0.05; if (x < -6.5 && x > -42) { assert.ok(z - g > 4.4, `passagem de ${(z - g).toFixed(1)} m em ${x}`); assert.ok(x < -38 || z - g < 5.8, 'canteiro longe em ' + x); } if (x > -5) assert.ok(z - g > 11, 'canteiro no meio da rua em ' + x); }
  for (let x = -38; x < 40; x += 1) assert.ok(Math.abs(curvaAv(x + 1) - 2 * curvaAv(x) + curvaAv(x - 1)) < 0.03, 'ciclovia torta em ' + x);
});
test('guias em fatias: nenhum triângulo comprido cortando a ladeira', () => {
  let n = 0; for (const g of pecas) { if (g.userData.m !== CORES.concreto || !g.userData.piso) continue; const p = g.attributes.position; for (let i = 0; i + 2 < p.count; i += 3) { const X = [0, 1, 2].map((k) => p.getX(i + k)), Z = [0, 1, 2].map((k) => p.getZ(i + k)); if (Math.min(...X) > -41 && Math.min(...Z) > 60 && Math.max(...Z) < 74) { n++; assert.ok(Math.max(...X) - Math.min(...X) < 4, 'triângulo de ' + (Math.max(...X) - Math.min(...X)).toFixed(0) + ' m'); } } } assert.ok(n > 100);
});
test('entrada do balão: aberta de x = 90 em diante e outra vez antes da ponte, larga o bastante e sem poste no meio', () => {
  const T = [...AV.TOCOS_AVENIDA, ...N.TOCOS_NORTE], livre = (x) => { let z = N.guiaSul(x); while (z > N.guiaNorte(x) && !N.noCanteiroN(x, z)) z -= 0.05; return N.guiaSul(x) - z; };
  for (let x = -34; x < 90; x += 1) if (x < -28 || x > -8) assert.ok(livre(x) > 4.2, `passagem de ${livre(x).toFixed(1)} m em ${x}`); for (let x = 91; x < 120; x++) assert.ok(livre(x) > 10, 'fechado em ' + x); for (let x = -27; x < -9; x++) assert.ok(livre(x) > 10, 'fechado em ' + x);
  for (const [x, z, r] of T) { if (x < -40 || x > 120 || z > N.guiaSul(x)) continue; const d = N.guiaSul(x) - z; assert.ok(N.noCanteiroN(x, z) || d > 12 || z < N.guiaNorte(x) + 0.3, `poste na rua: ${[x, z]}`); }
});
test('estacionamento do bicicross: carros e motorhomes nas vagas, dentro da guia; árvores e postes fora; boca de carro larga', () => {
  const dentro = (x, z) => A.noLoteN(x, z); for (const [x, z, , , c] of [...A.MOTORHOMES, ...A.CARROS_ALCA.map((q) => [...q, 4.4])]) { const k = (x - A.VAGA_N.x0) / A.VAGA_N.passo; assert.ok(Math.abs(k - Math.round(k)) < 0.01, 'fora da vaga ' + x); for (const f of [-1, 1]) for (const l of [-1, 1]) assert.ok(dentro(x + l, z + f * (c / 2)), 'fora do asfalto ' + [x, z]); }
  for (const [x, z] of ARVORES) assert.ok(!dentro(x, z), 'árvore no asfalto ' + [x, z]); for (const [x, z] of [...A.POSTES_ALTOS, ...N.TOCOS_NORTE, ...AV.TOCOS_AVENIDA]) assert.ok(!dentro(x, z), 'poste no asfalto ' + [x, z]);
  for (const z of [-178, -172, -166, -160, -152]) { let n = 0; for (let x = 440; x < 490; x += 0.1) if (dentro(x, z)) n++; assert.ok(n * 0.1 > 9, `passagem de ${(n * 0.1).toFixed(1)} m em ${z}`); }
  for (let i = 1; i < A.GUIA_LOTE_N.length; i++) { const [a, b] = [A.GUIA_LOTE_N[i - 1], A.GUIA_LOTE_N[i]]; assert.ok(Math.hypot(a[0] - b[0], a[1] - b[1]) < 2.6, 'guia em degraus'); assert.ok(Math.abs(solo(...a) - solo(...b)) < 0.3); }
});
test('faixa de pedestre do bicicross: de guia a guia', async () => {
  const s = (await import('node:fs')).readFileSync(new URL('../ecologico/alca.js', import.meta.url), 'utf8'); assert.ok(/travessia para a calçada de lá: acompanha a avenida, de guia a guia/.test(s) && !/zebraX\(461\.6/.test(s)); assert.ok(N.guiaSul(465.8) - N.guiaNorte(465.8) > 11);
});
