import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as THREE from 'three';
import { ITENS_PADRAO, ehTenis, prenderItem, calcar } from '../src/itensPadrao.js';
import { ITENS } from '../src/loja.js';

const pub = (f) => new URL(`../public/modelos/${f}`, import.meta.url);

test('itens do corredor novo: mesmo encaixe da prancha aprovada e arquivos leves', () => {
  const prancha = JSON.parse(fs.readFileSync(new URL('../docs/personagens/corredor-2026-12/encaixe.json', import.meta.url)));
  for (const [id, cfg] of Object.entries(prancha)) assert.deepEqual(ITENS_PADRAO[id], cfg, id);
  for (const id of Object.keys(ITENS_PADRAO)) {
    assert.ok(ITENS.some((i) => i.id === id), `${id} existe na loja`);
    const arq = ehTenis(id) ? `acessorios/${id}.glb` : `acessorios/padrao/${id.replace(/-dourad[ao]$/, '')}.glb`;
    assert.ok(fs.statSync(pub(arq)).size < 170e3, arq);
  }
  assert.ok(fs.statSync(pub('corredor.glb')).size < 450e3);
});

function boneco() {
  const quadril = new THREE.Bone(); quadril.name = 'Hips'; quadril.position.y = 1;
  const cabeca = new THREE.Bone(); cabeca.name = 'Head'; cabeca.position.y = 0.6; quadril.add(cabeca);
  const geo = () => { const g = new THREE.BoxGeometry(0.2, 0.2, 0.2), n = g.attributes.position.count; g.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(new Array(n * 4).fill(0), 4)); g.setAttribute('skinWeight', new THREE.Float32BufferAttribute(Array.from({ length: n }, () => [1, 0, 0, 0]).flat(), 4)); return g; };
  const model = new THREE.Group(); model.add(quadril); model.updateMatrixWorld(true);
  const esq = new THREE.Skeleton([quadril, cabeca]);
  for (const nome of ['corpo', 'tenis', 'meia']) { const m = new THREE.SkinnedMesh(geo(), new THREE.MeshStandardMaterial({ name: nome })); m.bind(esq, new THREE.Matrix4()); model.add(m); }
  return { model, quadril, cabeca, geo };
}

test('pochete dobra com o corpo: ligada ao mesmo esqueleto e no lugar do osso', () => {
  const { model, quadril, cabeca, geo } = boneco();
  const pochete = new THREE.Group(); pochete.add(new THREE.Mesh(geo(), new THREE.MeshStandardMaterial()));
  const preso = prenderItem(model, ITENS_PADRAO.pochete[0], pochete, 1);
  assert.ok(preso.children[0].isSkinnedMesh);
  quadril.position.set(3, 2, 0); model.updateMatrixWorld(true);
  const c = new THREE.Box3().setFromObject(preso, true).getCenter(new THREE.Vector3());
  assert.ok(c.distanceTo(new THREE.Vector3(3, 2, 0)) < 1e-6, 'acompanha o quadril');
  const bone = new THREE.Group(); bone.add(new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.1, 0.1), new THREE.MeshStandardMaterial()));
  assert.equal(prenderItem(model, ITENS_PADRAO.bone[0], bone, 1).parent, cabeca);
});

test('tênis dele some com o da loja, e a meia de dentro só aparece nessa hora', () => {
  const { model } = boneco(), ve = () => Object.fromEntries(model.children.filter((o) => o.isMesh).map((o) => [o.material.name, o.visible]));
  calcar(model, false); assert.deepEqual(ve(), { corpo: true, tenis: true, meia: false });
  calcar(model, true); assert.deepEqual(ve(), { corpo: true, tenis: false, meia: true });
});
