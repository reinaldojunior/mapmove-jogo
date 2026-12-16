// separa as peças (componentes) em malhas próprias e reduz cada uma: node partes.mjs in.glb out.glb "kit:1:R,cabeca:4:R,..." 
import { NodeIO, Document } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { weld, simplify, prune, dedup } from '@gltf-transform/functions';
import { MeshoptSimplifier } from 'meshoptimizer';
import draco3d from 'draco3dgltf';
import fs from 'node:fs';
const [, , ENT, SAI, LISTA] = process.argv;
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'draco3d.decoder': await draco3d.createDecoderModule(), 'draco3d.encoder': await draco3d.createEncoderModule() });
const doc = await io.read(ENT);
const root = doc.getRoot(), mesh0 = root.listMeshes()[0], p0 = mesh0.listPrimitives()[0], cena = root.listScenes()[0];
const pos = p0.getAttribute('POSITION').getArray(), uv = p0.getAttribute('TEXCOORD_0').getArray(), idx = p0.getIndices().getArray();
const lab = new Uint8Array(fs.readFileSync('trilab.lab'));
const buf = root.listBuffers()[0];
for (const it of LISTA.split(',')) {
  const [nome, c, razao] = it.split(':');
  const map = new Int32Array(pos.length / 3).fill(-1), P = [], U = [], I = [];
  for (let t = 0; t < idx.length / 3; t++) if (lab[t] === +c) for (let k = 0; k < 3; k++) {
    const v = idx[t * 3 + k]; if (map[v] < 0) { map[v] = P.length / 3; P.push(pos[v * 3], pos[v * 3 + 1], pos[v * 3 + 2]); U.push(uv[v * 2], uv[v * 2 + 1]); } I.push(map[v]);
  }
  const prim = doc.createPrimitive().setMaterial(p0.getMaterial())
    .setAttribute('POSITION', doc.createAccessor().setType('VEC3').setArray(new Float32Array(P)).setBuffer(buf))
    .setAttribute('TEXCOORD_0', doc.createAccessor().setType('VEC2').setArray(new Float32Array(U)).setBuffer(buf))
    .setIndices(doc.createAccessor().setType('SCALAR').setArray(new Uint32Array(I)).setBuffer(buf));
  const m = doc.createMesh(nome).addPrimitive(prim); m.setExtras({ razao: +razao });
  cena.addChild(doc.createNode(nome).setMesh(m));
}
for (const n of root.listNodes()) if (n.getMesh() === mesh0) n.dispose();
mesh0.dispose();
await doc.transform(prune(), weld());
await MeshoptSimplifier.ready;
for (const m of root.listMeshes()) {
  const r = m.getExtras().razao;
  const d2 = new Document(); // simplify por malha: usa a função no documento todo filtrando por nome
  const antes = m.listPrimitives()[0].getIndices().getCount() / 3;
  const { simplifyPrimitive } = await import('@gltf-transform/functions');
  simplifyPrimitive(m.listPrimitives()[0], { simplifier: MeshoptSimplifier, ratio: r, error: +(process.env.ERRO || 0.002), lockBorder: false });
  console.log(m.getName(), antes, '->', m.listPrimitives()[0].getIndices().getCount() / 3);
}
await doc.transform(prune(), dedup());
root.listExtensionsUsed().forEach((e) => { if (e.extensionName === 'KHR_draco_mesh_compression') e.dispose(); });
await io.write(SAI, doc);
console.log('ok', (fs.statSync(SAI).size / 1e6).toFixed(2), 'MB');
