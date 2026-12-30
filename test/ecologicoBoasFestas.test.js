// Jardim iluminado de fim de ano: a época, nenhuma palavra de Natal, tudo no chão, caminhos livres e nada na altura da cabeça de quem passa.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { enfeites } from '../ecologico/boasFestas.js';
import * as P from '../ecologico/boasFestas-lugares.js';
import * as B from '../ecologico/brinquedos-lugares.js';
import { CAMINHO_JARDIM, CAMINHO_JARDIM_N, EIXO_ALCA, EIXO_ALCA2, MEIA, naRua } from '../ecologico/alca-lugares.js';
import { G, solo } from '../ecologico/relevo.js';

const E = enfeites(solo), pontos = (f) => f.d.flatMap(([a, b]) => [a, b]), seg = ([x, z], [a, b], [c, d]) => { const t = Math.max(0, Math.min(1, ((x - a) * (c - a) + (z - b) * (d - b)) / ((c - a) ** 2 + (d - b) ** 2))); return Math.hypot(x - a - t * (c - a), z - b - t * (d - b)); };
test('aparece de 1º de dezembro a 6 de janeiro, e só', () => { const d = (m, k) => P.temFestas(new Date(2026, m - 1, k)); assert.deepEqual([d(11, 30), d(12, 1), d(12, 31), d(1, 6), d(1, 7), d(6, 24)], [false, true, true, true, false, false]); assert.equal(P.temFestas(new Date(2026, 5, 1), '1'), true); assert.equal(P.temFestas(new Date(2026, 11, 20), '0'), false); });
test('o letreiro diz BOAS FESTAS e nenhum letreiro fala em Natal', () => { const s = ['boasFestas', 'brinquedos'].map((n) => readFileSync(new URL(`../ecologico/${n}.js`, import.meta.url), 'utf8')).join(''), L = [...s.matchAll(/texto\([^']*'[a-z]*'?,? ?'([^']+)'|texto\(letra, '([^']+)'/g)].map((m) => m[1] || m[2]); assert.deepEqual(L.sort(), ['A FÁBRICA DE BRINQUEDOS', 'BOAS', 'FESTAS', 'MILK SHAKE']); });
test('todo pedaço de luz tem posição e cor válidas e fica acima do chão', () => { for (const [k, f] of Object.entries(E)) { let fundo = 0; for (const [a, b, c] of f.d) { assert.ok([...a, ...b].every(Number.isFinite) && Number.isFinite(c), k); fundo = Math.min(fundo, a[1] - solo(a[0], a[2]), b[1] - solo(b[0], b[2])); } assert.ok(fundo > -0.5, `${k}: ${fundo.toFixed(2)} m debaixo do chão`); } });
test('nenhum enfeite avança sobre o asfalto das ruas da alça', () => { for (const [k, f] of Object.entries(E)) for (const [x, , z] of pontos(f)) assert.ok(naRua(EIXO_ALCA, x, z)[0] > MEIA - 0.2 && naRua(EIXO_ALCA2, x, z)[0] > MEIA - 0.2, `${k} em ${x.toFixed(1)}, ${z.toFixed(1)}`); });
test('o caminho do jardim fica livre: nada abaixo de 2,6 m em cima dele, nem parede invisível', () => { const C = CAMINHO_JARDIM, d = (x, z) => Math.min(...C.slice(1).map((p, i) => seg([x, z], C[i], p))); for (const [k, f] of Object.entries(E)) for (const [x, y, z] of pontos(f)) if (d(x, z) < 1.35) assert.ok(y - solo(x, z) > 2.6, `${k} a ${(y - solo(x, z)).toFixed(1)} m em ${x.toFixed(1)}, ${z.toFixed(1)}`); for (const [x, z, r] of P.TOCOS_FESTAS) assert.ok(d(x, z) - r > 0.75, `toco em ${x.toFixed(1)}, ${z.toFixed(1)}`); });
test('dá para atravessar os portais, o arco, o túnel e o trem de luz inteiro', () => { const livre = (x, z) => P.TOCOS_FESTAS.every(([a, b, r]) => Math.hypot(a - x, b - z) > r + 0.35); for (const [x, z, g] of [...P.PORTAIS, P.ARCO, P.TUNEL]) for (let w = -2; w <= 2; w += 0.25) assert.ok(livre(x + w * Math.sin(g), z + w * Math.cos(g)), `fechado em ${x}, ${z}`); for (let z = P.TREM.z0 + 1; z > P.TREM.z1 - 1; z -= 0.5) { assert.ok(livre(P.eixoDoTrem(z), z)); for (const [a, b] of P.PAREDES_TREM) assert.ok(seg([P.eixoDoTrem(z), z], a, b) > 1.4); } });
test('a tabela de alturas da grama cobre o jardim todo', () => { assert.ok(G.x0 + (G.nx - 1) * G.p >= 675 && G.z0 + (G.nz - 1) * G.p >= 150); });
test('o trem de luz fica no meio do canteiro, com a mesma sobra de grama dos dois lados', () => { for (let z = P.TREM.z0; z > P.TREM.z1; z -= 4) { const x = P.eixoDoTrem(z), a = naRua(EIXO_ALCA, x, z)[0] - MEIA, b = naRua(EIXO_ALCA2, x, z)[0] - MEIA; assert.ok(Math.abs(a - b) < 0.35 && Math.min(a, b) > P.TREM.larg / 2 + 0.35, `${z}: ${a.toFixed(2)} e ${b.toFixed(2)}`); } });
test('rotatória dos brinquedos: o caminho e os portais ficam livres, e nenhuma árvore entra numa peça', async () => {
  const { ARVORES } = await import('../ecologico/entorno.js'), N = CAMINHO_JARDIM_N, d = (x, z) => Math.min(...N.slice(1).map((p, i) => seg([x, z], N[i], p)));
  for (const [x, z, r] of B.TOCOS_B) { assert.ok(d(x, z) > 1.35 + r + 0.3, `no caminho: ${x}, ${z}`); for (const a of ARVORES) assert.ok(Math.hypot(a[0] - x, a[1] - z) > r + 0.3, `árvore ${a[0]}, ${a[1]} na peça ${x.toFixed(1)}, ${z.toFixed(1)}`); }
  for (const p of B.PORTAIS_B) for (let w = -2.5; w <= 2.5; w += 0.25) { const [x, z] = B.lado(p, 0, w); assert.ok(B.TOCOS_B.every(([a, b, r]) => Math.hypot(a - x, b - z) > r + 0.35), `portal fechado em ${x.toFixed(1)}, ${z.toFixed(1)}`); }
});
