import { alturaArquibancada } from './concha.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
// Chão, água, trilho, caminhos e árvores do Parque Portugal, a partir de public/taquaral/parque.json (OpenStreetMap, ODbL).
// Metros, no mesmo zero da Corrida de Campinas: x para leste, z para o sul.
import * as THREE from 'three';
import { Water } from 'three/addons/objects/Water.js';
import { geoArvore } from '../meia-sp-50m/parque.js';
import { folhagem, textura } from '../cenario-50m/materiais.js';
import { pilha } from '../src/chaoFoto.js';
import { V, caixa, barra, juntar, pinta } from './pecas.js';

export const NIVEL_AGUA = -0.75;
export const noPoligono = (x, z, P) => { let k = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const [a, b] = P[i], [c, d] = P[j]; if ((b > z) !== (d > z) && x < (c - a) * (z - b) / (d - b) + a) k = !k; } return k; };
const distSeg = (x, z, [a, b], [c, d]) => { const u = c - a, v = d - b, t = Math.max(0, Math.min(1, ((x - a) * u + (z - b) * v) / (u * u + v * v || 1))); return Math.hypot(x - a - u * t, z - b - v * t); };
const acaso = (x, z) => { const v = Math.sin(x * 12.9898 + z * 78.233) * 43758.5453; return v - Math.floor(v); };

// margem medida na planta entre o deque da tirolesa e o píer (no mapa aberto ela fica ~6 m para dentro da lagoa)
const MARGEM = [[285.4, -209.5], [297, -228.8], [304.6, -241.3], [313.3, -248.2], [320.3, -253.9], [327.3, -261], [339, -267.5], [355.2, -273.6], [359.8, -275.6], [413.2, -284.8]];
// o gramado sobe devagar debaixo da arquibancada da Concha e desce por trás dela
export const CONCHA = { x: -28, z: -88, ang: Math.atan2(-6, -38) };
const suave = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
export function morro(x, z) { const dx = x - CONCHA.x, dz = z - CONCHA.z, r = Math.hypot(dx, dz); if (r < 22 || r > 66) return 0; const s = Math.sin(CONCHA.ang), c = Math.cos(CONCHA.ang), a = Math.abs(Math.atan2(dx * c - dz * s, dx * s + dz * c)); return alturaArquibancada(r) * (1 - suave(48, 66, r)) * (1 - suave(0.72, 1.15, a)); }

export function lerParque(D) {
  D.linha = D.linha.filter((o) => !(o.t.highway === 'cycleway' && o.p.every(([x, z]) => x > -986 && x < -822 && z > 188 && z < 374))); // ciclovia de dentro do kartódromo: a pista é desenhada em kart.js
  { const L = D.area.find((o) => o.t.natural === 'water' && o.p.length > 60), i = L.p.findIndex(([x, z]) => x === 301.04 && z === -223.94); if (i > 0) { const q = L.p, n = q.length, fim = q.findIndex(([x, z]) => x === 419.52 && z === -282.12); L.p = [...MARGEM, ...Array.from({ length: (i - fim + n) % n }, (_, k) => q[(fim + k) % n])]; } }
  const aguas = D.area.filter((o) => o.t.natural === 'water').map((o) => { const xs = o.p.map((p) => p[0]), zs = o.p.map((p) => p[1]); return { p: o.p, cx: [Math.min(...xs) - 9, Math.max(...xs) + 9, Math.min(...zs) - 9, Math.max(...zs) + 9] }; });
  // distância até a margem: positiva na terra, negativa dentro d'água (só vale até ~8 m da margem)
  const margem = (x, z) => { let m = 9; for (const { p, cx } of aguas) { if (x < cx[0] || x > cx[1] || z < cx[2] || z > cx[3]) continue; let d = 1e9; for (let i = 0; i < p.length; i++) d = Math.min(d, distSeg(x, z, p[i], p[(i + 1) % p.length])); m = noPoligono(x, z, p) ? -d : Math.min(m, d); if (m < 0) break; } return m; };
  const altura = (x, z) => { const d = margem(x, z); if (d >= 3.2) return morro(x, z); const t = Math.max(0, Math.min(1, (d + 3) / 6.2)); return -2.0 * (1 - t) * (1 - t) - 0.25 * (1 - t); };
  const deques = D.area.filter((o) => o.t.highway === 'pedestrian').map((o) => o.p);
  return { D, aguas, margem, altura, deques };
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
  for (const o of D.area) if (dentro(o.p)) { const q = o.t; if (q.leisure === 'pitch') area(o.p, q.sport?.includes('beach') || q.surface === 'sand' ? '#d9b98c' : q.surface === 'grass' ? '#7f9f4a' : '#b5604a', q.surface === 'grass' ? '#000' : '#00f'); else if (q.leisure === 'playground') area(o.p, '#d8b48c', '#00f'); else if (q.amenity === 'parking') area(o.p, ...CA.asphalt); else if (q.leisure === 'track') area(o.p, ...CA.asphalt); }
  const L = D.linha.filter((o) => larg(o.t) && dentro(o.p)); for (const o of L) linha(o.p, larg(o.t) + 0.36, '#a9a39a', '#f0f'); // guia
  for (const o of D.area) if (o.t.highway === 'pedestrian' && dentro(o.p)) area(o.p, ...PISO);
  for (const o of L) linha(o.p, larg(o.t), ...(['cycleway', 'service'].includes(o.t.highway) || o.t.surface === 'asphalt' ? CA.asphalt : PISO));
  for (const o of D.linha) if (o.t.railway && dentro(o.p)) linha(o.p, 2.3, '#8d8074', '#00f'); // brita do trilho
  // onde as lâminas de grama não nascem (peças que ficam por cima do chão): marca fraca no vermelho, que não muda o piso
  if (P.semGrama) { const M = '#180000'; t.globalCompositeOperation = 'lighter'; for (const p of P.semGrama.areas) if (dentro(p)) area(p, null, M); for (const [p, w] of P.semGrama.linhas) if (dentro(p)) linha(p, w, null, M); t.globalCompositeOperation = 'source-over'; }
}

export function criarChao(P, { nivel = 0 } = {}) {
  const RUAS = P.ruas || [];
  const grupo = new THREE.Group(), N = nivel >= 2 ? 1024 : 2048, LADO = 420, xs = P.D.limite.map((p) => p[0]), zs = P.D.limite.map((p) => p[1]), cx = (Math.min(...xs) + Math.max(...xs)) / 2, cz = (Math.min(...zs) + Math.max(...zs)) / 2, TODO = Math.max(Math.max(...xs) - Math.min(...xs), Math.max(...zs) - Math.min(...zs)) + 160;
  const telas = () => [0, 1].map(() => { const c = document.createElement('canvas'); c.width = c.height = N; return c; }), tex = (c, srgb) => { const t = new THREE.CanvasTexture(c); t.flipY = false; t.anisotropy = 8; if (srgb) t.colorSpace = THREE.SRGBColorSpace; return t; };
  const longe = telas(), perto = telas(), T = [tex(longe[0], true), tex(longe[1]), tex(perto[0], true), tex(perto[1])], uL = { value: V(cx - TODO / 2, cz - TODO / 2, TODO) }, uP = { value: V(1e9, 0, LADO) };
  pintarChao(P, N, uL.value.x, uL.value.y, TODO, longe);
  const m = new THREE.MeshStandardMaterial({ roughness: 0.96 });
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, { cL: { value: T[0] }, tL: { value: T[1] }, cP: { value: T[2] }, tP: { value: T[3] }, uL, uP }, fotos);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vM;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvM = (modelMatrix * vec4(transformed, 1.0)).xyz;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', /* glsl */`#include <common>
      precision highp sampler2DArray; uniform sampler2DArray uCor, uRel; varying vec3 vM; uniform sampler2D cL, tL, cP, tP; uniform vec3 uL, uP; float gAsp; vec3 gRel;
      float hs(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
      float ru(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(hs(i), hs(i + vec2(1, 0)), f.x), mix(hs(i + vec2(0, 1)), hs(i + vec2(1, 1)), f.x), f.y); }`)
      .replace('#include <map_fragment>', /* glsl */`{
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
        vec3 cor = mix(grama, folhas, terra); gRel = mix(rg, rf, terra);
        // piso: bloquete em espinha (peças de 20 cm), clareado para o tom rosado do parque; asfalto gasto na ciclovia
        vec2 b1 = w * mat2(0.94, -0.34, 0.34, 0.94) / 1.9; vec3 fb = texture(uCor, vec3(b1, 3.0)).rgb, rb = texture(uRel, vec3(b1, 3.0)).rgb; float man = texture(uCor, vec3(w / 13.0, 7.0)).g / 0.2414;
        vec3 piso = mix(fb / ${v3(3)}, fb / fb.g, 0.12) * base * (0.70 + 0.32 * n1) * man; vec3 fa = texture(uCor, vec3(w / 2.4, 4.0)).rgb / ${luz(4)}, ra = texture(uRel, vec3(w / 2.4, 4.0)).rgb;
        vec3 asf = mix(vec3(dot(fa, vec3(0.33))), fa, 0.35) * base * 0.62; cor = mix(cor, mix(piso, asf, brita), duro); gRel = mix(gRel, mix(rb, ra, brita), duro);
        float umido = smoothstep(-0.05, -0.62, vM.y); vec3 lama = texture(uCor, vec3(w / 2.8, 8.0)).rgb * 0.42; cor = mix(cor, lama, umido); // barranco molhado
        gAsp = mix(gRel.b, 0.45, umido * 0.6);
        diffuseColor.rgb = cor; }`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = gAsp;')
      .replace('#include <normal_fragment_maps>', '{ vec2 q = (gRel.xy * 2.0 - 1.0) * 0.8; normal = normalize(normal + (viewMatrix * vec4(q.x, 0.0, -q.y, 0.0)).xyz); }');
  };
  // quadras de 60 m: miúdas perto da margem, grandes no resto
  const Q = 60, a0 = uL.value.x - 240, b0 = uL.value.y - 240, nx = Math.ceil((TODO + 480) / Q); const blocos = new Map();
  for (let i = 0; i < nx; i++) for (let j = 0; j < nx; j++) {
    const x0 = a0 + i * Q, z0 = b0 + j * Q; let beira = false, terra = false; for (let u = 0; u <= 10; u++) for (let v = 0; v <= 10; v++) { const d = P.margem(x0 + u * Q / 10, z0 + v * Q / 10); if (Math.abs(d) < 8.9 || morro(x0 + u * Q / 10, z0 + v * Q / 10) > 0.01) beira = true; if (d > 0) terra = true; }
    if (!terra && !beira) continue; if (x0 > uL.value.x + TODO + 240 || z0 > cz + 760 || z0 < cz - 760) continue;
    const n = beira ? 44 : 2, g = new THREE.PlaneGeometry(Q, Q, n, n).rotateX(-Math.PI / 2).translate(x0 + Q / 2, 0, z0 + Q / 2); if (beira) { const p = g.attributes.position; for (let k = 0; k < p.count; k++) p.setY(k, P.altura(p.getX(k), p.getZ(k))); g.computeVertexNormals(); }
    const k = Math.floor(i / 5) + ',' + Math.floor(j / 5); if (!blocos.has(k)) blocos.set(k, []); blocos.get(k).push(g);
  }
  for (const L of blocos.values()) { const c = new THREE.Mesh(mergeGeometries(L), m); c.receiveShadow = true; c.matrixAutoUpdate = false; grupo.add(c); } // quadras juntas de 300 m: bem menos desenhos
  return { grupo, material: m, mascara: { uP, tP: T[3], cP: T[2] }, atualizar(x, z) { const o = uP.value; if (Math.hypot(x - o.x - LADO / 2, z - o.y - LADO / 2) < LADO * 0.2) return; o.x = Math.round(x - LADO / 2); o.y = Math.round(z - LADO / 2); pintarChao(P, N, o.x, o.y, LADO, perto); T[2].needsUpdate = T[3].needsUpdate = true; } };
}

function normaisDeOnda(n = 256) { // ondinhas sem emenda: soma de senos com número inteiro de voltas
  const d = new Uint8Array(n * n * 4), O = Array.from({ length: 64 }, (_, i) => { const r = i < 34 ? 2 + (i * 1.35) % 26 : 26 + (i * 2.3) % 40, a = i * 2.399; return [Math.round(Math.cos(a) * r), Math.round(Math.sin(a) * r), i * 1.7, 1 / (1.6 + r)]; });
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { let a = 0, b = 0; for (const [u, v, f, k] of O) { const c = Math.cos((u * x + v * y) / n * 6.28318 + f) * k; a += c * u; b += c * v; } const i = (y * n + x) * 4, l = Math.hypot(a * 0.13, b * 0.13, 1); d[i] = 128 + a * 0.13 / l * 127; d[i + 1] = 128 + b * 0.13 / l * 127; d[i + 2] = 127 + 127 / l; d[i + 3] = 255; }
  const t = new THREE.DataTexture(d, n, n); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = true; t.needsUpdate = true; return t;
}
export function criarAgua(P, sol, { espelho = 512 } = {}) {
  const f = P.aguas.map(({ p }) => { const s = new THREE.Shape(); p.forEach(([x, z], i) => (i ? s.lineTo(x, -z) : s.moveTo(x, -z))); return s; }), g = new THREE.ShapeGeometry(f);
  const a = new Water(g, { textureWidth: espelho, textureHeight: espelho, waterNormals: normaisDeOnda(), sunDirection: sol.clone(), sunColor: 0xfff0d0, waterColor: 0x24382a, distortionScale: 0.55, fog: true }); a.rotation.x = -Math.PI / 2; a.position.y = NIVEL_AGUA; a.material.uniforms.size.value = 7; return a;
}

// árvores nos lugares medidos: três níveis de detalhe por quadra de 70 m
const NIVEIS = [{ perto: 62, meio: 170, longe: 1500 }, { perto: 45, meio: 120, longe: 900 }, { perto: 0, meio: 80, longe: 600 }];
export async function criarArvores(P, uTempo, { nivel = 0 } = {}) {
  const foto = await textura('/cenario-50m/verde.webp'), grupo = new THREE.Group(), LADO = 70, mapa = new Map(), blocos = [], copas = [], folhas = folhagem(foto, uTempo, 0.3), tronco = vestir(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1 }), CAM.casca, 1.3, { relevo: 1.3, folha: true }), longe = vestir(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, color: 0x8a8a8a }), CAM.casca, 1.3, { relevo: 1.3, folha: true }), prof = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: foto, alphaTest: 0.45, side: THREE.DoubleSide });
  for (const [x, z, R] of P.D.arvores) { const k = Math.floor(x / LADO) + ',' + Math.floor(z / LADO), r = acaso(x, z), h = (1.75 + r * 1.0) * (0.78 + R / 15); if (!mapa.has(k)) mapa.set(k, []); mapa.get(k).push({ x, z, y: P.altura(x, z), e: R / 3.2, h, giro: r * 6.28, tom: acaso(z, x) }); copas.push({ x, z, r: R, h: 5.6 * h }); }
  folhas.alphaToCoverage = true;
  // tronco próprio: raiz que abre no chão, fuste e quatro galhos que entram na copa
  const troncoDe = (sem, lados) => { const L = [], marrom = 0x4a3526, f = new THREE.CylinderGeometry(1, 1, 2.75, lados, lados > 6 ? 9 : 2, true).translate(0, 1.175, 0), q = f.attributes.position; for (let i = 0; i < q.count; i++) { const y = q.getY(i), a = Math.atan2(q.getZ(i), q.getX(i)), k = Math.max(0, 1 - (y + 0.2) / 0.9), r = 0.255 - 0.03 * y + 0.24 * k ** 2.4 * (1 + 0.45 * Math.sin(a * 4 + sem)); q.setX(i, Math.cos(a) * r + 0.05 * Math.sin(y * 1.3 + sem)); q.setZ(i, Math.sin(a) * r); } f.computeVertexNormals(); L.push(pinta(f, marrom));
    for (let i = 0; i < 4; i++) { const a = i * 1.57 + sem * 1.3, c = 0.05 * Math.sin(2.4 * 1.3 + sem), m = V(c + Math.cos(a) * 0.75, 3.35 + (i % 2) * 0.25, Math.sin(a) * 0.75), b = V(Math.cos(a + 0.2) * 1.6, 4.9, Math.sin(a + 0.2) * 1.6); L.push(barra(V(c, 2.3, 0), m, 0.17, marrom, 0.12, lados > 6 ? 7 : 4), barra(m, b, 0.12, marrom, 0.05, lados > 6 ? 6 : 3)); } return L; };
  const G = [geoArvore(1, nivel ? 260 : 520, nivel ? 0.75 : 0.56), geoArvore(4, nivel ? 110 : 230, nivel ? 1.05 : 0.8), geoArvore(5, 58, 1.32)], G2 = [geoArvore(11, nivel ? 260 : 520, nivel ? 0.75 : 0.56), geoArvore(14, nivel ? 110 : 230, nivel ? 1.05 : 0.8), geoArvore(15, 58, 1.32)];
  // da árvore pronta fica só o miolo escuro, bem para dentro da folhagem; o tronco dela sai
  const trocar = (T, sem, lados) => { const a = T.index ? T.toNonIndexed() : T, p = a.attributes.position, k = a.attributes.color, P3 = [], C3 = []; for (let i = 0; i < p.count; i += 3) if (k.getY(i) > k.getX(i)) for (let j = i; j < i + 3; j++) { P3.push(p.getX(j) * 0.72, 5.3 + (p.getY(j) - 5.25) * 0.72, p.getZ(j) * 0.72); C3.push(k.getX(j), k.getY(j), k.getZ(j)); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P3, 3)); g.computeVertexNormals(); g.setAttribute('color', new THREE.Float32BufferAttribute(C3, 3)); return mergeGeometries([g, ...troncoDe(sem, lados)]); };
  [G, G2].forEach((K, a) => K.forEach((par, k) => { par[1] = trocar(par[1], 1 + a * 2.2, k < 2 ? 10 - k * 2 : 5); }));
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), UP = V(0, 1, 0), v = V(0, 0, 0), e = V(0, 0, 0), c = new THREE.Color();
  { // mata fechada na divisa do parque e nos bosques: moitas baixas que tapam o vazio por trás dos troncos
    const M = [], poe = (x, z, k) => { if (P.margem(x, z) > 3) M.push([x, z, k * (0.8 + acaso(x, z) * 0.5), acaso(z, x)]); }, lim = P.D.limite;
    for (let i = 0; i < lim.length; i++) { const [ax, az] = lim[i], [bx, bz] = lim[(i + 1) % lim.length], L = Math.hypot(bx - ax, bz - az), nx = -(bz - az) / (L || 1), nz = (bx - ax) / (L || 1), s = noPoligono((ax + bx) / 2 + nx * 3, (az + bz) / 2 + nz * 3, lim) ? -1 : 1; for (let d = 0; d < L; d += 3.4) { const o = s * (0.5 + acaso(ax + d, az) * 2.5); poe(ax + (bx - ax) * d / L + nx * o, az + (bz - az) * d / L + nz * o, 1); } }
    const g = geoArvore(23, nivel ? 40 : 64, 1.25)[0].clone().translate(0, -2.9, 0), m = new THREE.InstancedMesh(g, folhas, M.length); M.forEach(([x, z, k, r], i) => { m.setMatrixAt(i, m4.compose(v.set(x, 0, z), q.setFromAxisAngle(UP, r * 6.3), e.set(0.62 * k, 0.66 * k, 0.62 * k))); m.setColorAt(i, c.setRGB(0.42 + r * 0.25, 0.52 + r * 0.22, 0.5 + r * 0.3)); }); m.frustumCulled = false; m.receiveShadow = true; grupo.add(m); }
  for (const [chave, tudo] of mapa) for (const [g, geos] of [G, G2].entries()) {
    const L = tudo.filter((_, i) => i % 2 === g); if (!L.length) continue; const [i, j] = chave.split(',').map(Number), b = { x: (i + 0.5) * LADO, z: (j + 0.5) * LADO, n: -1, nv: null };
    b.ms = geos.map((par, k) => k === 2 && g && blocos.at(-1)?.chave === chave ? [] : par.map((geo, t) => { const Lk = k === 2 ? tudo : L, m = new THREE.InstancedMesh(geo, t ? (k < 2 ? tronco : longe) : folhas, Lk.length); m.castShadow = k < 2; m.receiveShadow = k < 2; if (!t) m.customDepthMaterial = prof; m.visible = false;
      Lk.forEach((a, n) => { m.setMatrixAt(n, m4.compose(v.set(a.x, a.y - 0.1, a.z), q.setFromAxisAngle(UP, a.giro), e.set(a.e, a.h, a.e))); if (!t) m.setColorAt(n, c.setRGB(0.62 + a.tom * 0.36, 0.76 + (a.tom * 7 % 1) * 0.22, 0.75 + (a.tom * 13 % 1) * 0.55)); }); m.computeBoundingSphere(); m.matrixAutoUpdate = false; grupo.add(m); return m; }));
    b.chave = chave; blocos.push(b);
  }
  // no espelho da lagoa todas as árvores usam a versão de longe: a onda esconde a diferença e o reflexo custa bem menos
  return { grupo, copas, espelho(liga) { for (const b of blocos) if (b.n < 2) { b.ms[b.n].forEach((m) => { m.visible = !liga; }); b.ms[2].forEach((m) => { m.visible = liga; }); } }, atualizar(x, z) { const n = NIVEIS[Math.min(2, nivel)]; for (const b of blocos) { const d = Math.hypot(b.x - x, b.z - z), k = d < n.perto ? 0 : d < n.meio ? 1 : d < n.longe ? 2 : 3; if (k === b.n) continue; b.n = k; b.ms.forEach((par, j) => par.forEach((m) => { m.visible = j === k; })); } } };
}

// trilho do bondinho: dormentes, dois trilhos e postes com o fio
export function criarTrilho(P) {
  const g = new THREE.Group(), pecas = [], dorm = [], m4 = new THREE.Matrix4(), q = new THREE.Quaternion();
  for (const o of P.D.linha) { if (!o.t.railway) continue; const c = new THREE.CatmullRomCurve3(o.p.map(([x, z]) => V(x, 0, z)), false, 'centripetal'), L = c.getLength(), n = Math.ceil(L / 2.5); if (L < 5) continue;
    const pts = c.getSpacedPoints(n), t = pts.map((_, i) => c.getTangentAt(i / n));
    for (const l of [-0.5, 0.5]) for (let i = 0; i < n; i++) { const a = pts[i].clone().add(V(-t[i].z * l, 0.13, t[i].x * l)), b = pts[i + 1].clone().add(V(-t[i + 1].z * l, 0.13, t[i + 1].x * l)); pecas.push(barra(a, b, 0.045, 0x6d5a4c, 0.045, 4)); }
    for (let s = 0; s < L; s += 0.7) { const p = c.getPointAt(s / L), d = c.getTangentAt(s / L); dorm.push([p.x, p.z, Math.atan2(d.x, d.z)]); }
    let ant = null; for (let s = 8; s < L; s += 28) { const p = c.getPointAt(s / L), d = c.getTangentAt(s / L), b = V(p.x - d.z * -2, 0, p.z + d.x * -2), k = V(p.x, 5.1, p.z); pecas.push(barra(b, b.clone().setY(5.9), 0.09, 0x2f5a44, 0.07, 7), barra(b.clone().setY(5.5), k.clone().setY(5.35), 0.035, 0x2f5a44)); if (ant) pecas.push(barra(ant, k, 0.012, 0x222222, 0.012, 3)); ant = k; } }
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
  const pecas = []; for (const o of P.D.linha) { if (o.t.highway !== 'footway' || o.t.width !== '10') continue; let sobra = 9, n = 0;
    for (let i = 0; i + 1 < o.p.length; i++) { const [a, b] = [o.p[i], o.p[i + 1]], L = Math.hypot(b[0] - a[0], b[1] - a[1]), u = [(b[0] - a[0]) / L, (b[1] - a[1]) / L]; while (sobra < L) { const l = n % 2 ? 1 : -1, d = 4.3, x = a[0] + u[0] * sobra - u[1] * d * l, z = a[1] + u[1] * sobra + u[0] * d * l, ang = Math.atan2(-u[1] * l, u[0] * l); sobra += 13; n++; if (!livre(x, z)) continue;
      const R = (g) => g.rotateY(ang).translate(x, 0, z);
      if (n % 3 === 0) { pecas.push(R(barra(V(0, 0, 0), V(0, 5.2, 0), 0.07, 0x2b3d38, 0.05, 8)), R(barra(V(0, 5.1, 0), V(0, 5.35, -1.1), 0.035, 0x2b3d38)), R(caixa(0.26, 0.09, 0.6, [0, 5.35, -1.25], 0x37443f)), R(caixa(0.2, 0.03, 0.5, [0, 5.3, -1.25], 0xfff4d2))); }
      else { for (const y of [0, 1, 2]) pecas.push(R(caixa(1.7, 0.05, 0.13, [0, 0.46, -0.17 + y * 0.17], 0x8c5a36)), y < 2 ? R(caixa(1.7, 0.13, 0.04, [0, 0.66 + y * 0.2, 0.27 + y * 0.03], 0x8c5a36)) : caixa(0.01, 0.01, 0.01, [x, -3, z], 0)); for (const s of [-0.65, 0.65]) pecas.push(R(caixa(0.07, 0.46, 0.46, [s, 0.23, 0.02], 0x3d4244)), R(caixa(0.06, 0.55, 0.06, [s, 0.68, 0.31], 0x3d4244))); if (n % 5 === 1) pecas.push(R(barra(V(1.6, 0, 0), V(1.6, 0.8, 0), 0.2, 0x3d7a4e, 0.24, 10)), R(barra(V(1.6, 0.8, 0), V(1.6, 0.86, 0), 0.26, 0x2c5a3a, 0.2, 10))); } } sobra -= L; } }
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
