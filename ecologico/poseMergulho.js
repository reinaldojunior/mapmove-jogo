// O corpo de quem nada no fundo do lago: nado de peito feito na conta (bacia e ombros sempre alinhados, para a roupa não torcer) e, parado, boiando em pé com braços e pernas leves.
// Direções no espaço do corpo em pé: x = lado (positivo para a esquerda), y = rumo do nado, z = frente do peito. Vale para qualquer personagem, bicho também: os ossos têm os mesmos nomes.
import * as THREE from 'three';
import { apontar } from '../taquaral/nado.js';

// cada linha: instante do ciclo (0 a 1), braço, antebraço, coxa, perna, pé
export const NADO = [
  [0.00, [0.10, 1, 0.16], [-0.12, 1, 0.06], [0.05, -1, 0.02], [0.02, -1, -0.06], [0.04, -1, 0.22]], // deslizando, todo esticado
  [0.22, [0.18, 1, 0.20], [0.02, 1, 0.10], [0.05, -1, 0.03], [0.02, -1, -0.08], [0.04, -1, 0.22]],
  [0.36, [0.85, 0.72, 0.30], [0.62, 0.70, 0.45], [0.06, -1, 0.05], [0.03, -1, -0.12], [0.04, -1, 0.24]], // as mãos abrem
  [0.48, [0.95, 0.10, 0.46], [0.18, -0.30, 1], [0.10, -1, 0.14], [0.05, -1, -0.45], [0.10, -1, 0.10]], // puxam a água com o cotovelo alto
  [0.58, [0.55, -0.30, 0.78], [-0.52, 0.45, 0.80], [0.20, -1, 0.36], [0.08, -0.62, -0.85], [0.42, -0.62, -0.42]], // juntam na frente do peito e os calcanhares sobem
  [0.68, [0.30, 0.55, 0.72], [-0.22, 1, 0.28], [0.27, -1, 0.34], [0.26, -0.92, -0.62], [0.66, -0.50, -0.10]], // os braços voltam para a frente
  [0.80, [0.14, 1, 0.26], [-0.10, 1, 0.10], [0.26, -1, 0.10], [0.24, -1, -0.12], [0.36, -0.90, 0.20]], // a pernada fecha
  [0.92, [0.10, 1, 0.18], [-0.12, 1, 0.06], [0.07, -1, 0.03], [0.04, -1, -0.06], [0.05, -1, 0.22]],
  [1.00, [0.10, 1, 0.16], [-0.12, 1, 0.06], [0.05, -1, 0.02], [0.02, -1, -0.06], [0.04, -1, 0.22]],
];
const OSSOS = [['Arm', 'ForeArm'], ['ForeArm', 'Hand'], ['UpLeg', 'Leg'], ['Leg', 'Foot'], ['Foot', 'ToeBase']], v = new THREE.Vector3(), w = new THREE.Vector3();
// direção do membro j no instante f, sem tranco nas emendas
export function membro(f, j, o) {
  const t = ((f % 1) + 1) % 1; let i = 1; while (i < NADO.length - 1 && NADO[i][0] < t) i++; const A = NADO[i - 1], B = NADO[i], u = (t - A[0]) / (B[0] - A[0]), k = u * u * (3 - 2 * u); return o.fromArray(A[j]).normalize().lerp(w.fromArray(B[j]).normalize(), k).normalize();
}
// k: 0 parado, 1 nadando; f: ciclos do nado; t: segundos, para o balanço de quem está parado
export function nadarNoFundo(o, f, k, t) {
  const onda = Math.sin(f * 6.2832 - 1.2) * k, C = o.ossos; C.Spine02?.rotateX(-0.05 * k + onda * 0.05); C.Spine01?.rotateX(-0.04 * k + onda * 0.04); C.neck?.rotateX(-0.42 * k - onda * 0.08); C.Head?.rotateX(-0.22 * k);
  for (const [n, l] of [['Left', 1], ['Right', -1]]) {
    const s = Math.sin(t * 1.5 + (l < 0 ? 0.5 : 0)), c = Math.cos(t * 1.5 + (l < 0 ? 0.5 : 0)), p = Math.sin(t * 1.25 + (l < 0 ? Math.PI : 0)), p2 = Math.sin(t * 1.25 - 0.9 + (l < 0 ? Math.PI : 0)), solto = [[0.62 + 0.08 * s, -0.78, 0.34], [0.42 + 0.22 * s, -0.12 + 0.08 * c, 0.85], [0.09, -1, 0.16 + 0.16 * p], [0.04, -1, -0.30 + 0.16 * p2], [0.06, -1, 0.42]];
    OSSOS.forEach(([a, b], j) => { membro(f, j + 1, v).lerp(w.fromArray(solto[j]).normalize(), 1 - k).normalize(); if (j === 0) apontar(o, n + a, n + b, l * 1, 0.1, 0.25); /* o braço sobe sempre pelo lado: o ombro não dobra ao contrário */ apontar(o, n + a, n + b, l * v.x, v.y, v.z); });
  }
}
