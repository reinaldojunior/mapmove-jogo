// Vikings Run 5K refeita em cima da pista de verdade. O traçado do Portal foi desenhado à mão (155 pontos, um a cada 33 m): cortava as curvas por cima da
// grama, ficava ~10 m a leste no kartódromo e tinha três vai e volta no mesmo lugar (aos 440 m, na volta e na saída do kartódromo), que viravam meias-voltas
// de raio < 4 m com zebra atravessada. Aqui a mesma ordem de passagem segue o autódromo e o kartódromo do OpenStreetMap (highway=raceway), sem meia-volta; os
// metros que faltam para 5 km vêm da largada e da chegada, mais atrás na mesma reta. O Portal não muda.
// Escreve public/locais/<slug>.json e a cópia do percurso em public/mundo/<slug>/dados.json. Depois: scripts/inspecao/inspetor.mjs --prova <slug>.
// uso: node scripts/percurso/vikings.mjs   (dados: dados/percursos/vikings-osm.json, tirado do OpenStreetMap, e o percurso do Portal ao lado)
import fs from 'node:fs';
import { PistaReal, JANELA_SEPARADAS } from '../../src/pista.js';

const SLUG = 'vikings-run-2027-2027-01-23', R = new URL('../../', import.meta.url), url = (f) => new URL(f, R), ler = (f) => JSON.parse(fs.readFileSync(url(f)));
const osm = ler('dados/percursos/vikings-osm.json'), portal = ler(`dados/percursos/${SLUG}.json`), mundo = ler(`public/mundo/${SLUG}/dados.json`);
const LA0 = mundo.lat0, LO0 = mundo.lon0, F = LA0 * Math.PI / 180, ALVO = 5000, METADE = 4.4, RAMPA = 60;
const KY = 111132.95 - 559.82 * Math.cos(2 * F) + 1.175 * Math.cos(4 * F), KX = 111412.84 * Math.cos(F) - 93.5 * Math.cos(3 * F); // metros por grau (WGS84), como em gerar-mundo-real.py
const m = ([la, lo]) => [(lo - LO0) * KX, (la - LA0) * KY], geo = ([x, y]) => [LA0 + y / KY, LO0 + x / KX];
const via = (id, a, b) => { const p = osm.vias[id].map(m); return b >= a ? p.slice(a, b + 1) : p.slice(b, a + 1).reverse(); };
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);

// pedaços da pista (ids do OpenStreetMap)
const AUTODROMO = 423654779, MIOLO = 423654780, KART = 423655208, KART_DENTRO = 423655677, KART_ESQ = 1372675572, BOXES = 423656308;
const RETA = via(AUTODROMO, 0, 3); // reta principal, no sentido da largada
// largada → reta → curva de baixo → miolo → trecho de fora → saída para os boxes (na volta, o mesmo caminho ao contrário)
const IDA = [...via(AUTODROMO, 4, 15), ...via(MIOLO, 0, 45), ...via(AUTODROMO, 18, 30)];
// ligações sem pista no mapa (pátio dos boxes ↔ kartódromo) e o miolo do kartódromo: pontos em metros, conferidos com o traçado do Portal
const LIG = Object.fromEntries(Object.entries(osm.ligacoes).map(([k, v]) => [k, v.map(m)]));
const LADO = [
  ...LIG.saida, ...via(BOXES, 6, 1), ...LIG.kartEntra, ...via(KART, 0, 0), ...via(KART_DENTRO, 19, 8), ...via(KART_ESQ, 1, 2), ...LIG.kartMiolo,
  ...via(KART_DENTRO, 5, 1), ...LIG.kartDesce, ...via(KART, 16, 5), ...LIG.kartSai, ...via(BOXES, 11, 10), ...LIG.entrada
];

// Catmull-Rom centrípeta pelos nós (a curva passa por eles e sai redonda), em passos de `passo` m, e depois uma média curta
function curva(P, passo = 2) {
  P = P.filter((q, i) => !i || dist(q, P[i - 1]) > 1.5); const o = [];
  for (let i = 0; i < P.length - 1; i++) {
    const p1 = P[i], p2 = P[i + 1], p0 = P[i - 1] || [2 * p1[0] - p2[0], 2 * p1[1] - p2[1]], p3 = P[i + 2] || [2 * p2[0] - p1[0], 2 * p2[1] - p1[1]];
    const t0 = 0, t1 = t0 + Math.sqrt(dist(p0, p1)), t2 = t1 + Math.sqrt(dist(p1, p2)), t3 = t2 + Math.sqrt(dist(p2, p3)), n = Math.max(1, Math.round(dist(p1, p2) / passo));
    const mix = (a, b, ta, tb, t) => [0, 1].map((k) => (a[k] * (tb - t) + b[k] * (t - ta)) / (tb - ta));
    for (let k = 0; k < n; k++) { const t = t1 + (t2 - t1) * k / n, a = mix(p0, p1, t0, t1, t), b = mix(p1, p2, t1, t2, t), c = mix(p2, p3, t2, t3, t); o.push(mix(mix(a, b, t0, t2, t), mix(b, c, t1, t3, t), t1, t2, t)); }
  }
  o.push(P.at(-1)); return o;
}
const passo = (P, d) => { const o = [P[0]]; let r = d; for (let i = 1; i < P.length; i++) { let a = P[i - 1], l = dist(a, P[i]); while (l >= r) { const f = r / l; a = [a[0] + (P[i][0] - a[0]) * f, a[1] + (P[i][1] - a[1]) * f]; o.push(a); l = dist(a, P[i]); r = d; } r -= l; } if (dist(o.at(-1), P.at(-1)) > 0.5) o.push(P.at(-1)); return o; };
const media = (P, vezes) => { for (let v = 0; v < vezes; v++) P = P.map((q, i) => (!i || i === P.length - 1 ? q : [0, 1].map((k) => (P[i - 1][k] + 2 * q[k] + P[i + 1][k]) / 4))); return P; };

// altitude do Portal (Copernicus): a do ponto mais perto do traçado antigo, com média de ±24 m
const alt = portal.distancias[0].percurso.map((q) => [...m(q), q[2]]);
const altura = ([x, y]) => { let b = [Infinity, 0]; for (let i = 0; i < alt.length - 1; i++) { const [ax, ay, ae] = alt[i], [bx, by, be] = alt[i + 1], l = (bx - ax) ** 2 + (by - ay) ** 2, u = l ? Math.max(0, Math.min(1, ((x - ax) * (bx - ax) + (y - ay) * (by - ay)) / l)) : 0, d = Math.hypot(ax + (bx - ax) * u - x, ay + (by - ay) * u - y); if (d < b[0]) b = [d, ae + (be - ae) * u]; } return b[1]; };

// curva fechada demais (raio < min): alisa só ela, até caber; `min` muda com o lugar (a pista do kartódromo tem curva de ~8 m de raio de verdade)
const raio = (P, i) => { const a = P[i - 2], b = P[i], c = P[i + 2]; if (!a || !c) return Infinity; const g = Math.atan2(c[1] - b[1], c[0] - b[0]) - Math.atan2(b[1] - a[1], b[0] - a[0]), l = (dist(a, b) + dist(b, c)) / 2; return l / Math.max(1e-6, Math.abs(Math.atan2(Math.sin(g), Math.cos(g)))); };
function abrir(P, min) {
  for (let v = 0; v < 400; v++) {
    const quais = new Set(); for (let i = 2; i < P.length - 2; i++) if (raio(P, i) < min(i)) for (let k = i - 4; k <= i + 4; k++) if (k > 0 && k < P.length - 1) quais.add(k);
    if (!quais.size) break; P = P.map((q, i) => (quais.has(i) ? [0, 1].map((k) => (P[i - 1][k] + 2 * q[k] + P[i + 1][k]) / 4) : q));
  }
  return P;
}
// a reta principal e a do miolo quase se encostam (o meio de uma a 14 m do meio da outra): afasta as duas até caberem as quatro mãos lado a lado
function afastar(P, min = 4 * METADE + 0.6) {
  for (let v = 0; v < 40; v++) {
    const w = P.map(() => [0, 0]); let algum = false;
    for (let i = 0; i < P.length; i++) for (let j = i + 25; j < P.length; j++) { const d = dist(P[i], P[j]); if (d >= min) continue; algum = true; for (const e of [0, 1]) { const u = (P[i][e] - P[j][e]) / d * (min - d) * 0.25; w[i][e] += Math.abs(u) > Math.abs(w[i][e]) ? u - w[i][e] : 0; w[j][e] -= Math.abs(u) > Math.abs(w[j][e]) ? u + w[j][e] : 0; } }
    if (!algum) break; const l = media(media(w, 6), 6); P = P.map((q, i) => [q[0] + l[i][0], q[1] + l[i][1]]);
  }
  return P;
}
export function montar(recuo) { // recuo = metros da reta principal antes do nó 3 (fim da reta)
  const reta = []; let falta = recuo; for (let i = RETA.length - 1; i > 0; i--) { if (i === 1) falta = Math.min(falta, dist(RETA[1], RETA[0])); const l = dist(RETA[i], RETA[i - 1]); reta.unshift(RETA[i]); if (l >= falta) { const f = falta / l; reta.unshift([0, 1].map((k) => RETA[i][k] + (RETA[i - 1][k] - RETA[i][k]) * f)); break; } falta -= l; }
  // uma linha só da largada à chegada; a volta pelo autódromo é a ida ao contrário, ponto por ponto (o jogo reconhece a mesma rua)
  const todo = media(passo(curva([...reta, ...IDA, ...LADO, ...IDA.slice().reverse()]), 4), 3), corte = IDA.at(-1);
  let iS = 0, iV = 0; todo.forEach((q, i) => { if (i < todo.length / 2 ? dist(q, corte) < dist(todo[iS], corte) : false) iS = i; }); iV = todo.length - 1; todo.forEach((q, i) => { if (i > todo.length / 2 && dist(q, corte) < dist(todo[iV], corte)) iV = i; });
  // a esquina do miolo com o trecho de fora (~90°) é a única curva do autódromo que precisa abrir; nas em U o raio é o da pista
  const reto = afastar(todo.slice(0, iS + 1)), esq = m(osm.vias[MIOLO].at(-1)), ida = abrir(reto, (i) => (dist(reto[i], esq) < 30 ? 17 : 0)), eixo = [...ida, ...todo.slice(iS + 1, iV), ...ida.slice().reverse()], fV = eixo.length - ida.length;
  // o autódromo tem 15 m de largura e a prova passa nele duas vezes: cada passagem fica na sua metade (80 cm entre as duas, onde cabem os discos e a perna do pórtico), à esquerda de quem corre (assim as duas não se
  // cruzam na saída para os boxes: a ida sai pela rua de baixo e a volta chega pela de cima). O afastamento some em RAMPA m depois da saída
  const lados = eixo.map((q, i) => {
    const a = eixo[Math.max(0, i - 2)], b = eixo[Math.min(eixo.length - 1, i + 2)], l = dist(a, b) || 1, longe = i <= iS || i >= fV ? 0 : Math.min(i - iS, fV - i) * 4;
    const w = Math.max(0, 1 - longe / RAMPA), d = METADE * w * w * (3 - 2 * w); return [q[0] - (b[1] - a[1]) / l * d, q[1] + (b[0] - a[0]) / l * d];
  });
  const P = abrir(lados, (i) => (dist(lados[i], esq) < 30 ? 13 : 0));
  let e = P.map(altura); e = e.map((_, i) => { let s = 0, n = 0; for (let k = Math.max(0, i - 6); k <= Math.min(e.length - 1, i + 6); k++) { s += e[k]; n++; } return s / n; });
  return P.map((q, i) => [...geo(q).map((v) => +v.toFixed(7)), +e[i].toFixed(1)]);
}
export const pistaDe = (P) => new PistaReal(P, { exagero: 0, janela: JANELA_SEPARADAS });
const total = (P) => pistaDe(P).total;

if (process.argv[1]?.endsWith('vikings.mjs')) {
  let a = 60, b = 420; for (let k = 0; k < 24; k++) { const c = (a + b) / 2; if (total(montar(c)) < ALVO) a = c; else b = c; }
  const P = montar(b), pista = pistaDe(P); let sobe = 0; for (let i = 1; i < P.length; i++) sobe += Math.max(0, P[i][2] - P[i - 1][2]);
  let rMin = [Infinity, 0]; for (let s = 10; s < pista.total - 10; s += 2) { const g = pista.em(s + 5).ang - pista.em(s - 5).ang, r = 10 / Math.max(1e-6, Math.abs(Math.atan2(Math.sin(g), Math.cos(g)))); if (r < rMin[0]) rMin = [r, s]; }
  console.log(`${pista.total.toFixed(1)} m, ${P.length} pontos, largada ${b.toFixed(0)} m antes do fim da reta, sobe ${sobe.toFixed(0)} m, menor raio ${rMin[0].toFixed(1)} m aos ${rMin[1]} m`);
  const ap = []; for (let s = 10; s < pista.total - 10; s += 5) { const g = pista.em(s + 6).ang - pista.em(s - 6).ang, r = 12 / Math.max(1e-6, Math.abs(Math.atan2(Math.sin(g), Math.cos(g)))); if (r < 16) { if (ap.length && s - ap.at(-1)[1] <= 10) { ap.at(-1)[1] = s; ap.at(-1)[2] = Math.min(r, ap.at(-1)[2]); } else ap.push([s, s, r]); } }
  console.log('curvas com raio < 16 m:', ap.map(([a, b, r]) => `${a}-${b} (${r.toFixed(0)} m)`).join(', '));
  let perto = [Infinity]; for (let a = 0; a < pista.total; a += 4) for (let b = a + 60; b < pista.total; b += 4) { const p = pista.em(a), q = pista.em(b), d = Math.hypot(p.x - q.x, p.z - q.z); if (d < perto[0]) perto = [d, a, b]; }
  console.log(`passagens mais próximas: ${perto[0].toFixed(1)} m (${perto[1]} e ${perto[2]})`);
  fs.writeFileSync(url(`public/locais/${SLUG}.json`), JSON.stringify({ nome: portal.nome, cidade: portal.cidade, fonte: 'mesma ordem de passagem do percurso do Portal, em cima da pista do OpenStreetMap (© colaboradores do OpenStreetMap, ODbL); ver scripts/percurso/vikings.mjs', corrida_distancias: [{ rotulo: '5K', km: 5, separadas: true, subida_m: Math.round(sobe), percurso: P }] }));
  // partes do autódromo, do kartódromo e das ruas internas que a prova não usa: src/autodromoVivo.js pinta no chão do jogo ([x, z] em metros dos dados)
  const eixo = []; for (let s = 0; s <= pista.total; s += 3) { const [la, lo] = P[Math.min(P.length - 1, Math.round(s / pista.total * (P.length - 1)))]; eixo.push(m([la, lo])); }
  const longe = (q, d) => eixo.every((e) => dist(e, q) > d); mundo.pistas = [];
  for (const { l, p } of osm.pistas) {
    const q = passo(p.map(m), 4), usa = q.map((c) => longe(c, l > 10 ? 7 : 5)); let i = 0;
    while (i < q.length) { if (!usa[i]) { i++; continue; } let k = i; while (k + 1 < q.length && usa[k + 1]) k++; if (k - i >= 3) mundo.pistas.push({ l, p: q.slice(Math.max(0, i - 1), k + 2).map(([x, y]) => [+x.toFixed(1), +(-y).toFixed(1)]) }); i = k + 1; }
  }
  mundo.percursos = { '5K': P.map((q) => { const [x, y] = m(q); return [+x.toFixed(2), +(-y).toFixed(2), q[2]]; }) }; fs.writeFileSync(url(`public/mundo/${SLUG}/dados.json`), JSON.stringify(mundo));
}
