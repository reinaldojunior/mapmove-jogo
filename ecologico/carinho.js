// Carinho no cachorro: a pessoa se agacha ao lado dele, com um joelho no chão, e passa a mão da cabeça até as costas, encostando no pelo de verdade.
import * as THREE from 'three';
import { alcancar, apontar } from '../taquaral/nado.js';
import { animar, esquece } from './corpo.js';

export const DURA = 4.2; const AGACHA = 0.55, V = () => new THREE.Vector3(), sv = (x) => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };
// pontos do alto do cachorro, da testa até o meio das costas: um vértice da malha em cada fatia, perto do meio do corpo
export function lombo(malha, n = 9) {
  const P = malha.geometry.attributes.position; malha.geometry.computeBoundingBox(); const { min, max } = malha.geometry.boundingBox, L = max.x - min.x, W = (max.z - min.z), x0 = max.x - L * 0.16, x1 = min.x + L * 0.45, R = [];
  for (let k = 0; k < n; k++) { const x = x0 + (x1 - x0) * k / (n - 1); let m = -1, y = -1e9; for (let i = 0; i < P.count; i++) if (Math.abs(P.getX(i) - x) < L * 0.035 && Math.abs(P.getZ(i)) < W * 0.14 && P.getY(i) > y) { y = P.getY(i); m = i; } if (m >= 0) R.push(m); } return R;
}
export function criarCarinho({ piso }) {
  let o = null, t = 0, lado = 1, de = null, ate = null, falou = false; const a = V(), b = V(), alvo = V(), polo = V(), q = V(), frente = V(), dir = V(), pes = {}, H = V();
  const api = { get ativo() { return !!o; }, get dupla() { return o; }, get mao() { return q; },
    comeca(dupla, J) { o = dupla; t = 0; falou = false; const c = o.c, lx = Math.cos(c.ang), lz = -Math.sin(c.ang); lado = (J.p.x - c.x) * lx + (J.p.z - c.z) * lz >= 0 ? 1 : -1; if (Math.hypot(c.x + lx * lado * 0.6 - o.x, c.z + lz * lado * 0.6 - o.z) < 0.55) lado = -lado; /* do lado onde o dono não está */
      const f = c.alt * 0.2; de = { x: J.p.x, z: J.p.z }; ate = { x: c.x + Math.sin(c.ang) * f + lx * lado * 0.5, z: c.z + Math.cos(c.ang) * f + lz * lado * 0.5 }; J.v = 0; o.carinho = o.para = DURA + 0.6; o.c.lombo ||= lombo(o.c.m); },
    solta(eu) { if (!o) return; o.carinho = Math.min(o.carinho, 0.3); o = null; eu.corpo.position.set(0, 0, 0); esquece(eu); },
    // devolve o nome do cachorro uma vez, quando a mão encosta nele
    anda(dt, eu, J, quer) {
      t += dt; if (quer && t > 0.9 && t < DURA - AGACHA) t = DURA - AGACHA; const c = o.c, entra = sv(t / AGACHA), sai = sv((DURA - t) / AGACHA), k = Math.min(entra, sai), vai = sv(t / 0.45); J.p.x = de.x + (ate.x - de.x) * vai; J.p.z = de.z + (ate.z - de.z) * vai; J.p.y = piso(J.p.x, J.p.z); J.v = 0;
      const lx = Math.cos(c.ang) * lado, lz = -Math.sin(c.ang) * lado, mira = Math.atan2(-lx, lz), dif = ((mira - J.ang + Math.PI) % 6.28318 + 6.28318) % 6.28318 - Math.PI; J.ang += dif * Math.min(1, dt * 9);
      eu.toca('Parado'); eu.corpo.rotation.set(0, 0, 0); eu.corpo.position.set(0, 0, 0); eu.f.position.copy(J.p); eu.f.rotation.set(0, Math.PI - J.ang, 0); animar(eu, dt); eu.f.updateMatrixWorld(true); for (const n of ['Left', 'Right']) (pes[n] ||= V()).setFromMatrixPosition(eu.ossos[n + 'Foot'].matrixWorld); H.setFromMatrixPosition(eu.ossos.Hips.matrixWorld); const alto = H.y - J.p.y;
      frente.set(Math.sin(J.ang), 0, -Math.cos(J.ang)); dir.set(frente.z * -1, 0, frente.x); // dir = direita da pessoa
      eu.corpo.position.y = -alto * 0.55 * k; eu.corpo.position.z = -0.1 * k; eu.f.updateMatrixWorld(true); apontar(eu, 'Spine02', 'Spine01', 0, 1, 0.45 * k); apontar(eu, 'Spine01', 'Spine', 0, 1, 0.75 * k); apontar(eu, 'Spine', 'neck', 0, 1, 0.95 * k); eu.ossos.neck?.rotateX(-0.12 * k);
      // pé esquerdo plantado à frente, joelho direito no chão com o pé atrás
      alvo.copy(pes.Left).addScaledVector(frente, 0.05 * k); alcancar(eu, 'LeftUpLeg', 'LeftLeg', 'LeftFoot', alvo, polo.copy(frente).addScaledVector(dir, -0.25)); apontar(eu, 'LeftFoot', 'LeftToeBase', 0.08, -0.42, 1);
      alvo.copy(pes.Right).addScaledVector(frente, -0.42 * k); alvo.y += 0.05 * k; alcancar(eu, 'RightUpLeg', 'RightLeg', 'RightFoot', alvo, polo.copy(frente).addScaledVector(dir, 0.12).setY(-0.35 * k)); apontar(eu, 'RightFoot', 'RightToeBase', -0.05, -0.42 - 0.9 * k, 1 - 0.55 * k);
      // mão direita no pelo: vai devagar da testa às costas, levanta e volta; a esquerda descansa no joelho
      const L = c.lombo, u = Math.max(0, t - AGACHA) / 1.15, ida = u % 1, s = ida < 0.72 ? sv(ida / 0.72) : 1 - sv((ida - 0.72) / 0.28), i = Math.min(L.length - 1.001, s * (L.length - 1)), j = Math.floor(i); c.h.updateMatrixWorld(true); c.m.getVertexPosition(L[j], a).applyMatrix4(c.m.matrixWorld); c.m.getVertexPosition(L[j + 1], b).applyMatrix4(c.m.matrixWorld); a.lerp(b, i - j); q.copy(a);
      const sobe = ida < 0.72 ? 0 : Math.sin((ida - 0.72) / 0.28 * Math.PI) * 0.07; eu.ossos.RightArm.updateWorldMatrix(true, false); b.setFromMatrixPosition(eu.ossos.RightArm.matrixWorld).sub(a).normalize(); a.addScaledVector(b, 0.12); a.y += 0.025 + sobe; eu.ossos.RightHand.updateWorldMatrix(true, false); b.setFromMatrixPosition(eu.ossos.RightHand.matrixWorld); a.lerp(b, 1 - sv((k - 0.45) / 0.55)); alcancar(eu, 'RightArm', 'RightForeArm', 'RightHand', a, polo.copy(dir).setY(-0.7));
      eu.ossos.LeftLeg.updateWorldMatrix(true, false); eu.ossos.LeftHand.updateWorldMatrix(true, false); a.setFromMatrixPosition(eu.ossos.LeftLeg.matrixWorld).addScaledVector(frente, -0.04); a.y += 0.07; b.setFromMatrixPosition(eu.ossos.LeftHand.matrixWorld); a.lerp(b, 1 - k); alcancar(eu, 'LeftArm', 'LeftForeArm', 'LeftHand', a, polo.copy(dir).negate().setY(-0.6));
      c.gosta = k; c.olha = -lado * 0.55 * k; if (t >= DURA) { c.gosta = c.olha = 0; api.solta(eu); return null; } if (!falou && t > AGACHA) { falou = true; return o.nome; } return null; } };
  return api;
}
