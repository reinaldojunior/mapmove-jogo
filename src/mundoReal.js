// Mundo real da Corrida Rústica (fase 1): o cenário da prévia /rustica-nova/ dentro da corrida do jogo.
//  - relevo: Copernicus DEM 30 m (modelo de superfície: na mata mede a copa; o chão fica uns 9 m abaixo)
//  - cor do chão: Sentinel-2 (10 m); o que nasce em cada lugar: ESA WorldCover (mata, pasto, roça, água)
// Os dados estão no sistema da prévia (Mercator transversa centrada na área). O jogo projeta o percurso do jeito dele;
// um ajuste afim (mínimos quadrados nos pontos do percurso, que são os mesmos) leva as coordenadas do jogo às dos dados.
// A estrada do jogo continua a mesma (largura, textura, jogabilidade); aqui só o chão em volta, a mata, o capim, a cana,
// os açudes e as casas. A altura do percurso (pista.y) passa a ser a do leito da estrada no relevo real; a inclinação
// que pesa na corrida (pista.inc) continua vindo do GPS.
import { chaoSemPredios } from './cidade/relevo.js';
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import * as TX from '../teste-grafico/texturas.js';
import * as TF from '../rustica-nova/texturas.js';
import { aoNaBase, matMancha, texFoto, MEDIA_FOTO } from './gfx2.js';

const sstep = (x, a, b) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

// qualidade do jogo (0 alta, 1 média, 2 baixa) → parâmetros do cenário
const NIVEIS = [
  { passo: 2.5, passoLonge: 12.5, raio: 420, perto: 140, grama: 25, cana: 5000, dens: 0.7, folhas: 20, longe: 2, tamEstr: 1024 },
  { passo: 4, passoLonge: 20, raio: 300, perto: 110, grama: 10, cana: 4500, dens: 0.4, folhas: 14, longe: 2, tamEstr: 512 },
  { passo: 5, passoLonge: 25, raio: 240, perto: 90, grama: 6, cana: 3000, dens: 0.3, folhas: 12, longe: 3, tamEstr: 512 }
];

// ─── dados (baixados uma vez e guardados) ───
const cache = new Map();
const imagem = (url) => new Promise((ok, erro) => { const i = new Image(); i.onload = () => ok(i); i.onerror = erro; i.src = url; });
const pixels = (img) => { const c = document.createElement('canvas'); c.width = img.width; c.height = img.height; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(img, 0, 0); return g.getImageData(0, 0, img.width, img.height).data; };
const baixar = (url) => fetch(url).then((r) => { if (!r.ok) throw new Error(`${url}: ${r.status}`); return r; });
export function carregarDadosMundo(base) {
  if (!cache.has(base)) {
    cache.set(base, Promise.all([
      baixar(base + 'dados.json').then((r) => r.json()), baixar(base + 'relevo.bin').then((r) => r.arrayBuffer()),
      imagem(base + 'satelite.jpg'), imagem(base + 'cobertura.png')
    ]).then(async ([D, bufRelevo, imgSat, imgCob]) => {
      const CW = D.imagem.w, CH = D.imagem.h, COBp = pixels(imgCob), COB = new Uint8Array(CW * CH);
      for (let i = 0; i < COB.length; i++) COB[i] = COBp[i * 4];
      // casas.png (cidade): R = telhado (1 telha, 2 claro), G = direção da rua mais perto, B = distância até ela (m)
      const CASAS = D.casas ? pixels(await imagem(base + 'casas.png')) : null;
      return { D, REL: new Int16Array(bufRelevo), imgSat, SAT: pixels(imgSat), COB, CASAS };
    }).catch((e) => { cache.delete(base); throw e; }));
  }
  return cache.get(base);
}
// já carregado (para a montagem síncrona do percurso)
export function dadosProntos(base) { return cache.get(base)?.pronto || null; }
// internet ruim: tenta 3 vezes antes de desistir (sem os dados, a prova sai no cenário antigo)
export async function prepararDadosMundo(base, tentativas = 3) {
  for (let t = 1; ; t++) {
    try { const d = await carregarDadosMundo(base); cache.get(base).pronto = d; return d; }
    catch (e) { if (t >= tentativas) throw e; await new Promise((ok) => setTimeout(ok, 1500 * t)); }
  }
}

// ajuste afim por mínimos quadrados: [X, Z] = [a x + b z + c, d x + e z + f]
function ajusteAfim(de, para) {
  const n = de.length, M = [[0, 0, 0], [0, 0, 0], [0, 0, 0]], vx = [0, 0, 0], vz = [0, 0, 0];
  for (let i = 0; i < n; i++) {
    const r = [de[i][0], de[i][1], 1];
    for (let a = 0; a < 3; a++) { for (let b = 0; b < 3; b++) M[a][b] += r[a] * r[b]; vx[a] += r[a] * para[i][0]; vz[a] += r[a] * para[i][1]; }
  }
  const resolver = (A, v) => { // Cramer 3×3
    const det = (m) => m[0][0] * (m[1][1] * m[2][2] - m[1][2] * m[2][1]) - m[0][1] * (m[1][0] * m[2][2] - m[1][2] * m[2][0]) + m[0][2] * (m[1][0] * m[2][1] - m[1][1] * m[2][0]);
    const D = det(A); return [0, 1, 2].map((k) => det(A.map((l, i) => l.map((x, j) => (j === k ? v[i] : x)))) / D);
  };
  const [a, b, c] = resolver(M, vx), [d, e, f] = resolver(M, vz);
  const det = a * e - b * d;
  return {
    para: (x, z) => [a * x + b * z + c, d * x + e * z + f],
    de: (X, Z) => { const u = X - c, w = Z - f; return [(e * u - b * w) / det, (-d * u + a * w) / det]; },
    lin1: new THREE.Vector3(a, b, c), lin2: new THREE.Vector3(d, e, f)
  };
}

// cidade: a rua do jogo (asfalto, calçada, travessas, prédios) fica; o chão é plano até 38 m do eixo (onde ficam
// calçada, travessa e avenida) e emenda no relevo até 90 m; sem estrada de terra, sem capim na beira e sem as casas
// dos dados (os prédios são os do jogo). bloqueado(x, z): onde não nasce árvore (prédio do mapa, por exemplo);
// semCasa(x, z): onde não entra casinha (área já reconstruída pela camada urbana, só com ?urbano=1)
export function criarMundo({ gfx2 = false, scene, dados, pista, percurso, rotulo, nivel = 0, semArvore = () => [], cidade = false, bloqueado = null, semCasa = null, lagos = null, vaos = [], beiraDagua = false, rioEmDesnivel = false, rioNoPercurso = false, leitoDoPercurso = false, corDaAgua = 0x3d5f52, curvasFechadas = false, buscaLarga = false, soNasQuinas = false, semPredios = false, noite = false, passadasNivel = 1, retasLisas = null, matas = null, encostasSuaves = false, circuito = false }) {
  const { D, imgSat, SAT, COB, CASAS } = dados; let { REL } = dados;
  let Q = NIVEIS[Math.max(0, Math.min(2, nivel))];
  const A = D.area, LX = A.x1 - A.x0, LZ = A.z1 - A.z0;
  const RW = D.relevo.w, RH = D.relevo.h, RP = D.relevo.passo, CW = D.imagem.w, CHh = D.imagem.h;
  const grupo = new THREE.Group(); grupo.name = 'mundoReal'; scene.add(grupo);

  // ─── jogo → dados ───
  const validos = percurso.filter((p) => Array.isArray(p) && p.length >= 2);
  let ref = D.percursos[rotulo];
  if (!ref || ref.length !== validos.length) ref = Object.values(D.percursos).find((v) => v.length === validos.length);
  if (!ref) throw new Error('percurso do jogo não bate com o dos dados do mundo');
  // (o jogo encosta a chegada no traçado da largada, chegadaNaLargada: esses pontos mudaram e saem da segunda conta)
  const de = validos.map(([la, lo]) => { const q = pista.paraLocal(la, lo); return [q.x, q.z]; }), para = ref.map((p) => [p[0], p[1]]);
  const residuos = (T) => de.map((p, i) => { const [X, Z] = T.para(...p); return Math.hypot(X - para[i][0], Z - para[i][1]); });
  let T = ajusteAfim(de, para);
  const r0 = residuos(T), med = [...r0].sort((a, b) => a - b)[r0.length >> 1];
  let bons = r0.map((r, i) => i).filter((i) => r0[i] < Math.max(1.5, 3 * med));
  if (bons.length >= 10 && bons.length < de.length) T = ajusteAfim(bons.map((i) => de[i]), bons.map((i) => para[i]));
  else bons = r0.map((r, i) => i);
  const r1 = residuos(T), erroMax = Math.max(...bons.map((i) => r1[i]));

  // ─── grades de dados (em coordenadas dos dados) ───
  const bil = (grade, w, h, passo, X, Z, esc = 1) => {
    let j = (X - A.x0) / passo - 0.5, i = (Z - A.z0) / passo - 0.5;
    j = Math.min(w - 1.001, Math.max(0, j)); i = Math.min(h - 1.001, Math.max(0, i));
    const j0 = j | 0, i0 = i | 0, fj = j - j0, fi = i - i0, k = i0 * w + j0;
    return ((grade[k] * (1 - fj) + grade[k + 1] * fj) * (1 - fi) + (grade[k + w] * (1 - fj) + grade[k + w + 1] * fj) * fi) * esc;
  };
  const celD = (X, Z) => Math.min(CHh - 1, Math.max(0, Math.floor((Z - A.z0) / 10))) * CW + Math.min(CW - 1, Math.max(0, Math.floor((X - A.x0) / 10)));
  const ARV = new Float32Array(RW * RH), AG = new Float32Array(CW * CHh);
  for (let i = 0; i < RH; i++) for (let j = 0; j < RW; j++) {
    let n = 0, t = 0;
    for (let a = -3; a <= 3; a++) for (let b = -3; b <= 3; b++) {
      const ii = i * 2 + 1 + a, jj = j * 2 + 1 + b; if (ii < 0 || jj < 0 || ii >= CHh || jj >= CW) continue;
      n++; if (COB[ii * CW + jj] === 10) t++;
    }
    ARV[i * RW + j] = n ? t / n : 0;
  }
  for (let i = 1; i < CHh - 1; i++) for (let j = 1; j < CW - 1; j++) {
    let t = 0; for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) if (COB[(i + a) * CW + j + b] === 80) t++;
    AG[i * CW + j] = t / 9;
  }
  // lagos do mapa (reconstrução urbana, ?urbano=1): o chão afunda dentro deles como nos açudes do satélite
  // (lagos = polígonos no plano dos dados; 1,5 = 3,6 m abaixo do terreno, para o relevo não furar o espelho d'água)
  for (const pol of lagos || []) {
    let x0 = Infinity, x1 = -Infinity, z0 = Infinity, z1 = -Infinity;
    for (const [X, Z] of pol) { x0 = Math.min(x0, X); x1 = Math.max(x1, X); z0 = Math.min(z0, Z); z1 = Math.max(z1, Z); }
    for (let i = Math.max(1, Math.floor((z0 - A.z0) / 10)); i <= Math.min(CHh - 2, Math.ceil((z1 - A.z0) / 10)); i++) {
      for (let j = Math.max(1, Math.floor((x0 - A.x0) / 10)); j <= Math.min(CW - 2, Math.ceil((x1 - A.x0) / 10)); j++) {
        const X = A.x0 + j * 10 + 5, Z = A.z0 + i * 10 + 5; let dentro = false;
        for (let a = 0, b = pol.length - 1; a < pol.length; b = a++) { const [xa, za] = pol[a], [xb, zb] = pol[b]; if ((za > Z) !== (zb > Z) && X < (xb - xa) * (Z - za) / (zb - za) + xa) dentro = !dentro; }
        if (dentro) AG[i * CW + j] = Math.max(AG[i * CW + j], 1.5);
      }
    }
  }
  // cidade nova: relevo sem os topos dos prédios (src/cidade/relevo.js); guardado, porque cada largada monta o mundo de novo
  if (semPredios) {
    if (!dados.relSemPredios) {
      const chao0 = new Float32Array(RW * RH); for (let k = 0; k < chao0.length; k++) chao0[k] = REL[k] * 0.1 - 9 * ARV[k];
      dados.relSemPredios = chaoSemPredios({ chao: chao0, w: RW, h: RH, passo: RP, x0: A.x0, z0: A.z0, percurso: ref }).map((v, k) => (v + 9 * ARV[k]) * 10);
    }
    REL = dados.relSemPredios;
  }
  // as mesmas funções em coordenadas do jogo
  const dsm = (x, z) => { const [X, Z] = T.para(x, z); return bil(REL, RW, RH, RP, X, Z, 0.1); };
  const arv = (x, z) => { const [X, Z] = T.para(x, z); return bil(ARV, RW, RH, RP, X, Z); };
  const agua = (x, z) => { const [X, Z] = T.para(x, z); return bil(AG, CW, CHh, 10, X, Z); };
  const cob = (x, z) => { const [X, Z] = T.para(x, z); return COB[celD(X, Z)]; };
  const sat = (x, z) => { const [X, Z] = T.para(x, z), k = celD(X, Z) * 4; return [SAT[k], SAT[k + 1], SAT[k + 2]]; };
  const chao = (x, z) => dsm(x, z) - 9 * arv(x, z); // chão = superfície menos a copa

  // ─── açudes (WorldCover): cada mancha de água (≥ 6 células de 10 m) e o nível dela (mediana do relevo − 0,9 m) ───
  const acudes = [];
  {
    const visto = new Uint8Array(CW * CHh);
    for (let k0 = 0; k0 < COB.length; k0++) {
      if (COB[k0] !== 80 || visto[k0]) continue;
      const fila = [k0], cels = []; visto[k0] = 1;
      while (fila.length) { const k = fila.pop(); cels.push(k); for (const v of [k - 1, k + 1, k - CW, k + CW]) if (v >= 0 && v < COB.length && !visto[v] && COB[v] === 80) { visto[v] = 1; fila.push(v); } }
      if (cels.length < 6) continue;
      let i0 = 1e9, i1 = -1, j0 = 1e9, j1 = -1; const hs = [];
      for (const k of cels) { const i = Math.floor(k / CW), j = k % CW; i0 = Math.min(i0, i); i1 = Math.max(i1, i); j0 = Math.min(j0, j); j1 = Math.max(j1, j); hs.push(bil(REL, RW, RH, RP, A.x0 + j * 10 + 5, A.z0 + i * 10 + 5, 0.1)); }
      hs.sort((a, b) => a - b);
      acudes.push({ cels, i0, i1, j0, j1, nivel: hs[Math.floor(hs.length / 2)] - 0.9 });
    }
  }

  // ─── traçado: as amostras do percurso do jogo (5 m) ───
  const N = pista.x.length, PX = Float32Array.from(pista.x), PZ = Float32Array.from(pista.z);
  const PS = N > 1 ? pista.s[1] - pista.s[0] : 5;
  const FX = new Float32Array(N), FZ = new Float32Array(N), RA = new Float32Array(N);
  for (let i = 0; i < N; i++) {
    const a = Math.max(0, i - 1), b = Math.min(N - 1, i + 1), dx = PX[b] - PX[a], dz = PZ[b] - PZ[a], l = Math.hypot(dx, dz) || 1;
    FX[i] = dx / l; FZ[i] = dz / l;
  }
  { // leito da estrada: o chão alisado ao longo do caminho (±50 m, desvio de 20 m)
    // leitoDoPercurso (Maratona de Piracicaba): a altitude do próprio percurso, já corrigida (altitude-portal.py com AGUA=1 RAMPA=6 PASSAGENS=1). O
    // relevo cru punha as duas pontes no nível do rio e um morro de 15 m no caminho plano do parque, que passa no pé da encosta
    const bruto = new Float32Array(N); for (let i = 0; i < N; i++) bruto[i] = leitoDoPercurso ? pista.e[i] : chao(PX[i], PZ[i]);
    const sig = (leitoDoPercurso ? 8 : 20) / PS, J = Math.ceil(2.5 * sig), pesos = []; for (let k = -J; k <= J; k++) pesos.push(Math.exp(-(k * k) / (2 * sig * sig)));
    for (let i = 0; i < N; i++) { let s = 0, w = 0; for (let k = -J; k <= J; k++) { const q = Math.min(N - 1, Math.max(0, i + k)); s += bruto[q] * pesos[k + J]; w += pesos[k + J]; } RA[i] = s / w; }
  }
  // retas lisas ({ volta, trechos: [[a, b], ...] }, s na volta; o trecho pode passar pela largada): o leito vira uma rampa
  // reta entre as pontas. Interlagos: o relevo de 30 m enxerga os prédios e as arquibancadas da reta dos boxes e o leito
  // afundava 5 m perto da Arquibancada 1 e subia de novo; prédios, arquibancadas e muros, que seguem a pista, ondulavam
  if (retasLisas?.trechos?.length) {
    const V = retasLisas.volta, md = (v) => ((v % V) + V) % V, perto = (sv) => { let bi = 0; for (let i = 0; i < N; i++) if (Math.abs(pista.s[i] - sv) < Math.abs(pista.s[bi] - sv)) bi = i; return RA[bi]; };
    for (const [a, b] of retasLisas.trechos) {
      const L = md(b - a), ya = perto(a), yb = perto(b);
      for (let i = 0; i < N; i++) { const u = md(pista.s[i] - a); if (u <= L) RA[i] = ya + (yb - ya) * (u / L); }
    }
  }
  // caminho na beira d'água: nunca abaixo do nível do açude a até 40 m (o relevo de 30 m, menos a copa, afundava o
  // caminho que cruza a ponta da represa: no Mirim, km 4,3, 2,4 m debaixo d'água). Sobe até 0,6 m acima do nível, com
  // rampa de 40 m de cada lado. Só o desenho: a inclinação da corrida vem do GPS (pista.inc). Por prova (beiraDagua):
  // na Meia (já aprovada) subiria até 1,6 m em 23 pontos da 10K e da 21K; fica para quando ela passar por aqui de novo
  // rioNoPercurso (Piracicaba 21K, 30K e 42K): a altitude da prova já fica acima do rio, ponto a ponto (altitude-portal.py, AGUA=1). O rio tem um salto
  // no meio: o nível dele inteiro (a mediana) levantava a avenida perto da ponte em até 8,7 m, e duas manchas de 6 e 9 células, em até 4 m
  if (beiraDagua && !rioNoPercurso && acudes.length) {
    const NV = new Float32Array(CW * CHh).fill(-1e9);
    for (const a of acudes) for (const k of a.cels) NV[k] = a.nivel;
    const falta = new Float32Array(N);
    for (let i = 0; i < N; i++) {
      const [X, Z] = T.para(PX[i], PZ[i]), ci = Math.floor((Z - A.z0) / 10), cj = Math.floor((X - A.x0) / 10);
      let m = -1e9;
      for (let a = -4; a <= 4; a++) for (let b = -4; b <= 4; b++) {
        const r = ci + a, c = cj + b; if (a * a + b * b > 16 || r < 0 || c < 0 || r >= CHh || c >= CW) continue;
        m = Math.max(m, NV[r * CW + c]);
      }
      falta[i] = Math.max(0, m + 0.6 - RA[i]);
    }
    const J = Math.ceil(40 / PS), sobe = new Float32Array(N);
    for (let i = 0; i < N; i++) { let m = 0; for (let k = -J; k <= J; k++) { const q = i + k; if (q >= 0 && q < N) m = Math.max(m, falta[q] * (1 - Math.abs(k) / (J + 1))); } sobe[i] = m; }
    for (let i = 0; i < N; i++) RA[i] += sobe[i];
  }
  // passagens repetidas (coladas na primeira, pista.dup): mesma altura da passagem de baixo, sem degrau
  // circuito (Interlagos): a pista é desenhada uma vez só; a 2ª e a 3ª volta não entram na busca (o chão fica o mesmo do 4K) e a altura delas
  // sai da 1ª, interpolada no fim (copiar a amostra mais perto, até 2,5 m adiante numa descida de 12%, punha o corredor 24 cm acima ou
  // abaixo do asfalto e o chão até 16 cm por cima da faixa verde)
  const CEL = 25, hash = new Map(), chave = (a, b) => (a + 4000) * 16384 + (b + 4000);
  for (let i = 0; i < N; i++) { if (circuito && pista.dup?.[i]) continue; const k = chave(Math.floor(PX[i] / CEL), Math.floor(PZ[i] / CEL)); if (!hash.has(k)) hash.set(k, []); hash.get(k).push(i); }
  if (pista.dup && !circuito) for (let i = 0; i < N; i++) if (pista.dup[i]) {
    let m = Infinity, bi = -1;
    for (const j of hash.get(chave(Math.floor(PX[i] / CEL), Math.floor(PZ[i] / CEL))) || []) {
      if (pista.dup[j] || Math.abs(j - i) < 20) continue;
      const d = (PX[j] - PX[i]) ** 2 + (PZ[j] - PZ[i]) ** 2; if (d < m) { m = d; bi = j; }
    }
    if (bi >= 0 && m < 4) RA[i] = RA[bi];
  }
  // ida e volta lado a lado (outra passagem a até ~16 m, os desenhos se encostam) ficam no mesmo nível, a média
  // das duas; o acerto some até 30 m de distância e é alisado ao longo do caminho (sem quina na entrada e na saída).
  // O relevo de 30 m dava até 2 m de diferença entre as duas e o chão da mais alta cobria a beira da outra (10K, 2,5 a
  // 2,85 km). Só o desenho: a inclinação da corrida vem do GPS (pista.inc)
  // Com várias passagens no mesmo trecho (21K: a mesma avenida 4 vezes, 2 em cada faixa), a média é de todas, cada
  // uma pelo seu ponto mais perto: olhar só a mais perto juntava as duas voltas da mesma faixa e deixava a outra faixa
  // 0,7 m acima
  // Na terra também (Rústica: a volta da largada e da chegada a 5–17 m da ida, até 1,8 m de degrau no chão entre as duas)
  // passadasNivel (Vikings, Sorocaba): a média repetida; no kartódromo os trechos se encostam em cadeia (A ao lado de B,
  // B ao lado de C) e uma passada só deixava até 0,9 m de degrau entre dois vizinhos
  for (let passada = 0; passada < passadasNivel; passada++) {
    const RA0 = RA.slice(), acerto = new Float32Array(N);
    for (let i = 0; i < N; i++) {
      const a = Math.floor(PX[i] / CEL), b = Math.floor(PZ[i] / CEL), perto30 = [];
      for (let da = -2; da <= 2; da++) for (let db = -2; db <= 2; db++) {
        for (const j of hash.get(chave(a + da, b + db)) || []) {
          if (Math.abs(pista.s[j] - pista.s[i]) <= 40) continue;
          const d = Math.sqrt((PX[j] - PX[i]) ** 2 + (PZ[j] - PZ[i]) ** 2); if (d < 30) perto30.push([pista.s[j], d, j]);
        }
      }
      if (!perto30.length) continue;
      perto30.sort((p, q) => p[0] - q[0]);
      let soma = RA0[i], peso = 1;
      for (let k = 0; k < perto30.length;) { // uma passagem = amostras seguidas (sem salto de mais de 40 m em s)
        let m = k; for (k++; k < perto30.length && perto30[k][0] - perto30[k - 1][0] <= 40; k++) if (perto30[k][1] < perto30[m][1]) m = k;
        const w = 1 - sstep(perto30[m][1], 16, 30); soma += w * RA0[perto30[m][2]]; peso += w;
      }
      acerto[i] = soma / peso - RA0[i];
    }
    const P = [1, 4, 6, 4, 1];
    for (let i = 0; i < N; i++) { let s = 0; for (let k = -2; k <= 2; k++) s += acerto[Math.min(N - 1, Math.max(0, i + k))] * P[k + 2]; RA[i] = RA0[i] + s / 16; }
  }
  const Y0 = RA[0]; // a largada fica na altura 0 do jogo

  // amostras do caminho em volta da célula de 25 m: as 9 vizinhas. No circuito, até 100 m (memória por célula): alturaAbs mistura o chão com o
  // leito até 90 m, e com 25 a 50 m de alcance a outra parte da pista sumia da conta no meio da encosta (paredão de 10 a 19 m, 2,4 km)
  // buscaLarga: o mesmo nas provas de rua novas (Ribeirão: degrau de até 3 m a 25-50 m da pista, conforme a célula). Nas publicadas fica como está
  const viz = new Map(), emVolta = (a, b) => {
    const k = chave(a, b); let l = viz.get(k); if (l) return l;
    l = []; const r = circuito || buscaLarga ? 4 : 1; for (let da = -r; da <= r; da++) for (let db = -r; db <= r; db++) { const h = hash.get(chave(a + da, b + db)); if (h) for (const i of h) l.push(i); }
    viz.set(k, l); return l;
  };
  // ponto do caminho mais perto: d = distância ao eixo, ra = altura do leito ali (interpolada ao longo)
  const perto = (x, z) => {
    const a = Math.floor(x / CEL), b = Math.floor(z / CEL); let m = Infinity, bi = -1;
    for (const i of emVolta(a, b)) { const dx = x - PX[i], dz = z - PZ[i], d = dx * dx + dz * dz; if (d < m) { m = d; bi = i; } }
    if (bi < 0) return { d: 99, i: -1, ra: 0 };
    const dx = x - PX[bi], dz = z - PZ[bi], ao = dx * FX[bi] + dz * FZ[bi], lat = -dx * FZ[bi] + dz * FX[bi];
    const t = ao / PS, j = Math.min(N - 1, Math.max(0, bi + Math.sign(t))), ra = RA[bi] + (RA[j] - RA[bi]) * Math.min(1, Math.abs(t));
    // s e lat: metro da prova e afastamento (+ = direita) aproximados pela amostra mais perto (camada urbana)
    return { d: Math.abs(ao) <= PS * 0.75 ? Math.abs(lat) : Math.sqrt(m), i: bi, ra, s: pista.s[bi] + ao, lat, x: PX[bi], z: PZ[bi] };
  };
  if (circuito && pista.dup) for (let i = 0; i < N; i++) if (pista.dup[i]) { const p = perto(PX[i], PZ[i]); if (p.i >= 0 && p.d < 4) RA[i] = p.ra; }
  // outra passagem da prova perto de (x, z): o ponto do caminho mais perto a mais de 40 m (no percurso) do mais perto de
  // todos (ida e volta lado a lado, retorno). Mesmo formato de perto (d, ra, s, x e z do ponto do eixo); null se não houver. Só lê
  // aoLado: pula a passagem que corre em cima da mais perto (21K: segunda volta sobre a primeira), a menos de 6 m da linha
  // do eixo dela; fica a de verdade ao lado (a outra pista da avenida)
  const outraPassagem = (x, z, aoLado = false) => {
    const p = perto(x, z); if (p.i < 0) return null;
    const a = Math.floor(x / CEL), b = Math.floor(z / CEL), s0 = pista.s[p.i]; let m = Infinity, bi = -1;
    for (const i of emVolta(a, b)) {
      if (Math.abs(pista.s[i] - s0) <= 40) continue;
      if (aoLado && Math.abs(-(PX[i] - PX[p.i]) * FZ[p.i] + (PZ[i] - PZ[p.i]) * FX[p.i]) < 6) continue; // (de lado: mesma linha)
      const dx = x - PX[i], dz = z - PZ[i], d = dx * dx + dz * dz; if (d < m) { m = d; bi = i; }
    }
    if (bi < 0) return null;
    const dx = x - PX[bi], dz = z - PZ[bi], ao = dx * FX[bi] + dz * FZ[bi], lat = -dx * FZ[bi] + dz * FX[bi];
    const t = ao / PS, j = Math.min(N - 1, Math.max(0, bi + Math.sign(t))), ra = RA[bi] + (RA[j] - RA[bi]) * Math.min(1, Math.abs(t));
    return { d: Math.abs(ao) <= PS * 0.75 ? Math.abs(lat) : Math.sqrt(m), i: bi, ra, s: pista.s[bi] + ao, lat, x: PX[bi], z: PZ[bi] };
  };
  // córrego da ponte (definido depois, com a fazenda): canal de ~5 m que passa debaixo dela
  let ponte = null;
  const canal = (x, z) => {
    if (!ponte) return 0;
    const dx = x - ponte.x, dz = z - ponte.z, ao = dx * ponte.fx + dz * ponte.fz, lat = -dx * ponte.fz + dz * ponte.fx;
    if (Math.abs(ao) > 3.5 || lat < -36 || lat > 56) return 0;
    return 1.1 * (1 - sstep(Math.abs(ao), 1.4, 3.5)) * (1 - sstep(Math.abs(lat - 10), 38, 46));
  };
  // altura do chão (absoluta): a estrada (abaulada, valeta dos lados) emenda no relevo em ~20 m
  const MEIA = 4.2;
  // vão de ponte ([s0, s1] do percurso, ponte do parque): ali o chão não é nivelado na altura do caminho; fica o relevo
  // real (com a água que passa embaixo), pelo menos 2 m abaixo do tabuleiro perto dele; nas pontas (12 m) volta ao aterro
  const noVao = (s) => { let v = 0; for (const [a, b] of vaos) v = Math.max(v, sstep(s, a, a + 12) * (1 - sstep(s, b - 12, b))); return v; };
  // soNasQuinas (cidade nova): numa ladeira reta esse rebaixo deixava o chão até 1,3 m abaixo da beira da prova nas bocas de rua; só
  // vale onde o caminho vira de verdade (0 até 6° em 30 m, 1 a partir de 25°)
  let quina = null;
  if (curvasFechadas && soNasQuinas) {
    const vira = new Float32Array(N); for (let i = 0; i < N; i++) { const a = Math.max(0, i - 3), b = Math.min(N - 1, i + 3); vira[i] = Math.acos(Math.max(-1, Math.min(1, FX[a] * FX[b] + FZ[a] * FZ[b]))); }
    quina = vira.map((_, i) => { let m = 0; for (let q = Math.max(0, i - 3); q <= Math.min(N - 1, i + 3); q++) m = Math.max(m, vira[q]); return sstep(m, 0.1, 0.44); });
  }
  // ruas = true: a altura para o perfil das ruas do mapa (alturaDasRuas), sem o buraco do vão da ponte nem o do rio
  const alturaAbs = (x, z, comCanal = true, ruas = false) => {
    const c = chao(x, z) - (ruas ? 0 : 2.4 * agua(x, z)), { d, i, ra, s } = perto(x, z), k = comCanal ? canal(x, z) : 0;
    if (i < 0) return c - k;
    if (cidade) {
      // beira d'água (beiraDagua): onde o chão é açude ou lago, o nivelamento em volta do caminho encolhe de 38 m para
      // 9 m (a beira da prova), e a água aparece dos dois lados em vez de ficar debaixo do chão nivelado
      const ka = beiraDagua && !ruas ? Math.min(1, agua(x, z) / 0.6) : 0;
      // curva fechada em ladeira (curvasFechadas): na beira de dentro o ponto mais perto do caminho é outro, mais alto, e o
      // chão passava a calçada (Mirim, 3,07 e 3,38 km: 40° em 10 m a 7%, 7 cm). Perto do caminho, o chão fica na altura
      // do ponto mais baixo a ±15 m (até 9 m do eixo; some até 14 m)
      let rb = ra;
      if (curvasFechadas && d < 14) { let mn = ra; for (let q = Math.max(0, i - 3); q <= Math.min(N - 1, i + 3); q++) mn = Math.min(mn, RA[q]); rb = ra - (ra - mn) * (1 - sstep(d, 9, 14)) * (quina ? quina[i] : 1); }
      let h = rb + (c - rb) * sstep(d, 38 - 29 * ka, 90 - 72 * ka) - k;
      // encostas suaves (Interlagos): entre dois trechos da prova em alturas diferentes, cada lado ficava na altura do seu
      // até o meio e virava um degrau de 16 m (2,4 km, entre o Pinheirinho e o Bico de Pato). Agora o chão vai de uma beira
      // à outra numa rampa só; a 14 m de cada eixo continua na altura daquele trecho
      if (encostasSuaves && d < 90) {
        const o = outraPassagem(x, z, true);
        if (o && o.d < 90 && Math.abs(o.ra - ra) > 1) { // (a mesma rua na outra volta, na mesma altura, não conta)
          const h2 = o.ra + (c - o.ra) * sstep(o.d, 38 - 29 * ka, 90 - 72 * ka) - k, q = Math.max(0, d - 14), r = Math.max(0, o.d - 14);
          h += (h2 - h) * (q / (q + r || 1));
        }
      }
      const v = vaos.length && !ruas ? noVao(s) : 0;
      return v ? h + (c + (Math.min(c, ra - 2) - c) * (1 - sstep(d, 8, 16)) - h) * v : h;
    }
    const leito = ra + 0.1 * (1 - Math.min(1, (d / MEIA) ** 2)) - 0.35 * Math.exp(-(((d - 5.6) / 0.8) ** 2));
    return leito + (c - leito) * sstep(d, MEIA + 0.6, 22) - k;
  };
  // reconstrução urbana (?urbano=1): o chão acompanha as ruas dela (definirAjuste). Sem ajuste, nada muda
  let ajuste = null;
  const altura = (x, z) => { const h = alturaBase(x, z); return ajuste ? ajuste(x, z, h) : h; };
  // plano(x, z, h): praça nivelada da cidade nova (nivelar), antes das ruas; sem ela, nada muda
  let plano = null;
  const alturaBase = (x, z) => { const h = alturaAbs(x, z) - Y0; return plano ? plano(x, z, h) : h; };
  // ponte sobre um rio de verdade (leitoDoPercurso): as ruas das cabeceiras pegavam a altura do buraco do vão numa ponta e a da prova na outra, e o
  // cruzamento virava um monte de placas em pé (Maratona de Piracicaba 10K, 5,6 km: 340 m² de asfalto a mais de 30%)
  const alturaDasRuas = leitoDoPercurso ? (x, z) => alturaAbs(x, z, true, true) - Y0 : null;
  // relevo real, sem o nivelamento em volta do caminho (rodovia ao lado da estrada de terra: segue o terreno dela)
  const alturaRelevo = (x, z) => chao(x, z) - 2.4 * agua(x, z) - canal(x, z) - Y0;
  // o chão debaixo da estrada fica 30 cm mais baixo (a estrada do jogo passa por cima sem o capim furar)
  // (cidade: mais 15 cm em toda a faixa plana, para calçada, travessa e avenida não brigarem com o chão)
  const alturaMalha = (x, z) => { const { d } = perto(x, z); return altura(x, z) - 0.3 * (1 - sstep(d, 4.5, 5.4)) - (cidade ? 0.15 * (1 - sstep(d, 38, 45)) : 0); };
  const alturasPista = Array.from(RA, (v) => v - Y0);

  // ─── chão: foto do satélite (cor) × grão de capim ou de terra ───
  const texSat = new THREE.Texture(imgSat); texSat.needsUpdate = true; texSat.colorSpace = THREE.NoColorSpace; texSat.anisotropy = 8;
  texSat.generateMipmaps = true; texSat.minFilter = THREE.LinearMipmapLinearFilter;
  // ?gfx=2: grão de foto (grama e terra do Higgsfield); a cor continua vindo do satélite
  const tCapim = gfx2 ? { cor: texFoto('grama', { cor: false }), normal: texFoto('grama', { normal: true }) } : TF.capim();
  const tTerra = gfx2 ? { cor: texFoto('terra', { cor: false }), normal: null } : TF.terra();
  for (const t of [tCapim.cor, tTerra.cor]) t.colorSpace = THREE.NoColorSpace;
  const v3 = (m) => `vec3(${m.map((v) => v.toFixed(3)).join(', ')})`;
  const MC = gfx2 ? v3(MEDIA_FOTO.grama) : '0.486', MT = gfx2 ? v3(MEDIA_FOTO.terra) : '0.541', MG = gfx2 ? MEDIA_FOTO.grama[1].toFixed(3) : '0.486';
  // pedaços de 100 m na grade do jogo, cobrindo a área dos dados
  const cantos = [[A.x0, A.z0], [A.x1, A.z0], [A.x0, A.z1], [A.x1, A.z1]].map(([X, Z]) => T.de(X, Z));
  const gx0 = Math.max(...[cantos[0][0], cantos[2][0]]) + RP, gx1 = Math.min(...[cantos[1][0], cantos[3][0]]) - RP;
  const gz0 = Math.max(...[cantos[0][1], cantos[1][1]]) + RP, gz1 = Math.min(...[cantos[2][1], cantos[3][1]]) - RP;
  const PED = 100, OX = gx0, OZ = gz0, NPX = Math.floor((gx1 - gx0) / PED), NPZ = Math.floor((gz1 - gz0) / PED);
  const mascara = new THREE.DataTexture(new Uint8Array(NPX * NPZ), NPX, NPZ, THREE.RedFormat);
  mascara.magFilter = mascara.minFilter = THREE.NearestFilter; mascara.unpackAlignment = 1; mascara.needsUpdate = true;
  const uChao = {
    uSat: { value: texSat }, uArea: { value: new THREE.Vector4(A.x0, A.z0, LX, LZ) }, uTerra: { value: tTerra.cor },
    uMasc: { value: mascara }, uMascInfo: { value: new THREE.Vector4(OX, OZ, NPX, NPZ) },
    uCentro: { value: new THREE.Vector2() }, uRaio: { value: Q.raio }, uAf1: { value: T.lin1 }, uAf2: { value: T.lin2 }
  };
  // placas de cimento de 1,5 m com junta, mancha e remendo; a junta some de longe
  const CALCADA_GLSL = `
          float cimento = smoothstep(0.35, 0.65, texture2D(uCalc, (vMundo - uCalcInfo.xy) / uCalcInfo.zw).r);
          if (cimento > 0.0) {
            vec2 pl = vMundo / 1.5, fr = abs(fract(pl) - 0.5), larg = fwidth(pl); vec2 id = floor(pl); float um = fract(sin(dot(id, vec2(12.9898, 78.233))) * 43758.5453);
            float junta = max(smoothstep(0.485 - larg.x, 0.49, fr.x), smoothstep(0.485 - larg.y, 0.49, fr.y)) * (1.0 - smoothstep(0.12, 0.5, max(larg.x, larg.y)));
            float grao2 = texture2D(uTerra, vMundo * 0.31).g / 0.54, macro2 = texture2D(uTerra, vMundo * 0.021).g / 0.54;
            vec3 cim = vec3(0.235, 0.225, 0.205) * mix(1.0, 0.86 + 0.28 * um, 1.0 - smoothstep(0.2, 0.8, larg.x)) * mix(1.0, grao2, 0.35) * mix(1.0, macro2, 0.6) * (1.0 - 0.5 * junta);
            diffuseColor.rgb = mix(diffuseColor.rgb, cim, cimento); }`;
  // piso com janela fina em volta do corredor (Meia de São Paulo, src/meiaSP.js): vermelho = cimento, verde = ladrilho, azul = pedra clara, vermelho + verde
  // = terra batida, preto = grama. Fora da janela vale a imagem grossa da calçada
  const PISO_GLSL = (tom) => CALCADA_GLSL.replace(/float cimento = .*;/, `vec2 uvPi = (vMundo - uPisoInfo.xy) / uPisoInfo.zw, bPi = min(uvPi, 1.0 - uvPi); vec3 pi = vec3(texture2D(uCalc, (vMundo - uCalcInfo.xy) / uCalcInfo.zw).r, 0.0, 0.0);
          pi = mix(pi, texture2D(uPiso, uvPi).rgb, smoothstep(0.0, 0.03, min(bPi.x, bPi.y))); float terraPi = smoothstep(0.35, 0.65, min(pi.r, pi.g)), cimento = smoothstep(0.35, 0.65, max(pi.r, max(pi.g, pi.b)));`)
    .replace('* junta);', `* mix(junta, 0.0, terraPi)) * ${tom}; cim *= mix(vec3(1.0), vec3(1.85, 1.16, 0.8), smoothstep(0.35, 0.65, pi.g) * (1.0 - terraPi)) * mix(1.0, 1.75, smoothstep(0.35, 0.65, pi.b)); cim = mix(cim, vec3(0.42, 0.2, 0.09) * grao2 * macro2, terraPi);`);
  // praça pintada no chão (src/cidade/praca.js): vermelho = asfalto, verde = concreto, azul = grama, branco = tinta
  const PRACA_GLSL = `
          vec2 uvP = (vMundo - uPracaInfo.xy) / uPracaInfo.zw; vec3 pr = uvP.x > 0.0 && uvP.y > 0.0 && uvP.x < 1.0 && uvP.y < 1.0 ? texture2D(uPraca, uvP).rgb : vec3(0.0); float tinta = min(pr.r, min(pr.g, pr.b)); pr -= tinta; float naPraca = pr.r + pr.g + pr.b + tinta;
          if (naPraca > 0.01) {
            float gA = texture2D(uTerra, vMundo * 0.9).g / 0.54, gB = texture2D(uTerra, vMundo * 0.043).g / 0.54; vec2 jp = abs(fract(vMundo / 2.0) - 0.5), lp = fwidth(vMundo / 2.0); float jt = max(smoothstep(0.485 - lp.x, 0.49, jp.x), smoothstep(0.485 - lp.y, 0.49, jp.y)) * (1.0 - smoothstep(0.12, 0.5, max(lp.x, lp.y)));
            vec3 corP = pr.r * vec3(0.075, 0.077, 0.082) * mix(1.0, gA, 0.5) * mix(1.0, gB, 0.7) + pr.g * vec3(0.27, 0.26, 0.24) * mix(1.0, gA, 0.25) * mix(1.0, gB, 0.4) * (1.0 - 0.45 * jt) + pr.b * vec3(0.05, 0.085, 0.028) * grao + tinta * vec3(0.55);
            diffuseColor.rgb = mix(diffuseColor.rgb, corP / naPraca, min(1.0, naPraca)); cimento = max(cimento * (1.0 - naPraca), pr.r + pr.g + tinta); }`;
  const DADOS_GLSL = 'vec2 paraDados(vec2 p) { return vec2(dot(uAf1, vec3(p, 1.0)), dot(uAf2, vec3(p, 1.0))); }\n';
  let corte = null; // buraco no chão (abrir): o canal de Ribeirão Preto; sem ele, o chão é o de sempre
  let calcada = null; // quintal e recuo calçados entre os prédios (só a cidade nova pede; sem ela o chão é o de sempre)
  function matChao(longe) {
    const m = new THREE.MeshStandardMaterial({ map: tCapim.cor, normalMap: longe ? null : tCapim.normal, normalScale: new THREE.Vector2(0.7, 0.7), roughness: 0.96, metalness: 0 });
    m.onBeforeCompile = (sh) => {
      Object.assign(sh.uniforms, uChao, longe ? null : corte);
      sh.vertexShader = 'varying vec2 vMundo;\n' + (longe ? 'attribute float aCopa; uniform vec2 uCentro; uniform float uRaio;\n' : '') + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
        ${longe ? 'transformed.y += aCopa * smoothstep(uRaio + 60.0, uRaio + 300.0, length(transformed.xz - uCentro));' : ''}
        vMundo = (modelMatrix * vec4(transformed, 1.0)).xz;`);
      sh.fragmentShader = (corte && !longe ? 'uniform sampler2D uCorte; uniform vec4 uCorteInfo;\n' : '') + 'uniform sampler2D uSat, uTerra, uMasc; uniform vec4 uArea, uMascInfo; uniform vec3 uAf1, uAf2; varying vec2 vMundo;\n' + DADOS_GLSL + sh.fragmentShader
        .replace('void main() {', `void main() {
          ${longe ? `{ ivec2 pc = ivec2(floor((vMundo - uMascInfo.xy) / ${PED.toFixed(1)}));
            if (pc.x >= 0 && pc.y >= 0 && pc.x < int(uMascInfo.z) && pc.y < int(uMascInfo.w) && texelFetch(uMasc, pc, 0).r > 0.5) discard; }` : corte ? 'if (texture2D(uCorte, (vMundo - uCorteInfo.xy) / uCorteInfo.zw).r < 0.5) discard;' : ''}`)
        .replace('#include <map_fragment>', `
          vec2 dm = paraDados(vMundo);
          vec2 suv = vec2((dm.x - uArea.x) / uArea.z, 1.0 - (dm.y - uArea.y) / uArea.w);
          vec3 s = texture2D(uSat, suv).rgb;
          float verm = s.r - s.g;
          float solo = smoothstep(0.03, 0.12, verm);
          float l = dot(s, vec3(0.3, 0.59, 0.11));
          float dist = length(vMundo - cameraPosition.xz);
          s = mix(vec3(l), s, 1.12) * mix(1.42, 1.22, smoothstep(300.0, 1500.0, dist)) + vec3(0.035, 0.028, 0.0);
          vec3 grao = mix(texture2D(map, vMapUv).rgb / ${MC}, texture2D(uTerra, vMapUv * 0.75).rgb / ${MT}, solo);
          grao = pow(grao, vec3(${gfx2 ? '1.6' : '1.35'}));
          float macro = texture2D(map, vMapUv * 0.083).g / ${MG};
          grao *= mix(1.0, macro, 0.35);
          grao = mix(grao, vec3(1.0), smoothstep(60.0, 420.0, dist));
          diffuseColor.rgb *= pow(max(s, 0.0), vec3(2.2)) * grao;${calcada?.tom ? `\n          diffuseColor.rgb *= ${v3(calcada.tom.grama)};` : ''}${calcada ? (calcada.tom ? PISO_GLSL(v3(calcada.tom.piso)) : CALCADA_GLSL) : ''}${calcada?.uPraca ? PRACA_GLSL : ''}`)
        .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>' + (calcada ? '\nnormal = normalize(mix(normal, nonPerturbedNormal, 0.85 * cimento));' : ''));
      if (calcada) { Object.assign(sh.uniforms, calcada); sh.fragmentShader = 'uniform sampler2D uCalc; uniform vec4 uCalcInfo;\n' + (calcada.uPiso ? 'uniform sampler2D uPiso; uniform vec4 uPisoInfo;\n' : '') + (calcada.uPraca ? 'uniform sampler2D uPraca; uniform vec4 uPracaInfo;\n' : '') + sh.fragmentShader; }
    };
    return m;
  }
  // textura: 1 canal, abaixo de 0,5 não há chão (só na malha de perto); info = [x0, z0, largura, altura] em metros do jogo
  function abrir(textura, info) {
    corte = { uCorte: { value: textura }, uCorteInfo: { value: new THREE.Vector4(...info) } }; matPerto.customProgramCacheKey = () => 'chao-aberto'; matPerto.needsUpdate = true;
  }
  // textura: 1 canal, 255 = calçado; info = [x0, z0, largura, altura] em metros do jogo
  // praca: { textura, info } da praça pintada (PRACA_GLSL), quando a prova tem uma
  // tom: { grama, piso, uniforms } multiplica a cor do chão (Meia de São Paulo: luz mais quente); uniforms: a janela fina do piso (PISO_GLSL)
  function calcar(textura, info, praca = null, tom = null) {
    calcada = { uCalc: { value: textura }, uCalcInfo: { value: new THREE.Vector4(...info) } };
    if (tom) { Object.assign(calcada, tom.uniforms); Object.defineProperty(calcada, 'tom', { value: tom }); } // tom fora da lista de uniforms
    if (praca) Object.assign(calcada, { uPraca: { value: praca.textura }, uPracaInfo: { value: new THREE.Vector4(...praca.info) } });
    [matPerto, matLonge].forEach((m, i) => { m.customProgramCacheKey = () => 'chao-calcado-' + i + (praca ? '-praca' : '') + (tom ? '-tom' : ''); m.needsUpdate = true; });
  }
  const matPerto = matChao(false), matLonge = matChao(true);
  const descartaveis = [texSat, tCapim.cor, tCapim.normal, tTerra.cor, tTerra.normal, mascara, matPerto, matLonge].filter(Boolean);

  // malha de longe: a área toda com o relevo de superfície (a mata vira volume)
  let longe = null, faixaLonge = null; // { g, base } para afundar debaixo das ruas da reconstrução urbana (afundarLonge)
  {
    const k = Q.longe, w = Math.floor((RW - 1) / k) + 1, h = Math.floor((RH - 1) / k) + 1;
    const pos = new Float32Array(w * h * 3), uv = new Float32Array(w * h * 2), copa = new Float32Array(w * h), idx = [];
    for (let i = 0; i < h; i++) for (let j = 0; j < w; j++) {
      const ii = i * k, jj = j * k, v = i * w + j, [x, z] = T.de(A.x0 + RP / 2 + jj * RP, A.z0 + RP / 2 + ii * RP);
      pos[v * 3] = x; pos[v * 3 + 2] = z; copa[v] = 9 * ARV[ii * RW + jj];
      pos[v * 3 + 1] = REL[ii * RW + jj] * 0.1 - copa[v] - 0.6 - 2.4 * AG[Math.min(CHh - 1, ii * 2 + 1) * CW + Math.min(CW - 1, jj * 2 + 1)] - Y0;
      uv[v * 2] = x / 3; uv[v * 2 + 1] = z / 3;
    }
    // perto da prova o chão de perto é nivelado com a rua (alturaMalha). Onde a malha de perto acaba (a ~400 m do
    // corredor; a câmera fica sempre do lado de dentro) a de longe tem de ficar abaixo da borda dela: com o relevo cru,
    // a prova num corte de 5 m deixava a de longe acima e abria uma fresta com o fundo aparecendo (Americana 5K, 2,9 km).
    // Na faixa nivelada (onde `perto` acha a prova, até ~50 m dela) e no ponto vizinho, a de longe pega o chão de perto, o
    // menor valor dele em volta (um passo para cada lado: os triângulos de 20 m não cortam por cima o pé do morro ao lado
    // da faixa plana), 60 cm abaixo. O resto continua com o relevo cru, como antes
    {
      const achou = new Uint8Array(w * h), hm = new Float32Array(w * h).fill(NaN);
      for (let v = 0; v < w * h; v++) if (perto(pos[v * 3], pos[v * 3 + 2]).i >= 0) achou[v] = 1;
      const viz = (i, j, f) => { for (let a = Math.max(0, i - 1); a <= Math.min(h - 1, i + 1); a++) for (let b = Math.max(0, j - 1); b <= Math.min(w - 1, j + 1); b++) f(a * w + b); };
      for (let i = 0; i < h; i++) for (let j = 0; j < w; j++) {
        const v = i * w + j; if (!achou[v]) continue;
        viz(i, j, (u) => { if (Number.isNaN(hm[u])) hm[u] = alturaMalha(pos[u * 3], pos[u * 3 + 2]); });
      }
      const novo = new Float32Array(w * h).fill(NaN);
      for (let i = 0; i < h; i++) for (let j = 0; j < w; j++) {
        const v = i * w + j; if (Number.isNaN(hm[v])) continue;
        let m = Infinity; viz(i, j, (u) => { m = Math.min(m, Number.isNaN(hm[u]) ? pos[u * 3 + 1] + copa[u] + 0.6 : hm[u]); });
        // circuito: o próprio chão de perto, sem o menor da volta (o platô dos boxes ficava até 20 m abaixo e o céu aparecia por baixo do
        // prédio, visto do Lago); a pista continua livre por baixarNaPista
        novo[v] = circuito ? hm[v] - 0.6 - copa[v] : Math.min(pos[v * 3 + 1] + copa[v], m - 0.6) - copa[v];
      }
      for (let v = 0; v < w * h; v++) if (!Number.isNaN(novo[v])) pos[v * 3 + 1] = novo[v];
      faixaLonge = new Uint8Array(w * h); for (let v = 0; v < w * h; v++) if (!Number.isNaN(hm[v])) faixaLonge[v] = 1;
    }
    for (let i = 0; i < h - 1; i++) for (let j = 0; j < w - 1; j++) { const a = i * w + j, b = a + 1, c = a + w, e = c + 1; idx.push(a, c, b, b, c, e); }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
    g.setIndex(idx);
    { const P = g.attributes.position; for (let v = 0; v < P.count; v++) P.array[v * 3 + 1] += copa[v]; g.computeVertexNormals(); for (let v = 0; v < P.count; v++) P.array[v * 3 + 1] -= copa[v]; }
    g.setAttribute('aCopa', new THREE.BufferAttribute(copa, 1));
    longe = { g, base: Float32Array.from(pos), passo: RP * k, w };
    if (circuito) { baixarNaPista(pos); longe.base = Float32Array.from(pos); }
    const m = new THREE.Mesh(g, matLonge); m.frustumCulled = false; m.renderOrder = -3; grupo.add(m);
  }

  // o chão de longe (grade de 20 m, relevo cru) não sabia das ruas da reconstrução urbana: a ~300 m a rua que atravessa a
  // encosta ficava meio enterrada e a calçada no ar, até o chão de perto chegar (Meia de Indaiatuba, rua do morro a
  // 0,7 km: "a estrada ao fundo renderizando"). Cada vértice desce o tanto que o ajuste baixa o chão em volta dele (o
  // menor, até um passo da grade em volta: o triângulo dele chega até lá), mais 30 cm. Sobe só onde o ajuste sobe o chão em toda a volta (aterro debaixo da rua): a rua no
  // alto do aterro deixava ver a parede de baixo
  // circuito: onde um triângulo da malha de longe (20 a 40 m) passaria por cima da pista, os três vértices dele descem o que falta
  function baixarNaPista(Y) {
    const { base: B, w } = longe, h = Y.length / 3 / w, ux = B[3] - B[0], uz = B[5] - B[2], vx = B[w * 3] - B[0], vz = B[w * 3 + 2] - B[2], det = ux * vz - uz * vx;
    for (let volta = 0; volta < 3; volta++) for (let i = 0; i < N; i++) {
      if (pista.dup?.[i]) continue;
      // (e, a cada 20 m, na faixa nivelada até 60 m: abaixo do chão de perto)
      for (const d of i % 4 ? [-9, 0, 9] : [-60, -50, -40, -30, -20, -9, 0, 9, 20, 30, 40, 50, 60]) {
        const xM = PX[i] - FZ[i] * d, zM = PZ[i] + FX[i] * d, x = xM - B[0], z = zM - B[2], a = (x * vz - z * vx) / det, b = (z * ux - x * uz) / det, j = Math.floor(a), k = Math.floor(b);
        if (j < 0 || k < 0 || j >= w - 1 || k >= h - 1) continue;
        const fa = a - j, fb = b - k, o = k * w + j, T3 = fa + fb <= 1 ? [[o, 1 - fa - fb], [o + 1, fa], [o + w, fb]] : [[o + w + 1, fa + fb - 1], [o + w, 1 - fa], [o + 1, 1 - fb]];
        let y = 0; for (const [v, p] of T3) y += Y[v * 3 + 1] * p;
        const sobra = y - (Math.abs(d) <= 9 ? RA[i] - Y0 - 0.5 : alturaMalha(xM, zM) - 0.3); if (sobra > 0) for (const [v] of T3) Y[v * 3 + 1] -= sobra;
      }
    }
  }
  function afundarLonge() {
    if (!longe) return;
    const P = longe.g.attributes.position, B = longe.base, L = longe.passo, OF = [-L, -L / 2, 0, L / 2, L], t0 = performance.now();
    for (let v = 0; v < P.count; v++) {
      const x = B[v * 3], z = B[v * 3 + 2];
      // perto das ruas (o ajuste mexe no chão em até um passo em volta), o vértice fica 30 cm abaixo do chão de perto ali
      // (a malha grossa fica 2-3 m abaixo dele no alto do morro, e a rua parecia flutuar sobre paredes); onde a rua passa
      // em corte a meio passo, desce até o fundo do corte (senão o triângulo de 20 m cobre a rua; um passo inteiro puxava
      // para o fundo de qualquer corte da vizinhança e a rua do alto voltava a flutuar)
      let mexe = false, y = Infinity;
      if (ajuste) for (const ox of OF) for (const oz of OF) {
        const hb = alturaBase(x + ox, z + oz), ha = ajuste(x + ox, z + oz, hb), d = ha - hb;
        if (Math.abs(d) > 0.05) mexe = true;
        if ((!ox && !oz) || (d < -0.05 && Math.abs(ox) < L && Math.abs(oz) < L)) y = Math.min(y, ha);
      }
      let ny = mexe ? y - 0.3 : B[v * 3 + 1];
      // na faixa nivelada da prova (até ~50 m) só desce: lá a de longe tem de ficar abaixo da de perto (chao-longe-acima)
      if (faixaLonge?.[v]) ny = circuito ? Math.min(ny, alturaMalha(x, z) - 0.6) : Math.min(B[v * 3 + 1], ny, alturaMalha(x, z) - 0.6);
      P.array[v * 3 + 1] = ny;
    }
    if (circuito) baixarNaPista(P.array);
    P.needsUpdate = true; longe.g.computeBoundingSphere();
    longe.ms = Math.round(performance.now() - t0);
  }

  // ─── açudes (WorldCover): plano no nível do açude, recortado pela máscara de água ───
  const espelhos = []; // planos d'água montados (inspetor: pista debaixo d'água)
  // rio em desnível (Run for Girls): um nível só para o rio inteiro (a mediana de quilômetros) punha o Rio Piracicaba até 4 m acima da avenida que
  // corre ao lado. Aqui o nível é a média do relevo do rio a ±120 m e, perto da prova, fica pelo menos 2 m abaixo da rua (na ladeira o canteiro entre as mãos fica até 1,2 m abaixo dela; sobe 4 cm por metro
  // a partir de 20 m dela). Quadrados de 20 m, só onde há água
  const nivelDoRio = rioEmDesnivel ? (() => {
    const W1 = CW + 1, soma = new Float64Array(W1 * (CHh + 1)), conta = new Float64Array(W1 * (CHh + 1)), h = new Float32Array(CW * CHh), tem = new Uint8Array(CW * CHh);
    for (const a of acudes) for (const k of a.cels) { tem[k] = 1; h[k] = bil(REL, RW, RH, RP, A.x0 + (k % CW) * 10 + 5, A.z0 + Math.floor(k / CW) * 10 + 5, 0.1); }
    for (let i = 0; i < CHh; i++) for (let j = 0; j < CW; j++) { const k = i * CW + j, q = (i + 1) * W1 + j + 1; soma[q] = h[k] + soma[q - 1] + soma[q - W1] - soma[q - W1 - 1]; conta[q] = tem[k] + conta[q - 1] + conta[q - W1] - conta[q - W1 - 1]; }
    const caixa = (S, a, b, c, d) => S[c * W1 + d] - S[a * W1 + d] - S[c * W1 + b] + S[a * W1 + b];
    const f = (x, z) => {
      const [X, Z] = T.para(x, z), ci = Math.max(0, Math.min(CHh - 1, Math.floor((Z - A.z0) / 10))), cj = Math.max(0, Math.min(CW - 1, Math.floor((X - A.x0) / 10))); let y = -Infinity;
      for (const R of [12, 24, 60]) { const l = [Math.max(0, ci - R), Math.max(0, cj - R), Math.min(CHh, ci + R + 1), Math.min(CW, cj + R + 1)], n = caixa(conta, ...l); if (n >= 6) { y = caixa(soma, ...l) / n - 0.9; break; } }
      const { d, i, ra } = perto(x, z); return (i < 0 ? y : Math.min(y, ra - 2 + 0.04 * Math.max(0, d - 20))) - Y0;
    };
    return Object.assign(f, { tem });
  })() : null;
  function espelhoDoRio() {
    const pos = [], uv = [], idx = [], nor = [], ids = new Map();
    const vert = (i, j) => { const k = i * 10000 + j; if (!ids.has(k)) { const [x, z] = T.de(A.x0 + j * 20, A.z0 + i * 20); ids.set(k, pos.length / 3); pos.push(x, nivelDoRio(x, z), z); uv.push(x, z); nor.push(0, 1, 0); } return ids.get(k); };
    for (let i = 0; i < CHh / 2; i++) for (let j = 0; j < CW / 2; j++) {
      let n = 0; for (let a = -1; a <= 2; a++) for (let b = -1; b <= 2; b++) { const r = i * 2 + a, c = j * 2 + b; if (r >= 0 && c >= 0 && r < CHh && c < CW) n += nivelDoRio.tem[r * CW + c]; }
      if (!n) continue;
      const a = vert(i, j), b = vert(i, j + 1), c = vert(i + 1, j), d = vert(i + 1, j + 1); idx.push(a, c, b, b, c, d);
    }
    if (!idx.length) return null;
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setIndex(idx);
    return g;
  }
  const mascAgua = new THREE.DataTexture(new Uint8Array(CW * CHh), CW, CHh, THREE.RedFormat);
  { const a = mascAgua.image.data; for (let i = 0; i < CHh; i++) for (let j = 0; j < CW; j++) a[(CHh - 1 - i) * CW + j] = Math.min(255, Math.round(AG[i * CW + j] * 255)); }
  mascAgua.magFilter = mascAgua.minFilter = THREE.LinearFilter; mascAgua.unpackAlignment = 1; mascAgua.needsUpdate = true;
  const texOnda = TX.agua(256); texOnda.repeat.set(1 / 9, 1 / 9);
  descartaveis.push(mascAgua, texOnda);
  {
    const m = new THREE.MeshStandardMaterial({ color: corDaAgua, roughness: 0.25, metalness: 0.1, normalMap: texOnda, normalScale: new THREE.Vector2(0.08, 0.08), envMapIntensity: 1.1 });
    m.onBeforeCompile = (sh) => {
      Object.assign(sh.uniforms, { uMA: { value: mascAgua }, uArea: uChao.uArea, uAf1: uChao.uAf1, uAf2: uChao.uAf2 });
      sh.vertexShader = 'varying vec2 vMundo;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vMundo = (modelMatrix * vec4(transformed, 1.0)).xz;');
      sh.fragmentShader = 'uniform sampler2D uMA; uniform vec4 uArea; uniform vec3 uAf1, uAf2; varying vec2 vMundo;\n' + DADOS_GLSL + sh.fragmentShader.replace('void main() {', `void main() {
        { vec2 dm = paraDados(vMundo); if (texture2D(uMA, vec2((dm.x - uArea.x) / uArea.z, 1.0 - (dm.y - uArea.y) / uArea.w)).r < 0.42) discard; }`);
    };
    descartaveis.push(m);
    if (rioEmDesnivel) { const g = espelhoDoRio(); if (g) { descartaveis.push(g); const malha = new THREE.Mesh(g, m); malha.receiveShadow = true; grupo.add(malha); } }
    else for (const { i0, i1, j0, j1, nivel } of acudes) {
      const nivelAgua = nivel - Y0;
      const w = (j1 - j0 + 4) * 10, h = (i1 - i0 + 4) * 10, [cx, cz] = T.de(A.x0 + (j0 + j1 + 1) * 5, A.z0 + (i0 + i1 + 1) * 5);
      const g = new THREE.PlaneGeometry(w, h).rotateX(-Math.PI / 2);
      const uv = g.attributes.uv, P = g.attributes.position;
      for (let i = 0; i < P.count; i++) uv.setXY(i, P.getX(i) + cx, P.getZ(i) + cz);
      const malha = new THREE.Mesh(g, m); malha.position.set(cx, nivelAgua, cz); malha.receiveShadow = true; grupo.add(malha);
      espelhos.push({ cx, cz, w, h, y: nivelAgua, malha });
    }
  }

  // ─── casas da fazenda (prédios do OSM): parede caiada e telhado de telha ───
  {
    const parede = new THREE.MeshStandardMaterial({ color: 0xece6da, roughness: 0.9 }), telha = new THREE.MeshStandardMaterial({ color: 0xa9503a, roughness: 0.75 });
    descartaveis.push(parede, telha);
    for (const polD of cidade ? [] : D.osm?.predio || []) {
      if (polD.length < 4) continue;
      const pol = polD.map(([X, Z]) => T.de(X, Z));
      if (pol.some(([x, z]) => perto(x, z).d < 7)) continue; // nada em cima da estrada
      const base = Math.min(...pol.map(([x, z]) => altura(x, z))) - 0.3;
      const sh = new THREE.Shape(pol.map(([x, z]) => new THREE.Vector2(x, -z)));
      const g = new THREE.ExtrudeGeometry(sh, { depth: 3.6, bevelEnabled: false }).rotateX(-Math.PI / 2);
      const m = new THREE.Mesh(g, parede); m.position.y = base; m.castShadow = m.receiveShadow = true; grupo.add(m);
      const t = new THREE.ExtrudeGeometry(sh, { depth: 0.35, bevelEnabled: true, bevelSize: 0.5, bevelThickness: 0.3, bevelSegments: 1 }).rotateX(-Math.PI / 2);
      const mt = new THREE.Mesh(t, telha); mt.position.y = base + 3.6; mt.castShadow = true; grupo.add(mt);
    }
  }

  // ─── estrada de terra da prévia (no lugar da faixa do jogo): 10 m de largura, trilhas de pneu, pedrinhas e beiradas
  // que somem no capim. O miolo (±4,3 m) fica plano na altura do percurso (o corredor pisa ali; poças, ponte e asfalto
  // da rodovia ficam por cima); as beiradas descem até o chão ───
  if (!cidade) {
    const tEst = TF.estrada(Q.tamEstr);
    const matEstrada = new THREE.MeshStandardMaterial({ map: tEst.cor, normalMap: tEst.normal, normalScale: new THREE.Vector2(0.9, 0.9), roughness: 0.97, metalness: 0, vertexColors: true, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 });
    descartaveis.push(tEst.cor, tEst.normal, matEstrada);
    const PERF = [[-5, 0], [-4.3, 1], [-3, 1], [-1.5, 1], [0, 1], [1.5, 1], [3, 1], [4.3, 1], [5, 0]], K = PERF.length, TRECHO = 150;
    const total = pista.total, ini = -40, fim = total + 40;
    for (let s0 = ini; s0 < fim; s0 += TRECHO) {
      const pos = [], uv = [], cor = [], idx = []; let n = 0;
      for (let s = s0; s <= Math.min(fim, s0 + TRECHO) + 0.01; s += 1, n++) {
        const sc = Math.max(0, Math.min(total, s)), p = pista.em(sc), f = [Math.sin(p.ang), -Math.cos(p.ang)];
        // altura do leito novo (pista.y só recebe alturasPista depois que o mundo fica pronto)
        { const i = Math.max(0, Math.min(N - 1, pista.indice(sc))), j = Math.min(N - 1, i + 1), ds = pista.s[j] - pista.s[i] || 1;
          p.y = alturasPista[i] + (alturasPista[j] - alturasPista[i]) * Math.max(0, Math.min(1, (sc - pista.s[i]) / ds)); }
        // fora das pontas do percurso segue reto (como a faixa do jogo)
        const ex = s < 0 ? s : s > total ? s - total : 0, cx = p.x + f[0] * ex, cz = p.z + f[1] * ex;
        for (const [off, a] of PERF) {
          const x = cx + Math.cos(p.ang) * off, z = cz + Math.sin(p.ang) * off;
          pos.push(x, Math.abs(off) <= 4.3 ? p.y : Math.min(p.y, altura(x, z) + 0.03), z); uv.push((off + 5) / 10, s / 10); cor.push(1, 1, 1, a);
        }
      }
      for (let i = 0; i < n - 1; i++) for (let j = 0; j < K - 1; j++) { const a = i * K + j, b = a + 1, c = a + K, e = c + 1; idx.push(a, b, c, b, e, c); }
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
      g.setAttribute('color', new THREE.Float32BufferAttribute(cor, 4)); g.setIndex(idx); g.computeVertexNormals();
      // a ordem dos vértices define o lado de cima: a normal tem que apontar para o céu
      if (g.attributes.normal.getY(0) < 0) { const I = g.index.array; for (let k = 0; k < I.length; k += 3) { const t = I[k + 1]; I[k + 1] = I[k + 2]; I[k + 2] = t; } g.computeVertexNormals(); }
      const m = new THREE.Mesh(g, matEstrada); m.receiveShadow = true; m.renderOrder = 1; grupo.add(m);
    }
  }

  // ─── árvores: mata nativa (dois formatos) e eucalipto ───
  const tempo = { value: 0 };
  // as faixas de troca (começa a sumir, some de vez, em m do corredor) são uniforms: a qualidade muda sem recompilar
  const faixa = () => ({ value: new THREE.Vector2() });
  const FADE_LONGE = faixa(), FADE_GRAMA = faixa(), FADE_CANA = faixa(), BOLA_OUT = faixa(), BOLA_IN = FADE_LONGE;
  const FADE_V = (fade) => fade ? 'vFade = 1.0 - smoothstep(uFade.x, uFade.y, length(instanceMatrix[3].xz - uCentro));' : 'vFade = 1.0;';
  const FADE_F = 'if (fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715)))) > vFade) discard;';
  function comFade(sh, fade) {
    sh.uniforms.uCentro = uChao.uCentro; if (fade) sh.uniforms.uFade = fade;
    sh.vertexShader = 'uniform vec2 uCentro, uFade; varying float vFade;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n' + FADE_V(fade));
    sh.fragmentShader = 'varying float vFade;\n' + sh.fragmentShader.replace('void main() {', 'void main() {\n' + FADE_F);
  }
  function lumMedia(tex) {
    const d = tex.image.data, lin = (v) => { v /= 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; };
    let soma = 0, n = 0;
    for (let i = 0; i < d.length; i += 4 * 7) if (d[i + 3] > 110) { soma += 0.2126 * lin(d[i]) + 0.7152 * lin(d[i + 1]) + 0.0722 * lin(d[i + 2]); n++; }
    return soma / Math.max(1, n);
  }
  function matFolhas(tex, vento = 0.05, fade = null) {
    const m = new THREE.MeshStandardMaterial({ map: tex, alphaTest: 0.42, side: THREE.DoubleSide, roughness: 0.8, metalness: 0 });
    const L = lumMedia(tex);
    m.onBeforeCompile = (sh) => {
      comFade(sh, fade);
      sh.fragmentShader = sh.fragmentShader.replace('#include <map_fragment>', `#include <map_fragment>
        diffuseColor.rgb = vec3(dot(diffuseColor.rgb, vec3(0.2126, 0.7152, 0.0722)) / ${L.toFixed(5)});`);
      if (gfx2) { // ?gfx=2: oclusão da copa (atributo aoc do modelo)
        sh.vertexShader = 'attribute float aoc; varying float vAoc;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vAoc = aoc;');
        sh.fragmentShader = 'varying float vAoc;\n' + sh.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\n diffuseColor.rgb *= vAoc;');
      }
      sh.uniforms.uTempo = tempo;
      sh.vertexShader = 'uniform float uTempo;\n' + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
        vec3 ip = instanceMatrix[3].xyz;
        float bal = sin(uTempo * 1.3 + ip.x * 0.2 + position.y * 0.6) + 0.5 * sin(uTempo * 2.7 + ip.z * 0.3 + position.x);
        transformed.xz += bal * ${vento.toFixed(3)} * max(position.y - 2.0, 0.0) * 0.2;`);
      sh.fragmentShader = sh.fragmentShader.replace('#include <normal_fragment_begin>', `#include <normal_fragment_begin>
        normal = normalize( vNormal );`).replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        totalEmissiveRadiance += diffuseColor.rgb * vec3(0.10, 0.12, 0.03);`);
    };
    descartaveis.push(m);
    return m;
  }
  const tCasca = TX.casca();
  const casca = (fade) => { const m = new THREE.MeshStandardMaterial({ map: tCasca.cor, normalMap: tCasca.normal, roughness: 0.95 }); if (fade) m.onBeforeCompile = (sh) => comFade(sh, fade); descartaveis.push(m); return m; };
  const cascaEuc = (fade) => { const m = new THREE.MeshStandardMaterial({ color: 0xa8987e, roughness: 0.8 }); if (fade) m.onBeforeCompile = (sh) => comFade(sh, fade); descartaveis.push(m); return m; };
  function modeloArvore(semente, { altura: H = 10, raioCopa = 4.2, cachos = 30, euc = false, simples = false } = {}) {
    const r = TX.sorteador(semente), tronco = [], copa = [];
    const alt = H * (0.9 + r() * 0.2), base = euc ? 0.2 : 0.22 + r() * 0.12;
    const t = new THREE.CylinderGeometry(base * (euc ? 0.35 : 0.55), base, alt * (euc ? 0.95 : 0.62), simples ? 5 : 7, simples ? 1 : 4, true).translate(0, alt * (euc ? 0.475 : 0.31), 0);
    const tp = t.attributes.position; for (let i = 0; i < tp.count; i++) { const y = tp.getY(i); tp.setX(i, tp.getX(i) + Math.sin(y * 0.5 + semente) * (euc ? 0.04 : 0.12) * y / alt); }
    tronco.push(t);
    const centro = new THREE.Vector3(0, alt * (euc ? 0.7 : 0.68), 0), pontas = [];
    const nGalhos = euc ? 4 : 5;
    for (let k = 0; k < nGalhos; k++) {
      const ang = (k / nGalhos) * Math.PI * 2 + r(), y0 = alt * (euc ? 0.55 + r() * 0.3 : 0.42 + r() * 0.2), comp = raioCopa * (0.6 + r() * 0.35);
      const dir = new THREE.Vector3(Math.cos(ang), euc ? 1.4 : 0.75 + r() * 0.5, Math.sin(ang)).normalize();
      const gb = new THREE.CylinderGeometry(base * 0.15, base * 0.32, comp, simples ? 3 : 5, 1, true).translate(0, comp / 2, 0);
      gb.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir)).translate(0, y0, 0);
      tronco.push(gb); pontas.push(dir.clone().multiplyScalar(comp).add(new THREE.Vector3(0, y0, 0)));
    }
    for (let k = 0; k < cachos; k++) {
      const pta = pontas[k % pontas.length], u = r() * Math.PI * 2, v = Math.acos(2 * r() - 1), rr = Math.cbrt(r());
      const p = new THREE.Vector3(Math.sin(v) * Math.cos(u), Math.cos(v) * (euc ? 2.4 : 0.65), Math.sin(v) * Math.sin(u)).multiplyScalar(raioCopa * rr);
      p.add(centro).lerp(pta, 0.35);
      const tam = (euc ? 2.2 : 1.8) + r() * 1.3;
      for (let q = 0; q < 2; q++) {
        const pl = new THREE.PlaneGeometry(tam, tam);
        pl.rotateY(r() * Math.PI).rotateX((r() - 0.5) * 1.2).rotateZ((r() - 0.5) * 0.6).translate(p.x, p.y, p.z);
        const nn = pl.attributes.normal, pp = pl.attributes.position;
        for (let i = 0; i < pp.count; i++) { const n = new THREE.Vector3(pp.getX(i), pp.getY(i), pp.getZ(i)).sub(centro).normalize(); n.y += 0.35; n.normalize(); nn.setXYZ(i, n.x, n.y, n.z); }
        if (gfx2) { // ?gfx=2: oclusão da copa (o miolo e a parte de baixo recebem menos luz do céu)
          const ao = new Float32Array(pp.count);
          for (let i = 0; i < pp.count; i++) {
            const dx = pp.getX(i) - centro.x, dy = pp.getY(i) - centro.y, dz = pp.getZ(i) - centro.z;
            const fora = Math.min(1, Math.hypot(dx, dy * (euc ? 0.45 : 1), dz) / raioCopa), baixo = THREE.MathUtils.smoothstep(dy / raioCopa, -0.7, 0.5);
            ao[i] = (0.64 + 0.36 * THREE.MathUtils.smoothstep(fora, 0.15, 0.95)) * (0.8 + 0.2 * baixo);
          }
          pl.setAttribute('aoc', new THREE.BufferAttribute(ao, 1));
        }
        copa.push(pl);
      }
    }
    return { tronco: mergeGeometries(tronco), copa: mergeGeometries(copa) };
  }
  const texCopa = [TX.folhas(512, 9, 0), TX.folhas(512, 15, -10), TF.folhasEucalipto(512)];
  descartaveis.push(...texCopa, tCasca.cor, tCasca.normal);
  const TIPOS = [
    { perto: modeloArvore(1, { altura: 12, raioCopa: 4.8, cachos: Q.folhas }), longe: modeloArvore(1, { altura: 12, raioCopa: 4.8, cachos: gfx2 && nivel < 2 ? 14 : 8, simples: true }), casca, copa: (f) => matFolhas(texCopa[0], 0.05, f) },
    { perto: modeloArvore(2, { altura: 10, raioCopa: 4.2, cachos: Q.folhas }), longe: modeloArvore(2, { altura: 10, raioCopa: 4.2, cachos: gfx2 && nivel < 2 ? 14 : 8, simples: true }), casca, copa: (f) => matFolhas(texCopa[1], 0.05, f) },
    { perto: modeloArvore(3, { altura: 22, raioCopa: 3.2, cachos: Math.round(Q.folhas * 1.4), euc: true }), longe: modeloArvore(3, { altura: 22, raioCopa: 3.2, cachos: gfx2 && nivel < 2 ? 16 : 10, euc: true, simples: true }), casca: cascaEuc, copa: (f) => matFolhas(texCopa[2], 0.035, f) }
  ];
  const PALETA_NATIVA = [[0x336612, 32], [0x264f14, 20], [0x4a5c1a, 14], [0x5a7a1f, 9], [0x2c5634, 9], [0x3f6a10, 8], [0x6e5422, 2.2], [0x8a7a2a, 1.6], [0xd9ad16, 1.6], [0x9a5a8e, 0.8]].map(([h, w]) => [new THREE.Color(h), w]);
  const PALETA_EUC = [[0x3f6a3c, 40], [0x4c6e4a, 30], [0x557352, 20], [0x36603a, 10]].map(([h, w]) => [new THREE.Color(h), w]);
  const somaPeso = (p) => p.reduce((a, [, w]) => a + w, 0), SN = somaPeso(PALETA_NATIVA), SE = somaPeso(PALETA_EUC);
  function corArvore(euc, sorte, alvo) {
    const pal = euc ? PALETA_EUC : PALETA_NATIVA; let x = sorte * (euc ? SE : SN), k = 0;
    while (k < pal.length - 1 && x > pal[k][1]) { x -= pal[k][1]; k++; }
    return alvo.copy(pal[k][0]);
  }
  const geos = [];
  class Balde {
    constructor(geo, mat, cap, sombra) {
      this.cap = cap; this.im = new THREE.InstancedMesh(geo, mat, cap); this.im.count = 0; this.im.frustumCulled = false;
      this.im.castShadow = sombra; this.im.receiveShadow = true;
      this.im.setColorAt(0, new THREE.Color(1, 1, 1)); grupo.add(this.im); geos.push(geo);
    }
    encher(listas) {
      let n = 0, pedido = 0; for (const l of listas) pedido += l.m.length / 16; this.pedido = pedido;
      const M = this.im.instanceMatrix.array, C = this.im.instanceColor.array;
      for (const l of listas) {
        if (n >= this.cap) break;
        const k = Math.min(l.m.length / 16, this.cap - n); if (k <= 0) continue;
        M.set(l.m.subarray(0, k * 16), n * 16); C.set(l.c.subarray(0, k * 3), n * 3); n += k;
      }
      this.im.count = n; this.im.instanceMatrix.needsUpdate = true; this.im.instanceColor.needsUpdate = true;
    }
  }
  const baldesArv = TIPOS.map((t) => ({
    pertoT: new Balde(t.perto.tronco, t.casca(null), 1500, true), pertoC: new Balde(t.perto.copa, t.copa(null), 1500, true),
    longeT: new Balde(t.longe.tronco, t.casca(FADE_LONGE), 6000, false), longeC: new Balde(t.longe.copa, t.copa(FADE_LONGE), 6000, false)
  }));
  // ?gfx=2: mancha de sombra de contato sob cada árvore (perto e longe), do tamanho da copa; um desenho por espécie
  const baldesMancha = gfx2 ? [4.8, 4.2, 3.2].map((r, t) => {
    const m = matMancha(t === 2 ? 0.3 : 0.42); m.onBeforeCompile = (sh) => comFade(sh, FADE_LONGE); descartaveis.push(m);
    return new Balde(new THREE.PlaneGeometry(r * 2.3, r * 2.3).rotateX(-Math.PI / 2).translate(0, 0.25, 0), m, 7500, false);
  }) : null;

  // capim alto em tufos (beira da estrada) e cana (roça perto da estrada), balançando com o vento
  function matTufo(tex, fade) {
    const m = new THREE.MeshStandardMaterial({ map: tex, alphaTest: 0.5, side: THREE.DoubleSide, roughness: 0.9 });
    m.onBeforeCompile = (sh) => {
      comFade(sh, fade);
      sh.uniforms.uTempo = tempo;
      sh.vertexShader = 'uniform float uTempo;\n' + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
        vec3 ip = instanceMatrix[3].xyz; float h = max(position.y, 0.0);
        float w = sin(uTempo * 1.9 + ip.x * 0.35 + ip.z * 0.27) + 0.6 * sin(uTempo * 3.3 + ip.x * 0.9 - ip.z * 0.4);
        transformed.x += w * 0.12 * h * h; transformed.z += w * 0.07 * h * h;`);
      sh.fragmentShader = sh.fragmentShader.replace('#include <normal_fragment_begin>', `#include <normal_fragment_begin>
        normal = normalize( vNormal );`);
    };
    descartaveis.push(m, tex);
    return m;
  }
  const cartoes = (larg, alt, n) => {
    const partes = []; for (let k = 0; k < n; k++) partes.push(new THREE.PlaneGeometry(larg, alt).translate(0, alt / 2, 0).rotateY((k / n) * Math.PI));
    const g = mergeGeometries(partes), nn = g.attributes.normal; for (let i = 0; i < nn.count; i++) nn.setXYZ(i, 0, 1, 0); return g;
  };
  const baldeGrama = new Balde(cartoes(1.0, 0.7, 3), matTufo(TX.tufo(), FADE_GRAMA), 26000, false);
  const baldeCana = new Balde(cartoes(1.7, 2.9, 3), matTufo(TF.cana(), FADE_CANA), 5000, false);

  // ─── pedaços de 100 m perto do corredor ───
  const pedacos = new Map();
  const m4 = new THREE.Matrix4(), qq = new THREE.Quaternion(), vv = new THREE.Vector3(), ee = new THREE.Vector3(), cc = new THREE.Color(), EIXO = new THREE.Vector3(0, 1, 0);
  const SECO = new THREE.Color(0.85, 0.72, 0.45);
  const lista = () => ({ m: [], c: [] });
  const poe = (l, x, y, z, esc, giro, r, g, b, escY = esc) => {
    m4.compose(vv.set(x, y, z), qq.setFromAxisAngle(EIXO, giro), ee.set(esc, escY, esc)); l.m.push(...m4.elements); l.c.push(r, g, b);
  };
  const fecha = (l) => ({ m: new Float32Array(l.m), c: new Float32Array(l.c) });
  const acaso01 = (x, z) => { const v = Math.sin(x * 12.9898 + z * 78.233) * 43758.5453; return v - Math.floor(v); }; // sorteio fixo pelo lugar
  const livre = (x, z, folga = 0) => !semArvore().some(([a, b, r]) => (x - a) ** 2 + (z - b) ** 2 < (r + folga) ** 2) && !bloqueado?.(x, z, folga);
  function geoPedaco(x0, z0, ps) {
    const n = Math.round(PED / ps) + 1;
    const G = new Float32Array((n + 2) * (n + 2));
    for (let a = -1; a <= n; a++) for (let b = -1; b <= n; b++) G[(a + 1) * (n + 2) + b + 1] = alturaMalha(x0 + b * ps, z0 + a * ps);
    const h = (a, b) => G[(a + 1) * (n + 2) + b + 1];
    const nV = n * n + 4 * n, pos = new Float32Array(nV * 3), nor = new Float32Array(nV * 3), uv = new Float32Array(nV * 2), idx = [];
    const put = (v, a, b, desce) => {
      const x = x0 + b * ps, z = z0 + a * ps;
      pos[v * 3] = x; pos[v * 3 + 1] = h(a, b) - desce; pos[v * 3 + 2] = z; uv[v * 2] = x / 3; uv[v * 2 + 1] = z / 3;
      const nx = h(a, b - 1) - h(a, b + 1), nz = h(a - 1, b) - h(a + 1, b), l = Math.hypot(nx, 2 * ps, nz);
      nor[v * 3] = nx / l; nor[v * 3 + 1] = (2 * ps) / l; nor[v * 3 + 2] = nz / l;
    };
    for (let a = 0; a < n; a++) for (let b = 0; b < n; b++) put(a * n + b, a, b, 0);
    for (let a = 0; a < n - 1; a++) for (let b = 0; b < n - 1; b++) { const v = a * n + b; idx.push(v, v + n, v + 1, v + 1, v + n, v + n + 1); }
    let v = n * n;
    const bordas = [(k) => [0, k], (k) => [n - 1, k], (k) => [k, 0], (k) => [k, n - 1]];
    for (const f of bordas) {
      const ini = v;
      for (let k = 0; k < n; k++) { const [a, b] = f(k); put(v++, a, b, 3); }
      for (let k = 0; k < n - 1; k++) { const [a, b] = f(k), [a2, b2] = f(k + 1), t0 = a * n + b, t1 = a2 * n + b2; idx.push(t0, ini + k, t1, t1, ini + k, ini + k + 1, t0, t1, ini + k, t1, ini + k + 1, ini + k); }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
    g.setIndex(idx); g.computeBoundingSphere();
    return g;
  }
  // as árvores de um pedaço (a mesma sequência serve aos pedaços e à mata distante): [tipo, x, y, z, esc, giro, r, g, b]
  let plantadas = []; // árvores de lugar marcado: [x, z] (praça da cidade nova, arvoresFixas); sem elas, nada muda
  function arvoresDoPedaco(x0, z0, r) {
    const out = [];
    for (let a = 0; a < 10; a++) for (let b = 0; b < 10; b++) {
      // matas (x, z): onde o mapa marca mata (Interlagos, src/interlagosArvores.js), mata fechada mesmo sem copa na foto
      const cx = x0 + b * 10, cz = z0 + a * 10, c = matas?.(cx + 5, cz + 5) ? 10 : cob(cx + 5, cz + 5);
      let nArv = c === 10 ? 1.3 * Q.dens : c === 20 ? 0.35 * Q.dens : c === 30 ? 0.012 : 0;
      while (nArv > 0) {
        if (r() < Math.min(1, nArv)) {
          const x = cx + r() * 10, z = cz + r() * 10, pp = perto(x, z);
          const bloco = TX.sorteador(Math.floor(x / 60) * 31 + Math.floor(z / 60) * 977)();
          const tipo = c === 10 && bloco < 0.3 ? 2 : r() < 0.55 ? 0 : 1;
          // tronco longe da estrada e a copa sem passar por cima dela (nada na altura da cabeça)
          if (pp.d >= (tipo === 2 ? 9.5 : 11.5) && agua(x, z) < 0.15 && livre(x, z, tipo === 2 ? 1.5 : 3)) {
            const esc = c === 20 ? 0.45 + r() * 0.2 : tipo === 2 ? 0.85 + r() * 0.3 : 0.8 + r() * 0.45;
            corArvore(tipo === 2, r(), cc).multiplyScalar(0.95 + r() * 0.3);
            out.push([tipo, x, altura(x, z) - 0.15, z, esc, r() * 7, cc.r, cc.g, cc.b]);
          }
        }
        nArv -= 1;
      }
    }
    for (const [x, z] of plantadas) if (x >= x0 && x < x0 + PED && z >= z0 && z < z0 + PED && acaso01(x + 1, z) < Q.dens / 0.55) { const a = acaso01(x, z), b = acaso01(z, x); corArvore(false, b, cc).multiplyScalar(0.95 + a * 0.3); out.push([a < 0.55 ? 0 : 1, x, altura(x, z) - 0.15, z, 0.72 + b * 0.3, a * 7, cc.r, cc.g, cc.b]); }
    return out;
  }
  function montarPedaco(pi, pj, ps) {
    const x0 = OX + pi * PED, z0 = OZ + pj * PED, r = TX.sorteador(pi * 7919 + pj * 104729 + 1);
    const malha = new THREE.Mesh(geoPedaco(x0, z0, ps), matPerto); malha.receiveShadow = true; malha.renderOrder = -2; grupo.add(malha);
    const arvs = TIPOS.map(lista);
    for (const [tipo, x, y, z, esc, giro, cr, cg, cb] of arvoresDoPedaco(x0, z0, r)) poe(arvs[tipo], x, y, z, esc, giro, cr, cg, cb, gfx2 ? esc * (0.82 + 0.36 * acaso01(x, z)) : esc);
    const grama = lista(), cana = lista();
    for (let i = 0; i < N; i++) {
      if (PX[i] < x0 || PX[i] >= x0 + PED || PZ[i] < z0 || PZ[i] >= z0 + PED) continue;
      for (let k = 0; k < (cidade ? 0 : Q.grama * PS / 2); k++) { // (a prévia tinha amostras a cada 2 m)
        const lado = r() < 0.5 ? -1 : 1, off = 4.7 + Math.pow(r(), 1.5) * 11.5, ao = (r() - 0.5) * PS;
        const x = PX[i] + FX[i] * ao - FZ[i] * off * lado, z = PZ[i] + FZ[i] * ao + FX[i] * off * lado, pp = perto(x, z);
        if (pp.d < 4.6 || agua(x, z) > 0.2 || !livre(x, z)) continue;
        const [sr, sg, sb] = sat(x, z);
        cc.setRGB(sr / 255, sg / 255, sb / 255).multiplyScalar(2.6); if (sr > sg) cc.lerp(SECO, 0.5);
        const e = 0.6 + r() * 0.8;
        poe(grama, x, altura(x, z) - 0.03, z, e, r() * 7, cc.r, cc.g, cc.b, e * (0.8 + r() * 0.6));
      }
      for (const lado of [-1, 1]) for (let fat = 0; fat < PS / 2; fat++) {
        const ao = fat * 2 - PS / 2 + 1, bx = PX[i] + FX[i] * ao, bz = PZ[i] + FZ[i] * ao;
        const xc = bx - FZ[i] * 14 * lado, zc = bz + FX[i] * 14 * lado, [sr, sg] = sat(xc, zc);
        if (cob(xc, zc) !== 40 || sr > sg * 0.95) continue;
        for (let off = 9.5; off < 26; off += 1.5) {
          const x = bx - FZ[i] * off * lado + (r() - 0.5) * 0.3, z = bz + FX[i] * off * lado + (r() - 0.5) * 0.3;
          if (perto(x, z).d < 9 || cob(x, z) !== 40 || !livre(x, z)) continue;
          const talhao = TX.sorteador(Math.floor(x / 70) * 131 + Math.floor(z / 70) * 7177)();
          cc.setHSL(0.2 + talhao * 0.08 + r() * 0.02, 0.4 + talhao * 0.1, 0.42 + (1 - talhao) * 0.08 + r() * 0.07);
          poe(cana, x, altura(x, z) - 0.1, z, 0.9 + r() * 0.25, r() * 7, cc.r, cc.g, cc.b, 0.85 + r() * 0.35);
        }
      }
    }
    return { malha, ps, x0, z0, arv: arvs.map(fecha), grama: fecha(grama), cana: fecha(cana), cx: x0 + PED / 2, cz: z0 + PED / 2 };
  }

  // ─── mata distante: copas simples (~46 triângulos) entre as árvores de verdade e a copa do relevo ───
  const geoBola = (() => {
    const rb = TX.sorteador(77), partes = [];
    for (const [esc, ox, oy, oz] of [[1, 0, 0, 0], [0.66, 0.5, 0.28, 0.22]]) {
      const g = new THREE.IcosahedronGeometry(esc, 0), P = g.attributes.position, mexe = new Map(), n = new THREE.Vector3();
      for (let v = 0; v < P.count; v++) {
        const k = `${P.getX(v).toFixed(3)},${P.getY(v).toFixed(3)},${P.getZ(v).toFixed(3)}`;
        if (!mexe.has(k)) mexe.set(k, 0.85 + rb() * 0.25);
        const f = mexe.get(k); P.setXYZ(v, P.getX(v) * f, P.getY(v) * f, P.getZ(v) * f);
      }
      g.computeVertexNormals();
      const N_ = g.attributes.normal;
      for (let v = 0; v < P.count; v++) { n.set(P.getX(v), P.getY(v), P.getZ(v)).normalize(); n.y += 0.35; n.normalize(); N_.setXYZ(v, n.x, n.y, n.z); }
      g.translate(ox, oy, oz); g.setAttribute('color', new THREE.Float32BufferAttribute(new Array(P.count * 3).fill(1), 3));
      partes.push(g);
    }
    const t = new THREE.CylinderGeometry(0.035, 0.05, 2, 3, 1, true).translate(0, -1.6, 0).toNonIndexed();
    t.setAttribute('color', new THREE.Float32BufferAttribute(Array.from({ length: t.attributes.position.count }, () => [0.32, 0.22, 0.16]).flat(), 3));
    partes.push(t);
    return mergeGeometries(partes);
  })();
  const matBola = new THREE.MeshStandardMaterial({ roughness: 1, metalness: 0, vertexColors: true });
  matBola.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, { uCentro: uChao.uCentro, uBolaIn: BOLA_IN, uBolaOut: BOLA_OUT });
    sh.vertexShader = 'uniform vec2 uCentro, uBolaIn, uBolaOut; varying float vFade;\n' + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
      { float d = length(instanceMatrix[3].xz - uCentro);
        vFade = smoothstep(uBolaIn.x, uBolaIn.y, d) * (1.0 - smoothstep(uBolaOut.x, uBolaOut.y, d)); }`);
    sh.fragmentShader = 'varying float vFade;\n' + sh.fragmentShader.replace('void main() {', 'void main() {\n' + FADE_F);
  };
  descartaveis.push(matBola);
  const baldeBola = new Balde(geoBola, matBola, 16000, false);
  const bolas = new Map();
  function montarBolas(pi, pj) {
    const x0 = OX + pi * PED, z0 = OZ + pj * PED, todas = lista(), poucas = lista();
    for (const [tipo, x, y, z, esc, giro, cr, cg, cb] of arvoresDoPedaco(x0, z0, TX.sorteador(pi * 7919 + pj * 104729 + 1))) {
      const fica = TX.sorteador(Math.round(x * 7.3) * 92821 + Math.round(z * 3.1))() < 0.36, k = 1.4;
      const [cy, rh, rv] = tipo === 2 ? [15.5, 3.3, 6] : [7.6, 4.6, 3.4];
      poe(todas, x, y + cy * esc, z, rh * esc, giro, cr, cg, cb, rv * esc);
      if (fica) poe(poucas, x, y + cy * esc, z, rh * esc * k, giro, cr, cg, cb, rv * esc * k);
    }
    return { todas: fecha(todas), poucas: fecha(poucas) };
  }
  const centroDe = (i, j) => [OX + (i + 0.5) * PED, OZ + (j + 0.5) * PED];
  const comLago = new Set();
  for (const pol of lagos || []) {
    const g = pol.map(([X, Z]) => T.de(X, Z));
    const i0 = Math.floor((Math.min(...g.map((p) => p[0])) - OX) / PED), i1 = Math.floor((Math.max(...g.map((p) => p[0])) - OX) / PED);
    const j0 = Math.floor((Math.min(...g.map((p) => p[1])) - OZ) / PED), j1 = Math.floor((Math.max(...g.map((p) => p[1])) - OZ) / PED);
    for (let i = Math.max(0, i0); i <= Math.min(NPX - 1, i1); i++) for (let j = Math.max(0, j0); j <= Math.min(NPZ - 1, j1); j++) comLago.add(j * NPX + i);
  }
  function atualizarBolas(px, pz, t0, tudo) {
    const R0 = BOLA_IN.value.x - 70, R1 = BOLA_OUT.value.y + 70;
    const i0 = Math.max(0, Math.floor((px - R1 - OX) / PED)), i1 = Math.min(NPX - 1, Math.floor((px + R1 - OX) / PED));
    const j0 = Math.max(0, Math.floor((pz - R1 - OZ) / PED)), j1 = Math.min(NPZ - 1, Math.floor((pz + R1 - OZ) / PED));
    let novo = false;
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
      if (!tudo && performance.now() - t0 > 9) return novo;
      const [cx, cz] = centroDe(i, j), d = Math.hypot(cx - px, cz - pz);
      if (d > R0 && d < R1 && !bolas.has(j * NPX + i)) { bolas.set(j * NPX + i, montarBolas(i, j)); novo = true; }
    }
    for (const [k] of bolas) {
      const i = k % NPX, j = (k - i) / NPX, [cx, cz] = centroDe(i, j);
      if (Math.hypot(cx - px, cz - pz) > R1 + 200) bolas.delete(k);
    }
    return novo;
  }
  function encherBolas(px, pz) {
    const R0 = BOLA_IN.value.x - 70, R1 = BOLA_OUT.value.y + 70, lst = [];
    for (const [k, v] of bolas) {
      const i = k % NPX, j = (k - i) / NPX, [cx, cz] = centroDe(i, j), d = Math.hypot(cx - px, cz - pz);
      if (d > R0 && d < R1) lst.push([d, d < BOLA_IN.value.y + 110 ? v.todas : v.poucas]);
    }
    baldeBola.encher(lst.sort((a, b) => a[0] - b[0]).map((e) => e[1]));
  }

  // ─── casas da cidade (casas.png): uma casinha em cada pedaço de 10 m onde o satélite mostra telhado, de frente para
  // a rua mais perto (fachada a 2,5 m da beira dela). Longe da prova (32 m do eixo: ali ficam os prédios do jogo),
  // fora dos prédios do mapa e da boca das travessas (bloqueado) ───
  const NIVEIS_CASA = [{ raio: 900, cap: 16000 }, { raio: 650, cap: 9000 }, { raio: 450, cap: 5000 }];
  const CASA_FADE = faixa(), casas = new Map(), comCasas = !!(cidade && CASAS);
  let QC = NIVEIS_CASA[0], baldeParede = null, baldeTeto = null;
  if (comCasas) {
    // fachada: um módulo de 4 m × 3 m (um andar) com uma janela no meio e o barrado embaixo
    const cv = document.createElement('canvas'); cv.width = 128; cv.height = 96; const g = cv.getContext('2d');
    g.fillStyle = '#ffffff'; g.fillRect(0, 0, 128, 96);
    const rg = TX.sorteador(5); for (let k = 0; k < 900; k++) { g.fillStyle = `rgba(0,0,0,${0.02 + rg() * 0.04})`; g.fillRect(rg() * 128, rg() * 96, 2, 2); }
    g.fillStyle = '#b9b4ab'; g.fillRect(0, 90, 128, 6);
    g.fillStyle = '#f4f4f4'; g.fillRect(34, 22, 60, 45);
    g.fillStyle = '#2f3a44'; g.fillRect(38, 26, 52, 37);
    g.fillStyle = '#56636e'; g.fillRect(38, 26, 52, 8);
    g.fillStyle = '#e6e6e6'; g.fillRect(62, 26, 3, 37); g.fillRect(30, 67, 68, 3);
    const texFach = new THREE.CanvasTexture(cv); texFach.wrapS = texFach.wrapT = THREE.RepeatWrapping; texFach.colorSpace = THREE.SRGBColorSpace; texFach.anisotropy = 4;
    const matParede = new THREE.MeshStandardMaterial({ map: texFach, roughness: 0.92, metalness: 0 });
    matParede.onBeforeCompile = (sh) => {
      comFade(sh, CASA_FADE);
      // a janela repete a cada 4 m na largura e a cada 3 m na altura, qualquer que seja o tamanho da casa
      sh.vertexShader = sh.vertexShader.replace('#include <uv_vertex>', `#include <uv_vertex>
        { vec3 sc = vec3(length(instanceMatrix[0].xyz), length(instanceMatrix[1].xyz), length(instanceMatrix[2].xyz));
          float hz = abs(normal.x) > 0.5 ? position.z * sc.z : position.x * sc.x;
          vMapUv = vec2(hz / 4.0 + 0.5, position.y * sc.y / 3.0); }`);
    };
    const matTeto = new THREE.MeshStandardMaterial({ roughness: 0.8, metalness: 0, side: THREE.DoubleSide });
    matTeto.onBeforeCompile = (sh) => comFade(sh, CASA_FADE);
    if (noite) { // de noite: parede mais escura e um terço das janelas acesas, sorteadas por casa (eram caixas brancas apagadas entre prédios acesos)
      const antes = matParede.onBeforeCompile; matParede.onBeforeCompile = (sh) => {
        antes(sh); sh.vertexShader = 'flat varying float vCasa;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vCasa = fract(sin(dot(instanceMatrix[3].xz, vec2(12.9898, 78.233))) * 43758.5453);');
        sh.fragmentShader = 'flat varying float vCasa;\n' + sh.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\n diffuseColor.rgb *= 0.55;').replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
          { vec2 q = fract(vMapUv), c = floor(vMapUv); float r = fract(sin(dot(c + floor(vCasa * 91.0), vec2(12.9898, 78.233))) * 43758.5453);
            if (r < 0.36 && q.x > 0.3 && q.x < 0.7 && q.y > 0.35 && q.y < 0.72 && abs(q.x - 0.49) > 0.012) totalEmissiveRadiance += (r < 0.06 ? vec3(0.5, 0.75, 0.9) : vec3(1.0, 0.72, 0.4)) * (0.45 + r); }`);
      };
      matParede.customProgramCacheKey = () => 'casinha-noite'; matTeto.color.setScalar(0.7);
    }
    if (gfx2) aoNaBase(matParede, 0.4); // ?gfx=2: base da parede escurecida (contato com o chão)
    descartaveis.push(texFach, matParede, matTeto);
    // parede: caixa de 1 × 1,4 × 1 com o chão em y = 0 e 0,4 enterrado (terreno inclinado)
    const geoParede = new THREE.BoxGeometry(1, 1.4, 1).translate(0, 0.3, 0);
    // telhado de duas águas com a cumeeira no comprimento (x), base em y = 0 e altura 1
    const P = [[-0.5, 0, -0.5], [0.5, 0, -0.5], [0.5, 0, 0.5], [-0.5, 0, 0.5], [-0.5, 1, 0], [0.5, 1, 0]];
    const tri = [[0, 4, 5], [0, 5, 1], [3, 2, 5], [3, 5, 4], [0, 3, 4], [1, 5, 2], [0, 1, 2], [0, 2, 3]];
    const geoTeto = new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(tri.flat().flatMap((i) => P[i]), 3));
    geoTeto.computeVertexNormals();
    baldeParede = new Balde(geoParede, matParede, NIVEIS_CASA[0].cap, true);
    baldeTeto = new Balde(geoTeto, matTeto, NIVEIS_CASA[0].cap, true);
  }
  const CORES_PAREDE = [0xf3ede2, 0xeee0c8, 0xf2e6b8, 0xe9d3bd, 0xdedcd6, 0xf0d6c4, 0xd9e2e6, 0xe8e4d0, 0xf5f2ea, 0xe6cfa8].map((h) => new THREE.Color(h));
  const poeCaixa = (l, x, y, z, sx, sy, sz, giro, cor) => {
    m4.compose(vv.set(x, y, z), qq.setFromAxisAngle(EIXO, giro), ee.set(sx, sy, sz)); l.m.push(...m4.elements); l.c.push(cor.r, cor.g, cor.b);
  };
  function montarCasas(pi, pj) {
    const x0 = OX + pi * PED, z0 = OZ + pj * PED, r = TX.sorteador(pi * 31337 + pj * 7331 + 5), paredes = lista(), tetos = lista();
    const cs = [[x0, z0], [x0 + PED, z0], [x0, z0 + PED], [x0 + PED, z0 + PED]].map(([x, z]) => T.para(x, z));
    const j0 = Math.max(0, Math.floor((Math.min(...cs.map((c) => c[0])) - A.x0) / 10)), j1 = Math.min(CW - 1, Math.floor((Math.max(...cs.map((c) => c[0])) - A.x0) / 10));
    const i0 = Math.max(0, Math.floor((Math.min(...cs.map((c) => c[1])) - A.z0) / 10)), i1 = Math.min(CHh - 1, Math.floor((Math.max(...cs.map((c) => c[1])) - A.z0) / 10));
    for (let i = i0; i <= i1; i++) for (let j = j0; j <= j1; j++) {
      const k = (i * CW + j) * 4, tipo = CASAS[k]; if (tipo !== 1 && tipo !== 2) continue;
      const X = A.x0 + j * 10 + 5, Z = A.z0 + i * 10 + 5, [x, z] = T.de(X, Z);
      if (x < x0 || x >= x0 + PED || z < z0 || z >= z0 + PED) continue;
      const ang = (CASAS[k + 1] / 256) * Math.PI * 2, dr = CASAS[k + 2], [xa, za] = T.de(X + Math.cos(ang), Z + Math.sin(ang));
      const l = Math.hypot(xa - x, za - z) || 1, fx = (xa - x) / l, fz = (za - z) / l;
      const larg = 7 + r() * 2.5, fundo = 9 + r() * 3, sobrado = r() < 0.15, alto = sobrado ? 5.6 + r() * 0.6 : 2.9 + r() * 0.5;
      let cx = x, cz = z;
      if (dr < 13) { const mover = dr - (2.5 + fundo / 2); cx += fx * mover; cz += fz * mover; } // fachada alinhada na rua
      else { cx += (r() - 0.5) * 2; cz += (r() - 0.5) * 2; }
      if (perto(cx, cz).d < 32 || agua(cx, cz) > 0.1 || bloqueado?.(cx, cz, 2) || semCasa?.(cx, cz)) continue;
      const giro = Math.atan2(fx, fz), ux = Math.cos(giro), uz = -Math.sin(giro); // (ux, uz): ao longo da rua
      if (noite && [[-1, -1], [1, -1], [-1, 1], [1, 1]].some(([a, b]) => { const X = cx + ux * a * larg / 2 + fx * b * fundo / 2, Z = cz + uz * a * larg / 2 + fz * b * fundo / 2; return bloqueado?.(X, Z, 0) || semCasa?.(X, Z); })) continue; // nenhum canto dentro de prédio
      let y = Infinity;
      for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) y = Math.min(y, altura(cx + ux * a * larg / 2 + fx * b * fundo / 2, cz + uz * a * larg / 2 + fz * b * fundo / 2));
      cc.copy(CORES_PAREDE[Math.floor(r() * CORES_PAREDE.length)]).multiplyScalar(0.92 + r() * 0.1);
      poeCaixa(paredes, cx, y, cz, larg, alto, fundo, giro, cc);
      if (tipo === 1) { cc.setRGB(0.42 + r() * 0.12, 0.15 + r() * 0.06, 0.08 + r() * 0.04); poeCaixa(tetos, cx, y + alto, cz, larg + 0.8, 1.4 + r() * 0.5, fundo + 0.8, giro, cc); }
      else { const v = 0.38 + r() * 0.15; cc.setRGB(v, v * 0.98, v * 0.95); poeCaixa(tetos, cx, y + alto, cz, larg + 0.3, 0.3, fundo + 0.3, giro, cc); }
    }
    return { paredes: fecha(paredes), tetos: fecha(tetos) };
  }
  function atualizarCasas(px, pz, t0, tudo) {
    if (!comCasas) return false;
    const R = QC.raio + 70;
    const i0 = Math.max(0, Math.floor((px - R - OX) / PED)), i1 = Math.min(NPX - 1, Math.floor((px + R - OX) / PED));
    const j0 = Math.max(0, Math.floor((pz - R - OZ) / PED)), j1 = Math.min(NPZ - 1, Math.floor((pz + R - OZ) / PED));
    let novo = false;
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
      if (!tudo && performance.now() - t0 > 10) return novo;
      const [cx, cz] = centroDe(i, j);
      if (Math.hypot(cx - px, cz - pz) < R && !casas.has(j * NPX + i)) { casas.set(j * NPX + i, montarCasas(i, j)); novo = true; }
    }
    for (const [k] of casas) {
      const i = k % NPX, j = (k - i) / NPX, [cx, cz] = centroDe(i, j);
      if (Math.hypot(cx - px, cz - pz) > R + 200) casas.delete(k);
    }
    return novo;
  }
  function encherCasas(px, pz) {
    if (!comCasas) return;
    const lst = [];
    for (const [k, v] of casas) {
      const i = k % NPX, j = (k - i) / NPX, [cx, cz] = centroDe(i, j), d = Math.hypot(cx - px, cz - pz);
      if (d < QC.raio + 70) lst.push([d, v]);
    }
    lst.sort((a, b) => a[0] - b[0]);
    baldeParede.encher(lst.map((e) => e[1].paredes)); baldeTeto.encher(lst.map((e) => e[1].tetos));
  }

  let mudou = false;
  function encherBaldes(px, pz) {
    const dist = (p) => Math.hypot(p.cx - px, p.cz - pz);
    const lst = [...pedacos.values()].sort((a, b) => dist(a) - dist(b));
    TIPOS.forEach((_, t) => {
      const perto_ = lst.filter((p) => dist(p) < Q.perto).map((p) => p.arv[t]), longe_ = lst.filter((p) => dist(p) >= Q.perto && dist(p) < FADE_LONGE.value.y + 75).map((p) => p.arv[t]);
      baldesArv[t].pertoT.encher(perto_); baldesArv[t].pertoC.encher(perto_); baldesArv[t].longeT.encher(longe_); baldesArv[t].longeC.encher(longe_);
      baldesMancha?.[t].encher([...perto_, ...longe_]);
    });
    baldeGrama.encher(lst.filter((p) => dist(p) < Q.perto + 40).map((p) => p.grama));
    baldeCana.encher(lst.filter((p) => dist(p) < Q.perto + 80).map((p) => p.cana));
  }
  let ultimoEncher = { x: 1e9, z: 1e9 };
  function tirarPedaco(k, p) { grupo.remove(p.malha); p.malha.geometry.dispose(); pedacos.delete(k); mascara.image.data[k] = 0; mudou = true; }
  function atualizarPedacos(px, pz, tudo = false) {
    const R = Q.raio, i0 = Math.max(0, Math.floor((px - R - OX) / PED)), i1 = Math.min(NPX - 1, Math.floor((px + R - OX) / PED));
    const j0 = Math.max(0, Math.floor((pz - R - OZ) / PED)), j1 = Math.min(NPZ - 1, Math.floor((pz + R - OZ) / PED));
    const falta = [];
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
      const [cx, cz] = centroDe(i, j), d = Math.hypot(cx - px, cz - pz);
      if (d < R && !pedacos.has(j * NPX + i)) falta.push([d, i, j]);
    }
    falta.sort((a, b) => a[0] - b[0]);
    // pedaço com lago do mapa: sempre a malha fina (na grossa os triângulos das margens cobriam o espelho d'água)
    const t0 = performance.now(), passoDe = (d, k) => (d < Q.perto + 60 || comLago.has(k) ? Q.passo : Q.passoLonge);
    for (const [d, i, j] of falta) {
      pedacos.set(j * NPX + i, montarPedaco(i, j, passoDe(d, j * NPX + i))); mascara.image.data[j * NPX + i] = 255; mudou = true;
      if (!tudo && performance.now() - t0 > 6) break;
    }
    for (const [k, p] of pedacos) {
      if (!tudo && performance.now() - t0 > 8) break;
      const ps = passoDe(Math.hypot(p.cx - px, p.cz - pz), k);
      if (ps !== p.ps) { p.malha.geometry.dispose(); p.malha.geometry = geoPedaco(p.x0, p.z0, ps); p.ps = ps; }
    }
    for (const [k, p] of pedacos) if (Math.hypot(p.cx - px, p.cz - pz) > R + 90) tirarPedaco(k, p);
    if (atualizarBolas(px, pz, t0, tudo)) mudou = true;
    if (atualizarCasas(px, pz, t0, tudo)) mudou = true;
    if (mudou || Math.hypot(px - ultimoEncher.x, pz - ultimoEncher.z) > 35) {
      mascara.needsUpdate = true; encherBaldes(px, pz); encherBolas(px, pz); encherCasas(px, pz); ultimoEncher = { x: px, z: pz }; mudou = false;
    }
  }

  let tudoNoProximo = true;
  function usarNivel(n) {
    Q = NIVEIS[Math.max(0, Math.min(2, n))];
    FADE_LONGE.value.set(Q.perto + 70, Q.perto + 120); FADE_GRAMA.value.set(Q.perto - 10, Q.perto + 30);
    FADE_CANA.value.set(Q.perto + 10, Q.perto + 70); BOLA_OUT.value.set(Q.raio + 180, Q.raio + 300);
    uChao.uRaio.value = Q.raio; baldeCana.cap = Q.cana;
    QC = NIVEIS_CASA[NIVEIS.indexOf(Q)]; CASA_FADE.value.set(QC.raio - 120, QC.raio);
    if (baldeParede) baldeParede.cap = baldeTeto.cap = QC.cap;
  }
  usarNivel(nivel);
  const mundo = {
    Y0, erroAjuste: erroMax, alturasPista, altura, cidade, // cidade = false: estrada de terra de 10 m (inspetor)
    // ponto dos dados (plano local do gerador, X leste, Z sul) → jogo; usado só para ler (camada urbana)
    deDados: (X, Z) => T.de(X, Z), paraDados: (x, z) => T.para(x, z),
    // altura do chão sem o canal do córrego (para a água dele)
    alturaSemCanal: (x, z) => alturaAbs(x, z, false) - Y0,
    // altura do chão sem o ajuste das ruas da reconstrução urbana (o perfil das ruas sai daqui)
    // (Piracicaba 21K, 30K e 42K: a cabeceira da ponte ao lado, a 28–35 m da prova, era puxada 6 m para cima pela rua que sobe o morro)
    alturaBase, alturaRelevo, alturaDasRuas, presoDasRuas: rioNoPercurso ? 42 : 0,
    // ajuste(x, z, h) → nova altura do chão (o chão acompanha as ruas da reconstrução urbana); refaz o chão já montado
    calcar, abrir, materialDoChao: matPerto, // (a beira da pista do autódromo usa o mesmo chão)
    // f(x, z, h) → altura nivelada, antes das ruas da reconstrução urbana (chamar antes de criá-la)
    nivelar(f) {
      plano = f; mundo.alturaVista.limpar(); mundo.refazer();
      // a malha de longe também: vista a 460 m, na abertura da Corrida da Virada, ela passava por cima da avenida do MASP
      const P = longe.g.attributes.position, C = longe.g.attributes.aCopa; let mudou = false;
      for (let v = 0; v < P.count; v++) {
        if (faixaLonge[v]) continue; const x = P.array[v * 3], z = P.array[v * 3 + 2], h = longe.base[v * 3 + 1] + 0.6, n = f(x, z, h), w = 1 - (f(x, z, h + 5) - n) / 5; if (w < 0.01) continue;
        P.array[v * 3 + 1] = longe.base[v * 3 + 1] = n - 0.6; C.array[v] *= 1 - w; mudou = true;
      }
      if (mudou) { P.needsUpdate = C.needsUpdate = true; longe.g.computeVertexNormals(); }
    },
    // espelhos d'água do satélite com o meio em dentro(x, z): saem (o parque no fim da 21K de Indaiatuba traz o lago dele)
    tirarAgua(dentro) { for (let i = espelhos.length - 1; i >= 0; i--) if (dentro(espelhos[i].cx, espelhos[i].cz)) { grupo.remove(espelhos[i].malha); espelhos[i].malha.geometry.dispose(); espelhos.splice(i, 1); } },
    arvoresFixas(lista) { plantadas = lista; mundo.refazer(); },
    definirAjuste(f) { ajuste = f; afundarLonge(); mundo.alturaVista.limpar(); mundo.refazer(); },
    // altura da malha do chão perto do corredor (o que aparece na tela); usado pelo inspetor (scripts/inspecao)
    alturaMalha,
    // nível do espelho d'água desenhado em (x, z) (o plano do açude onde a máscara não o recorta) ou -Infinity; inspetor
    // árvores do pedaço que contém (x, z), como são montadas (inspetor: árvore no asfalto da rua urbana)
    pedacoDe: (x, z) => Math.floor((x - OX) / PED) + ',' + Math.floor((z - OZ) / PED),
    arvoresEm(x, z) {
      const pi = Math.floor((x - OX) / PED), pj = Math.floor((z - OZ) / PED);
      return arvoresDoPedaco(OX + pi * PED, OZ + pj * PED, TX.sorteador(pi * 7919 + pj * 104729 + 1)).map(([tipo, ax, , az, esc]) => ({ tipo, x: ax, z: az, esc }));
    },
    aguaEm: (x, z) => nivelDoRio ? (Math.min(1, agua(x, z)) >= 0.42 ? nivelDoRio(x, z) : -Infinity) : espelhos.reduce((m, e) => (Math.abs(x - e.cx) <= e.w / 2 && Math.abs(z - e.cz) <= e.h / 2 && Math.min(1, agua(x, z)) >= 0.42 ? Math.max(m, e.y) : m), -Infinity),
    // altura mais alta que o chão DESENHADO pode ter em (x, z): a malha dos pedaços longe é uma grade de 12,5 a 25 m
    // (conforme a qualidade), que corta as lombadas; a camada urbana usa isto para a rua não afundar no morro.
    // Só lê (não muda o chão); guarda os cantos da grade já calculados.
    alturaVista: (() => {
      const memo = new Map();
      const canto = (x, z) => { const k = x * 1e6 + z; let v = memo.get(k); if (v === undefined) { v = alturaMalha(x, z); memo.set(k, v); } return v; };
      const naGrade = (x, z, ps) => {
        const b = Math.floor((x - OX) / ps), a = Math.floor((z - OZ) / ps), fb = (x - OX) / ps - b, fa = (z - OZ) / ps - a;
        const x0 = OX + b * ps, z0 = OZ + a * ps, h00 = canto(x0, z0), h01 = canto(x0 + ps, z0), h10 = canto(x0, z0 + ps), h11 = canto(x0 + ps, z0 + ps);
        // mesma diagonal da malha: (a, b+1)–(a+1, b)
        return fa + fb <= 1 ? h00 + (h01 - h00) * fb + (h10 - h00) * fa : h11 + (h10 - h11) * (1 - fb) + (h01 - h11) * (1 - fa);
      };
      const grossa = (x, z) => Math.max(naGrade(x, z, NIVEIS[0].passoLonge), naGrade(x, z, NIVEIS[1].passoLonge), naGrade(x, z, NIVEIS[2].passoLonge));
      const f = (x, z) => Math.max(alturaMalha(x, z), grossa(x, z));
      f.grossa = grossa; // só as grades grossas (barato: os cantos ficam guardados)
      f.perto = (x, z) => naGrade(x, z, Q.passo); // a malha fina, perto do corredor, como a placa de vídeo desenha (triângulos entre os cantos da grade)
      f.limpar = () => memo.clear();
      return f;
    })(),
    perto, outraPassagem,
    // a ponte da fazenda (em s do percurso): abre o canal do córrego debaixo dela e refaz o chão
    definirPonte(s) {
      const p = pista.em(s), ang = p.ang;
      ponte = { x: p.x, z: p.z, fx: Math.sin(ang), fz: -Math.cos(ang) };
      mundo.refazer();
    },
    // desmonta os pedaços (a fazenda mudou: áreas sem árvore, ponte); são remontados no próximo atualizar
    // (o próximo atualizar monta tudo de uma vez: chamado na montagem do percurso, antes da largada)
    refazer(tudo = true) { for (const [k, p] of pedacos) tirarPedaco(k, p); bolas.clear(); casas.clear(); ultimoEncher = { x: 1e9, z: 1e9 }; tudoNoProximo ||= tudo; },
    // qualidade do jogo mudou (no meio da corrida): o chão e a mata são remontados aos poucos, do mais perto para o
    // mais longe (sem travar; enquanto isso a malha de longe cobre o que falta)
    definirNivel(n) { const antes = Q; usarNivel(n); if (Q !== antes) mundo.refazer(false); },
    nivel: () => NIVEIS.indexOf(Q),
    atualizar(px, pz, dt = 0, tudo = false) {
      tempo.value += dt; texOnda.offset.set(tempo.value * 0.004, tempo.value * 0.0025);
      uChao.uCentro.value.set(px, pz);
      atualizarPedacos(px, pz, tudo || tudoNoProximo); tudoNoProximo = false;
    },
    info: () => ({ pedacos: pedacos.size, bolas: baldeBola.im.count, arvPerto: baldesArv.map((b) => b.pertoT.im.count), arvLonge: baldesArv.map((b) => b.longeT.im.count), grama: baldeGrama.im.count, cana: baldeCana.im.count, casas: baldeParede?.im.count || 0, erroAjuste: +erroMax.toFixed(2) }),
    descartar() {
      for (const [k, p] of pedacos) tirarPedaco(k, p);
      grupo.traverse((o) => { if (o.geometry && !geos.includes(o.geometry)) o.geometry.dispose(); });
      for (const g of geos) g.dispose();
      for (const b of [...baldesArv.flatMap((b) => Object.values(b)), ...(baldesMancha || []), baldeGrama, baldeCana, baldeBola, baldeParede, baldeTeto].filter(Boolean)) b.im.dispose();
      for (const d of descartaveis) d.dispose?.();
      scene.remove(grupo);
    }
  };
  return mundo;
}
