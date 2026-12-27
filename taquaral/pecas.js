// Ajudas para montar peças em código: junta tudo por cor num material só (cor por vértice).
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const V = (x, y, z) => new THREE.Vector3(x, y, z);
export const matPecas = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.82 });
export const matDuplo = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.85, side: THREE.DoubleSide });

export function pinta(g, cor) {
  if (g.index) g = g.toNonIndexed();
  for (const k of Object.keys(g.attributes)) if (!['position', 'normal'].includes(k)) g.deleteAttribute(k);
  const c = new THREE.Color(cor), n = g.attributes.position.count, a = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) a.set([c.r, c.g, c.b], i * 3);
  g.setAttribute('color', new THREE.BufferAttribute(a, 3)); return g;
}
export const caixa = (w, h, l, [x, y, z], cor, ry = 0) => pinta(new THREE.BoxGeometry(w, h, l).rotateY(ry).translate(x, y, z), cor);
// barra entre dois pontos (tubo de n lados)
export function barra(a, b, r0, cor, r1 = r0, n = 6) {
  const d = b.clone().sub(a), L = d.length(), g = new THREE.CylinderGeometry(r1, r0, L, n, 1).translate(0, L / 2, 0);
  g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d.normalize())).translate(a.x, a.y, a.z); return pinta(g, cor);
}
export const tubo = (pts, r, cor, n = 5) => pinta(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), pts.length * 3, r, n), cor);
// superfície de uma função p(u, v) → Vector3, u e v de 0 a 1
export function malhaDe(p, nu, nv) {
  const pos = [], uv = [], ix = [];
  for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const q = p(i / nu, j / nv); pos.push(q.x, q.y, q.z); uv.push(i / nu, j / nv); }
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = j * (nu + 1) + i, b = a + 1, c = a + nu + 1, d = c + 1; ix.push(a, b, d, a, d, c); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(ix); g.computeVertexNormals(); return g;
}
export function juntar(lista, mat = matPecas) { const m = new THREE.Mesh(mergeGeometries(lista), mat); m.castShadow = m.receiveShadow = true; return m; }
