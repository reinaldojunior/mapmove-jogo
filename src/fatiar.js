// Divide cada malha de um grupo em pedaços por quadrado de `lado` metros, para a câmera só desenhar os que estão na vista.
// Vale para obra comprida (6 km de elevado numa malha só). Os triângulos e as peças são os mesmos; troca só o agrupamento.
import * as THREE from 'three';

export function fatiar(grupo, lado = 240) {
  const chave = (x, z) => `${Math.floor(x / lado)},${Math.floor(z / lado)}`;
  for (const m of [...grupo.children]) {
    if (!m.isMesh || m.children.length || Array.isArray(m.material)) continue;
    const novos = m.isInstancedMesh ? porPeca(m, chave) : porTriangulo(m, chave); if (!novos || novos.length < 2) continue;
    for (const n of novos) { n.name = m.name; n.castShadow = m.castShadow; n.receiveShadow = m.receiveShadow; n.renderOrder = m.renderOrder; n.position.copy(m.position); n.quaternion.copy(m.quaternion); n.scale.copy(m.scale); grupo.add(n); }
    grupo.remove(m); if (m.isInstancedMesh) m.dispose(); else m.geometry.dispose();
  }
  return grupo;
}

function porPeca(m, chave) {
  const g = new Map(), M = new THREE.Matrix4(), c = new THREE.Color();
  for (let i = 0; i < m.count; i++) { m.getMatrixAt(i, M); const k = chave(M.elements[12], M.elements[14]); if (!g.has(k)) g.set(k, []); g.get(k).push(i); }
  return [...g.values()].map((l) => {
    const n = new THREE.InstancedMesh(m.geometry, m.material, l.length);
    l.forEach((i, j) => { m.getMatrixAt(i, M); n.setMatrixAt(j, M); if (m.instanceColor) { m.getColorAt(i, c); n.setColorAt(j, c); } });
    n.computeBoundingSphere(); return n;
  });
}

function porTriangulo(m, chave) {
  const geo = m.geometry, P = geo.attributes.position, I = geo.index, n = I ? I.count : P.count, em = (i) => (I ? I.getX(i) : i), g = new Map();
  for (let i = 0; i + 2 < n; i += 3) { const a = em(i), b = em(i + 1), c = em(i + 2), k = chave((P.getX(a) + P.getX(b) + P.getX(c)) / 3, (P.getZ(a) + P.getZ(b) + P.getZ(c)) / 3); if (!g.has(k)) g.set(k, []); g.get(k).push(a, b, c); }
  return [...g.values()].map((l) => {
    const novo = new Map(), idx = l.map((i) => { if (!novo.has(i)) novo.set(i, novo.size); return novo.get(i); }), out = new THREE.BufferGeometry();
    for (const [nome, at] of Object.entries(geo.attributes)) { const t = at.itemSize, arr = new at.array.constructor(novo.size * t); for (const [de, para] of novo) for (let k = 0; k < t; k++) arr[para * t + k] = at.array[de * t + k]; out.setAttribute(nome, new THREE.BufferAttribute(arr, t, at.normalized)); }
    out.setIndex(idx); out.computeBoundingSphere(); return new THREE.Mesh(out, m.material);
  });
}
