// O teatro do CIAEI por dentro: só dados e contas (quem desenha é ciaei-dentro.js; o programa da noite é ciaei-programa.js).
// Planta própria, em metros: origem no meio da boca de cena, x = para o lado da Secretaria, z = do palco para a plateia, y = 0 no piso do saguão.
// MEDIDO: contorno da plateia, saguão em curva e torre do palco (os mesmos de ciaei-lugares.js). PELAS FOTOS do dono: três blocos de poltronas vermelhas com duas escadas, balcão em curva, boca vermelha, passarelas de luz, concha branca.
// APROXIMADO: número de fileiras, alturas do balcão e das passarelas, caminho entre o saguão e a sala.
import { PONTA_S, PORTA, VIDRO_S } from './ciaei-lugares.js';

const O = [1200.1, -135.4], U = (() => { const a = [1187.6, -142.1], b = [1213.7, -134.9], l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; })();
/** do parque para dentro da planta do teatro, sem espelhar */
export const daSala = (x, z) => { const a = x - O[0], b = z - O[1]; return [a * U[0] + b * U[1], -a * U[1] + b * U[0]]; };

// ─── sala: fileiras em arco em volta de um ponto atrás do palco ───
export const CENTRO = -14, FILAS = 15, R0 = 18.7, PASSO = 0.9, FUNDO = 33.1, FRENTE_Y = -2.94, SOBE = 0.196, PALCO_Y = -1.95, TETO_Y = 8.6, ESCADA = 0.27, MEIA_ESCADA = 0.62, POLTRONA = 0.56;
export const polar = (x, z) => [Math.hypot(x, z - CENTRO), Math.atan2(x, z - CENTRO)], dePolar = (r, a) => [Math.sin(a) * r, CENTRO + Math.cos(a) * r];
/** meia largura da sala: abre do palco para o fundo */
export const parede = (z) => 12.6 + 0.5 * z;
/** ângulo em que um arco de raio r encosta na parede lateral (menos `folga`) */
export const ate = (r, folga = 0) => { let a = 0, b = 1.2; for (let i = 0; i < 30; i++) { const m = (a + b) / 2, [x, z] = dePolar(r, m); if (x < parede(z) - folga) a = m; else b = m; } return a; };
export const raio = (i) => R0 + PASSO * i, nivelDaFila = (i) => FRENTE_Y + SOBE * i;
/** frente do palco, que avança em curva sobre a plateia */
export const BOCA = { meia: 8.6, alto: 5.2 }, AVANCO = 2.8, MEIO_PALCO = 10.4, frenteDoPalco = (x) => Math.max(0, AVANCO * (1 - (x / MEIO_PALCO) ** 2));

/** poltronas: { x, z, y, a (ângulo no arco), fila, bloco (0 oeste, 1 meio, 2 leste, 3 a 5 balcão), ponta } */
export const POLTRONAS = [];
const enche = (r, y, fila, lim, soma) => { const d = MEIA_ESCADA / r, L = [[-lim, -ESCADA - d, 0], [-ESCADA + d, ESCADA - d, 1], [ESCADA + d, lim, 2]]; for (const [a0, a1, bloco] of L) { const n = Math.floor((a1 - a0) * r / POLTRONA), sobra = (a1 - a0) - n * POLTRONA / r, ini = bloco === 0 ? a0 + sobra : bloco === 2 ? a0 : a0 + sobra / 2; for (let k = 0; k < n; k++) { const a = ini + (k + 0.5) * POLTRONA / r, [x, z] = dePolar(r, a); POLTRONAS.push({ x, z, y, a, fila, bloco: bloco + soma, ponta: k === n - 1, lugar: k }); } } };
for (let i = 0; i < FILAS; i++) enche(raio(i), nivelDaFila(i), i, ate(raio(i), 1.4 + Math.max(0, 2 - i) * 0.75), 0); // as primeiras param antes, para a passagem da frente encontrar a rampa
// ─── balcão: quatro fileiras em cima das últimas da plateia ───
export const BALCAO = { r0: 28.2, baixo: 2.7, piso: 3.1, mureta: 4.25, filas: 4, passo: 0.92, sobe: 0.42 };
export const raioB = (i) => BALCAO.r0 + 1.45 + BALCAO.passo * i, nivelB = (i) => BALCAO.piso + BALCAO.sobe * i;
for (let i = 0; i < BALCAO.filas; i++) enche(raioB(i), nivelB(i), i, ate(raioB(i), 0.5), 3);
/** da poltrona se olha para o ponto em volta do qual as fileiras dão a volta; ângulo no costume do jogo (0 = para o palco) */
export const olhar = (p) => -p.a;

// ─── saguão ───
export const MURO_S = 20.6, VIDRO = VIDRO_S.map((p) => daSala(...p)), PONTA = PONTA_S.map((p) => daSala(...p)), ENTRADA = { a: daSala(...PORTA.a), b: daSala(...PORTA.b) };
export const SAGUAO = [...VIDRO, [22.5, MURO_S], [-15.8, MURO_S]], TETO_S = 5.5;
/** caixa laranja da escada do mezanino, na ponta do oeste */
export const LARANJA = [-15.6, -11.6, 21, 26.4];
export const MEZANINO = { y: 2.95, larg: 2 };
/** portas da sala: duas, na direção das escadas da plateia; entre elas e o saguão há um corredor escuro */
export const PORTA_X = 8.85, MEIA_PORTA = 0.95, CORREDOR = [17.3, 20.9];
export const COLUNAS = [-6.5, 1.2, 15].map((x) => [x, 25.4]);
/** onde a pessoa aparece ao entrar: do lado de dentro da porta de vidro */
export const CHEGADA = (() => { const { a, b } = ENTRADA, m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = [(b[1] - a[1]) / l, -(b[0] - a[0]) / l], s = n[0] < 0 ? 1 : -1; return { x: m[0] + n[0] * s * 1.7, z: m[1] + n[1] * s * 1.7, m, n: [n[0] * s, n[1] * s], giro: -Math.PI / 2 }; })();

const dentroDe = (P, x, z) => { let d = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const [a, b] = P[i], [c, e] = P[j]; if (b > z !== e > z && x < (c - a) * (z - b) / (e - b) + a) d = !d; } return d; };
const beirada = (P, x, z) => { let m = 1e9; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const [ax, az] = P[j], [bx, bz] = P[i], u = bx - ax, v = bz - az, t = Math.max(0, Math.min(1, ((x - ax) * u + (z - az) * v) / (u * u + v * v || 1))); m = Math.min(m, Math.hypot(ax + u * t - x, az + v * t - z)); } return m; };
/** em que parte se está: 'saguao', 'corredor', 'sala' ou null */
export function parte(x, z) { if (z > MURO_S + 0.15) return dentroDe(SAGUAO, x, z) ? 'saguao' : null; if (Math.abs(Math.abs(x) - PORTA_X) < MEIA_PORTA && z > CORREDOR[0]) return 'corredor'; const [r] = polar(x, z); return z > -0.1 && r < FUNDO && Math.abs(x) < parede(z) ? 'sala' : null; }
/** por onde se anda a pé */
export function pode(x, z) {
  const ax = Math.abs(x); if (Math.abs(ax - PORTA_X) < 0.72 && z > CORREDOR[0] && z < CORREDOR[1] + 0.2) return true; // as duas portas, da sala ao saguão
  if (z > MURO_S + 0.3) { if (!dentroDe(SAGUAO, x, z) || beirada(SAGUAO, x, z) < 0.35) return false; const [a, b, c, d] = LARANJA; if (x > a - 0.3 && x < b + 0.3 && z > c - 0.5 && z < d + 0.3) return false; return !COLUNAS.some(([u, v]) => Math.hypot(u - x, v - z) < 0.5); }
  if (z < -0.1) return false;
  const [r, a] = polar(x, z), w = parede(z); if (ax > w - 0.3) return false;
  if (r > raio(FILAS - 1) + 0.62 && r < FUNDO - 0.32) return true; // passagem de trás
  if (r > FUNDO - 0.32) return false; if (ax > w - 1.15 - Math.max(0, 2 - (r - R0) / PASSO) * 0.75 && z > 0.35) return true; // rampa junto da parede
  if (Math.abs(Math.abs(a) - ESCADA) * r < 0.48 && r > R0 - 1) return true; // escadas
  return r < R0 - 0.68 && z > Math.max(0, frenteDoPalco(x)) + 0.35; // frente do palco
}
/** altura do piso */
export function chao(x, z) { if (z > CORREDOR[0] && parte(x, z) !== 'sala') return 0; const [r] = polar(x, z); return Math.max(FRENTE_Y, Math.min(0, FRENTE_Y + SOBE * (r - R0 + 0.5) / PASSO)); }
/** teto em cima de um ponto, para a lente */
export function forro(x, z) { const q = parte(x, z); if (q === 'saguao') return TETO_S; if (q === 'corredor') return 2.3; const [r] = polar(x, z); return r > BALCAO.r0 - 0.15 ? BALCAO.baixo : TETO_Y; }
/** poltrona livre mais perto de quem está de pé (as primeiras da fileira, a partir da escada ou da rampa) */
export function poltronaPerto(x, z, ocupada = () => false, longe = 3.2) { if (parte(x, z) !== 'sala') return -1; let m = longe, q = -1; POLTRONAS.forEach((p, i) => { if (p.bloco > 2) return; const d = Math.hypot(p.x - x, p.z - z); if (d < m && !ocupada(i)) { m = d; q = i; } }); return q; }
/** poltrona vizinha para trocar de lugar: lado (−1 oeste, +1 leste) e fileira (+1 para a frente, −1 para trás) */
export function vizinha(i, lado, frente, ocupada = () => false) { const p = POLTRONAS[i], b = p.bloco > 2; let m = 1e9, q = -1; POLTRONAS.forEach((o, k) => { if (k === i || ocupada(k) || (o.bloco > 2) !== b) return; const df = p.fila - o.fila, dl = (o.a - p.a) * 24; if (lado ? df !== 0 || dl * lado <= 0 : df * frente <= 0) return; const d = Math.abs(df) * 2 + Math.abs(dl); if (d < m) { m = d; q = k; } }); return q; }
/** por onde se sai de uma poltrona: a escada mais perto, na mesma fileira */
export function saidaDa(i) { const p = POLTRONAS[i], r = p.bloco > 2 ? raio(FILAS - 1) + 1.1 : raio(p.fila) - 0.1, a = (p.a < 0 ? -1 : 1) * ESCADA; const [x, z] = dePolar(r, a); return { x, z }; }
