// Pontes da prova sobre um rio de verdade (Maratona de Piracicaba: a prova atravessa o Rio Piracicaba duas vezes).
//
// Diferente do viaduto (src/viaduto.js), aqui a pista não sobe: é o chão que desce. A ponte vai da altura de uma margem à da outra, o Mundo Real
// deixa de nivelar o chão debaixo dela (`vaos` de criarMundo) e o rio aparece embaixo. Dois tipos, na ficha da prova (PROVAS, main.js):
//
//   pontesDoRio: [{ nome, tipo: 'concreto' | 'pensil', de: [lat, lon], ate: [lat, lon] }]    as pontas são as da ponte no OpenStreetMap
//
//   concreto: a obra do viaduto do jogo (vigas, pilares na água, barreira, guarda-corpo e postes) com a rua e a calçada inteiras;
//   pensil:   piso de tábuas da largura da rua (sem calçada), duas torres de ferro, cabos de aço, pendurais e guarda-corpo. O corredor não sai
//             pelo guarda-corpo. Cor e largura são estimativa (docs/auditoria-ruas/MARATONA-PIRACICABA.md).
//
// Nada fica na altura da cabeça: a travessa mais baixa da torre está 6 m acima do piso.
import * as THREE from 'three';
import { construirViadutos, Montador, extrudar, matObra } from './viaduto.js';
import { direita } from './pista.js';

const PERTO = 25; // m: a ponta da ponte no mapa e o traçado da prova
export const PENSIL = { piso: 4.55, guarda: 4.1, cabo: 4.95, torre: 9.2, travessas: [6, 8.7], meio: 1.7, recuo: 14, pendural: 3, funil: 14 };

// passagens da prova por um ponto: o metro mais perto de cada uma
export function passagens(pista, x, z, raio = PERTO) {
  const out = [];
  for (let s = 0; s <= pista.total; s += 1) {
    const q = pista.em(s), d = Math.hypot(q.x - x, q.z - z); if (d > raio) continue;
    const u = out[out.length - 1]; if (u && s - u.ate <= 3) { u.ate = s; if (d < u.d) { u.d = d; u.s = s; } } else out.push({ s, d, ate: s });
  }
  return out;
}
// [{ nome, tipo, s0, s1 }] em metros da prova, em ordem; a prova pode passar mais de uma vez pela mesma ponte
export function pontesDaProva(pista, lista) {
  if (!lista?.length || !Number.isFinite(pista?.total)) return [];
  const out = [];
  for (const p of lista) {
    const a = pista.paraLocal(...p.de), b = pista.paraLocal(...p.ate), L = Math.hypot(a.x - b.x, a.z - b.z);
    for (const u of passagens(pista, a.x, a.z)) for (const v of passagens(pista, b.x, b.z)) { const c = Math.abs(u.s - v.s); if (c > L * 0.7 && c < L * 1.4) out.push({ nome: p.nome, tipo: p.tipo, s0: Math.min(u.s, v.s), s1: Math.max(u.s, v.s) }); }
  }
  return out.sort((a, b) => a.s0 - b.s0);
}
export const naPonte = (pontes, s, folga = 0) => pontes.find((p) => s >= p.s0 - folga && s <= p.s1 + folga) || null;
// até onde o corredor vai para os lados: na pênsil, o guarda-corpo (com um funil nas cabeceiras, para não empurrar de uma vez)
export function limiteLateral(pontes, s) {
  let m = Infinity;
  for (const p of pontes) if (p.tipo === 'pensil') { const f = Math.max(0, p.s0 - s, s - p.s1); if (f < PENSIL.funil) m = Math.min(m, PENSIL.guarda + (7.6 - PENSIL.guarda) * f / PENSIL.funil); }
  return m;
}
// o que fica ao lado da rua some na ponte: na pênsil não há nem calçada
export const foraDaPonte = (pontes, s, d) => { const p = naPonte(pontes, s); return !!p && Math.abs(d) > (p.tipo === 'pensil' ? PENSIL.guarda : 7.6); };

// janelas na torcida para ver o rio (vistaDoRio na ficha da prova): onde a água corre a menos de 32 m da rua, 75 m sem grade a cada 120 m.
// naAgua(x, z) = há água desenhada ali. Devolve [[s0, s1, lado]]
export const JANELA_RIO = { d0: 12, d1: 32, gente: 45, aberta: 75, minimo: 40 };
export function vistasDoRio(pista, naAgua) {
  const out = [], J = JANELA_RIO;
  for (const lado of [-1, 1]) {
    const trechos = [];
    for (let s = 0; s <= pista.total; s += 10) {
      const q = pista.em(s), [rx, rz] = direita(q.ang); let perto = false;
      for (let d = J.d0; d <= J.d1 && !perto; d += 4) perto = naAgua(q.x + rx * lado * d, q.z + rz * lado * d);
      if (!perto) continue; const u = trechos[trechos.length - 1]; if (u && s - u[1] <= 20) u[1] = s; else trechos.push([s, s]);
    }
    for (const [a, b] of trechos) if (b - a >= J.minimo) for (let s = b - a < J.gente + J.aberta ? a : a + J.gente; s < b; s += J.gente + J.aberta) out.push([s, Math.min(b, s + J.aberta), lado]);
  }
  return out;
}

const cor = (h) => new THREE.Color(h);
const FERRO = cor(0x5d6a70), FERRO2 = cor(0x465157), CABO = cor(0x30363a), MADEIRA = [0x9a7148, 0x8d6540, 0xa57b50, 0x84603d].map(cor), CORRIMAO = cor(0x6f4d2f), FRESTA = cor(0x4a3521), BASE = cor(0xb9b3a7);
export const matTabua = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.85, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -12 });

// altura do cabo principal sobre o piso, em s: das cabeceiras às torres em linha reta, parábola entre as torres
export function alturaDoCabo(p, s) {
  const a = p.s0 + PENSIL.recuo, b = p.s1 - PENSIL.recuo;
  if (s < a) return Math.max(0, PENSIL.torre * (s - p.s0) / PENSIL.recuo); if (s > b) return Math.max(0, PENSIL.torre * (p.s1 - s) / PENSIL.recuo);
  const u = (2 * s - a - b) / (b - a); return PENSIL.meio + (PENSIL.torre - PENSIL.meio) * u * u;
}

function pensil(p, pista, altura) {
  const m = new Montador(), piso = new Montador(), L = [];
  const linha = (s) => { const q = pista.em(s), [rx, rz] = direita(q.ang); return { x: q.x, y: q.y, z: q.z, rx, rz, ang: q.ang, s }; };
  const n = Math.round((p.s1 - p.s0) / 2); for (let k = 0; k <= n; k++) L.push(linha(p.s0 + (p.s1 - p.s0) * k / n));
  // tábuas atravessadas, de 50 cm, com o tom variando
  for (let i = 0; i < L.length - 1; i++) for (let t = 0; t < 4; t++) {
    const A = L[i], B = L[i + 1], P = (u, d) => [A.x + (B.x - A.x) * u + (A.rx + (B.rx - A.rx) * u) * d, A.y + (B.y - A.y) * u + 0.05, A.z + (B.z - A.z) * u + (A.rz + (B.rz - A.rz) * u) * d];
    const c = MADEIRA[(i * 7 + t * 3) % 4], W = PENSIL.piso; piso.quad(P(t / 4, -W), P(t / 4, W), P((t + 0.93) / 4, W), P((t + 0.93) / 4, -W), c); piso.quad(P((t + 0.93) / 4, -W), P((t + 0.93) / 4, W), P((t + 1) / 4, W), P((t + 1) / 4, -W), FRESTA); // (a fresta é escura, e não um vão: o asfalto da prova passa por baixo)
  }
  for (const k of [-1, 1]) {
    const barra = (d, h, l, a, c) => extrudar(m, L, () => [[k * (d - l), h - a, c], [k * (d - l), h + a, c], [k * (d + l), h + a, c], [k * (d + l), h - a, c], [k * (d - l), h - a, c]]);
    barra(PENSIL.piso + 0.05, -0.28, 0.09, 0.3, FERRO); // longarina de ferro
    barra(PENSIL.piso, 1.12, 0.07, 0.05, CORRIMAO); for (const h of [0.35, 0.72]) barra(PENSIL.piso, h, 0.025, 0.025, CABO); // corrimão e cabos do guarda-corpo
    const C = PENSIL.cabo, r = 0.075; extrudar(m, L, (l) => { const h = alturaDoCabo(p, l.s); return [[k * C - r, h - r, CABO], [k * C - r, h + r, CABO], [k * C + r, h + r, CABO], [k * C + r, h - r, CABO], [k * C - r, h - r, CABO]]; });
    for (const l of L) { const h = alturaDoCabo(p, l.s); m.caixa([l.x + l.rx * k * PENSIL.piso, l.y + 0.55, l.z + l.rz * k * PENSIL.piso], [l.rx, l.rz], 0.045, 0.58, 0.045, CORRIMAO); // montante
      if (h > 0.4) m.caixa([l.x + l.rx * k * C, l.y - 0.1 + h / 2, l.z + l.rz * k * C], [l.rx, l.rz], 0.022, h / 2 + 0.1, 0.022, CABO); } // pendural
  }
  extrudar(m, L, () => [[-PENSIL.piso, -0.05, FERRO2], [PENSIL.piso, -0.05, FERRO2]]); // fundo do piso
  for (let i = 0; i < L.length; i += 2) { const l = L[i]; m.caixa([l.x, l.y - 0.32, l.z], [l.rx, l.rz], PENSIL.cabo + 0.1, 0.13, 0.08, FERRO2); } // transversinas
  // torres: dois pés que descem até o leito do rio, sapata de concreto, travessas no alto
  for (const s of [p.s0 + PENSIL.recuo, p.s1 - PENSIL.recuo]) {
    const l = linha(s);
    for (const k of [-1, 1]) { const x = l.x + l.rx * k * (PENSIL.cabo + 0.25), z = l.z + l.rz * k * (PENSIL.cabo + 0.25), pe = Math.min(l.y - 2, altura(x, z)) - 0.8, h = l.y + PENSIL.torre + 0.35 - pe;
      m.caixa([x, pe + h / 2, z], [l.rx, l.rz], 0.2, h / 2, 0.24, FERRO); m.caixa([x, pe + 1, z], [l.rx, l.rz], 0.8, 1.3, 1, BASE); m.caixa([x, l.y + PENSIL.torre + 0.4, z], [l.rx, l.rz], 0.32, 0.1, 0.36, FERRO2); }
    for (const h of PENSIL.travessas) m.caixa([l.x, l.y + h, l.z], [l.rx, l.rz], PENSIL.cabo + 0.2, 0.17, 0.14, FERRO);
  }
  // cabeceiras: muro de concreto onde o barranco acaba e o bloco em que o cabo é preso
  for (const [s, sen] of [[p.s0, 1], [p.s1, -1]]) { const l = linha(s); m.caixa([l.x, l.y - 1.7, l.z], [l.rx, l.rz], PENSIL.cabo + 0.5, 1.6, 0.5, BASE); for (const k of [-1, 1]) m.caixa([l.x + l.rx * k * PENSIL.cabo - (-l.rz) * sen * 0.2, l.y + 0.1, l.z + l.rz * k * PENSIL.cabo - l.rx * sen * 0.2], [l.rx, l.rz], 0.45, 0.5, 0.6, BASE); }
  const g = new THREE.Group(), a = new THREE.Mesh(m.geometria(), matObra), b = new THREE.Mesh(piso.geometria(), matTabua); a.castShadow = a.receiveShadow = b.receiveShadow = true; g.add(a, b); return g;
}

// a outra pista da mesma avenida em cima do rio: a malha de ruas só desenha o asfalto dela. Aqui entram guarda-corpo de concreto, caixão e pilares.
// ruas: [{ P: [[x, z]], y, w }] da malha; distancia(x, z) = até a prova. A que é a rua da própria prova fica de fora (já tem a obra dela)
export const VIZINHA = { propria: 9, longe: 320, vao: 1.5, pilar: 18, guarda: 0.85, caixao: 0.95 };
export function pontesVizinhas(ruas, altura, distancia) {
  return ruas.filter(({ P, y }) => {
    const k = P.length >> 1, d = P.length > 1 ? distancia(...P[k]) : 0;
    return d > VIZINHA.propria && d < VIZINHA.longe && P.some(([x, z], i) => y[i] - altura(x, z) > VIZINHA.vao);
  });
}
function vizinha({ P, y, w }, altura) {
  const m = new Montador(), V = VIZINHA, b = w / 2, c = cor(0xcfc9bd), c2 = cor(0xa8a297), acc = [0];
  const L = P.map(([x, z], i) => { const a = P[Math.max(0, i - 1)], q = P[Math.min(P.length - 1, i + 1)], l = Math.hypot(q[0] - a[0], q[1] - a[1]) || 1; if (i) acc.push(acc[i - 1] + Math.hypot(x - P[i - 1][0], z - P[i - 1][1])); return { x, z, y: y[i], rx: -(q[1] - a[1]) / l, rz: (q[0] - a[0]) / l }; });
  for (const k of [-1, 1]) extrudar(m, L, () => [[k * b, 0, c], [k * (b + 0.08), V.guarda, c], [k * (b + 0.3), V.guarda, c], [k * (b + 0.3), -0.45, c], [k * (b - 0.9), -V.caixao, c2]]);
  extrudar(m, L, () => [[-(b - 0.9), -V.caixao, c2], [b - 0.9, -V.caixao, c2]]);
  const T = acc[acc.length - 1], n = Math.max(1, Math.round(T / V.pilar));
  for (let j = 1; j < n; j++) { const i = acc.findIndex((t) => t >= T * j / n), l = L[i], pe = altura(l.x, l.z) - 1, topo = l.y - V.caixao; if (topo - pe > 2) m.caixa([l.x, (topo + pe) / 2, l.z], [l.rx, l.rz], b * 0.42, (topo - pe) / 2, 0.55, c2); }
  const o = new THREE.Mesh(m.geometria(), matObra); o.castShadow = o.receiveShadow = true; o.name = 'ponte vizinha'; return o;
}
// (x, z) em cima do piso de uma ponte da malha: árvore e poste do cenário não atravessam
export function sobPonteVizinha(ruas, x, z, folga = 0) {
  for (const { P, w } of ruas) for (let i = 0; i < P.length - 1; i++) {
    const [ax, az] = P[i], dx = P[i + 1][0] - ax, dz = P[i + 1][1] - az, t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1)));
    if (Math.hypot(x - ax - dx * t, z - az - dz * t) < w / 2 + folga) return true;
  }
  return false;
}

// altura(x, z) = chão do Mundo Real (leito do rio debaixo da ponte); vizinhas = pontes da malha de ruas (pontesDaMalha)
export function construirPontes({ pista, pontes, amostras, altura, osm = null, vizinhas = [] }) {
  if (!pontes.length) return null;
  const g = new THREE.Group(); g.name = 'pontes';
  const deConcreto = pontes.filter((p) => p.tipo !== 'pensil');
  if (deConcreto.length) {
    // a obra do viaduto mede "quanto a pista subiu"; aqui a pista não sobe e a medida é o vão até o chão de baixo
    const fundo = (s) => { const p = pista.em(s); return naPonte(deConcreto, s) ? Math.max(0, p.y - altura(p.x, p.z)) : 0; };
    const pv = { total: pista.total, s: pista.s, x: pista.x, z: pista.z, elev: Array.from(pista.s, fundo), elevacao: fundo, em: (s) => pista.em(s), segmentosPerto: (x, z) => pista.segmentosPerto(x, z) };
    const o = construirViadutos({ pista: pv, amostras, osm: osm ? { ruas: osm.ruas } : null }); if (o) g.add(o);
  }
  for (const p of pontes) if (p.tipo === 'pensil') g.add(pensil(p, pista, altura));
  for (const r of pontesVizinhas(vizinhas, altura, (x, z) => pista.pertoDe(x, z, VIZINHA.longe).dist)) g.add(vizinha(r, altura));
  return g;
}
