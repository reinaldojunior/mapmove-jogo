// Alturas do Parque Ecológico. Nenhuma é digitada à mão: vêm de alturasSatelite.js, gerado por scripts/ecologico/relevo-do-parque.py com o mesmo processo das provas
// (o trajeto só diz onde; quem dá a altura é o satélite). Zero = piso da pista. Só importa os dados, para não haver volta entre os arquivos.
import { AGUA_SAT, ALCA1, ALCA2, CICLOVIA, MAO1, MAO2, OESTE, NORTE, TRILHA, LONGE, PLANO_BMX, PLANO_CAMPO } from './alturasSatelite.js';
const li = (t) => Math.max(0, Math.min(1, t)), sv = (t) => { t = li(t); return t * t * (3 - 2 * t); };
const liga = (P, x) => { if (x <= P[0][0]) return P[0][1]; for (let i = 1; i < P.length; i++) if (x <= P[i][0]) return P[i - 1][1] + (P[i][1] - P[i - 1][1]) * (x - P[i - 1][0]) / (P[i][0] - P[i - 1][0]); return P[P.length - 1][1]; };
export const NIVEL_LAGO = AGUA_SAT, ALTO_DESENHO = 2.5, ESQUINA = liga(CICLOVIA, -46);
// Av. Barnabé do lado da pista: quanto muda em relação aos 2,5 m do desenho plano; a esquina é um plano só
export const naAvenida = (x) => liga(CICLOVIA, Math.max(-46, x)) - ALTO_DESENHO;
// atravessando a avenida: `d` = metros depois da borda da ciclovia
export const atravessa = (x, d) => { const k = sv((x + 46) / 20); if (!k || d <= 5.8) return 0; const c = liga(CICLOVIA, x); return k * liga([[5.8, 0], [16.2, liga(MAO1, x) - c], [32.2, liga(MAO2, x) - c]], d); };
// rua do oeste, da margem de lá até a esquina, onde encontra a avenida
export const naRuaOeste = (z) => liga(OESTE, z);
// avenida da margem de lá (o desenho dela está a 0,08 m) e trilha, que nasce na calçada do estacionamento
export const altoNorte = (x) => liga(NORTE, x) - 0.08, altoTrilha = (x) => liga(TRILHA, x) * sv((x + 52) / 24);
// as duas ruas da alça, da avenida de lá até a avenida da pista: altura em função de z
export const altoAlca = (z) => liga(ALCA1, z), altoAlca2 = (z) => liga(ALCA2, z);
// morros da cidade em volta, para o fundo do cenário
export const altoLonge = (x, z) => { const { x0, z0, px, pz, nx, nz, h } = LONGE, u = Math.max(0, Math.min(nx - 1.001, (x - x0) / px)), v = Math.max(0, Math.min(nz - 1.001, (z - z0) / pz)), i = u | 0, j = v | 0, a = u - i, b = v - j, k = j * nx + i; return (h[k] * (1 - a) + h[k + 1] * a) * (1 - b) + (h[k + nx] * (1 - a) + h[k + nx + 1] * a) * b; };
// pista de bicicross e campo: cada um num plano só, inclinado como o satélite mostra
const plano = ([a, b, c]) => (x, z) => a + b * x + c * z;
export const planoBmx = plano(PLANO_BMX), planoCampo = plano(PLANO_CAMPO);
// marca as peças novas de L (de n em diante) como um conjunto com o pé em (x, z): sobem juntas em assenta()
export const conjunto = (L, n, x, z) => { for (let i = n; i < L.length; i++) L[i].userData.base = [x, z]; };
