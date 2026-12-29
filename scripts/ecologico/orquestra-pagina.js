// Movimentos da orquestra e de quem leva o cachorro (24 ossos do Rocketbox), feitos na conta. As contas de esqueleto são as de
// scripts/taquaral/movimentos-pagina.js. Roda no navegador (scripts/ecologico/orquestra.mjs) e grava public/ecologico/orquestra.json.
import * as THREE from 'three';
import { COLEIRA, POSES, QUADRIL, QUADROS, SENTADOS } from '/ecologico/orquestra-poses.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z), Qt = () => new THREE.Quaternion(), N = 24;
const FILHO = { 1: 2, 2: 3, 3: 4, 4: 5, 6: 7, 7: 8, 8: 9, 9: 10, 11: 12, 12: 13, 13: 14, 14: 15, 16: 17, 17: 18, 18: 19, 20: 21, 21: 22, 22: 23 };

export async function gerar(qual = 'orquestra') {
  const j = await (await fetch('/modelos/torcida/gente.json')).json(), buf = await (await fetch('/modelos/torcida/gente.bin')).arrayBuffer(), saida = {}, info = [], and = await (await fetch('/taquaral/movimentos.json')).json();
  const corpo = (id) => { const p = j.pessoas.find((q) => q.id === id), b = new Float32Array(buf, p.bind, N * 12), pos = [], B = [];
    for (let i = 0; i < N; i++) { const o = i * 12; pos.push(V(b[o + 3], b[o + 7], b[o + 11])); B.push(Qt().setFromRotationMatrix(new THREE.Matrix4().set(b[o], b[o + 1], b[o + 2], 0, b[o + 4], b[o + 5], b[o + 6], 0, b[o + 8], b[o + 9], b[o + 10], 0, 0, 0, 0, 1))); }
    return { pos, B, pais: p.pais, perna: pos[16].distanceTo(pos[17]) + pos[17].distanceTo(pos[18]) }; };
  const guardar = (nome, C, quadros) => { const r = new Int16Array(quadros.length * N * 4), q = []; let antes = null; quadros.forEach((f, k) => { for (let i = 0; i < N; i++) { const w = f.D[i].clone().multiply(C.B[i]).normalize(); if (antes && antes[i].dot(w) < 0) w.set(-w.x, -w.y, -w.z, -w.w); (f.W ||= [])[i] = w; r.set([w.x, w.y, w.z, w.w].map((v) => Math.round(v * 32767)), (k * N + i) * 4); } antes = f.W; q.push(...[f.raiz.x, f.raiz.y, f.raiz.z].map((v) => +(v / C.perna).toFixed(4))); });
    let s = ''; for (const b of new Uint8Array(r.buffer)) s += String.fromCharCode(b); saida[nome] = { n: quadros.length, r: btoa(s), q }; };
  const fk = (C, D, raiz) => { const P = []; for (let i = 0; i < N; i++) { const p = C.pais[i]; P[i] = p < 0 ? raiz.clone() : C.pos[i].clone().sub(C.pos[p]).applyQuaternion(D[p]).add(P[p]); } return P; };
  const quadro = (cima, polo) => { const y = cima.clone().normalize(), x = V(0, 0, 0).crossVectors(y, polo).normalize(), z = V(0, 0, 0).crossVectors(x, y); return Qt().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, z)); };
  const X = V(1, 0, 0), Y = V(0, 1, 0), Z = V(0, 0, 1), gira = (e, a) => Qt().setFromAxisAngle(e, a);
  for (const [g, id] of [['m', 'm002'], ['f', 'f001']]) {
    const C = corpo(id), dirB = (i) => C.pos[FILHO[i]].clone().sub(C.pos[i]);
    const base = (tronco, cabeca = 0) => { const D = Array.from({ length: N }, Qt); for (const i of [0, 1, 2, 3, 4, 6, 11]) D[i].copy(tronco[Math.min(i, 3)] || tronco[0]); D[4] = tronco[4] || D[3].clone(); D[5] = gira(X, cabeca); return D; };
    const membro = (D, raiz, a, alvo, polo, poloB) => { const P = fk(C, D, raiz), b = a + 1, c = a + 2, l1 = dirB(a).length(), l2 = dirB(b).length(), d = alvo.clone().sub(P[a]), r = Math.min(d.length(), (l1 + l2) * 0.995); d.normalize(); const p = polo.clone().addScaledVector(d, -polo.dot(d)).normalize(), co = Math.max(-1, Math.min(1, (l1 * l1 + r * r - l2 * l2) / (2 * l1 * r))), J = P[a].clone().addScaledVector(d, l1 * co).addScaledVector(p, l1 * Math.sqrt(1 - co * co)), F = P[a].clone().addScaledVector(d, r);
    const da = J.clone().sub(P[a]), db = F.clone().sub(J); D[a] = quadro(da, p).multiply(quadro(dirB(a), poloB).invert()); D[b] = quadro(db, p).multiply(quadro(dirB(b), poloB).invert()); D[c] = D[b].clone(); return F; };
    const braco = (D, raiz, l, alvo, polo, mao) => { const a = l > 0 ? 7 : 12; membro(D, raiz, a, alvo, polo, V(0, 0, -1)); if (mao) D[a + 2] = Qt().setFromUnitVectors(dirB(a + 2).normalize(), mao.clone().normalize()); D[a + 3] = D[a + 2].clone(); };
    const perna = (D, raiz, l, alvo, polo, pe = 0, vira = 0) => { const a = l > 0 ? 16 : 20; membro(D, raiz, a, alvo, polo, Z); D[a + 2] = gira(Y, vira).multiply(gira(X, pe)); D[a + 3] = D[a + 2].clone(); };
    const dq = Math.abs(C.pos[16].x), H = C.pos[0].y, faz = (nome, n, f) => guardar(g + '_' + nome, C, Array.from({ length: n + 1 }, (_, k) => f(k / n * 6.28318)));
    const v3 = (a) => V(...a);
    if (qual === 'sentados') { for (const [nome, pose] of Object.entries(SENTADOS)) faz('senta_' + nome, 60, (t) => { const p = pose(g, t), T = (k, x = 1) => gira(Y, (p.torce || 0) * k).multiply(gira(X, p.frente * x)), D = base([gira(X, p.frente < 0 ? p.frente * 0.4 : p.frente * 0.15), T(0.35, 0.6), T(0.7), T(1), T(1, 0.8)]), raiz = V(0, QUADRIL, 0); D[4] = gira(Y, (p.torce || 0) + p.olha[0] * 0.4).multiply(gira(X, p.frente * 0.8 + p.olha[1] * 0.4)); D[5] = gira(Y, (p.torce || 0) + p.olha[0]).multiply(gira(X, p.frente * 0.8 + p.olha[1] + 0.06));
      for (const l of [1, -1]) { perna(D, raiz, l, V(l * 0.15, C.pos[18].y, 0.4 + l * 0.03 + (p.pes || 0)), V(l * 0.15, 0.8, 1), 0, l * 0.12); braco(D, raiz, l, v3(l > 0 ? p.esq : p.dir), nome === 'largado' ? V(l * 0.4, -0.1, -1) : V(l * 0.6, -1, -0.15), v3(l > 0 ? p.maoEsq : p.maoDir)); } return { D, raiz }; }); continue; }
    for (const [nome, pose] of Object.entries(POSES)) { const emPe = nome === 'timpano' || nome === 'regente' || nome === 'cozinha', cello = nome === 'violoncelo';
      faz(nome, QUADROS[nome], (t) => { const p = pose(g, t), s = Math.sin(t) * 0.02, inclina = cello ? 0.1 : nome === 'cozinha' ? 0.1 : emPe ? 0.03 : 0.02, D = base([gira(X, 0), gira(X, inclina / 2 + s / 2), gira(X, inclina + s), gira(X, inclina + s), gira(X, 0.08)], p.cabeca ?? (nome === 'cozinha' ? 0.42 : nome === 'timpano' ? 0.25 : 0.1)), raiz = V(0, emPe ? H - 0.012 : QUADRIL, 0); if (nome === 'violino') D[5] = gira(Y, 0.42).multiply(gira(X, 0.18)).multiply(gira(Z, -0.12));
        for (const l of [1, -1]) { if (emPe) perna(D, raiz, l, V(l * (dq + 0.05), C.pos[18].y, l * 0.05), V(l * 0.2, 0, 1), 0, l * 0.2); else perna(D, raiz, l, V(l * (cello ? 0.3 : 0.15), C.pos[18].y, cello ? 0.36 : 0.4 + l * 0.03), V(l * (cello ? 1.1 : 0.15), 0.8, 1), 0, l * (cello ? 0.5 : 0.12)); }
        braco(D, raiz, 1, v3(p.esq), nome === 'violoncelo' ? V(1, -0.25, 0.3) : V(0.55, -1, -0.1), v3(p.maoEsq)); braco(D, raiz, -1, v3(p.dir), cello ? V(-1, -0.2, 0) : V(-0.75, -0.8, -0.2), v3(p.maoDir)); return { D, raiz }; }); }
    // levar o cachorro: o andar do parque com a mão direita à frente, na guia
    { const c = and[g + '_andar'], R = new Int16Array(Uint8Array.from(atob(c.r), (x) => x.charCodeAt(0)).buffer), L = []; for (let k = 0; k < c.n; k++) { const D = [], raiz = V(c.q[k * 3], c.q[k * 3 + 1], c.q[k * 3 + 2]).multiplyScalar(C.perna); for (let i = 0; i < N; i++) { const o = (k * N + i) * 4; D.push(new THREE.Quaternion(R[o], R[o + 1], R[o + 2], R[o + 3]).normalize().multiply(C.B[i].clone().invert())); } braco(D, raiz, -1, v3(COLEIRA).add(V(0, Math.sin(k / (c.n - 1) * 12.566) * 0.012, 0)), V(-0.5, -0.4, -1), V(0.1, -0.35, 1)); L.push({ D, raiz }); } guardar(g + '_guia', C, L); }
  }
  return { saida, info };
}
