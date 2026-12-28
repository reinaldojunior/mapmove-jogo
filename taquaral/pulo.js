// Pulo comum, feito na conta por cima de qualquer personagem (todos têm os mesmos ossos): parado, sobe com os braços e recolhe os joelhos;
// correndo, salta em passada; na chegada dobra os joelhos. O mergulho de cabeça fica só para quem pula com água na frente (nado.js).
import { apontar } from './nado.js';

const mix = (a, b, k) => a + (b - a) * k, sv = (k) => { const c = Math.max(0, Math.min(1, k)); return c * c * (3 - 2 * c); };
export const DURA = 0.26; // segundos do amortecimento
// momento do pulo: solta (0 → 1 saindo do chão), alto (1 no ponto mais alto) e passada (0 parado, 1 correndo)
export const fase = (t, vy, v) => ({ solta: sv(t / 0.12), alto: sv(1 - Math.abs(vy) / 5.6), passada: sv((v - 1) / 3.2) });
// quanto o quadril desce com o joelho dobrado: um mergulhinho rápido e a volta
export const amortece = (t) => (t <= 0 || t >= DURA ? 0 : Math.sin(sv(t / DURA) * Math.PI));

function perna(o, n, l, coxa, joelho, k) { // ângulos em radianos para a frente (coxa) e para trás (joelho)
  apontar(o, n + 'UpLeg', n + 'Leg', l * 0.09, -Math.cos(coxa), Math.sin(coxa), k); const c = coxa - joelho; apontar(o, n + 'Leg', n + 'Foot', l * 0.02, -Math.cos(c), Math.sin(c), k); const p = c + 1.0; apontar(o, n + 'Foot', n + 'ToeBase', 0, -Math.cos(p), Math.sin(p), k * 0.9);
}
function braco(o, n, l, abre, frente, sobe, k, dobra = 0.55) { apontar(o, n + 'Arm', n + 'ForeArm', l * abre, sobe, frente, k); apontar(o, n + 'ForeArm', n + 'Hand', l * abre * 0.35, sobe + dobra, frente + dobra, k); }
// chamar depois de mix.update, com o corpo já no lugar. J: noAr, tAr, vy, v, pousa (segundos desde a chegada)
export function posarPulo(o, J) {
  if (J.noAr) {
    const { solta, alto, passada: c } = fase(J.tAr || 0, J.vy, J.v), ar = sv((J.vy + 5) / 8); /* braços: no alto subindo, abertos descendo */ o.f.updateMatrixWorld(true);
    perna(o, 'Left', 1, mix(mix(0.12, 0.95, alto), mix(0.75, 1.2, alto), c), mix(mix(0.2, 1.5, alto), mix(0.75, 0.85, alto), c), solta);
    perna(o, 'Right', -1, mix(mix(0.05, 0.8, alto), mix(-0.35, -0.6, alto), c), mix(mix(0.2, 1.4, alto), mix(0.35, 0.95, alto), c), solta);
    braco(o, 'Left', 1, 0.6, mix(0.3, -0.5, c), mix(mix(-0.55, 0.75, ar), -0.45, c), solta, mix(0.25, 0.55, c)); braco(o, 'Right', -1, 0.6, mix(0.3, 0.6, c), mix(mix(-0.55, 0.75, ar), -0.25, c), solta, mix(0.25, 0.55, c)); o.ossos.Spine?.rotateX(0.1 * solta * (1 - alto));
  } else if (J.pousa < DURA) {
    const k = amortece(J.pousa) * (1 - 0.75 * sv((J.v - 1) / 3)); if (k < 0.01) return; const q = 0.75 * k; o.f.position.y -= 0.82 * (1 - Math.cos(q)); o.f.updateMatrixWorld(true);
    for (const [n, l] of [['Left', 1], ['Right', -1]]) { perna(o, n, l, q, q * 1.9, sv(k * 3)); braco(o, n, l, 0.5, 0.35, -0.7, k * 0.7); } o.ossos.Spine?.rotateX(0.22 * k);
  }
}
