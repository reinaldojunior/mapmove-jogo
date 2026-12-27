// Nado crawl e mergulho feitos na conta, por cima de qualquer personagem do jogo (todos têm os mesmos ossos). Direções no espaço do
// corpo em pé: y = para cima (rumo do nado, quando deitado), z = para a frente do peito (o fundo da lagoa, quando deitado), x = lado.
import * as THREE from 'three';

const a = new THREE.Vector3(), b = new THREE.Vector3(), d = new THREE.Vector3(), q = new THREE.Quaternion(), qp = new THREE.Quaternion(), qw = new THREE.Quaternion(), qc = new THREE.Quaternion();
// gira o osso até a ponta dele (o osso filho) apontar para a direção pedida; k = 0 deixa como está, 1 = total
function apontar(o, osso, filho, x, y, z, k = 1) {
  const O = o.ossos[osso], F = o.ossos[filho]; if (!O || !F || k <= 0) return;
  O.updateWorldMatrix(true, false); F.updateWorldMatrix(false, false); a.setFromMatrixPosition(O.matrixWorld); b.setFromMatrixPosition(F.matrixWorld).sub(a).normalize();
  o.corpo.getWorldQuaternion(qc); d.set(x, y, z).normalize().applyQuaternion(qc); q.setFromUnitVectors(b, d); if (k < 1) q.slerp(qw.identity(), 1 - k);
  O.getWorldQuaternion(qw); O.parent.getWorldQuaternion(qp); O.quaternion.copy(qp.invert().multiply(q.multiply(qw)));
}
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

export function mergulhar(o, k) { // flecha: braços juntos acima da cabeça, pernas e pés esticados
  for (const [n, l] of LADOS) {
    apontar(o, n + 'Arm', n + 'ForeArm', l * 0.10, 1, 0.10, k); apontar(o, n + 'ForeArm', n + 'Hand', -l * 0.13, 1, 0.04, k);
    apontar(o, n + 'UpLeg', n + 'Leg', l * 0.04, -1, 0.02, k); apontar(o, n + 'Leg', n + 'Foot', 0, -1, -0.03, k); apontar(o, n + 'Foot', n + 'ToeBase', 0, -1, 0.3, k * 0.9);
  }
  o.ossos.neck?.rotateX(0.25 * k);
}
