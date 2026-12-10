// Modelos das surpresas da Corrida de Americana feitos no código (blocos e cilindros, low-poly, sem marca nem logo):
// fábrica de tecidos de tijolo (Princesa Tecelã) com rolos de tecido e varais, trilho com dormentes e cruzes de
// passagem de nível, maria-fumaça (locomotiva, tênder e dois vagões de madeira), pato, patinho e garça.
// Cada modelo é uma malha só com cores por vértice (1 desenho); o tijolo usa uma textura de canvas com UV pelo mundo.
// Frente dos veículos para +x; a fachada da fábrica olha para −z.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const GEO = {
  caixa: new THREE.BoxGeometry(1, 1, 1),
  cil: new THREE.CylinderGeometry(1, 1, 1, 10),
  cil16: new THREE.CylinderGeometry(1, 1, 1, 16),
  cil6: new THREE.CylinderGeometry(1, 1, 1, 6),
  esfera: new THREE.SphereGeometry(1, 10, 7),
  bola: new THREE.SphereGeometry(1, 7, 5),
  cone: new THREE.ConeGeometry(1, 1, 10)
};
export const matCores = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.8 });
// panos e asas: dos dois lados
export const matCoresDuplo = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.85, side: THREE.DoubleSide });

// textura de tijolo aparente (exagerado para aparecer de longe: 0,5 m × 0,25 m), 3 m por repetição
let texTijolo = null;
function texturaTijolo() {
  if (texTijolo || typeof document === 'undefined') return texTijolo;
  const c = document.createElement('canvas'); c.width = c.height = 256;
  const g = c.getContext('2d');
  g.fillStyle = '#c9b8a6'; g.fillRect(0, 0, 256, 256); // argamassa
  const linhas = 12, cols = 6, h = 256 / linhas, w = 256 / cols;
  let sem = 7;
  const rnd = () => { sem = (sem * 16807) % 2147483647; return sem / 2147483647; };
  for (let i = 0; i < linhas; i++) for (let j = -1; j < cols; j++) {
    const x = j * w + (i % 2 ? w / 2 : 0), t = rnd();
    const r = 150 + t * 40, gg = 62 + t * 22, b = 40 + t * 14;
    g.fillStyle = `rgb(${r | 0},${gg | 0},${b | 0})`;
    g.fillRect(x + 2, i * h + 2, w - 4, h - 4);
  }
  texTijolo = new THREE.CanvasTexture(c);
  texTijolo.colorSpace = THREE.SRGBColorSpace;
  texTijolo.wrapS = texTijolo.wrapT = THREE.RepeatWrapping;
  texTijolo.anisotropy = 4;
  return texTijolo;
}
let matTijolo = null;
export const materialTijolo = () => (matTijolo ||= new THREE.MeshStandardMaterial({ map: texturaTijolo(), vertexColors: true, roughness: 0.92 }));

// ─── juntar peças numa malha só ───
// peça: [geometria, cor, [x, y, z], [sx, sy, sz], [rx, ry, rz]?]. `uvMundo`: UV pela posição (3 m por repetição)
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _p = new THREE.Vector3(), _s = new THREE.Vector3();
function geometriaDe([geo, cor, p, e, r = [0, 0, 0]], uvMundo) {
  const g = geo.index ? geo.toNonIndexed() : geo.clone();
  for (const k of Object.keys(g.attributes)) if (k !== 'position' && k !== 'normal') g.deleteAttribute(k);
  g.applyMatrix4(_m.compose(_p.set(...p), _q.setFromEuler(_e.set(...r)), _s.set(...e)));
  const n = g.attributes.position.count, c = new THREE.Color(cor), cores = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { cores[i * 3] = c.r; cores[i * 3 + 1] = c.g; cores[i * 3 + 2] = c.b; }
  g.setAttribute('color', new THREE.BufferAttribute(cores, 3));
  if (uvMundo) {
    const pos = g.attributes.position, nor = g.attributes.normal, uv = new Float32Array(n * 2);
    for (let i = 0; i < n; i++) {
      const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i), nx = Math.abs(nor.getX(i)), ny = Math.abs(nor.getY(i)), nz = Math.abs(nor.getZ(i));
      const [u, v] = ny > nx && ny > nz ? [x, z] : nx > nz ? [z, y] : [x, y];
      uv[i * 2] = u / 3; uv[i * 2 + 1] = v / 3;
    }
    g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  }
  return g;
}
export function juntar(pecas, uvMundo = false) {
  const geo = mergeGeometries(pecas.map((p) => geometriaDe(p, uvMundo)));
  geo.computeBoundingSphere();
  return geo;
}
export function malhaDe(pecas, material = matCores, uvMundo = false) {
  const m = new THREE.Mesh(juntar(pecas, uvMundo), material);
  m.castShadow = true; m.receiveShadow = true;
  return m;
}
const cx = (cor, x, y, z, sx, sy, sz, r) => [GEO.caixa, cor, [x, y, z], [sx, sy, sz], r];
// cilindro deitado ao longo de x / z
const cilX = (cor, x, y, z, raio, comp, geo = GEO.cil16) => [geo, cor, [x, y, z], [raio, comp, raio], [0, 0, Math.PI / 2]];
const cilZ = (cor, x, y, z, raio, comp, geo = GEO.cil16) => [geo, cor, [x, y, z], [raio, comp, raio], [Math.PI / 2, 0, 0]];

// ─── PRINCESA TECELÃ: fábrica de tecidos de tijolo ───
// comp ao longo de x (a rua), prof em z (a fachada fica em z = −prof/2, olhando para −z). Devolve { grupo, letreiro,
// panos, topoChamine } (letreiro: onde vai a placa com texto, feita no main.js; panos: malha dos panos dos varais)
export const COR_TECIDO = [0xd8343c, 0xf2b631, 0x2f6fd0, 0x2fa45a, 0xe86fa8, 0xf07c2a, 0x7b4fc2, 0x1fa7a0, 0xf4f0e6];
export function fabricaDeTecidos({ comp = 46, prof = 22, altura = 8, chamine = 32, dRolos = 10.2, dVaral = 12.6, dFrente = 16 } = {}) {
  const grupo = new THREE.Group();
  const tij = [], resto = [];
  const zf = -prof / 2, H = altura;
  const CREME = 0xe9dcc3, VIDRO = 0x34505e, CAIXILHO = 0xf3efe6, TELHA = 0x5d6266, ESC = 0x7d3524;
  // paredes de tijolo (caixa oca: quatro paredes) e o embasamento escuro
  tij.push(cx(0xffffff, 0, H / 2, zf + 0.2, comp, H, 0.4), cx(0xffffff, 0, H / 2, -zf - 0.2, comp, H, 0.4));
  tij.push(cx(0xffffff, -comp / 2 + 0.2, H / 2, 0, 0.4, H, prof), cx(0xffffff, comp / 2 - 0.2, H / 2, 0, 0.4, H, prof));
  resto.push(cx(ESC, 0, 0.35, 0, comp + 0.3, 0.9, prof + 0.3)); // embasamento (1 m abaixo do chão para as ruas em desnível)
  resto.push(cx(ESC, 0, -0.6, 0, comp + 0.3, 1.2, prof + 0.3));
  // cornija creme no alto e frisos nas janelas
  resto.push(cx(CREME, 0, H - 0.1, zf - 0.05, comp + 0.5, 0.35, 0.5), cx(CREME, 0, H - 0.1, -zf + 0.05, comp + 0.5, 0.35, 0.5));
  resto.push(cx(CREME, -comp / 2 - 0.05, H - 0.1, 0, 0.5, 0.35, prof + 0.5), cx(CREME, comp / 2 + 0.05, H - 0.1, 0, 0.5, 0.35, prof + 0.5));
  // fachada: 11 vãos com pilastras; duas fileiras de janelas altas (a do meio é o portão)
  const vaos = 11, larg = comp / vaos;
  for (let i = 0; i <= vaos; i++) tij.push(cx(0xd9c2b4, -comp / 2 + i * larg, H / 2, zf - 0.15, 0.7, H, 0.35));
  for (let i = 0; i < vaos; i++) {
    const x = -comp / 2 + (i + 0.5) * larg;
    if (i === (vaos - 1) / 2) continue;
    for (const [y0, y1] of [[1.3, 3.9], [4.8, 7.0]]) {
      const yc = (y0 + y1) / 2, hh = y1 - y0;
      resto.push(cx(CAIXILHO, x, yc, zf - 0.04, 1.9, hh + 0.2, 0.12));
      resto.push(cx(VIDRO, x, yc, zf - 0.1, 1.6, hh - 0.1, 0.1));
      resto.push(cx(CAIXILHO, x, yc, zf - 0.16, 0.08, hh - 0.1, 0.06), cx(CAIXILHO, x, yc + hh * 0.15, zf - 0.16, 1.6, 0.08, 0.06));
      resto.push(cx(CREME, x, y0 - 0.12, zf - 0.2, 2.1, 0.16, 0.3)); // peitoril
      resto.push([GEO.cil16, CREME, [x, y1 + 0.02, zf - 0.04], [1.0, 0.06, 0.5], [Math.PI / 2, 0, 0]]); // arco abatido (a metade de baixo fica atrás do caixilho)
    }
  }
  // janelas nas laterais (o corredor chega vendo a lateral de quem vem)
  for (const lx of [-1, 1]) for (let k = 0; k < 4; k++) {
    const z = zf + 3.5 + k * ((prof - 7) / 3);
    resto.push(cx(CAIXILHO, lx * (comp / 2 + 0.04), 4.6, z, 0.12, 3.0, 2.0), cx(VIDRO, lx * (comp / 2 + 0.1), 4.6, z, 0.1, 2.7, 1.7));
  }
  // portaria no meio: bloco mais alto com frontão, portão de madeira verde e o lugar da placa
  const pw = larg + 2.2;
  tij.push(cx(0xffffff, 0, (H + 2.4) / 2, zf - 0.8, pw, H + 2.4, 1.6));
  resto.push(cx(CREME, 0, H + 2.5, zf - 0.85, pw + 0.4, 0.4, 1.8));
  resto.push([GEO.cil6, CREME, [0, H + 2.7, zf - 1.0], [pw / 2, 0.5, 1.2], [Math.PI / 2, Math.PI / 6, 0]]); // frontão
  resto.push(cx(0x2f5d3a, 0, 2.3, zf - 1.62, 3.4, 4.6, 0.1)); // portão
  resto.push([GEO.cil16, 0x2f5d3a, [0, 4.6, zf - 1.62], [1.7, 0.1, 1.7], [Math.PI / 2, 0, 0]]);
  for (const x of [-0.85, 0, 0.85]) resto.push(cx(0x24472d, x, 2.4, zf - 1.7, 0.08, 4.4, 0.06));
  resto.push(cx(CREME, 0, 2.6, zf - 1.62, 4.2, 5.6, 0.04)); // moldura
  const letreiro = { x: 0, y: 7.4, z: zf - 1.66, w: 5.4, h: 1.05 };
  // telhado em dente de serra (shed): 6 dentes ao longo de x, a face de vidro virada para +x
  const dentes = 6, dl = comp / dentes, dh = 3.2;
  for (let i = 0; i < dentes; i++) {
    const x0 = -comp / 2 + i * dl;
    const forma = new THREE.Shape([new THREE.Vector2(0, 0), new THREE.Vector2(dl, 0), new THREE.Vector2(dl, dh)]);
    const g = new THREE.ExtrudeGeometry(forma, { depth: prof - 0.4, bevelEnabled: false });
    tij.push([g, 0xffffff, [x0, H, -prof / 2 + 0.2], [1, 1, 1]]);
    const L = Math.hypot(dl, dh), ang = Math.atan2(dh, dl);
    resto.push(cx(TELHA, x0 + dl / 2, H + dh / 2 + 0.1, 0, L + 0.3, 0.14, prof + 0.6, [0, 0, ang])); // telha
    resto.push(cx(0x6f8fa0, x0 + dl - 0.08, H + dh / 2, 0, 0.1, dh - 0.3, prof - 1.2)); // vidro do shed
    for (let k = 1; k < 6; k++) resto.push(cx(0xdfe6ea, x0 + dl - 0.12, H + dh / 2, -prof / 2 + k * (prof / 6), 0.06, dh - 0.3, 0.12));
  }
  // chaminé alta de tijolo no canto do fundo, com base quadrada e coroa
  const chx = comp / 2 - 5, chz = prof / 2 - 4;
  tij.push(cx(0xffffff, chx, 3, chz, 3.6, 6, 3.6));
  resto.push(cx(CREME, chx, 6.1, chz, 3.9, 0.35, 3.9));
  tij.push([new THREE.CylinderGeometry(0.95, 1.45, chamine - 7, 16, 1, true), 0xffffff, [chx, 6 + (chamine - 7) / 2, chz], [1, 1, 1]]);
  resto.push([GEO.cil16, ESC, [chx, chamine - 0.6, chz], [1.18, 1.0, 1.18]], [GEO.cil16, CREME, [chx, chamine - 2.2, chz], [1.08, 0.35, 1.08]]);
  resto.push([GEO.cil16, 0x2a2420, [chx, chamine - 0.08, chz], [0.85, 0.05, 0.85]]); // boca escura
  // na calçada (d de 9 a 14 m, fora da pista): pilhas de rolos de tecido e dois varais com panos coloridos
  const zRua = (d) => zf + (d - dFrente); // z local de um afastamento d do eixo
  let cor = 0;
  for (const [x0, n] of [[-comp / 2 + 3, 3], [-comp / 2 + 9, 4], [comp / 2 - 12, 3], [comp / 2 - 5.5, 4]]) {
    // pirâmide de rolos deitados ao longo de x (eixo paralelo à rua), sobre um estrado de madeira
    resto.push(cx(0x9c6a3c, x0, 0.08, zRua(dRolos), 1.9, 0.16, n * 0.74 + 0.2));
    for (let camada = 0; camada < n; camada++) for (let k = 0; k < n - camada; k++) {
      const z = zRua(dRolos) + (k - (n - camada - 1) / 2) * 0.74, y = 0.16 + 0.36 + camada * 0.62;
      const c = COR_TECIDO[(cor++ * 5) % COR_TECIDO.length];
      resto.push(cilX(c, x0, y, z, 0.36, 1.6, GEO.cil));
      resto.push(cilX(0xe8dcc0, x0, y, z, 0.13, 1.64, GEO.cil6)); // tubo de papelão
    }
  }
  // varais: postes de madeira (2,6 m) e a corda; os panos ficam numa malha à parte (balançam)
  const varais = [[-comp / 2 + 9, -4.5], [4.5, comp / 2 - 9]]; // longe do portão, que fica livre
  for (const [xa, xb] of varais) {
    for (const x of [xa, xb]) resto.push(cx(0x7a5230, x, 1.3, zRua(dVaral), 0.14, 2.6, 0.14), cx(0x7a5230, x, 2.45, zRua(dVaral), 0.1, 0.1, 0.9));
    resto.push(cx(0xeeeeee, (xa + xb) / 2, 2.42, zRua(dVaral) - 0.35, xb - xa, 0.03, 0.03), cx(0xeeeeee, (xa + xb) / 2, 2.42, zRua(dVaral) + 0.35, xb - xa, 0.03, 0.03));
  }
  const tijolos = malhaDe(tij, materialTijolo(), true);
  const outros = malhaDe(resto);
  const panos = panosDoVaral(varais.flatMap(([xa, xb]) => [[xa, xb, zRua(dVaral) - 0.35], [xa, xb, zRua(dVaral) + 0.35]]));
  grupo.add(tijolos, outros, panos.malha);
  return { grupo, letreiro, panos, topoChamine: new THREE.Vector3(chx, chamine + 0.4, chz) };
}

// panos pendurados (1,1 × 1,4 m, presos em cima) ao longo de cada corda [xa, xb, z]: malha única com cores por vértice;
// `balancar(t, vento)` move os vértices de baixo (a borda de cima fica presa na corda)
function panosDoVaral(cordas) {
  const pos = [], cor = [], base = [], peso = [];
  const NX = 3, NY = 4, W = 1.1, Hh = 1.4, Y = 2.4;
  let k = 0;
  for (const [xa, xb, z] of cordas) {
    const n = Math.floor((xb - xa - 0.4) / (W + 0.25));
    for (let i = 0; i < n; i++, k++) {
      const x0 = xa + 0.3 + i * (W + 0.25), c = new THREE.Color(COR_TECIDO[(k * 3 + 1) % COR_TECIDO.length]);
      const h = Hh * (0.75 + ((k * 7) % 5) * 0.08);
      const v = (a, b) => [x0 + (a / NX) * W, Y - (b / NY) * h, z];
      for (let a = 0; a < NX; a++) for (let b = 0; b < NY; b++) {
        for (const [p, q] of [[a, b], [a, b + 1], [a + 1, b], [a + 1, b], [a, b + 1], [a + 1, b + 1]]) {
          pos.push(...v(p, q)); base.push(...v(p, q)); cor.push(c.r, c.g, c.b); peso.push((q / NY) ** 1.3, k);
        }
      }
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('color', new THREE.Float32BufferAttribute(cor, 3));
  geo.computeVertexNormals(); geo.computeBoundingSphere();
  const malha = new THREE.Mesh(geo, matCoresDuplo);
  malha.castShadow = true;
  const b = new Float32Array(base), w = new Float32Array(peso), p = geo.attributes.position.array;
  return {
    malha,
    balancar(t, vento = 0.5) {
      for (let i = 0, n = p.length / 3; i < n; i++) {
        const f = w[i * 2], fase = w[i * 2 + 1] * 1.7;
        const onda = Math.sin(t * 3.1 + fase + b[i * 3] * 0.9) * 0.5 + Math.sin(t * 5.3 + fase * 2) * 0.2;
        p[i * 3 + 2] = b[i * 3 + 2] + f * (0.25 + vento * 0.35) * onda;
        p[i * 3 + 1] = b[i * 3 + 1] + f * Math.abs(onda) * 0.06 * (1 + vento);
      }
      geo.attributes.position.needsUpdate = true;
    }
  };
}

// ─── TRILHO ───
// a partir dos pontos do eixo do trilho [{ x, y, z, ax, az }] (ax/az = direção ao longo dele), malha de trilhos e
// lastro; dormentes num InstancedMesh à parte. `cruzamentos`: [{ i }] índices onde uma rua cruza (tábuas e cruzes)
export function malhaDoTrilho(pts, { bitola = 1.6, cruzamentos = [], postes = [] } = {}) {
  const pecas = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const a = pts[i], b = pts[i + 1], L = Math.hypot(b.x - a.x, b.z - a.z), ang = Math.atan2(-(b.z - a.z), b.x - a.x);
    const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2, mz = (a.z + b.z) / 2, nx = -(b.z - a.z) / L, nz = (b.x - a.x) / L;
    pecas.push(cx(0x8d8378, mx, my + 0.06, mz, L + 0.05, 0.12, 3.4, [0, ang, 0])); // lastro (brita)
    for (const k of [-1, 1]) pecas.push(cx(0x9aa0a6, mx + nx * k * bitola / 2, my + 0.34, mz + nz * k * bitola / 2, L + 0.02, 0.14, 0.09, [0, ang, 0]));
  }
  for (const { i } of cruzamentos) { // passagem de nível: tábuas entre os trilhos
    const a = pts[i], ang = Math.atan2(-a.az, a.ax);
    pecas.push(cx(0x6b5a48, a.x, a.y + 0.3, a.z, 7, 0.1, 1.4, [0, ang, 0]));
  }
  for (const p of postes) pecas.push(...posteTelegrafo(p));
  return malhaDe(pecas);
}
// cruz de Santo André (passagem de nível) e poste de telégrafo: [{ x, y, z, giro }] no mundo
function posteTelegrafo({ x, y, z, giro, cruz }) {
  if (cruz) {
    const out = [cx(0xf2f2f2, x, y + 1.6, z, 0.12, 3.2, 0.12)];
    for (const r of [0.65, -0.65]) {
      out.push(cx(0xf4f4f4, x, y + 2.9, z, 1.5, 0.24, 0.04, [0, giro, r]));
      out.push(cx(0xd2232a, x, y + 2.9, z + 0.001, 1.5, 0.08, 0.05, [0, giro, r]));
    }
    return out;
  }
  // poste de 7,2 m com a travessa (1,8 m) atravessada ao trilho (giro: o x local aponta para fora da rua) e dois isoladores
  const s = Math.sin(giro), c = Math.cos(giro);
  return [cx(0x6b4a2e, x, y + 3.6, z, 0.2, 7.2, 0.2), cx(0x6b4a2e, x, y + 6.8, z, 1.8, 0.12, 0.12, [0, giro, 0]),
    cx(0xdddddd, x - 0.7 * c, y + 6.95, z + 0.7 * s, 0.1, 0.16, 0.1), cx(0xdddddd, x + 0.7 * c, y + 6.95, z - 0.7 * s, 0.1, 0.16, 0.1)];
}

// ─── MARIA-FUMAÇA ───
// a frente de cada carro fica em +x; os trilhos estão em z = ±0,8 e no chão do modelo (y = 0 é o topo do trilho)
const PRETO = 0x1d1d20, VERMELHO = 0xb3261e, DOURADO = 0xc9a43a, AÇO = 0x6c7075;
function rodas(xs, raio, pecas, { corMiolo = VERMELHO } = {}) {
  for (const x of xs) for (const z of [-0.74, 0.74]) {
    pecas.push(cilZ(PRETO, x, raio, z, raio, 0.14));
    pecas.push(cilZ(corMiolo, x, raio, z * 1.1, raio * 0.78, 0.04));
    pecas.push(cilZ(AÇO, x, raio, z * 1.16, raio * 0.18, 0.06, GEO.cil6));
  }
}
export function locomotiva() {
  const p = [];
  // estrutura e estribo vermelho
  p.push(cx(VERMELHO, 0, 1.05, 0, 8.6, 0.32, 2.3));
  p.push(cx(PRETO, -0.2, 0.75, 0, 8.0, 0.35, 1.3));
  // caldeira e caixa de fumaça
  p.push(cilX(PRETO, 1.2, 2.1, 0, 0.84, 5.0));
  for (const x of [-0.6, 0.9, 2.4]) p.push(cilX(DOURADO, x, 2.1, 0, 0.86, 0.1)); // cintas de latão
  p.push(cilX(0x2b2b2e, 4.05, 2.1, 0, 0.9, 0.9));
  p.push(cilX(0x4a4d52, 4.52, 2.1, 0, 0.62, 0.06)); // porta da frente
  // chaminé em funil com a cinta vermelha, domos de vapor e de areia, sino e farol
  p.push([GEO.cil, PRETO, [3.9, 3.35, 0], [0.3, 0.9, 0.3]]);
  p.push([new THREE.CylinderGeometry(0.62, 0.32, 1, 10), PRETO, [3.9, 4.0, 0], [1, 0.55, 1]]);
  p.push([GEO.cil, VERMELHO, [3.9, 3.5, 0], [0.33, 0.14, 0.33]]);
  p.push([GEO.cil, DOURADO, [1.9, 3.0, 0], [0.4, 0.5, 0.4]], [GEO.esfera, DOURADO, [1.9, 3.25, 0], [0.4, 0.25, 0.4]]);
  p.push([GEO.cil, PRETO, [0.4, 2.95, 0], [0.32, 0.35, 0.32]], [GEO.esfera, PRETO, [0.4, 3.12, 0], [0.32, 0.2, 0.32]]);
  p.push([GEO.cone, DOURADO, [2.9, 3.1, 0], [0.18, 0.28, 0.18]]);
  p.push(cx(PRETO, 4.35, 3.15, 0, 0.5, 0.45, 0.45), cx(0xffe9a0, 4.62, 3.15, 0, 0.06, 0.3, 0.3)); // farol
  // cabine: paredes pretas com faixa vermelha, janelas e teto
  p.push(cx(PRETO, -2.45, 2.55, 0, 2.3, 2.6, 2.5));
  p.push(cx(VERMELHO, -2.45, 1.55, 0, 2.34, 0.2, 2.54));
  for (const z of [-1.26, 1.26]) p.push(cx(0x2c3a44, -2.25, 3.05, z, 1.2, 0.9, 0.04));
  p.push(cx(0x2c3a44, -1.28, 3.1, 0.62, 0.04, 0.7, 0.7), cx(0x2c3a44, -1.28, 3.1, -0.62, 0.04, 0.7, 0.7));
  p.push(cx(VERMELHO, -2.45, 3.95, 0, 2.8, 0.14, 2.8), cx(PRETO, -2.45, 4.05, 0, 2.5, 0.1, 2.5));
  // limpa-trilhos (cunha vermelha) e para-choques
  p.push([GEO.cone, VERMELHO, [4.75, 0.62, 0], [0.6, 0.9, 1.1], [0, 0, -Math.PI / 2]]);
  p.push(cx(VERMELHO, 4.45, 1.05, 0, 0.3, 0.45, 2.5));
  for (const z of [-0.8, 0.8]) p.push(cilX(AÇO, 4.7, 1.05, z, 0.14, 0.4, GEO.cil6));
  // rodas: duas pequenas na frente e três motrizes grandes, com a biela
  rodas([3.4], 0.45, p);
  rodas([1.9, 0.3, -1.3], 0.78, p);
  for (const z of [-0.95, 0.95]) p.push(cx(AÇO, 0.3, 0.78, z, 3.4, 0.12, 0.06), cx(AÇO, 2.7, 0.95, z * 0.95, 1.4, 0.18, 0.18));
  return malhaDe(p);
}
export function tender() {
  const p = [cx(PRETO, 0, 1.95, 0, 5.4, 1.9, 2.4), cx(VERMELHO, 0, 1.3, 0, 5.44, 0.22, 2.44), cx(VERMELHO, 0, 2.95, 0, 5.5, 0.12, 2.5)];
  for (let i = 0; i < 7; i++) p.push([GEO.bola, 0x18181a, [-2.1 + i * 0.7, 2.95, (i % 2 ? 0.4 : -0.35)], [0.55, 0.32, 0.6]]); // carvão
  p.push(cx(PRETO, 0, 0.85, 0, 4.8, 0.3, 1.4));
  rodas([-1.8, -0.9, 0.9, 1.8], 0.42, p);
  return malhaDe(p);
}
export function vagaoDeMadeira() {
  const MAD = 0x8a5530, CLARO = 0xe8d6b0, TETO = 0x6b2a20;
  const p = [cx(MAD, 0, 2.15, 0, 9.4, 2.1, 2.6), cx(CLARO, 0, 2.55, 0, 9.44, 0.9, 2.64)];
  for (let i = 0; i < 8; i++) for (const z of [-1.33, 1.33]) p.push(cx(0x2b3540, -3.85 + i * 1.1, 2.55, z, 0.7, 0.62, 0.04));
  for (let i = 0; i < 18; i++) for (const z of [-1.31, 1.31]) p.push(cx(0x6a3f22, -4.5 + i * 0.53, 1.55, z, 0.04, 0.9, 0.02)); // tábuas
  // teto abaulado: meio cilindro deitado ao longo de x (a escala em x do cilindro vira a altura do arco)
  p.push([new THREE.CylinderGeometry(1, 1, 1, 16, 1, false, 0, Math.PI), TETO, [0, 3.2, 0], [0.45, 9.9, 1.45], [0, 0, Math.PI / 2]]);
  // plataformas nas pontas com grade
  for (const s of [-1, 1]) {
    p.push(cx(0x4a3020, s * 5.05, 1.12, 0, 0.8, 0.12, 2.4));
    p.push(cx(0x222222, s * 5.42, 1.65, 0, 0.05, 0.06, 2.2), cx(0x222222, s * 5.42, 1.4, 0, 0.05, 0.5, 0.05));
    for (const z of [-1.1, 1.1]) p.push(cx(0x222222, s * 5.2, 1.6, z, 0.5, 0.05, 0.05));
  }
  p.push(cx(PRETO, 0, 0.95, 0, 9.6, 0.25, 1.6));
  rodas([-3.6, -2.7, 2.7, 3.6], 0.42, p, { corMiolo: 0x3a3a3a });
  return malhaDe(p);
}

// ─── BICHOS DO LAGO ───
// pato (fêmea parda e macho de cabeça verde) e patinho amarelo; frente para +x, linha d'água em y = 0
export function geometriaPato(macho = false) {
  const corpo = macho ? 0x8a8378 : 0x9a7652, cabeca = macho ? 0x1f6b3a : 0x8a6a48;
  return juntar([
    [GEO.esfera, corpo, [0, 0.12, 0], [0.36, 0.17, 0.21]],
    [GEO.esfera, macho ? 0x5a4a3c : 0x7d5e40, [-0.3, 0.2, 0], [0.13, 0.08, 0.13], [0, 0, 0.6]], // rabinho
    [GEO.esfera, cabeca, [0.28, 0.38, 0], [0.12, 0.12, 0.11]],
    macho ? [GEO.cil, 0xf2f2f2, [0.25, 0.29, 0], [0.09, 0.03, 0.09]] : [GEO.esfera, corpo, [0.24, 0.27, 0], [0.08, 0.1, 0.08]],
    [GEO.esfera, 0xf0a020, [0.41, 0.36, 0], [0.09, 0.035, 0.05]], // bico
    [GEO.esfera, 0x111111, [0.35, 0.41, 0.08], [0.02, 0.02, 0.02]], [GEO.esfera, 0x111111, [0.35, 0.41, -0.08], [0.02, 0.02, 0.02]],
    [GEO.esfera, macho ? 0x3d5f8a : 0x6b4e33, [-0.02, 0.19, 0.17], [0.2, 0.07, 0.05]], [GEO.esfera, macho ? 0x3d5f8a : 0x6b4e33, [-0.02, 0.19, -0.17], [0.2, 0.07, 0.05]]
  ]);
}
export function geometriaPatinho() {
  return juntar([
    [GEO.bola, 0xf5d547, [0, 0.07, 0], [0.13, 0.09, 0.1]],
    [GEO.bola, 0xf5d547, [0.11, 0.17, 0], [0.065, 0.065, 0.06]],
    [GEO.bola, 0xe8892a, [0.18, 0.165, 0], [0.04, 0.018, 0.025]]
  ]);
}
// garça-branca: corpo, pescoço em S e pernas (1,2 m em pé); as asas são outra malha (giram no ombro, em z = ±0,12)
export function geometriaGarca() {
  return juntar([
    [GEO.esfera, 0xf7f7f4, [0, 0.95, 0], [0.3, 0.14, 0.13], [0, 0, 0.35]],
    [GEO.cil, 0xf7f7f4, [0.2, 1.17, 0], [0.04, 0.32, 0.04], [0, 0, -0.5]],
    [GEO.cil, 0xf7f7f4, [0.27, 1.42, 0], [0.035, 0.26, 0.035], [0, 0, 0.35]],
    [GEO.esfera, 0xf7f7f4, [0.25, 1.56, 0], [0.07, 0.06, 0.055]],
    [GEO.cone, 0xe7b32a, [0.39, 1.55, 0], [0.025, 0.2, 0.025], [0, 0, -Math.PI / 2]],
    [GEO.esfera, 0x111111, [0.28, 1.58, 0.045], [0.012, 0.012, 0.012]], [GEO.esfera, 0x111111, [0.28, 1.58, -0.045], [0.012, 0.012, 0.012]],
    [GEO.esfera, 0xf2f2ee, [-0.3, 0.88, 0], [0.14, 0.05, 0.1], [0, 0, 0.3]], // cauda
    [GEO.cil6, 0x2a2a2a, [0.02, 0.42, 0.06], [0.018, 0.85, 0.018]], [GEO.cil6, 0x2a2a2a, [0.02, 0.42, -0.06], [0.018, 0.85, 0.018]],
    [GEO.caixa, 0x2a2a2a, [0.07, 0.01, 0.06], [0.16, 0.02, 0.05]], [GEO.caixa, 0x2a2a2a, [0.07, 0.01, -0.06], [0.16, 0.02, 0.05]]
  ]);
}
// asa: plano largo e afilado, a partir do ombro (origem) para +z; gira em x para bater
export function geometriaAsa() {
  const g = new THREE.BufferGeometry();
  const v = [[0.18, 0, 0], [-0.2, 0, 0], [-0.32, 0, 0.55], [0.05, 0, 0.62], [-0.15, 0, 0.85]];
  const t = [0, 1, 2, 0, 2, 3, 3, 2, 4];
  const pos = [], cor = [];
  for (const i of t) { pos.push(...v[i]); const c = new THREE.Color(i === 4 ? 0xe9e9e4 : 0xffffff); cor.push(c.r, c.g, c.b); }
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(cor, 3));
  g.computeVertexNormals(); g.computeBoundingSphere();
  return g;
}
