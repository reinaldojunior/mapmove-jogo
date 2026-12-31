// Pista de skate: só contas (sem tela), para poder ser testada sozinha. Metros no canto da pista: u = largura (oeste → leste), v = comprimento
// (norte → sul), y = altura do piso. Réplica da pista do parque, medida na vista aérea e nas fotos: rampas curvas nas duas pontas, plataforma ao
// norte com escada entre dois corrimãos, rampa lisa e mureta de cada lado; no meio a pirâmide com dois caixotes; caixotes baixos a leste, rampa com
// mureta a oeste, trilho baixo e hidrante. Rumo a: 0 = norte (−v), cresce para a direita.
import { criarManobras, TRIO } from './manobras.js';
export const LARG = 21.6, COMP = 41.1, CANTO = [-747.26, 90.57], EU = [0.98724, -0.15934], EV = [0.15934, 0.98724], ROT = Math.atan2(EU[1], EU[0]);
export const paraMundo = (u, v) => [CANTO[0] + u * EU[0] + v * EV[0], CANTO[1] + u * EU[1] + v * EV[1]], daPista = (x, z) => { const a = x - CANTO[0], b = z - CANTO[1]; return [a * EU[0] + b * EU[1], a * EV[0] + b * EV[1]]; };

// ─── relevo ───
const lim = (x, a, b) => Math.max(a, Math.min(b, x)), RAIO = 2.3, ALTO = 1.9, CURVA = Math.sqrt(RAIO ** 2 - (RAIO - ALTO) ** 2), PI = Math.PI, volta = (a) => ((a + PI) % (2 * PI) + 2 * PI) % (2 * PI) - PI;
export const M = { ALTO, CURVA, NORTE: 1.3, plat: { u0: 5.8, u1: 15.9, v0: 1.3 + Math.sqrt(1.3 ** 2 - 0.35 ** 2), r: 1.3, v1: 7.8, v2: 11.2, h: 0.95, m0: 5 }, escada: [9.4, 12.2], degrau: { t: 0.4, h: 0.14 }, mureta: 0.42, muretas: [[5.8, 6.8], [14.9, 15.9]],
  pir: { u0: 9, u1: 13.2, ra: 21.9, v0: 24.7, v1: 27.2, rb: 30, h: 0.6 }, oeste: { b: 6.2, u0: 7.6, u1: 9, v0: 21.6, v1: 29.2, h: 0.88 }, leste: { u0: 13.2, u1: 14.5, v0: 21.6, d: 23.6, v1: 29.2, h: 0.88, hd: 0.42 }, miolo: { u0: 10.7, u1: 11.4, v0: 25.4, v1: 29, h: 0.3 },
  baixos: [[19, 20.4, 12, 17.6, 0.52], [17.2, 19, 13, 16.6, 0.3]], lado: { m: 0.6, u0: 1.8, u1: 4.6, ra: 13.2, v0: 15.4, v1: 18.2, rb: 20.4, h: 0.6, a: 0.34, f: 0.35, cano: [[3.2, 1.02, 18.1], [3.2, 1.02, 15.4], [3.2, 0.42, 12.5]] }, cano: { u: 18.2, v0: 24, v1: 29, h: 0.42 }, meio: { u0: 0.65, u1: 0.95, v0: 26, v1: 29.4, h: 0.16 }, hidrante: [16.7, 19.9], placa: { u: 17.9, w: 1.15, d0: -0.25, y1: 1.76 } };
export const borda = (u) => (u < 8.6 ? 39.2 : u > 11.4 ? 41.1 : 39.2 + (u - 8.6) / 2.8 * 1.9), SUL = (u) => borda(u) - 1.25;
const curva = (d, dir, gu = 0) => { if (d <= 0) return [0, 0, 0, 'q']; if (d >= CURVA) return [ALTO, 0, 0, 'd']; const r = Math.sqrt(RAIO * RAIO - d * d), k = d / r; return [RAIO - r, k * gu, k * dir, 'q']; };
// atrás da plataforma a rampa do norte nasce no nível dela (nas fotos não há vala entre as duas): t = 0 no pé (v0), 1 na boca
export const fundo = (t) => { const p = M.plat, a = t * Math.asin((p.v0 - M.NORTE) / p.r); return [p.v0 - Math.sin(a) * p.r, p.h + p.r - Math.cos(a) * p.r]; };
const trap = (v, { ra, v0, v1, rb, h }) => (v < ra || v > rb ? null : v < v0 ? [h * (v - ra) / (v0 - ra), h / (v0 - ra)] : v > v1 ? [h * (rb - v) / (rb - v1), -h / (rb - v1)] : [h, 0]); // sobe, topo e desce
const caixote = (a, b, c, d, h) => (u, v) => (u < a || u > b || v < c || v > d ? null : [h, 0, 0]);
// placa inclinada de topo redondo, encostada na rampa do sul: d = metros para dentro da rampa; meia = meia largura naquela altura
{ const p = M.placa; p.d1 = Math.sqrt(RAIO ** 2 - (RAIO - p.y1) ** 2); p.k = p.y1 / (p.d1 - p.d0); p.L = Math.hypot(p.y1, p.d1 - p.d0); }
export const naPlaca = (d) => { const p = M.placa; return p.k * (d - p.d0); };
const meiaPlaca = (d) => { const p = M.placa, s = (d - p.d0) / (p.d1 - p.d0) * p.L - (p.L - p.w); return s <= 0 ? p.w : Math.sqrt(Math.max(0, p.w ** 2 - s * s)); };
const altoCurva = (d) => (d <= 0 ? 0 : RAIO - Math.sqrt(RAIO * RAIO - Math.min(d, CURVA) ** 2)), altoPlaca = (u, d) => { const c = altoCurva(d), t = lim(1 - (Math.abs(u - M.placa.u) - meiaPlaca(d)) / 0.25, 0, 1); return c + Math.max(0, naPlaca(d) - c) * t; }; // a lateral vira um degrau macio de 25 cm, para a roda não prender
const zona = (u, v) => { const l = Math.abs(u - M.placa.u); return v < 30 ? '' : l < 0.9 ? 'placa' : l > 1.05 ? 'curva' : ''; }; // transfer: sai de uma e cai na outra
const PECAS = [
  (u, v) => { const d = v - SUL(18) + CURVA; if (d < M.placa.d0 || d > M.placa.d1 || Math.abs(u - M.placa.u) > M.placa.w + 0.25) return null; const h = altoPlaca(u, d), e = 0.02; return h > altoCurva(d) + 1e-4 ? [h, (altoPlaca(u + e, d) - altoPlaca(u - e, d)) / (2 * e), (altoPlaca(u, Math.min(d + e, M.placa.d1)) - altoPlaca(u, d - e)) / (Math.min(e, M.placa.d1 - d) + e), 'q', true] : null; },
  (u, v) => curva(M.NORTE + CURVA - v, -1), (u, v) => curva(v - SUL(u) + CURVA, 1, u > 8.6 && u < 11.4 ? -1.9 / 2.8 : 0),
  (u, v) => { const p = M.plat, d = p.v0 - v; if (u < p.u0 || u > p.u1 || d <= 0) return null; if (v <= M.NORTE) return [ALTO, 0, 0, 'd']; const r = Math.sqrt(p.r * p.r - d * d); return [p.h + p.r - r, 0, -d / r, 'q']; },
  (u, v) => { const p = M.plat; if (u < p.u0 || u > p.u1 || v < p.v0 || v > p.v2 + 0.15) return null; let h = v < p.v1 ? p.h : p.h * Math.max(0, 1 - (v - p.v1) / (p.v2 - p.v1)), g = v < p.v1 || v > p.v2 ? 0 : -p.h / (p.v2 - p.v1); if (v > p.v1 && v < p.v2 && u > M.escada[0] && u < M.escada[1]) { const q = M.degrau, e = p.v1 + q.t; if (v < e) { h = p.h - q.h; g = 0; } else { g = -(p.h - 2 * q.h) / (p.v2 - e); h = -g * (p.v2 - v); } } if (v > p.m0 && M.muretas.some(([a, b]) => u >= a && u <= b)) h += M.mureta; else if (v > p.v2) return null; return [h, 0, g]; },
  (u, v) => { const p = M.pir, m = M.miolo, t = u < p.u0 || u > p.u1 ? null : trap(v, p); return t && [t[0] + (u > m.u0 && u < m.u1 && v > m.v0 && v < m.v1 ? m.h : 0), 0, t[1]]; },
  (u, v) => { const c = M.oeste; return u < c.b || u > c.u1 || v < c.v0 || v > c.v1 ? null : u < c.u0 ? [c.h * (u - c.b) / (c.u0 - c.b), c.h / (c.u0 - c.b), 0] : [c.h, 0, 0]; },
  (u, v) => { const c = M.leste; return u < c.u0 || u > c.u1 || v < c.v0 || v > c.v1 ? null : v < c.d ? [c.hd * (v - c.v0) / (c.d - c.v0), 0, c.hd / (c.d - c.v0)] : [c.h, 0, 0]; },
  (u, v) => { const c = M.lado, t = u < c.m || u > c.u1 ? null : trap(v, c); return t && (u < c.u0 && arqueada(v) ? [arqueada(v), 0, t[1]] : u < c.u0 ? null : [t[0], 0, t[1]]); },
  ...M.baixos.map((b) => caixote(...b)), caixote(M.meio.u0, M.meio.u1, M.meio.v0, M.meio.v1, M.meio.h)];
export function arqueada(v) { const c = M.lado; return v < c.ra + c.f - 1e-6 || v > c.rb - c.f + 1e-6 ? 0 : trap(v, c)[0] + c.a; } // mureta do lado oeste: acompanha a rampa, mais alta que ela
export function relevo(u, v) { let m = [0, 0, 0, '']; for (const f of PECAS) { const r = f(u, v); if (r && r[0] > m[0]) m = r; } return m; }
export const alturaPista = (x, z) => { const [u, v] = daPista(x, z); return u < 0 || u > LARG || v < 0 || v > borda(u) ? null : 0.06 + relevo(u, v)[0]; };

// onde dá para deslizar: linhas [u, y, v]
const nm = M.plat, mt = (u) => [[u, nm.h + M.mureta, nm.m0], [u, nm.h + M.mureta, nm.v1], [u, M.mureta, nm.v2]], lipS = [0.3, 8.6, 11.4, LARG - 0.3].map((u) => [u, ALTO, SUL(u)]), reta = (u, y, v0, v1) => ({ tipo: 'borda', p: [[u, y, v0], [u, y, v1]] }), O = M.oeste, L = M.leste, W = M.lado;
export const TRILHOS = [
  ...M.escada.map((u) => ({ tipo: 'cano', nome: 'corrimão', p: [[u, nm.h + 0.62, nm.v1 - 0.8], [u, nm.h + 0.62, nm.v1], [u, 0.62, nm.v2 + 0.1]] })), { tipo: 'cano', p: [[M.cano.u, M.cano.h, M.cano.v0], [M.cano.u, M.cano.h, M.cano.v1]] }, { tipo: 'cano', p: W.cano },
  ...[5.8, 6.8, 14.9, 15.9].map((u) => ({ tipo: 'borda', p: mt(u) })), reta(O.u0, O.h, O.v0, O.v1), reta(O.u1, O.h, O.v0, O.v1), reta(L.u0, L.h, L.d, L.v1), reta(L.u1, L.h, L.d, L.v1), { tipo: 'borda', p: [[11.05, 0.9, 25.4], [11.05, 0.9, 27.2], [11.05, 0.9 - 0.6 * 1.8 / 2.8, 29]] },
  reta(19, 0.52, 12, 17.6), reta(17.2, 0.3, 13, 16.6), { tipo: 'borda', p: [W.ra + W.f, W.v0, W.v1, W.rb - W.f].map((v) => [W.u0, arqueada(v), v]) }, reta(0.8, M.meio.h, M.meio.v0, M.meio.v1),
  { tipo: 'lip', p: [[0.3, ALTO, M.NORTE], [LARG - 0.3, ALTO, M.NORTE]] }, { tipo: 'lip', p: lipS }];
for (const t of TRILHOS) { t.s = [0]; for (let i = 1; i < t.p.length; i++) t.s.push(t.s[i - 1] + Math.hypot(...t.p[i].map((a, k) => a - t.p[i - 1][k]))); t.L = t.s.at(-1); }
export function noTrilho(t, s) { let i = 1; while (i < t.p.length - 1 && s > t.s[i]) i++; const k = lim((s - t.s[i - 1]) / (t.s[i] - t.s[i - 1]), 0, 1), a = t.p[i - 1], b = t.p[i], l = t.s[i] - t.s[i - 1]; return { u: a[0] + (b[0] - a[0]) * k, y: a[1] + (b[1] - a[1]) * k, v: a[2] + (b[2] - a[2]) * k, d: b.map((q, j) => (q - a[j]) / l) }; }
function trilhoPerto(o, alcance = 0.85) { let m = null; for (const t of TRILHOS) for (let i = 1; i < t.p.length; i++) { const [a, b] = [t.p[i - 1], t.p[i]], du = b[0] - a[0], dv = b[2] - a[2], k = lim(((o.u - a[0]) * du + (o.v - a[2]) * dv) / (du * du + dv * dv), 0, 1), d = Math.hypot(o.u - a[0] - du * k, o.v - a[2] - dv * k), y = a[1] + (b[1] - a[1]) * k; if (d < alcance && o.y - y > -0.45 && o.y - y < 0.75 && (!m || d < m.d)) m = { d, t, s: t.s[i - 1] + k * (t.s[i] - t.s[i - 1]) }; } return m; }

// ─── manobras: a direção da alavanca escolhe (n = parado, c/b = cima/baixo, e/d = esquerda/direita) ───
export const dir8 = (x, y) => (Math.hypot(x, y) < 0.4 ? 'n' : ['d', 'cd', 'c', 'ce', 'e', 'be', 'b', 'bd'][Math.round(Math.atan2(y, x) / (PI / 4) + 8) % 8]);
// rola = voltas no eixo comprido, gira = voltas deitado, tomba = voltas de ponta
const F = (nome, pts, rola, gira = 0, tomba = 0, t = 0.5) => ({ nome, pts, rola, gira, tomba, t });
export const FLIPS = { n: F('Kickflip', 100, 1), e: F('Kickflip', 100, 1), d: F('Heelflip', 100, -1), c: F('Impossible', 200, 0, 0, 1, 0.55), b: F('Pop Shove-it', 100, 0, -0.5, 0, 0.42), be: F('360 Flip', 400, 1, -1, 0, 0.62), bd: F('Varial Heelflip', 300, -1, 0.5, 0, 0.55), ce: F('Hardflip', 300, 1, 0.5, 0, 0.55), cd: F('Inward Heelflip', 350, -1, -0.5, 0, 0.55) }, DUPLO = F('Double Kickflip', 300, 2, 0, 0, 0.72), TRIPLO = F('Triple Kickflip', 1500, 3, 0, 0, 0.85);
export const GRABS = { n: { nome: 'Mute', pts: 150 }, d: { nome: 'Indy', pts: 150 }, e: { nome: 'Melon', pts: 150 }, c: { nome: 'Nosegrab', pts: 200 }, b: { nome: 'Tailgrab', pts: 200 }, ce: { nome: 'Method', pts: 300 }, cd: { nome: 'Rocket Air', pts: 300 }, be: { nome: 'Stalefish', pts: 300 }, bd: { nome: 'Benihana', pts: 350 } }, ESPECIAIS = { c: { nome: 'Christ Air', pts: 2500 }, b: { nome: 'McTwist', pts: 4000, inverte: true } };
// gira = prancha atravessada, pico = nariz para cima (+) ou para baixo (−), desl = qual ponta fica no trilho
const G = (nome, pts, gira = 0, pico = 0, desl = 0) => ({ nome, pts, gira, pico, desl });
export const GRINDS = { n: G('50-50', 100), c: G('Nosegrind', 150, 0, -0.3, -0.2), b: G('5-0', 150, 0, 0.3, 0.2), e: G('Boardslide', 200, 1.571), d: G('Lipslide', 200, -1.571), ce: G('Crooked', 250, 0.42, -0.28, -0.2), cd: G('Overcrook', 250, -0.42, -0.28, -0.2), be: G('Smith', 250, 0.35, 0.3, 0.2), bd: G('Feeble', 250, -0.35, 0.3, 0.2) }, NA_BORDA = { e: G('Noseslide', 200, 1.571, 0, -0.33), d: G('Tailslide', 200, -1.571, 0, 0.33) }, PARADAS = { n: { nome: 'Axle Stall', pts: 200 }, e: { nome: 'Rock to Fakie', pts: 200 }, d: { nome: 'Rock to Fakie', pts: 200 }, b: { nome: 'Tail Stall', pts: 250 }, c: { nome: 'Handplant', pts: 500 }, ce: { nome: 'Handplant', pts: 500 }, cd: { nome: 'Handplant', pts: 500 }, be: { nome: 'Tail Stall', pts: 250 }, bd: { nome: 'Tail Stall', pts: 250 } };
export const LETRAS = [['P', 3, 3.1, 1.5], ['A', 9.4, 2.2, 8.6], ['R', 8.3, 1.9, 25.6], ['Q', 18.2, 1.35, 26.5], ['U', 16.4, 3.1, 39.6], ['E', 3.2, 2.0, 16.8]];
export const METAS = [['pts1', 'Fazer 5.000 pontos'], ['pts2', 'Fazer 20.000 pontos'], ['combo', 'Um combo de 5.000 pontos'], ['corr', 'Deslizar no corrimão da escada'], ['letras', 'Juntar as letras P-A-R-Q-U-E'], ['alto', 'Voar 2 metros acima da rampa'], ['parede', 'Andar ou bater na parede'], ['vaos', 'Passar por 3 vãos diferentes numa volta']];

const GAR = 10.5, GR = 7.2, PASSO = 1 / 120;
const dentro = (u, v) => u > 0.35 && u < LARG - 0.35 && v > 0.45 && v < borda(u) - 0.45;
// vãos com nome: de onde se sai e onde se cai, [u mínimo, u máximo, v mínimo, v máximo]; volta = vale nos dois sentidos
export const VAOS = [
  { nome: 'Escada abaixo', pts: 400, de: [M.escada[0], M.escada[1], 6.4, 8.3], para: [M.escada[0] - 0.4, M.escada[1] + 0.4, 11.1, 16] },
  { nome: 'Por cima da mesa', pts: 500, volta: 1, de: [M.pir.u0, M.pir.u1, 23.4, 24.9], para: [M.pir.u0, M.pir.u1, 27.1, 31] },
  { nome: 'Rampa lateral inteira', pts: 500, volta: 1, de: [M.lado.u0, M.lado.u1, 14.6, 15.6], para: [M.lado.u0, M.lado.u1, 18.1, 21.5] },
  { nome: 'De um caixote ao outro', pts: 250, volta: 1, de: [6.2, 9, 21.6, 29.2], para: [13.2, 14.5, 21.6, 29.2] }];
// metas escondidas (ideia nossa), todas em coisas que existem aqui: hidrante, mesa do meio, placa redonda da rampa do sul, plataforma e corrimãos
const PL = M.placa;
export const ESCONDIDAS = [
  { k: 'hid', nome: 'Por cima do hidrante', dica: 'O hidrante fica no caminho. Deixe ele embaixo', quando: (S) => S.modo === 'ar' && S.y > 0.72 && Math.hypot(S.u - M.hidrante[0], S.v - M.hidrante[1]) < 0.35 },
  { k: 'mesa', nome: 'Freada na mesa', dica: 'A mesa do meio é curta. Dá para frear de lado em cima dela?', quando: (S) => S.modo === 'chao' && S.slide?.valeu && S.y > 0.55 && S.u > M.pir.u0 && S.u < M.pir.u1 && S.v > M.pir.v0 && S.v < M.pir.v1 },
  { k: 'placa', nome: 'Da placa para a curva', dica: 'A placa redonda da rampa do sul tem vizinha. Suba por uma, desça pela outra', quando: (S, m) => { if (!S.ult || m.has(S.ult.n)) return false; m.add(S.ult.n); const { de, para } = S.ult, na = ([u]) => Math.abs(u - PL.u) < PL.w - 0.1, fora = ([u]) => Math.abs(u - PL.u) > PL.w + 0.1; return !!de && de[1] > 36 && para[1] > 36 && ((na(de) && fora(para)) || (fora(de) && na(para))); } },
  { k: 'lados', nome: 'Os dois lados da plataforma', dica: 'A plataforma da escada tem duas paredes. Use as duas', quando: (S, m) => { if (S.modo === 'parede' && S.v < M.plat.v2) { if (S.parede.nu < 0 && Math.abs(S.u - M.plat.u0) < 0.4) m.add('oeste'); if (S.parede.nu > 0 && Math.abs(S.u - M.plat.u1) < 0.4) m.add('leste'); } return m.size >= 2; } },
  { k: 'corr', nome: 'Os dois corrimãos', dica: 'A escada tem dois corrimãos. Um só não basta', quando: (S, m) => { if (S.modo === 'grind' && S.grind.tr.nome === 'corrimão') m.add(S.grind.tr.p[0][0]); return m.size >= 2; } },
  { k: 'trio', nome: 'Três paradas, um fôlego', dica: 'Parado também se faz combo: as três, uma atrás da outra', quando: (S) => TRIO.every((n) => S.feitos[n]) }];
const bateHid = (u, v) => Math.hypot(u - M.hidrante[0], v - M.hidrante[1]) < 0.42;
const MULT_MAX = 50; // teto do multiplicador
export function criarSkatista({ tempo = 120, sorte = Math.random } = {}) {
  const S = { u: 16, v: 33, y: 0, a: 0, s: 0, vu: 0, vv: 0, vy: 0, modo: 'chao', giro: 0, desvio: 0, n: [0, 1, 0], carga: 0, vert: null, flip: null, grab: null, grind: null, para: null, manual: null, eq: 0, eqv: 0, pontos: 0, combo: [], mult: 0, bases: 0, folga: 0, especial: 0, resta: tempo, livre: !tempo, letras: {}, metas: {}, aviso: null, ganhou: null, t: 0, tAr: 0, rema: 0, agacha: 0, queda: 0, recorde: 0, feitos: {} };
  let ant = { ollie: 0, flip: 0, grab: 0, grind: 0 }, buf = 0, gesto = [], seguro = { u: 16, v: 33, a: 0 }, inv = 0;
  const diz = (t) => { S.aviso = { t, n: (S.aviso?.n || 0) + 1 }; };
  const soma = (nome, pts, novo = true) => { const k = S.feitos[nome] || 0; S.feitos[nome] = k + 1; const v = Math.round(pts * [1, 0.75, 0.5, 0.25][Math.min(3, k)]); S.combo.push(nome); S.bases += v; if (novo) S.mult = Math.min(MULT_MAX, S.mult + 1); S.folga = 0.35; return v; };
  // a mesma manobra no mesmo trilho só conta uma vez por combo; e quem chegou ao fim de um trilho só volta a ele depois de soltar o Desliza (senão ficava preso na ponta, somando sem parar)
  const noMesmo = (nome, pts, t) => { const c = nome + '@' + TRILHOS.indexOf(t); if (S.feitos[c]) { S.folga = 0.35; return true; } S.feitos[c] = 1; soma(nome, pts); return false; }, livreDe = (t, c) => !(S.ponta?.tr === t && (S.t - S.ponta.t < 0.7 || (S.ponta.presa && c.grind && S.t - S.ponta.t < 4)));
  function fecha() { if (!S.combo.length) return; const p = S.bases * Math.max(1, S.mult); S.pontos += p; S.ganhou = { p, t: S.t, nomes: S.combo }; S.especial = Math.min(1, S.especial + p / 5000); if (p >= 5000) S.metas.combo = true; if (S.pontos >= 5000) S.metas.pts1 = true; if (S.pontos >= 20000) S.metas.pts2 = true; S.combo = []; S.bases = S.mult = 0; S.feitos = {}; }
  function cai() { if (S.modo === 'queda') return; man.limpa(); Object.assign(S, { modo: 'queda', queda: 0, combo: [], bases: 0, mult: 0, feitos: {}, especial: 0, flip: null, grab: null, grind: null, manual: null, para: null, vert: null, giro: 0, carga: 0 }); S.caiu = (S.caiu || 0) + 1; }
  const noAr = (vy, vu, vv) => { Object.assign(S, { modo: 'ar', vy, vu, vv, tAr: 0, giro: 0, giroV: 0, inverte: 0, y0: S.y, de: [S.u, S.v], manual: null }); };
  function lanca(vert, ext = 0) { // sai do chão: numa rampa curva, sobe reto e volta para ela
    const [, gu, gv] = relevo(S.u, S.v), su = Math.sin(S.a), sv = -Math.cos(S.a), g = gu * su + gv * sv, c = 1 / Math.sqrt(1 + g * g), l = Math.hypot(gu, gv);
    if (vert) { const nu = -gu / l, nv = -gv / l, ao = S.s * c * (su * -nv + sv * nu); S.vert = { nu, nv, v0: 0 }; noAr(S.s * g * c + ext, -nv * ao, nu * ao); S.vert.v0 = Math.max(0.5, S.vy); S.vert.a = S.a; S.vert.zona = zona(S.u, S.v); } else { S.vert = null; noAr(S.s * g * c + ext, su * S.s * c, sv * S.s * c); }
  }
  function pousa(h) {
    let foi = false;
    const e = Math.abs(volta(S.giro * 2) / 2), voltas = Math.floor((Math.abs(S.giro) + 0.95) / PI) * 180; if (S.flip && S.flip.k < 0.82 || e > 1.02 || S.inverte > 0.12 && S.inverte < 0.86) { S.y = h; cai(); return; }
    if (S.grab) soltaGrab(); if (voltas >= 180) { soma(voltas + '°', voltas >= 900 ? 5000 : voltas * 1.5, true); if (voltas >= 900) diz('O 900!'); } else if (!S.combo.length && S.tAr > 0.45 && !S.vert) soma('Ollie', 50);
    const [, gu, gv] = relevo(S.u, S.v); let du = S.vu, dv = S.vv; if (S.vert) { du += S.vert.nu * 0.8; dv += S.vert.nv * 0.8; } const l = Math.hypot(du, dv) || 1; du /= l; dv /= l; const g = gu * du + gv * dv, c = 1 / Math.sqrt(1 + g * g); const era = S.vert; if (era?.zona) { const z = zona(S.u, S.v); if (z && z !== era.zona) { foi = true; soma('Transfer', 400); } }
    S.s = lim((S.vu * du + S.vv * dv) * c + S.vy * g * c, 1.2, 10.5); S.a = Math.atan2(du, -dv); S.desvio = volta(era ? S.giro : S.giro); S.y = h; S.vert = null; S.modo = 'chao'; S.folga = era ? 0.5 : 0.3; S.reverte = era ? 0.5 : 0; S.bate = 1; S.flip = null; S.inverte = 0; man.pousou(foi);
  }
  function soltaGrab() { S.grab = null; }
  function entraGrind(p, x, y) {
    const d8 = dir8(x, y), { t, s } = p, q = noTrilho(t, s), at = Math.abs(volta(S.giro * 2) / 2); const hu = S.modo === 'ar' ? S.vu : Math.sin(S.a) * S.s, hv = S.modo === 'ar' ? S.vv : -Math.cos(S.a) * S.s, ao = hu * q.d[0] + hv * q.d[2]; if (S.flip && S.flip.k < 0.6) return false; man.limpa();
    if (t.tipo === 'lip' && Math.abs(ao) < 1.6) { const m = PARADAS[d8], [, gu, gv] = S.vert ? [0, -S.vert.nu, -S.vert.nv] : relevo(S.u, S.v), l = Math.hypot(gu, gv) || 1; const rep = noMesmo(m.nome, m.pts, t); Object.assign(S, { modo: 'para', para: { ...m, rep, tr: t, nu: -gu / l, nv: -gv / l, t: 0 }, u: q.u, v: q.v, y: q.y, vert: null, flip: null, grab: null, s: 0, eq: (sorte() - 0.5) * 0.2, eqv: 0 }); return true; }
    const g = (t.tipo === 'cano' ? null : NA_BORDA[d8]) || (d8 === 'n' && at > 0.8 ? GRINDS.e : GRINDS[d8]); const rep = noMesmo(g.nome, g.pts, t); if (t.nome) S.metas.corr = true;
    Object.assign(S, { modo: 'grind', grind: { ...g, rep, tr: t, s, sen: Math.sign(ao) || 1, t: 0 }, s: Math.max(3.6, Math.abs(ao)), u: q.u, v: q.v, y: q.y, vert: null, flip: null, grab: null, giro: 0, eq: (sorte() < 0.5 ? -1 : 1) * 0.12, eqv: 0 }); S.a = Math.atan2(q.d[0] * S.grind.sen, -q.d[2] * S.grind.sen); return true;
  }
  const equilibra = (dt, x, t) => { S.eqv += (S.eq * (3.6 + t * 1.1) + (sorte() - 0.5) * 9 + x * 8.5) * dt; S.eqv *= 1 - dt * 1.1; S.eq += S.eqv * dt; return Math.abs(S.eq) < 1; };
  function pulo(k = 1) { const f = (3.3 + 2.1 * Math.min(1, S.carga / 0.45)) * k; S.carga = 0; S.estalo = 1; return f; }

  const man = criarManobras({ S, soma, diz, noAr, pulo, equilibra, cai, sorte, pista: { relevo, dentro }, vaos: VAOS, escondidas: ESCONDIDAS });
  function sub(dt, c, ap, sol) {
    S.t += dt; buf = ap.grind ? 0.32 : Math.max(0, buf - dt); if (c.grind) buf = Math.max(buf, 0.02); else if (S.ponta) S.ponta.presa = false; S.desvio += ((S.slide ? S.slide.sen * 1.45 : 0) - S.desvio) * Math.min(1, dt * (S.slide ? 11 : 7)); S.estalo = Math.max(0, (S.estalo || 0) - dt * 4.5); S.bate = Math.max(0, (S.bate || 0) - dt * 3.2); S.reverte = Math.max(0, (S.reverte || 0) - dt);
    if (S.modo === 'queda') { S.queda += dt; S.s *= 1 - dt * 2.6; const nu = S.u + Math.sin(S.a) * S.s * dt, nv = S.v - Math.cos(S.a) * S.s * dt; if (relevo(nu, nv)[0] - S.y < 0.2) { S.u = lim(nu, 0.5, LARG - 0.5); S.v = lim(nv, 0.6, borda(S.u) - 0.6); } const h = relevo(S.u, S.v)[0]; S.vy = S.y > h ? S.vy - GAR * dt : 0; S.y = Math.max(h, S.y + S.vy * dt); if (S.queda > 1.7) { Object.assign(S, seguro, { modo: 'chao', y: relevo(seguro.u, seguro.v)[0], s: 0, desvio: 0, vy: 0, n: [0, 1, 0] }); inv = 0.6; } return; }
    if (S.modo === 'chao') { solta(dt, c);
      const [h0, gu, gv, tipo, placa] = relevo(S.u, S.v), su = Math.sin(S.a), sv = -Math.cos(S.a), g = gu * su + gv * sv, k = 1 / Math.sqrt(1 + g * g), lado = gu * Math.cos(S.a) + gv * Math.sin(S.a), freia = c.y < -0.55 && !S.manual && !(c.ollie && man.querNollie()), plano = Math.abs(g) < 0.12;
      // manual: botão de segurar no chão, ou baixo-cima / cima-baixo rápido
      if (man.noChao(dt, c, ap, gu, gv)) return; if (!S.manual && !S.slide && S.s > 1.5 && (ap.grab || gesto.manual) && plano) { S.manual = { nome: gesto.manual === 'nose' ? 'Nose Manual' : 'Manual', t: 0, sen: gesto.manual === 'nose' ? -1 : 1 }; soma(S.manual.nome, 100); S.eq = 0.12 * (sorte() < 0.5 ? -1 : 1); S.eqv = 0; } else if (S.manual && ap.grab) S.manual = null; gesto.manual = null;
      if (S.reverte > 0 && ap.grind) { S.reverte = 0; buf = 0; S.desvio += PI; soma('Revert', 100); S.folga = 0.75; }
      if (S.manual) { S.manual.t += dt; S.bases += 90 * dt; S.folga = 0.3; if (!equilibra(dt, c.y, S.manual.t)) { cai(); return; } if (S.s < 1.2 || !plano) S.manual = null; }
      else if (S.combo.length && (S.folga -= dt) <= 0) { S.bases = Math.round(S.bases); fecha(); }
      const vmax = c.ollie ? 8 : 7, empurra = plano && !freia && !S.slide && !S.manual && S.s < vmax; S.rema = empurra && S.s < 5.6 && !c.ollie ? S.rema + dt : 0; let ac = -GR * g * k - S.s * 0.07 + (empurra ? 4.4 * (1 - S.s / vmax) + 0.3 : 0); if (freia) ac -= Math.min(9, S.s * 6); if (S.slide) ac -= Math.min(5.5, S.s * 5); S.s = Math.max(0, S.s + ac * dt);
      S.vira = c.x; S.a += (c.x * (S.slide ? 0.5 : S.manual ? 1.1 : S.s < 3 ? 2.9 : 2.3) - lado * GR / Math.max(2.4, S.s) * 0.55) * dt; if (c.ollie) S.carga += dt; S.agacha += ((c.ollie ? 1 : 0.25) - S.agacha) * Math.min(1, dt * 9);
      if (S.s < 0.22 && g > 0.1) { S.a += PI; S.s = 0.4; S.desvio += PI; return; }
      if (sol.ollie && S.carga > 0) { const sobe = S.s * g * k; const curva = tipo === 'q' && (placa || Math.hypot(gu, gv) > 0.9) && sobe > 0.8, f = man.sai(curva); lanca(curva, pulo(f) + (placa ? S.s * 0.25 : 0)); return; }
      const du = Math.sin(S.a), dv = -Math.cos(S.a), ds = S.s * k * dt; let nu = S.u + du * ds, nv = S.v + dv * ds, r = relevo(nu, nv);
      if (tipo === 'q' && r[3] === 'd' && g > 0) { if (buf > 0) { const p = trilhoPerto({ ...S, y: ALTO }); if (p && livreDe(p.t, c) && entraGrind(p, c.x, c.y)) return; } lanca(true, 0.25); return; }
      if (placa && h0 > 1.2 && dv > 0.4 && (!r[4] || (g - r[1] * du - r[2] * dv) * S.s > 1.5)) { lanca(true, 0.25 + S.s * 0.25); return; } // fim da placa: sobe como na boca da rampa
      const fora = nu < 0.35 || nu > LARG - 0.35 || nv < 0.45 || nv > borda(nu) - 0.45, deg = r[0] - S.y;
      if (fora || deg > 0.15 || bateHid(nu, nv)) { const hid = bateHid(nu, nv), okU = !hid && !(nu < 0.35 || nu > LARG - 0.35) && relevo(nu, S.v)[0] - S.y < 0.15, okV = !hid && !(nv < 0.45 || nv > borda(S.u) - 0.45) && relevo(S.u, nv)[0] - S.y < 0.15, fr = okU ? Math.abs(dv) : okV ? Math.abs(du) : 1; if (!fora && fr * S.s > 5 && inv <= 0) { S.s *= 0.4; cai(); return; } S.a = okU ? Math.atan2(du, dv * 0.35) : okV ? Math.atan2(-du * 0.35, -dv) : S.a + PI; S.desvio = volta(S.desvio + (okU || okV ? 0 : PI)); S.s *= 1 - 0.65 * fr; return; }
      S.u = nu; S.v = nv; const g2 = r[1] * du + r[2] * dv; if (deg < -0.15) { S.y = Math.max(S.y, r[0]); S.vert = null; noAr(S.s * g * k, du * S.s * k, dv * S.s * k); return; } if ((g - g2) * S.s > 1.5 && g > 0.05) { S.y = r[0]; S.vert = null; noAr(S.s * g * k * 1.15, du * S.s * k, dv * S.s * k); return; }
      S.y = r[0]; S.n = [-r[1], 1, -r[2]]; if (plano && r[0] === 0 && !S.manual && S.s > 1) seguro = { u: S.u, v: S.v, a: S.a };
    } else if (S.modo === 'ar') {
      S.tAr += dt; S.vy -= GAR * dt; if (man.noVoo(dt, buf > 0 && !(S.vy < 3 && trilhoPerto(S)) ? buf : 0)) { buf = 0; return; } S.agacha += (0.55 - S.agacha) * Math.min(1, dt * 7); const alvo = c.x * (S.especial >= 1 ? 10.2 : 7); S.giroV = (S.giroV || 0) + (alvo - (S.giroV || 0)) * Math.min(1, dt * 10); if (Math.abs(c.x) < 0.3 && !(S.inverte > 0)) { const q = Math.round(S.giro / PI) * PI; S.giro += (q - S.giro) * Math.min(1, dt * 5); } S.giro += S.giroV * dt; // solto, ajeita para a meia volta mais próxima
      if (S.vert) S.vert.k = lim((S.vert.v0 - S.vy) / (2 * S.vert.v0), 0, 1);
      if (ap.flip && !S.grab) { if (!S.flip) { const m = S.especial >= 1 && dir8(c.x, c.y) === 'c' ? TRIPLO : FLIPS[dir8(c.x, c.y)]; S.flip = { ...m, k: 0 }; soma(man.nomeFlip(m), m.pts); } else if (S.flip.nome === 'Kickflip' && S.flip.k < 0.7) { const k = S.flip.k * S.flip.t / DUPLO.t; S.flip = { ...DUPLO, k }; S.combo.pop(); S.mult--; soma(man.nomeFlip(DUPLO), DUPLO.pts - 100); } }
      if (S.flip && (S.flip.k += dt / S.flip.t) >= 1) S.flip = null;
      const perto = S.vy < 0 && S.y - relevo(S.u, S.v)[0] < -S.vy * 0.1; if (c.grab && !S.grab && !S.flip && !perto && S.tAr > 0.06 && (ap.grab || !S.jaGrab)) { const d8 = dir8(c.x, c.y), m = S.especial >= 1 && ESPECIAIS[d8] || GRABS[d8]; S.grab = { ...m, d8, t: 0 }; soma(m.nome, m.pts); if (ESPECIAIS[d8] === m || m.inverte) diz(m.nome + '!'); if (m.inverte) S.inverte = 0.01; }
      if (S.grab) { S.grab.t += dt; S.bases += (S.grab.pts > 1000 ? 900 : 220) * dt; if (!c.grab && S.grab.t > 0.22 || perto) soltaGrab(); } S.jaGrab = c.grab;
      if (S.inverte > 0) { const T = S.vert ? 2 * S.vert.v0 / GAR * 0.8 : 0.75; S.inverte = Math.min(1, S.inverte + dt / Math.max(0.6, T)); S.giro += (c.x < 0 ? -1 : 1) * 0; }
      const nu = lim(S.u + S.vu * dt, 0.35, LARG - 0.35), nv = lim(S.v + S.vv * dt, 0.45, borda(S.u) - 0.45), r = relevo(nu, nv), ny = S.y + S.vy * dt; S.apice = Math.max(S.y - ALTO, S.vert ? S.apice || 0 : 0); if (S.vert && S.y - ALTO > 2) S.metas.alto = true;
      if (r[0] - ny > 0.38 && r[3] !== 'q') { const v = Math.hypot(S.vu, S.vv); if (v > 4.5) { S.s = 1; cai(); return; } S.vu *= -0.3; S.vv *= -0.3; S.y = ny; if (ny < relevo(S.u, S.v)[0]) pousa(relevo(S.u, S.v)[0]); return; }
      S.u = nu; S.v = nv; S.y = ny; if (buf > 0 && S.vy < 3 && S.tAr > 0.08) { const p = trilhoPerto(S); if (p && livreDe(p.t, c) && entraGrind(p, c.x, c.y)) { buf = 0; return; } } if (S.vy <= 0 && ny <= r[0] || ny < r[0] - 0.05) pousa(r[0]);
    } else if (S.modo === 'grind') {
      const g = S.grind; g.t += dt; S.bases += (g.rep ? 30 : 160) * dt; S.folga = 0.4; S.agacha += (0.5 - S.agacha) * Math.min(1, dt * 8); if (c.ollie) S.carga += dt; if (!equilibra(dt, c.x, g.t)) { cai(); return; }
      const q = noTrilho(g.tr, g.s); S.s = Math.max(2.4, S.s - q.d[1] * g.sen * 6 * dt - 0.35 * dt); g.s += S.s * g.sen * dt; Object.assign(S, { u: q.u, v: q.v, y: q.y }); S.a = Math.atan2(q.d[0] * g.sen, -q.d[2] * g.sen); const hu = q.d[0] * g.sen * S.s, hv = q.d[2] * g.sen * S.s, fim = g.s <= 0 || g.s >= g.tr.L, sai = (vy, lat) => { S.grind = null; S.vert = null; noAr(vy, hu + Math.cos(S.a) * lat, hv + Math.sin(S.a) * lat); S.y += 0.03; };
      if (fim) S.ponta = { tr: g.tr, t: S.t, presa: true }; if (g.tr.tipo === 'lip' && (fim || sol.ollie)) { const n = q.v < 20 ? 1 : -1; const vy = sol.ollie ? pulo(0.9) : 0.8; S.grind = null; noAr(vy, hu, 0); S.v += n * 0.12; S.vert = { nu: 0, nv: n, v0: Math.max(0.5, vy), a: S.a, meio: true }; S.vv = 0; return; }
      if (sol.ollie) { sai(pulo(0.95), c.x * 1.7); buf = 0; } else if (fim) sai(0.9, 0);
    } else if (S.modo === 'parede') man.anda(dt, c, sol); else if (S.modo === 'solo') man.parado(dt, c, ap, sol);
    else if (S.modo === 'para') { const p = S.para; p.t += dt; S.bases += (p.rep ? 30 : 180) * dt; S.folga = 0.5; if (!equilibra(dt, c.x, p.t)) { cai(); return; } if (!c.grind && p.t > 0.45 || p.t > 6 || sol.ollie) { S.u += p.nu * 0.12; S.v += p.nv * 0.12; S.a = Math.atan2(p.nu, -p.nv); S.s = 1.6; S.modo = 'chao'; S.para = null; S.desvio = p.nome === 'Rock to Fakie' ? PI : 0; S.y = relevo(S.u, S.v)[0]; S.reverte = 0.4; S.carga = 0; } }
  }
  // ninguém fica preso: quem caiu um dedo fora da pista volta para dentro dela; quem anda e não sai do lugar por dois segundos recomeça do último ponto bom
  let pu = 0, pv = 0, pt = 0;
  function solta(dt, c) {
    if (!dentro(S.u, S.v)) busca: for (let r = 0.05; r < 0.9; r += 0.05) for (let i = 0; i < 16; i++) { const u = S.u + r * Math.cos(i * PI / 8), v = S.v + r * Math.sin(i * PI / 8); if (dentro(u, v) && Math.abs(relevo(u, v)[0] - S.y) < 0.35) { S.u = u; S.v = v; S.y = relevo(u, v)[0]; break busca; } }
    if (Math.hypot(S.u - pu, S.v - pv) > 0.12 || S.solo || S.deSolo || S.slide || S.manual || c.y < -0.55 || c.ollie) { pu = S.u; pv = S.v; pt = 0; } else if ((pt += dt) > 2) { pt = 0; Object.assign(S, { s: 0, ...seguro, y: relevo(seguro.u, seguro.v)[0], desvio: 0, vy: 0, vert: null, n: [0, 1, 0] }); }
  }
  let resto = 0, gy = 0, gt = 0;
  // c = { x, y (cima = +), ollie, flip, grab, grind } com os botões segurados
  function anda(dt, c) {
    man.alavanca(c);
    const ap = {}, sol = {}; for (const k of Object.keys(ant)) { ap[k] = c[k] && !ant[k]; sol[k] = !c[k] && ant[k]; ant[k] = c[k]; } inv = Math.max(0, inv - dt); gt += dt; const y = c.y > 0.6 ? 1 : c.y < -0.6 ? -1 : 0; if (y && y !== gy) { if (gy && gt < 0.38 && S.modo === 'chao') gesto.manual = y < 0 ? 'manual' : 'nose'; gy = y; gt = 0; } if (gt > 0.4) gy = y ? gy : 0;
    if (!S.livre) S.resta = Math.max(0, S.resta - dt); S.especial = S.especial >= 1 ? S.especial : Math.max(0, S.especial - dt * 0.006); if (S.especial >= 1) { S.tEsp = (S.tEsp || 0) + dt; if (S.tEsp > 14 && !S.combo.length) { S.especial = 0.5; S.tEsp = 0; } } else S.tEsp = 0;
    resto += dt; let um = true; while (resto >= PASSO) { sub(PASSO, c, um ? ap : {}, um ? sol : {}); um = false; resto -= PASSO; } if (um) { for (const k of Object.keys(ant)) { if (ap[k]) ant[k] = false; if (sol[k]) ant[k] = true; } }
    LETRAS.forEach(([l, u, yy, v], i) => { if (!S.letras[i] && Math.hypot(S.u - u, (S.y + 0.7 - yy) * 0.7, S.v - v) < 1.15) { S.letras[i] = true; S.pontos += 500; if (Object.keys(S.letras).length === LETRAS.length) { S.metas.letras = true; diz('PARQUE!'); } else diz(l); } });
    man.vigia(); S.acabou = !S.livre && S.resta <= 0 && !S.combo.length && S.modo === 'chao'; return S;
  }
  return { S, anda };
}
