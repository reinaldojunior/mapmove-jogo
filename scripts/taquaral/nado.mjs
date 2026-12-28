// Tira dos esqueletos capturados (CMU Mocap, ver docs/taquaral/README.md) um trecho que se repete sem emenda, guardado como direções
// dos ossos no espaço do corpo (y = rumo do nado, z = para o fundo da água, x = lado esquerdo), 30 quadros/s, em milésimos.
// O nado de costas é guardado de bruços (meia-volta em torno de y): o jogo vira o corpo na troca de estilo.
// uso: node scripts/taquaral/nado.mjs <crawl.glb> <costas.glb> <peito.glb> <borboleta.glb> public/taquaral/nado.json
import fs from 'node:fs'; import * as THREE from 'three'; import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'; globalThis.self = globalThis;
const [, , CRAWL, COSTAS, PEITO, BORBOLETA, SAI] = process.argv, D = [['root', 'thorax'], ['rfemur', 'lfemur'], ['rhumerus', 'lhumerus'], ['upperneck', 'head_end'], 'rosto', ['lhumerus', 'lradius'], ['lradius', 'lwrist'], ['lwrist', 'lfingers'], ['rhumerus', 'rradius'], ['rradius', 'rwrist'], ['rwrist', 'rfingers'], ['lfemur', 'ltibia'], ['ltibia', 'lfoot'], ['lfoot', 'ltoes'], ['rfemur', 'rtibia'], ['rtibia', 'rfoot'], ['rfoot', 'rtoes']];
async function ler(f) {
  const b = fs.readFileSync(f), g = await new Promise((ok, no) => new GLTFLoader().parse(b.buffer.slice(b.byteOffset, b.byteOffset + b.length), '', ok, no)), m = new THREE.AnimationMixer(g.scene), c = g.animations[0], S = g.scene, q = new THREE.Quaternion(); m.clipAction(c).play();
  const pos = (n) => S.getObjectByName(n).getWorldPosition(new THREE.Vector3()), Q = [], rumo = new THREE.Vector3(); for (let t = 0; t < c.duration - 0.02; t += 1 / 30) { m.setTime(t); S.updateMatrixWorld(true); const v = D.map((d) => (d === 'rosto' ? new THREE.Vector3(0, 0, 1).applyQuaternion(S.getObjectByName('head').getWorldQuaternion(q)) : pos(d[1]).sub(pos(d[0])).normalize())); Q.push(v); }
  return Q.map((v, i) => { rumo.set(0, 0, 0); for (let k = Math.max(0, i - 45); k <= Math.min(Q.length - 1, i + 45); k++) rumo.add(Q[k][0]); rumo.y = 0; rumo.normalize(); const z = new THREE.Vector3(0, -1, 0), x = rumo.clone().cross(z); return v.flatMap((d) => [d.dot(x), d.dot(rumo), d.dot(z)]); });
}
const dist = (a, b) => Math.sqrt(a.reduce((s, x, i) => s + (x - b[i]) ** 2, 0));
function laco(Q, min, max, ruim = () => false, vai = 0.8) { // (vai = quanto o braço tem de ir e voltar, para não pegar só o deslize) melhor par de quadros parecidos (posição e quadros vizinhos), depois fecha a emenda em 8 quadros
  let m = [1e9]; for (let i = 30; i < Q.length - min - 12; i++) for (let n = min; n <= max && i + n + 10 < Q.length; n++) { let d = 0; for (const k of [-4, 0, 4]) d += dist(Q[i + k], Q[i + n + k]); if (d < m[0] && !Q.slice(i, i + n).some(ruim) && [16, 25].every((j) => { const b = Q.slice(i, i + n).map((q) => q[j]); return Math.max(...b) - Math.min(...b) > vai; })) m = [d, i, n]; }
  const [d, i, n] = m, E = 10, L = Q.slice(i, i + n).map((q) => [...q]); for (let k = 0; k < E; k++) { const w = (k + 1) / (E + 1); L[n - E + k] = L[n - E + k].map((x, j) => x * (1 - w) + Q[i - E + k][j] * w); }
  console.log('trecho', i, n, 'quadros; diferença na emenda', (d / 3).toFixed(3)); return L.map((q) => q.map((x) => Math.round(x * 1000)));
}
const c = await ler(CRAWL), k = (await ler(COSTAS)).map((q) => q.map((x, j) => (j % 3 === 1 ? x : -x))), p = await ler(PEITO), b = await ler(BORBOLETA);
fs.writeFileSync(SAI, JSON.stringify({ credito: 'Movimento: mocap.cs.cmu.edu (NSF EIA-0196217)', fps: 30, crawl: laco(c, 70, 190, (q) => q[1] < 0.8), costas: laco(k, 40, 150, (q) => q[1] < 0.7, 1.5), peito: laco(p, 40, 120, (q) => q[1] < 0.45), borboleta: laco(b, 34, 120, (q) => q[1] < 0.3) }));
