// Velódromo aceso à noite (pedido do dono, 01/01/2027; desenho de luz nosso, o velódromo de verdade não tem nada disto): quatro torres de refletor, linha azul em cima da mureta e três ciclistas de luz dando voltas.
// Nenhuma luz de verdade a mais: o que clareia pista, grama e arquibancada é a conta de refletor() em quentes.js, feita só para quem está perto da pista.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { barra, caixa } from '../taquaral/pecas.js';
import * as B from './velodromo-lugares.js';
import { G, VOLTA, ponto } from './pista-conta.js';
import { BANCO, EIXO, FRENTE, MAO, PEDIVELA, RODA, TRAS } from './pista-bici.js';
import { VELODROMO_ACESO as ACESO } from './quentes.js';
import { criarPontos, crua, passa } from './pontosDeLuz.js';

const { VELO } = B, V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
/** torres fora da mureta, [u, v] na planta do velódromo; ALTURA a partir do piso verde */
export const TORRES = [[-46.5, -28.6], [46.5, -28.6], [-46.5, 28.6], [46.5, 28.6]], ALTURA = 16;
export const CICLISTAS = [{ cor: 0x27d3ff, e: 1, d: 0 }, { cor: 0xff9a1f, e: 3.1, d: -7 }, { cor: 0xff3f9e, e: 5.2, d: -14 }], RITMO = 9.2; // cor, metros acima da linha de dentro, lugar na fila; m/s
/** a velocidade deles: o passeio de sempre, ou a de quem pedala a menos de 30 m, para irem juntos */
export function ritmo(v, d, outro, dt) { let quer = RITMO; if (outro) { let g = ((outro.d - d) % VOLTA + VOLTA) % VOLTA; if (g > VOLTA / 2) g -= VOLTA; if (Math.abs(g) < 30) quer = Math.max(5.5, Math.min(14, outro.v + Math.max(-2.5, Math.min(2.5, g * 0.22)))); } return v + (quer - v) * Math.min(1, dt * 0.9); }

/** as quatro torres de refletor: haste, travessa e seis caixas de lâmpada viradas para a pista */
export function torresDeLuz(P, alto, tocos) {
  const c = 0x9aa2a8, vidro = []; for (const [u, v] of TORRES) { const [x, z] = B.doVelo(u, v), y = alto(x, z), h = VELO.nivel + ALTURA, [mx, mz] = B.doVelo(u * 0.35, v * 0.1), a = Math.atan2(mx - x, mz - z), t = [Math.cos(a), -Math.sin(a)], f = [Math.sin(a), Math.cos(a)]; tocos.push([x, z, 0.45]);
    P.liso.push(barra(V(x, y - 0.3, z), V(x, h - 1, z), 0.2, c, 0.11, 8), barra(V(x - t[0] * 1.5, h - 1, z - t[1] * 1.5), V(x + t[0] * 1.5, h - 1, z + t[1] * 1.5), 0.06, c, 0.06, 5), barra(V(x - t[0] * 1.5, h + 0.1, z - t[1] * 1.5), V(x + t[0] * 1.5, h + 0.1, z + t[1] * 1.5), 0.06, c, 0.06, 5), barra(V(x, h - 1.1, z), V(x, h + 0.3, z), 0.08, c, 0.08, 5)); P.concreto.push(caixa(0.9, 0.5, 0.9, [x, y + 0.02, z], 0xa9a79d, a));
    for (const s of [-1, 0, 1]) for (const k of [0, 1]) { const p = [x + t[0] * s * 1.05 + f[0] * 0.18, h - 1 + k * 1.1, z + t[1] * s * 1.05 + f[1] * 0.18], g = caixa(0.8, 0.62, 0.22, [0, 0, 0], 0x33383d); g.rotateX(0.38); g.rotateY(a); g.translate(...p); P.liso.push(g); const q = new THREE.PlaneGeometry(0.7, 0.52).translate(0, 0, 0.118); q.rotateX(0.38); q.rotateY(a); q.translate(...p); vidro.push(q); } }
  return vidro;
}
/** lâmpadas que só quem pedala sente: a luz de verdade que acompanha a pessoa (noite.js) usa estas, sem brilho próprio */
export const lampadasDaPista = () => Array.from({ length: 14 }, (_, i) => { const p = ponto(VOLTA * i / 14, 3.4), [x, z] = B.doVelo(p.u, p.v); return Object.assign([x, VELO.nivel + 7.5, z, 0.3, 0.01], { oculta: true }); });

// ─── ciclista de luz: tubos que brilham, no lugar e no tamanho da bicicleta de pista (x = lado, y = cima, z = frente) ───
const COXA = 0.45, CANELA = 0.47;
function tubos(w) { // w = ângulo do pedal; devolve pares de pontos
  const q = 0.06, ombro = [0, 1.33, 0.2], T = [[EIXO, [0, 0.84, -0.17]], [[0, 0.84, -0.17], [0, 0.82, 0.4]], [EIXO, [0, 0.76, 0.42]], [EIXO, [0, RODA, TRAS]], [[0, RODA, TRAS], [0, 0.84, -0.17]], [[0, 0.88, 0.38], [0, RODA, FRENTE]], [[-MAO[0], MAO[1], MAO[2]], [MAO[0], MAO[1], MAO[2]]], [[0, BANCO[1] + 0.1, BANCO[2]], ombro], [ombro, [0, 1.47, 0.37]]];
  for (const l of [-1, 1]) { const quadril = [l * q * 1.4, BANCO[1] + 0.06, BANCO[2] + 0.02], a = w + (l > 0 ? 0 : Math.PI), pe = [l * 0.11, EIXO[1] - Math.sin(a) * PEDIVELA + 0.09, Math.cos(a) * PEDIVELA - 0.03], dy = pe[1] - quadril[1], dz = pe[2] - quadril[2], D = Math.min(COXA + CANELA - 0.002, Math.hypot(dy, dz)), k = Math.acos(Math.max(-1, Math.min(1, (COXA * COXA + D * D - CANELA * CANELA) / (2 * COXA * D)))), r = Math.atan2(dy, dz) + k, joelho = [l * 0.1, quadril[1] + Math.sin(r) * COXA, quadril[2] + Math.cos(r) * COXA]; T.push([quadril, joelho], [joelho, pe]); const cot = [l * 0.2, 1.08, 0.28]; T.push([[l * 0.13, ombro[1] - 0.03, ombro[2]], cot], [cot, [l * MAO[0], MAO[1] + 0.02, MAO[2]]]); }
  return T;
}
const NT = tubos(0).length;
const NEON = { transparent: true, vertexShader: 'varying vec3 vN, vV, vC; void main() { mat4 m = modelViewMatrix * instanceMatrix; vec4 p = m * vec4(position, 1.0); vN = normalize(mat3(m) * normal); vV = normalize(-p.xyz); vC = instanceColor; gl_Position = projectionMatrix * p; }', fragmentShader: 'uniform float uF; varying vec3 vN, vV, vC; void main() { float f = abs(dot(normalize(vN), normalize(vV))); gl_FragColor = vec4(mix(vC, vec3(1.0), pow(f, 3.0) * 0.62), uF); }' };

/** vidro = quadrinhos das lâmpadas (torresDeLuz) */
export function criarLuzDoVelodromo({ nivel = 0, vidro = [], camada }) {
  const g = new THREE.Group(), uF = { value: 0 }, uC = { value: 0 }, uT = { value: 0 }, N = CICLISTAS.length, cores = CICLISTAS.map((c) => crua(c.cor)); g.name = 'velódromo aceso'; const poe = (o, ordem = 3) => { o.frustumCulled = false; o.visible = false; o.renderOrder = ordem; g.add(o); return o; };
  // ── torres: lâmpadas, brilho e o facho até a pista
  const lamp = new THREE.Mesh(vidro.length ? mergeGeometries(vidro) : new THREE.BufferGeometry(), new THREE.MeshBasicMaterial({ color: 0x59636b })), apaga = new THREE.Color(0x59636b), acende = new THREE.Color(0xffffff); lamp.name = 'lâmpadas das torres'; g.add(lamp);
  const halos = criarPontos(TORRES.length * 3, { nome: 'brilho das torres', minimo: 4 }); TORRES.forEach(([u, v], i) => { const [x, z] = B.doVelo(u * 0.992, v * 0.985), a = Math.atan2(B.doVelo(u * 0.35, v * 0.1)[0] - x, B.doVelo(u * 0.35, v * 0.1)[1] - z); for (const k of [0, 1, 2]) { const j = i * 3 + k, s = (k - 1) * 1.05; halos.lugar.setXYZ(j, x + Math.cos(a) * s, VELO.nivel + ALTURA - 0.45, z - Math.sin(a) * s); halos.cor.setXYZ(j, 0.86, 0.94, 1); halos.tam.setX(j, k === 1 ? 9 : 4.6); } }); halos.mudou(); g.add(halos.o);
  const fachos = nivel > 1 ? null : poe(new THREE.Mesh(mergeGeometries(TORRES.map(([u, v]) => { const [x, z] = B.doVelo(u, v), a = V(x, VELO.nivel + ALTURA - 0.5, z), [bx, bz] = B.doVelo(u * 0.55, v * 0.28), b = V(bx, VELO.nivel, bz), l = a.distanceTo(b), c = new THREE.CylinderGeometry(0.9, 11, l, nivel ? 18 : 28, 1, true); c.translate(0, -l / 2, 0); c.rotateX(-Math.PI / 2); const m = new THREE.Matrix4().lookAt(b, a, V(0, 1, 0)).setPosition(a); return c.applyMatrix4(m); })),
    new THREE.ShaderMaterial({ uniforms: { uF }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, vertexShader: 'varying vec3 vN, vV; varying float vL; void main() { vec4 p = modelViewMatrix * vec4(position, 1.0); vN = normalize(normalMatrix * normal); vV = normalize(-p.xyz); vL = uv.y; gl_Position = projectionMatrix * p; }', fragmentShader: 'uniform float uF; varying vec3 vN, vV; varying float vL; void main() { float f = abs(dot(normalize(vN), normalize(vV))); gl_FragColor = vec4(vec3(0.62, 0.78, 1.0) * uF * 0.075 * f * f * vL * vL, 1.0); }' })));
  if (fachos) fachos.name = 'fachos das torres';
  // ── linha azul: em cima da mureta a volta inteira, com um brilho que corre; por baixo dela o azul escorre pela parede
  { const L = B.volta([40, 28, 20][nivel], [16, 12, 10][nivel]) /* a mesma divisão da mureta (velodromo.js) */, P = [], S = [], H = [], I = [], alto = (l) => VELO.nivel + B.topo(l[3]) + VELO.muro; let s = 0, n = 0; const perfil = [[-0.06, -1.5, 0], [-0.06, -0.16, 0.82], [-0.06, 0, 1], [0.2, 0.05, 1], [0.24, 0.5, 0]]; // [para fora, para cima, h]: escorrido, tubo e um véu acima
    L.forEach((l, i) => { const [u, v] = B.naBeira(l, 0); if (i) { const [a, b] = B.naBeira(L[i - 1], 0); s += Math.hypot(u - a, v - b); } const porta = B.noPortao(u, v); for (const [d, y, h] of perfil) { const [p, q] = B.naBeira(l, d), [x, z] = B.doVelo(p, q); P.push(x, alto(l) + y, z); S.push(s); H.push(porta ? -1 : h); } if (i) for (let k = 0; k < perfil.length - 1; k++) { const b = n + k, a = b - perfil.length; I.push(a, b, b + 1, a, b + 1, a + 1); } n += perfil.length; });
    const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); q.setAttribute('s', new THREE.Float32BufferAttribute(S, 1)); q.setAttribute('h', new THREE.Float32BufferAttribute(H, 1)); q.setIndex(I);
    var linha = poe(new THREE.Mesh(q, new THREE.ShaderMaterial({ uniforms: { uF, uT, uL: { value: s } }, transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, vertexShader: 'attribute float s, h; varying float vS, vH; void main() { vS = s; vH = h; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: 'uniform float uF, uT, uL; varying float vS, vH; void main() { if (vH < 0.0) discard; float c = mod(vS + uT * 13.0, uL / 3.0) / (uL / 3.0), corre = pow(c, 9.0) * (1.0 - smoothstep(0.955, 1.0, c)) * 1.35, tubo = smoothstep(0.84, 0.95, vH); vec3 k = mix(vec3(0.03, 0.22, 1.0), vec3(0.55, 0.9, 1.0), corre); gl_FragColor = vec4((k * (0.34 * vH * vH + tubo) + vec3(0.35) * tubo * (0.35 + corre)) * uF, 1.0); }' }))); linha.name = 'linha azul da mureta'; }
  // ── os três ciclistas
  const matN = new THREE.ShaderMaterial({ uniforms: { uF: uC }, ...NEON }), inst = (geo, n, nome) => { const m = poe(new THREE.InstancedMesh(geo, matN, n), 4); m.name = nome; for (let i = 0; i < n; i++) m.setColorAt(i, cores[Math.floor(i / (n / N))]); m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); return m; }, lados = [7, 6, 5][nivel];
  const tubo = inst(new THREE.CylinderGeometry(0.03, 0.03, 1, lados, 1, true).translate(0, 0.5, 0), NT * N, 'ciclistas de luz'), roda = inst(new THREE.TorusGeometry(RODA - 0.02, 0.026, 5, [30, 22, 16][nivel]).rotateY(Math.PI / 2), 2 * N, 'rodas de luz'), cabeca = inst(new THREE.SphereGeometry(0.12, 10, 8).scale(0.85, 0.95, 1.15), N, 'cabeças de luz');
  const halo = criarPontos(N, { nome: 'brilho dos ciclistas', miolo: 0, minimo: 5 }); g.add(halo.o);
  // rastro: uma cortina baixa e uma risca no chão ao longo da volta inteira; o brilho só aparece atrás de cada um
  const uD = { value: CICLISTAS.map(() => 0) }; { const P = [], A = [], I = [], M = [170, 120, 80][nivel]; let n = 0; CICLISTAS.forEach((c, k) => { for (let i = 0; i <= M; i++) { const s = VOLTA * i / M, p = ponto(s, c.e), nn = [-p.a * Math.sin(p.k), Math.cos(p.k), -p.b * Math.sin(p.k)], em = (h, l) => { const u = p.u + nn[0] * h + p.a * Math.cos(p.k) * l, v = p.v + nn[2] * h + p.b * Math.cos(p.k) * l, [x, z] = B.doVelo(u, v); return [x, VELO.nivel + p.y + nn[1] * h + Math.sin(p.k) * l, z]; }; P.push(...em(0.05, 0), ...em(1.15, 0), ...em(0.05, -0.42), ...em(0.05, 0.42)); A.push(s, 0, k, 0, s, 1, k, 0, s, -1, k, 1, s, 1, k, 1); if (i) { const b = n, a = n - 4; I.push(a, b, b + 1, a, b + 1, a + 1, a + 2, b + 2, b + 3, a + 2, b + 3, a + 3); } n += 4; } });
    const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); q.setAttribute('q', new THREE.Float32BufferAttribute(A, 4)); q.setIndex(I);
    var rastro = poe(new THREE.Mesh(q, new THREE.ShaderMaterial({ uniforms: { uF: uC, uD, uK: { value: cores } }, transparent: true, depthWrite: false, side: THREE.DoubleSide, premultipliedAlpha: true /* cobre um pouco o concreto claro, senão a cor some nele */, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -6,
      vertexShader: `attribute vec4 q; uniform float uD[${N}]; uniform vec3 uK[${N}]; varying vec4 vQ; varying float vD; varying vec3 vK; void main() { int i = int(q.z + 0.5); vQ = q; vD = uD[i]; vK = uK[i]; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
      fragmentShader: `uniform float uF; varying vec4 vQ; varying float vD; varying vec3 vK; void main() { float atras = mod(vD - vQ.x, ${VOLTA.toFixed(3)}), a = exp(-atras / 13.0) * smoothstep(0.3, 1.4, atras), h = vQ.y; if (a < 0.008) discard; float f = vQ.w > 0.5 ? 0.75 * (1.0 - abs(h)) * (1.0 - abs(h)) : 0.1 + 0.85 * (1.0 - smoothstep(0.0, 0.05, abs(h - 0.05))) + 0.7 * (1.0 - smoothstep(0.0, 0.035, abs(h - 0.94))) + 0.3 * (1.0 - smoothstep(0.0, 0.03, abs(h - 0.55))); gl_FragColor = vec4(mix(vK, vec3(1.0), 0.15 * f * a) * f * a, min(1.0, f * a) * 0.75) * uF; }` }))); rastro.name = 'rastro dos ciclistas'; }
  if (camada !== undefined) for (const o of [halos.o, halo.o, linha]) o.layers.enable(camada);

  const E = CICLISTAS.map((c) => ({ ...c, d: 40 + c.d, v: RITMO, w: 0, tomba: 0 })), M = new THREE.Matrix4(), T = new THREE.Matrix4(), X = V(), Y = V(), Z = V(), C = V(), a = V(), b = V(), q = new THREE.Quaternion(), um = V(1, 1, 1), cima = V(0, 1, 0), c = Math.cos(VELO.a), s = Math.sin(VELO.a); let some = 0;
  function posa(k, dt) {
    const e = E[k], p = ponto(e.d, e.e), [x, z] = B.doVelo(p.u, p.v), y = VELO.nivel + p.y; Z.set(p.tu * c - p.tv * s, 0, p.tu * s + p.tv * c).normalize(); const quer = p.r ? Math.atan(e.v * e.v / p.r / G) * 0.97 : 0; e.tomba += (quer - e.tomba) * Math.min(1, dt * 5); X.crossVectors(cima, Z).normalize(); Y.copy(cima); q.setFromAxisAngle(Z, -e.tomba); Y.applyQuaternion(q); X.applyQuaternion(q); C.set(x, y, z); M.makeBasis(X, Y, Z).setPosition(C);
    tubos(e.w).forEach(([i, j], n) => { a.set(...i).applyMatrix4(M); b.set(...j).applyMatrix4(M).sub(a); const l = b.length(); q.setFromUnitVectors(cima, b.divideScalar(l)); T.compose(a, q, Z.set(n > 8 ? 1.25 : 1, l, n > 8 ? 1.25 : 1)); tubo.setMatrixAt(k * NT + n, T); });
    [TRAS, FRENTE].forEach((f, n) => roda.setMatrixAt(k * 2 + n, T.makeTranslation(0, RODA, f).premultiply(M))); cabeca.setMatrixAt(k, T.makeTranslation(0, 1.53, 0.4).premultiply(M)); a.set(0, 0.95, 0).applyMatrix4(M); halo.lugar.setXYZ(k, a.x, a.y, a.z); halo.cor.setXYZ(k, cores[k].r * 0.55, cores[k].g * 0.55, cores[k].b * 0.55); halo.tam.setX(k, 4.4); ACESO.uVc.value[k].set(a.x, a.y - 0.6, a.z, uC.value); uD.value[k] = ((e.d % VOLTA) + VOLTA) % VOLTA;
  }
  const api = { g, E, get forca() { return uF.value; },
    /** n = noite (0 a 1); pista = o jogo de pedalar (pista-jogo.js) */
    atualizar(dt, n, pista) {
      const f = passa(0.56, 0.84, n); uF.value = f; ACESO.uV.value = f; const liga = f > 0.004; for (const o of [linha, fachos]) if (o) o.visible = liga; halos.forca(f); lamp.material.color.copy(apaga).lerp(acende, f); if (!liga) { for (const o of [tubo, roda, cabeca, rastro]) o.visible = false; halo.forca(0); uC.value = 0; for (const v of ACESO.uVc.value) v.w = 0; return; }
      uT.value = (uT.value + dt) % 1e4; const S = pista?.S, junto = S && pista.modo === 'livre', prova = S && !junto; some += ((prova ? 1 : 0) - some) * Math.min(1, dt * 3); uC.value = passa(0.7, 0.92, n) * (1 - some); const on = uC.value > 0.01; for (const o of [tubo, roda, cabeca, rastro]) o.visible = on; halo.forca(uC.value);
      const v = ritmo(E[0].v, E[1].d, junto ? S.eu : null, dt); E.forEach((e, k) => { e.v = v; e.d = k ? E[0].d + CICLISTAS[k].d : e.d + v * dt; e.w += v * dt / RODA / 3.4; if (on) posa(k, dt); }); if (on) { tubo.instanceMatrix.needsUpdate = roda.instanceMatrix.needsUpdate = cabeca.instanceMatrix.needsUpdate = true; halo.mudou(); } } };
  return api;
}
