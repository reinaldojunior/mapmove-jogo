// Ida e volta pela mesma rua: o GPS põe as duas em cima da mesma linha (a volta passa por cima da ida e a meia-volta tem raio 0).
// Aqui cada mão vai para o seu lado, a volta à esquerda de quem vai (mão brasileira): na avenida de pista dupla, cada uma na sua pista do
// OpenStreetMap; na rua única, metade para cada lado do eixo dela (MENOR m entre as duas: duas pistas de 8 m e o divisor). A meia-volta vira um arco de verdade e é puxada para trás, para a prova manter a mesma distância.
// Lê o percurso original de dados/percursos/<slug>.json (que não muda) e reescreve public/locais/<slug>.json e a cópia do percurso em
// public/mundo/<slug>/dados.json; não escreve nada no Portal. Depois dela: refazer scripts/urbano/eixos e as malhas (malha.py) e passar o inspetor.
// uso: node scripts/percurso/separar-ida-volta.mjs <slug>
import fs from 'node:fs';
import { PistaReal, JANELA_SEPARADAS, conversorLocal } from '../../src/pista.js';
import { refinarDistancias } from '../../src/refino.js';
import { prepararOSM } from '../../src/osm.js';

const SUAVE = 12, MENOR = 10.5, MAIOR = 14, RAMPA = 70, JUNTO = 7.5;
const suave = (w) => { const t = Math.max(0, Math.min(1, w)); return t * t * (3 - 2 * t); };
const esquerda = (a) => [-Math.cos(a), -Math.sin(a)];
const media = (v, n) => v.map((_, i) => { let s = 0, q = 0; for (let k = Math.max(0, i - n); k <= Math.min(v.length - 1, i + n); k++) { s += v[k]; q++; } return s / q; });

// rotatória (ou praça) no meio da avenida: ida e volta se afastam e se juntam de novo. Se a volta contorna pela direita da ida, as duas se cruzariam na
// entrada e na saída depois de separadas: ali cada uma usa o lado da outra (as metades são ruas do próprio GPS)
function trocarIlhas(p) {
  const n = p.s.length, par = p.s.map((s, i) => { for (let k = 0; k < i - 1; k++) if (Math.hypot(p.x[k] - p.x[i], p.z[k] - p.z[i]) < 3 && Math.cos(p.em(p.s[k]).ang - p.em(s).ang) < -0.5) return k; return -1; }); let trocas = 0;
  for (let i = 1; i < n; i++) {
    if (par[i] >= 0 || par[i - 1] < 0) continue; let k = i; while (k < n && par[k] < 0) k++; if (k >= n) break;
    const b = par[i - 1], a = par[k]; // ida: entra na ilha em a e sai em b; volta: entra em i-1 e sai em k
    if (a >= b || k - i > 24 || b - a > 24 || k - i < 3) { i = k; continue; }
    const P = [], push = (q) => P.push([p.x[q], p.z[q]]); for (let q = a; q <= b; q++) push(q); for (let q = i; q < k; q++) push(q); // laço ida + volta: sentido horário (tela) = volta à direita
    let area = 0; P.forEach((A, q) => { const B = P[(q + 1) % P.length]; area += A[0] * B[1] - B[0] * A[1]; });
    if (area > 60) { const nova = (de, ate, f0, f1) => { const m = ate - de, l = []; for (let q = 0; q <= m; q++) { const f = f0 + (f1 - f0) * q / m, c = Math.max(0, Math.min(n - 2, Math.floor(f))), u = f - c; l.push([p.x[c] + (p.x[c + 1] - p.x[c]) * u, p.z[c] + (p.z[c + 1] - p.z[c]) * u]); } return l; };
      const ida = nova(a, b, k, i - 1), vol = nova(i - 1, k, b, a); ida.forEach(([x, z], q) => { p.x[a + q] = x; p.z[a + q] = z; }); vol.forEach(([x, z], q) => { p.x[i - 1 + q] = x; p.z[i - 1 + q] = z; }); trocas++; }
    i = k;
  }
  return trocas;
}

// ruas do mapa ao lado de cada ponto (metros à direita de quem vai): o meio entre as duas mãos e a distância entre elas. Avenida de pista dupla: cada mão no
// eixo da sua pista; rua única: metade para cada lado do eixo dela
function meioESeparacao(p, ruas, ang) {
  const n = p.s.length, meio = Array(n).fill(null), sep = Array(n).fill(null);
  for (let i = 0; i < n; i++) {
    const fx = Math.sin(ang[i]), fz = -Math.cos(ang[i]), rx = -fz, rz = fx, L = [];
    for (const r of ruas) for (let k = 0; k < r.pts.length - 1; k++) {
      const [ax, az] = r.pts[k], [bx, bz] = r.pts[k + 1], dx = bx - ax, dz = bz - az, l2 = dx * dx + dz * dz; if (l2 < 1 || Math.abs(dx * fx + dz * fz) / Math.sqrt(l2) < 0.94) continue;
      const u = Math.max(0, Math.min(1, ((p.x[i] - ax) * dx + (p.z[i] - az) * dz) / l2)), qx = ax + dx * u - p.x[i], qz = az + dz * u - p.z[i], lat = qx * rx + qz * rz;
      if (Math.abs(qx * fx + qz * fz) < 6 && Math.abs(lat) < 20) L.push([r.nome, lat]);
    }
    L.sort((a, b) => Math.abs(a[1]) - Math.abs(b[1])); if (!L.length || Math.abs(L[0][1]) > 8) continue;
    const [nome, c] = L[0], outra = L.filter((q) => q[0] === nome && q[1] < c - 4)[0] || L.filter((q) => q[0] === nome && q[1] > c + 4 && q[1] < 9)[0], d = outra ? outra[1] : c;
    meio[i] = (c + d) / 2; sep[i] = Math.max(MENOR, Math.min(MAIOR, Math.abs(c - d)));
  }
  const cheio = (v, pad) => { const o = v.slice(); for (let i = 0; i < n; i++) if (o[i] == null) { let a = i - 1, b = i; while (b < n && v[b] == null) b++; o[i] = a >= 0 && b < n ? o[a] + (v[b] - o[a]) / (b - a) : a >= 0 ? o[a] : b < n ? v[b] : pad; } return o; };
  const mediana = (v, m) => v.map((_, i) => { const w = v.slice(Math.max(0, i - m), i + m + 1).sort((a, b) => a - b); return w[w.length >> 1]; });
  return { meio: media(mediana(cheio(meio, -MENOR / 2), 8), 12), sep: media(mediana(cheio(sep, MENOR), 8), 12) };
}

// Prova com várias meias-voltas (Maratona de Piracicaba, 21K a 42K: até oito, e avenida em que se passa quatro vezes). A mão de cada passagem depende só da rua e
// do sentido: quem vai no mesmo sentido usa a mesma pista, quem volta usa a outra, e cada meia-volta ganha o arco dela. O traçado dessas distâncias foi
// clicado à mão no mapa (duas passagens pela mesma avenida saem até 13 m uma da outra), por isso a rua é a mesma até PERTO m
// (percurso à mão no GPS: a mesma avenida aparece até 19 m ao lado no sentido contrário; quem já vinha reconhecido tolera mais 5 ou 7 m)
const PERTO = 13, CONTRA = 19;
// opção da pista (PistaReal) para percurso com várias meias-voltas já separado: sem isso ela cola de novo ida e volta, porque a 3ª passagem fica exatamente
// em cima da 1ª e a conta de "pernas separadas" mistura as três. No jogo, a distância leva `separadas: true`
export const JANELA_VARIAS = JANELA_SEPARADAS; // (a mesma do jogo)
export function separarVarias(percurso, osmDados, pontasDe) {
  const p = new PistaReal(percurso, { exagero: 1.6 }), n = p.s.length, ang = p.s.map((s) => p.em(s).ang), pontas = pontasDe(p, ang);
  const seg = new Int32Array(n); for (let i = 0, k = 0; i < n; i++) { while (k < pontas.length && i >= pontas[k]) k++; seg[i] = k; } // trecho entre meias-voltas
  const rumo = ang.map((a, i) => { let sx = 0, sz = 0; const de = seg[i] ? pontas[seg[i] - 1] + 1 : 0, ate = seg[i] < pontas.length ? pontas[seg[i]] - 3 : n - 1, c = Math.max(Math.min(i, ate - 1), de + 1);
    for (let k = Math.max(de, c - 2); k <= Math.min(ate, c + 2); k++) { sx += Math.sin(ang[k]); sz += Math.cos(ang[k]); } return sx || sz ? Math.atan2(sx, sz) : a; });
  const { meio, sep } = meioESeparacao(p, prepararOSM(osmDados, p.paraLocal.bind(p)).ruas, rumo);
  // primeira passagem de cada lugar (pelo ponto mais perto dela) e sentido em relação a ela: 1 igual, 0 contrário, 2 atravessando
  const G = new Map(), ch = (x, z) => `${Math.floor(x / 15)},${Math.floor(z / 15)}`; for (let i = 0; i < n; i++) { const c = ch(p.x[i], p.z[i]); if (!G.has(c)) G.set(c, []); G.get(c).push(i); }
  const prim = new Int32Array(n), mesma = new Uint8Array(n), duas = new Uint8Array(n);
  for (let i = 0; i < n; i++) {
    const segue = i > 0 && prim[i - 1] !== i - 1; // a passagem já vinha reconhecida
    const L = []; for (let a = -2; a <= 2; a++) for (let b = -2; b <= 2; b++) for (const k of G.get(ch(p.x[i] + a * 15, p.z[i] + b * 15)) || []) if (k < i && prim[k] === k) { const d = Math.hypot(p.x[k] - p.x[i], p.z[k] - p.z[i]), c = Math.cos(rumo[k] - rumo[i]); if (d < (c < 0 ? CONTRA + (segue && !mesma[i - 1] ? 7 : 0) : PERTO + (segue && mesma[i - 1] ? 5 : 0)) && Math.abs(c) > 0.8 && (p.s[i] - p.s[k] > 60 || (seg[k] !== seg[i] && c < 0))) L.push([d, k, c]); }
    L.sort((a, b) => a[0] - b[0]); const [, j = i, c = 1] = L[0] || []; prim[i] = j; mesma[i] = c > 0 ? 1 : 0;
    if (!mesma[i]) for (let k = Math.max(0, j - 1); k <= Math.min(n - 1, j + 1); k++) duas[k] = 1;
  }
  for (const q of pontas) for (let k = q - 1; k >= 0 && p.s[q] - p.s[k] < 60 && !duas[prim[k]]; k--) duas[prim[k]] = 1; // os últimos metros da ida até a ponta
  // buraco curto no meio de um trecho de mão dupla (uma falha de alguns metros) não vira ilha
  for (let i = 1; i < n; i++) if (!duas[i] && duas[i - 1] && prim[i] === i) { let k = i; while (k < n && !duas[k]) k++; if (k < n && p.s[k] - p.s[i] < 40 && seg[k] === seg[i]) for (let q = i; q < k; q++) duas[q] = 1; }
  const v = Array.from({ length: n }, (_, i) => { const j = prim[i]; if (!duas[j]) return j === i ? null : [p.x[j] - p.x[i], p.z[j] - p.z[i]].map((q, k) => { const [ex, ez] = esquerda(rumo[j]), l = (p.x[j] - p.x[i]) * ex + (p.z[j] - p.z[i]) * ez; return (k ? ez : ex) * l; });
    const [ex, ez] = esquerda(rumo[j]), d = -meio[j] + (mesma[i] ? -1 : 1) * sep[j] / 2, l = (p.x[j] - p.x[i]) * ex + (p.z[j] - p.z[i]) * ez + d; return [ex * l, ez * l]; }); // só para o lado: o avanço de cada passagem não muda
  const w = v.map((q) => q ? [...q] : [0, 0]);
  for (let i = 0; i < n; i++) if (!v[i]) {
    let e0 = i, e1 = i; while (e0 > 0 && !v[e0]) e0--; while (e1 < n - 1 && !v[e1]) e1++; const R = v[e0] && v[e1] && p.s[e1] - p.s[e0] < 130 ? 28 : RAMPA;
    let m = 0, f = null; for (let k = Math.max(0, i - 20); k <= Math.min(n - 1, i + 20); k++) if (v[k] && seg[k] === seg[i]) { const t = suave(1 - Math.abs(p.s[k] - p.s[i]) / R); if (t > m) { m = t; f = v[k]; } }
    if (f) w[i] = [f[0] * m, f[1] * m];
  }
  // o deslocamento muda devagar (sem degrau quando a rua do mapa troca), sem misturar os dois lados de uma meia-volta
  for (let k = 0; k < 6; k++) { const c = w.map((q) => q.slice()); for (let i = 1; i < n - 1; i++) if (seg[i - 1] === seg[i + 1] && Math.cos(rumo[i - 1] - rumo[i + 1]) > 0.9) for (const e of [0, 1]) w[i][e] = (c[i - 1][e] + 2 * c[i][e] + c[i + 1][e]) / 4; }
  const cruza = (P, Q, S, T) => { const d = (Q[0] - P[0]) * (T[1] - S[1]) - (Q[1] - P[1]) * (T[0] - S[0]); if (Math.abs(d) < 1e-9) return null; const t = ((S[0] - P[0]) * (T[1] - S[1]) - (S[1] - P[1]) * (T[0] - S[0])) / d, u = ((S[0] - P[0]) * (Q[1] - P[1]) - (S[1] - P[1]) * (Q[0] - P[0])) / d; return t > 0 && t < 1 && u > 0 && u < 1 ? [P[0] + t * (Q[0] - P[0]), P[1] + t * (Q[1] - P[1])] : null; };
  const limpa = (q) => {
    for (let i = 0; i < q.length - 3; i++) for (let k = Math.min(q.length - 2, i + 24); k > i + 1; k--) { const c = cruza(q[i], q[i + 1], q[k], q[k + 1]); if (c) { q.splice(i + 1, k - i, [c[0], c[1], q[i][2], q[i][3]]); break; } }
    for (let pas = 0; pas < SUAVE; pas++) q = q.map((c, i) => { const d = Math.hypot(...w[c[3]]) > 0.3; return !d || !i || i === q.length - 1 ? c : [(q[i - 1][0] + 2 * c[0] + q[i + 1][0]) / 4, (q[i - 1][1] + 2 * c[1] + q[i + 1][1]) / 4, c[2], c[3]]; });
    return q;
  };
  const ponto = (i) => [p.x[i] + w[i][0], p.z[i] + w[i][1], p.e[i], i];
  const monta = (recuo) => {
    let ini = 0; const pts = [], estica = Math.max(0, -recuo);
    for (const q of pontas) {
      let a = p.s.findIndex((s) => s >= p.s[q] - Math.max(0, recuo) - 6); a = Math.max(ini + 2, a); const r = rumo[Math.max(0, a - 2)], j = prim[a], L = duas[j] ? sep[j] : MENOR, [ex, ez] = esquerda(r), fx = Math.sin(r), fz = -Math.cos(r);
      const ida = []; for (let i = ini; i <= a; i++) ida.push(ponto(i)); pts.push(...limpa(ida)); const A0 = ponto(a), A = [A0[0] + fx * estica, A0[1] + fz * estica];
      for (let d = 5; d <= estica; d += 5) pts.push([A0[0] + fx * d, A0[1] + fz * d, p.e[a]]);
      for (let k = 1; k < 10; k++) { const t = Math.PI * k / 10, u = L / 2 * (1 - Math.cos(t)), h = L / 2 * Math.sin(t); pts.push([A[0] + ex * u + fx * h, A[1] + ez * u + fz * h, p.e[a]]); }
      for (let d = estica; d > 0; d -= 5) pts.push([A0[0] + ex * L + fx * d, A0[1] + ez * L + fz * d, p.e[a]]);
      let b = q; while (b < n - 1 && ((p.x[b] + w[b][0] - A0[0]) * fx + (p.z[b] + w[b][1] - A0[1]) * fz) > 0.5) b++; ini = b;
    }
    const fim = []; for (let i = ini; i < n; i++) fim.push(ponto(i)); pts.push(...limpa(fim)); return pts;
  };
  const o = conversorLocal(...p.refLatLng), O = o(p.refLatLng[0], p.refLatLng[1]), k = 1e-3, la = o(p.refLatLng[0] + k, p.refLatLng[1]), lo = o(p.refLatLng[0], p.refLatLng[1] + k);
  const volta = ([x, z, e]) => [+(p.refLatLng[0] + (z - O.z) / (la.z - O.z) * k).toFixed(7), +(p.refLatLng[1] + (x - O.x) / (lo.x - O.x) * k).toFixed(7), +e.toFixed(1)];
  let melhor = null; for (let r = -40; r <= 80; r += 5) { const P = monta(r).map(volta), t = new PistaReal(P, { exagero: 1.6, janela: JANELA_VARIAS }).total; if (!melhor || Math.abs(t - p.total) < Math.abs(melhor.total - p.total)) melhor = { percurso: P, total: t, recuo: r, antes: p.total, pontas: pontas.map((i) => Math.round(p.s[i])) }; }
  return melhor;
}
// meias-voltas: primeiro ponto depois de cada ponta em que o percurso volta por onde veio há menos de 40 m
function acharPontas(p, ang) {
  const L = []; for (let i = 2; i < p.s.length; i++) { if (L.length && p.s[i] - p.s[L.at(-1)] < 80) continue; for (let k = i - 2; k >= 0 && p.s[i] - p.s[k] < 40; k--) if (Math.hypot(p.x[k] - p.x[i], p.z[k] - p.z[i]) < JUNTO && Math.cos(ang[k] - ang[i]) < -0.5) { L.push(i); break; } } return L;
}

export function separar(percurso, osmDados) {
  const p = new PistaReal(percurso, { exagero: 1.6 }); { const a = p.s.map((s) => p.em(s).ang); if (acharPontas(p, a).length > 1) return separarVarias(percurso, osmDados, acharPontas); }
  const trocas = trocarIlhas(p), n = p.s.length;
  const ang = p.s.map((s) => p.em(s).ang);
  // rumo sem o tremido do GPS: média de ±10 m
  // (a janela não passa da meia-volta, senão a média mistura os dois sentidos; os 3 pontos colados na ponta repetem o rumo de antes/depois dela)
  let vira = -1; for (let i = 2; i < n && vira < 0; i++) if (Math.hypot(p.x[i] - p.x[i - 2], p.z[i] - p.z[i - 2]) < JUNTO && Math.cos(ang[i] - ang[i - 2]) < -0.5) vira = i - 1;
  const rumo = ang.map((a, i) => { let sx = 0, sz = 0; const c = vira < 0 ? i : i <= vira ? Math.min(i, vira - 3) : Math.max(i, vira + 3), de = vira >= 0 && i > vira ? vira + 2 : 0, ate = vira >= 0 && i <= vira ? vira - 2 : n - 1;
    for (let k = Math.max(de, c - 2); k <= Math.min(ate, c + 2); k++) { sx += Math.sin(ang[k]); sz += Math.cos(ang[k]); } return Math.atan2(sx, sz); });
  const { meio, sep } = meioESeparacao(p, prepararOSM(osmDados, p.paraLocal.bind(p)).ruas, rumo);
  // primeira passagem por cada lugar e se ele tem as duas mãos
  const prim = new Int32Array(n), mesma = new Uint8Array(n), duas = new Uint8Array(n); let ponta = -1;
  for (let i = 0; i < n; i++) {
    let j = i; for (let k = 0; k < i - 1; k++) if (Math.hypot(p.x[k] - p.x[i], p.z[k] - p.z[i]) < JUNTO && (p.s[i] - p.s[k] > 60 || Math.cos(ang[k] - ang[i]) < -0.5)) { j = k; break; }
    for (let k = j; j < i && k < Math.min(n, j + 6) && k < i - 1; k++) if (Math.hypot(p.x[k] - p.x[i], p.z[k] - p.z[i]) < Math.hypot(p.x[j] - p.x[i], p.z[j] - p.z[i])) j = k;
    // 1 = primeira passagem ou repetida no mesmo sentido; 0 = volta; 2 = atravessando ou saindo pela esquina (não pertence a nenhuma das mãos)
    const c = j === i ? 1 : Math.cos(ang[j] - ang[i]); prim[i] = j; mesma[i] = c > 0.5 ? 1 : c < -0.5 ? 0 : 2;
    if (!mesma[i]) { for (let k = Math.max(0, j - 1); k <= Math.min(n - 1, j + 1); k++) duas[k] = 1; if (ponta < 0 && p.s[i] - p.s[j] < 40) ponta = i; }
  }
  if (ponta >= 0) for (let k = ponta - 1; k >= 0 && !duas[k]; k--) duas[k] = 1; // os últimos metros da ida até a ponta
  const larg = sep, v = Array.from({ length: n }, (_, i) => { const j = prim[i]; if (!duas[j] || mesma[i] === 2) return null; const [ex, ez] = esquerda(rumo[j]), d = -meio[j] + (mesma[i] ? -1 : 1) * sep[j] / 2; return [p.x[j] + ex * d - p.x[i], p.z[j] + ez * d - p.z[i]]; });
  // entradas e saídas: o deslocamento some aos poucos em RAMPA m (menos na meia-volta, que ganha o arco)
  const w = v.map((q) => q ? [...q] : [0, 0]);
  for (let i = 0; i < n; i++) if (!v[i]) {
    let e0 = i, e1 = i; while (e0 > 0 && !v[e0]) e0--; while (e1 < n - 1 && !v[e1]) e1++; // ilha curta: entrada e saída curtas, para seguir a rua dela
    const R = v[e0] && v[e1] && p.s[e1] - p.s[e0] < 130 ? 28 : RAMPA;
    let m = 0, f = null; for (let k = Math.max(0, i - 20); k <= Math.min(n - 1, i + 20); k++) if (v[k] && (k < ponta) === (i < ponta)) { const t = suave(1 - Math.abs(p.s[k] - p.s[i]) / R); if (t > m) { m = t; f = v[k]; } }
    if (f) w[i] = [f[0] * m, f[1] * m];
  }
  // o lado de dentro das esquinas dobra sobre si mesmo: corta o laço (o arco da meia-volta não entra)
  const limpa = (q) => {
  const cruza = (P, Q, S, T) => { const d = (Q[0] - P[0]) * (T[1] - S[1]) - (Q[1] - P[1]) * (T[0] - S[0]); if (Math.abs(d) < 1e-9) return null; const t = ((S[0] - P[0]) * (T[1] - S[1]) - (S[1] - P[1]) * (T[0] - S[0])) / d, u = ((S[0] - P[0]) * (Q[1] - P[1]) - (S[1] - P[1]) * (Q[0] - P[0])) / d; return t > 0 && t < 1 && u > 0 && u < 1 ? [P[0] + (Q[0] - P[0]) * t, P[1] + (Q[1] - P[1]) * t] : null; };
  for (let i = 0; i < q.length - 3; i++) for (let k = Math.min(q.length - 2, i + 24); k > i + 1; k--) { const c = cruza(q[i], q[i + 1], q[k], q[k + 1]); if (c) { q.splice(i + 1, k - i, [c[0], c[1], q[i][2], q[i][3]]); break; } }
  // esquinas: média curta (SUAVE passadas, abre as curvas fechadas do GPS), sem mexer nas pontas nem em quem não foi deslocado
  for (let pas = 0; pas < SUAVE; pas++) q = q.map((c, i) => { const d = typeof c[3] === 'number' && Math.hypot(...w[c[3]]) > 0.3; return !d || !i || i === q.length - 1 ? c : [(q[i - 1][0] + 2 * c[0] + q[i + 1][0]) / 4, (q[i - 1][1] + 2 * c[1] + q[i + 1][1]) / 4, c[2], c[3]]; });
  return q; };
  const monta = (recuo) => {
    // fim da ida: `recuo` m antes da ponta; a volta começa em frente, do outro lado
    // (recuo negativo: a ponta vai mais para a frente, em linha reta pela mesma rua, para devolver os metros que as esquinas por dentro tiraram)
    const estica = Math.max(0, -recuo); let a = p.s.findIndex((s) => s >= p.s[ponta] - Math.max(0, recuo) - 6);
    const r = rumo[Math.max(0, a - 2)], L = larg[a], [ex, ez] = esquerda(r), fx = Math.sin(r), fz = -Math.cos(r), A0 = [p.x[a] + w[a][0], p.z[a] + w[a][1]], A = [A0[0] + fx * estica, A0[1] + fz * estica];
    const pts = []; for (let i = 0; i <= a; i++) pts.push([p.x[i] + w[i][0], p.z[i] + w[i][1], p.e[i], i]);
    for (let d = 5; d <= estica; d += 5) pts.push([A0[0] + fx * d, A0[1] + fz * d, p.e[a], 'arco']);
    for (let k = 1; k < 10; k++) { const t = Math.PI * k / 10, u = L / 2 * (1 - Math.cos(t)), h = L / 2 * Math.sin(t); pts.push([A[0] + ex * u + fx * h, A[1] + ez * u + fz * h, p.e[a], 'arco']); }
    for (let d = estica; d > 0; d -= 5) pts.push([A0[0] + ex * L + fx * d, A0[1] + ez * L + fz * d, p.e[a], 'arco']);
    const fimReta = pts.length;
    let b = ponta; while (b < n - 1 && ((p.x[b] + w[b][0] - A0[0]) * fx + (p.z[b] + w[b][1] - A0[1]) * fz) > 0.5) b++;
    for (let i = b; i < n; i++) pts.push([p.x[i] + w[i][0], p.z[i] + w[i][1], p.e[i], i]);
    return [...limpa(pts.slice(0, a + 1)), ...pts.slice(a + 1, fimReta), ...limpa(pts.slice(fimReta))];
  };
  const o = conversorLocal(...p.refLatLng), O = o(p.refLatLng[0], p.refLatLng[1]), k = 1e-3, la = o(p.refLatLng[0] + k, p.refLatLng[1]), lo = o(p.refLatLng[0], p.refLatLng[1] + k); // plano: inverte pelas derivadas
  const volta = ([x, z, e]) => [+(p.refLatLng[0] + (z - O.z) / (la.z - O.z) * k).toFixed(7), +(p.refLatLng[1] + (x - O.x) / (lo.x - O.x) * k).toFixed(7), +e.toFixed(1)];
  if (ponta < 0) {
    if (!duas.some(Boolean)) return { percurso, total: p.total, antes: p.total };
    // sem meia-volta, mas com um pedaço de rua repetido no sentido contrário (Maratona de Piracicaba 5K: a chegada volta pela rua da largada): só separa as mãos ali
    const P = limpa(p.s.map((_, i) => [p.x[i] + w[i][0], p.z[i] + w[i][1], p.e[i], i])).map(volta);
    return { percurso: P, total: new PistaReal(P, { exagero: 1.6 }).total, antes: p.total, separados: duas.reduce((t, d) => t + d, 0) };
  }
  let melhor = null; for (let r = -40; r <= 80; r += 2.5) { const P = monta(r).map(volta), t = new PistaReal(P, { exagero: 1.6 }).total; if (!melhor || Math.abs(t - p.total) < Math.abs(melhor.total - p.total)) melhor = { percurso: P, total: t, recuo: r, antes: p.total, ponta: p.s[ponta], trocas }; }
  return melhor;
}

// lat/lng -> plano dos dados do Mundo Real, pelo próprio percurso original (que tem os dois lados): ajuste afim por mínimos quadrados
function afim(de, para) {
  const [c0, c1] = [0, 1].map((k) => de.reduce((s, q) => s + q[k], 0) / de.length), M = [[0, 0, 0], [0, 0, 0], [0, 0, 0]], B = [[0, 0], [0, 0], [0, 0]];
  de.forEach((q, i) => { const l = [q[0] - c0, q[1] - c1, 1]; for (let a = 0; a < 3; a++) { for (let b = 0; b < 3; b++) M[a][b] += l[a] * l[b]; for (let b = 0; b < 2; b++) B[a][b] += l[a] * para[i][b]; } });
  for (let a = 0; a < 3; a++) { const pv = M[a][a]; for (let b = 0; b < 3; b++) M[a][b] /= pv; for (let b = 0; b < 2; b++) B[a][b] /= pv; for (let c = 0; c < 3; c++) if (c !== a) { const f = M[c][a]; for (let b = 0; b < 3; b++) M[c][b] -= f * M[a][b]; for (let b = 0; b < 2; b++) B[c][b] -= f * B[a][b]; } }
  return (la, lo) => [0, 1].map((k) => B[0][k] * (la - c0) + B[1][k] * (lo - c1) + B[2][k]);
}

if (process.argv[1]?.endsWith('separar-ida-volta.mjs')) {
  const slug = process.argv[2], R = new URL('../../', import.meta.url), url = (f) => new URL(f, R), ler = (f) => JSON.parse(fs.readFileSync(url(f)));
  const orig = ler(`dados/percursos/${slug}.json`), osm = ler(`public/osm/${slug}.json`), local = ler(`public/locais/${slug}.json`), mundo = ler(`public/mundo/${slug}/dados.json`);
  const ref = refinarDistancias(orig.distancias.map((d) => ({ rotulo: d.rotulo, km: +d.kmOficial, percurso: d.percurso })));
  // conversão tirada de uma vez dos pontos que o mundo ainda tem (com o percurso original); rodando de novo, usa a mesma conta guardada
  const base = mundo.afimPercurso ? null : orig.distancias.at(-1), T = mundo.afimPercurso || (() => { const f = afim(base.percurso, mundo.percursos[base.rotulo]); const [la, lo] = base.percurso[0], o = f(la, lo), a = f(la + 0.01, lo), b = f(la, lo + 0.01); return { la, lo, o, a: [(a[0] - o[0]) * 100, (a[1] - o[1]) * 100], b: [(b[0] - o[0]) * 100, (b[1] - o[1]) * 100] }; })();
  const dado = (la, lo) => [0, 1].map((k) => +(T.o[k] + (la - T.la) * T.a[k] + (lo - T.lo) * T.b[k]).toFixed(2));
  if (base) console.log('erro da conversão:', Math.max(...base.percurso.map((q, i) => { const v = dado(q[0], q[1]), w = mundo.percursos[base.rotulo][i]; return Math.hypot(v[0] - w[0], v[1] - w[1]); })).toFixed(3), 'm');
  mundo.afimPercurso = T;
  for (const d of local.corrida_distancias) {
    const r = separar(ref.find((x) => x.rotulo === d.rotulo).percurso, osm); d.percurso = r.percurso; if (r.pontas?.length > 1) d.separadas = true; else delete d.separadas; mundo.percursos[d.rotulo] = r.percurso.map((q) => [...dado(q[0], q[1]), q[2]]);
    console.log(d.rotulo, `${r.antes.toFixed(0)} m -> ${r.total.toFixed(0)} m`, r.pontas ? `${r.pontas.length} meias-voltas em ${r.pontas.join(', ')} m, recuo ${r.recuo}` : r.recuo != null ? `meia-volta em ${r.ponta.toFixed(0)} m, recuo ${r.recuo}, rotatórias trocadas ${r.trocas}` : `sem meia-volta${r.separados ? ', mãos separadas onde a rua se repete' : ''}`, r.percurso.length, 'pontos');
  }
  if (!/separad/.test(local.fonte)) local.fonte += '; ida e volta em mãos separadas (scripts/percurso/separar-ida-volta.mjs)';
  fs.writeFileSync(url(`public/locais/${slug}.json`), JSON.stringify(local)); fs.writeFileSync(url(`public/mundo/${slug}/dados.json`), JSON.stringify(mundo));
}
