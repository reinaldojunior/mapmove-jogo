// Modelos da fazenda feitos no código (plano B da seção 11.5 do DESIGN.md da Rústica), low-poly e sem marca:
// cavalo com cavaleiro, vaca, quero-quero, trator, galinha-d'angola, porteira, pedra e taboa.
// Os bichos são uma malha só com esqueleto (cores por vértice, 1 desenho cada) e os ossos têm os mesmos nomes do
// esqueleto automático de src/quadrupede.js (corpo, cabeca, rabo, coxa0–3, canela0–3): animarQuadrupede serve para os
// dois, e o modelo do Meshy (public/modelos/cavalo.glb, vaca.glb) entra no lugar sem mudar a animação.
// Frente dos bichos e do trator para +x; o lado direito de quem olha para +x é +z.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const GEO = {
  caixa: new THREE.BoxGeometry(1, 1, 1),
  esfera: new THREE.SphereGeometry(1, 10, 7),
  bola: new THREE.SphereGeometry(1, 7, 5),
  cil: new THREE.CylinderGeometry(1, 1, 1, 8),
  cil6: new THREE.CylinderGeometry(1, 1, 1, 6),
  cil16: new THREE.CylinderGeometry(1, 1, 1, 16),
  capsula: new THREE.CapsuleGeometry(0.5, 1, 2, 8), // raio 0,5, 2 de altura (eixo y)
  cone: new THREE.ConeGeometry(1, 1, 8),
  anel: new THREE.TorusGeometry(1, 0.28, 5, 12)
};
const matsCor = new Map();
// material simples (para os enfeites que o jogo junta com achatar)
export const corMat = (cor) => { if (!matsCor.has(cor)) matsCor.set(cor, new THREE.MeshStandardMaterial({ color: cor, roughness: 0.85 })); return matsCor.get(cor); };
const matsPele = new Map();
// material dos bichos com esqueleto (cores por vértice); `tinta` multiplica tudo (bezerro caramelo)
export function matBicho(tinta = 0xffffff) {
  if (!matsPele.has(tinta)) matsPele.set(tinta, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.85, color: tinta }));
  return matsPele.get(tinta);
}

// ─── malha com esqueleto a partir de peças ──────────────────────────────────
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _p = new THREE.Vector3(), _s = new THREE.Vector3();
// peça: [geometria, cor, osso, posição, escala, giro (x, y, z), matriz de um quadro de referência (opcional)]
function geometriaDaPeca([geo, cor, , p, e, r = [0, 0, 0], quadro = null], indiceOsso) {
  const g = geo.index ? geo.toNonIndexed() : geo.clone();
  for (const k of Object.keys(g.attributes)) if (k !== 'position' && k !== 'normal') g.deleteAttribute(k);
  _m.compose(_p.set(...p), _q.setFromEuler(_e.set(...r)), _s.set(...e));
  if (quadro) _m.premultiply(quadro);
  g.applyMatrix4(_m);
  const n = g.attributes.position.count, c = new THREE.Color(cor), cores = new Float32Array(n * 3);
  const si = new Uint16Array(n * 4), sw = new Float32Array(n * 4);
  for (let i = 0; i < n; i++) { cores[i * 3] = c.r; cores[i * 3 + 1] = c.g; cores[i * 3 + 2] = c.b; si[i * 4] = indiceOsso; sw[i * 4] = 1; }
  g.setAttribute('color', new THREE.BufferAttribute(cores, 3));
  g.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(si, 4));
  g.setAttribute('skinWeight', new THREE.Float32BufferAttribute(sw, 4));
  return g;
}
// ossos: [nome, pai, posição absoluta no modelo]
export function malhaComOssos(pecas, ossos, material = matBicho()) {
  const idx = Object.fromEntries(ossos.map(([n], i) => [n, i]));
  const geo = mergeGeometries(pecas.map((pc) => geometriaDaPeca(pc, idx[pc[2]])));
  geo.computeBoundingSphere();
  const bones = ossos.map(([nome]) => { const b = new THREE.Bone(); b.name = nome; return b; });
  const malha = new THREE.SkinnedMesh(geo, material);
  ossos.forEach(([, pai, p], i) => {
    if (pai) { const pp = ossos[idx[pai]][2]; bones[i].position.set(p[0] - pp[0], p[1] - pp[1], p[2] - pp[2]); bones[idx[pai]].add(bones[i]); }
    else { bones[i].position.set(...p); malha.add(bones[i]); }
  });
  malha.bind(new THREE.Skeleton(bones));
  malha.castShadow = true;
  malha.frustumCulled = false;
  return malha;
}
// quadro de referência (posição e giro) para peças presas a uma parte inclinada
const quadro = (p, r) => new THREE.Matrix4().compose(new THREE.Vector3(...p), new THREE.Quaternion().setFromEuler(new THREE.Euler(...r)), new THREE.Vector3(1, 1, 1));
// cápsula de `a` até `b` (pontos no plano x-y, mesmo z) com raio r: posição, escala e giro
function entre(a, b, r, achatada = 1) {
  const dx = b[0] - a[0], dy = b[1] - a[1], dz = (b[2] ?? 0) - (a[2] ?? 0), L = Math.hypot(dx, dy, dz);
  const dir = new THREE.Vector3(dx, dy, dz).normalize();
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir), e = new THREE.Euler().setFromQuaternion(q);
  return { p: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, ((a[2] ?? 0) + (b[2] ?? 0)) / 2], e: [2 * r, L / 2 + r, 2 * r * achatada], r: [e.x, e.y, e.z] };
}
const cap = (cor, osso, a, b, r, achatada) => { const t = entre(a, b, r, achatada); return [GEO.capsula, cor, osso, t.p, t.e, t.r]; };
const barra = (cor, osso, a, b, r) => { const t = entre(a, b, r); return [GEO.cil6, cor, osso, t.p, [2 * r, t.e[1] * 2 - 2 * r, 2 * r], t.r]; };

// ─── CAVALO E CAVALEIRO ───────────────────────────────────────────────────────
export const PELAGENS = { alazao: 0x8a4b24, tordilho: 0xd8d4cc, baio: 0xe0b878, preto: 0x4a4440 };
export const MANTAS = [0xa8322a, 0x2f5d8a, 0xd9b54a];
const CRINA = { alazao: 0x3b2414, tordilho: 0x9d978d, baio: 0x3b2414, preto: 0x231f1d };
// alturas do cavalo (escala do jogo): orelhas a 2,15 m, cernelha ~1,9 m, ~3 m de comprimento
export const CAVALO = { barriga: 1.22, dorso: 1.86, sela: 1.92, quadril: 1.99 };

function pecasCavalo(pelagem = 'alazao') {
  const pelo = PELAGENS[pelagem] ?? PELAGENS.alazao, crina = CRINA[pelagem] ?? 0x3b2414, casco = 0x2a2a2a, focinho = pelagem === 'tordilho' ? 0x6d655d : 0x5a3018;
  const P = [
    cap(pelo, 'corpo', [-0.75, 1.44, 0], [0.75, 1.44, 0], 0.42),           // barril
    [GEO.esfera, pelo, 'corpo', [0.62, 1.42, 0], [0.42, 0.45, 0.4]],       // peito
    [GEO.esfera, pelo, 'corpo', [-0.66, 1.5, 0], [0.44, 0.44, 0.42]],      // anca
    [GEO.esfera, pelo, 'corpo', [0.5, 1.72, 0], [0.32, 0.2, 0.26]],        // cernelha
    // pescoço, crina e cabeça (osso da cabeça na base do pescoço)
    cap(pelo, 'cabeca', [0.72, 1.6, 0], [1.3, 2.02, 0], 0.21, 0.82),
    cap(crina, 'cabeca', [0.62, 1.8, 0], [1.18, 2.17, 0], 0.07, 0.8),
    [GEO.caixa, pelo, 'cabeca', [1.58, 1.92, 0], [0.64, 0.3, 0.26], [0, 0, -0.44]],
    [GEO.caixa, focinho, 'cabeca', [1.85, 1.79, 0], [0.16, 0.22, 0.22], [0, 0, -0.44]],
    [GEO.esfera, 0xf2efe8, 'cabeca', [1.5, 2.07, 0], [0.09, 0.04, 0.07], [0, 0, -0.44]], // estrela na testa
    [GEO.cone, pelo, 'cabeca', [1.34, 2.11, -0.08], [0.05, 0.14, 0.04], [-0.15, 0, 0.2]], // orelhas: ponta a ~2,15 m
    [GEO.cone, pelo, 'cabeca', [1.34, 2.11, 0.08], [0.05, 0.14, 0.04], [0.15, 0, 0.2]],
    [GEO.bola, 0x111111, 'cabeca', [1.52, 1.99, -0.13], [0.03, 0.03, 0.02]],
    [GEO.bola, 0x111111, 'cabeca', [1.52, 1.99, 0.13], [0.03, 0.03, 0.02]],
    // cauda (osso do rabo na garupa)
    cap(crina, 'rabo', [-0.98, 1.66, 0], [-1.22, 1.08, 0], 0.09, 1.2),
    cap(crina, 'rabo', [-1.14, 1.3, 0], [-1.3, 0.78, 0], 0.11, 1.1)
  ];
  // patas: coxa0/1 da frente (z − e z +), coxa2/3 de trás, como em src/quadrupede.js
  for (const [k, x, z] of [[0, 0.58, -0.2], [1, 0.58, 0.2], [2, -0.6, -0.2], [3, -0.6, 0.2]]) {
    P.push(cap(pelo, `coxa${k}`, [x, 1.3, z], [x, 0.62, z], k < 2 ? 0.1 : 0.12));
    P.push(cap(pelo, `canela${k}`, [x, 0.64, z], [x, 0.12, z], 0.065));
    P.push([GEO.cil, casco, `canela${k}`, [x + 0.01, 0.06, z], [0.16, 0.12, 0.15]]);
  }
  return P;
}
function ossosCavalo() {
  const O = [['corpo', null, [0, CAVALO.barriga, 0]], ['cabeca', 'corpo', [0.72, 1.6, 0]], ['rabo', 'corpo', [-0.98, 1.66, 0]]];
  for (const [k, x, z] of [[0, 0.58, -0.2], [1, 0.58, 0.2], [2, -0.6, -0.2], [3, -0.6, 0.2]]) {
    O.push([`coxa${k}`, 'corpo', [x, 1.3, z]], [`canela${k}`, `coxa${k}`, [x, 0.63, z]]);
  }
  return O;
}
// manta, sela, estribos e rédeas (o arreio é sempre do código: o modelo do Meshy vem sem arreio)
function pecasArreio(manta, comRedea = true) {
  const couro = 0x5b3418, ferro = 0x3a3a3a, P = [
    [GEO.caixa, manta, 'corpo', [-0.08, CAVALO.dorso, 0], [0.75, 0.03, 0.72]],
    [GEO.caixa, manta, 'corpo', [-0.08, 1.66, -0.38], [0.75, 0.38, 0.03], [-0.25, 0, 0]],
    [GEO.caixa, manta, 'corpo', [-0.08, 1.66, 0.38], [0.75, 0.38, 0.03], [0.25, 0, 0]],
    [GEO.caixa, couro, 'corpo', [-0.06, CAVALO.sela, 0], [0.6, 0.12, 0.55]],
    [GEO.caixa, couro, 'corpo', [-0.33, 2.0, 0], [0.1, 0.16, 0.42]],      // patilha
    [GEO.caixa, couro, 'corpo', [0.22, 1.99, 0], [0.08, 0.14, 0.18]]       // cabeça da sela
  ];
  for (const z of [-0.47, 0.47]) {
    P.push([GEO.caixa, couro, 'corpo', [-0.04, 1.58, z], [0.05, 0.62, 0.02]]); // loro
    P.push([GEO.caixa, ferro, 'corpo', [-0.04, 1.25, z], [0.12, 0.04, 0.08]]); // estribo
  }
  // rédeas: da mão do cavaleiro até a boca (no osso da cabeça, para acompanhar o pescoço)
  if (comRedea) for (const z of [-0.11, 0.11]) P.push(barra(0x2b1a10, 'cabeca', [0.42, 2.12, z * 1.1], [1.84, 1.77, z], 0.012));
  return P;
}
// cavaleiro de blocos sentado na sela (pernas no osso do corpo; tronco, cabeça e braços no osso "tronco", que inclina)
// tipo 'batedor': colete laranja com faixas refletivas e mastro com bandeira na mão direita; 'xadrez': camisa vermelha;
// 'amazona': camisa verde-oliva e trança
function pecasCavaleiro({ tipo = 'xadrez', pele = 0xc68642, acena = false }) {
  const jeans = tipo === 'amazona' ? 0xcbb894 : 0x3b5b8c, bota = 0x5a3a22, chapeu = 0xe3c98a, aba = 0x8a5a2b;
  const camisa = tipo === 'batedor' ? 0xf2f2f2 : tipo === 'amazona' ? 0x6b7a3a : 0xc0392b;
  const x0 = -0.08, y0 = CAVALO.quadril, P = [];
  // pernas: coxa para a frente e para fora (abraçando o barril), canela para baixo, bota no estribo
  for (const z of [-1, 1]) {
    P.push(cap(jeans, 'corpo', [x0, y0, z * 0.16], [x0 + 0.34, 1.88, z * 0.42], 0.1));
    P.push(cap(jeans, 'corpo', [x0 + 0.34, 1.88, z * 0.44], [x0 + 0.06, 1.34, z * 0.47], 0.08));
    P.push([GEO.caixa, bota, 'corpo', [x0 + 0.1, 1.26, z * 0.47], [0.26, 0.12, 0.11]]);
  }
  // tronco, pescoço, cabeça e chapéu: o tronco acaba nos ombros e a cabeça fica inteira acima dele (com o tronco
  // até a altura da cabeça, ela sumia dentro dele e o chapéu parecia flutuar)
  P.push(cap(tipo === 'batedor' ? 0xff7a00 : camisa, 'tronco', [x0, y0 + 0.05, 0], [x0 + 0.02, y0 + 0.38, 0], 0.19, 0.75));
  P.push([GEO.esfera, jeans, 'tronco', [x0, y0 + 0.03, 0], [0.2, 0.1, 0.18]]); // quadril
  if (tipo === 'batedor') for (const y of [0.16, 0.3]) P.push([GEO.cil16, 0xd9d9d9, 'tronco', [x0 + 0.01, y0 + y, 0], [0.2, 0.04, 0.155]]); // faixas refletivas (rentes ao colete)
  P.push(cap(pele, 'tronco', [x0 + 0.02, y0 + 0.52, 0], [x0 + 0.03, y0 + 0.62, 0], 0.06));     // pescoço
  P.push([GEO.esfera, pele, 'tronco', [x0 + 0.03, y0 + 0.74, 0], [0.12, 0.14, 0.12]]);
  P.push([GEO.cil16, chapeu, 'tronco', [x0 + 0.03, y0 + 0.845, 0], [0.26, 0.02, 0.26]]);     // aba (0,52 m)
  P.push([GEO.cil16, chapeu, 'tronco', [x0 + 0.03, y0 + 0.92, 0], [0.125, 0.14, 0.125]]);   // copa
  P.push([GEO.cil16, aba, 'tronco', [x0 + 0.03, y0 + 0.875, 0], [0.13, 0.03, 0.13]]);        // fita do chapéu
  if (tipo === 'amazona') P.push(cap(0x2a1a12, 'tronco', [x0 - 0.1, y0 + 0.72, 0], [x0 - 0.16, y0 + 0.4, 0], 0.045));
  // braços: o esquerdo na rédea; o direito na rédea, segurando o mastro (batedor) ou acenando (osso próprio)
  const ombro = (z) => [x0 + 0.02, y0 + 0.46, z * 0.22], mao = (z) => [0.42, 2.12, z * 0.12];
  P.push(cap(camisa, 'tronco', ombro(-1), [x0 + 0.2, y0 + 0.22, -0.27], 0.065));
  P.push(cap(pele, 'tronco', [x0 + 0.2, y0 + 0.22, -0.27], mao(-1), 0.05));
  if (tipo === 'batedor') {
    P.push(cap(camisa, 'tronco', ombro(1), [x0 + 0.18, y0 + 0.3, 0.33], 0.065));
    P.push(cap(camisa, 'tronco', [x0 + 0.18, y0 + 0.3, 0.33], [x0 + 0.26, y0 + 0.56, 0.35], 0.055));
    P.push([GEO.esfera, pele, 'tronco', [x0 + 0.27, y0 + 0.6, 0.35], [0.06, 0.06, 0.06]]);
    P.push(barra(0xd9d9d9, 'tronco', [x0 + 0.28, y0 - 0.1, 0.36], [x0 + 0.28, y0 + 2.1, 0.36], 0.025)); // mastro de 2,2 m
    P.push([GEO.caixa, 0xff7a00, 'tronco', [x0 - 0.13, y0 + 1.83, 0.36], [0.8, 0.5, 0.02]]);          // bandeira laranja (sem texto)
  } else if (acena) {
    P.push(cap(camisa, 'bracoD', ombro(1), [x0 + 0.2, y0 + 0.22, 0.27], 0.065));
    P.push(cap(pele, 'antebracoD', [x0 + 0.2, y0 + 0.22, 0.27], mao(1), 0.05));
  } else {
    P.push(cap(camisa, 'tronco', ombro(1), [x0 + 0.2, y0 + 0.22, 0.27], 0.065));
    P.push(cap(pele, 'tronco', [x0 + 0.2, y0 + 0.22, 0.27], mao(1), 0.05));
  }
  return P;
}
const ossosCavaleiro = () => [['tronco', 'corpo', [-0.08, CAVALO.quadril, 0]], ['bracoD', 'tronco', [-0.06, CAVALO.quadril + 0.46, 0.22]],
  ['antebracoD', 'bracoD', [0.12, CAVALO.quadril + 0.22, 0.27]]];

const cacheCavalo = new Map();
// cavalo com arreio e cavaleiro (protótipo guardado por variante; o jogo clona com o esqueleto)
export function cavaloComCavaleiro({ pelagem = 'alazao', manta = MANTAS[0], tipo = 'xadrez', pele = 0xc68642, comCavalo = true } = {}) {
  const k = `${pelagem}|${manta}|${tipo}|${pele}|${comCavalo}`;
  if (!cacheCavalo.has(k)) {
    const acena = tipo !== 'batedor';
    const pecas = [...(comCavalo ? pecasCavalo(pelagem) : []), ...pecasArreio(manta), ...pecasCavaleiro({ tipo, pele, acena })];
    cacheCavalo.set(k, malhaComOssos(pecas, [...ossosCavalo(), ...ossosCavaleiro()]));
  }
  return cacheCavalo.get(k);
}
// só o arreio e o cavaleiro, para montar no osso "corpo" de um cavalo do Meshy (rigarQuadrupede)
export function arreioECavaleiro(opts = {}) { return cavaloComCavaleiro({ ...opts, comCavalo: false }); }

// ─── VACA NELORE (e bezerro, a mesma × 0,6 com tinta) ─────────────────────────
export const VACA = { altura: 1.75, comp: 2.6 };
let vacaProto = null;
export function vacaNelore() {
  if (vacaProto) return vacaProto;
  const branco = 0xe9e5dc, cupim = 0xd8d2c6, escuro = 0x2b2b2b, chifre = 0xd6c9a8, casco = 0x3a3a3a;
  const P = [
    cap(branco, 'corpo', [-0.7, 1.18, 0], [0.7, 1.18, 0], 0.45),
    [GEO.esfera, cupim, 'corpo', [0.48, 1.58, 0], [0.24, 0.22, 0.2]],          // cupim
    [GEO.esfera, cupim, 'corpo', [0.72, 1.2, 0], [0.38, 0.42, 0.4]],           // peito e pescoço
    [GEO.esfera, branco, 'corpo', [-0.72, 1.22, 0], [0.42, 0.44, 0.44]],       // anca
    // cabeça (osso na base do pescoço)
    cap(cupim, 'cabeca', [0.86, 1.35, 0], [1.12, 1.46, 0], 0.17),
    [GEO.esfera, cupim, 'cabeca', [0.97, 1.08, 0], [0.2, 0.2, 0.07]],          // barbela
    // cabeça comprida e arredondada (testa larga afinando até o focinho), sem quinas
    [GEO.esfera, branco, 'cabeca', [1.17, 1.5, 0], [0.16, 0.15, 0.14]],                    // testa
    cap(branco, 'cabeca', [1.2, 1.48, 0], [1.42, 1.36, 0], 0.11, 0.95),                     // cara
    [GEO.esfera, escuro, 'cabeca', [1.47, 1.33, 0], [0.09, 0.09, 0.11]],                   // focinho
    [GEO.esfera, branco, 'cabeca', [1.1, 1.47, -0.2], [0.11, 0.035, 0.07], [0.5, 0, 0]],   // orelhas caídas
    [GEO.esfera, branco, 'cabeca', [1.1, 1.47, 0.2], [0.11, 0.035, 0.07], [-0.5, 0, 0]],
    [GEO.cone, chifre, 'cabeca', [1.13, 1.69, -0.08], [0.035, 0.12, 0.035], [-0.3, 0, 0]],
    [GEO.cone, chifre, 'cabeca', [1.13, 1.69, 0.08], [0.035, 0.12, 0.035], [0.3, 0, 0]],
    [GEO.bola, 0x111111, 'cabeca', [1.25, 1.53, -0.12], [0.028, 0.028, 0.02]],
    [GEO.bola, 0x111111, 'cabeca', [1.25, 1.53, 0.12], [0.028, 0.028, 0.02]],
    // cauda fina com pompom preto
    cap(branco, 'rabo', [-0.98, 1.36, 0], [-1.05, 0.66, 0], 0.035),
    [GEO.esfera, escuro, 'rabo', [-1.05, 0.6, 0], [0.06, 0.12, 0.06]]
  ];
  const O = [['corpo', null, [0, 0.95, 0]], ['cabeca', 'corpo', [0.84, 1.34, 0]], ['rabo', 'corpo', [-0.98, 1.36, 0]]];
  for (const [k, x, z] of [[0, 0.56, -0.22], [1, 0.56, 0.22], [2, -0.6, -0.22], [3, -0.6, 0.22]]) {
    P.push(cap(branco, `coxa${k}`, [x, 1.0, z], [x, 0.52, z], 0.11));
    P.push(cap(branco, `canela${k}`, [x, 0.54, z], [x, 0.1, z], 0.065));
    P.push([GEO.cil, casco, `canela${k}`, [x, 0.05, z], [0.15, 0.1, 0.14]]);
    O.push([`coxa${k}`, 'corpo', [x, 1.0, z]], [`canela${k}`, `coxa${k}`, [x, 0.53, z]]);
  }
  vacaProto = malhaComOssos(P, O);
  return vacaProto;
}

// ─── QUERO-QUERO (corre no chão; nunca passa de 0,55 m) ───────────────────────
export const QQ = { ombro: 0.29, asa: 0.2, pulo: 0.09, asaMax: 0.85 };
let qqProto = null;
export function queroQueroModelo() {
  if (qqProto) return qqProto;
  const dorso = 0x8c8f84, bronze = 0x6b7a4a, preto = 0x1a1a1a, branco = 0xf2f2ee, cinza = 0xa9aaa4, rosa = 0xd9534f, perna = 0xd77a7a;
  const P = [
    [GEO.esfera, dorso, 'corpo', [0, 0.25, 0], [0.2, 0.12, 0.12]],
    [GEO.esfera, branco, 'corpo', [-0.02, 0.2, 0], [0.16, 0.08, 0.1]],        // barriga
    [GEO.esfera, preto, 'corpo', [0.11, 0.23, 0], [0.08, 0.08, 0.09]],        // peito
    [GEO.cone, dorso, 'corpo', [-0.21, 0.26, 0], [0.06, 0.1, 0.03], [0, 0, Math.PI / 2]], // cauda curta
    [GEO.esfera, cinza, 'cabeca', [0.17, 0.33, 0], [0.065, 0.06, 0.06]],
    [GEO.esfera, preto, 'cabeca', [0.19, 0.29, 0], [0.04, 0.035, 0.04]],     // garganta
    [GEO.cone, preto, 'cabeca', [0.12, 0.38, 0], [0.012, 0.08, 0.012], [0, 0, 1.9]], // topete fino para trás
    [GEO.bola, 0xd22a1e, 'cabeca', [0.21, 0.345, -0.045], [0.013, 0.013, 0.01]],
    [GEO.bola, 0xd22a1e, 'cabeca', [0.21, 0.345, 0.045], [0.013, 0.013, 0.01]],
    [GEO.cone, rosa, 'cabeca', [0.255, 0.325, 0], [0.016, 0.06, 0.014], [0, 0, -Math.PI / 2]],
    [GEO.cone, preto, 'cabeca', [0.29, 0.325, 0], [0.008, 0.02, 0.007], [0, 0, -Math.PI / 2]]
  ];
  // asas abertas na pose de repouso (o jogo fecha pelo osso): leque cinza, faixa branca, esporão vermelho, ombro bronze
  for (const [z, osso] of [[-1, 'asaE'], [1, 'asaD']]) {
    P.push([GEO.caixa, dorso, osso, [-0.04, QQ.ombro, z * 0.13], [0.2, 0.012, QQ.asa - 0.02]]);
    P.push([GEO.caixa, branco, osso, [-0.02, QQ.ombro + 0.001, z * 0.15], [0.12, 0.012, 0.06]]);
    P.push([GEO.caixa, bronze, osso, [0.01, QQ.ombro + 0.002, z * 0.07], [0.09, 0.012, 0.05]]);
    P.push([GEO.cone, 0xc0392b, osso, [0.05, QQ.ombro, z * 0.1], [0.01, 0.03, 0.01], [0, 0, -Math.PI / 2]]);
    P.push(cap(perna, z < 0 ? 'pernaE' : 'pernaD', [-0.01, 0.17, z * 0.035], [-0.01, 0.005, z * 0.035], 0.009));
  }
  qqProto = malhaComOssos(P, [['corpo', null, [0, 0.24, 0]], ['cabeca', 'corpo', [0.12, 0.3, 0]], ['asaE', 'corpo', [0, QQ.ombro, -0.05]],
    ['asaD', 'corpo', [0, QQ.ombro, 0.05]], ['pernaE', 'corpo', [-0.01, 0.17, -0.035]], ['pernaD', 'corpo', [-0.01, 0.17, 0.035]]]);
  return qqProto;
}
// ninho: rodinha de capim seco com dois ovos oliva pintados
export function ninhoQQ() {
  const g = new THREE.Group();
  const anel = new THREE.Mesh(GEO.anel, corMat(0xb9a46a)); anel.rotation.x = Math.PI / 2; anel.scale.set(0.15, 0.15, 0.15); anel.position.y = 0.03; g.add(anel);
  for (const [x, z] of [[0.03, 0.02], [-0.03, -0.02]]) { const o = new THREE.Mesh(GEO.bola, corMat(0x8a7d4a)); o.scale.set(0.03, 0.025, 0.04); o.position.set(x, 0.03, z); g.add(o); }
  return g;
}

// ─── TRATOR VELHO SEM CABINE, COM ARCO DE PROTEÇÃO (frente +x) ────────────────
export const RODAS_TRATOR = { traseira: { raio: 0.8, larg: 0.45, x: -0.9, z: 0.83 }, dianteira: { raio: 0.425, larg: 0.25, x: 1.25, z: 0.66 } };
export function corpoTrator(pele = 0xc68642) {
  const g = new THREE.Group(), lata = corMat(0xb8452f), preto = corMat(0x2b2b2b), cano = corMat(0x444444), metal = corMat(0x3a3a3a);
  const cx = (m, p, e, r = [0, 0, 0]) => { const o = new THREE.Mesh(GEO.caixa, m); o.position.set(...p); o.scale.set(...e); o.rotation.set(...r); g.add(o); return o; };
  const ci = (m, p, e, r = [0, 0, 0]) => { const o = new THREE.Mesh(GEO.cil, m); o.position.set(...p); o.scale.set(...e); o.rotation.set(...r); g.add(o); return o; };
  cx(lata, [0.15, 0.82, 0], [2.7, 0.5, 0.72]);            // chassi
  cx(lata, [0.92, 1.17, 0], [1.42, 0.56, 0.7]);           // capô (topo a 1,45 m)
  cx(metal, [1.66, 1.05, 0], [0.08, 0.6, 0.62]);          // grade
  cx(metal, [1.25, 0.43, 0], [0.18, 0.14, 1.2]);          // eixo dianteiro
  cx(metal, [-0.9, 0.8, 0], [0.22, 0.2, 1.5]);            // eixo traseiro
  cx(metal, [-1.85, 0.62, 0], [0.4, 0.12, 0.3]);          // engate
  for (const z of [-1, 1]) {
    cx(lata, [-0.9, 1.66, z * 0.83], [1.1, 0.06, 0.52]);  // para-lamas
    cx(lata, [-0.36, 1.25, z * 0.83], [0.06, 0.8, 0.5]);
    ci(metal, [-1.12, 2.13, z * 0.55], [0.06, 1.55, 0.06]); // arco de proteção
  }
  cx(metal, [-1.12, 2.9, 0], [0.09, 0.09, 1.16]);
  cx(preto, [-0.78, 1.55, 0], [0.42, 0.1, 0.46]);         // banco
  cx(preto, [-0.98, 1.78, 0], [0.08, 0.4, 0.44]);         // encosto
  ci(preto, [-0.3, 1.72, 0], [0.04, 0.5, 0.04], [0, 0, 0.6]); // coluna do volante
  const vol = new THREE.Mesh(GEO.anel, preto); vol.scale.setScalar(0.17); vol.position.set(-0.43, 1.92, 0); vol.rotation.set(0, Math.PI / 2, 0.6); vol.rotation.order = 'YXZ'; g.add(vol);
  ci(cano, [0.9, 2.05, -0.25], [0.05, 1.2, 0.05]);        // escapamento até 2,6 m
  ci(cano, [0.9, 2.62, -0.25], [0.07, 0.06, 0.07]);
  // tratorista de blocos: camisa azul, chapéu de palha (topo a ~2,8 m)
  const camisa = corMat(0x3d6fa8), calca = corMat(0x4a4a3a), palha = corMat(0xe3c98a), mp = corMat(pele);
  const tronco = new THREE.Mesh(GEO.capsula, camisa); tronco.position.set(-0.76, 1.98, 0); tronco.scale.set(0.42, 0.3, 0.32); tronco.rotation.z = -0.1; g.add(tronco);
  const cab = new THREE.Mesh(GEO.esfera, mp); cab.position.set(-0.72, 2.43, 0); cab.scale.setScalar(0.13); g.add(cab);
  ci(palha, [-0.72, 2.53, 0], [0.26, 0.02, 0.26]);
  ci(palha, [-0.72, 2.62, 0], [0.12, 0.16, 0.12]);
  for (const z of [-0.15, 0.15]) {
    const coxa = new THREE.Mesh(GEO.capsula, calca); coxa.position.set(-0.55, 1.66, z); coxa.scale.set(0.16, 0.22, 0.16); coxa.rotation.z = Math.PI / 2; g.add(coxa);
    const can = new THREE.Mesh(GEO.capsula, calca); can.position.set(-0.36, 1.35, z); can.scale.set(0.14, 0.24, 0.14); g.add(can);
    const braco = new THREE.Mesh(GEO.capsula, camisa); braco.position.set(-0.56, 2.0, z * 1.6); braco.scale.set(0.11, 0.22, 0.11); braco.rotation.z = -1.1; g.add(braco);
  }
  return g;
}
// roda: pneu preto com cravos, aro creme, cubo (eixo em z)
export function rodaTrator(raio, larg) {
  const g = new THREE.Group(), pneu = corMat(0x222222), aro = corMat(0xe8dcc0);
  const p = new THREE.Mesh(GEO.cil16, pneu); p.rotation.x = Math.PI / 2; p.scale.set(raio, larg, raio); g.add(p);
  const a = new THREE.Mesh(GEO.cil16, aro); a.rotation.x = Math.PI / 2; a.scale.set(raio * 0.6, larg + 0.02, raio * 0.6); g.add(a);
  const c = new THREE.Mesh(GEO.cil, pneu); c.rotation.x = Math.PI / 2; c.scale.set(raio * 0.18, larg + 0.05, raio * 0.18); g.add(c);
  for (let k = 0; k < 8; k++) { const b = new THREE.Mesh(GEO.caixa, pneu); const ang = (k / 8) * Math.PI * 2; b.position.set(Math.cos(ang) * raio, Math.sin(ang) * raio, 0); b.rotation.z = ang; b.scale.set(0.08, 0.12, larg * 0.95); g.add(b); }
  return g;
}

// ─── GALINHA-D'ANGOLA (InstancedMesh no jogo: corpo, cabeça e pernas) ─────────
export const GALINHA = { corpo: [0.22, 0.17, 0.16], yCorpo: 0.28, quadril: 0.13 }; // ~0,6 m de comprimento e 0,55 m de altura
export function geometriasGalinha() {
  const corpo = new THREE.SphereGeometry(1, 10, 7);
  // cabeça: pescoço, cabeça azul-esbranquiçada, capacete marrom, barbelas vermelhas e bico (cores por vértice)
  const pecas = [
    [GEO.capsula, 0x7fb6d9, 'x', [0.21, 0.37, 0], [0.06, 0.08, 0.06], [0, 0, -0.5]],
    [GEO.esfera, 0x7fb6d9, 'x', [0.28, 0.44, 0], [0.055, 0.05, 0.05]],
    [GEO.cone, 0xb07a3c, 'x', [0.27, 0.51, 0], [0.025, 0.05, 0.02], [0, 0, -0.3]],
    [GEO.esfera, 0xc8312b, 'x', [0.3, 0.39, -0.025], [0.018, 0.025, 0.012]],
    [GEO.esfera, 0xc8312b, 'x', [0.3, 0.39, 0.025], [0.018, 0.025, 0.012]],
    [GEO.cone, 0xd9c08a, 'x', [0.34, 0.43, 0], [0.012, 0.04, 0.012], [0, 0, -Math.PI / 2]]
  ];
  const cabeca = mergeGeometries(pecas.map((pc) => { const g = geometriaDaPeca(pc, 0); g.deleteAttribute('skinIndex'); g.deleteAttribute('skinWeight'); return g; }));
  const perna = new THREE.CylinderGeometry(0.012, 0.012, 1, 4).translate(0, -0.5, 0); // pivô no quadril, para baixo
  return { corpo, cabeca, perna };
}
// textura do corpo: cinza-chumbo com pintas brancas
export function texPintas() {
  const c = document.createElement('canvas'); c.width = c.height = 64;
  const g = c.getContext('2d'); g.fillStyle = '#3d4248'; g.fillRect(0, 0, 64, 64);
  g.fillStyle = '#f2f2f2';
  for (let i = 0; i < 40; i++) { g.beginPath(); g.arc(Math.random() * 64, Math.random() * 64, 1.1, 0, Math.PI * 2); g.fill(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
}

// ─── PORTEIRA, PEDRAS E TABOAS ────────────────────────────────────────────────
// porteira de madeira (5 réguas e a diagonal) presa num mourão; `aberta` = giro da folha (rad). Comprimento em z
export function porteira(aberta = 1.75) {
  const g = new THREE.Group(), regua = corMat(0xc9b48a), mourao = corMat(0x6b4426);
  const m = (mat, p, e) => { const o = new THREE.Mesh(GEO.caixa, mat); o.position.set(...p); o.scale.set(...e); return o; };
  g.add(m(mourao, [0, 0.8, 0], [0.2, 1.6, 0.2]), m(mourao, [0, 0.8, 3.8], [0.2, 1.6, 0.2]));
  const folha = new THREE.Group(); folha.position.set(0, 0, 0.12); folha.rotation.y = aberta; g.add(folha);
  for (let k = 0; k < 5; k++) folha.add(m(regua, [0, 0.25 + k * 0.28, 1.8], [0.06, 0.12, 3.6]));
  for (const z of [0.05, 3.55]) folha.add(m(regua, [0, 0.8, z], [0.08, 1.35, 0.1]));
  const diag = m(regua, [0, 0.8, 1.8], [0.06, 0.12, 4.0]); diag.rotation.x = Math.atan2(1.1, 3.5); folha.add(diag);
  return g;
}
export const geoPedra = new THREE.IcosahedronGeometry(1, 0);
// touceira de taboa: 5 folhas finas e uma espiga marrom (cores por vértice)
export const geoTaboa = (() => {
  const pecas = [];
  for (let k = 0; k < 5; k++) { const a = (k / 5) * Math.PI * 2; pecas.push([GEO.cone, 0x6f8f3a, 'x', [Math.cos(a) * 0.08, 0.7, Math.sin(a) * 0.08], [0.03, 1.4, 0.03], [Math.sin(a) * 0.12, 0, -Math.cos(a) * 0.12]]); }
  pecas.push([GEO.capsula, 0x6b4a2a, 'x', [0.02, 1.25, 0], [0.06, 0.1, 0.06]]);
  pecas.push([GEO.cil6, 0x6f8f3a, 'x', [0.02, 0.95, 0], [0.012, 0.6, 0.012]]);
  const g = mergeGeometries(pecas.map((pc) => { const x = geometriaDaPeca(pc, 0); x.deleteAttribute('skinIndex'); x.deleteAttribute('skinWeight'); return x; }));
  return g;
})();
