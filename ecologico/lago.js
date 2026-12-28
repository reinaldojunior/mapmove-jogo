// O Córrego Barnabé alargado em lago, ao norte da trilha. MEDIDO: contorno da água, das plantas aquáticas e das copas na imagem de satélite (sem data) encaixada no quadro de entorno.js; erro de 1 a 4 m, maior longe da pista.
// APROXIMADO: altura da água, barranco, espécies das árvores. Trecho x 30 a 110 refeito pela foto aérea de setembro de 2025. A Ruína da Ponte Férrea fica em ruina.js.
import * as THREE from 'three';
import { V } from '../taquaral/pecas.js';
import { zCiclo } from './norte.js';

export const NIVEL_LAGO = -1.15;
const perto = [[-44.2, -61.4], [-50.6, -60.9], [-50.4, -55.4], [-44.6, -54.6], [-43.6, -49], [-41, -45], [-33, -41.5], [-24, -45], [-13, -41.5], [0, -36.5], [8, -34], [17, -29.5], [25, -25.4], [32, -20], [39, -15.4], [45, -12.8], [57, -11], [70, -12.2], [85, -12.8], [105, -11.8], [120, -10], [135, -4], [150, 2], [165, 8], [180, 12], [200, 15], [230, 21], [300, 37]], longe = [[300, -8], [215, -21], [195, -25], [180, -23], [165, -25], [140, -33], [122, -34.5], [106, -33.5], [97, -30], [87, -28.4], [75, -29], [64, -30.6], [57, -34], [51, -37.4], [43, -39.6], [36, -42.8], [30, -47], [20, -53.4], [5, -60], [-10, -63], [-25, -64], [-38, -63]];
const liso = (p, n) => new THREE.CatmullRomCurve3(p.map(([x, z]) => V(x, 0, z)), false, 'centripetal').getPoints(n).map((q) => [q.x, q.z]);
export const MARGEM = liso(perto, 110), AGUA = [...MARGEM, ...liso(longe, 90)];
const fora = (pts, d) => pts.map((p, i) => { const a = pts[(i + pts.length - 1) % pts.length], b = pts[(i + 1) % pts.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; const e = p[0] < -40 ? Math.min(d, 1.3) : d; return [p[0] - (b[1] - a[1]) / l * e, p[1] + (b[0] - a[0]) / l * e]; });
export const BARRANCO = fora(AGUA, 4.5), BEIRA = fora(AGUA, 4.9).map(([x, z]) => [Math.max(x, -51), z]);
const PLANTAS = [[94.5, -28.6], [98, -24], [103.5, -21], [110, -19.8], [118, -21.4], [128, -23.6], [139, -25], [150, -25.4], [150, -28.4], [139, -32], [126, -30.4], [113, -29.4], [104, -29.8]];

const margemN = (x) => { let i = 1; while (i < longe.length - 1 && x < longe[i][0]) i++; const [a, b] = [longe[i - 1], longe[i]], t = Math.max(0, Math.min(1, (x - a[0]) / (b[0] - a[0]))); return a[1] + (b[1] - a[1]) * t; };
// árvores lidas no satélite: [x, z, raio, altura]
const rnd = (i, k) => { const v = Math.sin((i + 1) * 91.7 + k * 47.3) * 43758.5453; return v - Math.floor(v); };
export const ARVORES_LAGO = [[-43, -20.5, 3.2, 5], [-37, -30, 4.6, 8], [-27, -27, 4.6, 8], [-18, -33.6, 3.2, 6], [-10, -31, 6, 10], [-9, -17.5, 2.8, 5], [4, -25.5, 6, 10], [12, -21.5, 6, 9], [60.6, -6.4, 4.3, 7.2, 4, [1.02, 0.72, 0.94]] /* a de flor lilás clara */, [84.4, -7.4, 2.6, 4.6], [108.3, -7.6, 2.6, 5], [142.1, 2.6, 4.9, 8], [159, 7.4, 5.2, 8.6], [172.2, 12.4, 3.9, 7], [184.1, 14.8, 2.3, 4], [190.7, 16.4, 3.8, 6.6], [199.1, 18.4, 3.1, 5.4], [213, 22.4, 5.2, 8.6], /* beira do bosque: satélite de 2026 */ [2, -3.8, 2.2, 3.6], [24, 1.2, 1.8, 3.2],
  // margem de lá: mata fechada até x = 130 e gramado com poucas árvores depois; mudas na faixa entre a ciclovia e a rua
  ...Array.from({ length: 44 }, (_, i) => { const f = (i % 3) / 2, x = -36 + ((i / 3) | 0) * 11.6 + rnd(i, 1) * 7, m = margemN(x) - 5.5, c = zCiclo(x) + 4.2; return [x, m + (c - m) * Math.min(1, f + rnd(i, 2) * 0.18), 4.8 + rnd(i, 3) * 2.4, 8.5 + rnd(i, 4) * 4]; }).filter(([x, z]) => x < 130 && z < margemN(x) - (x > 50 && x < 93 ? 9.5 : 4.5)) /* gramado limpo à beira, de x = 50 a 93 */,
  ...[-16, -7, 3, 13, 22, 32].map((x, i) => [x, zCiclo(x) - 3.3, 1.8 + rnd(i, 9) * 0.8, 5 + rnd(i, 10) * 1.6]), [-40, -72, 4.2, 8], [140, -58, 3, 5.5], [158, -52, 4, 7], [172, -64, 2.4, 4.5], [150, -66, 2.2, 4.4], [186, -58, 3, 6]];
// arbustos fechados na beira da água, dos dois lados: [x, z, raio]
export const MOITAS = [...Array.from({ length: 34 }, (_, i) => { const x = -37 + i * 4.9 + rnd(i, 21) * 2.4; return [x, margemN(x) - 2.6 - rnd(i, 22) * 1.6, 1.7 + rnd(i, 23) * 1.3]; }).filter(([x]) => x < 33 || x > 95), [68, -35.6, 3.4], [71.4, -34.8, 2.8], [34.4, -14.9, 1], [35.9, -13.9, 1.2], [37.4, -12.9, 1.3], [38.9, -11.8, 1], [71.9, 23.6, 1.3], ...[[-42.6, -46.4], [-39.6, -42.4], [-34.6, -39.4], [-29.4, -40.6], [-24, -42.6], [-17.6, -41], [-11.4, -38.4], [-4, -35.4], [3.6, -32.8], [11, -30], [18, -26.6]].map(([x, z], i) => [x, z + 0.6, 1.5 + rnd(i, 24) * 1.1]), [-44.6, -64.6, 1.6], [-41.4, -67, 2], [-38, -66.6, 1.8]];
// Bosque dos Ipês: copas fechadas entre a trilha e a avenida, a leste dos painéis
export const BOSQUE = []; for (let j = 0, n = 0; j < 10; j++) for (let i = 0; i < 12; i++, n++) { const x = 105.5 + i * 7.6 + rnd(n, 5) * 3.4 + (j % 2) * 3.4, z = 14 + j * 6.6 + rnd(n, 6) * 2.8, t = 2.4 + (x - 99) * 0.19; if (z > t + 6.5 && z < 62.65 + 0.00068 * (x - 31.5) ** 2 - 4.5) BOSQUE.push([x, z, 3.7 + rnd(n, 7) * 1.4, 8 + rnd(n, 8) * 2.6, n % 5 ? 2 : 1]); }

const forma = (pts) => new THREE.Shape(pts.map(([x, z]) => new THREE.Vector2(x, -z)));
// gramado longe da pista, com o buraco do lago
export function chaoComLago(material) { const s = new THREE.Shape([[-417, 47.5], [483, 47.5], [483, -852.5], [-417, -852.5]].map(([x, z]) => new THREE.Vector2(x, -z))); s.holes.push(new THREE.Path(BARRANCO.map(([x, z]) => new THREE.Vector2(x, -z)))); const m = new THREE.Mesh(new THREE.ShapeGeometry(s).rotateX(-Math.PI / 2).translate(0, -0.03, 0), material); m.receiveShadow = true; return m; }

function ondas(n = 256) { const d = new Uint8Array(n * n * 4), O = Array.from({ length: 60 }, (_, i) => { const r = 5 + (i * 2.7) % 46, a = i * 2.399; return [Math.round(Math.cos(a) * r), Math.round(Math.sin(a) * r), i * 1.7, 1 / (2 + r)]; }); for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { let a = 0, b = 0; for (const [u, v, f, k] of O) { const c = Math.cos((u * x + v * y) / n * 6.28318 + f) * k; a += c * u; b += c * v; } const i = (y * n + x) * 4, l = Math.hypot(a * 0.13, b * 0.13, 1); d[i] = 128 + a * 0.13 / l * 127; d[i + 1] = 128 + b * 0.13 / l * 127; d[i + 2] = 127 + 127 / l; d[i + 3] = 255; } const t = new THREE.DataTexture(d, n, n); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = true; t.needsUpdate = true; t.repeat.set(0.045, 0.045); t.anisotropy = 4; return t; }

export function criarLago(mats, uTempo, ambiente) {
  const g = new THREE.Group(); g.name = 'lago'; const n = ondas();
  const agua = new THREE.Mesh(new THREE.ShapeGeometry(forma(AGUA)).rotateX(-Math.PI / 2).translate(0, NIVEL_LAGO, 0), new THREE.MeshStandardMaterial({ color: 0x2a4234, roughness: 0.14, normalMap: n, normalScale: new THREE.Vector2(0.16, 0.16), envMap: ambiente, envMapIntensity: 0.5 })); agua.material.onBeforeCompile = (s) => { s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_maps>', THREE.ShaderChunk.normal_fragment_maps.replaceAll('texture2D( normalMap, vNormalMapUv ).xyz', '( texture2D( normalMap, vNormalMapUv ).xyz * 0.5 + texture2D( normalMap, mat2( 0.36, -0.21, 0.21, 0.36 ) * vNormalMapUv ).xyz * 0.5 )')); }; agua.receiveShadow = true; agua.onBeforeRender = () => { n.offset.set(uTempo.value * 0.004, uTempo.value * 0.0024); }; g.add(agua);
  // barranco de grama até a água, com a beira de terra
  const A = BARRANCO, B = fora(AGUA, 1.4), D = fora(AGUA, -0.9), P = [], K = [], T = [0x5d6a42, 0x5a6240, 0x57493a].map((c) => new THREE.Color(c)), anel = [[A, -0.03], [B, -0.72], [D, NIVEL_LAGO - 0.25]];
  for (let k = 0; k < 2; k++) for (let i = 0; i < A.length; i++) { const j = (i + 1) % A.length, [p, y0] = anel[k], [q, y1] = anel[k + 1], a = [p[i][0], y0, p[i][1]], b = [p[j][0], y0, p[j][1]], c = [q[j][0], y1, q[j][1]], d = [q[i][0], y1, q[i][1]]; P.push(...a, ...b, ...c, ...a, ...c, ...d); for (const t of [k, k, k + 1, k, k + 1, k + 1]) K.push(...T[t].toArray()); }
  const e = new THREE.BufferGeometry(); e.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); e.setAttribute('color', new THREE.Float32BufferAttribute(K, 3)); e.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(P.length / 3 * 2), 2)); e.computeVertexNormals(); const b = new THREE.Mesh(e, mats.grama); b.receiveShadow = true; g.add(b);
  // plantas aquáticas da margem de lá
  const pl = new THREE.Mesh(new THREE.ShapeGeometry(forma(liso([...PLANTAS, PLANTAS[0]], 50))).rotateX(-Math.PI / 2).translate(0, NIVEL_LAGO + 0.05, 0), new THREE.MeshStandardMaterial({ color: 0x4c7038, roughness: 0.95, side: THREE.DoubleSide })); g.add(pl);
  g.userData.terras = [e, new THREE.ShapeGeometry(forma(AGUA)).rotateX(-Math.PI / 2).toNonIndexed()]; return g;
}
