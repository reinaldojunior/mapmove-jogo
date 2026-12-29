// Os prédios em frente à pista: atrás da guia, sem nome, com carros fora das paredes e as portas alcançáveis a pé.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { ACADEMIA_V, ARVORES_COMERCIO, CARROS_COMERCIO, CINZA, GALPAO, MUROS_COMERCIO, TOCOS_COMERCIO, VIDRO, calcadas, noComercio } from '../ecologico/comercio.js';
import { curvaAv } from '../ecologico/entorno.js';
import { solo } from '../ecologico/relevo.js';
const ret = ({ x0, x1, z0, z1 }) => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]], PREDIOS = [ret(CINZA), ret(ACADEMIA_V), ret(GALPAO), VIDRO], dentro = (Q, x, z) => { let d = false; for (let i = 0, j = Q.length - 1; i < Q.length; j = i++) { const [a, b] = [Q[i], Q[j]]; if (a[1] > z !== b[1] > z && x < (b[0] - a[0]) * (z - a[1]) / (b[1] - a[1]) + a[0]) d = !d; } return d; };

test('comércio: prédios atrás da calçada; carros e árvores fora deles', () => {
  for (const P of PREDIOS) for (const [x, z] of P) { assert.ok(Number.isFinite(x + z)); assert.ok(z > curvaAv(x) + 16.2 + 4, `parede em cima da calçada em ${x.toFixed(1)}, ${z.toFixed(1)}`); }
  for (const [x, z] of [...CARROS_COMERCIO, ...ARVORES_COMERCIO, ...TOCOS_COMERCIO]) for (const P of PREDIOS) assert.ok(!dentro(P, x, z), `${x}, ${z}`);
});
test('comércio: calçada só acima da guia, e o gramado sobe sem degrau', () => {
  for (let x = -5; x < 120; x += 3) assert.equal(calcadas(x, curvaAv(x) + 14, curvaAv), 0, `asfalto em ${x}`); for (let z = 95; z < 110; z += 3) assert.equal(calcadas(60, z, curvaAv), 0);
  assert.ok(calcadas(42, 88, curvaAv) > 0.9); for (let z = 80; z < 88; z += 0.25) assert.ok(calcadas(42, z + 0.25, curvaAv) - calcadas(42, z, curvaAv) < 0.16);
  for (let x = 4; x < 104; x += 4) for (let z = 84; z < 108; z += 2) assert.ok(Math.abs(solo(x, z + 2) - solo(x, z)) < 0.08, `degrau em ${x}, ${z}`);
});
test('comércio: dá para atravessar a avenida e chegar às portas', () => {
  const cruza = (a, b, p, q) => { const l = (p, q, r) => (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]); return l(a, b, p) * l(a, b, q) < 0 && l(p, q, a) * l(p, q, b) < 0; }, tocos = [...TOCOS_COMERCIO, ...ARVORES_COMERCIO.map(([x, z]) => [x, z, 0.4]), ...CARROS_COMERCIO.flatMap(([x, z, , a]) => [-1.3, 0, 1.3].map((d) => [x + d * Math.cos(a), z - d * Math.sin(a), 1.1]))];
  // a grade fica 3 e 7 cm fora do meio metro: em cima da linha de uma parede o cruzamento daria zero
  const chave = (x, z) => `${(x - 0.03).toFixed(1)},${(z - 0.07).toFixed(1)}`, visto = new Set([chave(30.03, 76.07)]), fila = [[30.03, 76.07]]; while (fila.length) { const p = fila.pop(); for (const [u, v] of [[0.5, 0], [-0.5, 0], [0, 0.5], [0, -0.5]]) { const q = [p[0] + u, p[1] + v], k = chave(...q); if (visto.has(k) || !noComercio(...q) || q[1] < 72 || MUROS_COMERCIO.some(([a, b]) => cruza(a, b, p, q)) || tocos.some(([x, z, r]) => Math.hypot(x - q[0], z - q[1]) < r + 0.25)) continue; visto.add(k); fila.push(q); } }
  for (const [n, k] of [['porta do prédio cinza', '7.5,90.5'], ['escada dos contêineres', '51.0,93.0'], ['entrada do prédio de vidro', '65.5,98.0'], ['galpão', '94.0,92.0']]) assert.ok(visto.has(k), n);
  for (const P of PREDIOS) for (const k of visto) { const [x, z] = k.split(',').map(Number); assert.ok(!(dentro(P, x, z) && z > 90 && z < 108 && x > 10), `entrou na parede em ${k}`); }
});
test('comércio: sem nome nem marca no código', () => { assert.doesNotMatch(readFileSync(new URL('../ecologico/comercio.js', import.meta.url), 'utf8'), /fillText|strokeText|seven|atento|\bcis\b|laborat/i); });
