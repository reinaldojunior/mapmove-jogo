// Em volta do Parque Ecológico: arbustos coloridos do canteiro da avenida do oeste, árvores da calçada de lá e os bairros nos morros dos dois lados.
// VISTO: imagens de drone sem data, com a pista ainda azul (cores e lugar dos arbustos, telhados vermelhos ao norte, comércio e casas claras subindo o morro ao sul).
// APROXIMADO: cada casa (lugar, tamanho e cor são sorteio nosso); a altura dos morros vem do satélite (alturas.js).
import * as THREE from 'three';
import { curvaAv, HORIZ } from './entorno.js';
import { copaPintada, TONS_COPA } from './horizonte.js';
import { eixoOeste } from './oeste.js';
import { ARBUSTOS_LOJAS } from './lojas.js';
import { ARBUSTOS_COMERCIO, calcadas } from './comercio.js';
import { fimNorte, soloLonge, solo } from './relevo.js';
import { livreNorte } from './avenida-norte-lugares.js';
import { ARVORES_BAIRRO } from './bairro.js';

const rnd = (i, k) => { const v = Math.sin((i + 1) * 78.23 + k * 37.7) * 43758.5453; return v - Math.floor(v); };
// calçada do outro lado da avenida do oeste: quaresmeira, primavera e copa verde: [x, z, raio, altura, forma, tinta]
export const ARVORES_AVENIDA = [[-46, 3, 5.2, 0], [-35, 4, 4.6, 1], [-22, 3.4, 3.2, 2], [-11, 4.6, 6, 1], [3, 4, 4.4, 0], [14, 4.4, 5.6, 1], [27, 3.6, 4.6, 0], [40, 4.8, 5.4, 2], [51, 4, 4, 1]].map(([z, d, r, t]) => [eixoFora(z) - d, z, r, 6 + r * 0.5, t === 1 ? 3 : 4, [[0.62, 0.36, 0.9], [0.56, 0.64, 0.38], [1.15, 0.5, 0.42]][t]]);
function eixoFora(z) { const k = 42 - Math.min(z, 42); return -62.4 + 0.0025 * k + 0.000847 * k * k - 38; }
// arbustos do canteiro central, em trechos: [z de, z até, cor]
const TRECHOS = [[-140, -118, 0x9c2436], [-74, -62, 0x9c2436], [-50, -41, 0xa8263a], [-35, -26, 0xa8263a], [-22, -15, 0xc39a2c], [-10, -1, 0xb02a3c], [8, 12, 0xc39a2c], [17, 23, 0x7c2436], [40, 48, 0x8e2838]];

export function criarCidade(nivel = 0) {
  const g = new THREE.Group(), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), UP = new THREE.Vector3(0, 1, 0), P = new THREE.Vector3(), E = new THREE.Vector3(), C = new THREE.Color(); g.name = 'cidade';
  const inst = (geo, mat, L, sombra) => { const m = new THREE.InstancedMesh(geo, mat, L.length); L.forEach((o, i) => { m.setMatrixAt(i, M.compose(P.set(o.x, o.y, o.z), Q.setFromAxisAngle(UP, o.a || 0), E.set(o.w, o.h, o.d))); m.setColorAt(i, C.set(o.c).multiplyScalar(o.t || 1)); }); m.castShadow = !!sombra; m.receiveShadow = true; m.computeBoundingSphere(); g.add(m); return m; };
  // ── arbustos: folhas soltas em meia bola
  { const F = [], N = [], n = [90, 60, 36][nivel] ?? 36, v = new THREE.Vector3(), u = new THREE.Vector3(), w = new THREE.Vector3(); for (let i = 0; i < n; i++) { const a = rnd(i, 1) * 6.283, y = rnd(i, 2), h = Math.sqrt(1 - y * y), k = 0.7 + rnd(i, 3) * 0.3; v.set(Math.cos(a) * h, y, Math.sin(a) * h); u.set(rnd(i, 4) - 0.5, rnd(i, 5) - 0.5, rnd(i, 6) - 0.5).cross(v).normalize(); w.crossVectors(v, u).addScaledVector(v, 0.4); for (const [s, t] of [[-1, -1], [1, -1], [0, 1.3]]) { F.push(v.x * k + (u.x * s + w.x * t) * 0.2, Math.max(0, v.y * k + (u.y * s + w.y * t) * 0.2), v.z * k + (u.z * s + w.z * t) * 0.2); N.push(v.x, v.y + 0.3, v.z); } }
    const b = new THREE.BufferGeometry(); b.setAttribute('position', new THREE.Float32BufferAttribute(F, 3)); b.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); const L = []; let i = 0; for (const [a, z1, c] of TRECHOS) for (let z = a; z < z1; z += 1.15, i++) { const x = eixoOeste(Math.min(42, z)) - 15.9 + (rnd(i, 7) - 0.5) * 0.5, r = 0.62 + rnd(i, 8) * 0.3; L.push({ x, y: solo(x, z) + 0.1, z, a: i, w: r, h: r * (1.1 + rnd(i, 9) * 0.5), d: r, c: i % 6 ? c : 0x56703a, t: 0.8 + rnd(i, 10) * 0.45 }); }
    for (const [x, z, r, c] of ARBUSTOS_LOJAS) L.push({ x, y: solo(x, z) + 0.24, z, a: i++, w: r, h: r * 1.15, d: r, c, t: 0.85 + rnd(i, 10) * 0.35 });
    for (const [x, z, r, c] of ARBUSTOS_COMERCIO) L.push({ x, y: solo(x, z) + calcadas(x, z, curvaAv) + 0.1, z, a: i++, w: r, h: r * 1.15, d: r, c, t: 0.85 + rnd(i, 10) * 0.35 });
    inst(b, new THREE.MeshStandardMaterial({ roughness: 0.9, side: THREE.DoubleSide }), L, true); }
  // ── bairros: quadras de casas em fileiras ao longo do morro, uma rua a cada duas fileiras
  const casas = [], telhas = [], lajes = [], perto = (x, z) => Math.hypot(x - HORIZ[0], z - HORIZ[1]) < 415, CL = [0xefe9dc, 0xe6dcc8, 0xf4f1ea, 0xd9c4a2, 0xe9d3b4, 0xcfd3d2], TE = [0xb5573a, 0xa84e34, 0xc26a45, 0x9c5a44]; let n = 0;
  const casa = (x, z, w, d, h, c, telha, a) => { const y = soloLonge(x, z); casas.push({ x, y: y + h / 2 - 1.5, z, w, h: h + 3, d, c, a }); if (telha) telhas.push({ x, y: y + h + 0.9, z, w: w + 0.9, h: 1.8, d: d + 0.9, c: telha, t: 0.85 + rnd(n, 11) * 0.3, a }); else lajes.push({ x, y: y + h + 0.1, z, w: w + 0.3, h: 0.5, d: d + 0.3, c: 0xb9bcba, a }); };
  for (let f = 0; f < 12; f++) for (let x = -260; x < 560; x += 12, n++) { const z = Math.min(-152, fimNorte(x) - 26 - (x > 240 ? 12 : 0)) - f * 13 - (f >> 1) * 8 - rnd(n, 1) * 2, a = rnd(n, 2); if (!perto(x, z) || a < 0.1 || ((x + 260) / 12) % 9 === 8 || !livreNorte(x + 1, z, 5.4) /* ruas, terreno vazio e prédios de avenida-norte-lugares.js */) continue; const alto = a > 0.93; casa(x + rnd(n, 3) * 2, z, 9 + rnd(n, 4) * 2.4, 9 + rnd(n, 5) * 2, alto ? 9 : 3.4 + (rnd(n, 6) > 0.6 ? 2.6 : 0), CL[n * 5 % 6], alto || rnd(n, 7) > 0.85 ? 0 : TE[n % 4], 0); }
  for (let f = 0; f < 12; f++) for (let x = -250; x < 560; x += 12.5, n++) { const z = curvaAv(x) + 74 + f * 13.5 + (f >> 1) * 8 + rnd(n, 1) * 2, a = rnd(n, 2), aqui = x > -118; /* daqui para leste o bairro é lote por lote (bairro.js) */ if (!perto(x, z) || a < 0.1 || aqui || Math.round((x + 250) / 12.5) % 9 === 8) continue; const com = f < 2; casa(x + rnd(n, 3) * 2, z, (com ? 10.5 : 9) + rnd(n, 4) * 2, 9.5 + rnd(n, 5) * 2, com ? 5 + rnd(n, 6) * 3 : 3.4 + (rnd(n, 6) > 0.5 ? 2.8 : 0), CL[n * 5 % 6], com || rnd(n, 7) > 0.5 ? 0 : TE[n % 4], 0); }
  const cor = () => new THREE.MeshStandardMaterial({ roughness: 0.95 }), caixa = new THREE.BoxGeometry(1, 1, 1); inst(caixa, cor(), casas); inst(new THREE.ConeGeometry(0.7071, 1, 4, 1).rotateY(Math.PI / 4), cor(), telhas); inst(caixa, cor(), lajes);
  g.userData.casas = casas; // as janelas que acendem de noite
  // copas de rua entre as casas: cartões virados para a câmera, com copa pintada (horizonte.js); 2 triângulos cada uma
  { const px = nivel ? 64 : 128, c = document.createElement('canvas'); c.width = px * 4; c.height = px * 2; const k = c.getContext('2d'); for (let i = 0; i < 8; i++) k.drawImage(copaPintada(px, TONS_COPA[i], i + 40), (i % 4) * px, (i >> 2) * px); const map = new THREE.CanvasTexture(c); map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 4;
    const L = []; for (let i = 0; i < 620; i++) { const x = -250 + rnd(i, 31) * 800, s = i % 2, z = s ? curvaAv(x) + 70 + rnd(i, 32) * 170 : fimNorte(x) - 36 - rnd(i, 32) * 190, r = 2.6 + rnd(i, 33) * 2.6; if (perto(x, z) && !(s && x > -114) && (s || livreNorte(x, z, 1.4))) L.push([x, soloLonge(x, z) - 0.3, z, r * 2.5, r * 2.3 + 1, i % 23 === 0 ? 7 : i % 7]); } ARVORES_BAIRRO.forEach(([x, z, r], i) => L.push([x, soloLonge(x, z) - 0.3, z, r * 2.5, r * 2.3 + 1, i % 7]));
    const p = new THREE.PlaneGeometry(1, 1).translate(0, 0.5, 0), q = new THREE.InstancedBufferGeometry(); q.index = p.index; for (const n of ['position', 'normal', 'uv']) q.setAttribute(n, p.attributes[n]); q.setAttribute('aPos', new THREE.InstancedBufferAttribute(new Float32Array(L.flatMap((o) => o.slice(0, 3))), 3)); q.setAttribute('aTam', new THREE.InstancedBufferAttribute(new Float32Array(L.flatMap((o) => o.slice(3))), 3)); q.instanceCount = L.length;
    const m = new THREE.MeshStandardMaterial({ map, color: new THREE.Color(1.5, 1.6, 1.3), roughness: 1, alphaTest: 0.4 }); m.alphaToCoverage = true; m.customProgramCacheKey = () => 'copas-da-cidade-2'; m.onBeforeCompile = (s) => { s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 aPos, aTam;').replace('#include <beginnormal_vertex>', 'vec3 pra = normalize(vec3(cameraPosition.x - aPos.x, 0.0, cameraPosition.z - aPos.z)); vec3 objectNormal = normalize(pra * 0.5 + vec3(0.0, 0.9, 0.0));').replace('#include <begin_vertex>', 'float alt = smoothstep(0.35, 0.9, normalize(cameraPosition - aPos).y); /* vista do alto: o cartão deita para mostrar a copa, senão some de perfil */ vec3 transformed = aPos + vec3(pra.z, 0.0, -pra.x) * position.x * aTam.x + vec3(-pra.x * alt, 1.0 - alt * 0.75, -pra.z * alt) * position.y * aTam.y + (pra * 0.5 + vec3(0.0, 0.45, 0.0)) * alt * aTam.y; vMapUv = vec2(mod(aTam.z, 4.0) + 0.01 + uv.x * 0.98, 1.0 - floor(aTam.z / 4.0) + 0.01 + uv.y * 0.98) / vec2(4.0, 2.0);'); };
    const o = new THREE.Mesh(q, m); o.frustumCulled = false; o.name = 'copas da cidade'; g.add(o); }
  return g;
}
