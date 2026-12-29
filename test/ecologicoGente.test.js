import test from 'node:test'; import assert from 'node:assert/strict'; import { readFileSync } from 'node:fs'; import * as THREE from 'three';
import { JEITOS, escolher } from '../ecologico/sentados.js'; import { lerLugar } from '../ecologico/lugar.js'; import { aconchegar } from '../ecologico/vegetacao.js'; import { SENTADOS } from '../ecologico/orquestra-poses.js';
const le = (f) => JSON.parse(readFileSync(new URL(`../public/${f}`, import.meta.url), 'utf8'));
test('sentados: cada jeito tem movimento para homem e mulher, e o laço fecha', () => {
  const M = le('ecologico/sentados.json'); assert.deepEqual(Object.keys(SENTADOS).sort(), [...JEITOS].sort());
  for (const g of 'mf') for (const j of JEITOS) { const c = M[`${g}_senta_${j}`], R = new Int16Array(new Uint8Array(Buffer.from(c.r, 'base64')).buffer), N = 96; assert.equal(R.length, c.n * N); for (let i = 0; i < 24; i++) { let d = 0; for (let k = 0; k < 4; k++) d += R[i * 4 + k] / 32767 * R[(c.n - 1) * N + i * 4 + k] / 32767; assert.ok(Math.abs(d) > 0.9995, `${j} osso ${i}`); } }
});
test('sentados: um conversa e o outro ouve, virados um para o outro; na plateia ninguém apoia a mão atrás', () => {
  const L = Array.from({ length: 40 }, (_, i) => ({ x: Math.floor(i / 2) * 5 + (i % 2) * 0.8, y: 1, z: 0, ang: 0, degrau: true })), { jeitos, par } = escolher(L); let n = 0;
  par.forEach((k, i) => { if (k < 0) return; n++; assert.equal(par[k], i); assert.notEqual(jeitos[i].slice(0, 5), jeitos[k].slice(0, 5)); assert.equal(jeitos[i].slice(-2), L[k].x > L[i].x ? '_e' : '_d'); }); assert.ok(n > 20 && n < 40);
  assert.ok(new Set(jeitos).size >= 6); assert.ok(!escolher(L, () => true).jeitos.includes('largado')); assert.ok(!escolher(L.map((p) => ({ ...p, degrau: false }))).jeitos.includes('largado'));
});
test('lugar guardado: volta onde parou; texto estragado ou lugar que não serve começa na pista', () => {
  assert.deepEqual(lerLugar('{"x":300.5,"z":40,"giro":1.2}'), { x: 300.5, z: 40, giro: 1.2 }); for (const t of [null, '', 'xx', '{}', '{"x":"1","z":2,"giro":0}', '{"x":null,"z":2,"giro":0}']) assert.equal(lerLugar(t), null); assert.equal(lerLugar('{"x":1,"z":2,"giro":0}', () => false), null);
});
test('copa: folha sozinha no ar encosta nas vizinhas; as juntas não se mexem', () => {
  const o = new THREE.Vector3(), K = Array.from({ length: 12 }, (_, i) => [Math.cos(i) * 0.4, Math.sin(i) * 0.4, (i % 3) * 0.1, o, 0.8]); K.push([0, 2.2, 0, o, 0.8]);
  const P = new Float32Array(K.length * 18); K.forEach((k, i) => { for (let v = 0; v < 6; v++) P.set(k.slice(0, 3), i * 18 + v * 3); }); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); const antes = P.slice();
  assert.equal(aconchegar(g, K), 1); assert.ok(P[12 * 18 + 1] < 1.1); assert.deepEqual(P.slice(0, 12 * 18), antes.slice(0, 12 * 18));
});
