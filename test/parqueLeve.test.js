import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as THREE from 'three';
import { fatiar, criarRecorte } from '../taquaral/leve.js';
import { criarMedidor, comecar, PASSOS } from '../taquaral/desempenho.js';
import { noPoligono } from '../taquaral/mundo.js';

const D = JSON.parse(fs.readFileSync(new URL('../public/taquaral/parque.json', import.meta.url)));
test('parque leve: dentro do contorno dá o mesmo resultado da conta simples', () => {
  const simples = (x, z, p) => { let d = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) { const [a, b] = p[i], [c, e] = p[j]; if ((b > z) !== (e > z) && x < (c - a) * (z - b) / (e - b) + a) d = !d; } return d; };
  let s = 7; const R = () => (s = s * 16807 % 2147483647) / 2147483647; for (const p of [D.limite, ...D.area.map((o) => o.p)]) { const xs = p.map((q) => q[0]), zs = p.map((q) => q[1]), a = Math.min(...xs) - 5, b = Math.max(...xs) + 5, c = Math.min(...zs) - 5, d = Math.max(...zs) + 5; for (let i = 0; i < 400; i++) { const x = a + R() * (b - a), z = i % 9 ? c + R() * (d - c) : zs[i % zs.length]; assert.equal(noPoligono(x, z, p), simples(x, z, p), `${x} ${z}`); } }
});
test('parque leve: partir uma peça não perde nem repete triângulo, cor ou instância', () => {
  const g = new THREE.PlaneGeometry(400, 400, 20, 20).rotateX(-Math.PI / 2), pai = new THREE.Group(), m = new THREE.Mesh(g, new THREE.MeshBasicMaterial()); pai.add(m); const L = fatiar(m, 90), chave = (q) => { const P = q.geometry.attributes.position, I = q.geometry.index, k = []; for (let t = 0; t < I.count; t += 3) k.push([0, 1, 2].map((i) => [P.getX(I.getX(t + i)), P.getZ(I.getX(t + i))].join()).join('|')); return k; };
  assert.ok(L.length > 9 && pai.children.length === L.length && !pai.children.includes(m)); const juntos = L.flatMap(chave).sort(); m.geometry = new THREE.PlaneGeometry(400, 400, 20, 20).rotateX(-Math.PI / 2); assert.deepEqual(juntos, chave(m).sort()); for (const q of L) assert.ok(q.geometry.boundingSphere.radius < 100);
  const N = 300, im = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshBasicMaterial(), N), M = new THREE.Matrix4(); for (let i = 0; i < N; i++) { im.setMatrixAt(i, M.makeTranslation((i * 37) % 500, 0, (i * 91) % 500)); im.setColorAt(i, new THREE.Color(i / N, 0, 0)); } pai.add(im); const K = fatiar(im, 120); assert.equal(K.reduce((s, q) => s + q.count, 0), N); const c = new THREE.Color(); for (const q of K) for (let i = 0; i < q.count; i++) { q.getMatrixAt(i, M); q.getColorAt(i, c); const n = Math.round(c.r * N); assert.equal(M.elements[12], (n * 37) % 500); assert.equal(M.elements[14], (n * 91) % 500); }
});
test('parque leve: peça some longe e volta perto', () => { const m = new THREE.Mesh(new THREE.BoxGeometry(2, 2, 2), new THREE.MeshBasicMaterial()); m.position.set(100, 0, 0); const r = criarRecorte().junta(50, m); r.atualizar({ x: 0, y: 0, z: 0 }); assert.equal(m.visible, false); r.atualizar({ x: 60, y: 0, z: 0 }); assert.equal(m.visible, true); });

const roda = (M, fps, seg) => { const mudou = []; for (let t = 0; t < seg; t += 1 / fps) { const p = M.quadro(1 / fps); if (p !== null) mudou.push(p); } return mudou; };
test('qualidade automática: desce no aparelho lento, para quando fica liso e não fica subindo e descendo', () => {
  const M = criarMedidor(); assert.deepEqual(roda(M, 60, 60), []); assert.deepEqual(roda(M, 35, 5), [1]); assert.deepEqual(roda(M, 60, 60), []); const X = criarMedidor(); assert.deepEqual(roda(X, 15, 30), [2, 3]); assert.equal(X.passo, PASSOS.length - 1); assert.deepEqual(roda(criarMedidor(), 2.4, 30), [2, 3]); // lentíssimo também conta
});
test('qualidade automática: sobe com folga se a qualidade baixa veio da visita anterior', () => { const M = criarMedidor(2); assert.deepEqual(roda(M, 60, 40), [1, 0]); });
test('qualidade automática: aparelho preso em 30 quadros (economia de bateria) não perde qualidade à toa', () => { const M = criarMedidor(); assert.deepEqual(roda(M, 30, 40), [1, 0]); assert.ok(M.trava()); });
test('qualidade automática: travada de carregamento ou volta de outra aba não conta', () => { const M = criarMedidor(); for (let i = 0; i < 20; i++) { assert.equal(M.quadro(1.5), null); roda(M, 60, 1); } assert.equal(M.passo, 0); });
test('qualidade automática: o que fica guardado vale na próxima visita', () => {
  const S = 7 * 864e5; for (const t of [null, '', '{x', '{"n":9,"p":0}', '{"n":1,"p":7}']) assert.deepEqual(comecar(t, 1, 0), { n: 1, p: 0, ate: 0 });
  assert.deepEqual(comecar('{"n":1,"p":1}', 1, 5), { n: 1, p: 1, ate: 0 }); assert.deepEqual(comecar('{"n":1,"p":3}', 1, 5), { n: 2, p: 0, ate: 5 + S }); assert.deepEqual(comecar(`{"n":2,"p":0,"ate":${S}}`, 1, 9), { n: 2, p: 0, ate: S }); assert.deepEqual(comecar(`{"n":2,"p":0,"ate":${S}}`, 1, S + 1), { n: 1, p: 1, ate: S });
});
