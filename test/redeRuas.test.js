import { test } from 'node:test';
import assert from 'node:assert/strict';
import { montarRede, recortar } from '../src/redeRuas.js';

const via = (pts, w = 8, tipo = 'residential', ponte = 0) => ({ w, pts, tipo, ponte });

test('dois trechos que se continuam viram uma rua só', () => {
  const r = montarRede([via([[0, 0], [50, 0]]), via([[50, 0], [100, 0]])]);
  assert.equal(r.arestas.length, 1);
  assert.equal(r.nos.length, 0);
  assert.deepEqual(r.arestas[0].fim, [true, true]);
  const a = r.arestas[0].amostras;
  assert.deepEqual(a[0], [0, 0]); assert.deepEqual(a.at(-1), [100, 0]);
});

test('trechos com largura diferente não se juntam: emenda com nó de 2 ruas, quase sem recuo', () => {
  const r = montarRede([via([[0, 0], [50, 0]], 8), via([[50, 0], [100, 0]], 12)]);
  assert.equal(r.arestas.length, 2);
  assert.equal(r.nos.length, 1);
  for (const a of r.arestas) assert.ok(Math.max(...a.corte) <= 0.5 + 1e-9);
});

test('cruzamento em +: um nó, quatro ruas recuadas, esquinas e contorno do asfalto', () => {
  const r = montarRede([via([[-60, 0], [0, 0], [60, 0]]), via([[0, -60], [0, 0], [0, 60]])]);
  assert.equal(r.nos.length, 1);
  assert.equal(r.arestas.length, 4);
  const n = r.nos[0];
  assert.equal(n.esquinas.length, 4);
  // ruas de 8 m em ângulo reto: as guias se encontram a 4 m do centro; recuo = 4 + raio 2,5
  for (const a of r.arestas) assert.ok(Math.abs(Math.max(...a.corte) - 6.5) < 1e-6, String(a.corte));
  // nenhuma amostra de rua dentro do cruzamento
  for (const a of r.arestas) for (const [x, z] of a.amostras) assert.ok(Math.hypot(x, z) >= 6.5 - 1e-6);
  // contorno: 4 ruas × (2 cantos + 5 pontos da curva)
  assert.equal(n.contorno.length, 28);
  // a esquina vai da beira de uma rua até a beira da vizinha (a 4 m do eixo de cada uma)
  for (const c of n.esquinas) {
    const [a, b] = [c[0], c.at(-1)];
    assert.ok(Math.abs(Math.min(Math.abs(a[0]), Math.abs(a[1])) - 4) < 1e-6);
    assert.ok(Math.abs(Math.min(Math.abs(b[0]), Math.abs(b[1])) - 4) < 1e-6);
  }
});

test('T: a rua que passa é cortada no ponto em que a outra chega', () => {
  const r = montarRede([via([[-60, 0], [0, 0], [60, 0]]), via([[0, 0], [0, 60]])]);
  assert.equal(r.nos.length, 1);
  assert.equal(r.arestas.length, 3);
  assert.equal(r.nos[0].esquinas.length, 3);
  // as duas esquinas de verdade (90°) recuam 6,5 m; o lado reto (180°) não tem esquina
  const retas = r.nos[0].esquinas.filter((c) => c.every(([, z]) => Math.abs(z - c[0][1]) < 1e-6));
  assert.equal(retas.length, 1);
});

test('recortar: pontas exatas e passo de ~3 m', () => {
  const a = recortar([[0, 0], [10, 0], [10, 10]], 2, 18, 3);
  assert.deepEqual(a[0], [2, 0]);
  assert.ok(Math.hypot(a.at(-1)[0] - 10, a.at(-1)[1] - 8) < 1e-9);
  assert.equal(a.length, 7);
});

test('mão única: emenda no mesmo sentido, não em sentidos opostos; a aresta leva mão e faixas', () => {
  const m = (pts) => ({ ...via(pts, 6), mao: 1, fx: 2 });
  const igual = montarRede([m([[0, 0], [50, 0]]), m([[50, 0], [100, 0]])]);
  assert.equal(igual.arestas.length, 1);
  assert.equal(igual.arestas[0].mao, true); assert.equal(igual.arestas[0].fx, 2);
  assert.deepEqual(igual.arestas[0].linha[0], [0, 0]); // continua no sentido do trânsito
  const oposto = montarRede([m([[0, 0], [50, 0]]), m([[100, 0], [50, 0]])]);
  assert.equal(oposto.arestas.length, 2);
});
