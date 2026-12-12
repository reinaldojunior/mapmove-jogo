// A fazenda da Rústica na prévia nova: as mesmas peças, posições e regras do jogo (src/fazenda.js, src/fazendaModelos.js,
// src/poeira.js, src/quadrupede.js), postas no relevo real. O corredor da prévia desvia sozinho (como o cavaleiro
// batedor do jogo) e pula as galinhas; não tem pontos nem penalidade.
//  Paradas: arco de largada, estacas de km, placa da Rota dos Cavaleiros com dormentes e trilho, torres e cabos da linha
//  de transmissão, ponte de tábua no córrego, carreadores com porteira, poças de lama e gado pastando atrás da cerca.
//  Com movimento: cavaleiro batedor na frente, cavaleiros acenando na trilha, trator cruzando, vaca (e bezerro) na
//  estrada, quero-quero perseguindo, galinhas-d'angola atravessando em fila, poeira, fumaça e respingo de barro.
import * as THREE from 'three';
import { clone as clonarComOssos } from 'three/addons/utils/SkeletonUtils.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import * as FZ from '../src/fazenda.js';
import * as FM from '../src/fazendaModelos.js';
import { animarQuadrupede } from '../src/quadrupede.js';
import { criarPoeira, MAX_POR_NIVEL } from '../src/poeira.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/addons/loaders/DRACOLoader.js';
import { rigarVaqueiro, animarVaqueiro } from './vaqueiro.js';

const PELES = [0xf1c27d, 0xe0ac69, 0xc68642, 0x8d5524, 0x5c3a1e];
const PELAGENS_TRILHA = ['alazao', 'tordilho', 'baio', 'preto'];
const EIXO_Y = new THREE.Vector3(0, 1, 0);
// sorteio repetível por posição (mesma cena a cada carga)
const sorteio = (a, b = 0) => { const x = Math.sin(a * 12.9898 + b * 78.233) * 43758.5453; return x - Math.floor(x); };

// metros por grau no meio da área (WGS84): a mesma projeção local dos dados (x leste, z sul)
function projecao(lat0, lon0) {
  const f = (lat0 * Math.PI) / 180;
  const my = 111132.92 - 559.82 * Math.cos(2 * f) + 1.175 * Math.cos(4 * f), mx = 111412.84 * Math.cos(f) - 93.5 * Math.cos(3 * f);
  return (lat, lon) => ({ x: (lon - lon0) * mx, z: -(lat - lat0) * my });
}

function texTexto(txt, { w = 512, h = 128, fundo = '#a8774a', cor = '#3b2414', tam = 72 } = {}) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d');
  g.fillStyle = fundo; g.fillRect(0, 0, w, h);
  // veio da madeira
  g.globalAlpha = 0.12; g.strokeStyle = '#000';
  for (let y = 6; y < h; y += 9) { g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(w * 0.3, y + 3, w * 0.6, y - 3, w, y + 1); g.stroke(); }
  g.globalAlpha = 1; g.fillStyle = cor;
  g.font = `800 ${tam}px "Baloo 2", system-ui, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText(txt, w / 2, h / 2 + 4);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  return t;
}
const matCor = new Map();
const mat = (cor) => { if (!matCor.has(cor)) matCor.set(cor, new THREE.MeshStandardMaterial({ color: cor, roughness: 0.85 })); return matCor.get(cor); };
const caixa = (m, x, y, z, sx, sy, sz) => { const o = new THREE.Mesh(new THREE.BoxGeometry(sx, sy, sz), m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; return o; };
const cilindro = (m, x, y, z, r, h, seg = 8) => { const o = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, seg), m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; return o; };
const tabuaComTexto = (w, h, texto, op) => {
  const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.06), new THREE.MeshStandardMaterial({ map: texTexto(texto, { w: 512, h: Math.round((512 * h) / w), ...op }), roughness: 0.9 }));
  o.castShadow = true; return o;
};

// junta as peças sem textura numa malha só com cor por vértice (1 desenho); as com textura ficam à parte
const matVertice = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.82 });
function achatar(grupo) {
  grupo.updateMatrixWorld(true);
  const inv = grupo.matrixWorld.clone().invert(), geos = [], comTextura = [];
  grupo.traverse((o) => {
    if (!o.isMesh) return;
    if (o.material.map) { comTextura.push(o); return; }
    const g = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone();
    for (const k of Object.keys(g.attributes)) if (k !== 'position' && k !== 'normal') g.deleteAttribute(k);
    g.applyMatrix4(new THREE.Matrix4().multiplyMatrices(inv, o.matrixWorld));
    const cor = o.material.color, n = g.attributes.position.count, c = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) { c[i * 3] = cor.r; c[i * 3 + 1] = cor.g; c[i * 3 + 2] = cor.b; }
    g.setAttribute('color', new THREE.BufferAttribute(c, 3)); geos.push(g);
  });
  const novo = new THREE.Group();
  if (geos.length) { const m = new THREE.Mesh(mergeGeometries(geos), matVertice); m.castShadow = m.receiveShadow = true; novo.add(m); }
  for (const o of comTextura) { new THREE.Matrix4().multiplyMatrices(inv, o.matrixWorld).decompose(o.position, o.quaternion, o.scale); novo.add(o); }
  return novo;
}

// ─── onde fica cada coisa (antes de montar cerca e árvores: elas abrem espaço) ───
// ctx: { D, DIST, TOTAL, emS, PS, PX, PZ, N }
export function lugaresDaFazenda(ctx) {
  const { D, DIST, TOTAL, PX, PZ, N, PS } = ctx;
  const proj = projecao(D.lat0, D.lon0);
  const sDe = (lat, lon, fracao, raio = 25) => {
    const { x, z } = proj(lat, lon), alvo = fracao * TOTAL; let melhor = null;
    for (let i = 0; i < N; i++) if (Math.hypot(PX[i] - x, PZ[i] - z) < raio && (melhor == null || Math.abs(i * PS - alvo) < Math.abs(melhor - alvo))) melhor = i * PS;
    return melhor;
  };
  const els = [];
  for (const [tipo, lat, lon, fracao, lado, extra = {}] of FZ.FAZENDA_RUSTICA[DIST] || []) {
    const s = sDe(lat, lon, fracao);
    if (s != null) els.push({ tipo, s, lado, extra });
  }
  els.sort((a, b) => a.s - b.s);
  // aberturas na cerca: carreador do trator (os dois lados), cavaleiros (do lado deles) e ponte
  const aberturas = [];
  for (const e of els) {
    if (e.tipo === 'trator') aberturas.push({ s: e.s, meia: 4, lado: 0 });
    if (e.tipo === 'cavaleiros') aberturas.push({ s: e.s, meia: 8, lado: e.lado });
    if (e.tipo === 'ponte') aberturas.push({ s: e.s, meia: 12, lado: 0 });
  }
  const placa = FZ.FAZENDA_RUSTICA.placaRota, sPlaca = placa ? sDe(placa[0], placa[1], 0.25, 30) : null;
  const torres = (FZ.FAZENDA_RUSTICA.torres || []).map(([la, lo]) => proj(la, lo));
  return {
    els, aberturas, sPlaca, torres, proj,
    aberto: (s, lado) => aberturas.some((a) => Math.abs(a.s - s) < a.meia && (a.lado === 0 || a.lado === lado))
  };
}

// ─── monta tudo ───
// ctx: { scene, emS, altura, perto, TOTAL, cob, lugares, nivel ('alto'|'medio'|'baixo'), texTerra (textura da estrada), aviso(texto) }
export function montarFazenda(ctx) {
  const { scene, emS, altura, TOTAL, lugares, nivel } = ctx;
  const L = lugares, semArvore = [];
  const sombra = nivel !== 'baixo';
  // ponto na estrada: s ao longo, d para o lado (+ = direita de quem corre)
  const em = (s, d = 0) => { const p = emS(s), x = p.x - p.fz * d, z = p.z + p.fx * d; return { x, z, y: altura(x, z), fx: p.fx, fz: p.fz }; };
  const giroPara = (dx, dz) => Math.atan2(-dz, dx); // bichos e trator olham para +x
  const giroEstrada = (p) => Math.atan2(p.fx, p.fz); // peças feitas com a estrada no eixo z

  const poeira = criarPoeira(MAX_POR_NIVEL[nivel === 'alto' ? 0 : nivel === 'medio' ? 1 : 2]);
  scene.add(poeira.pontos);

  // ── paradas ──
  // arco de largada: dois mourões de eucalipto, trave de tronco e tábua pendurada (4,6–5,4 m, acima do pulo)
  {
    const g = new THREE.Group(), tronco = mat(0x8b6a47);
    for (const lado of [-1, 1]) { const p = cilindro(tronco, lado * 4.6, 2.95, 0, 0.18, 5.9); g.add(p); }
    const trave = cilindro(tronco, 0, 5.7, 0, 0.16, 10); trave.rotation.z = Math.PI / 2; g.add(trave);
    for (const x of [-1.7, 1.7]) g.add(caixa(mat(0x6b5a3a), x, 5.47, 0, 0.03, 0.3, 0.03));
    const tabua = tabuaComTexto(4.0, 0.8, 'LARGADA · CHEGADA', { tam: 46 }); tabua.position.y = 5.0; g.add(tabua);
    const o = achatar(g), p = em(6);
    o.position.set(p.x, emS(6).y, p.z); o.rotation.y = giroEstrada(p); scene.add(o);
  }
  // estacas de km na beira direita
  for (let km = 1; km * 1000 < TOTAL - 150; km++) {
    const g = new THREE.Group();
    g.add(caixa(mat(0x6b4426), 0, 0.7, 0, 0.12, 1.4, 0.12));
    const t = tabuaComTexto(0.7, 0.5, `${km} KM`, { tam: 150 }); t.position.set(0, 1.2, 0.08); g.add(t);
    const o = achatar(g), p = em(km * 1000, 9);
    o.position.set(p.x, p.y, p.z); o.rotation.y = giroEstrada(p) + Math.PI; scene.add(o);
    semArvore.push([p.x, p.z, 2]);
  }
  // placa da Rota dos Cavaleiros (guidepost do OSM, trazida para d = +9), dormentes velhos e um pedaço de trilho
  if (L.sPlaca != null) {
    const g = new THREE.Group();
    g.add(caixa(mat(0x6b4426), 0, 1.1, 0, 0.14, 2.2, 0.14));
    for (const [y, texto, fundo, cor, x] of [[1.95, 'ROTA DOS CAVALEIROS', '#2f6b3a', '#ffffff', 0.55], [1.5, 'ANTIGO RAMAL DE PIRACICABA · E. F. SOROCABANA', '#8a5a32', '#f3e6c8', -0.55]]) {
      const t = tabuaComTexto(1.5, 0.32, texto, { fundo, cor, tam: texto.length > 20 ? 24 : 44 }); t.position.set(x * 0.5, y, 0.1); g.add(t);
      const ponta = new THREE.Mesh(new THREE.ConeGeometry(1, 1, 3), mat(new THREE.Color(fundo).getHex()));
      ponta.position.set(x * 0.5 + Math.sign(x) * 0.84, y, 0.1); ponta.scale.set(0.16, 0.18, 0.03); ponta.rotation.z = -Math.sign(x) * Math.PI / 2; g.add(ponta);
    }
    for (let k = 0; k < 6; k++) g.add(caixa(mat(0x5a4632), 2 + (k % 3) * 0.24, 0.075 + Math.floor(k / 3) * 0.15, -1.6, 0.2, 0.15, 2.0));
    const trilho = caixa(mat(0x7a4a2a), 2.4, 0.05, 0.6, 0.08, 0.1, 3); trilho.rotation.y = 0.5; g.add(trilho);
    const o = achatar(g), p = em(L.sPlaca, 9);
    o.position.set(p.x, p.y, p.z); o.rotation.y = giroEstrada(p) + Math.PI; scene.add(o);
    semArvore.push([p.x, p.z, 5]);
  }
  // torres treliçadas da linha de transmissão (32 m) e os cabos em catenária (o mais baixo a ≥ 18 m)
  if (L.torres.length > 1) {
    const geos = [], barra = (a, b, r = 0.07) => {
      const va = new THREE.Vector3(...a), vb = new THREE.Vector3(...b), g = new THREE.BoxGeometry(r, va.distanceTo(vb), r);
      g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(EIXO_Y, vb.clone().sub(va).normalize()));
      g.translate((va.x + vb.x) / 2, (va.y + vb.y) / 2, (va.z + vb.z) / 2); geos.push(g.toNonIndexed());
    };
    const meia = (y) => (y <= 24 ? 3 - (2.2 * y) / 24 : 0.8 - (0.3 * (y - 24)) / 8);
    const niveis = [0, 4, 8, 12, 16, 20, 24, 28, 32];
    const canto = (y, i) => { const m = meia(y); return [(i & 1 ? 1 : -1) * m, y, (i & 2 ? 1 : -1) * m]; };
    for (let k = 0; k < niveis.length - 1; k++) {
      const y0 = niveis[k], y1 = niveis[k + 1];
      for (const i of [0, 1, 3, 2]) barra(canto(y0, i), canto(y1, i), 0.14);
      for (const [i, j] of [[0, 1], [1, 3], [3, 2], [2, 0]]) { barra(canto(y0, i), canto(y1, j)); barra(canto(y1, i), canto(y1, j)); }
    }
    for (const y of [21, 25, 29]) for (const s of [-1, 1]) { barra([s * meia(y), y, -0.5], [s * (meia(y) + 3.5), y, 0], 0.1); barra([s * meia(y), y, 0.5], [s * (meia(y) + 3.5), y, 0], 0.1); }
    const geo = mergeGeometries(geos), pts = L.torres.map((p) => ({ ...p, y: altura(p.x, p.z) - 0.3 }));
    const im = new THREE.InstancedMesh(geo, new THREE.MeshStandardMaterial({ color: 0xa7adb3, roughness: 0.6, metalness: 0.4 }), pts.length), m4 = new THREE.Matrix4(), q = new THREE.Quaternion();
    pts.forEach((p, i) => {
      const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)];
      p.giro = Math.atan2(b.x - a.x, b.z - a.z);
      im.setMatrixAt(i, m4.compose(new THREE.Vector3(p.x, p.y, p.z), q.setFromAxisAngle(EIXO_Y, p.giro), new THREE.Vector3(1, 1, 1)));
      semArvore.push([p.x, p.z, 7]);
    });
    im.castShadow = sombra; im.receiveShadow = true; im.computeBoundingSphere(); scene.add(im);
    const cabos = [];
    for (let i = 0; i < pts.length - 1; i++) {
      const p = pts[i], r = pts[i + 1];
      for (const [y, lado] of [[21, 1], [25, 1], [29, 1], [21, -1], [25, -1], [29, -1], [32, 0]]) {
        const off = (t) => { const m = lado ? meia(y) + 3.5 : 0; return [Math.cos(t.giro) * m * lado, -Math.sin(t.giro) * m * lado]; };
        const [ax, az] = off(p), [bx, bz] = off(r); let ant = null;
        for (let k = 0; k <= 16; k++) {
          const f = k / 16, v = [p.x + ax + (r.x + bx - p.x - ax) * f, p.y + y + (r.y - p.y) * f - 2.5 * 4 * f * (1 - f), p.z + az + (r.z + bz - p.z - az) * f];
          if (ant) cabos.push(...ant, ...v);
          ant = v;
        }
      }
    }
    const gc = new THREE.BufferGeometry(); gc.setAttribute('position', new THREE.Float32BufferAttribute(cabos, 3));
    scene.add(new THREE.LineSegments(gc, new THREE.LineBasicMaterial({ color: 0x3a3d40 })));
  }
  // ponte de tábua no córrego (só 10K): tabuleiro de 24 tábuas, vigas, corrimão, pilares e o córrego passando
  const ponte = L.els.find((e) => e.tipo === 'ponte');
  if (ponte) {
    const s0 = ponte.s, madeira = new THREE.Group(), piso = new THREE.Group(), agua = new THREE.Group();
    const p0 = em(s0), base = emS(s0).y, giro = giroEstrada(p0);
    const local = (ds, d, y, grupo, m, e) => { const o = caixa(m, d, y, -ds, ...e); grupo.add(o); return o; };
    const tons = [mat(0x9c6a3c), mat(0x8a5a32), mat(0xa8774a)], viga = mat(0x6b4426), corr = mat(0x7a4e2b), cAgua = mat(0x2f6f86);
    for (let k = 0; k < 24; k++) local(-6 + 0.25 + k * 0.5, 0, 0.12, piso, tons[k % 3], [8.2, 0.08, 0.45]);
    for (let ds = -6; ds < 6; ds += 2) for (const k of [-1, 1]) {
      local(ds + 1, k * 4.0, -0.2, madeira, viga, [0.3, 0.3, 2.05]);
      local(ds + 1, k * 4.15, 1.25, madeira, corr, [0.12, 0.12, 2.05]);
      local(ds + 1, k * 4.15, 0.65, madeira, corr, [0.08, 0.08, 2.05]);
    }
    for (let ds = -6; ds <= 6; ds += 2) for (const k of [-1, 1]) local(ds, k * 4.15, 0.65, madeira, viga, [0.14, 1.2, 0.14]);
    for (const ds of [-5, 5]) for (const k of [-1, 1]) local(ds, k * 4.0, -1.4, madeira, viga, [0.25, 2.4, 0.25]);
    // córrego: uma faixa de água atravessando a estrada (d de −30 a +50), um pouco abaixo da ponte
    local(0, 10, -1.1, agua, cAgua, [80, 0.05, 3.2]);
    for (const [grupo, desce] of [[madeira, 0], [piso, 0], [agua, 0]]) {
      const o = achatar(grupo); o.position.set(p0.x, base - desce, p0.z); o.rotation.y = giro; scene.add(o);
    }
    for (let k = 0; k < 10; k++) { // pedras e taboa nas margens
      const lado = k % 2 ? 1 : -1, d = lado * (5 + sorteio(s0, k) * 8), p = em(s0 + (sorteio(k, 3) - 0.5) * 4, d);
      const pd = new THREE.Mesh(FM.geoPedra, mat(0x8d8478)); const r = 0.3 + sorteio(k, 5) * 0.4;
      pd.position.set(p.x, p.y + r * 0.2, p.z); pd.scale.set(r, r * 0.7, r); pd.rotation.y = k; pd.castShadow = sombra; scene.add(pd);
      const p2 = em(s0 + (sorteio(k, 7) - 0.5) * 5, lado * (5.5 + sorteio(k, 9) * 7));
      const tb = new THREE.Mesh(FM.geoTaboa, matVertice); tb.position.set(p2.x, p2.y, p2.z); tb.rotation.y = k * 1.3; scene.add(tb);
    }
    semArvore.push([p0.x, p0.z, 16]);
  }
  // carreadores de terra (onde sai o trator) e porteira aberta do outro lado
  const matCarreador = new THREE.MeshStandardMaterial({ map: ctx.texTerra, roughness: 1, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -3 });
  for (const e of L.els.filter((x) => x.tipo === 'trator')) {
    for (const lado of [-1, 1]) {
      const sai = lado === e.lado, comp = sai ? 26 : e.extra?.x ? 20 : 6;
      const pos = [], uv = [], idx = []; let n = 0;
      for (let d = 3.5; d <= 4 + comp + 0.01; d += 1, n++) for (const off of [-2.25, 2.25]) {
        const p = em(e.s + off, lado * d);
        pos.push(p.x, p.y + 0.04, p.z); uv.push((off + 2.25) / 4.5, d / 8);
      }
      for (let i = 0; i < n - 1; i++) { const a = i * 2, b = a + 1, c = a + 2, f = a + 3; idx.push(...(lado > 0 ? [a, b, c, b, f, c] : [a, c, b, b, c, f])); }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
      g.setIndex(idx); g.computeVertexNormals();
      const m = new THREE.Mesh(g, matCarreador); m.receiveShadow = true; scene.add(m);
      for (let d = 8; d < 4 + comp; d += 6) { const p = em(e.s, lado * d); semArvore.push([p.x, p.z, 5]); }
      if (!sai && !e.extra?.x) {
        const pt = achatar(FM.porteira(lado * 1.75)), p = em(e.s + 1.9, lado * 7.4);
        pt.position.set(p.x, p.y, p.z); pt.rotation.y = giroEstrada(p) + Math.PI / 2; scene.add(pt);
      }
    }
  }
  // poças de lama no sulco do pneu (barro escuro, borda clara e espelhos d'água)
  const matPoca = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.55, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -10 });
  const matEsp = new THREE.MeshStandardMaterial({ color: 0x8fa3aa, roughness: 0.12, metalness: 0.1, transparent: true, opacity: 0.5, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -5, polygonOffsetUnits: -12 });
  const GEO_POCA = [0, 1, 2].map((k) => {
    const NP = 16, raio = Array.from({ length: NP }, (_, i) => 0.85 + 0.3 * sorteio(i + 1, k + 11));
    const escuro = new THREE.Color(0x4a2f1c), claro = new THREE.Color(0x7a5034), pos = [0, 0, 0], cor = [escuro.r, escuro.g, escuro.b], idx = [];
    for (let i = 0; i < NP; i++) { const a = (i / NP) * Math.PI * 2, r = raio[i]; pos.push(Math.cos(a) * r * 0.82, 0, Math.sin(a) * r * 0.82, Math.cos(a) * r, 0, Math.sin(a) * r); cor.push(escuro.r, escuro.g, escuro.b, claro.r, claro.g, claro.b); }
    for (let i = 0; i < NP; i++) { const a = 1 + i * 2, b = 1 + ((i + 1) % NP) * 2; idx.push(0, b, a, a, b, b + 1, a, b + 1, a + 1); }
    const barro = new THREE.BufferGeometry(); barro.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); barro.setAttribute('color', new THREE.Float32BufferAttribute(cor, 3)); barro.setIndex(idx); barro.computeVertexNormals();
    const espelhos = mergeGeometries([[-0.25, 0.3, 0.32], [0.3, -0.35, 0.26], [0.05, -0.05, 0.2]].slice(0, 2 + (k % 2)).map(([x, z, r]) => new THREE.CircleGeometry(1, 14).rotateX(-Math.PI / 2).scale(r * 1.4, 1, r).translate(x, 0, z)));
    return { barro, espelhos };
  });
  const pocas = [];
  for (const e of L.els.filter((x) => x.tipo === 'lama')) {
    const d = e.lado * FZ.LAMA.dCentro, p = em(e.s, d), k = Math.floor(sorteio(e.s, 3) * 3);
    const inc = Math.atan((emS(e.s + 2).y - emS(e.s - 2).y) / 4);
    const g = new THREE.Group(); g.rotation.order = 'YXZ'; g.rotation.y = giroEstrada(p); g.rotation.x = -inc;
    const barro = new THREE.Mesh(GEO_POCA[k].barro, matPoca), esp = new THREE.Mesh(GEO_POCA[k].espelhos, matEsp);
    for (const m of [barro, esp]) { m.scale.set(FZ.LAMA.larg / 2, 1, FZ.LAMA.comp / 2); m.receiveShadow = true; g.add(m); }
    barro.position.y = 0.06; esp.position.y = 0.075;
    g.position.set(p.x, emS(e.s).y - 0.08, p.z); scene.add(g);
    pocas.push({ s: e.s, d, respingou: false });
  }

  // ── com movimento ──
  const ents = [];
  const quadro = (o) => { scene.add(o); return o; };
  const novoCavaleiro = (opts) => {
    const m = clonarComOssos(FM.cavaloComCavaleiro(opts)); m.castShadow = sombra; m.frustumCulled = false;
    const g = new THREE.Group(); g.add(m);
    const osso = (n) => m.skeleton.getBoneByName(n);
    return { obj: g, malha: m, tronco: osso('tronco'), braco: osso('bracoD'), antebraco: osso('antebracoD'), rabo: osso('rabo'), coxa1: osso('coxa1') };
  };

  // cavaleiro batedor: abre caminho uns 30 m na frente do corredor, desviando dos bichos, do trator e da lama
  const batedor = novoCavaleiro({ pelagem: 'alazao', manta: FM.MANTAS[0], tipo: 'batedor', pele: PELES[1] });
  quadro(batedor.obj); batedor.d = FZ.BATEDOR.base; batedor.tPo = 0;
  // vaqueiro de chapéu de couro (public/modelos/vaqueiro-batedor.glb, 28 mil triângulos) com esqueleto próprio
  // (rustica-nova/vaqueiro.js): galopa e pula as poças de lama. Enquanto carrega (ou se faltar), fica o de blocos
  batedor.pulo = 0;
  new GLTFLoader().setDRACOLoader(new DRACOLoader().setDecoderPath('/draco/')).loadAsync('/modelos/vaqueiro-batedor.glb').then((g) => {
    const v = rigarVaqueiro(g.scene), esc = 2.55 / v.altura;
    v.malha.castShadow = sombra; v.malha.receiveShadow = true; v.malha.material.envMapIntensity = 0.8;
    const m = new THREE.Group(); m.add(v.malha); m.scale.setScalar(esc); m.rotation.y = Math.PI / 2; // o modelo olha para +z; aqui a frente é +x
    batedor.obj.remove(batedor.malha); batedor.obj.add(m); batedor.vaq = v; batedor.esc = esc; batedor.m = m;
  }).catch((e) => console.warn('vaqueiro', e));

  // cavaleiros parados na trilha, virados para a estrada; o mais perto acena quando o corredor chega
  for (const e of L.els.filter((x) => x.tipo === 'cavaleiros')) {
    const r = sorteio(e.s, 7), n = nivel === 'baixo' ? Math.min(2, r < 0.2 ? 1 : 2) : r < 0.2 ? 1 : r < 0.7 ? 2 : 3, cav = [];
    for (let k = 0; k < n; k++) {
      const ds = (k - (n - 1) / 2) * 2.4;
      let d = e.lado * (11 + sorteio(e.s, 10 + k) * 1.5);
      for (let t = 0; t < 3; t++) { const p = em(e.s + ds, d); if (ctx.perto(p.x, p.z).d >= Math.abs(d) - 0.5) break; d = e.lado * Math.min(16, Math.abs(d) + 2); }
      const c = novoCavaleiro({ pelagem: PELAGENS_TRILHA[Math.floor(sorteio(e.s, 20 + k) * 4)], manta: FM.MANTAS[Math.floor(sorteio(e.s, 30 + k) * 3)], tipo: sorteio(e.s, 40 + k) < 0.35 ? 'amazona' : 'xadrez', pele: PELES[Math.floor(sorteio(e.s, 50 + k) * PELES.length)] });
      const p = em(e.s + ds, d), para = { x: -e.lado * -p.fz, z: -e.lado * p.fx }; // olhando para a estrada
      c.obj.position.set(p.x, p.y, p.z); c.obj.rotation.y = giroPara(para.x, para.z) + (sorteio(e.s, 60 + k) - 0.5) * 0.87;
      c.fase = sorteio(e.s, 70 + k) * 10; c.d = d; c.aceno = 0; c.prox = 1 + sorteio(e.s, 80 + k) * 2;
      quadro(c.obj); cav.push(c); semArvore.push([p.x, p.z, 4]);
    }
    const maisPerto = cav.reduce((a, b) => (Math.abs(b.d) < Math.abs(a.d) ? b : a));
    ents.push({ tipo: 'cavaleiros', s: e.s, objs: cav.map((c) => c.obj), passo(dt, S, t) {
      if (Math.abs(this.s - S.s) < 45) { maisPerto.prox -= dt; if (maisPerto.aceno > 0) maisPerto.aceno -= dt; else if (maisPerto.prox <= 0) { maisPerto.aceno = 1.2; maisPerto.prox = 3 + Math.random() * 2; } } else maisPerto.aceno = 0;
      for (const c of cav) {
        animarQuadrupede(c.malha, t + c.fase, false, { ritmo: 9 / 13 });
        if (c.rabo) c.rabo.rotation.y = Math.sin(t * 1.7 + c.fase) * 0.4;
        if (c.braco) { c.braco.rotation.x = c.aceno > 0 ? -2.2 : 0; c.antebraco.rotation.x = c.aceno > 0 ? Math.sin(t * 2 * Math.PI * 6) * 0.4 : 0; }
      }
    } });
  }

  // trator velho: parado no carreador, sai 4,5 s antes do corredor chegar e cruza a estrada devagar
  const geoTrator = achatar(FM.corpoTrator(PELES[2]));
  const rodasGeo = {};
  for (const [k, r] of Object.entries(FM.RODAS_TRATOR)) { const par = new THREE.Group(); for (const z of [-1, 1]) { const roda = FM.rodaTrator(r.raio, r.larg); roda.position.z = z * r.z; par.add(roda); } rodasGeo[k] = achatar(par).children[0].geometry; }
  const ESCAPE = new THREE.Vector3(0.9, 2.66, -0.25), vv = new THREE.Vector3();
  for (const e of L.els.filter((x) => x.tipo === 'trator')) {
    const g = new THREE.Group(), rodas = [];
    g.add(geoTrator.clone());
    for (const [k, r] of Object.entries(FM.RODAS_TRATOR)) { const m = new THREE.Mesh(rodasGeo[k], matVertice); m.position.set(r.x, r.raio, 0); g.add(m); rodas.push({ m, raio: r.raio }); }
    quadro(g);
    ents.push({ tipo: 'trator', s: e.s, lado: e.lado, d: e.lado * FZ.TRATOR.d0, objs: [g], tFum: 0, tPo: 0, larg: FZ.TRATOR.larg,
      zerar() { this.andando = false; this.d = this.lado * FZ.TRATOR.d0; },
      passo(dt, S, t) {
        if (!this.andando && this.s > S.s && FZ.tempoAte(this.s, S.s, S.v) <= FZ.TRATOR.arranca) { this.andando = true; this.tAnda = 0; ctx.aviso(`🚜 Trator cruzando pela ${this.lado < 0 ? 'esquerda' : 'direita'}!`); }
        const d0 = this.d; if (this.andando) { this.tAnda += dt; this.d = FZ.dTrator(this.lado, this.tAnda); }
        const andou = Math.abs(this.d - d0), p = em(this.s, this.d);
        g.position.set(p.x, p.y + Math.sin(t * 40) * 0.01, p.z); g.rotation.y = giroPara(this.lado * p.fz, -this.lado * p.fx);
        for (const r of rodas) r.m.rotation.z -= andou / r.raio;
        this.tFum += dt; this.tPo += dt;
        if (this.tFum > 0.3) { this.tFum = 0; g.localToWorld(vv.copy(ESCAPE)); poeira.emitir(vv.x, vv.y, vv.z, 'fumaca'); }
        if (andou > 0 && this.tPo > 0.2) { this.tPo = 0; g.localToWorld(vv.set(-1.5, 0, 0)); poeira.emitir(vv.x, vv.y, vv.z, 'trator'); }
      } });
  }

  // vaca Nelore atravessada na estrada (e bezerro caramelo no 10K): pasta, abana o rabo e olha o corredor que passou
  const novaVaca = (esc, tinta) => {
    const m = clonarComOssos(FM.vacaNelore()); if (tinta) m.material = FM.matBicho(tinta);
    m.castShadow = sombra; m.frustumCulled = false; const g = new THREE.Group(); g.add(m); g.scale.setScalar(esc);
    return { g, m, cab: m.skeleton.getBoneByName('cabeca'), rabo: m.skeleton.getBoneByName('rabo'), fase: Math.random() * 6 };
  };
  const animaVaca = (v, t, olhar) => {
    const k = (t + v.fase) % 6, baixa = k < 4;
    v.cz = (v.cz ?? 0) + ((baixa ? -0.5 : 0) - (v.cz ?? 0)) * 0.08;
    v.cab.rotation.z = v.cz + (baixa ? Math.sin(t * 4 * Math.PI) * 0.05 : 0);
    v.cy = (v.cy ?? 0) + (olhar - (v.cy ?? 0)) * 0.12; v.cab.rotation.y = v.cy;
    if (v.rabo) v.rabo.rotation.y = Math.sin(t * 2 * Math.PI * 1.4 + v.fase) * 0.5;
  };
  const obstaculos = []; // { s, d, meia } para o batedor e o corredor desviarem
  for (const e of L.els.filter((x) => x.tipo === 'vaca')) {
    const bichos = [{ v: novaVaca(1, 0), ds: 0, d: e.lado * 1.0, de: -e.lado, meia: 1.4 }];
    if (e.extra?.bezerro) bichos.push({ v: novaVaca(0.6, 0xc9a27a), ds: 1, d: -e.lado * 2.4, de: 0, meia: 0.5 });
    for (const b of bichos) {
      const p = em(e.s + b.ds, b.d); quadro(b.v.g); b.v.g.position.set(p.x, p.y, p.z);
      b.v.g.rotation.y = b.de ? giroPara(b.de * -p.fz, b.de * p.fx) : giroPara(p.fx, p.fz);
      obstaculos.push({ s: e.s + b.ds, d: b.d, meia: b.meia });
    }
    ents.push({ tipo: 'vaca', s: e.s, objs: bichos.map((b) => b.v.g), passo(dt, S, t) {
      if (!this.avisou && this.s > S.s && FZ.tempoAte(this.s, S.s, S.v) <= 3.5) { this.avisou = true; ctx.aviso('🐄 Vaca na estrada!'); }
      for (const b of bichos) animaVaca(b.v, t, S.s > this.s + 3 ? 0.6 * (b.de || 1) : 0);
    }, zerar() { this.avisou = false; } });
  }
  for (const pc of pocas) obstaculos.push({ s: pc.s, d: pc.d, meia: FZ.LAMA.larg / 2, lama: true });

  // gado pastando atrás da cerca (enfeite): 1 a cada ~400 m onde o lado é pasto, no máximo 12
  {
    let n = 0;
    for (let s = 250; s < TOTAL - 150 && n < 12; s += 400) {
      for (const lado of [-1, 1]) {
        const d = lado * (16 + sorteio(s, lado) * 12), p = em(s, d);
        if (ctx.cob(p.x, p.z) !== 30 || ctx.perto(p.x, p.z).d < 13) continue;
        const v = novaVaca(0.95 + sorteio(s, 2) * 0.15, sorteio(s, 4) < 0.3 ? 0xd8c8b0 : 0);
        v.g.position.set(p.x, p.y, p.z); v.g.rotation.y = sorteio(s, 5) * 6.3; quadro(v.g); semArvore.push([p.x, p.z, 4]);
        ents.push({ tipo: 'gado', s, objs: [v.g], passo(dt, S, t) { animaVaca(v, t, 0); } });
        n++; break;
      }
    }
  }

  // quero-quero: vigia o ninho na beira; quando o corredor passa, corre gritando do lado do pé por 1,8 s
  for (const e of L.els.filter((x) => x.tipo === 'queroquero')) {
    const pn = em(e.s, e.lado * FZ.QUERO.dNinho), ninho = achatar(FM.ninhoQQ()); ninho.position.set(pn.x, pn.y, pn.z); quadro(ninho);
    const m = clonarComOssos(FM.queroQueroModelo()); m.castShadow = sombra; m.frustumCulled = false;
    const g = new THREE.Group(); g.add(m); quadro(g);
    const b = (nm) => m.skeleton.getBoneByName(nm), o = { cab: b('cabeca'), asaE: b('asaE'), asaD: b('asaD'), pE: b('pernaE'), pD: b('pernaD') };
    ents.push({ tipo: 'queroquero', s: e.s, objs: [g, ninho], lado: e.lado, sAve: e.s, dAve: e.lado * FZ.QUERO.dEspera, modo: 'espera',
      zerar() { this.modo = 'espera'; this.sAve = this.s; this.dAve = this.lado * FZ.QUERO.dEspera; this.avisou = false; },
      passo(dt, S, t) {
        let dir;
        if (this.modo === 'espera') {
          if (!this.avisou && this.s > S.s && FZ.tempoAte(this.s, S.s, S.v) <= 3) { this.avisou = true; ctx.aviso('🐦 Ninho de quero-quero!'); }
          if (S.s >= this.s - 2 && S.s < this.s + 5) { this.modo = 'persegue'; this.tP = 0; this.s0 = this.sAve; this.d0 = this.dAve; ctx.aviso('🐦 Quero-quero bravo! Corre!'); }
          dir = [-this.lado, 0];
        } else if (this.modo === 'persegue') {
          this.tP += dt; const k = Math.min(1, this.tP / 0.3);
          this.sAve = this.s0 + (S.s - FZ.QUERO.atras - this.s0) * k; this.dAve = this.d0 + (S.d + this.lado * FZ.QUERO.lado - this.d0) * k;
          dir = [0, 1];
          if (!FZ.quero(this.tP, S.s, this.s)) { this.modo = 'volta'; ctx.aviso('😅 Fugiu do quero-quero!'); }
        } else {
          const ds = this.s - this.sAve, dd = this.lado * FZ.QUERO.dEspera - this.dAve, n = Math.hypot(ds, dd);
          if (n > 0.2) { const q = Math.min(n, 0.8 * dt); this.sAve += (ds / n) * q; this.dAve += (dd / n) * q; dir = [dd, ds]; } else dir = [-this.lado, 0];
        }
        const p = em(this.sAve, this.dAve), corre = this.modo === 'persegue', anda = this.modo === 'volta' && dir[1] !== 0;
        // dir = [para a direita, para a frente] no referencial da estrada
        const wx = -p.fz * dir[0] + p.fx * dir[1], wz = p.fx * dir[0] + p.fz * dir[1];
        g.rotation.y = giroPara(wx, wz);
        const pulo = corre ? Math.abs(Math.sin(t * 18)) * FM.QQ.pulo : 0;
        g.position.set(p.x, p.y + pulo, p.z);
        if (corre) { const a = Math.sin(t * 2 * Math.PI * 14) * FM.QQ.asaMax; o.asaD.rotation.x = a; o.asaE.rotation.x = -a; o.pE.rotation.z = Math.sin(t * 22) * 0.6; o.pD.rotation.z = -Math.sin(t * 22) * 0.6; o.cab.rotation.y = 0; }
        else { o.asaD.rotation.x = 1.35; o.asaE.rotation.x = -1.35; o.pE.rotation.z = anda ? Math.sin(t * 8) * 0.4 : 0; o.pD.rotation.z = anda ? -Math.sin(t * 8) * 0.4 : 0; o.cab.rotation.y = anda ? 0 : Math.sin(t * 1.5) * 0.6; }
      } });
  }

  // galinhas-d'angola: esperam no capim e atravessam em fila (a líder sai 2,6 s antes do corredor chegar)
  const galinhas = [];
  {
    const geos = FM.geometriasGalinha();
    const mC = new THREE.MeshStandardMaterial({ map: FM.texPintas(), roughness: 0.8 }), mH = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.7 }), mP = new THREE.MeshStandardMaterial({ color: 0x8a8f96, roughness: 0.8 });
    const M = new THREE.Matrix4(), O = new THREE.Matrix4(), T = new THREE.Matrix4(), Q = new THREE.Quaternion(), P = new THREE.Vector3(), S3 = new THREE.Vector3(), Z = new THREE.Vector3(0, 0, 1);
    for (const e of L.els.filter((x) => x.tipo === 'galinhas')) {
      const n = nivel === 'baixo' ? 6 : 8;
      const imC = new THREE.InstancedMesh(geos.corpo, mC, n), imH = new THREE.InstancedMesh(geos.cabeca, mH, n), imP = new THREE.InstancedMesh(geos.perna, mP, n * 2);
      for (const im of [imC, imH, imP]) { im.frustumCulled = false; im.castShadow = sombra; quadro(im); }
      const aves = Array.from({ length: n }, (_, k) => ({ k, ds: (sorteio(e.s, k) - 0.5) * 0.5, d: e.lado * FZ.GALINHAS.d0 }));
      const B = { tipo: 'galinhas', s: e.s, lado: e.lado, objs: [imC, imH, imP], saiu: false, t: 0, aves,
        zerar() { this.saiu = false; this.t = 0; this.avisou = false; },
        naEstrada() { return this.saiu && aves.some((a) => Math.abs(a.d) < 4.3); },
        passo(dt, S, t) {
          if (!this.saiu && this.s > S.s && FZ.tempoAte(this.s, S.s, S.v) <= FZ.GALINHAS.sai) { this.saiu = true; ctx.aviso("🐦 Galinhas-d'angola atravessando!"); }
          if (this.saiu) this.t += dt;
          let ip = 0;
          for (const a of aves) {
            a.d = FZ.dGalinha(this.lado, a.k, this.saiu ? this.t : 0);
            const anda = this.saiu && Math.abs(a.d + this.lado * FZ.GALINHAS.dFim) > 0.05 && Math.abs(a.d - this.lado * FZ.GALINHAS.d0) > 0.01;
            const ph = t * 16 + a.k * 1.7, bob = anda ? Math.abs(Math.sin(ph)) * 0.04 : 0, p = em(this.s + a.ds, a.d);
            Q.setFromAxisAngle(EIXO_Y, giroPara(this.lado * p.fz, -this.lado * p.fx));
            O.compose(P.set(p.x, p.y + bob, p.z), Q, S3.set(1, 1, 1));
            imC.setMatrixAt(a.k, M.copy(O).multiply(T.compose(P.set(0, FM.GALINHA.yCorpo, 0), Q.identity(), S3.set(...FM.GALINHA.corpo))));
            imH.setMatrixAt(a.k, M.copy(O).multiply(T.makeTranslation(anda ? Math.sin(ph * 0.5) * 0.05 : 0, 0, 0)));
            for (const z of [-0.05, 0.05]) {
              Q.setFromAxisAngle(Z, anda ? Math.sin(ph + (z > 0 ? Math.PI : 0)) * 0.6 : 0);
              imP.setMatrixAt(ip++, M.copy(O).multiply(T.compose(P.set(0, FM.GALINHA.quadril, z), Q, S3.set(1, FM.GALINHA.quadril, 1))));
            }
          }
          imC.instanceMatrix.needsUpdate = imH.instanceMatrix.needsUpdate = imP.instanceMatrix.needsUpdate = true;
        } };
      ents.push(B); galinhas.push(B);
    }
  }

  // ── a cada quadro ──
  // S = { s, d, v } do corredor; devolve { d: para onde o corredor desvia, pulo: altura do pulo (m) }
  let tPoC = 0;
  function passo(dt, S, t) {
    poeira.atualizar(dt);
    for (const e of ents) {
      const perto = e.s - S.s < 380 && e.s - S.s > -120;
      for (const o of e.objs) o.visible = perto;
      if (!perto) { if (e.s - S.s > 380 || e.s - S.s < -600) e.zerar?.(); continue; }
      e.passo(dt, S, t);
    }
    // obstáculos que andam (trator perto da estrada) entram na hora
    const obst = obstaculos.slice();
    // trator: a faixa que ele vai varrer no próximo 1,2 s (passa por trás dele, nunca na frente)
    for (const e of ents) if (e.tipo === 'trator' && e.andando && Math.abs(e.d) < 9) {
      const a = e.d, b = FZ.dTrator(e.lado, e.tAnda + 1.2);
      obst.push({ s: e.s, d: (a + b) / 2, meia: Math.abs(a - b) / 2 + FZ.TRATOR.larg / 2 + 0.3 });
    }
    // batedor: ~32 m à frente, galopando, no d livre (até 1,5 m/s de lado)
    const sb = Math.min(TOTAL - 2, S.s + 32), alvoB = FZ.dDoBatedor(obst.filter((o) => !o.lama), sb); // a lama ele pula
    batedor.d += Math.max(-1.5 * dt, Math.min(1.5 * dt, alvoB - batedor.d));
    const pb = em(sb, batedor.d); batedor.obj.position.set(pb.x, emS(sb).y, pb.z); batedor.obj.rotation.y = giroPara(pb.fx, pb.fz);
    const ritmo = Math.max(0.6, Math.min(1.5, S.v / 18));
    if (batedor.vaq) {
      // pulo: sai ~2 m antes de uma poça no caminho dele, 0,75 s no ar (passa os 4,5 m da poça), até 1 m de altura
      if (batedor.pulo === 0 && pocas.some((p) => p.s - sb > 1.6 && p.s - sb < 2.6 && Math.abs(p.d - batedor.d) < FZ.LAMA.larg / 2 + 0.6)) batedor.pulo = 1e-4;
      if (batedor.pulo > 0) { batedor.pulo += dt / 0.75; if (batedor.pulo >= 1) batedor.pulo = 0; }
      batedor.m.position.y = batedor.pulo > 0 ? Math.sin(Math.PI * batedor.pulo) * 1.0 : 0;
      animarVaqueiro(batedor.vaq, t, Math.max(0.8, ritmo), batedor.pulo);
    } else {
      animarQuadrupede(batedor.malha, t, true, { ritmo: ritmo * (9 / 13) });
      if (batedor.tronco) batedor.tronco.rotation.z = -0.06 * Math.abs(Math.sin(t * 9 * ritmo));
    }
    batedor.tPo += dt;
    if (batedor.tPo > 0.12 && !(batedor.pulo > 0)) { batedor.tPo = 0; poeira.emitir(pb.x - pb.fx * 1.1, pb.y, pb.z - pb.fz * 1.1, 'cavalo', [-pb.fx, -pb.fz]); }
    // corredor: mesmo desvio do batedor (base no meio da estrada), pulo sobre as galinhas e barro na poça
    const alvoC = FZ.dDoBatedor(obst.filter((o) => !o.lama), S.s, { base: 0, margem: 0.9, atras: 1.5, frente: 14 }); // na lama ele pisa (respingo)
    let pulo = 0;
    for (const b of galinhas) { const ds = b.s - S.s; if (b.naEstrada() && ds > -1.2 && ds < 1.6) pulo = Math.max(pulo, 0.9 * Math.sin(Math.PI * (1.6 - ds) / 2.8)); }
    const pc = em(S.s, S.d);
    tPoC += dt;
    if (tPoC > 0.16 && pulo === 0 && !(ponte && Math.abs(ponte.s - S.s) < FZ.PONTE.meia + 0.5)) { tPoC = 0; poeira.emitir(pc.x - pc.fx * 0.3, emS(S.s).y, pc.z - pc.fz * 0.3, 'corredor', [-pc.fx, -pc.fz]); }
    for (const p of pocas) {
      const dentro = Math.abs(p.s - S.s) < FZ.LAMA.comp / 2 && Math.abs(p.d - S.d) < FZ.LAMA.larg / 2 + 0.3;
      if (dentro && !p.respingou) { p.respingou = true; poeira.emitir(pc.x, emS(S.s).y, pc.z, 'respingo', [-pc.fx, -pc.fz], 8); ctx.aviso('💦 Lama!'); }
      if (Math.abs(p.s - S.s) > 30) p.respingou = false;
    }
    return { d: alvoC, pulo };
  }
  function ajustarTela(altPx, fov) { poeira.escala(altPx / (2 * Math.tan(((fov / 2) * Math.PI) / 180))); }
  return { passo, semArvore, ajustarTela, els: L.els, poeira, ents, batedor, pularBatedor: () => { if (batedor.vaq) batedor.pulo = 1e-4; } };
}
