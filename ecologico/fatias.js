// Malhas que cobrem o parque inteiro (muros, árvores, terreno, sombra dos fios) iam para a placa de vídeo inteiras em todo quadro, e outra vez no mapa de sombras.
// Aqui cada uma vira pedaços de `lado` metros com os mesmos vértices (só o índice é novo): a placa desenha os que estão na frente da lente e, no mapa de sombras, os que estão perto. A aparência não muda.
import * as THREE from 'three';

export function fatiar(o, lado = 240) {
  const g = o.geometry, p = g.attributes.position, ix = g.index, n = ix ? ix.count : p.count, por = new Map(), i = (k) => (ix ? ix.getX(k) : k);
  for (let k = 0; k + 2 < n; k += 3) { const a = i(k), b = i(k + 1), c = i(k + 2), q = Math.floor((p.getX(a) + p.getX(b) + p.getX(c)) / 3 / lado + 0.5) * 4096 + Math.floor((p.getZ(a) + p.getZ(b) + p.getZ(c)) / 3 / lado + 0.5); /* o meio de um pedaço cai na pista de skate, não a emenda */ let l = por.get(q); if (!l) por.set(q, l = []); l.push(a, b, c); }
  if (por.size < 2) return null; const v = new THREE.Vector3(), pedacos = [];
  for (const l of por.values()) {
    const f = new THREE.BufferGeometry(); for (const k in g.attributes) f.setAttribute(k, g.attributes[k]); f.setIndex(new THREE.BufferAttribute(p.count > 65535 ? new Uint32Array(l) : new Uint16Array(l), 1));
    const cx = new THREE.Box3(); for (const k of l) cx.expandByPoint(v.fromBufferAttribute(p, k)); f.boundingBox = cx; f.boundingSphere = cx.getBoundingSphere(new THREE.Sphere());
    const m = new THREE.Mesh(f, o.material); Object.assign(m, { name: o.name, castShadow: o.castShadow, receiveShadow: o.receiveShadow, renderOrder: o.renderOrder, onBeforeRender: o.onBeforeRender, onAfterRender: o.onAfterRender }); if (o.customDepthMaterial) m.customDepthMaterial = o.customDepthMaterial; m.userData.fatia = true; pedacos.push(m);
  }
  const vazia = new THREE.BufferGeometry(); vazia.setAttribute('position', new THREE.BufferAttribute(new Float32Array(3), 3)); vazia.setIndex([]); vazia.boundingSphere = g.boundingSphere; o.userData.inteira = g; o.geometry = vazia; o.layers.disableAll();
  o.add(...pedacos); return pedacos; // a peça continua na cena, sem nada para desenhar: quem a esconde ou a muda de lugar leva os pedaços junto
}
export function fatiarCena(cena, { minimo = 30000, raio = 150, lado = 240 } = {}) {
  const L = [], feitas = []; cena.traverse((o) => { if (!o.isMesh || o.isInstancedMesh || o.isSkinnedMesh || Array.isArray(o.material) || !o.frustumCulled || o.userData.fatia || !o.geometry.attributes.position) return; const g = o.geometry; if (g.morphAttributes.position || g.drawRange.count !== Infinity || (g.index ? g.index.count : g.attributes.position.count) / 3 < minimo) return; if (!g.boundingSphere) g.computeBoundingSphere(); if (g.boundingSphere.radius > raio) L.push(o); });
  for (const o of L) { const q = fatiar(o, lado); if (q) feitas.push(...q); } return feitas;
}
