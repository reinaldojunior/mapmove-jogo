// Estacionamento do Portão 5 e o trecho da avenida ao lado: asfalto, canteiros, ciclovia, faixas, cerca, lanchonete, trailer e carros parados.
// Traçado medido na vista de cima e conferido no satélite; lanchonete, cerca, trailer e calçada seguem as fotos de rua de março de 2020 (sem marcas).
import * as THREE from 'three';
import { caixa, barra, pinta, matPecas, V } from './pecas.js';
import { vestir, CAM, noPoligono } from './mundo.js';
import { quadro, caixaDe, cantos, malha, repete, alambrado, carros, pisoDe, letreiros, matBloquete, matPiso, matTijolo } from './construcao.js';
import * as MED from './estacionamento-medidas.js';

const PI = Math.PI;
// O mapa aberto que o parque usa está até 17 m fora no canto noroeste (a divisa, a ciclovia e a rua, todos juntos); a medida acompanha esse desvio aos poucos para encaixar nele.
export const encaixa = ([x, z]) => { const t = Math.max(0, Math.min(1, (-x - z - 915) / 115)), w = t * t * (3 - 2 * t); return [x + 3.4 * w, z + 17.5 * w]; };
const E = Object.fromEntries(Object.entries(MED).map(([k, v]) => [k, k === 'CARROS' || k === 'CARROS_AV' || k === 'ARVORES' ? v.map((c) => (k === 'ARVORES' && c[0] === -696.9 ? [-698.8, -35.4, ...c.slice(2)] : c)).map((c) => [...encaixa(c), ...c.slice(2)]) : k.startsWith('TRACOS') ? v.map((p) => p.map(encaixa)) : k === 'ABRIGO' ? v : v.map(encaixa)]));
// linha paralela: d > 0 = à esquerda de quem anda na ordem dos pontos (leste, para quem desce do norte)
export function paralela(p, d) { return p.map((q, i) => { const a = p[Math.max(0, i - 1)], b = p[Math.min(p.length - 1, i + 1)], L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [q[0] + (b[1] - a[1]) / L * d, q[1] - (b[0] - a[0]) / L * d]; }); }
const DIVISA_N = [[-832.25, -226.42], [-796.76, -275.48]], norte = DIVISA_N.map(([x, z]) => [x + 1.95, z + 1.4]);
const leste = E.LESTE.filter(([x, z]) => z < -71 && x > -793), GUIA_E = [[-691.1, -69.7], [-692.1, -67.2], [-692.8, -64.8], [-694.6, -61.6], [-694, -52.8], [-694.6, -50.6], [-696.4, -49.5]], sul = E.SUL.filter(([x]) => x < -699).sort((a, b) => b[0] - a[0]).filter((p, i, L) => !i || L[i - 1][0] - p[0] > 2);
const BEIRA = paralela(E.CICLOVIA, 1.5), daqui = BEIRA.filter(([x, z]) => z > -225 && z < -36);
export const LOTE = [...norte, ...leste, ...GUIA_E, ...sul, ...daqui.slice().reverse()], AVENIDA = [...E.OESTE, ...E.CICLOVIA.filter(([x, z]) => x > E.OESTE[0][0] && z < E.OESTE.at(-1)[1]).reverse()];
const ILHA1 = [...E.ILHA1_O, ...E.ILHA1_L.slice().reverse()], ILHA2 = [...E.ILHA2_O, ...E.ILHA2_L.slice().reverse()], MEIO = [...E.CANTEIRO_O, ...E.CANTEIRO_L.slice().reverse()];
const perto = (p, q) => p.reduce((m, a, i) => (Math.hypot(a[0] - q[0], a[1] - q[1]) < Math.hypot(p[m][0] - q[0], p[m][1] - q[1]) ? i : m), 0);
const cal0 = perto(BEIRA, E.CALCADA[0]), cal1 = perto(BEIRA, E.CALCADA.at(-1)), PASSEIO = [...BEIRA.slice(cal0, cal1 + 1), ...E.CALCADA.slice().reverse()];
export const CANTEIROS = [ILHA1, ILHA2, E.BICO, PASSEIO];
// lanchonete no meio da entrada: o frame corre para leste, w > 0 é o lado da rua de entrada
export const LANCHE = quadro(-717.3, -61.6, 0.2), TRAILER = quadro(-684.3, -65.4, 1.72), BARRACA = quadro(-731.6, -47.6, 0.14);
const arco = (u, r, a0, a1, n = 9) => Array.from({ length: n + 1 }, (_, i) => { const a = a0 + (a1 - a0) * i / n; return LANCHE.em(u + Math.cos(a) * r, Math.sin(a) * r); });
export const ILHA_L = [...arco(-21.4, 3.2, PI / 2, 1.5 * PI), ...arco(5.6, 4.1, -PI / 2, PI / 2)];
const CALCADA_E = [...GUIA_E.slice(0, -1), [-690.4, -45.8], [-684.6, -44.6], [-683.9, -47.2], [-682.5, -52], [-681, -62.8], [-680.6, -70]];
// a calçada do sul encosta na linha branca da ciclovia, sem passar por cima dela
E.PASSEIO_S = [...E.PASSEIO_S.slice(0, 9), ...paralela(E.CICLOVIA, 1.4).filter(([, z]) => z > -57 && z < -30).reverse()];
const FRENTE = [[-690.4, -45.8], [-694, -52.2], [-694.6, -50.6], [-696.4, -49.5], ...sul.filter(([x]) => x > -727), [-727, -41.2], [-719, -39], [-700, -33.8], [-692.6, -31.7]];
// cercas: a do parque (leste), a do estacionamento com o portão aberto e a do gramado das quadras (sul)
const CERCA_E = [[-759.32, -248.13], [-739.3, -231.2], [-722.1, -213.2], ...MED.CERCA_L.filter(([, z]) => z > -198), [-680.9, -60]], CERCA_P = [[[-727.5, -72.2], [-719.4, -71.4]], [[-711.5, -76.2], [-705.9, -74.9], [-698.6, -74.4]], [[-693.6, -72.3], [-691.6, -71.3], [-680.9, -69]]], CERCA_S = [[-692.6, -31.4], [-700, -33.6], [-728.4, -41.2], [-741, -44.4], [-747.2, -38.4], [-752, -31]];

// ao sul do trecho medido a avenida do mapa aberto está 6 a 8 m para dentro do parque: ela encosta no medido e volta ao mapa aos poucos, em uns 100 m
const encosta = ([x, z], d) => { if (x > -740 || x < -870 || z < -46 || z > 72) return [x, z]; const t = Math.max(0, Math.min(1, (z + 25) / 97)), w = 1 - t * t * (3 - 2 * t); return [x - 0.82 * d * w, z - 0.57 * d * w]; };
const CIC = [...E.CICLOVIA.filter(([, z]) => z < -20), ...[[-768.5, -0.1], [-796.9, 38.7], [-817.8, 68], [-839, 98.5]].map((p) => encosta(p, 8.4))]; // a ciclovia medida e a volta dela ao mapa
// antes de ler o parque: a divisa passa a dar a volta no estacionamento e o chão muda
export function abrirEstacionamento(D) {
  D.divisa = D.divisa || D.limite; const L = D.limite, n = L.length, acha = (x, z) => L.findIndex((p) => Math.hypot(p[0] - x, p[1] - z) < 0.02), a = acha(...DIVISA_N[0]), b = acha(-745.48, -27.34); if (a < 0 || b < 0) return false;
  const fica = []; for (let i = b; ; i = (i + 1) % n) { fica.push(L[i]); if (i === a) break; } D.limite = [...fica, ...daqui, [-752.5, -34]];
  D.area = D.area.filter((o) => !(o.t.amenity === 'parking' && o.p.some(([x, z]) => Math.hypot(x + 796.76, z + 275.48) < 0.05))); D.area.push({ t: { amenity: 'parking', cinza: 1 }, p: LOTE }, { t: { amenity: 'parking', cinza: 1 }, p: AVENIDA });
  const cic = D.linha.find((o) => o.t.highway === 'cycleway' && o.p.some(([x, z]) => Math.hypot(x + 741.12, z + 82.84) < 0.05)); if (cic) { const i = cic.p.findIndex(([x]) => x === -757.85), j = cic.p.findIndex(([x]) => x === -820.93); if (i > 0 && j > i) cic.p.splice(i, j - i + 1, ...E.CICLOVIA.filter(([x, z]) => z > -212 && z < -20).reverse()); if (i > 0) { for (let k = 0; k < i; k++) cic.p[k] = encosta(cic.p[k], 8.4); } }
  const ar = D.arvores.find(([x, z]) => Math.hypot(x + 786.3, z - 20.1) < 0.3); if (ar) { ar[0] += 2.6; ar[1] += 1.9; } // a ciclovia encostou nesta árvore da calçada
  const re = D.linha.find((o) => o.t.highway === 'service' && o.p[0][0] === -694.74); if (re) re.p[0] = [-690, -48.4]; // a rampa do portão de carro para na guia
  const pe = D.linha.find((o) => o.t.highway === 'footway' && o.p.length > 2 && o.p[0][0] === -685.89 && o.p[0][1] === -38.52); if (pe) pe.p[0] = [-685.3, -40.8]; // o caminho sai pelo vão do pórtico, não pela bilheteria
  return true;
}
export const semCasaNaRua = (casas) => casas.filter(([, x, z, , w, d]) => !SUL_AV.some((q) => Math.abs(q[0] - x) < w / 2 + 5.4 && Math.abs(q[1] - z) < d / 2 + 5.4) && ![[0, 0], [1, 1], [1, -1], [-1, 1], [-1, -1]].some(([i, j]) => noPoligono(x + i * (w / 2 + 1), z + j * (d / 2 + 1), AVENIDA)));
const SUL_AV = [[-768, -35], [-777, -20], [-787, -5], [-797, 8], [-802, 16], [-816, 35]].map((p) => encosta(p, 7.5)); // eixo da pista de fora, já encostada
// as duas pistas da avenida passam a seguir o traçado medido
export function ajustaAvenida(ruas) {
  const meio = (A, B) => A.map((p) => { const q = B[perto(B, p)]; return [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2]; }), O = meio(E.CANTEIRO_O, E.OESTE).filter(([, z]) => z > -178 && z < -48), L = paralela(CIC, -5.2).filter(([, z]) => z > -190 && z < 66); // a pista de dentro corre colada na ciclovia
  const doLote = ([, p]) => p.length > 1 && p.every(([x, z]) => x > -831 && x < -688 && z > -257 && z < -40) && p.some((q) => noPoligono(...q, LOTE)); // as ruas internas do mapa viram o próprio asfalto do estacionamento
  return ruas.filter((r) => !doLote(r)).map((r) => { const [lg, p, ...resto] = r, k = p.findIndex(([x, z]) => Math.hypot(x + 758.13, z + 87.78) < 0.05), m = p.findIndex(([x, z]) => Math.hypot(x + 745.82, z + 85.56) < 0.05); if (k < 0 && m < 0) return p.some(([x, z]) => x < -790 && x > -805 && z > 5 && z < 20) ? [lg, p.map((c, i) => (i && i < p.length - 1 ? c : encosta(c, 7.5))), ...resto] : r; const N = k >= 0 ? O : L.slice().reverse(), z0 = Math.min(...N.map((q) => q[1])) - 6, z1 = Math.max(...N.map((q) => q[1])) + 6, dentro = ([x, z]) => x > -830 && x < -735 && z > z0 && z < z1, i = p.findIndex(dentro), q = p.filter((c) => !dentro(c)).map((c) => encosta(c, 7.5)); q.splice(i, 0, ...N); return [lg, q, ...resto]; });
}

// ─── peças ───
// canteiro: grama seca com falhas de terra; o vermelho da cor de vértice diz quanto é terra (0 = só grama)
const matGrama = () => { const m = vestir(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1 }), CAM.grama, 2.6, { forca: 0.9 }), antes = m.onBeforeCompile, chave = m.customProgramCacheKey; m.customProgramCacheKey = () => chave() + '|canteiro'; m.onBeforeCompile = (s) => { antes(s); s.fragmentShader = s.fragmentShader.replace('void main() {', `float hc(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); } float rc(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(hc(i), hc(i + vec2(1, 0)), f.x), mix(hc(i + vec2(0, 1)), hc(i + vec2(1, 1)), f.x), f.y); }
void main() {`).replace('float roughnessFactor =', `{ vec2 w = vO.xz; float n = rc(w * 0.22) * 0.5 + rc(w * 0.75 + 9.0) * 0.32 + rc(w * 2.9 + 4.0) * 0.18, k = smoothstep(-0.09, 0.09, vColor.r - 0.18 - n * 0.72); vec3 cg = texture(uCor, vec3(w / 2.6, 0.0)).rgb / 0.162, ct = texture(uCor, vec3(w / 2.4, 8.0)).rgb; ct = mix(vec3(dot(ct, vec3(0.333)) / 0.1211), ct / vec3(0.228, 0.0972, 0.0382), 0.5);
        diffuseColor.rgb = mix(cg * mix(vec3(0.125, 0.115, 0.13), vec3(0.20, 0.135, 0.20), rc(w * 0.4 + 30.0)), ct * vec3(0.30, 0.205, 0.135), k); }
      float roughnessFactor =`); }; return m; }, matTerra = () => { const m = vestir(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1 }), CAM.terra, 2.4, { forca: 0.7 }); m.polygonOffset = true; m.polygonOffsetFactor = m.polygonOffsetUnits = -2; return m; };
const matTinta = () => new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, vertexColors: true, roughness: 0.85, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 });
const quads = (Q, cor) => { const P = [], C = [], c = new THREE.Color(); Q.forEach(([a, b, d, e], i) => { c.set(typeof cor === 'function' ? cor(i) : cor); for (const v of [a, b, d, a, d, e]) { P.push(...v); C.push(c.r, c.g, c.b); } }); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.computeVertexNormals(); return g; };
const fita = (p, w, y, cor) => { const a = paralela(p, w / 2), b = paralela(p, -w / 2); return quads(p.slice(1).map((_, i) => [[b[i][0], y, b[i][1]], [b[i + 1][0], y, b[i + 1][1]], [a[i + 1][0], y, a[i + 1][1]], [a[i][0], y, a[i][1]]]), cor); };
const divide = (p, passo, fecha = true) => { const o = []; for (let i = 0; i < p.length - (fecha ? 0 : 1); i++) { const a = p[i], b = p[(i + 1) % p.length], n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / passo)); for (let k = 0; k < n; k++) o.push([a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n]); } if (!fecha) o.push(p.at(-1)); return o; };
const giroDe = (p) => p.reduce((s, a, i) => { const b = p[(i + 1) % p.length]; return s + a[0] * b[1] - b[0] * a[1]; }, 0) > 0;
// guia de concreto em volta de um canteiro: face de fora e topo
function guia(p, h, cor, larga = 0.16, fecha = true) { const Q = [], n = p.length, s = !fecha || !giroDe(p) ? 1 : -1, /* aberta: a guia fica do lado de fora do asfalto e olha para ele */ viz = (i, k) => (fecha ? p[(i + k + n) % n] : p[Math.max(0, Math.min(n - 1, i + k))]), D = p.map((q, i) => { const a = viz(i, -1), b = viz(i, 1), L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [q[0] + s * (b[1] - a[1]) / L * larga, q[1] - s * (b[0] - a[0]) / L * larga]; });
  for (let i = 0; i < n - (fecha ? 0 : 1); i++) { const j = (i + 1) % n, a = p[i], b = p[j], c = D[i], d = D[j], q = [[a[0], h, a[1]], [b[0], h, b[1]], [d[0], h, d[1]], [c[0], h, c[1]]], f = [[a[0], 0, a[1]], [b[0], 0, b[1]], [b[0], h, b[1]], [a[0], h, a[1]]]; if (s < 0) { Q.push(q.slice().reverse(), f.slice().reverse()); } else Q.push(q, f); }
  return quads(Q, typeof cor === 'function' ? (i) => cor(i >> 1) : cor); }

function lanchonete(tij, pec, caixas) {
  const m = LANCHE.matriz(0, 0), B = (l, h, a, p, c) => pec.push(caixa(l, h, a, p, c).applyMatrix4(m)), T = (l, h, a, p) => tij.push(caixa(l, h, a, p, 0xb06a48).applyMatrix4(m)), cx = (u, w, l, a) => caixas.push(caixaDe(LANCHE, u, w, l, a)), AM = 0xe3a324, PR = 0x24272a, y0 = 0.15;
  // varanda: mureta de tijolo com o lado de dentro amarelo, entrada no meio e canos pintados na lateral
  for (const s of [-1, 1]) { T(0.2, 0.95, 2.45, [-14, y0 + 0.47, s * 2.35]); B(0.05, 0.9, 2.4, [-13.88, y0 + 0.45, s * 2.35], AM); B(0.26, 1.02, 0.26, [-14, y0 + 0.51, s * 1.1], 0xefe9da); cx(-14, s * 2.35, 0.2, 2.6);
    T(9.6, 0.95, 0.2, [-9.2, y0 + 0.47, s * 3.55]); B(9.5, 0.9, 0.05, [-9.2, y0 + 0.45, s * 3.43], AM); cx(-9.2, s * 3.55, 9.6, 0.2); B(0.09, 3, 0.09, [-14, y0 + 1.5, s * 3.5], 0x7a3a2a); B(0.24, 2.7, 0.24, [-7.7, y0 + 1.35, s * 3.45], AM); B(0.24, 2.7, 0.24, [-4.5, y0 + 1.35, s * 3.45], AM); }
  pec.push(barra(V(-13.9, y0 + 0.62, 3.72), V(-4.6, y0 + 0.62, 3.72), 0.03, AM, 0.03, 5).applyMatrix4(m)); for (let i = 0; i < 5; i++) B(0.05, 0.62, 0.05, [-13.2 + i * 2, y0 + 0.31, 3.7], AM);
  // corpo: porta de enrolar amarela, lateral escura e embasamento de tijolo; caixa preta sem letreiro em volta da laje
  T(11.5, 0.95, 7.2, [1.25, y0 + 0.47, 0]); B(11.4, 1.85, 7.1, [1.25, y0 + 1.87, 0], 0x35332f); B(0.06, 2.55, 5.4, [-4.53, y0 + 1.27, 0.1], AM); for (let i = 0; i < 17; i++) B(0.03, 0.02, 5.3, [-4.57, y0 + 0.15 + i * 0.15, 0.1], 0xb87f16); B(0.05, 2.55, 0.05, [-4.58, y0 + 1.27, 0.3], 0x9c6a12); B(0.05, 2.1, 0.9, [-4.55, y0 + 1.05, -3], 0x4a2f22); cx(1.25, 0, 11.5, 7.2);
  B(15.9, 0.95, 8.3, [-0.65, y0 + 3.17, 0], PR); B(15.6, 0.24, 7.9, [-0.65, y0 + 2.6, 0], 0x17191b); B(15.3, 0.05, 7.7, [-0.65, y0 + 3.65, 0], 0xe4e2dc); for (const u of [-3.9, -0.4]) B(0.12, 0.06, 7.7, [u, y0 + 3.68, 0], 0x8f8d88); for (let i = 0; i < 12; i++) B(0.06, 0.05, 3.6, [0.2 + i * 0.58, y0 + 3.69, -2], 0xcfcac0);
  pec.push(barra(V(2, y0 + 3.6, -1.4), V(2, y0 + 4.7, -1.4), 0.16, 0x9aa0a2, 0.16, 8).applyMatrix4(m), barra(V(2, y0 + 4.7, -1.4), V(2, y0 + 4.85, -1.4), 0.26, 0x9aa0a2, 0.26, 8).applyMatrix4(m)); B(1.1, 0.7, 0.8, [4.6, y0 + 4, 1.6], 0xd9d6cc);
}
// trailer de lanche branco e vermelho, balcão verde virado para a rua
function trailer(pec, caixas, placas) {
  const m = TRAILER.matriz(0, 0), B = (l, h, a, p, c) => pec.push(caixa(l, h, a, p, c).applyMatrix4(m)), L = 4, A = 2, VM = 0xcf4a30, BR = 0xf1efe8; caixas.push(caixaDe(TRAILER, 0, 0, L + 0.1, A + 0.1));
  B(L, 0.85, A, [0, 0.83, 0], VM); B(L, 0.95, 0.06, [0, 1.72, -A / 2 + 0.03], BR); B(L, 0.3, A, [0, 2.32, 0], BR); B(L - 0.3, 0.14, A - 0.3, [0, 2.53, 0], BR); for (const [u, l] of [[-L / 2 + 0.2, 0.4], [L / 2 - 0.6, 1.2]]) B(l, 0.95, A, [u, 1.72, 0], BR); B(2.4, 0.95, 0.05, [-0.4, 1.72, -A / 2 + 0.1], 0x2b2622); B(2.5, 0.06, 0.45, [-0.4, 1.24, A / 2 + 0.2], 0x1f7a45); B(2.2, 0.3, 0.5, [-0.4, 1.4, -0.3], 0xb9bdbd);
  for (const s of [-1, 1]) pec.push(pinta(new THREE.CylinderGeometry(0.33, 0.33, 0.18, 14).rotateX(PI / 2).translate(-0.3, 0.33, s * (A / 2 - 0.02)), 0x1b1c1e).applyMatrix4(m), pinta(new THREE.CylinderGeometry(0.17, 0.17, 0.2, 10).rotateX(PI / 2).translate(-0.3, 0.33, s * (A / 2 - 0.02)), 0xb9bdbd).applyMatrix4(m)); B(0.08, 0.4, 0.08, [L / 2 - 0.1, 0.2, 0], 0x6b6f70); B(1.1, 0.06, 0.06, [-L / 2 - 0.5, 0.5, 0], 0x6b6f70);
  placas.push({ t: 'CALDO DE CANA', fundo: '#f1efe8', cor: '#1f7a45', w: 2.2, h: 0.26, m: TRAILER.matriz(-0.4, A / 2 + 0.015, 0, 2.32) }, { t: 'COCO GELADO', fundo: '#f7f4ea', cor: '#1f7a45', w: 0.75, h: 0.4, m: TRAILER.matriz(2.7, 0.62, 0, 1.1) }); B(0.8, 1.5, 0.05, [2.7, 0.75, 0.58], 0xf7f4ea);
}
// barraca branca de toldo vermelho debaixo das árvores, na calçada sul
function barraca(pec, caixas, placas) {
  const m = BARRACA.matriz(0, 0), B = (l, h, a, p, c) => pec.push(caixa(l, h, a, p, c).applyMatrix4(m)); caixas.push(caixaDe(BARRACA, 0, 0, 5.2, 2.6));
  B(5.2, 1.05, 2.6, [0, 0.52, 0], 0xf1efe8); B(5.2, 0.5, 2.6, [0, 2.35, 0], 0xf1efe8); B(5.2, 1.1, 0.08, [0, 1.6, 1.26], 0xf1efe8); for (const u of [-2.5, 0.5, 2.5]) B(0.2, 1.1, 2.6, [u, 1.6, 0], 0xf1efe8); B(5, 1.05, 0.05, [0, 1.6, 0.6], 0x37302b); B(5.3, 0.06, 0.4, [0, 1.08, -1.45], 0xd9d5ca); B(5.6, 0.08, 3, [0, 2.64, 0], 0xe9e7e0); const t = pinta(new THREE.BoxGeometry(5.4, 0.05, 1.5).rotateX(-0.28).translate(0, 2.42, -1.95), 0xc23a2c); pec.push(t.applyMatrix4(m));
  placas.push({ t: 'LANCHES', fundo: '#f1efe8', cor: '#b3232c', w: 2, h: 0.32, m: BARRACA.matriz(-1, -1.32, PI, 2.45) });
}
const conjunto = () => { const p = [caixa(0.82, 0.04, 0.82, [0, 0.72, 0], 0xffffff)]; for (const [a, b] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) p.push(caixa(0.05, 0.7, 0.05, [a * 0.34, 0.35, b * 0.34], 0xf0f0f0)); for (let k = 0; k < 4; k++) { const c = [caixa(0.44, 0.04, 0.42, [0, 0.43, 0.82], 0xffffff), caixa(0.44, 0.4, 0.04, [0, 0.68, 1.02], 0xf4f4f4), caixa(0.04, 0.03, 0.4, [-0.24, 0.62, 0.84], 0xf0f0f0), caixa(0.04, 0.03, 0.4, [0.24, 0.62, 0.84], 0xf0f0f0)]; for (const u of [-0.19, 0.19]) for (const w of [0.66, 1]) c.push(caixa(0.04, 0.43, 0.04, [u, 0.21, w], 0xe8e8e8)); p.push(...c.map((g) => g.rotateY(k * PI / 2))); } return p; };
export const PLANTADAS = E.ARVORES.filter(([x, z]) => z < -41 && !(x < -815 && z > -190) && Math.hypot(x - BARRACA.x, z - BARRACA.z) > 3.6 && !E.CARROS.some(([a, b]) => Math.hypot(a - x, b - z) < 1.5) && (!noPoligono(x, z, LOTE) || CANTEIROS.some((p) => noPoligono(x, z, p))));
export const MESAS = [[-687.4, -57.4, 0.3, 0x1f8a4a], [-689.2, -61, 0.9, 0x1f8a4a], [-686.3, -60.6, 1.2, 0x1f8a4a], [-725.2, -47.2, 0.2, 0xf2f1ec], [-722.2, -45.6, 0.7, 0xf2f1ec], [-725.8, -44.2, 1.1, 0xf2f1ec]];
const CORES = [0xeceae4, 0xb9bcbe, 0x26292c, 0xeceae4, 0x7d2420, 0xf4f3ef, 0x54595d, 0xeceae4, 0x2f4a6b, 0xc9cbcc, 0x17191b, 0xf4f3ef];

// carro medido em cima da guia encosta do lado de fora dela
function foraDoCanteiro(c) { let [x, z, r] = c; for (const p of [...CANTEIROS, MEIO]) { let m = 9, w = null; p.forEach((a, i) => { const b = p[(i + 1) % p.length], u = b[0] - a[0], v = b[1] - a[1], L = u * u + v * v || 1, t = Math.max(0, Math.min(1, ((x - a[0]) * u + (z - a[1]) * v) / L)), d = Math.hypot(x - a[0] - u * t, z - a[1] - v * t); if (d < m) { m = d; w = [a[0] + u * t, a[1] + v * t, v / Math.sqrt(L), -u / Math.sqrt(L), Math.atan2(v, u)]; } }); if (!w) continue; const pr = Math.abs(Math.sin(r - w[4])) * 2.15 + Math.abs(Math.cos(r - w[4])) * 0.95 + 0.12, s = giroDe(p) ? 1 : -1; if (noPoligono(x, z, p) || m < pr) { x = w[0] + w[2] * s * pr; z = w[1] + w[3] * s * pr; } } return [x, z, r, ...c.slice(3)]; }
export function criarEstacionamento({ nivel = 0 } = {}) {
  const g = new THREE.Group(), pec = [], tij = [], gra = [], gui = [], pis = [], tin = [], ter = [], blo = [], placas = [], caixas = [], obst = [], gente = [], H = 0.13, CG = 0xc4bcae;
  // canteiros: gramado com terra no pé das árvores e guia clara
  for (const [p, cor] of [[ILHA1, 0xc0ffff], [ILHA2, 0xb0ffff], [E.BICO, 0xe4ffff], [PASSEIO, 0xcaffff], [MEIO, 0x90ffff]]) { gra.push(pisoDe(p, H, cor)); gui.push(guia(divide(p, 3), H + 0.02, CG)); }
  for (const [x, z, r] of PLANTADAS) { const c = [...CANTEIROS, MEIO].find((p) => noPoligono(x, z, p)); if (!c) continue; const R = Math.min(1.5, 0.5 + r * 0.22), P = Array.from({ length: 10 }, (_, i) => { const a = i * PI / 5, k = R * (0.8 + 0.35 * Math.abs(Math.sin(i * 2.3 + x))); return [x + Math.cos(a) * k, z + Math.sin(a) * k]; }); if (P.every(([a, b]) => noPoligono(a, b, c))) ter.push(pisoDe(P, H + 0.006, 0x7d6a5c)); }
  pis.push(fita(BEIRA.slice(cal0 + 1, cal1), 1.7, H + 0.008, 0x958c82).translate(0.95, 0, 0)); // passeio de concreto ao lado da ciclovia
  gui.push(guia(divide([...norte, ...leste], 3, false), 0.12, 0xdcd8cf, 0.18, false), guia(divide(sul, 3, false), 0.12, (i) => (i % 3 ? 0xb3a48d : 0xe6e3da), 0.18, false), guia(divide(GUIA_E, 2, false), 0.12, (i) => (i % 3 ? 0xb3a48d : 0xe6e3da), 0.18, false));
  blo.push(pisoDe(CALCADA_E, 0.055, 0xa1836f), pisoDe(E.PASSEIO_S, 0.04, 0xa1836f), pisoDe(FRENTE, 0.07, 0xa1836f)); pis.push(fita(paralela(E.OESTE, -2.4), 4.6, 0.05, 0x8f8a84));
  // ciclovia vermelha entre duas linhas brancas, faixas de pedestre e tracejados
  tin.push(fita(CIC, 2.2, 0.02, 0x8c5348)); for (const s of [-1, 1]) tin.push(fita(paralela(CIC, s * 1.25), 0.2, 0.024, 0xe9e6de));
  const zebra = ([a, b, c, d], n) => { for (let i = 0; i < n; i++) { const k0 = (i + 0.24) / n, k1 = (i + 0.76) / n, l = (p, q, k) => [p[0] + (q[0] - p[0]) * k, 0.022, p[1] + (q[1] - p[1]) * k]; tin.push(quads([[l(b, c, k0), l(b, c, k1), l(a, d, k1), l(a, d, k0)]], 0xe6e3da)); } }; zebra(E.FAIXA_N, 21);
  zebra(E.FAIXA_S, 19); zebra([E.FAIXA_NN[0], E.FAIXA_NN[1], E.FAIXA_NN[2], E.FAIXA_NN[3]], 7);
  for (const p of E.TRACOS) tin.push(fita(p, 0.13, 0.02, 0xa9a59c)); for (const p of E.TRACOS_AV) tin.push(fita(p, 0.16, 0.02, 0xe0ddd4)); for (let i = 0; i < 8; i++) { const a = LANCHE.em(-12 + i * 2.7, 5), b = LANCHE.em(-10.6 + i * 2.7, 8.6); tin.push(fita([a, b], 0.12, 0.02, 0x9c8a4e)); } // vagas amarelas gastas ao lado da lanchonete
  // ilha da lanchonete: piso verde gasto na ponta, concreto no resto, guia amarela e branca
  { const DENTRO = [...arco(-21.4, 3.05, PI / 2, 1.5 * PI), ...arco(5.6, 3.95, -PI / 2, PI / 2)], corta = (k) => DENTRO.filter(([x, z]) => k(LANCHE.local(x, z)[0])), A = [...corta((u) => u < -14), LANCHE.em(-14.1, -3.32), LANCHE.em(-14.1, 3.32)], B = [LANCHE.em(-14.1, 3.32), LANCHE.em(-14.1, -3.32), ...corta((u) => u > -14)]; pis.push(pisoDe(A, 0.15, 0x6f9b7d), pisoDe(B, 0.15, 0x938b81)); gui.push(guia(divide(ILHA_L, 1.5), 0.17, (i) => (i % 2 ? 0xc29a3c : 0xeae7de))); }
  lanchonete(tij, pec, caixas); trailer(pec, caixas, placas); barraca(pec, caixas, placas);
  // cercas de mourão de concreto com mureta; o portão do estacionamento fica aberto
  const seg = (p) => p.slice(1).map((b, i) => [p[i], b]), folhas = [[[-698.6, -74.4], [-698.2, -77]], [[-693.6, -72.3], [-694.6, -74.8]]], T = [...seg(CERCA_E), ...CERCA_P.flatMap(seg), ...seg(CERCA_S), ...folhas], al = alambrado(T); caixas.push(...al.caixas); g.add(al.g);
  for (const [a, b] of [...seg(CERCA_E), ...CERCA_P.flatMap(seg)]) { const L = Math.hypot(b[0] - a[0], b[1] - a[1]); pec.push(caixa(L, 0.26, 0.16, [0, 0.13, 0], 0xa9a193).applyMatrix4(quadro((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, Math.atan2(b[1] - a[1], b[0] - a[0])).matriz(0, 0))); }
  // caçamba de lixo, lixeiras coloridas, cone, bancos de concreto e postes
  { const q = quadro(-702.4, -72.9, 0.05), m = q.matriz(0, 0); pec.push(...[caixa(1.7, 0.95, 1, [0, 0.72, 0], 0x23272b), caixa(1.85, 0.1, 1.15, [0, 1.22, 0], 0x1a1d20), caixa(0.4, 0.3, 0.02, [0, 0.8, 0.51], 0xdfe6dc)].map((k) => k.applyMatrix4(m))); caixas.push(caixaDe(q, 0, 0, 1.9, 1.2)); }
  [0x2358a8, 0xb3232c, 0x2a7a3f, 0xe0b322].forEach((c, i) => { const x = -693.4 - i * 0.12, z = -30.6 + i * 0.62; pec.push(caixa(0.5, 0.95, 0.5, [x, 0.52, z], c), caixa(0.54, 0.07, 0.54, [x, 1.02, z], c)); obst.push([x, z, 0.5]); });
  pec.push(pinta(new THREE.ConeGeometry(0.17, 0.62, 12).translate(-691.2, 0.36, -72.4), 0xe0602c), caixa(0.42, 0.05, 0.42, [-691.2, 0.03, -72.4], 0xc9502a), pinta(new THREE.CylinderGeometry(0.105, 0.125, 0.1, 12).translate(-691.2, 0.42, -72.4), 0xf2efe8)); obst.push([-691.2, -72.4, 0.4]);
  for (const [x, z, a] of [[-684.4, -56.2, 1.78], [-685, -53.2, 1.78]]) { const q = quadro(x, z, a), m = q.matriz(0, 0); pec.push(...[caixa(2.1, 0.1, 0.45, [0, 0.45, 0], 0xb9b0a0), caixa(0.2, 0.42, 0.4, [-0.75, 0.21, 0], 0xa89f90), caixa(0.2, 0.42, 0.4, [0.75, 0.21, 0], 0xa89f90)].map((k) => k.applyMatrix4(m))); caixas.push(caixaDe(q, 0, 0, 2.1, 0.45)); }
  const POSTES = [...E.POSTES.slice(0, 1), [-689.3, -58.6], [-744.5, -71.5], [-752.8, -46.8], ...[0.3, 0.7].map((k) => { const p = ILHA2[Math.round(E.ILHA2_O.length * k)], q = E.ILHA2_L[perto(E.ILHA2_L, p)]; return [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2 + 3]; })]; g.add(repete([barra(V(0, 0, 0), V(0, 7.6, 0), 0.13, 0xa9a49a, 0.09, 8), barra(V(0, 7.4, 0), V(1.7, 8, 0), 0.04, 0x8f9493, 0.04, 5), caixa(0.6, 0.1, 0.24, [1.9, 8, 0], 0xc9cbc8)], matPecas, POSTES.map(([x, z], i) => quadro(x, z, i * 1.3).matriz(0, 0)))); POSTES.forEach(([x, z]) => obst.push([x, z, 0.45]));
  // mesas de plástico: verdes do trailer, brancas da barraca
  g.add(repete(conjunto(), matPecas, MESAS.map(([x, z, a]) => quadro(x, z, a).matriz(0, 0, 0, 0.05)), MESAS.map((o) => o[3]))); MESAS.forEach(([x, z, a], i) => { obst.push([x, z, 1.25]); for (let k = 0; k < 4; k++) if ((i * 3 + k * 2) % 5 < 2) { const t = -a + k * PI / 2; gente.push([x + Math.sin(t) * 0.82, z + Math.cos(t) * 0.82, -t, 'sit_chair_idle_relaxed_01', false]); } });
  gente.push([...TRAILER.em(-0.6, 2.1), -TRAILER.ang + PI / 2 + PI / 2, 'idle_neutral_01', false], [...LANCHE.em(-17.5, 1.4), 1.2, 'cell_phone_textmessage', false], [-701, -97, 2.2, 'wave_01', false]);
  const fila = [0, 1, 2, 3.2, 4.2, 5.2].map((k) => { const i = perto(E.ILHA1_L, [0, -82 - k * 3.1]), z = -84 - k * 3.1, j = E.ILHA1_L.findIndex((q, n) => n && E.ILHA1_L[n - 1][1] <= z && q[1] >= z), a = E.ILHA1_L[j - 1] || E.ILHA1_L[i], b = E.ILHA1_L[j] || a, t = (z - a[1]) / (b[1] - a[1] || 1); return [a[0] + (b[0] - a[0]) * t + 2.9, z, PI + 0.12]; }), CAR = [...E.CARROS.filter(([x, z]) => Math.hypot(x - TRAILER.x, z - TRAILER.z) > 4), ...fila, ...E.CARROS_AV, [...LANCHE.em(-1, 6.8), LANCHE.ang - 0.5], [-738.6, -57.4, 0.2]].filter(([x, z]) => !noPoligono(x, z, ILHA_L)).map(foraDoCanteiro).filter((c, i, L) => !L.slice(0, i).some((d) => { const u = Math.cos(d[2]), v = Math.sin(d[2]), a = c[0] - d[0], b = c[1] - d[1], k = Math.abs(Math.sin(c[2] - d[2])); return Math.abs(a * u + b * v) < 4.3 - k * 1.1 && Math.abs(b * u - a * v) < 2 + k * 1.1; })), usa = nivel > 1 ? CAR.filter((_, i) => i % 2 === 0) : CAR, cs = carros(usa.map((c, i) => [...c.slice(0, 3), CORES[i % CORES.length]])); g.add(cs.g); caixas.push(...cs.caixas);
  const chao = (L, mat) => { const m = malha(L, mat); m.castShadow = false; g.add(m); }; chao(gra, matGrama()); chao(gui, matPecas); chao(pis, matPiso()); chao(tin, matTinta()); chao(ter, matTerra()); chao(blo, matBloquete()); g.add(malha(pec), malha(tij, matTijolo()), letreiros(placas));
  const ALTOS = [...CANTEIROS, ILHA_L].map((p) => [p, Math.min(...p.map((q) => q[0])), Math.max(...p.map((q) => q[0])), Math.min(...p.map((q) => q[1])), Math.max(...p.map((q) => q[1])), p === ILHA_L ? 0.15 : H]);
  const piso = (x, z) => { if (x < -835 || x > -680 || z < -276 || z > -28) return null; for (const [p, a, b, c, d, h] of ALTOS) if (x > a && x < b && z > c && z < d && noPoligono(x, z, p)) return h; return null; };
  return { g, caixas, obst, gente, polis: [LOTE, AVENIDA, MEIO, E.PASSEIO_S, CALCADA_E, FRENTE], arvores: PLANTADAS, piso, semSebe: [[[-836, -236], [-822, -226], [-775, -170], [-742, -100], [-742, -52], [-738, -22], [-765, -20], [-765, -90], [-800, -200], [-845, -225]]], carros: usa };
}
