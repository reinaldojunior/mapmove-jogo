// Alonga os braços de um personagem com esqueleto (braço e antebraço), mexendo nos ossos e na malha juntos: a malha
// presa ao braço estica ao longo do osso, a do antebraço vai junto com o cotovelo e estica, a mão só se desloca (não
// engrossa nem aumenta). As animações que só giram os ossos do braço continuam valendo.
// uso: node alongar-bracos.mjs entrada.glb saida.glb <fator braço> <fator antebraço>
// ex.: Corredora Rosa (01/12/2026): braço 1,3 e antebraço 1,4 (antes 17 e 15 cm, curtos perto das pernas)
import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import draco3d from 'draco3dgltf';

const [entrada, saida, kBracoS, kAnteS] = process.argv.slice(2);
const kBraco = Number(kBracoS), kAnte = Number(kAnteS);
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({
  'draco3d.decoder': await draco3d.createDecoderModule(), 'draco3d.encoder': await draco3d.createEncoderModule() });
const doc = await io.read(entrada);
const skin = doc.getRoot().listSkins()[0], ossos = skin.listJoints(), ibmAcc = skin.getInverseBindMatrices();
const nome = (o) => o.getName().replace(/^mixamorig:?/, '');
const idx = (n) => ossos.findIndex((o) => nome(o) === n);

// matriz 4x4 (coluna) → inversa só para matrizes rígidas com escala uniforme (bind de esqueleto)
const inv = (m) => {
  const s2 = m[0] * m[0] + m[1] * m[1] + m[2] * m[2];
  const r = [m[0] / s2, m[4] / s2, m[8] / s2, 0, m[1] / s2, m[5] / s2, m[9] / s2, 0, m[2] / s2, m[6] / s2, m[10] / s2, 0, 0, 0, 0, 1];
  r[12] = -(r[0] * m[12] + r[4] * m[13] + r[8] * m[14]);
  r[13] = -(r[1] * m[12] + r[5] * m[13] + r[9] * m[14]);
  r[14] = -(r[2] * m[12] + r[6] * m[13] + r[10] * m[14]);
  return r;
};
const ibm = ossos.map((_, j) => Array.from(ibmAcc.getElement(j, [])));
const posBind = (j) => { const w = inv(ibm[j]); return [w[12], w[13], w[14]]; };
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const mul = (a, k) => [a[0] * k, a[1] * k, a[2] * k], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const len = (a) => Math.sqrt(dot(a, a));

// deslocamento (no espaço da malha) de cada osso, em função da posição do vértice
const desloc = new Map(); // índice do osso → (v) => [dx, dy, dz]
const descendentes = (o) => o.listChildren().flatMap((c) => [c, ...descendentes(c)]);
for (const lado of ['Left', 'Right']) {
  const a = idx(lado + 'Arm'), f = idx(lado + 'ForeArm'), h = idx(lado + 'Hand');
  if (a < 0 || f < 0 || h < 0) throw new Error('faltam ossos do braço ' + lado);
  const pA = posBind(a), pF = posBind(f), pH = posBind(h);
  const LU = len(sub(pF, pA)), LF = len(sub(pH, pF)), dU = mul(sub(pF, pA), 1 / LU), dF = mul(sub(pH, pF), 1 / LF);
  const eU = mul(dU, (kBraco - 1) * LU), eF = mul(dF, (kAnte - 1) * LF), ponta = add(eU, eF);
  const t = (v, p, d, L) => Math.max(0, Math.min(1, dot(sub(v, p), d) / L));
  desloc.set(a, (v) => mul(eU, t(v, pA, dU, LU)));
  desloc.set(f, (v) => add(eU, mul(eF, t(v, pF, dF, LF))));
  for (const o of [ossos[h], ...descendentes(ossos[h])]) { const j = ossos.indexOf(o); if (j >= 0) desloc.set(j, () => ponta); }
  // ossos: cotovelo e punho andam ao longo do osso pai (translação local [0, comprimento, 0] no padrão Mixamo)
  ossos[f].setTranslation(ossos[f].getTranslation().map((x) => x * kBraco));
  ossos[h].setTranslation(ossos[h].getTranslation().map((x) => x * kAnte));
  // bind: o osso deslocado em `delta` no espaço da malha → IBM novo = IBM velho · T(−delta)
  const mover = (j, delta) => {
    const m = ibm[j];
    for (let r = 0; r < 3; r++) m[12 + r] -= m[r] * delta[0] + m[4 + r] * delta[1] + m[8 + r] * delta[2];
  };
  mover(f, eU);
  for (const o of [ossos[h], ...descendentes(ossos[h])]) { const j = ossos.indexOf(o); if (j >= 0) mover(j, ponta); }
  console.log(lado, `braço ${(LU).toFixed(3)} → ${(LU * kBraco).toFixed(3)}`, `antebraço ${(LF).toFixed(3)} → ${(LF * kAnte).toFixed(3)} (unidades da malha)`);
}
ossos.forEach((_, j) => ibmAcc.setElement(j, ibm[j]));

// malha: cada vértice anda a média ponderada dos deslocamentos dos seus ossos
const feitos = new Set();
for (const no of doc.getRoot().listNodes()) {
  if (no.getSkin() !== skin || !no.getMesh()) continue;
  for (const prim of no.getMesh().listPrimitives()) {
    const P = prim.getAttribute('POSITION'), J = prim.getAttribute('JOINTS_0'), W = prim.getAttribute('WEIGHTS_0');
    if (!P || !J || !W || feitos.has(P)) continue;
    feitos.add(P);
    let movidos = 0;
    for (let i = 0; i < P.getCount(); i++) {
      const v = P.getElement(i, []), js = J.getElement(i, []), ws = W.getElement(i, []);
      let d = [0, 0, 0];
      for (let k = 0; k < js.length; k++) if (ws[k] > 0 && desloc.has(js[k])) d = add(d, mul(desloc.get(js[k])(v), ws[k]));
      if (d[0] || d[1] || d[2]) { P.setElement(i, add(v, d)); movidos++; }
    }
    console.log(`malha ${no.getName()}: ${movidos} de ${P.getCount()} vértices movidos`);
  }
}
await io.write(saida, doc);
