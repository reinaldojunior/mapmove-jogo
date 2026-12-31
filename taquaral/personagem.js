// O corredor do parque é o personagem escolhido no jogo, com os itens da loja que ele está usando. Só lê o perfil do aparelho: nada aqui grava.
import * as THREE from 'three';
import { PERSONAGENS } from '../src/personagens.js';
import { lerPerfil } from '../src/perfil.js';
import { itensDoCorpo, ehTenis, carregarItemPadrao, prenderItem, calcar, OUTRA_COR, pintarItem } from '../src/itensPadrao.js';
import { preencherBordas } from '../src/textura.js';

const NA_CABECA = /^(bone|viseira|viseira-dourada|bandana)$/, NO_ROSTO = /^oculos/;
// quem é e o que veste; `quem` (endereço) serve para teste e vale mais que o perfil
export function escolhido(texto, quem = null) {
  const perfil = lerPerfil(texto), id = [quem, perfil.personagem, 'portal'].find((k) => k && Object.hasOwn(PERSONAGENS, k)), pers = PERSONAGENS[id], itens = itensDoCorpo(pers.padrao);
  return { id, pers, capacete: pers.humano !== false, itens: [...new Set(Object.values(perfil.usando || {}))].filter((k) => typeof k === 'string' && Object.hasOwn(itens, k)) };
}
// pele e roupa foscas e sem a borda branca do atlas, como na corrida; meia e tênis do próprio corpo dividem a mesma imagem
export function prepararCorpo(o) {
  const usam = new Map(); o.traverse((m) => { if (m.isMesh) for (const t of [].concat(m.material)) if (t.map) usam.set(t.map, [...(usam.get(t.map) || []), m.geometry]); });
  o.traverse((m) => { if (!m.isMesh) return; m.castShadow = true; m.receiveShadow = true; m.frustumCulled = false; for (const t of [].concat(m.material)) { preencherBordas([t.map], usam.get(t.map) || [m.geometry], 8); t.normalMap = null; t.metalness = 0; t.metalnessMap = null; t.roughness = 0.9; t.envMapIntensity = 0.8; } });
}
// o modelo do tênis vem fora de medida: centro no zero e comprimento 1, como na corrida
async function tenis(loader, id) {
  const m = (await loader.loadAsync(`/modelos/acessorios/${OUTRA_COR[id] || id}.glb`)).scene; if (OUTRA_COR[id]) await pintarItem(m, `/modelos/acessorios/${id}.webp`);
  m.updateMatrixWorld(true); const box = new THREE.Box3().setFromObject(m, true), t = box.getSize(new THREE.Vector3()), u = new THREE.Group(); m.position.sub(box.getCenter(new THREE.Vector3())); u.add(m); u.scale.setScalar(1 / Math.max(t.x, t.y, t.z, 1e-6)); m.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.frustumCulled = false; } }); return u;
}
// veste os itens no modelo parado; h = altura do personagem nas unidades do arquivo. Item que não baixar fica de fora
export async function vestirItens(loader, modelo, h, { pers, itens }) {
  const M = await Promise.all(itens.map((id) => (ehTenis(id) ? tenis(loader, id) : carregarItemPadrao(loader, id, pers.padrao)).catch(() => null))), cabeca = [], rosto = [], v = new THREE.Vector3(); modelo.updateMatrixWorld(true); const esc = modelo.getWorldScale(new THREE.Vector3()).x;
  itens.forEach((id, k) => { if (!M[k]) return; for (const cfg of itensDoCorpo(pers.padrao)[id]) { const osso = modelo.getObjectByName(cfg.osso), preso = osso && prenderItem(modelo, cfg, M[k], h * esc / osso.getWorldScale(v).x); if (preso && NA_CABECA.test(id)) cabeca.push(preso); if (preso && NO_ROSTO.test(id)) rosto.push(preso); } });
  calcar(modelo, itens.some((id, k) => ehTenis(id) && M[k])); return { cabeca, rosto };
}

// centro do capacete no osso da cabeça, em alturas do personagem: medido no Corredor Mapmove (68% do caminho até o alto da cabeça) e levado para os outros
// pelo encaixe dos óculos da loja, que já segue o rosto de cada um
export function centroDoCapacete(corpo, alto = [0, 0.137, 0]) {
  const c = itensDoCorpo(corpo).oculos[0], g = Math.PI / 180, q = new THREE.Quaternion().setFromEuler(new THREE.Euler(...c.rot.map((k) => k * g)));
  return new THREE.Vector3(...alto).multiplyScalar(0.68).multiply(new THREE.Vector3(...(c.esc || [1, 1, 1]))).multiplyScalar(c.tam).applyQuaternion(q).add(new THREE.Vector3(...c.pos));
}
