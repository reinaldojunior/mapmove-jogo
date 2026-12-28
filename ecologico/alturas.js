// Alturas do Parque Ecológico. Nenhuma é digitada à mão: vêm de alturasSatelite.js, gerado por scripts/ecologico/relevo-do-parque.py com o mesmo processo das provas
// (o trajeto só diz onde; quem dá a altura é o satélite). Zero = piso da pista. Só importa os dados, para não haver volta entre os arquivos.
import { AGUA_SAT, CICLOVIA, MAO1, MAO2, OESTE, NORTE, TRILHA } from './alturasSatelite.js';
const li = (t) => Math.max(0, Math.min(1, t)), sv = (t) => { t = li(t); return t * t * (3 - 2 * t); };
const liga = (P, x) => { if (x <= P[0][0]) return P[0][1]; for (let i = 1; i < P.length; i++) if (x <= P[i][0]) return P[i - 1][1] + (P[i][1] - P[i - 1][1]) * (x - P[i - 1][0]) / (P[i][0] - P[i - 1][0]); return P[P.length - 1][1]; };
export const NIVEL_LAGO = AGUA_SAT, ALTO_DESENHO = 2.5, ESQUINA = liga(CICLOVIA, -46);
// Av. Barnabé do lado da pista: quanto muda em relação aos 2,5 m do desenho plano; a esquina é um plano só
export const naAvenida = (x) => liga(CICLOVIA, Math.max(-46, x)) - ALTO_DESENHO;
// atravessando a avenida: `d` = metros depois da borda da ciclovia
export const atravessa = (x, d) => { const k = sv((x + 46) / 20); if (!k || d <= 5.8) return 0; const c = liga(CICLOVIA, x); return k * liga([[5.8, 0], [16.2, liga(MAO1, x) - c], [32.2, liga(MAO2, x) - c]], d); };
// rua do oeste, da margem de lá até a esquina, onde encontra a avenida
export const naRuaOeste = (z) => { const h = liga(OESTE, z); return h + (ESQUINA - h) * sv((z - 30) / 22); };
// avenida da margem de lá (o desenho dela está a 0,08 m) e trilha, que nasce na calçada do estacionamento
export const altoNorte = (x) => liga(NORTE, x) - 0.08, altoTrilha = (x) => liga(TRILHA, x) * sv((x + 52) / 24);
// marca as peças novas de L (de n em diante) como um conjunto com o pé em (x, z): sobem juntas em assenta()
export const conjunto = (L, n, x, z) => { for (let i = n; i < L.length; i++) L[i].userData.base = [x, z]; };
