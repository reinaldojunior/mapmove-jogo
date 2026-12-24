// Surpresas de comida da prova "Run for Girls" (Piracicaba-SP): peixe no tambor da Rua do Porto, pamonha da chegada e o
// mini-engenho de cana (a cidade tem o Engenho Central, de 1881). Modelos feitos no código (blocos, cilindros e esferas, low-poly,
// cores por vértice, sem marca nem logo), personagens anônimos e sorrindo, cores da prova (lilás, rosa, branco, verde-água).
//
// Cada função devolve { grupo, animar, descartar, largura, profundidade, altura }:
//   grupo: origem no chão, no ponto da cena mais próximo da rua; a rua fica para −z e a cena se estende para +z
//   animar(dt, t, ds, tocar): chamado só com o grupo visível; ds = metros até o centro da cena (negativo antes de chegar)
//   descartar(): libera geometrias, materiais e texturas criados aqui
//
// SONS pedidos em `tocar(nome)` (nomes sem acento, em minúsculas):
//   'brasa'     peixe no tambor: crepitar leve de brasa, repetido a cada ~1,3 s enquanto ds ∈ [−60, +20]
//   'pregao'    pamonha: o pregão da pamonheira ("olha a pamonha quentinha"), uma vez só em ds ≈ −35
//   'manivela'  mini-engenho: rangido leve da moenda/manivela, repetido a cada ~1 s enquanto ds ∈ [−50, +10]
//
// Desenhos por modelo (≤ 8): peixe 7, pamonha 5, engenho 6. Triângulos por modelo: bem abaixo de 15 mil.
import * as THREE from 'three';
import { juntar, malhaDe, matCoresDuplo } from '../americanaModelos.js';
import { girarY } from '../campinasModelos.js';

// ─── geometrias base (compartilhadas, nunca descartadas) ───
const GEO = {
  caixa: new THREE.BoxGeometry(1, 1, 1),
  cil: new THREE.CylinderGeometry(1, 1, 1, 8),
  cil16: new THREE.CylinderGeometry(1, 1, 1, 12),
  cil6: new THREE.CylinderGeometry(1, 1, 1, 6),
  tubo: new THREE.CylinderGeometry(1, 1, 1, 14, 1, true), // aberto, para usar com material de dois lados
  tronco8: new THREE.CylinderGeometry(0.4, 1, 1, 8), // a ponta de cima tem 40% do raio
  esfera: new THREE.SphereGeometry(1, 8, 5),
  cab: new THREE.SphereGeometry(1, 10, 7), // só para cabeças
  palito: new THREE.CylinderGeometry(1, 1, 1, 5, 1, true), // hastes finas: 5 lados, sem tampas (10 triângulos)
  bola: new THREE.SphereGeometry(1, 6, 4),
  cone: new THREE.ConeGeometry(1, 1, 8),
  cone6: new THREE.ConeGeometry(1, 1, 6),
  sorriso: new THREE.TorusGeometry(1, 0.22, 3, 6, Math.PI),
  anel: new THREE.TorusGeometry(1, 0.1, 4, 14),
  anelF: new THREE.TorusGeometry(1, 0.04, 3, 14), // aro fino
  tri: (() => { // bandeirola triangular (de dois lados): base em cima, ponta para baixo
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute([-0.5, 0, 0, 0.5, 0, 0, 0, -1, 0], 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute([0, 0, 1, 0, 0, 1, 0, 0, 1], 3));
    return g;
  })()
};
// gomos do guarda-sol listrado (8 cunhas de um cone aberto)
const GOMOS = Array.from({ length: 8 }, (_, k) => new THREE.ConeGeometry(1, 1, 2, 1, true, (k * Math.PI) / 4, Math.PI / 4));

const PELES = [0xf1c27d, 0xe0ac69, 0xc68642, 0x8d5524];
const CABELOS = [0x2b1d14, 0x4a2f1c, 0x111111, 0x7a5230];
const LILAS = 0xb48cf0, LILAS_ESC = 0x8e5fd6, LILAS_CLARO = 0xdcc8f7, ROSA = 0xff8fb8, ROSA_ESC = 0xe8689a, BRANCO = 0xfaf7ff, AGUA = 0x8fe0cf;

// peça: [geometria, cor, [x, y, z], [sx, sy, sz], [rx, ry, rz]?]
const cx = (cor, x, y, z, sx, sy, sz, r) => [GEO.caixa, cor, [x, y, z], [sx, sy, sz], r];
const esf = (cor, x, y, z, sx, sy, sz, r, geo = GEO.esfera) => [geo, cor, [x, y, z], [sx, sy, sz], r];
const cil = (cor, x, y, z, raio, h, geo = GEO.cil) => [geo, cor, [x, y, z], [raio, h, raio]];
const cilX = (cor, x, y, z, raio, comp, geo = GEO.cil) => [geo, cor, [x, y, z], [raio, comp, raio], [0, 0, Math.PI / 2]];
const cilZ = (cor, x, y, z, raio, comp, geo = GEO.cil) => [geo, cor, [x, y, z], [raio, comp, raio], [Math.PI / 2, 0, 0]];
const _q = new THREE.Quaternion(), _e = new THREE.Euler(), _u = new THREE.Vector3(), _y = new THREE.Vector3(0, 1, 0);
// cilindro (ou cone) de `a` até `b`
function entre(cor, a, b, raio, geo = GEO.palito) {
  _u.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
  const L = _u.length();
  _e.setFromQuaternion(_q.setFromUnitVectors(_y, _u.normalize()));
  return [geo, cor, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], [raio, L, raio], [_e.x, _e.y, _e.z]];
}
const posicionar = (pecas, [ox, oy, oz], esc = 1) => pecas.map(([g, c, [x, y, z], e, r]) => [g, c, [ox + x * esc, oy + y * esc, oz + z * esc], e.map((v) => v * esc), r]);
const tom = (cor, f) => new THREE.Color(cor).multiplyScalar(f).getHex();
const suave = (a, b, x) => { const u = Math.min(1, Math.max(0, (x - a) / (b - a))); return u * u * (3 - 2 * u); };
const lerp = (a, b, k) => a + (b - a) * k;
// pseudo-aleatório determinístico (os modelos saem sempre iguais)
function semente(s) { let v = s; return () => { v = (v * 16807) % 2147483647; return v / 2147483647; }; }

// ─── cabeça simpática, olhando para −z: olhos com brilho, bochechas, nariz e sorriso ───
function cabeca(x, y, z, { pele, cabelo, r = 0.17, estilo = 'curto', lenco = null, laco = ROSA } = {}) {
  const k = r, p = [];
  p.push(esf(pele, x, y, z, k, k * 1.06, k * 0.98, undefined, GEO.cab));
  for (const s of [-1, 1]) {
    p.push(esf(0x241a2b, x + s * k * 0.38, y + k * 0.1, z - k * 0.9, k * 0.12, k * 0.16, k * 0.08, undefined, GEO.bola));
    p.push(esf(0xffffff, x + s * k * 0.34, y + k * 0.17, z - k * 0.97, k * 0.045, k * 0.05, k * 0.03, undefined, GEO.bola));
    p.push(esf(0xf5919f, x + s * k * 0.64, y - k * 0.2, z - k * 0.76, k * 0.2, k * 0.12, k * 0.07, undefined, GEO.bola));
  }
  p.push(esf(tom(pele, 0.92), x, y - k * 0.06, z - k * 1.0, k * 0.1, k * 0.08, k * 0.08, undefined, GEO.bola));
  p.push([GEO.sorriso, 0x8f2d3a, [x, y - k * 0.22, z - k * 0.95], [k * 0.38, k * 0.38, k * 0.38], [0, 0, Math.PI]]);
  if (estilo === 'lenco') {
    p.push(esf(cabelo, x, y + k * 0.05, z + k * 0.32, k * 1.04, k * 0.98, k * 0.8));
    p.push(esf(lenco, x, y + k * 0.62, z + k * 0.1, k * 1.08, k * 0.62, k * 1.02));
    for (const [dx, dy, dz] of [[-0.55, 1.05, -0.45], [0.1, 1.22, -0.1], [-0.2, 1.2, 0.35], [0.5, 1.02, -0.5]]) p.push(esf(0xffffff, x + dx * k, y + dy * k, z + dz * k, k * 0.1, k * 0.1, k * 0.05, undefined, GEO.bola));
    p.push(esf(lenco, x + k * 0.9, y + k * 0.82, z - k * 0.1, k * 0.26, k * 0.24, k * 0.26));
    p.push(entre(lenco, [x + k * 0.95, y + k * 0.82, z - k * 0.1], [x + k * 1.6, y + k * 0.6, z - k * 0.12], k * 0.13, GEO.cone));
    p.push(entre(lenco, [x + k * 0.95, y + k * 0.82, z - k * 0.1], [x + k * 1.4, y + k * 0.25, z - k * 0.08], k * 0.12, GEO.cone));
    return p;
  }
  p.push(esf(cabelo, x, y + k * 0.32, z + k * 0.12, k * 1.07, k * 0.9, k * 1.0));
  if (estilo === 'coque') {
    p.push(esf(cabelo, x, y + k * 1.1, z + k * 0.3, k * 0.42, k * 0.4, k * 0.42), esf(laco, x, y + k * 0.82, z + k * 0.3, k * 0.3, k * 0.1, k * 0.3));
  } else if (estilo === 'rabos') {
    for (const s of [-1, 1]) p.push(esf(cabelo, x + s * k * 1.02, y - k * 0.02, z + k * 0.2, k * 0.3, k * 0.52, k * 0.3), esf(laco, x + s * k * 0.95, y + k * 0.5, z + k * 0.08, k * 0.24, k * 0.18, k * 0.14));
  } else if (estilo === 'cacho') {
    for (const [dx, dy] of [[-0.7, 0.55], [0.7, 0.55], [0, 1.0], [-0.95, 0.15], [0.95, 0.15]]) p.push(esf(cabelo, x + dx * k, y + dy * k, z + k * 0.15, k * 0.36, k * 0.36, k * 0.36));
  }
  return p;
}

// ─── mulher adulta em pé olhando para −z, pés em y = 0 (braços à parte: ombros em (±0.25, 1.36, 0)) ───
function mulher({ camisa, calca = 0x4b3f63, pele, cabelo, avental = null, estilo = 'coque', lenco = null, bracoD = true, bracoE = true }) {
  const p = [];
  for (const s of [-1, 1]) {
    p.push(cil(calca, s * 0.1, 0.4, 0, 0.075, 0.8), esf(0xf4f1f8, s * 0.1, 0.045, -0.04, 0.085, 0.05, 0.14, undefined, GEO.bola));
  }
  p.push(esf(calca, 0, 0.82, 0, 0.23, 0.17, 0.16), esf(camisa, 0, 1.13, 0, 0.23, 0.3, 0.15), cil(pele, 0, 1.45, 0, 0.05, 0.12, GEO.cil6));
  if (avental) {
    p.push(cx(avental, 0, 1.2, -0.158, 0.3, 0.3, 0.03), cx(avental, 0, 0.8, -0.168, 0.44, 0.5, 0.03), cx(tom(avental, 0.9), 0, 0.72, -0.188, 0.2, 0.14, 0.012));
    for (const s of [-1, 1]) p.push(entre(avental, [s * 0.12, 1.33, -0.15], [s * 0.2, 1.42, -0.02], 0.014));
  }
  p.push(...cabeca(0, 1.63, 0, { pele, cabelo, r: 0.175, estilo, lenco }));
  if (bracoD) p.push(...bracoFixo(camisa, pele, [0.25, 1.36, 0], [0.32, 0.88, -0.06]));
  if (bracoE) p.push(...bracoFixo(camisa, pele, [-0.25, 1.36, 0], [-0.32, 0.88, -0.06]));
  return p;
}
// braço parado: manga até o meio, antebraço de pele e mão
function bracoFixo(manga, pele, a, b) {
  const m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2];
  return [entre(manga, a, m, 0.062), entre(pele, m, b, 0.052), esf(pele, b[0], b[1], b[2], 0.06, 0.06, 0.06, undefined, GEO.bola)];
}
// braço que gira no ombro (origem = ombro, pendurado para −y), para animar por rotação; `extra`: peças na mão
function geometriaBraco(manga, pele, comp, extra = []) {
  const b = [0, -comp, 0], m = [0, -comp * 0.45, 0];
  return juntar([entre(manga, [0, 0.02, 0], m, 0.062), entre(pele, m, b, 0.052), esf(pele, 0, -comp, 0, 0.062, 0.062, 0.062, undefined, GEO.bola), ...extra]);
}
// pessoa sentada num banco (olhando para −z): assento em y = ys, pés no chão
function sentada({ x, ys, z, camisa, calca = 0x4b3f63, pele, cabelo, estilo = 'coque', lenco = null, maoZ = null }) {
  const p = [];
  for (const s of [-1, 1]) {
    p.push(entre(calca, [x + s * 0.1, ys + 0.09, z + 0.02], [x + s * 0.1, ys + 0.09, z - 0.42], 0.075, GEO.cil));
    p.push(entre(calca, [x + s * 0.1, ys + 0.09, z - 0.42], [x + s * 0.1, 0.07, z - 0.44], 0.068, GEO.cil));
    p.push(esf(0xf4f1f8, x + s * 0.1, 0.045, z - 0.5, 0.085, 0.05, 0.14, undefined, GEO.bola));
  }
  p.push(esf(calca, x, ys + 0.1, z, 0.23, 0.12, 0.16), esf(camisa, x, ys + 0.5, z, 0.23, 0.3, 0.15), cil(pele, x, ys + 0.82, z, 0.05, 0.12, GEO.cil6));
  p.push(...cabeca(x, ys + 1.0, z, { pele, cabelo, r: 0.175, estilo, lenco }));
  for (const s of [-1, 1]) {
    const mz = maoZ ?? z - 0.5;
    p.push(...bracoFixo(camisa, pele, [x + s * 0.25, ys + 0.72, z], [x + s * 0.2, ys + 0.38, mz]));
  }
  return p;
}

// ─── textos em placas de madeira (textura de canvas pequena, só no navegador) ───
const _texCache = new Map();
function texturaPlaca(chave, linhas, aspecto, est) {
  if (typeof document === 'undefined') return null;
  if (_texCache.has(chave)) return _texCache.get(chave);
  const W = 256, H = Math.max(32, Math.min(256, Math.round(W / aspecto)));
  const c = document.createElement('canvas'); c.width = W; c.height = H;
  const g = c.getContext('2d');
  g.fillStyle = est.fundo; g.fillRect(0, 0, W, H);
  // tábuas e veios
  const nT = Math.max(2, Math.round(H / 22));
  for (let i = 0; i < nT; i++) {
    g.fillStyle = i % 2 ? 'rgba(0,0,0,0.07)' : 'rgba(255,255,255,0.07)';
    g.fillRect(0, (i * H) / nT, W, H / nT);
    g.fillStyle = 'rgba(40,20,5,0.35)'; g.fillRect(0, (i * H) / nT, W, 1.5);
  }
  const rnd = semente(11);
  g.strokeStyle = 'rgba(60,30,10,0.18)'; g.lineWidth = 1;
  for (let i = 0; i < 14; i++) { const y = rnd() * H, x = rnd() * W; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 30 + rnd() * 60, y + (rnd() - 0.5) * 3); g.stroke(); }
  g.strokeStyle = est.borda; g.lineWidth = 7; g.strokeRect(3.5, 3.5, W - 7, H - 7);
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
  const hl = H / linhas.length;
  linhas.forEach((txt, i) => {
    let fs = hl * 0.74;
    g.font = `900 ${fs}px "Arial Black", Impact, "Helvetica Neue", Arial, sans-serif`;
    const w = g.measureText(txt).width;
    if (w > W * 0.86) { fs *= (W * 0.86) / w; g.font = `900 ${fs}px "Arial Black", Impact, "Helvetica Neue", Arial, sans-serif`; }
    const y = hl * (i + 0.53);
    g.lineWidth = Math.max(3, fs * 0.16); g.strokeStyle = est.sombra; g.strokeText(txt, W / 2, y + 1);
    g.fillStyle = est.texto; g.fillText(txt, W / 2, y);
  });
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  _texCache.set(chave, t);
  return t;
}
// plano com o texto (de frente para −z); sem navegador fica só a cor da madeira
function placaTexto(chave, linhas, w, h, est) {
  const tex = texturaPlaca(chave, linhas, w / h, est);
  const mat = new THREE.MeshStandardMaterial({ map: tex, color: tex ? 0xffffff : est.fundo, roughness: 0.9 });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
  m.rotation.y = Math.PI;
  m.castShadow = false; m.receiveShadow = true;
  return m;
}

// ─── partículas instanciadas (1 desenho): matrizes por quadro ───
const _d = new THREE.Object3D();
function instancias(geo, mat, n) {
  const m = new THREE.InstancedMesh(geo, mat, n);
  m.frustumCulled = false;
  m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  _d.position.set(0, 0, 0); _d.rotation.set(0, 0, 0); _d.scale.setScalar(0.0001); _d.updateMatrix();
  for (let i = 0; i < n; i++) m.setMatrixAt(i, _d.matrix);
  return m;
}
function poeInstancia(m, i, x, y, z, s, rz = 0, sy = s) {
  _d.position.set(x, y, z); _d.rotation.set(0, 0, rz); _d.scale.set(s, sy, s); _d.updateMatrix();
  m.setMatrixAt(i, _d.matrix);
}
// coração (extrudado, de frente para −z)
function geometriaCoracao() {
  const s = new THREE.Shape(), N = 28;
  for (let i = 0; i <= N; i++) {
    const t = (i / N) * Math.PI * 2;
    const x = 16 * Math.sin(t) ** 3, y = 13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t);
    if (i === 0) s.moveTo(x / 17, y / 17); else s.lineTo(x / 17, y / 17);
  }
  const g = new THREE.ExtrudeGeometry(s, { depth: 0.5, bevelEnabled: false, curveSegments: 1 });
  g.translate(0, 0, -0.25);
  return g;
}

// ─── descarte: geometrias e materiais próprios, texturas (e o cache delas) ───
function descartarGrupo(grupo) {
  grupo.traverse((o) => {
    if (o.geometry) o.geometry.dispose();
    if (o.isInstancedMesh && o.dispose) o.dispose();
    const mats = o.material ? (Array.isArray(o.material) ? o.material : [o.material]) : [];
    for (const m of mats) {
      if (m === matCoresDuplo) continue;
      if (m.map) { m.map.dispose(); for (const [k, v] of _texCache) if (v === m.map) _texCache.delete(k); }
      m.dispose();
    }
  });
}
const caixaDeMadeira = { fundo: '#a9733d', borda: '#5b3a1e', texto: '#fff3d6', sombra: '#3d2410' };

// ═══════════════════════════════════════════════════════════════════════════════════════════
// 1) PEIXE NO TAMBOR DA RUA DO PORTO
// ═══════════════════════════════════════════════════════════════════════════════════════════
// tambor aberto com brasa, tilápia no espeto (a cozinheira vira de tempos em tempos e ela dá um pulinho quando o corredor
// passa), mesinhas com toalha xadrez lilás, guarda-sóis listrados, comensais sorrindo, fumaça fina e corações. y=0 no chão.
function peixeEspeto() {
  const p = [];
  const PRATA = 0xd6d8c4, DORSO = 0xa39a62, OURO = 0xf0cf7a, ESC = 0xbfa965;
  p.push(esf(PRATA, 0, 0, 0, 0.52, 0.2, 0.082));
  p.push(esf(DORSO, -0.02, 0.085, 0, 0.46, 0.115, 0.087));
  p.push(esf(OURO, 0, -0.09, 0, 0.44, 0.105, 0.087));
  // escamas (fileiras de bolinhas dos dois lados)
  for (const s of [-1, 1]) for (let r = 0; r < 3; r++) for (let c = 0; c < 5; c++) {
    const x = -0.28 + c * 0.11 + (r % 2) * 0.05, y = 0.07 - r * 0.07;
    const f = Math.sqrt(Math.max(0.06, 1 - (x / 0.52) ** 2 - (y / 0.2) ** 2));
    p.push(esf(ESC, x, y, s * 0.087 * f, 0.034, 0.028, 0.012, undefined, GEO.bola));
  }
  // cauda (leque), nadadeiras dorsal e ventrais, guelra, olhos e boca
  p.push([GEO.cone, 0xd9ab55, [-0.61, 0, 0], [0.24, 0.3, 0.03], [0, 0, -Math.PI / 2]]);
  p.push([GEO.cone, 0xc59a48, [-0.04, 0.27, 0], [0.24, 0.14, 0.018]]);
  p.push([GEO.cone, 0xd9ab55, [0.02, -0.25, 0], [0.12, 0.11, 0.016], [0, 0, Math.PI]], [GEO.cone, 0xd9ab55, [-0.28, -0.2, 0], [0.1, 0.09, 0.016], [0, 0, Math.PI]]);
  for (const s of [-1, 1]) {
    p.push(cx(0xa8925a, 0.25, 0, s * 0.07, 0.014, 0.28, 0.012, [0, 0, 0.12]));
    p.push(esf(0xffffff, 0.38, 0.065, s * 0.058, 0.03, 0.03, 0.02, undefined, GEO.bola), esf(0x14101a, 0.385, 0.065, s * 0.069, 0.018, 0.018, 0.01, undefined, GEO.bola));
    p.push(esf(0xf2a0a8, 0.3, -0.04, s * 0.074, 0.03, 0.02, 0.012, undefined, GEO.bola)); // bochecha
    p.push(esf(0xd9ab55, 0.07, -0.02, s * 0.088, 0.07, 0.03, 0.012, [0, 0, 0.5], GEO.bola)); // peitoral
  }
  p.push(cx(0x6b4a3a, 0.515, -0.03, 0, 0.03, 0.012, 0.05));
  for (const s of [-1, 1]) for (const x of [-0.18, 0.02]) p.push(cx(0x8a5a2a, x, 0, s * 0.076, 0.035, 0.26, 0.012, [0, 0, 0.35]));
  return p;
}
function mesaComToalha(x, z, cores) {
  const p = [];
  const ym = 0.78;
  for (const [dx, dz] of [[-0.78, -0.34], [0.78, -0.34], [-0.78, 0.34], [0.78, 0.34]]) p.push(cil(0x6e4a2a, x + dx, ym / 2, z + dz, 0.05, ym));
  p.push(cx(0x6e4a2a, x, 0.3, z, 1.5, 0.05, 0.05), cx(0x9a6a3c, x, ym, z, 1.9, 0.06, 0.9));
  // toalha xadrez lilás (listras cruzadas) com a barra caída
  const yt = ym + 0.03;
  p.push(cx(0xf2ecfb, x, yt + 0.006, z, 1.96, 0.012, 0.96));
  for (let i = -1; i <= 1; i++) p.push(cx(0xcdb1f0, x, yt + 0.0135, z + i * 0.3, 1.96, 0.003, 0.15));
  for (let j = -2; j <= 2; j++) p.push(cx(0xcdb1f0, x + j * 0.36, yt + 0.0155, z, 0.15, 0.003, 0.96));
  for (let i = -1; i <= 1; i++) for (let j = -2; j <= 2; j++) p.push(cx(0xa57fe0, x + j * 0.36, yt + 0.017, z + i * 0.3, 0.15, 0.003, 0.15));
  p.push(cx(0xc4a4ee, x, yt - 0.12, z - 0.485, 1.96, 0.24, 0.012), cx(0xc4a4ee, x, yt - 0.12, z + 0.485, 1.96, 0.24, 0.012));
  p.push(cx(0xb592e8, x - 0.975, yt - 0.12, z, 0.012, 0.24, 0.96), cx(0xb592e8, x + 0.975, yt - 0.12, z, 0.012, 0.24, 0.96));
  // pratos com peixe e limão, e copos de suco
  for (const [dx, dz, c] of [[-0.55, -0.05, 0], [0.1, 0.12, 1], [0.6, -0.08, 0]]) {
    const px = x + dx, pz = z + dz, py = yt + 0.012;
    p.push(cil(0xffffff, px, py + 0.008, pz, 0.17, 0.016, GEO.cil16), cil(0xe8e2f2, px, py + 0.018, pz, 0.12, 0.006, GEO.cil16));
    p.push(esf(c ? OURO_PEIXE : 0xcfd8de, px - 0.01, py + 0.055, pz, 0.15, 0.04, 0.07, undefined, GEO.bola), esf(0xb98a3c, px - 0.01, py + 0.07, pz, 0.12, 0.02, 0.05, undefined, GEO.bola));
    p.push([GEO.cone, 0xd9ab55, [px - 0.17, py + 0.055, pz], [0.05, 0.07, 0.012], [0, 0, -Math.PI / 2]], esf(0x14101a, px + 0.1, py + 0.075, pz - 0.045, 0.012, 0.012, 0.01, undefined, GEO.bola));
    p.push(esf(0xf6d83a, px + 0.1, py + 0.035, pz + 0.07, 0.06, 0.03, 0.04, undefined, GEO.bola));
  }
  for (const [dx, dz, cor] of cores) p.push(cil(cor, x + dx, yt + 0.065, z + dz, 0.036, 0.11, GEO.cil6));
  // guarda-sol listrado lilás e branco sobre a mesa
  p.push(cil(0x6e4a2a, x, 1.25, z, 0.025, 2.5, GEO.cil6));
  const cy = 2.2 + 0.225;
  GOMOS.forEach((g, k) => p.push([g, k % 2 ? BRANCO : LILAS, [x, cy, z], [1.3, 0.45, 1.3]]));
  p.push(esf(0xe8689a, x, 2.67, z, 0.07, 0.07, 0.07, undefined, GEO.bola));
  return p;
}
const OURO_PEIXE = 0xe3c27a;
function bancoLongo(x, z) {
  const p = [cx(0x8a5a33, x, 0.45, z, 1.7, 0.06, 0.3)];
  for (const dx of [-0.7, 0.7]) p.push(cx(0x6e4a2a, x + dx, 0.22, z, 0.07, 0.44, 0.26));
  return p;
}

export function criarPeixeNoTambor() {
  const grupo = new THREE.Group(); grupo.name = 'peixeNoTambor';
  const TX = 0, TZ = 2.8, TOPO = 1.02, COZX = 0.3, COZZ = 3.95;
  const p = [];
  // tambor: casco enferrujado, listra de tinta lilás desgastada, aros, fuligem por dentro e três tijolos de apoio
  p.push([GEO.tubo, 0x8a5a3c, [TX, 0.57, TZ], [0.56, 0.9, 0.56]]);
  p.push([GEO.tubo, 0x9d89bd, [TX, 0.6, TZ], [0.572, 0.22, 0.572]]);
  p.push([GEO.tubo, 0x2b1b15, [TX, 0.85, TZ], [0.548, 0.34, 0.548]]);
  for (const [th, y, w, h] of [[-0.55, 0.62, 0.12, 0.07], [0.15, 0.55, 0.09, 0.1], [0.7, 0.66, 0.14, 0.06], [-0.1, 0.67, 0.07, 0.07]]) {
    p.push(cx(0x9a5e3a, TX + Math.sin(th) * 0.575, y, TZ - Math.cos(th) * 0.575, w, h, 0.012, [0, Math.PI - th, 0]));
  }
  p.push([GEO.anel, 0x4f2d1c, [TX, TOPO, TZ], [0.57, 0.57, 0.57], [Math.PI / 2, 0, 0]]);
  for (const [y, k] of [[0.14, 0.572], [0.4, 0.578], [0.8, 0.578]]) p.push([GEO.anelF, 0x5e3620, [TX, y, TZ], [k, k, k], [Math.PI / 2, 0, 0]]);
  for (let k = 0; k < 3; k++) { const a = k * 2.094 + 0.3; p.push(cx(0xa8553a, TX + Math.sin(a) * 0.42, 0.06, TZ - Math.cos(a) * 0.42, 0.26, 0.12, 0.2, [0, -a, 0])); }
  // grelha e os dois suportes do espeto, espeto com manivela
  for (let i = -3; i <= 3; i++) { const x = TX + i * 0.15, L = 2 * Math.sqrt(0.6 ** 2 - (i * 0.15) ** 2); p.push(cilZ(0x2e2e33, x, TOPO + 0.02, TZ, 0.014, L, GEO.cil6)); }
  for (const s of [-1, 1]) { p.push(cil(0x3a3a40, TX + s * 1.02, 0.68, TZ, 0.03, 1.36, GEO.cil6), cx(0x3a3a40, TX + s * 1.02, 1.34, TZ, 0.1, 0.03, 0.05)); }
  p.push(cilX(0xd2a86a, TX + 0.15, 1.27, TZ, 0.02, 2.3, GEO.cil6), cx(0x3a3a40, TX + 1.3, 1.27, TZ + 0.14, 0.04, 0.04, 0.32), esf(0x8a5a33, TX + 1.3, 1.27, TZ + 0.34, 0.05, 0.05, 0.08));
  // lenha empilhada e caixote de limões
  for (const [i, y, L] of [[0, 0.085, 0.9], [1, 0.085, 0.95], [2, 0.085, 0.85], [0.5, 0.23, 0.9], [1.5, 0.23, 0.92], [1, 0.37, 0.88]]) {
    const x = -1.9, z = 3.2 + i * 0.19;
    p.push(cilX(0x6a4630, x, y, z, 0.085, L), cilX(0xb48a58, x + L / 2, y, z, 0.07, 0.012), cilX(0xb48a58, x - L / 2, y, z, 0.07, 0.012));
  }
  p.push(cx(0x9c6a3c, 1.95, 0.12, 3.55, 0.8, 0.24, 0.55), cx(0x7a4c26, 1.95, 0.27, 3.55 - 0.27, 0.8, 0.1, 0.03), cx(0x7a4c26, 1.95, 0.27, 3.55 + 0.27, 0.8, 0.1, 0.03));
  for (let i = 0; i < 9; i++) p.push(esf(0xf6d83a, 1.7 + (i % 3) * 0.24, 0.3 + (i > 5 ? 0.09 : 0), 3.4 + Math.floor((i % 6) / 3) * 0.22, 0.09, 0.075, 0.075, undefined, GEO.bola));
  p.push(esf(0x3f8f4a, 1.82, 0.4, 3.5, 0.1, 0.02, 0.06, [0, 0.6, 0.2]));
  // cozinheira (camiseta branca, avental rosa liso, coque), braço direito é animado
  p.push(...posicionar(mulher({ camisa: 0xffffff, calca: 0x6b4c93, pele: PELES[2], cabelo: CABELOS[0], avental: ROSA, estilo: 'coque', bracoD: false }), [COZX, 0, COZZ], 1.1));
  // mesas, bancos e comensais
  p.push(...mesaComToalha(-4.4, 3.3, [[-0.3, 0.2, 0xff9fc4], [0.35, -0.2, 0xffd36a]]), ...mesaComToalha(4.4, 3.3, [[-0.35, 0.18, 0xffd36a], [0.4, 0.1, 0xff9fc4]]));
  for (const bx of [-4.4, 4.4]) p.push(...bancoLongo(bx, 2.45), ...bancoLongo(bx, 4.15));
  p.push(...sentada({ x: -4.9, ys: 0.48, z: 4.12, camisa: LILAS, pele: PELES[0], cabelo: CABELOS[1], estilo: 'rabos', maoZ: 3.55 }));
  p.push(...sentada({ x: 3.95, ys: 0.48, z: 4.12, camisa: ROSA, pele: PELES[3], cabelo: CABELOS[2], estilo: 'cacho', maoZ: 3.5 }));
  p.push(...sentada({ x: 4.85, ys: 0.48, z: 4.12, camisa: AGUA, pele: PELES[1], cabelo: CABELOS[0], estilo: 'coque', maoZ: 3.5 }));
  p.push(cx(0xf1ecf8, -3.7, 0.5, 2.46, 0.4, 0.09, 0.26), esf(LILAS, -3.7, 0.57, 2.46, 0.2, 0.08, 0.14)); // mochila lilás no banco
  // letreiro em dois postes de tora, vasos de flores
  for (const s of [-1, 1]) {
    p.push(cil(0x6e4a2a, s * 2.05, 1.8, 5.8, 0.1, 3.6), esf(0xc9a063, s * 2.05, 3.62, 5.8, 0.12, 0.08, 0.12));
    p.push(cil(0xc4673f, s * 2.7, 0.15, 5.5, 0.2, 0.3, GEO.tronco8), cil(0xa5502d, s * 2.7, 0.31, 5.5, 0.23, 0.05, GEO.cil16), esf(0x3f8f4a, s * 2.7, 0.55, 5.5, 0.3, 0.26, 0.3, undefined, GEO.cab));
    [[ROSA, -0.12, 0.7], [LILAS, 0.1, 0.78], [BRANCO, 0.0, 0.62], [LILAS, 0.2, 0.58], [ROSA, -0.2, 0.55]].forEach(([c, dx, y]) => p.push(esf(c, s * 2.7 + dx, y, 5.38, 0.07, 0.07, 0.05, undefined, GEO.bola)));
  }
  p.push(cx(0x5b3a1e, 0, 3.0, 5.84, 3.6, 0.98, 0.08), cx(0x7a4c26, 0, 3.53, 5.84, 3.7, 0.08, 0.1), cx(0x7a4c26, 0, 2.48, 5.84, 3.7, 0.08, 0.1));
  for (const s of [-1, 1]) { p.push(entre(0x5b3a1e, [s * 1.4, 3.5, 5.8], [s * 1.4, 3.85, 5.8], 0.02), esf(0xffe9a8, s * 1.4, 3.9, 5.8, 0.09, 0.09, 0.09, undefined, GEO.bola)); }
  const estatica = malhaDe(p, matCoresDuplo);
  grupo.add(estatica);
  const letreiro = placaTexto('peixe', ['PEIXE NO TAMBOR'], 3.5, 0.88, { fundo: '#a9733d', borda: '#5b3a1e', texto: '#ffe9f4', sombra: '#5a2a5e' });
  letreiro.position.set(0, 3.0, 5.79);
  grupo.add(letreiro);

  // brasa (sem luz: cores vivas, oscila)
  const rb = semente(21), brasas = [cil(0x5c1a10, TX, 0.72, TZ, 0.53, 0.04, GEO.cil16)];
  const QUENTE = [0xff5a14, 0xff8a1f, 0xffc23a, 0xe0300f, 0xff7a20];
  for (let i = 0; i < 11; i++) {
    const a = rb() * 6.28, d = Math.sqrt(rb()) * 0.4;
    brasas.push(esf(QUENTE[i % 5], TX + Math.cos(a) * d, 0.76 + rb() * 0.03, TZ + Math.sin(a) * d, 0.1 + rb() * 0.06, 0.05 + rb() * 0.03, 0.1 + rb() * 0.06, undefined, GEO.bola));
  }
  const matBrasa = new THREE.MeshBasicMaterial({ vertexColors: true });
  const brasa = new THREE.Mesh(juntar(brasas), matBrasa);
  brasa.frustumCulled = false;
  grupo.add(brasa);

  // peixe espetado (grupo que gira e pula)
  const matPeixe = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.55, metalness: 0.15 });
  const peixe = new THREE.Mesh(juntar(peixeEspeto()), matPeixe);
  peixe.castShadow = true;
  const peixeG = new THREE.Group(); peixeG.add(peixe); peixeG.position.set(TX, 1.27, TZ); peixeG.scale.setScalar(1.2);
  grupo.add(peixeG);

  // braço direito da cozinheira (pivô no ombro)
  const matBraco = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.8 });
  const braco = new THREE.Mesh(geometriaBraco(0xffffff, PELES[2], 0.66), matBraco);
  braco.position.set(COZX + 0.25 * 1.1, 1.36 * 1.1, COZZ);
  braco.scale.setScalar(1.1);
  grupo.add(braco);

  // fumaça fina e baixa, corações
  const matFumaca = new THREE.MeshStandardMaterial({ color: 0xeeeae6, transparent: true, opacity: 0.34, roughness: 1, depthWrite: false });
  const fumaca = instancias(new THREE.SphereGeometry(1, 7, 5), matFumaca, 8);
  fumaca.renderOrder = 2; grupo.add(fumaca);
  const matCor = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const coracoes = instancias(geometriaCoracao(), matCor, 3);
  [0xff5f9e, 0xc79bff, 0xff8fb8].forEach((c, i) => coracoes.setColorAt(i, new THREE.Color(c)));
  grupo.add(coracoes);

  // ─ animação ─
  let pulou = false, tPulo = -1, tBrasa = 0;
  const T = 5, REPOUSO = new THREE.Vector3(0.12, -1, -0.06).normalize();
  const ALVO = new THREE.Vector3(0.18, -0.35, -0.95).normalize(), _v = new THREE.Vector3();
  function animar(dt, t, ds, tocar) {
    // brasa: oscila e crepita
    matBrasa.color.setScalar(0.8 + 0.2 * (0.5 + 0.5 * Math.sin(t * 9.3 + Math.sin(t * 2.3) * 3)));
    brasa.scale.y = 1 + 0.15 * Math.sin(t * 7);
    if (ds >= -60 && ds <= 20) { tBrasa -= dt; if (tBrasa <= 0) { tocar?.('brasa'); tBrasa = 1.3; } } else tBrasa = 0;
    // pulinho de desenho animado ao passar
    if (ds < -22) pulou = false;
    if (!pulou && ds >= -8 && ds < 6) { pulou = true; tPulo = 0; }
    // a cozinheira vira o peixe de tempos em tempos
    const giro = Math.floor(t / T), ciclo = t - giro * T;
    const virar = suave(3.9, 4.7, ciclo), alcance = Math.sin(Math.PI * Math.min(1, Math.max(0, (ciclo - 3.3) / 1.7)));
    let ang = Math.PI * giro + Math.PI * virar + (ciclo < 3.5 ? 0.07 * Math.sin(t * 1.7) : 0);
    let y = 0, sy = 1, sxz = 1;
    if (tPulo >= 0) {
      tPulo += dt;
      if (tPulo < 0.16) { const k = Math.sin((Math.PI * tPulo) / 0.16); sy = 1 - 0.28 * k; sxz = 1 + 0.12 * k; }
      else if (tPulo < 0.96) {
        const u = (tPulo - 0.16) / 0.8;
        y = 1.0 * 4 * u * (1 - u);
        ang += -Math.PI * 2 * suave(0, 1, u);
        sy = 1 + 0.12 * Math.sin(Math.PI * u); sxz = 1 - 0.05 * Math.sin(Math.PI * u);
      } else if (tPulo < 1.3) { const k = Math.sin((Math.PI * (tPulo - 0.96)) / 0.34); sy = 1 - 0.2 * k; sxz = 1 + 0.1 * k; }
      else tPulo = -1;
    }
    peixeG.rotation.x = ang;
    peixeG.position.y = 1.27 + y;
    peixeG.scale.set(sxz * 1.2, sy * 1.2, sxz * 1.2);
    // braço da cozinheira: repouso, alcança o cabo, acompanha o giro
    _v.copy(REPOUSO).lerp(ALVO, alcance).normalize();
    braco.quaternion.setFromUnitVectors(_y, _v.negate());
    // fumaça: sobe devagar, abre e some
    for (let i = 0; i < 8; i++) {
      const ph = (t * 0.32 + i / 8) % 1;
      const s = (0.055 + ph * 0.12) * Math.min(1, ph * 8) * (1 - suave(0.7, 1, ph));
      poeInstancia(fumaca, i, TX - 0.3 + Math.sin(i * 2.1 + t * 0.9) * 0.1 - ph * 0.15, 1.15 + ph * 1.35, TZ - 0.12 + Math.cos(i * 1.7 + t * 0.6) * 0.08, s);
    }
    fumaca.instanceMatrix.needsUpdate = true;
    // corações saindo da cozinheira
    for (let i = 0; i < 3; i++) {
      const ph = (t * 0.42 + i / 3) % 1;
      const s = 0.22 * Math.min(1, ph * 6) * (1 - suave(0.8, 1, ph));
      poeInstancia(coracoes, i, COZX + 0.55 + Math.sin(ph * 6 + i * 2) * 0.18 + (i - 1) * 0.28, 1.95 + ph * 0.5, COZZ - 0.3, s, Math.sin(t * 2 + i) * 0.2);
    }
    coracoes.instanceMatrix.needsUpdate = true;
  }
  function descartar() { descartarGrupo(grupo); }
  return { grupo, animar, descartar, largura: 12.2, profundidade: 6.2, altura: 4.0 };
}

// ═══════════════════════════════════════════════════════════════════════════════════════════
// 2) PAMONHA DA CHEGADA
// ═══════════════════════════════════════════════════════════════════════════════════════════
function pamonha(x, y, z, cor = 0xb8c46a, ponta = 0xa1ad55) {
  const r = 0.07, comp = 0.26, p = [cilX(cor, x, y, z, r, comp)];
  for (const s of [-1, 1]) {
    p.push([GEO.tronco8, ponta, [x + s * (comp / 2 + 0.03), y, z], [r, 0.06, r], [0, 0, -s * Math.PI / 2]]);
    p.push(cilX(0x8a6a3a, x + s * (comp / 2 + 0.07), y, z, 0.036, 0.022, GEO.cil6)); // barbante
    p.push([GEO.cone6, 0xc9d17a, [x + s * (comp / 2 + 0.11), y, z], [0.05, 0.08, 0.05], [0, 0, s * Math.PI / 2]]); // pontinha de palha
  }
  return p;
}
// pamonha em pé (eixo y), para a pamonheira segurar erguida
function pamonhaEmPe(x, y, z) {
  const r = 0.075, comp = 0.28, p = [cil(0xbdc86c, x, y, z, r, comp)];
  for (const s of [-1, 1]) {
    p.push([GEO.tronco8, 0xa1ad55, [x, y + s * (comp / 2 + 0.03), z], [r, 0.06, r], [s < 0 ? Math.PI : 0, 0, 0]]);
    p.push(cil(0x8a6a3a, x, y + s * (comp / 2 + 0.07), z, 0.038, 0.022, GEO.cil6));
    p.push([GEO.cone6, 0xc9d17a, [x, y + s * (comp / 2 + 0.11), z], [0.055, 0.09, 0.055], [s < 0 ? 0 : Math.PI, 0, 0]]);
  }
  return p;
}
function espiga(base, topo) {
  const dx = topo[0] - base[0], dz = topo[2] - base[2], c = [base[0] + dx * 0.12, base[1] + (topo[1] - base[1]) * 0.12, base[2] + dz * 0.12];
  return [
    entre(0xf2c53a, base, topo, 0.045, GEO.cil), esf(0xffe07a, topo[0], topo[1], topo[2], 0.045, 0.04, 0.045, undefined, GEO.bola),
    entre(0x7fa845, c, [base[0] + dx * 0.55 + 0.05, base[1] + (topo[1] - base[1]) * 0.55, base[2] + dz * 0.55], 0.05, GEO.cone6),
    entre(0x6a9a38, c, [base[0] + dx * 0.5 - 0.05, base[1] + (topo[1] - base[1]) * 0.5, base[2] + dz * 0.5 - 0.04], 0.045, GEO.cone6)
  ];
}
function cesto(x, z, cor = 0xb98a4a) {
  const p = [[GEO.tubo, cor, [x, 0.17, z], [0.3, 0.34, 0.3]], cil(0x5a3a1e, x, 0.1, z, 0.28, 0.02, GEO.cil16), [GEO.anel, tom(cor, 0.75), [x, 0.34, z], [0.3, 0.3, 0.3], [Math.PI / 2, 0, 0]], [GEO.anel, tom(cor, 0.8), [x, 0.12, z], [0.3, 0.3, 0.3], [Math.PI / 2, 0, 0]]];
  for (let k = 0; k < 8; k++) {
    const a = (k / 8) * Math.PI * 2 + 0.3, R = 0.1 + (k % 2) * 0.04;
    p.push(...espiga([x + Math.cos(a) * 0.05, 0.28, z + Math.sin(a) * 0.05], [x + Math.cos(a) * R * 1.6, 0.7 + (k % 3) * 0.05, z + Math.sin(a) * R * 1.6]));
  }
  return p;
}

export function criarPamonha() {
  const grupo = new THREE.Group(); grupo.name = 'pamonha';
  const MAD = 0xe3bf86, MAD2 = 0xc99a5c, MAD3 = 0x9a6d3a, ALU = 0xe8ebee, YC = 1.05;
  const PX = 0.55, PZ = 1.85; // pamonheira
  const p = [];
  // carrinho de madeira clara: balcão com tábuas, tampo, rodas
  p.push(cx(MAD, 0, 0.7, 1.0, 3.8, 0.66, 0.9), cx(MAD2, 0, YC - 0.02, 1.0, 4.0, 0.07, 1.05), cx(MAD3, 0, 0.36, 1.0, 3.8, 0.06, 0.92));
  for (let i = -8; i <= 8; i++) p.push(cx(MAD2, i * 0.22, 0.7, 0.545, 0.012, 0.64, 0.01));
  for (const s of [-1, 1]) {
    p.push(cx(MAD3, s * 1.92, 0.7, 1.0, 0.08, 0.66, 0.92));
    const wx = s * 2.02;
    p.push([GEO.cil16, MAD3, [wx, 0.42, 1.0], [0.42, 0.07, 0.42], [0, 0, Math.PI / 2]], [GEO.cil16, 0xb5833f, [wx + s * 0.04, 0.42, 1.0], [0.34, 0.03, 0.34], [0, 0, Math.PI / 2]]);
    p.push([GEO.anel, 0x5a3a1e, [wx + s * 0.02, 0.42, 1.0], [0.43, 0.43, 0.43], [0, Math.PI / 2, 0]], cilX(0x4a3a2e, wx + s * 0.08, 0.42, 1.0, 0.07, 0.05, GEO.cil6));
    for (let k = 0; k < 3; k++) p.push(cx(0x7a4c26, wx + s * 0.045, 0.42, 1.0, 0.03, 0.8, 0.05, [(k * Math.PI) / 3, 0, 0]));
    // postes do toldo (frente baixa, fundo alto)
    p.push(cil(MAD3, s * 2.05, 1.3, 0.2, 0.05, 2.6, GEO.cil6), cil(MAD3, s * 2.05, 1.5, 2.5, 0.05, 3.0, GEO.cil6));
  }
  // toldo listrado lilás e branco, inclinado, com a barra recortada em ondas
  const n = 10, lg = 4.5 / n, incl = Math.atan2(0.45, 2.5);
  for (let k = 0; k < n; k++) {
    const x = -2.25 + (k + 0.5) * lg, cor = k % 2 ? BRANCO : LILAS;
    p.push(cx(cor, x, 2.83, 1.35, lg, 0.05, 2.54, [-incl, 0, 0]));
    p.push(cx(cor, x, 2.5, 0.08, lg, 0.18, 0.03), [GEO.cil16, cor, [x, 2.41, 0.08], [lg / 2, 0.03, lg / 2 * 0.62], [Math.PI / 2, 0, 0]]);
  }
  p.push(cx(MAD3, 0, 2.62, 0.1, 4.2, 0.07, 0.07), cx(MAD3, 0, 3.05, 2.5, 4.2, 0.07, 0.07));
  for (const s of [-1, 1]) {
    p.push(cil(MAD3, s * 2.05, 3.4, 2.5, 0.025, 0.7, GEO.cil6));
    p.push([GEO.tri, s < 0 ? ROSA : LILAS_ESC, [s * 2.05 + s * 0.02, 3.72, 2.5], [0.6, 0.38, 1], [0, Math.PI / 2, 0]]);
  }
  // panelão de alumínio liso com água fumegando, tampa encostada
  const potX = -1.05, potZ = 1.0;
  p.push([GEO.tubo, ALU, [potX, YC + 0.3, potZ], [0.42, 0.56, 0.42]], cil(ALU, potX, YC + 0.04, potZ, 0.4, 0.04, GEO.cil16), cil(0xe9d38a, potX, YC + 0.48, potZ, 0.39, 0.02, GEO.cil16));
  p.push([GEO.anel, 0xeef0f2, [potX, YC + 0.58, potZ], [0.43, 0.43, 0.43], [Math.PI / 2, 0, 0]], [GEO.anel, 0xb8bdc3, [potX, YC + 0.3, potZ], [0.425, 0.425, 0.425], [Math.PI / 2, 0, 0]]);
  for (const s of [-1, 1]) p.push([GEO.anel, 0x9aa0a6, [potX + s * 0.45, YC + 0.45, potZ], [0.1, 0.1, 0.1], [0, Math.PI / 2, 0]]);
  p.push(cil(0xe3e6ea, potX + 0.85, YC + 0.06, potZ + 0.12, 0.27, 0.04, GEO.cil16), cil(0xb8bdc3, potX + 0.85, YC + 0.1, potZ + 0.12, 0.05, 0.05, GEO.cil6)); // tampa deitada no balcão
  // bandeja com a pilha de pamonhas na palha
  const bx = 1.0, bz = 0.95;
  p.push(cx(0xc8a46a, bx, YC + 0.045, bz, 1.2, 0.04, 0.85), cx(0x7fb050, bx, YC + 0.075, bz, 1.1, 0.02, 0.75));
  const rp = semente(9);
  [[4, 0, -0.225, 0.15], [3, 0.125, -0.15, 0.15], [2, 0.25, -0.075, 0.15], [1, 0.375, 0, 0.15]].forEach(([n2, dy, z0, sp], li) => {
    for (let i = 0; i < n2; i++) p.push(...pamonha(bx + (rp() - 0.5) * 0.08, YC + 0.17 + dy, bz + z0 + i * sp, li % 2 ? 0xc5cf72 : 0xb8c46a, li % 2 ? 0xa9b55c : 0xa1ad55));
  });
  // cestos de espigas no chão e sacos de milho atrás
  p.push(...cesto(-2.85, 1.0), ...cesto(2.85, 1.05, 0xc29652));
  for (const [x, z] of [[-1.5, 2.45], [-0.95, 2.5], [-1.25, 2.3]]) p.push(esf(0xcdb078, x, 0.28, z, 0.3, 0.28, 0.22), cx(0x8a6a3a, x, 0.5, z, 0.3, 0.03, 0.03));
  p.push(esf(0xcdb078, -1.25, 0.58, 2.4, 0.28, 0.24, 0.2));
  // balões lilás e rosa amarrados no poste da esquerda
  [[-2.5, 2.55, 0.5, LILAS], [-2.3, 2.9, 0.65, ROSA], [-2.65, 2.75, 0.8, BRANCO]].forEach(([x, y, z, c]) => {
    p.push(esf(c, x, y, z, 0.17, 0.21, 0.17), [GEO.cone6, c, [x, y - 0.22, z], [0.04, 0.05, 0.04], [Math.PI, 0, 0]], entre(0xdddddd, [x, y - 0.24, z], [-2.05, 1.5, 0.2], 0.006));
  });
  // pamonheira: blusa rosa, avental branco, lenço lilás de bolinhas
  p.push(...posicionar(mulher({ camisa: ROSA, calca: 0x5a4a78, pele: PELES[1], cabelo: CABELOS[2], avental: BRANCO, estilo: 'lenco', lenco: LILAS_ESC, bracoD: false }), [PX, 0, PZ], 1.08));
  const estatica = malhaDe(p, matCoresDuplo);
  grupo.add(estatica);
  const plaquinha = placaTexto('pamonha', ['PAMONHA', 'QUENTINHA'], 2.5, 0.6, { fundo: '#b992ec', borda: '#7a4fc4', texto: '#fffaf0', sombra: '#5c2f9e' });
  plaquinha.position.set(0, 0.7, 0.535);
  grupo.add(plaquinha);

  // braço direito com a pamonha na mão
  const matBraco = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.8 });
  const braco = new THREE.Mesh(geometriaBraco(ROSA, PELES[1], 0.66, posicionar(pamonhaEmPe(0, 0, 0), [0.0, -0.82, 0], 1.4)), matBraco);
  braco.position.set(PX + 0.25 * 1.08, 1.36 * 1.08, PZ);
  braco.scale.setScalar(1.08);
  grupo.add(braco);
  // vapor do panelão
  const matVapor = new THREE.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: 0.45, roughness: 1, depthWrite: false });
  const vapor = instancias(new THREE.SphereGeometry(1, 8, 6), matVapor, 6);
  vapor.renderOrder = 2; grupo.add(vapor);

  const REP = new THREE.Vector3(0.3, -0.5, -0.78).normalize(), ALTO = new THREE.Vector3(0.55, 0.62, -0.5).normalize(), _v = new THREE.Vector3();
  let pregao = false;
  function animar(dt, t, ds, tocar) {
    if (ds < -50) pregao = false;
    if (!pregao && ds >= -35 && ds < 10) { pregao = true; tocar?.('pregao'); }
    const subir = suave(-22, -16, ds) * (1 - suave(2, 8, ds));
    _v.copy(REP).lerp(ALTO, subir);
    _v.x += 0.3 * subir * Math.sin(t * 9);
    _v.z += 0.1 * subir * Math.cos(t * 9);
    braco.quaternion.setFromUnitVectors(_y, _v.normalize().negate());
    for (let i = 0; i < 6; i++) {
      const ph = (t * 0.4 + i / 6) % 1;
      const s = (0.08 + ph * 0.14) * Math.min(1, ph * 6) * (1 - suave(0.65, 1, ph));
      poeInstancia(vapor, i, potX + Math.sin(i * 2.3 + t) * 0.1 + ph * 0.1, YC + 0.65 + ph * 0.9, potZ + Math.cos(i * 1.9 + t * 0.8) * 0.08, s);
    }
    vapor.instanceMatrix.needsUpdate = true;
  }
  function descartar() { descartarGrupo(grupo); }
  return { grupo, animar, descartar, largura: 6.9, profundidade: 3.0, altura: 3.8 };
}

// ═══════════════════════════════════════════════════════════════════════════════════════════
// 3) MINI-ENGENHO DE CANA
// ═══════════════════════════════════════════════════════════════════════════════════════════
function colmo(base, topo, cor, raio = 0.032, nos = 2) {
  const p = [entre(cor, base, topo, raio)];
  const dx = topo[0] - base[0], dy = topo[1] - base[1], dz = topo[2] - base[2], L = Math.hypot(dx, dy, dz);
  for (let i = 1; i <= nos; i++) {
    const k = i / (nos + 1), c = [base[0] + dx * k, base[1] + dy * k, base[2] + dz * k], u = 0.012 / L;
    p.push(entre(tom(cor, 0.72), [c[0] - dx * u, c[1] - dy * u, c[2] - dz * u], [c[0] + dx * u, c[1] + dy * u, c[2] + dz * u], raio * 1.28));
  }
  return p;
}
const CANAS = [0xb9c24b, 0xa5b840, 0xc9cd5a, 0xaebd44];
function feixeEmPe(x, z, h, n, folhas = true) {
  const p = [], r = semente(Math.floor(x * 100 + z * 10 + 77));
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2 + r() * 0.4, rb = 0.05 + (i % 3) * 0.035, rt = 0.12 + r() * 0.1, hh = h * (0.88 + r() * 0.2);
    const topo = [x + Math.cos(a) * rt, hh, z + Math.sin(a) * rt];
    p.push(...colmo([x + Math.cos(a) * rb, 0, z + Math.sin(a) * rb], topo, CANAS[i % 4]));
    if (folhas && i % 2 === 0) for (let l = 0; l < 2; l++) p.push(entre(0x6faa3c, topo, [topo[0] + Math.cos(a + l * 1.4) * 0.34, topo[1] + 0.2 - l * 0.12, topo[2] + Math.sin(a + l * 1.4) * 0.34], 0.035, GEO.cone));
  }
  p.push([GEO.tubo, 0xb8905a, [x, h * 0.32, z], [0.12, 0.07, 0.12]], [GEO.tubo, 0xb8905a, [x, h * 0.55, z], [0.14, 0.06, 0.14]]);
  return p;
}
function chamine(x, z) {
  const p = [], T1 = 0xa9482f, T2 = 0xb95a3b, CL = 0xd7a27a;
  p.push(cx(T1, x, 0.55, z, 1.36, 1.1, 1.36), cx(tom(T1, 0.8), x, 1.15, z, 1.5, 0.12, 1.5), cx(T2, x, 1.4, z, 1.0, 0.4, 1.0), cx(tom(T1, 0.8), x, 1.62, z, 1.1, 0.08, 1.1));
  p.push(cx(0x2a1d1a, x, 0.4, z - 0.69, 0.42, 0.8, 0.02), cilZ(0x2a1d1a, x, 0.8, z - 0.69, 0.21, 0.02, GEO.cil16));
  for (const s of [-1, 1]) p.push(cx(CL, x + s * 0.69, 0.55, z - 0.4, 0.04, 1.0, 0.1), cx(CL, x + s * 0.69, 0.55, z + 0.4, 0.04, 1.0, 0.1));
  const rb = 0.58, rt = 0.4, y0 = 1.66, y1 = 4.78, H = y1 - y0;
  p.push([new THREE.CylinderGeometry(rt, rb, 1, 12), T2, [x, (y0 + y1) / 2, z], [1, H, 1]]);
  for (let k = 0; k < 6; k++) {
    const y = y0 + 0.35 + k * 0.5, rr = rb + (rt - rb) * ((y - y0) / H) + 0.012;
    p.push(cil(k % 2 ? CL : T1, x, y, z, rr, 0.1, GEO.cil16));
  }
  p.push(cil(tom(T1, 0.75), x, y1 + 0.04, z, 0.52, 0.18, GEO.cil16), cil(0x3a1c14, x, y1 + 0.145, z, 0.38, 0.03, GEO.cil16));
  return p;
}
function criancaCorpo({ camisa, calca, pele, sapato = 0xf4f1f8, y0 = 0 }) {
  const p = [];
  for (const s of [-1, 1]) p.push(cil(pele, s * 0.085, y0 + 0.22, 0, 0.062, 0.44), cil(0xf4f1f8, s * 0.085, y0 + 0.1, 0, 0.068, 0.12, GEO.cil6), esf(sapato, s * 0.085, y0 + 0.04, -0.035, 0.08, 0.045, 0.125, undefined, GEO.bola));
  p.push(esf(calca, 0, y0 + 0.5, 0, 0.19, 0.15, 0.14), esf(camisa, 0, y0 + 0.72, 0, 0.19, 0.22, 0.135), cil(pele, 0, y0 + 0.92, 0, 0.045, 0.1, GEO.cil6));
  return p;
}
const HEAD_R = 0.2, KY = 1.1; // altura do centro da cabeça das crianças

export function criarMiniEngenho() {
  const grupo = new THREE.Group(); grupo.name = 'miniEngenho';
  const MAD = 0x8a5a33, MAD_CL = 0xb98a56, FERRO = 0x6b7077, FERRO_CL = 0x9097a0;
  const ZC = 2.5, YT = 1.1, YB = 0.82, MESA = 0.56; // z do volante, altura do rolo de cima e de baixo, altura da mesa
  const p = [];
  // mesa de toras sob a moenda
  for (const [dx, dz] of [[-0.85, 2.58], [0.85, 2.58], [-0.85, 3.82], [0.85, 3.82]]) p.push(cil(MAD, dx, MESA / 2, dz, 0.075, MESA), cil(MAD_CL, dx, MESA + 0.002, dz, 0.06, 0.01));
  p.push(cx(MAD_CL, 0, MESA - 0.03, 3.2, 1.9, 0.08, 1.36), cx(MAD, 0, MESA - 0.1, 3.2, 1.7, 0.05, 0.08));
  // dois pórticos de toras (frente e fundo) e vigas ligando os dois, rolo de baixo de ferro
  for (const z of [2.62, 3.7]) {
    for (const s of [-1, 1]) {
      p.push(cil(MAD, s * 0.32, (MESA + 1.55) / 2, z, 0.07, 1.55 - MESA), cx(0x4a4d55, s * 0.22, YT, z, 0.14, 0.16, 0.13), cx(0x4a4d55, s * 0.22, YB, z, 0.14, 0.16, 0.13));
      p.push(cilZ(MAD, s * 0.32, 1.55, 3.16, 0.065, 1.2));
    }
    p.push(cilX(MAD, 0, 1.55, z, 0.065, 0.78), cilX(MAD_CL, 0, 0.62, z, 0.05, 0.64));
  }
  p.push(entre(MAD, [-0.32, 0.65, 2.62], [-0.55, 0.48, 2.45], 0.04), entre(MAD, [0.32, 0.65, 2.62], [0.55, 0.48, 2.45], 0.04));
  p.push(cilZ(FERRO, 0, YB, 3.17, 0.14, 1.34, GEO.cil16), cilZ(FERRO_CL, 0, YB, 2.62, 0.15, 0.05, GEO.cil16), cilZ(FERRO_CL, 0, YB, 3.7, 0.15, 0.05, GEO.cil16));
  p.push(cilZ(0x3a3d44, 0, YB, 2.47, 0.04, 0.2), cilZ(0x3a3d44, 0, YB, 3.88, 0.04, 0.2));
  // calha do caldo sob os rolos e bica de bambu para o jarro
  p.push(cx(0xa77c48, 0, MESA + 0.03, 3.17, 0.62, 0.05, 1.2), cx(0xa77c48, 0, MESA + 0.1, 2.58, 0.62, 0.12, 0.04), cx(0xa77c48, 0, MESA + 0.1, 3.76, 0.62, 0.12, 0.04));
  p.push(cilX(0xc8c46a, 0.62, MESA + 0.09, 3.17, 0.06, 1.3), cilX(0xa8a350, 0.5, MESA + 0.09, 3.17, 0.068, 0.04), cilX(0xa8a350, 0.9, MESA + 0.09, 3.17, 0.068, 0.04), cilX(0x9aa05a, 1.28, MESA + 0.09, 3.17, 0.064, 0.05));
  // bandeja de entrada com colmos entrando pelos rolos, bagaço saindo do outro lado
  p.push(cx(MAD_CL, -0.72, 0.92, 3.17, 0.9, 0.04, 0.5), cx(MAD, -0.72, 0.98, 2.94, 0.9, 0.1, 0.03), cx(MAD, -0.72, 0.98, 3.4, 0.9, 0.1, 0.03));
  for (const [dz, dy] of [[-0.14, 0], [0.0, 0.0], [0.15, 0.0]]) p.push(...colmo([-1.7, 0.99 + dy, 3.17 + dz], [-0.05, 0.99 + dy + 0.01, 3.17 + dz], CANAS[Math.round(dz * 10 + 1) % 4], 0.032, 2));
  p.push(esf(0xe0d88a, 0.34, 0.9, 3.17, 0.13, 0.05, 0.22), esf(0xcfc56e, 0.4, 0.86, 3.1, 0.1, 0.04, 0.12));
  // jarro de barro com o caldo, e jarra de vidro verde-clara na mesa
  const jx = 1.28, jz = 3.17;
  p.push([GEO.tronco8, 0xb9663a, [jx, 0.15, jz], [0.2, 0.3, 0.2], [Math.PI, 0, 0]], cil(0xd9a05c, jx, 0.31, jz, 0.17, 0.03, GEO.cil16), cil(0xd7d487, jx, 0.3, jz, 0.15, 0.02, GEO.cil16), [GEO.anel, 0x9a5430, [jx + 0.2, 0.2, jz], [0.1, 0.1, 0.1], [0, Math.PI / 2, 0]]);
  p.push(cil(0xdff0e2, 0.55, MESA + 0.2, 3.62, 0.1, 0.34, GEO.cil16), cil(0xcfd989, 0.55, MESA + 0.17, 3.62, 0.092, 0.26, GEO.cil16), [GEO.anel, 0xdff0e2, [0.66, MESA + 0.25, 3.62], [0.07, 0.07, 0.07], [0, Math.PI / 2, 0]]);
  p.push(cil(0xcfe9e0, 0.8, MESA + 0.1, 3.62, 0.05, 0.14, GEO.cil6));
  // fio do caldo (fino, fixo; as gotas animadas descem por cima)
  p.push(entre(0xdede9a, [1.28, MESA + 0.1, 3.17], [1.28, 0.31, 3.17], 0.011, GEO.cil6));
  // plataforma de madeira e caixote onde o menino da manivela pisa
  p.push(cx(0xb98a56, 0.44, 0.1, 2.25, 0.62, 0.2, 0.62), cx(0x8a5a33, 0.44, 0.205, 2.25, 0.66, 0.02, 0.66));
  // feixes de cana em pé e deitados, barril
  p.push(...feixeEmPe(-3.1, 4.3, 1.95, 10), ...feixeEmPe(-1.95, 4.65, 1.7, 8), ...feixeEmPe(2.6, 4.5, 1.8, 9));
  p.push(...feixeEmPe(5.0, 3.3, 1.6, 8), ...feixeEmPe(5.5, 3.9, 1.85, 9));
  const rl = semente(33);
  [[4, 0, -0.17, 0.115], [3, 0.1, -0.12, 0.115], [2, 0.2, -0.06, 0.115]].forEach(([n, dy, z0, sp]) => {
    for (let i = 0; i < n; i++) { const L = 1.6 + rl() * 0.3, x0 = -3.3 + rl() * 0.2; p.push(...colmo([x0, 0.05 + dy, 2.85 + z0 + i * sp], [x0 + L, 0.05 + dy + 0.012, 2.85 + z0 + i * sp + 0.02], CANAS[(i + Math.floor(dy * 10)) % 4], 0.034, 2)); }
  });
  p.push([GEO.tubo, 0x7a4c26, [4.7, 0.4, 1.4], [0.34, 0.8, 0.34]], cil(0xd7d487, 4.7, 0.7, 1.4, 0.32, 0.02, GEO.cil16));
  for (const y of [0.15, 0.65]) p.push([GEO.anel, 0x4a4d55, [4.7, y, 1.4], [0.345, 0.345, 0.345], [Math.PI / 2, 0, 0]]);
  // chaminé de tijolinho de enfeite
  p.push(...chamine(-5.3, 5.5));
  // placa em dois postes, na frente
  for (const s of [-1, 1]) p.push(cil(MAD, 3.0 + s * 0.98, 1.1, 0.9, 0.07, 2.2));
  p.push(cx(0x5b3a1e, 3.0, 1.62, 0.94, 2.0, 1.04, 0.07));
  // bandeirolas lilás e rosa num varal baixo entre quatro postes do próprio engenho
  const POSTES = [[-4.3, 4.9], [4.3, 4.9], [4.3, 1.5], [-4.3, 1.5]], TOPO_P = 2.42, SAG = 0.32;
  for (const [x, z] of POSTES) p.push(cil(MAD, x, TOPO_P / 2, z, 0.05, TOPO_P), esf(LILAS, x, TOPO_P + 0.06, z, 0.07, 0.07, 0.07, undefined, GEO.bola));
  const CF = [0xd9b8ff, 0xffa8cc, 0xffffff, 0xa8ffe8, 0xc9a2ff, 0xffd0e4];
  let nf = 0;
  const pb = [];
  const varal = ([x0, z0], [x1, z1]) => {
    const Lg = Math.hypot(x1 - x0, z1 - z0), nF = Math.round(Lg / 0.55), giro = Math.abs(x1 - x0) > Math.abs(z1 - z0) ? 0 : Math.PI / 2;
    const ponto = (u) => [lerp(x0, x1, u), TOPO_P - SAG * 4 * u * (1 - u), lerp(z0, z1, u)];
    for (let i = 0; i < nF * 2; i++) p.push(entre(0x7a5a3a, ponto(i / (nF * 2)), ponto((i + 1) / (nF * 2)), 0.01));
    for (let i = 0; i < nF; i++) { const q = ponto((i + 0.5) / nF); pb.push([GEO.tri, CF[nf++ % CF.length], [q[0], q[1], q[2]], [0.38, 0.32, 1], [0, giro, 0]]); }
  };
  varal(POSTES[3], POSTES[0]); varal(POSTES[0], POSTES[1]); varal(POSTES[1], POSTES[2]);
  // meninos (corpo): A (manivela, de perfil olhando a rua), B (palmas), C (pulando; mesh à parte)
  const A = { x: 0.44, z: 2.25 };
  p.push(...girarY(criancaCorpo({ camisa: LILAS, calca: 0x4c5f9a, pele: PELES[2], y0: 0.21 }), [A.x, 0, A.z], Math.PI / 2));
  p.push(...cabeca(A.x, 0.21 + KY, A.z, { pele: PELES[2], cabelo: CABELOS[2], r: HEAD_R, estilo: 'cacho' }));
  const B = { x: 1.95, z: 1.55 };
  p.push(...posicionar(criancaCorpo({ camisa: ROSA, calca: 0x6a4c93, pele: PELES[0] }), [B.x, 0, B.z]), ...cabeca(B.x, KY, B.z, { pele: PELES[0], cabelo: CABELOS[1], r: HEAD_R, estilo: 'rabos', laco: LILAS }));
  const estatica = malhaDe(p, matCoresDuplo);
  grupo.add(estatica);
  const bandeirolas = new THREE.Mesh(juntar(pb), new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide }));
  bandeirolas.name = 'bandeirolas';
  grupo.add(bandeirolas);
  const placa = placaTexto('engenho', ['ENGENHO', 'DE CANA'], 1.88, 0.92, { fundo: '#c9975a', borda: '#5b3a1e', texto: '#fffaf0', sombra: '#3f6a2a' });
  placa.position.set(3.0, 1.62, 0.895);
  grupo.add(placa);

  // rotor: rolo de cima, volante com raios e a manivela com pegador (gira em z em torno de (0, YT, ZC))
  const R = 0.22, rt = [];
  rt.push(cilZ(0xb98a56, 0, 0, 0.7, 0.145, 1.36, GEO.cil16), cilZ(FERRO_CL, 0, 0, 0.12, 0.155, 0.05, GEO.cil16), cilZ(FERRO_CL, 0, 0, 1.2, 0.155, 0.05, GEO.cil16), cilZ(0xb8905a, 0, 0, 0.15, 0.04, 0.34));
  rt.push(cilZ(0x7a4c26, 0, 0, 0.0, 0.07, 0.12, GEO.cil16), [GEO.anel, FERRO, [0, 0, 0.0], [0.34, 0.34, 0.5]]);
  for (let k = 0; k < 3; k++) rt.push(cx(0x9a6a3c, 0, 0, 0.0, 0.64, 0.045, 0.04, [0, 0, (k * Math.PI) / 3]));
  rt.push(cx(0x7a4c26, R / 2, 0, -0.06, R + 0.06, 0.06, 0.04), cilZ(0x7a4c26, R, 0, -0.14, 0.03, 0.2, GEO.cil6), cilZ(0xff8fb8, R, 0, -0.27, 0.042, 0.1, GEO.cil6));
  rt.push(cx(0x7a4c26, -R * 0.45, 0, -0.06, R * 0.9, 0.05, 0.04), esf(0x6b7077, -R * 0.82, 0, -0.07, 0.07, 0.07, 0.04));
  const matRotor = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.75 });
  const rotor = new THREE.Mesh(juntar(rt), matRotor);
  rotor.position.set(0, YT, ZC); rotor.castShadow = true;
  grupo.add(rotor);

  // menino C: pula com os braços para cima
  const C = { x: -1.15, z: 1.2 };
  const cp = [...criancaCorpo({ camisa: AGUA, calca: 0x3f5a8a, pele: PELES[1] }), ...cabeca(0, KY, 0, { pele: PELES[1], cabelo: CABELOS[0], r: HEAD_R, estilo: 'curto' })];
  for (const s of [-1, 1]) cp.push(entre(AGUA, [s * 0.19, 0.82, 0], [s * 0.36, 1.04, -0.04], 0.06), entre(PELES[1], [s * 0.36, 1.04, -0.04], [s * 0.48, 1.3, -0.06], 0.052), esf(PELES[1], s * 0.48, 1.33, -0.06, 0.062, 0.062, 0.062, undefined, GEO.bola));
  const meninoC = new THREE.Mesh(juntar(cp), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.8 }));
  meninoC.position.set(C.x, 0, C.z); meninoC.castShadow = true;
  grupo.add(meninoC);

  // braços animados com cotovelo (IK de dois ossos): A direito na manivela, A esquerdo balançando, B batendo palmas
  const bracos = criarBracos([[LILAS, PELES[2]], [LILAS, PELES[2]], [ROSA, PELES[0]], [ROSA, PELES[0]]]);
  grupo.add(bracos.malha);
  const ombroAD = new THREE.Vector3(A.x, 0.21 + 0.84, A.z - 0.17), ombroAE = new THREE.Vector3(A.x, 0.21 + 0.84, A.z + 0.17);
  const ombroBE = new THREE.Vector3(B.x - 0.19, 0.84, B.z), ombroBD = new THREE.Vector3(B.x + 0.19, 0.84, B.z);
  const alvo = new THREE.Vector3(), polo = new THREE.Vector3();

  // gotas do caldo caindo da bica no jarro
  const matGota = new THREE.MeshStandardMaterial({ color: 0xf4f2b0, roughness: 0.3, emissive: 0x5a5a20 });
  const gotas = instancias(new THREE.SphereGeometry(1, 6, 5), matGota, 5);
  grupo.add(gotas);

  let tMan = 0;
  function animar(dt, t, ds, tocar) {
    const fi = t * 3.2;
    rotor.rotation.z = fi;
    if (ds >= -50 && ds <= 10) { tMan -= dt; if (tMan <= 0) { tocar?.('manivela'); tMan = 1.0; } } else tMan = 0;
    // menino A: mão no pegador (acompanha a manivela), outra mão balançando
    alvo.set(R * Math.cos(fi), YT + R * Math.sin(fi), ZC - 0.27);
    polo.set(0.2, -1, -0.3);
    bracos.por(0, ombroAD, alvo, 0.34, 0.34, polo);
    alvo.set(A.x + 0.05, 0.21 + 0.55 + 0.05 * Math.sin(t * 3.2), A.z + 0.22);
    polo.set(0.3, -0.6, 0.8);
    bracos.por(1, ombroAE, alvo, 0.34, 0.34, polo);
    // menino B: palmas (as mãos se afastam e se juntam), cotovelos para fora
    const ab = 0.04 + 0.2 * (0.5 + 0.5 * Math.cos(t * 11)), subida = 0.04 * Math.sin(t * 11);
    alvo.set(B.x - ab, 0.95 + subida, B.z - 0.3); polo.set(-1, -0.7, 0.2);
    bracos.por(2, ombroBE, alvo, 0.3, 0.3, polo);
    alvo.set(B.x + ab, 0.95 + subida, B.z - 0.3); polo.set(1, -0.7, 0.2);
    bracos.por(3, ombroBD, alvo, 0.3, 0.3, polo);
    bracos.fim();
    // menino C: pulinhos
    const u = (t * 2.4) % 1, h = 0.28 * 4 * u * (1 - u);
    meninoC.position.y = h;
    meninoC.scale.set(1 + (u < 0.1 || u > 0.9 ? 0.05 : 0), u < 0.1 || u > 0.9 ? 0.93 : 1, 1);
    // gotas: descem pelo fio
    for (let i = 0; i < 5; i++) {
      const ph = (t * 1.6 + i / 5) % 1;
      poeInstancia(gotas, i, jx, lerp(MESA + 0.1, 0.32, ph * ph * 0.5 + ph * 0.5), jz, 0.022, 0, 0.035);
    }
    gotas.instanceMatrix.needsUpdate = true;
  }
  function descartar() { descartarGrupo(grupo); }
  return { grupo, animar, descartar, largura: 12.6, profundidade: 6.4, altura: 5.1 };
}

// braços com cotovelo: prismas hexagonais entre ombro–cotovelo–mão e um cubinho de mão, reescritos a cada quadro (1 desenho)
function criarBracos(cores) {
  const n = cores.length, V = n * 108;
  const pos = new Float32Array(V * 3), col = new Float32Array(V * 3), c = new THREE.Color();
  cores.forEach(([manga, pele], i) => {
    for (let v = 0; v < 108; v++) {
      c.set(v < 36 ? manga : pele);
      const o = (i * 108 + v) * 3; col[o] = c.r; col[o + 1] = c.g; col[o + 2] = c.b;
    }
  });
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3).setUsage(THREE.DynamicDrawUsage));
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
  const malha = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.8, side: THREE.DoubleSide }));
  malha.frustumCulled = false; malha.castShadow = true;
  const dir = new THREE.Vector3(), u = new THREE.Vector3(), w = new THREE.Vector3(), hlp = new THREE.Vector3(), cotovelo = new THREE.Vector3(), mao = new THREE.Vector3();
  const anelA = Array.from({ length: 6 }, () => new THREE.Vector3()), anelB = Array.from({ length: 6 }, () => new THREE.Vector3());
  const ponta = (arr, o, v) => { arr[o] = v.x; arr[o + 1] = v.y; arr[o + 2] = v.z; };
  function prisma(off, a, b, ra, rb) {
    dir.subVectors(b, a); if (dir.lengthSq() < 1e-8) dir.set(0, -1, 0); dir.normalize();
    hlp.set(Math.abs(dir.y) < 0.9 ? 0 : 1, Math.abs(dir.y) < 0.9 ? 1 : 0, 0);
    u.crossVectors(dir, hlp).normalize(); w.crossVectors(dir, u);
    for (let k = 0; k < 6; k++) {
      const an = (k / 6) * Math.PI * 2, cs = Math.cos(an), sn = Math.sin(an);
      anelA[k].copy(a).addScaledVector(u, cs * ra).addScaledVector(w, sn * ra);
      anelB[k].copy(b).addScaledVector(u, cs * rb).addScaledVector(w, sn * rb);
    }
    let o = off * 3;
    for (let k = 0; k < 6; k++) {
      const k2 = (k + 1) % 6;
      for (const v of [anelA[k], anelA[k2], anelB[k2], anelA[k], anelB[k2], anelB[k]]) { ponta(pos, o, v); o += 3; }
    }
  }
  function cubo(off, m, h) {
    const f = [[-1, -1, -1], [1, -1, -1], [1, 1, -1], [-1, 1, -1], [-1, -1, 1], [1, -1, 1], [1, 1, 1], [-1, 1, 1]];
    const tris = [[0, 1, 2], [0, 2, 3], [4, 6, 5], [4, 7, 6], [0, 4, 5], [0, 5, 1], [3, 2, 6], [3, 6, 7], [0, 3, 7], [0, 7, 4], [1, 5, 6], [1, 6, 2]];
    let o = off * 3;
    for (const t3 of tris) for (const idx of t3) { const q = f[idx]; pos[o++] = m.x + q[0] * h; pos[o++] = m.y + q[1] * h; pos[o++] = m.z + q[2] * h; }
  }
  const _s = new THREE.Vector3();
  return {
    malha,
    // braço `i` do ombro S até o alvo T, ossos l1 e l2; `polo` diz para onde o cotovelo dobra
    por(i, S, T, l1, l2, polo) {
      _s.subVectors(T, S);
      let d = Math.max(0.05, Math.min(_s.length(), l1 + l2 - 0.002));
      dir.copy(_s).normalize();
      const a = (l1 * l1 - l2 * l2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, l1 * l1 - a * a));
      hlp.copy(polo).addScaledVector(dir, -polo.dot(dir)).normalize();
      cotovelo.copy(S).addScaledVector(dir, a).addScaledVector(hlp, h);
      mao.copy(S).addScaledVector(dir, d);
      const base = i * 108;
      prisma(base, S, cotovelo, 0.062, 0.056);
      prisma(base + 36, cotovelo, mao, 0.054, 0.048);
      cubo(base + 72, mao, 0.055);
    },
    fim() { geo.attributes.position.needsUpdate = true; geo.computeVertexNormals(); }
  };
}
