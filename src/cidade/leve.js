// Cidade nova: menos objetos soltos na cena. No celular o gargalo é o processador percorrer milhares de objetos e mandar um desenho
// para cada um (medido: 3 mil objetos e 500 desenhos por quadro no km 12,3), e boa parte são peças iguais ou paradas: cones,
// fiscais, postes, comércios do mapa e as 87 peças da picape do cronômetro. Aqui elas são juntadas sem mudar o que aparece na tela.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

// luz somada ao chão (vitrines, postes da praça): a neblina comum a deixaria da cor da neblina; aqui ela apaga com a distância, na mesma medida
export function apagarNaNeblina(m) {
  const longe = { value: new THREE.Vector2(220, 2400) };
  m.material.onBeforeCompile = (sh) => {
    sh.uniforms.uLonge = longe; sh.vertexShader = 'varying float vLonge;\n' + sh.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\n vLonge = -mvPosition.z;');
    sh.fragmentShader = 'uniform vec2 uLonge; varying float vLonge;\n' + sh.fragmentShader.replace('#include <opaque_fragment>', 'outgoingLight *= 1.0 - smoothstep(uLonge.x * 0.5, uLonge.x + (uLonge.y - uLonge.x) * 0.22, vLonge);\n #include <opaque_fragment>');
  };
  m.material.customProgramCacheKey = () => 'luz-no-chao'; m.onBeforeRender = (r, cena) => { if (cena.fog) longe.value.set(Math.abs(cena.fog.near), cena.fog.far); }; return m;
}
const solta = (o) => o.isMesh && !o.isInstancedMesh && !o.isSkinnedMesh && !Array.isArray(o.material) && o.visible && !o.children.length;
const sombras = (o) => `${+o.castShadow}${+o.receiveShadow}${o.renderOrder}`;
function podar(o, raiz) { // tira a peça e os grupos que ficaram vazios
  let p = o.parent; p.remove(o);
  while (p && p !== raiz && !p.children.length && !p.isMesh) { const q = p.parent; q.remove(p); p = q; }
}
function parar(o) { o.updateMatrix(); o.matrixAutoUpdate = false; }

// peças com a mesma geometria e o mesmo material: um desenho por quadrado de `celula` metros (o que está fora da tela continua cortado)
export function repetirPecas(raiz, celula = 120) {
  raiz.updateMatrixWorld(true);
  const inv = raiz.matrixWorld.clone().invert(), por = new Map(), m4 = new THREE.Matrix4();
  raiz.traverse((o) => {
    if (!solta(o)) return; const e = o.matrixWorld.elements, k = `${o.geometry.uuid}|${o.material.uuid}|${sombras(o)}|${Math.floor(e[12] / celula)},${Math.floor(e[14] / celula)}`;
    if (!por.has(k)) por.set(k, []); por.get(k).push(o);
  });
  for (const l of por.values()) {
    if (l.length < 2) continue;
    const a = l[0], im = new THREE.InstancedMesh(a.geometry, a.material, l.length);
    l.forEach((o, i) => { im.setMatrixAt(i, m4.multiplyMatrices(inv, o.matrixWorld)); podar(o, raiz); });
    im.castShadow = a.castShadow; im.receiveShadow = a.receiveShadow; im.renderOrder = a.renderOrder; im.computeBoundingSphere(); parar(im); raiz.add(im);
  }
  return raiz;
}

// peças paradas de um objeto: uma malha por material. fica: as que continuam soltas (piscam ou mudam de textura)
export function juntarPecas(raiz, fica = []) {
  raiz.updateMatrixWorld(true);
  const inv = raiz.matrixWorld.clone().invert(), por = new Map(), m4 = new THREE.Matrix4();
  raiz.traverse((o) => { if (!solta(o) || fica.includes(o)) return; const k = `${o.material.uuid}|${sombras(o)}`; if (!por.has(k)) por.set(k, []); por.get(k).push(o); });
  for (const l of por.values()) {
    if (l.length < 2) continue;
    const a = l[0], usa = ['position', 'normal', ...(a.material.map ? ['uv'] : []), ...(a.material.vertexColors ? ['color'] : [])];
    if (l.some((o) => usa.some((n) => !o.geometry.attributes[n]))) continue;
    const g = mergeGeometries(l.map((o) => {
      const de = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry, s = new THREE.BufferGeometry();
      for (const n of usa) { const at = de.attributes[n], k = at.itemSize, v = new Float32Array(at.count * k); for (let i = 0; i < at.count; i++) for (let c = 0; c < k; c++) v[i * k + c] = at.getComponent(i, c); s.setAttribute(n, new THREE.BufferAttribute(v, k)); }
      s.applyMatrix4(m4.multiplyMatrices(inv, o.matrixWorld));
      if (m4.determinant() < 0) for (const n of usa) { const at = s.attributes[n]; for (let i = 0; i < at.count; i += 3) for (let c = 0; c < at.itemSize; c++) { const q = at.getComponent(i + 1, c); at.setComponent(i + 1, c, at.getComponent(i + 2, c)); at.setComponent(i + 2, c, q); } } // peça espelhada: mantém a face para fora
      return s;
    }));
    const m = new THREE.Mesh(g, a.material); m.castShadow = a.castShadow; m.receiveShadow = a.receiveShadow; m.renderOrder = a.renderOrder; m.userData.juntada = true;
    for (const o of l) podar(o, raiz); parar(m); raiz.add(m);
  }
  return raiz;
}

// memória do que foi juntado aqui (as geometrias dos modelos são de todo o jogo e ficam)
export function soltarPecas(raiz) { raiz.traverse((o) => { if (o.isInstancedMesh) o.dispose(); else if (o.userData.juntada) o.geometry.dispose(); }); }

// o que nunca sai do lugar: calcula as posições uma vez e o jogo não percorre mais o grupo a cada quadro para refazer a conta
export function congelar(raiz) { raiz.updateWorldMatrix(true, true); raiz.updateMatrixWorld = () => {}; return raiz; }
