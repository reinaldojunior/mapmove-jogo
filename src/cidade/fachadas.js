// Prédios comuns da cidade nova (só com ?cidade=nova) e, de dia, os de Ribeirão Preto (`bairro: 'avenida'`, material com noite = 0). O contorno e a altura são os do mapa; o desenho de cada vão e andar vem de
// src/cidade/fachadasArte.js e é escolhido no shader, por janela: um material só, um desenho por quarteirão, poucos triângulos.
// Perto da pista entram volumes de verdade: cornija, marquise, toldo, sacada, casa de máquinas, caixa-d'água, antena.
// Só imagem: nada aqui tem colisão. Documento: docs/graficos/fachadas.md
import * as THREE from 'three';
import { desenhar, ANDARES, CAMADA as C, QUANTAS, LARG_TERREO } from './fachadasArte.js';

export const LADO = 240; // m do quarteirão (cada um é um desenho)
export const PERTO = 60, MEDIO = 160; // m da pista: até PERTO tem volume; até MEDIO tem térreo
export const RECUO_MIN = 7.9; // nada passa daqui em direção à pista (a calçada jogável vai a 7,6 m)
const PISO_LOJA = 4.2, PISO_CASA = 3;

// bairro de cada metro da prova (Corrida da Virada): decide a mistura de prédios
const BAIRROS = [[700, 'paulista'], [6600, 'bairro'], [13000, 'centro'], [14500, 'bairro'], [Infinity, 'paulista']];
export const bairroEm = (s) => BAIRROS.find(([ate]) => s < ate)[1];
// [tipo, peso] por bairro e porte
const MISTURA = {
  paulista: { alto: [['torre', 4], ['faixa', 3], ['brise', 2], ['sacada', 1]], medio: [['faixa', 3], ['janela', 3], ['brise', 2], ['torre', 1]] },
  centro: { alto: [['faixa', 3], ['brise', 3], ['antigo', 2], ['janela', 2]], medio: [['antigo', 6], ['faixa', 2], ['janela', 2], ['brise', 1]] },
  bairro: { alto: [['sacada', 5], ['janela', 4], ['faixa', 1]], medio: [['janela', 5], ['sacada', 3], ['antigo', 1]] },
  // Centro de São Paulo de dia (Meia de SP): prédio antigo e de janelas, em bege, areia e tijolo; pouca faixa de vidro
  centroDia: { alto: [['antigo', 4], ['janela', 5], ['brise', 2], ['faixa', 1]], medio: [['antigo', 6], ['janela', 4]] },
  avenida: { alto: [['sacada', 7], ['janela', 3]], medio: [['janela', 3], ['sacada', 4]] } // Ribeirão: torres de apartamento; escritório e hotel são de vidro (tipoDoPredio)
};
const CORES = {
  antigo: ['#cdbb97', '#c2ae8a', '#d6c9b0', '#b7a583', '#c9b196', '#bdb5a4', '#c8a583'], sacada: ['#d8d0c0', '#c9bba6', '#c3a88c', '#b78c6d', '#dcd6c9', '#aaa394', '#bfb296'],
  janela: ['#d6ccb9', '#c6b69d', '#b98f70', '#d9d3c4', '#a8a090', '#c9b48f', '#b3aa98'], faixa: ['#b7b0a2', '#a59e8f', '#c5bdac', '#9d9789', '#cec5b3'], brise: ['#bdb5a5', '#ada595', '#cbc2b0', '#a39b8b'],
  torre: ['#8f9496', '#a09f9a', '#868b8c'], sobrado: ['#e0cfab', '#d6b487', '#c78c66', '#e3dac8', '#b7bda6', '#cda79b', '#d9c49c']
};
// de dia, no interior: torres claras, com uma cor de destaque de vez em quando
const CORES_DIA = {
  sacada: ['#f1ece1', '#e9dfcb', '#f4f1ea', '#dfd3bd', '#e7d2b4', '#d9b592', '#cfd6d8', '#c98f6b'], janela: ['#efe9dc', '#e4d6bd', '#d8c3a2', '#f2efe8', '#c9d0cf', '#d3a47f', '#e8dccb'],
  faixa: ['#e6e1d6', '#d5cfc2', '#eeeae1', '#c7c9c8'], torre: ['#cfd6da', '#dcdfdf', '#bcc5ca']
};
// Meia de São Paulo, bairros: bege, ocre, rosa e tijolo, como na vista de referência
const CORES_SP = {
  sacada: ['#efdcb8', '#e6c79a', '#f3e9d6', '#dca983', '#e9cfa6', '#cf8a68', '#f0d9c4', '#d9c3a0'], janela: ['#f2dfba', '#e6ca9b', '#dcaa82', '#f6ecd8', '#cf8a68', '#eed4ba', '#e6d6b2'],
  sobrado: ['#e8cf9f', '#d8a878', '#cf8562', '#efe2c8', '#b9c1a0', '#d99f8c', '#e2bd7c', '#a9bfc0'], antigo: ['#ecd6a9', '#e0c08e', '#f3e4c6', '#d9ad88', '#e8d4b0'], faixa: ['#e2d3b6', '#d3bf9d', '#eee3cd'], torre: ['#cfd0c8', '#d9d3c4', '#c2c2b8']
};
const TELHA_SP = '#a3705a', GALPAO_SP = ['#b3a898', '#cfc4b0', '#978b80', '#bfb09a', '#ddd3c0'];
const ACESAS = { antigo: 0.24, sacada: 0.4, janela: 0.36, faixa: 0.2, brise: 0.2, torre: 0.28, sobrado: 0.42 };
const TOLDOS = ['#8f2f28', '#2f5a45', '#b9862f', '#35506f', '#d5cdbb'], TELHA = '#a5674a', LAJE = '#8f8b83', LAJES_SP = ['#b5a892', '#a89a84', '#c4b49a', '#97908a', '#b39c86'];

const sorteador = (a) => () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const sorteia = (lista, r) => { let t = r * lista.reduce((s, q) => s + q[1], 0); for (const [k, p] of lista) if ((t -= p) <= 0) return k; return lista[0][0]; };
const hex = new Map(); function linear(cor, k = 1) { let v = hex.get(cor); if (!v) hex.set(cor, v = new THREE.Color(cor).toArray()); return v.map((q) => Math.min(255, Math.round(q * k * 255))); }
export function dentro(x, z, p) { let d = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) if ((p[i][1] > z) !== (p[j][1] > z) && x < (p[j][0] - p[i][0]) * (z - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) d = !d; return d; }
const area2 = (p) => p.reduce((t, [x, z], i) => { const [u, v] = p[(i + 1) % p.length]; return t + x * v - u * z; }, 0);

// contorno com menos pontos: tira os que ficam a menos de tol metros da reta entre os vizinhos que sobram (Douglas-Peucker num anel)
function enxuto(p, tol) {
  if (p.length < 5) return p; let k = 0, m = -1; p.forEach((q, i) => { const d = (q[0] - p[0][0]) ** 2 + (q[1] - p[0][1]) ** 2; if (d > m) { m = d; k = i; } });
  const fica = new Set([0, k]), anel = (a, b) => { const [ax, az] = p[a], [bx, bz] = p[b % p.length], l = Math.hypot(bx - ax, bz - az) || 1; let pior = tol, q = -1; for (let i = a + 1; i < b; i++) { const d = Math.abs((p[i][0] - ax) * (bz - az) - (p[i][1] - az) * (bx - ax)) / l; if (d > pior) { pior = d; q = i; } } if (q > 0) { fica.add(q); anel(a, q); anel(q, b); } };
  anel(0, k); anel(k, p.length); return fica.size < 3 ? p : p.filter((_, i) => fica.has(i));
}

class Malha {
  constructor() { this.p = []; this.n = []; this.c = []; this.f = []; this.t = []; this.i = []; }
  // cantos em sentido anti-horário vistos de fora; uv de cada canto em vãos × andares; alt: metros acima da rua
  poli(P, N, cor, tipo, uv, base) {
    const k = this.p.length / 3; P.forEach((q, i) => { this.p.push(q[0], q[1], q[2]); this.n.push(N[0] * 127, N[1] * 127, N[2] * 127, 0); this.c.push(cor[0], cor[1], cor[2], 255); this.f.push(uv ? uv[i][0] : q[0] / 4, uv ? uv[i][1] : q[2] / 3, q[1] - base); this.t.push(...tipo); });
    for (let i = 2; i < P.length; i++) this.i.push(k, k + i - 1, k + i);
  }
  // superfície virada para cima com os vértices compartilhados. T: triângulos em qualquer sentido
  chao(P, T, cor, tipo, base) {
    const k = this.p.length / 3; for (const q of P) { this.p.push(...q); this.n.push(0, 127, 0, 0); this.c.push(cor[0], cor[1], cor[2], 255); this.f.push(q[0] / 4, q[2] / 3, q[1] - base); this.t.push(...tipo); }
    for (const [a, b, c] of T) { const g = (P[b][2] - P[a][2]) * (P[c][0] - P[a][0]) - (P[b][0] - P[a][0]) * (P[c][2] - P[a][2]); if (g > 0) this.i.push(k + a, k + b, k + c); else this.i.push(k + a, k + c, k + b); }
  }
  geometria() {
    const g = new THREE.BufferGeometry(), a = (n, v, T, m, norm) => g.setAttribute(n, new THREE.BufferAttribute(new T(v), m, norm));
    a('position', this.p, Float32Array, 3); a('normal', this.n, Int8Array, 4, true); a('aCor', this.c, Uint8Array, 4, true); a('aVao', this.f, Float32Array, 3); a('aTipo', this.t, Uint8Array, 4);
    g.setIndex(new THREE.BufferAttribute(this.p.length / 3 > 65535 ? new Uint32Array(this.i) : new Uint16Array(this.i), 1)); g.computeBoundingSphere(); return g;
  }
}

// Uma parede: de fora, u cresce para a direita, v para fora, y a partir do nível da rua do prédio
class Parede {
  constructor(m, esq, dir, base, cor, sem) { const dx = dir[0] - esq[0], dz = dir[1] - esq[1]; this.L = Math.hypot(dx, dz); this.u = [dx / this.L, dz / this.L]; this.N = [-this.u[1], 0, this.u[0]]; Object.assign(this, { m, o: esq, base, cor, sem }); }
  pt(u, y, v = 0) { return [this.o[0] + this.u[0] * u + this.N[0] * v, this.base + y, this.o[1] + this.u[1] * u + this.N[2] * v]; }
  chapa(u0, u1, y0, y1, v, [camada, quantas = 1, acesa = 0], uv, cor = this.cor) { this.m.poli([this.pt(u0, y0, v), this.pt(u1, y0, v), this.pt(u1, y1, v), this.pt(u0, y1, v)], this.N, cor, [camada, this.sem, acesa * 255, quantas], uv || [[u0 / 4, y0 / 3], [u1 / 4, y0 / 3], [u1 / 4, y1 / 3], [u0 / 4, y1 / 3]], this.base); }
  // bloco encostado na parede: frente, lados, topo e fundo
  bloco(u0, u1, y0, y1, prof, cor = this.cor, lados = 'fedtb', camada = C.liso) {
    const { u, N } = this, t = [camada, this.sem, 255, 1], b = this.base, P = (a, y, v) => this.pt(a, y, v);
    if (lados.includes('f')) this.chapa(u0, u1, y0, y1, prof, [camada, 1, 1], null, cor);
    if (lados.includes('e')) this.m.poli([P(u0, y0, 0), P(u0, y0, prof), P(u0, y1, prof), P(u0, y1, 0)], [-u[0], 0, -u[1]], cor, t, null, b);
    if (lados.includes('d')) this.m.poli([P(u1, y0, prof), P(u1, y0, 0), P(u1, y1, 0), P(u1, y1, prof)], [u[0], 0, u[1]], cor, t, null, b);
    if (lados.includes('t')) this.m.poli([P(u0, y1, prof), P(u1, y1, prof), P(u1, y1, 0), P(u0, y1, 0)], [0, 1, 0], cor, t, null, b);
    if (lados.includes('b')) this.m.poli([P(u0, y0, 0), P(u1, y0, 0), P(u1, y0, prof), P(u0, y0, prof)], [0, -1, 0], cor, t, null, b); void N;
  }
}

function caixaSolta(m, cx, cz, u, a, b, y0, y1, base, cor, sem, camada = C.liso) {
  const q = [[-a, -b], [a, -b], [a, b], [-a, b]].map(([i, j]) => [cx + u[0] * i - u[1] * j, cz + u[1] * i + u[0] * j]); // (contorno com área positiva)
  for (let i = 0; i < 4; i++) new Parede(m, q[(i + 1) % 4], q[i], base, cor, sem).chapa(0, i % 2 ? b * 2 : a * 2, y0, y1, 0, [camada, 1, 1]);
  m.poli([q[3], q[2], q[1], q[0]].map(([x, z]) => [x, base + y1, z]), [0, 1, 0], cor, [camada, sem, 255, 1], null, base);
}

export function tipoDoPredio(b, bairro, r) {
  if (b.t === 'church') return 'antigo';
  if (bairro === 'avenida' && /office|hotel|commercial/.test(b.t || '') && b.h > 9) return r < 0.55 ? 'torre' : 'faixa';
  if (b.h < 9 && (bairro === 'bairro' || b.area < 260) && !/retail|commercial|supermarket/.test(b.t || '')) return 'sobrado';
  return sorteia(MISTURA[bairro][b.h > 34 ? 'alto' : 'medio'], r);
}

// predios: [{ aneis: [[[x, z], …], …], fundo, rua, h, h0?, t?, dist, s }] — fundo: y mais baixo do chão embaixo dele; rua: y da calçada em
// frente; h: altura a partir da rua; h0: só para partes que começam no alto. pertoDe(x, z) → { dist, x, z } do eixo da prova
// chao(x, z): altura da calçada, para cada loja perto da pista assentar na rua dela em ladeira
// bairro: um só para a prova inteira (sem ele, o de cada metro da Virada); dia: paredes claras
export function montarFachadas(predios, { pertoDe, chao = null, bairro: unico = null, dia = false, cores: paleta = null }) {
  const grade = new Map(), CEL = 40, chave = (x, z) => `${Math.floor(x / CEL)},${Math.floor(z / CEL)}`;
  const lista = predios.map((b, i) => {
    const aneis = b.aneis.map((a, k) => { const p = a.filter((q, j) => { const w = a[(j + 1) % a.length]; return Math.hypot(q[0] - w[0], q[1] - w[1]) > 0.05; }); const s = enxuto(p, b.dist < PERTO ? 0.08 : b.dist < MEDIO ? 0.3 : 0.7); return area2(s) > 0 === (k === 0) ? s : s.slice().reverse(); }), p = aneis[0];
    const xs = p.map((q) => q[0]), zs = p.map((q) => q[1]), cx = b.aneis[0].reduce((t, q) => t + q[0], 0) / b.aneis[0].length, cz = b.aneis[0].reduce((t, q) => t + q[1], 0) / b.aneis[0].length;
    const d = { ...b, i, aneis, cx, cz, topo: b.rua + b.h, area: Math.abs(area2(p)) / 2, caixa: [Math.min(...xs), Math.min(...zs), Math.max(...xs), Math.max(...zs)] };
    for (let x = Math.floor(d.caixa[0] / CEL); x <= Math.floor(d.caixa[2] / CEL); x++) for (let z = Math.floor(d.caixa[1] / CEL); z <= Math.floor(d.caixa[3] / CEL); z++) { const k = `${x},${z}`; if (!grade.has(k)) grade.set(k, []); grade.get(k).push(d); } return d;
  }).filter((b) => b.aneis[0].length > 2);
  const vizinho = (b, x, z) => { let alto = null; for (const q of grade.get(chave(x, z)) || []) if (q !== b && !q.h0 && x > q.caixa[0] && x < q.caixa[2] && z > q.caixa[1] && z < q.caixa[3] && dentro(x, z, q.aneis[0]) && (!alto || q.topo > alto.topo)) alto = q; return alto; };
  const blocos = new Map(), luzes = [], conta = { predios: 0, detalhados: 0, tipos: {} };
  for (const b of lista) {
    const k = `${Math.floor(b.cx / LADO)},${Math.floor(b.cz / LADO)}`; if (!blocos.has(k)) blocos.set(k, new Malha());
    const m = blocos.get(k), r = sorteador(Math.round(b.cx * 7.3) * 31 + Math.round(b.cz * 5.1)), bairro = b.bairro || unico || bairroEm(b.s ?? 0), tipo = b.tipo || tipoDoPredio(b, bairro, r()), sem = Math.floor(r() * 256);
    const cores = paleta === 'sp' && CORES_SP[tipo] || dia && bairro !== 'centroDia' && CORES_DIA[tipo] || CORES[tipo], cor = linear(cores[Math.floor(r() * cores.length)], 0.86 + r() * 0.2), [larg, alt] = ANDARES[tipo], casa = tipo === 'sobrado', topo = b.h, h0 = b.h0 || 0;
    conta.predios++; conta.tipos[tipo] = (conta.tipos[tipo] || 0) + 1; const perto = b.dist < PERTO; if (perto) conta.detalhados++;
    const comercio = !casa && (bairro !== 'bairro' ? r() < (tipo === 'torre' ? 0.25 : 0.86) : r() < 0.3), pe = h0 ? h0 : Math.min(topo, casa ? PISO_CASA : PISO_LOJA), temTerreo = !h0 && b.dist < MEDIO;
    const terreo = casa ? [C.portas, QUANTAS.portas, 0.7] : comercio ? [C.lojas, QUANTAS.lojas, 1] : tipo === 'torre' || bairro === 'paulista' ? [C.saguao, 1, 1] : [C.entradas, QUANTAS.entradas, 1];
    const janelas = [C[tipo], tipo === 'janela' ? 2 : 1, ACESAS[tipo] * (0.6 + r() * 0.8)], y0 = temTerreo ? pe : h0, nAnd = Math.max(topo - y0 > alt * 0.55 ? 1 : 0, Math.round((topo - y0) / alt)), corMarquise = linear('#b9b2a4'), toldo = linear(TOLDOS[Math.floor(r() * TOLDOS.length)]), temMarquise = r() < 0.55;
    for (const anel of b.aneis) {
      // arestas (contorno positivo: visto de fora, a direita é o começo dela). As que seguem quase retas formam um lance só: os vãos continuam
      // de uma para a outra, e a fachada curva não fica lisa
      // parede encostada só em parte: cada pedaço com o vizinho dele (o vizinho era procurado no meio e valia para a parede inteira: ela sumia
      // ou ficava pendurada onde não havia prédio nenhum)
      const pts = b.dist > MEDIO ? anel : anel.flatMap((B, i) => {
        const A = anel[(i + 1) % anel.length], dx = A[0] - B[0], dz = A[1] - B[1], l = Math.hypot(dx, dz), n = Math.floor(l / 1.5); if (n < 2) return [B];
        const no = (t) => vizinho(b, B[0] + dx * t + dz / l * 0.8, B[1] + dz * t - dx / l * 0.8), v = Array.from({ length: n }, (_, k) => no((k + 0.5) / n)), r = [B]; let ult = 0;
        for (let k = 1; k < n; k++) if (v[k] !== v[k - 1] && (k - ult) * l / n > 1.2 && (n - k) * l / n > 1.2) { r.push([B[0] + dx * k / n, B[1] + dz * k / n]); ult = k; }
        return r;
      });
      const ar = pts.map((B, i) => { const A = pts[(i + 1) % pts.length], f = new Parede(m, A, B, b.rua, cor, sem), mx = (A[0] + B[0]) / 2, mz = (A[1] + B[1]) / 2; return { A, B, f, L: f.L, mx, mz, viz: f.L > 1.2 ? vizinho(b, mx + f.N[0] * 0.8, mz + f.N[2] * 0.8) : null }; });
      const lojasEm = (l) => (l < LARG_TERREO * 0.6 ? 0 : Math.max(1, Math.round(l / LARG_TERREO))), segue = (p, q) => !p.viz && !q.viz && p.f.N[0] * q.f.N[0] + p.f.N[2] * q.f.N[2] > 0.9, N = ar.length; let vao = 400, ini = ar.findIndex((q, i) => !segue(ar[(i + N - 1) % N], q)); if (ini < 0) ini = 0;
      for (let i = 0; i < N;) { let k = i + 1; while (k < N && segue(ar[(ini + k - 1) % N], ar[(ini + k) % N])) k++; let u = 0; for (let j = k - 1; j >= i; j--) { const q = ar[(ini + j) % N]; q.ini = u; u += q.L; } for (let j = i; j < k; j++) Object.assign(ar[(ini + j) % N], { lance: u, desl: vao - lojasEm(u) }); vao -= lojasEm(u); i = k; } // (lojas numeradas em volta do prédio: a mesma nunca aparece duas vezes seguidas)
      for (const { A, B, f, L, mx, mz, viz, ini: de, lance, desl } of ar) {
        if (L < 0.05 || viz && viz.topo >= b.topo - 0.5) continue; // colada num prédio mais alto: não se vê
        const nt = lojasEm(lance), q = perto ? pertoDe(mx, mz) : null, face = q ? (q.x - mx) * f.N[0] + (q.z - mz) * f.N[2] : -1, nivel = (u) => { const [x, , z] = f.pt(u, 0, 0.4); return chao(x, z) - b.rua; };
        const fundo = Math.min(-0.4, b.fundo - b.rua - 0.6), uv = (n, v, v0 = 0) => { const a = desl + de / lance * n, c = desl + (de + L) / lance * n; return [[a, v0], [c, v0], [c, v], [a, v]]; }; const degraus = chao && temTerreo && nt && face > -0.3 * q?.dist && Math.max(Math.abs(nivel(0)), Math.abs(nivel(L)), Math.abs(nivel(L / 2))) > 0.3, ladeira = !h0 && !degraus && fundo < -1.3, pe0 = h0 || (ladeira ? 0 : fundo); if (ladeira) f.chapa(0, L, fundo, 0, 0, [C.liso], null, cor.map((v) => v * 0.55));
        if (viz && nAnd && L > larg * 0.8 && topo - (viz.topo - b.rua) > Math.max(9, alt * 2.5)) { // vizinho baixo: parede lisa até um andar acima dele e janelas dali para cima
          const a = (topo - y0) / nAnd, k = Math.min(nAnd - 1, Math.max(0, Math.ceil((viz.topo - b.rua + 1.2 - y0) / a))), n = Math.max(1, Math.round(L / larg));
          f.chapa(0, L, Math.max(h0, viz.topo - b.rua - 1), y0 + k * a, 0, [C.empena]); f.chapa(0, L, y0 + k * a, topo, 0, janelas, [[desl, k], [desl + n, k], [desl + n, nAnd], [desl, nAnd]]); continue;
        }
        if (viz || lance < larg * 0.55 || !nAnd && !temTerreo) { f.chapa(0, L, viz ? Math.max(h0, viz.topo - b.rua - 1) : pe0, topo, 0, [viz ? C.empena : C.liso]); continue; } // parede cega de divisa, ou pedacinho
        const n = Math.max(1, Math.round(lance / larg));
        if (degraus) for (let j = Math.floor(de / (lance / nt) + 0.01); j * lance / nt < de + L - 0.02; j++) { // uma loja por degrau
          const a = lance / nt, u0 = Math.max(0, j * a - de), u1 = Math.min(L, (j + 1) * a - de), g0 = nivel(u0), g1 = nivel(u1), g = (g0 + g1) / 2, alto = Math.min(g + LARG_TERREO, pe), em = (u) => desl + (de + u) / a, baixo = Math.min(g0, g1) - 0.35, k = alto - g;
          if (k > 2.4) f.chapa(u0, u1, baixo, alto, 0, terreo, [[em(u0), (baixo - g) / k], [em(u1), (baixo - g) / k], [em(u1), 1], [em(u0), 1]]); else f.chapa(u0, u1, baixo, pe, 0, [C.liso]);
          const extra = Math.round((pe - alto) / alt), w = Math.max(1, Math.round(a / larg)); // sobra alta em cima da loja: mais andares de janela
          if (k > 2.4 && alto < pe - 0.02) if (extra && nAnd) f.chapa(u0, u1, alto, pe, 0, janelas, [[em(u0) * w, -extra], [em(u1) * w, -extra], [em(u1) * w, 0], [em(u0) * w, 0]]); else f.chapa(u0, u1, alto, pe, 0, [C.liso]);
        } else if (temTerreo) { if (nt) { if (pe0 < -0.05) f.chapa(0, L, pe0, 0, 0, [C.liso]); f.chapa(0, L, Math.max(0, pe0), pe, 0, terreo, uv(nt, 1, Math.max(0, pe0) / pe)); } else f.chapa(0, L, pe0, pe, 0, [C.liso]); }
        const yb = temTerreo ? y0 : pe0; if (nAnd) f.chapa(0, L, yb, topo, 0, janelas, uv(n, nAnd, (yb - y0) / (topo - y0) * nAnd)); else if (topo > y0 + 0.02) f.chapa(0, L, y0, topo, 0, [C.liso]);
        if (!perto) continue;
        const sobra = Math.min(q.dist, pertoDe(...A).dist, pertoDe(...B).dist) - RECUO_MIN, claro = cor.map((v) => Math.min(255, v * 1.12));
        // luz das lojas na calçada: faixa que some a 4,5 m da vitrine
        if (temTerreo && nt && (comercio || terreo[0] === C.saguao) && q.dist < 45 && face > 0.12 * q.dist && L > 1.5) luzes.push({ a: f.pt(0, 0, 0.05), b: f.pt(L, 0, 0.05), n: [f.N[0], f.N[2]], forca: comercio ? 1 : 0.6 });
        if (sobra < 0.25 || face < -0.3 * q.dist) continue; // o fundo do prédio não se vê da prova
        if (topo > 5) { f.bloco(-0.1, L + 0.1, topo - 0.15, topo + 0.55, Math.min(0.35, sobra), claro, 'fedb'); if (tipo === 'antigo' && nAnd > 1) f.bloco(0, L, pe - 0.1, pe + 0.16, Math.min(0.28, sobra), claro); }
        if (q.dist > 45 || face < 0.12 * q.dist) continue;
        const inteiros = (w) => { const s = []; for (let j = Math.ceil(de / w - 0.05); (j + 1) * w <= de + L + 0.05 * w; j++) s.push(j * w - de); return s; };
        if (comercio && temMarquise && L > 5) f.bloco(0.1, L - 0.1, pe - 0.06, pe + 0.16, Math.min(1.5, sobra), corMarquise);
        else if (comercio && nt) { const a = lance / nt; for (const o of inteiros(a)) if (r() < 0.45) { const g = degraus ? (nivel(o) + nivel(o + a)) / 2 : 0; if (pe - g < 3.4) continue; const p = Math.min(1.1, sobra), u0 = o + 0.3, u1 = o + a - 0.3, P = (u, y, v) => f.pt(u, y + g, v), T = [C.liso, sem, 255, 1], c = 1 / Math.hypot(1, 0.42); // toldo
          m.poli([P(u0, 2.75, p), P(u1, 2.75, p), P(u1, 3.24, 0.02), P(u0, 3.24, 0.02)], [f.N[0] * 0.42 * c, c, f.N[2] * 0.42 * c], toldo, T, null, b.rua); f.chapa(u0, u1, 2.52 + g, 2.75 + g, p, [C.liso, 1, 1], null, toldo);
          m.poli([P(u0, 2.75, 0.02), P(u0, 2.75, p), P(u0, 3.24, 0.02)], [-f.u[0], 0, -f.u[1]], toldo, T, null, b.rua); m.poli([P(u1, 2.75, p), P(u1, 2.75, 0.02), P(u1, 3.24, 0.02)], [f.u[0], 0, f.u[1]], toldo, T, null, b.rua); } }
        if (tipo === 'sacada') { const w = lance / n, p = Math.min(1.1, sobra), a = (topo - y0) / nAnd; for (const o of inteiros(w)) for (let y = 0; y < Math.min(nAnd, 14); y++) f.bloco(o + 0.28, o + w - 0.28, y0 + y * a + 0.02, y0 + y * a + 1.02, p, claro, 'fedb'); }
      }
    }
    // telhado: quatro águas nas casas pequenas; laje no resto, com casa de máquinas, caixa-d'água e antena
    const ext = b.aneis[0], agua = casa && b.area < 320 && b.aneis.length === 1 && ext.every((q, i) => { const w = ext[(i + 1) % ext.length]; return (q[0] - b.cx) * (w[1] - b.cz) - (w[0] - b.cx) * (q[1] - b.cz) > 0; });
    const telha = linear(paleta === 'sp' ? TELHA_SP : TELHA, 0.75 + r() * 0.4), y = b.rua + topo, solar = paleta === 'sp' && b.aneis.length > 1 && topo < 27 && b.area < 9000, galpao = paleta === 'sp' && !solar && bairro !== 'centroDia' && b.area > 800 && topo < 20; // solar: casarão em volta de pátio, telha de barro
    if (agua) ext.forEach((q, i) => { const w = ext[(i + 1) % ext.length], P = [[w[0], y, w[1]], [q[0], y, q[1]], [b.cx, y + Math.min(2.2, Math.sqrt(b.area) * 0.16), b.cz]], n = new THREE.Vector3(P[1][0] - P[0][0], 0, P[1][2] - P[0][2]).cross(new THREE.Vector3(P[2][0] - P[0][0], P[2][1] - P[0][1], P[2][2] - P[0][2])).normalize(); m.poli(P, n.toArray(), telha, [C.liso, sem, 0, 1], null, b.rua - 20); });
    else {
      const furos = b.aneis.slice(1), V = (a) => a.map(([x, z]) => new THREE.Vector2(x, z)), todos = b.aneis.flat(), corT = galpao ? linear(GALPAO_SP[Math.floor(r() * GALPAO_SP.length)], 0.85 + r() * 0.2) : casa || solar ? telha : b.bairro ? (r() < (topo < 24 ? 0.3 : 0.05) ? telha : linear(LAJES_SP[Math.floor(r() * LAJES_SP.length)], 0.8 + r() * 0.3)) : linear(LAJE, 0.7 + r() * 0.35);
      m.chao(todos.map(([x, z]) => [x, y, z]), THREE.ShapeUtils.triangulateShape(V(ext), furos.map(V)), corT, [C.liso, sem, 0, 1], b.rua - 20);
    }
    if (galpao && b.dist < 260) { // lanternins de telha translúcida ao longo do telhado (galpão visto do viaduto)
      let e = [0, 1, 0]; ext.forEach((q, i) => { const w = ext[(i + 1) % ext.length], l = Math.hypot(w[0] - q[0], w[1] - q[1]); if (l > e[0]) e = [l, (w[0] - q[0]) / l, (w[1] - q[1]) / l]; });
      const u = [e[1], e[2]], v = [-e[2], e[1]], luz = linear('#e6e2d6'), R = Math.min(60, Math.sqrt(b.area) * 0.7);
      for (let a = -R; a <= R; a += 9) { let t0 = null; for (let t = -R; t <= R + 4; t += 4) { const x = b.cx + u[0] * a + v[0] * t, z = b.cz + u[1] * a + v[1] * t, ok = t <= R && [-2.5, 2.5].every((k) => [-3, 3].every((j) => { const X = x + u[0] * k + v[0] * j, Z = z + u[1] * k + v[1] * j; return dentro(X, Z, ext) && !b.aneis.slice(1).some((f) => dentro(X, Z, f)); }));
        if (ok && t0 === null) t0 = t; if (!ok && t0 !== null) { const c = (t0 + t - 4) / 2, m2 = (t - 4 - t0) / 2 + 1.5; if (m2 > 4) caixaSolta(m, b.cx + u[0] * a + v[0] * c, b.cz + u[1] * a + v[1] * c, u, 1.1, m2, topo, topo + 0.9, b.rua, luz, sem); t0 = null; } } }
    }
    if (topo > 14 && b.dist < 260 && !b.partes && dentro(b.cx, b.cz, ext)) {
      let e = [0, 0, 1]; ext.forEach((q, i) => { const w = ext[(i + 1) % ext.length], l = Math.hypot(w[0] - q[0], w[1] - q[1]); if (l > e[0]) e = [l, (w[0] - q[0]) / l, (w[1] - q[1]) / l]; });
      const w = Math.min(3.4, Math.sqrt(b.area) * 0.16), u = [e[1], e[2]]; caixaSolta(m, b.cx, b.cz, u, w, w * 0.7, topo, topo + 3, b.rua, cor, sem); caixaSolta(m, b.cx + u[0] * w * 0.3, b.cz + u[1] * w * 0.3, u, w * 0.5, w * 0.45, topo + 3, topo + 5, b.rua, cor.map((v) => v * 0.85), sem);
      if (r() < 0.3) caixaSolta(m, b.cx - u[0] * w * 0.6, b.cz - u[1] * w * 0.6, u, 0.07, 0.07, topo + 3, topo + 9 + r() * 5, b.rua, linear('#8a8d90'), sem);
      if (topo > 75) caixaSolta(m, b.cx + u[0] * w * 0.3, b.cz + u[1] * w * 0.3, u, 0.28, 0.28, topo + 5, topo + 5.6, b.rua, linear('#ff2a1a'), sem, C.luz);
    }
  }
  return { geometrias: [...blocos.values()].map((m) => m.geometria()), luzes, conta };
}

// No Centro e nos bairros o recuo entre a calçada e o prédio é cimento, não grama: quadrado de 4 m com prédio a menos de ~20 m é calçado,
// menos parque, mata, gramado e água do mapa. Devolve a imagem de 1 canal e o lugar dela no jogo
export function mapaCalcado(contornos, verdes, PS = 4, FOLGA = 5) {
  let c = [Infinity, Infinity, -Infinity, -Infinity]; for (const p of contornos) for (const [x, z] of p) c = [Math.min(c[0], x), Math.min(c[1], z), Math.max(c[2], x), Math.max(c[3], z)];
  const X = c[0] - 40, Z = c[1] - 40, W = Math.ceil((c[2] - X + 40) / PS), H = Math.ceil((c[3] - Z + 40) / PS); let m = new Uint8Array(W * H);
  const pinta = (p, v) => { let [a, b, e, f] = [Infinity, Infinity, -Infinity, -Infinity]; for (const [x, z] of p) { a = Math.min(a, x); b = Math.min(b, z); e = Math.max(e, x); f = Math.max(f, z); }
    for (let i = Math.max(0, Math.floor((b - Z) / PS)); i <= Math.min(H - 1, (f - Z) / PS); i++) for (let j = Math.max(0, Math.floor((a - X) / PS)); j <= Math.min(W - 1, (e - X) / PS); j++) if (dentro(X + (j + 0.5) * PS, Z + (i + 0.5) * PS, p)) m[i * W + j] = v; };
  for (const p of contornos) { pinta(p, 255); for (const [x, z] of p) { const i = Math.floor((z - Z) / PS), j = Math.floor((x - X) / PS); m[i * W + j] = 255; } }
  for (const passo of [1, W]) { const s = new Uint8Array(W * H); for (let k = 0; k < m.length; k++) { let v = 0; for (let q = -FOLGA; q <= FOLGA && !v; q++) v = m[k + q * passo] || 0; s[k] = v; } m = s; } // engorda nas duas direções
  for (const p of verdes) pinta(p, 0);
  return { dados: m, W, H, info: [X, Z, W * PS, H * PS] };
}

// faixas de luz no chão em frente às vitrines, num desenho por pedaço de 900 m. altura(x, z) = chão onde se pisa
export function luzNoChao(luzes, altura) {
  const ALCANCE = 4.5, g = new Map();
  for (const { a, b, n, forca } of luzes) {
    const k = `${Math.floor(a[0] / 900)},${Math.floor(a[2] / 900)}`; if (!g.has(k)) g.set(k, { p: [], c: [], i: [] }); const m = g.get(k), nu = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[2] - a[2]) / 2.2)), V = [0, 1.4, 2.9, ALCANCE], base = m.p.length / 3;
    for (let i = 0; i <= nu; i++) for (const v of V) { const x = a[0] + (b[0] - a[0]) * i / nu + n[0] * v, z = a[2] + (b[2] - a[2]) * i / nu + n[1] * v, f = forca * (v === 0 ? 1 : v < 2 ? 0.55 : v < 3 ? 0.2 : 0) * (i % nu ? 1 : 0.7); m.p.push(x, altura(x, z) + 0.1, z); m.c.push(f, f * 0.72, f * 0.42); }
    for (let i = 0; i < nu; i++) for (let j = 0; j < V.length - 1; j++) { const q = base + i * V.length + j, w = q + V.length; m.i.push(q, w, q + 1, w, w + 1, q + 1); }
  }
  const mat = new THREE.MeshBasicMaterial({ color: new THREE.Color(0.42, 0.42, 0.42), vertexColors: true, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, side: THREE.DoubleSide, fog: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 });
  return [...g.values()].map((m) => { const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(m.p, 3)); q.setAttribute('color', new THREE.Float32BufferAttribute(m.c, 3)); q.setIndex(m.i); const o = new THREE.Mesh(q, mat); o.matrixAutoUpdate = false; return o; });
}

// ─── material ───
// de dia: tira a luz própria e pinta no vidro o reflexo do céu (mais claro para cima, uma janela diferente da outra)
export function deDia(frag) {
  const a = frag.indexOf('float quota = vTipo.z'), b = frag.indexOf('totalEmissiveRadiance += luzF; }'); if (a < 0 || b < 0) return frag;
  return frag.slice(0, a) + `float miraF = clamp(vOlho.z / max(0.001, length(vOlho)), 0.0, 1.0), ceuF = (0.16 + 0.5 * pow(1.0 - miraF, 2.0)) * (0.7 + 0.6 * srF);
        vec3 refF = mix(vec3(0.36, 0.52, 0.66), vec3(0.62, 0.8, 0.97), clamp(vVao.z / 45.0, 0.0, 1.0)); if (camF != ${C.luz} && camF < ${C.lojas}) diffuseColor.rgb = mix(diffuseColor.rgb, refF, vidF * clamp(ceuF, 0.0, 0.75)); }` + frag.slice(b + 'totalEmissiveRadiance += luzF; }'.length);
}
// noite = 0: sem janela acesa nem luz de rua, e o vidro reflete o céu (o material da noite não muda)
export function materialDasFachadas(nivel = 0, noite = 1, quente = false) { // quente: reflexo do céu mais neutro no vidro (Meia de São Paulo)
  const n = nivel === 0 ? 256 : 128, { D, vidros, camadas } = desenhar(n, !noite), t = new THREE.DataArrayTexture(D, n, n, camadas);
  t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = nivel === 0 ? 8 : 4; t.needsUpdate = true;
  const m = new THREE.MeshStandardMaterial({ roughness: 0.92, metalness: 0 }), F = (v) => v.toFixed(4);
  m.onBeforeCompile = (sh) => {
    sh.uniforms.uFach = { value: t };
    sh.vertexShader = 'attribute vec4 aCor; attribute vec3 aVao; attribute vec4 aTipo; varying vec3 vVao; varying vec3 vOlho; varying vec3 vCorP; flat varying vec4 vTipo;\n' + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
      vVao = aVao; vTipo = aTipo; vCorP = aCor.rgb; { vec3 o = cameraPosition - (modelMatrix * vec4(position, 1.0)).xyz; vOlho = vec3(o.x * normal.z - o.z * normal.x, o.y, dot(o, normal)); }`);
    sh.fragmentShader = `precision highp sampler2DArray; uniform sampler2DArray uFach; varying vec3 vVao; varying vec3 vOlho; varying vec3 vCorP; flat varying vec4 vTipo;
      const float VIDROS[${camadas}] = float[${camadas}](${vidros.map(F).join(', ')});
      float sorte(ivec2 c, int s) { uint h = uint(c.x + 512) * 73856093u ^ uint(c.y + 64) * 19349663u ^ uint(s) * 83492791u; h ^= h >> 13; h *= 1540483477u; h ^= h >> 15; return float(h & 65535u) / 65535.0; }\n` + sh.fragmentShader
      .replace('#include <map_fragment>', `
        ivec2 celF = ivec2(floor(vVao.xy)); int semF = int(vTipo.y + 0.5), camF = int(vTipo.x + 0.5), qtdF = int(vTipo.w + 0.5); float srF = sorte(celF, semF), sr2 = sorte(celF.yx + 37, semF);
        if (qtdF > 1) camF += camF == ${C.janela} ? (sr2 < 0.3 ? 1 : 0) : (celF.x * 5 + semF) % qtdF;
        vec4 txF = texture(uFach, vec3(vVao.xy, float(camF))); vec2 pxF = fwidth(vVao.xy) * ${F(n)}; float longeF = smoothstep(3.6, 5.6, log2(max(max(pxF.x, pxF.y), 0.001)));
        float vidF = mix(smoothstep(0.75, 0.97, txF.a), VIDROS[camF], longeF), fixF = clamp(smoothstep(0.2, 0.45, txF.a) - vidF, 0.0, 1.0);
        vec3 paF = txF.rgb * vCorP; diffuseColor.rgb = mix(mix(paF, txF.rgb, fixF), txF.rgb, vidF);`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = mix(roughness, 0.16, vidF);')
      .replace('#include <emissivemap_fragment>', `{
        float quota = vTipo.z / 255.0, miudo = smoothstep(4.6, 6.6, log2(max(max(pxF.x, pxF.y), 0.001))), on = mix(step(srF, quota), quota, miudo); vec3 luzF = vec3(0.0);
        if (camF == ${C.luz}) luzF = vCorP * 3.0;
        else if (camF >= ${C.lojas}) luzF = txF.rgb * vidF * on * 1.15;
        else if (vidF > 0.01) { // cômodo atrás do vidro: anda conforme o olhar (profundidade falsa de 1,6 m)
          vec2 de = clamp(-vOlho.xy / max(0.35, vOlho.z) * vec2(0.42, 0.42), -0.8, 0.8), lc = fract(vVao.xy) + de; vec2 qd = vec2(floor(sr2 * 1.999), floor(srF * 97.0 - 2.0 * floor(srF * 48.5)));
          vec3 com = textureGrad(uFach, vec3((clamp(lc, 0.02, 0.98) + qd) * 0.5, ${F(C.comodos)}), dFdx(vVao.xy) * 0.5, dFdy(vVao.xy) * 0.5).rgb; float tom = fract(sr2 * 17.0);
          vec3 lamp = tom < 0.62 ? vec3(1.0, 0.68, 0.36) : tom < 0.9 ? vec3(1.0, 0.86, 0.66) : vec3(0.62, 0.78, 1.0); luzF = com * lamp * vidF * on * (0.55 + 0.6 * fract(sr2 * 53.0)); }
        // claridade da rua subindo pela parede (postes e vitrines): sem isso, à noite, todo reboco fica azul
        luzF += diffuseColor.rgb * (1.0 - 0.6 * vidF) * vec3(1.0, 0.74, 0.46) * (0.34 * exp(-max(vVao.z, 0.0) / 6.5) + 0.075);
        totalEmissiveRadiance += luzF; }`)
      .replace('#include <lights_fragment_end>', '#include <lights_fragment_end>\nreflectedLight.directSpecular *= 1.0 - 0.9 * vidF;');
  };
  if (!noite) { const cheia = m.onBeforeCompile; m.onBeforeCompile = (sh) => { cheia(sh); sh.fragmentShader = deDia(sh.fragmentShader); if (quente) sh.fragmentShader = sh.fragmentShader.replace('vec3(0.36, 0.52, 0.66), vec3(0.62, 0.8, 0.97)', 'vec3(0.4, 0.42, 0.42), vec3(0.66, 0.74, 0.78)').replace('clamp(ceuF, 0.0, 0.75)', 'clamp(ceuF * 0.7, 0.0, 0.5)'); }; }
  m.customProgramCacheKey = () => (noite ? 'fachadas-' : quente ? 'fachadas-quente-' : 'fachadas-dia-') + n; m.userData.bytes = n * n * 4 * camadas * 4 / 3; m.userData.descartar = () => { t.dispose(); m.dispose(); };
  return m;
}
