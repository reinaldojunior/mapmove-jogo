// Bicicleta no velódromo (pedido do dono, 01/01/2027: "faz todas as modalidades"): só as contas, sem tela. Quem desenha é pista-bici.js e quem junta tudo é pista-jogo.js.
// Cada ciclista é um ponto na pista inclinada: d = metros andados na linha de dentro desde a linha de chegada; e = metros subindo a rampa a partir da linha de dentro (negativo = faixa azul).
// Sentido de velódromo de verdade: sempre virando à esquerda. Força, peso e vento são de ciclista comum; fôlego, arrancada e vácuo são de jogo.
import { VELO, banca } from './velodromo-lugares.js';

const { reta: R, raio: RA, faixa: W } = VELO, PI = Math.PI, li = (a, b, x) => Math.max(a, Math.min(b, x)), sv = (t) => { t = li(0, 1, t); return t * t * (3 - 2 * t); };
export const G = 9.8, CHEGADA_U = 15.82, ARCO = PI * RA, VOLTA = 4 * R + 2 * ARCO, ALTO = W - 0.5, MASSA = 82;
export const FORCA = { alivia: 0, cansado: 140, ritmo: 235, forte: 350, arranca: 900, max: 265 }; // watts, e a maior força no pedal (N)
export const FOLEGO = { arranca: 8.5, forte: 58, ritmo: 46, alivia: 18 }; // segundos para gastar tudo (os dois primeiros) ou para recuperar tudo
export const VACUO = { de: 1.5, ate: 9, lado: 0.95, ganho: 0.42 }, MINIMA = 4.3; // m, m, m, parte do vento que some colado na roda; m/s abaixo dos quais a curva escorrega
/** quantas voltas tem cada prova */
export const PROVAS = { relogio: { voltas: 0, rivais: 0 }, livre: { voltas: 0, rivais: 0 }, perseguicao: { voltas: 6, rivais: 1 }, corrida: { voltas: 3, rivais: 3 } };
export const NIVEIS = [{ nome: 'leve', f: 0.85 }, { nome: 'médio', f: 0.95 }, { nome: 'forte', f: 1.04 }];

const resto = (q) => ((q % VOLTA) + VOLTA) % VOLTA;
/** metros de A até B pela pista, para a frente (+) ou para trás (−): nunca mais de meia volta, mesmo com voltas de diferença */
export const dif = (A, B) => { const g = resto(B.d - A.d); return g > VOLTA / 2 ? g - VOLTA : g; };
/** parte da volta em que q cai: [centro da curva (u), direção para fora (a, b), metros desde o meio da reta, está na curva?] */
export function trecho(q) {
  q = resto(q); let l = R - CHEGADA_U; if (q < l) return [CHEGADA_U + q, 0, 1, CHEGADA_U + q, false]; q -= l;
  const arco = (c, i, q) => { const f = i - q / RA, a = Math.cos(f), b = Math.sin(f); return [c, a, b, R + Math.atan2(Math.abs(a), Math.abs(b)) * 23, true]; };
  if (q < ARCO) return arco(R, PI / 2, q); q -= ARCO; if (q < 2 * R) return [R - q, 0, -1, Math.abs(R - q), false]; q -= 2 * R; if (q < ARCO) return arco(-R, -PI / 2, q); q -= ARCO; return [-R + q, 0, 1, Math.abs(-R + q), false];
}
/** ponto da pista na planta do velódromo: u, v, altura sobre o piso verde, direção de quem anda (tu, tv), para fora (a, b), inclinação k, raio deitado r (0 = reta) */
export function ponto(q, e) { const [c, a, b, s, curva] = trecho(q), k = e > 0 ? banca(s) : 0, h = e > 0 ? e * Math.cos(k) : e, r = RA + h; return { u: c + a * r, v: b * r, y: e > 0 ? e * Math.sin(k) : 0, tu: b, tv: -a, a, b, k, r: curva ? r : 0 }; }
/** quanto da curva já se sente (0 na reta, 1 na curva): o corpo entra na curva aos poucos */
export const naCurva = (q, m = 5) => { const f = (x) => { x = resto(x); const a = R - CHEGADA_U, b = a + ARCO, c = b + 2 * R, d = c + ARCO; return x < a ? 0 : x < b ? x - a : x < c ? ARCO : x < d ? ARCO + x - c : 2 * ARCO; }, A = q - m, B = q + m, n = Math.floor(B / VOLTA) - Math.floor(A / VOLTA); return li(0, 1, (f(B) - f(A) + n * 2 * ARCO) / (2 * m)); };

export const criarCiclista = ({ d = 0, e = 0.3, f = 1, nome = '' } = {}) => ({ d, e, w: 0, v: 0, f, nome, folego: 1, cansa: false, vacuo: 0, cai: 0, y: 0, pedal: 0, forca: 'alivia', fim: 0, lado: 0 });
/** quanto o ciclista C está no vácuo de alguém do grupo (0 a 1) */
export function vacuoDe(C, grupo) { let m = 0; for (const O of grupo) { if (O === C) continue; const g = resto(O.d - C.d), l = Math.abs(O.e - C.e); if (g > VACUO.de && g < VACUO.ate && l < VACUO.lado && O.v > 3) m = Math.max(m, (1 - 0.75 * (g - VACUO.de) / (VACUO.ate - VACUO.de)) * (1 - sv((l - 0.45) / (VACUO.lado - 0.45)))); } return m; }
/** um passo de um ciclista. quer: { forca: 'alivia' | 'ritmo' | 'forte' | 'arranca', freia, lado: −1 (descer, esquerda) a 1 (subir, direita) }; livre = pode sair para o piso verde. Devolve o que aconteceu */
export function pedala(C, dt, quer, { livre = false, grupo = [] } = {}) {
  const E = [], p = ponto(C.d, C.e); let t = quer.forca; if (C.cansa && C.folego > 0.35) C.cansa = false; if (C.cansa && t !== 'alivia') t = 'cansado'; C.forca = t; // quem zera o fôlego pedala fraco até recuperar um pouco: apertar sempre não compensa
  C.vacuo += (vacuoDe(C, grupo) - C.vacuo) * Math.min(1, dt * 4); const ajuda = C.vacuo, gasta = t === 'arranca' ? 1 / FOLEGO.arranca : t === 'forte' ? 1 / FOLEGO.forte : 0, volta = t === 'ritmo' ? 1 / FOLEGO.ritmo : t === 'cansado' ? 0.7 / FOLEGO.ritmo : t === 'alivia' ? 1 / FOLEGO.alivia : 0;
  C.folego = li(0, 1, C.folego + dt * (volta * (1 + 0.9 * ajuda) - gasta * (1 - 0.3 * ajuda))); if (C.folego <= 0 && !C.cansa) { C.cansa = true; E.push('cansou'); }
  // força do pedal, vento (menos no vácuo), rolagem e o que a rampa devolve na descida
  let ac = Math.min(FORCA.max, Math.max(t !== 'alivia' && C.v < 6.5 ? 165 : 0, FORCA[t] * C.f / Math.max(0.5, C.v))) / MASSA - 0.00168 * C.v * C.v * (1 - VACUO.ganho * ajuda) - (C.v > 0.05 ? 0.05 : 0); if (quer.freia) ac -= 2.4; if (C.e < -0.05 && !livre) ac -= 0.5 + C.v * 0.09; if (C.cai) ac -= 1.2;
  C.v = Math.max(0, C.v + ac * dt); if (quer.freia && C.v < 0.15) C.v = 0;
  // de lado: a mão de quem pedala, mais a sobra (ou a falta) de velocidade na curva
  const dentro = p.r ? C.v * C.v / p.r * Math.cos(p.k) - G * Math.sin(p.k) : 0, sobra = (dentro > 1.6 || (dentro < -1.6 && C.e > 0.8)) && C.e > 0 ? (dentro - Math.sign(dentro) * 1.6) * 0.13 : 0; let alvo = quer.lado * Math.min(3, 0.35 + C.v * 0.21) * Math.min(1, C.v / 1.5) + li(-0.5, 0.75, sobra);
  if (!C.cai && C.v < MINIMA && p.k > 0.42 && C.e > 0.5) { C.cai = 1e-6; E.push('escorregou'); } if (C.cai) { C.cai += dt; alvo = -Math.min(4, 1.2 + C.cai * 4); if (C.e <= 0.2) { C.cai = 0; alvo = 0; C.w = -0.4; } }
  C.w += (alvo - C.w) * Math.min(1, dt * 5); C.lado += (quer.lado - C.lado) * Math.min(1, dt * 6); C.e += C.w * dt; const baixo = livre ? (quer.lado < -0.3 || C.e < 0.1 ? -4.1 : 0.14) : quer.lado < -0.3 ? -0.62 : 0.14; /* sem mexer na alavanca, a bicicleta fica na linha preta */ if (C.e < baixo) { C.e = Math.min(baixo, C.e + dt * 0.8 + Math.max(0, C.w * -dt)); C.w = Math.max(0, C.w); } if (C.e > ALTO) { C.e = ALTO; if (C.w > 0.5) E.push('grade'); C.w = Math.min(0, C.w); C.v = Math.max(0, C.v - 1.6 * dt); }
  const anda = C.v * dt; C.d += anda * (p.r ? RA / p.r : 1); C.pedal += anda * 2 * PI / 6.6; // roda fixa: o pedal gira sempre com a roda
  const y = ponto(C.d, C.e).y, dv = C.v * C.v - 2 * G * (y - C.y) * (C.v > 1 ? 1 : 0); if (Math.abs(y - C.y) < 0.5) C.v = Math.sqrt(Math.max(C.v > 1 ? 0.6 : 0, dv)); C.y = y; return E;
}
/** ninguém passa por dentro de ninguém: quem vem atrás na mesma linha espera; lado a lado, um empurra o outro para fora */
export function separa(grupo, dt) { for (const A of grupo) for (const B of grupo) { if (A === B) continue; const g = resto(B.d - A.d), l = B.e - A.e; if (g > 0 && g < 1.95 && Math.abs(l) < 0.5) { if (g > 1.2) { A.v = Math.min(A.v, Math.max(0, B.v - (1.95 - g) * 1.5)); } } if ((g < 1.75 || g > VOLTA - 1.75) && Math.abs(l) < 0.62 && (l > 0 || (l === 0 && A.d < B.d))) { const f = (0.62 - Math.abs(l)) * Math.min(1, dt * 6); B.e = Math.min(ALTO, B.e + f * 0.8); A.e = Math.max(-0.2, A.e - f * 0.2); } } }

/** mão na alavanca (−1 a 1) para ir até a linha alvo e ficar nela, descontando o que a curva puxa */
export const mira = (C, alvo) => { const p = ponto(C.d, C.e), deriva = p.r ? li(-0.5, 0.75, (C.v * C.v / p.r * Math.cos(p.k) - G * Math.sin(p.k)) * 0.13) : 0; return li(-1, 1, (alvo - C.e) * 1.1 - deriva * 0.3); };

// ─── rivais: pedalam com as mesmas contas e o mesmo fôlego de quem joga ───
/** o que um rival quer fazer agora. falta = metros até o fim da prova dele; jeito: 0 a 1, cada um ataca numa hora */
export function rival(C, { grupo, falta, prova, t, jeito = 0.5 }) {
  let forca = 'ritmo', alvo = 0.25; if (t < 3) forca = 'arranca'; else if (prova === 'perseguicao') forca = falta < 130 ? 'arranca' : C.folego > 0.3 ? 'forte' : 'ritmo';
  else {
    const fim = 105 + jeito * 55; forca = falta < fim ? 'arranca' : C.folego > 0.5 - jeito * 0.15 ? 'forte' : 'ritmo'; let roda = null, g0 = 1e9;
    for (const O of grupo) { if (O === C) continue; const g = dif(C, O); if (Math.abs(g) < 2.4) { if (O.e < C.e && O.e > C.e - 1.9) alvo = Math.max(alvo, O.e + 0.9); } else if (g > 0 && g < 12 && g < g0) { g0 = g; roda = O; } } // ao lado de alguém: fica por fora até ter espaço
    if (roda) { const passa = falta < fim || roda.v < C.v - 1.3; if (passa) { if (g0 < 6) alvo = Math.max(alvo, roda.e + 0.95); } else { alvo = Math.max(alvo, roda.e); forca = g0 < 2.9 && C.v > roda.v - 0.1 ? 'alivia' : g0 < 4.2 ? 'ritmo' : C.folego > 0.25 ? 'forte' : 'ritmo'; } } // na roda de quem vai na frente poupa fôlego; no fim sai do vácuo e ataca
    alvo = Math.min(ALTO - 0.6, alvo);
  }
  return { forca, freia: false, lado: mira(C, alvo) };
}

// ─── a prova: largada, voltas, parciais e quem ganhou ───
/** modo: 'relogio' | 'livre' | 'perseguicao' | 'corrida'; nivel: 0 a 2; melhor = { t, q: [parciais] } do aparelho; sorte: função de 0 a 1 */
export function criarProva(modo, { nivel = 1, melhor = null, nomes = [], sorte = Math.random } = {}) {
  const P = PROVAS[modo], f = NIVEIS[nivel].f - (modo === 'perseguicao' ? 0.03 : 0), eu = criarCiclista({ d: 0, e: modo === 'corrida' ? 2.5 : 0.3, nome: 'Você' }), rivais = Array.from({ length: P.rivais }, (_, i) => { const C = criarCiclista({ d: modo === 'perseguicao' ? VOLTA / 2 : 0, e: modo === 'corrida' ? [0.3, 1.4, 3.6][i] : 0.3, f: f * (modo === 'corrida' ? [1.02, 1, 0.975][i] : 1), nome: nomes[i] || ['Rival', 'Rival 2', 'Rival 3'][i] }); C.jeito = sorte(); C.d0 = C.d; return C; });
  const S = { modo, P, eu, rivais, grupo: [eu, ...rivais], fase: modo === 'livre' ? 'corre' : 'conta', falta: 3, t: 0, voltas: 0, inicio: 0, tempos: [], quartos: [], melhor, ultima: null, lugar: 1, vao: 0, resultado: null, tFim: 0 }; eu.d0 = 0; for (const C of S.grupo) C.y = ponto(C.d, C.e).y;
  const andou = (C) => C.d - C.d0, meta = P.voltas * VOLTA;
  function passo(dt, quer) {
    const E = []; if (S.fase === 'conta') { const n = Math.ceil(S.falta); S.falta -= dt; if (S.falta > 0) { if (Math.ceil(S.falta) !== n) E.push(['conta', Math.ceil(S.falta)]); return E; } S.fase = 'corre'; E.push(['largou']); }
    S.t += dt; if (S.fase === 'fim') { S.tFim += dt; quer = { forca: 'alivia', freia: eu.v > 7, lado: 0 }; }
    const antes = andou(eu), livre = modo === 'livre'; for (const n of pedala(eu, dt, quer, { livre, grupo: S.grupo })) if (S.fase === 'corre') E.push([n]);
    for (const C of rivais) { const falta = meta - andou(C), q = C.fim || S.fase === 'fim' ? { forca: 'alivia', freia: C.v > 7.5, lado: li(-1, 1, (1.2 - C.e) * 0.3) } : rival(C, { grupo: S.grupo, falta, prova: modo, t: S.t, jeito: C.jeito }); pedala(C, dt, q, { grupo: S.grupo }); if (meta && !C.fim && andou(C) >= meta) C.fim = S.t - (andou(C) - meta) / Math.max(1, C.v); }
    separa(S.grupo, dt); if (S.fase !== 'corre') return E;
    const d = andou(eu), passou = (x) => S.t - (d - x) / Math.max(0.5, eu.v), quarto = Math.floor(d / (VOLTA / 4)); if (quarto > Math.floor(antes / (VOLTA / 4)) && quarto % 4) { S.quartos[quarto % 4 - 1] = passou(quarto * VOLTA / 4) - S.inicio; E.push(['quarto', quarto % 4]); }
    if (Math.floor(d / VOLTA) > S.voltas) { S.voltas++; const c = passou(S.voltas * VOLTA), t = Math.round((c - S.inicio) * 100) / 100; S.inicio = c; S.tempos.push(t); S.ultima = t; const q = S.quartos; S.quartos = []; let novo = false, dif = null; if (modo === 'relogio') { dif = S.melhor ? t - S.melhor.t : null; if (!S.melhor || t < S.melhor.t) { S.melhor = { t, q }; novo = true; } } E.push(['volta', t, novo, dif]); }
    S.lugar = 1 + rivais.filter((C) => (C.fim ? 1e6 - C.fim : andou(C)) > d).length; const O = rivais[0];
    if (modo === 'perseguicao') { S.vao = d - andou(O); // + = eu ganhei terreno; meia volta de vantagem é alcançar
      const fim = (ganhou, como) => { S.fase = 'fim'; S.resultado = { ganhou, como, t: S.t, vao: S.vao, dif: Math.abs(S.vao) / Math.max(5, (ganhou ? O : eu).v) }; E.push(['fim']); }; if (S.vao >= VOLTA / 2 - 1.8) fim(true, 'alcancou'); else if (S.vao <= -(VOLTA / 2 - 1.8)) fim(false, 'alcancou'); else if (d >= meta) fim(true, 'voltas'); else if (O.fim) fim(false, 'voltas'); }
    if (modo === 'corrida' && d >= meta) { S.fase = 'fim'; eu.fim = passou(meta); S.lugar = 1 + rivais.filter((C) => C.fim && C.fim < eu.fim).length; S.resultado = { ganhou: S.lugar === 1, lugar: S.lugar, t: Math.round(eu.fim * 100) / 100 }; E.push(['fim']); }
    return E;
  }
  S.anda = (dt, quer) => { const n = Math.max(1, Math.ceil(dt * 90)), E = []; for (let i = 0; i < n; i++) E.push(...passo(dt / n, quer)); return E; }; S.andou = andou; S.meta = meta; return S;
}
export const relogio = (t) => (t >= 60 ? Math.floor(t / 60) + ':' + (t % 60).toFixed(2).padStart(5, '0') : t.toFixed(2)).replace('.', ',') + ' s';
