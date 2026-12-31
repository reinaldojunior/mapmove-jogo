// Ajudas para construir os lugares de serviço do parque (praças de alimentação, portões, Guarda, oficina, piquenique): quadro local de cada peça,
// letreiros numa imagem só, telhados, tijolinho, telha metálica, alambrado, carros parados, colisão por caixa e gente parada.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { V, pinta, caixa, barra, matPecas } from './pecas.js';
import { vestir, CAM } from './mundo.js';
import { estacionar } from '../src/carrosNovos.js';

// quadro local: u ao longo do rumo `ang` (no plano leste-sul), w à direita dele. A mesma conta vale para o grupo do Three.js
export const quadro = (x, z, ang) => { const c = Math.cos(ang), s = Math.sin(ang); return { x, z, ang, em: (u, w) => [x + c * u - s * w, z + s * u + c * w], local: (a, b) => [(a - x) * c + (b - z) * s, -(a - x) * s + (b - z) * c], poe(g) { g.position.set(x, 0, z); g.rotation.y = -ang; return g; }, matriz: (u, w, giro = 0, y = 0, e = 1) => new THREE.Matrix4().compose(V(x + c * u - s * w, y, z + s * u + c * w), new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), -ang - giro), V(e, e, e)) }; };
// caixa que barra quem anda: meio comprimento, meia largura
export const caixaDe = (q, u, w, l, a, giro = 0) => { const [x, z] = q.em(u, w); return { x, z, c: Math.cos(q.ang + giro), s: Math.sin(q.ang + giro), l: l / 2, w: a / 2 }; };
export const muroDe = ([ax, az], [bx, bz], esp = 0.12) => { const L = Math.hypot(bx - ax, bz - az); return { x: (ax + bx) / 2, z: (az + bz) / 2, c: (bx - ax) / L, s: (bz - az) / L, l: L / 2, w: esp / 2 }; };
export const cantos = (b, f = 0) => [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([i, j]) => { const u = i * (b.l + f), w = j * (b.w + f); return [b.x + b.c * u - b.s * w, b.z + b.s * u + b.c * w]; });
export const dentroDa = (b, x, z, f = 0) => { const u = (x - b.x) * b.c + (z - b.z) * b.s, w = -(x - b.x) * b.s + (z - b.z) * b.c; return Math.abs(u) < b.l + f && Math.abs(w) < b.w + f; };
export function empurraDe(caixas, corpo = 0.36) {
  const GR = new Map(), Q = 8; for (const b of caixas) { const r = Math.hypot(b.l, b.w) + corpo; for (let i = Math.floor((b.x - r) / Q); i <= Math.floor((b.x + r) / Q); i++) for (let j = Math.floor((b.z - r) / Q); j <= Math.floor((b.z + r) / Q); j++) { const k = i * 4096 + j; if (!GR.has(k)) GR.set(k, []); GR.get(k).push(b); } }
  return (p) => { const L = GR.get(Math.floor(p.x / Q) * 4096 + Math.floor(p.z / Q)); if (!L) return p; for (const b of L) { const dx = p.x - b.x, dz = p.z - b.z; let u = dx * b.c + dz * b.s, w = -dx * b.s + dz * b.c; const a = b.l + corpo, d = b.w + corpo; if (Math.abs(u) >= a || Math.abs(w) >= d) continue; if (a - Math.abs(u) < d - Math.abs(w)) u = (u < 0 ? -1 : 1) * a; else w = (w < 0 ? -1 : 1) * d; p.x = b.x + b.c * u - b.s * w; p.z = b.z + b.s * u + b.c * w; } return p; };
}

export const solta = (g) => { if (g.index) g = g.toNonIndexed(); for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'color', 'uv'].includes(k)) g.deleteAttribute(k); return g; };
const limpa = (g, uv) => { g = solta(g); if (!uv && g.attributes.uv) g.deleteAttribute('uv'); return g; };
export const malha = (L, mat = matPecas, uv = false) => { const m = new THREE.Mesh(mergeGeometries(L.map((g) => limpa(g, uv))), mat); m.castShadow = m.receiveShadow = true; return m; };
export function repete(L, mat, matrizes, cores, uv = false) { const m = new THREE.InstancedMesh(mergeGeometries(L.map((g) => limpa(g, uv))), mat, matrizes.length); matrizes.forEach((k, i) => m.setMatrixAt(i, k)); if (cores) cores.forEach((c, i) => m.setColorAt(i, new THREE.Color(c))); m.castShadow = m.receiveShadow = true; m.computeBoundingSphere(); return m; }

// ─── materiais ───
export const BARRO = 0xad6a42; // cor da telha de barro (a do quiosque, da guarita e do prédio da Guarda)
// telha de barro capa e canal em relevo, na conta: as colunas descem no rumo do caimento de cada água, então serve para qualquer telhado e para peça repetida
export function matTelha() { const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95 }); m.onBeforeCompile = (s) => { s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vP, vN2;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvP = position; vN2 = normal;');
  s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vP, vN2; float hb(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }').replace('#include <color_fragment>', `#include <color_fragment>
  float altoTelha = 0.0; { vec3 n = normalize(vN2); float h = length(n.xz); if (n.y > 0.2 && h > 0.03) { vec2 d = n.xz / h, q = vec2(dot(vP.xz, vec2(-d.y, d.x)) / 0.25, dot(vP.xz, d) / n.y / 0.42), f = fract(q), px = fwidth(q), id = floor(q); float lx = 1.0 - smoothstep(0.3, 0.9, px.x), ly = 1.0 - smoothstep(0.25, 0.8, px.y), onda = 0.5 - 0.5 * cos(f.x * 6.28318);
    float tom = (0.80 + 0.34 * hb(id)) * (0.90 + 0.20 * hb(vec2(id.x, 7.0))), faixa = 0.86 + 0.24 * hb(vec2(floor(q.x / 4.0), 3.0)); diffuseColor.rgb *= mix(faixa, tom, lx * ly) * mix(0.82, 0.48 + 0.66 * onda, lx) * mix(0.96, 1.0 - 0.5 * smoothstep(0.84, 0.97, f.y), ly); diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(0.72, 0.66, 0.62), 0.5 * smoothstep(0.62, 0.95, hb(id + 9.0)) * lx * ly); altoTelha = (0.055 * onda + 0.02 * f.y) * lx * ly; } }`).replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
  { vec3 sx = dFdx(-vViewPosition), sy = dFdy(-vViewPosition), a = cross(sy, normal), b = cross(normal, sx); float det = dot(sx, a) * faceDirection; normal = normalize(abs(det) * normal - sign(det) * (dFdx(altoTelha) * a + dFdy(altoTelha) * b)); }`); }; m.customProgramCacheKey = () => 'telhaDeBarro'; return m; }
export const matReboco = () => vestir(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1 }), CAM.concreto, 3, { forca: 0.3 });
export const matPiso = () => { const m = vestir(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95 }), CAM.concreto, 2.4, { forca: 0.8 }); m.polygonOffset = true; m.polygonOffsetFactor = m.polygonOffsetUnits = -2; return m; };
export const matBloquete = () => { const m = vestir(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95 }), CAM.bloquete, 2.6, { forca: 0.8 }); m.polygonOffset = true; m.polygonOffsetFactor = m.polygonOffsetUnits = -2; return m; };
// tijolinho à vista: fiadas de 7 cm com junta clara, na conta (serve para peça repetida); só nas faces em pé
export function matTijolo() { const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9 }); m.onBeforeCompile = (s) => { s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vP, vN2;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvP = position; vN2 = normal;');
  s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vP, vN2; float hb(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }').replace('#include <color_fragment>', `#include <color_fragment>
  if (abs(vN2.y) < 0.5) { vec2 q = vec2(abs(vN2.x) > abs(vN2.z) ? vP.z : vP.x, vP.y) / vec2(0.215, 0.07); float l = floor(q.y); q.x += mod(l, 2.0) * 0.5; vec2 f = fract(q), px = fwidth(q), id = vec2(floor(q.x), l); float lon = smoothstep(0.35, 1.0, max(px.x, px.y)), j = max(1.0 - smoothstep(0.03, 0.06 + px.x, min(f.x, 1.0 - f.x)), 1.0 - smoothstep(0.08, 0.16 + px.y, min(f.y, 1.0 - f.y)));
    diffuseColor.rgb = mix(diffuseColor.rgb * (0.80 + 0.36 * hb(id)), vec3(0.50, 0.42, 0.34), j * 0.7 * (1.0 - lon)); }`); }; m.customProgramCacheKey = () => 'tijolinho'; return m; }
const tela = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
let ONDA = null; // telha metálica: cinco ondas por metro, uv em metros
export const matOnda = () => { ONDA ||= new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.6, metalness: 0.1, side: THREE.DoubleSide, map: tela(128, 128, (g) => { for (let i = 0; i < 128; i++) { const k = 0.5 + 0.5 * Math.cos(i / 128 * Math.PI * 4), v = Math.round(120 + 135 * k); g.fillStyle = `rgb(${v},${v},${v})`; g.fillRect(i, 0, 1, 128); } g.fillStyle = 'rgba(70,50,35,.10)'; for (let i = 0; i < 26; i++) g.fillRect((i * 37) % 128, (i * 53) % 90, 1, 22 + i % 16); }) }); ONDA.map.wrapS = ONDA.map.wrapT = THREE.RepeatWrapping; ONDA.map.repeat.set(2.2, 0.35); return ONDA; };
let GRADE = null; // alambrado: losangos de 9 cm, uv em metros
const matGrade = () => { GRADE ||= new THREE.MeshStandardMaterial({ roughness: 0.7, metalness: 0.2, side: THREE.DoubleSide, transparent: true, depthWrite: false, map: (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'); g.strokeStyle = '#8c918f'; g.lineWidth = 4; for (let i = -2; i <= 4; i++) { g.moveTo(i * 64, 0); g.lineTo(i * 64 + 128, 128); g.moveTo(i * 64 + 128, 0); g.lineTo(i * 64, 128); } g.stroke(); const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(5.5, 5.5); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; })() }); return GRADE; };

// ─── telhados ─── (y = altura do beiral; l e a = medidas de fora, já com beiral)
const tri = (P, uv) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P.flatMap((p) => p), 3)); if (uv) g.setAttribute('uv', new THREE.Float32BufferAttribute(uv.flat(), 2)); g.computeVertexNormals(); return g; };
export function quatroAguas(l, a, y, H, cor) { l /= 2; a /= 2; const c = Math.max(0, l - a), A = [[-l, y, -a], [l, y, -a], [l, y, a], [-l, y, a], [-c, y + H, 0], [c, y + H, 0]]; return pinta(tri([[0, 4, 5], [0, 5, 1], [2, 5, 4], [2, 4, 3], [1, 5, 2], [3, 4, 0]].flat().map((i) => A[i])), cor); }
// uma água reta entre quatro cantos (a, b no beiral; c, d na cumeeira), com uv em metros para a telha metálica
export function agua(a, b, c, d, cor) { const L = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]), H = Math.hypot(d[0] - a[0], d[1] - a[1], d[2] - a[2]), g = tri([a, c, b, a, d, c], [[0, 0], [L, H], [L, 0], [0, 0], [0, H], [L, H]]), k = pinta(g.clone(), cor); k.setAttribute('uv', g.attributes.uv); return k; }

// piso de contorno livre [x, z], já em coordenadas do mapa
export const pisoDe = (p, y, cor) => { const f = new THREE.Shape(); p.forEach(([x, z], i) => (i ? f.lineTo(x, -z) : f.moveTo(x, -z))); return pinta(new THREE.ShapeGeometry(f).rotateX(-Math.PI / 2).translate(0, y, 0), cor); };

// ─── letreiros: todas as placas de um lugar numa imagem só. lista: { t, w, h, fundo, cor, m: Matrix4 } (a placa olha para +z) ───
export function letreiros(lista) {
  const chave = (o) => [o.t, o.fundo, o.cor, (o.w / o.h).toFixed(1)].join('|'), K = [...new Set(lista.map(chave))], n = Math.ceil(K.length / 2), N = 2 ** Math.ceil(Math.log2(Math.max(1, n))), W = 1024, h = 64, H = N * h, t = tela(W, H, (g) => { g.textAlign = 'center'; g.textBaseline = 'middle'; K.forEach((k, i) => { const o = lista.find((q) => chave(q) === k), x = (i % 2) * 512, y = (i >> 1) * h, r = o.w / o.h; g.save(); g.beginPath(); g.rect(x, y, 512, h); g.clip(); g.fillStyle = o.fundo || '#1f5a3c'; g.fillRect(x, y, 512, h); g.translate(x + 256, y + h / 2); g.scale(512 / (h * r), 1); g.fillStyle = o.cor || '#fff'; const L = h * r, linhas = o.t.split('\n'), q = h / linhas.length; let f = q * 0.7; g.font = `800 ${f}px system-ui, sans-serif`; f *= Math.min(1, L * 0.92 / Math.max(...linhas.map((s) => g.measureText(s).width))); g.font = `800 ${f}px system-ui, sans-serif`; linhas.forEach((s, j) => g.fillText(s, 0, (j - (linhas.length - 1) / 2) * q + f * 0.05)); g.restore(); }); });
  const L = lista.map((o) => { const i = K.indexOf(chave(o)), g = new THREE.PlaneGeometry(o.w, o.h), u = g.attributes.uv; for (let k = 0; k < u.count; k++) u.setXY(k, ((i % 2) + 0.004 + u.getX(k) * 0.992) / 2, 1 - ((i >> 1) + 0.03 + (1 - u.getY(k)) * 0.94) / N); return g.applyMatrix4(o.m); });
  const m = new THREE.Mesh(mergeGeometries(L), new THREE.MeshStandardMaterial({ map: t, roughness: 0.65 })); m.receiveShadow = true; return m;
}
export const onde = (x, y, z, giro = 0) => new THREE.Matrix4().makeRotationY(giro).setPosition(x, y, z);

// ─── alambrado com mourões de concreto, como na foto da calçada do parque ─── pts em metros do mapa; vãos ficam de fora: passe um trecho por vez
export function alambrado(trechos, alto = 2.1, cor = 0xaaa294) {
  const postes = [], G = [], caixas = []; for (const [a, b] of trechos) { const L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (L < 0.3) continue; const n = Math.max(1, Math.round(L / 2.6)), ang = Math.atan2(b[1] - a[1], b[0] - a[0]); caixas.push(muroDe(a, b)); for (let i = 0; i <= n; i++) { const x = a[0] + (b[0] - a[0]) * i / n, z = a[1] + (b[1] - a[1]) * i / n; postes.push(new THREE.Matrix4().makeRotationY(-ang).setPosition(x, 0, z)); }
    const g = new THREE.PlaneGeometry(L, alto - 0.08), u = g.attributes.uv; for (let k = 0; k < u.count; k++) u.setXY(k, u.getX(k) * L, u.getY(k) * alto); G.push(g.applyMatrix4(onde((a[0] + b[0]) / 2, alto / 2, (a[1] + b[1]) / 2, -ang))); }
  const g = new THREE.Group(), m = new THREE.Mesh(mergeGeometries(G), matGrade()); m.receiveShadow = true; const P = [pinta(new THREE.BoxGeometry(0.1, alto + 0.05, 0.1).translate(0, alto / 2, 0), cor), pinta(new THREE.BoxGeometry(0.1, 0.36, 0.1).rotateX(0.7).translate(0, alto + 0.14, 0.1), cor)]; g.add(m, repete(P, matPecas, postes)); return { g, caixas };
}

// ─── carros parados: os seis modelos comuns do jogo (src/carrosNovos.js). lista: [x, z, rumo, cor]; `faixa` = viatura da guarda, com faixa nessa cor e luzes no teto ───
export function carros(lista, { faixa = null } = {}) { return { g: estacionar(lista, { faixa }), caixas: lista.map(([x, z, r]) => caixaDe(quadro(x, z, r), 0, 0, 4.2, 1.8)) }; }

// ─── gente parada: [x, z, rumo, clipe, criança, cor, pessoa, altura do piso]; entra na lista do povo, que cuida de mostrar só quem está perto e na tela ───
export function povoar(povo, L, parte = 1) {
  const b = povo.parados[0]; if (!b) return; const H = ['m002', 'm019', 'm012', 'm026', 'm007'], M = ['f001', 'f006', 'f022', 'f013', 'f012'];
  L.filter((_, i) => (i * 0.618) % 1 < parte).forEach(([x, z, ang, clipe, crianca, cor, quem, y = 0], i) => { const f = quem ? quem[0] === 'f' : i % 2 === 1, id = quem || (crianca ? ['cf001', 'cm012'][i % 2] : (f ? M : H)[(i * 3 + (i >> 2)) % 5]), g = id === 'cm012' || id[0] === 'm' ? 'm' : 'f', s = /^sit|chao|estica/.test(clipe);
    povo.parados.push({ ...b, id, x, z, y, ang, clipe: `${g}_${clipe}`, clipe2: `${g}_wave_01`, senta: s, fixo: clipe === 'serve', correndo: false, encosta: 0, mistura: 0, vel: 0.92 + (i * 0.37) % 0.16, fase: (i * 0.29) % 1, esc: crianca ? 0.84 : 1, m: new THREE.Matrix4(), cor: new THREE.Color(cor ?? [0xd93434, 0x2a78cf, 0xf0b428, 0x20a6a6, 0xe0588f, 0xf4f1ea, 0x7e4cba, 0x39424e, 0x2a9d62][(i * 5) % 9]) }); });
}
