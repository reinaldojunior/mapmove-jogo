// Skatistas de cenário: gente da torcida (Microsoft Rocketbox, MIT) em cima do skate, indo e voltando nas rampas com a energia da descida.
// O corpo segue uma gravação de skatista real (CMU, a mesma da pista do Taquaral). Ninguém usa capacete.
import * as THREE from 'three';
import { carregarGente } from '../src/gente.js';
import { V, juntar } from '../taquaral/pecas.js';
import { prancha } from '../taquaral/skate.js';
import { HALF, PECAS } from './skatepark.js';

const BASE = '/modelos/torcida/', N = 24, G = 9.8;
const peca = (n) => PECAS.find((p) => p.n === n).pts;

// ─── linhas de cada um: perfil [posição, altura], eixo e a coordenada que não muda; `teto` = até que altura sobe ───
const arco = () => { const H = HALF, o = []; for (let i = 0; i <= 30; i++) { const a = i / 30 * Math.PI / 2; o.push([H.x0 + H.raio * (1 - Math.cos(a)), H.base + H.raio * (1 - Math.sin(a))]); } for (let i = 0; i <= 30; i++) { const a = i / 30 * Math.PI / 2; o.push([H.x1 - H.raio * (1 - Math.sin(a)), H.base + H.raio * (1 - Math.cos(a))]); } return o; };
export const LINHAS = [
  { n: 'half', eixo: 'x', fixo: 18.6, pts: arco(), teto: 3.3 },
  { n: 'mini half', eixo: 'x', fixo: 23.4, pts: peca('mini half').filter(([x]) => x >= 21.23 && x <= 29.46), teto: 1.45 },
  { n: 'mini rampa', eixo: 'z', fixo: 34.2, pts: peca('mini rampa: curvas e decks').filter(([z]) => z >= 19.1 && z <= 25.5), teto: 1.0 },
  { n: 'pista inteira', eixo: 'x', fixo: 41.1, teto: 2.0, pts: [...peca('oeste: curva 1').filter(([x]) => x >= 3.35), [18.18, 0], [20.18, 0.74], [22.18, 0.74], [24.2, 0], [46.3, 0], ...peca('plataforma alta e curva leste').filter(([x]) => x <= 65.2)] },
];
export function medir({ pts }) { const s = [0]; for (let i = 1; i < pts.length; i++) s.push(s[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1])); return s; }
export function em(l, s) { const S = l.s, p = l.pts; let i = 1; while (i < p.length - 1 && s > S[i]) i++; const k = Math.max(0, Math.min(1, (s - S[i - 1]) / (S[i] - S[i - 1] || 1))); return [p[i - 1][0] + (p[i][0] - p[i - 1][0]) * k, p[i - 1][1] + (p[i][1] - p[i - 1][1]) * k]; }
// anda `dt`: a velocidade vem da altura (desce rápido, para lá em cima e volta)
export function rolar(o, dt) {
  const L = o.s.at(-1), h = em(o, o.q)[1], v = Math.sqrt(2 * G * Math.max(0, o.teto - h)) * 0.86; o.v = Math.max(0.35, v); o.q += o.rumo * o.v * dt;
  const h2 = em(o, o.q)[1]; if (h2 >= o.teto - 0.004 || o.q <= 0.02 || o.q >= L - 0.02) { o.rumo *= -1; o.q = Math.max(0.03, Math.min(L - 0.03, o.q)); for (let i = 0; i < 40 && em(o, o.q)[1] > o.teto - 0.006; i++) o.q += o.rumo * 0.01; }
}

// ─── pose: a gravação de um skatista de verdade (public/taquaral/skate.json, trecho "agacha": de quase em pé até bem abaixado) ───
// levada para os ossos da gente da torcida. Quadro da prancha: x = esquerda, y = cima, z = rumo; os pés ficam em cima dos parafusos.
const DECK = 0.108, PE = { f: V(0.035, DECK + 0.1, 0.19), t: V(0.045, DECK + 0.1, -0.23) };
function clipe(bind, pais, quadros) {
  const n = quadros.length, P = [], B = []; for (let i = 0; i < N; i++) { const o = i * 12; P.push(V(bind[o + 3], bind[o + 7], bind[o + 11])); B.push(new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().set(bind[o], bind[o + 1], bind[o + 2], 0, bind[o + 4], bind[o + 5], bind[o + 6], 0, bind[o + 8], bind[o + 9], bind[o + 10], 0, 0, 0, 0, 1))); }
  const perna = P[16].distanceTo(P[17]) + P[17].distanceTo(P[18]), R = new Int16Array(n * N * 4), q = [], m4 = new THREE.Matrix4();
  const quadro = (x, y) => { const X = x.clone().normalize(), Y = y.clone().addScaledVector(X, -y.dot(X)).normalize(); return new THREE.Quaternion().setFromRotationMatrix(m4.makeBasis(X, Y, V(0, 0, 0).crossVectors(X, Y))); }, leva = (i, j, d) => new THREE.Quaternion().setFromUnitVectors(P[j].clone().sub(P[i]).normalize(), d.clone().normalize());
  quadros.forEach((Q, f) => {
    const d = Array.from({ length: 13 }, (_, i) => V(Q[i * 3] / 1000, Q[i * 3 + 1] / 1000, Q[i * 3 + 2] / 1000)), D = [];
    D[0] = quadro(d[1], d[0].clone().lerp(V(0, 1, 0), 0.4)); D[3] = quadro(d[2], d[0]); D[1] = D[0].clone().slerp(D[3], 0.35); D[2] = D[0].clone().slerp(D[3], 0.7); // bacia, coluna e ombros
    const rosto = d[4].clone().add(V(0, 0.3, 0.35)).normalize(), topo = d[3].clone().addScaledVector(d[0], 0.6); D[5] = quadro(V(0, 0, 0).crossVectors(topo, rosto), topo); D[4] = D[3].clone().slerp(D[5], 0.5);
    D[6] = D[11] = D[3]; D[7] = leva(7, 8, d[5]); D[8] = D[9] = D[10] = leva(8, 9, d[6]); D[12] = leva(12, 13, d[7]); D[13] = D[14] = D[15] = leva(13, 14, d[8]);
    const T0 = PE.f.clone().add(V(d[11].x, d[11].y - 0.03, d[11].z).multiplyScalar(perna)); T0.z -= 0.045; const frente = V(0, 0, 1).applyQuaternion(D[0]);
    for (const [c, k, t, p, l] of [[16, 17, 18, 19, 1], [20, 21, 22, 23, -1]]) { // joelho: conta dos dois lados do triângulo
      const H = P[c].clone().sub(P[0]).applyQuaternion(D[0]).add(T0), A = l > 0 ? PE.f : PE.t, l1 = P[c].distanceTo(P[k]), l2 = P[k].distanceTo(P[t]), u = A.clone().sub(H), L = Math.min(u.length(), (l1 + l2) * 0.998); u.normalize(); const m = (l1 * l1 - l2 * l2 + L * L) / (2 * L), al = Math.sqrt(Math.max(0, l1 * l1 - m * m)), fr = frente.clone().add(V(0, 0, l * (0.12 + 0.3 * f / n))); fr.addScaledVector(u, -fr.dot(u)).normalize();
      const J = H.clone().addScaledVector(u, m).addScaledVector(fr, al); D[c] = leva(c, k, J.clone().sub(H)); D[k] = leva(k, t, A.clone().sub(J)); const dedo = d[l > 0 ? 9 : 10].clone().setY(0).normalize(); D[t] = D[p] = quadro(V(dedo.z, 0, -dedo.x), V(0, 1, 0)); }
    for (let i = 0; i < N; i++) { const z = D[i].clone().multiply(B[i]).normalize(), k = (f * N + i) * 4, e = [z.x, z.y, z.z, z.w], s = f && e.reduce((a, v, j) => a + v * R[k + j - N * 4], 0) < 0 ? -32767 : 32767; e.forEach((v, j) => { R[k + j] = v * s; }); }
    q.push(T0.x / perna, T0.y / perna, T0.z / perna);
  });
  let s = ''; for (const x of new Uint8Array(R.buffer)) s += String.fromCharCode(x); return { n, r: btoa(s), q };
}

export async function criarSkatistas({ nivel = 0 } = {}) {
  const [mov, j, buf] = await Promise.all([fetch('/taquaral/skate.json').then((r) => r.json()), fetch(BASE + 'gente.json').then((r) => r.json()), fetch(BASE + 'gente.bin').then((r) => r.arrayBuffer())]), quem = ['m006', 'f013', 'm002', 'm026'], extra = {};
  for (const g of ['m', 'f']) { const p = j.pessoas.find((q) => q.id === quem.find((i) => i[0] === g)); extra[g + '_skate'] = clipe(new Float32Array(buf, p.bind, N * 12), p.pais, mov.agacha); }
  const url = URL.createObjectURL(new Blob([JSON.stringify(extra)])), Ge = await carregarGente(BASE, { ids: quem, max: 2, aniso: 4, sombraLonge: nivel < 2, extras: url, so: ['skate'] }); URL.revokeObjectURL(url);
  const grupo = new THREE.Group(); grupo.add(Ge.grupo); const cores = [0xf4f1ea, 0x20a6a6, 0xd93434, 0x39424e], FUNDO = [0xe8452e, 0x19b3a6, 0xf0b428, 0x7e4cba];
  const lista = LINHAS.map((l, i) => { const o = { ...l, s: medir(l), rumo: 1, v: 1 }; o.q = o.s.at(-1) * 0.5; const pr = prancha(); pr.children[1].material = new THREE.MeshStandardMaterial({ color: FUNDO[i], roughness: 0.45, side: THREE.DoubleSide }); grupo.add(pr); o.pr = pr; o.it = { id: quem[i], clipe: quem[i][0] + '_skate', vel: 0, fase: 0, cor: new THREE.Color(cores[i]), m: new THREE.Matrix4() }; for (let t = 0; t < 3 + i * 1.7; t += 0.02) rolar(o, 0.02); return o; });
  const t = V(0, 0, 0), n = V(0, 0, 0), k = V(0, 0, 0), pos = V(0, 0, 0), no = (o, [u, h]) => (o.eixo === 'x' ? pos.set(u, h, o.fixo) : pos.set(o.fixo, h, u));
  return { grupo, lista, atualizar(dt, cam) {
    for (const o of lista) { for (let r = dt; r > 1e-6; r -= 0.012) rolar(o, Math.min(0.012, r));
      const a = em(o, o.q - 0.215), b = em(o, o.q + 0.215); t.copy(no(o, b)); t.sub(no(o, a)).normalize(); no(o, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]); pos.y += 0.012; // as rodas tocam na frente e atrás
      n.set(0, 1, 0).addScaledVector(t, -t.y).normalize(); k.crossVectors(t, n); k.negate(); o.it.m.makeBasis(k, n, t).setPosition(pos); o.pr.matrixAutoUpdate = false; o.pr.matrix.copy(o.it.m);
      // abaixa na curva da rampa e no plano estica; no alto fica quase em pé
      const alvo = 0.3 + 0.55 * Math.min(1, Math.abs(t.y) * 2.2) * (1 - Math.min(1, Math.max(0, pos.y - 0.4) / o.teto) ** 2); o.ag = (o.ag ?? alvo) + (alvo - (o.ag ?? alvo)) * Math.min(1, dt * 7); o.it.fase = o.ag * 0.92; }
    Ge.mostrar(lista.map((o) => o.it), (it) => (cam.position.distanceTo(pos.setFromMatrixPosition(it.m)) < 25 ? 0 : 1));
  } };
}
