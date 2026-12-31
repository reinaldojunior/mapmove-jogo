// Nado crawl e mergulho feitos na conta, por cima de qualquer personagem do jogo (todos têm os mesmos ossos). Direções no espaço do
// corpo em pé: y = para cima (rumo do nado, quando deitado), z = para a frente do peito (o fundo da lagoa, quando deitado), x = lado.
import * as THREE from 'three';

const a = new THREE.Vector3(), b = new THREE.Vector3(), d = new THREE.Vector3(), q = new THREE.Quaternion(), qp = new THREE.Quaternion(), qw = new THREE.Quaternion(), qc = new THREE.Quaternion();
// gira o osso até a ponta dele (o osso filho) apontar para a direção d, no mundo; k = 0 deixa como está, 1 = total
function mirar(o, osso, filho, k = 1) {
  const O = o.ossos[osso], F = o.ossos[filho]; if (!O || !F || k <= 0) return;
  O.updateWorldMatrix(true, false); F.updateWorldMatrix(false, false); a.setFromMatrixPosition(O.matrixWorld); b.setFromMatrixPosition(F.matrixWorld).sub(a).normalize();
  q.setFromUnitVectors(b, d.normalize()); if (k < 1) q.slerp(qw.identity(), 1 - k);
  O.getWorldQuaternion(qw); O.parent.getWorldQuaternion(qp); O.quaternion.copy(qp.invert().multiply(q.multiply(qw)));
}
// a mesma coisa, com a direção no espaço do corpo
export function apontar(o, osso, filho, x, y, z, k = 1) { o.corpo.getWorldQuaternion(qc); d.set(x, y, z).applyQuaternion(qc); mirar(o, osso, filho, k); }
// dois ossos (coxa e perna, braço e antebraço) dobrados para a ponta chegar em "alvo", com a junta virada para "polo" (mundo)
const p0 = new THREE.Vector3(), p1 = new THREE.Vector3(), p2 = new THREE.Vector3(), eD = new THREE.Vector3(), eP = new THREE.Vector3(), junta = new THREE.Vector3();
export function alcancar(o, A, B, C, alvo, polo) {
  for (const [n, v] of [[A, p0], [B, p1], [C, p2]]) { o.ossos[n].updateWorldMatrix(true, false); v.setFromMatrixPosition(o.ossos[n].matrixWorld); }
  const l1 = p0.distanceTo(p1), l2 = p1.distanceTo(p2); eD.copy(alvo).sub(p0); const r = Math.min(eD.length(), (l1 + l2) * 0.995); eD.normalize(); eP.copy(polo).addScaledVector(eD, -polo.dot(eD)).normalize();
  const c = Math.max(-1, Math.min(1, (l1 * l1 + r * r - l2 * l2) / (2 * l1 * r))); junta.copy(p0).addScaledVector(eD, l1 * c).addScaledVector(eP, l1 * Math.sqrt(1 - c * c));
  d.copy(junta).sub(p0); mirar(o, A, B); d.copy(p0).addScaledVector(eD, r).sub(junta); mirar(o, B, C);
}
export const mirarPara = (o, osso, filho, dir, k = 1) => { d.copy(dir); mirar(o, osso, filho, k); };
const LADOS = [['Left', 1, 0], ['Right', -1, Math.PI]];

export function nadar(o, fase, deitado) {
  const f = 1 - deitado; // parado na água: braços abertos remando e pernas de bicicleta
  const rola = Math.sin(fase) * 0.42 * deitado, R = o.ossos.Hips; if (R) { R.rotateY(rola * 0.75); }
  for (const [n, l, de] of LADOS) {
    // braço: entra esticado à frente (y), puxa por baixo (z) até o quadril (−y) e volta por cima da água (−z), com o cotovelo dobrado
    const t = fase + de, s = Math.sin(t), c = Math.cos(t), volta = Math.max(0, -s), puxa = Math.max(0, s);
    apontar(o, n + 'Arm', n + 'ForeArm', l * (0.28 + volta * 0.55) * deitado + l * 0.85 * f, c * deitado - 0.18 * f, s * 0.95 * deitado + f * (0.42 + 0.3 * Math.sin(fase * 1.3)));
    apontar(o, n + 'ForeArm', n + 'Hand', (l * (0.12 - puxa * 0.45)) * deitado + l * (0.55 + 0.35 * Math.sin(fase * 1.3)) * f, (c + volta * 1.1 - puxa * 0.35) * deitado - 0.1 * f, (s * 0.8 + volta * 1.25 + puxa * 0.55) * deitado + 0.7 * f);
    // pernada: três batidas por braçada, do quadril, com o joelho solto
    const p = Math.sin(fase * 3 + de), p2 = Math.sin(fase * 3 + de - 0.9);
    apontar(o, n + 'UpLeg', n + 'Leg', l * (0.07 + 0.16 * f), -1, p * 0.24 * deitado + (0.45 + 0.35 * Math.sin(fase * 1.6 + de)) * f);
    apontar(o, n + 'Leg', n + 'Foot', l * 0.05, -1, (p2 * 0.26 - 0.14) * deitado + (-0.55 + 0.4 * Math.cos(fase * 1.6 + de)) * f);
    apontar(o, n + 'Foot', n + 'ToeBase', l * 0.05, -1, 0.35 + 0.5 * f, 0.8);
  }
  // cabeça: olha para a frente e vira para respirar a cada duas braçadas
  const H = o.ossos.neck; if (H) { const resp = Math.max(0, Math.sin(fase * 0.5) - 0.55) / 0.45; H.rotateX(-0.75 * deitado); H.rotateY((1.05 * resp - rola * 0.6) * deitado); }
}

// ─── nado de verdade: braçadas gravadas de um nadador (mocap.cs.cmu.edu), guardadas como direções dos ossos ───
let CAP = null; const N3 = 17, mA = new THREE.Matrix4(), ex = new THREE.Vector3(), ey = new THREE.Vector3(), ez = new THREE.Vector3(), qa = new THREE.Quaternion(), qb = new THREE.Quaternion(), D = Array.from({ length: N3 }, () => new THREE.Vector3());
export const carregarNado = async (url) => { CAP = await (await fetch(url)).json(); };
const base = (cima, lado, s) => { ey.copy(cima).normalize(); ez.crossVectors(lado, ey).normalize(); ex.crossVectors(ey, ez); return s.setFromRotationMatrix(mA.makeBasis(ex, ey, ez)); };
const onde = (o, n, v) => v.setFromMatrixPosition(o.ossos[n].matrixWorld);
function ler(nome, t, peso) { const L = CAP[nome], n = L.length, i = ((t * CAP.fps) % n + n) % n, i0 = Math.floor(i), k = i - i0, A = L[i0], B = L[(i0 + 1) % n]; for (let j = 0; j < N3; j++) { D[j].x += (A[j * 3] * (1 - k) + B[j * 3] * k) * peso; D[j].y += (A[j * 3 + 1] * (1 - k) + B[j * 3 + 1] * k) * peso; D[j].z += (A[j * 3 + 2] * (1 - k) + B[j * 3 + 2] * k) * peso; } }
// gira o osso inteiro: do quadro que os ossos formam agora (cima, lado) para o quadro gravado
function virar(o, osso, de, ate, dir, esq, cima, lado, k) {
  o.corpo.updateWorldMatrix(true, true); const O = o.ossos[osso]; if (!O) return; onde(o, ate, a).sub(onde(o, de, b)); onde(o, esq, d).sub(onde(o, dir, b)); base(a, d, qa).invert(); base(cima, lado, qb); o.corpo.getWorldQuaternion(qc); q.copy(qc).multiply(qb).multiply(qa); if (k < 1) q.slerp(qw.identity(), 1 - k);
  O.getWorldQuaternion(qw); O.parent.getWorldQuaternion(qp); O.quaternion.copy(qp.invert().multiply(q.multiply(qw)));
}
// ombros virados em relação à bacia: a torção é repartida pelos três ossos da coluna (de baixo para cima); num osso só a cintura afinava e a roupa saía torcida
const COLUNA = ['Spine02', 'Spine01', 'Spine'], qt = new THREE.Quaternion(), qi = new THREE.Quaternion();
export function virarColuna(o, cima, lado) {
  const L = COLUNA.filter((n) => o.ossos[n]); o.coluna0 ||= L.map((n) => o.ossos[n].quaternion.clone()); L.forEach((n, i) => o.ossos[n].quaternion.copy(o.coluna0[i])); /* parte sempre da coluna reta: nada se soma de um quadro para o outro */ o.corpo.updateWorldMatrix(true, true); const S = o.ossos.Spine; if (!S) return; onde(o, 'neck', a).sub(onde(o, 'Spine', b)); onde(o, 'LeftArm', d).sub(onde(o, 'RightArm', b)); base(a, d, qa).invert(); base(cima, lado, qb); o.corpo.getWorldQuaternion(qc); qt.copy(qc).multiply(qb).multiply(qa); if (qt.w < 0) qt.set(-qt.x, -qt.y, -qt.z, -qt.w); qi.identity().slerp(qt, 1 / L.length);
  for (const n of L) { const O = o.ossos[n]; O.updateWorldMatrix(true, false); O.getWorldQuaternion(qw); O.parent.getWorldQuaternion(qp); O.quaternion.copy(qp.invert().multiply(q.copy(qi).multiply(qw))); }
}
// tronco, cabeça e braços a partir de direções no espaço do corpo: [tronco, bacia, ombros, pescoço, rosto, braço e antebraço esquerdos, direitos]
export function vestirPose(o, P) {
  virar(o, 'Hips', 'Hips', 'neck', 'RightUpLeg', 'LeftUpLeg', P[0], P[1], 1); virarColuna(o, P[0], P[2]); o.corpo.updateWorldMatrix(true, true); const H = o.ossos.Head; if (H && o.cabeca0) { ez.copy(P[4]).normalize(); ex.crossVectors(P[3], ez).normalize(); ey.crossVectors(ez, ex); qb.setFromRotationMatrix(mA.makeBasis(ex, ey, ez)); o.corpo.getWorldQuaternion(qc); q.copy(qc).multiply(qb).multiply(o.cabeca0); H.parent.getWorldQuaternion(qp); H.quaternion.copy(qp.invert().multiply(q)); }
  for (const [n, j] of [['Left', 5], ['Right', 7]]) { apontar(o, n + 'Arm', n + 'ForeArm', P[j].x, P[j].y, P[j].z); apontar(o, n + 'ForeArm', n + 'Hand', P[j + 1].x, P[j + 1].y, P[j + 1].z); }
}
export const ESTILOS = ['crawl', 'costas', 'peito', 'borboleta'];
// t = tempo do ciclo; de → para = estilos, m = mistura (0 a 1); rola = giro do corpo no próprio eixo (π = de costas); k = 0 parado na água, 1 nadando
export function nadarGravado(o, t, de, para, m, rola, k) {
  nadar(o, t * 2.2, 0); if (!CAP || k <= 0) return; for (const v of D) v.set(0, 0, 0); if (m < 1) ler(de, t, 1 - m); if (m > 0) ler(para, t, m);
  const esticado = (de === 'peito' ? 0 : 1 - m) + (para === 'peito' ? 0 : m); for (const n of [13, 16]) D[n].y -= 0.9 * esticado; // pé esticado na pernada
  if (rola) { const c = Math.cos(rola), s = Math.sin(rola); for (const v of D) { const x = v.x; v.x = x * c + v.z * s; v.z = v.z * c - x * s; } }
  virar(o, 'Hips', 'Hips', 'neck', 'RightUpLeg', 'LeftUpLeg', D[0], D[1], k); virar(o, 'Spine', 'Spine', 'neck', 'RightArm', 'LeftArm', D[0], D[2], k);
  o.corpo.updateWorldMatrix(true, true); const H = o.ossos.Head; if (H && o.cabeca0) { ez.copy(D[4]).normalize(); ex.crossVectors(D[3], ez).normalize(); ey.crossVectors(ez, ex); qb.setFromRotationMatrix(mA.makeBasis(ex, ey, ez)); o.corpo.getWorldQuaternion(qc); q.copy(qc).multiply(qb).multiply(o.cabeca0); H.getWorldQuaternion(qw); qw.slerp(q, k); H.parent.getWorldQuaternion(qp); H.quaternion.copy(qp.invert().multiply(qw)); }
  let j = 5; for (const [par, filhos] of [['Arm', ['Arm', 'ForeArm', 'Hand']], ['Leg', ['UpLeg', 'Leg', 'Foot', 'ToeBase']]]) for (const n of ['Left', 'Right']) { if (par === 'Arm') { for (let i = 0; i < 2; i++) { const v = D[j + i]; apontar(o, n + filhos[i], n + filhos[i + 1], v.x, v.y, v.z, k); } j += 3; } else { for (let i = 0; i < 3; i++) { const v = D[j + i]; apontar(o, n + filhos[i], n + filhos[i + 1], v.x, v.y, v.z, k); } j += 3; } }
}

export function mergulhar(o, k) { // flecha: braços juntos acima da cabeça, pernas e pés esticados
  for (const [n, l] of LADOS) {
    apontar(o, n + 'Arm', n + 'ForeArm', l * 0.10, 1, 0.10, k); apontar(o, n + 'ForeArm', n + 'Hand', -l * 0.13, 1, 0.04, k);
    apontar(o, n + 'UpLeg', n + 'Leg', l * 0.04, -1, 0.02, k); apontar(o, n + 'Leg', n + 'Foot', 0, -1, -0.03, k); apontar(o, n + 'Foot', n + 'ToeBase', 0, -1, 0.3, k * 0.9);
  }
  o.ossos.neck?.rotateX(0.25 * k);
}

export function pendurar(o, t) { // tirolesa: mãos nas alças, corpo solto, pernas balançando
  for (const [n, l, de] of LADOS) {
    apontar(o, n + 'Arm', n + 'ForeArm', l * 0.42, 1, 0.16); apontar(o, n + 'ForeArm', n + 'Hand', l * 0.02, 1, 0.02);
    const p = Math.sin(t * 2.2 + de * 0.4) * 0.16; apontar(o, n + 'UpLeg', n + 'Leg', l * 0.12, -1, 0.5 + p); apontar(o, n + 'Leg', n + 'Foot', l * 0.05, -1, -0.35 + p); apontar(o, n + 'Foot', n + 'ToeBase', l * 0.1, -0.7, 0.8);
  }
}
// kart: K leva do espaço do kart (+x frente, +z direita, chão em y = 0) para o mundo; as mãos vão ao volante e os pés aos pedais do modelo
export const BANCO = { x: -0.33, y: 0.215, tomba: 0.17 }; const alvoK = new THREE.Vector3(), poloK = new THREE.Vector3();
export function dirigir(o, K) {
  for (const [n, l] of LADOS) { // olhando para +x, a esquerda é −z
    alcancar(o, n + 'UpLeg', n + 'Leg', n + 'Foot', alvoK.set(0.335, 0.165, -l * 0.17).applyMatrix4(K), poloK.set(0.1, 1, -l * 0.42).transformDirection(K)); d.set(0.62, 0.78, -l * 0.05).transformDirection(K); mirar(o, n + 'Foot', n + 'ToeBase');
    alcancar(o, n + 'Arm', n + 'ForeArm', n + 'Hand', alvoK.set(0.03, 0.485, -l * 0.155).applyMatrix4(K), poloK.set(-0.1, -1, -l * 0.75).transformDirection(K));
  }
}
export function pedalar(o, t) { // pedalinho: sentado, mãos no volante, pés girando os pedais
  for (const [n, l, de] of LADOS) {
    const c = Math.cos(t + de), s = Math.sin(t + de);
    apontar(o, n + 'UpLeg', n + 'Leg', l * 0.14, 0.05 + 0.2 * s, 1); apontar(o, n + 'Leg', n + 'Foot', 0, -0.75 + 0.1 * s, 0.75 + 0.3 * c); apontar(o, n + 'Foot', n + 'ToeBase', 0, 0.35, 1);
    apontar(o, n + 'Arm', n + 'ForeArm', l * 0.32, -0.85, 0.62); apontar(o, n + 'ForeArm', n + 'Hand', -l * 0.24, 0.12, 1);
  }
}
