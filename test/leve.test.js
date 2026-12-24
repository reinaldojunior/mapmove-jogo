// peças repetidas ou paradas da cidade nova viram poucos desenhos, sem sair do lugar
import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { repetirPecas, juntarPecas, soltarPecas, congelar } from '../src/cidade/leve.js';

// triângulos no mundo: [material, x, y, z dos três cantos]. O sentido conta: é ele que diz qual lado aparece
function triangulos(raiz) {
  raiz.updateMatrixWorld(true); const sai = [], v = new THREE.Vector3(), m = new THREE.Matrix4(), k = new THREE.Matrix4();
  raiz.traverse((o) => {
    if (!o.isMesh) return; const g = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry, P = g.attributes.position;
    for (let n = 0; n < (o.isInstancedMesh ? o.count : 1); n++) {
      m.copy(o.matrixWorld); if (o.isInstancedMesh) { o.getMatrixAt(n, k); m.multiply(k); } const vira = m.determinant() < 0 ? [0, 2, 1] : [0, 1, 2];
      for (let i = 0; i < P.count; i += 3) sai.push([o.material.uuid, ...vira.flatMap((e) => v.fromBufferAttribute(P, i + e).applyMatrix4(m).toArray())]);
    }
  });
  return sai;
}
function iguais(antes, depois) { // cada triângulo de antes acha o seu par, a menos de 1 mm
  assert.equal(depois.length, antes.length); const resto = [...depois], giros = [[0, 3, 6], [3, 6, 0], [6, 0, 3]].map((g) => g.flatMap((e) => [e, e + 1, e + 2]));
  for (const a of antes) { const i = resto.findIndex((b) => b[0] === a[0] && giros.some((g) => g.every((e, k) => Math.abs(a[k + 1] - b[e + 1]) < 1e-3))); assert.ok(i >= 0, `sumiu ou saiu do lugar: ${a}`); resto.splice(i, 1); }
}
const malhas = (r) => { let n = 0; r.traverse((o) => { if (o.isMesh) n++; }); return n; };
function cena() {
  const r = new THREE.Group(), cone = new THREE.ConeGeometry(0.3, 0.7, 8), a = new THREE.MeshStandardMaterial(), b = new THREE.MeshBasicMaterial();
  r.position.set(50, 3, -20); r.rotation.y = 0.7;
  for (let i = 0; i < 12; i++) { const g = new THREE.Group(), m = new THREE.Mesh(cone, a); m.scale.setScalar(1 + i / 10); m.castShadow = true; g.position.set(i * 30, i / 5, 7); g.rotation.y = i; g.add(m); r.add(g); }
  for (let i = 0; i < 4; i++) { const m = new THREE.Mesh(new THREE.BoxGeometry(1, 2 + i, 1), b); m.position.set(i, 0, 40); m.scale.x = i === 2 ? -1 : 1; r.add(m); }
  return r;
}

test('iguais num desenho por quadrado, no mesmo lugar e com a mesma sombra', () => {
  const r = cena(), antes = triangulos(r); repetirPecas(r, 120);
  iguais(antes, triangulos(r)); assert.ok(malhas(r) <= 4 + 5, `${malhas(r)} malhas`);
  r.traverse((o) => { if (o.isInstancedMesh) { assert.ok(o.castShadow); assert.ok(o.boundingSphere.radius < 120); } if (o !== r && o.isGroup) assert.ok(o.children.length, 'grupo vazio ficou para trás'); });
});
test('peças paradas: uma malha por material, a espelhada continua virada para fora e a que pisca fica solta', () => {
  const r = cena(), pisca = r.children.at(-1), antes = triangulos(r); juntarPecas(r, [pisca]);
  iguais(antes, triangulos(r)); assert.equal(malhas(r), 3); assert.equal(pisca.parent, r); assert.equal(pisca.matrixAutoUpdate, true);
});
test('soltar libera só o que foi criado aqui: a geometria do modelo é de todo o jogo', () => {
  const r = cena(), cone = r.children[0].children[0].geometry; let doModelo = 0, daqui = 0; cone.addEventListener('dispose', () => doModelo++);
  juntarPecas(repetirPecas(r, 1e6)); r.traverse((o) => { if (o.userData.juntada) o.geometry.addEventListener('dispose', () => daqui++); }); soltarPecas(r);
  assert.equal(doModelo, 0); assert.equal(daqui, 1);
});
test('congelado: fica no lugar e não é mais percorrido a cada quadro', () => {
  const r = cena(), fora = new THREE.Group(); fora.position.x = 10; fora.add(r); const antes = triangulos(fora); congelar(r); let visitas = 0; r.children[0].updateMatrixWorld = () => visitas++;
  fora.updateMatrixWorld(); assert.equal(visitas, 0); iguais(antes, triangulos(fora));
});
