// Velódromo, arquibancada, túnel, Secretaria de Esportes e o lado da avenida: só dados e contas. Quem desenha é velodromo.js e beira-avenida.js.
// MEDIDO: foto de cima tirada de drone (dono, 19 fotos) e as telas de satélite das 14 fotos da avenida (abril de 2025), encaixadas na planta com erro de 1 a 2 m. A volta dá uns 246 m na linha de dentro.
// DEDUZIDO: inclinação das curvas (uns 37°, pela largura que a pista perde vista de cima: 7,1 m na reta e 5,8 m na curva) e as alturas do túnel e do barranco (pela foto da avenida).
// APROXIMADO: inclinação das retas (12°), a passagem de uma para a outra, número de degraus e altura dos telhados.
// Medidas na planta própria: u = ao longo (leste, para a avenida, é +), v = para o lado (sul, para a arquibancada, é +), em metros a partir do meio da pista; alturas a partir do piso verde de cima.
const li = (t) => Math.max(0, Math.min(1, t)), sv = (t) => { t = li(t); return t * t * (3 - 2 * t); }, mix = (a, b, t) => a + (b - a) * t;
export const VELO = { x: 1044.8, z: -139.6, a: -0.352, reta: 30, raio: 19.9, faixa: 7.25, nivel: -2.7, azul: 0.9, verde: 4.7, grama: 9, fundo: -2, muro: 0.9, fora: 0.25 };
const C = Math.cos(VELO.a), S = Math.sin(VELO.a);
export const noVelo = (x, z) => { const dx = x - VELO.x, dz = z - VELO.z; return [dx * C + dz * S, -dx * S + dz * C]; };
export const doVelo = (u, v) => [VELO.x + u * C - v * S, VELO.z + u * S + v * C];

// ─── a pista ───
/** [metros para fora da linha de dentro, metros andados desde o meio da reta] */
export const naVolta = (u, v) => { const k = Math.max(0, Math.abs(u) - VELO.reta), r = Math.hypot(k, v); return [r - VELO.raio, k > 0 ? VELO.reta + Math.atan2(k, Math.abs(v)) * 23 : Math.abs(u)]; };
/** inclinação em cada ponto da volta, em radianos */
export const banca = (s) => (12 + 25 * sv((s - 10) / 38)) * Math.PI / 180;
export const largura = (s) => VELO.faixa * Math.cos(banca(s)), topo = (s) => VELO.faixa * Math.sin(banca(s));

// ─── a bacia do meio: gramado que desce até o piso verde de baixo e as duas rampas em diagonal (uma é o espelho da outra) ───
const reta = (P, u) => { if (u <= P[0][0]) return P[0][1]; for (let i = 1; i < P.length; i++) if (u <= P[i][0]) return mix(P[i - 1][1], P[i][1], (u - P[i - 1][0]) / (P[i][0] - P[i - 1][0])); return P[P.length - 1][1]; };
export const RAMPA = { cima: [[-6, -15.2], [3.2, -15.2], [4.2, -14.3], [17, -11]], baixo: [[-6, -15.2], [-3.2, -13.6], [0, -11.6], [16, -7.9]], ponta: [[-9, -10.9], [-6.3, -9.6], [-3, -7.8], [16, -7.85]] };
const desce = (u, v) => VELO.fundo * li((((u - 0.5) * 16.5 + (v + 14.3) * 4.8) / 295.3 - 0.13) / 0.87); // 295,3 = 17,18²: metros ao longo da rampa
/** altura e tipo do chão de dentro da linha azul */
export function bacia(u, v) {
  const [d] = naVolta(u, v); if (d >= -VELO.verde) return [0, 'verde']; const a = v > 0 ? -u : u, b = -Math.abs(v), F = VELO.fundo;
  if (a >= -9 && a <= 17) { const r1 = reta(RAMPA.cima, a), r2 = a < -6 ? -15.2 : reta(RAMPA.baixo, a), r3 = reta(RAMPA.ponta, a);
    if (a >= -6 && b >= r1 && b <= r2) return [desce(a, b), 'rampa']; if (a > 3.2 && b < r1) { const t = li((b + 15.2) / (r1 + 15.2)); return [desce(a, r1) * t, 'grama']; }
    if (a <= 16 && b > r2 && b < r3) return [mix(a < -6 ? 0 : desce(a, r2), F, li((b - r2) / (r3 - r2))), 'grama']; return [F, 'piso']; }
  return d > -VELO.grama ? [F * li((-VELO.verde - d) / (VELO.grama - VELO.verde)), 'grama'] : [F, 'piso'];
}

// ─── o túnel: rampa aberta no meio, passagem por baixo da curva leste e a saída de carros até a avenida ───
export const TUNEL = { v: -0.7, m: 2.3, u0: 24.5, u1: 43.6, u2: 68, u3: 96, piso: -3.3, teto: -0.85 };
/** beira norte da saída: acompanha o muro e abre depois dele, para a manobra */
export const beiraN = (u) => (u < 82 ? TUNEL.v - TUNEL.m : mix(TUNEL.v - TUNEL.m, -6.5, sv((u - 82) / 13)));
export const NIVEL_PORTAO = -1.45; // calçada da avenida no portão: 1,45 m abaixo do piso verde (satélite)
export function pisoTunel(u) { const T = TUNEL; return u < T.u1 ? mix(VELO.fundo, T.piso, li((u - T.u0) / (T.u1 - T.u0 - 1))) : u < T.u2 + 1 ? T.piso : mix(T.piso, NIVEL_PORTAO, li((u - T.u2 - 1) / (T.u3 - T.u2 - 3))); }
/** dentro da vala (rampa, passagem ou saída)? */
export const naVala = (u, v) => u > TUNEL.u0 && u < TUNEL.u3 && v < TUNEL.v + TUNEL.m && v > beiraN(u);

// ─── por fora: caminho e barranco ───
/** laje de concreto que desce da beirada da curva até a boca do túnel */
export const LAJE = { v0: -7.6, v1: 5.8, u0: 55.2, u1: 67.6, y1: 0.55 };
/** altura do chão encostado na beirada, do lado de fora */
export const altoFora = (s) => topo(s) + VELO.fora;
export const naLaje = (u, v) => u > 49 && u < LAJE.u1 && v > LAJE.v0 && v < LAJE.v1 && naVolta(u, v)[0] > largura(naVolta(u, v)[1]) + 0.3;
export const altoLaje = (u) => mix(altoFora(66), LAJE.y1, li((u - 56) / (LAJE.u1 - 56)));
/** altura do que há dentro do velódromo e na laje, a partir do piso verde; null = fora. `embaixo` = quem pergunta está na vala */
export function altoVelo(x, z, embaixo = false) {
  const [u, v] = noVelo(x, z); if (u < -60 || u > TUNEL.u3 || Math.abs(v) > 30) return null;
  if (naVala(u, v) && (embaixo || u < TUNEL.u1 || u > TUNEL.u2)) return pisoTunel(u);
  const [d, s] = naVolta(u, v), L = largura(s); if (d <= L + 0.02) return d >= 0 ? d * Math.tan(banca(s)) : bacia(u, v)[0]; if (d < L + 0.32) return topo(s) + (noPortao(u, v) ? 0.12 : VELO.fora); return naLaje(u, v) ? altoLaje(u) : null;
}
/** quem está na vala: dentro dela e abaixo do piso verde (altura do pé no quadro do parque) */
export const naValaAgora = (x, y, z) => { if (y > VELO.nivel - 1.5 || Math.abs(x - 1100) > 50) return false; const [u, v] = noVelo(x, z); return naVala(u, v); };

// ─── beirada: mureta azul e grade vermelha; o portãozinho fica na frente do meio da arquibancada ───
export const PORTAO = { u: 0.6, m: 1.3 }, noPortao = (u, v) => v > 0 && Math.abs(u - PORTAO.u) < PORTAO.m;
/** a volta inteira em pontos: [centro da curva, direção u, direção v, metros desde o meio da reta] */
export const volta = (n, m = 14) => { const R = VELO.reta, L = [], p = (c, a, b) => { const [, s] = naVolta(c + a * 24, b * 24); L.push([c, a, b, s]); }; for (let i = 0; i < m; i++) p(-R + i / m * 2 * R, 0, -1); for (let i = 0; i < n; i++) { const a = -Math.PI / 2 + i / n * Math.PI; p(R, Math.cos(a), Math.sin(a)); } for (let i = 0; i < m; i++) p(R - i / m * 2 * R, 0, 1); for (let i = 0; i < n; i++) { const a = Math.PI / 2 + i / n * Math.PI; p(-R, Math.cos(a), Math.sin(a)); } L.push(L[0]); return L; };
export const naBeira = ([c, a, b, s], d = 0) => { const r = VELO.raio + largura(s) + d; return [c + a * r, b * r]; };

// ─── arquibancada (planta: satélite; degraus e alturas: fotos de frente) ───
export const ARQ = { u0: -24.5, u1: 26.5, v0: 30.6, degraus: 8, passo: 1.1, alto: 0.42, frente: 1.75, fundo: 43.2 };
ARQ.topo = ARQ.frente + ARQ.degraus * ARQ.alto; ARQ.vt = ARQ.v0 + ARQ.degraus * ARQ.passo;
export const TORRES = [{ u: -29.3, v: 39.2, w: 9.4, d: 8.4 }, { u: 30.9, v: 38, w: 8.8, d: 8.4 }], CABINE = { u0: -4.6, u1: 7.4, v0: ARQ.vt + 0.5, v1: 45 };
export const ESCADAS_A = [[-24.5, -23], [0, 1.6], [25, 26.5]]; // escadas vermelhas: duas nas pontas e uma no meio
export const MARQUISE = { u: 1.6, v: 43.2, r: 15.6, d: 10.8 }; // laje em meia-lua sobre a entrada, com a beira azul
export function altoArq(x, z) { const [u, v] = noVelo(x, z), A = ARQ; if (u < A.u0 || u > A.u1 || v < 29.5 || v > A.fundo + 0.6) return null; if (v < A.v0) return A.frente; if (v >= A.vt) return A.topo; const k = (v - A.v0) / A.passo, esc = ESCADAS_A.some(([a, b]) => u >= a && u <= b); return A.frente + A.alto * (esc ? Math.ceil(k * 2) / 2 : Math.min(A.degraus, Math.floor(k) + 1)); }

// ─── Secretaria de Esportes: dois andares, em arco, com a frente para a avenida ───
export const SEC = { frente: [[69.3, 44], [75.5, 38.6], [81.5, 31], [86, 22.6], [89.4, 14], [90.8, 9.6]], meio: [[62.6, 38.6], [68.6, 33], [74, 25.6], [78.4, 17.6], [82.4, 8.4]], costas: [[58.6, 36.6], [62.8, 30.4], [68.6, 22.6], [74.4, 14.4], [81, 5]], y: 1.2, h: 8.3 };
export const NIVEL_SEC = VELO.nivel + SEC.y;
export const TERRACO = [[79.5, 4.4], [90.6, 9.2], [94.6, 6.8], [95.2, 2.2], [78, 2.2]]; // pátio com rampa curva na porta do norte
export const CAIXA_DAGUA = { u: 72.4, v: 56.4, r: 1.45, h: 13.5 }, GUARITA = { u: 65.6, v: 78, w: 6.4, d: 4.2, a: 0.32 };
/** estacionamento de concreto bege, calçada escura da entrada e a mureta do sul */
export const PATIO_E = [[80.6, 58], [74.4, 73.8], [60, 73], [40, 71.4], [0, 69.4], [-45, 66.4], [-51, 63.4], [-51, 46], [-34.5, 44], [-34.5, 43.6], [-24.5, 43.8], [36, 43.4], [44, 44], [46, 47], [45, 55], [54, 56.6], [62, 57.4]], ENTRADA_E = [[-22.8, 43.9], [-22.8, 54.4], [5, 57.3], [26, 59], [31, 52], [34, 44]];
export const MURETA_E = [[61, 73.9], [60, 73.8], [40, 72.2], [0, 70.2], [-45, 67.2]];
export const vagasE = (() => { const riscos = [], carros = []; for (let i = 0; i <= 44; i++) { const u = -44 + i * 2.6, v = 66.9 + (u + 45) * 0.058; riscos.push([[u, v - 5.2], [u + 0.1, v - 0.4]]); const k = Math.sin((i + 3) * 91.7) * 43758.5453, r = k - Math.floor(k); if (i < 44 && r < 0.5 && !(i > 31 && r < 0.15)) carros.push([u + 1.35, v - 2.9, Math.floor(r * 60) % 6, r > 0.25 ? 0 : Math.PI]); } return { riscos, carros }; })();
/** carro antigo com a bicicleta atrás: vaga 21, livre, em frente à entrada; nariz para a mureta, para a bicicleta ficar virada para quem chega */
export const CARRO_ANTIGO = { vaga: 21, u: 11.95, v: 67.56 };
/** escada e corredor alto entre a arquibancada e a Secretaria */
export const CORREDOR = { u0: 35.3, u1: 60, v0: 39.2, v1: 42.4 }, ESCADA_E = { u0: 47.6, u1: 57.4, v0: 36.3, v1: 39.2 };
/** altura do corredor e da escada: null = fora */
export function altoCorredor(u, v) { const K = CORREDOR, E = ESCADA_E, y = ARQ.topo; if (u > K.u0 && u < K.u1 && v >= K.v0 && v < K.v1) return y; if (u > E.u0 && u < E.u1 && v > E.v0 && v < K.v0) return u < E.u0 + 1.6 ? y : y - 0.19 * Math.min(18, Math.floor((u - E.u0 - 1.6) / 0.44) + 1); return null; }
/** painel branco deitado no barranco do norte, para quem olha da lagoa */
export const PAINEL_V = { u0: -5.7, u1: 3.3, v0: -35.2, v1: -30 };

// ─── cercas ─── (a branca, da divisa com a calçada, acompanha a avenida: CERCA_AV em quarteirao-lugares.js)
/** arame farpado em mourões de concreto, ao lado da trilha de terra */
export const CERCA_A = [[97, -6.8], [90, -14.6], [82, -23], [73, -29.4], [62, -36], [52, -41.4], [42, -45], [30, -47], [16, -48], [0, -48.4]];
/** árvores em volta, vistas no satélite: [u, v, raio, altura] */
export const ARVORES_V = [[-34, -27, 4.6, 8.4], [-41, -30, 5, 9], [-48, -26, 4.6, 8.6], [-38, -37, 4.6, 8.2], [-46, -37, 4.6, 8.6], [-55, -30, 4.4, 8.2], [-60, -22, 4.2, 7.8], [-63, -13, 3.6, 7], [-62, -4, 3.4, 6.8], [-64, 6, 3.2, 6.4], [39, -38, 5.8, 9.6], [48, -37, 5.6, 9.4], [44, -29.5, 5.4, 9], [52, -33, 4, 7.6], [32, -62, 3.4, 6.2], [46, -58, 2.5, 5.2], [53, -57, 2.9, 5.6], [61, -53, 4, 6.6], [77, -46, 5.4, 8.4], [92, -36, 5.8, 9], [103, -30.6, 2.6, 5.2], [110, -29, 2.6, 5.4], [72, 5.4, 2.2, 4.6], [69, 8.8, 2.2, 4.4], [66, 14, 2.7, 5], [62.6, 18.4, 2.4, 4.8], [59, 24.5, 2.7, 5.2], [55.6, 30, 2.6, 5], [39.4, 35, 3, 5.4], [68, 50, 4.8, 9.4], [77, 51.4, 4.4, 9], [71.4, 45.6, 3.4, 7.4], [49, 50, 5, 9], [30.4, 53, 3.4, 6.6], [-47, 41, 3.6, 6.8], [-55, 38, 4, 7.4], [-40, 74, 3.8, 7.4], [-32, 76, 4.2, 8], [-22, 72.4, 3.8, 7.6], [-16.6, 78, 4, 7.6], [33, 78, 4.8, 8.6], [40, 77.6, 2.8, 6]];
/** onde não se passa a pé: Secretaria, torres, cabine, as beiras da arquibancada e os muros da saída do túnel; a beirada da pista e a rampa aberta são de `barraVelo` */
export const PAREDES_V = (() => { const anel = (P) => P.map((p, i) => [p, P[(i + 1) % P.length]]), q = (u0, u1, v0, v1) => anel([[u0, v0], [u1, v0], [u1, v1], [u0, v1]]), T = TUNEL; return [...anel([...SEC.frente, ...[...SEC.costas].reverse()]), ...TORRES.flatMap(({ u, v, w, d }) => q(u - w / 2, u + w / 2, v - d / 2, v + d / 2)), ...q(CABINE.u0, CABINE.u1, CABINE.v0, CABINE.v1), [[ARQ.u0, 29.6], [ARQ.u0, 39.4]], [[ARQ.u1, 29.6], [ARQ.u1, 39.4]], [[ARQ.u0, 29.6], [PORTAO.u - PORTAO.m, 29.6]], [[PORTAO.u + PORTAO.m, 29.6], [ARQ.u1, 29.6]], [[CORREDOR.u0, CORREDOR.v0], [ESCADA_E.u0, CORREDOR.v0]], [[CORREDOR.u0 + 4.6, CORREDOR.v1], [CORREDOR.u1, CORREDOR.v1]], ...q(GUARITA.u - 3.6, GUARITA.u + 3.6, GUARITA.v - 2.4, GUARITA.v + 2.4), [[T.u2, T.v + T.m], [T.u3, T.v + T.m]], ...[69, 76, 82, 86, 90, 94].slice(1).map((u, i) => [[[69, 76, 82, 86, 90, 94][i], beiraN([69, 76, 82, 86, 90, 94][i])], [u, beiraN(u)]])]; })();
const cruzam = (a, b, c, d, e, f, g, h) => { const o = (p, q, r, s, t, w) => (r - p) * (w - q) - (s - q) * (t - p); return o(a, b, c, d, e, f) * o(a, b, c, d, g, h) < 0 && o(e, f, g, h, a, b) * o(e, f, g, h, c, d) < 0; };
/** o passo de (x0, z0) até (x, z) atravessa a mureta da pista, a grade da rampa ou, para quem está no túnel, a parede dele? */
export function barraVelo(x0, z0, x, z, y) {
  if (Math.abs(x - 1064) > 82 || Math.abs(z - VELO.z) > 60) return false; const [u0, v0] = noVelo(x0, z0), [u1, v1] = noVelo(x, z), T = TUNEL; if (naValaAgora(x0, y, z0)) return !naVala(u1, v1) && u1 > T.u0 + 1.5 && u1 < T.u3 - 0.3;
  const fora = (u, v) => { const [d, s] = naVolta(u, v); return d - largura(s) - 0.05; }; if (fora(u0, v0) * fora(u1, v1) < 0 && !(noPortao(u0, v0) && noPortao(u1, v1))) return true;
  for (const s of [-1, 1]) if (cruzam(u0, v0, u1, v1, T.u0 + 2, T.v + s * T.m, T.u1 + 0.2, T.v + s * T.m)) return true; return cruzam(u0, v0, u1, v1, T.u1 + 0.1, T.v - T.m, T.u1 + 0.1, T.v + T.m) || cruzam(u0, v0, u1, v1, T.u2 - 0.2, T.v - T.m - 0.6, T.u2 - 0.2, T.v + T.m + 0.6);
}
/** lente de quem está no túnel: fica entre as paredes e debaixo do teto. Mexe em `des` e diz se cuidou dela */
export function lenteVelo(des, pe) {
  if (!naValaAgora(pe.x, pe.y, pe.z)) return false; const [u0] = noVelo(pe.x, pe.z), [u, v] = noVelo(des.x, des.z), T = TUNEL, coberto = (a) => a > T.u1 - 1.5 && a < T.u2 + 2; if (!coberto(u0) && !coberto(u) && !((u0 < T.u1) !== (u < T.u1))) return false;
  const w = Math.max(T.v - T.m + 0.35, Math.min(T.v + T.m - 0.35, v)), a = Math.max(T.u0 + 1, u), [x, z] = doVelo(a, w), piso = VELO.nivel + pisoTunel(a), teto = VELO.nivel + T.teto - 0.3; des.x = x; des.z = z; des.y = Math.max(piso + 0.5, Math.min(teto, des.y)); return true;
}
/** metros do meio do quadrinho até onde o velódromo tem chão próprio: 0 ou menos = o terreno comum não se desenha ali */
export function foraDoTerreno(x, z) { if (Math.abs(x - 1066) > 84 || Math.abs(z - VELO.z) > 60) return false; const [u, v] = noVelo(x, z), [d, s] = naVolta(u, v), T = TUNEL, m = 1.77; return d < largura(s) + 0.3 + m || (u > T.u2 - m && u < T.u3 + 3.4 && v < T.v + T.m + m && v > beiraN(u) - m); }
