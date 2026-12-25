// Corrida de Ribeirão Preto, segredos da cidade à esquerda da prova (o aviãozinho fica em src/aviaozinho.js):
// o Curupira de pés virados, o cano lendário que solta água no córrego, o relógio de rua do calorão com a capivara e a
// Pantera e o Leão batendo as mãos. Só cenário: tudo além de 8 m do eixo da prova, não é obstáculo, não dá ponto nem muda a
// corrida. Cada um mostra um recado curto depois de visto. Fatos e lugares: docs/percursos/ribeirao/EASTER-EGGS.md.
import * as THREE from 'three';
import { juntar } from './americanaModelos.js';
import { rigarQuadrupede } from './quadrupede.js';

// `limpo`: [m antes, m depois] sem a grade da torcida e sem árvore na faixa `faixa` (m do eixo, à esquerda), para dar para ver
export const SEGREDOS = {
  curupira: { onde: [-21.19837, -47.79694], d: 8.7, limpo: [15, 230], faixa: [7.4, 10.4], arquivo: '/modelos/curupira.glb', altura: 3.3,
    recado: () => '👣 As pegadas foram para um lado. O Curupira, para o outro' },
  cano: { onde: [-21.19101, -47.79761], d: 13.3, limpo: [80, 8], faixa: [7.4, 14.6], recado: () => '🚰 O cano lendário existe! E a água tem uns 230 mil anos' },
  relogio: { onde: [-21.20283, -47.7943], d: 10.6, limpo: [80, 8], faixa: [7.4, 15.4], arquivo: '/modelos/capivara-leve.glb', recado: (c, el) => recadoDoRelogio(c, !!el?.bicho) },
  mascotes: { onde: [-21.20479, -47.79231], d: 10.2, limpo: [80, 150], faixa: [7.4, 13], arquivos: ['/modelos/pantera.glb', '/modelos/leao.glb'], altura: 2.9,
    recado: () => '🐾 Pantera e Leão correndo juntos: só aqui!' }
};
export const VER = 330; // m: mais longe que isso não é desenhado
export const CURUPIRA = { sai: 0.5, corre: 2.7, vira: 0.35, acena: 1.5, some: 0.7, passo: 2.3 }; // s de cada parte; m entre pegadas
export const CANO = { treme: 145, jato: 115 }; // m antes dele
export const BATIDA = { de: 90, cada: 1.15, corre: 3.2 }; // m antes em que começam a bater as mãos; s entre uma e outra; s correndo junto com o corredor
// quantos metros à frente do corredor algo a `d` m do eixo (à esquerda) ainda cabe inteiro na tela; lat = m do corredor à direita do eixo
export const adianteNaBeira = (d, meia, tras = 7.6, lat = 0, larg = 1.05) => Math.max(20, Math.min(46, (d + lat + larg) / Math.max(0.1, meia) - tras));
const DUR_CURUPIRA = CURUPIRA.sai + CURUPIRA.corre + CURUPIRA.vira + CURUPIRA.acena + CURUPIRA.some;

export function recadoDoRelogio(c, tem = true) { // tem = a capivara já carregou
  const t = c?.temp ?? 24;
  if (c?.chuva > 0) return `🌧️ Chuva em Ribeirão? ${tem ? 'A capivara comemorou' : 'Milagre!'}`;
  return t >= 28 ? `🥵 ${t}°? Em Ribeirão isso é fresquinho` : t <= 15 ? `🧊 ${t}°?! A capivara foi buscar casaco` : `😎 ${t}° em Ribeirão? ${tem ? 'A capivara aproveitou' : 'Isso é friozinho'}`;
}
const suave = (a, b, t) => { const k = Math.max(0, Math.min(1, (t - a) / (b - a))); return k * k * (3 - 2 * k); };

// ─── peças ───
const CX = new THREE.BoxGeometry(1, 1, 1), CIL = new THREE.CylinderGeometry(1, 1, 1, 14), BOLA = new THREE.SphereGeometry(1, 10, 8), ANEL = new THREE.TorusGeometry(1, 0.16, 6, 16);
const cx = (cor, x, y, z, a, b, c, r) => [CX, cor, [x, y, z], [a, b, c], r], cil = (cor, x, y, z, r, h, rot) => [CIL, cor, [x, y, z], [r, h, r], rot];
class Curva extends THREE.Curve { constructor(f) { super(); this.f = f; } getPoint(t, o = new THREE.Vector3()) { return o.set(...this.f(t)); } }
export const JATO = { pe: [0.55, 3.15, 0.5], topo: 4.6, cai: [3.7, -1.2, 5], raio: 0.3 }; // m a partir do pé do cano (+x = rua, +z = quem vem): boca, quanto sobe e onde cai (dentro do córrego)
// tempo de subida e de queda proporcionais à raiz da altura, como água de verdade
export function pontoDoJato(t, J = JATO) {
  const alto = J.pe[1] + J.topo, a = Math.sqrt(J.topo), b = Math.sqrt(alto - J.cai[1]), T = t * (a + b), y = alto - (T - a) ** 2;
  return [J.pe[0] + (J.cai[0] - J.pe[0]) * t, y, J.pe[2] + (J.cai[2] - J.pe[2]) * t];
}
// cano de cobre: sobe de dentro do córrego e entorta um pouco para a rua, com a boca para cima
export function geometriaCano() {
  const COBRE = 0xb8683a, CLARO = 0xd58a55, ZINABRE = 0x5f9c86, B = JATO.pe, giro = [0.42, 0, -0.46];
  const cano = new THREE.TubeGeometry(new Curva((t) => { const y = -2.2 + (B[1] + 2.2) * t, k = Math.max(0, (y - 1.7) / (B[1] - 1.7)) ** 2; return [B[0] * k, y, B[2] * k]; }), 16, 0.4, 12);
  const na = (h, k = 1) => [B[0] - Math.sin(0.46) * h * k, B[1] - 0.8 * h, B[2] - Math.sin(0.42) * h * k];
  return juntar([[cano, COBRE, [0, 0, 0], [1, 1, 1]], cil(CLARO, ...na(0.06), 0.58, 0.2, giro), cil(CLARO, ...na(0.62), 0.5, 0.14, giro), cil(0x2a1a12, ...na(-0.075), 0.36, 0.012, giro),
    cil(CLARO, 0, 0.1, 0, 0.56, 0.16), cil(CLARO, 0, 0.34, 0, 0.56, 0.16), cil(CLARO, 0, 1.75, 0, 0.52, 0.14), cil(ZINABRE, 0, 0.75, 0, 0.412, 0.3), cil(ZINABRE, 0, 1.5, 0, 0.411, 0.12),
    // registro vermelho virado para quem vem correndo (+z)
    cil(0x7a4526, 0, 1.12, 0.5, 0.08, 0.5, [Math.PI / 2, 0, 0]), [ANEL, 0xd8343c, [0, 1.12, 0.78], [0.4, 0.4, 0.4]], cx(0xd8343c, 0, 1.12, 0.78, 0.76, 0.09, 0.07), cx(0xd8343c, 0, 1.12, 0.78, 0.09, 0.76, 0.07)]);
}
// jato: sobe da boca do cano, abre no alto e cai no córrego
export const ANEIS = 26;
export function geometriaJato() {
  const g = new THREE.TubeGeometry(new Curva((t) => pontoDoJato(t)), ANEIS, JATO.raio, 9), p = g.attributes.position;
  for (let i = 0; i <= ANEIS; i++) { const c = pontoDoJato(i / ANEIS), k = 0.9 + 1.5 * (i / ANEIS); for (let j = 0; j <= 9; j++) { const n = i * 10 + j, e = k * (1 + 0.12 * Math.sin(j * 2.1 + i * 1.7)); p.setXYZ(n, c[0] + (p.getX(n) - c[0]) * e, c[1] + (p.getY(n) - c[1]) * e, c[2] + (p.getZ(n) - c[2]) * e); } }
  return g;
}
// relógio de rua (frente +z): poste, caixa do painel, guarda-sol, toalha e ventilador
export function geometriaRelogio() {
  const ACO = 0x39424e, p = [cil(ACO, -1.25, 2, 0, 0.12, 4), cil(ACO, 1.25, 2, 0, 0.12, 4), cx(ACO, 0, 0.06, 0, 3.2, 0.12, 0.6), cx(ACO, 0, 5.3, 0, 4.3, 2.75, 0.34), cx(0x1f6fd6, 0, 6.77, 0, 4.3, 0.2, 0.4)];
  return juntar(p);
}
export function geometriaSombra() {
  const p = [cil(0xe9e4d6, 0, 1.25, -0.9, 0.05, 2.5), [BOLA, 0xf4f4f0, [0, 2.56, -0.9], [0.08, 0.08, 0.08]]];
  // guarda-sol: gomos vermelhos e brancos
  const N = 10, pos = [], cor = [], c = new THREE.Color();
  for (let i = 0; i < N; i++) { const [a, b] = [i, i + 1].map((k) => k / N * Math.PI * 2); c.set(i % 2 ? 0xf6f1e4 : 0xf0563c); for (const q of [[0, 2.5, -0.9], [Math.cos(b) * 1.6, 1.95, -0.9 + Math.sin(b) * 1.6], [Math.cos(a) * 1.6, 1.95, -0.9 + Math.sin(a) * 1.6]]) { pos.push(...q); cor.push(c.r, c.g, c.b); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(cor, 3)); g.computeVertexNormals();
  p.push(cx(0x2fa7c9, 0.15, 0.03, 0.15, 3, 0.05, 1.9), cx(0xf6f1e4, -0.7, 0.045, 0.15, 0.3, 0.05, 1.91), cx(0xf6f1e4, 1, 0.045, 0.15, 0.3, 0.05, 1.91)); // toalha listrada
  // ventilador de pé, à esquerda da capivara
  p.push(cil(0xdfe3e8, -1.95, 0.05, 0.1, 0.3, 0.08), cil(0xdfe3e8, -1.95, 0.6, 0.1, 0.035, 1.1), [ANEL, 0xc9d0d8, [-1.95, 1.3, 0.16], [0.42, 0.42, 0.42]], cil(0x8b95a1, -1.95, 1.3, 0.02, 0.1, 0.22, [Math.PI / 2, 0, 0]));
  return { fixo: juntar(p), pano: g };
}
// a capivara 3D do jogo (a que cruza a pista na prova do parque), deitada: as patas de trás ficam escondidas embaixo dela
export const CAPIVARA = { altura: 1.75, deita: 0.33, pata: 1.35 }; // m; quanto da altura some no chão
export function capivaraDeitada(gltf, preparar) {
  preparar?.(gltf.scene); const A = CAPIVARA.altura, malha = rigarQuadrupede(gltf.scene, A), g = new THREE.Group(), cabeca = malha.skeleton.getBoneByName('cabeca'); malha.castShadow = false; g.add(malha); g.userData.malha = malha; malha.position.y = -A * CAPIVARA.deita;
  for (const k of [0, 1]) malha.skeleton.getBoneByName(`coxa${k}`).rotation.z = CAPIVARA.pata; // patas da frente esticadas na toalha
  // óculos escuros presos na cabeça (medidas em frações da altura, no espaço do animal em pé)
  malha.updateMatrixWorld(true); const o = new THREE.Mesh(geometriaOculos(A), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.25 })), c = malha.worldToLocal(cabeca.getWorldPosition(new THREE.Vector3())); o.position.copy(c).negate(); cabeca.add(o); g.userData.oculos = o;
  return g;
}
// lentes viradas um pouco para fora (os olhos dela ficam dos lados), ponte por cima do focinho e hastes até a orelha
export const OCULOS = { x: 0.47, y: 0.875, z: 0.125, r: 0.085, abre: 0.5, haste: 0.26 };
export function geometriaOculos(A = 1, o = OCULOS) {
  const P = 0x15181d, L = 0x33475c, p = [], ca = Math.cos(o.abre), sa = Math.sin(o.abre);
  for (const s of [-1, 1]) { const giro = [0, -s * o.abre, Math.PI / 2], fx = o.x - o.r * sa, fz = o.z + o.r * ca;
    p.push(cil(P, o.x * A, o.y * A, s * o.z * A, o.r * A, 0.02 * A, giro), cil(L, (o.x + 0.008 * ca) * A, o.y * A, s * (o.z + 0.008 * sa) * A, o.r * 0.8 * A, 0.02 * A, giro), cx(P, (fx - o.haste / 2) * A, (o.y + 0.02) * A, s * (fz + 0.012) * A, o.haste * A, 0.022 * A, 0.016 * A, [0, -s * 0.06, 0.12])); }
  p.push(cx(P, (o.x + o.r * sa * 0.75) * A, (o.y + 0.03) * A, 0, 0.026 * A, 0.026 * A, (o.z - o.r * 0.55) * 2 * A)); return juntar(p);
}
// pegada (dedos para +z), deitada no chão
export function geometriaPegada() {
  const d = (x, z, a, b) => { const g = new THREE.CircleGeometry(1, 9); g.rotateX(-Math.PI / 2); return [g, 0x4a3018, [x, 0, z], [a, 1, b]]; };
  return juntar([d(0, -0.32, 0.17, 0.2), d(0.03, 0.02, 0.16, 0.3), d(0, 0.27, 0.23, 0.18), d(-0.17, 0.52, 0.085, 0.1), d(-0.03, 0.57, 0.07, 0.085), d(0.09, 0.55, 0.06, 0.075), d(0.19, 0.49, 0.055, 0.065), d(0.27, 0.4, 0.05, 0.055)]);
}
// número do painel em pontinhos de LED (textura só do jogo)
function painel(temp) {
  const c = document.createElement('canvas'); c.width = 256; c.height = 160; const g = c.getContext('2d');
  g.fillStyle = '#0b0d10'; g.fillRect(0, 0, 256, 160); g.fillStyle = temp >= 28 ? '#ff5a2a' : temp <= 15 ? '#6fd0ff' : '#ffc02e'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '900 132px "Arial Black", Arial, sans-serif'; g.fillText(`${temp}°`, 136, 88, 236);
  g.fillStyle = 'rgba(11,13,16,0.55)'; for (let i = 0; i < 256; i += 8) g.fillRect(i, 0, 2, 160); for (let i = 0; i < 160; i += 8) g.fillRect(0, i, 256, 2);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
// folhas, confete e gotas: um desenho só
function criarFagulhas(max = 110) {
  const pos = new Float32Array(max * 3).fill(-999), cor = new Float32Array(max * 3), vel = new Float32Array(max * 3), vida = new Float32Array(max), cai = new Float32Array(max), g = new THREE.BufferGeometry(), c = new THREE.Color(); let prox = 0, vivas = 0;
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.BufferAttribute(cor, 3));
  const m = new THREE.Points(g, new THREE.PointsMaterial({ size: 0.34, vertexColors: true })); m.frustumCulled = false; m.visible = false; m.name = 'fagulhas';
  return { m, limpar() { pos.fill(-999); vida.fill(0); m.visible = false; },
    solta([x, y, z], n, cores, { forca = 3, sobe = 3, dura = 1.2, queda = -5, espalha = 0.4 } = {}) {
      for (let k = 0; k < n; k++) { const i = prox; prox = (prox + 1) % max; const a = Math.random() * Math.PI * 2, f = forca * (0.3 + Math.random()); pos.set([x + (Math.random() - 0.5) * espalha, y + (Math.random() - 0.5) * espalha, z + (Math.random() - 0.5) * espalha], i * 3); vel.set([Math.cos(a) * f, sobe * (0.4 + Math.random() * 0.9), Math.sin(a) * f], i * 3); vida[i] = dura * (0.6 + Math.random() * 0.6); cai[i] = queda; c.set(cores[k % cores.length]); cor.set([c.r, c.g, c.b], i * 3); }
      m.visible = true; g.attributes.color.needsUpdate = true;
    },
    atualizar(dt) { if (!m.visible) return; vivas = 0; for (let i = 0; i < max; i++) { if (vida[i] <= 0) continue; vida[i] -= dt; if (vida[i] <= 0) { pos[i * 3 + 1] = -999; continue; } vivas++; vel[i * 3 + 1] += cai[i] * dt; for (let k = 0; k < 3; k++) pos[i * 3 + k] += vel[i * 3 + k] * dt; } g.attributes.position.needsUpdate = true; if (!vivas) m.visible = false; } };
}

// ─── personagens com esqueleto ───
const _a = new THREE.Vector3(), _b = new THREE.Vector3(), _q = new THREE.Quaternion(), _w = new THREE.Quaternion(), _p = new THREE.Quaternion();
// vira o osso para o filho dele apontar para o ponto `alvo` (mundo); k = quanto (0 a 1)
export function mirar(osso, filho, alvo, k = 1) {
  if (!osso || !filho || k <= 0) return;
  osso.updateWorldMatrix(true, true); osso.getWorldPosition(_a); filho.getWorldPosition(_b); _b.sub(_a).normalize(); _a.subVectors(alvo, _a).normalize();
  osso.getWorldQuaternion(_w); osso.parent.getWorldQuaternion(_p).invert(); _q.setFromUnitVectors(_b, _a).multiply(_w).premultiply(_p); osso.quaternion.slerp(_q, k);
}
// pés virados para trás, como na lenda: meia-volta de cada pé em torno da canela (depois da animação do quadro)
export function virarPes(ossos) { for (const n of ['LeftFoot', 'RightFoot']) { const o = ossos[n]; if (o) { _a.copy(o.position).normalize(); o.quaternion.premultiply(_q.setFromAxisAngle(_a, Math.PI)); } } }
function boneco(gltf, altura, preparar) {
  const cena = gltf.scene, g = new THREE.Group(), ossos = {}; cena.removeFromParent();
  if (!cena.userData.medida) { // medido uma vez, na pose original (o mesmo modelo volta na próxima corrida)
    preparar?.(cena); cena.updateMatrixWorld(true); const b = new THREE.Box3().setFromObject(cena, true), k = altura / (b.max.y - b.min.y); cena.userData.medida = true;
    cena.scale.multiplyScalar(k); cena.position.set(-(b.min.x + b.max.x) / 2 * k, -b.min.y * k, -(b.min.z + b.max.z) / 2 * k);
  }
  cena.traverse((o) => { if (o.isBone) ossos[o.name.replace(/^mixamorig:?/, '')] = o; if (o.isMesh) { o.castShadow = false; o.frustumCulled = false; } });
  g.add(cena); const mixer = new THREE.AnimationMixer(cena), acoes = {}; for (const a of gltf.animations) acoes[a.name] = mixer.clipAction(a);
  return { g, ossos, mixer, acoes, primeira: Object.values(acoes)[0] };
}

// em(s): ponto da pista { x, z, ang }; chao(x, z): altura do que está desenhado; carregar(url): GLB; preparar(cena): material fosco
export function criarSegredosRibeirao({ scene, estado, som, em, localizar, volta = () => 0, chao, aviso, avisoLivre = () => true, velocidade = () => 0, visao = () => [0.2835, 7.6], carregar, preparar }) {
  let els = null, grupo = null, faisca = null, t = 0; const soltar = [], gltfs = {};
  const guarda = (o) => { soltar.push(o); return o; };
  const noLado = (s, d) => { const p = em(s), rx = Math.cos(p.ang), rz = Math.sin(p.ang), x = p.x - rx * d, z = p.z - rz * d; return { x, y: chao(x, z), z, ang: p.ang, fx: Math.sin(p.ang), fz: -Math.cos(p.ang), rx, rz }; };
  const mat = () => guarda(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.75 }));
  // onde ficam (antes de montar o mundo: as árvores precisam saber)
  function definir() { els = {}; const V = volta(); for (const [k, c] of Object.entries(SEGREDOS)) { let s = localizar(...c.onde).s; if (V && s > V) s -= V; const fita = []; for (let q = s - c.limpo[0]; q <= s + c.limpo[1]; q += 4) fita.push(em(q)); const xs = fita.map((p) => p.x), zs = fita.map((p) => p.z);
    els[k] = { k, c, s, ss: V ? [s, s + V] : [s], fita, caixa: [Math.min(...xs) - 20, Math.max(...xs) + 20, Math.min(...zs) - 20, Math.max(...zs) + 20], dito: false, visto: false }; } return els; }
  const naFaixa = (el, s) => el.ss.some((q) => s > q - el.c.limpo[0] && s < q + el.c.limpo[1]);
  const semTorcida = (s, lado) => !!els && lado < 0 && Object.values(els).some((el) => naFaixa(el, s));
  // árvore, banco ou poste entre o corredor e o segredo; s e d (m do eixo, negativo = esquerda) do ponto
  const ocupa = (s, d, folga = 0) => !!els && d < 0 && Object.values(els).some((el) => naFaixa(el, s) && -d > el.c.faixa[0] - folga && -d < el.c.faixa[1] + folga);

  // o mesmo para um ponto do mapa (árvores do mundo)
  function ocupaPonto(x, z, folga = 0) {
    if (!els) return false;
    for (const { c, fita, caixa } of Object.values(els)) {
      if (x < caixa[0] || x > caixa[1] || z < caixa[2] || z > caixa[3]) continue;
      let m = null, dm = 1e9; for (const p of fita) { const d = (p.x - x) ** 2 + (p.z - z) ** 2; if (d < dm) { dm = d; m = p; } }
      const dx = x - m.x, dz = z - m.z, d = -(dx * Math.cos(m.ang) + dz * Math.sin(m.ang)), ao = Math.abs(dx * Math.sin(m.ang) - dz * Math.cos(m.ang)); if (ao < 5 && d > c.faixa[0] - folga && d < c.faixa[1] + folga) return true;
    }
    return false;
  }

  function montar() {
    desmontar(); if (!els) definir();
    grupo = new THREE.Group(); grupo.name = 'segredos-ribeirao'; scene.add(grupo); faisca = criarFagulhas(); grupo.add(faisca.m); guarda(faisca.m.geometry); guarda(faisca.m.material);
    const m = mat();
    const por = (el, d, giro) => { const q = noLado(el.s, d), g = new THREE.Group(); g.position.set(q.x, q.y, q.z); g.rotation.y = giro(q); g.visible = false; grupo.add(g); el.g = g; el.q = q; return g; };
    const paraOCorredor = (q) => Math.atan2(-q.fx, -q.fz); // frente (+z) para quem vem
    { // cano: +x do modelo aponta para a rua
      const el = els.cano, g = por(el, el.c.d, paraOCorredor), rua = noLado(el.s, 8.2); g.position.y = rua.y; // a altura é a da beira do córrego
      el.cano = new THREE.Group(); el.cano.add(new THREE.Mesh(guarda(geometriaCano()), m)); el.jato = new THREE.Mesh(guarda(geometriaJato()), guarda(new THREE.MeshStandardMaterial({ color: 0xeaf7ff, emissive: 0x6d8794, transparent: true, opacity: 0.86, roughness: 0.2, depthWrite: false })));
      el.jato.visible = false; g.add(el.cano, el.jato); el.idx = el.jato.geometry.index.count;
    }
    { // relógio e capivara na sombra
      const el = els.relogio, g = por(el, el.c.d, paraOCorredor), s2 = geometriaSombra(); g.add(new THREE.Mesh(guarda(geometriaRelogio()), m));
      el.painel = new THREE.Mesh(guarda(new THREE.PlaneGeometry(4, 2.5)), guarda(new THREE.MeshBasicMaterial({ color: 0xffffff }))); el.painel.position.set(0, 5.3, 0.18); g.add(el.painel);
      const canto = new THREE.Group(); canto.position.set(-0.75, 0, 3); canto.scale.setScalar(1.55); g.add(canto); canto.add(new THREE.Mesh(guarda(s2.fixo), m), new THREE.Mesh(guarda(s2.pano), guarda(new THREE.MeshStandardMaterial({ vertexColors: true, side: THREE.DoubleSide, roughness: 0.9, emissive: 0x2a1c16 }))));
      el.capivara = new THREE.Group(); el.capivara.rotation.y = -0.95; el.capivara.position.set(0.05, 0.05, 0.1); canto.add(el.capivara); el.bicho = null;
      el.pas = new THREE.Mesh(guarda(juntar([0, 1, 2].map((i) => cx(0x49a7e0, Math.cos(i * 2.094) * 0.2, Math.sin(i * 2.094) * 0.2, 0, 0.34, 0.14, 0.02, [0.3, 0, i * 2.094])))), m); el.pas.position.set(-1.95, 1.3, 0.18); canto.add(el.pas); el.temp = null;
    }
    { // Curupira e as pegadas
      const el = els.curupira; el.g = new THREE.Group(); el.g.visible = false; grupo.add(el.g); el.t = -1; el.feito = false;
      el.pegadas = new THREE.InstancedMesh(guarda(geometriaPegada()), guarda(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, polygonOffset: true, polygonOffsetFactor: -6, polygonOffsetUnits: -14 })), 90); el.pegadas.count = 0; el.pegadas.frustumCulled = false; el.pegadas.renderOrder = 1; grupo.add(el.pegadas); soltar.push(el.pegadas);
    }
    { const el = els.mascotes; por(el, el.c.d, paraOCorredor); posMascotes(); }
    const vez = grupo; // GLBs em segundo plano: se faltar um, o segredo dele não aparece e o recado também não
    const pega = (url) => (gltfs[url] ||= carregar(url)).catch(() => { delete gltfs[url]; return null; });
    pega(SEGREDOS.curupira.arquivo).then((g) => { if (!g || vez !== grupo) return; const el = els.curupira; el.b = boneco(g, el.c.altura, preparar); el.g.add(el.b.g); el.b.primeira?.play(); el.b.mixer.update(0); });
    pega(SEGREDOS.relogio.arquivo).then((g) => { if (!g || vez !== grupo) return; const el = els.relogio; el.bicho = g.scene.userData.deitada ||= capivaraDeitada(g, preparar); el.capivara.add(el.bicho); });
    Promise.all(SEGREDOS.mascotes.arquivos.map(pega)).then((v) => { if (v.some((g) => !g) || vez !== grupo) return; const el = els.mascotes; el.bs = v.map((g, i) => { const b = boneco(g, el.c.altura, preparar); b.g.position.x = (i ? 1 : -1) * 1.25; b.g.rotation.y = (i ? -1 : 1) * 0.3; el.g.add(b.g); b.primeira?.play(); b.mixer.update(i * 0.4); return b; }); });
  }
  function desmontar() { if (grupo) { for (const el of Object.values(els || {})) { el.b = el.bs = null; el.bicho?.removeFromParent(); el.bicho = null; } grupo.removeFromParent(); } for (const o of soltar) o.dispose?.(); soltar.length = 0; grupo = faisca = null; som()?.corrego?.(0); }
  function posMascotes() { const el = els.mascotes; Object.assign(el, { tb: 0, n: 0, tc: null, guia: el.s }); if (el.g) { el.g.position.set(el.q.x, el.q.y, el.q.z); el.g.rotation.y = Math.atan2(-el.q.fx, -el.q.fz); } }
  function limpar() { desmontar(); els = null; }
  // o segredo volta ao começo no metro `s` (corrida nova, ou a segunda volta da mesma corrida)
  function rearmar(el, s) {
    el.s = s; el.dito = el.visto = false; if (el.g) el.g.visible = false;
    if (el.k === 'curupira') { el.t = -1; el.feito = false; if (el.pegadas) el.pegadas.count = 0; } else if (el.k === 'cano') { el.jorro = 0; el.jato.visible = false; } else if (el.k === 'relogio') el.temp = null; else posMascotes();
  }
  function zerar() { for (const el of Object.values(els)) rearmar(el, el.ss[0]); faisca.limpar(); }
  const dizer = (el, quando) => { if (!el.dito && el.visto && quando && avisoLivre()) { el.dito = true; aviso(el.c.recado(estado().clima, el), '', 3200); } };

  const adiante = (el, larg) => { const e = estado(), [meia, tras] = visao(); return adianteNaBeira(el.c.d, meia, tras, e.d || 0, larg); };
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), V = new THREE.Vector3(), UM = new THREE.Vector3(1, 1, 1);
  function animarCurupira(el, e, dt) {
    const C = CURUPIRA, frente = adiante(el, 1);
    if (el.t < 0) {
      if (el.feito || !el.b || e.s < el.s - frente || e.s > el.s + 40) { dizer(el, el.feito && e.s < el.s + 420); if (el.feito && e.s > el.s + 420) el.pegadas.count = 0; return; }
      el.t = 0; el.feito = true; el.guia = e.s + frente; el.pe = 0; el.ult = el.guia; el.g.visible = true; el.visto = true;
      const q = noLado(el.guia, el.c.d); faisca.solta([q.x, q.y + 1, q.z], 26, [0x4f9a3a, 0x7ec24a, 0xe88a2a], { forca: 2.4, sobe: 3 });
    }
    el.t += dt; const T = el.t, v = velocidade(), fimCorre = C.sai + C.corre, acena = fimCorre + C.vira, some = acena + C.acena;
    if (T >= DUR_CURUPIRA) { el.t = -1; el.g.visible = false; return; }
    el.guia = Math.max(el.guia + 7 * dt, Math.min(e.s + frente, el.guia + (v * 1.4 + 7) * dt)); // se o corredor parar, ele segue
    // o rumo sai de uma corda da pista: o traçado tem quinas
    const q = noLado(el.guia, el.c.d), a = em(el.guia - 6), b = em(el.guia + 6), rumo = Math.atan2(b.x - a.x, b.z - a.z), virou = suave(fimCorre, acena, T), giro = suave(some, DUR_CURUPIRA, T), pulo = Math.sin(Math.PI * Math.max(0, Math.min(1, (T - fimCorre) / C.vira))) * 0.7;
    el.g.position.set(q.x, q.y + pulo + giro * 1.2, q.z); el.g.rotation.y = rumo + Math.PI * virou + giro * 14; el.g.scale.setScalar(Math.max(0.01, Math.min(1, T / 0.25) * (1 - giro ** 2)));
    // de costas para onde vai, a corrida toca ao contrário
    el.b.primeira.timeScale = (virou > 0.5 ? -1 : 1) * Math.max(0.9, Math.min(1.7, v / 16)); el.b.mixer.update(dt); virarPes(el.b.ossos);
    if (virou > 0.5 && giro < 0.9) { const o = el.b.ossos, k = suave(acena - 0.1, acena + 0.15, T); o.RightArm?.getWorldPosition(V); const h = el.c.altura, r = Math.sin(T * 13) * 0.35 * h; V.x += q.rx * r; V.z += q.rz * r; V.y += h; mirar(o.RightArm, o.RightForeArm, V, k); mirar(o.RightForeArm, o.RightHand, V, k); }
    // pegadas: os dedos apontam para trás, porque os pés são virados (só enquanto ele corre de frente)
    while (el.guia - el.ult > C.passo && T < fimCorre && el.pe < el.pegadas.instanceMatrix.count) { el.ult += C.passo; const sd = el.pe % 2 ? 1 : -1, w = noLado(el.ult, el.c.d + sd * 0.34); M.compose(V.set(w.x, w.y + 0.05, w.z), Q.setFromEuler(E.set(0, rumo + Math.PI - sd * 0.16, 0)), UM); M.scale(_b.set(1.5, 1, 1.5)); el.pegadas.setMatrixAt(el.pe++, M); el.pegadas.count = el.pe; el.pegadas.instanceMatrix.needsUpdate = true; }
    if (giro > 0 && Math.random() < dt * 40) faisca.solta([q.x, q.y + 1.4, q.z], 6, [0x4f9a3a, 0x7ec24a, 0xe88a2a, 0xffb13d], { forca: 3.4, sobe: 4 });
  }
  function animarCano(el, falta, dt) {
    const treme = falta < CANO.treme && falta > CANO.jato - 8 ? 1 : falta <= CANO.jato && falta > -15 ? 0.35 : 0, jorra = falta < CANO.jato && falta > -25;
    el.cano.rotation.set(Math.sin(t * 47) * 0.022 * treme, 0, Math.sin(t * 39 + 1) * 0.028 * treme); el.cano.position.y = Math.abs(Math.sin(t * 31)) * 0.05 * treme;
    el.jorro = jorra ? Math.min(1, (el.jorro || 0) + dt * 1.9) : 0; el.jato.visible = el.jorro > 0; if (jorra) el.visto = true;
    el.jato.geometry.setDrawRange(0, el.idx / ANEIS * Math.ceil(ANEIS * el.jorro)); el.jato.scale.set(1 + 0.02 * Math.sin(t * 19), 1 + 0.015 * Math.sin(t * 23), 1);
    if (el.jorro > 0 && Math.random() < dt * 34) { const cai = el.jorro >= 1 && Math.random() < 0.6; V.set(...pontoDoJato(cai ? 1 : 0.3 * el.jorro)).applyMatrix4(el.g.matrixWorld); faisca.solta(V.toArray(), 5, [0xf2fbff, 0xcfeaf7, 0xffffff], { forca: cai ? 2 : 1, sobe: cai ? 4.4 : 1.6, dura: 0.8, queda: -9, espalha: cai ? 1.2 : 0.6 }); }
    som()?.corrego?.(el.jorro * Math.max(0, 1 - Math.abs(falta) / 120)); dizer(el, falta < 30);
  }
  function animarRelogio(el, falta, e, dt) {
    const c = e.clima, temp = Math.round(c?.temp ?? 24);
    if (el.temp !== temp) { el.temp = temp; el.painel.material.map?.dispose(); el.painel.material.map = typeof document === 'undefined' ? null : painel(temp); el.painel.material.needsUpdate = true; el.capivara.visible = temp > 15 || c?.chuva > 0; }
    el.pas.rotation.z += dt * (temp >= 20 ? 17 : 0); if (el.bicho) { const m = el.bicho.userData.malha, h = m.skeleton.getBoneByName('cabeca'); h.rotation.set(0, (m.userData.giroCabeca || 0) + Math.sin(t * 0.9) * 0.3, Math.sin(t * 1.7) * 0.04); el.bicho.scale.y = 1 + Math.sin(t * 2.2) * 0.012; } // olha em volta e respira
    el.painel.material.color.setScalar(0.92 + 0.08 * Math.sin(t * 5)); if (falta < 90) el.visto = true; dizer(el, falta < 27);
  }
  function animarMascotes(el, falta, e, dt) {
    if (!el.bs) return;
    const B = BATIDA, bate = falta < B.de && falta > -10, frente = adiante(el, 2.1); if (bate) { el.tb += dt; el.visto = true; }
    // esperam de frente; quando o corredor chega, viram e correm um pedaço junto com ele
    if (el.tc == null && falta <= frente && falta > 0) el.tc = 0;
    let v = 0; if (el.tc != null && el.tc < B.corre) { el.tc += dt; v = velocidade(); el.guia = Math.max(el.guia, Math.min(e.s + frente, el.guia + (v * 1.4 + 4) * dt)); }
    if (el.tc != null) { const q = noLado(el.guia, el.c.d), a = em(el.guia - 6), b = em(el.guia + 6); el.g.position.set(q.x, q.y, q.z); el.g.rotation.y = Math.atan2(b.x - a.x, b.z - a.z) + Math.PI * (1 - suave(0, 0.4, el.tc)); }
    const f = bate ? (el.tb % B.cada) / B.cada : 0, k = bate ? suave(0.05, 0.36, f) * (1 - suave(0.55, 0.92, f)) : 0, pulo = k * 0.32;
    el.g.updateWorldMatrix(true, false); const alvo = V.set(0, el.c.altura * 0.93 + pulo, 0.25).applyMatrix4(el.g.matrixWorld).clone();
    el.bs.forEach((b, i) => { const sd = i ? 1 : -1, o = b.ossos; b.primeira.timeScale = v ? Math.max(1, Math.min(1.6, v / 17)) : 0.85; b.mixer.update(dt); b.g.position.set(sd * (1.25 - 0.22 * k), pulo, 0); b.g.rotation.set(0, -sd * (0.25 + 0.3 * k) * (v ? 0.4 : 1), sd * 0.1 * k); if (k > 0) { const L = i ? 'Right' : 'Left'; b.g.updateWorldMatrix(true, true); mirar(o[`${L}Arm`], o[`${L}ForeArm`], alvo, k); mirar(o[`${L}ForeArm`], o[`${L}Hand`], alvo, k); } }); // (de frente para nós, a mão de dentro de quem está à esquerda da tela é a esquerda dele)
    const n = bate ? Math.floor(el.tb / B.cada + 0.58) : 0; if (n > el.n) { el.n = n; faisca.solta(alvo.toArray(), 24, [0xffd21f, 0x35c9c2, 0x9be03a, 0xff7ab8, 0xffffff], { forca: 2.6, sobe: 3.4, dura: 1.1 }); }
    dizer(el, el.tc > 1.2);
  }
  function atualizar(dt) {
    if (!grupo) return; const e = estado();
    if (e.modo === 'pausa') { som()?.corrego?.(0); return; }
    if (e.modo !== 'jogando') { if (t) { t = 0; zerar(); som()?.corrego?.(0); } return; }
    for (const el of Object.values(els)) if (el.ss[1] && el.s !== el.ss[1] && e.s > el.s + 600) rearmar(el, el.ss[1]); // prova em duas voltas: tudo de novo na segunda
    t += dt; faisca.atualizar(dt); animarCurupira(els.curupira, e, dt);
    for (const k of ['cano', 'relogio', 'mascotes']) { const el = els[k], falta = (el.guia ?? el.s) - e.s, ver = falta < VER && falta > -40; if (!ver) { if (el.g.visible) { el.g.visible = false; if (k === 'cano') som()?.corrego?.(0); } continue; } if (!el.g.visible) { el.g.visible = true; el.g.updateMatrixWorld(true); } if (k === 'cano') animarCano(el, falta, dt); else if (k === 'relogio') animarRelogio(el, falta, e, dt); else animarMascotes(el, falta, e, dt); }
  }
  return { definir, montar, limpar, atualizar, semTorcida, ocupa, ocupaPonto, els: () => els, info: () => els && Object.fromEntries(Object.entries(els).map(([k, el]) => [k, { s: Math.round(el.s), visivel: !!el.g?.visible, visto: el.visto, dito: el.dito, pronto: k === 'curupira' ? !!el.b : k === 'mascotes' ? !!el.bs : k === 'relogio' ? !!el.bicho : true }])) };
}
