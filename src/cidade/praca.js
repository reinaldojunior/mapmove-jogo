// Praça Charles Miller, na frente do Estádio do Pacaembu (Corrida da Virada, só com ?cidade=nova). Contornos reais do mapa em
// src/cidade/pracaDados.js (© colaboradores do OpenStreetMap): esplanada de asfalto com vagas, quatro ilhas gramadas com guia de
// concreto e o barranco arborizado em volta. As cores são pintadas no próprio chão do jogo (sem malha por cima, sem tremido); as guias
// e os postes são um desenho só, e as árvores entram junto com as do resto do cenário (mundo.arvoresFixas). O desenho das vagas, os postes e o lugar de cada árvore são aproximados.
// Nada aqui é obstáculo: não entra em percurso, colisão nem penalidade, e o chão perto da pista não muda.
import { apagarNaNeblina } from './leve.js';
import * as THREE from 'three';
import { PRACA } from './pracaDados.js';

const CONCRETO = 5, METAL = 12, PAREDE = 8; // camadas do material da cidade
export const DEGRAU = 17.6; // a entrada do estádio fica na praça, 17,6 m abaixo da rua lateral por onde a prova passa
const sstep = (v, a, b) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
const sorte = (i) => { const v = Math.sin(i * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };
export function dentro(x, z, p) { let d = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) if ((p[i][1] > z) !== (p[j][1] > z) && x < (p[j][0] - p[i][0]) * (z - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) d = !d; return d; }
export function ateBeira(x, z, p) { let m = Infinity; for (let i = 0, j = p.length - 1; i < p.length; j = i++) { const [a, b] = p[j], u = p[i][0] - a, v = p[i][1] - b, t = Math.min(1, Math.max(0, ((x - a) * u + (z - b) * v) / (u * u + v * v || 1))); m = Math.min(m, Math.hypot(x - a - u * t, z - b - v * t)); } return m; }

// calçada em frente à entrada do estádio e vagas de carro ao longo das duas ilhas compridas (2,5 × 5 m), em metros em volta do estádio
export const ADRO = [[-26, -112], [48, -112], [44, -136], [36, -141], [-14, -141], [-22, -136]];
export function vagas() {
  const s = [];
  for (const ilha of PRACA.ilhas.slice(0, 2)) ilha.guia.forEach((a, i) => {
    const b = ilha.guia[(i + 1) % ilha.guia.length], L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (L < 18) return;
    const u = [(b[0] - a[0]) / L, (b[1] - a[1]) / L], n = dentro((a[0] + b[0]) / 2 + u[1], (a[1] + b[1]) / 2 - u[0], ilha.guia) ? [-u[1], u[0]] : [u[1], -u[0]];
    for (let d = 3; d < L - 2; d += 2.5) {
      const p = [a[0] + u[0] * d, a[1] + u[1] * d], q = [p[0] + n[0] * 5, p[1] + n[1] * 5];
      if (dentro(...q, PRACA.asfalto) && ateBeira(...q, PRACA.asfalto) > 3 && !PRACA.ilhas.some((k) => dentro(...q, k.guia) || ateBeira(...q, k.guia) < 3 && k !== ilha)) s.push([p, q]);
    }
  });
  return s;
}
// árvores: duas filas nas ilhas compridas, roda na redonda e o barranco dos dois lados. livre(x, z) = longe da pista e das ruas
export function arvoresDaPraca(livre = () => true) {
  const s = [], cabe = (x, z, min) => livre(x, z) && s.every(([a, b]) => Math.hypot(a - x, b - z) > min);
  for (const k of PRACA.ilhas) { const X = k.grama.map((p) => p[0]), Z = k.grama.map((p) => p[1]); for (let z = Math.min(...Z), i = 0; z < Math.max(...Z); z += 11) for (let x = Math.min(...X); x < Math.max(...X); x += 10, i++) { const q = [x + 3 * sorte(i + z), z + 3 * sorte(i * 3 + x)]; if (dentro(...q, k.grama) && ateBeira(...q, k.grama) > 2.2 && cabe(...q, 8.5)) s.push(q); } }
  for (let z = -425, i = 0; z < -125; z += 10) for (let x = -84; x < 96; x += 10, i++) { const q = [x + 6 * sorte(i + 7), z + 6 * sorte(i * 5 + 3)]; if (dentro(...q, PRACA.parque) && !dentro(...q, PRACA.asfalto) && ateBeira(...q, PRACA.asfalto) > 6 && !dentro(...q, ADRO) && ateBeira(...q, ADRO) > 5 && cabe(...q, 8.5)) s.push(q); }
  return s;
}
export const POSTES = [[-47, -230], [-49, -270], [-52, -310], [-54, -350], [-52, -390], [-2, -245], [0, -285], [-1, -325], [0, -365], [2, -405], [47, -235], [46, -275], [43, -315], [40, -355], [37, -395], [-30, -150], [4, -148], [44, -156]];

export function criarPraca({ pista, mundo, alem = null, nivel = 0 }) {
  const C = pista.paraLocal(...PRACA.lugar), RUA = pista.em(pista.pertoDe(C.x, C.z, 400).s).y, aLocal = (p) => p.map(([x, z]) => [C.x + x, C.z + z]), daPista = (x, z) => { const p = mundo.perto(C.x + x, C.z + z); return p.i < 0 ? 99 : p.d; };
  const noAsfalto = (x, z) => dentro(x - C.x, z - C.z, PRACA.asfalto), limite = { x0: -92, x1: 104, z0: -436, z1: -84 };
  const fora = (x, z) => x < limite.x0 || x > limite.x1 || z < limite.z0 || z > limite.z1;
  let plano = null, textura = null, malha = null, luz = null;

  // a esplanada de verdade é plana de um lado ao outro e desce para o norte; o relevo de satélite tem calombos de 3 m. A diferença é
  // guardada numa grade de 3 m (altura e peso) e some entre 4 e 15 m para fora do asfalto; a menos de 14 m da pista nada muda
  function nivelar() {
    const PS = 3, W = Math.round((limite.x1 - limite.x0) / PS) + 1, H = Math.round((limite.z1 - limite.z0) / PS) + 1, alt = (x, z) => mundo.alturaBase(C.x + x, C.z + z);
    let perfil = []; for (let i = 0; i < H; i++) { const z = limite.z0 + i * PS, v = []; for (let x = -56; x <= 60; x += 4) if (dentro(x, z, PRACA.asfalto)) v.push(alt(x, z)); v.sort((a, b) => a - b); perfil.push(v.length ? v[v.length >> 1] : null); }
    const a = perfil.findIndex((v) => v !== null), b = perfil.length - 1 - [...perfil].reverse().findIndex((v) => v !== null); perfil = perfil.map((v, i) => v ?? perfil[i < a ? a : i > b ? b : i - 1]);
    for (let n = 0; n < 3; n++) perfil = perfil.map((_, i) => { let s = 0, q = 0; for (let k = -4; k <= 4; k++) if (perfil[i + k] !== undefined) { s += perfil[i + k]; q++; } return s / q; });
    const A = new Float32Array(W * H), P = new Float32Array(W * H);
    for (let i = 0; i < H; i++) for (let j = 0; j < W; j++) {
      const x = limite.x0 + j * PS, z = limite.z0 + i * PS, na = dentro(x, z, PRACA.asfalto) || dentro(x, z, ADRO), d = na ? 0 : Math.min(ateBeira(x, z, PRACA.asfalto), ateBeira(x, z, ADRO)); const k = sstep(z, -175, -148);
      A[i * W + j] = perfil[i] * (1 - k) + (RUA - DEGRAU - 0.1) * k; P[i * W + j] = (1 - sstep(d, 4, 15)) * sstep(daPista(x, z), 14, 22);
    }
    plano = (X, Z, h) => { const x = X - C.x, z = Z - C.z; if (fora(x, z)) return alem ? alem(X, Z, h) : h; const u = Math.min(W - 1.001, (x - limite.x0) / PS), v = Math.min(H - 1.001, (z - limite.z0) / PS), j = u | 0, i = v | 0, p = u - j, q = v - i, k = i * W + j, le = (D) => (D[k] * (1 - p) + D[k + 1] * p) * (1 - q) + (D[k + W] * (1 - p) + D[k + W + 1] * p) * q, w = le(P); return w > 0 ? h * (1 - w) + le(A) * w : h; };
    mundo.nivelar(plano); mundo.arvoresFixas(aLocal(arvoresDaPraca((x, z) => daPista(x, z) > 15)));
  }

  // cores do chão: vermelho = asfalto, verde = concreto, azul = grama, branco = tinta (lidas no shader do chão, src/mundoReal.js)
  function pintar() {
    const PX = nivel >= 2 ? 2 : 4, X = -74, Z = -430, LX = 148, LZ = 324, c = document.createElement('canvas'); c.width = LX * PX; c.height = LZ * PX; const g = c.getContext('2d'); g.scale(PX, PX); g.translate(-X, -Z); g.lineJoin = 'round';
    const traço = (p) => { g.beginPath(); p.forEach(([x, z], i) => (i ? g.lineTo(x, z) : g.moveTo(x, z))); g.closePath(); };
    g.fillStyle = g.strokeStyle = '#0f0'; g.lineWidth = 6; traço(PRACA.asfalto); g.stroke(); traço(ADRO); g.fill(); g.fillStyle = '#f00'; traço(PRACA.asfalto); g.fill();
    g.strokeStyle = '#fff'; g.lineWidth = 0.22; for (const [p, q] of vagas()) { g.beginPath(); g.moveTo(...p); g.lineTo(...q); g.stroke(); }
    for (const k of PRACA.ilhas) { g.fillStyle = '#0f0'; traço(k.guia); g.fill(); g.fillStyle = '#00f'; traço(k.grama); g.fill(); }
    g.fillStyle = '#0f0'; traço(ADRO); g.fill();
    textura = new THREE.CanvasTexture(c); textura.flipY = false; textura.colorSpace = THREE.NoColorSpace; textura.anisotropy = nivel >= 2 ? 2 : 8; textura.generateMipmaps = true; textura.minFilter = THREE.LinearMipmapLinearFilter;
    return { textura, info: [C.x + X, C.z + Z, LX, LZ] };
  }

  // guias de 15 cm e postes. m = malha do material da cidade (src/cidade/marcos.js)
  function pecas(m) {
    const y = (x, z) => mundo.altura(C.x + x, C.z + z);
    const guia = (p, para, ate = 0) => { // para: +1 a guia sobe para dentro do contorno, -1 para fora; ate: só até este z
      p.forEach((a, i) => {
        const b = p[(i + 1) % p.length], L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.ceil(L / 5)); if (L < 0.05 || a[1] > ate || b[1] > ate) return; let N = [-(b[1] - a[1]) / L, (b[0] - a[0]) / L]; if (dentro((a[0] + b[0]) / 2 + N[0] * 0.3, (a[1] + b[1]) / 2 + N[1] * 0.3, p) !== para > 0) N = [-N[0], -N[1]];
        for (let k = 0; k < n; k++) {
          const e = [k / n, (k + 1) / n].map((t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]), q = e.map((v) => y(...v)), c = '#c9c5ba', f = e.map((v, w) => [v[0] + N[0] * 0.3, q[w] + 0.15, v[1] + N[1] * 0.3]), t = e.map((v, w) => [v[0], q[w] + 0.15, v[1]]), r = e.map((v, w) => [v[0], q[w] - 0.3, v[1]]);
          const vira = (b[0] - a[0]) * N[1] - (b[1] - a[1]) * N[0] < 0; if (vira) { m.quad(r[0], r[1], t[1], t[0], c, CONCRETO); m.quad(t[0], t[1], f[1], f[0], c, CONCRETO); } else { m.quad(r[1], r[0], t[0], t[1], c, CONCRETO); m.quad(t[1], t[0], f[0], f[1], c, CONCRETO); }
        }
      });
    };
    guia(PRACA.asfalto, -1, -140); guia(ADRO, 1, -135); for (const k of PRACA.ilhas) guia(k.guia, 1);
    const caixa = (x0, x1, y0, y1, z0, z1, cor, cam, luz) => { m.quad([x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1], cor, cam, luz); m.quad([x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0], cor, cam, luz); m.quad([x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0], cor, cam, luz); m.quad([x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1], cor, cam, luz); };
    for (const [x, z] of POSTES) { const h = y(x, z); caixa(x - 0.09, x + 0.09, h - 0.3, h + 8.6, z - 0.09, z + 0.09, '#8d9297', METAL); for (const s of [-1, 1]) { caixa(Math.min(x, x + s * 1.3), Math.max(x, x + s * 1.3), h + 8.5, h + 8.6, z - 0.05, z + 0.05, '#8d9297', METAL); caixa(x + s * 1.3 - 0.35, x + s * 1.3 + 0.35, h + 8.38, h + 8.52, z - 0.16, z + 0.16, '#ffe9c4', PAREDE, [1.9, 1.7, 1.35]); } }
  }
  // clarão de cada poste no chão: um desenho só, somado à cor de baixo
  function clarao() {
    const p = [], c = [], I = [], R = [0, 3.5, 7, 11], F = [1, 0.62, 0.22, 0], n = 14;
    for (const [x, z] of POSTES) for (let r = 0, base = p.length / 3; r < 4; r++) for (let k = 0; k < n; k++) {
      const a = k / n * Math.PI * 2, X = C.x + x + Math.cos(a) * R[r], Z = C.z + z + Math.sin(a) * R[r]; p.push(X, mundo.altura(X, Z) + 0.12, Z); c.push(F[r], F[r] * 0.86, F[r] * 0.6);
      if (r < 3) { const q = base + r * n + k, w = base + r * n + (k + 1) % n; I.push(q, w, q + n, w, w + n, q + n); }
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); g.setIndex(I);
    const o = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: new THREE.Color(0.13, 0.13, 0.13), vertexColors: true, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, side: THREE.DoubleSide, fog: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 })); o.name = 'praca-luz'; o.matrixAutoUpdate = false; return apagarNaNeblina(o);
  }
  nivelar();
  return {
    centro: [C.x, C.z - 265], noAsfalto, pintar,
    // nada do cenário antigo (casa, árvore) na praça e no barranco dela
    ocupa: (x, z) => !fora(x - C.x, z - C.z) && (dentro(x - C.x, z - C.z, PRACA.parque) || noAsfalto(x, z) || dentro(x - C.x, z - C.z, ADRO) || ateBeira(x - C.x, z - C.z, PRACA.asfalto) < 10),
    montar(grupo, geometria, material, noite) {
      malha = new THREE.Mesh(geometria(pecas), material); malha.name = 'praca'; malha.position.set(C.x, 0, C.z); malha.updateMatrixWorld(true); malha.matrixAutoUpdate = false; grupo.add(malha); if (noite) grupo.add(luz = clarao());
    },
    atualizar(x, z) { const v = Math.hypot(C.x - x, C.z - 265 - z) < 480; if (malha) malha.visible = v; if (luz) luz.visible = v; },
    info: () => ({ triangulos: malha ? malha.geometry.index.count / 3 : 0, vagas: vagas().length }),
    descartar() { textura?.dispose(); luz?.material.dispose(); }
  };
}
