// node textura.mjs entrada.glb cor.png saida.glb
import { NodeIO } from '@gltf-transform/core'; import { ALL_EXTENSIONS } from '@gltf-transform/extensions'; import draco3d from 'draco3dgltf'; import fs from 'node:fs';
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'draco3d.decoder': await draco3d.createDecoderModule(), 'draco3d.encoder': await draco3d.createEncoderModule() });
const [, , a, c, s] = process.argv, d = await io.read(a); d.getRoot().listTextures()[0].setImage(fs.readFileSync(c)).setMimeType('image/png'); await io.write(s, d);
