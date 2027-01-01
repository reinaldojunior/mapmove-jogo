// Gera public/ecologico/pedalinhos.bin: o chão do quarteirão do Lago dos Pedalinhos.
//  1. satélite Copernicus sem telhado nem copa (pedalinhos-dem.json, um ponto a cada 15 m, pelo processo de relevo-do-parque.py);
//  2. lago e raia num nível só cada um, com barranco até a altura do satélite; entre os dois, a barragem com o vertedouro;
//  3. caminhos: altura do satélite alisada no eixo, planos de um lado ao outro;
//  4. quadras, brinquedos, praça, piscina e prédios: cada um plano, no nível do satélite no meio dele; estacionamentos: o plano inclinado que melhor encosta no satélite. Entre um e outro sobra barranco;
//     Parque da Criança: patamares tirados das fotos (o satélite é de antes da obra), em crianca-lugares.js;
//  5. avenidas, ciclovias e ruas; 6. emenda: junto da Rua Miguel Domingues vale a altura que o quarteirão do velódromo já tem.
// Uso: node scripts/ecologico/relevo-dos-pedalinhos.mjs
import { readFileSync, writeFileSync } from 'node:fs';
import * as P from '../../ecologico/pedalinhos-lugares.js';
import { FINA, LARGA } from '../../ecologico/pedalinhos-relevo.js';
import { lerAlturas } from '../../ecologico/quarteirao-relevo.js';
import { ate, beira, sv } from '../../ecologico/quarteirao-lugares.js';
import { chaoCrianca } from '../../ecologico/crianca-lugares.js';

const D = JSON.parse(readFileSync(new URL('./pedalinhos-dem.json', import.meta.url))), li = (t) => Math.max(0, Math.min(1, t)), mix = (a, b, t) => a + (b - a) * t;
const grade = (h) => (x, z) => { const u = Math.max(0, Math.min(D.nx - 1.001, (x - D.x0) / D.p)), v = Math.max(0, Math.min(D.nz - 1.001, (z - D.z0) / D.p)), i = u | 0, j = v | 0, a = u - i, b = v - j, k = j * D.nx + i; return ((h[k] * (1 - a) + h[k + 1] * a) * (1 - b) + (h[k + D.nx] * (1 - a) + h[k + D.nx + 1] * a) * b) / 10; };
export const dem = grade(D.h);
const q = readFileSync(new URL('../../public/ecologico/quarteirao.bin', import.meta.url)), { alto: velho } = lerAlturas(q.buffer.slice(q.byteOffset, q.byteOffset + q.byteLength));
const caixa = (L, r) => [Math.min(...L.map((p) => p[0])) - r, Math.max(...L.map((p) => p[0])) + r, Math.min(...L.map((p) => p[1])) - r, Math.max(...L.map((p) => p[1])) + r], naCaixa = (c, x, z) => x > c[0] && x < c[1] && z > c[2] && z < c[3];
const AGUAS = [[P.LAGO, P.NIVEL_LAGO, 15], [P.RAIA, P.NIVEL_RAIA, 17]].map(([Q, y, r]) => ({ Q, y, r, c: caixa(Q, r + 2) }));
/** terra solta: satélite com as águas e os barrancos delas */
function terra(x, z) {
  let h = dem(x, z); for (const { Q, y, r, c } of AGUAS) { if (!naCaixa(c, x, z)) continue; const d = beira(Q, x, z); if (d >= r) continue; if (d <= 0) return y - Math.min(1.7, 0.2 - 0.35 * d); h = mix(y + 0.35 * sv(d / 1.2) + 0.06 * d, Math.max(h, y + 0.9 + 0.05 * d), sv((d - 0.8) / (r - 3))); }
  return h;
}
const perfil = (L, alisa, h, min = -99) => { const S = [0]; for (let i = 1; i < L.length; i++) S.push(S[i - 1] + Math.hypot(L[i][0] - L[i - 1][0], L[i][1] - L[i - 1][1])); const T = S[S.length - 1], n = Math.max(2, Math.ceil(T / 3)), em = (s) => { let i = 1; while (i < L.length - 1 && S[i] < s) i++; const t = li((s - S[i - 1]) / (S[i] - S[i - 1] || 1)); return [mix(L[i - 1][0], L[i][0], t), mix(L[i - 1][1], L[i][1], t)]; };
  const cru = Array.from({ length: n + 1 }, (_, k) => { const p = em(k * T / n); return Math.max(typeof min === 'function' ? min(...p) : min, h(...p)); }), w = alisa / (T / n), Y = cru.map((_, k) => { let s = 0, m = 0; for (let j = Math.max(0, Math.floor(k - 2.5 * w)); j <= Math.min(n, k + 2.5 * w); j++) { const g = Math.exp(-((j - k) ** 2) / (2 * w * w)); s += cru[j] * g; m += g; } return s / m; });
  return (s) => { const u = li(s / T) * n, i = Math.min(n - 1, u | 0); return mix(Y[i], Y[i + 1], u - i); }; };
const via = (L, meia, some, alisa, h = dem, min) => ({ P: L, meia, some, y: perfil(L, alisa, h, min), c: caixa(L, (Array.isArray(meia) ? Math.max(...meia) : meia) + some) });
const naVia = (h, v, x, z) => { if (!naCaixa(v.c, x, z)) return h; const [d, , , l, s] = ate(v.P, x, z), m = Array.isArray(v.meia) ? v.meia[l > 0 ? 1 : 0] : v.meia; return d > m + v.some ? h : mix(v.y(s), h, sv((d - m) / v.some)); };
/** perto da água nenhum caminho desce a menos de 1,1 m dela */
const seco = (x, z) => { let m = -99; for (const { Q, y, c } of AGUAS) if (naCaixa(c, x, z) && beira(Q, x, z) < 9) m = Math.max(m, y + 1.1); return m; };
const CAMINHOS = P.CAMINHOS.map(({ P: L, m }) => via(L, m + 0.35, 3.2, 7, terra, seco));
const SERVICO = P.SERVICO.map(({ P: L, m }) => via(L, m + 0.4, 4, 10)), RUAS = P.RUAS_P.map(([L, l]) => via(L, l / 2 + 2.2, 8, 16));
// avenida: asfalto plano; do lado do parque até depois da ciclovia, do outro até a calçada
const daqui = (de) => (x, z) => mix(velho(x, z), dem(x, z), sv((x - de) / 50)); // as avenidas continuam na altura que já tinham
const AV_O = via(P.EIXO_O, [7.2, 9], 7, 18, daqui(1280)), AV_L = via(P.EIXO_L, [8.9, 7.2], 7, 18, daqui(1280)), CICLOS = [[P.CICLO_O, AV_O], [P.CICLO_L, AV_L]].map(([L, A]) => via(L, 2.5, 5, 12, (x, z) => { const [d, , , , s] = ate(A.P, x, z); return mix(A.y(s) - 0.05, dem(x, z), sv((d - 9.4) / 7)); }));
// planos
const centro = (L) => [L.reduce((s, p) => s + p[0], 0) / L.length, L.reduce((s, p) => s + p[1], 0) / L.length];
const nivelDe = (k) => { const Y = [P.PLANOS[k][0]].flatMap((L) => { const [x, z] = centro(L); return [[x, z], ...L.map(([a, b]) => [mix(x, a, 0.6), mix(z, b, 0.6)])]; }).map((p) => dem(...p)); return Y.reduce((a, b) => a + b, 0) / Y.length; };
const PLANOS = Object.entries(P.PLANOS).map(([k, [L, folga, some, certa]]) => ({ k, L, folga, some, y: certa ?? Math.max(nivelDe(k), P.NIVEL_LAGO + 1), c: caixa(L, folga + some) }));
/** estacionamento: o plano que melhor encosta no satélite (mínimos quadrados) */
const inclinado = (L) => { const [x0, z0] = centro(L), c = caixa(L, 0), S = Array(6).fill(0); let n = 0, sx = 0, sz = 0, sy = 0; for (let x = c[0]; x < c[1]; x += 3) for (let z = c[2]; z < c[3]; z += 3) if (beira(L, x, z) < 0) { const u = x - x0, v = z - z0, y = dem(x, z); n++; sx += u; sz += v; sy += y; S[0] += u * u; S[1] += u * v; S[2] += v * v; S[3] += u * y; S[4] += v * y; } const a = S[0] - sx * sx / n, b = S[1] - sx * sz / n, d = S[2] - sz * sz / n, e = S[3] - sx * sy / n, f = S[4] - sz * sy / n, D_ = a * d - b * b, p = (e * d - b * f) / D_, q_ = (a * f - b * e) / D_, m = (sy - p * sx - q_ * sz) / n; return (x, z) => m + p * (x - x0) + q_ * (z - z0); };
const VAGAS = P.VAGAS.map(({ k, P: L }) => ({ k, L, folga: 0.8, some: 6, y: inclinado(L), c: caixa(L, 7) }));
const noPlano = (h, p, x, z) => { if (!naCaixa(p.c, x, z)) return h; const d = beira(p.L, x, z) - p.folga; return d > p.some ? h : mix(typeof p.y === 'function' ? p.y(x, z) : p.y, h, sv(d / p.some)); };
export const NIVEIS = Object.fromEntries(PLANOS.map((p) => [p.k, +p.y.toFixed(2)]));

export function chao(x, z) {
  let h = terra(x, z); for (const p of VAGAS) h = noPlano(h, p, x, z); for (const v of CAMINHOS) h = naVia(h, v, x, z); for (const p of PLANOS) h = noPlano(h, p, x, z); for (const v of SERVICO) h = naVia(h, v, x, z);
  { const { a, b, l, m } = P.C.ESCADA_C, s = ((x - a[0]) * (b[0] - a[0]) + (z - a[1]) * (b[1] - a[1])) / l, d = Math.abs((x - a[0]) * (b[1] - a[1]) - (z - a[1]) * (b[0] - a[0])) / l; if (s > 0 && s < l && d < m + 2) h = Math.min(h, mix(P.C.CHAO_C, P.C.CHAO_B, s / l) - 0.1); } // escada do CIAEI
  h = chaoCrianca(h, x, z); // patamares do Parque da Criança
  for (const v of RUAS) h = naVia(h, v, x, z); for (const v of CICLOS) h = naVia(h, v, x, z); h = naVia(h, AV_O, x, z); h = naVia(h, AV_L, x, z);
  // água é água: nenhum aterro entra no lago (as margens do mapa mandam)
  for (const { Q, y, c } of AGUAS) if (naCaixa(c, x, z)) { const d = beira(Q, x, z); if (d < 1.5) h = Math.min(h, d <= 0 ? y - Math.min(1.7, 0.2 - 0.35 * d) : y + 0.5 * sv(d / 1.5) + 0.35); }
  // vertedouro: o canal fundo entre a soleira e a raia, com parede dos dois lados
  { const V = P.VERTE, fz = Math.max(V.z0 - z, z - V.z1, 0), dentro = x > V.x0 - 0.5 && x < V.x1 + 8; if (dentro && fz < 2.4) h = mix(Math.min(h, P.NIVEL_RAIA - 1.1), h, sv(fz / 2.4)); }
  // emenda: na Rua Miguel Domingues e, até ATE_V, no bairro do outro lado das avenidas vale o que já existe
  let k = sv((x - P.costura(z)) / 22); if (x < P.ATE_V + 26) k = Math.min(k, Math.max(sv((x - P.ATE_V) / 26), Math.min(sv((P.beiraSul(x) - z) / 2.5), sv((z - P.beiraNorte(x)) / 2.5)))); return k >= 1 ? h : mix(velho(x, z), h, k);
}
if (process.argv[1]?.endsWith('relevo-dos-pedalinhos.mjs')) {
  const sai = new Int16Array(FINA.nx * FINA.nz + LARGA.nx * LARGA.nz); let i = 0; for (const G of [FINA, LARGA]) for (let b = 0; b < G.nz; b++) for (let a = 0; a < G.nx; a++) sai[i++] = Math.round(chao(G.x0 + a * G.p, G.z0 + b * G.p) * 100);
  writeFileSync(new URL('../../public/ecologico/pedalinhos.bin', import.meta.url), Buffer.from(sai.buffer)); console.log(sai.length * 2, 'bytes', JSON.stringify(NIVEIS));
}
