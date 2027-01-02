// Gera public/ecologico/quarteirao.bin: o chão do quarteirão do velódromo.
//  1. satélite Copernicus sem telhado nem copa (quarteirao-dem.json, um ponto a cada 15 m, saído do mesmo processo de relevo-do-parque.py);
//  2. água: a lagoa num nível só, com barranco até a altura do satélite;
//  3. ruas, trilhas e a pista de aeromodelismo: altura do satélite alisada no eixo, planas de um lado ao outro; por cima da água o aterro fica 1,6 m acima dela;
//  4. platôs: prédios (altura = a do satélite no meio de cada um) e o velódromo, que o satélite de 30 m não enxerga: o chão de fora acompanha a beirada da pista, alta nas curvas e baixa nas retas, e as alturas dele saem das fotos (velodromo-lugares.js). O buraco do meio, a vala do túnel e os degraus não entram aqui: são peças;
//  5. lado de lá da avenida (avenida-leste-lugares.js): córrego com barranco de terra, lotes planos e a rampa de grama até os galpões, com as alturas cruzadas das telas do Street View; por cima do córrego as ruas passam em aterro, com muro de concreto dos dois lados (peça);
//  6. emendas: junto da alça, da avenida do sul e da avenida de lá vale a altura que o parque já tem.
// Uso: node scripts/ecologico/relevo-do-quarteirao.mjs [--so x0,x1,z0,z1]: com --so refaz só esse retângulo e deixa o resto do arquivo como está (o chão publicado é de antes de alguns caminhos novos).
import { readFileSync, writeFileSync } from 'node:fs';
import * as L from '../../ecologico/quarteirao-lugares.js';
import * as B from '../../ecologico/velodromo-lugares.js';
import * as F from '../../ecologico/fiec-lugares.js';
import { FINA, LARGA } from '../../ecologico/quarteirao-relevo.js';
import { solo, soloLonge } from '../../ecologico/relevo.js';
import { altoAlca2, altoNorte } from '../../ecologico/alturas.js';
import { curvaAv } from '../../ecologico/entorno.js';
import { guiaLa } from '../../ecologico/avenida-norte-lugares.js';
import { CALCADA, EIXO_ALCA2, MEIA, naRua } from '../../ecologico/alca-lugares.js';

const D = JSON.parse(readFileSync(new URL('./quarteirao-dem.json', import.meta.url))), { sv, ate, beira } = L, li = (t) => Math.max(0, Math.min(1, t)), mix = (a, b, t) => a + (b - a) * t;
const dem = (x, z) => { const u = Math.max(0, Math.min(D.nx - 1.001, (x - D.x0) / D.p)), v = Math.max(0, Math.min(D.nz - 1.001, (z - D.z0) / D.p)), i = u | 0, j = v | 0, a = u - i, b = v - j, k = j * D.nx + i, h = D.h; return ((h[k] * (1 - a) + h[k + 1] * a) * (1 - b) + (h[k + D.nx] * (1 - a) + h[k + D.nx + 1] * a) * b) / 10; };
const { N } = L, W = L.NIVEL_LAGOA, aguas = [[L.LAGOA, W, 26], [L.LAGO_SUL, L.NIVEL_SUL, 14], [L.LAGO_LESTE, L.NIVEL_LESTE, 22], [N.CORREGO, N.NIVEL_CORREGO, 9]].map(([Q, y, r]) => ({ Q, y, r, x0: Math.min(...Q.map((q) => q[0])) - r - 2, x1: Math.max(...Q.map((q) => q[0])) + r + 2, z0: Math.min(...Q.map((q) => q[1])) - r - 2, z1: Math.max(...Q.map((q) => q[1])) + r + 2 }));
/** terra solta: satélite com as águas e os barrancos delas */
const terra = (x, z) => { let h = dem(x, z); for (const { Q, y, r, x0, x1, z0, z1 } of aguas) { if (x < x0 || x > x1 || z < z0 || z > z1) continue; const d = beira(Q, x, z); if (d >= r) continue; if (d <= 0) return y - Math.min(1.5, 0.25 - 0.3 * d); h = mix(y + 0.3 * sv(d / 1.4) + 0.05 * d, Math.max(h, y + 0.5 + 0.04 * d), sv((d - 1) / (r - 1))); } return h; };
// ruas: [eixo, metade plana, até onde se desfaz, altura em cada metro do eixo]
const perfil = (P, alisa, h = (x, z) => terra(x, z), min = -99, prende = null) => { const S = [0]; for (let i = 1; i < P.length; i++) S.push(S[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1])); const T = S[S.length - 1], n = Math.ceil(T / 3), em = (s) => { let i = 1; while (i < P.length - 1 && S[i] < s) i++; const t = li((s - S[i - 1]) / (S[i] - S[i - 1])); return [mix(P[i - 1][0], P[i][0], t), mix(P[i - 1][1], P[i][1], t)]; }; const cru = Array.from({ length: n + 1 }, (_, k) => Math.max(min, h(...em(k * T / n)))), Y = cru.map((_, k) => { let s = 0, w = 0; for (let j = Math.max(0, k - 30); j <= Math.min(n, k + 30); j++) { const g = Math.exp(-(((j - k) * T / n / alisa) ** 2) / 2); s += g * cru[j]; w += g; } return s / w; }); if (prende) for (let k = 0; k <= n; k++) { const [x, z] = em(k * T / n), [alvo, f] = prende(x, z); Y[k] = mix(Y[k], alvo, f); } return (s) => { const u = li(s / T) * n, i = Math.min(n - 1, u | 0); return mix(Y[i], Y[i + 1], u - i); }; };
const caixa = (P, r) => [Math.min(...P.map((q) => q[0])) - r, Math.max(...P.map((q) => q[0])) + r, Math.min(...P.map((q) => q[1])) - r, Math.max(...P.map((q) => q[1])) + r];
const via = (P, meia, some, ...resto) => ({ P, meia, some, y: perfil(P, ...resto), c: caixa(P, meia + some) });
const AV_S = [...[600, 620, 640, 660, 680].map((x) => [x, curvaAv(x) + 11]), ...L.EIXO_S], AV_N = [...[600, 620, 640, 660, 680, 700, 716].map((x) => [x, guiaLa(x) - 5.5]), ...L.paralela(L.GUIA_N, -5.5)];
const semAgua = (x, z) => dem(x, z), linha = (P, x) => { let i = 1; while (i < P.length - 1 && P[i][0] < x) i++; const [a, b] = [P[i - 1], P[i]]; return mix(a[1], b[1], li((x - a[0]) / (b[0] - a[0]))); };
const TRILHAS = [via(L.TRILHA_B, 1.3, 4, 8), via(L.ATALHO, 1.3, 4, 8), via(L.PASSEIO_N, 1.2, 3.4, 8)], VIAS = [
  via(L.EIXO_AERO, 4.2, 9, 14), via(L.ACESSO, 4, 6, 12, semAgua), via(L.ANEL, 2.4, 5, 14, semAgua, W + 1.4),
  ...L.RUAS_FORA.slice(0, 9) /* as do bairro do sul, feitas depois, só acompanham o chão */.map(([P, l], i) => via(P, l / 2 + 2.2, [5, 8, 8, 8, 8, 8, 5, 5, 8][i], 16, semAgua, -99, i === 6 ? (x) => [linha(N.ALTO_CAMELIAS, x), sv((x - 880) / 31)] : null)),
  via(L.LIGA_N, 5.4, 6, 14, semAgua, W + 1.6), { ...via(L.PISTA_O, 7.6, 7, 18, semAgua, W + 1.6), lados: (l, x, z) => (z > -182 ? [5.4, 7] : l > 0 ? [5.4 + L.folgaFundo(z), 7] : [7.6, 6.4]) } /* do lado do lago, até o caminho de bloquete */, via(L.PISTA_L, 5.4, 9, 18, semAgua, W + 1.6),
  // do lado dos prédios é plana até 3,7 m da guia e some em 6 m; do lado do parque, até 7,1 m (na ponte do córrego, até a mureta)
  { ...via(AV_N, 14, 9, 20, semAgua, -99, (x) => [x < 742 ? altoNorte(x) : altoNorte(740), 1 - sv((x - 740) / 70)]), lados: (l, x) => (l < 0 ? [x < 742 ? 12.6 : N.LARGURA(x) + (x > 890 && x < 985 ? 4.4 : 3.7) - 5.5, x < 742 ? 9 : 6] : [12.6 + 3.9 * sv((x - 856) / 8) * (1 - sv((x - 890) / 8)), 9]) }, via(AV_S, 13.4, 9, 20, semAgua, -99, (x) => [x < 700 ? solo(x, curvaAv(x) + 1) : solo(700, curvaAv(700) + 1), 1 - sv((x - 700) / 80)])];
const naVia = (h, v, x, z) => { if (x < v.c[0] || x > v.c[1] || z < v.c[2] || z > v.c[3]) return h; const [d, px, pz, l, s] = ate(v.P, x, z), [m, f] = v.lados ? v.lados(l, px, pz) : [v.meia, v.some]; if (d > m + f) return h; return mix(v.y(s), h, sv((d - m) / f)); };
// platôs
const PLATOS = [...fiec(), ...velodromo(), { d: (x, z) => (x < 850 && z < -230 ? beira(N.QUADRA_O, x, z) : 99), some: 6, y: (x) => linha(N.ALTO_O, x) }, { d: (x, z) => (x > 855 && x < 940 && z < -355 ? beira(N.LOTE_R, x, z) : 99), some: 7, y: -2.6 }];
/** a rampa de grama da Rua das Camélias até o muro branco e o galpão: pé na calçada, crista reta */
const PE_B = [[911, -421.4], [933, -414], [951, -407.8], [965, -403.8], [978, -400.6], [990, -397.2], [1003, -394.8], [1030, -394.4], [1060, -392.4]], Y_PE = [...N.ALTO_CAMELIAS, [1030, -2.5], [1060, -3]], CRISTA_Z = [[921, -426], [945, N.CRISTA[3]], [984, N.CRISTA[3]], [994, N.CRISTA_G[3]], [1060, N.CRISTA_G[3]]], CRISTA_Y = [[984, N.CRISTA[4]], [994, N.CRISTA_G[4]]];
const barranco = (x, z, h) => { if (x < 911 || x > 1062 || z > -392) return h; const pe = linha(PE_B, x), t = li((pe - z) / (pe - linha(CRISTA_Z, x))), w = sv((x - 912) / 9) * (1 - sv((x - 1038) / 22)); return z > pe ? h : mix(h, mix(linha(Y_PE, x), linha(CRISTA_Y, x), 0.55 * t + 0.45 * sv(t)), w); };
/** o córrego corta o aterro das ruas logo depois da calçada delas: fica a parede, não uma ladeira */
const CORTA_C = [[L.RUAS_FORA[0][0], 6.2], [L.RUAS_FORA[7][0], 5.4], [L.GUIA_N, 14.2]];
const abreCorrego = (x, z, h) => { if (x < 800 || x > 896 || z > -298 || z < -404) return h; const dl = beira(L.LAGOA, x, z); if (z > -332 && dl < 6) { const [dg, , , lado] = ate(L.GUIA_N, x, z); if (lado > 0) return mix(h, terra(x, z), sv((dg - 10.9) / 1.6) * (1 - sv((dl - 2) / 4))); } const d = beira(N.CORREGO, x, z); if (d > 8) return h; const t = Math.min(...CORTA_C.map(([P, m]) => sv((ate(P, x, z)[0] - m) / 1.6))); return mix(h, terra(x, z), t * (1 - sv((d - 4) / 4))); };
function caixa2(p0, p1, q0, q1) { return (p, q) => Math.hypot(Math.max(p0 - p, 0, p - p1), Math.max(q0 - q, 0, q - q1)); }
/** Fiec: os fundos num nível, a ala da entrada subindo para a rua e o ginásio com a calçada da frente (alturas: as do satélite no meio de cada parte) */
function fiec() { const em = (f) => (x, z) => f(...F.naFiec(x, z)); return [{ d: em(caixa2(-14, 43, -33, -2)), some: 6, y: 5.1 }, { d: em(caixa2(43, 112, -33, 25)), some: 8, y: em((p, q) => 5.2 + 1.6 * li((q + 33) / 57)) }, { d: em((p, q) => Math.min(caixa2(-27, 43, -1, 34)(p, q), Math.max(0, beira(BAIXO_F, p, q)) * (p > 44 ? 2.6 : 1))), some: 7.5, y: em((p, q) => 6.2 + 0.25 * li((q - 36) / 20)) }]; }
/** pátio da Fiec: plano até a beira de fora da faixa listrada; dali para a rua é barranco (fotos da rua e de drone) */
const BAIXO_F = [[-41, 58.6], [-39, 40], [-28, 36], [-3, 33], [44, 32], [45.2, 36], [44.4, 40.4], [39.4, 45.4], [33, 48.6], [23, 52], [8, 54.8], [-4, 56.6], [-18, 58.6], [-31, 59.8]];
/** o monte do velódromo, o nível do estacionamento atrás da arquibancada, o lote da Secretaria e o pátio da porta dela. Cada um: distância até onde é plano, metros para sumir e altura */
function velodromo() {
  const V = B.VELO, abs = (y) => V.nivel + y, em = (f) => (x, z) => f(...B.noVelo(x, z)), caixa = caixa2, poli = (P) => (u, v) => beira(P, u, v);
  const lote = [...B.SEC.frente, ...[...B.SEC.costas].reverse()], frente = [[60, 47], [72, 47], [80, 39], [87, 29], [92, 17], [94, 9], [84, 1.8], [70, 1.8]];
  return [{ d: em((u, v) => { const [d, s] = B.naVolta(u, v); return d - B.largura(s) - 2.8; }), some: 13, y: em((u, v) => abs(B.altoFora(B.naVolta(u, v)[1]) - 0.03)) },
    { d: em((u, v) => Math.max(0, caixa(-34, 36, 41, 58)(u, v))), some: 9, y: abs(B.ARQ.topo - 0.02) },
    { d: em(poli(frente)), some: 6, y: em((u, v) => abs(B.SEC.y - 0.25 + 0.55 * li((v - 12) / 30))) }, { d: em(poli(lote)), some: 1.5, y: abs(B.SEC.y - 0.1) }, { d: em(poli(B.TERRACO)), some: 1.2, y: abs(B.SEC.y - 0.1) },
    { d: em(caixa(56, B.LAJE.u1, B.LAJE.v0, B.LAJE.v1)), some: 5, y: em((u) => abs(B.altoLaje(u) - 0.05)) }, { d: em(caixa(B.LAJE.u1, 95, B.TUNEL.v - B.TUNEL.m - 4, B.TUNEL.v - B.TUNEL.m)), some: 6, y: em((u) => abs(mix(B.LAJE.y1 - 0.1, B.NIVEL_PORTAO, sv((u - B.LAJE.u1) / 26)))) }];
}
/** altura do chão, sem o piso por cima */
export function chao(x, z) {
  let h = terra(x, z); for (const t of TRILHAS) h = naVia(h, t, x, z);
  for (const p of PLATOS) { const d = p.d(x, z); if (d < p.some) h = mix(typeof p.y === 'function' ? p.y(x, z) : p.y, h, sv(d / p.some)); }
  h = barranco(x, z, h); for (const v of VIAS) h = naVia(h, v, x, z); h = abreCorrego(x, z, h);
  // rampa de terra da saída da curva do velódromo até a rua de serviço: some sozinha na mistura das duas
  if (x < 744) { const [d, , ez, lado] = naRua(EIXO_ALCA2, x, z), P = MEIA + CALCADA + 0.8; if (lado > 0 && d < P + 16 && z > guiaLa(x) + 6 && z < curvaAv(x) - 0.6) h = mix(altoAlca2(ez), h, sv((d - P) / 15) * sv((curvaAv(x) - 1 - z) / 12) + (1 - sv((curvaAv(x) - 1 - z) / 12)));
    // onde o parque já tem chão, o dele
    if (z >= curvaAv(x) - 1.5 && x < 703 || z <= guiaLa(x) + 6 && x < 742) h = z < -100 ? soloLonge(x, z) : solo(x, z);
  }
  // debaixo da escada da Fiec o barranco desce um palmo: não fura os degraus
  if (x > 1040 && x < 1076 && z > 16 && z < 56) { const [p, q] = F.naFiec(x, z), E = F.ESCADA_F, d = caixa2(E.p - 2.4, E.p + 2.4, E.q0, E.q1 - 1.2)(p, q); if (d < 2.6) { const t = li((q - E.q0) / (E.q1 - 2 - E.q0)); h = mix(Math.min(h, mix(6.42, 8.95, t) - 0.42), h, sv(d / 2.6)); } }
  // queda d'água da alça: o chão some debaixo da laje e atrás dos muros dela; do lado da rua a cova para debaixo da calçada
  if (x > 586 && x < 618 && z > -106 && z < -60) { const [u, v] = L.naQueda(x, z), fv = Math.abs(v) - L.QUEDA.m - (v < 0 ? 1.3 * sv((u - 9) / 5) : 0) /* na ponta do norte o barranco é caído e mostra o muro */, fu = Math.max(L.beiraDaQueda(z) - 2.6 - x, u - L.QUEDA.fim - 1); if (fv < 2.6 && fu < 2.4) h = mix(Math.min(h, W - 1), h, Math.max(sv(fv / 2.4), sv(fu / 2.2))); }
  return h;
}
if (process.argv[1]?.endsWith('relevo-do-quarteirao.mjs')) {
  const so = process.argv[process.argv.indexOf('--so') + 1]?.split(',').map(Number), parte = process.argv.includes('--so') && so, velho = parte && readFileSync(new URL('../../public/ecologico/quarteirao.bin', import.meta.url));
  const saida = []; for (const G of [FINA, LARGA]) for (let j = 0; j < G.nz; j++) for (let i = 0; i < G.nx; i++) { const x = G.x0 + i * G.p, z = G.z0 + j * G.p; saida.push(parte && (x < so[0] || x > so[1] || z < so[2] || z > so[3]) ? velho.readInt16LE(saida.length * 2) : Math.round(chao(x, z) * 100)); }
  if (saida.some((v) => !Number.isFinite(v))) throw new Error('altura sem número: o arquivo não foi trocado');
  writeFileSync(new URL('../../public/ecologico/quarteirao.bin', import.meta.url), Buffer.from(Int16Array.from(saida).buffer)); console.log(saida.length, 'pontos,', saida.length * 2, 'bytes, de', saida.reduce((a, b) => Math.min(a, b)) / 100, 'a', saida.reduce((a, b) => Math.max(a, b)) / 100, 'm');
}
