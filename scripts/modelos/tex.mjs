// Recomprime todas as texturas em WebP com perda (e limita a 1024 px). uso: node tex.mjs entrada.glb saida.glb [qualidade=80]
import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { textureCompress } from '@gltf-transform/functions';
import draco3d from 'draco3dgltf';
import sharp from 'sharp';

const [entrada, saida, q = '80'] = process.argv.slice(2);
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({
  'draco3d.decoder': await draco3d.createDecoderModule(), 'draco3d.encoder': await draco3d.createEncoderModule() });
const doc = await io.read(entrada);
await doc.transform(textureCompress({ encoder: sharp, targetFormat: 'webp', quality: +q, resize: [1024, 1024] }));
await io.write(saida, doc);
for (const t of doc.getRoot().listTextures()) console.log(t.getMimeType(), Math.round(t.getImage().byteLength / 1024) + ' KB');
