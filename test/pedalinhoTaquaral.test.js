import { test } from 'node:test'; import assert from 'node:assert/strict'; import * as THREE from 'three';
import { geoCisne } from '../taquaral/barcos.js';

test('pedalinho de cisne: casco fechado dos dois lados, da popa até a proa', () => {
  const m = new THREE.Mesh(geoCisne(false), new THREE.MeshBasicMaterial({ side: THREE.DoubleSide })), r = new THREE.Raycaster(), W = (x) => 0.84 * Math.sqrt(Math.max(0, 1 - Math.max(0, (x - 0.1) / 1.5) ** 2.7));
  for (const s of [-1, 1]) for (let x = -1.45; x < 1.4; x += 0.05) for (const y of [0.1, 0.21, x < 0.6 ? 0.3 : 0.21]) {
    r.set(new THREE.Vector3(x, y, s * 3), new THREE.Vector3(0, 0, -s)); const h = r.intersectObject(m)[0]; assert.ok(h && Math.abs(h.point.z) > W(x) - 0.12, `buraco em x ${x.toFixed(2)} y ${y} lado ${s}: ${h && h.point.z.toFixed(2)}`);
  }
  // de cima e por trás, como a câmera do jogo: nenhum raio que mira dentro do casco pode chegar na água
  for (const d of [[0, -1, 0], [0.62, -0.5, -0.6], [0.62, -0.5, 0.6], [-0.6, -0.5, -0.6], [-0.6, -0.5, 0.6]]) { const D = new THREE.Vector3(...d).normalize();
    for (let x = -1.45; x < 1.55; x += 0.05) for (let z = -W(x) * 0.9; z <= W(x) * 0.9; z += 0.05) { r.set(new THREE.Vector3(x, 0.19, z).addScaledVector(D, -6), D); assert.ok(r.intersectObject(m)[0], `água à vista em x ${x.toFixed(2)} z ${z.toFixed(2)} olhando por ${d}`); } }
});
