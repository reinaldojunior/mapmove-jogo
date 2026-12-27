import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { soltarModelo, GUARDADOS } from '../src/vitrine.js';

test('vitrine: boneco que sai da memória solta malha, textura e material', () => {
  const mapa = new THREE.Texture(), mat = new THREE.MeshStandardMaterial({ map: mapa }), geo = new THREE.BoxGeometry(), g = new THREE.Group(), soltos = [];
  for (const [n, o] of Object.entries({ mapa, mat, geo })) o.addEventListener('dispose', () => soltos.push(n));
  g.add(new THREE.Mesh(geo, mat)); g.add(new THREE.Group());
  soltarModelo(g);
  assert.deepEqual(soltos.sort(), ['geo', 'mapa', 'mat']);
  assert.ok(GUARDADOS >= 2 && GUARDADOS <= 6);
});
