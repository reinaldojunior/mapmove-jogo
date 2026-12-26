// Corrida de Ribeirão Preto: o que só esta prova tem no caminho.
//   canal     o córrego Retiro Saudoso, canalizado no canteiro entre a ida e a volta: paredes de concreto, borda e água.
//             O chão do Mundo Real é recortado dentro dele (mundo.abrir); nas ruas, nos retornos e debaixo dos viadutos
//             ele entra em galeria (scripts/urbano/canal.py). No canteiro largo da Maurílio Biagi é um barranco de capim (foto
//             de 2011 no Wikimedia Commons, só para consulta); no estreito da Francisco Junqueira, parede de concreto (suposição)
//   viadutos  Ayrton Senna e Av. Antônio Diederichsen, que passam POR CIMA da prova (a ida e a volta correm embaixo). Em
//             Campinas os viadutos ficaram no nível da rua, asfalto sobre asfalto; aqui saem das ruas do mapa
//             (scripts/urbano/percurso.py, VIADUTOS) e são levantados com o vão livre de src/viaduto.js
// A linha do córrego e a dos viadutos são do OpenStreetMap; largura e fundo do canal e altura do tabuleiro não estão no
// mapa: são estimativa. Nada daqui muda percurso, altimetria, obstáculo ou física.
import * as THREE from 'three';
import * as TX from '../teste-grafico/texturas.js';
import { Montador, extrudar, CORES_OBRA, matObra } from './viaduto.js';

export const POR_CIMA = ['Avenida Antônio Diederichsen', 'Viaduto Ayrton Senna']; // passam em viaduto: sem placa de rua na prova
export const GABARITO = 5.5; // vão livre sobre a rua da prova (o mesmo de src/viaduto.js)
export const VIGA = 1.35; // do asfalto do tabuleiro ao fundo das vigas
export const BEIRA = 7.6; // fim da calçada da prova
export const FUNDO = 1.05; // da beira do canal à água
const LIVRE_PILAR = 7.9; // face do pilar ao eixo da prova
const RAIO_PILAR = 0.55;
const SOBRA = 0.15; // o asfalto da prova fica até 12 cm acima do chão medido debaixo do tabuleiro
const ATERRO = 3; // tabuleiro mais baixo que isso: rampa em aterro com muro

const mix = (a, b, t) => a + (b - a) * t;
// 0 → 1 com começo e fim suaves e inclinação máxima só 25% acima da média (a curva em S comum passa 50%)
const rampa = (t) => { const k = 0.2, v = 1 / (1 - k); if (t <= 0) return 0; if (t >= 1) return 1; return t < k ? v * t * t / (2 * k) : t > 1 - k ? 1 - v * (1 - t) ** 2 / (2 * k) : v * (t - k / 2); };

export function comEixos(pts) { // direção para a direita e metro acumulado em cada ponto
  let s = 0;
  return pts.map((p, i) => {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], l = Math.hypot(b.x - a.x, b.z - a.z) || 1;
    if (i) s += Math.hypot(p.x - pts[i - 1].x, p.z - pts[i - 1].z);
    return { ...p, s, rx: -(b.z - a.z) / l, rz: (b.x - a.x) / l };
  });
}

// viaduto: linha [[x, z], ...] no jogo → amostras a cada ~2 m com a altura do tabuleiro. perto(x, z) = distância ao eixo da
// prova; chao(x, z) = altura do chão. As pontas ficam no nível da rua que continua; sobre a prova, sempre GABARITO + VIGA
export function perfilDoViaduto({ linha, larg, perto, chao }) {
  let comp = 0; for (let i = 1; i < linha.length; i++) comp += Math.hypot(linha[i][0] - linha[i - 1][0], linha[i][1] - linha[i - 1][1]);
  const n = Math.max(8, Math.round(comp / 2)), pts = []; let k = 0, ac = 0;
  for (let i = 0; i <= n; i++) {
    const t = comp * i / n;
    for (;;) { const l = Math.hypot(linha[k + 1][0] - linha[k][0], linha[k + 1][1] - linha[k][1]); if (k >= linha.length - 2 || ac + l >= t) { const f = Math.min(1, (t - ac) / (l || 1)); pts.push({ x: mix(linha[k][0], linha[k + 1][0], f), z: mix(linha[k][1], linha[k + 1][1], f) }); break; } ac += l; k++; }
  }
  const P = comEixos(pts);
  for (const p of P) {
    const lados = [-larg / 2, -larg / 4, 0, larg / 4, larg / 2].map((d) => [p.x + p.rx * d, p.z + p.rz * d]);
    p.sobre = lados.some(([x, z]) => perto(x, z) < BEIRA + 0.5);
    p.chao = Math.max(...lados.map(([x, z]) => chao(x, z))); p.chaoMin = Math.min(...lados.map(([x, z]) => chao(x, z)));
  }
  const i0 = P.findIndex((p) => p.sobre), i1 = P.length - 1 - [...P].reverse().findIndex((p) => p.sobre), L = P.at(-1).s, y0 = P[0].chao + 0.06, y1 = P.at(-1).chao + 0.06;
  if (i0 < 0) return null; // não passa por cima da prova: não é daqui
  const reta = (s) => mix(y0, y1, s / L), preciso = Math.max(...P.slice(i0, i1 + 1).map((p) => p.chao)) + GABARITO + VIGA + SOBRA;
  const a = Math.max(0, i0 - 1), b = Math.min(P.length - 1, i1 + 1), ya = Math.max(preciso, reta(P[a].s)), yb = Math.max(preciso, reta(P[b].s));
  for (const p of P) {
    p.y = p.s <= P[a].s ? mix(y0, ya, rampa(p.s / (P[a].s || 1))) : p.s >= P[b].s ? mix(y1, yb, rampa((L - p.s) / (L - P[b].s || 1))) : mix(ya, yb, (p.s - P[a].s) / (P[b].s - P[a].s || 1));
    p.y = Math.max(p.y, p.chao + 0.06); p.h = p.y - p.chaoMin;
  }
  // vão livre: do primeiro ao último ponto alto; o resto é rampa em aterro
  let v0 = i0, v1 = i1; while (v0 > 1 && P[v0 - 1].h > ATERRO) v0--; while (v1 < P.length - 2 && P[v1 + 1].h > ATERRO) v1++;
  return { P, larg, v0, v1, comp: L, inclinacao: Math.max(...P.slice(1).map((p, i) => Math.abs(p.y - P[i].y) / (p.s - P[i].s || 1))), vao: Math.min(...P.slice(i0, i1 + 1).map((p) => p.y - VIGA - p.chao)) };
}

// apoios do vão: a cada 14 a 32 m, com todos os pilares fora da rua da prova, da calçada, do canal e das outras ruas
export function apoiosDoViaduto(v, { perto, livre }) {
  // desenhos de apoio, do preferido ao último: pórtico, dois pilares juntos, pilar único (com a rua de lado passando embaixo, o
  // pórtico largo não achava lugar e o tabuleiro da Diederichsen ficava 164 m no ar)
  const w = v.larg / 2, jeitos = [v.larg > 15 ? [-w + 2.2, 0, w - 2.2] : [-w + 2.6, w - 2.6], [-w / 2, w / 2], [-w / 4, w / 4], [0], [-w + 1.2, w - 1.2], [w / 2], [-w / 2]], out = [];
  const cabe = (p, col) => col.every((d) => { const x = p.x + p.rx * d, z = p.z + p.rz * d; return perto(x, z) >= LIVRE_PILAR + RAIO_PILAR && livre(x, z, RAIO_PILAR + 0.3); })
    && [0, 0.5, 1].every((t) => { const d = mix(col[0] - 1, col.at(-1) + 1, t); return perto(p.x + p.rx * d, p.z + p.rz * d) >= LIVRE_PILAR + 0.5; }); // a travessa desce 1 m abaixo da viga: também fica fora da prova
  const jeito = (p) => jeitos.find((c) => cabe(p, c));
  let ant = v.P[v.v0].s; const fim = v.P[v.v1].s;
  while (fim - ant > 32) {
    const c = v.P.slice(v.v0, v.v1 + 1).filter((p) => p.s > ant + 9 && p.s < fim - 9).map((p) => ({ ...p, colunas: jeito(p) })).filter((p) => p.colunas); if (!c.length) break;
    const dentro = c.filter((p) => p.s <= ant + 32), bons = dentro.filter((p) => p.s > ant + 16 && p.colunas === jeitos[0]), p = bons.at(-1) || dentro.at(-1) || c[0]; out.push(p); ant = p.s;
  }
  return out;
}

// canal: pedaços [[x, z, meia largura], ...] no jogo
export function distanciaAoCanal(canal, x, z) { // até a beira (negativo = dentro)
  let m = Infinity;
  for (const p of canal) {
    if (x < p.x0 - 12 || x > p.x1 + 12 || z < p.z0 - 12 || z > p.z1 + 12) continue;
    for (let i = 1; i < p.length; i++) {
      const a = p[i - 1], b = p[i], dx = b[0] - a[0], dz = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz || 1)));
      const d = Math.hypot(x - a[0] - dx * t, z - a[1] - dz * t) - mix(a[2], b[2], t); if (d < m) m = d;
    }
  }
  return m;
}
export function prepararCanal(pedacos, deDados) {
  return (pedacos || []).map((p) => {
    const q = p.map(([X, Z, m]) => [...deDados(X, Z), m]), xs = q.map((a) => a[0]), zs = q.map((a) => a[1]);
    return Object.assign(q, { x0: Math.min(...xs) - 5, x1: Math.max(...xs) + 5, z0: Math.min(...zs) - 5, z1: Math.max(...zs) + 5 });
  });
}
// máscara do recorte do chão: distância à beira do canal, 1 px = 1 m (0,5 = beira)
export function mascaraDoCanal(canal, folga = 0.25) {
  const x0 = Math.floor(Math.min(...canal.map((p) => p.x0))) - 6, x1 = Math.ceil(Math.max(...canal.map((p) => p.x1))) + 6, z0 = Math.floor(Math.min(...canal.map((p) => p.z0))) - 6, z1 = Math.ceil(Math.max(...canal.map((p) => p.z1))) + 6;
  const W = x1 - x0, H = z1 - z0, dados = new Uint8Array(W * H).fill(255);
  for (const p of canal) for (let i = 1; i < p.length; i++) {
    const [ax, az, am] = p[i - 1], [bx, bz, bm] = p[i], r = Math.max(am, bm) + 5, dx = bx - ax, dz = bz - az, l2 = dx * dx + dz * dz || 1;
    for (let v = Math.max(1, Math.floor(Math.min(az, bz) - r - z0)); v < Math.min(H - 1, Math.max(az, bz) + r - z0); v++) for (let u = Math.max(1, Math.floor(Math.min(ax, bx) - r - x0)); u < Math.min(W - 1, Math.max(ax, bx) + r - x0); u++) {
      const x = x0 + u + 0.5, z = z0 + v + 0.5, c = ((x - ax) * dx + (z - az) * dz) / l2, t = Math.max(0, Math.min(1, c));
      // na ponta o recorte acaba reto, na boca da galeria (e não em meio círculo, que abriria a rua)
      const alem = (i === 1 && c < 0) || (i === p.length - 1 && c > 1) ? Math.max(-c, c - 1) * Math.sqrt(l2) : 0;
      const d = Math.max(Math.hypot(x - ax - dx * t, z - az - dz * t) - mix(am, bm, t) - folga, alem ? alem - 0.1 : -9), q = Math.max(0, Math.min(255, Math.round(128 + d * 32)));
      if (q < dados[v * W + u]) dados[v * W + u] = q;
    }
  }
  return { dados, W, H, info: [x0, z0, W, H] };
}

export const verdeEm = (meia) => Math.max(0, Math.min(1, (meia - 2.6) / 1)); // 0 = parede de concreto, 1 = barranco de capim
const COR = { capim: 0x66753a, capimAlto: 0x7f8a49, capimPe: 0x47502f, concreto: 0xb7b2a6, concretoUmido: 0x6f7063, topo: 0xc9c4b8, boca: 0x15181a, asfalto: 0x3a3b3e };
const cores = Object.fromEntries(Object.entries(COR).map(([k, v]) => [k, new THREE.Color(v)]));

// dados: percurso.json da camada urbana (canal e viadutos); mundo: criarMundo; pista: PistaReal
export function prepararRibeirao({ dados, mundo, pista }) {
  const canal = prepararCanal(dados.canal, mundo.deDados), perto = (x, z) => pista.pertoDe(x, z, 40)?.dist ?? 99, linhas = (dados.viadutos || []).map((v) => ({ ...v, linha: v.p.map(([X, Z]) => mundo.deDados(X, Z)) }));
  let grupo = null, viadutos = [], tAgua = null; const soltar = [];
  const noViaduto = (x, z, folga) => linhas.some(({ linha, larg }) => {
    for (let i = 1; i < linha.length; i++) { const [ax, az] = linha[i - 1], [bx, bz] = linha[i], dx = bx - ax, dz = bz - az, c = ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1); if (c < -0.05 || c > 1.05) continue; const t = Math.max(0, Math.min(1, c)); if (Math.hypot(x - ax - dx * t, z - az - dz * t) < larg / 2 + folga) return true; } return false;
  });
  const api = {
    canal, get viadutos() { return viadutos; }, get grupo() { return grupo; },
    // lugar tomado pelo canal ou pelo viaduto (árvore, casa, poste, banco)
    ocupa: (x, z, folga = 0) => distanciaAoCanal(canal, x, z) < 0.7 + folga || noViaduto(x, z, 0.8 + folga),
    // livreDasRuas(x, z, folga): fora do leito das ruas da camada urbana (para os pilares)
    montar({ scene, livreDasRuas = () => true, piso = () => null, nivel = 0 }) {
      grupo = new THREE.Group(); grupo.name = 'ribeirao'; scene.add(grupo);
      const altura = (x, z) => mundo.altura(x, z), por = (m, mat, o = {}) => { const g = m.geometria?.() ?? m; if (!g) return null; const me = new THREE.Mesh(g, mat); Object.assign(me, o); g.computeBoundingSphere(); grupo.add(me); soltar.push(g); return me; };
      if (canal.length) {
        const mk = mascaraDoCanal(canal), tx = new THREE.DataTexture(mk.dados, mk.W, mk.H, THREE.RedFormat); tx.magFilter = tx.minFilter = THREE.LinearFilter; tx.unpackAlignment = 1; tx.needsUpdate = true; soltar.push(tx); mundo.abrir?.(tx, mk.info);
        tAgua = TX.agua(nivel > 1 ? 128 : 256); tAgua.repeat.set(1 / 5, 1 / 5); soltar.push(tAgua);
        const matAgua = new THREE.MeshStandardMaterial({ color: 0x4a5a4c, roughness: 0.16, metalness: 0.15, normalMap: tAgua, normalScale: new THREE.Vector2(0.22, 0.22) }); soltar.push(matAgua);
        // a grama da malha é desenhada com prioridade (polygonOffset -2/-4) e a lateral dela, vista de dentro do canal, sai preta:
        // a mureta precisa de prioridade maior
        const matCanal = matObra.clone(); Object.assign(matCanal, { polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -12 }); soltar.push(matCanal);
        for (const p of canal) montarCanal(p, altura, piso, por, matAgua, nivel, matCanal);
      }
      viadutos = linhas.map((v) => { const r = perfilDoViaduto({ linha: v.linha, larg: v.larg, perto, chao: altura }); return r && { ...r, asfaltoClaro: !canal.length, nome: v.nome, apoios: apoiosDoViaduto(r, { perto, livre: (x, z, f) => distanciaAoCanal(canal, x, z) > f + 0.4 && livreDasRuas(x, z, f) }) }; }).filter(Boolean);
      for (const v of viadutos) montarViaduto(v, por);
      return api;
    },
    // trechos do tabuleiro para a câmera não entrar neles (src/viaduto.js)
    tabuleiros: () => viadutos.flatMap(({ P, larg, v0, v1 }) => P.slice(v0, v1).map((a, i) => { const b = P[v0 + i + 1], r = larg / 2 + 1.2; return { ax: a.x, az: a.z, bx: b.x, bz: b.z, fa: a.y - VIGA, fb: b.y - VIGA, meia: larg / 2 + 0.6, x0: Math.min(a.x, b.x) - r, x1: Math.max(a.x, b.x) + r, z0: Math.min(a.z, b.z) - r, z1: Math.max(a.z, b.z) + r }; })),
    atualizar(t) { if (tAgua) tAgua.offset.set(t * 0.03 % 1, t * 0.05 % 1); },
    descartar() { grupo?.removeFromParent(); for (const o of soltar) o.dispose?.(); soltar.length = 0; grupo = null; tAgua = null; viadutos = []; }
  };
  return api;
}

function montarCanal(p, altura, piso, por, matAgua, nivel, matCanal) {
  const E = comEixos(p.map(([x, z, m]) => ({ x, z, m }))).filter((_, i, l) => i % 2 === 0 || i === l.length - 1);
  // beira: a altura do que encosta no canal, com a grama e a calçada da malha (15 a 20 cm acima do chão: a lateral delas aparecia
  // como uma faixa preta por cima da mureta)
  const lado = (e, sd) => Math.max(...[0.3, 0.9].map((a) => { const x = e.x + e.rx * sd * (e.m + a), z = e.z + e.rz * sd * (e.m + a), y = piso(x, z); return y === null ? altura(x, z) : Math.max(y - 0.12, altura(x, z)); }));
  for (const e of E) { e.hE = lado(e, -1); e.hD = lado(e, 1); }
  // a água corre lisa: a menor beira em volta, alisada
  E.forEach((e, i) => { const v = E.slice(Math.max(0, i - 5), i + 6); e.a0 = Math.min(...v.map((q) => Math.min(q.hE, q.hD))); });
  E.forEach((e, i) => { const v = E.slice(Math.max(0, i - 5), i + 6); e.y = v.reduce((t, q) => t + q.a0, 0) / v.length - FUNDO; });
  const C = cores, POR = 30; // pedaços de ~120 m: o que está atrás da câmera não é desenhado
  for (let k = 0; k < E.length - 1; k += POR) {
    const parte = E.slice(k, k + POR + 1), m = new Montador(), ag = [], uv = [];
    for (const sd of [-1, 1]) extrudar(m, sd < 0 ? parte : parte.slice().reverse(), (e) => {
      // capim: a beira ondula (moita alta) e desce em barranco; concreto: mureta e parede quase em pé
      const h = (sd < 0 ? e.hE : e.hD) - e.y, g = verdeEm(e.m), pe = mix(Math.max(0.6, e.m - 0.7), e.m * 0.42, g), v = (d) => d * sd, o = g * (Math.sin(e.s * 0.21 + sd) * Math.sin(e.s * 0.083 + 2) * 0.5 + 0.5);
      const k = (a, b) => a.clone().lerp(b, g), v1 = C.capim.clone().lerp(C.capimAlto, o);
      return [[v(e.m + 0.6), h - 0.7, k(C.concreto, C.capim)], [v(e.m + 0.6), h + mix(0.2, 0.04, g), k(C.topo, C.capim)], [v(e.m + 0.05), h + 0.2 - 0.08 * g + 0.12 * o, k(C.topo, v1)], [v(e.m), h + 0.14 - 0.08 * g + 0.1 * o, k(C.concreto, v1)],
        [v(mix(e.m, pe, 0.55)), h * mix(0.45, 0.6, g) + 0.12 * o, k(C.concreto, v1)], [v(mix(e.m, pe, 0.85)), 0.16 + 0.14 * o, k(C.concretoUmido, C.capimPe)], [v(pe), -0.3, k(C.concretoUmido, C.capimPe)]];
    });
    for (let i = 0; i < parte.length - 1; i++) {
      const a = parte[i], b = parte[i + 1], q = (e, d) => [e.x + e.rx * d * (e.m - 0.3), e.y, e.z + e.rz * d * (e.m - 0.3)];
      for (const [x, y, z] of [q(a, -1), q(a, 1), q(b, 1), q(a, -1), q(b, 1), q(b, -1)]) { ag.push(x, y, z); uv.push(x, z); }
    }
    if (nivel < 2) moitas(m, parte);
    if (k === 0) boca(m, parte[0], -1); if (k + POR >= E.length - 1) boca(m, parte.at(-1), 1);
    por(m, matCanal, { receiveShadow: true });
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(ag, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.computeVertexNormals();
    por(g, matAgua, { receiveShadow: true });
  }
}
// moitas de capim alto na beira do barranco (três folhas cruzadas, sorteio fixo pelo lugar)
function moitas(m, parte) {
  const C = cores;
  parte.forEach((e, i) => {
    if (!i || verdeEm(e.m) < 0.6) return;
    for (const sd of [-1, 1]) for (let k = 0; k < 2; k++) {
      const r = (q) => { const v = Math.sin(e.x * 12.9898 + e.z * 78.233 + k * 37.7 + sd * 11.1 + q * 5.3) * 43758.5453; return v - Math.floor(v); };
      const d = sd * (e.m - 0.5 + r(1) * 1.1), ao = r(2) * 3.6 - 1.8, x = e.x + e.rx * d + e.rz * ao, z = e.z + e.rz * d - e.rx * ao, y = e.y + (sd < 0 ? e.hE : e.hD) - e.y - 0.1, alt = 0.35 + r(3) * 0.45, w = 0.35 + r(4) * 0.35;
      for (let f = 0; f < 3; f++) { const a = r(5) * 3 + f * 1.05, cx = Math.cos(a) * w, cz = Math.sin(a) * w; m.tri([x - cx, y, z - cz], [x + cx, y, z + cz], [x + cx * 0.2, y + alt, z + cz * 0.2], C.capimPe, C.capim, C.capimAlto); }
    }
  });
}
// boca da galeria: parede de concreto com o vão escuro (sentido 1 = o canal acaba ali, -1 = começa)
function boca(m, e, sentido) {
  const fx = e.rz * -sentido, fz = -e.rx * -sentido, h = Math.max(e.hE, e.hD) + 0.32, C = cores; // para fora do canal
  const Q = (d, y, av) => [e.x + e.rx * d + fx * av, y, e.z + e.rz * d + fz * av], L = e.m + 0.6, vao = Math.max(0.5, e.m - 0.9), topo = e.y + Math.min(0.85, (h - e.y) * 0.65);
  m.quad(Q(-L, e.y - 0.4, 0), Q(L, e.y - 0.4, 0), Q(L, h, 0), Q(-L, h, 0), C.concretoUmido, C.concretoUmido, C.concreto, C.concreto);
  m.quad(Q(-L, h, 0), Q(L, h, 0), Q(L, h, 0.4), Q(-L, h, 0.4), C.topo); m.quad(Q(-L, h - 1, 0.4), Q(L, h - 1, 0.4), Q(L, h, 0.4), Q(-L, h, 0.4), C.concreto);
  m.quad(Q(-vao, e.y - 0.3, -0.04), Q(vao, e.y - 0.3, -0.04), Q(vao, topo, -0.04), Q(-vao, topo, -0.04), C.boca);
}

// v.umaMao: só um sentido da avenida (Meia de São Paulo, o lado da prova é outro tabuleiro): faixas pintadas no lugar da barreira do meio
export function montarViaduto(v, por) {
  const { P, larg, v0, v1 } = v, B = larg / 2, F = B + 0.4, m = new Montador(), C = CORES_OBRA, asf = v.umaMao || v.asfaltoClaro ? new THREE.Color(0x665f5d) : cores.asfalto, L = P.map((p) => ({ ...p }));
  const vao = L.slice(v0, v1 + 1), ater = [L.slice(0, v0 + 1), L.slice(v1)].filter((l) => l.length > 1);
  extrudar(m, L, () => [[-B, 0, asf], [B, 0, asf]]);
  const barreira = (sd) => [[sd * B, 0, C.barreira], [sd * (B + 0.16), 0.32, C.barreira], [sd * (B + 0.22), 0.85, C.barreira], [sd * F, 0.85, C.barreira]];
  for (const sd of [-1, 1]) {
    extrudar(m, vao, () => [...barreira(sd), [sd * F, -0.6, C.concreto], [sd * (F - 0.3), -0.6, C.laje], [sd * (F - 0.3), -0.25, C.laje]]);
    for (const a of ater) extrudar(m, a, (l) => [...barreira(sd), [sd * F, 0.1, C.muro], [sd * F, -Math.max(0.2, l.y - l.chaoMin) - 0.8, C.muroPe]]);
    for (const h of [1.0, 1.22]) extrudar(m, L, () => [[sd * (F - 0.12), h, C.metal], [sd * (F - 0.05), h, C.metal], [sd * (F - 0.05), h + 0.06, C.metal], [sd * (F - 0.12), h + 0.06, C.metal]]); // guarda-corpo
  }
  if (v.umaMao) for (const d of [-larg / 6, larg / 6]) for (let i = 1; i < L.length - 1; i += 4) extrudar(m, L.slice(i, i + 2), () => [[d - 0.08, 0.03, C.barreira], [d + 0.08, 0.03, C.barreira]]);
  else extrudar(m, L, () => [[-0.3, 0, C.barreira], [-0.12, 0.3, C.barreira], [-0.08, 0.8, C.barreira], [0.08, 0.8, C.barreira], [0.12, 0.3, C.barreira], [0.3, 0, C.barreira]]); // barreira central
  extrudar(m, vao, () => [[-(F - 0.3), -0.25, C.laje], [F - 0.3, -0.25, C.laje]]);
  const nv = Math.round(larg / 2.7);
  for (let i = 0; i < nv; i++) { const d = -B + (i + 0.5) * larg / nv; extrudar(m, vao, () => [[d - 0.1, -0.25, C.vigaAlma], [d - 0.1, -1.1, C.viga], [d - 0.3, -1.18, C.viga], [d - 0.3, -VIGA, C.viga], [d + 0.3, -VIGA, C.viga], [d + 0.3, -1.18, C.viga], [d + 0.1, -1.1, C.viga], [d + 0.1, -0.25, C.vigaAlma]]); }
  for (const [e, sent] of [[L[v0], 1], [L[v1], -1]]) { // encontro: a cortina que fecha o aterro
    const Q = (d, y) => [e.x + e.rx * d, y, e.z + e.rz * d];
    m.quad(Q(-F, e.chaoMin - 0.8), Q(F, e.chaoMin - 0.8), Q(F, e.y - 0.25), Q(-F, e.y - 0.25), C.muroPe, C.muroPe, C.concreto, C.concreto);
    m.caixa([e.x - e.rz * -sent * 0.5, e.y - VIGA - 0.35, e.z + e.rx * -sent * 0.5], [e.rx, e.rz], B, 0.35, 0.5, C.concretoEscuro);
  }
  for (let i = Math.max(2, v0 - 12); i < Math.min(P.length - 2, v1 + 12); i += 12) for (const sd of [-1, 1]) { // poste curvo na mureta, virado para o tabuleiro
    const p = P[i], Q = (d, h) => [p.x + p.rx * d * sd, p.y + h, p.z + p.rz * d * sd];
    m.caixa(Q(F - 0.1, 4.2), [p.rx, p.rz], 0.06, 3.4, 0.06, C.poste); m.caixa(Q(F - 0.75, 7.75), [p.rx, p.rz], 0.7, 0.05, 0.05, C.poste); m.caixa(Q(F - 1.6, 7.8), [p.rx, p.rz], 0.35, 0.07, 0.14, C.metal);
  }
  for (const a of v.apoios) {
    const topo = a.y - VIGA - 0.05, meio = (a.colunas[0] + a.colunas.at(-1)) / 2, larT = (a.colunas.at(-1) - a.colunas[0]) / 2 + 1;
    m.caixa([a.x + a.rx * meio, topo - 0.5, a.z + a.rz * meio], [a.rx, a.rz], larT, 0.5, 0.75, C.concretoEscuro);
    for (const d of a.colunas) { // pilar redondo de 12 lados
      const cx = a.x + a.rx * d, cz = a.z + a.rz * d, y0 = a.chaoMin - 0.8, N = 12;
      for (let i = 0; i < N; i++) { const p = (k) => [cx + Math.cos(k * 2 * Math.PI / N) * RAIO_PILAR, cz + Math.sin(k * 2 * Math.PI / N) * RAIO_PILAR], [x0, z0] = p(i), [x1, z1] = p(i + 1); m.quad([x0, y0, z0], [x0, topo - 0.9, z0], [x1, topo - 0.9, z1], [x1, y0, z1], C.muroPe, C.concreto, C.concreto, C.muroPe); }
    }
  }
  por(m, matObra, { castShadow: true, receiveShadow: true });
}
