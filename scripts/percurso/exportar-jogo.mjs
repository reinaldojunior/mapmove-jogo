// Etapa 3: gera public/percursos/<slug>.json, o percurso ajustado ao OSM que o jogo usa quando o modo de teste
// "percurso ajustado" está ligado (src/percursoAjustado.js). Lê dados/casados (etapa 2), dados/elevacao e
// dados/percursos (GPS do Portal). Nada é gravado no Portal.
// Uso: node scripts/percurso/exportar-jogo.mjs <slug> [<slug>…]
//
// - Geometria: a linha do matching como está (sem esticar para a distância oficial). Trechos sem casamento já vêm
//   com os pontos do GPS (método alternativo), ligados só nesses pontos.
// - Altitude: a do GPS do Portal (dados/elevacao, série `gps`) como campo do lugar: média ponderada das amostras
//   do percurso perto do ponto, de todas as passagens (altitudePorLugar). Nada é trocado pelo terreno.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const RAIZ = path.join(path.dirname(fileURLToPath(import.meta.url)), '../..');
const ler = (p) => JSON.parse(fs.readFileSync(path.join(RAIZ, p)));
export const VERSAO = 'etapa3-v3'; // v2: sem espetos de ida-e-volta curtos (semEspetos); v3: altitude por lugar

const interp = (xs, ys, x) => {
  let lo = 0, hi = xs.length - 1;
  if (x <= xs[0]) return ys[0];
  if (x >= xs[hi]) return ys[hi];
  while (hi - lo > 1) { const m = (lo + hi) >> 1; if (xs[m] <= x) lo = m; else hi = m; }
  return ys[lo] + ((ys[hi] - ys[lo]) * (x - xs[lo])) / ((xs[hi] - xs[lo]) || 1);
};

// Rua percorrida nos dois sentidos (retorno no meio da rua, ida e volta na mesma rua): cada sentido corre na sua
// metade, com o eixo METADE m à direita de quem corre, como numa prova com retorno em cones. Sem isso as duas
// passagens ficariam exatamente uma em cima da outra e, perto da ponta do retorno, o corredor "pularia" para a volta
// (a projeção não teria como escolher). Cada segmento da linha é deslocado conforme a aresta em que está; o ponto
// fica com a média dos dois segmentos vizinhos (na ponta do retorno, o meio da rua).
export const METADE = 2;
export function metadeDaRua(casado) {
  const L = casado.linha, ps = casado.passagens.filter((p) => !p.semCasamento);
  const sentidos = new Map();
  for (const p of ps) { if (!sentidos.has(p.aresta)) sentidos.set(p.aresta, new Set()); sentidos.get(p.aresta).add(p.sent); }
  const dupla = (p) => p && sentidos.get(p.aresta)?.size === 2;
  const lat0 = L[0][0], kx = 111320 * Math.cos((lat0 * Math.PI) / 180), ky = 110540;
  const xy = L.map(([la, lo]) => [lo * kx, la * ky]);
  // deslocamento de cada segmento i → i+1
  let k = 0;
  const desl = [];
  for (let i = 0; i < L.length - 1; i++) {
    const sm = (L[i][2] + L[i + 1][2]) / 2000; // km
    while (k < ps.length - 1 && ps[k].sAte < sm) k++;
    const p = ps[k].sDe <= sm && sm <= ps[k].sAte ? ps[k] : null;
    const dx = xy[i + 1][0] - xy[i][0], dy = xy[i + 1][1] - xy[i][1], l = Math.hypot(dx, dy);
    desl.push(dupla(p) && l > 1e-6 ? [(dy / l) * METADE, (-dx / l) * METADE] : null); // direita de (dx, dy) = (dy, -dx)
  }
  return L.map(([la, lo, s], i) => {
    const a = desl[i - 1], b = desl[i];
    if (!a && !b) return [la, lo, s];
    // ponto entre um segmento deslocado e um não deslocado (ou ponta de retorno): média dos dois
    const ox = ((a?.[0] || 0) + (b?.[0] || 0)) / (a && b ? 2 : (i === 0 || i === L.length - 1 ? 1 : 2));
    const oy = ((a?.[1] || 0) + (b?.[1] || 0)) / (a && b ? 2 : (i === 0 || i === L.length - 1 ? 1 : 2));
    return [la + oy / ky, lo + ox / kx, s];
  });
}

// Espeto: o matching entrou poucos metros numa rua e voltou pela mesma aresta (ruído do GPS numa esquina, ex.: 42K
// km 40,6, 4,7 m na Alameda CIESP). Não é retorno de prova (os de verdade têm dezenas de metros: CIESP 40–49 m) e
// deixava o corredor preso indo e voltando na ponta. Sai o par de passagens e os pontos da linha entre elas.
export const ESPETO_MAX = 15; // m, cada perna
export function semEspetos(casado) {
  const ps = casado.passagens, fora = [];
  for (let i = 0; i + 1 < ps.length; i++) {
    const a = ps[i], b = ps[i + 1];
    if (!a.aresta || a.aresta !== b.aresta || a.sent !== -b.sent) continue;
    if (Math.abs(a.ate - a.de) >= ESPETO_MAX || Math.abs(b.ate - b.de) >= ESPETO_MAX) continue;
    fora.push({ i, de: a.sAte * 1000 + 0.5, ate: b.sAte * 1000 + 0.5, m: Math.abs(a.ate - a.de) + Math.abs(b.ate - b.de) });
    i++;
  }
  if (!fora.length) return { casado, espetos: [] };
  const tira = new Set(fora.flatMap((f) => [f.i, f.i + 1]));
  const linha = casado.linha.filter(([, , s]) => !fora.some((f) => s > f.de && s <= f.ate));
  return { casado: { ...casado, linha, passagens: ps.filter((_, k) => !tira.has(k)) },
    espetos: fora.map((f) => ({ km: +(f.de / 1000).toFixed(3), m: +f.m.toFixed(1) })) };
}

// Altitude por lugar: uma rua do mapa é uma superfície só, e lugares a poucos metros um do outro têm quase a mesma
// altura. O GPS não garante isso: cada passagem traz a altitude daquele momento (barômetro do relógio), e duas
// passagens no mesmo lugar ou lado a lado diferem — 21K de Indaiatuba: as duas pistas da Estrada General Motors, a
// 15 m uma da outra, saíam até 3 m diferentes no GPS (o terreno diz ~1 m, ao contrário), e a 2ª volta ~0,5 m da 1ª.
// No jogo isso virava rua em cima de rua, calçada faltando no canteiro e a fita de sempre em 43% da prova.
// Aqui a altitude é um campo do LUGAR: a média ponderada (gaussiana, SIGMA m) das altitudes do GPS de todas as
// amostras do percurso perto do ponto, de qualquer passagem. Duas passagens no mesmo lugar ficam com o mesmo valor;
// lado a lado, quase o mesmo. Ao longo do caminho é uma suavização curta (o jogo já suaviza ~120 m).
// Exceção: ponte, viaduto e túnel (camada ≠ 0 no OSM) não se misturam com OUTRA passagem por baixo/por cima — só com
// a própria vizinhança no caminho (|Δs| ≤ PROPRIA m), para a rampa continuar sem degrau.
export const SIGMA = 40, PROPRIA = 150;
export function altitudePorLugar(casado, elevacao) {
  const serie = elevacao.serie, L = casado.linha;
  const lat0 = L[0][0], kx = 111320 * Math.cos((lat0 * Math.PI) / 180), ky = 110540;
  const sl = L.map((q) => q[2]), la = L.map((q) => q[0]), lo = L.map((q) => q[1]);
  const ps = casado.passagens.filter((p) => !p.semCasamento);
  const alto = (s) => { const p = ps.find((q) => s >= q.sDe * 1000 - 0.01 && s <= q.sAte * 1000 + 0.01); return !!p && (p.ponte || p.tunel || (p.camada || 0) !== 0); };
  const pos = (s) => ({ x: interp(sl, lo, s) * kx, z: interp(sl, la, s) * ky });
  const amostras = serie.filter((q) => Number.isFinite(q.gps)).map((q) => { const s = q.km * 1000; return { s, ...pos(s), h: q.gps, alto: alto(s) }; });
  const C = 3 * SIGMA, grade = new Map(), ch = (a, b) => a * 100003 + b;
  for (const q of amostras) { const k = ch(Math.floor(q.x / C), Math.floor(q.z / C)); if (!grade.has(k)) grade.set(k, []); grade.get(k).push(q); }
  return (s) => {
    const p = pos(s), aP = alto(s), cx = Math.floor(p.x / C), cz = Math.floor(p.z / C);
    let sw = 0, sh = 0;
    for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) for (const q of grade.get(ch(cx + a, cz + b)) || []) {
      const propria = Math.abs(q.s - s) <= PROPRIA;
      if (!propria && (aP || q.alto)) continue;
      const d2 = (q.x - p.x) ** 2 + (q.z - p.z) ** 2;
      if (d2 > C * C) continue;
      const w = Math.exp(-d2 / (2 * SIGMA * SIGMA));
      sw += w; sh += w * q.h;
    }
    return sw > 0 ? sh / sw : interp(amostras.map((q) => q.s), amostras.map((q) => q.h), s);
  };
}

// pontos a cada ≤ PASSO m (retas longas do grafo ganham pontos no meio só para carregar a altitude do GPS)
const PASSO = 20;
export function percursoDoJogo(casado, elevacao) {
  const alt = altitudePorLugar(casado, elevacao);
  const out = [], sOut = [];
  const por = (la, lo, s) => { out.push([+la.toFixed(6), +lo.toFixed(6), +alt(s).toFixed(1)]); sOut.push(s); };
  const L = metadeDaRua(casado);
  for (let i = 0; i < L.length; i++) {
    const [la, lo, s] = L[i];
    if (i && s - sOut[sOut.length - 1] < 0.05) continue; // ponto repetido (junção de passagens)
    if (i) {
      const [la0, lo0, s0] = L[i - 1], n = Math.floor((s - s0) / PASSO);
      for (let k = 1; k <= n; k++) { const f = (k * PASSO) / (s - s0); if (f < 0.999) por(la0 + (la - la0) * f, lo0 + (lo - lo0) * f, s0 + (s - s0) * f); }
    }
    por(la, lo, s);
  }
  return out;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  for (const slug of process.argv.slice(2)) {
    const casados = ler(`dados/casados/${slug}.json`), elev = ler(`dados/elevacao/${slug}.json`);
    const saida = { slug, versao: VERSAO, gerado: casados.gerado, fonte: 'map matching OSM (etapa 2)', distancias: {} };
    for (const [rot, c] of Object.entries(casados.distancias)) {
      const { casado: c2, espetos } = semEspetos(c);
      const percurso = percursoDoJogo(c2, elev.distancias[rot]);
      const tirado = espetos.reduce((t, e) => t + e.m, 0) / 1000;
      saida.distancias[rot] = {
        kmOficial: c.distancias.oficialKm, kmGeometrico: +(c.distancias.geometricaKm - tirado).toFixed(3), kmGps: c.distancias.gpsKm,
        espetosRemovidos: espetos,
        percentAjustado: c.confianca.percentAjustado,
        fallbackKm: c.passagens.filter((p) => p.semCasamento).map((p) => [p.sDe, p.sAte]),
        altitudeGpsCoerente: elev.distancias[rot].resumo.altitudeGpsCoerente,
        percurso,
      };
      console.log(`${slug.slice(0, 24)} ${rot}: ${percurso.length} pontos · ${saida.distancias[rot].kmGeometrico} km · fallback ${saida.distancias[rot].fallbackKm.length} · espetos ${JSON.stringify(espetos)}`);
    }
    fs.mkdirSync(path.join(RAIZ, 'public/percursos'), { recursive: true });
    fs.writeFileSync(path.join(RAIZ, 'public/percursos', `${slug}.json`), JSON.stringify(saida));
  }
}
