import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
// Chão, água, trilho, caminhos e árvores do Parque Portugal, a partir de public/taquaral/parque.json (OpenStreetMap, ODbL).
// Metros, no mesmo zero da Corrida de Campinas: x para leste, z para o sul.
import * as THREE from 'three';
import { Water } from 'three/addons/objects/Water.js';
import { pilha } from '../src/chaoFoto.js';
import { V, caixa, barra, juntar, pinta } from './pecas.js';
import { daPista } from './skatista.js';
import { FURO } from './piscinas.js';
import { barrancoDoGinasio, FURO as FURO_GIN } from './ginasio.js';
import { onda, perfil, mapaDaBeira, GLSL as GLSL_BEIRA } from './beira.js';

export const NIVEL_AGUA = -0.75;
// ponto dentro do contorno. Contorno grande (lagoa, divisa) guarda a caixa e os lados separados por faixa de z: a conta olha só os lados daquela faixa
const FAIXAS = new WeakMap(), FX = 6;
function faixasDe(p) { let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; for (const [a, b] of p) { x0 = Math.min(x0, a); x1 = Math.max(x1, a); z0 = Math.min(z0, b); z1 = Math.max(z1, b); } const F = Array.from({ length: Math.floor((z1 - z0) / FX) + 1 }, () => []); for (let i = 0, j = p.length - 1; i < p.length; j = i++) { const a = p[i][1], b = p[j][1]; for (let k = Math.floor((Math.min(a, b) - z0) / FX), n = Math.floor((Math.max(a, b) - z0) / FX); k <= n; k++) F[k].push(p[i][0], a, p[j][0], b); } const o = { n: p.length, x0, x1, z0, z1, F }; FAIXAS.set(p, o); return o; }
export function noPoligono(x, z, p) {
  if (p.length < 12) { let d = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) { const a = p[i], b = p[j]; if ((a[1] > z) !== (b[1] > z) && x < (b[0] - a[0]) * (z - a[1]) / (b[1] - a[1]) + a[0]) d = !d; } return d; }
  let o = FAIXAS.get(p); if (!o || o.n !== p.length) o = faixasDe(p); if (!(x >= o.x0 && x <= o.x1 && z >= o.z0 && z <= o.z1)) return false;
  const L = o.F[Math.floor((z - o.z0) / FX)]; let d = false; for (let i = 0; i < L.length; i += 4) if ((L[i + 1] > z) !== (L[i + 3] > z) && x < (L[i + 2] - L[i]) * (z - L[i + 1]) / (L[i + 3] - L[i + 1]) + L[i]) d = !d; return d;
}
const distSeg = (x, z, [a, b], [c, d]) => { const u = c - a, v = d - b, t = Math.max(0, Math.min(1, ((x - a) * u + (z - b) * v) / (u * u + v * v || 1))); return Math.hypot(x - a - u * t, z - b - v * t); };
const acaso = (x, z) => { const v = Math.sin(x * 12.9898 + z * 78.233) * 43758.5453; return v - Math.floor(v); };

// margem medida na planta entre o deque da tirolesa e o píer (no mapa aberto ela fica ~6 m para dentro da lagoa)
const MARGEM = [[285.4, -209.5], [297, -228.8], [304.6, -241.3], [313.3, -248.2], [320.3, -253.9], [327.3, -261], [339, -267.5], [355.2, -273.6], [359.8, -275.6], [413.2, -284.8]];
// o gramado sobe devagar debaixo da arquibancada da Concha e desce por trás dela
// CONCHA: meio da boca e direção da frente; PLATEIA: centro das fileiras em leque e o meio do leque (do norte para oeste)
export const CONCHA = { x: -29.5, z: -91.8, ang: Math.PI + 0.122 }, PLATEIA = { x: -28.76, z: -77.22, meio: 0.188 };
// a rampa é leve nos dois primeiros lances e mais forte no terceiro
export const alturaArquibancada = (r) => 0.08 * Math.max(0, Math.min(r, 54) - 32.6) + 0.15 * Math.max(0, Math.min(r, 61.4) - 54);
const suave = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
// barranco com árvores ao lado da pista de skate (oeste), de onde o público assiste
function barranco(x, z) { const [u, v] = daPista(x, z); if (u > -1.5 || u < -15.5 || v < -3 || v > 45) return 0; return 2 * suave(1.5, 8.5, -u) * (1 - suave(11, 15.5, -u)) * suave(-3, 5, v) * (1 - suave(36, 45, v)); }
export function morro(x, z) { const b = barranco(x, z) || barrancoDoGinasio(x, z); if (b) return b; const dx = x - PLATEIA.x, dz = z - PLATEIA.z, r = Math.hypot(dx, dz); if (r < 32.6 || r > 79) return 0; const a = Math.abs(Math.atan2(-dx, -dz) - PLATEIA.meio); return alturaArquibancada(r) * (1 - suave(66.6, 79, r)) * (1 - suave(0.64, 0.92, a)); }

// pista infantil de 100 m ao lado da reta do antigo kartódromo: 4 raias, medida na vista de cima e num vídeo de drone
export const INFANTIL = { a: [-938.6, 261], b: [-995.6, 343.2], larg: 4.3, raias: 4 };

export function lerParque(D) {
  D.linha = D.linha.filter((o) => !(o.t.highway === 'cycleway' && o.p.every(([x, z]) => x > -986 && x < -822 && z > 188 && z < 374))); // ciclovia de dentro do kartódromo: a pista é desenhada em kart.js
  { const o = D.linha.find((q) => q.t.highway === 'cycleway' && Math.hypot(q.p[1][0] + 945.07, q.p[1][1] - 273.82) < 0.1); if (o) o.p = [INFANTIL.b, ...o.p.slice(3)]; } // o começo dela é a pista infantil, desenhada em pista-lazer.js
  { const L = D.area.find((o) => o.t.natural === 'water' && o.p.length > 60), i = L.p.findIndex(([x, z]) => x === 301.04 && z === -223.94); if (i > 0) { const q = L.p, n = q.length, fim = q.findIndex(([x, z]) => x === 419.52 && z === -282.12); L.p = [...MARGEM, ...Array.from({ length: (i - fim + n) % n }, (_, k) => q[(fim + k) % n])]; } }
  const aguas = D.area.filter((o) => o.t.natural === 'water').map((o) => { const xs = o.p.map((p) => p[0]), zs = o.p.map((p) => p[1]); return { p: o.p, tanque: o.t.water === 'reservoir', cx: [Math.min(...xs) - 9, Math.max(...xs) + 9, Math.min(...zs) - 9, Math.max(...zs) + 9] }; });
  // distância até a margem: positiva na terra, negativa dentro d'água (só vale até ~8 m da margem); os trechos ficam em quadras de 9 m para a conta ser rápida
  const cel = new Map(), chave = (i, j) => i * 4096 + j; aguas.forEach(({ p }) => p.forEach((a, i) => { const b = p[(i + 1) % p.length], L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.ceil(L / 4) + 1, ja = new Set(); for (let k = 0; k <= n; k++) { const I = Math.floor((a[0] + (b[0] - a[0]) * k / n) / 9), J = Math.floor((a[1] + (b[1] - a[1]) * k / n) / 9), q = chave(I, J); if (ja.has(q)) continue; ja.add(q); for (let u = -1; u <= 1; u++) for (let v = -1; v <= 1; v++) { const c = chave(I + u, J + v); if (!cel.has(c)) cel.set(c, new Set()); cel.get(c).add(`${i}|${aguas.findIndex((o) => o.p === p)}`); } } }));
  for (const [k, v] of cel) cel.set(k, [...v].map((t) => { const [i, w] = t.split('|').map(Number), p = aguas[w].p; return [p[i], p[(i + 1) % p.length]]; }));
  const margem = (x, z) => { let d = 9; for (const [a, b] of cel.get(chave(Math.floor(x / 9), Math.floor(z / 9))) || []) d = Math.min(d, distSeg(x, z, a, b)); for (const { p, cx } of aguas) if (x > cx[0] && x < cx[1] && z > cx[2] && z < cx[3] && noPoligono(x, z, p)) return -d; return d; };
  const deques = D.area.filter((o) => o.t.highway === 'pedestrian').map((o) => o.p);
  // margem com entradas e pontas; reta onde encosta em deque, píer ou tanque
  const reto = (x, z) => { let d = Math.hypot(x - 386, z + 278) - 24; for (const p of deques) if (d > 0) { if (Math.abs(x - p[0][0]) > 120 || Math.abs(z - p[0][1]) > 120) continue; if (noPoligono(x, z, p)) return 0; for (let i = 0; i < p.length; i++) d = Math.min(d, distSeg(x, z, p[i], p[(i + 1) % p.length])); } for (const { tanque, cx } of aguas) if (tanque && x > cx[0] && x < cx[1] && z > cx[2] && z < cx[3]) return 0; return suave(1, 6, d); };
  const beira = (x, z) => { const m = margem(x, z); return Math.abs(m) > 5 ? m : m + onda(x, z) * reto(x, z); };
  const altura = (x, z) => { const d = beira(x, z); return d >= 2.6 ? morro(x, z) : perfil(d); };
  return { D, aguas, margem, beira, altura, deques, mapa: mapaDaBeira(aguas, beira) };
}

// fotos de superfície (Poly Haven, CC0; scripts/taquaral/texturas.py): uma camada por material
export const CAM = { grama: 0, folhas: 1, mato: 2, bloquete: 3, asfalto: 4, tabua: 5, casca: 6, concreto: 7, terra: 8, telha: 9 };
const MEDIA = [[0.1197, 0.203, 0.0426], [0.069, 0.0436, 0.0157], [0.1391, 0.0981, 0.034], [0.1089, 0.0799, 0.053], [0.0613, 0.0382, 0.025], [0.0799, 0.0551, 0.0404], [0.1278, 0.104, 0.0609], [0.2716, 0.2414, 0.1634], [0.228, 0.0972, 0.0382], [0.3156, 0.0847, 0.023]];
const luz = (i) => (MEDIA[i][0] * 0.3 + MEDIA[i][1] * 0.6 + MEDIA[i][2] * 0.1).toFixed(4), v3 = (i) => `vec3(${MEDIA[i].join(',')})`;
export let fotos = null;
export async function carregarFotos(nivel = 0) { const L = nivel >= 2 ? 512 : 1024; const [cor, rel] = await Promise.all([pilha('/taquaral/chao.webp', 10, L, true, nivel ? 4 : 8), pilha('/taquaral/chao-r.webp', 10, 512, false, nivel ? 2 : 4)]); fotos = { uCor: { value: cor }, uRel: { value: rel } }; }
// veste um material com uma camada, projetada pelos três eixos do objeto (metros por repetição); a cor de vértice/instância vira tinta
export function vestir(m, cam, metros, { forca = 0.75, relevo = 1, giro = false, folha = false } = {}) {
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, fotos);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vO, vON;').replace('#include <begin_vertex>', `#include <begin_vertex>
      vO = position; vON = normal;
      #ifdef USE_INSTANCING
        vO *= vec3(length(instanceMatrix[0].xyz), length(instanceMatrix[1].xyz), length(instanceMatrix[2].xyz)); vO += instanceMatrix[3].xyz * 0.37;
      #endif`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
      precision highp sampler2DArray; uniform sampler2DArray uCor, uRel; varying vec3 vO, vON; vec3 tR; vec3 tT, tB;`)
      .replace('#include <color_fragment>', `#include <color_fragment>
      { vec3 a = abs(vON); vec2 q; if (a.y > a.x && a.y > a.z) { q = ${giro ? 'vO.zx' : 'vO.xz'}; } else if (a.x > a.z) { q = vO.zy; } else { q = vO.xy; } q /= ${metros.toFixed(2)};
        vec3 c = texture(uCor, vec3(q, ${cam}.0)).rgb; tR = texture(uRel, vec3(q, ${cam}.0)).rgb; ${folha ? 'if (vColor.g > vColor.r) { tR = vec3(0.5, 0.5, 1.0); vec3 fo = texture(uCor, vec3(q * 0.55, 0.0)).rgb; diffuseColor.rgb = fo * vec3(0.42, 0.55, 0.40) * smoothstep(0.02, 0.45, fo.g * 2.2); } else { diffuseColor.rgb = vec3(0.25, 0.20, 0.145) * diffuse * mix(vec3(1.0), c / '+luz(cam)+', 0.9); }' : ''} ${folha ? '//' : ''}diffuseColor.rgb *= mix(vec3(1.0), c / ${luz(cam)}, ${forca.toFixed(2)});
      }`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = clamp(tR.b * roughness * 1.05, 0.1, 1.0);')
      .replace('#include <normal_fragment_maps>', `{ vec3 u = normalize(dFdx(vViewPosition) + 1e-6), w = normalize(cross(normal, u)); vec2 n2 = (tR.xy * 2.0 - 1.0) * ${relevo.toFixed(2)}; normal = normalize(normal + (u * n2.x + w * n2.y) * 0.6); }`);
  };
  m.customProgramCacheKey = () => `veste${cam}|${metros}|${forca}|${relevo}|${giro}|${folha}`; return m;
}

const LARGURA = { cycleway: 3, path: 1.8, service: 6, steps: 2.4, pedestrian: 5, footway: 3.4 };
const larg = (t) => (t.highway === 'footway' && t.width === '10' ? 6.4 : LARGURA[t.highway] || 0);

// campos de futebol: no mapa aberto constam como areia, mas são grama com o miolo gasto (vista de cima); fio = desgaste em faixa, oval = terrão redondo
const CAMPOS = [[-781, 98, 'fio'], [-815, 164, 'fio'], [-790, 250, 'fio'], [-653, 206, 'fio'], [-729, 224, 'oval'], [-771, 157, 'society']];
// onde a terra aparece em cada campo, medido na vista de cima: 30 linhas no comprimento por 20 colunas na largura, 0 = grama, 9 = terra
const MASCARA = { '-781,98': '00000000000000000000|00000000230000000000|00000000780000000000|00000000580000000000|00000000470000000000|00000000420000000000|00000000344100000000|00000000694000000000|00000023993000000000|00000189998100001000|00000499999410015100|00000599999720013000|00000399999930000000|00003589999510000000|00000439995322000000|00000039994454100000|00010059994285000000|00000079940024000000|00000299712100000000|00001799832100000000|00001999921000000000|00002899920000000000|00000259950000000000|00000018940000000000|00000028973000000000|00000179996100000000|00000059985100000000|00000018940000000000|00000008930000000000|00000004600000000000', '-815,164': '00000000001300000000|00000000017940000000|00000000028820000000|00000000008400000000|00000000004300000000|00000000000000001100|00000000000000122300|00000000000000023200|00000000000000000342|00000000000000010283|00000000000000010063|00000000000000040011|00000000000000020000|00000000000000000000|00000000000000000000|00000000000000000000|00000000000000000000|00000000000000000000|00000000000000000000|00000000000000000000|00000000000000000000|00000000000000000000|00000000112200000000|00000001765872000000|00000000579991000000|00000000259950000000|00000000039800000000|00000000005800000000|00000000003600000000|00000000000000000000', '-790,250': '00000000000000000000|00000000160000000000|00000000740000000000|00000000330000000000|00000002888241500000|00000001994076100000|00000001996588000000|00000002898998000000|70000000299934110000|50000203048979300000|00000032108999310000|00000000019999200000|00000000037448000000|00000000011001000000|00000000000000000000|00000000000000000000|00001000000000000000|00004710300000000000|00003976900000000000|00000587530011000000|00000056794137000000|00000010899417210000|00000000899811300000|00000004999520320000|00000001999000000000|00000010799400000000|02000000697500000000|00000013794100000000|00000014891000000000|00000000351000000000', '-653,206': '00000000000000000000|00000000000000000000|00000000000000000000|00000001330000000000|00000000240000000000|00000000010000000000|00000000000000000000|00000000000000000000|00000000000000000000|00000000000000000000|00000000473100000000|00000000421000000000|01100014510000000000|14300014620000000000|33100002310000000000|11000000000000000000|00000000000000000000|00000000000000000000|00000000000000000000|00000000000000000000|00000000000000000000|00000000000000000000|00000000000000000000|00000000000000000000|00000000000000000000|00000000000000000000|00000000000000000000|00000000000000000000|00000000000000000000|00000000000000000000', '-729,224': '00000000120000000000|00000002894000000000|00000014999600000000|00000169999981000000|00000258999966100000|00000168999988700000|00002278899999900000|00013589999999930000|00043689999999975000|00245688799999999300|00455768999999999200|01466558999999999000|04676658899999999100|04789767999999999200|03699878999999999600|02369879999899999700|00348999999999999710|00027889999999999810|00026777999999999800|00104627999999999500|00133456999999997000|00254546999999996000|00024467899999640000|00003466899994000000|00000127799991000000|00000017899960000000|00000003899920000000|00000000799400000000|00000000198000000000|00000000054000000000' };
const campoDe = ({ p }, q = 2) => { const x = p.reduce((s, q) => s + q[0], 0) / p.length, z = p.reduce((s, q) => s + q[1], 0) / p.length; const f = CAMPOS.find(([a, b]) => Math.hypot(a - x, b - z) < 4); return f && (q === 2 ? f[2] : MASCARA[f[0] + ',' + f[1]]); };
const MANCHAS = {};
function gasto(c, p, tipo, masc) {
  const m = (i, j) => [(p[i][0] + p[j][0]) / 2, (p[i][1] + p[j][1]) / 2]; let a = m(0, 1), b = m(2, 3), d = m(1, 2), e = m(3, 0); const D = (u, v) => Math.hypot(u[0] - v[0], u[1] - v[1]); if (D(a, b) < D(d, e)) [a, b, d, e] = [d, e, a, b];
  const L = D(a, b), W = D(d, e), ux = (b[0] - a[0]) / L, uz = (b[1] - a[1]) / L, cx = (a[0] + b[0]) / 2, cz = (a[1] + b[1]) / 2, em = (u, v) => [cx + ux * u - uz * v, cz + uz * u + ux * v];
  if (tipo !== 'seco') { // terra dos campos: manchas de contorno quebrado, cheias no meio e comidas pela grama na beirada (como na vista de cima)
    const S = MANCHAS[tipo + L.toFixed(1)] ??= (() => { const c1 = new Path2D(), c2 = new Path2D(), c3 = new Path2D(), h = 0.5, Q = masc.split('|'), val = (i, j) => (i < 0 || j < 0 || i > 29 || j > 19 ? 0 : +Q[i][j] / 9), mas = (u, v) => { const s = (u / L + 0.5) * 30 - 0.5, t = (v / W + 0.5) * 20 - 0.5, i = Math.floor(s), j = Math.floor(t), e = s - i, f = t - j; return (val(i, j) * (1 - e) + val(i + 1, j) * e) * (1 - f) + (val(i, j + 1) * (1 - e) + val(i + 1, j + 1) * e) * f; }, sal = (i, j) => acaso(i * 1.37 + L, j * 2.11 + W), liso = (u, v) => { const i = Math.floor(u), j = Math.floor(v), a = u - i, b = v - j, x = a * a * (3 - 2 * a), y = b * b * (3 - 2 * b); return (sal(i, j) * (1 - x) + sal(i + 1, j) * x) * (1 - y) + (sal(i, j + 1) * (1 - x) + sal(i + 1, j + 1) * x) * y; }, n = (u, v) => liso(u, v) * 0.55 + liso(u * 2.3 + 9, v * 2.3) * 0.28 + liso(u * 5.1, v * 5.1 + 4) * 0.17;
      for (let u = -L * 0.5; u < L * 0.5; u += h) for (let v = -W * 0.5; v < W * 0.5; v += h) { const f = mas(u, v); if (f < 0.03) continue; const k = n(u / 7, v / 7), fino = liso(u * 0.9, v * 0.9), p = acaso(u * 3.1, v * 1.7), s = acaso(v * 2.3, u * 1.1); if (f * 1.25 + (k - 0.5) * 0.5 + (fino - 0.5) * 0.75 < 0.42 + (p - 0.5) * (f > 0.12 && f < 0.88 ? 1.15 : 0.3)) continue; const [x, z] = em(u + (p - 0.5) * h, v + (s - 0.5) * h), r = h * (0.5 + s * 0.42), C = f < 0.75 && p > 0.6 ? c3 : k > 0.5 ? c1 : c2; C.moveTo(x + r, z); C.arc(x, z, r, 0, 6.29); } return [c1, c2, c3]; })();
    const T = tipo === 'oval' ? ['rgba(182,142,110,.86)', 'rgba(172,130,99,.86)', 'rgba(158,134,92,.66)'] : ['rgba(214,170,124,.86)', 'rgba(203,157,110,.84)', 'rgba(170,146,92,.6)']; S.forEach((p, i) => { c.fillStyle = T[i]; c.fill(p); }); return; }
  for (let i = 0; i < 420; i++) { const q = acaso(i, L), r = acaso(L, i), s = acaso(i, W * 3), ang = q * 6.283, k = Math.sqrt(r); let u, v; if (tipo !== 'fio') { const [e, f] = tipo === 'seco' ? [0.5, 0.48] : [0.44, 0.36]; u = Math.cos(ang) * k * L * e; v = Math.sin(ang) * k * W * f; } else { u = (q - 0.5) * L * 0.9; v = (r - 0.5) * (r + s - 1) * W * 0.62; } const [x, z] = em(u, v), g = 0.35 + s * s * (tipo === 'oval' ? 2.6 : 1.9), op = (0.16 + s * 0.24) * (tipo === 'seco' ? 0.62 : 1);
    c.fillStyle = `rgba(${tipo === 'seco' ? (i % 4 ? '186,180,98' : '200,170,112') : tipo === 'oval' ? '196,138,96' : '214,170,118'},${op})`; c.beginPath(); c.ellipse(x, z, g * 1.5, g, ang, 0, 7); c.fill(); }
}

// terra batida ao longo de uma linha, com a beirada comida pela grama
function batido(c, p, w) {
  for (let i = 0; i + 1 < Math.max(2, p.length); i++) { const a = p[i], b = p[i + 1] || a, L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(6, Math.ceil(L * 7 + w * 3)); for (let k = 0; k < n; k++) { const t = k / n, s = acaso(a[0] + k, a[1]), q = acaso(k, a[0] * 1.7), o = (s - 0.5) * w * (0.75 + 0.5 * q), e = (acaso(k * 1.3, b[1]) - 0.5) * w * 0.8, x = a[0] + (b[0] - a[0]) * t, z = a[1] + (b[1] - a[1]) * t, g = w * (0.1 + 0.16 * q) * (1.25 - Math.abs(o) / w); c.fillStyle = `rgba(${q > 0.5 ? '192,134,98' : '178,120,86'},${0.42 + s * 0.3})`; c.beginPath(); c.ellipse(x + o, z + e, g * 1.25, g, s * 6.28, 0, 7); c.fill(); } }
}

// pintura do chão vista de cima: cor na primeira imagem; na segunda, o tipo (R = piso de bloquete, G = asfalto, B = terra e folhas)
function pintarChao(P, N, x0, z0, lado, cv) {
  const k = N / lado, [c, t] = cv.map((o) => o.getContext('2d', { willReadFrequently: false })), D = P.D, dentro = (p) => p.some(([x, z]) => x > x0 - 60 && x < x0 + lado + 60 && z > z0 - 60 && z < z0 + lado + 60) || noPoligono(x0 + lado / 2, z0 + lado / 2, p);
  for (const g of [c, t]) { g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, N, N); g.fillStyle = g === c ? '#7d9a48' : '#000'; g.fillRect(0, 0, N, N); g.setTransform(k, 0, 0, k, -x0 * k, -z0 * k); g.lineJoin = g.lineCap = 'round'; }
  const area = (p, cor, tipo) => { for (const [g, f] of [[c, cor], [t, tipo]]) if (f) { g.fillStyle = f; g.beginPath(); p.forEach((q, i) => (i ? g.lineTo(...q) : g.moveTo(...q))); g.closePath(); g.fill(); } };
  const linha = (p, w, cor, tipo) => { for (const [g, f] of [[c, cor], [t, tipo]]) if (f) { g.strokeStyle = f; g.lineWidth = w; g.beginPath(); p.forEach((q, i) => (i ? g.lineTo(...q) : g.moveTo(...q))); g.stroke(); } };
  // terra e folhas debaixo das copas
  t.globalCompositeOperation = 'lighter'; for (const [x, z, r] of D.arvores) { if (x < x0 - 8 || x > x0 + lado + 8 || z < z0 - 8 || z > z0 + lado + 8) continue; const g = t.createRadialGradient(x, z, 0.4, x, z, r * 1.05); g.addColorStop(0, 'rgba(0,0,150,1)'); g.addColorStop(0.55, 'rgba(0,0,90,1)'); g.addColorStop(1, 'rgba(0,0,0,0)'); t.fillStyle = g; t.beginPath(); t.arc(x, z, r * 1.05, 0, 7); t.fill(); } t.globalCompositeOperation = 'source-over';
  const CA = { asphalt: ['#6f6a68', '#0f0'] }, PISO = ['#c39a80', '#f00'];
  for (const [lg, p] of P.ruas || []) if (dentro(p)) { linha(p, lg + 3.6, '#b9b0a4', '#f0f'); } for (const [lg, p] of P.ruas || []) if (dentro(p)) linha(p, lg, ...CA.asphalt);
  for (const o of D.area) if (dentro(o.p)) { const q = o.t; if (q.name === 'Pista de aeromodelismo') continue; const f = q.leisure === 'pitch' && campoDe(o); if (f === 'society') area(o.p, '#4c8f88', '#0f0'); else if (f) gasto(c, o.p, f, campoDe(o, 0)); else if (q.leisure === 'pitch') area(o.p, q.sport?.includes('beach') || q.surface === 'sand' ? '#d9b98c' : q.surface === 'grass' ? '#7f9f4a' : '#b5604a', q.surface === 'grass' ? '#000' : '#00f'); else if (q.leisure === 'playground') area(o.p, '#d8b48c', '#00f'); else if (q.amenity === 'parking') area(o.p, q.cinza ? '#8f9193' : CA.asphalt[0], CA.asphalt[1]); else if (q.leisure === 'track') area(o.p, ...CA.asphalt); }
  for (const p of P.secos || []) if (dentro(p)) gasto(c, p, 'seco'); // grama seca do ParCão
  for (const [p, w] of P.batidos || []) if (dentro(p)) batido(c, p, w); // trilhas de terra
  const L = D.linha.filter((o) => larg(o.t) && dentro(o.p)); for (const o of L) linha(o.p, larg(o.t) + 0.36, '#a9a39a', '#f0f'); // guia
  for (const o of D.area) if (o.t.highway === 'pedestrian' && dentro(o.p)) area(o.p, ...PISO);
  for (const o of L) linha(o.p, larg(o.t), ...(!o.t.claro && ['cycleway', 'service'].includes(o.t.highway) || o.t.surface === 'asphalt' ? CA.asphalt : PISO));
  for (const o of D.linha) if (o.t.railway && dentro(o.p)) linha(o.p, 2.3, '#8d8074', '#00f'); // brita do trilho
  // onde as lâminas de grama não nascem (peças que ficam por cima do chão): marca fraca no vermelho, que não muda o piso
  if (P.semGrama) { const M = '#180000'; t.globalCompositeOperation = 'lighter'; for (const p of P.semGrama.areas) if (dentro(p)) area(p, null, M); for (const [p, w] of P.semGrama.linhas) if (dentro(p)) linha(p, w, null, M); t.globalCompositeOperation = 'source-over'; }
}

// piso gasto: malha de trincas (bordas de células sorteadas) e manchas; só de perto, porque de longe some mesmo
const GASTO = /* glsl */`
      vec2 h2(vec2 p) { return vec2(hs(p), hs(p + 71.7)); }
      float trinca(vec2 p) { vec2 n = floor(p), f = fract(p), mg = vec2(0.0), mr = vec2(0.0); float m = 8.0; for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) { vec2 g = vec2(i, j), r = g + h2(n + g) - f; float d = dot(r, r); if (d < m) { m = d; mr = r; mg = g; } } m = 8.0; for (int j = -2; j <= 2; j++) for (int i = -2; i <= 2; i++) { vec2 g = mg + vec2(i, j), r = g + h2(n + g) - f; if (dot(mr - r, mr - r) > 1e-4) m = min(m, dot(0.5 * (mr + r), normalize(r - mr))); } return m; }`;
export function criarChao(P, { nivel = 0 } = {}) {
  const RUAS = P.ruas || [];
  const grupo = new THREE.Group(), N = nivel >= 2 ? 1024 : 2048, LADO = 420, xs = P.D.limite.map((p) => p[0]), zs = P.D.limite.map((p) => p[1]), cx = (Math.min(...xs) + Math.max(...xs)) / 2, cz = (Math.min(...zs) + Math.max(...zs)) / 2, TODO = Math.max(Math.max(...xs) - Math.min(...xs), Math.max(...zs) - Math.min(...zs)) + 160;
  const telas = () => [0, 1].map(() => { const c = document.createElement('canvas'); c.width = c.height = N; return c; }), tex = (c, srgb) => { const t = new THREE.CanvasTexture(c); t.flipY = false; t.anisotropy = 8; if (srgb) t.colorSpace = THREE.SRGBColorSpace; return t; };
  const longe = telas(), perto = telas(), T = [tex(longe[0], true), tex(longe[1]), tex(perto[0], true), tex(perto[1])], uL = { value: V(cx - TODO / 2, cz - TODO / 2, TODO) }, uP = { value: V(1e9, 0, LADO) };
  pintarChao(P, N, uL.value.x, uL.value.y, TODO, longe);
  const m = new THREE.MeshStandardMaterial({ roughness: 0.96 }); m.defines = { NIVEL_CHAO: Math.min(2, nivel) };
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, { cL: { value: T[0] }, tL: { value: T[1] }, cP: { value: T[2] }, tP: { value: T[3] }, uL, uP }, P.mapa.uniforms, fotos);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vM;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvM = (modelMatrix * vec4(transformed, 1.0)).xyz;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', /* glsl */`#include <common>
      precision highp sampler2DArray; uniform sampler2DArray uCor, uRel; varying vec3 vM; uniform sampler2D cL, tL, cP, tP; uniform vec3 uL, uP; float gAsp; vec3 gRel; ${GLSL_BEIRA}
      float hs(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
      float ru(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(hs(i), hs(i + vec2(1, 0)), f.x), mix(hs(i + vec2(0, 1)), hs(i + vec2(1, 1)), f.x), f.y); }${GASTO}`)
      .replace('#include <map_fragment>', /* glsl */`${FURO}${FURO_GIN}{
        vec2 w = vM.xz, uf = (w - uP.xy) / uP.z, bf = min(uf, 1.0 - uf); float k = smoothstep(0.0, 0.04, min(bf.x, bf.y));
        // a beira do piso é um pouco irregular (grama invadindo)
        vec2 tr = (vec2(ru(w * 2.3), ru(w * 2.3 + 31.0)) - 0.5) * 0.22; vec2 ug = (w - uL.xy) / uL.z;
        vec3 base = mix(texture2D(cL, ug).rgb, texture2D(cP, uf + tr / uP.z).rgb, k); vec3 tipo = mix(texture2D(tL, ug).rgb, texture2D(tP, uf + tr / uP.z).rgb, k);
        float n1 = ru(w * 0.045) * 0.6 + ru(w * 0.13 + 7.0) * 0.4, n2 = ru(w * 0.7);
        float duro = smoothstep(0.35, 0.65, max(tipo.r, tipo.g)), terra = smoothstep(0.10, 0.62, tipo.b + (n2 - 0.5) * 0.3 + (n1 - 0.5) * 0.25) * (1.0 - duro), brita = tipo.g > tipo.r ? 1.0 : 0.0;
        // grama: a mesma foto em dois tamanhos, para o desenho não se repetir a olho; manchas mais secas
        vec2 g1 = w / 2.6, g2 = w.yx / 9.7 + 0.37; vec3 fg = texture(uCor, vec3(g1, 0.0)).rgb, fg2 = texture(uCor, vec3(g2, 0.0)).rgb; vec3 rg = texture(uRel, vec3(g1, 0.0)).rgb;
        vec3 grama = mix(fg, fg2, 0.4) * base / vec3(0.205, 0.323, 0.065) * mix(vec3(0.72, 0.86, 0.66), vec3(1.30, 1.12, 0.86), n1) * 0.92;
        vec2 f1 = w / 2.3; vec3 folhas = texture(uCor, vec3(f1, 1.0)).rgb * 1.55, rf = texture(uRel, vec3(f1, 1.0)).rgb; vec3 mato = texture(uCor, vec3(w.yx / 3.1, 2.0)).rgb * 0.95;
        float mm = smoothstep(0.42, 0.62, n2 * 0.55 + n1 * 0.5); folhas = mix(folhas, mato, mm);
        /* chão batido dos campos: onde a cor pintada é avermelhada e não é folha nem piso */ float bat = smoothstep(0.015, 0.16, base.r - base.g + (n2 - 0.5) * 0.09) * (1.0 - duro); vec3 fc = texture(uCor, vec3(w / 2.9, 7.0)).rgb / 0.2414; grama = mix(grama, base * vec3(0.94, 0.86, 0.78) * mix(vec3(1.0), fc, 0.55) * (0.82 + 0.3 * n1), bat);
        vec3 cor = mix(grama, folhas, terra); gRel = mix(rg, rf, terra);
        // piso: bloquete em espinha (peças de 20 cm), clareado para o tom rosado do parque; asfalto gasto na ciclovia
        vec2 b1 = w * mat2(0.94, -0.34, 0.34, 0.94) / 1.9; vec3 fb = texture(uCor, vec3(b1, 3.0)).rgb, rb = texture(uRel, vec3(b1, 3.0)).rgb; float man = texture(uCor, vec3(w / 13.0, 7.0)).g / 0.2414;
        vec3 piso = mix(fb / ${v3(3)}, fb / fb.g, 0.12) * base * (0.70 + 0.32 * n1) * man; vec3 fa = texture(uCor, vec3(w / 2.4, 4.0)).rgb / ${luz(4)}, ra = texture(uRel, vec3(w / 2.4, 4.0)).rgb;
        vec3 asf = mix(vec3(dot(fa, vec3(0.33))), fa, 0.35) * base * 0.62; 
        // gasto: limo no piso perto da grama e na sombra, manchas escuras, faixa mais clara onde se pisa, trincas no asfalto
        float guia = smoothstep(0.15, 0.7, tipo.b) * duro, limo = smoothstep(0.50, 0.78, n2 * 0.55 + ru(w * 2.6) * 0.45 + guia * 0.22) * (1.0 - brita); piso = mix(piso, piso * vec3(0.62, 0.74, 0.46), limo * (0.34 + 0.4 * guia)); float suja = smoothstep(0.66, 0.86, ru(w * 0.33 + 11.0) * 0.7 + ru(w * 1.4 + 5.0) * 0.3); piso *= 1.0 - 0.30 * suja; piso *= 1.0 + 0.16 * smoothstep(0.55, 0.8, ru(w * 0.21 + 40.0));
        asf *= 1.0 - 0.22 * suja; asf = mix(asf, asf * 1.28, smoothstep(0.60, 0.64, ru(floor(w / vec2(3.7, 2.3)) + 0.5)) * 0.35 * step(0.82, hs(floor(w / vec2(3.7, 2.3)))));
        #if NIVEL_CHAO < 2
        { float lj = length(vViewPosition); if (duro > 0.5 && brita > 0.5 && lj < 45.0) { vec2 wt = w + (vec2(ru(w * 1.9), ru(w * 1.9 + 9.0)) - 0.5) * 0.5; float larg = 0.0025 + 0.0075 * ru(w * 0.9 + 3.0), px = lj * 0.0016, t = trinca(wt / 1.25) * 1.25, onde = smoothstep(0.40, 0.62, ru(w * 0.17 + 20.0)); asf *= 1.0 - 0.72 * onde * (1.0 - smoothstep(larg, larg + px + 0.004, t)) * min(1.0, larg / px * 1.4) * (1.0 - smoothstep(22.0, 45.0, lj)); } }
        #endif
        cor = mix(cor, mix(piso, asf, brita), duro); gRel = mix(gRel, mix(rb, ra, brita), duro);
        // beira da lagoa: terra vermelha no barranco e nas falhas, faixa molhada e brilhante na linha d'água, barro escuro no fundo
        float bd = beira(w), bk = barroB(w, bd) * (1.0 - duro) * step(bd, 5.05), molh = smoothstep(-0.50, -0.72, vM.y + (n2 - 0.5) * 0.08); vec3 bc = texture(uCor, vec3(w / 1.7, 8.0)).rgb, br = texture(uRel, vec3(w / 1.7, 8.0)).rgb;
        vec3 barro = bc * mix(vec3(1.18, 1.02, 0.95), vec3(0.88, 0.92, 0.95), n2); barro = mix(barro, barro * vec3(0.46, 0.44, 0.46), molh); barro = mix(barro, vec3(0.045, 0.043, 0.022), smoothstep(-0.95, -1.75, vM.y)); cor = mix(cor, barro, max(bk, molh * step(vM.y, -0.45))); gRel = mix(gRel, br, bk);
        gAsp = mix(gRel.b, 0.5, molh * smoothstep(0.35, 0.6, ru(w * 1.7)) * 0.9);
        diffuseColor.rgb = cor; }`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = gAsp;')
      .replace('#include <normal_fragment_maps>', '{ vec2 q = (gRel.xy * 2.0 - 1.0) * 0.8; normal = normalize(normal + (viewMatrix * vec4(q.x, 0.0, -q.y, 0.0)).xyz); }');
  };
  // quadras de 60 m; perto da margem, quadros de 3 m partidos em pedaços de 60 cm para o barranco aparecer
  const Q = 60, a0 = uL.value.x - 240, b0 = uL.value.y - 240, nx = Math.ceil((TODO + 480) / Q), blocos = new Map(), FINO = [5, 4, 3][nivel] ?? 4, LONGE_CHAO = [220, 70, 50][nivel] ?? 70;
  for (let i = 0; i < nx; i++) for (let j = 0; j < nx; j++) {
    const x0 = a0 + i * Q, z0 = b0 + j * Q; let beira = false, terra = false; for (let u = 0; u <= 10; u++) for (let v = 0; v <= 10; v++) { const d = P.margem(x0 + u * Q / 10, z0 + v * Q / 10); if (Math.abs(d) < 8.9 || morro(x0 + u * Q / 10, z0 + v * Q / 10) > 0.01) beira = true; if (d > 0) terra = true; }
    if (!terra && !beira) continue; if (x0 > uL.value.x + TODO + 240 || z0 > cz + 760 || z0 < cz - 760) continue;
    const k = Math.floor(i / 5) + ',' + Math.floor(j / 5); if (!blocos.has(k)) blocos.set(k, [0, 1].map(() => ({ id: new Map(), pos: [], ix: [] }))); let B = null; const pt = (x, z) => { const c = Math.round(x * 20) + '|' + Math.round(z * 20); let n = B.id.get(c); if (n === undefined) { n = B.id.size; B.id.set(c, n); B.pos.push(x, beira ? P.altura(x, z) : 0, z); } return n; };
    const malha = (x, z, l, n) => { for (let u = 0; u < n; u++) for (let v = 0; v < n; v++) { const p = l / n, a = pt(x + u * p, z + v * p), b = pt(x + (u + 1) * p, z + v * p), c = pt(x + (u + 1) * p, z + (v + 1) * p), d = pt(x + u * p, z + (v + 1) * p); B.ix.push(a, d, b, b, d, c); } };
    for (const [k2, fi] of [[0, FINO], [1, 1]]) { B = blocos.get(k)[k2]; /* a segunda versão, mais simples, é a de longe */ if (!beira) malha(x0, z0, Q, 2); else for (let u = 0; u < 20; u++) for (let v = 0; v < 20; v++) { const x = x0 + u * 3, z = z0 + v * 3, d = P.margem(x + 1.5, z + 1.5); malha(x, z, 3, Math.abs(d) < 5.6 ? (k2 ? 2 : fi) : !k2 && [[1.5, 1.5], [-1, -1], [4, -1], [-1, 4], [4, 4]].some(([e, f]) => morro(x + e, z + f) > 0.001) ? 2 : 1); } }
  }
  const pares = []; for (const par of blocos.values()) pares.push(par.map((B, k2) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(B.pos, 3)); g.setIndex(B.ix); g.computeVertexNormals(); const c = new THREE.Mesh(g, m); c.receiveShadow = true; c.matrixAutoUpdate = false; c.visible = !k2; g.computeBoundingSphere(); grupo.add(c); return c; })); // quadras juntas de 300 m: bem menos desenhos
  return { grupo, material: m, mascara: { uP, tP: T[3], cP: T[2], beira: P.mapa.uniforms }, detalhe(x, y, z, ate = Infinity) { for (const [a, b] of pares) { const s = a.geometry.boundingSphere, d = Math.hypot(s.center.x - x, y, s.center.z - z) - s.radius; a.visible = d < LONGE_CHAO; b.visible = !a.visible && d < ate; /* no espelho da lagoa a margem de longe entra na versão simples: sem ela as árvores refletidas ficavam soltas */ } }, atualizar(x, z) { const o = uP.value; if (Math.hypot(x - o.x - LADO / 2, z - o.y - LADO / 2) < LADO * 0.2) return; o.x = Math.round(x - LADO / 2); o.y = Math.round(z - LADO / 2); pintarChao(P, N, o.x, o.y, LADO, perto); T[2].needsUpdate = T[3].needsUpdate = true; } };
}

function normaisDeOnda(n = 256) { // ondinhas sem emenda: soma de senos com número inteiro de voltas
  const d = new Uint8Array(n * n * 4), O = Array.from({ length: 64 }, (_, i) => { const r = i < 34 ? 2 + (i * 1.35) % 26 : 26 + (i * 2.3) % 40, a = i * 2.399; return [Math.round(Math.cos(a) * r), Math.round(Math.sin(a) * r), i * 1.7, 1 / (1.6 + r)]; });
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { let a = 0, b = 0; for (const [u, v, f, k] of O) { const c = Math.cos((u * x + v * y) / n * 6.28318 + f) * k; a += c * u; b += c * v; } const i = (y * n + x) * 4, l = Math.hypot(a * 0.13, b * 0.13, 1); d[i] = 128 + a * 0.13 / l * 127; d[i + 1] = 128 + b * 0.13 / l * 127; d[i + 2] = 127 + 127 / l; d[i + 3] = 255; }
  const t = new THREE.DataTexture(d, n, n); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = true; t.needsUpdate = true; return t;
}
export function criarAgua(P, sol, { espelho = 512 } = {}) {
  // quadros de 8 m onde há água: o chão, mais alto, recorta a margem
  const B = P.mapa, q = 16, pos = [], ix = []; for (let j = 0; j < B.H; j += q) for (let i = 0; i < B.W; i += q) { let tem = false; for (let v = j; v < Math.min(B.H, j + q) && !tem; v++) for (let u = i; u < Math.min(B.W, i + q); u++) if (B.D[v * B.W + u] < 145) { tem = true; break; } if (!tem) continue; const x = B.x0 + i * B.passo, z = B.z0 + j * B.passo, l = q * B.passo, n = pos.length / 3; pos.push(x, -z, 0, x + l, -z, 0, x + l, -z - l, 0, x, -z - l, 0); ix.push(n, n + 2, n + 1, n, n + 3, n + 2); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(pos.map((_, i) => +(i % 3 === 2)), 3)); g.setIndex(ix);
  const a = new Water(g, { textureWidth: espelho, textureHeight: espelho, waterNormals: normaisDeOnda(), sunDirection: sol.clone(), sunColor: 0xfff0d0, waterColor: 0x4a6a3a, distortionScale: 0.4, fog: true }); a.rotation.x = -Math.PI / 2; a.position.y = NIVEL_AGUA; a.material.uniforms.size.value = 7;
  // água rasa e transparente na beira (vê-se o barro), verde e funda no meio; o reflexo continua por cima
  Object.assign(a.material.uniforms, B.uniforms); a.material.transparent = true; a.material.depthWrite = true; const F = a.material.fragmentShader, troca = (s, x, y) => { if (!s.includes(x)) throw new Error('água: ' + x); return s.replace(x, y); };
  a.material.fragmentShader = troca(troca(troca(F, 'varying vec4 worldPosition;', 'varying vec4 worldPosition;\n' + GLSL_BEIRA), 'dot( surfaceNormal, eyeDirection ) ) * waterColor;', 'dot( surfaceNormal, eyeDirection ) ) * mix( vec3( 0.20, 0.105, 0.05 ), waterColor, smoothstep( 0.05, 1.0, fundoB ) );'), 'vec4 noise = getNoise( worldPosition.xz * size );', 'float bd = beira( worldPosition.xz ); if ( bd > 1.2 ) discard; float fundoB = ' + NIVEL_AGUA.toFixed(2) + ' - perfil( bd ); vec4 noise = getNoise( worldPosition.xz * size );');
  a.material.fragmentShader = troca(a.material.fragmentShader, 'sunColor * diffuseLight * 0.3', 'sunColor * diffuseLight * mix( vec3( 0.26, 0.17, 0.10 ), vec3( 0.20, 0.30, 0.135 ), smoothstep( 0.05, 1.0, fundoB ) )');
  // lagoa de verdade: verde turva e quase lisa; as ondinhas ficam baixas e o reflexo do céu sai esverdeado
  a.material.fragmentShader = troca(troca(a.material.fragmentShader, 'noise.xzy * vec3( 1.5, 1.0, 1.5 )', 'noise.xzy * vec3( 0.6, 1.0, 0.6 )'), 'reflectionSample + specularLight, reflectance )', 'reflectionSample * mix( vec3( 0.80, 0.92, 0.74 ), vec3( 0.92, 0.97, 0.88 ), barco ) + specularLight, max( reflectance * 0.5, barco * 0.5 ) )');
  // lagoa turva: a paisagem reflete fraca, borrada na vertical e tremida pelas ondinhas (nas fotos as árvores são só uma sombra escura na água);
  // onde o espelho marca barco (alfa 2) o reflexo fica nítido e mais forte
  a.material.uniforms.passoEsp = { value: 1 / espelho }; { const t = a.material.uniforms.mirrorSampler.value; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; }
  a.material.fragmentShader = troca(troca(a.material.fragmentShader, 'uniform sampler2D mirrorSampler;', 'uniform sampler2D mirrorSampler;\nuniform float passoEsp;'), 'vec3 reflectionSample = vec3( texture2D( mirrorSampler, mirrorCoord.xy / mirrorCoord.w + distortion ) );', 'vec2 em = mirrorCoord.xy / mirrorCoord.w + distortion; vec4 perto = texture2D( mirrorSampler, em ); float barco = clamp( perto.a - 1.0, 0.0, 1.0 ); vec2 treme = surfaceNormal.xz * vec2( 0.016, 0.056 ); float ab = 6.0 * passoEsp; vec3 turvo = ( texture2D( mirrorSampler, em + treme, 2.2 ).rgb * 2.0 + texture2D( mirrorSampler, em + treme * 0.6 + vec2( 0.0, ab ), 2.2 ).rgb * 1.5 + texture2D( mirrorSampler, em + treme * 1.3 - vec2( 0.0, ab ), 2.2 ).rgb * 1.5 + texture2D( mirrorSampler, em + treme * 1.6 + vec2( 0.0, ab * 2.2 ), 2.2 ).rgb + texture2D( mirrorSampler, em + treme * 0.4 - vec2( 0.0, ab * 2.2 ), 2.2 ).rgb ) / 7.0; vec3 reflectionSample = mix( turvo, perto.rgb, barco );');
  a.userData.quadro = q * B.passo; a.material.fragmentShader = troca(a.material.fragmentShader, 'gl_FragColor = vec4( outgoingLight, alpha );', 'gl_FragColor = vec4( outgoingLight, clamp( max( smoothstep( -0.02, 0.85, fundoB ), reflectance * 1.4 + 0.10 ), 0.0, 1.0 ) );'); return a;
}

// árvores nos lugares medidos: três níveis de detalhe por quadra de 70 m
// trilho do bondinho: dormentes, dois trilhos e postes com o fio
export function criarTrilho(P) {
  const g = new THREE.Group(), pecas = [], dorm = [], m4 = new THREE.Matrix4(), q = new THREE.Quaternion();
  for (const o of P.D.linha) { if (!o.t.railway) continue; const c = new THREE.CatmullRomCurve3(o.p.map(([x, z]) => V(x, 0, z)), false, 'centripetal'), L = c.getLength(), n = Math.ceil(L / 2.5); if (L < 5) continue;
    const pts = c.getSpacedPoints(n), t = pts.map((_, i) => c.getTangentAt(i / n));
    for (const l of [-0.5, 0.5]) for (let i = 0; i < n; i++) { const a = pts[i].clone().add(V(-t[i].z * l, 0.13, t[i].x * l)), b = pts[i + 1].clone().add(V(-t[i + 1].z * l, 0.13, t[i + 1].x * l)); pecas.push(barra(a, b, 0.045, 0x6d5a4c, 0.045, 4)); }
    for (let s = 0; s < L; s += 0.7) { const p = c.getPointAt(s / L), d = c.getTangentAt(s / L); dorm.push([p.x, p.z, Math.atan2(d.x, d.z)]); }
    let ant = null; g.postes ||= []; for (let s = 8; s < L; s += 28) { const p = c.getPointAt(s / L), d = c.getTangentAt(s / L), b = V(p.x - d.z * -2, 0, p.z + d.x * -2), k = V(p.x, 5.1, p.z); g.postes.push([b.x, b.z, 0.35]); pecas.push(barra(b, b.clone().setY(5.9), 0.09, 0x2f5a44, 0.07, 7), barra(b.clone().setY(5.5), k.clone().setY(5.35), 0.035, 0x2f5a44)); if (ant) pecas.push(barra(ant, k, 0.012, 0x222222, 0.012, 3)); ant = k; } }
  const d = new THREE.InstancedMesh(new THREE.BoxGeometry(1.6, 0.1, 0.2), new THREE.MeshStandardMaterial({ color: 0x5c4a3b, roughness: 1 }), dorm.length); dorm.forEach(([x, z, a], i) => d.setMatrixAt(i, m4.compose(V(x, 0.04, z), q.setFromAxisAngle(V(0, 1, 0), a), V(1, 1, 1)))); d.receiveShadow = true; g.add(d, juntar(pecas)); return g;
}

// deque da caravela: laje sobre estacas do lado da água, guarda-corpo de ferro e boias salva-vidas
export function criarDeque(P, poli, lado) {
  const g = new THREE.Group(), pecas = [], s = new THREE.Shape(); poli.forEach(([x, z], i) => (i ? s.lineTo(x, -z) : s.moveTo(x, -z)));
  const giro = Math.atan2(lado[1], lado[0]), laje = new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: 1.15, bevelEnabled: false }).rotateX(-Math.PI / 2).translate(0, -1.1, 0).rotateY(giro), [vestir(new THREE.MeshStandardMaterial({ color: 0xc09a7c, roughness: 1 }), CAM.bloquete, 1.7, { forca: 0.6, relevo: 1.2 }), vestir(new THREE.MeshStandardMaterial({ color: 0x4c4a48, roughness: 1 }), CAM.concreto, 3, { forca: 0.8 })]); laje.receiveShadow = laje.castShadow = true; laje.rotation.y = -giro;
  g.add(laje); let boia = 0;
  for (let i = 0; i < poli.length; i++) { const a = poli[i], b = poli[(i + 1) % poli.length], L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(L / 1.9)), agua = P.margem((a[0] + b[0]) / 2, (a[1] + b[1]) / 2) < 2.2; if (!agua) continue;
    for (let k = 0; k < n; k++) { const p = (t) => V(a[0] + (b[0] - a[0]) * t, 0.05, a[1] + (b[1] - a[1]) * t), u = p(k / n), w = p((k + 1) / n), alto = (q, y) => q.clone().setY(y); pecas.push(barra(u, alto(u, 1.2), 0.05, 0x4a5254, 0.05, 6), barra(alto(u, 1.2), alto(w, 1.2), 0.045, 0x4a5254), barra(alto(u, 0.2), alto(w, 0.2), 0.03, 0x4a5254)); const m = Math.round(L / n / 0.14); for (let r = 1; r < m; r++) { const o = u.clone().lerp(w, r / m); pecas.push(barra(alto(o, 0.2), alto(o, 1.18), 0.011, 0x5a6366, 0.011, 3)); }
      pecas.push(barra(V(u.x, -2.4, u.z), V(u.x, -0.1, u.z), 0.16, 0x7a746c, 0.16, 7)); if (boia++ % 7 === 3) { const o = u.clone().lerp(w, 0.5), ang = Math.atan2(b[0] - a[0], b[1] - a[1]); for (let r = 0; r < 4; r++) pecas.push(pinta(new THREE.TorusGeometry(0.33, 0.085, 7, 8, Math.PI / 2).rotateZ(r * Math.PI / 2 + 0.4), r % 2 ? 0xf4f0ea : 0xf05a1e).rotateY(ang + Math.PI / 2).translate(o.x, 0.78, o.z)); } } }
  g.add(juntar(pecas)); return g;
}

// bancos, bebedouros, lixeiras e postes de luz ao longo do caminho principal
export function criarMobilia(P, livre) {
  const pecas = []; P.bancos = []; P.postes = []; for (const o of P.D.linha) { if (o.t.highway !== 'footway' || o.t.width !== '10') continue; let sobra = 9, n = 0;
    for (let i = 0; i + 1 < o.p.length; i++) { const [a, b] = [o.p[i], o.p[i + 1]], L = Math.hypot(b[0] - a[0], b[1] - a[1]), u = [(b[0] - a[0]) / L, (b[1] - a[1]) / L]; while (sobra < L) { const l = n % 2 ? 1 : -1, d = 4.3, x = a[0] + u[0] * sobra - u[1] * d * l, z = a[1] + u[1] * sobra + u[0] * d * l, ang = Math.atan2(-u[1] * l, u[0] * l); sobra += 13; n++; if (!livre(x, z)) continue;
      const R = (g) => g.rotateY(ang).translate(x, 0, z);
      if (n % 3 === 0) { P.postes.push([x, z]); pecas.push(R(barra(V(0, 0, 0), V(0, 5.2, 0), 0.07, 0x2b3d38, 0.05, 8)), R(barra(V(0, 5.1, 0), V(0, 5.35, -1.1), 0.035, 0x2b3d38)), R(caixa(0.26, 0.09, 0.6, [0, 5.35, -1.25], 0x37443f)), R(caixa(0.2, 0.03, 0.5, [0, 5.3, -1.25], 0xfff4d2))); }
      else { P.bancos.push([x, z, ang]); for (const y of [0, 1, 2]) pecas.push(R(caixa(1.7, 0.05, 0.13, [0, 0.46, -0.17 + y * 0.17], 0x8c5a36)), y < 2 ? R(caixa(1.7, 0.13, 0.04, [0, 0.66 + y * 0.2, 0.27 + y * 0.03], 0x8c5a36)) : caixa(0.01, 0.01, 0.01, [x, -3, z], 0)); for (const s of [-0.65, 0.65]) pecas.push(R(caixa(0.07, 0.46, 0.46, [s, 0.23, 0.02], 0x3d4244)), R(caixa(0.06, 0.55, 0.06, [s, 0.68, 0.31], 0x3d4244))); if (n % 5 === 1) pecas.push(R(barra(V(1.6, 0, 0.06), V(1.6, 1.12, 0.06), 0.03, 0x8a8f92, 0.03, 8)), R(barra(V(1.6, 0.5, -0.14), V(1.6, 1.0, -0.14), 0.14, 0x1f4f9e, 0.18, 12)), R(barra(V(1.6, 1.0, -0.14), V(1.6, 1.1, -0.14), 0.195, 0x173f80, 0.12, 12))); /* lixeira azul em poste, como nas fotos do parque */ } } sobra -= L; } }
  return juntar(pecas);
}

// chafariz: balsa com cinco colunas d'água (gotas em parábola calculadas na placa de vídeo)
export function criarChafariz(uTempo, qtd = 5200) {
  const g = new THREE.Group(), JATOS = [[-6, 7.5], [-3, 9.5], [0, 12], [3, 9.5], [6.4, 11]], pecas = [caixa(17, 0.45, 3.2, [0, 0.05, 0], 0x6d6a63), caixa(16.4, 0.12, 2.7, [0, 0.32, 0], 0x86827a)]; for (const [x] of JATOS) pecas.push(barra(V(x, 0.3, 0), V(x, 1, 0), 0.14, 0x4c5356, 0.07, 8)); g.add(juntar(pecas));
  const p = new Float32Array(qtd * 3), s = new Float32Array(qtd * 4); for (let i = 0; i < qtd; i++) { const [x, h] = JATOS[i % 5], a = acaso(i, 3) * 6.283, r = acaso(i, 9) ** 1.6; p.set([x, 1, 0], i * 3); s.set([h * (0.78 + 0.26 * acaso(i, 5)), Math.cos(a) * r * 1.25, Math.sin(a) * r * 1.25, acaso(i, 7)], i * 4); }
  const b = new THREE.BufferGeometry(); b.setAttribute('position', new THREE.BufferAttribute(p, 3)); b.setAttribute('aS', new THREE.BufferAttribute(s, 4)); b.boundingSphere = new THREE.Sphere(V(0, 6, 0), 16);
  const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uTempo, uPx: { value: 900 } }, vertexShader: `attribute vec4 aS; uniform float uTempo, uPx; varying float vA; void main() { float v0 = sqrt(2.0 * 9.8 * aS.x), T = 2.0 * v0 / 9.8, t = fract(uTempo / T + aS.w) * T; vec3 q = position + vec3(aS.y * t + 0.10 * t * t, v0 * t - 4.9 * t * t, aS.z * t); vA = 0.42 * (1.0 - 0.45 * t / T); vec4 mv = modelViewMatrix * vec4(q, 1.0); gl_Position = projectionMatrix * mv; gl_PointSize = clamp(uPx * (0.10 + 0.13 * t / T) / -mv.z, 1.0, 26.0); }`,
    fragmentShader: 'varying float vA; void main() { vec2 c = gl_PointCoord - 0.5; float d = 1.0 - smoothstep(0.1, 0.5, length(c)); if (d < 0.02) discard; gl_FragColor = vec4(vec3(0.95, 0.98, 1.0), d * vA); }' });
  g.add(new THREE.Points(b, m)); return g;
}

// a cidade em volta: casas nos lugares reais (percurso.json da prova), com telhado de telha ou laje; só para dar horizonte ao parque
export function criarCasas(P, casas, perto = 330) {
  const L = casas.filter(([, x, z]) => P.D.limite.some(([a, b], i) => i % 3 === 0 && Math.hypot(a - x, b - z) < perto) && !noPoligono(x, z, P.D.limite)), g = new THREE.Group(), m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), c = new THREE.Color(), PAR = [0xd9cdb8, 0xc9b592, 0xb99f7c, 0xdcd6ca, 0xb89a86, 0xa9b3ab, 0xc7a877, 0xa87e62];
  const telhado = new THREE.BufferGeometry(); { const v = [[-.5, 0, -.5], [.5, 0, -.5], [.5, 0, .5], [-.5, 0, .5], [-.18, 1, 0], [.18, 1, 0]], f = [[0, 4, 5], [0, 5, 1], [2, 5, 4], [2, 4, 3], [1, 5, 2], [3, 4, 0]]; telhado.setAttribute('position', new THREE.Float32BufferAttribute(f.flat().flatMap((i) => v[i]), 3)); telhado.computeVertexNormals(); }
  const corpo = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1).translate(0, 0.5, 0), new THREE.MeshStandardMaterial({ roughness: 0.92 }), L.length), T = L.filter((o) => o[0] === 0 || o[0] === 2), cob = new THREE.InstancedMesh(telhado, vestir(new THREE.MeshStandardMaterial({ roughness: 1 }), CAM.telha, 2.4, { forca: 0.85, giro: true }), T.length); let t = 0;
  corpo.material.onBeforeCompile = (s) => { s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vK, vKN;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvK = position * vec3(length(instanceMatrix[0].xyz), length(instanceMatrix[1].xyz), length(instanceMatrix[2].xyz)); vKN = normal;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vK, vKN;').replace('#include <color_fragment>', `#include <color_fragment>
    if (abs(vKN.y) < 0.5) { float u = abs(vKN.x) > 0.5 ? vK.z : vK.x; vec2 k = vec2(u / 2.9, vK.y / 3.0), d = abs(fract(k) - vec2(0.5, 0.52)); float some = 1.0 - smoothstep(0.25, 0.8, max(fwidth(k.x), fwidth(k.y))), jan = step(d.x, 0.2) * step(d.y, 0.2) * some, cx = step(d.x, 0.235) * step(d.y, 0.235) * some; diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.9), (cx - jan) * 0.6); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.045, 0.06, 0.075), jan); diffuseColor.rgb *= mix(0.72, 1.0, smoothstep(0.0, 0.7, vK.y)); } else diffuseColor.rgb *= vec3(0.62, 0.61, 0.6);`); };
  L.forEach((o, i) => { const [cl, x, z, a, w, d, n] = o, h = Math.max(1, n || 1) * 3 + (cl === 4 ? 2 : 0.2), r = acaso(x, z); q.setFromAxisAngle(V(0, 1, 0), -a); corpo.setMatrixAt(i, m4.compose(V(x, 0, z), q, V(w, h, d))); corpo.setColorAt(i, c.set(PAR[Math.floor(r * PAR.length)])); if (cl === 0 || cl === 2) { const lx = w >= d; cob.setMatrixAt(t, m4.compose(V(x, h, z), lx ? q : q.multiply(new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), Math.PI / 2)), V((lx ? w : d) + 0.9, Math.min(w, d) * 0.26, (lx ? d : w) + 0.9))); cob.setColorAt(t++, c.setHSL(0.045 + r * 0.02, 0.5, 0.3 + r * 0.12)); } });
  corpo.castShadow = cob.castShadow = false; g.add(corpo, cob); return g;
}
