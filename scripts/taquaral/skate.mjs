// Tira das gravações de skate (CMU Mocap, pessoa 134, ver docs/taquaral/README.md) os trechos usados na pista de skate: direções dos ossos no
// espaço da prancha (x = esquerda, y = cima, z = rumo), 30 quadros/s, em milésimos. Quem foi gravado anda com o pé direito na frente; aqui sai
// espelhado (esquerdo na frente). No fim de cada quadro: quadril e pé de trás, medidos a partir do tornozelo da frente, em tamanhos de perna.
// uso: node scripts/taquaral/skate.mjs <pasta com 134_*.glb> public/taquaral/skate.json
import fs from 'node:fs'; import * as THREE from 'three'; import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'; globalThis.self = globalThis;
const [, , PASTA, SAI] = process.argv, troca = (n) => (/^[lr](femur|humerus|radius|wrist|fingers|tibia|foot|toes)$/.test(n) ? (n[0] === 'l' ? 'r' : 'l') + n.slice(1) : n);
const D = [['root', 'thorax'], ['rfemur', 'lfemur'], ['rhumerus', 'lhumerus'], ['upperneck', 'head_end'], 'rosto', ['lhumerus', 'lradius'], ['lradius', 'lwrist'], ['rhumerus', 'rradius'], ['rradius', 'rwrist'], ['lfoot', 'ltoes'], ['rfoot', 'rtoes']], V = () => new THREE.Vector3();
async function ler(nome) {
  const b = fs.readFileSync(`${PASTA}/134_${nome}.glb`), g = await new Promise((ok, no) => new GLTFLoader().parse(b.buffer.slice(b.byteOffset, b.byteOffset + b.length), '', ok, no)), m = new THREE.AnimationMixer(g.scene), c = g.animations[0], S = g.scene, q = new THREE.Quaternion(); m.clipAction(c).play();
  const pos = (n) => S.getObjectByName(troca(n)).getWorldPosition(V()), Q = [], pe = []; for (let t = 0; t < c.duration - 0.02; t += 1 / 30) { m.setTime(t); S.updateMatrixWorld(true); const f = pos('lfoot'), L = pos('lfemur').distanceTo(pos('ltibia')) + pos('ltibia').distanceTo(f); pe.push(f); Q.push([...D.map((d) => (d === 'rosto' ? new THREE.Vector3(0, 0, 1).applyQuaternion(S.getObjectByName('head').getWorldQuaternion(q)) : pos(d[1]).sub(pos(d[0])).normalize())), pos('root').sub(f).divideScalar(L), pos('rfoot').sub(f).divideScalar(L)]); }
  return Q.map((v, i) => { const z = pe[Math.min(pe.length - 1, i + 7)].clone().sub(pe[Math.max(0, i - 7)]).setY(0).normalize(), x = V().crossVectors(new THREE.Vector3(0, 1, 0), z); return v.flatMap((d) => [-d.dot(x), d.y, d.dot(z)]); });
}
const tres = (q) => q.map((x) => Math.round(x * 1000)), media = (L) => [L[0].map((_, j) => L.reduce((s, q) => s + q[j], 0) / L.length)];
function laco(L, E = 6) { const n = L.length - E, S = L.slice(0, n).map((q) => [...q]); for (let k = 0; k < E; k++) { const w = 1 - (k + 0.5) / E; S[k] = S[k].map((x, j) => x * (1 - w) + L[n + k][j] * w); } return S; }
const vai = await ler('02-go-forward'), agacha = await ler('01-duck-under'), pula = await ler('05-pump-jump'), esq = await ler('15-lean-turn-left'), dir = await ler('03-lean-turn-right');
// (espelhado: a curva gravada para a esquerda vira curva para a direita)
fs.writeFileSync(SAI, JSON.stringify({ credito: 'Movimento: mocap.cs.cmu.edu (NSF EIA-0196217)', fps: 30, remada: laco(vai.slice(6, 46)).map(tres), anda: agacha.slice(76, 89).map(tres), agacha: agacha.slice(42, 61).map(tres), pula: pula.slice(62, 76).map(tres), direita: media(esq.slice(12, 26)).map(tres), esquerda: media(dir.slice(24, 50)).map(tres) }));
console.log(fs.statSync(SAI).size, 'bytes'); for (const [n, L] of Object.entries(JSON.parse(fs.readFileSync(SAI)))) if (Array.isArray(L)) console.log(n, L.length, 'quadril', L[0].slice(33, 36), L.at(-1).slice(33, 36), 'pé de trás', L[0].slice(36), 'bacia', L[0].slice(3, 6));
