// Bonecos do jogo: deixa o pelotão, a torcida, os fiscais e o staff mais vivos e variados, sem pesar no celular.
//
// Pelotão (modelos do Meshy): todo mundo era gêmeo (dois modelos, mesma roupa). Aqui cada corredor ganha a sua roupa
// (camiseta/regata, short e tênis) e o seu tom de pele trocando as cores da própria textura no shader: nada de textura
// nova nem desenho a mais (cada boneco já era 1 desenho; agora tem o seu material, que usa o mesmo programa). A peça da
// roupa sai da altura do ponto no corpo em pose de bind (tênis embaixo, short no quadril, camiseta no tronco) e da cor
// da textura (clara e pouco saturada = roupa; marrom = pele). Uma luz de contorno leve (rim) destaca o boneco do asfalto.
// A passada casa com a velocidade de cada um (como a do jogador), com cadência e postura um pouco diferentes.
//
// Torcida, fiscais, voluntários e staff (feitos no código): gente com pernas, quadril, tronco, pescoço, braços, mãos,
// cabelo e olhos, em poses variadas (braços para cima, acenando, com bandeirinha, batendo palma, mão na grade).
// A torcida do cenário vira uma malha só por trecho (como antes) e se mexe no vertex shader (pula, balança, acena com o
// braço), sem custo de CPU: cada vértice sabe de que pessoa e de que braço é.
// Nada de logo, marca ou rosto de pessoa real.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

// ─── paletas ───
export const PELES = [0xeec29a, 0xe0ac7e, 0xd29a6a, 0xb77b4c, 0x8d5524, 0x6b3f1f, 0x4a2a16];
export const CABELOS = [0x1b120c, 0x2b1d14, 0x4a2f1c, 0x0f0f10, 0x7a5230, 0xb08a52, 0x8a8a8a];
// roupas de corrida reais: muita cor viva, mas também preto, branco, cinza e marinho
export const CAMISAS_CORRIDA = [0xf4f4f4, 0x1f1f22, 0xe53935, 0x1e88e5, 0x43a047, 0xfdd835, 0xfb8c00, 0x8e24aa,
  0xec407a, 0x00acc1, 0x283593, 0x9e9e9e, 0xc0ca33, 0xff7043, 0x26a69a, 0x5d4037];
export const SHORTS = [0x1c1c1f, 0x22252b, 0x263238, 0x1a237e, 0x37474f, 0x4e342e, 0x212121, 0x880e4f];
export const TENIS = [0xf2f2f2, 0x222222, 0x1e88e5, 0xff5722, 0xc6ff00, 0xe91e63, 0x9e9e9e, 0x00bfa5];
// torcida: roupa do dia a dia (camisetas, regatas, camisas), calça jeans, bermuda
const CAMISAS_TORCIDA = [0xffffff, 0x1f1f22, 0xe53935, 0x1e88e5, 0x2e7d32, 0xfdd835, 0xfb8c00, 0x7b1fa2, 0xf06292,
  0x00897b, 0x3949ab, 0x9e9e9e, 0x8d6e63, 0x26c6da, 0xffb300, 0x43a047];
const CALCAS = [0x2f4f7f, 0x3b5d8f, 0x24345e, 0x1d1d1f, 0x5d4037, 0x6d6d6d, 0xc8b48a, 0x37474f];
const BANDEIRAS = [[0x2e7d32, 0xfdd835], [0x1e88e5, 0xffffff], [0xe53935, 0xffffff], [0xfb8c00, 0x1f1f22], [0x8e24aa, 0xffffff], [0xfdd835, 0x1e88e5]];

const escolher = (arr, rnd = Math.random) => arr[Math.floor(rnd() * arr.length)];
const _c = new THREE.Color();

// ═══ PELOTÃO ═══════════════════════════════════════════════════════════════════

// altura de cada vértice no corpo (0 = sola, 1 = topo da cabeça) na pose de repouso do arquivo (com os ossos: a malha
// do Meshy vem deitada e quem a põe de pé é o esqueleto), gravada uma vez na geometria (compartilhada pelos clones):
// é o que separa tênis, short e camiseta no shader
export function marcarAlturas(cena) {
  cena.updateMatrixWorld(true);
  const v = new THREE.Vector3();
  cena.traverse((o) => {
    if (!o.isMesh || o.geometry.attributes.aAlt) return;
    const p = o.geometry.attributes.position, alt = new Float32Array(p.count);
    let min = Infinity, max = -Infinity;
    for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); if (o.isSkinnedMesh) o.applyBoneTransform(i, v); v.applyMatrix4(o.matrixWorld); alt[i] = v.y; min = Math.min(min, v.y); max = Math.max(max, v.y); }
    const h = Math.max(1e-6, max - min);
    for (let i = 0; i < p.count; i++) alt[i] = (alt[i] - min) / h;
    o.geometry.setAttribute('aAlt', new THREE.BufferAttribute(alt, 1));
    o.userData.faixaAlt = [min, max];
  });
}

// faixas do corpo (altura relativa): tênis até o tornozelo, short do meio da coxa à cintura, camiseta da cintura ao
// pescoço; os braços ficam acima do short e a camiseta só pega o que for claro (manga e regata), então a pele fica
export const FAIXAS_CORPO = { tenis: 0.075, shortDe: 0.36, shortAte: 0.56, camisaAte: 0.84 };

const RIM = new THREE.Color(0xdfe9ff);
function injetarVariacao(material, u, { recolorir = true } = {}) {
  material.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, u);
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', `#include <common>\n${recolorir ? 'attribute float aAlt;\nvarying float vAlt;' : ''}`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>\n${recolorir ? 'vAlt = aAlt;' : ''}`);
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', `#include <common>
uniform vec3 uRim; uniform float uRimForca;
${recolorir ? 'varying float vAlt; uniform vec3 uCamisa; uniform vec3 uShort; uniform vec3 uTenis; uniform vec3 uPele; uniform vec4 uFaixas;' : ''}`)
      .replace('#include <map_fragment>', `#include <map_fragment>
${recolorir ? `{
  vec3 c = diffuseColor.rgb;
  float mx = max(c.r, max(c.g, c.b)), mn = min(c.r, min(c.g, c.b));
  float sat = (mx - mn) / max(mx, 1e-4);
  float lum = dot(c, vec3(0.299, 0.587, 0.114));
  // roupa clara (branco e cinza claro da textura): vira a cor sorteada, guardando as dobras (sombreado da textura)
  float claro = smoothstep(0.22, 0.42, lum) * (1.0 - smoothstep(0.16, 0.34, sat));
  // roupa escura (short preto): só na faixa do short
  float escuro = (1.0 - smoothstep(0.035, 0.09, lum)) * (1.0 - smoothstep(0.3, 0.55, sat));
  float h = vAlt;
  float nosPes = 1.0 - smoothstep(uFaixas.x - 0.015, uFaixas.x + 0.015, h);
  float noShort = smoothstep(uFaixas.y - 0.01, uFaixas.y + 0.01, h) * (1.0 - smoothstep(uFaixas.z - 0.01, uFaixas.z + 0.01, h));
  float noTronco = smoothstep(uFaixas.z - 0.01, uFaixas.z + 0.01, h) * (1.0 - smoothstep(uFaixas.w - 0.01, uFaixas.w + 0.01, h));
  float dobra = clamp(lum / 0.62, 0.35, 1.15);
  // pele (marrom: g/r e b/r baixos, nem escura como o cabelo): decide antes de mexer na cor
  float gr = c.g / max(c.r, 1e-4), br = c.b / max(c.r, 1e-4);
  float pele = smoothstep(0.2, 0.27, gr) * (1.0 - smoothstep(0.6, 0.7, gr)) * step(br, gr) * smoothstep(0.022, 0.04, lum);
  // listras e detalhes coloridos da regata (vermelho, verde, azul): um tom mais escuro da cor sorteada
  float vivo = smoothstep(0.55, 0.75, sat) * (1.0 - pele) * noTronco;
  c = mix(c, uTenis * dobra, claro * nosPes);
  c = mix(c, uCamisa * dobra, claro * noTronco);
  c = mix(c, uCamisa * 0.45, vivo);
  c = mix(c, uShort * (0.75 + lum * 4.0), max(escuro, claro) * noShort);
  c = mix(c, c * uPele, pele * (1.0 - nosPes) * (1.0 - claro));
  diffuseColor.rgb = c;
}` : ''}`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
{ float fr = 1.0 - clamp(dot(normal, normalize(vViewPosition)), 0.0, 1.0); totalEmissiveRadiance += uRim * (uRimForca * fr * fr * fr); }`);
  };
  material.customProgramCacheKey = () => (recolorir ? 'boneco-variado' : 'boneco-rim');
  material.needsUpdate = true;
}

// pele do Meshy (marrom médio, linear) → tom pedido: o shader multiplica pela razão entre os dois
const PELE_BASE = new THREE.Color(0x70472f); // mediana da pele nas texturas da Corredora e do Maratonista
function razaoPele(alvo) {
  _c.set(alvo);
  return new THREE.Vector3(_c.r / PELE_BASE.r, _c.g / PELE_BASE.g, _c.b / PELE_BASE.b);
}

const corV = (hex) => { _c.set(hex); return new THREE.Vector3(_c.r, _c.g, _c.b); };

// veste um clone do pelotão: material próprio (mesmo programa) com roupa, tênis e pele sorteados
// devolve o visual escolhido (para testes e para o cachorro combinar, se quiser)
export function vestirNpc(model, rnd = Math.random, { rim = 0.22 } = {}) {
  const visual = {
    camisa: escolher(CAMISAS_CORRIDA, rnd), short: escolher(SHORTS, rnd), tenis: escolher(TENIS, rnd), pele: escolher(PELES, rnd)
  };
  const u = {
    uCamisa: { value: corV(visual.camisa) }, uShort: { value: corV(visual.short) }, uTenis: { value: corV(visual.tenis) },
    uPele: { value: razaoPele(visual.pele) },
    uFaixas: { value: new THREE.Vector4(FAIXAS_CORPO.tenis, FAIXAS_CORPO.shortDe, FAIXAS_CORPO.shortAte, FAIXAS_CORPO.camisaAte) },
    uRim: { value: new THREE.Vector3(RIM.r, RIM.g, RIM.b) }, uRimForca: { value: rim }
  };
  model.traverse((o) => {
    if (!o.isMesh || !o.geometry.attributes.aAlt) return;
    o.material = o.material.clone();
    injetarVariacao(o.material, u);
  });
  return visual;
}

// só o contorno de luz (o corredor do jogador: a roupa é a do personagem comprado, não muda)
export function contornoDeLuz(model, forca = 0.18) {
  const u = { uRim: { value: new THREE.Vector3(RIM.r, RIM.g, RIM.b) }, uRimForca: { value: forca } };
  model.traverse((o) => {
    if (!o.isMesh) return;
    for (const m of [].concat(o.material)) if (m?.isMeshStandardMaterial && !m.userData.rim) { m.userData.rim = true; injetarVariacao(m, u, { recolorir: false }); }
  });
}

// jeito de correr de cada um: cadência (quem é mais alto dá passada mais longa e mais lenta), tronco mais ou menos
// inclinado e um leve balanço do corpo
export function jeitoDeCorrer(rnd = Math.random) {
  const altura = 0.93 + rnd() * 0.11; // ×ALTURA_ATLETA
  return {
    altura,
    largura: 0.95 + rnd() * 0.1,
    cadencia: (1.02 / altura) * (0.96 + rnd() * 0.08),
    inclinacao: 0.02 + rnd() * 0.07,
    balanco: 0.5 + rnd() * 0.5
  };
}

// velocidade da animação de corrida do pelotão, no mesmo critério da do jogador (1,25 × PACE_BASE / pace): antes ela
// usava o pace base do jogador, e quem corria no mesmo ritmo dele mexia as pernas mais devagar ("patinando")
export function ritmoAnimNpc({ pace, paceRef, rapidez = 1, fator = 1, cadencia = 1, noAr = false }) {
  if (noAr) return 0.25;
  return 1.25 * rapidez * (paceRef / pace) * fator * cadencia;
}

// ═══ GENTE FEITA NO CÓDIGO (torcida, fiscais, voluntários, staff) ═══════════════

const GEO = {
  caixa: new THREE.BoxGeometry(1, 1, 1),
  tronco: new THREE.CylinderGeometry(1, 0.86, 1, 8, 1),
  membro: new THREE.CylinderGeometry(1, 0.82, 1, 6, 1),
  cabeca: new THREE.SphereGeometry(1, 10, 7),
  cabelo: new THREE.SphereGeometry(1, 10, 5, 0, Math.PI * 2, 0, Math.PI * 0.55),
  bola: new THREE.SphereGeometry(1, 6, 4),
  haste: new THREE.CylinderGeometry(1, 1, 1, 4, 1)
};
const matCache = new Map();
const matCor = (cor) => {
  if (!matCache.has(cor)) matCache.set(cor, new THREE.MeshStandardMaterial({ color: cor, roughness: 0.8 }));
  return matCache.get(cor);
};
const _u = new THREE.Vector3(), _y = new THREE.Vector3(0, 1, 0), _q = new THREE.Quaternion();
function peca(geo, cor, [x, y, z], [sx, sy, sz], rot = null) {
  const m = new THREE.Mesh(geo, matCor(cor));
  m.position.set(x, y, z); m.scale.set(sx, sy, sz);
  if (rot) m.quaternion.copy(rot);
  return m;
}
// membro (cilindro afinando) de `a` até `b`
function entre(cor, a, b, raio, geo = GEO.membro) {
  _u.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
  const L = _u.length();
  _q.setFromUnitVectors(_y, _u.normalize());
  // o cilindro do three vai de +y (topo, raio 1) a −y (base, 0,82): o topo fica em `a`
  _q.multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), Math.PI));
  return peca(geo, cor, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], [raio, L, raio], _q.clone());
}

// sorteia o visual de uma pessoa da torcida
export function sortearPessoa(rnd = Math.random, cores = null) {
  const crianca = rnd() < 0.12, mulher = rnd() < 0.5;
  return {
    camisa: cores ? cores[rnd() < 0.7 ? 0 : 1] : escolher(CAMISAS_TORCIDA, rnd),
    calca: escolher(CALCAS, rnd), bermuda: rnd() < 0.4,
    pele: escolher(PELES, rnd), cabelo: escolher(mulher ? CABELOS.slice(0, 6) : CABELOS, rnd),
    cabeloLongo: mulher && rnd() < 0.75, careca: !mulher && rnd() < 0.12,
    tenis: escolher([0xf2f2f2, 0x222222, 0x6d4c41, 0x1e88e5, 0x9e9e9e], rnd),
    esc: crianca ? 0.6 + rnd() * 0.12 : (mulher ? 0.92 : 0.97) + rnd() * 0.08,
    largura: 0.92 + rnd() * 0.18,
    bandeira: cores ? [cores[0], cores[1]] : escolher(BANDEIRAS, rnd)
  };
}

// pessoa em pé olhando para +z (a rua, do jeito que o cenário gira), pés em y = 0. `pose`: 'baixo', 'cima' (os dois
// braços para cima), 'acena' (um braço para cima), 'bandeira' (bandeirinha na mão levantada), 'palmas' (mãos juntas na
// frente do peito), 'grade' (mãos para a frente, apoiadas na grade) ou false (sem braços: o staff põe os dele).
// Devolve um Group; o primeiro filho é o tronco (quem chama pode trocar o material dele, como o colete do fiscal).
// Cada braço levantado tem userData.braco = { pivo: [x, y, z] } (o ombro), para a torcida acenar no shader.
export function pessoa(v = sortearPessoa(), pose = 'baixo', { colete = null } = {}) {
  const g = new THREE.Group(), L = v.largura, pele = v.pele;
  const tronco = new THREE.Mesh(GEO.tronco, matCor(colete || v.camisa));
  tronco.position.set(0, 1.2, 0); tronco.scale.set(0.19 * L, 0.56, 0.12 * L);
  g.add(tronco);
  if (colete) { // faixa refletiva e camiseta por baixo do colete
    g.add(peca(GEO.caixa, 0xf4f4f4, [0, 1.12, 0], [0.37 * L, 0.05, 0.25 * L]));
    g.add(peca(GEO.caixa, 0xf4f4f4, [0, 1.3, 0], [0.37 * L, 0.05, 0.25 * L]));
  }
  // quadril, pernas e tênis
  g.add(peca(GEO.caixa, v.calca, [0, 0.9, 0], [0.33 * L, 0.18, 0.21 * L]));
  for (const l of [-1, 1]) {
    const x = l * 0.09 * L;
    if (v.bermuda) {
      g.add(entre(v.calca, [x, 0.92, 0], [x, 0.55, 0.01], 0.085 * L));
      g.add(entre(pele, [x, 0.56, 0.01], [x, 0.09, 0], 0.055));
    } else g.add(entre(v.calca, [x, 0.92, 0], [x, 0.09, 0], 0.08 * L));
    g.add(peca(GEO.caixa, v.tenis, [x, 0.045, 0.04], [0.1, 0.09, 0.25]));
  }
  // pescoço, cabeça, cabelo e olhos (rosto simpático, sem traços de ninguém)
  g.add(entre(pele, [0, 1.5, 0], [0, 1.56, 0], 0.05));
  g.add(peca(GEO.cabeca, pele, [0, 1.65, 0], [0.105, 0.125, 0.11]));
  if (!v.careca) {
    g.add(peca(GEO.cabelo, v.cabelo, [0, 1.67, -0.012], [0.113, 0.13, 0.118]));
    if (v.cabeloLongo) g.add(peca(GEO.caixa, v.cabelo, [0, 1.55, -0.07], [0.2, 0.26, 0.06]));
  }
  for (const l of [-1, 1]) g.add(peca(GEO.bola, 0x1a1a1a, [l * 0.038, 1.67, 0.098], [0.014, 0.018, 0.01]));
  g.add(peca(GEO.caixa, 0x9a3b34, [0, 1.6, 0.104], [0.04, 0.008, 0.006])); // sorriso
  // braços: manga curta da cor da camisa, antebraço de pele e a mão
  const manga = colete || v.camisa;
  const braco = (l, mao, cotovelo, levantado = false) => {
    const ombro = [l * 0.2 * L, 1.42, 0];
    const partes = [entre(manga, ombro, cotovelo.map((c, i) => ombro[i] + (c - ombro[i]) * 0.45), 0.052 * L),
      entre(pele, cotovelo.map((c, i) => ombro[i] + (c - ombro[i]) * 0.45), cotovelo, 0.042),
      entre(pele, cotovelo, mao, 0.038), peca(GEO.bola, pele, mao, [0.045, 0.05, 0.045])];
    for (const p of partes) { if (levantado) p.userData.braco = { pivo: ombro }; g.add(p); }
    return ombro;
  };
  const baixo = (l) => braco(l, [l * 0.27 * L, 0.8, 0.03], [l * 0.25 * L, 1.1, -0.02]);
  if (pose === 'baixo') { baixo(-1); baixo(1); }
  else if (pose === 'cima') { braco(-1, [-0.36, 1.98, 0.05], [-0.3, 1.72, 0.02], true); braco(1, [0.36, 1.98, 0.05], [0.3, 1.72, 0.02], true); }
  else if (pose === 'acena' || pose === 'bandeira') {
    baixo(-1);
    const mao = [0.3 * L, 1.95, 0.04];
    braco(1, mao, [0.3 * L, 1.68, 0], true);
    if (pose === 'bandeira') { // bandeirinha de duas cores num cabo curto (sem desenho nem escudo)
      const [c1, c2] = v.bandeira;
      for (const p of [entre(0xd9d9d9, [mao[0], mao[1] - 0.08, mao[2]], [mao[0], mao[1] + 0.42, mao[2]], 0.01, GEO.haste),
        peca(GEO.caixa, c1, [mao[0] + 0.16, mao[1] + 0.33, mao[2]], [0.3, 0.09, 0.012]),
        peca(GEO.caixa, c2, [mao[0] + 0.16, mao[1] + 0.24, mao[2]], [0.3, 0.09, 0.012])]) { p.userData.braco = { pivo: [0.2 * L, 1.42, 0] }; g.add(p); }
    }
  } else if (pose === 'palmas') { for (const l of [-1, 1]) braco(l, [l * 0.03, 1.3, 0.26], [l * 0.22 * L, 1.15, 0.12]); }
  else if (pose === 'grade') { for (const l of [-1, 1]) braco(l, [l * 0.22 * L, 1.18, 0.42], [l * 0.23 * L, 1.18, 0.18]); }
  g.scale.setScalar(v.esc);
  return g;
}

// pose sorteada para a torcida (mais gente animada que parada)
const POSES = ['cima', 'acena', 'bandeira', 'palmas', 'grade', 'baixo', 'acena', 'cima'];
export const sortearPose = (rnd = Math.random) => escolher(POSES, rnd);

// ─── torcida animada no vertex shader ───
// atributos por vértice: aPessoa = (centro x, centro z, fase, modo + direção) e aBraco = (ombro x, y, z, peso).
// modo (parte inteira) 0 = bate palma, 1 = pula, 2 = balança, 3 = acena; a parte fracionária guarda para onde a pessoa
// olha (o braço levantado gira no ombro no plano da frente dela). Grade e faixa têm modo −1 (paradas)
const uTempo = { value: 0 };
export function matTorcida(base) {
  const m = base.clone();
  m.onBeforeCompile = (sh) => {
    sh.uniforms.uTempo = uTempo;
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nattribute vec4 aPessoa; attribute vec4 aBraco; uniform float uTempo;')
      .replace('#include <begin_vertex>', `#include <begin_vertex>
if (aPessoa.w >= 0.0) {
  // fase própria + a posição do trecho no mundo (dois trechos iguais não pulam juntos)
  float f = aPessoa.z + (modelMatrix[3].x + modelMatrix[3].z) * 0.37;
  float t = uTempo;
  // empolgação: vai e volta devagar (ninguém pula o tempo todo)
  float anima = smoothstep(-0.2, 0.6, sin(t * 0.45 + f * 1.7));
  float modo = floor(aPessoa.w);
  float ang = fract(aPessoa.w) / 0.9 * 6.2831853;
  vec3 k = vec3(sin(ang), 0.0, cos(ang)); // para onde a pessoa olha
  if (aBraco.w > 0.5) {
    // braço levantado: gira no ombro, de um lado para o outro (aceno), no plano da frente da pessoa
    float a = sin(t * 7.0 + f) * 0.42 * (0.45 + 0.55 * anima);
    vec3 r = transformed - aBraco.xyz;
    float c = cos(a), s = sin(a);
    transformed = aBraco.xyz + r * c + cross(k, r) * s + k * dot(k, r) * (1.0 - c);
  }
  if (modo > 0.5 && modo < 1.5) transformed.y += 0.16 * anima * max(0.0, sin(t * 9.0 + f));
  else if (modo > 1.5 && modo < 2.5) { float alto = clamp((transformed.y - 0.85) / 0.9, 0.0, 1.0); transformed += vec3(k.z, 0.0, -k.x) * sin(t * 2.6 + f) * 0.07 * alto; }
  else transformed.y += 0.035 * anima * max(0.0, sin(t * 8.0 + f));
}`);
  };
  m.customProgramCacheKey = () => 'torcida-animada';
  return m;
}

// junta as peças da torcida de um trecho (como o `achatar` do jogo) e grava os atributos da animação.
// `pessoas` = [{ grupo, modo, fase }] (os grupos das pessoas, filhos de `grupo`); devolve o grupo novo
export function achatarTorcida(grupo, pessoas, material) {
  grupo.updateMatrixWorld(true);
  const inv = grupo.matrixWorld.clone().invert(), donoDe = new Map(), geos = [], comTextura = [];
  for (const p of pessoas) p.grupo.traverse((o) => { if (o.isMesh) donoDe.set(o, p); });
  const m4 = new THREE.Matrix4(), v = new THREE.Vector3();
  grupo.traverse((o) => {
    if (!o.isMesh) return;
    if (Array.isArray(o.material) || o.material.map || o.material.transparent) { comTextura.push(o); return; }
    const g = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone();
    for (const k of Object.keys(g.attributes)) if (k !== 'position' && k !== 'normal') g.deleteAttribute(k);
    m4.multiplyMatrices(inv, o.matrixWorld);
    g.applyMatrix4(m4);
    const n = g.attributes.position.count, cor = new Float32Array(n * 3), ap = new Float32Array(n * 4), ab = new Float32Array(n * 4);
    const p = donoDe.get(o), braco = o.userData.braco;
    let centro = null, pivo = null, dir = 0;
    if (p) {
      p.grupo.getWorldPosition(v).applyMatrix4(inv); centro = [v.x, v.z];
      const f = new THREE.Vector3(0, 0, 1).transformDirection(p.grupo.matrixWorld).transformDirection(inv);
      dir = ((Math.atan2(f.x, f.z) % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
    }
    if (p && braco) { v.set(...braco.pivo); p.grupo.localToWorld(v).applyMatrix4(inv); pivo = [v.x, v.y, v.z]; }
    for (let i = 0; i < n; i++) {
      cor.set([o.material.color.r, o.material.color.g, o.material.color.b], i * 3);
      ap.set(p ? [centro[0], centro[1], p.fase, p.modo + (dir / (Math.PI * 2)) * 0.9] : [0, 0, 0, -1], i * 4);
      ab.set(pivo ? [pivo[0], pivo[1], pivo[2], 1] : [0, 0, 0, 0], i * 4);
    }
    g.setAttribute('color', new THREE.BufferAttribute(cor, 3));
    g.setAttribute('aPessoa', new THREE.BufferAttribute(ap, 4));
    g.setAttribute('aBraco', new THREE.BufferAttribute(ab, 4));
    geos.push(g);
  });
  const novo = new THREE.Group();
  novo.scale.copy(grupo.scale);
  if (geos.length) {
    const m = new THREE.Mesh(mergeGeometries(geos), material);
    m.castShadow = true;
    m.onBeforeRender = () => { uTempo.value = performance.now() / 1000; };
    novo.add(m);
  }
  for (const o of comTextura) {
    new THREE.Matrix4().multiplyMatrices(inv, o.matrixWorld).decompose(o.position, o.quaternion, o.scale);
    novo.add(o);
  }
  return novo;
}

// modo de animação que combina com a pose
export function modoDaPose(pose, rnd = Math.random) {
  if (pose === 'acena' || pose === 'bandeira') return rnd() < 0.5 ? 3 : 1;
  if (pose === 'cima') return rnd() < 0.6 ? 1 : 3;
  if (pose === 'palmas') return 0;
  if (pose === 'grade') return 2;
  return rnd() < 0.5 ? 2 : 0;
}
