// Alturas das ruas do Parque Ecológico, sem importar nada (relevo.js, oeste.js e norte.js usam daqui).
// MEDIDO: relevo.bin da Meia de Indaiatuba, o mesmo arquivo que levanta as ruas nas provas (Copernicus GLO-30), lido no traçado de cada rua; zero = piso da pista = 580,0 m. Na frente da pista ele dá a ciclovia a 2,3 a 2,5 m, igual ao Street View.
// APROXIMADO: do lado de lá da avenida o satélite mistura prédio com rua: usei 60 % da subida. Na frente da quadra o satélite dá 3,7 m e o Street View de abril de 2025, 2,5 m: valeu a foto, e a esquina ficou em 3,9 m (satélite: 5,1). Erro típico de 1 a 2 m.
const li = (t) => Math.max(0, Math.min(1, t)), sv = (t) => { t = li(t); return t * t * (3 - 2 * t); };
const liga = (P, x) => { if (x <= P[0][0]) return P[0][1]; for (let i = 1; i < P.length; i++) if (x <= P[i][0]) return P[i - 1][1] + (P[i][1] - P[i - 1][1]) * (x - P[i - 1][0]) / (P[i][0] - P[i - 1][0]); return P[P.length - 1][1]; };
// Av. Barnabé do lado da pista: quanto muda em relação aos 2,5 m da frente da arquibancada
const AVENIDA = [[-46, 1.4], [-36, 0.9], [-26, 0.4], [-15, 0.15], [14, 0.08], [34, 0], [60, -0.1], [120, -0.35], [180, -0.5], [240, -0.6]], SOBE_LA = [[-44, 0], [-20, 0.9], [30, 1.8], [60, 2], [90, 1.8], [120, 1.3], [180, 0.95], [240, 0.9]];
export const naAvenida = (x) => liga(AVENIDA, x);
// atravessando a avenida: `d` = metros depois da borda da ciclovia; as duas pistas sobem de leve e o canteiro tem o degrau maior
export const atravessa = (x, d) => liga(SOBE_LA, x) * liga([[5.8, 0], [16.2, 0.25], [19.8, 0.65], [32.2, 1]], d);
// rua do oeste, da ponte até a esquina: altura do asfalto
export const RUA_OESTE = [[-78, 0.08], [-65, -0.5], [-50, -0.4], [-35, -0.1], [-20, 0.2], [-5, 0.6], [0, 0.8], [10, 1.5], [25, 2.4], [40, 3.3], [50, 3.9]];
export const naRuaOeste = (z) => liga(RUA_OESTE, z);
// avenida da margem de lá e trilha
const NORTE = [[-40, 0], [0, 0.1], [30, 1], [60, 2.6], [90, 3.9], [120, 4], [150, 3.6], [180, 2.6], [215, 1.6], [250, 1.2]];
export const altoNorte = (x) => liga(NORTE, x), altoTrilha = (x) => -1.4 * sv((x + 25) / 45);
// marca as peças novas de L (de n em diante) como um conjunto com o pé em (x, z): sobem juntas em assenta()
export const conjunto = (L, n, x, z) => { for (let i = n; i < L.length; i++) L[i].userData.base = [x, z]; };
