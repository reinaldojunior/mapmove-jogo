// Desenho do parque a oeste da ponte: caminhos, muro e mureta da ponte deste lado, terra à mostra, postes e a água do lago de cima. Os dados e o que é medido ou aproximado estão em lago-oeste-lugares.js.
import * as THREE from 'three';
import { V, pinta, caixa, barra } from '../taquaral/pecas.js';
import { naRuaOeste } from './alturas.js';
import { criarAgua } from './lago.js';
import { posteBaixo } from './oeste.js';
import { FAIXA_O, LAGO_O, LATERAL_O, LIGA_O, MURETA_O, NIVEL_OESTE, POSTES_O, TERRA_O, TRILHA_NO, TRILHA_O } from './lago-oeste-lugares.js';

const macia = (P) => new THREE.CatmullRomCurve3(P.map(([x, z]) => V(x, 0, z)), false, 'centripetal').getPoints(P.length * 9).map((p) => [p.x, p.z]);
export function parqueOeste(L, { CORES, marca, fita, noChao }) {
  const piso = (P, larg, y, cor) => { const f = noChao(fita(macia(P), larg, y, cor)); f.userData.piso = true; L.push(f); };
  piso(TRILHA_O, 1.7, 0.035, CORES.terraPista); piso(TRILHA_NO, 1.5, 0.035, CORES.terraPista); piso(LIGA_O, 1.5, 0.04, CORES.terraPista);
  piso(FAIXA_O, 2.1, 0.06, CORES.concreto); piso(LATERAL_O, 2, 0.05, CORES.concreto);
  for (const p of POSTES_O) posteBaixo(L, ...p);
  // terra à mostra: mancha de beira macia, em triângulos pequenos para acompanhar o barranco
  for (const Q of TERRA_O) { const c = Q.reduce((s, p) => [s[0] + p[0] / Q.length, s[1] + p[1] / Q.length], [0, 0]), R = macia([...Q, Q[0]]), T = []; for (let i = 1; i < R.length; i++) { const [a, b] = [R[i - 1], R[i]]; for (let k = 0; k < 4; k++) { const e = k / 4, f = (k + 1) / 4, p = (q, t) => [c[0] + (q[0] - c[0]) * t, 0.03, c[1] + (q[1] - c[1]) * t]; T.push(...p(a, e), ...p(b, f), ...p(a, f), ...p(a, e), ...p(b, e), ...p(b, f)); } } for (let i = 0; i < T.length; i += 9) if ((T[i + 5] - T[i + 2]) * (T[i + 6] - T[i]) - (T[i + 3] - T[i]) * (T[i + 8] - T[i + 2]) < 0) for (let j = 0; j < 3; j++) [T[i + 3 + j], T[i + 6 + j]] = [T[i + 6 + j], T[i + 3 + j]]; const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(T, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(T.length / 3 * 2), 2)); const f = noChao(marca(pinta(g, CORES.terraPista), CORES.terraPista)); f.userData.piso = true; L.push(f); }
  // muro de concreto sobre a água, com a boca do bueiro, e a mureta (branca como a do outro lado, vista nas fotos de dezembro de 2026; deste lado é suposição)
  { const n = L.length, [a, b] = MURETA_O, l = Math.hypot(b[0] - a[0], b[1] - a[1]), ang = Math.atan2(b[0] - a[0], b[1] - a[1]), T = (g) => { g.rotateY(ang); g.translate((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2); return g; }, AZ = 0xe3e6e7, W = 0xf0f1ef, vaos = 6, m = 12, pil = 0.3, p = (l - pil) / vaos, vao = p - pil, con = (g) => marca(g, CORES.concreto);
    L.push(T(caixa(0.4, 3.2, l + 0.8, [0, -1.62, 0], 0xdfe1e0)), T(caixa(0.5, 0.22, l + 0.8, [0, -0.05, 0], 0xe6e8e8)), T(caixa(0.28, 0.26, l, [0, 0.13, 0], AZ)), T(caixa(0.3, 0.17, l + 0.06, [0, 0.9, 0], AZ))); for (let i = 0; i < 5; i++) L.push(T(caixa(0.1, 1.1, 1.85, [0.2, -1.1, (i - 2) * 2.12], 0x14181b))); /* os mesmos cinco vãos da saída (boca-da-ponte.js) */
    for (let i = 0; i <= vaos; i++) L.push(T(caixa(0.27, 0.62, pil, [0, 0.54, -l / 2 + pil / 2 + i * p], AZ)));
    for (let i = 0; i < vaos; i++) { const c = -l / 2 + pil + i * p + vao / 2; L.push(T(caixa(0.16, 0.05, vao, [0, 0.3, c], W)), T(caixa(0.16, 0.04, vao, [0, 0.8, c], W))); for (let k = 0; k < m; k++) { const h = new THREE.LatheGeometry([[0.062, 0.32], [0.04, 0.36], [0.066, 0.46], [0.06, 0.53], [0.034, 0.66], [0.034, 0.71], [0.058, 0.79]].map(([r, v]) => new THREE.Vector2(r, v)), 6); h.translate(0, 0, c - vao / 2 + (k + 0.5) / m * vao); L.push(T(pinta(h, W))); } }
    for (let i = n; i < L.length; i++) { L[i].translate(0, naRuaOeste(-57) + 0.03, 0); L[i].userData.fixo = true; } }
}
export function criarLagoOeste(uTempo, ambiente, nivel = 0) {
  const perto = (c) => c.x < 60, agua = criarAgua({ contorno: LAGO_O, y: NIVEL_OESTE, quadro: [-546, -80, 460, 236], uTempo, ambiente, nivel, perto, nome: 'água do lago de cima' });
  const g = new THREE.Group(); g.name = 'lago de cima'; g.add(agua); g.userData.terras = [new THREE.ShapeGeometry(new THREE.Shape(LAGO_O.map(([x, z]) => new THREE.Vector2(x, -z)))).rotateX(-Math.PI / 2).translate(0, NIVEL_OESTE - 0.5, 0).toNonIndexed()]; return g;
}
