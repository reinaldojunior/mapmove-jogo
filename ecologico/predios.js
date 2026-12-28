// Os prédios que se veem do deck, do outro lado do lago (as ruas da alça ficam em alca.js).
// VISTO: foto de 2023 (três torres de vidro, centro comercial cor de vinho, torres bege), fotos sem data e de 2019 (blocos amarelos e brancos, torre escura).
// MEDIDO por ângulo nas fotos, com a câmera encaixada junto do deck: direção de cada prédio (erro de uns 2 graus) e altura aparente. APROXIMADO: distância (até 440 m; os mais longe foram trazidos para dentro do mapa e reduzidos na mesma proporção), planta e desenho das fachadas. Nenhum nome ou marca das fotos entrou.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { caixa, juntar, pinta } from '../taquaral/pecas.js';
import { EIXO_ALCA2, naRua } from './alca-lugares.js';
import { soloLonge } from './relevo.js';

// [x, z, largura, fundo, altura, estilo, giro]
export const PREDIOS = [
  [701, -205, 23, 21, 80, 'vidro', 0.5], [727, -180, 23, 21, 77, 'vidro', 0.55], [742, -157, 24, 21, 78, 'vidro', 0.6],
  [607, -262, 27, 18, 47, 'laranja', 0.7], [636, -240, 28, 19, 51, 'branco', 0.65], [628, -262, 15, 13, 27, 'bege', 0.65], [664, -232, 24, 13, 26, 'bege', 0.5], [684, -226, 20, 14, 32, 'laranja', 0.5], [716, -198, 13, 13, 31, 'bege', 0.5], [738, -174, 12, 12, 30, 'laranja', 0.5],
  [537, -345, 17, 14, 26, 'bege', 1], [567, -332, 18, 14, 28, 'cinza', 1], [582, -322, 20, 14, 29, 'cinza', 1], [600, -308, 18, 14, 27, 'cinza', 0.9], [444, -370, 18, 15, 38, 'bege', 1.3],
  [78, -132, 43, 17, 47, 'amarelo', 0], [135, -128, 40, 17, 48, 'amarelo', 0], [102, -176, 18, 16, 50, 'branco', 0], [186, -132, 24, 16, 28, 'tijolo', 0], [-32, -138, 26, 17, 38, 'amarelo', 0], [30, -142, 22, 16, 33, 'bege', 0], [38, -196, 18, 16, 24, 'cinza', 0],
  [-246, -114, 21, 18, 76, 'escura', 1.3], [-268, -86, 17, 17, 50, 'branco', 1.3], [-258, -72, 16, 16, 43, 'cinza', 1.3], [-262, -128, 18, 15, 44, 'cinza', 1.3], [-304, -8, 17, 15, 36, 'escura', 1.5], [-298, 24, 15, 14, 27, 'tijolo', 1.5]];
const CORES = { vidro: ['#e9eeec', '#7fa6ae', '#cfdadb'], laranja: ['#ead9bd', '#5b6468', '#c98a5c'], branco: ['#ece9e1', '#5c656b', '#d6d0c4'], bege: ['#e3d2b2', '#5e6466', '#cdb68e'], cinza: ['#dcd9d0', '#69737a', '#c3c0b6'], amarelo: ['#ecd294', '#4f5a62', '#f6f1e6'], tijolo: ['#c07a50', '#4a5258', '#e6d9c4'], escura: ['#6d5b56', '#39434b', '#cfc5bb'] };
const TELHADO = { amarelo: 0xb8623c, bege: 0xa9583c };

function fachada(estilo, andares) {
  const W = 256, H = 512, c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'), [parede, vidro, outra] = CORES[estilo], a = (H - 10) / andares, r = (x, w, cor, y = 0, h = H) => { g.fillStyle = cor; g.fillRect(x, y, w, h); }; r(0, W, parede);
  const faixas = { vidro: [[34, 62, 1], [104, 48, 2], [160, 62, 1]], laranja: [[18, 34, 0], [70, 30, 0], [128, 34, 1], [196, 34, 0]], branco: [[16, 30, 0], [60, 30, 0], [112, 34, 1], [166, 30, 0], [210, 30, 0]], bege: [[20, 34, 0], [76, 40, 1], [140, 40, 1], [202, 34, 0]], cinza: [[18, 30, 0], [64, 30, 0], [112, 30, 0], [160, 30, 0], [208, 30, 0]], amarelo: [[14, 24, 0], [48, 40, 1], [104, 20, 0], [132, 20, 0], [168, 40, 1], [218, 24, 0]], tijolo: [[8, 110, 1], [138, 110, 1]], escura: [[16, 44, 1], [74, 44, 0], [138, 44, 0], [196, 44, 1]] }[estilo];
  if (estilo === 'laranja') r(168, 88, outra); if (estilo === 'amarelo') { r(40, 56, outra); r(160, 56, outra); } if (estilo === 'escura') for (const x of [64, 124, 188]) r(x, 8, outra); if (estilo === 'branco') r(104, 50, outra);
  if (estilo === 'vidro') for (const x of [26, 98, 154, 224]) r(x, 5, '#ffffff');
  for (let i = 0; i < andares; i++) { const y = 10 + i * a; for (const [x, w, sacada] of faixas) { g.fillStyle = vidro; const m = sacada ? 0.18 : 0.3; g.fillRect(x, y + a * m, w, a * (sacada ? 0.62 : 0.46)); g.fillStyle = (i * 7 + x) % 5 ? 'rgba(20,28,34,.28)' : 'rgba(235,240,240,.4)'; g.fillRect(x + w * ((i * 3 + x) % 3) / 3, y + a * m, w / 3, a * (sacada ? 0.62 : 0.46)); if (sacada) { g.fillStyle = estilo === 'vidro' ? 'rgba(170,205,208,.95)' : outra; g.fillRect(x - 2, y + a * 0.62, w + 4, a * 0.3); g.fillStyle = 'rgba(40,40,44,.32)'; g.fillRect(x - 2, y + a * 0.92, w + 4, a * 0.08); } } g.fillStyle = 'rgba(70,64,58,.12)'; g.fillRect(0, y + a - 1, W, 1.4); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
function bloco(w, h, d, x, y, z) { const g = new THREE.BoxGeometry(w, h, d).translate(x, y + h / 2, z), u = g.attributes.uv; for (let i = 8; i < 16; i++) u.setXY(i, 0.012, 0.995); return g; }
export function criarPredios({ agua = null, uTempo = { value: 0 } } = {}) {
  const g = new THREE.Group(), por = {}, liso = []; g.name = 'prédios do outro lado';
  for (const [x, z, w, d, h, e, a] of PREDIOS) { const y = soloLonge(x, z) - 1.5, H = h + 1.5, leva = (q) => q.rotateY(a).translate(x, y, z), P = por[e] ||= [], teto = (ww, hh, dd, u, v, k, cor) => liso.push(leva(caixa(ww, hh, dd, [u, v + hh / 2, k], cor)));
    P.push(leva(bloco(w, H, d, 0, 0, 0)));
    if (e === 'vidro') { P.push(leva(bloco(w * 0.42, H + 2.4, d + 2.4, 0, 0, 0))); for (const s of [-1, 1]) for (const k of [-1, 1]) teto(1.5, 6, 1.5, s * (w / 2 - 0.8), H, k * (d / 2 - 0.8), 0xf4f6f4); teto(w * 0.6, 3.6, d * 0.6, 0, H + 1, 0, 0xdfe6e5); teto(0.4, 7, 0.4, 1, H + 4, 0, 0xc9cfce); }
    else if (e === 'amarelo') { for (const s of [-1, 1]) { P.push(leva(bloco(w * 0.32, H + 1.8, d + 3, s * w * 0.3, 0, 0))); liso.push(leva(pinta(new THREE.ConeGeometry(0.7071, 1, 4).rotateY(Math.PI / 4).scale(w * 0.38, 2.8, d + 4.4).translate(s * w * 0.3, H + 3.2, 0), TELHADO.amarelo))); } teto(w * 0.2, 4.4, d * 0.5, 0, H, 0, 0xf3ead4); }
    else if (e === 'branco') { const s = new THREE.Shape([[-w * 0.36, 0], [w * 0.36, 0], [0, 6.4]].map((p) => new THREE.Vector2(...p))); const f = new THREE.ExtrudeGeometry(s, { depth: d * 0.7, bevelEnabled: false }); f.translate(0, H, -d * 0.35); liso.push(leva(pinta(f, 0xb9b2a6))); P.push(leva(bloco(w * 0.3, H + 1, d + 1.6, 0, 0, 0))); }
    else { teto(w * 0.42, 3.4, d * 0.5, w * 0.1, H, 0, e === 'escura' ? 0x8a7a72 : 0xd8cdb8); teto(w + 0.5, 0.6, d + 0.5, 0, H, 0, e === 'tijolo' ? 0xe6d9c4 : 0xc9bda8); if (e !== 'cinza') P.push(leva(bloco(w * 0.36, H + 1.2, d + 1.8, -w * 0.12, 0, 0))); } }
  for (const [e, P] of Object.entries(por)) { const m = new THREE.Mesh(mergeGeometries(P), new THREE.MeshStandardMaterial({ map: fachada(e, { vidro: 26, escura: 25, laranja: 15, branco: 16, bege: 10, cinza: 9, amarelo: 13, tijolo: 9 }[e]), roughness: e === 'vidro' ? 0.45 : 0.85 })); g.add(m); }
  // centro comercial cor de vinho, com o bloco claro à direita (sem letreiro)
  { const x = 672, z = -152, y = soloLonge(x, z) - 1, a = -0.98, q = (w, h, d, u, v, k, c) => liso.push(caixa(w, h, d, [u, v + h / 2, k], c).rotateY(a).translate(x, y, z)); q(92, 13, 34, 0, 0, 0, 0x6e3a44); q(93, 1.1, 35, 0, 12.6, 0, 0x8c5a60); q(34, 12, 3, 22, 0, 17, 0xd9d8d3); q(34.6, 1, 3.4, 22, 12, 17, 0xb9b8b4); q(15, 6.5, 0.6, 14, 4.2, 18.7, 0x6f8fa8); q(11, 6.5, 0.6, 30, 4.2, 18.7, 0x8a6f8f); for (let i = 0; i < 9; i++) q(1.1, 11, 0.8, -42 + i * 5.4, 0.8, 17.2, 0x8c5a60); q(46, 3.4, 0.5, -22, 0.6, 17.3, 0x3b4249); q(26, 3, 14, -10, 13, -4, 0x9b8a88); }
  // reflexo dos prédios na água: o prédio de cabeça para baixo, com a profundidade do espelho do lago, para tudo que está na frente continuar na frente
  if (agua !== null) for (const m of [...g.children]) { const k = m.material.clone(); k.side = THREE.BackSide; k.transparent = true; k.depthWrite = false; k.fog = false; k.polygonOffset = true; k.polygonOffsetFactor = -1; k.polygonOffsetUnits = -4;
    k.onBeforeCompile = (s) => { s.uniforms.uTempo = uTempo; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vAgua; varying float vAlto;').replace('#include <project_vertex>', `vec4 wP = modelMatrix * vec4(transformed, 1.0); vAlto = wP.y; wP.y = 2.0 * float(${agua}) - wP.y; vec3 c = cameraPosition; float t = (float(${agua}) - c.y) / min(-0.01, wP.y - c.y); vec4 q = projectionMatrix * viewMatrix * vec4(mix(c, wP.xyz, t), 1.0); vec4 mvPosition = viewMatrix * wP; gl_Position = projectionMatrix * mvPosition; vAgua = gl_Position.xy / gl_Position.w; gl_Position.z = q.z / q.w * gl_Position.w;`);
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vAgua; varying float vAlto; uniform float uTempo;').replace('#include <dithering_fragment>', '#include <dithering_fragment>\nfloat o = sin(vAgua.y * 420.0 + uTempo * 1.7 + sin(vAgua.x * 60.0) * 2.0) * 0.5 + sin(vAgua.y * 173.0 - uTempo + vAgua.x * 31.0) * 0.5; gl_FragColor.a = clamp(0.42 + o * 0.3, 0.0, 0.7) * smoothstep(2.0, 12.0, vAlto);'); };
    const r = new THREE.Mesh(m.geometry, k); r.renderOrder = 2; r.frustumCulled = false; r.name = 'reflexo dos prédios'; g.add(r); }
  const m = juntar(liso.map((q) => (q.index ? q.toNonIndexed() : q))); m.castShadow = false; g.add(m); return g;
}
// nada em cima da segunda rua da alça nem no jardim, que têm as copas do satélite
const longeDaRua = ([x, z]) => { const [d, , , lado] = naRua(EIXO_ALCA2, x, z); return lado > 0 && d > 11 || x > 700; };
export const PALMEIRAS_LONGE = [[628, -128, 11], [636, -121, 12], [645, -114, 11.4], [653, -108, 12.6], [662, -101, 11.2], [671, -94, 12.2], [680, -88, 11], [618, -138, 11.6], [606, -146, 10.8]].map(([x, z, h]) => [x, z, 2.8, h, 4, undefined, 'palmeira']).filter(longeDaRua);

// copas em volta do centro comercial, na beira da rua de lá e a mata depois da ponte (foto de 2023; lugares aproximados)
export const MATA_LONGE = Array.from({ length: 74 }, (_, i) => { const a = Math.sin(i * 91.7) * 43758.5, r = a - Math.floor(a), b = Math.sin(i * 47.3 + 2) * 9158.3, q = b - Math.floor(b); return i < 30 ? [598 + i * 3.6 + r * 5, -96 - i * 1.4 - q * 26 + (i % 3) * 9, 3 + q * 2, 6.5 + r * 3] : [600 + r * 130, -78 + (i - 30) * 2.4 + q * 14, 4 + q * 2.4, 9 + r * 4.5]; }).filter(([x, z]) => !(z < -118 && x > 612 && x < 720 && z < -152 + (x - 640) * 0.9)).filter(longeDaRua).filter(([x, z]) => !(z > -80 && z < -58));
