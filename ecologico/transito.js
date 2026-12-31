// Trânsito das ruas em volta do parque: faixas, quem segue quem, quem espera no cruzamento, e os carros que andam nelas. As scooters da rua (eletricas.js) usam as mesmas faixas.
// Os carros são os seis modelos já parados no parque, com as rodas girando. Só passam onde quem joga não alcança (limite.js) e só existem em volta de quem joga.
// LIDO no satélite: faixas e sentido das pistas (boxes de bicicleta, linhas de parada e a seta da marginal). NOSSO: quantidade, modelos, cores e velocidades. Os semáforos não mandam: no cruzamento, quem vem do sul espera a avenida.
import * as THREE from 'three';
import { TINTAS, PERTO } from './carros.js';
import { trilha, ponto } from '../taquaral/trilhas.js';
import { curvaAv } from './entorno.js';
import { eixoOeste } from './oeste.js';
import { guiaNorte, guiaSul } from './norte.js';
import { EIXO_ALCA2 } from './alca-lugares.js';
import { AVENIDA_O, guiaLa } from './avenida-norte-lugares.js';
import { SOBRA } from './transito-alturas.js';

const lim = (v, a, b) => Math.max(a, Math.min(b, v)), volta = (a) => Math.atan2(Math.sin(a), Math.cos(a)), passos = (a, b, d) => Array.from({ length: Math.floor(Math.abs(b - a) / d) + 1 }, (_, i) => a + Math.sign(b - a) * i * d);
const FECHA = [616, -193.3];
/** ruas, cada uma no sentido em que se anda: [0] volta fechada em torno do lago: avenida do norte para o oeste, ponte para o sul, avenida da pista para o leste e a rua do fundo para o norte; [1] do sul pela ponte até a avenida do norte, seguindo para o oeste */
export const RUAS_E = () => [
  [FECHA, ...passos(605, 495, 10).map((x) => [x, guiaLa(x) - 6]), ...passos(478, 118, 10).map((x) => [x, (guiaNorte(x) + guiaSul(x)) / 2]), ...[104, 90, 75, 60, 41, 25, 8, -4].map((x) => [x, guiaNorte(x) + 3.9]), [-15, -96.2], [-29, -98.8], [-44, -98.4], [-55, -95.6], [-63.5, -90.4], [-68.6, -83], ...passos(-76, 40, 8).map((z) => [eixoOeste(z) - 19.75, z]), [-82.1, 50], [-82.2, 62], [-82.2, 72], [-79.6, 80], [-72, 84.2], [-61, 83.8], [-49, 80.6], [-35, 77.4], [-20, 75.2], [-6, 74.6], ...passos(6, 622, 8).map((x) => [x, curvaAv(x) + 11]), [632, 156.2], [642, 155], [652, 154], [661, 152.6], [668.5, 149.4], [672.6, 144], ...EIXO_ALCA2.slice(1, -1), [636, -172], [635.4, -182], [631, -189.6], [624, -192.8], FECHA],
  [[-74.6, 118], [-74.6, 106], [-74.6, 94], [-74.8, 80], [-74.4, 66], [-74.15, 54], ...passos(42, -70, 8).map((z) => [eixoOeste(z) - 11.75, z]), [-63.4, -78], [-67.4, -86.6], [-75, -92.6], [-86, -96.8], ...AVENIDA_O.slice(2).map(([x, z], i, L) => [x, z - (i < L.length - 3 ? 2.4 : 1.6)])],
];
// onde ficam as duas faixas usadas, em metros à direita da linha da rua: [x, z, esquerda, direita]
const LARGURAS = [
  [[600, -192, 0, 3.6], [495, -194, 0, 3.6], [470, -191, 0, 3.4], [125, -87.5, 0, 3.4], [96, -87, -1.75, 1.75], [-4, -95, -1.75, 1.75], [-15, -96.2, -1.6, 1.6], [-44, -98.4, -1.6, 1.6], [-64, -90, -1.6, 1.6], [-70, -76, -1.33, 1.33], [-82, 62, -1.33, 1.33], [-61, 83.8, -1.6, 1.5], [-20, 75.2, 0, 3.4], [622, 157.8, 0, 3.4], [644, 155, -0.7, 2.5], [668, 149, -2.1, 2.1], [636, -172, -2.1, 2.1], [626, -192, -1, 3]],
  [[-74.6, 118, 0, 4.4], [-74.6, 94, 0, 4], [-74.8, 80, -0.6, 2], [-74.4, 66, -1.4, 1.4], [-63, -76, -1.4, 1.4], [-75, -92.6, -1.6, 1.7], [-100, -98.8, -1.7, 1.8], [-231, -67.6, -1.7, 1.7]],
];
/** as quatro faixas: { x, z, L, fechado, rota, lado, sobra, zonas } */
export function faixas() {
  return RUAS_E().flatMap((p, rota) => { const C = trilha({ p, fechado: false }), fecha = !rota, marcos = LARGURAS[rota].map(([x, z, e, d]) => { let s = 0, m = 1e9; for (let i = 0; i <= C.L; i++) { const q = Math.hypot(C.x[i] - x, C.z[i] - z); if (q < m) { m = q; s = i; } } return [s, e, d]; });
    const em = (s, k) => { let i = marcos.findIndex((m) => m[0] > s), a, b, f; if (i > 0) { [a, b] = [marcos[i - 1], marcos[i]]; f = (s - a[0]) / (b[0] - a[0]); } else if (!fecha) return marcos[i ? marcos.length - 1 : 0][k]; else { a = marcos.at(-1); b = marcos[0]; f = ((s - a[0] + C.L) % C.L) / (b[0] + C.L - a[0]); } f = f * f * (3 - 2 * f); return a[k] + (b[k] - a[k]) * f; };
    return [1, 2].map((k, lado) => { const q = []; for (let s = 0; s < C.L - 3; s += 4) { const [x, z] = ponto(C, s, em(s, k)); q.push([x, z]); } q.push(fecha ? q[0] : ponto(C, C.L, em(C.L, k)).slice(0, 2)); const t = trilha({ p: q, fechado: fecha }); t.fechado = fecha; t.rota = rota; t.lado = lado; t.sobra = SOBRA[rota * 2 + lado]; t.zonas = ZONAS.map(([x, z]) => { let s = 0, m = 1e9; for (let i = 0; i <= t.L; i++) { const d = Math.hypot(t.x[i] - x, t.z[i] - z); if (d < m) { m = d; s = i; } } return s; }); return t; }); });
}
export const ZONAS = [[-74.8, 82.6], [-66.2, -87.4]]; // onde as duas rotas se cruzam: na esquina da quadra e na ponta norte da ponte
const sobra = (T, s) => { if (!T || T.length < 2) return 0; let i = 1; while (i < T.length - 1 && T[i][0] < s) i++; const a = T[i - 1], b = T[i]; return a[1] + (b[1] - a[1]) * lim((s - a[0]) / (b[0] - a[0]), 0, 1); };
const resto = (t, d) => (t.fechado ? ((d % t.L) + t.L * 1.5) % t.L - t.L / 2 : d); // diferença de lugar na faixa, entre -metade e +metade da volta

/** um passo: escolhe a velocidade olhando a curva, quem vai na frente na mesma faixa e o cruzamento. todos = tudo o que anda na rua (carros e scooters) */
export function andarNaRua(o, dt, todos) {
  const t = o.t; let alvo = o.vmax; const D = 4 + o.v * 1.4, em = (d) => { const [, , x, z] = ponto(t, o.s + d); return [x, z]; };
  { let [ax, az] = em(0); for (let d = 5; d <= D + 5; d += 5) { const [bx, bz] = em(d), vira = Math.acos(lim(ax * bx + az * bz, -1, 1)); if (vira > 0.03) alvo = Math.min(alvo, Math.sqrt((Math.max(3.4, Math.sqrt(2 * 5 / vira))) ** 2 + 2 * 1.6 * Math.max(0, d - 5))); ax = bx; az = bz; } }
  for (const q of todos) { if (q === o || !q.vivo || q.t !== t) continue; const d = resto(t, q.s - o.s); if (d <= 0 || d > 45) continue; const vao = d - (o.comp + q.comp) / 2; alvo = Math.min(alvo, Math.max(0, q.v + (vao - 2.2 - o.v * 0.7) * 0.55)); if (vao < 1.6) alvo = 0; }
  t.zonas.forEach((z, k) => { const f = resto(t, z - o.s), para = (t.rota ? 12 : 10.5) + o.comp / 2; if (f < para - 1.5 || f > 45) return;
    if (todos.some((q) => { if (q === o || !q.vivo || q.t.rota === t.rota) return false; const g = resto(q.t, q.t.zonas[k] - q.s); return t.rota ? g > -9 - q.comp / 2 && g < 10 + q.v * 3.4 : g > -10 - q.comp / 2 && g < 10.5 + q.comp / 2; })) alvo = Math.min(alvo, Math.sqrt(2 * 2.6 * Math.max(0, f - para))); });
  const a = lim(alvo - o.v, -6 * dt, 1.7 * dt); o.freia = a < -0.9 * dt || (alvo < 0.3 && o.v < 0.6); o.v = Math.max(0, o.v + a); const anda = o.v * dt; o.s += anda; if (t.fechado) o.s = ((o.s % t.L) + t.L) % t.L; o.roda = (o.roda + anda / o.raio) % (Math.PI * 200); por(o, dt);
}
/** encaixa os dois eixos na faixa e no asfalto */
export function por(o, dt = 0) {
  const t = o.t, [fx, fz] = ponto(t, o.s + o.eF), [tx, tz] = ponto(t, o.s + o.eT), k = -o.eT / (o.eF - o.eT), alto = (x, z, s) => o.piso(x, z) + sobra(t.sobra, t.fechado ? ((s % t.L) + t.L) % t.L : s);
  o.x = tx + (fx - tx) * k; o.z = tz + (fz - tz) * k; const quer = Math.atan2(fx - tx, fz - tz), gira = dt ? volta(quer - o.ang) : 0; o.ang = dt ? o.ang + gira * Math.min(1, dt * 14) : quer;
  o.tomba += ((o.comp < 2.5 && dt ? lim(-gira * Math.min(1, dt * 14) / dt * o.v / 9.8, -0.3, 0.3) : 0) - o.tomba) * Math.min(1, dt * 4 || 1);
  const yf = alto(fx, fz, o.s + o.eF), yt = alto(tx, tz, o.s + o.eT), y = yt + (yf - yt) * k, sobe = Math.atan2(yf - yt, o.eF - o.eT), solta = !dt || Math.abs(y - o.y) > 0.5 ? 1 : Math.min(1, dt * 20); o.y += (y - o.y) * solta; o.sobe += (sobe - o.sobe) * (dt ? Math.min(1, dt * 12) : 1);
}
/** põe alguém na rua entre d0 e d1 metros de quem joga, longe dos outros e, se der, vindo para cá */
export function nascerNaRua(o, F, todos, x, z, d0, d1, R, livre = false) {
  const bons = [], outros = []; o.vivo = false; for (const t of F) for (let s = 6 + R() * 6; s < t.L - 10; s += 7) { const [px, pz, dx, dz] = ponto(t, s), d = Math.hypot(px - x, pz - z); if (d < d0 || d > d1 || t.zonas.some((q) => Math.abs(resto(t, q - s)) < 16) || todos.some((q) => q !== o && q.vivo && q.t.rota === t.rota && (q.t === t ? Math.abs(resto(t, q.s - s)) < 16 + o.comp : Math.hypot(q.x - px, q.z - pz) < 6))) continue; ((x - px) * dx + (z - pz) * dz > 0 ? bons : outros).push([t, s]); }
  const C = livre ? [...bons, ...outros] : bons; if (!C.length) return false;
  // vale mais o lugar de onde o carro vai passar perto de quem joga nos próximos 320 metros: assim a rua à vista não fica vazia
  const peso = C.map(([t, s]) => { let m = 1e9; for (let d = 0; d <= 320; d += 16) { const a = s + d; if (!t.fechado && a > t.L) break; const [px, pz] = ponto(t, t.fechado ? a % t.L : a); m = Math.min(m, Math.hypot(px - x, pz - z)); } return 1 / (15 + m) ** 2; }); let sorte = R() * peso.reduce((a, b) => a + b, 0), i = 0; while (i < C.length - 1 && (sorte -= peso[i]) > 0) i++; const [t, s] = C[i]; Object.assign(o, { vivo: true, t, s, v: o.vmax * 0.85, tomba: 0, freia: false }); por(o); return true;
}

// ─── carros ───
export const QUANTOS = [20, 12, 7], LONGE_C = [280, 200, 130];
// [modelo, cor]; onde a lente do farol e a da lanterna estão pintadas em cada modelo, medido na malha: [para o lado, altura, meia largura, meia altura], com o carro medindo 1
const FROTA = [[0, 1], [1, 0], [5, 6], [2, 5], [3, 0], [4, 1], [1, 4], [0, 2], [2, 3], [5, 9], [4, 8], [3, 13], [1, 11], [2, 0], [0, 6], [5, 0], [1, 15], [2, 2], [0, 10], [4, 5]];
const LUZES = [[[0.137, 0.166, 0.046, 0.024], [0.143, 0.203, 0.04, 0.026]], [[0.143, 0.178, 0.046, 0.025], [0.143, 0.212, 0.052, 0.03]], [[0.147, 0.195, 0.042, 0.024], [0.133, 0.245, 0.055, 0.028]], [[0.126, 0.158, 0.038, 0.021], [0.15, 0.188, 0.028, 0.036]], [[0.143, 0.176, 0.046, 0.024], [0.153, 0.215, 0.04, 0.05]], [[0.138, 0.183, 0.042, 0.022], [0.158, 0.176, 0.05, 0.026]]];
/** acha as quatro rodas da malha (peças soltas que tocam o chão) e marca cada vértice com o eixo em que gira: [altura, z, 1] */
export function marcarRodas(geo) {
  const P = geo.attributes.position, I = geo.index.array, n = P.count, pai = new Int32Array(n).map((_, i) => i), acha = (i) => { while (pai[i] !== i) i = pai[i] = pai[pai[i]]; return i; }, une = (a, b) => { pai[acha(a)] = acha(b); }, mesmo = new Map();
  for (let i = 0; i < n; i++) { const k = `${Math.round(P.getX(i) * 1e4)},${Math.round(P.getY(i) * 1e4)},${Math.round(P.getZ(i) * 1e4)}`; mesmo.has(k) ? une(i, mesmo.get(k)) : mesmo.set(k, i); } for (let i = 0; i < I.length; i += 3) { une(I[i], I[i + 1]); une(I[i], I[i + 2]); }
  const G = new Map(); for (const i of new Set(I)) { const r = acha(i); let b = G.get(r); if (!b) G.set(r, b = { v: [], y0: 9, y1: -9, z0: 9, z1: -9 }); b.v.push(i); b.y0 = Math.min(b.y0, P.getY(i)); b.y1 = Math.max(b.y1, P.getY(i)); b.z0 = Math.min(b.z0, P.getZ(i)); b.z1 = Math.max(b.z1, P.getZ(i)); }
  const E = new Float32Array(n * 3), eixos = []; for (const b of G.values()) { const h = b.y1 - b.y0; if (b.y0 > 0.02 || h < 0.12 || h > 0.18 || Math.abs(b.z1 - b.z0 - h) > 0.02) continue; const y = (b.y0 + b.y1) / 2, z = (b.z0 + b.z1) / 2; eixos.push([y, z]); for (const i of b.v) E.set([y, z, 1], i * 3); }
  geo.setAttribute('eixo', new THREE.BufferAttribute(E, 3)); const F = eixos.filter((e) => e[1] > 0), T = eixos.filter((e) => e[1] < 0), m = (L, k) => L.reduce((a, e) => a + e[k], 0) / L.length; return { rodas: eixos.length, frente: m(F, 1), tras: m(T, 1), raio: m(eixos, 0) };
}
const ACESO = { value: 0 }; // 0 de dia, 1 com os faróis acesos
function andando(mat, luz, gira) { // na placa de vídeo: a roda gira e a lente pintada no carro acende. ritmo = [ângulo da roda, força da lanterna]
  const m = mat.clone(); m.onBeforeCompile = (s, r) => { mat.onBeforeCompile(s, r); s.uniforms.uAceso = ACESO; s.uniforms.uFarol = { value: new THREE.Vector4(...luz[0]) }; s.uniforms.uLant = { value: new THREE.Vector4(...luz[1]) };
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\nattribute vec2 ritmo; varying vec3 vLu; varying float vFr;${gira ? '\nattribute vec3 eixo;\nvec3 rodando(vec3 p, vec2 c) { float a = sin(ritmo.x), b = cos(ritmo.x); vec2 q = p.yz - c; return vec3(p.x, c + vec2(b * q.x - a * q.y, a * q.x + b * q.y)); }' : ''}`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>\n vLu = position; vFr = ritmo.y;${gira ? ' if (eixo.z > 0.5) transformed = rodando(transformed, eixo.xy);' : ''}`); if (gira) s.vertexShader = s.vertexShader.replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>\n if (eixo.z > 0.5) objectNormal = rodando(objectNormal, vec2(0.0));');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vLu; varying float vFr; uniform float uAceso; uniform vec4 uFarol, uLant;')
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        if (abs(vLu.z) > 0.36) { vec4 qual = vLu.z > 0.0 ? uFarol : uLant; vec2 d = abs(vec2(abs(vLu.x), vLu.y) - qual.xy) / qual.zw; float vermelho = smoothstep(0.12, 0.3, tx.r - tx.g);
          totalEmissiveRadiance += vLu.z > 0.0 ? uAceso * (1.0 - smoothstep(0.55, 1.0, dot(d * d, vec2(1.0)))) * vec3(3.2, 2.95, 2.5) * smoothstep(0.1, 0.5, claro) : vFr * vermelho * (1.0 - smoothstep(0.95, 1.1, max(d.x, d.y))) * vec3(1.9, 0.05, 0.03); }`); };
  m.customProgramCacheKey = () => (gira ? 'andando-' : 'andando-longe-') + mat.customProgramCacheKey(); m.shadowSide = mat.shadowSide; return m;
}

/** modelos = os mesmos de carros.js (geometria e pintura); via = lista de tudo o que anda na rua, dividida com as scooters */
export function criarCarros({ modelos, piso, nivel = 0, faixas: F, via }) {
  const g = new THREE.Group(), n = QUANTOS[nivel], longe = LONGE_C[nivel], cor = new THREE.Color(); g.name = 'carros andando';
  const raio = new THREE.Raycaster(), tipos = [...new Set(FROTA.slice(0, n).map((f) => f[0]))], M = new Map(tipos.map((i) => {
    const { geo: [perto, simples], mat, comp } = modelos.get(i), max = FROTA.slice(0, n).filter((f) => f[0] === i).length, G = new THREE.BufferGeometry(); for (const k in perto.attributes) G.setAttribute(k, perto.attributes[k]); G.setIndex(perto.index); const eixos = marcarRodas(G), G2 = new THREE.BufferGeometry(); for (const k in simples.attributes) G2.setAttribute(k, simples.attributes[k]); G2.setIndex(simples.index); const ritmos = [G, G2].map((q) => { const a = new THREE.InstancedBufferAttribute(new Float32Array(max * 2), 2).setUsage(THREE.DynamicDrawUsage); q.setAttribute('ritmo', a); return a; });
    const alvo = new THREE.Mesh(perto, new THREE.MeshBasicMaterial({ side: THREE.DoubleSide })), lente = ([x, y], l) => { raio.set(new THREE.Vector3(x, y, l), new THREE.Vector3(0, 0, -l)); return [x, y, raio.intersectObject(alvo, false)[0].point.z + l * 0.01]; };
    const I = [new THREE.InstancedMesh(G, andando(mat, LUZES[i], true), max), new THREE.InstancedMesh(G2, andando(mat, LUZES[i], false), max)]; for (const o of I) { o.count = 0; o.frustumCulled = false; o.castShadow = o.receiveShadow = true; o.setColorAt(0, cor.set(0xffffff)); o.instanceMatrix.setUsage(THREE.DynamicDrawUsage); g.add(o); } return [i, { I, ritmos, comp, eixos, farol: lente(LUZES[i][0], 1), lanterna: lente(LUZES[i][1], -1) }];
  }));
  const soma = (geo, opacidade, max) => { const I = new THREE.InstancedMesh(geo, new THREE.MeshBasicMaterial({ color: 0xffffff, vertexColors: !!geo.attributes.color, transparent: true, opacity: opacidade, depthWrite: false, blending: THREE.AdditiveBlending, fog: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 }), max); I.count = 0; I.frustumCulled = false; I.setColorAt(0, cor); I.instanceMatrix.setUsage(THREE.DynamicDrawUsage); g.add(I); return I; };
  const claro = new THREE.PlaneGeometry(1, 1, 10, 14).rotateX(-Math.PI / 2); { const P = claro.attributes.position, a = new Float32Array(P.count * 4).fill(1); for (let i = 0; i < P.count; i++) { const u = P.getX(i) * 2, v = P.getZ(i) + 0.5; a[i * 4 + 3] = Math.max(0, 1 - u * u) ** 1.5 * Math.min(1, v * 6) * Math.max(0, 1 - v) ** 1.4; } claro.setAttribute('color', new THREE.BufferAttribute(a, 4)); }
  const disco = new THREE.CircleGeometry(0.5, 20, 0, Math.PI * 2); { const P = disco.attributes.position, a = new Float32Array(P.count * 4).fill(1); for (let i = 0; i < P.count; i++) a[i * 4 + 3] = i ? 0 : 1; disco.setAttribute('color', new THREE.BufferAttribute(a, 4)); }
  const clarao = soma(disco, 0.55, n * 4), chao = soma(claro, 0.3, n); clarao.material.polygonOffset = false; clarao.renderOrder = 3; chao.renderOrder = -2;
  const L = FROTA.slice(0, n).map(([modelo, tinta], i) => { const { comp, eixos } = M.get(modelo); return { i, modelo, tinta: TINTAS[tinta], comp, eF: eixos.frente * comp, eT: eixos.tras * comp, raio: eixos.raio * comp, piso, vmax: 11.4 + (i * 0.381 % 1) * 2.4, t: F[0], m: new THREE.Matrix4(), vivo: false, s: 0, x: 0, z: 0, y: 0, ang: 0, v: 0, tomba: 0, sobe: 0, roda: 0, freia: false }; }); via.push(...L);
  let semente = 4321, jx = 1e9, jz = 1e9, espera = 0; const R = () => (semente = (semente * 16807) % 2147483647) / 2147483647, E = new THREE.Euler(0, 0, 0, 'YXZ'), Q = new THREE.Quaternion(), P = new THREE.Vector3(), W = new THREE.Matrix4(), T = new THREE.Vector3(), tela = new THREE.Frustum(), bola = new THREE.Sphere(new THREE.Vector3(), 3.4), todos = [...[...M.values()].flatMap((t) => t.I), clarao, chao];
  const poe = (I, m, r, gg = r, b = r) => { I.setMatrixAt(I.count, m); I.setColorAt(I.count++, cor.setRGB(r, gg, b)); };
  function atualizar(dt, J, cam, noite = 0) {
    const chegou = Math.hypot(J.p.x - jx, J.p.z - jz) > 60; jx = J.p.x; jz = J.p.z; espera -= dt; const tenta = chegou || espera <= 0; if (espera <= 0) espera = 0.9; for (const I of todos) I.count = 0; tela.setFromProjectionMatrix(W.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse));
    if (chegou) for (const o of L) o.vivo = false; const aceso = lim((noite - 0.3) * 2, 0, 1); ACESO.value = aceso; const cx = cam.position.x, cz = cam.position.z;
    for (const o of L) {
      if (!o.vivo || Math.hypot(o.x - jx, o.z - jz) > longe + 60 || (!o.t.fechado && (o.s < 4 || o.s > o.t.L - 4))) { o.vivo = false; if (!tenta || !nascerNaRua(o, F, via, jx, jz, chegou ? 12 : longe + 4, longe + 56, R, chegou)) continue; }
      if (dt > 0) andarNaRua(o, Math.min(dt, 0.05), via); const d = Math.hypot(o.x - cam.position.x, o.z - cam.position.z); bola.center.set(o.x, o.y + 0.8, o.z); if (d > longe || (d > 12 && !tela.intersectsSphere(bola))) continue;
      const t = M.get(o.modelo), perto = d < PERTO[nivel]; o.m.compose(P.set(o.x, o.y + 0.004, o.z), Q.setFromEuler(E.set(-o.sobe, o.ang, 0)), T.setScalar(o.comp)); const I = t.I[perto ? 0 : 1], l = Math.max(aceso * 0.4, o.freia ? 1 : 0); t.ritmos[perto ? 0 : 1].setXY(I.count, o.roda, l); I.setMatrixAt(I.count, o.m); I.setColorAt(I.count++, cor.set(o.tinta));
      const esc = 1 / o.comp, olha = ((cx - o.x) * Math.sin(o.ang) + (cz - o.z) * Math.cos(o.ang)) / (d || 1); // o clarão só aparece para quem está na frente (farol) ou atrás (lanterna)
      for (const [q, forca, r, gg, b, tam] of [[t.farol, aceso * lim(olha * 1.6 - 0.2, 0, 1), 1, 0.93, 0.78, 0.9], [t.lanterna, l * lim(-olha * 1.6 - 0.2, 0, 1) * (0.25 + 0.75 * noite), 0.9, 0.05, 0.03, 0.6]]) if (forca > 0.01) for (const s of [1, -1]) { T.set(q[0] * s, q[1], q[2]).applyMatrix4(o.m); T.addScaledVector(P.copy(cam.position).sub(T).normalize(), 0.12); const w = tam * (1 + d * 0.012); W.compose(T, cam.quaternion, P.set(w, w, w)); poe(clarao, W, forca * r, forca * gg, forca * b); }
      if (aceso > 0 && d < 120) poe(chao, W.makeScale(4.4 * esc, esc, 13 * esc).setPosition(0, 0.05 * esc, 0.5 + 6.6 * esc).premultiply(o.m), aceso, aceso * 0.93, aceso * 0.78);
    }
    // de noite o carro entra depois das poças de luz do chão, senão elas passam por cima do pneu
    for (const t of M.values()) { for (const a of t.ritmos) a.needsUpdate = true; for (const I of t.I) { I.material.transparent = noite > 0.02; I.renderOrder = -1; } }
    for (const I of todos) { I.visible = I.count > 0; if (I.count) { I.instanceMatrix.needsUpdate = true; I.instanceColor.needsUpdate = true; } }
  }
  return { g, lista: L, faixas: F, atualizar, tipos: M };
}
