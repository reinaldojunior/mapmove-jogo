// node parado.mjs entrada.glb saida.glb : acrescenta "Parado" (em pé, braços soltos, respirando) feito sobre a pose de repouso do esqueleto
import { NodeIO } from '@gltf-transform/core'; import { ALL_EXTENSIONS } from '@gltf-transform/extensions'; import draco3d from 'draco3dgltf'; import { createRequire } from 'node:module'; import { pathToFileURL } from 'node:url';
const THREE = await import(pathToFileURL(process.cwd() + '/node_modules/three/build/three.module.js').href);
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'draco3d.decoder': await draco3d.createDecoderModule(), 'draco3d.encoder': await draco3d.createEncoderModule() });
const [, , ent, sai] = process.argv, A = await io.read(ent), R = A.getRoot(), sk = R.listSkins()[0], J = sk.listJoints(), buf = R.listBuffers()[0], ib = sk.getInverseBindMatrices(); for (const a of R.listAnimations()) if (a.getName() === 'Parado') a.dispose();
// mundo de repouso (bind) de cada osso
const W = new Map(J.map((j, i) => { const m = new THREE.Matrix4().fromArray(ib.getElement(i, [])).invert(), p = new THREE.Vector3(), q = new THREE.Quaternion(), s = new THREE.Vector3(); m.decompose(p, q, s); return [j.getName(), { p, q }]; }));
const pai = new Map(J.map((j) => [j.getName(), J.find((k) => k.listChildren().includes(j))?.getName() || null]));
const g = Math.PI / 180, X = new THREE.Vector3(1, 0, 0), Y = new THREE.Vector3(0, 1, 0), Z = new THREE.Vector3(0, 0, 1), rot = (e, a) => new THREE.Quaternion().setFromAxisAngle(e, a * g);
// ângulo atual do braço com a vertical no repouso: baixa até sobrar 13°
const angBraco = (l) => { const a = W.get(l + 'Arm').p, b = W.get(l + 'Hand').p; return Math.atan2(Math.abs(b.x - a.x), a.y - b.y) / g; };
const N = 17, T = 4, tempos = Float32Array.from({ length: N }, (_, i) => i / (N - 1) * T), out = new Map(J.map((j) => [j.getName(), []]));
for (const t of tempos) { const f = Math.sin(t / T * 2 * Math.PI * 1), r = Math.sin(t / T * 4 * Math.PI); // olhar lento e respiração
  const D = {}; // giro extra de cada osso, em eixos do mundo (x para o lado, y para cima, z para a frente)
  D.Spine02 = rot(X, -0.8); D.Spine = rot(X, -1.5 - 0.9 * r); D.neck = rot(X, 1.2 + 0.5 * r); D.Head = rot(Y, 5 * f).multiply(rot(X, 1.2));
  for (const [l, sg] of [['Left', 1], ['Right', -1]]) { const a = angBraco(l) - 13; D[l + 'Shoulder'] = rot(Z, sg * 1.2 * r); D[l + 'Arm'] = rot(Z, -sg * (a - 0.8 * r)); D[l + 'ForeArm'] = rot(X, -14 - r); D[l + 'Hand'] = rot(X, -4); }
  const Q = new Map(); for (const j of J) { const n = j.getName(), p = pai.get(n), dp = p ? Q.get(p).d : new THREE.Quaternion(), d = (D[n] ? dp.clone().multiply(D[n]) : dp.clone()); Q.set(n, { d }); const w = d.clone().multiply(W.get(n).q), wp = p ? Q.get(p).d.clone().multiply(W.get(p).q) : new THREE.Quaternion(); out.get(n).push(...wp.invert().multiply(w).normalize().toArray()); } }
const an = A.createAnimation('Parado'), tin = A.createAccessor().setType('SCALAR').setArray(tempos).setBuffer(buf);
J.forEach((j) => { let v = Float32Array.from(out.get(j.getName())); const s = A.createAnimationSampler().setInterpolation('LINEAR').setInput(tin).setOutput(A.createAccessor().setType('VEC4').setArray(v).setBuffer(buf)); an.addSampler(s).addChannel(A.createAnimationChannel().setTargetNode(j).setTargetPath('rotation').setSampler(s)); });
await io.write(sai, A); console.log('ângulo do braço no repouso', angBraco('Left').toFixed(0), angBraco('Right').toFixed(0), R.listAnimations().map((a) => a.getName()).join(' '));
