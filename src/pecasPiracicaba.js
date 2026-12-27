// Peças simples (blocos, cilindros, bolas, varetas) e o boneco de pano da beira do rio, usados nos pontos da cidade e nas surpresas de
// Piracicaba (src/piracicaba.js e src/surpresasPiracicaba.js). Peça = [geometria, cor, posição, tamanho, giro], para o `juntar`.
import * as THREE from 'three';

// ─── peças ───
export const CX = new THREE.BoxGeometry(1, 1, 1), CIL = new THREE.CylinderGeometry(1, 1, 1, 12), CIL6 = new THREE.CylinderGeometry(1, 1, 1, 6), BOLA = new THREE.SphereGeometry(1, 14, 10), BOLINHA = new THREE.SphereGeometry(1, 8, 6), CONE = new THREE.ConeGeometry(1, 1, 7);
export const COPA = new THREE.CylinderGeometry(0.78, 1, 1, 14), CORNETA = new THREE.CylinderGeometry(1, 0.28, 1, 16, 1, true), RISO = new THREE.TorusGeometry(1, 0.14, 5, 10, Math.PI);
export const cx = (cor, x, y, z, a, b, c, r) => [CX, cor, [x, y, z], [a, b, c], r], cil = (cor, x, y, z, r, h, rot, g = CIL) => [g, cor, [x, y, z], [r, h, r], rot], bola = (cor, x, y, z, a, b = a, c = a, g = BOLA) => [g, cor, [x, y, z], [a, b, c]];
const _u = new THREE.Vector3(), _y = new THREE.Vector3(0, 1, 0), _e = new THREE.Euler(), _q = new THREE.Quaternion();
export function entre(cor, a, b, raio, geo = CIL) { _u.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]); const L = _u.length(); _e.setFromQuaternion(_q.setFromUnitVectors(_y, _u.normalize())); return [geo, cor, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], [raio, L, raio], [_e.x, _e.y, _e.z]]; }

// boneco de pano com chapéu de palha (frente +z). pose: 'pe', 'acena' ou 'sentado'
export function pecasDoBoneco({ pose = 'pe', camisa = 0xc8443a, lista = 0xf0e2c4, calca = 0x35507c, pano = 0xe7c79c, fita = 0xb8352f, vara = true, mao = null, puxa = 0 } = {}) { // mao = mão que acena em outro ponto [x, acima da cabeça, z]; puxa = vara erguida (0 a 1)
  const PALHA = 0xdcb75e, PALHA2 = 0xc99f45, BOTA = 0x4a3527, p = [], S = pose === 'sentado', q = S ? 0.56 : 0.9, T = q + 0.33, H = q + 0.94;
  for (const l of [-1, 1]) {
    const j = S ? [l * 0.17, 0.55, 0.46] : [l * 0.13, 0.48, 0.03], pe = S ? [l * 0.18, 0.12, 0.5] : [l * 0.15, 0.1, 0];
    p.push(entre(calca, [l * 0.12, q, 0], j, 0.115), bola(calca, ...j, 0.118, 0.118, 0.118, BOLINHA), entre(calca, j, pe, 0.105), bola(BOTA, pe[0], 0.075, pe[2] + 0.07, 0.1, 0.08, 0.17, BOLINHA));
  }
  p.push(bola(calca, 0, q, 0, 0.24, 0.17, 0.19), bola(camisa, 0, T, 0, 0.28, 0.36, 0.21), bola(camisa, 0, T + 0.2, 0, 0.27, 0.17, 0.18)); // barriga de estopa
  for (const [y, r] of [[-0.12, 0.272], [0.02, 0.284], [0.16, 0.268]]) p.push([CIL, lista, [0, T + y, 0], [r, 0.035, r * 0.77]]); // listras
  p.push(cil(fita, 0, T + 0.36, 0, 0.13, 0.09), bola(fita, 0, T + 0.29, 0.165, 0.055, 0.1, 0.022, BOLINHA)); // lenço no pescoço
  const maos = { pe: [[-0.3, q + 0.12, 0.34], [0.3, q + 0.2, 0.36]], acena: [[-0.3, q + 0.12, 0.34], mao ? [mao[0], H + mao[1], mao[2]] : [0.5, H + 0.36, 0.1]], sentado: [[-0.2, q + 0.22, 0.44], [0.2, q + 0.26, 0.46]] }[pose];
  maos.forEach((m, i) => { const l = i ? 1 : -1, o = [l * 0.26, T + 0.24, 0], c = i && pose === 'acena' ? [0.5, T + 0.3, 0.06] : [l * 0.38, T + 0.02, 0.1];
    p.push(entre(camisa, o, c, 0.085), bola(camisa, ...c, 0.088, 0.088, 0.088, BOLINHA), entre(camisa, c, m, 0.078)); for (let k = 0; k < 5; k++) { const a = k * 1.256; _u.set(m[0] - c[0], m[1] - c[1], m[2] - c[2]).normalize(); p.push(entre(k % 2 ? PALHA : PALHA2, m, [m[0] + _u.x * 0.15 + Math.cos(a) * 0.05, m[1] + _u.y * 0.15 + Math.sin(a) * 0.05, m[2] + _u.z * 0.15 + Math.sin(a) * 0.03], 0.03, CONE)); } });
  p.push(bola(pano, 0, H, 0, 0.215, 0.235, 0.205)); // cabeça: olhos de botão, bochecha, nariz e riso costurado
  for (const l of [-1, 1]) p.push(cil(0x1d1a18, l * 0.08, H + 0.045, 0.186, 0.032, 0.03, [Math.PI / 2 - 0.05, 0, 0], CIL), bola(0xffffff, l * 0.08 + 0.011, H + 0.058, 0.203, 0.009, 0.009, 0.006, BOLINHA), bola(0xe58a78, l * 0.125, H - 0.045, 0.158, 0.04, 0.03, 0.02, BOLINHA));
  p.push(bola(0xd59a72, 0, H - 0.005, 0.212, 0.032, 0.03, 0.03, BOLINHA), [RISO, 0x8c2f26, [0, H - 0.065, 0.182], [0.085, 0.07, 0.1], [0.25, 0, Math.PI]]);
  for (let k = 0; k < 9; k++) { const a = Math.PI * (0.62 + k * 0.2); p.push(entre(k % 2 ? PALHA : PALHA2, [Math.sin(a) * 0.17, H + 0.13, Math.cos(a) * 0.16], [Math.sin(a) * 0.27, H - 0.06, Math.cos(a) * 0.25], 0.045, CONE)); } // cabelo de palha
  p.push([CIL, PALHA, [0, H + 0.145, 0], [0.4, 0.03, 0.4], [-0.08, 0, 0.04]], [CIL, PALHA2, [0, H + 0.13, 0], [0.33, 0.03, 0.33], [-0.08, 0, 0.04]], [COPA, PALHA, [0, H + 0.24, 0], [0.225, 0.18, 0.225], [-0.08, 0, 0.04]], [CIL, fita, [0, H + 0.185, 0], [0.228, 0.05, 0.228], [-0.08, 0, 0.04]]);
  if (vara) { const m = maos[pose === 'acena' ? 0 : 1], b = [m[0] + 0.04, m[1] + 0.02, m[2]], t = [m[0] + 0.3, m[1] + 1.75 + 0.75 * puxa, m[2] + 2.5 - 1.1 * puxa], Y = 0.35 + 1.15 * puxa; p.push(entre(0xb98a3f, [m[0] - 0.05, m[1] - 0.3, m[2] - 0.5], b, 0.026, CIL6), entre(0xcda258, b, t, 0.017, CIL6), entre(0xe9edf0, t, [t[0], Y, t[2] + 0.2], 0.006, CIL6), bola(0xe0362c, t[0], Y + 0.15, t[2] + 0.19, 0.06, 0.08, 0.06, BOLINHA)); }
  if (S) p.push(cx(0x9c7344, 0, 0.24, -0.04, 0.56, 0.46, 0.46), cx(0x7a5630, 0, 0.13, 0.195, 0.58, 0.07, 0.02), cx(0x7a5630, 0, 0.34, 0.195, 0.58, 0.07, 0.02)); // caixote
  return p;
}
// peças postas em (x, z), giradas e aumentadas
export function posta(pecas, x, z, giro, k = 1) { const c = Math.cos(giro), s = Math.sin(giro), Q = new THREE.Quaternion().setFromAxisAngle(_y, giro), a = new THREE.Quaternion(); return pecas.map(([g, cor, [px, py, pz], e, r = [0, 0, 0]]) => { _e.setFromQuaternion(a.setFromEuler(_e.set(...r)).premultiply(Q)); return [g, cor, [x + (px * c + pz * s) * k, py * k, z + (-px * s + pz * c) * k], e.map((v) => v * k), [_e.x, _e.y, _e.z]]; }); }
export const balde = (x, z) => [[COPA, 0x5b8fb0, [x, 0.17, z], [0.2, 0.34, 0.2], [Math.PI, 0, 0]], cil(0x9fd0e0, x, 0.33, z, 0.18, 0.02), ...[0.5, 2.4].flatMap((a) => [entre(0xb9c4cc, [x, 0.25, z], [x + Math.cos(a) * 0.14, 0.58, z + Math.sin(a) * 0.14], 0.055, BOLINHA), entre(0x8b99a4, [x + Math.cos(a) * 0.13, 0.55, z + Math.sin(a) * 0.13], [x + Math.cos(a) * 0.17, 0.68, z + Math.sin(a) * 0.17], 0.07, CONE)])];
export const ESCALA_BONECO = 1.5;
