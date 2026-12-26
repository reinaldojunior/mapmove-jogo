// extrai do GLB bruto: textura (png) e triângulos (posição em metros no jogo + uv) para pintar por região
import { NodeIO } from '@gltf-transform/core'; import sharp from 'sharp'; import fs from 'node:fs';
const d = await new NodeIO().read(process.argv[2]), pr = d.getRoot().listMeshes()[0].listPrimitives()[0], P = pr.getAttribute('POSITION').getArray(), U = pr.getAttribute('TEXCOORD_0').getArray(), I = pr.getIndices().getArray();
const t = pr.getMaterial().getBaseColorTexture(); await sharp(t.getImage()).png().toFile(process.argv[3] + '/cor.png'); console.log(t.getSize(), I.length / 3);
fs.writeFileSync(process.argv[3] + '/malha.json', JSON.stringify({ P: [...P].map((v) => +v.toFixed(5)), U: [...U].map((v) => +v.toFixed(6)), I: [...I] }));
