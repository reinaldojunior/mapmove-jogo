// Movimentos que faltavam na gente do parque (24 ossos do Rocketbox): o andar vem do nosso corredor e da corredora, osso a osso;
// pedalar, sentar no chão, empurrar carrinho, fotografar e servir são feitos na conta. Roda no navegador (scripts/taquaral/movimentos.mjs).
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/addons/loaders/DRACOLoader.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z), Qt = () => new THREE.Quaternion(), N = 24;
const O = Object.fromEntries(['Pelvis', 'Spine', 'Spine1', 'Spine2', 'Neck', 'Head', 'ClavL', 'BracoL', 'AnteL', 'MaoL', 'DedoL', 'ClavR', 'BracoR', 'AnteR', 'MaoR', 'DedoR', 'CoxaL', 'PernaL', 'PeL', 'PontaL', 'CoxaR', 'PernaR', 'PeR', 'PontaR'].map((n, i) => [n, i]));
const FILHO = { 1: 2, 2: 3, 3: 4, 4: 5, 6: 7, 7: 8, 8: 9, 9: 10, 11: 12, 12: 13, 13: 14, 14: 15, 16: 17, 17: 18, 18: 19, 20: 21, 21: 22, 22: 23 };
const MESHY = { 0: 'Hips', 1: 'Spine02', 2: 'Spine01', 3: 'Spine', 4: 'neck', 5: 'Head', 6: 'LeftShoulder', 7: 'LeftArm', 8: 'LeftForeArm', 9: 'LeftHand', 11: 'RightShoulder', 12: 'RightArm', 13: 'RightForeArm', 14: 'RightHand', 16: 'LeftUpLeg', 17: 'LeftLeg', 18: 'LeftFoot', 19: 'LeftToeBase', 20: 'RightUpLeg', 21: 'RightLeg', 22: 'RightFoot', 23: 'RightToeBase' };

export async function gerar() {
  const j = await (await fetch('/modelos/torcida/gente.json')).json(), buf = await (await fetch('/modelos/torcida/gente.bin')).arrayBuffer(), saida = {}, info = [];
  const corpo = (id) => { const p = j.pessoas.find((q) => q.id === id), b = new Float32Array(buf, p.bind, N * 12), pos = [], B = [];
    for (let i = 0; i < N; i++) { const o = i * 12; pos.push(V(b[o + 3], b[o + 7], b[o + 11])); B.push(Qt().setFromRotationMatrix(new THREE.Matrix4().set(b[o], b[o + 1], b[o + 2], 0, b[o + 4], b[o + 5], b[o + 6], 0, b[o + 8], b[o + 9], b[o + 10], 0, 0, 0, 0, 1))); }
    return { pos, B, pais: p.pais, perna: pos[16].distanceTo(pos[17]) + pos[17].distanceTo(pos[18]) }; };
  const loader = new GLTFLoader().setDRACOLoader(new DRACOLoader().setDecoderPath('/draco/'));
  // quadros = [{ D: giro de cada osso em relação à pose de repouso, raiz }]
  const guardar = (nome, C, quadros) => { const r = new Int16Array(quadros.length * N * 4), q = []; let antes = null; quadros.forEach((f, k) => { for (let i = 0; i < N; i++) { const w = f.D[i].clone().multiply(C.B[i]).normalize(); if (antes && antes[i].dot(w) < 0) w.set(-w.x, -w.y, -w.z, -w.w); (f.W ||= [])[i] = w; r.set([w.x, w.y, w.z, w.w].map((v) => Math.round(v * 32767)), (k * N + i) * 4); } antes = f.W; q.push(...[f.raiz.x, f.raiz.y, f.raiz.z].map((v) => +(v / C.perna).toFixed(4))); });
    let s = ''; for (const b of new Uint8Array(r.buffer)) s += String.fromCharCode(b); saida[nome] = { n: quadros.length, r: btoa(s), q }; };
  const fk = (C, D, raiz) => { const P = []; for (let i = 0; i < N; i++) { const p = C.pais[i]; P[i] = p < 0 ? raiz.clone() : C.pos[i].clone().sub(C.pos[p]).applyQuaternion(D[p]).add(P[p]); } return P; };
  const andar = {};
  for (const [g, arq, id] of [['m', 'corredor.glb', 'm002'], ['f', 'corredora.glb', 'f001']]) {
    const C = corpo(id), gl = await loader.loadAsync('/modelos/' + arq), osso = {}; let sk = null; gl.scene.traverse((o) => { if (o.isBone) osso[o.name] = o; if (o.isSkinnedMesh) sk ||= o; });
    const rep = {}, repP = {}; sk.skeleton.bones.forEach((b, i) => { const m = sk.skeleton.boneInverses[i].clone().invert(), q = Qt(), p = V(0, 0, 0); m.decompose(p, q, V(1, 1, 1)); rep[b.name] = q; repP[b.name] = p; });
    const clip = gl.animations.find((a) => a.name === 'Walking'), mix = new THREE.AnimationMixer(gl.scene); mix.clipAction(clip).play(); const T = clip.duration, n = Math.round(T * 15) + 1;
    const mundo = sk.matrixWorld.clone(), quadros = [], gq = Qt(), alinha = {}, fim = {}; gl.scene.updateMatrixWorld(true); // repouso no espaço do mundo
    { const m = sk.matrixWorld.clone().multiply(sk.bindMatrixInverse), qm = Qt(); m.decompose(V(0, 0, 0), qm, V(1, 1, 1)); for (const k in rep) { rep[k].premultiply(qm); repP[k].applyMatrix4(m); } }
    for (const [i, nm] of Object.entries(MESHY)) { const f = FILHO[i], nf = MESHY[f]; alinha[i] = nf ? Qt().setFromUnitVectors(C.pos[f].clone().sub(C.pos[i]).normalize(), repP[nf].clone().sub(repP[nm]).normalize()) : Qt(); }
    alinha[0] = Qt(); alinha[5] = Qt(); for (const i of [1, 2, 3, 4, 18, 19, 22, 23]) alinha[i] = Qt(); alinha[9] = alinha[8]; alinha[14] = alinha[13]; // tronco e pés: repouso igual (em pé)
    const pern = repP.LeftUpLeg.distanceTo(repP.LeftLeg) + repP.LeftLeg.distanceTo(repP.LeftFoot), P = V(0, 0, 0), pe = [];
    for (let k = 0; k < n; k++) { mix.setTime((k % (n - 1)) / (n - 1) * T); gl.scene.updateMatrixWorld(true); const D = []; for (let i = 0; i < N; i++) { const nm = MESHY[i]; if (!nm) { D[i] = D[C.pais[i]].clone(); continue; } osso[nm].getWorldQuaternion(gq); D[i] = gq.clone().multiply(rep[nm].clone().invert()).multiply(alinha[i]); }
      osso.Hips.getWorldPosition(P); quadros.push({ D, raiz: P.clone().multiplyScalar(C.perna / pern) }); }
    const mx = quadros.reduce((a, f) => a + f.raiz.x, 0) / n, z0 = quadros.map((f) => f.raiz.z), dz = z0[n - 2] - z0[0], reto = Math.abs(dz) > 0.4; quadros.forEach((f, k) => { f.raiz.x -= mx; f.raiz.z -= reto ? z0[0] + dz * k / (n - 2) : z0.reduce((a, b) => a + b, 0) / n; });
    let baixo = 1e9; for (const f of quadros) { const q = fk(C, f.D, f.raiz); baixo = Math.min(baixo, q[19].y, q[23].y, q[18].y - 0.07, q[22].y - 0.07); pe.push(q[18].z); } for (const f of quadros) f.raiz.y -= baixo - C.pos[19].y;
    info.push(`${g} andar: ${T.toFixed(2)} s, ${n} quadros, passada ${(2 * (Math.max(...pe) - Math.min(...pe))).toFixed(2)} m → ${(2 * (Math.max(...pe) - Math.min(...pe)) / T).toFixed(2)} m/s`); guardar(g + '_andar', C, quadros); andar[g] = quadros;
  }
  // ─── feitos na conta ───
  const quadro = (cima, polo) => { const y = cima.clone().normalize(), x = V(0, 0, 0).crossVectors(y, polo).normalize(), z = V(0, 0, 0).crossVectors(x, y); return Qt().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, z)); };
  const X = V(1, 0, 0), Y = V(0, 1, 0), Z = V(0, 0, 1), gira = (e, a) => Qt().setFromAxisAngle(e, a);
  for (const [g, id] of [['m', 'm002'], ['f', 'f001']]) {
    const C = corpo(id), dirB = (i) => C.pos[FILHO[i]].clone().sub(C.pos[i]);
    const base = (tronco, cabeca = 0) => { const D = Array.from({ length: N }, Qt); for (const i of [0, 1, 2, 3, 4, 6, 11]) D[i].copy(tronco[Math.min(i, 3)] || tronco[0]); D[4] = tronco[4] || D[3].clone(); D[5] = gira(X, cabeca); return D; };
    // braço ou perna com a ponta em `alvo` e a junta para `polo`
    const membro = (D, raiz, a, alvo, polo, poloB) => { const P = fk(C, D, raiz), b = a + 1, c = a + 2, l1 = dirB(a).length(), l2 = dirB(b).length(), d = alvo.clone().sub(P[a]), r = Math.min(d.length(), (l1 + l2) * 0.995); d.normalize(); const p = polo.clone().addScaledVector(d, -polo.dot(d)).normalize(), co = Math.max(-1, Math.min(1, (l1 * l1 + r * r - l2 * l2) / (2 * l1 * r))), J = P[a].clone().addScaledVector(d, l1 * co).addScaledVector(p, l1 * Math.sqrt(1 - co * co)), F = P[a].clone().addScaledVector(d, r);
      const da = J.clone().sub(P[a]), db = F.clone().sub(J); D[a] = quadro(da, p).multiply(quadro(dirB(a), poloB).invert()); D[b] = quadro(db, p).multiply(quadro(dirB(b), poloB).invert()); D[c] = D[b].clone(); return F; };
    const braco = (D, raiz, l, alvo, polo, mao) => { const a = l > 0 ? 7 : 12; membro(D, raiz, a, alvo, polo, V(0, 0, -1)); if (mao) D[a + 2] = Qt().setFromUnitVectors(dirB(a + 2).normalize(), mao.clone().normalize()); D[a + 3] = D[a + 2].clone(); };
    const perna = (D, raiz, l, alvo, polo, pe = 0, vira = 0) => { const a = l > 0 ? 16 : 20; membro(D, raiz, a, alvo, polo, Z); D[a + 2] = gira(Y, vira).multiply(gira(X, pe)); D[a + 3] = D[a + 2].clone(); };
    const H = C.pos[0].y, dq = Math.abs(C.pos[16].x), faz = (nome, n, f) => guardar(g + '_' + nome, C, Array.from({ length: n + 1 }, (_, k) => f(k / n * 6.28318)));
    // bicicleta: selim a 0,93 m, pedivela de 0,17 m com o eixo a 0,29 m, guidão a (±0,27, 1,06, 0,47) — as mesmas medidas de criarBicicleta (povo.js)
    faz('pedala', 14, (t) => { const raiz = V(Math.sin(t) * 0.012, 1.0, -0.2), D = base([gira(X, 0.28), gira(X, 0.42), gira(X, 0.55), gira(X, 0.62), gira(X, 0.3)], 0.02); for (const l of [1, -1]) { const a = t + (l > 0 ? 0 : Math.PI), pe = 0.12 + 0.22 * Math.sin(a); perna(D, raiz, l, V(l * 0.12, 0.29 + 0.17 * Math.cos(a) + 0.11, 0.05 + 0.17 * Math.sin(a) - 0.09), V(l * 0.12, 0.2, 1), pe); braco(D, raiz, l, V(l * 0.25, 1.08, 0.42), V(l * 0.6, -0.5, -0.4), V(l * 0.1, -0.35, 1)); } return { D, raiz }; });
    // sentado na grama: pernas cruzadas; e pernas esticadas, apoiado nas mãos
    faz('chao', 45, (t) => { const s = Math.sin(t) * 0.03, raiz = V(0, 0.12, 0), D = base([gira(X, -0.05), gira(X, 0.1 + s), gira(X, 0.16 + s), gira(X, 0.14 + s), gira(X, 0.05)], 0.04 + s * 2); D[5].premultiply(gira(Y, Math.sin(t) * 0.35)); for (const l of [1, -1]) { perna(D, raiz, l, V(-l * 0.14, 0.09, 0.32 + (l > 0 ? 0.1 : 0)), V(l * 1, 0.55, 0.5), 0.5, l * 0.9); braco(D, raiz, l, V(l * 0.24, 0.3, 0.3), V(l * 1, -0.2, -0.5), V(0, -0.3, 1)); } return { D, raiz }; });
    faz('estica', 45, (t) => { const s = Math.sin(t) * 0.025, raiz = V(0, 0.12, 0), D = base([gira(X, -0.4), gira(X, -0.42 + s), gira(X, -0.36 + s), gira(X, -0.3 + s), gira(X, -0.05)], 0.02); D[5].premultiply(gira(Y, 0.3 + Math.sin(t) * 0.3)); perna(D, raiz, 1, V(0.12, 0.1, 0.8), V(0, 1, 0.1), -0.35); perna(D, raiz, -1, V(-0.12, 0.09, 0.5), V(0, 1, 0.2), 0.1); for (const l of [1, -1]) braco(D, raiz, l, V(l * 0.3, 0.05, -0.42), V(l * 0.5, 0, -1), V(l * 0.3, -0.1, -1)); return { D, raiz }; });
    // anda empurrando o carrinho de bebê: pernas e tronco do andar, mãos na barra (0,98 m de altura, 0,42 m à frente)
    guardar(g + '_empurra', C, andar[g].map(({ D, raiz }) => { const E = D.map((q) => q.clone()); for (const l of [1, -1]) braco(E, raiz, l, V(l * 0.17, 0.98, 0.42), V(l * 0.5, -1, -0.4), V(0, -0.1, 1)); return { D: E, raiz }; }));
    // em pé: fotografando com o celular e servindo a pipoca
    const emPe = (t, D) => { const raiz = V(Math.sin(t) * 0.02, H - 0.012, 0); for (const l of [1, -1]) perna(D, raiz, l, V(l * (dq + 0.05), C.pos[18].y, l * 0.05), V(l * 0.2, 0, 1), 0, l * 0.2); return raiz; };
    faz('foto', 45, (t) => { const D = base([gira(X, -0.02), gira(X, 0), gira(X, 0.03), gira(X, 0.04), gira(X, 0.1)], 0.02 + Math.sin(t) * 0.03), raiz = emPe(t, D); for (const l of [1, -1]) braco(D, raiz, l, V(l * 0.075 + raiz.x, C.pos[5].y + 0.04 + Math.sin(t) * 0.01, 0.4), V(l * 0.9, -0.8, 0), V(-l * 0.35, 0.8, 0.35)); return { D, raiz }; });
    faz('serve', 30, (t) => { const D = base([gira(X, 0.03), gira(X, 0.08), gira(X, 0.14), gira(X, 0.18), gira(X, 0.3)], 0.32 + Math.sin(t) * 0.08), raiz = emPe(t, D); braco(D, raiz, 1, V(0.2, 1.12, 0.4), V(1, -0.8, -0.2), V(-0.3, 0.1, 1)); braco(D, raiz, -1, V(-0.12 + Math.sin(t * 2) * 0.1, 1.2 + Math.cos(t * 2) * 0.07, 0.42), V(-1, -0.7, -0.2), V(0.2, -0.3, 1)); return { D, raiz }; });
  }
  return { saida, info };
}
