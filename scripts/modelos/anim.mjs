// Copia animações de um GLB (fonte) para outro (alvo) com o mesmo esqueleto de 24 ossos (mesma ordem, nomes
// diferentes, ex.: Meshy "Hips" x Mixamo "mixamorig:Hips"). Rotações valem igual; a translação só no quadril,
// na proporção da altura de repouso do quadril.
// uso: node anim.mjs alvo.glb fonte.glb saida.glb clipe1,clipe2,... [manter=Walking,...]
import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import draco3d from 'draco3dgltf';

const [alvoArq, fonteArq, saida, clipesS, manterS = ''] = process.argv.slice(2);
const clipes = clipesS.split(','), manter = manterS.split(',').filter(Boolean);
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({
  'draco3d.decoder': await draco3d.createDecoderModule(), 'draco3d.encoder': await draco3d.createEncoderModule() });
const alvo = await io.read(alvoArq), fonte = await io.read(fonteArq);
const ossosA = alvo.getRoot().listSkins()[0].listJoints(), ossosF = fonte.getRoot().listSkins()[0].listJoints();
if (ossosA.length !== ossosF.length) throw new Error(`esqueletos diferentes: ${ossosA.length} x ${ossosF.length}`);
const mapa = new Map(ossosF.map((o, i) => [o, ossosA[i]]));
const k = ossosA[0].getTranslation()[1] / ossosF[0].getTranslation()[1];
const buf = alvo.getRoot().listBuffers()[0];

// tira as animações do alvo que não ficam
for (const a of alvo.getRoot().listAnimations()) if (!manter.includes(a.getName())) a.dispose();

for (const nome of clipes) {
  const af = fonte.getRoot().listAnimations().find((a) => a.getName() === nome);
  if (!af) throw new Error('clipe não existe na fonte: ' + nome);
  const na = alvo.createAnimation(nome);
  const cache = new Map();
  const copia = (acc, escala = 1) => {
    const chave = acc.getName() + '|' + escala + '|' + acc.getCount();
    if (cache.has(acc) && escala === 1) return cache.get(acc);
    const arr = acc.getArray().slice(); if (escala !== 1) for (let i = 0; i < arr.length; i++) arr[i] *= escala;
    const novo = alvo.createAccessor().setType(acc.getType()).setArray(arr).setBuffer(buf);
    if (escala === 1) cache.set(acc, novo);
    return novo;
  };
  for (const ch of af.listChannels()) {
    const noF = ch.getTargetNode(), caminho = ch.getTargetPath(), noA = mapa.get(noF);
    if (!noA || caminho === 'scale' || caminho === 'weights') continue;
    if (caminho === 'translation' && noF !== ossosF[0]) continue;
    const sf = ch.getSampler();
    const s = alvo.createAnimationSampler().setInterpolation(sf.getInterpolation())
      .setInput(copia(sf.getInput())).setOutput(copia(sf.getOutput(), caminho === 'translation' ? k : 1));
    na.addSampler(s).addChannel(alvo.createAnimationChannel().setTargetNode(noA).setTargetPath(caminho).setSampler(s));
  }
}
await io.write(saida, alvo);
console.log(JSON.stringify({ k: k.toFixed(3), animacoes: alvo.getRoot().listAnimations().map((a) => [a.getName(), a.listChannels().length]) }));
