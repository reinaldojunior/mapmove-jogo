// Surpresas de esporte e lazer da prova "Run for Girls" (Piracicaba): Capivaras do lago, A pescadora do rio, Skatista na
// pista de skate e Vôlei das meninas. Tudo gerado em código (low-poly, cores por vértice, sem logotipo nem marca).
//
// Cada `criarXxx(opcoes?)` devolve { grupo, animar, descartar, largura, profundidade, altura }:
//   origem (0,0,0) no chão, a rua fica para −z e a cena se estende para +z; nada em z < −0,5; `animar(dt, t, ds, tocar)`.
//
// Sons pedidos a `tocar(nome)` (cada chamada é UM som curto):
//   capivaras  → 'capivara' (uma vez, perto de ds ≈ −30)
//   pescadora  → 'puxao' (a vara dobra, começa o puxão) e 'splash' (peixe sai e volta à água)
//   skatista   → 'rodinhas' (a cada ~0,8 s em ds ∈ [−40, +10], som leve de rodinhas) e 'ollie' (no salto)
//   vôlei      → 'bola' (cada toque na bola e cada quique) e 'apito' (uma vez, quando a torcida levanta as plaquinhas)
//
// Como as animações funcionam: o que é parado vai numa malha só (cores por vértice) e o que mexe (gente, bicho, vara, peixe,
// bola) vai numa malha "articulada" (classe Rig): uma árvore de ossos de rotação em torno de um pivô, com os vértices
// reescritos pela CPU só quando o osso muda. Assim cada surpresa gasta poucos desenhos (≤ 8) mesmo com várias pessoas
// mexendo braços e pernas. As poses dos braços e pernas usam um IK de dois ossos (ombro-cotovelo-mão, quadril-joelho-pé).
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { juntar, matCores } from '../americanaModelos.js';
import { geometriaCapivara } from '../campinasModelos.js';

// ─── geometrias base e helpers de peça ───
const GEO = {
  caixa: new THREE.BoxGeometry(1, 1, 1),
  cil6: new THREE.CylinderGeometry(1, 1, 1, 6),
  cil8: new THREE.CylinderGeometry(1, 1, 1, 8),
  cil16: new THREE.CylinderGeometry(1, 1, 1, 16),
  esfera: new THREE.SphereGeometry(1, 9, 6),
  bola: new THREE.SphereGeometry(1, 6, 4),
  mini: new THREE.SphereGeometry(1, 5, 3),
  semi: new THREE.SphereGeometry(1, 10, 5, 0, Math.PI * 2, 0, Math.PI / 2),
  cone: new THREE.ConeGeometry(1, 1, 8),
  cone5: new THREE.ConeGeometry(1, 1, 5),
  sorriso: new THREE.TorusGeometry(1, 0.22, 3, 6, Math.PI),
  anel: new THREE.TorusGeometry(1, 0.06, 3, 14)
};
const Y = new THREE.Vector3(0, 1, 0);
const cx = (cor, x, y, z, sx, sy, sz, r) => [GEO.caixa, cor, [x, y, z], [sx, sy, sz], r];
const esf = (cor, x, y, z, sx, sy, sz, r, geo = GEO.esfera) => [geo, cor, [x, y, z], [sx, sy, sz], r];
const bol = (cor, x, y, z, sx, sy, sz, r) => [GEO.bola, cor, [x, y, z], [sx, sy, sz], r];
const cil = (cor, x, y, z, raio, h, geo = GEO.cil8) => [geo, cor, [x, y, z], [raio, h, raio]];
const disco = (cor, x, y, z, rx, rz, h = 0.012) => [GEO.cil16, cor, [x, y, z], [rx, h, rz]];
const _qe = new THREE.Quaternion(), _ee = new THREE.Euler(), _ue = new THREE.Vector3();
// cilindro (ou cone) de `a` até `b`
function entre(cor, a, b, raio, geo = GEO.cil8) {
  _ue.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
  const L = _ue.length() || 1e-6;
  _ee.setFromQuaternion(_qe.setFromUnitVectors(Y, _ue.normalize()));
  return [geo, cor, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], [raio, L, raio], [_ee.x, _ee.y, _ee.z]];
}
const aleat = (semente) => { let s = semente % 2147483647 || 1; return () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; };
const lim = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const sua = (x) => x * x * (3 - 2 * x);
const fase = (x, a, b) => sua(lim((x - a) / (b - a)));
const pulso = (x, a, b, c, d) => fase(x, a, b) * (1 - fase(x, c, d));
const lerp = (a, b, k) => a + (b - a) * k;

// peças de um grupo posto em `pos`, girado `giro` em y e com escala `esc`
function referencial(pos, giro, esc) {
  const qy = new THREE.Quaternion().setFromAxisAngle(Y, giro);
  const t = new THREE.Vector3(), q = new THREE.Quaternion(), e = new THREE.Euler();
  const W = (x, y, z) => { t.set(x * esc, y * esc, z * esc).applyQuaternion(qy); return [t.x + pos[0], t.y + pos[1], t.z + pos[2]]; };
  const eul = (r) => { q.setFromEuler(e.set(r[0], r[1], r[2])).premultiply(qy); e.setFromQuaternion(q); return [e.x, e.y, e.z]; };
  const pc = (geo, cor, p, s, r = [0, 0, 0]) => [geo, cor, W(p[0], p[1], p[2]), [s[0] * esc, s[1] * esc, s[2] * esc], eul(r)];
  const sg = (cor, a, b, raio, geo = GEO.cil6) => entre(cor, W(a[0], a[1], a[2]), W(b[0], b[1], b[2]), raio * esc, geo);
  return { qy, W, pc, sg, esc, pos, giro };
}

// triângulos no plano (y fixo) de um leque em volta de (cx, cz): raioDe(ângulo) → [rx, rz]
function leque(cx0, cz0, y, n, raioDe) {
  const pos = [], nor = [];
  const pt = (a) => { const [rx, rz] = raioDe(a); return [cx0 + Math.cos(a) * rx, cz0 + Math.sin(a) * rz]; };
  for (let i = 0; i < n; i++) {
    const a0 = (i / n) * Math.PI * 2, a1 = ((i + 1) / n) * Math.PI * 2;
    const p0 = pt(a0), p1 = pt(a1);
    pos.push(cx0, y, cz0, p1[0], y, p1[1], p0[0], y, p0[1]);
    nor.push(0, 1, 0, 0, 1, 0, 0, 1, 0);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  return g;
}
// faixa de x0 a x1 entre z = zA(x) e z = zB(x) (zB > zA), plana em y
function faixaZ(x0, x1, n, zA, zB, y) {
  const pos = [], nor = [];
  for (let i = 0; i < n; i++) {
    const xa = x0 + ((x1 - x0) * i) / n, xb = x0 + ((x1 - x0) * (i + 1)) / n;
    const a0 = [xa, y, zA(xa)], b0 = [xa, y, zB(xa)], a1 = [xb, y, zA(xb)], b1 = [xb, y, zB(xb)];
    pos.push(...a0, ...b0, ...a1, ...a1, ...b0, ...b1);
    for (let k = 0; k < 6; k++) nor.push(0, 1, 0);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  return g;
}
const pecaGeo = (geo, cor) => [geo, cor, [0, 0, 0], [1, 1, 1]];

// coletor do que cada modelo cria (para o `descartar`)
function coletor() {
  const geos = [], mats = [], texs = [];
  return {
    g(x) { geos.push(x); return x; },
    m(x) { mats.push(x); return x; },
    t(x) { if (x) texs.push(x); return x; },
    dispor() { geos.forEach((g) => g.dispose()); mats.forEach((m) => m.dispose()); texs.forEach((t) => t.dispose()); geos.length = mats.length = texs.length = 0; }
  };
}
const materialPiso = () => new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
function malhaPiso(pecas, lixo) {
  const m = new THREE.Mesh(lixo.g(juntar(pecas)), lixo.m(materialPiso()));
  m.receiveShadow = true;
  return m;
}
// malha parada: peças + geometrias prontas (posição, normal e cor)
function malhaFixa(pecas, geos, lixo) {
  const g = geos.length ? mergeGeometries([juntar(pecas), ...geos]) : juntar(pecas);
  g.computeBoundingSphere();
  const m = new THREE.Mesh(lixo.g(g), matCores);
  m.castShadow = true; m.receiveShadow = true;
  return m;
}

// ─── Rig: malha articulada (uma só) ───
// Cada osso tem um pivô (no espaço de repouso = espaço do grupo), uma posição `pos`, uma rotação `quat` e uma escala `esc`
// (aplicadas nessa ordem em torno do pivô) e herda a transformação do osso pai. Se `qb` existe, `pos` e `quat` valem no
// referencial girado de `qb` (o do personagem). Escala 0 esconde o osso.
const _m1 = new THREE.Matrix4(), _m2 = new THREE.Matrix4(), _mId = new THREE.Matrix4();
const _q1 = new THREE.Quaternion(), _q2 = new THREE.Quaternion(), _q3 = new THREE.Quaternion(), _q4 = new THREE.Quaternion();
const _v1 = new THREE.Vector3(), _v2 = new THREE.Vector3(), _v3 = new THREE.Vector3(), _v4 = new THREE.Vector3(), _v5 = new THREE.Vector3();
function preparar(g) {
  const r = g.index ? g.toNonIndexed() : g.clone();
  for (const k of Object.keys(r.attributes)) if (!['position', 'normal', 'color', 'uv'].includes(k)) r.deleteAttribute(k);
  const n = r.attributes.position.count;
  if (!r.attributes.normal) r.computeVertexNormals();
  if (!r.attributes.color) r.setAttribute('color', new THREE.Float32BufferAttribute(new Float32Array(n * 3).fill(1), 3));
  if (!r.attributes.uv) r.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(n * 2).fill(0.02), 2));
  return r;
}
class Rig {
  constructor(material) { this.nos = []; this.material = material; this.mesh = null; }
  no({ pai = null, pivo = [0, 0, 0], pecas = [], geos = [], qb = null } = {}) {
    const n = {
      i: this.nos.length, pai: pai ? pai.i : -1, pivo: new THREE.Vector3(pivo[0], pivo[1], pivo[2]), pecas, geos,
      qb: qb ? qb.clone() : null, qbi: qb ? qb.clone().invert() : null,
      pos: new THREE.Vector3(), quat: new THREE.Quaternion(), esc: new THREE.Vector3(1, 1, 1),
      m: new THREE.Matrix4(), ult: new Float32Array(10), forca: true, sujo: true, ini: 0, cont: 0, mudou: true
    };
    this.nos.push(n);
    return n;
  }
  construir() {
    const todas = [];
    let off = 0;
    for (const n of this.nos) {
      const lista = [];
      if (n.pecas.length) lista.push(preparar(juntar(n.pecas)));
      for (const g of n.geos) lista.push(preparar(g));
      n.ini = off; n.cont = 0;
      if (lista.length) {
        const g = lista.length === 1 ? lista[0] : mergeGeometries(lista);
        n.cont = g.attributes.position.count; off += n.cont; todas.push(g);
      }
    }
    const geo = mergeGeometries(todas);
    this.p0 = Float32Array.from(geo.attributes.position.array);
    this.n0 = Float32Array.from(geo.attributes.normal.array);
    geo.attributes.position.setUsage(THREE.DynamicDrawUsage);
    geo.attributes.normal.setUsage(THREE.DynamicDrawUsage);
    geo.computeBoundingSphere();
    this.geo = geo;
    this.mesh = new THREE.Mesh(geo, this.material);
    this.mesh.frustumCulled = false; this.mesh.castShadow = true; this.mesh.receiveShadow = true;
    this.atualizar();
    return this.mesh;
  }
  calcular() {
    const N = this.nos;
    for (const n of N) {
      const u = n.ult, p = n.pos, q = n.quat, s = n.esc;
      let d = n.forca;
      if (!d) d = p.x !== u[0] || p.y !== u[1] || p.z !== u[2] || q.x !== u[3] || q.y !== u[4] || q.z !== u[5] || q.w !== u[6] || s.x !== u[7] || s.y !== u[8] || s.z !== u[9];
      if (!d && n.pai >= 0 && N[n.pai].mudou) d = true;
      n.mudou = d;
      if (!d) continue;
      n.forca = false; n.sujo = true;
      u[0] = p.x; u[1] = p.y; u[2] = p.z; u[3] = q.x; u[4] = q.y; u[5] = q.z; u[6] = q.w; u[7] = s.x; u[8] = s.y; u[9] = s.z;
      _q1.copy(q);
      _v1.copy(p);
      if (n.qb) { _q1.premultiply(n.qb).multiply(n.qbi); _v1.applyQuaternion(n.qb); }
      _v2.copy(n.pivo).add(_v1);
      _m1.compose(_v2, _q1, s);
      _m2.makeTranslation(-n.pivo.x, -n.pivo.y, -n.pivo.z);
      _m1.multiply(_m2);
      if (n.pai >= 0) n.m.multiplyMatrices(N[n.pai].m, _m1); else n.m.copy(_m1);
    }
  }
  atualizar() {
    this.calcular();
    const P = this.geo.attributes.position, Nn = this.geo.attributes.normal, pa = P.array, na = Nn.array, p0 = this.p0, n0 = this.n0;
    let alterou = false;
    for (const n of this.nos) {
      if (!n.sujo || !n.cont) { n.sujo = false; continue; }
      n.sujo = false; alterou = true;
      const e = n.m.elements;
      for (let k = n.ini * 3, f = (n.ini + n.cont) * 3; k < f; k += 3) {
        const x = p0[k], y = p0[k + 1], z = p0[k + 2];
        pa[k] = e[0] * x + e[4] * y + e[8] * z + e[12];
        pa[k + 1] = e[1] * x + e[5] * y + e[9] * z + e[13];
        pa[k + 2] = e[2] * x + e[6] * y + e[10] * z + e[14];
        const a = n0[k], b = n0[k + 1], c = n0[k + 2];
        const X = e[0] * a + e[4] * b + e[8] * c, Yn = e[1] * a + e[5] * b + e[9] * c, Z = e[2] * a + e[6] * b + e[10] * c;
        const l = Math.hypot(X, Yn, Z) || 1;
        na[k] = X / l; na[k + 1] = Yn / l; na[k + 2] = Z / l;
      }
    }
    if (alterou) { P.needsUpdate = true; Nn.needsUpdate = true; }
  }
  // ponto de repouso `v` levado pela transformação atual do osso `n` (precisa de calcular() antes)
  ponto(n, v, out = new THREE.Vector3()) { return out.copy(v).applyMatrix4(n.m); }
  // IK de dois ossos em coordenadas de mundo: `L` = { sup, inf, S, a, b, dSup, dInf }
  ik(L, alvo, polo) {
    const sup = L.sup, inf = L.inf, pm = sup.pai >= 0 ? this.nos[sup.pai].m : _mId;
    const S = _v1.copy(L.S).applyMatrix4(pm);
    const d = _v2.copy(alvo).sub(S);
    const a = L.a, b = L.b;
    const D = Math.min(Math.max(d.length(), Math.abs(a - b) + 0.01), (a + b) * 0.999);
    if (d.lengthSq() < 1e-8) d.set(0, -1, 0);
    const u = d.normalize();
    const cosA = lim((a * a + D * D - b * b) / (2 * a * D), -1, 1), sinA = Math.sqrt(1 - cosA * cosA);
    const w = _v3.copy(polo); w.addScaledVector(u, -w.dot(u));
    if (w.lengthSq() < 1e-6) w.set(0, 0, -1).addScaledVector(u, u.z);
    w.normalize();
    const ed = _v4.copy(u).multiplyScalar(cosA).addScaledVector(w, sinA);
    const E = _v5.copy(S).addScaledVector(ed, a);
    const fd = _v3.copy(S).addScaledVector(u, D).sub(E).normalize();
    const Rp = _q1.setFromRotationMatrix(pm);
    const Rsup = _q2.copy(Rp).invert().multiply(_q3.setFromUnitVectors(L.dSup, ed));
    const Rtot = _q4.copy(Rp).multiply(Rsup);
    const Rinf = _q3.copy(Rtot).invert().multiply(_q1.setFromUnitVectors(L.dInf, fd));
    this._aplicarQ(sup, Rsup); this._aplicarQ(inf, Rinf);
    sup.pos.set(0, 0, 0); inf.pos.set(0, 0, 0);
  }
  _aplicarQ(n, R) { n.quat.copy(R); if (n.qb) n.quat.premultiply(n.qbi).multiply(n.qb); }
  // põe o osso `n` (de repouso: segmento vertical de comprimento L0 a partir do pivô, para baixo) de A até B
  segmento(n, A, B, L0) {
    _v1.set(B.x - A.x, B.y - A.y, B.z - A.z);
    const L = _v1.length() || 1e-4;
    n.pos.set(A.x - n.pivo.x, A.y - n.pivo.y, A.z - n.pivo.z);
    n.quat.setFromUnitVectors(_v2.set(0, -1, 0), _v1.normalize());
    n.esc.set(1, L / L0, 1);
  }
}
const girar = (n, x, y, z) => { n.quat.setFromEuler(_ee.set(x, y, z)); };
const esconder = (n, on) => { n.esc.setScalar(on ? 0 : 1); };

// ─── menina (anônima, sorrindo, roupa lisa) com esqueleto de ossos ───
const PELES = [0xf5cfa0, 0xe8b88a, 0xc98a5a, 0x9a6038, 0x6e4228];
const CABELOS = [0x2b1d14, 0x4a2f1c, 0x7a4a24, 0x111111, 0xb5651d];
// proporções (em unidades de altura 1,81 antes de `esc`): quadril 0,85; joelho 0,465; tornozelo 0,085; ombro 1,31; cabeça 1,6
function criarMenina(rig, o = {}) {
  const {
    pos = [0, 0, 0], giro = 0, esc = 0.9, pele = PELES[0], cabelo = CABELOS[0], top = 0xb48cf2, short = 0xff8fc0, perna = 'pele',
    calca = 0x4a8fa8, bota = null, tenis = 0xf4f2fb, meia = 0xffffff, faixa = 0xff8fc0, penteado = 'coque', capacete = null,
    protecao = null, simples = false, sentada = false, pai = null, mangas = true
  } = o;
  const ref = referencial(pos, giro, esc);
  const { W, pc, sg, qy } = ref;
  // raiz (quadril)
  const pRaiz = [pc(GEO.bola, perna === 'calca' ? calca : short, [0, 0.86, 0], [0.175, 0.105, 0.125])];
  const raiz = rig.no({ pai, pivo: W(0, 0.85, 0), qb: qy, pecas: pRaiz });
  // tronco
  const pTorso = [
    pc(GEO.esfera, top, [0, 1.1, 0], [0.185, 0.27, 0.12]),
    pc(GEO.cil6, pele, [0, 1.4, 0], [0.05, 0.1, 0.05])
  ];
  for (const s of [1, -1]) pTorso.push(pc(GEO.bola, top, [s * 0.215, 1.3, 0], [0.082, 0.082, 0.082]));
  const torso = rig.no({ pai: raiz, pivo: W(0, 0.92, 0), qb: qy, pecas: pTorso });
  // cabeça
  const pCab = [
    pc(GEO.esfera, pele, [0, 1.6, 0], [0.19, 0.205, 0.185]),
    pc(GEO.mini, 0x1d1a24, [-0.068, 1.615, -0.172], [0.03, 0.04, 0.022]), pc(GEO.mini, 0x1d1a24, [0.068, 1.615, -0.172], [0.03, 0.04, 0.022]),
    pc(GEO.sorriso, 0x8a2f3a, [0, 1.548, -0.18], [0.08, 0.08, 0.08], [0, 0, Math.PI])
  ];
  if (!simples) {
    pCab.push(
      pc(GEO.mini, 0xffffff, [-0.06, 1.63, -0.19], [0.012, 0.013, 0.01]), pc(GEO.mini, 0xffffff, [0.076, 1.63, -0.19], [0.012, 0.013, 0.01]),
      pc(GEO.mini, 0xff9aab, [-0.115, 1.563, -0.15], [0.04, 0.026, 0.012]), pc(GEO.mini, 0xff9aab, [0.115, 1.563, -0.15], [0.04, 0.026, 0.012]),
      pc(GEO.mini, pele, [-0.188, 1.6, 0], [0.03, 0.045, 0.03]), pc(GEO.mini, pele, [0.188, 1.6, 0], [0.03, 0.045, 0.03])
    );
    if (!capacete) pCab.push(pc(GEO.caixa, cabelo, [-0.068, 1.68, -0.168], [0.06, 0.013, 0.01], [0, 0, 0.12]), pc(GEO.caixa, cabelo, [0.068, 1.68, -0.168], [0.06, 0.013, 0.01], [0, 0, -0.12]));
  }
  if (capacete) {
    pCab.push(
      pc(GEO.semi, capacete, [0, 1.665, 0.012], [0.225, 0.215, 0.225]),
      pc(GEO.caixa, 0xffffff, [0, 1.862, 0.01], [0.05, 0.02, 0.34]),
      pc(GEO.caixa, capacete, [0, 1.668, -0.218], [0.3, 0.025, 0.08], [0.2, 0, 0]),
      sg(0xb48cf2, [-0.17, 1.64, -0.02], [-0.1, 1.5, -0.14], 0.012), sg(0xb48cf2, [0.17, 1.64, -0.02], [0.1, 1.5, -0.14], 0.012)
    );
  } else {
    pCab.push(pc(GEO.esfera, cabelo, [0, 1.64, 0.05], [0.2, 0.2, 0.19]), pc(GEO.esfera, cabelo, [0, 1.745, -0.1], [0.165, 0.065, 0.09], [0.35, 0, 0]));
    if (penteado === 'coque') pCab.push(pc(GEO.esfera, cabelo, [0, 1.87, 0.06], [0.095, 0.085, 0.095]), pc(GEO.anel, faixa, [0, 1.8, 0.06], [0.1, 0.1, 0.1], [Math.PI / 2 - 0.4, 0, 0]));
    if (penteado === 'curto') pCab.push(pc(GEO.esfera, cabelo, [0, 1.56, 0.07], [0.215, 0.21, 0.19]));
    if (penteado === 'rabo') pCab.push(pc(GEO.anel, faixa, [0, 1.74, 0.13], [0.07, 0.07, 0.07], [0.9, 0, 0]));
  }
  const cab = rig.no({ pai: torso, pivo: W(0, 1.4, 0), qb: qy, pecas: pCab });
  let rabo = null;
  if (penteado === 'rabo') {
    rabo = rig.no({
      pai: cab, pivo: W(0, 1.73, 0.14), qb: qy,
      pecas: [sg(cabelo, [0, 1.73, 0.14], [0, 1.6, 0.31], 0.065), sg(cabelo, [0, 1.6, 0.31], [0, 1.4, 0.36], 0.055), pc(GEO.bola, cabelo, [0, 1.35, 0.37], [0.05, 0.07, 0.05])]
    });
  }
  const c = { raiz, torso, cab, rabo, esc, ref, qy, W, limb: {} };
  // braços
  for (const s of [1, -1]) {
    const S = [s * 0.215, 1.31, 0], E = [s * 0.235, 1.03, 0], T = [s * 0.25, 0.74, 0];
    const pSup = [sg(mangas ? top : pele, S, [s * 0.226, 1.18, 0], 0.062), sg(pele, [s * 0.226, 1.19, 0], E, 0.053)];
    const pInf = [
      sg(pele, E, [s * 0.246, 0.79, 0], 0.047), pc(GEO.bola, pele, T, [0.06, 0.06, 0.06]),
      pc(GEO.mini, pele, [s * 0.245, 0.68, -0.035], [0.022, 0.05, 0.022])
    ];
    if (protecao) pInf.push(pc(GEO.bola, protecao, [s * 0.24, 1.02, -0.025], [0.075, 0.075, 0.065]));
    const sup = rig.no({ pai: torso, pivo: W(...S), qb: qy, pecas: pSup });
    const inf = rig.no({ pai: sup, pivo: W(...E), qb: qy, pecas: pInf });
    const Sw = new THREE.Vector3(...W(...S)), Ew = new THREE.Vector3(...W(...E)), Tw = new THREE.Vector3(...W(...T));
    c.limb[s === 1 ? 'bD' : 'bE'] = { sup, inf, S: Sw, a: Sw.distanceTo(Ew), b: Ew.distanceTo(Tw), dSup: Ew.clone().sub(Sw).normalize(), dInf: Tw.clone().sub(Ew).normalize() };
  }
  // pernas
  for (const s of [1, -1]) {
    const H = [s * 0.095, 0.85, 0], K = [s * 0.095, 0.465, 0], A = [s * 0.095, 0.085, 0];
    const longa = perna === 'calca';
    const pCoxa = [sg(longa ? calca : short, H, [s * 0.095, longa ? 0.47 : 0.64, 0], 0.09)];
    if (!longa) pCoxa.push(sg(pele, [s * 0.095, 0.65, 0], K, 0.078));
    const pCanela = [sg(longa ? calca : pele, K, [s * 0.095, 0.2, 0], 0.066)];
    if (bota) pCanela.push(sg(bota, [s * 0.095, 0.3, 0], [s * 0.095, 0.05, 0], 0.08), pc(GEO.caixa, bota, [s * 0.095, 0.035, -0.045], [0.14, 0.07, 0.3]), pc(GEO.bola, bota, [s * 0.095, 0.06, -0.18], [0.07, 0.055, 0.07]));
    else {
      if (!longa) pCanela.push(sg(meia, [s * 0.095, 0.22, 0], [s * 0.095, 0.1, 0], 0.07));
      else pCanela.push(sg(meia, [s * 0.095, 0.2, 0], [s * 0.095, 0.1, 0], 0.07));
      pCanela.push(
        pc(GEO.caixa, tenis, [s * 0.095, 0.058, -0.05], [0.13, 0.085, 0.29]), pc(GEO.bola, tenis, [s * 0.095, 0.058, -0.185], [0.066, 0.05, 0.07]),
        pc(GEO.caixa, 0xffffff, [s * 0.095, 0.014, -0.055], [0.135, 0.03, 0.31])
      );
    }
    if (protecao) pCanela.push(pc(GEO.bola, protecao, [s * 0.095, 0.47, -0.06], [0.09, 0.095, 0.07]));
    const sup = rig.no({ pai: raiz, pivo: W(...H), qb: qy, pecas: pCoxa });
    const inf = rig.no({ pai: sup, pivo: W(...K), qb: qy, pecas: pCanela });
    const Hw = new THREE.Vector3(...W(...H)), Kw = new THREE.Vector3(...W(...K)), Aw = new THREE.Vector3(...W(...A));
    c.limb[s === 1 ? 'pD' : 'pE'] = { sup, inf, S: Hw, a: Hw.distanceTo(Kw), b: Kw.distanceTo(Aw), dSup: Kw.clone().sub(Hw).normalize(), dInf: Aw.clone().sub(Kw).normalize() };
  }
  // polos (direção do cotovelo e do joelho) em coordenadas de mundo
  const polo = (x, y, z) => new THREE.Vector3(x, y, z).applyQuaternion(qy);
  c.polo = { bD: polo(0.7, -0.5, 0.6), bE: polo(-0.7, -0.5, 0.6), pD: polo(0.15, 0, -1), pE: polo(-0.15, 0, -1) };
  c.mao = (lado, v) => rig.ik(c.limb[lado], v, c.polo[lado]);
  // ponto do alvo no referencial da menina (y de pé), já com o deslocamento atual do quadril
  c.alvo = (x, y, z, out = new THREE.Vector3()) => {
    const w = W(x, y, z);
    out.set(w[0], w[1], w[2]);
    return out.add(_v1.copy(raiz.pos).applyQuaternion(qy));
  };
  // desloca o quadril por (wx, wy, wz) em coordenadas de mundo (relativo à origem da menina)
  c.mover = (wx, wy, wz) => { raiz.pos.set(wx, wy, wz).applyQuaternion(_q1.copy(qy).invert()); };
  // agachar: a ≈ ângulo da coxa (0 = em pé); mantém os pés no chão
  c.agachar = (a, lean = 0.5) => {
    girar(c.limb.pD.sup, a, 0, 0.06); girar(c.limb.pE.sup, a, 0, -0.06);
    girar(c.limb.pD.inf, -2 * a, 0, 0); girar(c.limb.pE.inf, -2 * a, 0, 0);
    girar(torso, -a * lean, 0, 0);
    return -0.77 * (1 - Math.cos(a)) * esc; // quanto o quadril desce (em m)
  };
  c.sentarPose = () => {
    girar(c.limb.pD.sup, Math.PI / 2, 0, 0.1); girar(c.limb.pE.sup, Math.PI / 2, 0, -0.1);
    girar(c.limb.pD.inf, -Math.PI / 2, 0, 0); girar(c.limb.pE.inf, -Math.PI / 2, 0, 0);
    raiz.pos.set(0, (0.465 - 0.85) * esc, 0);
  };
  if (sentada) c.sentarPose();
  return c;
}
// assento: altura do tampo de um banco/toco para a menina sentada de pés no chão
const alturaAssento = (esc) => 0.377 * esc;

// ─── capim, flores e junco ───
function tufo(pecas, rnd, x, z, h, cores, n = 4) {
  for (let i = 0; i < n; i++) {
    const a = rnd() * Math.PI * 2, d = rnd() * 0.12 * h;
    const hh = h * (0.7 + rnd() * 0.5);
    const tx = (rnd() - 0.5) * 0.5, tz = (rnd() - 0.5) * 0.5;
    const base = [x + Math.cos(a) * d, 0, z + Math.sin(a) * d];
    pecas.push(entre(cores[i % cores.length], base, [base[0] + tx * hh * 0.5, hh, base[2] + tz * hh * 0.5], 0.035 * h + 0.012, GEO.cone5));
  }
}
function flor(pecas, x, z, h, cor, centro = 0xffe36b) {
  pecas.push(entre(0x4f9a3f, [x, 0, z], [x, h, z], 0.014, GEO.cone5), esf(cor, x, h, z, 0.065, 0.04, 0.065, undefined, GEO.bola), esf(centro, x, h + 0.03, z, 0.028, 0.022, 0.028, undefined, GEO.mini));
}
function junco(pecas, rnd, x, z, h) {
  const verdes = [0x5d9e46, 0x6fb04f, 0x4b8c3d];
  for (let i = 0; i < 5; i++) {
    const hh = h * (0.7 + rnd() * 0.5), tx = (rnd() - 0.5) * 0.5, tz = (rnd() - 0.5) * 0.3;
    const b = [x + (rnd() - 0.5) * 0.35, 0, z + (rnd() - 0.5) * 0.35];
    pecas.push(entre(verdes[i % 3], b, [b[0] + tx, hh, b[2] + tz], 0.028, GEO.cone5));
    if (i === 1) pecas.push(entre(0x7a4a28, [b[0] + tx * 0.9, hh * 0.72, b[2] + tz * 0.9], [b[0] + tx * 0.98, hh * 0.9, b[2] + tz * 0.98], 0.045, GEO.cil6)); // taboa
  }
}

// ═══════════════════════════════════════════════════════════════════════════════════════════════════════════════
// 1) CAPIVARAS DO LAGO
// ═══════════════════════════════════════════════════════════════════════════════════════════════════════════════
const PELO = 0xb0703a, PELO_ESC = 0x6a4330;
// pedalinho liso de cor sólida lilás (sem cisne), linha d'água em y = 0
function pecasPedalinho(x, z, giro, esc) {
  const r = referencial([x, 0, z], giro, esc), { pc, sg } = r;
  const L1 = 0xb48cf2, L2 = 0x8f66d8, B = 0xf6f1ff;
  const p = [
    pc(GEO.esfera, L1, [0, 0.13, 0.36], [1.0, 0.2, 0.2]), pc(GEO.esfera, L1, [0, 0.13, -0.36], [1.0, 0.2, 0.2]),
    pc(GEO.caixa, L2, [0, 0.3, 0], [1.3, 0.06, 1.05]), pc(GEO.caixa, B, [-0.35, 0.46, 0], [0.34, 0.07, 0.8]), pc(GEO.caixa, B, [0.25, 0.46, 0], [0.34, 0.07, 0.8]),
    pc(GEO.caixa, L2, [0.62, 0.38, 0], [0.1, 0.14, 0.95])
  ];
  for (const [dx, dz] of [[-0.55, 0.5], [-0.55, -0.5], [0.5, 0.5], [0.5, -0.5]]) p.push(sg(L2, [dx, 0.33, dz], [dx, 0.95, dz], 0.03));
  p.push(pc(GEO.caixa, L1, [0, 0.97, 0], [1.5, 0.06, 1.3]), pc(GEO.caixa, B, [0, 1.005, 0], [1.2, 0.02, 0.2]),
    sg(L2, [0, 1.0, 0], [0, 1.4, 0], 0.018), pc(GEO.cone5, 0xff8fc0, [0, 1.3, -0.1], [0.1, 0.2, 0.02], [0, 0, 1.57]));
  return p;
}
// pássaro pequeno (corpo, cabeça escura com sobrancelha branca, bico, olho, asas e cauda); olha para −z
function ave(rig, pos, esc) {
  const r = referencial(pos, 0, esc), { pc, sg } = r;
  const corpo = rig.no({
    pivo: r.W(0, 0.0, 0),
    pecas: [
      pc(GEO.esfera, 0xf5d33f, [0, 0.11, 0], [0.095, 0.085, 0.11]), pc(GEO.esfera, 0x7a5a3a, [0, 0.14, 0.03], [0.09, 0.07, 0.1]),
      pc(GEO.esfera, 0x3a2f2a, [0, 0.215, -0.06], [0.07, 0.065, 0.065]), pc(GEO.caixa, 0xffffff, [0, 0.245, -0.098], [0.12, 0.016, 0.02]),
      pc(GEO.cone5, 0x2a2420, [0, 0.2, -0.15], [0.024, 0.055, 0.024], [-Math.PI / 2, 0, 0]),
      pc(GEO.mini, 0x111111, [-0.042, 0.218, -0.112], [0.015, 0.017, 0.012]), pc(GEO.mini, 0x111111, [0.042, 0.218, -0.112], [0.015, 0.017, 0.012]),
      pc(GEO.mini, 0xffffff, [-0.046, 0.224, -0.121], [0.005, 0.006, 0.004]), pc(GEO.mini, 0xffffff, [0.038, 0.224, -0.121], [0.005, 0.006, 0.004]),
      pc(GEO.caixa, 0x5a3f28, [0, 0.1, 0.17], [0.05, 0.016, 0.12], [0.3, 0, 0]),
      sg(0xe58a2a, [-0.03, 0.04, -0.01], [-0.03, 0, -0.02], 0.008), sg(0xe58a2a, [0.03, 0.04, -0.01], [0.03, 0, -0.02], 0.008)
    ]
  });
  const asas = [];
  for (const s of [1, -1]) {
    const pivo = r.W(s * 0.085, 0.15, 0.0);
    asas.push(rig.no({ pai: corpo, pivo, pecas: [pc(GEO.esfera, 0x8a6a46, [s * 0.1, 0.14, 0.07], [0.022, 0.05, 0.1], [0, 0, s * 0.1]), pc(GEO.esfera, 0x6a4c30, [s * 0.1, 0.13, 0.15], [0.02, 0.035, 0.07])] }));
  }
  return { corpo, asaD: asas[0], asaE: asas[1], base: r };
}

export function criarCapivaras() {
  const lixo = coletor();
  const rnd = aleat(7);
  const grupo = new THREE.Group();
  const LAGO = { x: 3.0, z: 10.2, rx: 5.7, rz: 3.9 };
  const ruido = (a) => 1 + 0.1 * Math.sin(a * 3 + 1) + 0.07 * Math.sin(a * 5 + 2) + 0.04 * Math.sin(a * 9);
  const raio = (k, dx = 0) => (a) => [LAGO.rx * k * ruido(a), LAGO.rz * k * ruido(a)];
  const dentro = (x, z, k = 1) => { const a = Math.atan2((z - LAGO.z) / LAGO.rz, (x - LAGO.x) / LAGO.rx); const [rx, rz] = raio(k)(a); return ((x - LAGO.x) / rx) ** 2 + ((z - LAGO.z) / rz) ** 2 < 1; };
  // ── piso: margem de barro, água (opaca, azul-esverdeada), brilhos
  const piso = [
    pecaGeo(lixo.g(leque(LAGO.x, LAGO.z, 0.02, 40, raio(1.1))), 0x9c8560),
    pecaGeo(lixo.g(leque(LAGO.x, LAGO.z, 0.03, 40, raio(1.0))), 0x6cc7b8),
    pecaGeo(lixo.g(leque(LAGO.x + 0.3, LAGO.z + 0.2, 0.035, 36, raio(0.78))), 0x4aaeaa),
    pecaGeo(lixo.g(leque(LAGO.x + 0.5, LAGO.z + 0.3, 0.04, 32, raio(0.5))), 0x3d9aa0)
  ];
  for (let i = 0; i < 9; i++) {
    const a = rnd() * Math.PI * 2, d = 0.15 + rnd() * 0.7;
    const x = LAGO.x + Math.cos(a) * LAGO.rx * d * 0.9, z = LAGO.z + Math.sin(a) * LAGO.rz * d * 0.9;
    piso.push(cx(0xa6e3d6, x, 0.05, z, 0.8 + rnd() * 0.8, 0.008, 0.07));
  }
  // ── parte parada
  const p = [];
  const verdes = [0x5fae4a, 0x79c257, 0x4a9a3e, 0x8bcf62];
  for (let i = 0; i < 64; i++) {
    const x = -9.4 + rnd() * 18.4, z = 0.8 + rnd() * 14;
    if (dentro(x, z, 1.18)) continue;
    tufo(p, rnd, x, z, 0.32 + rnd() * 0.34, verdes, 4);
  }
  // arbustos floridos ao fundo, à esquerda (rosa e lilás)
  for (const [x, z, r, cor] of [[-8.2, 12.4, 1.1, 0xff9ac4], [-6.3, 13.6, 0.9, 0xc59cf5], [-9.0, 9.6, 0.8, 0xffffff], [-4.2, 14.4, 1.0, 0xff9ac4]]) {
    p.push(esf(0x4f9a46, x, r * 0.55, z, r, r * 0.65, r * 0.9, undefined, GEO.bola), esf(0x62b153, x + r * 0.5, r * 0.5, z - r * 0.3, r * 0.7, r * 0.5, r * 0.6, undefined, GEO.bola));
    for (let k = 0; k < 7; k++) p.push(esf(cor, x + (rnd() - 0.5) * r * 1.5, r * (0.55 + rnd() * 0.45), z - r * 0.55 - rnd() * 0.2, 0.12, 0.1, 0.1, undefined, GEO.mini));
  }
  const cores = [0xff7fb5, 0xc59cf5, 0xffffff, 0xffb3d4];
  for (let i = 0; i < 40; i++) {
    const x = -9.2 + rnd() * 17, z = 1 + rnd() * 12.5;
    if (dentro(x, z, 1.2)) continue;
    flor(p, x, z, 0.12 + rnd() * 0.1, cores[i % 4]);
  }
  // junco e taboa na margem
  for (let i = 0; i < 18; i++) {
    const a = Math.PI * (0.95 + rnd() * 1.1) + (rnd() - 0.5) * 0.2;
    const [rx, rz] = raio(1.04)(a);
    junco(p, rnd, LAGO.x + Math.cos(a) * rx, LAGO.z + Math.sin(a) * rz, 0.9 + rnd() * 0.8);
  }
  for (let i = 0; i < 6; i++) junco(p, rnd, 0.5 + rnd() * 9, 14.4 + rnd() * 0.5, 1.0 + rnd() * 0.8);
  // pedrinhas
  for (let i = 0; i < 6; i++) {
    const a = Math.PI * (0.9 + rnd() * 0.8), [rx, rz] = raio(1.16)(a);
    p.push(esf(0x9a9aa2, LAGO.x + Math.cos(a) * rx, 0.08, LAGO.z + Math.sin(a) * rz, 0.2 + rnd() * 0.15, 0.12, 0.18 + rnd() * 0.1));
  }
  // aguapés (folhas redondas e flor lilás)
  for (const [x, z] of [[0.6, 11.0], [7.6, 9.0], [4.4, 12.2], [-0.2, 9.4]]) {
    for (let k = 0; k < 3; k++) p.push(cil(0x4f9d47, x + (rnd() - 0.5) * 0.9, 0.05, z + (rnd() - 0.5) * 0.8, 0.3 + rnd() * 0.1, 0.03, GEO.cil6));
    for (let k = 0; k < 2; k++) {
      const fx = x + (rnd() - 0.5) * 0.5, fz = z + (rnd() - 0.5) * 0.5;
      p.push(entre(0x4f9d47, [fx, 0.04, fz], [fx, 0.3, fz], 0.015, GEO.cone5), esf(0xc59cf5, fx, 0.32, fz, 0.07, 0.09, 0.07, undefined, GEO.bola));
    }
  }
  p.push(...pecasPedalinho(5.6, 11.4, -0.35, 1.45));
  // capivara deitada (parada) com o passarinho em cima; olha para a corrida
  const geoDeitada = geometriaCapivara('deitada').clone();
  const gm = new THREE.Matrix4().compose(new THREE.Vector3(4.1, 0, 4.6), new THREE.Quaternion().setFromAxisAngle(Y, 1.0), new THREE.Vector3(1.6, 1.6, 1.6));
  geoDeitada.applyMatrix4(gm);
  const fixa = malhaFixa(p, [geoDeitada], lixo);
  grupo.add(malhaPiso(piso, lixo), fixa);
  // ── parte articulada
  const rig = new Rig(matCores);
  // adulta pastando: corpo, cabeça (pivô no pescoço), mandíbula e orelhas
  const ADU = { pos: [-0.9, 0, 3.7], giro: 0.28, esc: 1.7 };
  const ra = referencial(ADU.pos, ADU.giro, ADU.esc);
  const rotZ = (pecas, pivo, ang) => {
    const q = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), ang), e = new THREE.Euler(), qq = new THREE.Quaternion(), v = new THREE.Vector3();
    return pecas.map(([g, cor, [x, y, z], s, r = [0, 0, 0]]) => {
      v.set(x - pivo[0], y - pivo[1], z - pivo[2]).applyQuaternion(q);
      qq.setFromEuler(e.set(r[0], r[1], r[2])).premultiply(q); e.setFromQuaternion(qq);
      return [g, cor, [pivo[0] + v.x, pivo[1] + v.y, pivo[2] + v.z], s, [e.x, e.y, e.z]];
    });
  };
  const corpoAdu = [esf(PELO, -0.04, 0.55, 0, 0.6, 0.32, 0.3), esf(PELO, -0.32, 0.58, 0, 0.34, 0.34, 0.31), esf(PELO, 0.28, 0.52, 0, 0.3, 0.3, 0.28)];
  for (const [x, z] of [[0.3, 0.14], [0.3, -0.14], [-0.34, 0.15], [-0.34, -0.15]]) corpoAdu.push(cil(PELO, x, 0.3, z, 0.075, 0.3, GEO.cil6), cil(PELO_ESC, x, 0.1, z, 0.055, 0.2, GEO.cil6));
  const PV = [0.58, 0.44, 0], BASE = -0.55;
  const mapa = (pecas) => pecas.map(([g, cor, [x, y, z], s, r = [0, 0, 0]]) => ra.pc(g, cor, [x, y, z], s, r));
  const cabLocal = (dx, dy, dz) => [dx + PV[0], dy + PV[1], dz + PV[2]];
  const pCab = [
    esf(PELO, ...cabLocal(0.04, 0.02, 0), 0.2, 0.17, 0.16), esf(PELO, ...cabLocal(0.22, -0.02, 0), 0.21, 0.15, 0.14),
    esf(PELO_ESC, ...cabLocal(0.37, -0.03, 0), 0.07, 0.1, 0.11),
    esf(0x1a1210, ...cabLocal(0.14, 0.08, 0.11), 0.03, 0.03, 0.022, undefined, GEO.bola), esf(0x1a1210, ...cabLocal(0.14, 0.08, -0.11), 0.03, 0.03, 0.022, undefined, GEO.bola),
    esf(0xffffff, ...cabLocal(0.15, 0.095, 0.125), 0.01, 0.01, 0.01, undefined, GEO.mini), esf(0xffffff, ...cabLocal(0.15, 0.095, -0.125), 0.01, 0.01, 0.01, undefined, GEO.mini),
    esf(0x2a1a14, ...cabLocal(0.42, 0.0, 0.03), 0.02, 0.02, 0.02, undefined, GEO.mini), esf(0x2a1a14, ...cabLocal(0.42, 0.0, -0.03), 0.02, 0.02, 0.02, undefined, GEO.mini),
    esf(0xff9ec8, ...cabLocal(0.0, 0.17, 0.05), 0.06, 0.03, 0.05, [0, 0, 0.2], GEO.bola), esf(0xffffff, ...cabLocal(0.0, 0.19, 0.05), 0.02, 0.02, 0.02, undefined, GEO.mini)
  ];
  const cabPivo = ra.W(...PV);
  const rotC = (l) => mapa(rotZ(l, PV, BASE));
  const cabNo = rig.no({ pivo: cabPivo, pecas: rotC(pCab) });
  const corpoNo = rig.no({ pivo: ra.W(0, 0, 0), pecas: mapa(corpoAdu) });
  cabNo.pai = corpoNo.i;
  const mandPiv = cabLocal(0.2, -0.05, 0);
  const mand = rig.no({ pai: cabNo, pivo: ra.W(...rotZ([[0, 0, mandPiv, [1, 1, 1]]], PV, BASE)[0][2]), pecas: mapa(rotZ([esf(0x8a5a40, ...cabLocal(0.3, -0.085, 0), 0.12, 0.035, 0.085)], PV, BASE)) });
  const orelhas = [1, -1].map((s) => {
    const loc = cabLocal(-0.08, 0.16, s * 0.09);
    return rig.no({ pai: cabNo, pivo: ra.W(...rotZ([[0, 0, loc, [1, 1, 1]]], PV, BASE)[0][2]), pecas: mapa(rotZ([esf(PELO_ESC, ...loc, 0.05, 0.065, 0.03, [0.3 * s, 0, 0], GEO.bola)], PV, BASE)) });
  });
  // filhotes em fila (mais claros), cada um um osso
  const filhotes = [];
  const tingir = (g) => {
    const c = g.attributes.color, alvo = new THREE.Color(0xe0b078), t = new THREE.Color();
    for (let i = 0; i < c.count; i++) { t.setRGB(c.getX(i), c.getY(i), c.getZ(i)).lerp(alvo, 0.3); c.setXYZ(i, t.r, t.g, t.b); }
    return g;
  };
  [[-3.6, 3.4, 0.62, 0.0], [-4.9, 3.2, 0.55, 1.3], [-6.0, 3.6, 0.5, 2.5]].forEach(([x, z, e, ph], i) => {
    const g = tingir(geometriaCapivara('pe').clone());
    g.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(x, 0, z), new THREE.Quaternion().setFromAxisAngle(Y, 0.2 - i * 0.08), new THREE.Vector3(e, e, e)));
    filhotes.push({ no: rig.no({ pivo: [x, 0, z], geos: [g] }), x, z, ph });
  });
  // passarinho sobre a capivara deitada (costas ≈ 0,66 m)
  const passaro = ave(rig, [4.1, 0.8, 4.6], 2.6);
  rig.construir();
  grupo.add(rig.mesh);
  const est = { cap: false, ave: false, t0: 0 };
  const animar = (dt, t, ds, tocar) => {
    if (ds < -45) { est.cap = false; est.ave = false; }
    if (!est.cap && ds >= -30 && ds < 20) { est.cap = true; tocar('capivara'); }
    if (!est.ave && ds >= -14 && ds < 12) { est.ave = true; est.t0 = t; }
    const alerta = fase(ds, -16, -6) * (1 - fase(ds, 6, 16));
    // adulta: mastiga, mexe a cabeça e as orelhas; levanta a cabeça quando o corredor passa
    const mast = 0.5 + 0.5 * Math.sin(t * 9);
    girar(cabNo, 0, 0, 0.12 * Math.sin(t * 1.5) * (1 - alerta) + 0.6 * alerta + 0.03 * Math.sin(t * 9));
    girar(mand, 0, 0, -0.26 * mast * (1 - 0.7 * alerta) - 0.05);
    orelhas.forEach((o, i) => girar(o, 0.5 * Math.max(0, Math.sin(t * 2.1 + i * 1.7)) * (0.6 + alerta), 0, 0));
    corpoNo.pos.y = 0.012 * Math.sin(t * 2.2);
    // filhotes: balançam e andam de leve
    for (const f of filhotes) {
      f.no.pos.set(0.07 * Math.sin(t * 1.2 + f.ph), 0.018 * Math.abs(Math.sin(t * 3.1 + f.ph)) + 0.12 * alerta * Math.abs(Math.sin(t * 6 + f.ph)), 0);
      girar(f.no, 0.03 * Math.sin(t * 2.6 + f.ph), 0, 0.05 * Math.sin(t * 3.1 + f.ph) + 0.02);
    }
    // passarinho: pulinho e asinhas abertas quando o corredor passa
    const tau = est.ave ? t - est.t0 : -1;
    const pulo = tau >= 0 && tau < 0.5 ? 0.3 * Math.sin((Math.PI * tau) / 0.5) : 0;
    const aberto = tau >= 0 ? fase(tau, 0, 0.12) * (1 - fase(tau, 1.5, 2.0)) : 0;
    const bate = tau >= 0 && tau < 1.6 ? Math.sin(tau * 38) * 0.5 : 0;
    passaro.corpo.pos.set(0, pulo + 0.004 * Math.sin(t * 5), 0);
    girar(passaro.corpo, 0, 0, 0.06 * Math.sin(t * 1.3));
    for (const [no, s] of [[passaro.asaD, 1], [passaro.asaE, -1]]) {
      _q1.setFromAxisAngle(Y, s * (0.15 + 1.05 * aberto));
      _q2.setFromAxisAngle(_v1.set(0, 0, 1), s * (bate * aberto + 0.0));
      no.quat.copy(_q2).multiply(_q1);
    }
    rig.atualizar();
  };
  const descartar = () => { lixo.dispor(); rig.geo.dispose(); };
  return { grupo, animar, descartar, largura: 20, profundidade: 14.8, altura: 2.5 };
}

// ═══════════════════════════════════════════════════════════════════════════════════════════════════════════════
// 2) A PESCADORA DO RIO
// ═══════════════════════════════════════════════════════════════════════════════════════════════════════════════
export function criarPescadora() {
  const lixo = coletor();
  const rnd = aleat(23);
  const grupo = new THREE.Group();
  // ── piso: o rio (faixa de água opaca) com a margem
  const bordaZ = (x) => 7.7 + 0.35 * Math.sin(x * 0.7) + 0.2 * Math.sin(x * 1.9 + 1);
  const piso = [
    pecaGeo(lixo.g(faixaZ(-10, 10, 40, (x) => bordaZ(x) - 0.3, () => 16.2, 0.02)), 0x8f7a55),
    pecaGeo(lixo.g(faixaZ(-10, 10, 40, bordaZ, () => 16.0, 0.03)), 0x5bbcb4),
    pecaGeo(lixo.g(faixaZ(-10, 10, 40, (x) => bordaZ(x) + 1.6 + 0.5 * Math.sin(x * 0.5), (x) => 15.0 + 0.4 * Math.sin(x * 0.4), 0.035)), 0x45a6a6)
  ];
  for (let i = 0; i < 16; i++) piso.push(cx(0xa6e3d6, -9 + rnd() * 18, 0.045, 9 + rnd() * 6, 0.8 + rnd() * 1.4, 0.008, 0.06));
  const p = [];
  // barranco baixo (montinhos de terra com grama por cima) entre a pescadora e o rio
  for (let x = -8.6; x <= 8.7; x += 1.45) {
    const z = bordaZ(x) - 0.55 + (rnd() - 0.5) * 0.3;
    p.push(esf(0x8f6b4a, x, 0.1, z, 1.3 + rnd() * 0.4, 0.34 + rnd() * 0.1, 0.8, undefined, GEO.bola), esf(0x78b85a, x, 0.27, z - 0.35, 1.25, 0.14, 0.62, undefined, GEO.bola));
  }
  const verdes = [0x5fae4a, 0x79c257, 0x4a9a3e, 0x8bcf62];
  for (let i = 0; i < 52; i++) {
    const x = -9.2 + rnd() * 18.4, z = 0.8 + rnd() * 6.2;
    if (Math.hypot(x + 1.2, z - 3.0) < 1.5) continue;
    tufo(p, rnd, x, z, 0.3 + rnd() * 0.32, verdes, 4);
  }
  const fl = [0xff7fb5, 0xc59cf5, 0xffffff, 0xffb3d4];
  for (let i = 0; i < 30; i++) {
    const x = -9 + rnd() * 18, z = 0.9 + rnd() * 5.8;
    if (Math.hypot(x + 1.2, z - 3.0) < 1.5) continue;
    flor(p, x, z, 0.12 + rnd() * 0.1, fl[i % 4]);
  }
  for (let i = 0; i < 12; i++) junco(p, rnd, -9.0 + rnd() * 18, bordaZ(0) - 1.4 + rnd() * 1.5, 0.8 + rnd() * 0.8);
  for (let i = 0; i < 12; i++) junco(p, rnd, -9.2 + rnd() * 18.4, 15.6 + rnd() * 0.6, 1.1 + rnd() * 0.9);
  for (let i = 0; i < 8; i++) { const sy = 0.6 + rnd() * 0.4; p.push(esf(i % 2 ? 0x4f9a46 : 0x62b153, -8.4 + i * 2.35 + rnd() * 0.6, sy * 0.75, 16.6 + rnd() * 0.3, 1.2 + rnd() * 0.5, sy, 0.9, undefined, GEO.bola)); }
  for (const [x, z] of [[-6, 11], [5.5, 10.4], [-2.4, 13]]) {
    for (let k = 0; k < 4; k++) p.push(esf(0x4f9d47, x + (rnd() - 0.5) * 0.9, 0.05, z + (rnd() - 0.5) * 0.8, 0.28 + rnd() * 0.12, 0.025, 0.26 + rnd() * 0.1));
    p.push(cil(0x4f9d47, x, 0.15, z, 0.012, 0.22, GEO.cil6), esf(0xc59cf5, x, 0.3, z, 0.07, 0.09, 0.07));
  }
  // toco, balde e caixa de isca
  const TX = -1.3, TZ = 3.0, ESC = 0.95;
  const tampo = alturaAssento(ESC);
  p.push(cil(0x7a5a3a, TX, tampo / 2, TZ, 0.3, tampo, GEO.cil16), cil(0xd9b98b, TX, tampo + 0.005, TZ, 0.27, 0.012, GEO.cil16), cil(0xb9946a, TX, tampo + 0.012, TZ, 0.15, 0.008, GEO.cil16),
    esf(0x5ea85a, TX + 0.2, tampo - 0.05, TZ - 0.25, 0.12, 0.04, 0.1));
  for (let k = 0; k < 4; k++) { const a = k * 1.6 + 0.4; p.push(entre(0x7a5a3a, [TX + Math.cos(a) * 0.25, 0.12, TZ + Math.sin(a) * 0.25], [TX + Math.cos(a) * 0.42, 0.02, TZ + Math.sin(a) * 0.42], 0.06, GEO.cone5)); }
  const BX = TX - 1.2, BZ = TZ + 0.1;
  p.push(cil(0x4aa6a0, BX, 0.17, BZ, 0.19, 0.34, GEO.cil16), cil(0xf4f1ff, BX, 0.345, BZ, 0.2, 0.03, GEO.cil16), cil(0x2f6f8a, BX, 0.33, BZ, 0.17, 0.02, GEO.cil16));
  for (let k = 0; k < 14; k++) { const a = Math.PI * k / 13; p.push(esf(0xf4f1ff, BX + Math.cos(a) * 0.2, 0.34 + Math.sin(a) * 0.2, BZ, 0.014, 0.014, 0.014, undefined, GEO.mini)); }
  // peixinhos espiando do balde
  p.push(esf(0xc59cf5, BX - 0.04, 0.37, BZ - 0.02, 0.1, 0.045, 0.045, [0, 0, 0.5]), cx(0xff8fc0, BX - 0.15, 0.42, BZ - 0.02, 0.08, 0.1, 0.012, [0, 0, 0.5]), esf(0xb48cf2, BX + 0.06, 0.38, BZ + 0.06, 0.09, 0.04, 0.04, [0, 0, -0.4]));
  const CX = TX + 1.0, CZ = TZ - 0.9;
  p.push(cx(0xff8fc0, CX, 0.11, CZ, 0.42, 0.22, 0.26), cx(0xf4f1ff, CX, 0.235, CZ, 0.44, 0.04, 0.28), cx(0xb48cf2, CX, 0.27, CZ, 0.16, 0.04, 0.05), cx(0xf4f1ff, CX, 0.12, CZ - 0.135, 0.09, 0.07, 0.01),
    cil(0xb48cf2, CX + 0.3, 0.08, CZ - 0.1, 0.05, 0.16, GEO.cil8), cil(0xf4f1ff, CX + 0.3, 0.17, CZ - 0.1, 0.055, 0.025, GEO.cil8));
  const fixa = malhaFixa(p, [], lixo);
  grupo.add(malhaPiso(piso, lixo), fixa);
  // ── pescadora e vara
  const rig = new Rig(matCores);
  const c = criarMenina(rig, {
    pos: [TX, tampo - 0.377 * ESC, TZ], giro: 0.1, esc: ESC, pele: PELES[2], cabelo: CABELOS[1], top: 0xb48cf2, perna: 'calca', calca: 0x4a8fa8, bota: 0xff8fc0, penteado: 'rabo', faixa: 0xffffff, sentada: true
  });
  const d = new THREE.Vector3(0.3, 0.55, 0.78).normalize();
  const H = new THREE.Vector3(...c.W(0.3, 0.72 + (0.465 - 0.85), -0.42)); // mão direita segurando o cabo
  H.y += 0.0;
  const nEixo = d.clone().cross(Y).normalize();
  const nVara = [], P0 = [H.clone()];
  const comps = [0.45, 0.85, 0.85, 0.85, 0.85, 0.85];
  for (const L of comps) P0.push(P0[P0.length - 1].clone().addScaledVector(d, L));
  const raios = [0.034, 0.026, 0.021, 0.017, 0.014, 0.011];
  const bambu = [0xd9b45f, 0xcfae5a, 0xd9b45f, 0xcfae5a, 0xd9b45f];
  for (let k = 0; k < 6; k++) {
    const a = P0[k].toArray(), b = P0[k + 1].toArray();
    const pecas = [entre(k === 0 ? 0x8a5a3a : bambu[k - 1], a, b, raios[k], GEO.cil6)];
    if (k === 0) pecas.push(entre(0xff8fc0, [a[0] + d.x * 0.1, a[1] + d.y * 0.1, a[2] + d.z * 0.1], [a[0] + d.x * 0.2, a[1] + d.y * 0.2, a[2] + d.z * 0.2], 0.04, GEO.cil8), esf(0xf4f1ff, a[0] - d.x * 0.02, a[1] - 0.06, a[2] - 0.02, 0.05, 0.04, 0.05));
    if (k > 0) pecas.push(esf(0x8a6a30, ...a, raios[k] * 1.5, raios[k] * 1.5, raios[k] * 1.5, undefined, GEO.mini));
    nVara.push(rig.no({ pai: k ? nVara[k - 1] : null, pivo: a, pecas }));
  }
  const TIP0 = P0[6];
  const W0 = new THREE.Vector3(TIP0.x + 0.3, 0.05, 9.2);
  const L0 = TIP0.distanceTo(W0);
  const linha = rig.no({ pivo: TIP0.toArray(), pecas: [entre(0xffffff, TIP0.toArray(), [TIP0.x, TIP0.y - L0, TIP0.z], 0.012, GEO.cil6)] });
  const boia = rig.no({ pivo: W0.toArray(), pecas: [esf(0xf4f1ff, W0.x, W0.y + 0.0, W0.z, 0.085, 0.085, 0.085), esf(0xff6fae, W0.x, W0.y + 0.07, W0.z, 0.07, 0.06, 0.07), cil(0xff6fae, W0.x, W0.y + 0.2, W0.z, 0.015, 0.2, GEO.cil6)] });
  const aneis = [0, 1].map(() => rig.no({ pivo: W0.toArray(), pecas: [[GEO.anel, 0xe6fbf6, [W0.x, 0.06, W0.z], [0.5, 1, 0.5], [Math.PI / 2, 0, 0]]] }));
  // peixe lilás com laço de presente; cabeça para +x, pivô no centro
  const FC = [W0.x, 0.05, W0.z];
  const fp = (cor, x, y, z, sx, sy, sz, r, g = GEO.esfera) => [g, cor, [FC[0] + x, FC[1] + y, FC[2] + z], [sx, sy, sz], r];
  const peixe = rig.no({
    pivo: FC,
    pecas: [
      fp(0xb48cf2, 0, 0, 0, 0.3, 0.15, 0.075), fp(0xefe2ff, 0.02, -0.06, -0.02, 0.24, 0.08, 0.06),
      fp(0xff8fc0, -0.02, 0.15, 0, 0.12, 0.09, 0.025, [0, 0, 0.3], GEO.bola),
      fp(0xffffff, 0.22, 0.04, -0.07, 0.04, 0.045, 0.02, undefined, GEO.mini), fp(0x1d1a24, 0.225, 0.04, -0.085, 0.022, 0.026, 0.012, undefined, GEO.mini),
      [GEO.sorriso, 0x8a2f3a, [FC[0] + 0.3, FC[1] - 0.01, FC[2] - 0.045], [0.03, 0.03, 0.03], [0, 0, Math.PI + 0.4]],
      // laço: faixa em volta do corpo, nó e duas alças
      [GEO.cil16, 0xff6fae, [FC[0] + 0.0, FC[1], FC[2]], [0.16, 0.05, 0.082], [0, 0, Math.PI / 2]],
      fp(0xff6fae, 0, 0, -0.085, 0.035, 0.035, 0.03, undefined, GEO.bola),
      fp(0xff6fae, -0.07, 0.05, -0.095, 0.075, 0.04, 0.02, [0, 0, 0.5], GEO.bola), fp(0xff6fae, 0.07, 0.05, -0.095, 0.075, 0.04, 0.02, [0, 0, -0.5], GEO.bola),
      fp(0xff4f9a, -0.03, -0.07, -0.1, 0.02, 0.07, 0.012, [0, 0, 0.3], GEO.bola), fp(0xff4f9a, 0.03, -0.07, -0.1, 0.02, 0.07, 0.012, [0, 0, -0.3], GEO.bola)
    ]
  });
  const cauda = rig.no({ pai: peixe, pivo: [FC[0] - 0.28, FC[1], FC[2]], pecas: [fp(0xff8fc0, -0.4, 0, 0, 0.14, 0.14, 0.022, [0, 0, Math.PI / 4], GEO.cone5), fp(0xff8fc0, -0.4, 0, 0, 0.12, 0.12, 0.02, [0, 0, -Math.PI / 4], GEO.cone5)] });
  esconder(peixe, true);
  const gotas = [];
  for (let k = 0; k < 7; k++) gotas.push({ no: rig.no({ pivo: W0.toArray(), pecas: [esf(0xe6fbf6, W0.x, 0.05, W0.z, 0.045, 0.06, 0.045, undefined, GEO.bola)] }), a: (k / 7) * Math.PI * 2, v: 1.6 + (k % 3) * 0.5 });
  gotas.forEach((g) => esconder(g.no, true)); aneis.forEach((a) => esconder(a, true));
  rig.construir();
  grupo.add(rig.mesh);
  const gripRest = H.clone();
  const est = { on: false, fez: false, t0: 0, sp1: false, sp2: false, tSplash: -9 };
  const tip = new THREE.Vector3(), pb = new THREE.Vector3(), pf = new THREE.Vector3(), boiaP = new THREE.Vector3(), mouth = new THREE.Vector3();
  const alvoD = new THREE.Vector3(), alvoE = new THREE.Vector3(), hangV = new THREE.Vector3(), swingV = new THREE.Vector3();
  const animar = (dt, t, ds, tocar) => {
    if (ds < -40) { est.on = false; est.fez = false; est.sp1 = est.sp2 = false; esconder(peixe, true); }
    if (!est.fez && ds >= -15 && ds <= 5) { est.fez = true; est.on = true; est.t0 = t; est.sp1 = est.sp2 = false; tocar('puxao'); }
    const tau = est.on ? t - est.t0 : -1;
    if (est.on && tau > 4.6) est.on = false;
    // vara
    const mordida = est.on ? fase(tau, 0, 0.3) * (1 - fase(tau, 0.3, 0.5)) : 0;
    const subir = est.on ? fase(tau, 0.35, 0.65) * (1 - fase(tau, 3.0, 3.9)) : 0;
    const curva = 0.04 + (est.on ? 0.17 * fase(tau, 0.3, 0.7) * (1 - 0.35 * fase(tau, 0.9, 3.0)) * (1 - fase(tau, 3.3, 4.2)) : 0) + 0.02 * mordida + 0.006 * Math.sin(t * 1.3);
    nVara[0].pos.set(0, 0.1 * subir, 0);
    nVara[0].quat.setFromAxisAngle(nEixo, 0.58 * subir - 0.12 * mordida + 0.012 * Math.sin(t * 0.9));
    for (let k = 1; k < 6; k++) nVara[k].quat.setFromAxisAngle(nEixo, -curva);
    // ela: respira, olha, balança o rabo e acena com a mão esquerda
    const aceno = fase(ds, -26, -12) * (1 - fase(ds, 6, 16));
    const riso = est.on ? pulso(tau, 0.4, 0.7, 3.2, 3.9) : 0;
    c.raiz.pos.y = (0.465 - 0.85) * ESC + 0.006 * Math.sin(t * 1.8);
    girar(c.torso, 0.02 * Math.sin(t * 1.8) - 0.1 * riso, 0, 0.03 * Math.sin(t * 0.7));
    girar(c.cab, -0.08 * riso + 0.03 * Math.sin(t * 1.1), 0.1 * Math.sin(t * 0.8), 0.05 * riso * Math.sin(t * 9) + 0.04 * Math.sin(t * 0.6));
    if (c.rabo) girar(c.rabo, 0.1 * Math.sin(t * 2.3), 0, 0.18 * Math.sin(t * 1.9) + 0.25 * riso * Math.sin(t * 8));
    rig.calcular();
    rig.ponto(nVara[0], gripRest, alvoD);
    c.mao('bD', alvoD);
    const w = Math.sin(t * 7) * 0.08;
    const lev = Math.max(aceno, riso * 0.9);
    c.alvo(lerp(-0.28, -0.42 + w, lev), lerp(0.78, 2.0, lev), lerp(-0.5, -0.12, lev), alvoE);
    c.mao('bE', alvoE);
    rig.calcular();
    // linha, boia, peixe
    rig.ponto(nVara[5], TIP0, tip);
    let fx = 0;
    boiaP.set(W0.x, W0.y + 0.012 * Math.sin(t * 2.4) - 0.07 * mordida, W0.z);
    let mostra = false;
    if (est.on && tau >= 0.4 && tau < 3.9) {
      mostra = true;
      const W1 = W0;
      const hang = hangV.set(tip.x + 0.1, Math.max(tip.y - 2.7, 1.2), tip.z + 0.25);
      const sw = 0.5 * Math.exp(-0.7 * Math.max(0, tau - 0.95)) * Math.cos(5.4 * Math.max(0, tau - 0.95));
      const swing = swingV.set(hang.x + Math.sin(sw) * 1.1 * 0 + 1.2 * Math.sin(sw), hang.y - 0.15 * (1 - Math.cos(sw)), hang.z);
      if (tau < 0.95) {
        const s = fase(tau, 0.4, 0.95);
        pf.set(lerp(W1.x, hang.x, s), lerp(W1.y, hang.y, s) + 1.4 * Math.sin(Math.PI * s), lerp(W1.z, hang.z, s));
        fx = lerp(-0.4, 1.3, s);
      } else if (tau < 3.05) { pf.copy(swing); fx = Math.PI / 2 - sw * 1.1; }
      else {
        const s = fase(tau, 3.05, 3.9);
        pf.set(lerp(swing.x, W1.x, s), lerp(swing.y, W1.y + 0.2, s) + 0.8 * Math.sin(Math.PI * s), lerp(swing.z, W1.z, s));
        fx = lerp(Math.PI / 2 - sw * 1.1, Math.PI * 0.9, s);
      }
      if (tau >= 0.4 && !est.sp1) { est.sp1 = true; tocar('splash'); est.tSplash = t; }
      if (tau >= 3.85 && !est.sp2) { est.sp2 = true; tocar('splash'); est.tSplash = t; }
      const flop = 0.35 * Math.sin(tau * 16) * (tau < 3.0 ? 1 : 0.5);
      peixe.pos.set(pf.x - FC[0], pf.y - FC[1], pf.z - FC[2]);
      girar(peixe, 0, 0, fx + flop * 0.3);
      esconder(peixe, false);
      girar(cauda, 0, 0, flop);
      mouth.set(pf.x + Math.cos(fx + flop * 0.3) * 0.36, pf.y + Math.sin(fx + flop * 0.3) * 0.36, pf.z);
      if (tau < 3.8) boiaP.copy(mouth).lerp(tip, 0.18);
    } else { esconder(peixe, true); mouth.copy(boiaP); }
    rig.segmento(linha, tip, mostra && tau < 3.8 ? mouth : boiaP, L0);
    boia.pos.set(boiaP.x - W0.x, boiaP.y - W0.y, boiaP.z - W0.z);
    // anéis na água e gotas do splash
    const ts = t - est.tSplash;
    aneis.forEach((a, i) => {
      const k = (ts - i * 0.35) / 1.2;
      const idle = ((t * 0.5 + i * 0.5) % 1.5) / 1.5;
      if (k >= 0 && k < 1) { a.esc.set(0.4 + 2.4 * k, 1, 0.4 + 2.4 * k); a.pos.set(0, 0, 0); }
      else if (!mostra && idle < 0.7 && i === 0) { a.esc.set(0.3 + 1.2 * idle, 1, 0.3 + 1.2 * idle); }
      else esconder(a, true);
    });
    for (const g of gotas) {
      if (ts >= 0 && ts < 0.7) {
        g.no.esc.setScalar(1);
        const gy = g.v * 1.4 * ts - 4.9 * ts * ts;
        g.no.pos.set(Math.cos(g.a) * g.v * ts * 0.55, Math.max(gy, -0.02), Math.sin(g.a) * g.v * ts * 0.55);
        if (gy < -0.02) esconder(g.no, true);
      } else esconder(g.no, true);
    }
    rig.atualizar();
  };
  const descartar = () => { lixo.dispor(); rig.geo.dispose(); };
  return { grupo, animar, descartar, largura: 20.4, profundidade: 17.2, altura: 4.4 };
}

// ═══════════════════════════════════════════════════════════════════════════════════════════════════════════════
// 3) SKATISTA NA PISTA DE SKATE
// ═══════════════════════════════════════════════════════════════════════════════════════════════════════════════
export function criarSkatista() {
  const lixo = coletor();
  const rnd = aleat(41);
  const grupo = new THREE.Group();
  const ZF = 3.4, LARG = 3.4, ZC = ZF + LARG / 2; // frente (−z) da rampa, largura em z, centro
  const ALT = 1.2, PISO = 0.06, R = 2.2, FL = 1.3, DECK = 1.5;
  const th = Math.acos(1 - (ALT - PISO) / R), RUN = R * Math.sin(th);
  const curva = (u) => R - Math.sqrt(Math.max(0, R * R - u * u));
  const perfil = (x) => { const ax = Math.abs(x); if (ax <= FL) return PISO; const u = ax - FL; return u <= RUN ? PISO + curva(u) : ALT; };
  const inclina = (x) => { const ax = Math.abs(x); if (ax <= FL || ax - FL >= RUN) return 0; const u = ax - FL; return Math.sign(x) * Math.atan(u / Math.sqrt(R * R - u * u)); };
  const XM = FL + RUN + DECK;
  // ── piso de concreto com juntas e a faixa pintada
  const piso = [
    cx(0xc9c6d4, 0, 0.02, 5.4, 18, 0.01, 9.2), cx(0xb48cf2, 0, 0.025, 1.0, 18, 0.01, 0.22), cx(0xff8fc0, 0, 0.025, 10.1, 18, 0.01, 0.22),
    cx(0xf4f1ff, 0, 0.026, 1.0, 18, 0.01, 0.07)
  ];
  for (let x = -8; x <= 8; x += 2) piso.push(cx(0xaeabc0, x, 0.027, 5.4, 0.04, 0.008, 9.2));
  for (let z = 1.4; z <= 9.8; z += 2.3) piso.push(cx(0xaeabc0, 0, 0.027, z, 18, 0.008, 0.04));
  // ── parte parada
  const p = [];
  const CHEEK = 0xff86bd, BRANCO = 0xfaf6ff, LILAS = 0xb48cf2, CONC = 0xa9a8b8, METAL = 0xe8ecf2;
  const pts = [[-XM, 0], [-XM, ALT]];
  for (let i = 0; i <= 8; i++) { const u = RUN * (1 - i / 8); pts.push([-(FL + u), PISO + curva(u)]); }
  pts.push([FL, PISO]);
  for (let i = 1; i <= 8; i++) { const u = (RUN * i) / 8; pts.push([FL + u, PISO + curva(u)]); }
  pts.push([XM, ALT], [XM, 0]);
  const shape = new THREE.Shape(pts.map(([x, y]) => new THREE.Vector2(x, y)));
  const cheek = lixo.g(new THREE.ExtrudeGeometry(shape, { depth: 0.14, bevelEnabled: false }));
  p.push([cheek, CHEEK, [0, 0, ZF], [1, 1, 1]], [cheek, CHEEK, [0, 0, ZF + LARG - 0.14], [1, 1, 1]]);
  // superfície: lajes de concreto ao longo do perfil
  const perf = [];
  perf.push([-XM, ALT], [-(FL + RUN), ALT]);
  for (let i = 1; i <= 8; i++) { const u = RUN * (1 - i / 8); perf.push([-(FL + u), PISO + curva(u)]); }
  for (let i = 1; i <= 8; i++) { const u = (RUN * i) / 8; perf.push([FL + u, PISO + curva(u)]); }
  perf.push([XM, ALT]);
  const slab = (cor, a, b, off, esp, zc, larg) => {
    const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy), ang = Math.atan2(dy, dx);
    const nx = -dy / L, ny = dx / L;
    return cx(cor, (a[0] + b[0]) / 2 + nx * off, (a[1] + b[1]) / 2 + ny * off, zc, L + 0.01, esp, larg, [0, 0, ang]);
  };
  for (let i = 0; i < perf.length - 1; i++) {
    const a = perf[i], b = perf[i + 1];
    if (Math.abs(a[0]) > FL + RUN + 0.01 && Math.abs(b[0]) > FL + RUN + 0.01) p.push(slab(0xc4c2d2, a, b, -0.04, 0.08, ZC, LARG - 0.28));
    else p.push(slab(CONC, a, b, -0.03, 0.06, ZC, LARG - 0.28));
  }
  p.push(cx(CONC, 0, PISO / 2, ZC, 2 * FL + 0.02, PISO, LARG - 0.28));
  // borda de metal liso (coping) nos dois lados
  for (const s of [1, -1]) p.push([GEO.cil16, METAL, [s * (FL + RUN), ALT + 0.0, ZC], [0.05, LARG - 0.12, 0.05], [Math.PI / 2, 0, 0]]);
  // pintura nas faces: faixas brancas e lilás acompanhando o perfil, e um coração branco no deck da direita
  const faixaPerfil = (cor, off, esp, zc) => {
    for (let i = 0; i < perf.length - 1; i++) {
      const a = perf[i], b = perf[i + 1];
      if (Math.abs(a[0]) > FL + RUN - 0.01 && Math.abs(b[0]) > FL + RUN - 0.01) continue;
      const q = slab(cor, a, b, off, esp, zc, 0.02);
      if (q[2][1] < 0.12) continue; // não deixa a faixa afundar no chão
      p.push(q);
    }
  };
  faixaPerfil(BRANCO, -0.3, 0.12, ZF - 0.012); faixaPerfil(LILAS, -0.5, 0.1, ZF - 0.012);
  faixaPerfil(BRANCO, -0.3, 0.12, ZF + LARG + 0.012); faixaPerfil(LILAS, -0.5, 0.1, ZF + LARG + 0.012);
  const hx = FL + RUN + DECK * 0.5, hy = 0.62, hz = ZF - 0.012;
  p.push(esf(BRANCO, hx - 0.14, hy + 0.1, hz, 0.15, 0.15, 0.012), esf(BRANCO, hx + 0.14, hy + 0.1, hz, 0.15, 0.15, 0.012), cx(BRANCO, hx, hy - 0.02, hz, 0.3, 0.3, 0.02, [0, 0, Math.PI / 4]));
  // um corrimão baixo no fundo, uma "caixa" pintada, a mochila rosa e uma garrafinha
  p.push(cx(LILAS, 6.2, 0.18, 4.0, 2.2, 0.36, 0.9), cx(BRANCO, 6.2, 0.37, 4.0, 2.26, 0.04, 0.96), cx(CHEEK, 6.2, 0.18, 3.54, 2.2, 0.1, 0.02));
  p.push(cx(CONC, -6.2, 0.12, 4.4, 2.0, 0.24, 1.0, [0, 0.0, 0]), cx(CHEEK, -6.2, 0.26, 4.4, 2.04, 0.04, 1.04));
  p.push(esf(CHEEK, -XM + 0.5, ALT + 0.22, ZF + 2.4, 0.2, 0.26, 0.14), esf(LILAS, -XM + 0.5, ALT + 0.28, ZF + 2.26, 0.14, 0.12, 0.05), cil(0x7fd8c9, -XM + 1.1, ALT + 0.12, ZF + 2.8, 0.045, 0.24, GEO.cil8), cil(BRANCO, -XM + 1.1, ALT + 0.26, ZF + 2.8, 0.025, 0.05));
  // bandeirolas rosa/lilás/branco/verde-água entre dois mastros no fundo (sobre o parque, longe da pista)
  const mast = [[-7.2, 9.6], [7.2, 9.6]];
  for (const [x, z] of mast) p.push(cil(0xf4f1ff, x, 1.7, z, 0.045, 3.4, GEO.cil8), esf(LILAS, x, 3.4, z, 0.07, 0.07, 0.07));
  const cb = [0xff8fc0, 0xb48cf2, 0xfaf6ff, 0x7fd8c9];
  const flags = [];
  const NB = 17;
  for (let i = 0; i <= NB; i++) {
    const f = i / NB, x = lerp(-7.2, 7.2, f), y = 3.3 - 0.7 * Math.sin(Math.PI * f);
    flags.push([x, y]);
  }
  for (let i = 0; i < NB; i++) {
    const [x0, y0] = flags[i], [x1, y1] = flags[i + 1];
    p.push(entre(0xf4f1ff, [x0, y0, 9.6], [x1, y1, 9.6], 0.012, GEO.cil6));
    if (i % 1 === 0) {
      const xm = (x0 + x1) / 2, ym = (y0 + y1) / 2;
      p.push([GEO.cone, cb[i % 4], [xm, ym - 0.22, 9.6], [0.19, 0.4, 0.015], [0, 0, Math.PI]]);
    }
  }
  const pecasPisoExtra = [];
  grupo.add(malhaPiso(piso.concat(pecasPisoExtra), lixo), malhaFixa(p, [], lixo));
  // ── articulados: skate, skatista e duas amigas aplaudindo
  const rig = new Rig(matCores);
  const sk = rig.no({ pivo: [0, PISO, ZC] });
  const Y0 = PISO;
  const board = [
    cx(0xff8fc0, 0, Y0 + 0.085, ZC, 0.74, 0.018, 0.2), cx(0x6a4c93, 0, Y0 + 0.096, ZC, 0.72, 0.004, 0.19), cx(0xe8dcff, 0, Y0 + 0.073, ZC, 0.7, 0.01, 0.19),
    esf(0xff8fc0, -0.37, Y0 + 0.085, ZC, 0.045, 0.009, 0.1), esf(0xff8fc0, 0.37, Y0 + 0.085, ZC, 0.045, 0.009, 0.1),
    cx(0xff8fc0, -0.43, Y0 + 0.11, ZC, 0.1, 0.016, 0.2, [0, 0, 0.35]), cx(0xff8fc0, 0.43, Y0 + 0.11, ZC, 0.1, 0.016, 0.2, [0, 0, -0.35])
  ];
  const rodas = [];
  for (const x of [-0.25, 0.25]) {
    board.push(cx(0xcfd3da, x, Y0 + 0.062, ZC, 0.07, 0.016, 0.1), cil(0xcfd3da, x, Y0 + 0.045, ZC, 0.012, 0.15, GEO.cil6));
    board[board.length - 1][4] = [Math.PI / 2, 0, 0];
    for (const dz of [-0.09, 0.09]) rodas.push([GEO.cil16, 0xf4f1ff, [x, Y0 + 0.036, ZC + dz], [0.036, 0.036, 0.036], [Math.PI / 2, 0, 0]]);
  }
  const shape0 = rig.no({ pai: sk, pivo: [0, Y0 + 0.085, ZC], pecas: board.concat(rodas) });
  const esk = 1.0;
  const sc = criarMenina(rig, {
    pos: [0, Y0 + 0.1, ZC], giro: 0, esc: esk, pele: PELES[1], cabelo: CABELOS[0], top: 0x7fd8c9, short: 0x8f66d8, penteado: 'rabo', capacete: 0xff7fb8, protecao: 0xb48cf2, faixa: 0xb48cf2, tenis: 0xffffff, pai: sk
  });
  const amigas = [
    criarMenina(rig, { pos: [-XM + 0.55, ALT - alturaAssento(0.88), ZF + 0.27], giro: -0.12, esc: 0.88, pele: PELES[3], cabelo: CABELOS[3], top: 0xff8fc0, short: 0xfaf6ff, penteado: 'coque', faixa: 0xb48cf2, sentada: true }),
    criarMenina(rig, { pos: [-XM + 1.25, ALT - alturaAssento(0.86), ZF + 0.27], giro: 0.12, esc: 0.86, pele: PELES[0], cabelo: CABELOS[2], top: 0xb48cf2, short: 0x4a8fa8, penteado: 'curto', faixa: 0xff8fc0, sentada: true })
  ];
  rig.construir();
  grupo.add(rig.mesh);
  const est = { ollie: false, t0: -9, ja: false, ult: -9, som: -9, polegar: 0 };
  const PER = 3.6, A = 3.05, OM = (Math.PI * 2) / PER;
  const feetRest = [new THREE.Vector3(0.27, Y0 + 0.1, ZC), new THREE.Vector3(-0.27, Y0 + 0.1, ZC)];
  const tg = new THREE.Vector3(), tg2 = new THREE.Vector3(), ped = new THREE.Vector3(), loc = new THREE.Vector3();
  let fx = 0;
  const animar = (dt, t, ds, tocar) => {
    if (ds < -45) { est.ja = false; est.ollie = false; }
    // som das rodinhas, leve e em loop
    if (ds >= -40 && ds <= 10 && t - est.som > 0.8) { est.som = t; tocar('rodinhas'); }
    // pêndulo na rampa
    let x = A * Math.sin(OM * t);
    const vx = A * OM * Math.cos(OM * t);
    // ollie: espera passar pelo meio da rampa
    if (!est.ja && ds >= -12 && ds <= 0 && Math.abs(x) < 0.7 && Math.abs(vx) > 1.5) { est.ja = true; est.ollie = true; est.t0 = t; tocar('ollie'); }
    const tau = est.ollie ? t - est.t0 : -1;
    if (est.ollie && tau > 3.2) est.ollie = false;
    const agacha = est.ollie ? pulso(tau, 0, 0.18, 0.2, 0.3) : 0;
    const salto = est.ollie && tau > 0.2 && tau < 0.85 ? Math.sin((Math.PI * (tau - 0.2)) / 0.65) : 0;
    const flip = est.ollie ? fase(tau, 0.28, 0.78) * Math.PI * 2 : 0;
    const polegar = est.ollie ? pulso(tau, 0.85, 1.1, 2.4, 2.9) : 0;
    const y = perfil(x), ang = inclina(x);
    sk.pos.set(x, y - PISO + 0.62 * salto, 0);
    girar(sk, 0, 0, ang);
    girar(shape0, flip, 0, 0.05 * Math.sin(t * 5) * 0 + 0.14 * salto * Math.sin(tau * 9));
    // corpo: agacha ao subir a rampa, abre os braços para equilibrar
    const cres = 0.2 + 0.2 * Math.abs(Math.sin(OM * t)) + 0.55 * agacha - 0.2 * salto;
    sc.raiz.pos.set(0, -0.2 * cres * 0.5 * esk - 0.04 * esk * 0, 0);
    girar(sc.torso, -0.18 - 0.2 * cres + 0.0, 0.0, -0.55 * ang + 0.05 * Math.sin(OM * t));
    girar(sc.cab, 0.05, 0.0, 0.2 * ang - 0.05 * Math.sin(OM * t));
    if (sc.rabo) girar(sc.rabo, 0.2 + 0.25 * salto, 0, -0.35 * Math.sign(vx) * Math.min(1, Math.abs(vx) / 4));
    rig.calcular();
    for (const [i, lado] of ['pD', 'pE'].entries()) {
      tg.copy(feetRest[i]); tg.y += 0.25 * salto * (1 - 0.3 * Math.abs(Math.sin(flip)));
      tg2.copy(tg); rig.ponto(sk, tg, ped);
      sc.mao(lado, ped);
    }
    const bal = Math.sin(OM * t);
    const braco = (s) => {
      // braços abertos para equilibrar (no referencial da rampa), com o direito levantando o polegar depois do ollie
      const lev = s === 1 ? polegar : 0;
      tg.set(s * (0.64 - 0.05 * bal * s), Y0 + lerp(1.0 + 0.1 * bal * s - 0.12 * agacha, 1.78, lev), ZC - lerp(0.05, 0.35, lev));
      if (s === 1) tg.x = lerp(tg.x, 0.3, lev);
      rig.ponto(sk, tg, loc);
      sc.mao(s === 1 ? 'bD' : 'bE', loc);
    };
    braco(1); braco(-1);
    // amigas aplaudindo (palmas) e balançando
    amigas.forEach((m, k) => {
      const bate = 0.5 + 0.5 * Math.sin(t * 11 + k * 1.3);
      const anima = 0.6 + 0.4 * fase(ds, -30, -10);
      m.raiz.pos.y = (0.465 - 0.85) * m.esc + 0.01 * Math.sin(t * 5 + k);
      girar(m.torso, -0.04, 0, 0.06 * Math.sin(t * 2.2 + k));
      girar(m.cab, 0.0, 0.18 * (k ? -1 : 1) * Math.sin(t * 0.7) + (k ? -0.15 : 0.15), 0.06 * Math.sin(t * 2.2 + k));
      if (m.rabo) girar(m.rabo, 0, 0, 0.2 * Math.sin(t * 2.2 + k));
      rig.calcular();
      m.alvo(0.04 + 0.2 * bate * anima, 1.2 + 0.04 * Math.sin(t * 11 + k), -0.4, tg);
      m.mao('bD', tg);
      m.alvo(-0.04 - 0.2 * bate * anima, 1.2 + 0.04 * Math.sin(t * 11 + k), -0.4, tg);
      m.mao('bE', tg);
    });
    rig.atualizar();
  };
  const descartar = () => { lixo.dispor(); rig.geo.dispose(); };
  return { grupo, animar, descartar, largura: 18, profundidade: 11.2, altura: 3.6 };
}

// ═══════════════════════════════════════════════════════════════════════════════════════════════════════════════
// 4) VÔLEI DAS MENINAS
// ═══════════════════════════════════════════════════════════════════════════════════════════════════════════════
function texturaPlaca() {
  if (typeof document === 'undefined') return null;
  const c = document.createElement('canvas'); c.width = 256; c.height = 160;
  const g = c.getContext('2d');
  g.fillStyle = '#ffffff'; g.fillRect(0, 0, 256, 160);
  g.fillStyle = '#ff6fae'; g.fillRect(8, 8, 240, 144);
  g.fillStyle = '#ffffff'; g.fillRect(16, 16, 224, 128);
  g.font = 'bold 118px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.lineWidth = 10; g.strokeStyle = '#b48cf2'; g.strokeText('10!', 128, 86);
  g.fillStyle = '#ff4f9a'; g.fillText('10!', 128, 86);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
  return tex;
}

export function criarVolei() {
  const lixo = coletor();
  const rnd = aleat(5);
  const grupo = new THREE.Group();
  const quadra = new THREE.Group();
  const PSI = 0.3, CX0 = -2.3, CZ0 = 5.9;
  quadra.position.set(CX0, 0, CZ0); quadra.rotation.y = PSI;
  grupo.add(quadra);
  // coordenadas locais da quadra: u (x) com a rede em u = 0, v (z) ao longo da rede
  const HU = 4.7, HV = 3.0;
  const LILAS = 0xb48cf2, ROSA = 0xff8fc0, BRANCO = 0xfaf6ff;
  const piso = [
    cx(0xe7d4a6, 0, 0.012, 0, 2 * HU + 1.6, 0.01, 2 * HV + 1.6), cx(0xf6e8c0, 0, 0.02, 0, 2 * HU + 0.9, 0.012, 2 * HV + 0.9),
    cx(0xd9c28c, 0, 0.016, 0, 2 * HU + 1.3, 0.01, 2 * HV + 1.3)
  ];
  for (let i = 0; i < 26; i++) piso.push(cx(0xe6d3a0, (rnd() - 0.5) * 2 * HU, 0.03, (rnd() - 0.5) * 2 * HV, 0.4 + rnd() * 0.6, 0.004, 0.3 + rnd() * 0.3));
  const linha = (x, z, sx, sz) => piso.push(cx(LILAS, x, 0.034, z, sx, 0.008, sz));
  linha(-HU, 0, 0.07, 2 * HV + 0.07); linha(HU, 0, 0.07, 2 * HV + 0.07); linha(0, -HV, 2 * HU, 0.07); linha(0, HV, 2 * HU, 0.07);
  linha(0, 0, 0.07, 2 * HV);
  linha(-HU / 3 - 0.2, 0, 0.05, 2 * HV); linha(HU / 3 + 0.2, 0, 0.05, 2 * HV);
  // peças fixas da quadra: postes, rede e antenas, bola de reserva não
  const p = [];
  const AR = 2.24;
  for (const s of [-1, 1]) {
    p.push(cil(LILAS, 0, 1.3, s * (HV + 0.45), 0.055, 2.6, GEO.cil8), cil(ROSA, 0, 0.45, s * (HV + 0.45), 0.085, 0.9, GEO.cil8), esf(BRANCO, 0, 2.62, s * (HV + 0.45), 0.07, 0.05, 0.07));
    p.push(cil(0x8a8aa0, 0.0, 0.03, s * (HV + 0.45), 0.2, 0.04, GEO.cil8));
    // antena listrada rosa/branca presa à rede
    for (let k = 0; k < 8; k++) p.push(cil(k % 2 ? BRANCO : ROSA, 0, AR + 0.1 + k * 0.13, s * (HV + 0.02), 0.012, 0.13, GEO.cil6));
  }
  p.push(cx(BRANCO, 0, AR - 0.04, 0, 0.03, 0.09, 2 * HV + 0.9), cx(BRANCO, 0, AR - 1.0, 0, 0.03, 0.05, 2 * HV + 0.9), cx(LILAS, 0, AR - 0.12, 0, 0.034, 0.012, 2 * HV + 0.9));
  for (let z = -HV - 0.4; z <= HV + 0.41; z += 0.2) p.push(cx(0x6d6486, 0, AR - 0.54, z, 0.012, 0.96, 0.014));
  for (let k = 0; k < 5; k++) p.push(cx(0x6d6486, 0, AR - 0.2 - k * 0.17, 0, 0.012, 0.014, 2 * HV + 0.9));
  // placas de saque / toalhas e uma bolsa ao redor
  p.push(cx(ROSA, -HU - 1.2, 0.04, -HV + 0.6, 0.9, 0.04, 1.6, [0, 0.3, 0]), cx(BRANCO, -HU - 1.2, 0.07, -HV + 0.6, 0.9, 0.005, 0.5, [0, 0.3, 0]), esf(LILAS, -HU - 1.2, 0.2, -HV + 0.2, 0.2, 0.14, 0.14), cil(0x7fd8c9, -HU - 1.6, 0.14, -HV + 1.3, 0.05, 0.28, GEO.cil8));
  const fixa = malhaFixa(p, [], lixo);
  const pisoM = malhaPiso(piso, lixo);
  quadra.add(pisoM, fixa);
  // ── jogadoras, bola e sombra da bola (malha articulada dentro da quadra)
  const rig = new Rig(matCores);
  const unif = [
    { top: LILAS, short: 0x8f66d8 }, { top: 0xc9acf7, short: 0x8f66d8 }, { top: ROSA, short: 0xff6fae }, { top: 0xffb3d4, short: 0xff6fae }
  ];
  const peles = [PELES[1], PELES[3], PELES[0], PELES[2]];
  const cabelos = [CABELOS[3], CABELOS[1], CABELOS[2], CABELOS[0]];
  const pen = ['rabo', 'coque', 'rabo', 'coque'];
  const GIRO_A = -0.85, GIRO_B = 0.85;
  const base = {
    aT: [-3.0, -0.4], aF: [-1.5, 2.0], bT: [3.0, 1.2], bF: [1.5, -1.8]
  };
  const jog = (chave, i, giro) => {
    const [x, z] = base[chave];
    return criarMenina(rig, { pos: [x, 0, z], giro, esc: 0.98, pele: peles[i], cabelo: cabelos[i], top: unif[i].top, short: unif[i].short, penteado: pen[i], faixa: i < 2 ? ROSA : LILAS, meia: BRANCO, tenis: BRANCO });
  };
  const J = { aT: jog('aT', 0, GIRO_A), aF: jog('aF', 1, GIRO_A), bT: jog('bT', 2, GIRO_B), bF: jog('bF', 3, GIRO_B) };
  // bola branca e lilás sem marca (raio 0,13)
  const RB = 0.13;
  const bolaPecas = [
    esf(0xffffff, 0, 0, 0, RB, RB, RB, undefined, GEO.esfera),
    [GEO.anel, LILAS, [0, 0, 0], [RB * 1.01, RB * 1.01, RB * 1.01]],
    [GEO.anel, ROSA, [0, 0, 0], [RB * 1.01, RB * 1.01, RB * 1.01], [Math.PI / 2, 0, 0]],
    [GEO.anel, LILAS, [0, 0, 0], [RB * 1.01, RB * 1.01, RB * 1.01], [0, Math.PI / 2, 0.7]]
  ];
  const bolaNo = rig.no({ pivo: [0, 0, 0], pecas: bolaPecas });
  const sombra = rig.no({ pivo: [0, 0, 0], pecas: [[GEO.cil16, 0xb49a60, [0, 0.042, 0], [RB * 1.4, 0.004, RB * 1.4]]] });
  rig.construir();
  quadra.add(rig.mesh);

  // ── plateia: banco com 3 pessoas sentadas e as plaquinhas "10!" (no mundo, olhando para −z)
  const BXC = 6.9, BZ = 2.0, HMAO = 0.78;
  const pb = [
    cx(0x9a6a44, BXC, 0.4, BZ + 0.05, 3.1, 0.07, 0.5), cx(0x9a6a44, BXC, 0.62, BZ + 0.3, 3.1, 0.3, 0.06), cx(0x6a4a30, BXC - 1.4, 0.2, BZ + 0.05, 0.08, 0.4, 0.45), cx(0x6a4a30, BXC + 1.4, 0.2, BZ + 0.05, 0.08, 0.4, 0.45),
    cx(ROSA, BXC, 0.445, BZ + 0.05, 3.1, 0.015, 0.1), cx(LILAS, BXC, 0.47, BZ + 0.05, 3.1, 0.012, 0.1)
  ];
  // bandeirinhas e toalha para dar clima
  pb.push(cx(BRANCO, BXC - 1.9, 0.02, BZ + 1.4, 1.2, 0.03, 0.8, [0, 0.4, 0]), cx(0x7fd8c9, BXC - 1.9, 0.04, BZ + 1.4, 1.2, 0.01, 0.2, [0, 0.4, 0]));
  const fixaB = malhaFixa(pb, [], lixo);
  grupo.add(fixaB);
  const rigP = new Rig(matCores);
  const asp = [
    { x: BXC - 0.95, pele: PELES[0], cabelo: CABELOS[2], top: ROSA, pen: 'coque', esc: 0.86 },
    { x: BXC, pele: PELES[2], cabelo: CABELOS[0], top: LILAS, pen: 'rabo', esc: 0.9 },
    { x: BXC + 0.95, pele: PELES[4], cabelo: CABELOS[3], top: 0x7fd8c9, pen: 'curto', esc: 0.84 }
  ];
  const pl = asp.map((a) => criarMenina(rigP, {
    pos: [a.x, 0.4 - alturaAssento(a.esc) + 0.0 - 0.0, BZ + 0.0], giro: 0, esc: a.esc, pele: a.pele, cabelo: a.cabelo, top: a.top, short: 0xfaf6ff, penteado: a.pen, faixa: ROSA, sentada: true
  }));
  rigP.construir();
  grupo.add(rigP.mesh);
  // plaquinhas "10!": uma malha à parte (com textura)
  const rigS = new Rig(lixo.m(new THREE.MeshStandardMaterial({ vertexColors: true, map: lixo.t(texturaPlaca()), roughness: 0.9 })));
  const placas = asp.map((a, i) => {
    const hx = a.x + 0.3, hy = HMAO, hz = BZ - 0.22;
    const face = new THREE.PlaneGeometry(0.66, 0.44).rotateY(Math.PI).translate(hx, hy + 1.1, hz - 0.016);
    const pecas = [cil(0xf4f1ff, hx, hy + 0.55, hz, 0.014, 1.1, GEO.cil6), cx(ROSA, hx, hy + 1.1, hz, 0.7, 0.48, 0.03), cx(LILAS, hx, hy + 1.1, hz + 0.001, 0.72, 0.5, 0.02)];
    return rigS.no({ pivo: [hx, hy, hz], pecas, geos: [face] });
  });
  placas.forEach((n) => esconder(n, true));
  rigS.construir();
  grupo.add(rigS.mesh);

  // ── ciclo da bola (4 s): A cava, levanta, corta; B cava, levanta, corta
  const XN = 0;
  const bolaTraj = [
    // [t0, t1, de, para, arco]
    [0.0, 0.7, [-2.7, 0.62, 0.0], [-1.5, 2.15, 1.9], 1.2],
    [0.7, 1.35, [-1.5, 2.15, 1.9], [-0.9, 2.75, 0.6], 1.3],
    [1.35, 2.0, [-0.9, 2.75, 0.6], [2.7, 0.62, 1.0], 0.3],
    [2.0, 2.7, [2.7, 0.62, 1.0], [1.5, 2.15, -1.7], 1.2],
    [2.7, 3.35, [1.5, 2.15, -1.7], [0.9, 2.75, -0.5], 1.3],
    [3.35, 4.0, [0.9, 2.75, -0.5], [-2.7, 0.62, 0.0], 0.3]
  ];
  const ballRally = (u, out) => {
    for (const [a, b, p0, p1, h] of bolaTraj) {
      if (u >= a && u < b) {
        const s = (u - a) / (b - a);
        return out.set(lerp(p0[0], p1[0], s), lerp(p0[1], p1[1], s) + 4 * h * s * (1 - s), lerp(p0[2], p1[2], s));
      }
    }
    return out.set(-2.7, 0.62, 0);
  };
  // toques (para o som): instantes dos contatos
  const toques = [0.0, 0.7, 1.35, 2.0, 2.7, 3.35];
  const est = { torc: 0, ult: -1, apito: false, bq: -1, cheer: 0 };
  const bp = new THREE.Vector3(), bq = new THREE.Vector3(), tg = new THREE.Vector3(), tg2 = new THREE.Vector3();
  // ponto de quique ao lado da pista: z do mundo ≈ 1.1, x do mundo percorre [−3.4, −0.8] → coordenadas locais
  const mundoParaLocal = (xw, zw, out) => {
    const dx = xw - CX0, dz = zw - CZ0, c = Math.cos(PSI), s = Math.sin(PSI);
    return out.set(dx * c - dz * s, 0, dx * s + dz * c);
  };
  const hD2 = new THREE.Vector3(), hE2 = new THREE.Vector3(), t2 = new THREE.Vector3();
  const animar = (dt, t, ds, tocar) => {
    if (ds < -45) { est.apito = false; }
    const janela = ds >= -15 && ds <= 5;
    est.torc += ((janela ? 1 : 0) - est.torc) * Math.min(1, dt * 3.2);
    if (janela && !est.apito) { est.apito = true; tocar('apito'); }
    const u = t % 4;
    // som a cada toque (só fora do modo "quique")
    const idx = toques.findIndex((q, i) => u >= q && u < (toques[i + 1] ?? 4));
    if (idx !== est.ult) { est.ult = idx; if (est.torc < 0.5) tocar('bola'); }
    const w = est.torc;
    // ── bola
    ballRally(u, bp);
    const per = 0.62;
    const ph = (t % per) / per;
    const quicaY = RB + 0.95 * 4 * ph * (1 - ph);
    mundoParaLocal(-2.1 + 1.6 * Math.sin(t * 0.9), 1.15, bq); bq.y = quicaY;
    const qIdx = Math.floor(t / per);
    if (w > 0.5 && qIdx !== est.bq) { est.bq = qIdx; tocar('bola'); }
    bp.lerp(bq, w);
    bolaNo.pos.copy(bp);
    sombra.pos.set(bp.x, 0, bp.z);
    sombra.esc.set(lerp(1.2, 0.7, lim(bp.y / 3.2)), 1, lerp(1.2, 0.7, lim(bp.y / 3.2)));
    girar(bolaNo, t * 3, t * 2, 0);
    // ── jogadoras
    const equipe = [
      { m: J.aT, off: 0, papel: 'T', base: base.aT, rede: [-1.2, 1.1], bola: { dig: [-2.7, 0.62, 0.0], hit: [-0.9, 2.75, 0.6] }, sinal: -1 },
      { m: J.aF, off: 0, papel: 'F', base: base.aF, bola: { set: [-1.5, 2.15, 1.9] }, sinal: -1 },
      { m: J.bT, off: 2, papel: 'T', base: base.bT, rede: [1.2, -0.7], bola: { dig: [2.7, 0.62, 1.0], hit: [0.9, 2.75, -0.5] }, sinal: 1 },
      { m: J.bF, off: 2, papel: 'F', base: base.bF, bola: { set: [1.5, 2.15, -1.7] }, sinal: 1 }
    ];
    for (const E of equipe) {
      const m = E.m;
      const tau = (((u - E.off + 1) % 4) + 4) % 4 - 1;
      const ph1 = t * 2 + E.base[0];
      let k = 0.12 + 0.04 * Math.sin(ph1), j = 0, ox = 0, oz = 0;
      let mD, mE; // alvos das mãos (mundo)
      if (E.papel === 'T') {
        k = Math.max(k, pulso(tau, -0.5, -0.1, 0.1, 0.5) * 1.0);
        // deslocamento até a rede e volta
        const s1 = fase(tau, 0.35, 1.05) * (1 - fase(tau, 1.7, 2.8));
        ox = (E.rede[0] - E.base[0]) * s1; oz = (E.rede[1] - E.base[1]) * s1;
        const s = lim((tau - 1.0) / 0.65);
        j = tau > 1.0 && tau < 1.65 ? 0.55 * 4 * s * (1 - s) : 0;
        k += 0.45 * pulso(tau, 0.82, 1.0, 1.0, 1.1);
        // braços: cavada (mãos juntas), preparação, ataque
        const wDig = pulso(tau, -0.25, -0.02, 0.08, 0.32);
        mD = new THREE.Vector3(); mE = new THREE.Vector3();
        // mão direita
        const cock = m.alvo(0.3, 1.9, 0.28);
        const fol = m.alvo(0.25, 0.95, -0.55);
        const rest = m.alvo(0.22, 0.88, -0.42);
        const hitP = new THREE.Vector3(...E.bola.hit);
        const dgP = new THREE.Vector3(...E.bola.dig);
        if (tau < 1.0 || tau > 2.0) mD.copy(rest);
        else if (tau < 1.22) mD.copy(rest).lerp(cock, fase(tau, 1.0, 1.22));
        else if (tau < 1.4) mD.copy(cock).lerp(hitP, fase(tau, 1.22, 1.34));
        else mD.copy(hitP).lerp(fol, fase(tau, 1.38, 1.7)).lerp(rest, fase(tau, 1.7, 2.0));
        if (tau >= 1.34 && tau < 1.38) mD.copy(hitP);
        mE.copy(m.alvo(-0.22, 0.88, -0.42, tg));
        const up = m.alvo(-0.2, 2.0, -0.5);
        mE.lerp(up, 0.9 * pulso(tau, 1.0, 1.25, 1.4, 1.65));
        // cavada: duas mãos no ponto da bola
        const lat = new THREE.Vector3(Math.cos(m.ref.giro), 0, -Math.sin(m.ref.giro)).multiplyScalar(0.07);
        mD.lerp(tg2.copy(dgP).add(lat), wDig); mE.lerp(tg2.copy(dgP).sub(lat), wDig);
        k = Math.max(k, 0.9 * wDig);
      } else {
        // levantadora
        const wSet = pulso(tau, 0.35, 0.62, 0.78, 1.0);
        k = 0.2 + 0.1 * Math.sin(ph1) + 0.25 * pulso(tau, 0.2, 0.5, 0.52, 0.66);
        j = 0.14 * pulso(tau, 0.5, 0.7, 0.72, 0.9);
        const sP = new THREE.Vector3(...E.bola.set);
        const lat = new THREE.Vector3(Math.cos(m.ref.giro), 0, -Math.sin(m.ref.giro)).multiplyScalar(0.08);
        const restD = m.alvo(0.2, 0.9, -0.42), restE = m.alvo(-0.2, 0.9, -0.42);
        const upD = m.alvo(0.12, 1.95, -0.3), upE = m.alvo(-0.12, 1.95, -0.3);
        mD = restD.clone().lerp(upD, 0.35 * pulso(tau, 0.1, 0.4, 1.0, 1.4)); mE = restE.clone().lerp(upE, 0.35 * pulso(tau, 0.1, 0.4, 1.0, 1.4));
        mD.lerp(tg2.copy(sP).add(lat), wSet); mE.lerp(tg2.copy(sP).sub(lat), wSet);
        // olha para a bola enquanto ela voa
      }
      // modo torcida: pula comemorando com os braços para cima
      const hop = Math.abs(Math.sin(t * 5 + E.base[0])) * 0.16;
      k = lerp(k, 0.18, w); j = lerp(j, hop, w); ox *= 1 - w; oz *= 1 - w;
      const ca = m.alvo(0.3, 2.0 + 0.1 * Math.sin(t * 9 + E.base[0]), -0.1), cb = m.alvo(-0.3, 2.0 + 0.1 * Math.cos(t * 9 + E.base[0]), -0.1);
      mD.lerp(ca, w); mE.lerp(cb, w);
      // corpo
      const a = k * 0.95;
      const dy = m.agachar(a, 0.4) + j;
      m.mover(ox, dy, oz);
      // pernas andando enquanto desloca (sem IK dos pés)
      const mov = Math.hypot(ox, oz);
      const pass = Math.sin((E.papel === 'T' ? (tau < 1.7 ? tau : tau * 0.5) : t) * 11) * 0.5 * (1 - fase(Math.abs(j), 0, 0.2)) * lim(mov * 1.2, 0, 1);
      if (mov > 0.3 && j < 0.01) { girar(m.limb.pD.sup, a + pass, 0, 0.06); girar(m.limb.pE.sup, a - pass, 0, -0.06); }
      girar(m.cab, 0.0, 0.0, 0.04 * Math.sin(t * 3 + E.base[0]));
      if (m.rabo) girar(m.rabo, 0.1 + 0.3 * j, 0, 0.2 * Math.sin(t * 4 + E.base[0]) * 0.5);
      rig.calcular();
      m.mao('bD', mD); m.mao('bE', mE);
    }
    rig.atualizar();
    // ── plateia
    pl.forEach((m, i) => {
      const e = fase(est.torc, 0.15, 0.7);
      const pop = fase(est.torc, 0.25 + i * 0.1, 0.55 + i * 0.1);
      m.raiz.pos.y = (0.465 - 0.85) * m.esc + 0.02 * Math.sin(t * 3 + i) + 0.05 * e * Math.abs(Math.sin(t * 6 + i));
      girar(m.torso, -0.04, 0, 0.05 * Math.sin(t * 2 + i));
      girar(m.cab, 0.0, 0.1 * Math.sin(t * 0.7 + i) * (1 - e) + 0.05 * Math.sin(t * 8 + i) * e, 0.08 * Math.sin(t * 5 + i) * e);
      if (m.rabo) girar(m.rabo, 0.1, 0, 0.2 * Math.sin(t * 5 + i));
      const n = placas[i];
      esconder(n, pop < 0.02);
      n.esc.setScalar(Math.max(0.001, pop));
      n.pos.set(0, 0.12 * (1 - pop) + 0.04 * Math.sin(t * 7 + i * 2) * pop, 0);
      girar(n, 0, 0, 0.1 * Math.sin(t * 6 + i * 2) * pop);
      rigP.calcular();
      const hy = HMAO;
      hD2.set(asp[i].x + 0.3 + 0.07, hy, BZ - 0.22).lerp(m.alvo(0.12, 0.55, -0.35, t2), 1 - pop);
      hE2.set(asp[i].x + 0.3 - 0.07, hy - 0.04, BZ - 0.22).lerp(m.alvo(-0.12, 0.55, -0.35, t2), 1 - pop);
      m.mao('bD', hD2); m.mao('bE', hE2);
    });
    rigP.atualizar();
    rigS.atualizar();
  };
  const descartar = () => { lixo.dispor(); rig.geo.dispose(); rigP.geo.dispose(); rigS.geo.dispose(); };
  return { grupo, animar, descartar, largura: 18, profundidade: 11.4, altura: 4.2 };
}
