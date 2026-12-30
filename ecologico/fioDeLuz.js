// Mangueira de luz: cada pedaço de fio é um retângulo que sempre olha para a câmera (InstancedBufferGeometry), com as continhas da lâmpada e o clarão em volta. Um conjunto inteiro é um desenho só.
// De noite acende; de dia é a mangueira apagada, esbranquiçada, com um resto da cor.
import * as THREE from 'three';
import { DIA } from './dia.js';

export const CORES_LUZ = { verde: 0x08f05c, agua: 0x08eba6, azul: 0x1c2cff, ceu: 0x4a92ff, vermelho: 0xff1a0e, laranja: 0xff4e08, ambar: 0xff8a10, ouro: 0xffb238, rosa: 0xff2c9c, roxo: 0x7c2cff, branco: 0xd6e4ff, gelo: 0x9fd6f2, amarelo: 0xffc93c };
const F = 6.283185307;

export class Fios { // guarda os pedaços; as contas são na posição de cada enfeite: u = lado direito de quem olha de frente, y = altura, w = para a frente
  constructor(solo) { this.solo = solo; this.d = []; this.ferros = []; this.em(0, 0, 0, 0); }
  em(x, z, g = 0, y = null) { this.o = [x, y ?? this.solo(x, z), z, Math.cos(g), Math.sin(g)]; return this; }
  p([u, y, w]) { const [X, Y, Z, c, s] = this.o; return [X + u * c + w * s, Y + y, Z - u * s + w * c]; }
  l(cor, P, r = 0.022, fase = 0) { const c = CORES_LUZ[cor], Q = P.map((p) => this.p(p)); for (let i = 1; i < Q.length; i++) this.d.push([Q[i - 1], Q[i], c, r, fase]); return this; }
  fecha(cor, P, r, fase) { return this.l(cor, [...P, P[0]], r, fase); }
  // superfície de malha: f(s, t) dá o ponto, s e t de 0 a 1
  rede(cor, f, ns, nt, { r = 0.017, fase = 0, lisoS = 1, lisoT = 1 } = {}) { // liso = em quantos pedaços cada fio se divide entre dois cruzamentos
    for (let i = 0; i <= ns; i++) this.l(cor, Array.from({ length: nt * lisoT + 1 }, (_, j) => f(i / ns, j / (nt * lisoT))), r, fase);
    for (let j = 0; j <= nt; j++) this.l(cor, Array.from({ length: ns * lisoS + 1 }, (_, i) => f(i / (ns * lisoS), j / nt)), r, fase); return this;
  }
  elipse(cor, [u, y, w], a, b, n = 20, { A = [1, 0, 0], B = [0, 1, 0], r = 0.024, fase = 0, de = 0, ate = 1 } = {}) { const t = (k) => (de + (ate - de) * k / n) * F; return this.l(cor, Array.from({ length: n + 1 }, (_, k) => [0, 1, 2].map((i) => [u, y, w][i] + A[i] * a * Math.cos(t(k)) + B[i] * b * Math.sin(t(k)))), r, fase); }
  estrela(cor, c, R, { A = [1, 0, 0], B = [0, 1, 0], miolo = 0.46, r = 0.024, fase = 0, gira = 0 } = {}) { return this.fecha(cor, Array.from({ length: 10 }, (_, k) => { const q = k % 2 ? R * miolo : R, t = Math.PI / 2 + gira + k * Math.PI / 5; return [0, 1, 2].map((i) => c[i] + A[i] * q * Math.cos(t) + B[i] * q * Math.sin(t)); }), r, fase); }
  roda(cor, c, R, raios = 8, o = {}) { const { A = [1, 0, 0], B = [0, 1, 0], torto = 0, r = 0.024, fase = 0 } = o; this.elipse(cor, c, R, R, 18, { A, B, r: r * 1.25, fase }); this.elipse(cor, c, R * 0.14, R * 0.14, 6, { A, B, r, fase }); const q = (t, k) => [0, 1, 2].map((i) => c[i] + A[i] * k * Math.cos(t) + B[i] * k * Math.sin(t)); for (let i = 0; i < raios; i++) { const t = i / raios * F; this.l(cor, torto ? [q(t, R * 0.14), q(t + torto, R * 0.55), q(t, R)] : [q(t, R * 0.14), q(t, R)], r, fase); } return this; }
  bola(cor, [u, y, w], rx, ry, rz, n = 14, m = 8, { r = 0.016, tomba = 0, vira = 0, fase = 0 } = {}) { // malha de bicho e de boneco: n em volta, m de alto a baixo; tomba = inclina para a frente
    const ct = Math.cos(tomba), st = Math.sin(tomba), cv = Math.cos(vira), sv = Math.sin(vira), q = (a, b) => { const x = rx * Math.sin(b) * Math.cos(a), h = ry * Math.cos(b), z = rz * Math.sin(b) * Math.sin(a), h2 = h * ct - z * st, z2 = h * st + z * ct; return [u + x * cv - h2 * sv, y + x * sv + h2 * cv, w + z2]; };
    for (let i = 0; i < n; i++) this.l(cor, Array.from({ length: m + 1 }, (_, j) => q(i / n * F, j / m * Math.PI)), r, fase); for (let j = 1; j < m; j++) this.l(cor, Array.from({ length: n + 1 }, (_, i) => q(i / n * F, j / m * Math.PI)), r, fase); return this;
  }
  caixa(cor, [u0, y0, w0], [u1, y1, w1], passo = 0.2, o = {}) { const n = (a, b) => Math.max(1, Math.round(Math.abs(b - a) / passo)), nu = n(u0, u1), ny = n(y0, y1), nw = n(w0, w1), m = (a, b, t) => a + (b - a) * t; for (const w of [w0, w1]) this.rede(cor, (s, t) => [m(u0, u1, s), m(y0, y1, t), w], nu, ny, o); for (const u of [u0, u1]) this.rede(cor, (s, t) => [u, m(y0, y1, t), m(w0, w1, s)], nw, ny, o); if (o.tampa !== false) this.rede(cor, (s, t) => [m(u0, u1, s), y1, m(w0, w1, t)], nu, nw, o); return this; }
  ferro(a, b, r = 0.03, cor = 0x24272b) { this.ferros.push([this.p(a), this.p(b), r, cor]); return this; }
  texto(cor, T, [u, y, w], h, o = {}) { const k = h / 6, larg = (c) => (c === ' ' ? 2.4 : c === 'I' ? 1.3 : c === 'M' ? 5 : 4) + 1, tot = [...T].reduce((s, c) => s + larg(c), -1) * k; let x = u - tot / 2; for (const c of T) { for (const Q of LETRAS[c] || []) this.fecha(cor, Q.map(([a, b]) => { const X = x + a * k, sobe = (o.arco || 0) * (1 - ((X - u) / (tot / 2)) ** 2); return [X, y + b * k + sobe, w]; }), o.r || 0.024, o.fase || 0); x += larg(c) * k; } return this; }
}
const oito = (x0, y0, x1, y1, c) => [[x0 + c, y0], [x1 - c, y0], [x1, y0 + c], [x1, y1 - c], [x1 - c, y1], [x0 + c, y1], [x0, y1 - c], [x0, y0 + c]];
export const LETRAS = { // letra de bloco vazada, 4 x 6: contorno e miolos
  B: [[[0, 0], [3.1, 0], [4, 0.9], [4, 2.3], [3.3, 3], [4, 3.7], [4, 5.1], [3.1, 6], [0, 6]], [[1.2, 1.1], [2.6, 1.1], [2.8, 1.4], [2.8, 2.2], [2.5, 2.5], [1.2, 2.5]], [[1.2, 3.5], [2.5, 3.5], [2.8, 3.8], [2.8, 4.6], [2.6, 4.9], [1.2, 4.9]]],
  O: [oito(0, 0, 4, 6, 1.1), oito(1.25, 1.15, 2.75, 4.85, 0.4)],
  A: [[[0, 0], [1.3, 6], [2.7, 6], [4, 0], [2.8, 0], [2.55, 1.2], [1.45, 1.2], [1.2, 0]], [[1.7, 2.3], [2.3, 2.3], [2, 4.1]]],
  S: [[[0, 1.8], [0, 0.9], [0.9, 0], [3.1, 0], [4, 0.9], [4, 2.7], [3.2, 3.5], [1.3, 3.9], [1.3, 4.8], [2.7, 4.8], [2.7, 4.3], [4, 4.3], [4, 5.1], [3.1, 6], [0.9, 6], [0, 5.1], [0, 3.4], [0.8, 2.7], [2.7, 2.2], [2.7, 1.2], [1.3, 1.2], [1.3, 1.8]]],
  F: [[[0, 0], [0, 6], [4, 6], [4, 4.8], [1.3, 4.8], [1.3, 3.6], [3.3, 3.6], [3.3, 2.4], [1.3, 2.4], [1.3, 0]]],
  E: [[[0, 0], [0, 6], [4, 6], [4, 4.8], [1.3, 4.8], [1.3, 3.6], [3.4, 3.6], [3.4, 2.4], [1.3, 2.4], [1.3, 1.2], [4, 1.2], [4, 0]]],
  T: [[[1.35, 0], [1.35, 4.8], [0, 4.8], [0, 6], [4, 6], [4, 4.8], [2.65, 4.8], [2.65, 0]]],
  M: [[[0, 0], [0, 6], [1.4, 6], [2.5, 3.2], [3.6, 6], [5, 6], [5, 0], [3.8, 0], [3.8, 3.4], [2.9, 1.2], [2.1, 1.2], [1.2, 3.4], [1.2, 0]]],
  R: [[[0, 0], [0, 6], [3.1, 6], [4, 5.1], [4, 3.6], [3.1, 2.8], [4, 0], [2.7, 0], [1.9, 2.6], [1.3, 2.6], [1.3, 0]], [[1.3, 3.7], [2.5, 3.7], [2.8, 4], [2.8, 4.6], [2.5, 4.9], [1.3, 4.9]]],
  C: [[[4, 1.9], [4, 0.9], [3.1, 0], [0.9, 0], [0, 0.9], [0, 5.1], [0.9, 6], [3.1, 6], [4, 5.1], [4, 4.1], [2.75, 4.1], [2.75, 4.7], [1.3, 4.7], [1.3, 1.3], [2.75, 1.3], [2.75, 1.9]]],
  U: [[[0, 1.3], [0, 6], [1.35, 6], [1.35, 1.7], [1.7, 1.2], [2.3, 1.2], [2.65, 1.7], [2.65, 6], [4, 6], [4, 1.3], [3.5, 0.4], [2.7, 0], [1.3, 0], [0.5, 0.4]]],
  N: [[[0, 0], [0, 6], [1.25, 6], [2.75, 2.7], [2.75, 6], [4, 6], [4, 0], [2.75, 0], [1.25, 3.3], [1.25, 0]]],
  D: [[[0, 0], [0, 6], [2.4, 6], [3.4, 5.6], [4, 4.6], [4, 1.4], [3.4, 0.4], [2.4, 0]], [[1.3, 1.2], [2.2, 1.2], [2.65, 1.7], [2.65, 4.3], [2.2, 4.8], [1.3, 4.8]]],
  I: [[[0, 0], [0, 6], [1.3, 6], [1.3, 0]]], L: [[[0, 0], [0, 6], [1.3, 6], [1.3, 1.2], [4, 1.2], [4, 0]]],
  K: [[[0, 0], [0, 6], [1.3, 6], [1.3, 3.8], [2.6, 6], [4, 6], [2.4, 3.2], [4, 0], [2.6, 0], [1.3, 2.4], [1.3, 0]]],
  H: [[[0, 0], [0, 6], [1.3, 6], [1.3, 3.6], [2.7, 3.6], [2.7, 6], [4, 6], [4, 0], [2.7, 0], [2.7, 2.4], [1.3, 2.4], [1.3, 0]]],
};

const uT = { value: 0 }, uTela = { value: 900 };
export function materialDoFio(claro = 1, clarao = 4.5) {
  return new THREE.ShaderMaterial({ transparent: true, depthWrite: false, fog: true, side: THREE.DoubleSide, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, // cor já multiplicada: o fio cobre o que está atrás, o clarão só soma
    uniforms: Object.assign(THREE.UniformsUtils.clone(THREE.UniformsLib.fog), { uDia: DIA, uT, uTela, uClaro: { value: claro }, uClarao: { value: clarao } }),
    vertexShader: `attribute vec3 iA, iB, iC; attribute vec2 iR; uniform float uTela, uT, uClarao; varying vec2 vS; varying vec3 vC; varying float vL, vF, vM, vK;
      #include <fog_pars_vertex>
      void main() { vec4 a = modelViewMatrix * vec4(iA, 1.0), b = modelViewMatrix * vec4(iB, 1.0); vec3 d = b.xyz - a.xyz; float l = max(length(d), 1e-4); vec3 q = mix(a.xyz, b.xyz, position.x); vec3 lado = cross(d / l, normalize(q)); lado /= max(length(lado), 0.05);
        float px = max(-q.z, 0.05) / (projectionMatrix[1][1] * uTela * 0.5), nu = max(iR.x, px * 0.75); vM = iR.x / nu; vK = uClarao; q += lado * position.y * nu * vK + d / l * (position.x - 0.5) * 2.0 * iR.x * 0.8;
        vS = vec2(position.x * l, position.y * vK); vC = iC; vL = px; float f = iR.y; vF = f < 0.5 ? 1.0 : 0.13 + 0.87 * smoothstep(0.25, 0.5, abs(fract((uT * 0.42 + f * 0.125)) - 0.5)); // fase: acende um depois do outro
        vec4 mvPosition = vec4(q, 1.0); gl_Position = projectionMatrix * mvPosition;
        #include <fog_vertex>
      }`,
    fragmentShader: `uniform float uDia, uClaro; varying vec2 vS; varying vec3 vC; varying float vL, vF, vM, vK;
      #include <fog_pars_fragment>
      void main() { float s = abs(vS.y), miolo = 1.0 - smoothstep(0.7, 1.15, s), noite = (1.0 - uDia) * vF, conta = 0.72 + 0.28 * cos(vS.x * 104.7) * (1.0 - smoothstep(0.008, 0.03, vL)), halo = pow(max(0.0, 1.0 - s / vK), 2.6);
        vec3 aceso = mix(vC, vec3(1.0), 0.3 * vM * vM * (1.0 - smoothstep(0.0, 0.6, s))) * (0.5 + 0.6 * conta), apagado = mix(vec3(0.62, 0.64, 0.66), vC, 0.3) * (0.14 + 0.34 * uDia);
        float a = miolo * vM; vec3 c = mix(apagado, aceso * uClaro, clamp(noite * 1.6, 0.0, 1.0)) * a + vC * halo * 0.15 * noite * vM * vM * uClaro; if (a + halo * noite < 0.004) discard; gl_FragColor = vec4(c, a * mix(0.8, 0.92, noite));
        #ifdef USE_FOG
          float fogK = smoothstep(fogNear, fogFar, vFogDepth); gl_FragColor *= 1.0 - fogK;
        #endif
        #include <colorspace_fragment>
      }` });
}
export function malhaDeFios(D, mat, nome) {
  const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([0, -1, 0, 1, -1, 0, 1, 1, 0, 0, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]); const n = D.length, A = new Float32Array(n * 3), B = new Float32Array(n * 3), C = new Float32Array(n * 3), R = new Float32Array(n * 2), c = new THREE.Color(), caixa = new THREE.Box3(), v = new THREE.Vector3();
  D.forEach(([a, b, cor, r, f], i) => { A.set(a, i * 3); B.set(b, i * 3); c.set(cor).toArray(C, i * 3); R[i * 2] = r; R[i * 2 + 1] = f; caixa.expandByPoint(v.fromArray(a)); caixa.expandByPoint(v.fromArray(b)); });
  for (const [k, q, t] of [['iA', A, 3], ['iB', B, 3], ['iC', C, 3], ['iR', R, 2]]) g.setAttribute(k, new THREE.InstancedBufferAttribute(q, t)); g.instanceCount = n; g.boundingBox = caixa; g.boundingSphere = caixa.getBoundingSphere(new THREE.Sphere());
  const m = new THREE.Mesh(g, mat); m.name = nome; m.renderOrder = 3; m.userData.fios = n; return m;
}
export const relogioDosFios = (t, tela) => { uT.value = t; if (tela) uTela.value = tela; };
LETRAS.Q = [...LETRAS.O, [[2.2, 1.7], [3.1, 1.7], [4.3, -0.5], [3.3, -0.5]]]; LETRAS['Á'] = [...LETRAS.A, [[1.5, 6.4], [2.3, 7.4], [3.1, 7.4], [2.2, 6.4]]];
