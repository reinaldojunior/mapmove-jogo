// Bicicleta de pista (roda de trás fechada, guidão curvo, sem freio e sem marcha), capacete e a pose de quem pedala no velódromo. Feita em código, sem marca: desenho nosso.
// Medidas em metros na planta da bicicleta: eixo do pedal em z = 0, frente para +z, chão em y = 0. Roda de 67 cm, entre-eixos de 98 cm (medida comum de bicicleta de pista).
import * as THREE from 'three';
import { V, pinta, caixa, barra, tubo, juntar, malhaDe } from '../taquaral/pecas.js';
import { alcancar, apontar } from '../taquaral/nado.js';
import { centroDoCapacete } from '../taquaral/personagem.js';
import { animar, esquece } from './corpo.js';
import { VELO, doVelo } from './velodromo-lugares.js';
import { G, naCurva, ponto } from './pista-conta.js';

export const RODA = 0.335, TRAS = -0.395, FRENTE = 0.585, PEDIVELA = 0.168, EIXO = [0, 0.285, 0], BANCO = [0, 0.945, -0.215], MAO = [0.2, 0.895, 0.425]; const P = 0x191b1f, A = 0xc3c9ce, W = 0xf2f3f3;
const giro = new THREE.Matrix4(), li = (a, b, x) => Math.max(a, Math.min(b, x));
/** peças da bicicleta: quadro, roda da frente, roda de trás e pedivela, cada lista com a origem no eixo dela. det: 0 (longe), 1, 2 */
export function pecasBici(cor, det = 2) {
  const n = [14, 22, 34][det], m = [4, 6, 8][det], pe = V(...EIXO), sela = V(0, 0.8, -0.168), cano = V(0, 0.815, 0.39), garfo = V(0, 0.69, 0.43), t = V(0, RODA, TRAS), f = V(0, RODA, FRENTE), L = [barra(pe, sela, 0.02, cor, 0.019, m), barra(sela, cano, 0.019, cor, 0.021, m), barra(pe, garfo, 0.026, cor, 0.024, m), barra(cano, garfo, 0.026, W, 0.026, m), barra(sela, V(0, 0.925, -0.206), 0.014, P, 0.014, m), pinta(new THREE.CapsuleGeometry(0.052, 0.17, det ? 3 : 1, det ? 9 : 5).scale(1.15, 1, 0.5).rotateX(Math.PI / 2 - 0.05).translate(0, BANCO[1] - 0.02, BANCO[2] + 0.02), P), barra(cano, V(0, 0.845, 0.385), 0.02, P, 0.02, m), barra(V(0, 0.845, 0.385), V(0, 0.85, 0.475), 0.017, P, 0.017, m)];
  for (const l of [-1, 1]) { L.push(barra(V(l * 0.055, t.y, t.z), V(l * 0.022, 0.79, -0.175), 0.008, cor, 0.01, m), barra(V(l * 0.055, t.y, t.z), V(l * 0.03, 0.29, -0.03), 0.01, cor, 0.012, m), barra(V(l * 0.05, f.y, f.z), V(l * 0.04, 0.685, 0.44), 0.011, W, 0.016, m)); L.push(tubo([V(0, 0.85, 0.475), V(l * 0.12, 0.852, 0.478), V(l * 0.2, 0.848, 0.49), V(l * 0.205, 0.825, 0.56), V(l * 0.205, 0.755, 0.585), V(l * 0.205, 0.705, 0.545), V(l * 0.205, 0.7, 0.45)], 0.0125, P, det ? 6 : 4)); }
  L.push(barra(V(-0.035, 0.69, 0.437), V(0.035, 0.69, 0.437), 0.016, W, 0.016, m));
  const aro = (esp) => [pinta(new THREE.TorusGeometry(RODA - 0.012, 0.0125, det ? 6 : 4, n).rotateY(Math.PI / 2), P), pinta(new THREE.CylinderGeometry(RODA - 0.016, RODA - 0.016, esp, n, 1, true).rotateZ(Math.PI / 2), P)], disco = [...aro(0.02), barra(V(-0.055, 0, 0), V(0.055, 0, 0), 0.02, A, 0.02, 8)], raios = [...aro(0.022), barra(V(-0.045, 0, 0), V(0.045, 0, 0), 0.016, A, 0.016, 8)];
  for (const s of [1, -1]) { disco.push(pinta(new THREE.ConeGeometry(RODA - 0.018, 0.02, n, 1, true).rotateZ(-s * Math.PI / 2).translate(s * 0.019, 0, 0), 0x24272d)); disco.push(pinta(new THREE.RingGeometry(0.14, 0.19, n, 1, 0.3, 2.1).rotateY(s * Math.PI / 2).translate(s * 0.0215, 0, 0), cor)); } // disco fechado com um arco da cor do quadro, para se ver girar
  { const dentro = new THREE.RingGeometry(RODA - 0.075, RODA - 0.018, n, 1); for (const s of [1, -1]) raios.push(pinta(dentro.clone().rotateY(s * Math.PI / 2).translate(s * 0.011, 0, 0), 0x24272d)); } const q = [6, 12, 18][det]; for (let i = 0; i < q; i++) { const a = i / q * Math.PI * 2; raios.push(barra(V(i % 2 ? 0.03 : -0.03, 0, 0), V(0, Math.sin(a) * (RODA - 0.07), Math.cos(a) * (RODA - 0.07)), 0.0022, A, 0.0022, 3)); }
  const pedal = [barra(V(-0.06, 0, 0), V(0.06, 0, 0), 0.019, A, 0.019, 8), barra(V(-0.05, 0, 0), V(-0.045, 0, 0), 0.096, A, 0.096, det ? 22 : 10)]; for (const l of [1, -1]) pedal.push(barra(V(l * 0.065, 0, 0), V(l * 0.075, 0, l * PEDIVELA), 0.0115, P, 0.0115, m), caixa(0.085, 0.018, 0.075, [l * 0.125, 0, l * PEDIVELA], P));
  if (det) for (const y of [0.096, -0.096]) L.push(barra(V(-0.048, EIXO[1] + y, 0), V(-0.048, RODA + y * 0.42, TRAS), 0.0045, 0x3a3d42, 0.0045, 4)); // corrente
  return { quadro: L, frente: raios, tras: disco, pedal };
}
/** motor, tanque, escapamento e farolete da bicicleta que puxa a fila no keirin: o ciclista pedala junto com o motor */
export function pecasMotor(cor, det = 1) {
  const n = [8, 12, 18][det], C = 0x6d7278, L = [caixa(0.15, 0.17, 0.2, [0, 0.47, 0.075], C), pinta(new THREE.CylinderGeometry(0.058, 0.064, 0.17, n).rotateX(0.35).translate(0, 0.6, 0.12), C), pinta(new THREE.CylinderGeometry(0.085, 0.085, 0.06, n).rotateZ(Math.PI / 2).translate(0.1, 0.45, 0.05), A), pinta(new THREE.CapsuleGeometry(0.075, 0.2, det ? 4 : 2, n).rotateZ(Math.PI / 2).translate(0, 0.885, 0.36), cor), tubo([V(0.06, 0.56, 0.16), V(0.13, 0.5, 0.2), V(0.14, 0.3, 0.05), V(0.14, 0.27, -0.3), V(0.14, 0.29, -0.55)], 0.019, A, det ? 7 : 5)];
  for (let i = 0; i < 4; i++) L.push(pinta(new THREE.CylinderGeometry(0.083, 0.083, 0.011, n).rotateX(0.35).translate(0, 0.555 + i * 0.033, 0.104 + i * 0.012), A)); // aletas
  const paralama = (z, a0, a1) => pinta(malhaDe((u, v) => { const a = a0 + (a1 - a0) * u, r = RODA + 0.03 - Math.abs(v - 0.5) * 0.012; return V((v - 0.5) * 0.075, RODA + Math.sin(a) * r, z + Math.cos(a) * r); }, n, 2), cor); L.push(paralama(TRAS, 0.5, 3.35), paralama(FRENTE, 0.35, 2.5)); L.push(pinta(new THREE.SphereGeometry(0.05, n, n >> 1).scale(1, 1, 0.7).translate(0, 0.77, 0.515), W)); return L;
}
/** capacete de pista: casco liso, comprido atrás, com friso e viseira escura. Origem no centro da cabeça; frente = +z */
export function capacetePista(cor, det = 2) {
  const n = [14, 22, 32][det], casco = (u, v, fora = 0) => { const a = u * Math.PI * 2, t = v * (1.56 + 0.12 * Math.max(0, -Math.cos(a))), s = Math.sin(t), tr = Math.max(0, -Math.cos(a)), r = 1 + fora / 0.13; return V(-Math.sin(a) * s * 0.122 * r * (1 - 0.14 * tr * s), (Math.cos(t) * 0.136 - 0.012 * tr * s) * r, (Math.cos(a) * s * (0.146 + 0.05 * tr * tr)) * r - 0.004); };
  const L = [pinta(malhaDe((u, v) => casco(u, v), n, n >> 1), cor), pinta(malhaDe((u, v) => casco(u, 0.91 + v * 0.1, 0.003), n, 1), P), pinta(malhaDe((u, v) => casco(u, 0.93 + v * 0.07, -0.004), n, 1), P)];
  const sobre = (x, z) => { let a = Math.atan2(x / 0.122, z / 0.146), s = 1; for (let k = 0; k < 5; k++) { const tr = Math.max(0, -Math.cos(a)), X = x / (0.122 * (1 - 0.14 * tr * s)), Z = z / (0.146 + 0.05 * tr * tr); a = Math.atan2(X, Z); s = Math.min(1, Math.hypot(X, Z)); } return casco(-a / Math.PI / 2, Math.asin(s) / (1.56 + 0.12 * Math.max(0, -Math.cos(a))), 0.0022); }; // ponto do casco acima de (x, z)
  for (const x of [-0.034, 0, 0.034]) L.push(pinta(malhaDe((u, v) => sobre(x + (u - 0.5) * 0.013, 0.118 - v * 0.272), 1, det ? 14 : 7), W)); return L;
}
const MAT = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.42, metalness: 0.15, side: THREE.DoubleSide }); MAT.envMapIntensity = 0.9;
const VER = V(0, 1, 0), lado = V(), ey = V(), ez = V(), a = V(), b = V(), H = V(), q = new THREE.Quaternion(), q2 = new THREE.Quaternion(), M = new THREE.Matrix4(), cen = V();

// a mão deitada sobre o guidão: dedos para a frente e para baixo, polegar para dentro. O modelo não tem ossos nos dedos
const B0 = new THREE.Matrix4(), B1 = new THREE.Matrix4(), base = (m, f, t) => { const x = V(), y = V(); x.crossVectors(f, t).normalize(); y.crossVectors(x, f); return m.makeBasis(f, y, x); }, FR = V(0, 0, 1);
function segura(o, nm, l) { const i = l > 0 ? 0 : 1, e = o.ossos[nm + 'Hand'], r = o.maos0?.[i], f0 = o.dedos0?.[i]; if (!e || !r || !f0) return; base(B0, f0, FR); base(B1, V(-l * 0.12, -0.5, 0.85).normalize().transformDirection(M), V(-l, 0.12, 0.1).normalize().transformDirection(M)); q.setFromRotationMatrix(B1.multiply(B0.transpose())).multiply(r); e.quaternion.copy(e.parent.getWorldQuaternion(q2).invert().multiply(q)); e.updateMatrixWorld(true); }

/** bicicleta + quem pedala. corpo = resposta de pessoa() (ou null: só a bicicleta); cor do quadro e do capacete */
export function criarConjunto({ corpo = null, cor = 0xe8622a, det = 2, motor = false }) {
  const g = new THREE.Group(), L = pecasBici(cor, det), m = (X) => juntar(X, MAT), bici = new THREE.Group(), F = m(L.frente), T = m(L.tras), pe = m(L.pedal); if (motor) L.quadro.push(...pecasMotor(cor, Math.min(1, det))); g.name = motor ? 'moto do keirin' : 'bicicleta de pista'; bici.add(m(L.quadro), F, T, pe); F.position.set(0, RODA, FRENTE); T.position.set(0, RODA, TRAS); pe.position.set(...EIXO); g.add(bici); let elmo = null, topo = null, roda = 0, ginga = 0, baixa = 0, tomba = null;
  function veste() { if (corpo.capacete === false || topo || !corpo.ossos.Head) return; const e = corpo.ossos.Head; e.updateWorldMatrix(true, false); topo = centroDoCapacete(corpo.padrao).multiplyScalar(corpo.alt / (e.getWorldScale(a).x || 1)); elmo = m(capacetePista(cor, det)); elmo.scale.setScalar(0.95); g.add(elmo); for (const k of corpo.cabeca || []) k.visible = false; }
  const api = { g, bici, corpo, cor, get elmo() { return elmo; },
    entra() { g.visible = true; roda = ginga = baixa = 0; tomba = null; if (corpo) { corpo.f.visible = true; veste(); if (elmo) elmo.visible = true; for (const k of corpo.cabeca || []) k.visible = !topo; } },
    sai() { g.visible = false; if (!corpo) return; esquece(corpo); for (const k of corpo.cabeca || []) k.visible = true; corpo.f.rotation.set(0, 0, 0); corpo.f.quaternion.identity(); },
    /** C = ciclista da conta. Põe a bicicleta na pista, deita na curva e dobra o corpo; devolve o centro (mundo), a direção e quanto deitou */
    posa(C, dt) {
      const p = ponto(C.d, C.e), c = Math.cos(VELO.a), s = Math.sin(VELO.a), [x, z] = doVelo(p.u, p.v), nc = naCurva(C.d, 5), r = VELO.raio + (C.e > 0 ? C.e * Math.cos(p.k) : C.e), vira = C.w * 0.9; cen.set(x, VELO.nivel + p.y, z);
      // frente: a reta da pista, mais o desvio de quem sobe ou desce a rampa
      const fu = p.tu * Math.max(1, C.v) + p.a * Math.cos(p.k) * vira, fv = p.tv * Math.max(1, C.v) + p.b * Math.cos(p.k) * vira, l = Math.hypot(fu, fv); ez.set((fu * c - fv * s) / l, Math.sin(p.k) * vira / Math.max(4, C.v) * 0.9, (fu * s + fv * c) / l).normalize();
      // tomba para dentro o que a velocidade pede; parado, fica em pé
      const quer = Math.atan(C.v * C.v * nc / r / G) * 0.97 + li(-0.12, 0.12, -C.lado * 0.1 * Math.min(1, C.v / 5)) + (C.cai ? 0.3 : 0); tomba = tomba === null ? quer : tomba + (quer - tomba) * Math.min(1, dt * 7); lado.crossVectors(VER, ez).normalize(); ey.crossVectors(ez, lado); q.setFromAxisAngle(ez, -tomba); ey.applyQuaternion(q); lado.crossVectors(ey, ez); M.makeBasis(lado, ey, ez).setPosition(cen); bici.position.copy(cen); bici.quaternion.setFromRotationMatrix(M);
      roda += C.v * dt / RODA; F.rotation.x = T.rotation.x = roda; pe.rotation.x = C.pedal; const pe_ = C.forca === 'arranca' && C.v > 0.3; ginga += ((pe_ ? 1 : 0) - ginga) * Math.min(1, dt * 5); baixa += ((C.forca === 'alivia' ? 0 : 1) - baixa) * Math.min(1, dt * 3); bici.rotateZ(Math.sin(C.pedal) * 0.085 * ginga); bici.updateMatrixWorld(true);
      if (corpo) { const o = corpo; o.toca('Parado'); o.f.position.copy(cen); o.f.quaternion.setFromRotationMatrix(M); animar(o, dt); o.f.updateMatrixWorld(true); H.setFromMatrixPosition(o.ossos.Hips.matrixWorld);
        a.set(-Math.sin(C.pedal) * 0.028 * ginga, BANCO[1] + 0.085 + 0.07 * ginga, BANCO[2] + 0.02 + 0.17 * ginga).applyMatrix4(M); o.f.position.add(a.sub(H)); o.f.updateMatrixWorld(true); const t = 1.15 + 0.25 * baixa + 0.2 * ginga; apontar(o, 'Hips', 'Spine', 0, 1, t * 0.85); apontar(o, 'Spine', 'neck', 0, 1, t * 1.15); apontar(o, 'neck', 'Head', 0, 1, 0.75);
        if (o.ossos.Head && o.cabeca0) { b.copy(ez); b.y = b.y * 0.5 - 0.06; b.normalize(); ey.set(0, 1, 0).applyAxisAngle(ez, -tomba * 0.45); lado.crossVectors(ey, b).normalize(); ey.crossVectors(b, lado); giro.makeBasis(lado, ey, b); q.setFromRotationMatrix(giro).multiply(o.cabeca0); const e = o.ossos.Head; e.quaternion.copy(e.parent.getWorldQuaternion(q2).invert().multiply(q)); } // olha para a frente, com a cabeça menos tombada que o corpo
        for (const [nm, l] of [['Left', 1], ['Right', -1]]) { const w = C.pedal, y = -Math.sin(w) * l * PEDIVELA, zz = Math.cos(w) * l * PEDIVELA; a.set(l * 0.122, EIXO[1] + y + 0.1, zz - 0.085).applyMatrix4(bici.matrixWorld); b.set(l * 0.12, 0.35, 1).transformDirection(bici.matrixWorld); alcancar(o, nm + 'UpLeg', nm + 'Leg', nm + 'Foot', a, b); apontar(o, nm + 'Foot', nm + 'ToeBase', l * 0.03, -0.38 - 0.12 * Math.cos(w * 1 + (l > 0 ? 0 : Math.PI)), 1); a.set(l * MAO[0], MAO[1], MAO[2]).applyMatrix4(bici.matrixWorld); b.set(l * 0.75, -0.25, -0.7).transformDirection(bici.matrixWorld); alcancar(o, nm + 'Arm', nm + 'ForeArm', nm + 'Hand', a, b); segura(o, nm, l); }
        if (elmo) { o.f.updateMatrixWorld(true); const e = o.ossos.Head; elmo.position.copy(topo).applyMatrix4(e.matrixWorld); e.getWorldQuaternion(elmo.quaternion); if (o.cabeca0) elmo.quaternion.multiply(q.copy(o.cabeca0).invert()); } }
      return { cen, ang: Math.atan2(ez.x, -ez.z), tomba };
    } };
  return api;
}
/** bicicletas paradas no cavalete, ao lado da pista: uma malha só; x = ao longo da pista, frente para +z */
export function cavalete(det = 1) {
  const L = [], CORES = [0x2f6fb4, 0xe8622a, 0x2a9a5b], n = CORES.length, CZ = 0x8d9297, K = new THREE.Matrix4(), T = new THREE.Matrix4(), em = (i) => (i - (n - 1) / 2) * 0.75, poe = (X, x, y, z, rx = 0) => { K.makeTranslation(x, y, z).multiply(T.makeRotationX(rx)); for (const g of X) L.push(g.applyMatrix4(K)); };
  CORES.forEach((cor, i) => { const B = pecasBici(cor, det), x = em(i); poe(B.quadro, x, 0.02, 0); poe(B.frente, x, RODA + 0.02, FRENTE, i); poe(B.tras, x, RODA + 0.02, TRAS, 1 + i); poe(B.pedal, x, EIXO[1] + 0.02, 0, 0.4 + i * 0.8); for (const s of [-1, 1]) L.push(barra(V(x + s * 0.045, 0.03, -0.42), V(x + s * 0.045, 0.44, -0.42), 0.011, CZ, 0.011, 4)); });
  const w = n * 0.375 + 0.1; L.push(barra(V(-w, 0.44, -0.42), V(w, 0.44, -0.42), 0.022, CZ), barra(V(-w, 0.03, -0.42), V(w, 0.03, -0.42), 0.022, CZ)); for (const x of [-w, w]) L.push(barra(V(x, 0.03, -0.75), V(x, 0.03, 0.1), 0.022, CZ), barra(V(x, 0.03, -0.42), V(x, 0.44, -0.42), 0.022, CZ));
  const m = juntar(L, MAT); m.name = 'cavalete do velódromo'; return m;
}
