// Corrida em Interlagos: os modelos das estruturas do autódromo, montados a partir do plano de
// src/interlagosEstruturas.js. Tudo em poucas malhas mescladas (cores por vértice + uma textura-atlas desenhada em
// canvas) cortadas em pedaços de ~150 m da volta, que somem quando ficam longe da câmera (além da neblina).
// Torcida das arquibancadas: a textura do atlas (gente sentada nos degraus) e, nas duas primeiras fileiras, bonecos
// instanciados com camisas verde-amarelas e bandeiras do Brasil. Sem marcas: os painéis só têm "MAPMOVE".
// Números (draw calls e triângulos): docs/agentes/interlagos-arquibancadas.md.
import * as THREE from 'three';
import { TRECHOS, BEIRA, MURO_RETA, ARMCO, mod, noTrecho, pertoDeOutroTrecho, curvasMarcadas } from './interlagosEstruturas.js';

const PEDACO = 150; // m da volta por pedaço de malha
const COR = {
  verde: 0x1fb65a, // muro e faixa pintados da reta (fotos de 2026)
  zebraVerde: 0x1a9a4b, zebraBranca: 0xf2f2ee, zebraAmarela: 0xf0c419,
  branco: 0xf2f2ee, amarelo: 0xf2c21a, asfalto: 0x55585c, pit: 0x4a4d52, brita: 0xbfae8c,
  concreto: 0xcdc6b6, concretoEscuro: 0x7a7f85, cinzaClaro: 0xd9dcdf, cinzaTelhado: 0x8f969b,
  vidro: 0x2f5f6c, vidroEscuro: 0x2b3238, poste: 0x9da3a8, guardRail: 0xb9bdc0, posteRail: 0x8d9295,
  assento: 0xffffff, laranja: 0xf26a1b, metal: 0x8a9096
};
const cor = (hex) => new THREE.Color(hex);

// ─── atlas (512×512): branco | arquibancada azul com gente | degraus cinza com gente | alambrado | painel MAPMOVE ───
// faixas em v (0 = embaixo, como a textura com flipY)
const ATLAS = { branco: 0.97, azul: [0.612, 0.918], cinza: [0.283, 0.588], grade: [0.137, 0.256], painel: [0.012, 0.115] };
function desenharAtlas() {
  const W = 512, H = 512, c = document.createElement('canvas'); c.width = W; c.height = H;
  const g = c.getContext('2d');
  g.clearRect(0, 0, W, H);
  const py = (v) => (1 - v) * H;
  g.fillStyle = '#fff'; g.fillRect(0, 0, W, py(0.94));
  // sorteio fixo (a mesma torcida sempre)
  let semente = 7; const rnd = () => { semente = (semente * 16807) % 2147483647; return semente / 2147483647; };
  const camisas = ['#f7d117', '#f7d117', '#f7d117', '#169b45', '#169b45', '#f2f2f2', '#2453a6', '#c8312c', '#222', '#ff8a1c'];
  const peles = ['#e9bd96', '#c99168', '#9a6440', '#6e4428', '#f1cfb0'];
  function torcida([v0, v1], fundo, encosto, cheia) {
    const y0 = py(v1), y1 = py(v0), h = y1 - y0; // y0 = alto da faixa (fundo do degrau), y1 = espelho
    g.fillStyle = fundo; g.fillRect(0, y0, W, h);
    // encostos dos assentos (fileira de cadeiras): 12 px por cadeira (~0,14 m/px → ~0,5 m)
    for (let x = 0; x < W; x += 12) { g.fillStyle = encosto; g.fillRect(x + 1, y0 + h * 0.52, 10, h * 0.28); }
    g.fillStyle = 'rgba(0,0,0,0.25)'; g.fillRect(0, y1 - h * 0.18, W, h * 0.18); // sombra do espelho do degrau
    for (let x = 4; x < W - 6; x += 12 + Math.floor(rnd() * 3)) {
      if (rnd() > cheia) continue;
      const cx = x + 5, alto = rnd() < 0.3; // em pé, um pouco mais alto
      const tb = y0 + h * (alto ? 0.26 : 0.36), tt = y1 - h * 0.12;
      g.fillStyle = camisas[Math.floor(rnd() * camisas.length)];
      g.fillRect(cx - 5, tb, 10, tt - tb);
      if (rnd() < 0.25) { g.fillRect(cx - 7, tb - h * 0.14, 2, h * 0.2); g.fillRect(cx + 5, tb - h * 0.14, 2, h * 0.2); } // braços pra cima
      g.fillStyle = peles[Math.floor(rnd() * peles.length)];
      g.beginPath(); g.arc(cx, tb - h * 0.08, 4, 0, Math.PI * 2); g.fill();
    }
  }
  torcida(ATLAS.azul, '#4f86cf', '#2f68b8', 0.42); // assentos azul-claros das cobertas
  torcida(ATLAS.cinza, '#b9b6ae', '#9a978f', 0.9); // degraus de concreto / metal (Setor A e provisórias)
  // alambrado: losangos (alfa 0 no vão)
  const [a0, a1] = ATLAS.grade, gy0 = py(a1), gh = py(a0) - gy0;
  g.clearRect(0, gy0 - 2, W, gh + 4);
  g.strokeStyle = 'rgba(196,202,208,1)'; g.lineWidth = 1.2; // arame galvanizado claro e fino: de longe some, como o de verdade
  for (let x = -gh; x < W + gh; x += 12) {
    g.beginPath(); g.moveTo(x, gy0); g.lineTo(x + gh, gy0 + gh); g.stroke();
    g.beginPath(); g.moveTo(x + gh, gy0); g.lineTo(x, gy0 + gh); g.stroke();
  }
  // painel MAPMOVE (azul, letras brancas); o resto do painel é a faixa verde-amarela de baixo
  const [p0, p1] = ATLAS.painel, y0 = py(p1), ph = py(p0) - y0;
  g.fillStyle = '#123f8c'; g.fillRect(0, y0, W, ph);
  g.fillStyle = '#f7d117'; g.fillRect(0, y0 + ph * 0.86, W, ph * 0.14);
  g.fillStyle = '#169b45'; g.fillRect(0, y0, W, ph * 0.1);
  g.fillStyle = '#fff'; g.font = `bold ${Math.round(ph * 0.62)}px sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText('MAPMOVE', W / 2, y0 + ph * 0.5);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.RepeatWrapping; t.wrapT = THREE.ClampToEdgeWrapping;
  t.anisotropy = 4;
  return t;
}
// bandeira do Brasil (sem a faixa com o lema: de longe não se lê e espelhada fica igual)
function desenharBandeira() {
  const c = document.createElement('canvas'); c.width = 128; c.height = 90;
  const g = c.getContext('2d');
  g.fillStyle = '#169b45'; g.fillRect(0, 0, 128, 90);
  g.fillStyle = '#f7d117'; g.beginPath(); g.moveTo(64, 9); g.lineTo(119, 45); g.lineTo(64, 81); g.lineTo(9, 45); g.closePath(); g.fill();
  g.fillStyle = '#1f3f93'; g.beginPath(); g.arc(64, 45, 20, 0, Math.PI * 2); g.fill();
  g.strokeStyle = '#fff'; g.lineWidth = 3; g.beginPath(); g.arc(64, 70, 31, -2.2, -0.95); g.stroke();
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

// mural abstrato do muro do S do Senna: mosaico geométrico de triângulos em cores vivas e do Brasil, sem rosto,
// sem marca e sem texto. Semente fixa: o mesmo desenho em toda prova
function desenharMural() {
  const W = 4096, H = 192, c = document.createElement('canvas'); c.width = W; c.height = H;
  const g = c.getContext('2d');
  let sem = 7; const rnd = () => { sem = (sem * 16807) % 2147483647; return sem / 2147483647; };
  const cores = ['#f7d117', '#169b45', '#1f4fb8', '#ff7a1a', '#e83a5c', '#20b8c9', '#8a3fc7', '#ffffff'];
  const pega = () => cores[Math.floor(rnd() * cores.length)];
  g.fillStyle = '#16305e'; g.fillRect(0, 0, W, H);
  // mosaico caleidoscópico: grade de losangos cortados em triângulos, cada um de uma cor viva, com faixas de cor
  // atravessando na diagonal (estilo de mural geométrico, sem retrato, sem texto, sem obra copiada)
  const T = 32, cols = Math.ceil(W / T) + 1, rows = Math.ceil(H / T) + 1;
  const faixas = Array.from({ length: 7 }, () => ({ x: rnd() * W, larg: 120 + rnd() * 260, k: cores.slice(0, 7)[Math.floor(rnd() * 7)] }));
  for (let r = 0; r < rows; r++) for (let q = 0; q < cols; q++) {
    const x = q * T - (r % 2) * T / 2, y = r * T;
    const fx = faixas.find((f) => Math.abs(x + y * 0.8 - f.x) < f.larg / 2);
    for (const [a, b, cc] of [[[x, y], [x + T, y], [x + T / 2, y + T]], [[x + T / 2, y + T], [x + T, y], [x + 1.5 * T, y + T]]]) {
      g.fillStyle = fx && rnd() < 0.7 ? fx.k : pega(); g.globalAlpha = 0.75 + rnd() * 0.25;
      g.beginPath(); g.moveTo(...a); g.lineTo(...b); g.lineTo(...cc); g.closePath(); g.fill();
    }
  }
  g.globalAlpha = 1;
  // contornos finos escuros nas arestas (o desenho dos triângulos)
  g.strokeStyle = 'rgba(10,20,40,0.55)'; g.lineWidth = 1.5;
  for (let r = 0; r < rows; r++) { g.beginPath(); g.moveTo(0, r * T); g.lineTo(W, r * T); g.stroke(); }
  for (let q = -rows; q < cols + rows; q++) for (const sg of [1, -1]) { g.beginPath(); g.moveTo(q * T, 0); g.lineTo(q * T + sg * H / 2, H); g.stroke(); }
  // alguns círculos grandes de cor (pontos de luz)
  for (let k = 0; k < 14; k++) {
    const x = rnd() * W, y = H * (0.2 + rnd() * 0.6), rr = H * (0.18 + rnd() * 0.2);
    for (let j = 3; j >= 1; j--) { g.fillStyle = pega(); g.globalAlpha = 0.85; g.beginPath(); g.arc(x, y, (rr * j) / 3, 0, Math.PI * 2); g.fill(); }
  }
  g.globalAlpha = 1;
  // barrado verde e amarelo embaixo e em cima
  g.fillStyle = '#169b45'; g.fillRect(0, H - 12, W, 12); g.fillStyle = '#f7d117'; g.fillRect(0, H - 16, W, 4); g.fillRect(0, 0, W, 6);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  return t;
}

// ─── acumulador de triângulos (não indexado: normais retas, cores e uv por vértice) ───
class Malha {
  constructor() { this.p = []; this.c = []; this.uv = []; }
  tri(a, b, c, k, ua = BR, ub = BR, uc = BR) {
    this.p.push(...a, ...b, ...c); for (let i = 0; i < 3; i++) this.c.push(k.r, k.g, k.b);
    this.uv.push(...ua, ...ub, ...uc);
  }
  // a-b-c-d em volta; uv opcional [ua, ub, uc, ud]
  quad(a, b, c, d, k, uv) {
    if (uv) { this.tri(a, b, c, k, uv[0], uv[1], uv[2]); this.tri(a, c, d, k, uv[0], uv[2], uv[3]); } else { this.tri(a, b, c, k); this.tri(a, c, d, k); }
  }
  get vazia() { return this.p.length === 0; }
  geometria() {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(this.c, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(this.uv, 2));
    g.computeVertexNormals();
    g.computeBoundingSphere();
    return g;
  }
}
const BR = [0.5, ATLAS.branco];

export function montarInterlagos(pista, plano, { altura = null, soArquibancadas = false, retas = false, grid = false } = {}) {
  const V = plano.volta;
  const em = (s) => pista.em(Math.min(pista.total, Math.max(0, mod(s, V))));
  const alt = altura || ((s) => em(s).y);
  // ponto no mundo: s na volta, d afastamento (+ direita), h acima do chão
  const P = (s, d, h = 0) => { const e = em(s), c = Math.cos(e.ang), n = Math.sin(e.ang); return [e.x + c * d, alt(mod(s, V), d) + h, e.z + n * d]; }; // s < 0 (grid): altura do fim da volta
  const XZ = (s, d) => { const e = em(s); return [e.x + Math.cos(e.ang) * d, e.z + Math.sin(e.ang) * d]; };
  const livre = (s, d, raio) => { const [x, z] = XZ(s, d); return !pertoDeOutroTrecho(pista, V, x, z, s, raio); };

  const pedacos = new Map(); // chave → { estr: Malha, pint: Malha }
  const pedaco = (s) => { const k = Math.floor(mod(s, V) / PEDACO); if (!pedacos.has(k)) pedacos.set(k, { estr: new Malha(), pint: new Malha(), tela: new Malha() }); return pedacos.get(k); };
  // amostras de s entre a e b (passando pela largada se a > b), a cada `passo` m, sempre incluindo as pontas
  const amostras = (a, b, passo) => { const L = mod(b - a, V) || V, n = Math.max(1, Math.ceil(L / passo)), r = []; for (let i = 0; i <= n; i++) r.push(a + (L * i) / n); return r; };

  // faixa pintada no chão entre d0 e d1 (afastamentos com sinal), de a até b
  function faixa(a, b, d0, d1, k, passo = 4, h = 0.012, filtro = null) {
    const ss = amostras(a, b, passo);
    for (let i = 0; i < ss.length - 1; i++) {
      const s0 = ss[i], s1 = ss[i + 1];
      if (filtro && !filtro((s0 + s1) / 2)) continue;
      const D0 = typeof d0 === 'function' ? d0 : () => d0, D1 = typeof d1 === 'function' ? d1 : () => d1;
      // face para cima: com d crescendo da esquerda para a direita, a volta a-b-c-d precisa ir do d maior para o menor
      const [E0, E1] = D0(s0) < D1(s0) ? [D1, D0] : [D0, D1];
      pedaco(s0).pint.quad(P(s0, E0(s0), h), P(s1, E0(s1), h), P(s1, E1(s1), h), P(s0, E1(s0), h), k);
    }
  }
  // parede vertical ao longo da pista em d, de h0 a h1 (uv opcional: faixa do atlas, repetida a cada `rep` m)
  function parede(a, b, d, h0, h1, k, { passo = 5, uv = null, rep = 8, filtro = null, malha = 'estr', inclina = 0 } = {}) {
    const ss = amostras(a, b, passo);
    for (let i = 0; i < ss.length - 1; i++) {
      const s0 = ss[i], s1 = ss[i + 1];
      if (filtro && !filtro((s0 + s1) / 2)) continue;
      // à direita (d > 0) quem olha da pista vê s crescer para a esquerda: u ao contrário para o texto não sair espelhado
      const sg = d > 0 ? -1 : 1, u0 = (sg * s0) / rep, u1 = (sg * s1) / rep, dt = d - Math.sign(d) * inclina;
      pedaco(s0)[malha].quad(P(s0, d, h0), P(s1, d, h0), P(s1, dt, h1), P(s0, dt, h1), k,
        uv ? [[u0, uv[0]], [u1, uv[0]], [u1, uv[1]], [u0, uv[1]]] : null);
    }
  }
  // caixa alinhada à pista: s0..s1 ao longo, d0..d1 de lado, h0..h1 de altura (5 faces, sem o fundo)
  function caixa(s0, s1, d0, d1, h0, h1, kLado, kTopo = kLado, kFrente = kLado, m = null) {
    const M = m || pedaco((s0 + s1) / 2).estr;
    const dF = Math.abs(d0) < Math.abs(d1) ? d0 : d1, dT = dF === d0 ? d1 : d0; // frente = lado da pista
    M.quad(P(s0, dF, h0), P(s1, dF, h0), P(s1, dF, h1), P(s0, dF, h1), kFrente);
    M.quad(P(s0, dT, h0), P(s1, dT, h0), P(s1, dT, h1), P(s0, dT, h1), kLado);
    M.quad(P(s0, d0, h0), P(s0, d1, h0), P(s0, d1, h1), P(s0, d0, h1), kLado);
    M.quad(P(s1, d0, h0), P(s1, d1, h0), P(s1, d1, h1), P(s1, d0, h1), kLado);
    M.quad(P(s0, d0, h1), P(s1, d0, h1), P(s1, d1, h1), P(s0, d1, h1), kTopo);
  }

  const kVerde = cor(COR.verde), kBranco = cor(COR.branco), kConc = cor(COR.concreto), kPoste = cor(COR.poste);
  const kCinzaClaro = cor(COR.cinzaClaro), kEscuro = cor(COR.concretoEscuro);
  const mural = new Malha(), ALT_MURAL = 2.2; // muro do S do Senna com mural
  // muro alto de concreto; o mural é uma malha à parte, logo à frente (pintura)
  function muroComMural(w) {
    const f = (s) => livre(s, w.lado * w.d, 9);
    muro(w.s0, w.s1, w.lado * w.d, ALT_MURAL, kConc, f, -1);
    const ss = amostras(w.s0, w.s1, 2), L = mod(w.s1 - w.s0, V), dm = w.lado * (w.d - 0.2);
    const u = (s) => { const x = mod(s - w.s0, V) / L; return w.lado > 0 ? 1 - x : x; }; // à direita, s cresce para a esquerda
    for (let i = 0; i < ss.length - 1; i++) {
      const s0 = ss[i], s1 = ss[i + 1];
      if (!f((s0 + s1) / 2)) continue;
      mural.quad(P(s0, dm, 0.05), P(s1, dm, 0.05), P(s1, dm, ALT_MURAL - 0.08), P(s0, dm, ALT_MURAL - 0.08), kBranco,
        [[u(s0), 0], [u(s1), 0], [u(s1), 1], [u(s0), 1]]);
    }
  }

  // ─── muros e alambrados ───
  // alambrado: tela do atlas (alfa) de 1,1 a 4 m e a aba inclinada para a pista no alto; postes a cada 4 m
  function alambrado(a, b, d, h0 = 1.1, h1 = 4, filtro = null) {
    parede(a, b, d, h0, h1, kBranco, { uv: ATLAS.grade, rep: 2, filtro, malha: 'tela' });
    parede(a, b, d, h1, h1 + 0.7, kBranco, { uv: ATLAS.grade, rep: 2, filtro, inclina: 0.6, malha: 'tela' });
    for (const s of amostras(a, b, 4)) {
      if (filtro && !filtro(s)) continue;
      const m = pedaco(s).estr, sd = Math.sign(d), q = 0.07;
      // o poste sai do alto do muro e só a ponta inclina para a pista (nascia no chão, em V, na frente do muro)
      m.quad(P(s - q, d, h1), P(s + q, d, h1), P(s + q, d - sd * 0.6, h1 + 0.7), P(s - q, d - sd * 0.6, h1 + 0.7), kPoste);
      m.quad(P(s - q, d, h0 - 0.05), P(s + q, d, h0 - 0.05), P(s + q, d, h1), P(s - q, d, h1), kPoste);
    }
  }
  // base < 0: o muro desce abaixo da pista até o terreno (Reta Oposta, onde o chão fica até 12 m abaixo)
  function muro(a, b, d, h, kFrente, filtro = null, base = 0) {
    const sd = Math.sign(d);
    parede(a, b, d, base, h, kFrente, { filtro });
    parede(a, b, d + sd * 0.35, base, h, kConc, { filtro });
    faixa(a, b, d, d + sd * 0.35, kCinzaClaro, 5, h, filtro);
  }
  // linha de largada/chegada quadriculada em s = 0 (só no asfalto, 8 m) e o grid atrás dela: 20 posições de 8 em 8 m,
  // alternadas dos dois lados, com colchete branco, número da posição e a barra amarela do meio
  // a 10 cm do chão: perto da largada a malha da pista fica até 9 cm acima da altura do percurso (a quadriculada, onde ela é rente, a 5 cm:
  // a 25 cm parecia uma tábua no ar e engolia o pé do corredor)
  function gridDeLargada() {
    const A = 4, kP = cor(0x1b1b1b), N = 10, larg = (2 * A) / N;
    for (let j = 0; j < N; j++) for (let r = 0; r < 3; r++) {
      const d0 = -A + j * larg, d1 = d0 + larg, s0 = -3.6 + r * 0.8, s1 = s0 + 0.8; // logo antes do tapete de chip do pórtico (que cobre a linha em s = 0)
      pedaco(s0).pint.quad(P(s0, d1, 0.05), P(s1, d1, 0.05), P(s1, d0, 0.05), P(s0, d0, 0.05), (j + r) % 2 ? kP : kBranco); // face para cima
    }
    const kAm = cor(COR.amarelo);
    for (let i = 0; i < 20; i++) {
      const sf = -12 - 8 * i, dc = i % 2 ? 1.9 : -1.9, m = pedaco(sf).pint;
      const ret = (a, b, d0, d1, k) => m.quad(P(a, d1, 0.1), P(b, d1, 0.1), P(b, d0, 0.1), P(a, d0, 0.1), k); // face para cima
      ret(sf - 0.18, sf, dc - 1.1, dc + 1.1, kBranco); // linha da frente
      ret(sf - 1.4, sf, dc - 1.1, dc - 0.94, kBranco); // pernas do colchete
      ret(sf - 1.4, sf, dc + 0.94, dc + 1.1, kBranco);
      ret(sf - 1.9, sf - 0.3, dc - 0.07, dc + 0.07, kAm); // barra amarela
    }
  }
  if (!soArquibancadas) { // chão, muros e alambrados (fora quando só as arquibancadas)
  // ─── chão: faixas brancas da beira, zebras, grama pintada de verde da reta, pit lane, escapes, largada e grid ───
  const zebraEm = (s, lado) => plano.zebras.some((z) => z.lado === lado && noTrecho(s, z.s0, z.s1, V));
  for (const lado of [-1, 1]) faixa(0, V - 0.01, lado * 7.28, lado * 7.5, kBranco, 5, 0.014, (s) => !zebraEm(s, lado));
  const kZ = [cor(COR.zebraVerde), cor(COR.zebraBranca), cor(COR.zebraAmarela), cor(COR.zebraBranca)];
  for (const z of plano.zebras) {
    const ss = amostras(z.s0, z.s1, 1);
    for (let i = 0; i < ss.length - 1; i++) {
      const s0 = ss[i], s1 = ss[i + 1], k = kZ[Math.floor(mod(s0, V)) % 4];
      // zebra: sobe 4 cm do lado de fora (a beira do asfalto) e fica rente do lado de dentro
      pedaco(s0).pint.quad(P(s0, z.lado * 6.3, 0.014), P(s1, z.lado * 6.3, 0.014), P(s1, z.lado * BEIRA, 0.05), P(s0, z.lado * BEIRA, 0.05), k);
    }
  }
  // reta dos boxes: faixa verde entre a beira e o muro dos dois lados (como nas fotos de 2026)
  faixa(TRECHOS.retaInicio, TRECHOS.retaFim, BEIRA - 0.05, MURO_RETA, kVerde, 5, 0.01);
  faixa(TRECHOS.boxes[0], TRECHOS.boxes[1], -(BEIRA - 0.05), -MURO_RETA, kVerde, 5, 0.01);
  // pit lane (pista rápida e área de trabalho na frente das garagens) e a entrada dela, abrindo desde a Subida
  const kPit = cor(COR.pit);
  faixa(TRECHOS.boxes[0], TRECHOS.boxes[1], -9.6, -21.9, kPit, 6, 0.01);
  faixa(TRECHOS.boxes[0], TRECHOS.boxes[1], -15.6, -15.8, kBranco, 6, 0.018);
  faixa(TRECHOS.boxes[0], TRECHOS.boxes[1], -20.0, -20.15, cor(COR.amarelo), 6, 0.018);
  const L0 = 4150, LT = mod(TRECHOS.boxes[0] - L0, V);
  faixa(L0, TRECHOS.boxes[0], -(BEIRA - 0.05), (s) => -(BEIRA + 0.2 + (14.2 * mod(s - L0, V)) / LT), kPit, 6, 0.01);
  // áreas de escape (asfalto ou brita), só onde não encostam em outro trecho da pista
  for (const e of plano.escapes) {
    faixa(e.s0, e.s1, e.lado * (BEIRA - 0.05), e.lado * e.d1, cor(e.tipo === 'brita' ? COR.brita : COR.asfalto), 4, 0.008,
      (s) => livre(s, e.lado * e.d1, 9) && livre(s, e.lado * (e.d1 + BEIRA) / 2, 9));
  }
  gridDeLargada();

  muro(TRECHOS.retaInicio, TRECHOS.retaFim, MURO_RETA, 1.1, kVerde);
  alambrado(TRECHOS.retaInicio, TRECHOS.retaFim, MURO_RETA);
  muro(TRECHOS.boxes[0], TRECHOS.boxes[1], -MURO_RETA, 1.1, kVerde);
  alambrado(TRECHOS.boxes[0], TRECHOS.boxes[1], -MURO_RETA);
  for (const w of plano.muros) {
    const f = (s) => livre(s, w.lado * w.d, 9);
    if (w.tipo === 'mural') { muroComMural(w); continue; }
    muro(w.s0, w.s1, w.lado * w.d, 1.2, kConc, f);
    alambrado(w.s0, w.s1, w.lado * (w.d + 0.1), 1.2, 3.2, f);
  }
  // guard-rail no resto da volta (onde não há muro, reta, nem outro trecho da pista perto)
  {
    const kRail = cor(COR.guardRail), kPR = cor(COR.posteRail);
    for (const lado of [-1, 1]) {
      const dEm = (s) => { const e = plano.escapes.find((x) => x.lado === lado && noTrecho(s, x.s0, x.s1, V)); return lado * (e ? e.d1 + 0.8 : ARMCO); };
      const ok = (s) => !noTrecho(s, TRECHOS.retaInicio - 10, TRECHOS.retaFim + 4, V)
        && !(lado < 0 && noTrecho(s, 4140, TRECHOS.boxes[1] + 4, V))
        && !plano.muros.some((w) => w.lado === lado && noTrecho(s, w.s0, w.s1, V))
        && !plano.teloes.some((t) => t.lado === lado && Math.abs(mod(s - t.s + V / 2, V) - V / 2) < t.largura / 2 + 4 && Math.abs(t.d) < 14)
        && livre(s, dEm(s), 10.5);
      const ss = amostras(0, V - 0.01, 4);
      for (let i = 0; i < ss.length - 1; i++) {
        const s0 = ss[i], s1 = ss[i + 1];
        if (!ok((s0 + s1) / 2)) continue;
        const m = pedaco(s0).estr, d0 = dEm(s0), d1 = dEm(s1);
        m.quad(P(s0, d0, 0.42), P(s1, d1, 0.42), P(s1, d1, 0.76), P(s0, d0, 0.76), kRail);
        m.quad(P(s0, d0 + lado * 0.05, 0), P(s0 + 0.12, d0 + lado * 0.05, 0), P(s0 + 0.12, d0 + lado * 0.05, 0.72), P(s0, d0 + lado * 0.05, 0.72), kPR);
      }
    }
  }
  } // fim do que fica fora em soArquibancadas

  // ─── arquibancadas ───
  const gente = []; // [x, y, z, ângulo de frente, em pé?]
  const bandeiras = []; // [x, y, z, rotY, escala x, escala y]
  const kAssento = cor(COR.assento), kCorredor = cor(0xb5b5ae);
  const rotParaPista = (s, lado) => { const a = em(s).ang; return Math.atan2(-lado * Math.cos(a), -lado * Math.sin(a)); };
  function arquibancada(a) {
    const L = a.lado, tipo = a.tipo, coberta = a.coberta;
    const passoDeg = tipo === 'concreto' ? 0.75 : 0.85, sobe = tipo === 'concreto' ? 0.36 : 0.44;
    const hBase = tipo === 'principal' ? 2.6 : tipo === 'metal' ? 2.2 : 1.4;
    const fundo = coberta ? 5 : 1.5; // camarote envidraçado atrás das cobertas
    const nFil = Math.max(6, Math.floor((a.d1 - a.d0 - fundo) / passoDeg));
    const dS = a.d0 + nFil * passoDeg, hTop = hBase + nFil * sobe;
    const banda = tipo === 'principal' ? ATLAS.azul : ATLAS.cinza;
    const kDeg = tipo === 'metal' ? cor(0xc9ccd0) : kAssento;
    // trechos ao longo: blocos de 13 m e escadas de 1,2 m
    const L0 = mod(a.s1 - a.s0, V), cortes = [];
    for (let x = 0; x < L0 - 0.1;) { const b = Math.min(L0, x + 13); cortes.push([a.s0 + x, a.s0 + b, false]); if (b + 1.2 < L0) cortes.push([a.s0 + b, a.s0 + b + 1.2, true]); x = b + 1.2; }
    const m = pedaco((a.s0 + a.s0 + L0) / 2).estr;
    for (const [c0, c1, escada] of cortes) {
      const ss = amostras(c0, c1, 6);
      for (let i = 0; i < ss.length - 1; i++) {
        const s0 = ss[i], s1 = ss[i + 1], u0 = s0 / 6, u1 = s1 / 6;
        for (let r = 0; r < nFil; r++) {
          const d = L * (a.d0 + r * passoDeg), dn = L * (a.d0 + (r + 1) * passoDeg), h = hBase + r * sobe, hn = h + sobe;
          if (escada) { // degraus da escada (cinza, sem gente)
            m.quad(P(s0, d, h), P(s1, d, h), P(s1, d, hn), P(s0, d, hn), kCorredor);
            m.quad(P(s0, d, hn), P(s1, d, hn), P(s1, dn, hn), P(s0, dn, hn), kCorredor);
            continue;
          }
          const vm = banda[0] + (banda[1] - banda[0]) * 0.32, du = r * 0.37;
          m.quad(P(s0, d, h), P(s1, d, h), P(s1, d, hn), P(s0, d, hn), kDeg, [[u0 + du, banda[0]], [u1 + du, banda[0]], [u1 + du, vm], [u0 + du, vm]]);
          m.quad(P(s0, d, hn), P(s1, d, hn), P(s1, dn, hn), P(s0, dn, hn), kDeg, [[u0 + du, vm], [u1 + du, vm], [u1 + du, banda[1]], [u0 + du, banda[1]]]);
        }
      }
    }
    const s0 = a.s0, s1 = a.s0 + L0, sm = (s0 + s1) / 2;
    // frente (parede até a primeira fileira) com o painel MAPMOVE
    parede(s0, s1, L * a.d0, 0, hBase, tipo === 'principal' ? kEscuro : kConc, { passo: 6 });
    parede(s0, s1, L * (a.d0 - 0.02), Math.max(0.3, hBase - 1.6), hBase - 0.2, kBranco, { passo: 6, uv: ATLAS.painel, rep: 9 });
    // laterais
    for (const s of [s0, s1]) {
      m.quad(P(s, L * a.d0, 0), P(s, L * dS, 0), P(s, L * dS, hTop), P(s, L * a.d0, hBase), tipo === 'metal' ? cor(COR.metal) : kConc);
      m.quad(P(s, L * dS, 0), P(s, L * (dS + fundo), 0), P(s, L * (dS + fundo), hTop + (coberta ? 4 : 1.1)), P(s, L * dS, hTop + (coberta ? 4 : 1.1)), kConc);
    }
    // fundo: camarote envidraçado (cobertas) ou passarela com guarda-corpo (descobertas)
    if (coberta) {
      parede(s0, s1, L * dS, hTop, hTop + 0.4, kBranco, { passo: 6 });
      parede(s0, s1, L * (dS + 0.4), hTop + 0.4, hTop + 3.6, cor(COR.vidro), { passo: 6 });
      parede(s0, s1, L * (dS + 0.4), hTop + 3.6, hTop + 4, kBranco, { passo: 6 });
      faixa(s0, s1, L * dS, L * (dS + 0.4), kCinzaClaro, 6, hTop + 0.4);
      // cobertura metálica em balanço: sai do alto do camarote e cobre até a frente, subindo um pouco
      const hR = hTop + 5.5, hF = hTop + 6.6, dF = a.d0 + 1;
      const ss = amostras(s0, s1, 6);
      for (let i = 0; i < ss.length - 1; i++) {
        const p0 = ss[i], p1 = ss[i + 1];
        m.quad(P(p0, L * (dS + fundo), hR), P(p1, L * (dS + fundo), hR), P(p1, L * dF, hF), P(p0, L * dF, hF), cor(0xe9eaea));
        m.quad(P(p0, L * dF, hF - 0.9), P(p1, L * dF, hF - 0.9), P(p1, L * dF, hF), P(p0, L * dF, hF), kBranco); // testeira
      }
      for (const s of amostras(s0, s1, 12)) { // pilares atrás e treliças brancas sob a cobertura
        m.quad(P(s - 0.3, L * (dS + fundo), 0), P(s + 0.3, L * (dS + fundo), 0), P(s + 0.3, L * (dS + fundo), hR), P(s - 0.3, L * (dS + fundo), hR), kBranco);
        m.tri(P(s, L * (dS + fundo), hR - 2.2), P(s, L * (dS + fundo), hR), P(s, L * dF, hF - 0.1), kBranco);
      }
      parede(s0, s1, L * (dS + fundo), 0, hR, kConc, { passo: 6 });
      // bandeirão do Brasil no camarote (como nas fotos), nas maiores
      if (L0 > 50) { const p = P(sm, L * (dS + 0.3), hTop + 2); bandeiras.push([p[0], p[1], p[2], rotParaPista(sm, L), 7.5, 3.0]); }
    } else {
      parede(s0, s1, L * dS, hTop, hTop + 1.1, tipo === 'metal' ? cor(COR.metal) : kConc, { passo: 6 });
      if (tipo === 'metal') for (const s of amostras(s0, s1, 3)) { // andaime embaixo (aparece nas pontas e de lado)
        m.quad(P(s - 0.06, L * dS, 0), P(s + 0.06, L * dS, 0), P(s + 0.06, L * dS, hTop), P(s - 0.06, L * dS, hTop), cor(COR.metal));
      }
    }
    // torcida 3D nas duas primeiras fileiras (o resto é a textura) e bandeiras do Brasil
    let k = 0;
    for (const [c0, c1, escada] of cortes) {
      if (escada) continue;
      for (let s = c0 + 0.35; s < c1 - 0.3; s += 0.62) for (let r = 0; r < 2; r++) {
        k++;
        const sorte = Math.abs(Math.sin(k * 12.9898 + a.s0 * 0.1) * 43758.5453) % 1;
        if (sorte > 0.82) continue;
        const d = L * (a.d0 + r * passoDeg + passoDeg * 0.55), h = hBase + (r + 1) * sobe, p = P(s, d, h), emPe = tipo !== 'principal';
        gente.push([p[0], p[1], p[2], rotParaPista(s, L), emPe]);
        if (sorte < 0.13) bandeiras.push([p[0], p[1] + (emPe ? 2.15 : 1.75), p[2], rotParaPista(s, L) + (sorte - 0.06) * 3, 1, 1]);
      }
    }
  }
  for (const a of plano.arquibancadas) arquibancada(a);

  // ─── prédio dos boxes (garagens, camarotes envidraçados e a cobertura de membrana branca sobre a pit lane) ───
  {
    const [b0, b1] = TRECHOS.predio, dF = -22, dT = -40, m = pedaco((b0 + b1) / 2).estr;
    const kPorta = cor(COR.vidroEscuro), kVid = cor(COR.vidro);
    for (let s = b0; s < b1 - 0.1; s += 6) {
      const e = Math.min(b1, s + 6);
      m.quad(P(s, dF, 0), P(s + 1.1, dF, 0), P(s + 1.1, dF, 4.6), P(s, dF, 4.6), kBranco); // pilar
      m.quad(P(s + 1.1, dF, 0), P(e, dF, 0), P(e, dF, 4.6), P(s + 1.1, dF, 4.6), kPorta); // porta da garagem
    }
    parede(b0, b1, dF, 4.6, 5.3, kBranco, { passo: 6 });
    parede(b0, b1, dF + 0.6, 5.3, 9, kVid, { passo: 6 });
    for (let s = b0; s <= b1; s += 3) m.quad(P(s - 0.08, dF + 0.6, 5.3), P(s + 0.08, dF + 0.6, 5.3), P(s + 0.08, dF + 0.6, 9), P(s - 0.08, dF + 0.6, 9), kBranco);
    faixa(b0, b1, dF, dF + 0.6, kCinzaClaro, 6, 5.3);
    parede(b0, b1, dF + 0.6, 9, 10, kBranco, { passo: 6 });
    faixa(b0, b1, dF + 0.6, dT, kCinzaClaro, 6, 10);
    for (const s of [b0, b1]) m.quad(P(s, dF, 0), P(s, dT, 0), P(s, dT, 10), P(s, dF, 10), kBranco);
    // membrana: duas fileiras de módulos de 10 m em "guarda-chuva" invertido (como nas fotos aéreas), bordas recortadas
    // e mastros brancos
    const kMem = cor(0xf6f6f3), kMemS = cor(0xdedfe0);
    for (const [r0, r1] of [[dF + 0.6, (dF + dT) / 2], [(dF + dT) / 2, dT - 1.5]]) {
      for (let s = b0; s < b1 - 0.1; s += 10) {
        const e = Math.min(b1, s + 10), c = (s + e) / 2, rm = (r0 + r1) / 2;
        const A = P(s, r0, 11.6), B = P(e, r0, 11.6), FA = P(s, r1, 11.6), FB = P(e, r1, 11.6);
        const MA = P(c, r0, 10.6), MB = P(c, r1, 10.6), LA = P(s, rm, 10.8), LB = P(e, rm, 10.8), C = P(c, rm, 13.2);
        m.tri(A, MA, C, kMem); m.tri(MA, B, C, kMemS); m.tri(B, LB, C, kMem); m.tri(LB, FB, C, kMemS);
        m.tri(FB, MB, C, kMem); m.tri(MB, FA, C, kMemS); m.tri(FA, LA, C, kMem); m.tri(LA, A, C, kMemS);
        m.quad(P(c - 0.12, rm, 10), P(c + 0.12, rm, 10), P(c + 0.12, rm, 14.4), P(c - 0.12, rm, 14.4), kBranco); // mastro
      }
    }
    // pit lane entre a pista e as garagens: faixa verde, muro dos boxes (baixo, fora da pista), asfalto da pit lane com
    // a faixa verde que separa a pista rápida da área de trabalho
    {
      const [p0, p1] = TRECHOS.boxes, kPit = cor(COR.pit), kVerdePit = cor(0x23b07a);
      const [v0, v1] = TRECHOS.entradaBox; // vão da entrada, com a ponta do muro fechada e listrada
      faixa(p0, v0, -BEIRA, -9.2, kVerdePit, 5, 0.02); faixa(v1, p1, -BEIRA, -9.2, kVerdePit, 5, 0.02); faixa(v0, v1, -BEIRA, -9.6, kPit, 4, 0.022);
      for (const [a, b] of [[p0, v0], [v1, p1]]) {
        parede(a, b, -9.2, 0, 1.15, kBranco, { passo: 5 }); parede(a, b, -9.6, 0, 1.15, kVerdePit, { passo: 5 });
        faixa(a, b, -9.2, -9.6, kCinzaClaro, 5, 1.15);
      }
      for (const s of [v0, v1]) for (let j = 0; j < 4; j++) pedaco(s).estr.quad(P(s, -9.2, j * 0.2875), P(s, -9.6, j * 0.2875), P(s, -9.6, (j + 1) * 0.2875), P(s, -9.2, (j + 1) * 0.2875), j % 2 ? cor(COR.amarelo) : cor(0x1b1b1b));
      faixa(p0, p1, -9.6, dF, kPit, 5, 0.02);
      faixa(p0, p1, -15.4, -16.2, kVerdePit, 5, 0.03);
      for (let s = b0 + 3; s < b1 - 3; s += 6) faixa(s - 2.2, s + 2.2, -17, -21.4, cor(0xf2c21a), 5, 0.035, null); // vagas das equipes
    }
    // torre de controle na ponta do prédio, perto da largada
    const sT = b0 - 8, kT = pedaco(sT).estr;
    caixa(sT - 4.5, sT + 4.5, -25.5, -34.5, 0, 18, kBranco, kBranco, kBranco, kT);
    caixa(sT - 5, sT + 5, -25, -35, 18, 23.5, kVid, kVid, kVid, kT);
    caixa(sT - 5.6, sT + 5.6, -24.4, -35.6, 23.5, 24.6, kBranco, kCinzaClaro, kBranco, kT);
  }

  // ─── passarela sobre a pista, antes do S (deck a 7 m: bem acima do corredor), com o painel MAPMOVE ───
  {
    const s = TRECHOS.passarela, m = pedaco(s).estr, kAco = cor(COR.metal);
    const ss = amostras(-27, 27, 4.5).map((x) => x - 0); // d de -27 a 27
    for (let i = 0; i < ss.length - 1; i++) {
      const d0 = ss[i], d1 = ss[i + 1];
      for (const sx of [s - 1.6, s + 1.6]) {
        const v = sx > s ? -1 : 1, u0 = (v * (d0 + 27)) / 9, u1 = (v * (d1 + 27)) / 9; // na face de trás o texto corre ao contrário (saía espelhado)
        m.quad(P(sx, d0, 7), P(sx, d1, 7), P(sx, d1, 8.6), P(sx, d0, 8.6), kBranco, [[u0, ATLAS.painel[0]], [u1, ATLAS.painel[0]], [u1, ATLAS.painel[1]], [u0, ATLAS.painel[1]]]);
        pedaco(s).tela.quad(P(sx, d0, 8.6), P(sx, d1, 8.6), P(sx, d1, 9.8), P(sx, d0, 9.8), kBranco, [[u0 * 4, ATLAS.grade[0]], [u1 * 4, ATLAS.grade[0]], [u1 * 4, ATLAS.grade[1]], [u0 * 4, ATLAS.grade[1]]]);
      }
      m.quad(P(s - 1.6, d0, 7), P(s + 1.6, d0, 7), P(s + 1.6, d1, 7), P(s - 1.6, d1, 7), kAco);
      m.quad(P(s - 1.6, d0, 8.6), P(s + 1.6, d0, 8.6), P(s + 1.6, d1, 8.6), P(s - 1.6, d1, 8.6), kCinzaClaro);
    }
    for (const d of [-29, 29]) caixa(s - 2, s + 2, d - 2, d + 2, 0, 9.8, kAco, kCinzaClaro, kAco, m);
  }

  // ─── muro e alambrado das retas (no modo só das arquibancadas; o modo completo já tem os seus) ───
  if (soArquibancadas && grid) gridDeLargada();
  if (soArquibancadas && retas) {
    // reta dos boxes: muro verde com alambrado à direita; à esquerda, até os boxes, o mesmo muro e, nos boxes, o
    // alambrado em cima do muro da pit lane
    muro(TRECHOS.retaInicio, TRECHOS.retaFim, MURO_RETA, 1.1, kVerde);
    alambrado(TRECHOS.retaInicio, TRECHOS.retaFim, MURO_RETA);
    muro(TRECHOS.retaInicio, TRECHOS.boxes[0], -MURO_RETA, 1.1, kVerde);
    alambrado(TRECHOS.retaInicio, TRECHOS.boxes[0], -MURO_RETA);
    alambrado(TRECHOS.boxes[0], TRECHOS.entradaBox[0], -9.4, 1.15); alambrado(TRECHOS.entradaBox[1], TRECHOS.boxes[1], -9.4, 1.15);
    for (const w of plano.muros) if (w.tipo === 'mural') muroComMural(w); // muro do mural do S do Senna
    // Reta Oposta: muro de concreto com alambrado dos dois lados, onde não passa outro trecho da pista
    const [o0, o1] = TRECHOS.retaOposta;
    for (const lado of [-1, 1]) {
      const f = (s) => livre(s, lado * 12, 9);
      muro(o0, o1, lado * 12, 1.2, kConc, f, -14);
      alambrado(o0, o1, lado * 12.1, 1.2, 3.2, f);
    }
  }

  // ─── placas de seta por fora das curvas (a 9,4 m do eixo, depois da faixa verde): 2,4 m de largura, a cada 8 m ───
  {
    const kAm = cor(COR.amarelo), kAz = cor(0x14305f);
    for (const c of curvasMarcadas(pista, V)) {
      const d = c.fora * 9.4, dT = d + c.fora * 0.12;
      for (const s of amostras(c.s0 - 4, c.s1 - 2, 8)) {
        if (!livre(s + 1.2, d, 9)) continue;
        const m = pedaco(s).estr, y0 = 0.35, y1 = 1.45, ym = (y0 + y1) / 2, e = em(s + 1.2), O = P(s + 1.2, d), cc = Math.cos(e.ang), sn = Math.sin(e.ang);
        const q = (u, f, h) => [O[0] + sn * (u - 1.2) + cc * f, O[1] + h, O[2] - cc * (u - 1.2) + sn * f]; // chapa reta: u ao longo dela, f para fora
        const tr = dT - d;
        m.quad(q(0, tr, y0), q(2.4, tr, y0), q(2.4, tr, y1), q(0, tr, y1), kAz); // fundo e costas
        for (const p of [0.2, 2.2]) m.quad(q(p - 0.05, tr, -0.3), q(p + 0.05, tr, -0.3), q(p + 0.05, tr, y0), q(p - 0.05, tr, y0), kPoste);
        for (const a of [0.15, 0.85, 1.55]) { // três setas para a frente (o sentido da pista)
          m.quad(q(a, 0, y0 + 0.1), q(a + 0.3, 0, y0 + 0.1), q(a + 0.7, 0, ym), q(a + 0.4, 0, ym), kAm);
          m.quad(q(a + 0.4, 0, ym), q(a + 0.7, 0, ym), q(a + 0.3, 0, y1 - 0.1), q(a, 0, y1 - 0.1), kAm);
        }
      }
    }
  }

  if (!soArquibancadas) {
  // ─── postos de fiscal (cabine branca com faixa laranja, janela para a pista) ───
  {
    const kLar = cor(COR.laranja), kJan = cor(COR.vidroEscuro);
    for (const p of plano.postos) {
      const L = p.lado, d0 = p.d, d1 = p.d + L * 2.4, m = pedaco(p.s).estr;
      caixa(p.s - 1.3, p.s + 1.3, d0, d1, 0, 0.5, kConc, kConc, kConc, m);
      caixa(p.s - 1.3, p.s + 1.3, d0, d1, 0.5, 2.6, kBranco, kBranco, kBranco, m);
      m.quad(P(p.s - 0.9, d0 - L * 0.02, 1.4), P(p.s + 0.9, d0 - L * 0.02, 1.4), P(p.s + 0.9, d0 - L * 0.02, 2.3), P(p.s - 0.9, d0 - L * 0.02, 2.3), kJan);
      caixa(p.s - 1.6, p.s + 1.6, d0 - L * 0.4, d1 + L * 0.2, 2.6, 3.0, kLar, cor(COR.cinzaTelhado), kLar, m);
    }
  }
  } // fim do que fica fora em soArquibancadas

  // ─── malhas ───
  const atlas = desenharAtlas(), texBandeira = desenharBandeira();
  const matEstr = new THREE.MeshLambertMaterial({ vertexColors: true, map: atlas, alphaTest: 0.5, side: THREE.DoubleSide });
  const matPint = new THREE.MeshLambertMaterial({ vertexColors: true, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -8 });
  const grupo = new THREE.Group(); grupo.userData.interlagos = true; grupo.name = 'interlagos-estruturas';
  let texMural = null, matMural = null;
  if (!mural.vazia) {
    texMural = desenharMural();
    matMural = new THREE.MeshLambertMaterial({ map: texMural, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2 });
    const m = new THREE.Mesh(mural.geometria(), matMural); m.name = 'interlagos-mural'; m.receiveShadow = true; m.matrixAutoUpdate = false;
    grupo.add(m);
  }
  const malhas = [];
  let tri = 0;
  // tela do alambrado: transparência suave (com alphaTest o arame fino virava pontinhos soltos no ar)
  const matTela = new THREE.MeshLambertMaterial({ vertexColors: true, map: atlas, transparent: true, depthWrite: false, alphaTest: 0.03, side: THREE.DoubleSide });
  for (const [k, p] of pedacos) for (const [nome, mat] of [['estr', matEstr], ['pint', matPint], ['tela', matTela]]) {
    if (p[nome].vazia) continue;
    const geo = p[nome].geometria(), m = new THREE.Mesh(geo, mat);
    m.name = `interlagos-${nome}-${k}`; m.receiveShadow = true; m.matrixAutoUpdate = false;
    grupo.add(m); malhas.push(m); tri += geo.attributes.position.count / 3;
  }

  // torcida instanciada: tronco (cor da camisa) e cabeça (pele), sem o fundo nem as costas
  const geoGente = (() => {
    const pos = [], tinge = [], col = [];
    const bx = (x0, x1, y0, y1, z0, z1, t, k) => {
      const f = [[[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]], [[x0, y1, z0], [x0, y1, z1], [x1, y1, z1], [x1, y1, z0]],
        [[x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0]], [[x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1]]];
      for (const [a, b, c, d] of f) for (const v of [a, b, c, a, c, d]) { pos.push(...v); tinge.push(t); col.push(k.r, k.g, k.b); }
    };
    bx(-0.21, 0.21, 0, 0.58, -0.13, 0.13, 1, cor(0xffffff));
    bx(-0.11, 0.11, 0.6, 0.85, -0.11, 0.11, 0, cor(0xc08a62));
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('tinge', new THREE.Float32BufferAttribute(tinge, 1));
    g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    g.computeVertexNormals();
    return g;
  })();
  const matGente = new THREE.MeshLambertMaterial({ vertexColors: true });
  matGente.onBeforeCompile = (sh) => {
    sh.vertexShader = sh.vertexShader.replace('#include <color_pars_vertex>', '#include <color_pars_vertex>\nattribute float tinge;')
      .replace('#include <color_vertex>', 'vColor = vec4(1.0);\nvColor.xyz *= color.xyz;\n#ifdef USE_INSTANCING_COLOR\nvColor.xyz *= mix(vec3(1.0), instanceColor.xyz, tinge);\n#endif');
  };
  const camisas = [0xf7d117, 0xf7d117, 0xf7d117, 0x169b45, 0x169b45, 0x169b45, 0xf2f2f2, 0x2453a6, 0x2453a6, 0xc8312c, 0x222222, 0xff8a1c].map(cor);
  const mat4 = new THREE.Matrix4(), q = new THREE.Quaternion(), eixoY = new THREE.Vector3(0, 1, 0), v = new THREE.Vector3(), esc = new THREE.Vector3();
  const torcida = new THREE.InstancedMesh(geoGente, matGente, Math.max(1, gente.length));
  gente.forEach(([x, y, z, rot, emPe], i) => {
    q.setFromAxisAngle(eixoY, rot); v.set(x, y - (emPe ? 0 : 0.16), z); esc.set(1, emPe ? 1.25 : 1, 1);
    torcida.setMatrixAt(i, mat4.compose(v, q, esc));
    torcida.setColorAt(i, camisas[(i * 7 + (i >> 3)) % camisas.length]);
  });
  torcida.count = gente.length; torcida.name = 'interlagos-torcida';
  torcida.computeBoundingSphere();
  const geoBand = new THREE.PlaneGeometry(1.05, 0.72);
  const matBand = new THREE.MeshLambertMaterial({ map: texBandeira, side: THREE.DoubleSide });
  const flags = new THREE.InstancedMesh(geoBand, matBand, Math.max(1, bandeiras.length));
  flags.name = 'interlagos-bandeiras'; flags.count = bandeiras.length;
  const poseBandeira = (i, t) => {
    const [x, y, z, rot, ex, ey] = bandeiras[i], grande = ex > 2;
    q.setFromAxisAngle(eixoY, rot + (grande ? 0 : 0.35 * Math.sin(t * 2.6 + i * 1.7)));
    v.set(x + (grande ? 0 : 0.12 * Math.sin(t * 3.1 + i)), y, z); esc.set(ex, ey, 1);
    flags.setMatrixAt(i, mat4.compose(v, q, esc));
  };
  for (let i = 0; i < bandeiras.length; i++) poseBandeira(i, 0);
  flags.computeBoundingSphere();
  // as instâncias somem de longe (por arquibancada não dá: são uma malha só; vale o centro de cada uma)
  const centrosTorcida = plano.arquibancadas.map((a) => { const sm = a.s0 + mod(a.s1 - a.s0, V) / 2, [x, z] = XZ(sm, a.lado * (a.d0 + 3)); return { x, z, r: mod(a.s1 - a.s0, V) / 2 }; });
  grupo.add(torcida, flags);
  tri += gente.length * (geoGente.attributes.position.count / 3) + bandeiras.length * 2;

  const raio = (m) => m.geometry.boundingSphere;
  let quadro = 0;
  function atualizar(cam, t = 0, nivel = 0, alcance = 260) {
    // pedaços: só os que chegam a menos de `alcance` m da câmera (a neblina fecha em 230 m)
    for (const m of malhas) {
      const b = raio(m), dx = b.center.x - cam.x, dz = b.center.z - cam.z;
      m.visible = Math.hypot(dx, dz) - b.radius < alcance;
    }
    const lim = nivel >= 2 ? 120 : 200;
    const perto = centrosTorcida.some((c) => Math.hypot(c.x - cam.x, c.z - cam.z) - c.r < lim);
    torcida.visible = perto;
    flags.visible = perto && bandeiras.length > 0;
    if (flags.visible && nivel < 2 && (quadro++ & 1) === 0) { // balanço das bandeiras (a cada 2 quadros; parado na baixa)
      for (let i = 0; i < bandeiras.length; i++) poseBandeira(i, t);
      flags.instanceMatrix.needsUpdate = true;
    }
  }
  function descartar() {
    for (const m of malhas) m.geometry.dispose();
    geoGente.dispose(); geoBand.dispose(); torcida.dispose(); flags.dispose();
    for (const m of [matEstr, matPint, matTela, matGente, matBand]) m.dispose();
    matMural?.dispose(); texMural?.dispose(); grupo.getObjectByName('interlagos-mural')?.geometry.dispose();
    atlas.dispose(); texBandeira.dispose();
  }
  return { grupo, plano, atualizar, descartar, info: { pedacos: malhas.length, triangulos: Math.round(tri), gente: gente.length, bandeiras: bandeiras.length } };
}
