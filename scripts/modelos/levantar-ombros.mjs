// Levanta os ombros (clavículas) de um personagem com esqueleto em algumas animações: soma um giro fixo, em volta do
// eixo da frente do peito, à rotação dos ossos LeftShoulder e RightShoulder em todos os quadros. A junta do braço sobe
// e o ombro deixa de parecer caído; o resto da animação fica igual.
// uso: node levantar-ombros.mjs entrada.glb saida.glb <graus> clipe1,clipe2,...
// ex.: Corredora Rosa (06/12/2026): 12° na corrida (Run_02) e na caminhada (Walking)
import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import draco3d from 'draco3dgltf';

const [entrada, saida, grausS, clipesS] = process.argv.slice(2);
const graus = Number(grausS), clipes = clipesS.split(',');
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({
  'draco3d.decoder': await draco3d.createDecoderModule(), 'draco3d.encoder': await draco3d.createEncoderModule() });
const doc = await io.read(entrada);
const skin = doc.getRoot().listSkins()[0], ossos = skin.listJoints(), ibmAcc = skin.getInverseBindMatrices();
const nome = (o) => o.getName().replace(/^mixamorig:?/, '');

// rotação de bind (3x3, colunas normalizadas) do osso, a partir da inversa da IBM
const rotBind = (o) => {
  const m = Array.from(ibmAcc.getElement(ossos.indexOf(o), []));
  // IBM = inversa do bind; a parte 3x3 da IBM é R^T / s → as LINHAS da IBM são as colunas de R (a menos da escala)
  const c = [0, 1, 2].map((k) => [m[k], m[4 + k], m[8 + k]]);
  return c.map((v) => { const l = Math.hypot(...v); return v.map((x) => x / l); }); // c[k] = coluna k de R
};
const qmul = (a, b) => [
  a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1],
  a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0],
  a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3],
  a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2]];

// giro de cada clavícula no espaço do osso pai (o peito): eixo da frente (+z do modelo), sinal que levanta o braço
const giros = new Map();
for (const [lado, sinal] of [['Left', 1], ['Right', -1]]) {
  const o = ossos.find((x) => nome(x) === lado + 'Shoulder'), pai = o.getParentNode();
  const R = rotBind(pai); // colunas de R: eixos do pai no espaço da malha
  const eixo = [R[0][2], R[1][2], R[2][2]]; // (0,0,1) da malha visto no pai = R^T · z
  const a = (sinal * graus * Math.PI) / 360, s = Math.sin(a);
  giros.set(o, [eixo[0] * s, eixo[1] * s, eixo[2] * s, Math.cos(a)]);
}

for (const anim of doc.getRoot().listAnimations()) {
  if (!clipes.includes(anim.getName())) continue;
  for (const canal of anim.listChannels()) {
    const giro = giros.get(canal.getTargetNode());
    if (!giro || canal.getTargetPath() !== 'rotation') continue;
    const amostra = canal.getSampler(), saidaAcc = amostra.getOutput().clone(); // cópia: o acessor pode ser compartilhado
    for (let i = 0; i < saidaAcc.getCount(); i++) saidaAcc.setElement(i, qmul(giro, saidaAcc.getElement(i, [])));
    amostra.setOutput(saidaAcc);
    console.log(anim.getName(), nome(canal.getTargetNode()), saidaAcc.getCount(), 'quadros');
  }
}
await io.write(saida, doc);
