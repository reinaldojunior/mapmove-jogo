// Os prédios em frente à pista: atrás da guia, sem nome, com carros fora das paredes e as portas alcançáveis a pé.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { ACADEMIA_V, ARVORES_COMERCIO, CARROS_COMERCIO, CINZA, GALPAO, MUROS_COMERCIO, TOCOS_COMERCIO, VIDRO, calcadas, noComercio } from '../ecologico/comercio.js';
import { LUZES_AV, PREDIOS_LESTE, calcadaLeste } from '../ecologico/comercio-leste.js';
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
  const chave = (x, z) => `${(x - 0.03).toFixed(1)},${(z - 0.07).toFixed(1)}`, visto = new Set([chave(30.03, 76.07)]), fila = [[30.03, 76.07]]; while (fila.length) { const p = fila.pop(); for (const [u, v] of [[0.5, 0], [-0.5, 0], [0, 0.5], [0, -0.5]]) { const q = [p[0] + u, p[1] + v], k = chave(...q); if (visto.has(k) || !noComercio(...q, curvaAv) || q[1] < 72 || MUROS_COMERCIO.some(([a, b]) => cruza(a, b, p, q)) || tocos.some(([x, z, r]) => Math.hypot(x - q[0], z - q[1]) < r + 0.25)) continue; visto.add(k); fila.push(q); } }
  for (const [n, k] of [['porta do prédio cinza', '7.5,90.5'], ['escada dos contêineres', '51.0,93.0'], ['entrada do prédio de vidro', '65.5,98.0'], ['galpão', '94.0,92.0']]) assert.ok(visto.has(k), n);
  for (const P of PREDIOS) for (const k of visto) { const [x, z] = k.split(',').map(Number); assert.ok(!(dentro(P, x, z) && z > 90 && z < 108 && x > 10), `entrou na parede em ${k}`); }
});
test('comércio até a churrascaria: paredes atrás da guia, carros e árvores fora delas e dos troncos', () => {
  const L = Object.entries(PREDIOS_LESTE); assert.equal(L.length, 16);
  for (const [n, P] of L) for (const [x, z] of P) { assert.ok(Number.isFinite(x + z), n); assert.ok(z > curvaAv(x) + 16.2 + 4, `${n} em cima da calçada em ${x.toFixed(1)}, ${z.toFixed(1)}`); }
  for (const [x, z] of [...CARROS_COMERCIO, ...ARVORES_COMERCIO]) for (const [n, P] of L) assert.ok(!dentro(P, x, z), `${n}: ${x}, ${z}`);
  for (const [i, c] of CARROS_COMERCIO.entries()) { for (const d of CARROS_COMERCIO.slice(i + 1)) assert.ok(Math.hypot(c[0] - d[0], c[1] - d[1]) > 1.9, `carros juntos em ${c}`); for (const a of [...ARVORES_COMERCIO.map(([x, z]) => [x, z, 0.2]), ...TOCOS_COMERCIO]) for (const k of [-1.7, 0, 1.7]) assert.ok(Math.hypot(c[0] + k * Math.cos(c[3]) - a[0], c[1] - k * Math.sin(c[3]) - a[1]) > 0.8 + Math.min(a[2], 0.4), `carro em cima de algo: ${c} e ${a}`); }
  for (const l of LUZES_AV) assert.ok(l.every(Number.isFinite));
});
test('comércio até a churrascaria: calçada só acima da guia, ruas de lado livres e pátios sem degrau', () => {
  for (let x = 122; x < 545; x += 3) assert.equal(calcadaLeste(x, curvaAv(x) + 15.9, curvaAv), 0, `asfalto em ${x}`); for (const x of [124, 193, 525]) for (let d = 1; d < 40; d += 3) assert.equal(calcadaLeste(x, curvaAv(x) + 16.2 + d, curvaAv), 0, `rua ${x}`);
  for (const x of [150, 220, 300, 400, 480]) assert.ok(calcadaLeste(x, curvaAv(x) + 18, curvaAv) > 0.1); for (let x = 130; x < 505; x += 5) for (let d = 18; d < 46; d += 2) { const z = curvaAv(x) + d; assert.ok(Math.abs(solo(x, z + 2) - solo(x, z)) < 0.12, `degrau em ${x}, ${z}`); }
});
test('comércio até a churrascaria: dá para andar até cada fachada sem entrar nas paredes', () => {
  const cruza = (a, b, p, q) => { const l = (p, q, r) => (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]); return l(a, b, p) * l(a, b, q) < 0 && l(p, q, a) * l(p, q, b) < 0; }, M = new Map(), T = new Map(), poe = (m, i, v) => m.set(i, [...(m.get(i) ?? []), v]), c8 = (x) => Math.floor(x / 8);
  for (const m of MUROS_COMERCIO) for (let i = c8(Math.min(m[0][0], m[1][0]) - 1); i <= c8(Math.max(m[0][0], m[1][0]) + 1); i++) poe(M, i, m); for (const t of [...TOCOS_COMERCIO, ...ARVORES_COMERCIO.map(([x, z]) => [x, z, 0.4]), ...CARROS_COMERCIO.flatMap(([x, z, , a]) => [-1.3, 0, 1.3].map((d) => [x + d * Math.cos(a), z - d * Math.sin(a), 1.1]))]) for (let i = c8(t[0] - 4); i <= c8(t[0] + 4); i++) poe(T, i, t);
  const visto = new Map(), fila = [[130.03, 80.07]], k0 = (x, z) => Math.round((x - 0.03) * 2) * 1000 + Math.round((z - 0.07) * 2); visto.set(k0(...fila[0]), fila[0]); while (fila.length) { const p = fila.pop(); for (const [u, v] of [[0.5, 0], [-0.5, 0], [0, 0.5], [0, -0.5]]) { const q = [p[0] + u, p[1] + v], k = k0(...q); if (visto.has(k) || q[0] < 106 || q[0] > 540 || q[1] < curvaAv(q[0]) + 6 || !noComercio(...q, curvaAv) || (M.get(c8(q[0])) ?? []).some(([a, b]) => cruza(a, b, p, q)) || (T.get(c8(q[0])) ?? []).some(([x, z, r]) => Math.hypot(x - q[0], z - q[1]) < r + 0.25)) continue; visto.set(k, q); fila.push(q); } }
  const V = [...visto.values()]; for (const [n, P] of Object.entries(PREDIOS_LESTE)) { assert.ok(!V.some(([x, z]) => dentro(P, x, z)), `entrou em ${n}`); assert.ok(V.some(([x, z]) => P.some(([a, b], i) => { const [c, d] = P[(i + 1) % P.length], t = Math.max(0, Math.min(1, ((x - a) * (c - a) + (z - b) * (d - b)) / ((c - a) ** 2 + (d - b) ** 2))); return Math.hypot(a + t * (c - a) - x, b + t * (d - b) - z) < 1.5; })), `não chega a ${n}`); }
});
test('comércio: sem nome nem marca no código', () => { for (const f of ['comercio', 'comercio-leste']) assert.doesNotMatch(readFileSync(new URL(`../ecologico/${f}.js`, import.meta.url), 'utf8'), /fillText|strokeText|seven|atento|\bcis\b|laborat/i); });
