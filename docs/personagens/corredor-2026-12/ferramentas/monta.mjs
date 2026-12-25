// node monta.mjs base.glb saida.glb "fonte.glb|clipe|novo" ... : junta num boneco só as animações de vários arquivos com o mesmo esqueleto do Meshy
import { NodeIO } from '@gltf-transform/core'; import { ALL_EXTENSIONS } from '@gltf-transform/extensions'; import draco3d from 'draco3dgltf';
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'draco3d.decoder': await draco3d.createDecoderModule(), 'draco3d.encoder': await draco3d.createEncoderModule() });
const [, , base, saida, ...lista] = process.argv, A = await io.read(base), R = A.getRoot(), JA = R.listSkins()[0].listJoints(), buf = R.listBuffers()[0]; for (const a of R.listAnimations()) a.dispose();
const nome = (s) => s.replace(/^mixamorig:?/, '');
for (const it of lista) {
  const [arq, clipe, novo] = it.split('|'), F = await io.read(arq), JF = F.getRoot().listSkins()[0].listJoints(), af = clipe === '*' ? F.getRoot().listAnimations()[0] : F.getRoot().listAnimations().find((a) => a.getName() === clipe); if (!af) throw new Error(`${clipe}: ${F.getRoot().listAnimations().map((a) => a.getName())}`);
  const k = JA[0].getTranslation()[1] / JF[0].getTranslation()[1], na = A.createAnimation(novo || clipe), cop = (acc, e = 1) => { const v = acc.getArray().slice(); if (e !== 1) for (let i = 0; i < v.length; i++) v[i] *= e; return A.createAccessor().setType(acc.getType()).setArray(v).setBuffer(buf); };
  for (const ch of af.listChannels()) { const n = ch.getTargetNode(), p = ch.getTargetPath(), i = JF.indexOf(n); if (i < 0 || p === 'scale' || p === 'weights' || (p === 'translation' && i)) continue; const alvo = JA.find((j) => nome(j.getName()) === nome(n.getName())); if (!alvo) continue;
    const s0 = ch.getSampler(), s = A.createAnimationSampler().setInterpolation(s0.getInterpolation()).setInput(cop(s0.getInput())).setOutput(cop(s0.getOutput(), p === 'translation' ? k : 1)); na.addSampler(s).addChannel(A.createAnimationChannel().setTargetNode(alvo).setTargetPath(p).setSampler(s)); }
}
await io.write(saida, A); console.log(R.listAnimations().map((a) => a.getName() + ' ' + a.listChannels().length).join(', '));
