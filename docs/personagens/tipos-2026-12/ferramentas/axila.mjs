// node axila.mjs entrada.glb saida.glb [raio=0.2] [voltas=6] : suaviza a passagem braço/tronco em volta do ombro. Vizinhos com pesos muito diferentes
// viram um triângulo comprido e escuro (parece rasgo) quando o braço sobe. Longe do ombro nada muda; pontos no mesmo lugar ficam com os mesmos pesos.
import { THREE, io, nome, repouso } from './comum.mjs'; const [, , e, s, raio = '0.2', voltas = '6', mais = '[]'] = process.argv, d = await io.read(e), no = d.getRoot().listNodes().find((n) => n.getMesh() && n.getSkin()), pele = no.getSkin(), J = pele.listJoints(), inv = pele.getInverseBindMatrices();
const junta = (n) => { const i = J.findIndex((j) => nome(j) === n); return new THREE.Vector3().setFromMatrixPosition(new THREE.Matrix4().fromArray(inv.getElement(i, [])).invert()); }, ombros = ['LeftArm', 'RightArm'].map(junta), larg = ombros[0].distanceTo(ombros[1]);
// mais: outros pontos (x, y, z, raio em metros) para suavizar, como o peito do Marombeiro, em que o pescoço do Meshy desceu até o decote
const iB = repouso(d).B.clone().invert(), extra = JSON.parse(mais).map(([x, y, z, q]) => [new THREE.Vector3(x, y, z).applyMatrix4(iB), new THREE.Vector3(x, y + q, z).applyMatrix4(iB).distanceTo(new THREE.Vector3(x, y, z).applyMatrix4(iB))]);
for (const pr of no.getMesh().listPrimitives()) {
  const P = pr.getAttribute('POSITION'), I = pr.getIndices(), JI = pr.getAttribute('JOINTS_0'), WE = pr.getAttribute('WEIGHTS_0'), n = P.getCount(), Q = Array.from({ length: n }, (_, i) => new THREE.Vector3(...P.getElement(i, []))), R = +raio * larg / 0.36, id = new Map(), W = [], X = [];
  Q.forEach((p, i) => { const k = p.toArray().map((v) => Math.round(v / larg * 2e4)).join(); if (!id.has(k)) { id.set(k, id.size); const w = new Float64Array(J.length); JI.getElement(i, []).forEach((j, q) => { w[j] += WE.getElement(i, [])[q]; }); X.push({ p, w, v: new Set() }); } W[i] = id.get(k); });
  for (let t = 0; t < I.getCount(); t += 3) { const a = [0, 1, 2].map((k) => W[I.getScalar(t + k)]); for (const x of a) for (const y of a) if (x !== y) X[x].v.add(y); }
  const forca = X.map((x) => { const r = Math.min(...ombros.map((o) => o.distanceTo(x.p) / R), ...extra.map(([c, q]) => c.distanceTo(x.p) / q)); return r >= 1 ? 0 : Math.min(1, (1 - r) / 0.35); });
  const pior = () => { let m = 0; X.forEach((x, i) => { if (forca[i]) for (const y of x.v) { let s = 0; for (let j = 0; j < J.length; j++) s += Math.abs(x.w[j] - X[y].w[j]) / 2; m = Math.max(m, s); } }); return m.toFixed(2); }, antes = pior();
  for (let k = 0; k < +voltas; k++) { const N = X.map((x, i) => { if (!forca[i]) return x.w; const m = new Float64Array(J.length); let t = 0; for (const y of x.v) { const c = 1 / Math.max(1e-6, x.p.distanceTo(X[y].p)); t += c; X[y].w.forEach((v, j) => { m[j] += v * c; }); } return x.w.map((v, j) => v + (m[j] / t - v) * 0.6 * forca[i]); }); X.forEach((x, i) => { x.w = N[i]; }); }
  for (let i = 0; i < n; i++) { if (!forca[W[i]]) continue; const T = [...X[W[i]].w].map((v, j) => [j, v]).sort((a, b) => b[1] - a[1]).slice(0, 4), t = T.reduce((a, b) => a + b[1], 0); JI.setElement(i, T.map((x) => x[0])); WE.setElement(i, T.map((x) => x[1] / t)); }
  console.log('pontos mexidos', forca.filter(Boolean).length, 'de', X.length, 'maior salto entre vizinhos', antes, '->', pior());
}
await io.write(s, d);
