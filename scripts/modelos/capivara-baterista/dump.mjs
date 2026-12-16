// decodifica o GLB e grava posição, uv e índices crus para o Python
import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import draco3d from 'draco3dgltf';
import fs from 'node:fs';
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'draco3d.decoder': await draco3d.createDecoderModule() });
const doc = await io.read(process.argv[2]);
const p = doc.getRoot().listMeshes()[0].listPrimitives()[0];
const pos = p.getAttribute('POSITION').getArray(), uv = p.getAttribute('TEXCOORD_0').getArray(), idx = p.getIndices().getArray();
fs.writeFileSync('pos.f32', Buffer.from(new Float32Array(pos).buffer)); fs.writeFileSync('uv.f32', Buffer.from(new Float32Array(uv).buffer)); fs.writeFileSync('idx.u32', Buffer.from(new Uint32Array(idx).buffer));
for (const t of doc.getRoot().listTextures()) fs.writeFileSync(`tex-${t.getName() || doc.getRoot().listTextures().indexOf(t)}.webp`, t.getImage());
const m = doc.getRoot().listMaterials()[0];
console.log(pos.length / 3, idx.length / 3, m.getBaseColorTexture() && doc.getRoot().listTextures().indexOf(m.getBaseColorTexture()), m.getNormalTexture() && doc.getRoot().listTextures().indexOf(m.getNormalTexture()), m.getMetallicRoughnessTexture() && doc.getRoot().listTextures().indexOf(m.getMetallicRoughnessTexture()), m.getMetallicFactor(), m.getRoughnessFactor());
