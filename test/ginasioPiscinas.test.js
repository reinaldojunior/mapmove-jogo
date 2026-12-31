import test from 'node:test';
import assert from 'node:assert/strict';
import * as P from '../taquaral/piscinas.js';
import * as G from '../taquaral/ginasio.js';
import { arco, criarJogo, naRede, proximo, REDE } from '../taquaral/volei.js';

const sorteio = (s) => () => { s = (s * 16807) % 2147483647; return s / 2147483647; };

test('piscinas: água no lugar medido, borda e deque secos', () => {
  assert.equal(P.agua(...P.em(20, 12)), 'grande'); assert.equal(P.agua(...P.RED), 'rasa');
  for (const [a, b] of [[-1, 12], [41.5, 12], [20, -1], [20, 26.2], [0.4, 0.4]]) assert.equal(P.agua(...P.em(a, b)), null);
  assert.ok(P.piso(...P.em(20, 12)) < P.NIVEL - 0.75, 'funda: dá para mergulhar e nadar'); assert.ok(P.piso(...P.RED) > P.NIVEL - 0.75, 'rasa: anda com a água na canela');
  assert.ok(P.piso(...P.em(-3, 12)) >= 0); assert.equal(P.piso(0, 0), null);
});
test('piscinas: dos quatro lados o rumo de saída leva para fora da água', () => {
  for (const [a, b] of [[2, 12], [39, 12], [20, 2], [20, 23.8]]) { const [x, z] = P.em(a, b), r = P.saida(x, z); assert.ok(r !== null); assert.equal(P.agua(x + Math.sin(r) * 2.4, z - Math.cos(r) * 2.4), null); }
  assert.equal(P.saida(...P.em(20, 12)), null); assert.equal(P.saida(...P.RED), null);
});
test('alambrado: segura quem encosta e deixa passar nos portões', () => {
  const [[a, b], [c, d]] = P.TRECHOS[0], m = { x: (a + c) / 2 + 0.05, y: 0, z: (b + d) / 2 + 0.05 }, m0 = { ...m }; P.empurra(m); assert.ok(Math.hypot(m.x - m0.x, m.z - m0.z) > 0.1);
  for (const [x, z] of [[-318, 34.4], [-371.3, 90.7]]) { const p = { x, y: 0, z }; P.empurra(p); assert.ok(Math.hypot(p.x - x, p.z - z) < 1e-6, `portão ${x},${z}`); }
});
test('ginásio: paredes fechadas, porta aberta, arquibancada em degraus', () => {
  const anda = (u, v, du, dv, n = 400) => { const [x, z] = G.em(u, v), p = { x, y: 0, z }; for (let i = 0; i < n; i++) { const [q, w] = G.local(p.x, p.z); [p.x, p.z] = G.em(q + du * 0.1, w + dv * 0.1); G.empurra(p); } return G.local(p.x, p.z); };
  assert.ok(anda(0, 26, 0, -1, 100)[1] < 18, 'entra pela porta sul'); assert.ok(anda(-15, 26, 0, -1)[1] > 19.6); assert.ok(anda(-20, -26, 0, 1)[1] < -19.6); assert.ok(anda(30, 12, 1, 0)[0] < 35.2); assert.ok(anda(30, 9, 1, 0)[0] > 36, 'sai pela porta leste');
  assert.ok(anda(0, 0, 0, -1)[1] > -10.6, 'guarda-corpo'); const topo = anda(8, -5, 0, -1); assert.ok(topo[1] < -17, 'sobe pelo corredor'); let antes = 0; for (let v = -10; v > -19; v -= 0.4) { const h = G.piso(...G.em(8, v)); assert.ok(h >= antes && h - antes < 0.5); antes = h; }
});
test('ginásio: copa de árvore não entra no salão nem tampa a entrada', () => { assert.equal(G.livra(...G.em(0, 0), 3), false); assert.equal(G.livra(...G.em(37, 0), 4), false); assert.equal(G.livra(...G.em(0, 26), 2), false); assert.equal(G.livra(...G.em(45, 0), 4), true); });
test('vôlei: toda bola passa por cima da rede e os arcos chegam no alvo', () => {
  const R = sorteio(7); let s = -1, de = [-9.4, 2.4, 1], fase = 'saque';
  for (let i = 0; i < 400; i++) { const L = proximo(fase, s, de, R), h = naRede(de, L.b, L.T); if (h !== null) assert.ok(h > REDE + 0.12, `${fase} ${h}`); const f = arco(de, L.b, L.T, L.T); f.forEach((v, k) => assert.ok(Math.abs(v - L.b[k]) < 1e-9)); assert.ok(Math.abs(L.b[0]) < 9 && Math.abs(L.b[2]) < 4.5, 'dentro da quadra'); if (L.fase === 'chao') { fase = 'saque'; s = -s; de = [s * 9.4, 2.4, 1]; } else { fase = L.fase; s = L.s; de = L.b; } }
});
test('vôlei: cinco minutos de jogo dão pontos dos dois lados sem jogador sair da quadra', () => { const j = criarJogo(sorteio(11)); let n = 0; for (let i = 0; i < 9000; i++) { if (j.anda(1 / 30)) n++; for (const g of j.gente) assert.ok(Math.abs(g.u) < 11 && Math.abs(g.w) < 6 && g.u * g.s > 0); } assert.ok(n > 15 && n < 80, String(n)); assert.ok(j.bola.every(Number.isFinite)); });
