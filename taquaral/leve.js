// Parque leve: só vai para a placa de vídeo o que pode aparecer na tela. Peça grande (trilho, casas, bancos) é partida em pedaços, cada um com
// a sua caixa, para o recorte da câmera funcionar; peça pequena some quando está longe demais para ser vista.
import * as THREE from 'three';

const copia = (a, b) => { for (const k of ['castShadow', 'receiveShadow', 'renderOrder', 'name', 'customDepthMaterial']) if (a[k] !== undefined) b[k] = a[k]; b.position.copy(a.position); b.quaternion.copy(a.quaternion); b.scale.copy(a.scale); return b; };

// parte uma malha parada em quadras de `lado` metros. Os pedaços usam os mesmos vértices na memória; só a lista de triângulos muda
export function fatiar(m, lado) {
  const L = new Map(), poe = (x, z, i) => { const k = Math.floor(x / lado) + ',' + Math.floor(z / lado); if (!L.has(k)) L.set(k, []); L.get(k).push(i); }, out = [];
  if (Array.isArray(m.material)) return [m];
  if (m.isInstancedMesh) {
    const a = m.instanceMatrix.array, c = m.instanceColor?.array; for (let i = 0; i < m.count; i++) poe(a[i * 16 + 12], a[i * 16 + 14], i);
    if (L.size < 2) return [m];
    for (const I of L.values()) { const p = copia(m, new THREE.InstancedMesh(m.geometry, m.material, I.length)); if (c) p.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(I.length * 3), 3); I.forEach((i, k) => { p.instanceMatrix.array.set(a.subarray(i * 16, i * 16 + 16), k * 16); if (c) p.instanceColor.array.set(c.subarray(i * 3, i * 3 + 3), k * 3); }); p.computeBoundingSphere(); out.push(p); }
  } else {
    const g = m.geometry, P = g.attributes.position, ix = g.index, n = (ix ? ix.count : P.count) / 3, v = (t, k) => (ix ? ix.getX(t * 3 + k) : t * 3 + k);
    for (let t = 0; t < n; t++) { const a = v(t, 0), b = v(t, 1), c = v(t, 2); poe((P.getX(a) + P.getX(b) + P.getX(c)) / 3, (P.getZ(a) + P.getZ(b) + P.getZ(c)) / 3, t); }
    if (L.size < 2) return [m];
    const cx = new THREE.Box3(), q = new THREE.Vector3(); for (const T of L.values()) { const I = new (P.count > 65535 ? Uint32Array : Uint16Array)(T.length * 3); T.forEach((t, i) => { for (let k = 0; k < 3; k++) I[i * 3 + k] = v(t, k); });
      const h = new THREE.BufferGeometry(); for (const k in g.attributes) h.setAttribute(k, g.attributes[k]); h.setIndex(new THREE.BufferAttribute(I, 1)); cx.makeEmpty(); for (const i of I) cx.expandByPoint(q.fromBufferAttribute(P, i)); h.boundingBox = cx.clone(); h.boundingSphere = cx.getBoundingSphere(new THREE.Sphere()); out.push(copia(m, new THREE.Mesh(h, m.material))); }
  }
  const pai = m.parent; if (pai) { pai.remove(m); pai.add(...out); } return out;
}

// some com o que passou do alcance (metros da câmera até a borda da peça). Só para peças paradas cujo `visible` ninguém mais mexe
export function criarRecorte() {
  const L = [], b = new THREE.Box3(); let ux = 1e9, uz = 0, uy = 0, uk = 0; const api = { aperto: 1, itens: L,
    junta(alcance, ...objs) { for (const o of objs.flat()) { o.updateWorldMatrix(true, true); b.makeEmpty(); if (o.isMesh && !o.isInstancedMesh) { o.geometry.boundingBox || o.geometry.computeBoundingBox(); b.copy(o.geometry.boundingBox).applyMatrix4(o.matrixWorld); } else if (o.isInstancedMesh) { o.boundingBox || o.computeBoundingBox(); b.copy(o.boundingBox).applyMatrix4(o.matrixWorld); } else b.setFromObject(o); if (b.isEmpty()) continue; const e = b.getBoundingSphere(new THREE.Sphere()); L.push({ o, x: e.center.x, y: e.center.y, z: e.center.z, r: e.radius, alcance }); } return api; },
    atualizar({ x, y, z }) { if (Math.abs(x - ux) + Math.abs(z - uz) + Math.abs(y - uy) < 2 && uk === api.aperto) return; ux = x; uy = y; uz = z; uk = api.aperto; for (const i of L) i.o.visible = Math.hypot(x - i.x, y - i.y, z - i.z) - i.r < i.alcance * api.aperto; } };
  return api;
}

// distância até a água mais perto que está na tela (Infinity se não há água à vista): decide se o reflexo precisa ser refeito
export function criarVistaDaAgua(agua, lado) {
  const p = agua.geometry.attributes.position, Q = []; for (let i = 0; i < p.count; i += 4) Q.push([p.getX(i) + lado / 2, -(p.getY(i)) - lado / 2]);
  for (const q of Q) q.push(0); const fr = new THREE.Frustum(), m = new THREE.Matrix4(), s = new THREE.Sphere(new THREE.Vector3(), lado * 0.72);
  return (cam) => { fr.setFromProjectionMatrix(m.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse)); const { x, z } = cam.position; let d = Infinity; for (const [a, b] of Q) { const e = Math.hypot(a - x, b - z) - lado * 0.72; if (e >= d) continue; s.center.set(a, agua.position.y, b); if (fr.intersectsSphere(s)) d = Math.max(0, e); } return d; };
}
