// Relevo do Parque Ecológico: um chão só para gramado, trilha, árvores, postes, gente e margens.
// MEDIDO: alturas das ruas, da trilha e da água pelo satélite, com o mesmo processo das provas (alturas.js, scripts/ecologico/relevo-do-parque.py).
// A pista, a quadra, os painéis e as arquibancadas são platôs planos no zero, como aprovado.
// APROXIMADO: a forma de cada barranco entre uma rua e outra (o satélite tem um ponto a cada 30 m); erro de 1 a 2 m na altura.
import * as THREE from 'three';
import { AGUA, MARGEM, NIVEL_LAGO } from './lago.js';
import { beiraDoMorro, FUNDO_PATIO, MERCADO, muroMercado, guiaLa, patioMercado, topoMercado } from './avenida-norte-lugares.js';
import { abaixo, CAMINHO_N, CAMINHO_N2, zCiclo, guiaNorte } from './norte.js';
import { AREA, ARQ, CAMPO, GOLS, paraPista } from './leste-lugares.js';
import { noDegrau } from './bicicross-tracado.js';
import { CENTENARIA } from './vegetacao.js';
import { CALCADA, EIXO_ALCA, EIXO_ALCA2, MEIA, naRua } from './alca-lugares.js';
import { altoAlca, altoAlca2, planoBmx, planoCampo, altoLonge, altoNorte, altoTrilha, atravessa, naAvenida, naRuaOeste } from './alturas.js';
import { alturaOeste, eixoOeste, EIXO, NORMAL, PATIO } from './oeste.js';
import { ALTO_AV, CAMINHO, CERCA, CORREGO, CORES, basePerto, curvaAv, soloBase } from './entorno.js';

const li = (t) => Math.max(0, Math.min(1, t)), sv = (t) => { t = li(t); return t * t * (3 - 2 * t); }, meio = (s) => 0.5 * li(s) + 0.5 * sv(s), W = NIVEL_LAGO;
const liga = (P, x) => { if (x <= P[0][0]) return P[0][1]; for (let i = 1; i < P.length; i++) if (x <= P[i][0]) return P[i - 1][1] + (P[i][1] - P[i - 1][1]) * (x - P[i - 1][0]) / (P[i][0] - P[i - 1][0]); return P[P.length - 1][1]; };
// distância até a água (negativa dentro dela) e de que margem o ponto está mais perto
function agua(x, z) { let m = 1e9, q = 0, dentro = false; for (let i = 0, j = AGUA.length - 1; i < AGUA.length; j = i++) { const [ax, az] = AGUA[j], [bx, bz] = AGUA[i], ux = bx - ax, uz = bz - az, t = li(((x - ax) * ux + (z - az) * uz) / (ux * ux + uz * uz || 1)), d = (ax + ux * t - x) ** 2 + (az + uz * t - z) ** 2; if (d < m) { m = d; q = i; } if (az > z !== bz > z && x < (bx - ax) * (z - az) / (bz - az) + ax) dentro = !dentro; } return [Math.sqrt(m) * (dentro ? -1 : 1), q < MARGEM.length]; }
const barranco = (d, e, alto) => { const pe = 0.28 * Math.min(alto - W, 5.6); return W + pe * sv(d / 1.6) + (alto - W - pe) * li(d / (d + Math.max(0.01, e))); };

// ruas do oeste e do sul com o barranco delas: 1 no asfalto, na ciclovia e na calçada, descendo até o pé
let ruaO = null; const eixoO = () => (ruaO ||= EIXO.map((p, i) => [...p, ...NORMAL[i]]).filter(([x, z]) => x < -40 && z > -90));
function ruas(x, z) {
  const oeste = sv((-36 - x) / 8), av = naAvenida(x), d = z - curvaAv(x); let r = 0;
  if (oeste < 1) { const za = curvaAv(x) - 0.4; r = av * sv((z - 55.5) / (za - 55.5)); }
  if (oeste > 0) { let m = 1e9, e; for (const p of eixoO()) { const q = (p[0] - x) ** 2 + (p[1] - z) ** 2; if (q < m) { m = q; e = p; } }
    const s = (x - e[0]) * e[2] + (z - e[1]) * e[3], dist = s < 0 ? 0 : Math.sqrt(m), larg = 6.2 + 14 * Math.exp(-(((z - 50.5) / 5) ** 2)), t = (dist - 5.4) / larg, patio = 0.3 * sv((-32 - x) / 12);
    const f = t <= 0 ? 1 : 1 - (1 - patio) * sv(t), g = Math.min(av, naRuaOeste(z) - alturaOeste(z)); r = r * (1 - oeste) + g * f * oeste; }
  // depois da segunda pista a cidade sobe o morro: o chão sai da frente das lojas e em 14 m já está na altura do satélite
  // nas lojas da esquina (lojas.js) e nos três prédios seguintes (comercio.js) os pátios são planos nas fotos: ali o morro só começa atrás delas
  const lote = 1 - sv((x - 512) / 20), ini = 40 + 15 * lote, morro = d > ini ? sv((d - ini) / (14 + 11 * lote)) : 0; r += atravessa(x, d); return morro ? r + (altoLonge(x, z) - r - soloBase(x, z)) * morro : r;
}
// quanto o chão sobe ou desce em relação ao desenho plano (soloBase); zero na pista, na quadra e nas avenidas do sul e do oeste
const ACOST = 3.6; // meia largura plana da trilha: os 1,4 m do piso e a folga de uma casa da grade
export const desnivel = (x, z) => { const h = parque(x, z) + ruas(x, z) + monte(x, z); return x > 474 ? naAlca(x, z, h + soloBase(x, z)) - soloBase(x, z) : h; };
// ruas da alça: cada uma na altura do satélite, plana de calçada a calçada; no jardim entre elas o chão liga as alturas de tudo que está em volta (peso pelo inverso da distância); junto das avenidas quem manda é a avenida
let voltaDoJardim = null; const emVolta = () => { if (!voltaDoJardim) { const L = voltaDoJardim = [], anda = (P, h) => { for (let i = 1; i < P.length; i++) { const [a, b] = P[i - 1], u = P[i][0] - a, v = P[i][1] - b, n = Math.ceil(Math.hypot(u, v) / 5); for (let k = 0; k < n; k++) L.push([a + u * k / n, b + v * k / n, h(b + v * k / n)]); } }; anda(EIXO_ALCA, altoAlca); anda(EIXO_ALCA2, altoAlca2); for (let x = 500; x <= 670; x += 5) L.push([x, curvaAv(x), naAvenida(x) + ALTO_AV], [x, -186, altoNorte(x)]); for (let x = 675; x <= 740; x += 5) L.push([x, guiaLa(x), altoNorte(x)]); } return voltaDoJardim; };
const doJardim = (x, z) => { let s = 0, h = 0; for (const [a, b, c] of emVolta()) { const d = (a - x) ** 2 + (b - z) ** 2 + 4, w = 1 / (d * d); s += w; h += w * c; } return h / s; };
const naAlca = (x, z, y) => { const zs = curvaAv(x) - 0.5 - z, zn = z - guiaNorte(x) - 16.5; if (zs <= 0 || zn <= 0) return y; const [d1, , z1, s1] = naRua(EIXO_ALCA, x, z), [d2, , z2, s2] = naRua(EIXO_ALCA2, x, z), P = MEIA + CALCADA + 0.8, k = sv((zs - 1) / 10) * sv((zn - 1) / 10), rua = (h, d, resto) => resto + (y + (h - y) * k - resto) * (1 - sv((d - P) / 7)); // no asfalto a conta é a mesma dos dois lados do eixo
  if (s1 < 0 && s2 < 0) { const m = sv((zs - 0.5) / 3) * sv((zn - 0.5) / 3), h = y + (doJardim(x, z) - y) * m; return d1 < d2 ? rua(altoAlca(z1), d1, h) : rua(altoAlca2(z2), d2, h); }
  if (s2 > 0) { const w = 1 - sv((d2 - P) / 26), c = (1 - sv((Math.abs(z + 69) - 4.5) / 4.5)) * sv((d2 - P) / 2.5), g = w ? y + (altoAlca2(z2) - y) * w * k : y, f = sv((d2 - P - 4) / 34) * sv((zs - 6) / 26) * sv((zn - 2) / 24) /* longe das ruas o vale é o do satélite */, h = g + (Math.max(W + 0.62 + 0.3 * Math.min(1.6, Math.abs(z + 69) / 26), altoLonge(x, z)) - g) * f; return h + (W - 0.6 - h) * c; /* o córrego continua depois da rua */ } if (agua(x, z)[0] < 0) return y; const w = 1 - sv((d1 - P) / 8); return w ? y + (altoAlca(z1) - y) * w * k : y; };
const monte = (x, z) => { const d = Math.hypot(x - CENTENARIA[0], z - CENTENARIA[1]) / 13; return d < 1 ? 0.7 * Math.cos(d * Math.PI / 2) ** 2 : 0; }; // as raízes da árvore centenária levantam a terra (fotos)
const margemLa = (x) => altoNorte(x) * sv((x + 44) / 8); // a oeste disso quem manda é a rua da ponte
// pista de bicicross e campo: planos do satélite, que se soltam na beira e emendam no barranco
const dist = (Q, x, z) => { let m = 1e9, d = false; for (let i = 0, j = Q.length - 1; i < Q.length; j = i++) { const [ax, az] = Q[j], [bx, bz] = Q[i], ux = bx - ax, uz = bz - az, k = li(((x - ax) * ux + (z - az) * uz) / (ux * ux + uz * uz)); m = Math.min(m, Math.hypot(ax + ux * k - x, az + uz * k - z)); if (az > z !== bz > z && x < (bx - ax) * (z - az) / (bz - az) + ax) d = !d; } return d ? 0 : m; };
// o caminho dos pedestres corre num patamar, com uma rampa de grama até a ciclovia
function patamar(x, z, y) { const P = x > 310 ? CAMINHO_N2 : CAMINHO_N; if (x < P[0][0] - 4 || x > P[P.length - 1][0] + 4) return y; const m = x > 310 ? sv((x - 338) / 6) : sv((x - 98) / 8) * (1 - sv((x - 272) / 8)), pz = liga(P, x), vao = Math.max(0.5, Math.min(2.6, pz - zCiclo(x) - 3.9)) /* grama entre a ciclovia e o caminho */, f = m * (z < pz ? 1 - sv((pz - z - 1.6) / vao) : 1 - sv((z - pz - 1.9) / 2.2)); const fundo = 0.04 + (abaixo(x) - 0.04) * li((pz - zCiclo(x) - 4.3) / 2.2); /* vão estreito, desnível pequeno */ return f ? y + (altoNorte(x) - fundo - y) * f : y; }
// a terra na frente de cada gol é nivelada de trave a trave (senão um poste fica 34 cm mais comprido que o outro); no sentido do campo segue o satélite
const CAI = GOLS.map(({ p, d }) => { const r = [d[1], -d[0]], h = (k) => planoCampo(p[0] + r[0] * k, p[1] + r[1] * k); return { p, d, r, m: h(1) - h(0) }; });
const naBocaDoGol = (x, z) => { let s = 0; for (const { p, d, r, m } of CAI) { const a = x - p[0], b = z - p[1], X = a * r[0] + b * r[1], D = a * d[0] + b * d[1], fora = Math.hypot(Math.max(0, Math.abs(X) - 3.8), Math.max(0, D - 5, -1.5 - D)); if (fora < 7) s += m * X * (1 - sv(fora / 7)); } return s; };
function leste(x, z, y, zc) {
  const y0 = y;
  if (z > -30) return y; if (x < 175) return patamar(x, z, y); const c = 1 - sv(dist(CAMPO, x, z) / 7); if (c) y += (planoCampo(x, z) - y) * c; if (c) y -= naBocaDoGol(x, z);
  const [s, t] = paraPista(x, z), A = AREA, arq = s > ARQ.s0 - 1.2 && s < ARQ.s1 + 1.2 && t < A.t0, k = (1 - sv((Math.max(A.s0 - s, s - A.s1) - 2.5) / (s > 0 ? 24 : 9))) * (1 - sv((t - A.t1 - 2.5) / 9)) * (arq ? 1 - sv((ARQ.t0 + 0.6 - t) / 1.6) : 1 - sv((A.t0 - 2.5 - t) / 4.5)); if (k) y += (planoBmx(x, z) - y) * k; y = y0 + (y - y0) * sv((z - zc) / 3); // a beira da ciclovia não cede
  return patamar(x, z, y);
}
const TRILHA_L = () => CORREGO; // a trilha dá a volta no lago (caminhos.js)
function parque(x, z) {
  const folga = x - eixoOeste(Math.max(-104, Math.min(z, 42))) - 3.6 /* depois da esquina da ponte a rua não conta: dava um degrau de 25 cm na calçada */; if (folga <= 0) return 0; const zc = zCiclo(x) + 4 - 1.7 * (sv((x - 100) / 12) * (1 - sv((x - 262) / 12)) + sv((x - 342) / 10)); if (z <= zc) return margemLa(x);
  const base = soloBase(x, z), zt = liga(TRILHA_L(), x), yt = altoTrilha(x); if (Math.abs(z - zt) <= ACOST) return yt;
  if (z > zt) { const za = curvaAv(x) - 0.4; if (z >= za) return 0; const s = z - zt - ACOST, zp = x < CERCA[0][0] ? zt + 9 : liga(CERCA.slice(0, 4), x) - 0.5, plano = yt * (1 - meio(s / Math.max(0.1, zp - zt - ACOST))), m = sv((x - 91) / 24); if (!m) return plano;
    // Bosque dos Ipês: o gramado sobe direto da trilha até a avenida, com um patamar no caminho de concreto
    const rampa = (k) => yt + (ALTO_AV - yt) * meio(k / (za - zt - ACOST)), zc = liga(CAMINHO, x), b = 1 - sv((Math.abs(z - zc) - 2.6) / 2.6), h = x < CAMINHO[CAMINHO.length - 1][0] + 2 ? rampa(s) * (1 - b) + rampa(zc - zt - ACOST) * b : rampa(s); return plano * (1 - m) + (h - base) * m; }
  const [d, sul] = agua(x, z); if (d <= 0) return W - Math.min(0.9, -0.35 * d) - base; return (sul ? barranco(d, Math.min(zt - ACOST - z, folga), yt + base) : leste(x, z, barranco(d, Math.min(z - zc, folga), Math.max(margemLa(x), base - 0.6)), zc)) - base;
}
// grade de 2 m com o desnível já calculado: serve ao jogador, à gente, à malha do chão e à grama em lâminas
export const G = { x0: -64, z0: -202, p: 2, nx: 373, nz: 178 }; let grade = null;
const nos = () => { if (!grade) { grade = new Float32Array(G.nx * G.nz); for (let j = 0; j < G.nz; j++) for (let i = 0; i < G.nx; i++) grade[j * G.nx + i] = desnivel(G.x0 + i * G.p, G.z0 + j * G.p); } return grade; };
export function sobe(x, z) { if (x < -30 || z > 47 || x > 574 || (x > 540 && z < -40)) return desnivel(x, z); /* encosta das ruas: conta exata */ const D = nos(), u = Math.max(0, Math.min(G.nx - 1.001, (x - G.x0) / G.p)), v = Math.max(0, Math.min(G.nz - 1.001, (z - G.z0) / G.p)), i = u | 0, j = v | 0, a = u - i, b = v - j, k = j * G.nx + i; return (D[k] * (1 - a) + D[k + 1] * a) * (1 - b) + (D[k + G.nx] * (1 - a) + D[k + G.nx + 1] * a) * b; }
export const solo = (x, z) => soloBase(x, z) + sobe(x, z);

// põe no relevo as peças desenhadas no plano: piso e tinta acompanham ponto a ponto, o resto sobe inteiro (`base` = pé da peça, `fixo` = já está na altura)
// chapas grandes têm só os cantos: divide os triângulos para o piso acompanhar o chão
function divide(g, max = 2) { const T = [], q = g.index ? g.toNonIndexed() : g, p = q.attributes.position, V3 = (i) => [p.getX(i), p.getY(i), p.getZ(i)], l = (a, b) => Math.hypot(a[0] - b[0], a[2] - b[2]), corta = (a, b, c, n) => { const A = l(a, b), B = l(b, c), C = l(c, a), M = Math.max(A, B, C); if (M <= max || !n) return T.push(...a, ...b, ...c); if (M !== A) return M === B ? corta(b, c, a, n) : corta(c, a, b, n); /* dois lados iguais: corta o primeiro, sem ficar rodando */ const m = a.map((v, i) => (v + b[i]) / 2); corta(a, m, c, n - 1); corta(m, b, c, n - 1); }; for (let i = 0; i < p.count; i += 3) corta(V3(i), V3(i + 1), V3(i + 2), 16);
  const c = q.attributes.color, k = [c.getX(0), c.getY(0), c.getZ(0)], n = T.length / 3, uv = !!g.attributes.uv; g.setIndex(null); for (const a of Object.keys(g.attributes)) g.deleteAttribute(a); g.setAttribute('position', new THREE.Float32BufferAttribute(T, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(Array.from({ length: n }, () => k).flat(), 3)); if (uv) g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(n * 2), 2)); g.computeVertexNormals(); }
// depois da calçada de lá o chão desenhado já sobe para os morros (soloLonge): a peça sobe junto, senão a avenida do oeste some debaixo da grama
const cota = (x, z) => (z < -84 || x < -66 && z < -40 ? soloLonge(x, z) - soloBase(x, z) : sobe(x, z));
export function assenta(L) { for (const g of L) { if (g.userData.fixo) continue; if (g.userData.nivelEm) { const p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, p.getY(i) + cota(...g.userData.nivelEm(p.getX(i), p.getZ(i)))); g.computeVertexNormals(); continue; } /* no nível de outro lugar, ponto a ponto */ if (g.userData.chapa) divide(g); g.computeBoundingBox(); const b = g.boundingBox, p = g.attributes.position, q = g.userData.base, raso = !q && (g.userData.piso || g.userData.chapa) || !q && Array.from({ length: p.count }, (_, i) => p.getY(i) - soloBase(p.getX(i), p.getZ(i))).every((h) => h > -0.3 && h < 0.3); if (raso) { let mexeu = false; for (let i = 0; i < p.count; i++) { const d = cota(p.getX(i), p.getZ(i)); if (d) { p.setY(i, p.getY(i) + d); mexeu = true; } } if (mexeu) g.computeVertexNormals(); } else { const d = q ? cota(...q) : cota((b.min.x + b.max.x) / 2, (b.min.z + b.max.z) / 2); if (d) g.translate(0, d, 0); } g.boundingBox = null; } }

// ── o chão cede debaixo do piso ──
// Causa da grama por cima do asfalto: o piso segue o relevo nos pontos dele e o gramado nos da grade (1 a 7 m); entre um ponto e outro cada um passa numa altura, e 3 cm de folga não bastam numa curva ou ladeira.
// Aqui todo piso assentado vira uma nuvem de pontos (um a cada 0,7 m), e a grade do gramado desce só o que falta para ficar FOLGA abaixo de cada um. Vale para qualquer piso novo, sem lista de lugares.
export const FOLGA = 0.06; let pisos = null;
export function anotaPisos(L) { const S = []; for (const g of L) { if (g.userData.terreno) continue; const p = g.attributes.position, ix = g.index, n = ix ? ix.count : p.count, v = (i) => { const j = ix ? ix.getX(i) : i; return [p.getX(j), p.getY(j), p.getZ(j)]; }, rente = ([x, y, z]) => Math.abs(y - soloBase(x, z) - cota(x, z)) < 0.32;
  for (let i = 0; i < n; i += 3) { const a = v(i), b = v(i + 1), c = v(i + 2), ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], wx = c[0] - a[0], wy = c[1] - a[1], wz = c[2] - a[2], ny = uz * wx - ux * wz, l = Math.hypot(uy * wz - uz * wy, ny, ux * wy - uy * wx); if (l < 0.02 || Math.abs(ny) < l * 0.85 || !rente(a) || !rente(b) || !rente(c)) continue; const k = Math.min(40, Math.max(1, Math.ceil(Math.max(Math.hypot(ux, uz), Math.hypot(wx, wz), Math.hypot(wx - ux, wz - uz)) / 0.7))); for (let s = 0; s <= k; s++) for (let t = 0; t <= k - s; t++) { const e = s / k, f = t / k; S.push(a[0] + ux * e + wx * f, a[1] + uy * e + wy * f, a[2] + uz * e + wz * f); } } } pisos = new Float32Array(S); return pisos; }
// grade de colunas X e nz fileiras, com z = Zde(i, j); Y[j * nx + i] desce onde o piso pede. Devolve quantos pontos de piso ainda ficam cobertos
export function cede(X, nz, Zde, Y, folga = FOLGA) { if (!pisos) return 0; const nx = X.length, C = [], acha = (n, f) => { let a = 0, b = n - 1; while (b - a > 1) { const m = (a + b) >> 1; if (f(m)) a = m; else b = m; } return a; };
  for (let s = 0; s < pisos.length; s += 3) { const x = pisos[s], z = pisos[s + 2]; if (x < X[0] || x > X[nx - 1]) continue; const i = acha(nx, (m) => X[m] <= x), u = (x - X[i]) / (X[i + 1] - X[i]), zj = (j) => Zde(i, j) * (1 - u) + Zde(i + 1, j) * u; if (z < zj(0) || z > zj(nz - 1)) continue; const j = acha(nz, (m) => zj(m) <= z), v = (z - zj(j)) / (zj(j + 1) - zj(j)), a = j * nx + i; C.push(v >= u ? [a, a + nx, a + nx + 1, 1 - v, v - u, u, pisos[s + 1]] : [a, a + 1, a + nx + 1, 1 - u, u - v, v, pisos[s + 1]]); }
  for (let k = 0; k < 6; k++) { let mexeu = 0; for (const [a, b, c, p, q, r, h] of C) { const e = Y[a] * p + Y[b] * q + Y[c] * r - h + folga; if (e < 0.002) continue; const w = e / (p * p + q * q + r * r); Y[a] -= w * p; Y[b] -= w * q; Y[c] -= w * r; mexeu++; } if (!mexeu) break; }
  return C.filter(([a, b, c, p, q, r, h]) => Y[a] * p + Y[b] * q + Y[c] * r > h - 0.01).length; }

const dentro = (Q, x, z) => { let d = false; for (let i = 0, j = Q.length - 1; i < Q.length; j = i++) { const [a, b] = [Q[i], Q[j]]; if (a[1] > z !== b[1] > z && x < (b[0] - a[0]) * (z - a[1]) / (b[1] - a[1]) + a[0]) d = !d; } return d; };
// fundo do cenário: o chão do parque emenda nos morros da cidade, também do satélite
export const fimNorte = (x) => Math.min(-112, guiaNorte(x) - 6);
// a subida começa na beira da calçada de lá e em 14 m (26 m no oeste, onde a diferença é maior) já está na altura do satélite; antes ficava plano por 6 a 20 m e o supermercado parecia no nível da avenida (visto pelo dono em 30/12/2026)
const subida = (x, z) => meio((beiraDoMorro(x) - z) / (26 - 12 * sv((x - 40) / 260)));
export const soloLonge = (x, z) => { const q = z < -84 ? noPatio(x, z) : 0, y = longeSolo(x, z); return q ? y * (1 - q) + (q > 0 ? patio(x, z) : 0) * q : y; };
// supermercado: barranco de grama de 3,7 m, pátio no plano do satélite e, atrás dele, o morro
const noPatio = (x, z) => (x < 566 || x > 738 || z > beiraDoMorro(x) ? 0 : sv((x - 566) / 9) * (1 - sv((x - 729.6) / 8)));
const patio = (x, z) => { const b = beiraDoMorro(x), topo = topoMercado(x), t = li((b - z) / (b - topo)), P = patioMercado(x), r = solo(x, b), [e0, e1] = MERCADO.escada, y = x > MERCADO.rampa[0] && x < MERCADO.rampa[1] ? r + (P - r) * li((b - z) / (b + 216)) /* entrada de carros */ : z < topo - 0.06 ? P : x > e1 ? r : x > e0 ? r + (P - r) * t - 0.4 /* debaixo da escada */ : r * (1 - t) + (P - muroMercado(x)) * t, m = sv((FUNDO_PATIO - z) / 9); return y + (altoLonge(x, z) - y) * m; };
const longeSolo = (x, z) => { const k = z < 0 ? (z < -84 || x < -66 ? subida(x, z) : 0) : sv((z - curvaAv(x) - 62) / 50); return k ? solo(x, z) * (1 - k) + altoLonge(x, z) * k : solo(x, z); };
// malha do gramado, com o fundo do lago; perto da água a terra aparece. Duas partes: a oeste de x = 200 e a leste, onde ficam o campo e a pista de bicicross
const furo = (x, z) => { if (x < 250) return 0; const [s, t] = paraPista(x, z); return s > AREA.s0 + 2.9 && s < AREA.s1 - 2.9 && t > AREA.t0 + 2.9 && t < AREA.t1 - 2.9 ? 0.5 : 0; }; // por baixo da malha da pista
// a arquibancada encosta na ciclovia: por baixo dos degraus a terra sai do caminho
const sobArquibancada = (x, z) => { if (x < 280 || x > 345 || z > -90) return 0; const [s, t] = paraPista(x, z); return s > ARQ.s0 - 2.9 && s < ARQ.s1 + 2.9 && t > ARQ.t0 - 2.9 && t < ARQ.t1 - 0.4 ? Math.max(0, solo(x, z) - noDegrau(Math.max(ARQ.s0 + 0.1, Math.min(ARQ.s1 - 0.1, s)), Math.max(ARQ.t0 + 0.1, t)) + 1.2) : 0; }; // a malha tem quadros de 2 m: baixa também a volta, senão a grama fura o concreto; a beira volta em bicicross.js
const seq = (a, b, p) => { const L = []; for (let x = a; x < b; x += p) L.push(x); return L; };
// debaixo da ponte do oeste a terra fica atrás do muro de concreto (norte.js): antes ela descia em pé, na frente do muro, como uma parede de grama. Só a malha muda; quem anda continua no nível da rua
const sobPonte = (x, z) => (x > -52.8 && x < -49.4 && z > -62.4 && z < -54.4 ? Math.max(0, solo(x, z) - (W - 1.7)) : 0);
export function criarTerreno(material, mais) { const guarda = pisos; if (mais && pisos) { pisos = new Float32Array(guarda.length + mais.length); pisos.set(guarda); pisos.set(mais, guarda.length); } /* chão do lado de lá da avenida (avenida-norte.js) */
  const longe = [-852, -640, -460, -410, -360, -310, -260, -210, -185, -160, -140, -125], oeste = [...longe.slice(0, 6), ...seq(-266, -180, 5), ...seq(-176, -112, 4)] /* a avenida do oeste sobe o morro */, perto = [...seq(-112, 47, 2), 47.5], g = new THREE.Group(); g.name = 'terreno';
  g.add(malha([-417, -340, -270, -210, -165, ...seq(-132, -64, 4), ...seq(-64, -30, 1), ...seq(-30, 201, 2)], [...oeste, ...perto], material), malha([...seq(200, 401, 2), ...seq(402, 603, 2), ...seq(604, 690, 3), 700, 760], [...longe.slice(0, 6), ...seq(-266, -210, 4), ...seq(-206, -112, 2), ...perto], material)); pisos = guarda; return g;
}
// o relevo se lê pela cor, como num gramado de verdade: no alto a grama seca e clareia, na baixada ela é escura e na ladeira faz sombra (tom aproximado; a forma é a do satélite)
const SECA = new THREE.Color(0x85804a), UMIDA = new THREE.Color(0x3f5530), R_TOM = 13;
export const altoOuBaixo = (x, z) => { const h = solo(x, z); let m = 0; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) m += solo(x + a * R_TOM, z + b * R_TOM); return Math.max(-1, Math.min(1, (h - m / 4) / 0.45)); };
const acaso = (i, j) => { const v = Math.sin(i * 127.1 + j * 311.7) * 43758.5453; return v - Math.floor(v); }, manchas = (x, z) => { const i = Math.floor(x), j = Math.floor(z), a = sv(x - i), b = sv(z - j); return (acaso(i, j) * (1 - a) + acaso(i + 1, j) * a) * (1 - b) + (acaso(i, j + 1) * (1 - a) + acaso(i + 1, j + 1) * a) * b; };
// manchas de grama mais seca e mais verde (de 7 a 30 m): sem elas o olho não vê a forma do chão
// Bosque dos Ipês e pé da árvore centenária: folha seca por todo o chão, mais fechada em manchas, sumindo na grama pelas beiras (visto nas fotos; as manchas são aproximadas)
const FOLHA = new THREE.Color(0x8a6c48), noBosque = (x, z) => { const pe = Math.hypot(x - CENTENARIA[0], (z - CENTENARIA[1]) * 1.1); if (pe < 15) return 0.92 * (1 - sv((pe - 8.4 - 3 * manchas(x / 3, z / 3)) / 3.4)); /* terra e folha em volta das raízes da centenária */ if (x < 100 || x > 196 || z < 6 || z > 82) return 0; const k = sv((x - 101) / 9) * sv((195 - x) / 9) * sv((z - 5.6 - (x - 99) * 0.19) / 6) * sv((curvaAv(x) - 5 - z) / 5); return k ? k * (0.4 + 0.5 * sv(manchas(x / 9 + 11, z / 9) * 0.9 + manchas(x / 3.4, z / 3.4 + 7) * 0.7 - 0.35)) : 0; };
export function tomDoRelevo(c, x, z) { const k = Math.max(-1, Math.min(1, altoOuBaixo(x, z) * 1.3 + (manchas(x / 27, z / 27) * 0.55 + manchas(x / 8 + 40, z / 8) * 0.45 - 0.5) * 2.3)), i = Math.min(1, Math.hypot(solo(x + 2, z) - solo(x - 2, z), solo(x, z + 2) - solo(x, z - 2)) / 4 / 0.22); if (k > 0) c.lerp(SECA, k * 0.62); else c.lerp(UMIDA, -k * 0.45); c.multiplyScalar(1.05 - 0.2 * i); const f = noBosque(x, z); if (f) c.lerp(FOLHA, f); }
function malha(X, Z, material) {
  const P = [], K = [], I = [], n = X.length, v = new THREE.Color(CORES.grama), t = new THREE.Color(0x57493a), BR = new THREE.Color(0x86705c) /* barranco de terra (fotos de drone) */, CID = new THREE.Color(0xa99aa0), c = new THREE.Color(), Y = new Float32Array(n * Z.length); let o = 0;
  for (const z of Z) for (const x of X) Y[o++] = (z < -84 || x < -66 && z < -40 ? soloLonge(x, z) : solo(x, z)) - sobArquibancada(x, z) - sobPonte(x, z) - furo(x, z) - 0.03; const alto = Float32Array.from(Y); cede(X, Z.length, (i, j) => Z[j], Y); o = 0;
  for (const z of Z) for (const x of X) { const y = alto[o] + 0.03, cid = x > 316 && x < 440 && z > -262 ? 0 : sv((fimNorte(x) - 13 - z) / 30); P.push(x, Y[o++], z); c.copy(v); if (z > -112) tomDoRelevo(c, x, z); c.lerp(t, sv((W + 0.42 - y) / 0.42)); if (z > -130 && z < 20 && y < W + 2.4 && x < 618) c.lerp(BR, 0.6 * sv((W + 2.4 - y) / 0.9) * sv((y - W - 0.2) / 0.5) * sv(Math.sin(x * 0.21) + Math.sin(x * 0.083 + 2) * 0.9 + (agua(x, z)[1] ? -1.1 : 0.25))); if (cid) c.lerp(CID, cid); K.push(c.r, c.g, c.b); }
  for (let j = 0; j + 1 < Z.length; j++) for (let i = 0; i + 1 < n; i++) { const a = j * n + i; I.push(a, a + n, a + n + 1, a, a + n + 1, a + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(K, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(P.length / 3 * 2), 2)); g.setIndex(I); g.computeVertexNormals(); const m = new THREE.Mesh(g, material); m.receiveShadow = true; return m;
}
// o chão do outro lado da avenida, por baixo das pistas e até o horizonte
// `mais`: pontos do chão do bairro (bairro.js), que também não podem ficar cobertos pela grama
export function terrenoSul(material, mais) { const guarda = pisos; if (mais && pisos) { pisos = new Float32Array(guarda.length + mais.length); pisos.set(guarda); pisos.set(mais, guarda.length); } const X = [-417, -340]; for (let x = -250; x <= 700; x += 10) X.push(x); X.push(760); const n = X.length, D = [5.8, 16.2, 19.8, 32.2, 34.5, 37, 40, 43, 46, 50, 56, 62, 74, 88, 110, 135, 160, 185, 210, 260, 310, 370], P = [], I = [], za = X.map(curvaAv), Y = new Float32Array(n * D.length); D.forEach((d, j) => X.forEach((x, i) => { Y[j * n + i] = soloLonge(x, za[i] + d) - 0.2; })); cede(X, D.length, (i, j) => za[i] + D[j], Y); pisos = guarda; D.forEach((d, j) => X.forEach((x, i) => P.push(x, Y[j * n + i], za[i] + d))); for (let j = 0; j + 1 < D.length; j++) for (let i = 0; i + 1 < X.length; i++) { const a = j * X.length + i, b = a + X.length; I.push(a, b, b + 1, a, b + 1, a + 1); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(P.length / 3 * 2), 2)); g.setIndex(I); g.computeVertexNormals(); const m = new THREE.Mesh(g, material); m.receiveShadow = true; m.name = 'terreno do sul'; return m; }
// o mesmo desnível para o vértice da grama
export function texturaDoRelevo() { const D = nos(), h = new Uint16Array(D.length); for (let i = 0; i < D.length; i++) { const x = G.x0 + (i % G.nx) * G.p, z = G.z0 + Math.floor(i / G.nx) * G.p; h[i] = THREE.DataUtils.toHalfFloat(D[i] + (x > 98 && z > 53 ? soloBase(x, z) - basePerto(x, z) : 0)); } /* a leste a avenida se afasta da curva que o vídeo conhece */ const t = new THREE.DataTexture(h, G.nx, G.nz, THREE.RedFormat, THREE.HalfFloatType); t.minFilter = t.magFilter = THREE.LinearFilter; t.needsUpdate = true; return t; }
export const RELEVO_GLSL = `textureLod(tRe, ((w - vec2(${G.x0.toFixed(1)}, ${G.z0.toFixed(1)})) / ${G.p.toFixed(1)} + 0.5) / vec2(${G.nx.toFixed(1)}, ${G.nz.toFixed(1)}), 0.0).r`;
