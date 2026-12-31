import test from 'node:test'; import assert from 'node:assert/strict'; import * as THREE from 'three';
import { criarVidaDoFundo } from '../ecologico/fundoVida.js'; import { dentroDoVagao, VAGAO } from '../ecologico/fundo.js';
test('fundo do lago: nada das plantas, pedras e peixes dentro do vagão, e nenhuma medida inválida, nos três níveis', () => {
  globalThis.document ??= { createElement: () => ({ getContext: () => new Proxy({}, { get: () => () => ({ addColorStop() {} }) }) }) };
  for (const nivel of [0, 1, 2]) { const v = criarVidaDoFundo({ nivel, uTempo: { value: 0 }, pele: () => new THREE.MeshStandardMaterial() }), eu = new THREE.Vector3(VAGAO.x + 7, -63, VAGAO.z + 5), m = new THREE.Matrix4(), p = new THREE.Vector3(); for (let i = 0; i < 90; i++) v.atualizar(1 / 30, eu); let n = 0;
    v.grupo.traverse((o) => { if (!o.isInstancedMesh) return; for (let i = 0; i < o.count; i++) { o.getMatrixAt(i, m); assert.ok(m.elements.every(Number.isFinite), o.name); p.setFromMatrixPosition(m); assert.ok(!dentroDoVagao(p.x, p.y, p.z), `${o.name} dentro do vagão`); n++; } }); assert.ok(n > 40, `nível ${nivel}: ${n}`); }
});
