// Modelos das surpresas da Corrida de Campinas feitos no código (blocos, cilindros e cascos de seções, low-poly, sem
// marca nem logo): caravela com velas latinas (a cruz vermelha da Ordem de Cristo é a das caravelas portuguesas),
// pedalinho de cisne, ganso, capivara (em pé pastando e deitada), concha acústica com palco, músicos da banda,
// planetário, relógio de sol com a sombra do ponteiro, barraca de caldo de cana e água de coco, bonde aberto, trilho
// com os postes do fio e o chafariz.
// Cada modelo é uma malha só com cores por vértice (1 desenho), menos as velas (textura da cruz, balançam), os músicos
// (cada um balança no seu tempo) e a coluna d'água do chafariz (transparente).
// Frente dos veículos e bichos para +x (chão ou linha d'água em y = 0); as construções olham para −z (a rua).
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { juntar, malhaDe, matCores, matCoresDuplo } from './americanaModelos.js';

const GEO = {
  caixa: new THREE.BoxGeometry(1, 1, 1),
  cil: new THREE.CylinderGeometry(1, 1, 1, 10),
  cil16: new THREE.CylinderGeometry(1, 1, 1, 16),
  cil24: new THREE.CylinderGeometry(1, 1, 1, 24),
  cil6: new THREE.CylinderGeometry(1, 1, 1, 6),
  esfera: new THREE.SphereGeometry(1, 10, 7),
  bola: new THREE.SphereGeometry(1, 7, 5),
  cone: new THREE.ConeGeometry(1, 1, 10),
  sorriso: new THREE.TorusGeometry(1, 0.22, 4, 8, Math.PI)
};
export { matCores };

const cx = (cor, x, y, z, sx, sy, sz, r) => [GEO.caixa, cor, [x, y, z], [sx, sy, sz], r];
const esf = (cor, x, y, z, sx, sy, sz, r, geo = GEO.esfera) => [geo, cor, [x, y, z], [sx, sy, sz], r];
const cil = (cor, x, y, z, raio, h, geo = GEO.cil) => [geo, cor, [x, y, z], [raio, h, raio]];
const cilZ = (cor, x, y, z, raio, comp, geo = GEO.cil16) => [geo, cor, [x, y, z], [raio, comp, raio], [Math.PI / 2, 0, 0]];
const _q = new THREE.Quaternion(), _e = new THREE.Euler(), _u = new THREE.Vector3(), _y = new THREE.Vector3(0, 1, 0);
// cilindro (ou cone) de `a` até `b`
function entre(cor, a, b, raio, geo = GEO.cil) {
  _u.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
  const L = _u.length();
  _e.setFromQuaternion(_q.setFromUnitVectors(_y, _u.normalize()));
  return [geo, cor, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], [raio, L, raio], [_e.x, _e.y, _e.z]];
}
// peças de um grupo posto em `pos` e girado (giro em z, como a cabeça da capivara baixando para pastar, ou em y)
const _qp = new THREE.Quaternion(), _qg = new THREE.Quaternion(), _v = new THREE.Vector3();
function transformar(pecas, [ox, oy, oz], qg) {
  return pecas.map(([g, cor, [x, y, z], e, r = [0, 0, 0]]) => {
    _v.set(x, y, z).applyQuaternion(qg);
    _qp.setFromEuler(_e.set(...r)).premultiply(qg);
    _e.setFromQuaternion(_qp);
    return [g, cor, [ox + _v.x, oy + _v.y, oz + _v.z], e, [_e.x, _e.y, _e.z]];
  });
}
const noGrupo = (pecas, pos, giroZ) => transformar(pecas, pos, _qg.setFromAxisAngle(new THREE.Vector3(0, 0, 1), giroZ).clone());
const girarY = (pecas, pos, giro) => transformar(pecas, pos, new THREE.Quaternion().setFromAxisAngle(_y, giro));
export { girarY }; // o main.js põe os carrinhos e a pedra da tartaruga no lugar com ela
// geometria com cores por vértice a partir de triângulos [[p0, p1, p2, cor], ...] (normais por face)
function triangulos(lista) {
  const pos = [], cor = [], c = new THREE.Color();
  for (const [a, b, d, k] of lista) { c.set(k); for (const p of [a, b, d]) { pos.push(...p); cor.push(c.r, c.g, c.b); } }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(cor, 3));
  g.computeVertexNormals();
  return g;
}
const juntarTudo = (geos) => { const g = mergeGeometries(geos); g.computeBoundingSphere(); return g; };
function malhaDupla(geo) { const m = new THREE.Mesh(geo, matCoresDuplo); m.castShadow = true; m.receiveShadow = true; return m; }

// ─── gente (anônima, sorrindo): cabeça com cabelo, olhos e sorriso, olhando para −z ───
const PELES = [0xf1c27d, 0xe0ac69, 0xc68642, 0x8d5524];
const CABELOS = [0x2b1d14, 0x4a2f1c, 0x111111, 0x7a5230];
function cabeca(x, y, z, pele, cabelo, r = 0.14) {
  return [
    esf(pele, x, y, z, r, r * 1.08, r),
    esf(cabelo, x, y + r * 0.35, z + r * 0.18, r * 1.04, r * 0.8, r * 0.95),
    esf(0x1a1a1a, x - r * 0.36, y + r * 0.12, z - r * 0.9, r * 0.11, r * 0.13, r * 0.08, undefined, GEO.bola),
    esf(0x1a1a1a, x + r * 0.36, y + r * 0.12, z - r * 0.9, r * 0.11, r * 0.13, r * 0.08, undefined, GEO.bola),
    [GEO.sorriso, 0x8a2f2a, [x, y - r * 0.22, z - r * 0.93], [r * 0.34, r * 0.34, r * 0.34], [0, 0, Math.PI]]
  ];
}

// ─── CARAVELA ───
// casco feito de seções (da popa, x = −comp/2, à proa), tolda alta na popa, gurupés, três mastros com velas latinas
// (a verga inclinada, a ponta da frente baixa) e cordame. Linha d'água em y = 0. Devolve { grupo, balanco, velas }:
// `balanco` é o grupo que balança na água; `velas.balancar(t, vento)` enche e mexe as velas
const MADEIRA = 0x6b4428, MADEIRA_CLARA = 0xc9a46a, MADEIRA_ESC = 0x2e1f14, CASCO_BAIXO = 0x3a2618, CONVES = 0xa9824f, MASTRO = 0x5a3b22;
export function caravela({ comp = 20, larg = 6 } = {}) {
  const L = comp, W = larg, N = 16;
  const meia = (t) => (W / 2) * (t < 0.42 ? 0.8 + 0.2 * Math.sin((t / 0.42) * Math.PI / 2) : Math.max(0, Math.cos(((t - 0.42) / 0.58) * Math.PI / 2)) ** 0.7);
  const borda = (t) => (t < 0.5 ? 2.0 + 1.5 * (1 - t / 0.5) ** 2 : 2.0 + 0.9 * ((t - 0.5) / 0.5) ** 2);
  const xDe = (t) => -L / 2 + t * L;
  // seção: de bombordo (z−) a boreste (z+), cada faixa com a sua cor
  const secao = (t) => {
    const w = meia(t), h = borda(t), x = xDe(t);
    const lado = [[w, h], [w, h - 0.35], [w * 1.02, 1.45], [w * 1.02, 1.15], [w * 0.9, 0], [w * 0.55, -0.9]];
    return [...lado.map(([z, y]) => [x, y, -z]), [x, -1.5 + 0.3 * t, 0], ...lado.reverse().map(([z, y]) => [x, y, z])];
  };
  const CORES_FAIXA = [MADEIRA_CLARA, MADEIRA, MADEIRA_ESC, MADEIRA, CASCO_BAIXO, CASCO_BAIXO];
  const tris = [];
  let ant = secao(0);
  // espelho da popa (transom)
  const meio = [xDe(0), 0.9, 0];
  for (let j = 0; j < ant.length - 1; j++) tris.push([meio, ant[j], ant[j + 1], MADEIRA]);
  for (let i = 1; i <= N; i++) {
    const t = i / N, cur = secao(t);
    for (let j = 0; j < cur.length - 1; j++) {
      const k = j < 6 ? CORES_FAIXA[j] : CORES_FAIXA[11 - j];
      tris.push([ant[j], cur[j], cur[j + 1], k], [ant[j], cur[j + 1], ant[j + 1], k]);
    }
    // convés (um pouco abaixo da borda)
    const a0 = [ant[0][0], ant[0][1] - 0.3, ant[0][2]], a1 = [ant.at(-1)[0], ant.at(-1)[1] - 0.3, ant.at(-1)[2]];
    const c0 = [cur[0][0], cur[0][1] - 0.3, cur[0][2]], c1 = [cur.at(-1)[0], cur.at(-1)[1] - 0.3, cur.at(-1)[2]];
    tris.push([a0, c0, c1, CONVES], [a0, c1, a1, CONVES]);
    ant = cur;
  }
  const casco = triangulos(tris);
  const p = [];
  // tolda (castelo da popa) com janelinhas, balaústre e lanterna
  const t1 = 0.23, hPopa = borda(0);
  p.push(cx(0x7a4e2c, xDe(0) + 2.4, 3.4, 0, 4.4, 2.4, W * 0.78));
  p.push(cx(MADEIRA_CLARA, xDe(0) + 2.4, 4.65, 0, 4.6, 0.12, W * 0.8));
  for (const z of [-1, 1]) for (let k = 0; k < 5; k++) p.push(cx(MADEIRA_CLARA, xDe(0) + 0.5 + k * 0.95, 5.0, z * W * 0.38, 0.08, 0.6, 0.08));
  for (const z of [-1, 1]) p.push(cx(MADEIRA_CLARA, xDe(0) + 2.4, 5.3, z * W * 0.38, 4.4, 0.08, 0.08));
  p.push(cx(0x2a2420, xDe(t1) + 0.02, 3.3, 0, 0.06, 1.2, 0.9)); // porta da tolda
  for (const z of [-0.9, 0.9]) p.push(cx(0xf0d890, xDe(0) - 0.04, 3.2, z, 0.06, 0.45, 0.45)); // janelas da popa
  p.push(cil(0x2a2420, xDe(0) + 0.4, 5.6, 0, 0.12, 0.9), esf(0xf6d36a, xDe(0) + 0.4, 6.15, 0, 0.2, 0.28, 0.2)); // lanterna
  // gurupés e o cabo da âncora (ancorada)
  const hProa = borda(1);
  p.push(entre(MASTRO, [L / 2 - 1.2, hProa - 0.2, 0], [L / 2 + 3.4, hProa + 1.2, 0], 0.13));
  p.push(entre(0x3b2f24, [L / 2 - 0.6, hProa - 0.4, 0.55], [L / 2 + 4.5, 0.02, 1.6], 0.04, GEO.cil6));
  // mastros, vergas, cesto da gávea, flâmulas e enxárcias
  const MASTROS = [{ x: 5.6, h: 11.5 }, { x: 0.6, h: 14 }, { x: -4.4, h: 10 }];
  const velas = [];
  for (const m of MASTROS) {
    const yc = borda((m.x + L / 2) / L) - 0.3, topo = yc + m.h;
    p.push(cil(MASTRO, m.x, yc + m.h / 2, 0, 0.17, m.h));
    p.push(cx(0xb3261e, m.x - 0.55, topo + 0.25, 0, 1.0, 0.36, 0.03)); // flâmula
    if (m.h > 13) p.push(cil(0x7a4e2c, m.x, topo - 2.3, 0, 0.55, 0.6, GEO.cil16));
    // verga latina: cruza o mastro a 70% da altura, inclinada 56°, a ponta da frente baixa
    const Lv = m.h * 1.08, ang = (56 * Math.PI) / 180, cruza = yc + m.h * 0.7, fr = 0.38;
    const A = [m.x + fr * Lv * Math.cos(ang), cruza - fr * Lv * Math.sin(ang), 0.32];
    const B = [m.x - (1 - fr) * Lv * Math.cos(ang), cruza + (1 - fr) * Lv * Math.sin(ang), 0.32];
    const C = [m.x - m.h * 0.42, yc + 1.4, 0.32];
    p.push(entre(MASTRO, [A[0], A[1], 0.2], [B[0], B[1], 0.2], 0.09));
    velas.push([A, B, C]);
    for (const z of [-1, 1]) p.push(entre(0x3b2f24, [m.x, topo - 1, 0], [m.x - 0.8, yc + 0.3, z * meia((m.x + L / 2) / L) * 0.95], 0.025, GEO.cil6));
  }
  const resto = juntar(p);
  const geoCasco = juntarTudo([casco, resto]);
  const balanco = new THREE.Group();
  balanco.add(malhaDupla(geoCasco));
  const v = velasLatinas(velas);
  balanco.add(v.malha);
  const grupo = new THREE.Group();
  grupo.add(balanco);
  return { grupo, balanco, velas: v };
}

// textura das velas: pano cru com a cruz da Ordem de Cristo (vermelha com a cruz branca fina dentro), no meio
let texVela = null;
function texturaVela() {
  if (texVela || typeof document === 'undefined') return texVela;
  const c = document.createElement('canvas'); c.width = c.height = 256;
  const g = c.getContext('2d');
  g.fillStyle = '#f1e7cf'; g.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 32) { g.fillStyle = 'rgba(120,100,70,0.12)'; g.fillRect(0, y, 256, 2); } // costuras do pano
  const braco = (rot) => {
    g.save(); g.translate(128, 128); g.rotate(rot);
    g.beginPath(); g.moveTo(-13, -10); g.lineTo(13, -10); g.lineTo(30, -66); g.lineTo(-30, -66); g.closePath();
    g.fillStyle = '#c4161c'; g.fill();
    g.fillStyle = '#ffffff'; g.fillRect(-3, -60, 6, 52);
    g.restore();
  };
  for (let k = 0; k < 4; k++) braco((k * Math.PI) / 2);
  g.fillStyle = '#c4161c'; g.fillRect(118, 118, 20, 20);
  g.fillStyle = '#ffffff'; g.fillRect(125, 104, 6, 48); g.fillRect(104, 125, 48, 6);
  texVela = new THREE.CanvasTexture(c);
  texVela.colorSpace = THREE.SRGBColorSpace;
  texVela.anisotropy = 4;
  return texVela;
}
let matVela = null;
const materialVela = () => (matVela ||= new THREE.MeshStandardMaterial({ map: texturaVela(), roughness: 0.95, side: THREE.DoubleSide }));

// velas latinas: triângulos [A (ponta de baixo da verga), B (ponta de cima), C (escota)] em grade de 6 divisões; a
// cruz fica no centro de cada vela. `balancar` enche a vela (zero na verga e nas pontas) e faz ondinhas
function velasLatinas(tris) {
  const D = 6, pos = [], uv = [], base = [], peso = [];
  tris.forEach(([A, B, C], iv) => {
    const cxm = (A[0] + B[0] + C[0]) / 3, cym = (A[1] + B[1] + C[1]) / 3;
    const ext = Math.max(...[A, B, C].map((p) => Math.hypot(p[0] - cxm, p[1] - cym))) * 1.5;
    const ponto = (i, j) => { // i passos de A para B, j de A para C
      const u = i / D, w = j / D, lc = w;
      const x = A[0] + u * (B[0] - A[0]) + w * (C[0] - A[0]), y = A[1] + u * (B[1] - A[1]) + w * (C[1] - A[1]);
      return { p: [x, y, A[2]], uv: [0.5 + (x - cxm) / ext, 0.5 + (y - cym) / ext], w: 4 * lc * (1 - lc), f: iv * 1.9 + u * 3 };
    };
    for (let i = 0; i < D; i++) for (let j = 0; j < D - i; j++) {
      const q = [[ponto(i, j), ponto(i + 1, j), ponto(i, j + 1)]];
      if (i + j < D - 1) q.push([ponto(i + 1, j), ponto(i + 1, j + 1), ponto(i, j + 1)]);
      for (const t of q) for (const v of t) { pos.push(...v.p); base.push(...v.p); uv.push(...v.uv); peso.push(v.w, v.f); }
    }
  });
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  geo.computeVertexNormals(); geo.computeBoundingSphere();
  const malha = new THREE.Mesh(geo, materialVela());
  malha.castShadow = true;
  const b = new Float32Array(base), w = new Float32Array(peso), p = geo.attributes.position.array;
  return {
    malha,
    balancar(t, vento = 0.5) {
      for (let i = 0, n = p.length / 3; i < n; i++) {
        const k = w[i * 2], f = w[i * 2 + 1];
        const cheia = (0.5 + vento * 0.9) * (0.85 + 0.15 * Math.sin(t * 1.3 + f * 0.4));
        p[i * 3 + 2] = b[i * 3 + 2] + k * (cheia + 0.08 * (1 + vento) * Math.sin(t * 5.5 + f));
      }
      geo.attributes.position.needsUpdate = true;
      geo.computeVertexNormals();
    }
  };
}

// ─── BICHOS E PEDALINHOS (frente para +x) ───
// pedalinho de cisne branco: casco, banco azul, asas levantadas atrás, pescoço em S, cabeça com bico laranja.
// Linha d'água em y = 0
export function geometriaPedalinho() {
  const B = 0xf6f6f2;
  return juntar([
    esf(B, 0, 0.12, 0, 1.25, 0.5, 0.8),
    cx(0x2f6fd0, -0.15, 0.5, 0, 0.9, 0.14, 0.95), cx(0x2f6fd0, -0.62, 0.82, 0, 0.12, 0.55, 0.95),
    esf(B, -0.45, 0.6, 0.66, 0.8, 0.34, 0.13, [0, 0, 0.35]), esf(B, -0.45, 0.6, -0.66, 0.8, 0.34, 0.13, [0, 0, 0.35]),
    [GEO.cone, B, [-1.12, 0.72, 0], [0.22, 0.6, 0.3], [0, 0, 0.9]],
    entre(B, [0.72, 0.4, 0], [0.98, 1.05, 0], 0.13), entre(B, [0.98, 1.05, 0], [0.86, 1.55, 0], 0.11),
    esf(B, 0.95, 1.63, 0, 0.19, 0.15, 0.14),
    [GEO.cone, 0xf08a1c, [1.2, 1.6, 0], [0.06, 0.24, 0.06], [0, 0, -Math.PI / 2]],
    esf(0x1a1a1a, 1.06, 1.69, 0.1, 0.03, 0.03, 0.03, undefined, GEO.bola), esf(0x1a1a1a, 1.06, 1.69, -0.1, 0.03, 0.03, 0.03, undefined, GEO.bola),
    esf(0x1a1a1a, 1.09, 1.62, 0, 0.05, 0.06, 0.05, undefined, GEO.bola)
  ]);
}
// ganso branco em pé (0,95 m), pés no chão
export function geometriaGanso() {
  const B = 0xf4f3ee, L = 0xf08a1c;
  return juntar([
    esf(B, 0, 0.44, 0, 0.36, 0.21, 0.2, [0, 0, 0.12]),
    esf(0xdedcd5, -0.05, 0.47, 0.15, 0.26, 0.1, 0.06, [0, 0, 0.2]), esf(0xdedcd5, -0.05, 0.47, -0.15, 0.26, 0.1, 0.06, [0, 0, 0.2]),
    [GEO.cone, B, [-0.36, 0.53, 0], [0.09, 0.2, 0.1], [0, 0, 1.0]],
    entre(B, [0.22, 0.5, 0], [0.32, 0.88, 0], 0.055),
    esf(B, 0.34, 0.92, 0, 0.09, 0.075, 0.07),
    [GEO.cone, L, [0.45, 0.9, 0], [0.025, 0.13, 0.025], [0, 0, -Math.PI / 2]],
    esf(L, 0.41, 0.95, 0, 0.03, 0.03, 0.025, undefined, GEO.bola),
    esf(0x111111, 0.38, 0.94, 0.055, 0.014, 0.014, 0.014, undefined, GEO.bola), esf(0x111111, 0.38, 0.94, -0.055, 0.014, 0.014, 0.014, undefined, GEO.bola),
    cil(L, 0.02, 0.15, 0.07, 0.022, 0.3, GEO.cil6), cil(L, 0.02, 0.15, -0.07, 0.022, 0.3, GEO.cil6),
    cx(L, 0.07, 0.01, 0.07, 0.12, 0.02, 0.08), cx(L, 0.07, 0.01, -0.07, 0.12, 0.02, 0.08)
  ]);
}
// capivara: `pe` pastando (cabeça baixa), `deitada` (barriga no chão, cabeça erguida). Pelo ferrugem, focinho escuro
const PELO = 0xb0703a, PELO_ESC = 0x6a4330;
function cabecaCapivara() {
  return [
    esf(PELO, 0.04, 0.02, 0, 0.2, 0.17, 0.16), esf(PELO, 0.22, -0.02, 0, 0.21, 0.15, 0.14),
    esf(PELO_ESC, 0.37, -0.03, 0, 0.07, 0.1, 0.11),
    esf(0x1a1210, 0.14, 0.08, 0.11, 0.025, 0.025, 0.02, undefined, GEO.bola), esf(0x1a1210, 0.14, 0.08, -0.11, 0.025, 0.025, 0.02, undefined, GEO.bola),
    esf(PELO_ESC, -0.08, 0.16, 0.09, 0.045, 0.05, 0.03, undefined, GEO.bola), esf(PELO_ESC, -0.08, 0.16, -0.09, 0.045, 0.05, 0.03, undefined, GEO.bola)
  ];
}
export function geometriaCapivara(pose = 'pe') {
  if (pose === 'deitada') {
    return juntar([
      esf(PELO, 0, 0.27, 0, 0.62, 0.27, 0.32), esf(PELO, -0.34, 0.29, 0, 0.32, 0.29, 0.32), esf(PELO, 0.3, 0.27, 0, 0.3, 0.26, 0.3),
      esf(PELO_ESC, 0.42, 0.05, 0.17, 0.14, 0.05, 0.07), esf(PELO_ESC, 0.42, 0.05, -0.17, 0.14, 0.05, 0.07), // patas da frente dobradas
      ...noGrupo(cabecaCapivara(), [0.62, 0.42, 0], 0.08)
    ]);
  }
  const pecas = [
    esf(PELO, -0.04, 0.55, 0, 0.6, 0.32, 0.3), esf(PELO, -0.32, 0.58, 0, 0.34, 0.34, 0.31), esf(PELO, 0.28, 0.52, 0, 0.3, 0.3, 0.28),
    ...noGrupo(cabecaCapivara(), [0.58, 0.44, 0], -0.55)
  ];
  for (const [x, z] of [[0.3, 0.14], [0.3, -0.14], [-0.34, 0.15], [-0.34, -0.15]]) {
    pecas.push(cil(PELO, x, 0.3, z, 0.075, 0.3, GEO.cil6), cil(PELO_ESC, x, 0.1, z, 0.055, 0.2, GEO.cil6));
  }
  return juntar(pecas);
}

// ─── CONCHA ACÚSTICA ───
// palco de concreto (larg × prof, alt de altura) com degraus na frente e a concha branca (um quarto de esfera mais
// larga que alta) aberta para −z; o centro do palco na origem. `letreiro`: onde vai a placa com o texto (main.js)
export function conchaAcustica({ larg = 13, prof = 7, alt = 1.1, raio = 7.5 } = {}) {
  const p = [];
  const CONC = 0xd9d4c8, BRANCO = 0xf4f2ec;
  p.push(cx(CONC, 0, alt / 2, 0, larg, alt, prof));
  p.push(cx(0x8d877b, 0, alt + 0.02, 0, larg - 0.3, 0.04, prof - 0.3)); // piso do palco
  p.push(cx(0xbdb6a8, 0, 0.12, -prof / 2 - 0.02, larg + 0.1, 0.24, 0.1)); // rodapé
  for (const [h, z] of [[alt / 3, -prof / 2 - 0.95], [(2 * alt) / 3, -prof / 2 - 0.5]]) p.push(cx(0xc8c1b3, 0, h / 2, z, 3.2, h, 0.5)); // degraus
  // a concha: arcos de anel (nervuras) e a casca; base no chão, atrás do palco
  const zc = -1.2, sx = 1.25;
  const casca = new THREE.SphereGeometry(raio, 22, 9, 0, Math.PI, 0, Math.PI / 2);
  p.push([casca, BRANCO, [0, 0, zc], [sx, 1, 1]]);
  for (const [k, cor] of [[1, 0xffffff], [0.72, 0xe4e1da], [0.45, 0xe4e1da]]) {
    const anel = new THREE.TorusGeometry(raio * k, 0.28, 5, 22, Math.PI);
    p.push([anel, cor, [0, 0, zc + raio * (1 - k) * 0.55], [sx, 1, 1]]);
  }
  // refletores no alto da boca da concha
  for (const x of [-4, -1.4, 1.4, 4]) p.push(cx(0x2a2a2a, x, raio * 0.86, zc - 0.2, 0.3, 0.3, 0.4));
  const geo = juntar(p);
  const malha = malhaDupla(geo);
  return { malha, letreiro: { x: 0, y: alt * 0.55, z: -prof / 2 - 0.08, w: 4.6, h: 0.62 }, chao: alt };
}

// músico de banda (camisa branca, calça azul, lenço vermelho) olhando para −z, pés em y = 0; instrumento dourado
// (`trompete`, `trombone`, `tuba`) ou a `caixa`. Cada um é uma malha (balança no seu tempo)
const DOURADO = 0xd4a630;
export function musico(instrumento, k = 0) {
  const pele = PELES[k % PELES.length], cabelo = CABELOS[(k * 3 + 1) % CABELOS.length], CALCA = 0x24345e, CAMISA = 0xf7f7f2;
  const p = [
    cx(CALCA, -0.11, 0.42, 0, 0.16, 0.84, 0.18), cx(CALCA, 0.11, 0.42, 0, 0.16, 0.84, 0.18),
    cx(0x161616, -0.11, 0.04, -0.04, 0.18, 0.08, 0.28), cx(0x161616, 0.11, 0.04, -0.04, 0.18, 0.08, 0.28),
    cx(CAMISA, 0, 1.13, 0, 0.46, 0.62, 0.26), cx(0xc4161c, 0, 1.36, -0.13, 0.16, 0.14, 0.04),
    cx(CALCA, 0, 0.86, 0, 0.47, 0.1, 0.27),
    ...cabeca(0, 1.6, 0, pele, cabelo)
  ];
  const braco = (lado, mao) => p.push(entre(CAMISA, [lado * 0.27, 1.38, 0], mao, 0.065), esf(pele, ...mao, 0.06, 0.06, 0.06, undefined, GEO.bola));
  if (instrumento === 'trompete' || instrumento === 'trombone') {
    const tb = instrumento === 'trombone', L = tb ? 0.95 : 0.5;
    p.push(entre(DOURADO, [0, 1.52, -0.16], [0, 1.5, -0.16 - L], 0.024, GEO.cil6));
    p.push([GEO.cone, DOURADO, [0, 1.5, -0.2 - L], [tb ? 0.12 : 0.085, 0.16, tb ? 0.12 : 0.085], [-Math.PI / 2, 0, 0]]);
    if (tb) p.push(entre(DOURADO, [0, 1.38, -0.3], [0, 1.38, -0.9], 0.02, GEO.cil6));
    braco(-1, [-0.06, 1.48, -0.34]); braco(1, [0.06, 1.44, tb ? -0.7 : -0.42]);
  } else if (instrumento === 'tuba') {
    p.push([new THREE.TorusGeometry(0.22, 0.07, 6, 14), DOURADO, [0, 1.05, -0.28], [1, 1, 1]]);
    p.push(entre(DOURADO, [0.1, 1.2, -0.28], [0.18, 1.85, -0.2], 0.07, GEO.cil));
    p.push([GEO.cone, DOURADO, [0.2, 1.95, -0.2], [0.24, 0.3, 0.24], [Math.PI, 0, 0]]);
    braco(-1, [-0.2, 1.1, -0.32]); braco(1, [0.18, 1.2, -0.36]);
  } else { // caixa (tarol) com as baquetas
    p.push(cil(0xf4f4f4, 0, 0.95, -0.32, 0.2, 0.16, GEO.cil16), cil(0xb3261e, 0, 0.88, -0.32, 0.21, 0.03, GEO.cil16), cil(0xb3261e, 0, 1.03, -0.32, 0.21, 0.03, GEO.cil16));
    p.push(entre(0xe7d7b0, [-0.12, 1.12, -0.36], [-0.05, 1.06, -0.62], 0.012, GEO.cil6), entre(0xe7d7b0, [0.12, 1.12, -0.36], [0.05, 1.06, -0.62], 0.012, GEO.cil6));
    braco(-1, [-0.13, 1.1, -0.34]); braco(1, [0.13, 1.1, -0.34]);
  }
  return malhaDe(p);
}

// ─── PLANETÁRIO ───
// tambor creme, cúpula branca, lanternim no topo e a entrada com marquise virada para −z; centro da cúpula na origem
export function planetario({ raio = 9.5 } = {}) {
  const r = raio, CREME = 0xece6da, BRANCO = 0xf7f7f5;
  const p = [
    cil(0xb9b2a4, 0, 0.25, 0, r + 0.1, 0.5, GEO.cil24), cil(CREME, 0, 1.85, 0, r, 2.8, GEO.cil24),
    cil(0xdcd5c7, 0, 3.4, 0, r + 0.35, 0.32, GEO.cil24),
    [new THREE.SphereGeometry(1, 24, 9, 0, Math.PI * 2, 0, Math.PI / 2), BRANCO, [0, 3.55, 0], [r - 0.3, r - 0.6, r - 0.3]],
    cil(0xdcd5c7, 0, 3.55 + r - 0.55, 0, 0.9, 0.5, GEO.cil16), [GEO.cone, 0xb9c4cc, [0, 3.55 + r - 0.1, 0], [0.95, 0.5, 0.95]]
  ];
  // faixa de janelinhas no tambor
  for (let k = 0; k < 20; k++) {
    const a = (k / 20) * Math.PI * 2;
    if (Math.abs(Math.sin(a) + 1) < 0.25) continue; // na frente fica a entrada
    p.push(cx(0x3f5866, Math.cos(a) * (r + 0.02), 2.3, Math.sin(a) * (r + 0.02), 0.9, 0.7, 0.9, [0, -a, 0]));
  }
  // entrada: bloco, marquise, colunas, porta de vidro e a calçada até a grama
  const zf = -r - 1.2;
  p.push(cx(CREME, 0, 1.7, -r - 0.4, 6.4, 3.4, 2.4), cx(0xdcd5c7, 0, 3.55, zf + 0.2, 7.6, 0.3, 3.6));
  for (const x of [-2.9, 2.9]) p.push(cil(0xdcd5c7, x, 1.7, zf - 1.2, 0.22, 3.4));
  p.push(cx(0x2f4552, 0, 1.25, zf - 0.42, 2.6, 2.4, 0.06), cx(0xdcd5c7, 0, 1.25, zf - 0.46, 0.08, 2.4, 0.04));
  p.push(cx(0xcdc6b6, 0, 0.03, zf - 3.6, 2.6, 0.06, 5.2));
  const geo = juntar(p);
  return { malha: malhaDe([[geo, 0xffffff, [0, 0, 0], [1, 1, 1]]]), letreiro: { x: 0, y: 2.95, z: zf - 0.47, w: 4.2, h: 0.62 } };
}

// ─── RELÓGIO DE SOL ───
// pedestal de pedra, mostrador com as marcas das horas e o ponteiro (gnômon) de bronze, inclinado 23° (a latitude de
// Campinas) e subindo para −z; ponha −z virado para o sul. `sombra`: [x, z] para onde a sombra cai (no espaço do
// modelo); a sombra do ponteiro fica desenhada no mostrador
export function relogioDeSol({ sombra = [0.84, -0.54], altoSol = 1.56 } = {}) {
  const BRONZE = 0x9c7a3a, PEDRA = 0xcfc8b8;
  const y0 = 1.0, h = 0.34, z0 = 0.76, z1 = -0.06;
  const p = [
    cil(0xbdb6a6, 0, 0.08, 0, 1.5, 0.16, GEO.cil16), cil(PEDRA, 0, 0.55, 0, 0.62, 0.8, GEO.cil16),
    cil(0xb5ad9c, 0, 0.92, 0, 0.98, 0.08, GEO.cil24), cil(0xeae2cc, 0, 0.97, 0, 0.9, 0.04, GEO.cil24)
  ];
  // marcas das horas em leque (do lado do ponteiro, +z)
  for (let k = 0; k <= 12; k++) {
    const a = Math.PI * (k / 12);
    p.push(cx(0x4b3a24, Math.cos(a) * 0.74, y0, Math.sin(a) * 0.74 * 0.9 + 0.05, 0.05, 0.015, 0.14, [0, Math.PI / 2 - a, 0]));
  }
  const g = juntar(p);
  // ponteiro: triângulo de bronze (com espessura) e a sombra dele no mostrador
  const e = 0.025, T = [0, y0 + h, z1], A0 = [0, y0, z0], B0 = [0, y0, z1];
  const lado = (dx) => [[dx, A0[1], A0[2]], [dx, B0[1], B0[2]], [dx, T[1], T[2]]];
  const [a, b, c] = lado(e), [a2, b2, c2] = lado(-e);
  const tris = [[a, b, c, BRONZE], [a2, c2, b2, BRONZE], [a, c, c2, BRONZE], [a, c2, a2, BRONZE], [b, b2, c2, BRONZE], [b, c2, c, BRONZE]];
  // sombra: o topo do ponteiro projetado no mostrador pelo sol (altura/alcance = altoSol)
  const ys = y0 + 0.002, n = Math.hypot(...sombra), alcance = h / altoSol;
  const Ts = [sombra[0] / n * alcance, ys, z1 + (sombra[1] / n) * alcance];
  tris.push([[0, ys, z0], [0, ys, z1], Ts, 0x3a3328], [[0, ys, z0], Ts, [0, ys, z1], 0x3a3328]);
  const m = new THREE.Mesh(juntarTudo([g, triangulos(tris)]), matCores);
  m.castShadow = false; m.receiveShadow = true; // a sombra do ponteiro já vem desenhada (a do jogo só existe perto do corredor)
  return m;
}

// ─── BARRACA DE CALDO DE CANA E ÁGUA DE COCO ───
// balcão de madeira com a frente em z = 0 (olha para −z), toldo listrado, moenda de cana com volante vermelho, feixe de
// cana encostado, cocos verdes, isopor, copos de caldo e o vendedor sorrindo atrás do balcão. `letreiro`: a placa
export function barraca({ comp = 4.4, prof = 2.6 } = {}) {
  const p = [], MAD = 0xb07a45, VERDE = 0x2f9a57, BRANCO = 0xf6f4ee;
  p.push(cx(MAD, 0, 0.53, 0.38, comp, 1.06, 0.76), cx(0x8a5a33, 0, 1.08, 0.36, comp + 0.1, 0.05, 0.84));
  p.push(cx(VERDE, 0, 0.62, -0.02, comp - 0.3, 0.3, 0.03)); // faixa verde na frente
  p.push(cx(0x8a5a33, 0, 0.75, prof - 0.4, comp - 0.4, 0.05, 0.7)); // mesa do fundo
  for (const x of [-comp / 2 + 0.3, comp / 2 - 0.3]) p.push(cx(0x6b4426, x, 0.37, prof - 0.4, 0.06, 0.74, 0.06));
  // postes e toldo inclinado (mais baixo na frente), com o babado listrado
  for (const x of [-comp / 2, comp / 2]) for (const [z, h] of [[0, 2.45], [prof, 2.8]]) p.push(cx(0x6b4426, x, h / 2, z, 0.08, h, 0.08));
  const n = 8, larg = (comp + 0.4) / n, incl = Math.atan2(0.35, prof);
  for (let k = 0; k < n; k++) {
    const x = -comp / 2 - 0.2 + (k + 0.5) * larg, cor = k % 2 ? BRANCO : VERDE;
    p.push(cx(cor, x, 2.66, prof / 2, larg, 0.05, prof + 0.5, [-incl, 0, 0]));
    p.push(cx(cor, x, 2.32, -0.26, larg, 0.28, 0.03));
  }
  // moenda: corpo verde, rolos, volante vermelho com manivela; feixe de cana encostado no poste
  p.push(cx(0x3f6f55, -1.55, 1.36, 0.5, 0.62, 0.52, 0.46));
  for (const y of [1.66, 1.82]) p.push(cilZ(0x9aa0a6, -1.55, y, 0.5, 0.1, 0.5, GEO.cil));
  p.push([GEO.cil16, 0xb3261e, [-1.92, 1.5, 0.5], [0.4, 0.05, 0.4], [0, 0, Math.PI / 2]], cx(0x2a2a2a, -1.98, 1.78, 0.5, 0.05, 0.05, 0.3));
  for (let k = 0; k < 6; k++) p.push(entre(k % 2 ? 0x9fb84a : 0xb6c45a, [comp / 2 + 0.12 + (k % 3) * 0.07, 0, 0.3 + (k >> 1) * 0.08], [comp / 2 + 0.02, 1.95, 0.2 + k * 0.05], 0.035, GEO.cil6));
  // cocos verdes em pirâmide, isopor e copos de caldo
  for (const [x, y, z] of [[1.05, 1.24, 0.3], [1.33, 1.24, 0.3], [1.61, 1.24, 0.3], [1.19, 1.24, 0.56], [1.47, 1.24, 0.56], [1.33, 1.46, 0.43]]) p.push(esf(0x5e9a2e, x, y, z, 0.14, 0.15, 0.14, undefined, GEO.bola));
  p.push(cx(BRANCO, 0.25, 1.3, 0.48, 0.62, 0.4, 0.42), cx(0x2f6fd0, 0.25, 1.52, 0.48, 0.64, 0.05, 0.44));
  for (const x of [-0.75, -0.55, -0.35]) p.push(cil(0xc9d36a, x, 1.17, 0.2, 0.045, 0.14, GEO.cil6));
  // caixote de cocos no chão, atrás
  p.push(cx(0x9c6a3c, 1.4, 0.25, prof - 0.25, 0.8, 0.5, 0.5));
  for (const x of [1.2, 1.45, 1.65]) p.push(esf(0x5e9a2e, x, 0.55, prof - 0.25, 0.14, 0.15, 0.14, undefined, GEO.bola));
  // vendedor: avental branco sobre a camiseta laranja, mãos no balcão, sorrindo
  const pele = PELES[2];
  p.push(cx(0x24345e, -0.5, 0.55, 1.05, 0.4, 1.1, 0.24), cx(0xf07c2a, -0.5, 1.38, 1.05, 0.46, 0.6, 0.26), cx(BRANCO, -0.5, 1.25, 0.91, 0.42, 0.62, 0.02));
  p.push(entre(0xf07c2a, [-0.76, 1.58, 1.05], [-0.78, 1.15, 0.65], 0.065), entre(0xf07c2a, [-0.24, 1.58, 1.05], [-0.2, 1.15, 0.65], 0.065));
  p.push(esf(pele, -0.78, 1.14, 0.6, 0.06, 0.05, 0.07, undefined, GEO.bola), esf(pele, -0.2, 1.14, 0.6, 0.06, 0.05, 0.07, undefined, GEO.bola));
  p.push(...cabeca(-0.5, 1.86, 1.05, pele, CABELOS[1]));
  return { malha: malhaDe(p), letreiro: { x: 0, y: 2.98, z: -0.28, w: comp - 0.2, h: 0.55 } };
}

// ─── BONDINHO ───
// bonde aberto (bancos atravessados, colunas, teto com lanternim) amarelo e verde, sem nome de empresa; o motorneiro
// na frente e passageiros sentados. y = 0 no topo do trilho; o arco (trólei) encosta no fio a `fio` m acima do trilho
const AMARELO = 0xf2c230, VERDE_BONDE = 0x2f6b3f, MAD_BANCO = 0xa86b3a;
export function bonde({ comp = 9.4, bitola = 1.0, fio = 4.6 } = {}) {
  const p = [], L = comp;
  // truque e rodas
  p.push(cx(0x222222, 0, 0.58, 0, L - 1.2, 0.34, 1.5));
  for (const x of [-2.1, 2.1]) for (const z of [-bitola / 2, bitola / 2]) {
    p.push(cilZ(0x1d1d20, x, 0.36, z, 0.36, 0.1), cilZ(0x8a8f94, x, 0.36, z * 1.18, 0.12, 0.06, GEO.cil6));
  }
  // piso, saias amarelas e estribos dos dois lados
  p.push(cx(0x8a5a33, 0, 0.95, 0, L, 0.16, 2.3));
  for (const z of [-1, 1]) {
    p.push(cx(AMARELO, 0, 1.22, z * 1.13, L - 1.6, 0.42, 0.05), cx(VERDE_BONDE, 0, 1.0, z * 1.14, L, 0.12, 0.06));
    p.push(cx(0x3a3a3a, 0, 0.62, z * 1.34, L - 1.4, 0.05, 0.34));
  }
  // bancos atravessados
  for (let k = 0; k < 7; k++) {
    const x = -3.1 + k * 1.03;
    p.push(cx(MAD_BANCO, x, 1.46, 0, 0.44, 0.08, 2.0), cx(MAD_BANCO, x - 0.22, 1.74, 0, 0.06, 0.5, 2.0), cx(0x5a3b22, x, 1.2, 0, 0.06, 0.5, 1.8));
  }
  // painéis das pontas (amarelo com friso verde), faróis e caixa do controle
  for (const s of [-1, 1]) {
    p.push(cx(AMARELO, s * (L / 2 - 0.05), 1.6, 0, 0.08, 1.1, 2.24), cx(VERDE_BONDE, s * (L / 2 - 0.04), 2.17, 0, 0.1, 0.08, 2.26));
    p.push(cilZ(0xfff1b0, s * (L / 2 + 0.02), 1.7, 0, 0.13, 0.06, GEO.cil16), [GEO.cil16, 0x2a2a2a, [s * (L / 2 + 0.02), 1.7, 0], [0.16, 0.05, 0.16], [0, 0, Math.PI / 2]]);
    p.push(cx(0x2a2a2a, s * (L / 2 - 0.45), 1.5, 0.55, 0.3, 0.7, 0.3));
    p.push(cx(0xefe6cc, s * (L / 2 - 0.05), 3.0, 0, 0.06, 0.34, 1.3)); // letreiro do destino, em branco
  }
  // colunas, teto verde com beiral amarelo e o lanternim
  for (const x of [-L / 2 + 0.1, -2.75, -0.95, 0.95, 2.75, L / 2 - 0.1]) for (const z of [-1.1, 1.1]) p.push(cil(VERDE_BONDE, x, 2.08, z, 0.045, 2.2, GEO.cil6));
  p.push(cx(VERDE_BONDE, 0, 3.22, 0, L + 0.3, 0.14, 2.62), cx(AMARELO, 0, 3.12, 0, L + 0.32, 0.08, 2.64));
  p.push(cx(0xefe2b8, 0, 3.42, 0, L - 2.4, 0.28, 1.2), cx(VERDE_BONDE, 0, 3.6, 0, L - 2.2, 0.08, 1.4));
  // trólei: do teto, para trás e para cima, até o fio
  p.push(cx(0x2a2a2a, 0.9, 3.42, 0, 0.5, 0.16, 0.4));
  p.push(entre(0x2a2a2a, [0.9, 3.5, 0], [-1.3, fio - 0.06, 0], 0.04, GEO.cil6), cilZ(0x8a8f94, -1.33, fio - 0.04, 0, 0.07, 0.08, GEO.cil6));
  // motorneiro em pé na frente e passageiros sentados
  p.push(cx(0x24345e, L / 2 - 0.75, 1.45, -0.3, 0.38, 0.9, 0.24), cx(0x24345e, L / 2 - 0.75, 2.2, -0.3, 0.44, 0.62, 0.26));
  p.push(...girarY(cabeca(0, 0, 0, PELES[1], CABELOS[0]), [L / 2 - 0.75, 2.68, -0.3], -Math.PI / 2));
  const CORES = [0xd8343c, 0x2f6fd0, 0xf2b631, 0x2fa45a, 0xe86fa8, 0x7b4fc2];
  [[-2.07, -0.55], [-2.07, 0.5], [-0.01, 0.45], [1.02, -0.5], [2.05, 0.5], [-1.04, -0.5]].forEach(([x, z], k) => {
    p.push(cx(CORES[k], x + 0.05, 1.82, z, 0.26, 0.5, 0.42));
    p.push(...girarY(cabeca(0, 0, 0, PELES[k % PELES.length], CABELOS[k % CABELOS.length], 0.13), [x + 0.05, 2.22, z], -Math.PI / 2));
  });
  return malhaDe(p);
}
// trilho do bonde: lastro de brita, dois trilhos, postes do fio (verdes, com o braço por cima do trilho) a cada ~30 m e o
// para-choque na ponta. `pts`: eixo do trilho [{ x, y, z, ang }]; `postes`: [{ x, y, z, giro }] (giro: o braço aponta
// para +x local); `fim`: { x, y, z, giro } do para-choque
export function trilhoDoBonde(pts, { bitola = 1.0, postes = [], fim = null, fio = 4.6 } = {}) {
  const pecas = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const a = pts[i], b = pts[i + 1], Lg = Math.hypot(b.x - a.x, b.z - a.z), ang = Math.atan2(-(b.z - a.z), b.x - a.x);
    const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2, mz = (a.z + b.z) / 2, nx = -(b.z - a.z) / Lg, nz = (b.x - a.x) / Lg;
    pecas.push(cx(0x8d8378, mx, my + 0.06, mz, Lg + 0.05, 0.12, 2.6, [0, ang, 0]));
    for (const k of [-1, 1]) pecas.push(cx(0x9aa0a6, mx + nx * k * bitola / 2, my + 0.34, mz + nz * k * bitola / 2, Lg + 0.02, 0.14, 0.08, [0, ang, 0]));
  }
  for (const { x, y, z, giro } of postes) {
    const c = Math.cos(giro), s = Math.sin(giro), ar = 2.3; // braço de 2,3 m até o meio do trilho
    pecas.push(cx(0x2f4f3a, x, y + 2.9, z, 0.18, 5.8, 0.18), cx(0x2f4f3a, x + (c * ar) / 2, y + fio + 0.75, z - (s * ar) / 2, ar + 0.2, 0.1, 0.1, [0, giro, 0]));
    pecas.push(entre(0x2f4f3a, [x, y + fio + 0.1, z], [x + c * ar * 0.6, y + fio + 0.72, z - s * ar * 0.6], 0.035, GEO.cil6));
    pecas.push(cx(0x2a2a2a, x + c * ar, y + fio + 0.4, z - s * ar, 0.06, 0.65, 0.06)); // pendural do fio
  }
  if (fim) {
    const { x, y, z, giro } = fim, c = Math.cos(giro), s = Math.sin(giro);
    for (const k of [-0.7, 0.7]) pecas.push(cx(0x3a3a3a, x - s * k, y + 0.6, z - c * k, 0.18, 1.2, 0.18));
    pecas.push(cx(0xd2232a, x, y + 1.0, z, 0.22, 0.32, 1.9, [0, giro, 0]), cx(0xf4f4f4, x, y + 1.0, z, 0.24, 0.1, 1.92, [0, giro, 0]));
  }
  return malhaDe(pecas);
}

// ─── CHAFARIZ ───
// boia escura com o bocal (a água sai nas partículas e na coluna transparente). Linha d'água em y = 0
export function chafariz() {
  return malhaDe([cil(0x3d4a44, 0, 0.05, 0, 1.2, 0.3, GEO.cil16), cil(0x5b6a63, 0, 0.25, 0, 0.5, 0.2, GEO.cil16), cil(0x9aa0a6, 0, 0.45, 0, 0.12, 0.3, GEO.cil6)]);
}
// coluna d'água: cone fino, branco-azulado e transparente, de 1 m de altura (o main.js estica)
export const matJato = new THREE.MeshStandardMaterial({ color: 0xe8f4ff, transparent: true, opacity: 0.55, roughness: 0.2, depthWrite: false });
export function colunaDagua() {
  const g = new THREE.CylinderGeometry(0.05, 0.32, 1, 10, 1, true).translate(0, 0.5, 0);
  const m = new THREE.Mesh(g, matJato);
  m.renderOrder = 1;
  return m;
}

// ─── GENTE EM PÉ, SENTADA E DE BICICLETA (peças; o main.js junta tudo do trecho numa malha só) ───
// pessoa em pé olhando para −z com os pés em y = 0; `esc` 0,6–1 (criança a adulto); `bracos`: 'baixo', 'cima' (com
// balão ou acenando) ou false (sem braços: vão à parte); devolve peças já postas em `pos` e giradas `giro` em y
export function pessoa(pos, giro, { camisa = 0x2f6fd0, calca = 0x24345e, pele = PELES[0], cabelo = CABELOS[0], esc = 1, bracos = 'baixo', saia = false } = {}) {
  const p = [
    cx(calca, -0.1, 0.42, 0, 0.15, 0.84, 0.17), cx(calca, 0.1, 0.42, 0, 0.15, 0.84, 0.17),
    cx(0x2a2a2a, -0.1, 0.04, -0.04, 0.17, 0.08, 0.26), cx(0x2a2a2a, 0.1, 0.04, -0.04, 0.17, 0.08, 0.26),
    cx(camisa, 0, 1.12, 0, 0.44, 0.6, 0.25), ...cabeca(0, 1.58, 0, pele, cabelo)
  ];
  if (saia) p.push([GEO.cone, calca, [0, 0.72, 0], [0.3, 0.5, 0.22]]);
  if (bracos === 'baixo') for (const l of [-1, 1]) p.push(entre(camisa, [l * 0.26, 1.36, 0], [l * 0.3, 0.86, -0.04], 0.06), esf(pele, l * 0.3, 0.82, -0.04, 0.055, 0.055, 0.055, undefined, GEO.bola));
  if (bracos === 'cima') {
    p.push(entre(camisa, [-0.26, 1.36, 0], [-0.3, 0.86, -0.04], 0.06), esf(pele, -0.3, 0.82, -0.04, 0.055, 0.055, 0.055, undefined, GEO.bola));
    p.push(entre(camisa, [0.26, 1.36, 0], [0.42, 1.85, -0.05], 0.06), esf(pele, 0.43, 1.9, -0.05, 0.055, 0.055, 0.055, undefined, GEO.bola));
  }
  return girarY(p.map(([g, c, [x, y, z], e, r]) => [g, c, [x * esc, y * esc, z * esc], e.map((v) => v * esc), r]), pos, giro);
}
// sentada no chão (piquenique), olhando para −z
export function sentado(pos, giro, { camisa = 0xd8343c, calca = 0x24345e, pele = PELES[1], cabelo = CABELOS[1], esc = 1 } = {}) {
  const p = [
    cx(calca, -0.1, 0.1, -0.3, 0.15, 0.15, 0.55), cx(calca, 0.1, 0.1, -0.3, 0.15, 0.15, 0.55), cx(calca, 0, 0.14, 0, 0.4, 0.2, 0.3),
    cx(camisa, 0, 0.52, 0.02, 0.42, 0.56, 0.24), ...cabeca(0, 0.98, 0.02, pele, cabelo),
    entre(camisa, [-0.24, 0.74, 0.02], [-0.3, 0.32, -0.15], 0.055), entre(camisa, [0.24, 0.74, 0.02], [0.3, 0.32, -0.15], 0.055)
  ];
  return girarY(p.map(([g, c, [x, y, z], e, r]) => [g, c, [x * esc, y * esc, z * esc], e.map((v) => v * esc), r]), pos, giro);
}
// juntar peças já no lugar (espaço do grupo) numa malha só
export const malhaDePecas = (pecas, duplo = false) => (duplo ? malhaDupla(juntar(pecas)) : malhaDe(pecas));

// ─── ESPLANADA DAS NAÇÕES ───
// mastros brancos numa calçada de pedra (fileira ao longo de x, em z = 0) e as bandeiras numa malha só (textura com
// 10 bandeiras genéricas de faixas), presas no mastro e esticadas para +z (para fora da rua); `bandeiras.balancar`
export function esplanada({ n = 10, passo = 4.6, altura = 8, larg = 1.8, alt = 1.2 } = {}) {
  const comp = (n - 1) * passo, p = [cx(0xcfc8b8, 0, 0.03, 0, comp + 4, 0.06, 3.4)];
  const xs = [];
  for (let i = 0; i < n; i++) {
    const x = -comp / 2 + i * passo; xs.push(x);
    p.push(cil(0xbdb6a6, x, 0.18, 0, 0.32, 0.3, GEO.cil16), cil(0xf2f2f2, x, altura / 2, 0, 0.06, altura, GEO.cil6), esf(0xd4a630, x, altura + 0.08, 0, 0.11, 0.11, 0.11, undefined, GEO.bola));
  }
  const grupo = new THREE.Group();
  grupo.add(malhaDe(p));
  const b = bandeiras(xs.map((x, i) => [x, altura - 0.1, i]), larg, alt);
  grupo.add(b.malha);
  return { grupo, bandeiras: b };
}
const FAIXAS_BANDEIRA = [ // [sentido, cores]: combinações de faixas que não são de nenhum país (de propósito: são enfeite)
  ['v', ['#1fa7a0', '#f2c230', '#e86fa8']], ['h', ['#7b4fc2', '#f4f4f4', '#2fa45a', '#f4f4f4', '#7b4fc2']],
  ['h', ['#f07c2a', '#2f6fd0', '#f07c2a', '#2f6fd0']], ['v', ['#2fa45a', '#7b4fc2', '#2fa45a']], ['c', ['#f07c2a', '#1fa7a0']],
  ['d', ['#e86fa8', '#2f6fd0']], ['v', ['#d8343c', '#f2c230', '#2fa45a', '#2f6fd0']], ['h', ['#1fa7a0', '#f4f4f4', '#e86fa8']],
  ['c', ['#7b4fc2', '#f2c230']], ['d', ['#f2c230', '#1fa7a0']]
];
let texBand = null;
function texturaBandeiras() {
  if (texBand || typeof document === 'undefined') return texBand;
  const c = document.createElement('canvas'); c.width = 640; c.height = 256;
  const g = c.getContext('2d'), W = 128, H = 128;
  FAIXAS_BANDEIRA.forEach(([tipo, cores], i) => {
    const x0 = (i % 5) * W, y0 = Math.floor(i / 5) * H;
    if (tipo === 'v') cores.forEach((k, j) => { g.fillStyle = k; g.fillRect(x0 + (j * W) / cores.length, y0, W / cores.length + 1, H); });
    else if (tipo === 'h') cores.forEach((k, j) => { g.fillStyle = k; g.fillRect(x0, y0 + (j * H) / cores.length, W, H / cores.length + 1); });
    else if (tipo === 'c') { g.fillStyle = cores[0]; g.fillRect(x0, y0, W, H); g.fillStyle = cores[1]; g.fillRect(x0 + 34, y0, 18, H); g.fillRect(x0, y0 + 55, W, 18); }
    else { g.fillStyle = cores[0]; g.fillRect(x0, y0, W, H); g.fillStyle = cores[1]; g.beginPath(); g.moveTo(x0, y0 + H); g.lineTo(x0 + W, y0); g.lineTo(x0 + W, y0 + H); g.fill(); }
  });
  texBand = new THREE.CanvasTexture(c); texBand.colorSpace = THREE.SRGBColorSpace; texBand.anisotropy = 4;
  return texBand;
}
let matBand = null;
const materialBandeiras = () => (matBand ||= new THREE.MeshStandardMaterial({ map: texturaBandeiras(), roughness: 0.9, side: THREE.DoubleSide }));
function bandeiras(lista, larg, alt) {
  const NX = 5, NY = 3, pos = [], uv = [], peso = [];
  for (const [x, y, i] of lista) {
    const u0 = (i % 5) / 5, v0 = 1 - Math.floor(i / 5) / 2;
    const ponto = (a, b) => ({ p: [x, y - (b / NY) * alt, 0.06 + (a / NX) * larg], uv: [u0 + (a / NX) / 5, v0 - (b / NY) / 2], w: a / NX, f: i * 1.3 });
    for (let a = 0; a < NX; a++) for (let b = 0; b < NY; b++) for (const [m, k] of [[a, b], [a, b + 1], [a + 1, b], [a + 1, b], [a, b + 1], [a + 1, b + 1]]) {
      const q = ponto(m, k); pos.push(...q.p); uv.push(...q.uv); peso.push(q.w, q.f);
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  geo.computeVertexNormals(); geo.computeBoundingSphere();
  const malha = new THREE.Mesh(geo, materialBandeiras());
  malha.castShadow = true;
  const base = new Float32Array(pos), w = new Float32Array(peso), p = geo.attributes.position.array;
  return {
    malha,
    balancar(t, vento = 0.5) {
      const amp = 0.12 + vento * 0.3;
      for (let i = 0, n = p.length / 3; i < n; i++) {
        const k = w[i * 2], f = w[i * 2 + 1], zz = base[i * 3 + 2];
        p[i * 3] = base[i * 3] + k * amp * Math.sin(t * (3 + vento * 3) - zz * 2.4 + f);
        p[i * 3 + 1] = base[i * 3 + 1] - k * (1 - vento) * 0.25; // sem vento a ponta cai um pouco
      }
      geo.attributes.position.needsUpdate = true;
    }
  };
}

// ─── PELADA ───
// campinho de terra batida (comp ao longo de x, larg em z, a beira de perto em z = −larg/2) com as linhas e os gols
export function campinho({ comp = 36, larg = 20 } = {}) {
  const B = 0xf4f4f0, p = [cx(0xd2b47a, 0, 0.025, 0, comp + 2, 0.05, larg + 2)];
  const linha = (x, z, sx, sz) => p.push(cx(B, x, 0.055, z, sx, 0.012, sz));
  linha(0, -larg / 2, comp, 0.1); linha(0, larg / 2, comp, 0.1); linha(-comp / 2, 0, 0.1, larg); linha(comp / 2, 0, 0.1, larg); linha(0, 0, 0.1, larg);
  for (let k = 0; k < 18; k++) { const a = (k / 18) * Math.PI * 2; p.push(cx(B, Math.cos(a) * 3, 0.055, Math.sin(a) * 3, 0.1, 0.012, 1.1, [0, -a, 0])); }
  for (const s of [-1, 1]) {
    linha(s * (comp / 2 - 3), 0, 0.1, 9); linha(s * (comp / 2 - 1.5), -4.5, 3, 0.1); linha(s * (comp / 2 - 1.5), 4.5, 3, 0.1);
    const x = s * comp / 2;
    for (const z of [-2.5, 2.5]) p.push(cil(B, x, 1.0, z, 0.06, 2.0, GEO.cil6), entre(B, [x, 2.0, z], [x + s * 1.0, 0, z], 0.03, GEO.cil6));
    p.push(entre(B, [x, 2.0, -2.5], [x, 2.0, 2.5], 0.06, GEO.cil6), cx(0xd7d7d2, x + s * 0.5, 1.0, 0, 0.02, 2.0, 5.0, [0, 0, s * 0.46]));
  }
  return malhaDe(p);
}
// jogador correndo (frente +x), time em cores lisas sem escudo
export function geometriaJogador(camisa, calcao) {
  return juntar(girarY([
    cx(0xe8c39e, -0.1, 0.35, 0, 0.13, 0.7, 0.15, [0.35, 0, 0]), cx(0xe8c39e, 0.1, 0.35, 0, 0.13, 0.7, 0.15, [-0.35, 0, 0]),
    cx(0xf4f4f0, -0.1, 0.06, 0.12, 0.14, 0.12, 0.26), cx(0xf4f4f0, 0.1, 0.06, -0.12, 0.14, 0.12, 0.26),
    cx(calcao, 0, 0.8, 0, 0.42, 0.28, 0.26), cx(camisa, 0, 1.14, -0.03, 0.44, 0.48, 0.25, [-0.15, 0, 0]),
    entre(camisa, [-0.26, 1.3, 0], [-0.3, 0.92, 0.18], 0.06), entre(camisa, [0.26, 1.3, 0], [0.3, 0.92, -0.18], 0.06),
    ...cabeca(0, 1.55, -0.06, PELES[1], CABELOS[0], 0.13)
  ], [0, 0, 0], -Math.PI / 2));
}

// ─── ACADEMIA AO AR LIVRE ───
// aparelhos de praça (tubos amarelos e azuis): simulador de caminhada, rotação vertical, barras, banco e leg press.
// x ao longo da rua, −z para a rua. Devolve as peças e onde fica cada pessoa ([x, z, giro])
export function aparelhosAcademia({ comp = 24 } = {}) {
  const AM = 0xf2c230, AZ = 0x2f6fd0, p = [];
  const x0 = -comp / 2 + 2;
  // simulador de caminhada
  p.push(entre(AZ, [x0 - 0.6, 0, 0.4], [x0, 1.9, 0.4], 0.07), entre(AZ, [x0 + 0.6, 0, 0.4], [x0, 1.9, 0.4], 0.07), entre(AM, [x0, 1.9, 0.4], [x0, 1.9, -0.2], 0.05));
  for (const z of [-0.12, 0.12]) p.push(entre(AM, [x0, 1.85, 0.2 + z], [x0 + 0.25, 0.4, 0.05 + z], 0.04), cx(0x333333, x0 + 0.28, 0.38, 0.05 + z, 0.26, 0.04, 0.14));
  p.push(entre(AM, [x0, 1.85, 0.4], [x0, 1.4, -0.15], 0.035));
  // rotação vertical: poste e volante
  const x1 = x0 + 5.5;
  p.push(cil(AZ, x1, 0.8, 0.5, 0.08, 1.6), [GEO.cil24, AM, [x1, 1.4, 0.38], [0.42, 0.06, 0.42], [Math.PI / 2, 0, 0]]);
  for (const a of [0, Math.PI]) p.push(cil(0x333333, x1 + Math.cos(a) * 0.36, 1.4 + Math.sin(a) * 0.36, 0.3, 0.03, 0.18, GEO.cil6));
  // barras paralelas
  const x2 = x1 + 5;
  for (const z of [-0.35, 0.35]) { for (const dx of [-0.9, 0.9]) p.push(cil(AZ, x2 + dx, 0.6, z, 0.05, 1.2, GEO.cil6)); p.push(entre(AM, [x2 - 1.0, 1.2, z], [x2 + 1.0, 1.2, z], 0.045, GEO.cil6)); }
  // banco de abdominal inclinado
  const x3 = x2 + 5;
  p.push(cx(AM, x3, 0.55, 0.3, 1.7, 0.08, 0.45, [0, 0, 0.3]), cil(AZ, x3 - 0.6, 0.3, 0.3, 0.05, 0.6, GEO.cil6), cil(AZ, x3 + 0.6, 0.5, 0.3, 0.05, 1.0, GEO.cil6));
  // leg press: assento e pedais
  const x4 = x3 + 5;
  p.push(cx(AZ, x4, 0.5, 0.5, 0.5, 0.08, 0.5), cx(AZ, x4, 0.78, 0.74, 0.5, 0.5, 0.06), cil(AM, x4, 0.25, 0.5, 0.07, 0.5, GEO.cil6), entre(AM, [x4, 0.5, 0.3], [x4, 0.6, -0.3], 0.05), cx(0x333333, x4, 0.6, -0.34, 0.4, 0.25, 0.04));
  // piso emborrachado verde em cada aparelho
  for (const x of [x0, x1, x2, x3, x4]) p.push(cx(0x4f8a5a, x, 0.02, 0.2, 2.6, 0.04, 2.0));
  return { pecas: p, lugares: [[x0 - 0.05, -0.15, 0], [x1, -0.15, 0], [x2, -0.9, 0], [x3 + 1.2, -0.5, 0.3]] };
}
// braço (do ombro, na origem, para baixo, −y), para girar no ombro; tingido pela cor da instância (pele)
export function geometriaBraco() {
  return juntar([entre(0xffffff, [0, 0, 0], [0, -0.48, 0], 0.06), esf(0xffffff, 0, -0.52, 0, 0.06, 0.06, 0.06, undefined, GEO.bola)]);
}

// ─── AEROMODELOS ───
// aviãozinho de asa alta (2,4 m de asa), frente +x, hélice na frente
export function geometriaAviao(cor = 0xd8343c) {
  return juntar([
    cx(cor, 0, 0, 0, 1.5, 0.22, 0.22), [GEO.cone, cor, [0.85, 0, 0], [0.13, 0.25, 0.13], [0, 0, -Math.PI / 2]],
    entre(cor, [-0.75, 0, 0], [-1.25, 0.05, 0], 0.08), cx(0xf4f4f0, 0.15, 0.15, 0, 0.42, 0.04, 2.4), cx(cor, 0.15, 0.16, 1.1, 0.43, 0.045, 0.22), cx(cor, 0.15, 0.16, -1.1, 0.43, 0.045, 0.22),
    cx(0xf4f4f0, -1.2, 0.06, 0, 0.26, 0.03, 0.8), cx(cor, -1.22, 0.24, 0, 0.26, 0.36, 0.03),
    cx(0x7fb2d8, 0.35, 0.13, 0, 0.3, 0.1, 0.2), [GEO.cil16, 0x6b6f73, [0.98, 0, 0], [0.32, 0.01, 0.32], [0, 0, Math.PI / 2]]
  ]);
}

// ─── DOMINGO NO GRAMADO ───
// bicicleta com ciclista (frente +x) e patinador (frente +x)
export function geometriaCiclista() {
  const p = [];
  for (const x of [-0.5, 0.5]) p.push([new THREE.TorusGeometry(0.33, 0.035, 5, 14), 0x222222, [x, 0.35, 0], [1, 1, 1]]);
  p.push(entre(0x2fa45a, [-0.5, 0.35, 0], [0, 0.35, 0], 0.03, GEO.cil6), entre(0x2fa45a, [0, 0.35, 0], [-0.15, 0.85, 0], 0.03, GEO.cil6), entre(0x2fa45a, [-0.15, 0.85, 0], [0.42, 0.85, 0], 0.03, GEO.cil6));
  p.push(entre(0x2fa45a, [0.42, 0.85, 0], [0.5, 0.35, 0], 0.03, GEO.cil6), entre(0x2fa45a, [-0.5, 0.35, 0], [-0.15, 0.85, 0], 0.03, GEO.cil6), entre(0x333333, [0.42, 0.85, 0], [0.38, 1.05, 0], 0.025, GEO.cil6));
  p.push(cx(0x333333, 0.38, 1.05, 0, 0.06, 0.04, 0.5), cx(0x222222, -0.17, 0.92, 0, 0.24, 0.06, 0.12));
  p.push(...girarY([
    cx(0x24345e, -0.1, 0.62, 0.0, 0.14, 0.55, 0.15, [0.5, 0, 0]), cx(0x24345e, 0.1, 0.62, 0.05, 0.14, 0.55, 0.15, [0.2, 0, 0]),
    cx(0xf2b631, 0, 1.3, -0.14, 0.4, 0.55, 0.24, [-0.5, 0, 0]), entre(0xf2b631, [-0.2, 1.48, -0.25], [-0.24, 1.1, -0.52], 0.055), entre(0xf2b631, [0.2, 1.48, -0.25], [0.24, 1.1, -0.52], 0.055),
    ...cabeca(0, 1.68, -0.34, PELES[2], CABELOS[2], 0.13)
  ], [-0.15, 0, 0], -Math.PI / 2));
  return juntar(p);
}
export function geometriaPatinador() {
  return juntar([
    ...girarY([
      cx(0x1fa7a0, -0.1, 0.45, 0.05, 0.15, 0.8, 0.17, [0.25, 0, 0]), cx(0x1fa7a0, 0.1, 0.45, -0.05, 0.15, 0.8, 0.17, [-0.25, 0, 0]),
      cx(0xe86fa8, 0, 1.12, -0.08, 0.42, 0.56, 0.24, [-0.25, 0, 0]),
      entre(0xe86fa8, [-0.25, 1.32, -0.05], [-0.45, 0.95, 0.15], 0.055), entre(0xe86fa8, [0.25, 1.32, -0.05], [0.45, 0.95, -0.2], 0.055),
      ...cabeca(0, 1.56, -0.18, PELES[0], CABELOS[3], 0.13),
      cx(0xf4f4f4, -0.1, 0.07, 0.13, 0.13, 0.1, 0.3), cx(0xf4f4f4, 0.1, 0.07, -0.1, 0.13, 0.1, 0.3)
    ], [0, 0, 0], -Math.PI / 2)
  ]);
}
// carrinho de sorvete (branco e azul, guarda-sol listrado) e carrinho de pipoca (vermelho com vitrine), frente para −z
export function carrinhoSorvete() {
  const p = [cx(0xf6f4ee, 0, 0.75, 0, 1.3, 0.75, 0.7), cx(0x6fb6e8, 0, 1.15, 0, 1.34, 0.06, 0.74), cx(0x6fb6e8, 0, 0.55, -0.36, 1.1, 0.18, 0.02)];
  for (const x of [-0.45, 0.45]) p.push([GEO.cil16, 0x222222, [x, 0.22, -0.38], [0.22, 0.06, 0.22], [Math.PI / 2, 0, 0]], [GEO.cil16, 0x222222, [x, 0.22, 0.38], [0.22, 0.06, 0.22], [Math.PI / 2, 0, 0]]);
  p.push(cil(0x9aa0a6, 0.5, 1.75, 0.1, 0.025, 1.4, GEO.cil6), [new THREE.ConeGeometry(1, 1, 12), 0xe86fa8, [0.5, 2.55, 0.1], [0.95, 0.35, 0.95]], [new THREE.ConeGeometry(1, 1, 12), 0xf6f4ee, [0.5, 2.58, 0.1], [0.6, 0.32, 0.6]]);
  p.push(cil(0xf2c230, -0.35, 1.25, 0.1, 0.06, 0.16, GEO.cil6), esf(0xf6c6d8, -0.35, 1.36, 0.1, 0.07, 0.07, 0.07, undefined, GEO.bola), esf(0x8a5a33, -0.15, 1.36, 0.1, 0.07, 0.07, 0.07, undefined, GEO.bola));
  return p;
}
export function carrinhoPipoca() {
  const p = [cx(0xd8343c, 0, 0.7, 0, 1.2, 0.6, 0.7), cx(0xf6f4ee, 0, 0.45, -0.36, 1.2, 0.1, 0.02), cx(0xd9eef8, 0, 1.3, 0, 0.9, 0.6, 0.55), cx(0xf6dc8a, 0, 1.12, 0, 0.86, 0.24, 0.51)];
  for (const x of [-0.42, 0.42]) for (const z of [-0.26, 0.26]) p.push(cil(0xd8343c, x, 1.3, z, 0.025, 0.6, GEO.cil6));
  p.push(cx(0xd8343c, 0, 1.66, 0, 1.1, 0.1, 0.75), cx(0xf6f4ee, 0, 1.75, 0, 0.8, 0.08, 0.55));
  for (const x of [-0.5, 0.5]) p.push([GEO.cil16, 0x222222, [x, 0.25, 0.38], [0.25, 0.06, 0.25], [Math.PI / 2, 0, 0]]);
  p.push(entre(0x9aa0a6, [0.6, 0.85, 0.2], [1.05, 0.9, 0.35], 0.025, GEO.cil6));
  return p;
}
// balão de criança (preso na mão erguida de `pessoa(..., { bracos: 'cima' })`, em coordenadas da pessoa)
export function balao(pos, giro, cor, esc = 1) {
  const p = [entre(0xdddddd, [0.43, 1.9, -0.05], [0.5, 2.7, -0.05], 0.006, GEO.cil6), esf(cor, 0.5, 2.92, -0.05, 0.2, 0.25, 0.2)];
  return girarY(p.map(([g, c, [x, y, z], e, r]) => [g, c, [x * esc, y * esc, z * esc], e.map((v) => v * esc), r]), pos, giro);
}
// toalha xadrez (6 × 6 quadrados) com a cesta, no chão, centrada em pos
export function toalhaXadrez([x0, y0, z0], giro, cor = 0xd8343c, tam = 2.2) {
  const p = [], n = 6, q = tam / n;
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) p.push(cx((i + j) % 2 ? cor : 0xf6f4ee, -tam / 2 + (i + 0.5) * q, 0.015, -tam / 2 + (j + 0.5) * q, q, 0.02, q));
  p.push(cx(0x9c6a3c, 0.4, 0.15, 0.3, 0.45, 0.28, 0.3), [new THREE.TorusGeometry(0.17, 0.02, 4, 10, Math.PI), 0x7a5230, [0.4, 0.29, 0.3], [1, 1, 1]]);
  p.push(esf(0xd8343c, -0.3, 0.07, -0.2, 0.07, 0.07, 0.07, undefined, GEO.bola), esf(0xf2c230, -0.15, 0.07, -0.3, 0.09, 0.06, 0.06, undefined, GEO.bola), cil(0xf6f4ee, 0.1, 0.06, -0.4, 0.05, 0.12, GEO.cil6));
  return girarY(p, [x0, y0, z0], giro);
}
// pipa (losango de duas cores com rabiola), no plano xy, frente para −z; tingida pela cor da instância
export function geometriaPipa() {
  const A = [0, 0.55, 0], B = [0.42, 0.05, 0], C = [0, -0.65, 0], D = [-0.42, 0.05, 0];
  const g = triangulos([[A, D, B, 0xffffff], [B, D, C, 0xd9d9d9], [A, B, D, 0xffffff], [B, C, D, 0xd9d9d9]]);
  const rab = juntar([...[0, 1, 2, 3, 4].map((k) => cx(0xffffff, Math.sin(k * 1.3) * 0.08, -0.85 - k * 0.32, 0, 0.14, 0.06, 0.02, [0, 0, k * 0.5])), entre(0x888888, [0, -0.65, 0], [0, -2.3, 0], 0.008, GEO.cil6)]);
  rab.deleteAttribute('uv');
  return juntarTudo([g, rab]);
}

// ─── LAGO DO CAFÉ: pedra com a tartaruga tomando sol (frente +x), com a pedra no chão da água (y = 0 = água) ───
export function pedraComTartaruga() {
  const CASCO = 0x4d5a2c;
  return [
    esf(0x8d8478, 0, 0.12, 0, 0.9, 0.42, 0.7, undefined, GEO.bola), esf(0x7a7266, -0.7, 0.02, 0.45, 0.5, 0.25, 0.4, undefined, GEO.bola),
    [new THREE.SphereGeometry(1, 10, 5, 0, Math.PI * 2, 0, Math.PI / 2), CASCO, [0.05, 0.5, 0], [0.32, 0.16, 0.25]],
    cil(0x6b5a2e, 0.05, 0.5, 0, 0.33, 0.03, GEO.cil16),
    esf(0x7a8a3a, 0.4, 0.56, 0, 0.09, 0.07, 0.07), esf(0x111111, 0.46, 0.58, 0.045, 0.012, 0.012, 0.012, undefined, GEO.bola), esf(0x111111, 0.46, 0.58, -0.045, 0.012, 0.012, 0.012, undefined, GEO.bola),
    ...[[0.2, 0.2], [0.2, -0.2], [-0.15, 0.2], [-0.15, -0.2]].map(([x, z]) => esf(0x7a8a3a, x, 0.49, z, 0.08, 0.035, 0.06, undefined, GEO.bola))
  ];
}
// taboa (planta da beira): um tufo de folhas finas e duas espigas marrons
export function taboa([x0, y0, z0], esc = 1) {
  const p = [];
  for (let k = 0; k < 5; k++) { const a = k * 1.25; p.push(entre(0x5b8a3a, [0, 0, 0], [Math.cos(a) * 0.25, 1.3 + (k % 2) * 0.3, Math.sin(a) * 0.25], 0.025, GEO.cil6)); }
  p.push(entre(0x6b8a3a, [0.05, 0, 0], [0.08, 1.5, 0.02], 0.012, GEO.cil6), cil(0x6b4426, 0.08, 1.4, 0.02, 0.04, 0.25, GEO.cil6));
  return p.map(([g, c, [x, y, z], e, r]) => [g, c, [x0 + x * esc, y0 + y * esc, z0 + z * esc], e.map((v) => v * esc), r]);
}
