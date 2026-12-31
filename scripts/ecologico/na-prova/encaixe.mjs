// Parque Ecológico dentro da Meia de Indaiatuba: o encaixe. A pista da 21K não muda; quem se mexe é o cenário, no máximo uns 8 m, para a avenida do
// parque cair embaixo da pista. Longe da pista o parque fica onde o satélite mostra. Tudo aqui é em metros no sistema do parque (x leste, z sul).
import { guiaNorte, guiaSul } from '../../../ecologico/norte.js';
import { curvaAv } from '../../../ecologico/entorno.js';
import { eixoOeste } from '../../../ecologico/oeste.js';

export const GIRO = 1.964, DE = 19420, C = Math.cos(GIRO), S = Math.sin(GIRO), LARGO = 7.6; // giro do parque no mapa da prova; metro em que o parque começa; meia largura da prova com as calçadas
export const lim = (v, a, b) => Math.max(a, Math.min(b, v)), sua = (v, a, b) => { const t = lim((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }, mist = (a, b, t) => a + (b - a) * t;
/** contas de ida e volta entre o parque e o jogo, com a mesma escala que o chão da prova usa */
export function contas(af) {
  const det = af.xx * af.zz - af.xz * af.zx;
  return { jogo: (x, z) => { const X = 2168.5 + C * x - S * z, Z = -2648.558 + S * x + C * z; return [af.ox + af.xx * X + af.xz * Z, af.oz + af.zx * X + af.zz * Z]; },
    parque: (gx, gz) => { const u = gx - af.ox, v = gz - af.oz, X = (af.zz * u - af.xz * v) / det - 2168.5, Z = (af.xx * v - af.zx * u) / det + 2648.558; return [C * X + S * Z, -S * X + C * Z]; } };
}
// por onde a prova passa DENTRO do parque: o meio da avenida do norte, a faixa da beira da ponte, a avenida das lojas e a rua que sobe para a Prefeitura.
// Nas esquinas, pontos lidos na vista de cima: [metro da prova, x, z]
const ESQUINAS = [[19925, -9, -90.6], [19940, -24, -87.6], [19950, -34.5, -84.4], [19958, -43, -79], [19965, -49.4, -70.5], [19972, -55, -62.5], [19980, -57.8, -55.5], [19990, -58.4, -46.5], [20000, -58.6, -38], [20010, -58.9, -28],
  [20075, -62.3, 36.5], [20085, -59.8, 46.5], [20093, -55, 54.4], [20101, -48.5, 60.4], [20112, -38, 64.4], [20125, -25, 66.5], [20150, 0, 70.8], [20175, 24.4, 73],
  [20640, 482, 157], [20650, 492, 157.4], [20657, 499, 155.4], [20663, 505, 150.4], [20669, 509.4, 144.6], [20675, 512.4, 138], [20685, 516, 128], [20700, 520, 114.6], [20712, 527.4, 105], [20725, 537.5, 97], [20740, 549, 90], [20755, 560, 82], [20785, 577, 60]];
/** eixo: para cada ~5 m da prova, [s, x e z da pista, x e z do lugar do parque que tem de cair embaixo dela, altura da pista] */
export function eixo(pista, { parque }) {
  const L = pista.filter(([s]) => s >= 19300 && s % 5 < 0.01).map(([s, gx, gz, y]) => { const [x, z] = parque(gx, gz); let a;
    const i = ESQUINAS.findIndex((q) => q[0] > s); if (i > 0 && !(s > 20010 && s < 20075) && !(s > 20175 && s < 20640)) { const p = ESQUINAS[i - 1], q = ESQUINAS[i], t = (s - p[0]) / (q[0] - p[0]); a = [mist(p[1], q[1], t), mist(p[2], q[2], t)]; }
    else if (i < 0) a = ESQUINAS.at(-1).slice(1); else if (s < 19925) a = [x, x > 120 ? (guiaNorte(x) + guiaSul(x)) / 2 : mist(guiaNorte(x) + 6.6, (guiaNorte(x) + guiaSul(x)) / 2, sua(x, 60, 120))]; else if (s < 20080) a = [eixoOeste(z), z]; else a = [x, curvaAv(x) + 11.5];
    return [s, x, z, a[0], a[1], y]; });
  // o deslocamento, alisado ao longo da prova (15 m)
  const d = L.map((q) => [q[1] - q[3], q[2] - q[4]]), W = [-4, -3, -2, -1, 0, 1, 2, 3, 4].map((k) => [k, Math.exp(-k * k / 6)]);
  return L.map((q, i) => { let a = 0, b = 0, w = 0; for (const [k, p] of W) { const e = d[lim(i + k, 0, L.length - 1)]; a += e[0] * p; b += e[1] * p; w += p; } return { s: q[0], x: q[1], z: q[2], dx: a / w, dz: b / w, ax: q[1] - a / w, az: q[2] - b / w, y: q[5] }; });
}
