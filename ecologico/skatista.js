// Skate no Parque Ecológico: só contas (sem tela), para poder ser testado sozinho. A jogabilidade é a da pista do Taquaral (mesmas manobras, pontos,
// combo, equilíbrio e botões); o que muda é o relevo: aqui cada rampa tem a sua altura, há um half pipe de 4 m e guarda-corpos nos decks.
// Metros: u = x (acompanha a avenida), v = z (cresce para a avenida), y = altura. Rumo a: 0 = −z, cresce para a direita (mesma regra do Taquaral).
import { dir8, FLIPS, DUPLO, TRIPLO, GRABS, ESPECIAIS, GRINDS, NA_BORDA, PARADAS, noTrilho } from '../taquaral/skatista.js';
import { criarManobras, TRIO } from '../taquaral/manobras.js';
import { PECAS, BARRAS, HALF, LAJE, TRONCOS } from './perfis.js';

const PI = Math.PI, lim = (x, a, b) => Math.max(a, Math.min(b, x)), volta = (a) => ((a + PI) % (2 * PI) + 2 * PI) % (2 * PI) - PI;
const H = HALF, TOPO = H.base + H.alto;

// ─── relevo: [altura, inclinação em u, inclinação em v, tipo, peça]; tipo q = curva com boca, d = deck ───
const CURVAS = { 'oeste: curva 1': [[3.35, 6.15]], 'oeste: curva 2': [[3.35, 6.15]], 'mini half': [[21.23, 23.42], [27.27, 29.46]], 'mini rampa: curvas e decks': [[19.1, 21.27], [23.35, 25.5]], 'mini rampa: cunha da frente': [[27.62, 28.74]], 'plataforma alta e curva leste': [[61.9, 65.2]], 'curva leste longa': [[62.9, 65.2]] };
// half: a curva verdadeira até 80° e daí uma parede quase em pé (a parede reta não cabe numa conta de altura)
const meioHalf = () => { const P = [], r = H.raio; for (let i = 0; i <= 40; i++) { const a = (80 / 180) * PI * i / 40; P.push([r - r * Math.sin(a), H.base + r * (1 - Math.cos(a))]); } P.push([0, TOPO]); return P.reverse(); };
const pHalf = [[H.deckE, TOPO], ...meioHalf().map(([d, h]) => [H.x0 + d, h]), ...meioHalf().reverse().map(([d, h]) => [H.x1 - d, h]), [H.deckD, TOPO]];
const trechos = (pts, curvas = []) => { const T = []; for (let i = 1; i < pts.length; i++) { const [a, ha] = pts[i - 1], [b, hb] = pts[i]; if (b - a < 1e-6) continue; const degrau = b - a < 0.05 && !curvas.length, m = (a + b) / 2, q = curvas.some(([x, y]) => m > x && m < y); T.push({ a, b, ha: degrau ? Math.max(ha, hb) : ha, g: degrau ? 0 : (hb - ha) / (b - a), t: q ? 'q' : Math.abs(ha - hb) < 1e-3 && ha > 0.5 ? 'd' : '' }); } return T; };
const PERFIS = [...PECAS.map((p) => ({ n: p.n, x: p.eixo === 'x', v0: p.v0, v1: p.v1, T: trechos(p.pts, CURVAS[p.n]) })), { n: 'half', x: true, v0: H.z0, v1: H.z1, T: trechos(pHalf, [[H.x0, H.x1]]) }];
for (const p of PERFIS) { p.u0 = p.T[0].a; p.u1 = p.T.at(-1).b; }
// inclinação lisa dentro das curvas: vai do meio de um trecho ao meio do outro, para a prancha não andar aos soquinhos
const inclina = (T, i, u) => { const t = T[i]; if (t.t !== 'q') return t.g; const m = (t.a + t.b) / 2, j = u < m ? i - 1 : i + 1, o = T[j]; if (!o || o.t !== 'q') return t.g; const mo = (o.a + o.b) / 2; return t.g + (o.g - t.g) * (u - m) / (mo - m); };
const altoTronco = ({ b, t, h }, x, z) => h * Math.max(0, Math.min(1, (x - b[0]) / (t[0] - b[0]), (b[2] - x) / (b[2] - t[2]), (z - b[1]) / (t[1] - b[1]), t[3] < b[3] ? (b[3] - z) / (b[3] - t[3]) : 1));
export function relevo(u, v) {
  let m = [0, 0, 0, '', ''];
  for (const p of PERFIS) { const [a, b] = p.x ? [u, v] : [v, u]; if (b < p.v0 || b > p.v1 || a < p.u0 || a > p.u1) continue; const i = p.T.findIndex((t) => a <= t.b), t = p.T[i], h = t.ha + (a - t.a) * (t.g || 0); if (h > m[0]) { const g = inclina(p.T, i, a); m = [h, p.x ? g : 0, p.x ? 0 : g, t.t, p.n]; } }
  for (const k of TRONCOS) { const { b } = k; if (u <= b[0] || u >= b[2] || v <= b[1] || v >= b[3]) continue; const h = altoTronco(k, u, v), e = 0.02; if (h > m[0]) m = [h, (altoTronco(k, u + e, v) - altoTronco(k, u - e, v)) / (2 * e), (altoTronco(k, u, v + e) - altoTronco(k, u, v - e)) / (2 * e), '', 'tronco']; }
  return m;
}
// até onde dá para ir: a laje e o pedaço do half que passa dela
export const dentro = (u, v, f = 0.35) => (u > LAJE.x0 + f && u < LAJE.x1 - f && v > LAJE.z0 + f && v < LAJE.z1 - f) || (u > H.deckE + f && u < H.deckD - f && v > H.z0 + f && v < H.z1);
// guarda-corpos dos decks: não dá para atravessar (só por cima)
const GUARDAS = BARRAS.filter((b) => b.meio).flatMap(({ p, alt }) => p.slice(1).map((q, i) => ({ a: p[i], b: q, y: q[1], alt })));
const lado = (a, b, u, v) => (b[0] - a[0]) * (v - a[2]) - (b[2] - a[2]) * (u - a[0]);
export const naGuarda = (u0, v0, u1, v1, y) => GUARDAS.some(({ a, b, y: h, alt }) => y > h - 0.3 && y < h + alt * 0.85 && lado(a, b, u0, v0) * lado(a, b, u1, v1) < 0 && ((u1 - u0) * (a[2] - v0) - (v1 - v0) * (a[0] - u0)) * ((u1 - u0) * (b[2] - v0) - (v1 - v0) * (b[0] - u0)) < 0);

// ─── onde desliza: linhas [u, y, v]. Canos = corrimãos baixos; borda = quinas azuis; lip = bocas das rampas (n = para dentro da rampa) ───
const cano = BARRAS.filter((b) => !b.meio).map(({ p, alt }) => ({ tipo: 'cano', nome: Math.abs(p[0][2] - 37.7) < 0.01 ? 'corrimão da escada' : '', p: p.map(([x, y, z]) => [x, y + alt, z]) }));
const quina = (n, ...vs) => { const p = PECAS.find((q) => q.n === n); return vs.map((v) => ({ tipo: 'borda', p: p.pts.map(([u, h]) => [u, h, v]) })); };
const lip = (u0, v0, u1, v1, y, n) => ({ tipo: 'lip', p: [[u0, y, v0], [u1, y, v1]], n });
export const TRILHOS = [...cano,
  ...quina('caixote azul comprido', 27.2, 28.02), ...quina('caixote baixo 1', 29.42), ...quina('caixote baixo 2', 29.42), ...quina('bloco azul na ponta da caixa', 21.93, 22.97), ...quina('base azul baixa', 29.23),
  ...quina('corcova: mureta da frente', 46.55), ...quina('corcova: mureta de trás', 44.0), ...quina('degrau atravessado na faixa azul', 41.9, 42.3), ...quina('mureta azul 1', 39.8, 40.32), ...quina('caixote azul grande', 42.47, 44.17), ...quina('mureta azul 3', 46.53), ...quina('mureta azul da beira da plataforma', 36.25, 36.65),
  lip(H.x0, H.z0 + 0.3, H.x0, H.z1 - 0.2, TOPO, [1, 0]), lip(H.x1, H.z0 + 0.3, H.x1, H.z1 - 0.2, TOPO, [-1, 0]),
  lip(3.35, 37.5, 3.35, 41.2, 2.12, [1, 0]), lip(3.35, 42.95, 3.35, 46.6, 2.12, [1, 0]), lip(21.23, 19.55, 21.23, 27.1, 1.88, [1, 0]), lip(21.23, 17.75, 21.23, 19.45, 2.1, [1, 0]), lip(29.46, 17.75, 29.46, 27.1, 1.66, [-1, 0]),
  lip(31.7, 19.1, 36.35, 19.1, 1.25, [0, 1]), lip(31.7, 25.5, 36.35, 25.5, 1.18, [0, -1]), lip(31.45, 27.62, 36.3, 27.62, 0.79, [0, 1]), lip(65.2, 17.75, 65.2, 34.25, 1.55, [-1, 0]), lip(65.2, 36.45, 65.2, 46.6, 2.76, [-1, 0])];
for (const t of TRILHOS) { t.s = [0]; for (let i = 1; i < t.p.length; i++) t.s.push(t.s[i - 1] + Math.hypot(...t.p[i].map((a, k) => a - t.p[i - 1][k]))); t.L = t.s.at(-1); }
function trilhoPerto(o, so, alcance = 0.85) { let m = null; for (const t of TRILHOS) { if (so && t.tipo !== so) continue; for (let i = 1; i < t.p.length; i++) { const [a, b] = [t.p[i - 1], t.p[i]], du = b[0] - a[0], dv = b[2] - a[2], k = lim(((o.u - a[0]) * du + (o.v - a[2]) * dv) / (du * du + dv * dv), 0, 1), d = Math.hypot(o.u - a[0] - du * k, o.v - a[2] - dv * k), y = a[1] + (b[1] - a[1]) * k; if (d < alcance && o.y - y > -0.45 && o.y - y < 0.75 && (!m || d < m.d)) m = { d, t, s: t.s[i - 1] + k * (t.s[i] - t.s[i - 1]) }; } } return m; }

// grades do deck do half (4 barras; mais altas atrás dos bancos): quem voa do half para o mini half passa por cima delas
const naBarra = (u0, v0, u1, v1, y) => naGuarda(u0, v0, u1, v1, y) || ((u0 - 18) * (u1 - 18) <= 0 && v0 > H.z0 && v0 < H.z1 && y > TOPO - 0.3 && y < TOPO + ([14.6, 21.9].some((z) => Math.abs(v0 - z) < 1.15) ? 1.66 : 1.12));
// vãos com nome: de onde se sai e onde se cai, [u mínimo, u máximo, v mínimo, v máximo]; volta = vale nos dois sentidos
export const VAOS = [
  { nome: 'Do half para o mini half', pts: 1500, de: [15.4, 16, 17.4, 25.4], para: [21.2, 27.3, 17.4, 27.2] },
  { nome: 'Do mini half para a mini rampa', pts: 900, de: [29.2, 29.7, 17.4, 27.2], para: [31.6, 36.4, 17.4, 27.2] },
  { nome: 'Da mini rampa para a cunha', pts: 700, de: [31.6, 36.4, 25.3, 25.7], para: [31.4, 36.4, 27.6, 31] },
  { nome: 'Por cima do vão', pts: 600, volta: 1, de: [2, 6.2, 37.4, 41.3], para: [2, 6.2, 42.8, 47] },
  { nome: 'Escada abaixo', pts: 300, de: [48, 51, 36.6, 39.2], para: [43, 47, 36.3, 39.5] },
  { nome: 'De caixote em caixote', pts: 250, volta: 1, de: [48, 51.35, 28, 29.45], para: [52.05, 55.5, 28, 29.45] },
  { nome: 'Por cima do telhadinho', pts: 500, volta: 1, de: [49.4, 52.1, 25.2, 27.2], para: [54, 58, 25.2, 27.2] }];

// metas escondidas (ideia nossa), todas em coisas que existem aqui: flores da pintura do piso, capivara do half, telhado partido, bocas das rampas
// as flores são as mesmas do desenho do piso (pintura.js, tema grafite, semente 3): mesmo sorteio, na mesma ordem
export const FLORES = (() => { let s = 3; const r = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }, w = LAJE.x1 - LAJE.x0, h = LAJE.z1 - LAJE.z0; return Array.from({ length: 70 }, () => { const x = r() * w, y = r() ** 0.8 * h, raio = 0.13 + r() * 0.22; r(); return [LAJE.x0 + x, LAJE.z0 + y, raio]; }).filter(([u, v]) => relevo(u, v)[0] === 0); })();
const nasce = ([u, v], a, b) => u >= a && u <= b && v >= 34.3 && v <= 36.3, lugar = (u, v) => { const [h, , , , n] = relevo(u, v); return n === 'half' ? 'half' : n.startsWith('mini half') ? 'mini half' : n.startsWith('mini rampa') ? 'mini rampa' : h === 0 ? 'rua' : ''; };
export const ESCONDIDAS = [
  { k: 'flor', nome: 'Freada na flor', dica: 'Uma flor pintada no chão pede uma freada de lado', quando: (S) => S.modo === 'chao' && S.slide?.valeu && S.y === 0 && S.s > 0.6 && FLORES.some(([u, v, r]) => Math.hypot(S.u - u, S.v - v) < r + 0.3) },
  { k: 'capi', nome: 'Ponta-cabeça com a capivara', dica: 'A capivara do half quer ver você de ponta-cabeça', quando: (S) => S.modo === 'para' && S.para.nome === 'Handplant' && S.y > 4 && S.u < 6 },
  { k: 'telha', nome: 'Telhado partido', dica: 'O telhado partido tem um buraco no meio. Não caia nele', quando: (S, m) => { if (!S.ult || m.has(S.ult.n)) return false; m.add(S.ult.n); const { de, para } = S.ult; return !!de && ((nasce(de, 49.5, 52.25) && nasce(para, 52.9, 55.7)) || (nasce(de, 52.8, 55.7) && nasce(para, 49.5, 52.12))); } },
  { k: 'bocas', nome: 'Três beiradas', dica: 'Descanse na beirada de três rampas diferentes', quando: (S, m) => { if (S.modo === 'para') { const { n, p } = S.para.tr; m.add(n[0] ? 'u' + p[0][0] : 'v' + p[0][2]); } return m.size >= 3; } },
  { k: 'lugares', nome: 'A pista inteira', dica: 'Rua, half, mini half e mini rampa: pouse nos quatro sem cair', quando: (S, m, caiu) => { if (caiu) m.clear(); if (S.ult && S.ult.n !== m.n) { m.n = S.ult.n; const l = lugar(...S.ult.para); if (l && S.modo === 'chao') m.add(l); } return m.size >= 4; } },
  { k: 'trio', nome: 'Três paradas, um fôlego', dica: 'Parado também se faz combo: as três, uma atrás da outra', quando: (S) => TRIO.every((n) => S.feitos[n]) }];

// indaiá é a palmeira que dá nome à cidade
export const LETRAS = [['I', 35.8, 2.2, 35.4], ['N', 29.3, 3.1, 23.4], ['D', 47.4, 1.9, 37.7], ['A', 21, 2.4, 45.5], ['I', 65, 2.9, 26], ['Á', 15.5, 5.5, 18.4]];
export const METAS = [['pts1', 'Fazer 5.000 pontos'], ['pts2', 'Fazer 20.000 pontos'], ['combo', 'Um combo de 5.000 pontos'], ['corr', 'Deslizar no corrimão da escada'], ['letras', 'Juntar as letras I-N-D-A-I-Á'], ['alto', 'Voar 1 metro acima do half pipe'], ['parede', 'Andar ou bater na parede'], ['vaos', 'Passar por 3 vãos diferentes numa volta']];
// de onde se começa: no plano (com impulso) ou descendo da boca da rampa
export const LARGADAS = [{ nome: 'Rua', u: 43.5, v: 32.5, a: -PI / 2, s: 0 }, { nome: 'Half pipe', u: H.x1 - 0.02, v: 18.4, a: -PI / 2, s: 1.6 }, { nome: 'Mini half', u: 29.42, v: 23.2, a: -PI / 2, s: 1.4 }, { nome: 'Mini rampa', u: 34, v: 19.16, a: PI, s: 1.4 }];
export function largadaEm(u, v) { // quem está no deck desce por ele; quem está no plano começa ali mesmo; senão, na rua
  if (!dentro(u, v, 0.02)) return 0; const [h, , , , n] = relevo(u, v); if (n === 'half') return 1; if (n.startsWith('mini half')) return 2; if (n.startsWith('mini rampa')) return 3;
  return h === 0 && [[1.5, 0], [-1.5, 0], [0, 1.5], [0, -1.5]].every(([a, b]) => dentro(u + a, v + b) && relevo(u + a, v + b)[0] === 0) ? { ...LARGADAS[0], u, v } : 0;
}

const GAR = 10.5, GR = 7.2, PASSO = 1 / 120;
const MULT_MAX = 50; // teto do multiplicador
export function criarSkatista({ tempo = 120, sorte = Math.random, largada = 0 } = {}) {
  const L0 = typeof largada === 'object' ? largada : LARGADAS[largada];
  const S = { u: L0.u, v: L0.v, y: relevo(L0.u, L0.v)[0], a: L0.a, s: L0.s, vu: 0, vv: 0, vy: 0, modo: 'chao', giro: 0, desvio: 0, n: [0, 1, 0], carga: 0, vert: null, flip: null, grab: null, grind: null, para: null, manual: null, eq: 0, eqv: 0, pontos: 0, combo: [], mult: 0, bases: 0, folga: 0, especial: 0, resta: tempo, livre: !tempo, letras: {}, metas: {}, aviso: null, ganhou: null, t: 0, tAr: 0, rema: 0, agacha: 0, queda: 0, feitos: {} };
  let ant = { ollie: 0, flip: 0, grab: 0, grind: 0 }, buf = 0, gesto = {}, seguro = { u: LARGADAS[0].u, v: LARGADAS[0].v, a: LARGADAS[0].a }, inv = 0;
  if (L0.s) seguro = { u: L0.u, v: L0.v, a: L0.a, s: L0.s };
  const diz = (t) => { S.aviso = { t, n: (S.aviso?.n || 0) + 1 }; };
  const soma = (nome, pts, novo = true) => { const k = S.feitos[nome] || 0; S.feitos[nome] = k + 1; const v = Math.round(pts * [1, 0.75, 0.5, 0.25][Math.min(3, k)]); S.combo.push(nome); S.bases += v; if (novo) S.mult = Math.min(MULT_MAX, S.mult + 1); S.folga = 0.35; return v; };
  // a mesma manobra no mesmo trilho só conta uma vez por combo; e quem chegou ao fim de um trilho só volta a ele depois de soltar o Desliza (senão ficava preso na ponta, somando sem parar)
  const noMesmo = (nome, pts, t) => { const c = nome + '@' + TRILHOS.indexOf(t); if (S.feitos[c]) { S.folga = 0.35; return true; } S.feitos[c] = 1; soma(nome, pts); return false; }, livreDe = (t, c) => !(S.ponta?.tr === t && (S.t - S.ponta.t < 0.7 || (S.ponta.presa && c.grind && S.t - S.ponta.t < 4)));
  function fecha() { if (!S.combo.length) return; const p = S.bases * Math.max(1, S.mult); S.pontos += p; S.ganhou = { p, t: S.t, nomes: S.combo }; S.especial = Math.min(1, S.especial + p / 5000); if (p >= 5000) S.metas.combo = true; if (S.pontos >= 5000) S.metas.pts1 = true; if (S.pontos >= 20000) S.metas.pts2 = true; S.combo = []; S.bases = S.mult = 0; S.feitos = {}; }
  function cai() { if (S.modo === 'queda') return; man.limpa(); Object.assign(S, { modo: 'queda', queda: 0, vy: 0, combo: [], bases: 0, mult: 0, feitos: {}, especial: 0, flip: null, grab: null, grind: null, manual: null, para: null, vert: null, giro: 0, carga: 0, inverte: 0 }); S.caiu = (S.caiu || 0) + 1; }
  const noAr = (vy, vu, vv) => { Object.assign(S, { modo: 'ar', vy, vu, vv, tAr: 0, giro: 0, giroV: 0, inverte: 0, y0: S.y, de: [S.u, S.v], manual: null }); };
  // quem sobe reto numa curva fica preso à largura dela, para descer sempre na própria rampa; nas duas curvas do oeste dá para passar por cima do vão
  const faixa = (n) => { if (n.startsWith('oeste: curva')) return ['v', 37.6, 46.6]; const p = PERFIS.find((q) => q.n === n); return p ? [p.x ? 'v' : 'u', p.v0 + 0.25, p.v1 - 0.25] : null; };
  function lanca(vert, ext = 0) { // sai do chão: numa rampa curva, sobe reto e volta para ela
    const [, gu, gv, , peca] = relevo(S.u, S.v), su = Math.sin(S.a), sv = -Math.cos(S.a), g = gu * su + gv * sv, c = 1 / Math.sqrt(1 + g * g), l = Math.hypot(gu, gv);
    if (vert) { const nu = -gu / l, nv = -gv / l, ao = S.s * c * (su * -nv + sv * nu); S.vert = { nu, nv, v0: 0, peca, h: S.y, faixa: faixa(peca), a: S.a }; noAr(S.s * g * c + ext, -nv * ao, nu * ao); S.vert.v0 = Math.max(0.5, S.vy); } else { S.vert = null; noAr(S.s * g * c + ext, su * S.s * c, sv * S.s * c); }
  }
  function pousa(h) {
    let foi = false;
    const e = Math.abs(volta(S.giro * 2) / 2), voltas = Math.floor((Math.abs(S.giro) + 0.95) / PI) * 180; if (S.flip && S.flip.k < 0.82 || e > 1.02 || S.inverte > 0.12 && S.inverte < 0.86) { S.y = h; cai(); return; }
    S.grab = null; if (voltas >= 180) { soma(voltas + '°', voltas >= 900 ? 5000 : voltas * 1.5, true); if (voltas >= 900) diz('O 900!'); } else if (!S.combo.length && S.tAr > 0.45 && !S.vert) soma('Ollie', 50);
    const [, gu, gv, tipo, peca] = relevo(S.u, S.v), era = S.vert; let du = S.vu, dv = S.vv; if (era) { du += era.nu * 0.8; dv += era.nv * 0.8; if (tipo === 'q' && peca !== era.peca) { foi = true; soma('Transfer', 400); } } const l = Math.hypot(du, dv) || 1; du /= l; dv /= l; const g = gu * du + gv * dv, c = 1 / Math.sqrt(1 + g * g);
    S.s = lim((S.vu * du + S.vv * dv) * c + S.vy * g * c, 1.2, 11); S.a = Math.atan2(du, -dv); S.desvio = volta(S.giro); S.y = h; S.vert = null; S.modo = 'chao'; S.folga = era ? 0.5 : 0.3; S.reverte = era ? 0.5 : 0; S.bate = 1; S.flip = null; S.inverte = 0; man.pousou(foi);
  }
  function entraGrind(p, x, y) {
    const d8 = dir8(x, y), { t, s } = p, q = noTrilho(t, s), at = Math.abs(volta(S.giro * 2) / 2); const hu = S.modo === 'ar' ? S.vu : Math.sin(S.a) * S.s, hv = S.modo === 'ar' ? S.vv : -Math.cos(S.a) * S.s, ao = hu * q.d[0] + hv * q.d[2]; if (S.flip && S.flip.k < 0.6) return false; man.limpa();
    if (t.tipo === 'lip' && Math.abs(ao) < 1.6) { const m = PARADAS[d8]; const rep = noMesmo(m.nome, m.pts, t); Object.assign(S, { modo: 'para', para: { ...m, rep, tr: t, nu: t.n[0], nv: t.n[1], t: 0 }, u: q.u, v: q.v, y: q.y, vert: null, flip: null, grab: null, s: 0, eq: (sorte() - 0.5) * 0.2, eqv: 0 }); return true; }
    const g = (t.tipo === 'cano' ? null : NA_BORDA[d8]) || (d8 === 'n' && at > 0.8 ? GRINDS.e : GRINDS[d8]); const rep = noMesmo(g.nome, g.pts, t); if (t.nome) S.metas.corr = true;
    Object.assign(S, { modo: 'grind', grind: { ...g, rep, tr: t, s, sen: Math.sign(ao) || 1, t: 0 }, s: Math.max(3.6, Math.abs(ao)), u: q.u, v: q.v, y: q.y, vert: null, flip: null, grab: null, giro: 0, eq: (sorte() < 0.5 ? -1 : 1) * 0.12, eqv: 0 }); S.a = Math.atan2(q.d[0] * S.grind.sen, -q.d[2] * S.grind.sen); return true;
  }
  const equilibra = (dt, x, t) => { S.eqv += (S.eq * (3.6 + t * 1.1) + (sorte() - 0.5) * 9 + x * 8.5) * dt; S.eqv *= 1 - dt * 1.1; S.eq += S.eqv * dt; return Math.abs(S.eq) < 1; };
  function pulo(k = 1) { const f = (3.3 + 2.1 * Math.min(1, S.carga / 0.45)) * k; S.carga = 0; S.estalo = 1; return f; }

  const man = criarManobras({ S, soma, diz, noAr, pulo, equilibra, cai, sorte, pista: { relevo, dentro, barra: naBarra }, vaos: VAOS, escondidas: ESCONDIDAS });
  function sub(dt, c, ap, sol) {
    S.t += dt; buf = ap.grind ? 0.32 : Math.max(0, buf - dt); if (c.grind) buf = Math.max(buf, 0.02); else if (S.ponta) S.ponta.presa = false; S.desvio += ((S.slide ? S.slide.sen * 1.45 : 0) - S.desvio) * Math.min(1, dt * (S.slide ? 11 : 7)); S.estalo = Math.max(0, (S.estalo || 0) - dt * 4.5); S.bate = Math.max(0, (S.bate || 0) - dt * 3.2); S.reverte = Math.max(0, (S.reverte || 0) - dt);
    if (S.modo === 'queda') {
      S.queda += dt; S.s *= 1 - dt * 2.6; const nu = S.u + Math.sin(S.a) * S.s * dt, nv = S.v - Math.cos(S.a) * S.s * dt; if (dentro(nu, nv, 0.5) && relevo(nu, nv)[0] - S.y < 0.2 && !naGuarda(S.u, S.v, nu, nv, S.y)) { S.u = nu; S.v = nv; }
      const h = relevo(S.u, S.v)[0]; S.vy = S.y > h ? S.vy - GAR * dt : 0; S.y = Math.max(h, S.y + S.vy * dt); if (S.queda > 1.7) { Object.assign(S, { s: 0, ...seguro, modo: 'chao', y: relevo(seguro.u, seguro.v)[0], desvio: 0, vy: 0, n: [0, 1, 0] }); inv = 0.6; } return;
    }
    if (S.modo === 'chao') { solta(dt, c);
      const [, gu, gv, tipo, peca] = relevo(S.u, S.v), noHalf = peca === 'half', su = Math.sin(S.a), sv = -Math.cos(S.a), g = gu * su + gv * sv, k = 1 / Math.sqrt(1 + g * g), pende = gu * Math.cos(S.a) + gv * Math.sin(S.a), freia = c.y < -0.55 && !S.manual && !(c.ollie && man.querNollie()), plano = Math.abs(g) < 0.12;
      // manual: botão de segurar no chão, ou baixo-cima / cima-baixo rápido
      if (man.noChao(dt, c, ap, gu, gv)) return; if (!S.manual && !S.slide && S.s > 1.5 && (ap.grab || gesto.manual) && plano) { S.manual = { nome: gesto.manual === 'nose' ? 'Nose Manual' : 'Manual', t: 0, sen: gesto.manual === 'nose' ? -1 : 1 }; soma(S.manual.nome, 100); S.eq = 0.12 * (sorte() < 0.5 ? -1 : 1); S.eqv = 0; } else if (S.manual && ap.grab) S.manual = null; gesto.manual = null;
      if (S.reverte > 0 && ap.grind) { S.reverte = 0; buf = 0; S.desvio += PI; soma('Revert', 100); S.folga = 0.75; }
      if (S.manual) { S.manual.t += dt; S.bases += 90 * dt; S.folga = 0.3; if (!equilibra(dt, c.y, S.manual.t)) { cai(); return; } if (S.s < 1.2 || !plano) S.manual = null; }
      else if (S.combo.length && (S.folga -= dt) <= 0) { S.bases = Math.round(S.bases); fecha(); }
      // impulso no plano; no half, também bombeando na curva, senão ninguém chega à boca de 4 m
      const vmax = (c.ollie ? 8 : 7) + (noHalf ? 2 : 0), empurra = plano && !freia && !S.slide && !S.manual && S.s < vmax, bomba = noHalf && !plano && !freia && g > 0 && S.s > 1 ? 1.5 + (c.ollie ? 1 : 0) : 0; S.rema = empurra && S.s < 5.6 && !c.ollie ? S.rema + dt : 0; let ac = -GR * g * k - S.s * 0.07 + bomba + (empurra ? 4.4 * (1 - S.s / vmax) + 0.3 : 0); if (freia) ac -= Math.min(9, S.s * 6); if (S.slide) ac -= Math.min(5.5, S.s * 5); S.s = Math.max(0, S.s + ac * dt);
      S.vira = c.x; S.a += (c.x * (S.slide ? 0.5 : S.manual ? 1.1 : S.s < 3 ? 2.9 : 2.3) - lim(pende, -3, 3) * GR / Math.max(2.4, S.s) * 0.55) * dt; if (c.ollie) S.carga += dt; S.agacha += ((c.ollie ? 1 : bomba ? 0.7 : 0.25) - S.agacha) * Math.min(1, dt * 9);
      if (S.s < 0.22 && g > 0.1) { S.a += PI; S.s = 0.4; S.desvio += PI; return; }
      if (sol.ollie && S.carga > 0) { const sobe = S.s * g * k; const curva = tipo === 'q' && Math.hypot(gu, gv) > 0.9 && sobe > 0.8, f = man.sai(curva); lanca(curva, pulo(f)); return; }
      const du = Math.sin(S.a), dv = -Math.cos(S.a), ds = S.s * k * dt; let nu = S.u + du * ds, nv = S.v + dv * ds, r = relevo(nu, nv);
      if (tipo === 'q' && r[3] === 'd' && g > 0) { if (buf > 0) { const p = trilhoPerto({ ...S, y: r[0] }, 'lip'); if (p && livreDe(p.t, c) && entraGrind(p, c.x, c.y)) return; } lanca(true, 0.25); return; }
      const deg = r[0] - S.y, max = tipo === 'q' && r[4] === peca ? 0.45 : 0.15, barra = (a, b) => !dentro(a, b) || relevo(a, b)[0] - S.y > max || naGuarda(S.u, S.v, a, b, S.y);
      if (barra(nu, nv)) { const parede = !dentro(nu, nv), okU = !barra(nu, S.v), okV = !okU && !barra(S.u, nv), fr = okU ? Math.abs(dv) : okV ? Math.abs(du) : 1; if (!parede && fr * S.s > 5 && inv <= 0) { S.s *= 0.4; cai(); return; } S.a = okU ? Math.atan2(du || 1e-3, dv * 0.35) : okV ? Math.atan2(-du * 0.35, -dv) : S.a + PI; S.desvio = volta(S.desvio + (okU || okV ? 0 : PI)); S.s *= 1 - 0.65 * fr; return; }
      S.u = nu; S.v = nv; const g2 = r[1] * du + r[2] * dv; if (deg < -0.15 && !(tipo === 'q' && r[4] === peca)) { S.y = Math.max(S.y, r[0]); S.vert = null; noAr(S.s * g * k, du * S.s * k, dv * S.s * k); return; } if ((g - g2) * S.s > 1.5 && g > 0.05 && !(tipo === 'q' && r[3] === 'q')) { S.y = r[0]; S.vert = null; noAr(S.s * g * k * 1.15, du * S.s * k, dv * S.s * k); return; }
      S.y = r[0]; S.n = [-r[1], 1, -r[2]]; if (plano && !S.manual && S.s > 1 && (r[0] === 0 || noHalf && dentro(nu, nv, 1.2))) seguro = { u: S.u, v: S.v, a: S.a };
    } else if (S.modo === 'ar') {
      S.tAr += dt; S.vy -= GAR * dt; if (man.noVoo(dt, buf > 0 && !(S.vy < 3 && trilhoPerto(S)) ? buf : 0)) { buf = 0; return; } S.agacha += (0.55 - S.agacha) * Math.min(1, dt * 7); const alvo = c.x * (S.especial >= 1 ? 10.2 : 7); S.giroV = (S.giroV || 0) + (alvo - (S.giroV || 0)) * Math.min(1, dt * 10); if (Math.abs(c.x) < 0.3 && !(S.inverte > 0)) { const q = Math.round(S.giro / PI) * PI; S.giro += (q - S.giro) * Math.min(1, dt * 5); } S.giro += S.giroV * dt; // solto, ajeita para a meia volta mais próxima
      if (S.vert) S.vert.k = lim((S.vert.v0 - S.vy) / (2 * S.vert.v0), 0, 1);
      if (ap.flip && !S.grab) { if (!S.flip) { const m = S.especial >= 1 && dir8(c.x, c.y) === 'c' ? TRIPLO : FLIPS[dir8(c.x, c.y)]; S.flip = { ...m, k: 0 }; soma(man.nomeFlip(m), m.pts); } else if (S.flip.nome === 'Kickflip' && S.flip.k < 0.7) { const k = S.flip.k * S.flip.t / DUPLO.t; S.flip = { ...DUPLO, k }; S.combo.pop(); S.mult--; soma(man.nomeFlip(DUPLO), DUPLO.pts - 100); } }
      if (S.flip && (S.flip.k += dt / S.flip.t) >= 1) S.flip = null;
      const perto = S.vy < 0 && S.y - relevo(S.u, S.v)[0] < -S.vy * 0.1; if (c.grab && !S.grab && !S.flip && !perto && S.tAr > 0.06 && (ap.grab || !S.jaGrab)) { const d8 = dir8(c.x, c.y), m = S.especial >= 1 && ESPECIAIS[d8] || GRABS[d8]; S.grab = { ...m, d8, t: 0 }; soma(m.nome, m.pts); if (ESPECIAIS[d8] === m || m.inverte) diz(m.nome + '!'); if (m.inverte) S.inverte = 0.01; }
      if (S.grab) { S.grab.t += dt; S.bases += (S.grab.pts > 1000 ? 900 : 220) * dt; if (!c.grab && S.grab.t > 0.22 || perto) S.grab = null; } S.jaGrab = c.grab;
      if (S.inverte > 0) { const T = S.vert ? 2 * S.vert.v0 / GAR * 0.8 : 0.75; S.inverte = Math.min(1, S.inverte + dt / Math.max(0.6, T)); }
      let nu = S.u + S.vu * dt, nv = S.v + S.vv * dt; const f = S.vert?.faixa; if (f) { if (f[0] === 'v') nv = lim(nv, f[1], f[2]); else nu = lim(nu, f[1], f[2]); } if (!dentro(nu, nv)) { if (dentro(nu, S.v)) { nv = S.v; S.vv = 0; } else if (dentro(S.u, nv)) { nu = S.u; S.vu = 0; } else { nu = S.u; nv = S.v; S.vu = S.vv = 0; } }
      const r = relevo(nu, nv), ny = S.y + S.vy * dt; if (S.vert) { S.apice = Math.max(S.y - S.vert.h, S.apice || 0); if (S.vert.peca === 'half' && S.y - TOPO > 1) S.metas.alto = true; } else S.apice = 0;
      if (r[0] - ny > 0.38 && !S.vert || naGuarda(S.u, S.v, nu, nv, S.y)) { const v = Math.hypot(S.vu, S.vv); if (v > 4.5 && inv <= 0) { S.s = 1; cai(); return; } S.vu *= -0.3; S.vv *= -0.3; S.y = ny; const h = relevo(S.u, S.v)[0]; if (ny < h) pousa(h); return; }
      S.u = nu; S.v = nv; S.y = ny; if (buf > 0 && S.vy < 3 && S.tAr > 0.08) { const p = trilhoPerto(S); if (p && livreDe(p.t, c) && entraGrind(p, c.x, c.y)) { buf = 0; return; } } if (S.vy <= 0 && ny <= r[0] || ny < r[0] - 0.05) pousa(r[0]);
    } else if (S.modo === 'grind') {
      const g = S.grind; g.t += dt; S.bases += (g.rep ? 30 : 160) * dt; S.folga = 0.4; S.agacha += (0.5 - S.agacha) * Math.min(1, dt * 8); if (c.ollie) S.carga += dt; if (!equilibra(dt, c.x, g.t)) { cai(); return; }
      const q = noTrilho(g.tr, g.s); S.s = Math.max(2.4, S.s - q.d[1] * g.sen * 6 * dt - 0.35 * dt); g.s += S.s * g.sen * dt; Object.assign(S, { u: q.u, v: q.v, y: q.y }); S.a = Math.atan2(q.d[0] * g.sen, -q.d[2] * g.sen); const hu = q.d[0] * g.sen * S.s, hv = q.d[2] * g.sen * S.s, fim = g.s <= 0 || g.s >= g.tr.L, sai = (vy, l) => { S.grind = null; S.vert = null; noAr(vy, hu + Math.cos(S.a) * l, hv + Math.sin(S.a) * l); S.y += 0.03; };
      if (fim) S.ponta = { tr: g.tr, t: S.t, presa: true }; if (g.tr.tipo === 'lip' && (fim || sol.ollie)) { const [nu, nv] = g.tr.n, vy = sol.ollie ? pulo(0.9) : 0.8, y = S.y; S.u += nu * 0.12; S.v += nv * 0.12; const peca = relevo(S.u, S.v)[4]; S.grind = null; noAr(vy, hu, hv); S.vert = { nu, nv, v0: Math.max(0.5, vy), a: S.a, meio: true, peca, h: y, faixa: faixa(peca) }; return; }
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
    LETRAS.forEach(([l, u, yy, v], i) => { if (!S.letras[i] && Math.hypot(S.u - u, (S.y + 0.7 - yy) * 0.7, S.v - v) < 1.15) { S.letras[i] = true; S.pontos += 500; if (Object.keys(S.letras).length === LETRAS.length) { S.metas.letras = true; diz('INDAIÁ!'); } else diz(l); } });
    man.vigia(); S.acabou = !S.livre && S.resta <= 0 && !S.combo.length && S.modo === 'chao'; return S;
  }
  // troca de lugar na pista sem perder pontos nem tempo (o combo aberto se perde)
  function vaiPara(i) { const L = typeof i === 'object' ? i : LARGADAS[i]; man.limpa(); Object.assign(S, { u: L.u, v: L.v, y: relevo(L.u, L.v)[0], a: L.a, s: L.s, modo: 'chao', giro: 0, desvio: 0, vu: 0, vv: 0, vy: 0, vert: null, flip: null, grab: null, grind: null, para: null, manual: null, carga: 0, combo: [], bases: 0, mult: 0, feitos: {}, inverte: 0 }); seguro = { u: L.u, v: L.v, a: L.a, s: L.s }; inv = 0.6; }
  return { S, anda, vaiPara };
}
