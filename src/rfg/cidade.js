// Surpresas da cidade da prova "Run for Girls" (Piracicaba-SP, prova feminina perto do Dia Internacional da Mulher):
// lilás, rosa, verde-água e branco, estilo desenho animado 3D low-poly, tudo gerado em código (sem marca, sem logotipo,
// gente anônima e sorrindo).
//
//   criarTorcidaMirim()   "Torcida mirim da escola": crianças atrás de uma cerca lilás, cartazes, pompons, bandeirinhas
//   criarBandeirada()     "Rotatória Praça das Bandeiradas": canteiro com zebras, bandeiras quadriculadas, pneus, semáforo
//   criarCavaleteHumor()  "Cavalete do Salão de Humor": charge da corredora com peixe na cabeça e caricaturista (opcoes.versao 0/1)
//   criarSantuario()      "Sinos e pombas do Santuário": campanário, capelinha, sino que balança, bando de pombas
//   criarPiracema()       "Piracema": rio com peixes que saltam, respingos, cardume e plaquinha
//
// Cada função devolve { grupo, animar, descartar, largura, profundidade, altura }. Origem = chão, no ponto do lado da
// rua mais próximo do centro da cena; x ao longo da rua (cena centrada em x = 0); a rua fica para −z e a cena se estende
// para +z; y para cima. Nada em z < −0.5.
// animar(dt, t, ds, tocar): ds = distância (m) ao longo da pista até o centro da cena (negativo antes de chegar).
// Sons pedidos a `tocar` (minúsculas, sem acento): 'torcida' (ds ≈ −30), 'bandeirada' (ds ≈ −5), 'lapis' (ds ≈ −18 e −3),
// 'sino' (ds ≈ −10), 'splash' (ds ≈ −14 e quando o peixe lilás cai na água durante a passagem).
// Orçamento: ≤ 8 desenhos e ≤ 15 mil triângulos por surpresa; texturas de canvas ≤ 256x256 (criadas só com `document`).
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { juntar, malhaDe, matCores, matCoresDuplo } from '../americanaModelos.js';

const SRGB = THREE.SRGBColorSpace;
const PI = Math.PI;

// ───────────────────────── geometrias e peças ─────────────────────────
// prisma triangular unitário: base de x = −.5..+.5 em y = 0, ponta em (0, 1), de z = 0 (frente, olhando para −z) a z = 1
function prismaUnitario() {
  const A = [-0.5, 0, 0], B = [0.5, 0, 0], C = [0, 1, 0], A2 = [-0.5, 0, 1], B2 = [0.5, 0, 1], C2 = [0, 1, 1];
  const t = [[A, C, B], [A2, B2, C2], [A, A2, C2], [A, C2, C], [B, C, C2], [B, C2, B2], [A, B, B2], [A, B2, A2]];
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(t.flat(2), 3));
  g.computeVertexNormals();
  return g;
}
function triUnitario() { // bandeirinha: ponta para baixo, no plano xy
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute([-0.5, 0, 0, 0.5, 0, 0, 0, -1, 0], 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute([0, 0, -1, 0, 0, -1, 0, 0, -1], 3));
  return g;
}
function estrelaUnitaria() { // estrela de 5 pontas no plano xy (raio 1)
  const p = [], n = [], pts = [];
  for (let i = 0; i < 10; i++) { const a = PI / 2 + (i * PI) / 5, r = i % 2 ? 0.42 : 1; pts.push([Math.cos(a) * r, Math.sin(a) * r, 0]); }
  for (let i = 0; i < 10; i++) { p.push(0, 0, 0, ...pts[(i + 1) % 10], ...pts[i]); n.push(0, 0, -1, 0, 0, -1, 0, 0, -1); }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3));
  return g;
}
const GEO = {
  caixa: new THREE.BoxGeometry(1, 1, 1),
  cil: new THREE.CylinderGeometry(1, 1, 1, 10),
  cil6: new THREE.CylinderGeometry(1, 1, 1, 6),
  cil16: new THREE.CylinderGeometry(1, 1, 1, 16),
  cil28: new THREE.CylinderGeometry(1, 1, 1, 28),
  esfera: new THREE.SphereGeometry(1, 10, 7),
  bola: new THREE.SphereGeometry(1, 7, 5),
  ico: new THREE.IcosahedronGeometry(1, 0),
  cone: new THREE.ConeGeometry(1, 1, 10),
  cone5: new THREE.ConeGeometry(1, 1, 5),
  cone4: new THREE.ConeGeometry(1, 1, 4),
  sorriso: new THREE.TorusGeometry(1, 0.22, 4, 8, PI),
  arco: new THREE.TorusGeometry(1, 0.2, 5, 14, PI),
  anel: new THREE.TorusGeometry(1, 0.12, 5, 16),
  pneu: new THREE.TorusGeometry(0.27, 0.11, 5, 10),
  prisma: prismaUnitario(),
  tri: triUnitario(),
  estrela: estrelaUnitaria()
};
const cx = (cor, x, y, z, sx, sy, sz, r) => [GEO.caixa, cor, [x, y, z], [sx, sy, sz], r];
const esf = (cor, x, y, z, sx, sy, sz, r, geo = GEO.esfera) => [geo, cor, [x, y, z], [sx, sy, sz], r];
const cil = (cor, x, y, z, raio, h, geo = GEO.cil) => [geo, cor, [x, y, z], [raio, h, raio]];
const _q = new THREE.Quaternion(), _e = new THREE.Euler(), _u = new THREE.Vector3(), _y = new THREE.Vector3(0, 1, 0);
// cilindro (ou cone, com a ponta em `b`) de `a` até `b`
function entre(cor, a, b, raio, geo = GEO.cil) {
  _u.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
  const L = _u.length();
  _e.setFromQuaternion(_q.setFromUnitVectors(_y, _u.normalize()));
  return [geo, cor, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], [raio, L, raio], [_e.x, _e.y, _e.z]];
}
// gira peças em torno de y e as põe em `pos`
const _qp = new THREE.Quaternion(), _qg = new THREE.Quaternion(), _v = new THREE.Vector3();
function girarY(pecas, [ox, oy, oz], giro) {
  _qg.setFromAxisAngle(_y, giro);
  return pecas.map(([g, cor, [x, y, z], e, r = [0, 0, 0]]) => {
    _v.set(x, y, z).applyQuaternion(_qg);
    _qp.setFromEuler(_e.set(...r)).premultiply(_qg);
    _e.setFromQuaternion(_qp);
    return [g, cor, [ox + _v.x, oy + _v.y, oz + _v.z], e, [_e.x, _e.y, _e.z]];
  });
}
const rampa = (a, b, x) => { const k = Math.min(1, Math.max(0, (x - a) / (b - a))); return k * k * (3 - 2 * k); };
const mix = (a, b, k) => a + (b - a) * k;
function mulberry(seed) {
  let s = seed >>> 0;
  return () => { s = (s + 0x6d2b79f5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
// dispara uma vez quando ds passa de `alvo` (e rearma quando o corredor volta para bem antes)
function gatilho(alvo, janela = 25) {
  let ativo = false;
  return (ds) => {
    if (!ativo && ds >= alvo && ds <= alvo + janela) { ativo = true; return true; }
    if (ativo && ds < alvo - 12) ativo = false;
    return false;
  };
}
// largura/profundidade/altura da pegada do grupo parado
function medir(grupo) {
  grupo.updateMatrixWorld(true);
  const b = new THREE.Box3().setFromObject(grupo);
  return { largura: Math.ceil(2 * Math.max(Math.abs(b.min.x), Math.abs(b.max.x)) * 2) / 2, profundidade: Math.ceil(b.max.z * 2) / 2, altura: Math.ceil(b.max.y * 10) / 10 };
}
function malhaTri(geo, mat) { const m = new THREE.Mesh(geo, mat); m.castShadow = true; m.receiveShadow = true; return m; }

// ───────────────────────── gente (anônima, sorrindo) ─────────────────────────
const PELES = [0xf1c27d, 0xe0ac69, 0xc68642, 0x8d5524, 0xffd7b5];
// cabeça olhando para −z: olhos grandes, bochechas, sorriso; `pen`: curto | rabo | trancas | coque | crespo
function cabeca(x, y, z, pele, cabelo, r, pen = 'curto') {
  const p = [
    esf(pele, x, y, z, r, r * 1.06, r),
    esf(cabelo, x, y + r * 0.34, z + r * 0.2, r * 1.05, r * 0.82, r * 0.97, undefined, GEO.bola),
    esf(0xffffff, x - r * 0.36, y + r * 0.1, z - r * 0.86, r * 0.2, r * 0.24, r * 0.1, undefined, GEO.ico),
    esf(0xffffff, x + r * 0.36, y + r * 0.1, z - r * 0.86, r * 0.2, r * 0.24, r * 0.1, undefined, GEO.ico),
    esf(0x1b1b26, x - r * 0.36, y + r * 0.07, z - r * 0.94, r * 0.11, r * 0.14, r * 0.06, undefined, GEO.ico),
    esf(0x1b1b26, x + r * 0.36, y + r * 0.07, z - r * 0.94, r * 0.11, r * 0.14, r * 0.06, undefined, GEO.ico),
    esf(0xf59aa8, x - r * 0.62, y - r * 0.2, z - r * 0.78, r * 0.2, r * 0.12, r * 0.06, undefined, GEO.ico),
    esf(0xf59aa8, x + r * 0.62, y - r * 0.2, z - r * 0.78, r * 0.2, r * 0.12, r * 0.06, undefined, GEO.ico),
    [GEO.sorriso, 0x8a2f3a, [x, y - r * 0.2, z - r * 0.96], [r * 0.38, r * 0.38, r * 0.3], [0, 0, PI]]
  ];
  if (pen === 'rabo') p.push(esf(cabelo, x, y + r * 0.2, z + r * 1.15, r * 0.34, r * 0.6, r * 0.34, [0.5, 0, 0], GEO.bola), esf(0xff6fb0, x, y + r * 0.62, z + r * 0.92, r * 0.2, r * 0.2, r * 0.2, undefined, GEO.ico));
  if (pen === 'trancas') for (const s of [-1, 1]) p.push(esf(cabelo, x + s * r * 1.05, y - r * 0.3, z + r * 0.15, r * 0.26, r * 0.62, r * 0.26, undefined, GEO.bola), esf(0xb58cf0, x + s * r * 1.0, y + r * 0.2, z + r * 0.1, r * 0.2, r * 0.2, r * 0.2, undefined, GEO.ico));
  if (pen === 'coque') p.push(esf(cabelo, x, y + r * 1.15, z + r * 0.2, r * 0.42, r * 0.42, r * 0.42, undefined, GEO.bola), esf(0xff6fb0, x, y + r * 0.88, z + r * 0.2, r * 0.46, r * 0.1, r * 0.46, undefined, GEO.ico));
  if (pen === 'crespo') p.push(esf(cabelo, x, y + r * 0.4, z + r * 0.35, r * 1.3, r * 1.1, r * 1.15, undefined, GEO.bola));
  return p;
}

// pompom de fitas (esfera central + fitas cônicas em todas as direções)
const DIRS = (() => { const d = []; const n = 8; for (let i = 0; i < n; i++) { const y = 1 - (2 * i + 1) / n, r = Math.sqrt(1 - y * y), a = i * 2.39996; d.push([Math.cos(a) * r, y, Math.sin(a) * r]); } return d; })();
function pompom(c, cores, raio = 0.2) {
  const p = [esf(cores[0], c[0], c[1], c[2], raio * 0.5, raio * 0.5, raio * 0.5, undefined, GEO.ico)];
  DIRS.forEach((d, i) => p.push(entre(cores[i % cores.length], c, [c[0] + d[0] * raio, c[1] + d[1] * raio, c[2] + d[2] * raio], raio * 0.2, GEO.cone5)));
  return p;
}

// Criança ou adulta em pé olhando para −z, em pé com os braços para cima. Devolve as partes: corpo, pompom esquerdo e direito
// (cada um balança em torno da mão) e onde fica a ponta da vara do cartaz.
function pecasGente(H, o) {
  const { camisa, calca, pele, cabelo, pen = 'curto', adulto = false, bracos = 'pompons', cores = [0xff6fb0, 0xb58cf0, 0xffffff] } = o;
  const k = adulto ? { hip: 0.5, topo: 0.8, rc: 0.085, larg: 0.23, prof: 0.14 } : { hip: 0.42, topo: 0.72, rc: 0.15, larg: 0.3, prof: 0.17 };
  const h = (v) => v * H;
  const lx = h(k.larg * 0.22);
  const p = [];
  for (const s of [-1, 1]) {
    p.push(cx(0xf4f1ff, s * lx, h(0.03), h(-0.02), h(0.1), h(0.06), h(0.17)));
    if (adulto) p.push(cx(calca, s * lx, h((0.055 + k.hip) / 2), 0, h(0.105), h(k.hip - 0.055), h(0.115)));
    else p.push(cx(pele, s * lx, h(0.16), 0, h(0.075), h(0.215), h(0.085)), cx(calca, s * lx, h((0.27 + k.hip + 0.02) / 2), 0, h(0.11), h(k.hip + 0.02 - 0.27), h(0.125)));
  }
  p.push(cx(camisa, 0, h((k.hip + k.topo) / 2), 0, h(k.larg), h(k.topo - k.hip), h(k.prof)));
  p.push(cx(calca, 0, h(k.hip), 0, h(k.larg * 0.98), h(0.06), h(k.prof * 1.02)));
  for (const s of [-1, 1]) p.push(esf(camisa, s * h(k.larg / 2), h(k.topo - 0.025), 0, h(0.06), h(0.055), h(0.07), undefined, GEO.bola));
  p.push(cil(pele, 0, h(k.topo + 0.012), 0, h(0.04), h(0.04), GEO.cil6));
  p.push(...cabeca(0, h(k.topo + k.rc + 0.008), 0, pele, cabelo, h(k.rc), pen));
  const pomE = [], pomD = [];
  let vara = null, maoE, maoD;
  const sy = h(k.topo - 0.03);
  for (const s of [-1, 1]) {
    const S = [s * h(k.larg / 2 + 0.012), sy, 0];
    let M;
    if (bracos === 'cartaz') M = [s * h(0.17), h(1.12), h(-0.1)];
    else M = [s * h(adulto ? 0.2 : 0.28), h(1.1), h(-0.03)];
    const E = [(S[0] + M[0]) / 2 + s * h(0.035), (S[1] + M[1]) / 2, (S[2] + M[2]) / 2 - h(0.04)];
    p.push(entre(camisa, S, E, h(0.045), GEO.cil6), entre(pele, E, M, h(0.037), GEO.cil6), esf(pele, M[0], M[1], M[2], h(0.05), h(0.05), h(0.05), undefined, GEO.ico));
    if (bracos === 'pompons') {
      const c = [M[0], M[1] + h(0.1), M[2]];
      (s < 0 ? pomE : pomD).push(...pompom(c, cores, h(adulto ? 0.17 : 0.19)));
    }
    if (s < 0) maoE = M; else maoD = M;
  }
  if (bracos === 'cartaz') vara = [0, h(1.12) + 0.04, h(-0.1) - 0.02]; // o cartaz fica de pé sobre as duas mãos
  return { corpo: p, pomE, pomD, maoE, maoD, vara };
}

// ───────────────────────── várias cópias animadas em uma malha só ─────────────────────────
// Base: peças agrupadas por "parte" (0 = corpo, 1.. = partes que giram em torno de um pivô). Cada instância pode ter
// a sua base. `atualizar` refaz as posições dos vértices da instância (posição, guinada, arfagem, rolagem, escala e
// rotações/escalas por parte). Ordem de Euler 'YXZ' com (rol, yaw, cab): para coisas que olham para +x, `cab` é a
// cabeçada (nariz para cima) e `rol` é a rolagem; para coisas que olham para −z, `cab` é o balanço de lado.
function criarBase(partes) {
  const geos = [], ids = [];
  partes.forEach((pt, k) => {
    if (!pt || !pt.pecas.length) return;
    const g = juntar(pt.pecas);
    geos.push(g); ids.push([k, g.attributes.position.count]);
  });
  const g = mergeGeometries(geos);
  const n = g.attributes.position.count, parte = new Uint8Array(n);
  let o = 0;
  for (const [k, c] of ids) { parte.fill(k, o, o + c); o += c; }
  const base = { pos: new Float32Array(g.attributes.position.array), nor: new Float32Array(g.attributes.normal.array), col: new Float32Array(g.attributes.color.array), parte, n, pivos: partes.map((pt) => (pt ? pt.pivo : null)) };
  g.dispose(); geos.forEach((x) => x.dispose());
  return base;
}
const _Mb = new THREE.Matrix4(), _T1 = new THREE.Matrix4(), _T2 = new THREE.Matrix4(), _Rp = new THREE.Matrix4(), _Qb = new THREE.Quaternion(), _Qr = new THREE.Quaternion(), _Eb = new THREE.Euler(), _Er = new THREE.Euler(), _P = new THREE.Vector3(), _S = new THREE.Vector3(), _N = new THREE.Vector3(), _Z = new THREE.Vector3();
class Instancias {
  constructor(bases, material) {
    this.bases = bases;
    this.off = []; let tot = 0;
    for (const b of bases) { this.off.push(tot); tot += b.n; }
    const pos = new Float32Array(tot * 3), nor = new Float32Array(tot * 3), col = new Float32Array(tot * 3);
    bases.forEach((b, i) => { pos.set(b.pos, this.off[i] * 3); nor.set(b.nor, this.off[i] * 3); col.set(b.col, this.off[i] * 3); });
    this.corBase = new Float32Array(col);
    this.geo = new THREE.BufferGeometry();
    this.geo.setAttribute('position', new THREE.BufferAttribute(pos, 3).setUsage(THREE.DynamicDrawUsage));
    this.geo.setAttribute('normal', new THREE.BufferAttribute(nor, 3).setUsage(THREE.DynamicDrawUsage));
    this.geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
    this.malha = new THREE.Mesh(this.geo, material);
    this.malha.frustumCulled = false; this.malha.castShadow = true; this.malha.receiveShadow = true;
    this.mats = Array.from({ length: 6 }, () => new THREE.Matrix4());
    this.quats = Array.from({ length: 6 }, () => new THREE.Quaternion());
  }
  // rots[k] = [rx, ry, rz, sx = 1, sy = 1, sz = 1] da parte k (em torno do pivô)
  atualizar(i, px, py, pz, yaw = 0, cab = 0, rol = 0, esc = 1, rots = null) {
    const b = this.bases[i], o = this.off[i];
    _Qb.setFromEuler(_Eb.set(rol, yaw, cab, 'YXZ'));
    _Mb.compose(_P.set(px, py, pz), _Qb, _S.set(esc, esc, esc));
    const np = b.pivos.length;
    for (let k = 0; k < np && k < 6; k++) {
      const r = k && rots ? rots[k] : null, piv = b.pivos[k];
      if (!r || !piv) { this.mats[k].copy(_Mb); this.quats[k].copy(_Qb); continue; }
      _Qr.setFromEuler(_Er.set(r[0], r[1], r[2]));
      _T1.makeTranslation(piv[0], piv[1], piv[2]);
      _T2.makeTranslation(-piv[0], -piv[1], -piv[2]);
      _Rp.compose(_Z.set(0, 0, 0), _Qr, _S.set(r[3] ?? 1, r[4] ?? 1, r[5] ?? 1));
      this.mats[k].copy(_Mb).multiply(_T1).multiply(_Rp).multiply(_T2);
      this.quats[k].copy(_Qb).multiply(_Qr);
    }
    const P = this.geo.attributes.position.array, N = this.geo.attributes.normal.array;
    for (let v = 0; v < b.n; v++) {
      const k = b.parte[v], e = this.mats[k].elements, x = b.pos[v * 3], y = b.pos[v * 3 + 1], z = b.pos[v * 3 + 2], j = (o + v) * 3;
      P[j] = e[0] * x + e[4] * y + e[8] * z + e[12];
      P[j + 1] = e[1] * x + e[5] * y + e[9] * z + e[13];
      P[j + 2] = e[2] * x + e[6] * y + e[10] * z + e[14];
      _N.set(b.nor[v * 3], b.nor[v * 3 + 1], b.nor[v * 3 + 2]).applyQuaternion(this.quats[k]);
      N[j] = _N.x; N[j + 1] = _N.y; N[j + 2] = _N.z;
    }
  }
  esconder(i, x = 0, z = 0) { this.atualizar(i, x, 0, z, 0, 0, 0, 0.0001); }
  // mistura as cores da instância com `cor` (k = 0 volta ao normal)
  tingir(i, cor, k) {
    const b = this.bases[i], o = this.off[i] * 3, C = this.geo.attributes.color.array, c = new THREE.Color(cor);
    for (let v = 0; v < b.n; v++) {
      const j = o + v * 3;
      C[j] = mix(this.corBase[j], c.r, k); C[j + 1] = mix(this.corBase[j + 1], c.g, k); C[j + 2] = mix(this.corBase[j + 2], c.b, k);
    }
    this.geo.attributes.color.needsUpdate = true;
  }
  fim() {
    this.geo.attributes.position.needsUpdate = true; this.geo.attributes.normal.needsUpdate = true;
    this.geo.boundingBox = null; this.geo.boundingSphere = null;
  }
}

// ───────────────────────── texturas de canvas (contagem de uso, descartadas com o último modelo) ─────────────────────────
const _tex = new Map();
function pegarTex(chave, fabrica) {
  if (typeof document === 'undefined') return null;
  let e = _tex.get(chave);
  if (!e) {
    const c = fabrica();
    if (!c) return null;
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = SRGB; t.anisotropy = 4;
    e = { t, n: 0 }; _tex.set(chave, e);
  }
  e.n++;
  return e.t;
}
function soltarTex(chaves) {
  for (const k of chaves) { const e = _tex.get(k); if (e && --e.n <= 0) { e.t.dispose(); _tex.delete(k); } }
}
const FONTE = '"Comic Sans MS","Chalkboard SE","Marker Felt","Segoe Print","Bradley Hand",cursive,sans-serif';
function tela(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; }
// texto à mão (encolhe para caber em `larg`), com contorno
function texto(g, s, x, y, larg, tam, cor, contorno, ang = 0, peso = 'bold') {
  g.save(); g.translate(x, y); g.rotate(ang); g.textAlign = 'center'; g.textBaseline = 'middle';
  let t = tam; g.font = `${peso} ${t}px ${FONTE}`;
  const m = g.measureText(s).width;
  if (m > larg) { t = (t * larg) / m; g.font = `${peso} ${t}px ${FONTE}`; }
  g.lineJoin = 'round';
  if (contorno) { g.lineWidth = Math.max(2, t * 0.18); g.strokeStyle = contorno; g.strokeText(s, 0, 0); }
  g.fillStyle = cor; g.fillText(s, 0, 0); g.restore();
  return t;
}
function coracao(g, x, y, s, cor) {
  g.save(); g.translate(x, y); g.scale(s, s); g.fillStyle = cor; g.beginPath();
  g.moveTo(0, 0.3); g.bezierCurveTo(-1, -0.4, -0.5, -1, 0, -0.5); g.bezierCurveTo(0.5, -1, 1, -0.4, 0, 0.3); g.fill(); g.restore();
}
function estrela(g, x, y, r, cor, contorno) {
  g.save(); g.translate(x, y); g.beginPath();
  for (let i = 0; i < 10; i++) { const a = -PI / 2 + (i * PI) / 5, rr = i % 2 ? r * 0.45 : r; g[i ? 'lineTo' : 'moveTo'](Math.cos(a) * rr, Math.sin(a) * rr); }
  g.closePath(); g.fillStyle = cor; g.fill();
  if (contorno) { g.lineWidth = Math.max(2, r * 0.18); g.strokeStyle = contorno; g.lineJoin = 'round'; g.stroke(); }
  g.restore();
}
const matTex = (tex, fallback = 0xf3e8d0, extra = {}) => new THREE.MeshStandardMaterial({
  map: tex || null, color: tex ? 0xffffff : fallback, roughness: 0.95, emissive: tex ? 0xffffff : 0x000000, emissiveMap: tex || null, emissiveIntensity: tex ? 0.28 : 0, ...extra
});

// descarta tudo o que o grupo criou (menos o material compartilhado) e solta as texturas
function descartarGrupo(grupo, usadas, extras = []) {
  if (grupo.userData.descartado) return;
  grupo.userData.descartado = true;
  grupo.traverse((o) => {
    if (o.geometry) o.geometry.dispose();
    if (o.material && o.material !== matCores && o.material !== matCoresDuplo) o.material.dispose();
  });
  extras.forEach((f) => f());
  soltarTex(usadas);
}

// ═════════════════════════════════════════════════════════════════════════
// 1) TORCIDA MIRIM DA ESCOLA
// ═════════════════════════════════════════════════════════════════════════
const LILAS = 0xb99be0, LILAS_ESC = 0x8a6bc4, BRANCO = 0xfbf8ff, ROSA = 0xff6fb0, VERDE_AGUA = 0x4ec9b0;
const CARTAZES = [
  { linhas: ['VAI,', 'MÃE!'], bg: '#ffc2dc', tinta: '#5b2a86', tam: 46 },
  { linhas: ['VAI,', 'TIA!'], bg: '#bdf2dc', tinta: '#5b2a86', tam: 46 },
  { linhas: ['MULHER', 'QUE CORRE', 'INSPIRA!'], bg: '#dcc8ff', tinta: '#4a2a7a', tam: 30 },
  { linhas: ['VOCÊ', 'CONSEGUE!'], bg: '#fff0a0', tinta: '#5b2a86', tam: 32 }
];
function fabricaCartazes() {
  const [c, g] = tela(256, 256);
  CARTAZES.forEach((cz, i) => {
    const ox = (i % 2) * 128, oy = Math.floor(i / 2) * 128;
    g.fillStyle = cz.bg; g.fillRect(ox, oy, 128, 128);
    g.lineWidth = 7; g.strokeStyle = '#ffffff'; g.strokeRect(ox + 5, oy + 5, 118, 118);
    g.setLineDash([9, 7]); g.lineWidth = 3; g.strokeStyle = i % 2 ? '#e86fa8' : '#8a6bc4'; g.strokeRect(ox + 11, oy + 11, 106, 106); g.setLineDash([]);
    coracao(g, ox + 24, oy + 24, 13, '#ff4f9a'); estrela(g, ox + 104, oy + 24, 11, '#ffd23f', '#c98a00'); estrela(g, ox + 24, oy + 104, 9, '#ff9ecb', '#d34d8f'); coracao(g, ox + 104, oy + 106, 12, '#9a6be0');
    const n = cz.linhas.length, y0 = oy + 64 - ((n - 1) * cz.tam * 0.52);
    cz.linhas.forEach((l, j) => texto(g, l, ox + 64, y0 + j * cz.tam * 1.04, 104, cz.tam, cz.tinta, '#ffffff', (j % 2 ? 0.04 : -0.04)));
  });
  return c;
}
const KIDS = [
  { x: -4.1, z: 2.2, H: 1.34, camisa: VERDE_AGUA, calca: 0x2b3a67, pele: PELES[1], cabelo: 0x2b1d14, pen: 'rabo', bracos: 'pompons' },
  { x: -2.95, z: 2.1, H: 1.14, camisa: 0xf6c945, calca: 0x8a6bc4, pele: PELES[3], cabelo: 0x111111, pen: 'crespo', bracos: 'pompons' },
  { x: -1.6, z: 2.05, H: 1.12, camisa: 0x3d7be0, calca: 0x2b3a67, pele: PELES[0], cabelo: 0x7a5230, pen: 'trancas', bracos: 'cartaz', cartaz: 0 },
  { x: -0.5, z: 2.4, H: 1.0, camisa: 0xf08a3c, calca: 0x3d3a55, pele: PELES[2], cabelo: 0x2b1d14, pen: 'curto', bracos: 'cartaz', cartaz: 3 },
  { x: 0.6, z: 2.05, H: 1.16, camisa: 0xe8709f, calca: 0x4b3a7a, pele: PELES[4], cabelo: 0x4a2f1c, pen: 'coque', bracos: 'cartaz', cartaz: 2 },
  { x: 1.7, z: 2.4, H: 1.04, camisa: 0x7a66d6, calca: 0x2b3a67, pele: PELES[1], cabelo: 0x111111, pen: 'curto', bracos: 'cartaz', cartaz: 1 },
  { x: 3.0, z: 2.1, H: 1.24, camisa: 0xe5574f, calca: 0x3d3a55, pele: PELES[3], cabelo: 0x2b1d14, pen: 'trancas', bracos: 'pompons' },
  { x: 4.1, z: 2.2, H: 1.02, camisa: 0x4ec9b0, calca: 0x8a6bc4, pele: PELES[0], cabelo: 0x7a5230, pen: 'rabo', bracos: 'pompons' }
];
export function criarTorcidaMirim() {
  const usadas = [], grupo = new THREE.Group();
  grupo.name = 'torcida-mirim';
  const XA = -4.8, XB = 4.8, ZC = 1.5, P = [];
  // cerca baixa de madeira pintada de lilás/branco (≤ 1,1 m)
  const nPic = 28;
  for (let i = 0; i < nPic; i++) {
    const x = XA + 0.15 + (i / (nPic - 1)) * (XB - XA - 0.3), cor = i % 2 ? BRANCO : LILAS, h = 0.52 + (i % 2) * 0.06;
    P.push(cx(cor, x, h / 2 + 0.06, ZC, 0.2, h, 0.04), [GEO.prisma, cor, [x, h + 0.06, ZC - 0.02], [0.2, 0.1, 0.04]]);
  }
  P.push(cx(BRANCO, 0, 0.2, ZC + 0.04, XB - XA, 0.07, 0.035), cx(BRANCO, 0, 0.46, ZC + 0.04, XB - XA, 0.07, 0.035));
  const postes = [];
  for (let k = 0; k < 7; k++) {
    const x = XA + k * 1.6, alto = k === 0 || k === 2 || k === 4 || k === 6;
    postes.push(x);
    const hp = alto ? 2.2 : 0.74;
    P.push(cx(LILAS_ESC, x, hp / 2, ZC + 0.01, 0.1, hp, 0.1), esf(alto ? ROSA : 0xffffff, x, hp + 0.06, ZC + 0.01, 0.075, 0.075, 0.075));
  }
  // duas fiadas de bandeirinhas de papel em barbante baixo (≤ 2,2 m) entre postes da própria cerca
  const CORES_BAND = [0xff7fb7, 0xb58cf0, 0xffffff, 0x7fe0c0, 0xffd966];
  for (const [xa, xb] of [[postes[0], postes[2]], [postes[4], postes[6]]]) {
    const N = 9, pts = [];
    for (let i = 0; i <= N; i++) { const u = i / N; pts.push([mix(xa, xb, u), 2.17 - 0.3 * 4 * u * (1 - u), ZC - 0.02]); }
    for (let i = 0; i < N; i++) {
      P.push(entre(0xf3efe6, pts[i], pts[i + 1], 0.011, GEO.cil6));
      const m = [(pts[i][0] + pts[i + 1][0]) / 2, (pts[i][1] + pts[i + 1][1]) / 2 - 0.005, ZC - 0.02];
      P.push([GEO.tri, CORES_BAND[(i + (xa > 0 ? 2 : 0)) % 5], m, [0.32, 0.36, 1]]);
    }
  }
  // mochilas lisas no chão
  P.push(cx(0xe86fa8, -2.2, 0.2, 3.0, 0.34, 0.4, 0.2), cx(0x3d7be0, 2.3, 0.2, 3.1, 0.34, 0.4, 0.2), cx(0xf6c945, -1.8, 0.15, 3.15, 0.3, 0.3, 0.18));
  const estatico = malhaDe(P, matCoresDuplo);
  grupo.add(estatico);

  // crianças e professora (uma malha só, cada uma pula no seu tempo) + 3 balões amarrados nos postes
  const bases = [], info = [];
  for (const k of KIDS) {
    const g = pecasGente(k.H, { ...k });
    bases.push(criarBase([{ pecas: g.corpo }, { pecas: g.pomE, pivo: g.maoE }, { pecas: g.pomD, pivo: g.maoD }]));
    info.push({ ...k, vara: g.vara, fase: info.length * 1.9, ph: info.length * 0.9 });
  }
  const prof = pecasGente(1.68, { camisa: 0x3fae8a, calca: 0x4b3a7a, pele: PELES[2], cabelo: 0x2b1d14, pen: 'coque', adulto: true, bracos: 'pompons', cores: [0xb58cf0, 0xff6fb0, 0xffffff] });
  bases.push(criarBase([{ pecas: prof.corpo }, { pecas: prof.pomE, pivo: prof.maoE }, { pecas: prof.pomD, pivo: prof.maoD }]));
  info.push({ x: 5.5, z: 2.2, H: 1.68, prof: true, fase: 0.6, ph: 2.2 });
  const BAL = [[postes[0] - 0.02, ROSA], [postes[0] + 0.1, 0xffffff], [postes[6], 0xb58cf0]];
  for (const [, cor] of BAL) {
    const bp = [esf(cor, 0, 0.98, 0, 0.19, 0.24, 0.19, undefined, GEO.bola), [GEO.cone5, cor, [0, 0.72, 0], [0.04, 0.07, 0.04], [PI, 0, 0]], entre(0xf3efe6, [0, 0, 0], [0, 0.72, 0], 0.006, GEO.cil6)];
    bases.push(criarBase([null, { pecas: bp, pivo: [0, 0, 0] }]));
  }
  const gente = new Instancias(bases, matCoresDuplo);
  grupo.add(gente.malha);

  // cartazes (um atlas 2x2) presos em varas
  const tex = pegarTex('cidade-cartazes', fabricaCartazes);
  if (tex) usadas.push('cidade-cartazes');
  const cartazKids = info.map((k, i) => ({ k, i })).filter((q) => q.k.bracos === 'cartaz');
  const TAMC = 0.8, nq = cartazKids.length;
  const geoC = new THREE.BufferGeometry();
  const posC = new Float32Array(nq * 6 * 3), uvC = new Float32Array(nq * 6 * 2);
  cartazKids.forEach((q, n) => {
    const c = q.k.cartaz, u0 = (c % 2) * 0.5, v0 = 1 - (Math.floor(c / 2) + 1) * 0.5;
    const cantos = [[-1, 0], [-1, 1], [1, 0], [1, 0], [-1, 1], [1, 1]];
    // a frente olha para −z: a coordenada u corre ao contrário de x
    cantos.forEach(([sx, sy], j) => { uvC[(n * 6 + j) * 2] = u0 + (sx < 0 ? 0.5 : 0); uvC[(n * 6 + j) * 2 + 1] = v0 + sy * 0.5; });
  });
  geoC.setAttribute('position', new THREE.BufferAttribute(posC, 3).setUsage(THREE.DynamicDrawUsage));
  geoC.setAttribute('uv', new THREE.BufferAttribute(uvC, 2));
  const matC = matTex(tex, 0xffd9ec, { side: THREE.DoubleSide });
  const cartazes = malhaTri(geoC, matC);
  cartazes.frustumCulled = false; cartazes.castShadow = false;
  grupo.add(cartazes);
  const rotsP = [null, [0, 0, 0], [0, 0, 0]], rotsB = [null, [0, 0, 0]];
  function desenhar(dt, e, t) {
    info.forEach((k, i) => {
      const w = 2.3 + e * 3.4 + (i % 3) * 0.2;
      k.fase += dt * w;
      const amp = (0.035 + e * 0.2) * (k.H / 1.2) * (k.prof ? 0.7 : 1);
      const pulo = amp * Math.abs(Math.sin(k.fase)), balanco = Math.sin(k.fase * 0.5 + k.ph) * (0.03 + 0.08 * e);
      const f = 0.45 + e * 0.9;
      rotsP[1][0] = Math.sin(k.fase * 2 + k.ph) * 0.35 * f; rotsP[1][2] = Math.cos(k.fase * 2 + k.ph) * 0.55 * f;
      rotsP[2][0] = Math.sin(k.fase * 2 + k.ph + 1.7) * 0.35 * f; rotsP[2][2] = Math.cos(k.fase * 2 + k.ph + 1.7) * -0.55 * f;
      k.pulo = pulo; k.bal = balanco;
      gente.atualizar(i, k.x, pulo, k.z, 0, balanco, 0, 1, rotsP);
    });
    BAL.forEach(([x], j) => {
      rotsB[1][0] = Math.sin(t * 1.3 + j * 2) * 0.16; rotsB[1][2] = Math.sin(t * 0.9 + j) * 0.2;
      gente.atualizar(9 + j, x, 2.27 + (j === 1 ? 0.0 : 0), ZC + 0.01, 0, 0, 0, 1, rotsB);
    });
    gente.fim();
    // cartazes: seguem a criança (pulo + balanço) e sacodem na euforia
    const pa = geoC.attributes.position.array;
    cartazKids.forEach(({ k }, n) => {
      const sac = Math.sin(t * 17 + n * 2) * 0.16 * e + Math.sin(t * 2.2 + n) * 0.03;
      const ang = k.bal + sac, c = Math.cos(k.bal), s = Math.sin(k.bal);
      const px0 = k.vara[0] * c - k.vara[1] * s, py0 = k.vara[0] * s + k.vara[1] * c;
      const pvx = k.x + px0, pvy = k.pulo + py0, pvz = k.z + k.vara[2];
      const ca = Math.cos(ang), sa = Math.sin(ang), hh = TAMC * 1.0;
      const cant = [[-1, 0], [-1, 1], [1, 0], [1, 0], [-1, 1], [1, 1]];
      cant.forEach(([sx, sy], j) => {
        const lx = (sx * TAMC) / 2, ly = sy * hh, a = (n * 6 + j) * 3;
        pa[a] = pvx + ca * lx - sa * ly; pa[a + 1] = pvy + sa * lx + ca * ly; pa[a + 2] = pvz;
      });
    });
    geoC.attributes.position.needsUpdate = true; geoC.boundingSphere = null; geoC.boundingBox = null;
  }
  desenhar(0, 0, 0);
  const gat = gatilho(-30);
  let tt = 0;
  const animar = (dt, t, ds, tocar) => {
    tt += dt;
    if (gat(ds)) tocar('torcida');
    const e = rampa(-27, -24, ds) * (1 - rampa(5, 9, ds));
    desenhar(dt, e, tt);
  };
  const dim = medir(grupo);
  return { grupo, animar, descartar: () => descartarGrupo(grupo, usadas), largura: Math.max(dim.largura, 13.5), profundidade: Math.max(dim.profundidade, 4), altura: Math.max(dim.altura, 2.4) };
}

// ═════════════════════════════════════════════════════════════════════════
// 2) ROTATÓRIA PRAÇA DAS BANDEIRADAS (só o conceito de autódromo)
// ═════════════════════════════════════════════════════════════════════════
function fabricaPlacaPraca() {
  const [c, g] = tela(256, 128);
  g.fillStyle = '#5b3a8c'; g.fillRect(0, 0, 256, 128);
  // moldura quadriculada
  const q = 8;
  for (let i = 0; i < 256 / q; i++) for (let j = 0; j < 128 / q; j++) {
    if (i >= 2 && i < 256 / q - 2 && j >= 2 && j < 128 / q - 2) continue;
    g.fillStyle = (i + j) % 2 ? '#ffffff' : '#1d1530'; g.fillRect(i * q, j * q, q, q);
  }
  g.fillStyle = '#7c55b8'; g.fillRect(16, 16, 224, 96);
  g.strokeStyle = '#ff8cc6'; g.lineWidth = 3; g.strokeRect(19, 19, 218, 90);
  texto(g, 'PRAÇA DAS', 128, 50, 190, 40, '#ffffff', '#3a2266');
  texto(g, 'BANDEIRADAS', 128, 88, 200, 40, '#ffd5ea', '#3a2266');
  return c;
}
const COR_LUZ = [0xff2a2a, 0xffc21a, 0x35e07a];
export function criarBandeirada(opcoes = {}) {
  const estagio = Math.max(0, Math.min(2, opcoes.estagio | 0));
  const usadas = [], grupo = new THREE.Group();
  grupo.name = 'bandeirada';
  const CX = 0, CZ = 6.9, P = [];
  const VERMELHO = 0xe23a3a;
  // canteiro circular baixo de grama, com a ilha de flores
  for (let i = 0; i < 24; i++) P.push([new THREE.CylinderGeometry(1, 1, 1, 2, 1, false, (i / 24) * PI * 2, (PI * 2) / 24 + 0.001), i % 2 ? 0x5cb85c : 0x6cc86a, [CX, 0.15, CZ], [4.5, 0.3, 4.5]]);
  P.push(cil(0x3e9347, CX, 0.2, CZ, 2.75, 0.4, GEO.cil28));
  // zebra vermelha e branca na borda (baixa e rente)
  const NZ = 40;
  for (let i = 0; i < NZ; i++) {
    const a = (i / NZ) * PI * 2, r = 4.78;
    P.push(cx(i % 2 ? 0xffffff : VERMELHO, CX + Math.cos(a) * r, 0.07, CZ + Math.sin(a) * r, 0.8, 0.14, 0.52, [0, -a + PI / 2, 0]));
  }
  // flores em xadrez polar: rosa e branco, com o miolo lilás
  const ANEIS = [[0.5, 6], [1.0, 12], [1.55, 16], [2.1, 20], [2.6, 26]];
  ANEIS.forEach(([r, n], j) => {
    for (let i = 0; i < n; i++) {
      const a = (i / n) * PI * 2 + j * 0.2;
      const cor = j === 0 ? 0xb58cf0 : (i + j) % 2 ? 0xffffff : ROSA;
      const y = 0.43 + (j === 0 ? 0.05 : 0);
      P.push(esf(cor, CX + Math.cos(a) * r, y, CZ + Math.sin(a) * r, 0.18, 0.09, 0.18, undefined, GEO.ico), esf(0xffe066, CX + Math.cos(a) * r, y + 0.07, CZ + Math.sin(a) * r, 0.05, 0.04, 0.05, undefined, GEO.ico));
    }
  });
  // fileira de pneus pintados de branco e rosa, empilhados (sem marca nem letras)
  for (let i = 0; i < 7; i++) {
    const x = 6.3 + i * 0.62, cor = i % 2 ? 0xffffff : 0xff8cc6;
    for (let k = 0; k < 3; k++) P.push([GEO.pneu, k === 1 ? (i % 2 ? 0xff8cc6 : 0xffffff) : cor, [x, 0.11 + k * 0.22, 2.2], [1, 1, 1], [PI / 2, 0, 0]]);
  }
  for (let i = 0; i < 6; i++) {
    const x = 6.6 + i * 0.62, cor = i % 2 ? 0xff8cc6 : 0xffffff;
    for (let k = 0; k < 2; k++) P.push([GEO.pneu, k ? (i % 2 ? 0xffffff : 0xff8cc6) : cor, [x, 0.11 + k * 0.22, 2.8], [1, 1, 1], [PI / 2, 0, 0]]);
  }
  // mastros curtos das quatro bandeiras (nas diagonais da borda)
  const MASTROS = [];
  for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
    const x = CX + sx * 3.05, z = CZ + sz * 3.05;
    MASTROS.push({ x, z, dir: sx });
    P.push(cil(0xf4f4f4, x, 2.1, z, 0.05, 4.2, GEO.cil6), esf(0xffd24a, x, 4.28, z, 0.09, 0.09, 0.09, undefined, GEO.bola), cil(0xe23a3a, x, 0.3, z, 0.16, 0.12, GEO.cil6));
  }
  // semáforo de largada em poste (5 luzes)
  const SX = -8.6, SZ = 3.8, SY = 3.55;
  P.push(cil(0x555a66, SX, 1.7, SZ, 0.09, 3.4, GEO.cil), cil(0x3c4150, SX, 0.1, SZ, 0.28, 0.2, GEO.cil16));
  P.push(cx(0x23242e, SX, SY, SZ, 2.8, 0.78, 0.36), cx(ROSA, SX, SY + 0.43, SZ, 2.9, 0.08, 0.42), cx(0xffffff, SX, SY - 0.43, SZ, 2.9, 0.06, 0.42));
  for (let k = 0; k < 5; k++) P.push([GEO.cil16, 0x0e0e14, [SX + (k - 2) * 0.52, SY, SZ - 0.19], [0.24, 0.04, 0.24], [PI / 2, 0, 0]]);
  // placa PRAÇA DAS BANDEIRADAS em dois postes baixos
  P.push(cx(0x8a6bc4, -7.35, 0.55, 1.6, 0.12, 1.1, 0.12), cx(0x8a6bc4, -4.85, 0.55, 1.6, 0.12, 1.1, 0.12), cx(0x5b3a8c, -6.1, 1.35, 1.67, 2.7, 1.35, 0.06));
  const estatico = malhaDe(P, matCoresDuplo);
  grupo.add(estatico);
  const tex = pegarTex('cidade-placa-praca', fabricaPlacaPraca);
  if (tex) usadas.push('cidade-placa-praca');
  const placa = new THREE.Mesh(new THREE.PlaneGeometry(2.5, 1.25), matTex(tex, 0x7c55b8));
  placa.rotation.y = PI; placa.position.set(-6.1, 1.35, 1.6); placa.castShadow = false;
  grupo.add(placa);

  // bandeiras quadriculadas que tremulam: pano com 7 x 5 casas, cada casa preta ou branca (vértices próprios)
  const NU = 7, NV = 5, CEL = 0.2, nb = MASTROS.length;
  const posB = new Float32Array(nb * NU * NV * 6 * 3), corB = new Float32Array(nb * NU * NV * 6 * 3), baseUV = [];
  let vi = 0;
  const cant = [[0, 0], [0, 1], [1, 0], [1, 0], [0, 1], [1, 1]];
  for (let b = 0; b < nb; b++) for (let i = 0; i < NU; i++) for (let j = 0; j < NV; j++) {
    const preta = (i + j) % 2 === 0;
    for (const [a, c] of cant) {
      baseUV.push([(i + a) * CEL, (j + c) * CEL]);
      const k = vi * 3, cor = preta ? 0.08 : 0.97;
      corB[k] = cor; corB[k + 1] = cor; corB[k + 2] = preta ? 0.1 : 0.97;
      vi++;
    }
  }
  const geoB = new THREE.BufferGeometry();
  geoB.setAttribute('position', new THREE.BufferAttribute(posB, 3).setUsage(THREE.DynamicDrawUsage));
  geoB.setAttribute('color', new THREE.BufferAttribute(corB, 3));
  const matB = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.85, side: THREE.DoubleSide });
  const bandeiras = malhaTri(geoB, matB);
  bandeiras.frustumCulled = false;
  grupo.add(bandeiras);
  function tremular(t, vento) {
    let v = 0;
    for (let b = 0; b < nb; b++) {
      const m = MASTROS[b];
      for (let n = 0; n < NU * NV * 6; n++, v++) {
        const [u, w] = baseUV[v], f = u / (NU * CEL);
        const fase = u * 5.2 - t * (6.5 + vento * 3) + b * 1.7;
        const amp = (0.07 + 0.16 * vento) * f;
        posB[v * 3] = m.x + m.dir * (0.05 + u * (1 - 0.06 * Math.sin(fase) * f));
        posB[v * 3 + 1] = 3.2 + w + Math.sin(fase * 0.8 + 1) * 0.04 * f;
        posB[v * 3 + 2] = m.z + Math.sin(fase) * amp;
      }
    }
    geoB.attributes.position.needsUpdate = true;
    geoB.computeVertexNormals();
    geoB.boundingSphere = null; geoB.boundingBox = null;
  }
  tremular(0, 0);

  // luzes do semáforo: malha própria (sem iluminação), cor e brilho por vértice (rgba)
  const NSEG = 14, VPL = NSEG * 3 * 2;
  const posL = new Float32Array(5 * VPL * 3), corL = new Float32Array(5 * VPL * 4);
  for (let k = 0; k < 5; k++) {
    const lx = SX + (k - 2) * 0.52, lz = SZ - 0.215;
    let o = k * VPL;
    for (const [rad, dz] of [[0.18, 0], [0.38, -0.012]]) {
      for (let s = 0; s < NSEG; s++) {
        const a0 = (s / NSEG) * PI * 2, a1 = ((s + 1) / NSEG) * PI * 2;
        for (const [px, py] of [[0, 0], [Math.cos(a0) * rad, Math.sin(a0) * rad], [Math.cos(a1) * rad, Math.sin(a1) * rad]]) {
          posL[o * 3] = lx + px; posL[o * 3 + 1] = SY + py; posL[o * 3 + 2] = lz + dz; o++;
        }
      }
    }
  }
  const geoL = new THREE.BufferGeometry();
  geoL.setAttribute('position', new THREE.BufferAttribute(posL, 3));
  geoL.setAttribute('color', new THREE.BufferAttribute(corL, 4).setUsage(THREE.DynamicDrawUsage));
  const matL = new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, side: THREE.DoubleSide });
  const luzes = new THREE.Mesh(geoL, matL);
  luzes.renderOrder = 6; luzes.frustumCulled = false;
  grupo.add(luzes);
  const cc = new THREE.Color();
  // acende a lâmpada k com a cor `cor` e brilho `b` (0..1)
  function luz(k, cor, b) {
    cc.set(cor);
    const o = k * VPL;
    for (let v = 0; v < VPL; v++) {
      const miolo = v < VPL / 2, ponta = v % 3 === 0, j = (o + v) * 4;
      let r, g, bl, a;
      if (miolo) {
        const f = 0.2 + 0.8 * b; r = mix(0.1, cc.r, f); g = mix(0.1, cc.g, f); bl = mix(0.11, cc.b, f); a = 1;
      } else { r = cc.r; g = cc.g; bl = cc.b; a = ponta ? 0.45 * b : 0; }
      corL[j] = r; corL[j + 1] = g; corL[j + 2] = bl; corL[j + 3] = a;
    }
  }
  const base = COR_LUZ[estagio];
  function luzes5(ds, t) {
    const acesas = ds < -30 ? 0 : Math.min(5, 1 + Math.floor((ds + 30) / 4.4));
    for (let k = 0; k < 5; k++) {
      if (ds >= 0 && ds < 8) { // passagem: tudo verde, piscando de alegria
        const pisca = 0.75 + 0.25 * Math.sin(t * 18 + k);
        luz(k, COR_LUZ[2], pisca * (1 - rampa(5, 8, ds)));
      } else if (ds >= 8 || k >= acesas) luz(k, base, 0);
      else {
        // de −30 a 0 vai passando do vermelho (ou da cor da passagem) para o verde
        const verde = estagio === 2 ? 1 : rampa(-9, -1, ds);
        cc.set(base).lerp(new THREE.Color(COR_LUZ[2]), verde);
        luz(k, cc.getHex(), 1);
      }
    }
    geoL.attributes.color.needsUpdate = true;
  }
  luzes5(-60, 0);
  const gat = gatilho(-5, 12);
  let tt = 0;
  const animar = (dt, t, ds, tocar) => {
    tt += dt;
    if (gat(ds)) tocar('bandeirada');
    tremular(tt, 0.35 + 0.65 * rampa(-25, -8, ds) * (1 - rampa(10, 30, ds)));
    luzes5(ds, tt);
  };
  const dim = medir(grupo);
  return { grupo, animar, descartar: () => descartarGrupo(grupo, usadas), largura: Math.max(dim.largura, 20.5), profundidade: Math.max(dim.profundidade, 12), altura: Math.max(dim.altura, 4.5) };
}

// ═════════════════════════════════════════════════════════════════════════
// 3) CAVALETE DO SALÃO DE HUMOR
// ═════════════════════════════════════════════════════════════════════════
// traço grosso de desenho: preenche e contorna
function traco(g, fn, cor, larg = 5, contorno = '#1d1530') {
  g.beginPath(); fn(g);
  if (cor) { g.fillStyle = cor; g.fill(); }
  if (contorno) { g.lineWidth = larg; g.strokeStyle = contorno; g.lineJoin = 'round'; g.lineCap = 'round'; g.stroke(); }
}
function peixinho(g, x, y, s, corpo, barriga, nadadeira, ang = 0, medalha = false) {
  g.save(); g.translate(x, y); g.rotate(ang); g.scale(s, s);
  traco(g, (c) => { c.moveTo(-18, 0); c.lineTo(-40, -17); c.lineTo(-36, 0); c.lineTo(-40, 17); c.closePath(); }, nadadeira, 4);
  traco(g, (c) => { c.moveTo(-6, -17); c.lineTo(2, -30); c.lineTo(14, -16); c.closePath(); }, nadadeira, 4);
  traco(g, (c) => c.ellipse(0, 0, 30, 19, 0, 0, PI * 2), corpo, 4.5);
  traco(g, (c) => c.ellipse(2, 7, 22, 8, 0, 0, PI), barriga, 0, null);
  traco(g, (c) => c.ellipse(-4, 4, 11, 7, 0.5, 0, PI * 2), nadadeira, 3.5);
  traco(g, (c) => c.arc(15, -5, 7, 0, PI * 2), '#ffffff', 3.5);
  traco(g, (c) => c.arc(17, -5, 3, 0, PI * 2), '#1d1530', 0, null);
  g.lineWidth = 3.4; g.strokeStyle = '#1d1530'; g.lineCap = 'round'; g.beginPath(); g.arc(22, 5, 6, 0.15 * PI, 0.85 * PI); g.stroke();
  if (medalha) {
    for (const [cor, lw] of [['#1d1530', 7], ['#ff2d6f', 3.6]]) { g.lineWidth = lw; g.strokeStyle = cor; g.beginPath(); g.moveTo(8, -15); g.lineTo(14, 13); g.lineTo(24, -12); g.stroke(); }
    traco(g, (c) => c.arc(14, 19, 9, 0, PI * 2), '#ffd23f', 3.5);
    estrela(g, 14, 19, 5.5, '#ff9a1f');
  }
  g.restore();
}
function fabricaCharge(versao) {
  const [c, g] = tela(256, 192);
  // fundo com raios de sol
  g.fillStyle = '#ffe9a6'; g.fillRect(0, 0, 256, 192);
  for (let i = 0; i < 18; i++) {
    g.fillStyle = i % 2 ? '#ffd778' : '#fff3c7'; g.beginPath(); g.moveTo(128, 104);
    g.arc(128, 104, 260, (i / 18) * PI * 2, ((i + 1) / 18) * PI * 2); g.closePath(); g.fill();
  }
  // corpo: regata rosa
  traco(g, (x) => { x.moveTo(88, 192); x.lineTo(96, 142); x.quadraticCurveTo(128, 130, 160, 142); x.lineTo(168, 192); x.closePath(); }, '#ff4f9a', 5);
  // braços para cima em V (contorno grosso, miolo cor de pele)
  g.lineCap = 'round';
  for (const s of [-1, 1]) {
    const x0 = 128 + s * 38, y0 = 150, x1 = 128 + s * 84, y1 = 60;
    g.strokeStyle = '#1d1530'; g.lineWidth = 22; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke();
    g.strokeStyle = '#ffcf9f'; g.lineWidth = 13; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke();
    traco(g, (x) => x.arc(x1, y1 - 6, 13, 0, PI * 2), '#ffcf9f', 4.5);
    for (const d of [-1, 0, 1]) traco(g, (x) => x.arc(x1 + d * 9, y1 - 18, 5, 0, PI * 2), '#ffcf9f', 3.5);
  }
  // rabo de cavalo ao fundo
  traco(g, (x) => { x.moveTo(150, 74); x.bezierCurveTo(210, 40, 226, 108, 190, 128); x.bezierCurveTo(196, 100, 176, 92, 152, 96); x.closePath(); }, '#7b4fc2', 5);
  // cabeça grande
  traco(g, (x) => x.ellipse(128, 100, 48, 46, 0, 0, PI * 2), '#ffcf9f', 5.5);
  // franja
  traco(g, (x) => { x.moveTo(80, 90); x.bezierCurveTo(82, 46, 174, 46, 176, 90); x.bezierCurveTo(160, 70, 130, 82, 112, 66); x.bezierCurveTo(104, 80, 92, 86, 80, 90); x.closePath(); }, '#7b4fc2', 5);
  // laço rosa do rabo
  traco(g, (x) => { x.moveTo(170, 76); x.lineTo(188, 62); x.lineTo(188, 90); x.closePath(); }, '#ff6fb0', 3.5);
  // olhos enormes e sobrancelhas
  for (const s of [-1, 1]) {
    traco(g, (x) => x.ellipse(128 + s * 19, 98, 12, 15, 0, 0, PI * 2), '#ffffff', 4.5);
    traco(g, (x) => x.arc(128 + s * 17, 94, 6.5, 0, PI * 2), '#1d1530', 0, null);
    g.fillStyle = '#ffffff'; g.beginPath(); g.arc(128 + s * 15, 90, 2.4, 0, PI * 2); g.fill();
    g.lineWidth = 5; g.strokeStyle = '#1d1530'; g.lineCap = 'round'; g.beginPath(); g.moveTo(128 + s * 8, 76); g.quadraticCurveTo(128 + s * 20, 66, 128 + s * 32, 74); g.stroke();
    g.fillStyle = 'rgba(255,90,140,0.55)'; g.beginPath(); g.ellipse(128 + s * 36, 118, 9, 6, 0, 0, PI * 2); g.fill();
  }
  // sorrisão
  traco(g, (x) => { x.moveTo(90, 112); x.quadraticCurveTo(128, 120, 166, 112); x.quadraticCurveTo(160, 152, 128, 152); x.quadraticCurveTo(96, 152, 90, 112); x.closePath(); }, '#9c1f45', 5);
  traco(g, (x) => { x.moveTo(94, 114); x.quadraticCurveTo(128, 122, 162, 114); x.quadraticCurveTo(160, 128, 128, 128); x.quadraticCurveTo(96, 128, 94, 114); x.closePath(); }, '#ffffff', 0, null);
  traco(g, (x) => x.ellipse(128, 145, 17, 7, 0, 0, PI * 2), '#ff7a9c', 0, null);
  // peixinho na cabeça
  peixinho(g, 124, 44, 0.85, '#ffc83d', '#fff0a8', '#ff9a1f', -0.12);
  if (versao === 1) { // medalha no pescoço
    g.lineWidth = 6; g.strokeStyle = '#ff4f9a'; g.lineCap = 'round';
    g.beginPath(); g.moveTo(106, 134); g.lineTo(128, 150); g.lineTo(150, 134); g.stroke();
    traco(g, (x) => x.arc(128, 153, 12, 0, PI * 2), '#ffd23f', 4.5);
    estrela(g, 128, 153, 7, '#ff9a1f');
  }
  // faixa da legenda
  traco(g, (x) => x.rect(8, 164, 240, 24), '#6b3fb5', 4);
  texto(g, 'VOCÊ VIROU CARTUM!', 128, 177, 226, 20, '#ffffff', '#2a1750');
  return c;
}
function fabricaCartumPeixe() {
  const [c, g] = tela(192, 192);
  g.fillStyle = '#c8f3e4'; g.fillRect(0, 0, 192, 192);
  g.fillStyle = '#a5e6d6'; for (let i = 0; i < 7; i++) { g.beginPath(); g.arc(20 + i * 30, 188, 26, PI, 0); g.fill(); }
  g.fillStyle = 'rgba(255,255,255,0.75)'; for (const [x, y, r] of [[30, 40, 8], [48, 70, 5], [160, 50, 9], [150, 30, 5], [168, 90, 6]]) { g.beginPath(); g.arc(x, y, r, 0, PI * 2); g.fill(); }
  g.lineWidth = 3; g.strokeStyle = '#1d1530'; for (const [x, y, r] of [[30, 40, 8], [160, 50, 9]]) { g.beginPath(); g.arc(x, y, r, 0, PI * 2); g.stroke(); }
  peixinho(g, 96, 104, 1.75, '#b48ae0', '#e8d6fb', '#ff8fc4', 0.08, true);
  estrela(g, 40, 150, 12, '#ffd23f', '#c98a00'); estrela(g, 158, 154, 9, '#ff8fc4', '#c04a8a');
  return c;
}
export function criarCavaleteHumor(opcoes = {}) {
  const versao = opcoes.versao === 1 ? 1 : 0;
  const usadas = [], grupo = new THREE.Group();
  grupo.name = 'cavalete-humor';
  const MAD = 0xb9824f, MAD_ESC = 0x7d5030, P = [];
  const CZ = 2.1;
  // cavalete grande: duas pernas da frente levemente inclinadas, perna de trás, travessa de cima e bandeja
  for (const s of [-1, 1]) {
    P.push(entre(MAD, [s * 1.12, 0, CZ - 0.05], [s * 1.08, 2.7, CZ - 0.02], 0.065));
    P.push(entre(MAD, [s * 1.12, 0, CZ + 0.3], [s * 1.08, 2.7, CZ + 0.03], 0.04));
  }
  P.push(entre(MAD_ESC, [0, 2.7, CZ + 0.05], [0, 0, CZ + 1.8], 0.06));
  P.push(cx(MAD_ESC, 0, 2.66, CZ, 2.4, 0.1, 0.12), cx(MAD, 0, 0.72, CZ - 0.14, 2.3, 0.07, 0.3), cx(MAD_ESC, 0, 0.64, CZ - 0.06, 2.1, 0.06, 0.1));
  P.push(cx(MAD, 0, 0.35, CZ + 0.12, 2.2, 0.06, 0.06));
  // moldura da tela grande
  P.push(cx(0xfff4e0, 0, 1.68, CZ - 0.03, 2.2, 1.7, 0.05));
  // cavalete pequeno com a segunda tela
  const X2 = -3.6, Z2 = 2.7;
  for (const s of [-1, 1]) P.push(entre(MAD, [X2 + s * 0.56, 0, Z2 - 0.04], [X2 + s * 0.52, 1.9, Z2], 0.045));
  P.push(entre(MAD_ESC, [X2, 1.9, Z2 + 0.04], [X2, 0, Z2 + 1.25], 0.045), cx(MAD_ESC, X2, 1.88, Z2, 1.3, 0.08, 0.1), cx(MAD, X2, 0.55, Z2 - 0.1, 1.3, 0.06, 0.22));
  P.push(cx(0xfff4e0, X2, 1.28, Z2 - 0.03, 1.12, 1.12, 0.05));
  // mesinha com lápis (pote), xícara e papéis
  const MX = 3.9, MZ = 2.3;
  P.push(cx(MAD, MX, 0.72, MZ, 0.9, 0.06, 0.6), ...[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b]) => cx(MAD_ESC, MX + a * 0.38, 0.35, MZ + b * 0.24, 0.06, 0.7, 0.06)));
  P.push(cil(0xff8cc6, MX - 0.22, 0.83, MZ + 0.05, 0.07, 0.16, GEO.cil16));
  const LAPIS = [0xffd23f, 0xff4f9a, 0x4ec9b0, 0x7a66d6, 0xf08a3c];
  LAPIS.forEach((cor, i) => { const a = (i - 2) * 0.22; P.push(entre(cor, [MX - 0.22, 0.88, MZ + 0.05], [MX - 0.22 + Math.sin(a) * 0.26, 1.13, MZ + 0.05 + Math.sin(a * 1.7) * 0.06], 0.012, GEO.cil6)); });
  P.push(cil(0xffffff, MX + 0.15, 0.78, MZ - 0.02, 0.1, 0.1, GEO.cil16), cil(0xb99be0, MX + 0.15, 0.78, MZ - 0.02, 0.102, 0.03, GEO.cil16), cil(0x5a3a2a, MX + 0.15, 0.835, MZ - 0.02, 0.085, 0.01, GEO.cil16));
  P.push([GEO.anel, 0xffffff, [MX + 0.26, 0.78, MZ - 0.02], [0.045, 0.045, 0.045], [0, 0, 0]], cil(0xf3eef8, MX + 0.15, 0.755, MZ - 0.02, 0.15, 0.012, GEO.cil16));
  P.push(cx(0xffffff, MX + 0.1, 0.755, MZ + 0.2, 0.28, 0.01, 0.2, [0, 0.3, 0]), cx(0xfff9e6, MX - 0.15, 0.755, MZ - 0.17, 0.26, 0.012, 0.2, [0, -0.2, 0]));
  // tapete lilás de chão
  P.push(cx(0xd9c8f5, 0, 0.02, CZ + 0.2, 8.6, 0.04, 2.6), cx(0xffe3f1, 0, 0.045, CZ + 0.2, 8.2, 0.02, 2.2));
  // caricaturista anônimo de boina (jaleco lilás, bochechas, sorriso), ao lado da tela, olhando para a rua
  const AX = 1.65, AZ = 1.4, GIRO = 0.5, pele = PELES[2];
  const A = [
    cx(0x2f3552, -0.11, 0.42, 0, 0.17, 0.84, 0.19), cx(0x2f3552, 0.11, 0.42, 0, 0.17, 0.84, 0.19),
    cx(0x3a3a46, -0.11, 0.04, -0.04, 0.19, 0.08, 0.28), cx(0x3a3a46, 0.11, 0.04, -0.04, 0.19, 0.08, 0.28),
    cx(0xb99be0, 0, 1.15, 0, 0.5, 0.66, 0.28), cx(0x9a78cf, 0, 0.93, 0.0, 0.52, 0.28, 0.3), cx(0xffffff, 0.12, 1.18, -0.145, 0.16, 0.1, 0.01),
    esf(0xffd23f, 0.2, 1.06, -0.15, 0.03, 0.03, 0.01, undefined, GEO.bola), esf(0xff4f9a, -0.15, 0.96, -0.15, 0.035, 0.03, 0.01, undefined, GEO.bola),
    ...cabeca(0, 1.72, 0, pele, 0x3a2a22, 0.2),
    esf(0x7a2f4a, 0.02, 1.93, 0.0, 0.3, 0.075, 0.3), esf(0x7a2f4a, -0.03, 2.01, 0.0, 0.2, 0.055, 0.2), esf(0x5a1f34, -0.03, 2.07, 0, 0.028, 0.045, 0.028),
    cx(0x2b1d14, 0, 1.64, -0.2, 0.15, 0.028, 0.02),
    entre(0xb99be0, [0.27, 1.4, 0], [0.34, 1.05, -0.2], 0.065), esf(pele, 0.34, 1.0, -0.22, 0.06, 0.06, 0.06, undefined, GEO.bola)
  ];
  // paleta de tinta na mão direita (a do lado de +x)
  A.push(esf(0xdcb98a, 0.34, 1.0, -0.4, 0.21, 0.015, 0.15, [0.3, 0, 0.1]));
  [[0xff4f9a, 0.2], [0xffd23f, 0.27], [0x4ec9b0, 0.34], [0x7a66d6, 0.41], [0xffffff, 0.47]].forEach(([cor, x]) => A.push(esf(cor, x - 0.03, 1.02, -0.4 + (x > 0.4 ? 0.04 : -0.02), 0.028, 0.012, 0.028, undefined, GEO.bola)));
  P.push(...girarY(A, [AX, 0, AZ], GIRO));
  const estatico = malhaDe(P, matCoresDuplo);
  grupo.add(estatico);

  // telas desenhadas
  const tex1 = pegarTex('cidade-charge-' + versao, () => fabricaCharge(versao)), tex2 = pegarTex('cidade-cartum-peixe', fabricaCartumPeixe);
  if (tex1) usadas.push('cidade-charge-' + versao);
  if (tex2) usadas.push('cidade-cartum-peixe');
  const telaG = new THREE.Group();
  telaG.position.set(0, 1.68, CZ - 0.065);
  const planoG = new THREE.Mesh(new THREE.PlaneGeometry(2.0, 1.5), matTex(tex1, 0xffd9ec));
  planoG.rotation.y = PI;
  telaG.add(planoG); grupo.add(telaG);
  const plano2 = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 1.0), matTex(tex2, 0xd9c8f5));
  plano2.rotation.y = PI; plano2.position.set(X2, 1.28, Z2 - 0.06);
  grupo.add(plano2);

  // braço que desenha: parte dele gira em torno do ombro (a mão toca a tela grande)
  const ombro = new THREE.Vector3(-0.27, 1.4, 0).applyAxisAngle(_y, GIRO).add(new THREE.Vector3(AX, 0, AZ));
  const mao = new THREE.Vector3(0.8, 1.44, CZ - 0.12); // ponto da tela onde ele desenha
  const aMao = [mao.x - ombro.x, mao.y - ombro.y, mao.z - ombro.z];
  const cotovelo = [aMao[0] * 0.5 - 0.05, aMao[1] * 0.5 - 0.22, aMao[2] * 0.5 - 0.12];
  const braco = [
    entre(0xb99be0, [0, 0, 0], cotovelo, 0.065), entre(0xb99be0, cotovelo, [aMao[0] * 0.86, aMao[1] * 0.86, aMao[2] * 0.86], 0.058),
    esf(pele, aMao[0] * 0.9, aMao[1] * 0.9, aMao[2] * 0.9, 0.07, 0.07, 0.07, undefined, GEO.bola),
    entre(0xffd23f, [aMao[0] * 0.9, aMao[1] * 0.9, aMao[2] * 0.9], [aMao[0] + 0.02, aMao[1] + 0.07, aMao[2] + 0.04], 0.018, GEO.cil6), entre(0x444444, [aMao[0] + 0.02, aMao[1] + 0.07, aMao[2] + 0.04], [aMao[0] + 0.03, aMao[1] + 0.1, aMao[2] + 0.045], 0.008, GEO.cone5)
  ];
  const bracoM = malhaDe(braco, matCoresDuplo);
  const bracoG = new THREE.Group(); bracoG.add(bracoM); bracoG.position.copy(ombro);
  grupo.add(bracoG);

  // vapor da xícara (3 bolinhas translúcidas que sobem)
  const vapor = new THREE.Mesh(juntar([esf(0xffffff, 0, 0, 0, 0.035, 0.035, 0.035, undefined, GEO.bola), esf(0xffffff, 0.02, 0.1, 0, 0.045, 0.045, 0.045, undefined, GEO.bola), esf(0xffffff, -0.01, 0.2, 0, 0.055, 0.055, 0.055, undefined, GEO.bola)]), new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.55, depthWrite: false }));
  vapor.position.set(MX + 0.15, 0.86, MZ - 0.02);
  grupo.add(vapor);

  const gat = gatilho(-18, 12), gat2 = gatilho(-3, 8);
  let tt = 0;
  const animar = (dt, t, ds, tocar) => {
    tt += dt;
    if (gat(ds)) tocar('lapis');
    if (gat2(ds)) tocar('lapis');
    const e = rampa(-22, -18, ds) * (1 - rampa(0, 6, ds));
    // o artista rabisca sem parar, mais animado quando o corredor passa
    const v = 6 + 8 * e;
    bracoG.rotation.z = Math.sin(tt * v) * (0.05 + 0.09 * e);
    bracoG.rotation.y = Math.sin(tt * v * 0.7 + 1) * (0.04 + 0.05 * e);
    bracoG.rotation.x = Math.sin(tt * v * 1.3) * 0.03;
    // a charge pisca um sorrisão
    const pisca = e > 0.02 ? Math.max(0, Math.sin(tt * 7)) * 0.045 * e : 0;
    telaG.scale.setScalar(1 + pisca);
    // vapor subindo em ciclo
    const f = (tt * 0.5) % 1;
    vapor.position.y = 0.86 + f * 0.16; vapor.material.opacity = 0.55 * Math.sin(f * PI);
  };
  const dim = medir(grupo);
  return { grupo, animar, descartar: () => descartarGrupo(grupo, usadas), largura: Math.max(dim.largura, 10), profundidade: Math.max(dim.profundidade, 5), altura: Math.max(dim.altura, 2.9) };
}

// ═════════════════════════════════════════════════════════════════════════
// 4) SINOS E POMBAS DO SANTUÁRIO (capelinha com campanário, genérica e neutra)
// ═════════════════════════════════════════════════════════════════════════
function basePomba(corpo, asa, peito) {
  const bico = 0xf0a090;
  const c = [
    esf(corpo, 0, 0, 0, 0.19, 0.105, 0.105), esf(peito, 0.13, 0.05, 0, 0.085, 0.085, 0.085, undefined, GEO.bola), esf(corpo, 0.2, 0.1, 0, 0.065, 0.065, 0.065, undefined, GEO.bola),
    [GEO.cone5, bico, [0.275, 0.095, 0], [0.022, 0.05, 0.022], [0, 0, -PI / 2]],
    esf(0x1a1a22, 0.232, 0.118, 0.045, 0.014, 0.014, 0.014, undefined, GEO.ico), esf(0x1a1a22, 0.232, 0.118, -0.045, 0.014, 0.014, 0.014, undefined, GEO.ico),
    cx(asa, -0.25, 0.015, 0, 0.17, 0.018, 0.11, [0, 0, 0.18]), cx(0xe58a8a, 0.02, -0.11, 0.03, 0.025, 0.1, 0.025), cx(0xe58a8a, 0.02, -0.11, -0.03, 0.025, 0.1, 0.025)
  ];
  const asaL = [esf(asa, -0.03, 0.03, 0.15, 0.13, 0.014, 0.16, undefined, GEO.ico), esf(corpo, -0.03, 0.036, 0.13, 0.1, 0.012, 0.12, undefined, GEO.ico)];
  const asaR = [esf(asa, -0.03, 0.03, -0.15, 0.13, 0.014, 0.16, undefined, GEO.ico), esf(corpo, -0.03, 0.036, -0.13, 0.1, 0.012, 0.12, undefined, GEO.ico)];
  return criarBase([{ pecas: c }, { pecas: asaL, pivo: [0, 0.06, 0.07] }, { pecas: asaR, pivo: [0, 0.06, -0.07] }]);
}
function perfilSino() {
  const pts = [[0, -0.1], [0.12, -0.11], [0.2, -0.2], [0.27, -0.4], [0.33, -0.6], [0.39, -0.8], [0.47, -0.97], [0.54, -1.04], [0.56, -1.08], [0.48, -1.07], [0.36, -0.95], [0, -0.9]];
  return new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(r, y)), 14);
}
export function criarSantuario() {
  const usadas = [], grupo = new THREE.Group();
  grupo.name = 'santuario';
  const P = [];
  const BR = 0xfbf7ee, LIL = 0xcdb9ee, LIL_ESC = 0x9a78cf, TERRA = 0xd9795a, TERRA_ESC = 0xb9603f, MAD = 0x6e4126;
  const ZF = 7.0, PROF = 9.0, W = 6.6, HP = 4.6, HC = 2.3;
  // ── capelinha: corpo, oitão, telhado de telha com nervuras, cornija e finalização neutra
  P.push(cx(BR, 0, HP / 2, ZF + PROF / 2, W, HP, PROF), [GEO.prisma, BR, [0, HP, ZF], [W, HC, PROF]]);
  const ang = Math.atan2(HC, W / 2), L = Math.hypot(W / 2, HC) + 0.45, nx = Math.sin(ang), ny = Math.cos(ang);
  for (const s of [-1, 1]) {
    // centro da água: do topo (cumeeira) para a beirada, com sobra nas duas pontas
    const cxm = s * (W / 4 + 0.1), cym = HP + HC / 2 + 0.05;
    const rot = [0, 0, -s * ang];
    P.push(cx(TERRA, cxm + s * nx * 0.09, cym + ny * 0.09, ZF + PROF / 2, L, 0.16, PROF + 0.7, rot));
    for (let i = 0; i < 21; i++) {
      const z = ZF - 0.2 + i * 0.46;
      P.push(cx(TERRA_ESC, cxm + s * nx * 0.2, cym + ny * 0.2, z, L - 0.1, 0.05, 0.07, rot));
    }
    P.push(cx(LIL, cxm + s * nx * 0.02, cym + ny * 0.02, ZF - 0.37, L, 0.2, 0.1, rot));
  }
  P.push(cx(TERRA_ESC, 0, HP + HC + 0.14, ZF + PROF / 2, 0.38, 0.18, PROF + 0.75), esf(0xe7c36a, 0, HP + HC + 0.36, ZF + 0.12, 0.16, 0.16, 0.16));
  P.push(cx(0xefe6d4, 0, HP + 0.07, ZF - 0.12, W + 0.3, 0.18, 0.3), cx(LIL, 0, 0.25, ZF - 0.06, W + 0.2, 0.5, 0.12));
  for (const s of [-1, 1]) P.push(cx(LIL, s * (W / 2 - 0.14), HP / 2 + 0.2, ZF - 0.05, 0.28, HP - 0.4, 0.1));
  // portal arqueado (porta de madeira, vidro azul no arco), degraus
  P.push(cx(0x2a2433, 0, 1.0, ZF - 0.02, 1.8, 2.0, 0.06), [GEO.cil16, 0x9fc4e6, [0, 2.0, ZF - 0.04], [0.9, 0.05, 0.9], [PI / 2, 0, 0]]);
  for (const s of [-1, 1]) P.push(cx(MAD, s * 0.45, 0.98, ZF - 0.07, 0.86, 1.94, 0.06), esf(0xe7c36a, s * 0.08, 1.0, ZF - 0.12, 0.04, 0.04, 0.04, undefined, GEO.bola));
  P.push([GEO.arco, LIL, [0, 2.0, ZF - 0.06], [0.98, 0.98, 0.6]], cx(LIL, -0.97, 1.0, ZF - 0.06, 0.2, 2.0, 0.12), cx(LIL, 0.97, 1.0, ZF - 0.06, 0.2, 2.0, 0.12));
  P.push(cx(0xc9c4d2, 0, 0.07, ZF - 0.55, 3.0, 0.14, 1.0), cx(0xd6d1de, 0, 0.14, ZF - 0.34, 2.6, 0.1, 0.6));
  // rosácea e janelas arqueadas laterais
  P.push([GEO.cil16, 0xa9d3ea, [0, 4.05, ZF - 0.03], [0.55, 0.05, 0.55], [PI / 2, 0, 0]], [GEO.anel, LIL_ESC, [0, 4.05, ZF - 0.05], [0.6, 0.6, 0.5]], esf(0xffe28a, 0, 4.05, ZF - 0.07, 0.13, 0.13, 0.04));
  for (const s of [-1, 1]) {
    P.push(cx(0x4f6fa0, s * 2.25, 2.35, ZF - 0.02, 0.7, 1.5, 0.05), [GEO.cil16, 0x4f6fa0, [s * 2.25, 3.1, ZF - 0.02], [0.35, 0.05, 0.35], [PI / 2, 0, 0]], [GEO.arco, LIL, [s * 2.25, 3.1, ZF - 0.05], [0.4, 0.4, 0.5]], cx(LIL, s * 2.25 - 0.4, 2.35, ZF - 0.05, 0.08, 1.5, 0.08), cx(LIL, s * 2.25 + 0.4, 2.35, ZF - 0.05, 0.08, 1.5, 0.08), cx(LIL, s * 2.25, 1.58, ZF - 0.07, 0.9, 0.08, 0.14));
  }
  // ── campanário à esquerda: base, janelinha, andar do sino aberto com arcos, laje, telhado piramidal
  const XT = -4.78, ZT = ZF + 1.5;
  P.push(cx(BR, XT, 2.5, ZT, 3.0, 5.0, 3.0), cx(LIL, XT, 0.25, ZT - 0.04, 3.2, 0.5, 3.1), cx(LIL, XT, 4.95, ZT - 0.04, 3.3, 0.18, 3.2));
  P.push(cx(0x4f6fa0, XT, 2.9, ZF - 0.02, 0.38, 1.1, 0.05), [GEO.cil16, 0x4f6fa0, [XT, 3.45, ZF - 0.02], [0.19, 0.05, 0.19], [PI / 2, 0, 0]], [GEO.arco, LIL, [XT, 3.45, ZF - 0.05], [0.22, 0.22, 0.5]]);
  P.push(cx(0xd9d2c4, XT, 5.1, ZT, 2.9, 0.12, 2.9));
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) P.push(cx(BR, XT + sx * 1.275, 6.05, ZT + sz * 1.275, 0.45, 1.9, 0.45), cx(LIL, XT + sx * 1.275, 5.2, ZT + sz * 1.275, 0.52, 0.2, 0.52));
  P.push(cx(BR, XT, 7.1, ZT, 3.3, 0.22, 3.3), cx(LIL, XT, 6.96, ZT, 3.4, 0.1, 3.4));
  for (const sz of [-1, 1]) P.push([GEO.arco, LIL, [XT, 5.95, ZT + sz * 1.5], [1.05, 1.05, 0.7]]);
  P.push(cx(MAD, XT, 6.66, ZT, 0.22, 0.22, 2.7), cx(MAD, XT, 6.5, ZT - 0.62, 0.1, 0.26, 0.1), cx(MAD, XT, 6.5, ZT + 0.62, 0.1, 0.26, 0.1));
  P.push([GEO.cone4, TERRA, [XT, 7.21 + 0.95, ZT], [2.45, 1.9, 2.45], [0, PI / 4, 0]], esf(0xe7c36a, XT, 9.2, ZT, 0.15, 0.15, 0.15));
  // ── jardim: caminho de lajotas, canteiros de flores lilás e rosa, bancos e postes de luz
  for (let i = 0; i < 6; i++) P.push(cx(i % 2 ? 0xddd8e2 : 0xcfc9d8, 0, 0.025, 1.0 + i * 1.0, 2.0, 0.05, 0.92));
  const rnd = mulberry(77), FLORES = [0xb58cf0, ROSA, 0xffffff, 0xd9a6ff, 0xff9ecb];
  for (const [xa, xb] of [[-7.4, -1.7], [1.7, 7.4]]) {
    const zc = 4.4, w = xb - xa;
    P.push(cx(0xf4f0fa, (xa + xb) / 2, 0.14, zc, w, 0.28, 1.7), cx(0x3f8f4a, (xa + xb) / 2, 0.3, zc, w - 0.2, 0.06, 1.5));
    const n = Math.round(w * 4.2);
    for (let i = 0; i < n; i++) {
      const x = xa + 0.25 + rnd() * (w - 0.5), z = zc - 0.65 + rnd() * 1.3, r = 0.11 + rnd() * 0.07;
      P.push(esf(0x3f8f4a, x, 0.36, z, r * 1.3, 0.08, r * 1.3, undefined, GEO.ico), esf(FLORES[(rnd() * FLORES.length) | 0], x, 0.43 + rnd() * 0.12, z, r, r * 0.8, r, undefined, GEO.ico));
    }
    for (let i = 0; i < 3; i++) P.push(esf(0xb58cf0, xa + 0.7 + (w - 1.4) * (i / 2), 0.62, zc + 0.15, 0.3, 0.26, 0.3, undefined, GEO.ico), esf(0xd7bdfb, xa + 0.7 + (w - 1.4) * (i / 2) + 0.12, 0.8, zc + 0.12, 0.2, 0.18, 0.2, undefined, GEO.ico));
  }
  for (const x of [-4.4, 4.4]) {
    const z = 2.2;
    P.push(cx(0xc9a46a, x, 0.45, z, 1.7, 0.06, 0.45), cx(0xc9a46a, x, 0.82, z - 0.22, 1.7, 0.34, 0.05, [-0.12, 0, 0]));
    for (const s of [-1, 1]) P.push(cx(0x2f5a46, x + s * 0.75, 0.22, z, 0.07, 0.44, 0.42), cx(0x2f5a46, x + s * 0.82, 0.62, z, 0.06, 0.06, 0.45));
  }
  for (const x of [-1.6, 1.6]) P.push(cil(0x2f5a46, x, 1.3, 1.6, 0.05, 2.6, GEO.cil6), cil(0x2f5a46, x, 0.1, 1.6, 0.14, 0.2, GEO.cil16), esf(0xfff7d6, x, 2.75, 1.6, 0.2, 0.2, 0.2), cil(LIL_ESC, x, 2.98, 1.6, 0.18, 0.06, GEO.cil16));
  grupo.add(malhaDe(P, matCoresDuplo));

  // ── sino de bronze e badalo (balançam em torno da viga, que corre ao longo de z)
  const geoSino = perfilSino();
  const sino = malhaTri(juntar([[geoSino, 0xe0a845, [0, 0, 0], [1, 1, 1]], cx(0x5b3a1f, 0, -0.06, 0, 0.18, 0.14, 0.34), [GEO.anel, 0xa5702a, [0, -1.04, 0], [0.52, 0.52, 0.5], [PI / 2, 0, 0]]]), matCoresDuplo);
  const badalo = malhaTri(juntar([entre(0x3a2a1c, [0, 0, 0], [0, -0.8, 0], 0.02, GEO.cil6), esf(0x3a2a1c, 0, -0.86, 0, 0.1, 0.1, 0.1)]), matCoresDuplo);
  const sinoG = new THREE.Group(), badaloG = new THREE.Group();
  sinoG.position.set(XT, 6.57, ZT); sinoG.add(sino);
  badaloG.position.set(XT, 6.57, ZT); badaloG.add(badalo);
  grupo.add(sinoG, badaloG);

  // ── bando de 10 pombas (uma malha só, cada pomba voa no seu tempo)
  const brancas = basePomba(0xfaf8f2, 0xe6e8f2, 0xe9edf8), cinzas = basePomba(0xaeb4c8, 0x8f96ad, 0x7fa592);
  const AVE = 0.28; // do pé ao centro do corpo
  const POUSOS = [[0.4, 7.14, 9.2], [-0.5, 7.14, 11.4], [0.9, 7.14, 13.6], [-4.4, 1.0, 2.0], [4.1, 1.0, 2.0], [2.9, 0.3, 4.4], [-3.2, 0.3, 4.1], [0.6, 0.05, 5.2], [-0.7, 0.05, 3.4], [-2.3, 0.05, 2.9]].map(([x, y, z]) => [x, y + AVE, z]);
  const bandoB = POUSOS.map((_, i) => (i === 2 || i === 7 ? cinzas : brancas));
  const bando = new Instancias(bandoB, matCores);
  grupo.add(bando.malha);
  const ESC = 1.6;
  const aves = POUSOS.map((p, i) => {
    const r = mulberry(300 + i);
    const alvo = [p[0] * 0.5 + (r() - 0.5) * 8, 6.6 + r() * 1.0, 14.2 + r() * 2.4];
    return { p, yaw: r() * PI * 2, atraso: i * 0.22 + r() * 0.3, alvo, raio: 1.4 + r() * 1.4, th0: r() * PI * 2, w: 0.7 + r() * 0.35 * (i % 2 ? -1 : 1), dur: 3.2 + r() * 0.8, ctrlY: (p[1] > 5 ? 8.7 : 10.0) + r() * 0.3, rot: [null, [0, 0, 0], [0, 0, 0]], pos: [0, 0, 0], v: [1, 0, 0], tR: 0, P0: [0, 0, 0], faseVoo: r() * 6 };
  });
  const circ = (a, tau) => { // posição na volta de espera
    const th = a.th0 + a.w * tau;
    return [a.alvo[0] + Math.cos(th) * a.raio, a.alvo[1] + Math.sin(tau * 1.3 + a.faseVoo) * 0.35, a.alvo[2] + Math.sin(th) * a.raio * 0.8];
  };
  const bez = (p0, p1, p2, u, o) => { const k = 1 - u; for (let j = 0; j < 3; j++) o[j] = k * k * p0[j] + 2 * k * u * p1[j] + u * u * p2[j]; };
  const bez3 = (p0, p1, p2, p3, u, o) => { const k = 1 - u, a = k * k * k, b = 3 * k * k * u, c = 3 * k * u * u, d = u * u * u; for (let j = 0; j < 3; j++) o[j] = a * p0[j] + b * p1[j] + c * p2[j] + d * p3[j]; };
  const _a = [0, 0, 0], _b = [0, 0, 0];
  let estado = 'pousado', t0 = 0, relogio = 0, tVolta = 0;
  function posAve(a, tNow, saida) { // devolve a posição da ave no instante tNow (em `saida`) e o seu estado de asa (0 pousada, 1 voo, 2 planando)
    if (estado === 'pousado') { saida[0] = a.p[0]; saida[1] = a.p[1]; saida[2] = a.p[2]; return 0; }
    const tau = tNow - t0 - a.atraso;
    if (estado === 'voando' || (estado === 'voltando' && tNow < tVolta + a.atraso * 0.6)) {
      if (tau < 0) { saida[0] = a.p[0]; saida[1] = a.p[1]; saida[2] = a.p[2]; return 0; }
      if (tau < a.dur) { // decolagem em arco para o fundo do parque (z cresce, nunca sobre a pista)
        const u = tau / a.dur, e = u * u * (3 - 2 * u) * 0.35 + u * 0.65;
        const frente = a.p[2] < 6.8; // quem está diante da fachada sobe primeiro e só depois passa por cima do telhado
        bez3(a.p, [mix(a.p[0], a.alvo[0], 0.3), a.ctrlY, frente ? Math.min(a.p[2] + 0.8, 5.6) : a.p[2] + 1], [mix(a.p[0], a.alvo[0], 0.6), a.ctrlY, mix(a.p[2], a.alvo[2], 0.6)], circ(a, 0), e, saida);
        return 1;
      }
      const c = circ(a, tau - a.dur); saida[0] = c[0]; saida[1] = c[1]; saida[2] = c[2];
      return 2;
    }
    // voltando: do ponto da volta até o poleiro, devagar
    const u = Math.min(1, (tNow - tVolta - a.atraso * 0.6) / 7), e = u * u * (3 - 2 * u);
    if (a.p[2] < 6.8) bez3(a.P0, [7.4, 8.8, 12.5], [6.9, 3.8, 5.8], a.p, e, saida); // dá a volta pelo lado direito, longe do prédio
    else bez(a.P0, [(a.P0[0] + a.p[0]) / 2, Math.max(a.P0[1], 8.6) + 0.5, (a.P0[2] + a.p[2]) / 2 + 1], a.p, e, saida);
    return u >= 1 ? 0 : u > 0.82 ? 3 : 2;
  }
  function desenharBando(dt) {
    let todasPousadas = true;
    aves.forEach((a, i) => {
      const modo = posAve(a, relogio, _a);
      posAve(a, relogio + 0.05, _b);
      if (estado === 'voltando' && modo !== 0) todasPousadas = false;
      let yaw = a.yaw, cab = 0, rol = 0;
      if (modo === 0) {
        // pousada: asas dobradas, balança a cabecinha de leve
        a.rot[1][0] = 0; a.rot[1][1] = 0; a.rot[1][2] = 0; a.rot[1][3] = 1; a.rot[1][4] = 1; a.rot[1][5] = 0.35;
        a.rot[2][0] = 0; a.rot[2][1] = 0; a.rot[2][2] = 0; a.rot[2][3] = 1; a.rot[2][4] = 1; a.rot[2][5] = 0.35;
        cab = Math.sin(relogio * 2 + i) * 0.06;
      } else {
        const vx = _b[0] - _a[0], vy = _b[1] - _a[1], vz = _b[2] - _a[2], h = Math.hypot(vx, vz);
        if (h > 1e-4) { const alvoYaw = Math.atan2(-vz, vx); let d = alvoYaw - a.yaw; d = Math.atan2(Math.sin(d), Math.cos(d)); a.yaw += d * Math.min(1, dt * 6); }
        yaw = a.yaw; cab = Math.atan2(vy, Math.max(h, 1e-3)) * 0.8; rol = modo === 2 ? Math.sin(relogio * 0.5 + i) * 0.3 : 0;
        const bate = modo === 1 ? Math.sin(relogio * 22 + i) * 0.9 : modo === 3 ? Math.sin(relogio * 14 + i) * 0.9 : Math.sin(relogio * 3 + i) * 0.18 + 0.15;
        a.rot[1][0] = -bate; a.rot[1][3] = 1; a.rot[1][4] = 1; a.rot[1][5] = 1;
        a.rot[2][0] = bate; a.rot[2][3] = 1; a.rot[2][4] = 1; a.rot[2][5] = 1;
      }
      a.pos[0] = _a[0]; a.pos[1] = _a[1]; a.pos[2] = _a[2];
      bando.atualizar(i, _a[0], _a[1], _a[2], yaw, cab, rol, ESC, a.rot);
    });
    bando.fim();
    if (estado === 'voltando' && todasPousadas) estado = 'pousado';
  }
  desenharBando(0.016);
  const gatSino = gatilho(-10, 12);
  let tt = 0, faseSino = 0;
  const animar = (dt, t, ds, tocar) => {
    tt += dt; relogio += dt;
    if (gatSino(ds)) tocar('sino');
    // sino: balança com amplitude que sobe e desce, badalo atrasado e mais solto
    const env = rampa(-19, -14, ds) * (1 - rampa(5, 22, ds));
    faseSino += dt * 3.3;
    sinoG.rotation.z = Math.sin(faseSino) * 0.5 * env;
    badaloG.rotation.z = Math.sin(faseSino - 0.9) * 0.78 * env;
    // pombas: decolam em ds ≈ −8; voltam devagar depois de ds > 40
    if (ds < -20 && estado !== 'pousado') estado = 'pousado';
    if (estado === 'pousado' && ds >= -8 && ds < 38) { estado = 'voando'; t0 = relogio; }
    if (estado === 'voando' && ds > 40) {
      estado = 'voltando'; tVolta = relogio;
      for (const a of aves) circ(a, relogio + a.atraso * 0.6 - t0 - a.atraso - a.dur).forEach((v, j) => { a.P0[j] = v; });
    }
    desenharBando(dt);
  };
  const dim = medir(grupo);
  return { grupo, animar, descartar: () => descartarGrupo(grupo, usadas, [() => geoSino.dispose()]), largura: Math.max(dim.largura, 17), profundidade: Math.max(dim.profundidade, 18.5), altura: Math.max(dim.altura, 9.4) };
}

// ═════════════════════════════════════════════════════════════════════════
// 5) PIRACEMA (rio com peixes de desenho que saltam, respingos, cardume e plaquinha)
// ═════════════════════════════════════════════════════════════════════════
function fabricaAgua() {
  const [c, g] = tela(128, 128);
  const gr = g.createLinearGradient(0, 0, 128, 128);
  gr.addColorStop(0, '#34a9b8'); gr.addColorStop(1, '#3fbfa8');
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
  const r = mulberry(5);
  g.lineCap = 'round';
  for (let i = 0; i < 26; i++) {
    const x = r() * 128, y = r() * 128, len = 12 + r() * 20;
    g.strokeStyle = `rgba(255,255,255,${0.16 + r() * 0.2})`; g.lineWidth = 1.5 + r() * 1.5;
    for (const dx of [-128, 0, 128]) for (const dy of [-128, 0, 128]) {
      g.beginPath(); g.moveTo(x + dx, y + dy); g.quadraticCurveTo(x + dx + len / 2, y + dy - 4, x + dx + len, y + dy); g.stroke();
    }
  }
  return c;
}
function fabricaPlacaRio() {
  const [c, g] = tela(256, 128);
  g.fillStyle = '#8a5a34'; g.fillRect(0, 0, 256, 128);
  g.fillStyle = '#fff4de'; g.fillRect(8, 8, 240, 112);
  g.strokeStyle = '#b99be0'; g.lineWidth = 5; g.strokeRect(10, 10, 236, 108);
  texto(g, 'PIRACICABA:', 128, 36, 200, 34, '#3a2266', '#ffffff');
  texto(g, 'ONDE O', 128, 66, 200, 30, '#1f8f86', '#ffffff');
  texto(g, 'PEIXE PARA', 128, 98, 210, 34, '#1f8f86', '#ffffff');
  return c;
}
// base do peixe de desenho olhando para +x: corpo, barriga, olho, sorriso, nadadeiras; a cauda (parte 1) balança
function basePeixe({ corpo, barriga, nad, laco = false, estrela: temEstrela = false }) {
  const c = [
    esf(corpo, 0, 0, 0, 0.31, 0.2, 0.1), esf(barriga, 0.02, -0.07, 0, 0.26, 0.1, 0.104),
    esf(0xffffff, 0.2, 0.06, 0.078, 0.052, 0.052, 0.03, undefined, GEO.bola), esf(0xffffff, 0.2, 0.06, -0.078, 0.052, 0.052, 0.03, undefined, GEO.bola),
    esf(0x1d1530, 0.218, 0.065, 0.098, 0.028, 0.03, 0.016, undefined, GEO.bola), esf(0x1d1530, 0.218, 0.065, -0.098, 0.028, 0.03, 0.016, undefined, GEO.bola),
    [GEO.sorriso, 0x1d1530, [0.27, -0.035, 0.092], [0.05, 0.05, 0.03], [0, 0, PI]], [GEO.sorriso, 0x1d1530, [0.27, -0.035, -0.092], [0.05, 0.05, 0.03], [0, 0, PI]],
    [GEO.cone5, nad, [-0.02, 0.24, 0], [0.12, 0.14, 0.015], [0, 0, 0.5]],
    [GEO.cone5, nad, [0.0, -0.17, 0], [0.07, 0.09, 0.012], [0, 0, PI - 0.4]],
    [GEO.cone5, nad, [0.04, -0.03, 0.105], [0.06, 0.12, 0.012], [0, 0, PI / 2 + 0.6]], [GEO.cone5, nad, [0.04, -0.03, -0.105], [0.06, 0.12, 0.012], [0, 0, PI / 2 + 0.6]]
  ];
  if (laco) c.push(esf(0xff6fb0, 0.1, 0.21, 0, 0.045, 0.045, 0.045, undefined, GEO.bola), [GEO.cone4, 0xff6fb0, [0.06, 0.24, 0.0], [0.07, 0.1, 0.045], [0, 0, 1.9]], [GEO.cone4, 0xff6fb0, [0.15, 0.24, 0.0], [0.07, 0.1, 0.045], [0, 0, -1.9]]);
  if (temEstrela) for (const s of [-1, 1]) c.push([GEO.estrela, 0xffd23f, [-0.03, 0.01, s * 0.103], [0.075, 0.075, 0.02], [0, s > 0 ? PI : 0, 0]]);
  const cauda = [[GEO.cone5, nad, [-0.43, 0, 0], [0.19, 0.24, 0.016], [0, 0, -PI / 2]], esf(corpo, -0.3, 0, 0, 0.1, 0.12, 0.05)];
  return criarBase([{ pecas: c }, { pecas: cauda, pivo: [-0.3, 0, 0] }]);
}
function baseSombra() {
  return criarBase([{ pecas: [esf(0x0a2f3a, 0, 0, 0, 0.36, 0.01, 0.14), [GEO.cone5, 0x0a2f3a, [-0.46, 0, 0], [0.12, 0.16, 0.012], [PI / 2, 0, -PI / 2]]] }]);
}
// respingos: anel que se expande e gotas em arco, tudo numa malha com alfa por vértice
class Respingos {
  constructor(n = 10) {
    this.n = n; this.NA = 18; this.ND = 6;
    this.vp = 2 * this.NA * 6 + this.ND * 12;
    this.pos = new Float32Array(n * this.vp * 3); this.col = new Float32Array(n * this.vp * 4);
    this.geo = new THREE.BufferGeometry();
    this.geo.setAttribute('position', new THREE.BufferAttribute(this.pos, 3).setUsage(THREE.DynamicDrawUsage));
    this.geo.setAttribute('color', new THREE.BufferAttribute(this.col, 4).setUsage(THREE.DynamicDrawUsage));
    this.mat = new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -6, polygonOffsetUnits: -6 });
    this.malha = new THREE.Mesh(this.geo, this.mat);
    this.malha.frustumCulled = false; this.malha.renderOrder = 4;
    this.lista = Array.from({ length: n }, () => ({ vivo: false, t: 0, x: 0, z: 0, tam: 1, rng: mulberry(9), gotas: [] }));
    this.proximo = 0;
    this.cor = new THREE.Color(0xeafcff);
  }
  novo(x, z, tam = 1) {
    const s = this.lista[this.proximo]; this.proximo = (this.proximo + 1) % this.n;
    s.vivo = true; s.t = 0; s.x = x; s.z = z; s.tam = tam;
    s.gotas = Array.from({ length: this.ND }, (_, i) => { const a = (i / this.ND) * PI * 2 + s.rng(); const v = (0.5 + s.rng() * 0.7) * tam; return [Math.cos(a) * v, (1.8 + s.rng() * 1.6) * Math.sqrt(tam), Math.sin(a) * v]; });
  }
  atualizar(dt) {
    const { pos, col, cor } = this;
    this.lista.forEach((s, i) => {
      let o = i * this.vp;
      if (!s.vivo) return;
      s.t += dt;
      const dur = 1.1 * Math.sqrt(s.tam);
      if (s.t > dur) { s.vivo = false; pos.fill(0, o * 3, (o + this.vp) * 3); col.fill(0, o * 4, (o + this.vp) * 4); return; }
      const w = (v, x, y, z, a) => { pos[v * 3] = x; pos[v * 3 + 1] = y; pos[v * 3 + 2] = z; col[v * 4] = cor.r; col[v * 4 + 1] = cor.g; col[v * 4 + 2] = cor.b; col[v * 4 + 3] = a; };
      for (let r = 0; r < 2; r++) { // dois anéis, o segundo menor e atrasado
        const k = Math.min(1, Math.max(0, (s.t - r * 0.18) / dur)), ext = (0.15 + (1.5 - r * 0.6) * (1 - (1 - k) * (1 - k))) * s.tam, lar = 0.09 * s.tam * (1 - k * 0.5), a = (1 - k) * (s.t < r * 0.18 ? 0 : 0.6);
        for (let j = 0; j < this.NA; j++) {
          const a0 = (j / this.NA) * PI * 2, a1 = ((j + 1) / this.NA) * PI * 2, c0 = Math.cos(a0), s0 = Math.sin(a0), c1 = Math.cos(a1), s1 = Math.sin(a1);
          const q = [[ext - lar, c0, s0], [ext, c0, s0], [ext - lar, c1, s1], [ext - lar, c1, s1], [ext, c0, s0], [ext, c1, s1]];
          for (const [rr, cc2, ss] of q) w(o++, s.x + cc2 * rr, 0.03, s.z + ss * rr, a);
        }
      }
      s.gotas.forEach((g, j) => {
        const t = s.t, x = s.x + g[0] * t, y = 0.03 + g[1] * t - 4.9 * t * t * 0.5, z = s.z + g[2] * t, a = y < 0.02 ? 0 : (1 - t / dur), q = 0.035 * Math.sqrt(s.tam);
        const T = [x, y + q * 1.4, z], A = [x - q, y - q * 0.7, z - q * 0.6], B = [x + q, y - q * 0.7, z - q * 0.6], C = [x, y - q * 0.7, z + q * 0.9];
        for (const f of [[T, A, B], [T, B, C], [T, C, A], [A, C, B]]) for (const p of f) w(o++, p[0], p[1], p[2], a);
      });
    });
    this.geo.attributes.position.needsUpdate = true; this.geo.attributes.color.needsUpdate = true;
    this.geo.boundingBox = null; this.geo.boundingSphere = null;
  }
}
export function criarPiracema() {
  const usadas = [], grupo = new THREE.Group();
  grupo.name = 'piracema';
  const WX = 16, WZ = 8, CZ = 5.6, XA = -WX / 2, XB = WX / 2, ZA = CZ - WZ / 2, ZB = CZ + WZ / 2;
  const P = [], rnd = mulberry(21);
  // margem: terra úmida (um pouco maior que a água) abaixo da lâmina
  const retArredondado = (w, h, r) => {
    const s = new THREE.Shape(), x = -w / 2, y = -h / 2;
    s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r); s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r); s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y);
    const g = new THREE.ShapeGeometry(s, 6); g.rotateX(-PI / 2);
    return g;
  };
  const geoMargem = retArredondado(WX + 1.4, WZ + 1.4, 2.4), geoAgua = retArredondado(WX, WZ, 2.0);
  const margem = new THREE.Mesh(geoMargem, new THREE.MeshStandardMaterial({ color: 0x9c8660, roughness: 1, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 }));
  margem.position.set(0, 0.0, CZ); margem.receiveShadow = true;
  grupo.add(margem);
  // pedras ao redor, taboas nas pontas, vitórias-régias, pequeno deque na frente com corrimão baixo e a plaquinha
  for (let i = 0; i < 34; i++) {
    const a = (i / 34) * PI * 2 + rnd() * 0.1, rx = WX / 2 + 0.55, rz = WZ / 2 + 0.55;
    let x = Math.cos(a) * rx * 1.0, z = Math.sin(a) * rz * 1.0;
    x = Math.max(-WX / 2 - 0.5, Math.min(WX / 2 + 0.5, x * 1.09)); z = Math.max(-WZ / 2 - 0.5, Math.min(WZ / 2 + 0.5, z * 1.09));
    const zz = CZ + z; if (zz < 0.2) continue;
    const r = 0.22 + rnd() * 0.24;
    P.push(esf(rnd() > 0.5 ? 0x9a948c : 0x867f7a, x, r * 0.6, zz, r * 1.2, r * 0.6, r, [0, rnd() * 3, 0], GEO.ico));
  }
  for (const [tx, tz, n] of [[-7.8, 9.3, 7], [7.6, 9.2, 6], [-7.9, 2.4, 4], [7.8, 2.5, 4], [-3.5, 9.9, 5], [4.2, 9.9, 6]]) {
    for (let i = 0; i < n; i++) {
      const x = tx + (rnd() - 0.5) * 1.6, z = tz + (rnd() - 0.5) * 0.8, h = 0.9 + rnd() * 0.5, lean = (rnd() - 0.5) * 0.3;
      P.push(entre(0x5ea05a, [x, 0, z], [x + lean, h, z], 0.022, GEO.cil6), entre(0x6b3f23, [x + lean, h, z], [x + lean * 1.15, h + 0.26, z], 0.045, GEO.cil6));
    }
  }
  for (const [x, z] of [[-4.5, 4.2], [-3.9, 4.8], [2.1, 3.4], [5.2, 7.4], [-1.2, 8.1], [0.6, 7.6]]) {
    P.push(cil(0x3f9a56, x, 0.04, z, 0.34, 0.015, GEO.cil16));
    if (rnd() > 0.35) P.push(esf(0xff8cc6, x + 0.05, 0.1, z, 0.1, 0.06, 0.1, undefined, GEO.ico), esf(0xffe066, x + 0.05, 0.13, z, 0.03, 0.03, 0.03, undefined, GEO.bola));
  }
  // deque de madeira (frente da cena) com corrimão baixo
  for (let i = 0; i < 16; i++) P.push(cx(i % 2 ? 0xb98557 : 0xc79562, -7.2 + i * 0.96, 0.07, 0.75, 0.9, 0.14, 1.3));
  P.push(cx(0x6b4428, 0, 0.0, 0.75, 15.6, 0.02, 0.1));
  for (let i = 0; i <= 8; i++) { const x = -7.4 + i * 1.85; P.push(cx(0xb99be0, x, 0.42, 1.28, 0.1, 0.84, 0.1), esf(0xffffff, x, 0.88, 1.28, 0.07, 0.07, 0.07, undefined, GEO.bola)); }
  P.push(cx(0xffffff, 0, 0.72, 1.28, 14.8, 0.06, 0.05), cx(0xffffff, 0, 0.38, 1.28, 14.8, 0.05, 0.05));
  // plaquinha de madeira em um poste baixo (no deque, à direita)
  P.push(cx(0x7a4b2a, 5.3, 0.65, 0.9, 0.14, 1.3, 0.14), cx(0x8a5a34, 5.3, 1.4, 0.88, 2.1, 1.1, 0.07));
  grupo.add(malhaDe(P, matCoresDuplo));

  const texPlaca = pegarTex('cidade-placa-rio', fabricaPlacaRio);
  if (texPlaca) usadas.push('cidade-placa-rio');
  const placa = new THREE.Mesh(new THREE.PlaneGeometry(2.0, 1.0), matTex(texPlaca, 0xfff4de));
  placa.rotation.y = PI; placa.position.set(5.3, 1.4, 0.84);
  grupo.add(placa);

  // lâmina de água translúcida, com ondulações que correm
  const texAgua = pegarTex('cidade-agua', fabricaAgua);
  if (texAgua) { usadas.push('cidade-agua'); texAgua.wrapS = texAgua.wrapT = THREE.RepeatWrapping; }
  const matAgua = new THREE.MeshStandardMaterial({ map: texAgua || null, color: texAgua ? 0xffffff : 0x3fb6b0, transparent: true, opacity: 0.78, roughness: 0.2, metalness: 0, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 });
  const agua = new THREE.Mesh(geoAgua, matAgua);
  agua.position.set(0, 0.0, CZ); agua.renderOrder = 2; agua.receiveShadow = true;
  const rep = new THREE.Vector2(1 / 4, 1 / 4);
  if (texAgua) texAgua.repeat.copy(rep);
  grupo.add(agua);

  // peixes (5 dourados e 1 lilás maior com laço e estrela) e cardume de sombras
  const bases = [], escalas = [];
  const DOURADOS = [[0xffc83d, 0xfff0a8, 0xff9a1f, 1.0], [0xf5b52e, 0xffe9a0, 0xff8f2a, 1.2], [0xffcf4a, 0xfff3b4, 0xffa530, 0.9], [0xffbb33, 0xffeaa6, 0xff9420, 1.1], [0xf8c13a, 0xfff0a8, 0xff8a1f, 0.95]];
  for (const [c, b, n, e] of DOURADOS) { bases.push(basePeixe({ corpo: c, barriga: b, nad: n })); escalas.push(e); }
  bases.push(basePeixe({ corpo: 0xb48ae0, barriga: 0xe6d3fb, nad: 0xff8fc4, laco: true, estrela: true })); escalas.push(2.1);
  const peixes = new Instancias(bases, matCoresDuplo);
  peixes.malha.renderOrder = 3;
  grupo.add(peixes.malha);
  const NS = 7, sombras = new Instancias(Array.from({ length: NS }, () => baseSombra()), new THREE.MeshBasicMaterial({ color: 0x0a2f3a, transparent: true, opacity: 0.34, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 }));
  sombras.malha.renderOrder = 1; sombras.malha.castShadow = false; sombras.malha.receiveShadow = false;
  grupo.add(sombras.malha);
  const resp = new Respingos(10);
  grupo.add(resp.malha);

  const cardume = Array.from({ length: NS }, (_, i) => ({ dx: (rnd() - 0.5) * 2.4, dz: (rnd() - 0.5) * 1.6, esc: 0.8 + rnd() * 0.7, ph: rnd() * 6 }));
  const LIM = { x0: XA + 1.6, x1: XB - 1.6, z0: ZA + 1.4, z1: ZB - 1.0 };
  const fs = Array.from({ length: bases.length }, (_, i) => ({ rng: mulberry(100 + i * 31), fase: 'espera', rel: -(i * 0.35), espera: 0.5 + i * 0.1, u: 0, dur: 1.2, x0: 0, z0: 0, dx: 0, dz: 0, h: 1, yaw: 0, esc: escalas[i], tint: 0 }));
  const lilas = fs.length - 1;
  let tt = 0, ultimoSom = -9, clock = 0;
  function sortear(f, i) {
    const r = f.rng, grande = i === lilas;
    f.dur = grande ? 1.5 : 0.9 + r() * 0.35;
    const L = grande ? 3.4 + r() : 2.2 + r() * 1.3;
    f.h = grande ? 2.0 : 1.2 + r() * 0.7;
    for (let k = 0; k < 10; k++) {
      f.x0 = LIM.x0 + r() * (LIM.x1 - LIM.x0); f.z0 = LIM.z0 + r() * (LIM.z1 - LIM.z0);
      const a = r() * PI * 2; f.dx = Math.cos(a) * L; f.dz = Math.sin(a) * L * 0.7;
      const ex = f.x0 + f.dx, ez = f.z0 + f.dz;
      if (ex > LIM.x0 - 0.8 && ex < LIM.x1 + 0.8 && ez > LIM.z0 - 0.8 && ez < LIM.z1 + 0.5) break;
    }
    f.yaw = Math.atan2(-f.dz, f.dx);
  }
  const rotsF = [null, [0, 0, 0]];
  function pontoVoo(f, u, o) {
    const Y0 = -0.3, y = Y0 + (f.h - Y0) * 4 * u * (1 - u);
    o[0] = f.x0 + f.dx * u; o[1] = y; o[2] = f.z0 + f.dz * u;
    const dy = (f.h - Y0) * 4 * (1 - 2 * u), hz = Math.hypot(f.dx, f.dz);
    o[3] = Math.atan2(dy, hz);
  }
  const _p = [0, 0, 0, 0];
  function atualizarPeixes(dt, e, ds, tocar) {
    const vel = 1 + 1.4 * e;
    fs.forEach((f, i) => {
      const dtv = dt * vel;
      if (f.fase === 'espera') {
        f.rel += dtv;
        if (f.rel >= f.espera) { sortear(f, i); f.fase = 'ar'; f.u = 0; resp.novo(f.x0, f.z0, i === lilas ? 1.5 : 0.75 + f.h * 0.2); }
      } else {
        f.u += dtv / f.dur;
        if (f.u >= 1) {
          f.fase = 'espera'; f.rel = 0; f.espera = (0.6 + f.rng() * 1.8) * (i === lilas ? 1.4 : 1);
          const ex = f.x0 + f.dx, ez = f.z0 + f.dz;
          resp.novo(ex, ez, i === lilas ? 1.6 : 0.8 + f.h * 0.2);
          if (i === lilas && ds > -26 && ds < 12 && tt - ultimoSom > 1.6) { ultimoSom = tt; tocar('splash'); }
        }
      }
      if (f.fase === 'ar') {
        pontoVoo(f, f.u, _p);
        rotsF[1][1] = Math.sin(tt * 26 + i) * 0.55;
        peixes.atualizar(i, _p[0], _p[1], _p[2], f.yaw, _p[3], 0, f.esc, rotsF);
      } else peixes.esconder(i, 0, CZ);
    });
    // o peixe lilás pisca durante a passagem
    const k = e > 0.05 && Math.sin(tt * 11) > 0 ? 0.55 * e : 0;
    if (Math.abs(k - fs[lilas].tint) > 0.01) { peixes.tingir(lilas, 0xfff0ff, k); fs[lilas].tint = k; }
    peixes.fim();
    // cardume sob a superfície: sombras ovais que nadam em volta; se espalham quando o corredor passa
    const cx0 = Math.sin(tt * 0.18) * 3.2, cz0 = CZ + 0.3 + Math.cos(tt * 0.23) * 1.4;
    cardume.forEach((c, i) => {
      const a = tt * (0.45 + (1 - c.esc) * 0.2 + e * 0.5) + c.ph;
      const x = cx0 + c.dx * (1 + e * 1.2) + Math.cos(a) * 0.7, z = cz0 + c.dz * (1 + e * 1.2) + Math.sin(a) * 0.5;
      const vx = -Math.sin(a) * 0.7, vz = Math.cos(a) * 0.5;
      sombras.atualizar(i, Math.max(XA + 1, Math.min(XB - 1, x)), 0.015, Math.max(ZA + 0.8, Math.min(ZB - 0.8, z)), Math.atan2(-vz, vx), 0, 0, c.esc, null);
    });
    sombras.fim();
  }
  const gat = gatilho(-14, 10);
  atualizarPeixes(0, 0, -60, () => {});
  resp.atualizar(0);
  const animar = (dt, t, ds, tocar) => {
    tt += dt; clock += dt;
    if (gat(ds)) tocar('splash');
    const e = rampa(-23, -19, ds) * (1 - rampa(5, 9, ds));
    atualizarPeixes(dt, e, ds, tocar);
    resp.atualizar(dt);
    if (texAgua) { texAgua.offset.x = (texAgua.offset.x + dt * 0.012) % 1; texAgua.offset.y = (texAgua.offset.y + dt * 0.006) % 1; }
  };
  const dim = medir(grupo);
  return { grupo, animar, descartar: () => descartarGrupo(grupo, usadas), largura: Math.max(dim.largura, 17), profundidade: Math.max(dim.profundidade, 10.5), altura: Math.max(dim.altura, 2.4) };
}
