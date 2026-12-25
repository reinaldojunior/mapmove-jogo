// posto repintado: node leve.mjs bruto.glb cor.png saida.glb ratio erro lado
import { NodeIO } from '@gltf-transform/core'; import { ALL_EXTENSIONS } from '@gltf-transform/extensions'; import { weld, dedup, prune, textureCompress, simplify, draco } from '@gltf-transform/functions'; import draco3d from 'draco3dgltf'; import sharp from 'sharp'; import fs from 'node:fs'; import { MeshoptSimplifier } from 'meshoptimizer';
const [, , ent, cor, sai, ratio, err, lado] = process.argv, io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'draco3d.decoder': await draco3d.createDecoderModule(), 'draco3d.encoder': await draco3d.createEncoderModule() });
await MeshoptSimplifier.ready; const d = await io.read(ent), r = d.getRoot();
for (const m of r.listMaterials()) { m.getBaseColorTexture().setImage(fs.readFileSync(cor)).setMimeType('image/png'); m.setMetallicFactor(0).setRoughnessFactor(1).setMetallicRoughnessTexture(null).setNormalTexture(null).setEmissiveTexture(null).setEmissiveFactor([0, 0, 0]); }
for (const m of r.listMeshes()) for (const p of m.listPrimitives()) p.setAttribute('NORMAL', null); // sem normais: faces retas
await d.transform(dedup(), weld(), simplify({ simplifier: MeshoptSimplifier, ratio: +ratio, error: +err }), prune(), textureCompress({ encoder: sharp, targetFormat: 'webp', resize: [+lado, +lado], quality: 84 }), draco({ quantizeTexcoord: 12 }));
await io.write(sai, d); console.log(sai.split('/').pop(), 'tri', r.listMeshes()[0].listPrimitives()[0].getIndices().getCount() / 3, 'bytes', fs.statSync(sai).size);
