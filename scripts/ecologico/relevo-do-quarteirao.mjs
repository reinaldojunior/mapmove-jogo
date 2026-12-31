// Gera public/ecologico/quarteirao.bin: o chão do quarteirão do velódromo.
//  1. satélite Copernicus sem telhado nem copa (quarteirao-dem.json, um ponto a cada 15 m, saído do mesmo processo de relevo-do-parque.py);
//  2. água: a lagoa num nível só, com barranco até a altura do satélite;
//  3. ruas, trilhas e a pista de aeromodelismo: altura do satélite alisada no eixo, planas de um lado ao outro; por cima da água o aterro fica 1,6 m acima dela;
//  4. platôs: velódromo, arquibancadas, prédios, terreiro (altura = a do satélite no meio de cada um; só o velódromo é digitado, -2,3 m, média do satélite dentro dele);
//  5. emendas: junto da alça, da avenida do sul e da avenida de lá vale a altura que o parque já tem.
// Uso: node scripts/ecologico/relevo-do-quarteirao.mjs
import { readFileSync, writeFileSync } from 'node:fs';
import * as L from '../../ecologico/quarteirao-lugares.js';
import { FINA, LARGA } from '../../ecologico/quarteirao-relevo.js';
import { solo, soloLonge } from '../../ecologico/relevo.js';
import { altoAlca2, altoNorte } from '../../ecologico/alturas.js';
import { curvaAv } from '../../ecologico/entorno.js';
import { guiaLa } from '../../ecologico/avenida-norte-lugares.js';
import { CALCADA, EIXO_ALCA2, MEIA, naRua } from '../../ecologico/alca-lugares.js';

const D = JSON.parse(readFileSync(new URL('./quarteirao-dem.json', import.meta.url))), { sv, ate, beira } = L, li = (t) => Math.max(0, Math.min(1, t)), mix = (a, b, t) => a + (b - a) * t;
const dem = (x, z) => { const u = Math.max(0, Math.min(D.nx - 1.001, (x - D.x0) / D.p)), v = Math.max(0, Math.min(D.nz - 1.001, (z - D.z0) / D.p)), i = u | 0, j = v | 0, a = u - i, b = v - j, k = j * D.nx + i, h = D.h; return ((h[k] * (1 - a) + h[k + 1] * a) * (1 - b) + (h[k + D.nx] * (1 - a) + h[k + D.nx + 1] * a) * b) / 10; };
const W = L.NIVEL_LAGOA, aguas = [[L.LAGOA, W, 26], [L.LAGO_SUL, L.NIVEL_SUL, 14], [L.LAGO_LESTE, L.NIVEL_LESTE, 22]].map(([Q, y, r]) => ({ Q, y, r, x0: Math.min(...Q.map((q) => q[0])) - r - 2, x1: Math.max(...Q.map((q) => q[0])) + r + 2, z0: Math.min(...Q.map((q) => q[1])) - r - 2, z1: Math.max(...Q.map((q) => q[1])) + r + 2 }));
/** terra solta: satélite com as águas e os barrancos delas */
const terra = (x, z) => { let h = dem(x, z); for (const { Q, y, r, x0, x1, z0, z1 } of aguas) { if (x < x0 || x > x1 || z < z0 || z > z1) continue; const d = beira(Q, x, z); if (d >= r) continue; if (d <= 0) return y - Math.min(1.5, 0.25 - 0.3 * d); h = mix(y + 0.3 * sv(d / 1.4) + 0.05 * d, Math.max(h, y + 0.5 + 0.04 * d), sv((d - 1) / (r - 1))); } return h; };
// ruas: [eixo, metade plana, até onde se desfaz, altura em cada metro do eixo]
const perfil = (P, alisa, h = (x, z) => terra(x, z), min = -99, prende = null) => { const S = [0]; for (let i = 1; i < P.length; i++) S.push(S[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1])); const T = S[S.length - 1], n = Math.ceil(T / 3), em = (s) => { let i = 1; while (i < P.length - 1 && S[i] < s) i++; const t = li((s - S[i - 1]) / (S[i] - S[i - 1])); return [mix(P[i - 1][0], P[i][0], t), mix(P[i - 1][1], P[i][1], t)]; }; const cru = Array.from({ length: n + 1 }, (_, k) => Math.max(min, h(...em(k * T / n)))), Y = cru.map((_, k) => { let s = 0, w = 0; for (let j = Math.max(0, k - 30); j <= Math.min(n, k + 30); j++) { const g = Math.exp(-(((j - k) * T / n / alisa) ** 2) / 2); s += g * cru[j]; w += g; } return s / w; }); if (prende) for (let k = 0; k <= n; k++) { const [x, z] = em(k * T / n), [alvo, f] = prende(x, z); Y[k] = mix(Y[k], alvo, f); } return (s) => { const u = li(s / T) * n, i = Math.min(n - 1, u | 0); return mix(Y[i], Y[i + 1], u - i); }; };
const caixa = (P, r) => [Math.min(...P.map((q) => q[0])) - r, Math.max(...P.map((q) => q[0])) + r, Math.min(...P.map((q) => q[1])) - r, Math.max(...P.map((q) => q[1])) + r];
const via = (P, meia, some, ...resto) => ({ P, meia, some, y: perfil(P, ...resto), c: caixa(P, meia + some) });
const AV_S = [...[600, 620, 640, 660, 680].map((x) => [x, curvaAv(x) + 11]), ...L.EIXO_S], AV_N = [...[600, 620, 640, 660, 680, 700, 716].map((x) => [x, guiaLa(x) - 5.5]), ...L.paralela(L.GUIA_N, -5.5)];
const semAgua = (x, z) => dem(x, z);
const TRILHAS = [via(L.TRILHA_B, 1.3, 4, 8), via(L.ATALHO, 1.3, 4, 8), via(L.PASSEIO_N, 1.2, 3.4, 8)], VIAS = [
  via(L.EIXO_AERO, 4.2, 9, 14), via(L.ACESSO, 4, 6, 12, semAgua), via(L.ANEL, 4.4, 5, 14, semAgua, W + 1.4),
  ...L.RUAS_FORA.map(([P, l]) => via(P, l / 2 + 2, 8, 16, semAgua)),
  via(L.LIGA_N, 4.6, 6, 14, semAgua, W + 1.6), via(L.PISTA_O, 5.4, 7, 18, semAgua, W + 1.6), via(L.PISTA_L, 5.4, 9, 18, semAgua, W + 1.6),
  via(AV_N, 12.6, 9, 20, semAgua, -99, (x) => [x < 742 ? altoNorte(x) : altoNorte(740), 1 - sv((x - 740) / 70)]), via(AV_S, 13.4, 9, 20, semAgua, -99, (x) => [x < 700 ? solo(x, curvaAv(x) + 1) : solo(700, curvaAv(700) + 1), 1 - sv((x - 700) / 80)])];
const naVia = (h, v, x, z) => { if (x < v.c[0] || x > v.c[1] || z < v.c[2] || z > v.c[3]) return h; const [d, , , , s] = ate(v.P, x, z); if (d > v.meia + v.some) return h; return mix(v.y(s), h, sv((d - v.meia) / v.some)); };
// platôs
const quadro = (x, z, w, d, a, folga, some, y) => ({ d: (u, v) => { const c = Math.cos(a), s = Math.sin(a), p = (u - x) * c + (v - z) * s, q = -(u - x) * s + (v - z) * c; return Math.hypot(Math.max(0, Math.abs(p) - w / 2 - folga), Math.max(0, Math.abs(q) - d / 2 - folga)); }, some, y });
const faixa = (P, fundo, lado, some, y) => ({ d: (x, z) => { const [d, , , s] = ate(P, x, z); return s === lado ? Math.max(0, d - fundo) : Math.max(0, d - 1); }, some, y });
const PLATOS = [...L.PREDIOS_E.map(([x, z, w, d, , a]) => quadro(x, z, w, d, a, 1, 7, terra(x, z))), quadro(L.CASINHA.x, L.CASINHA.z, L.CASINHA.w, L.CASINHA.d, L.CASINHA.a, 1, 4, terra(L.CASINHA.x, L.CASINHA.z)), { d: (x, z) => Math.hypot(x - L.REDONDO[0], z - L.REDONDO[1]) - L.REDONDO[2] - 1, some: 7, y: 0.2 },
  { d: (x, z) => { const [u, v] = L.noVelo(x, z); return L.daPista(u, v) - L.VELO.meia - L.VELO.avental; }, some: 12, y: L.VELO.nivel },
  faixa(L.ARQ_SUL.p, L.ARQ_SUL.fundo + 1, 1, 6, L.ARQ_SUL.nivel), faixa(L.ARQ_LESTE.p, L.ARQ_LESTE.fundo + 1, 1, 6, L.ARQ_LESTE.nivel)];
/** altura do chão, sem o piso por cima */
export function chao(x, z) {
  let h = terra(x, z); for (const t of TRILHAS) h = naVia(h, t, x, z);
  for (const p of PLATOS) { const d = p.d(x, z); if (d < p.some) h = mix(p.y, h, sv(d / p.some)); }
  for (const v of VIAS) h = naVia(h, v, x, z);
  // rampa de terra da saída da curva do velódromo até a rua de serviço: some sozinha na mistura das duas
  if (x < 744) { const [d, , ez, lado] = naRua(EIXO_ALCA2, x, z), P = MEIA + CALCADA + 0.8; if (lado > 0 && d < P + 16 && z > guiaLa(x) + 6 && z < curvaAv(x) - 0.6) h = mix(altoAlca2(ez), h, sv((d - P) / 15) * sv((curvaAv(x) - 1 - z) / 12) + (1 - sv((curvaAv(x) - 1 - z) / 12)));
    // onde o parque já tem chão, o dele
    if (z >= curvaAv(x) - 1.5 && x < 703 || z <= guiaLa(x) + 6 && x < 742) h = z < -100 ? soloLonge(x, z) : solo(x, z);
  }
  // caixa da queda d'água, debaixo da rua: o chão some atrás dos muros
  const C = L.CAIXA; if (x < C.x1 + 6 && x > 560) { const fz = Math.max(C.z0 - z, z - C.z1, 0), fx = Math.max(0, x - C.x1); if (fz < 3 && x > C.x0 - 6) h = mix(Math.min(h, W - 1), h, Math.max(sv(fz / 2.6), sv(fx / 6))); }
  return h;
}
if (process.argv[1]?.endsWith('relevo-do-quarteirao.mjs')) {
  const saida = []; for (const G of [FINA, LARGA]) for (let j = 0; j < G.nz; j++) for (let i = 0; i < G.nx; i++) saida.push(Math.round(chao(G.x0 + i * G.p, G.z0 + j * G.p) * 100));
  writeFileSync(new URL('../../public/ecologico/quarteirao.bin', import.meta.url), Buffer.from(Int16Array.from(saida).buffer)); console.log(saida.length, 'pontos,', saida.length * 2, 'bytes, de', saida.reduce((a, b) => Math.min(a, b)) / 100, 'a', saida.reduce((a, b) => Math.max(a, b)) / 100, 'm');
}
