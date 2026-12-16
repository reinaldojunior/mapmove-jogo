// tampa escura logo abaixo do piso do palco: aparece só nos furos deixados pelas pernas extras
import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import draco3d from 'draco3dgltf';
import fs from 'node:fs';
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'draco3d.decoder': await draco3d.createDecoderModule(), 'draco3d.encoder': await draco3d.createEncoderModule() });
const doc = await io.read(process.argv[2]);
const v = JSON.parse(fs.readFileSync('remendo.json')), Y = 0.126, buf = doc.getRoot().listBuffers()[0];
const P = [0, Y, 0], N = [0, 1, 0], I = [];
const cx = v.reduce((s, p) => s + p[0], 0) / v.length, cz = v.reduce((s, p) => s + p[1], 0) / v.length; P[0] = cx; P[2] = cz;
v.forEach(([x, z]) => { P.push(x, Y, z); N.push(0, 1, 0); });
for (let i = 0; i < v.length; i++) { const a = 1 + i, b = 1 + ((i + 1) % v.length); I.push(0, b, a); } // sentido anti-horário visto de cima
const mat = doc.createMaterial('palcoFundo').setBaseColorFactor([0.07, 0.075, 0.085, 1]).setRoughnessFactor(0.75).setMetallicFactor(0);
const prim = doc.createPrimitive().setMaterial(mat)
  .setAttribute('POSITION', doc.createAccessor().setType('VEC3').setArray(new Float32Array(P)).setBuffer(buf))
  .setAttribute('NORMAL', doc.createAccessor().setType('VEC3').setArray(new Float32Array(N)).setBuffer(buf))
  .setIndices(doc.createAccessor().setType('SCALAR').setArray(new Uint16Array(I)).setBuffer(buf));
doc.getRoot().listNodes().find((n) => n.getName() === 'bateria').getMesh().addPrimitive(prim);
await io.write(process.argv[3], doc);
