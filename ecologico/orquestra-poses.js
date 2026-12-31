// Onde ficam mãos, arcos e instrumentos da orquestra, no espaço de quem toca (x = esquerda, y = cima, z = frente; metros). O mesmo arquivo
// serve ao gerador dos movimentos (scripts/ecologico/orquestra-pagina.js) e ao jogo, para o arco e a baqueta acompanharem a mão.
const mais = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], norma = (a) => { const l = Math.hypot(...a); return a.map((v) => v / l); };
export const ASSENTO = 0.46, QUADRIL = 0.55;
export const OMBRO = { m: QUADRIL + 0.53, f: QUADRIL + 0.46 }, BOCA = { m: [0, 0.2, 0.115], f: [0, 0.18, 0.05] }; // ombro sentado; boca em relação ao ombro
const vai = (t) => 0.5 - 0.5 * Math.cos(t);

export function violino(g, t) { // queixo no queixal, braço do violino para a frente e para a esquerda, arco atravessado
  const s = OMBRO[g], fim = [0.075, s + 0.115, BOCA[g][2] - 0.02], eixo = norma([0.5, 0.02, 0.86]), cima = norma([-0.28, 0.95, 0.14]), corda = mais(mais(fim, eixo, 0.18), cima, 0.05), u = norma([-0.84, -0.2, 0.5]), pega = mais(corda, u, 0.1 + 0.4 * vai(t)), mao = norma([0.62, -0.5, 0.45]);
  return { fim, eixo, cima, arco: { de: pega, dir: u.map((v) => -v), comp: 0.72 }, esq: mais(mais(fim, eixo, 0.4), cima, -0.055), maoEsq: norma([0.1, 0.75, 0.5]), dir: mais(pega, mao, -0.085), maoDir: mao };
}
export function violoncelo(g, t) { // entre os joelhos, com o espigão no chão
  const s = OMBRO[g], fim = [0.01, 0.16, 0.46], eixo = norma([0.09, s + 0.13, -0.37]), frente = norma([0, 0.33, 1]), corda = mais(mais(fim, eixo, 0.62), frente, 0.13), u = norma([-1, -0.1, 0.03]), pega = mais(corda, u, 0.09 + 0.36 * vai(t)), mao = norma([0.55, -0.62, 0.42]);
  return { fim, eixo, cima: frente, arco: { de: pega, dir: u.map((v) => -v), comp: 0.7 }, esq: mais(mais(fim, eixo, 0.93 + 0.035 * Math.sin(t * 2)), [0.075, 0, 0.05]), maoEsq: norma([-0.6, 0.1, 0.45]), dir: mais(pega, mao, -0.085), maoDir: mao };
}
export function clarinete(g, t) { const b = [0, OMBRO[g] + BOCA[g][1], BOCA[g][2]], e = norma([0, -0.82, 0.57 + 0.03 * Math.sin(t)]); return { fim: b, eixo: e, cima: [1, 0, 0], esq: mais(mais(b, e, 0.24), [0.085, -0.02, -0.02]), maoEsq: norma([-0.7, 0, 0.6]), dir: mais(mais(b, e, 0.42), [-0.085, -0.02, -0.02]), maoDir: norma([0.7, 0, 0.6]) }; }
export function trompete(g, t) { const b = [0, OMBRO[g] + BOCA[g][1], BOCA[g][2]], e = norma([0, -0.06 + 0.02 * Math.sin(t), 1]); return { fim: b, eixo: e, cima: [0, 1, 0], esq: mais(b, [0.06, -0.07, 0.16]), maoEsq: norma([-0.35, 0.25, 0.8]), dir: mais(b, [-0.06, -0.06, 0.19]), maoDir: norma([0.4, 0.3, 0.8]) }; }
export const ALTO_TIMPANO = 0.86;
export function timpano(g, t) { const L = {}; for (const [n, l, f] of [['esq', 1, 0], ['dir', -1, Math.PI]]) { const k = Math.max(0, Math.sin(t * 2 + f)); L[n] = [l * 0.17, ALTO_TIMPANO + 0.15 + k * 0.17, 0.36]; L['mao' + (l > 0 ? 'Esq' : 'Dir')] = norma([-l * 0.12, -0.22 + k * 0.5, 0.9]); } return L; }
export function regente(g, t) { return { esq: [0.27 + 0.09 * Math.cos(t + 0.5), 1.2 + 0.09 * Math.sin(2 * t + 0.4), 0.4], maoEsq: norma([-0.1, 0.35, 0.9]), dir: [-0.27 - 0.15 * Math.cos(t), 1.24 + 0.13 * Math.sin(2 * t), 0.42], maoDir: norma([0.12, 0.25, 0.95]) }; }
// quem faz a janta na traseira do furgão: mão esquerda no cabo da frigideira, direita mexendo com a colher de pau
export const PANELA = [0.04, 0.995, 0.56], CABO = [0.2, 0.05, -0.98];
export function cozinha(g, t) { const ponta = [PANELA[0] + 0.055 * Math.cos(2 * t), PANELA[1] + 0.03, PANELA[2] + 0.045 * Math.sin(2 * t)], haste = norma([-0.42, 0.86, -0.42]), mao = norma([0.3, -0.35, 0.88]), maoE = norma([-0.35, -0.12, 0.9]); return { ponta, haste, dir: mais(mais(ponta, haste, 0.23), mao, -0.085), maoDir: mao, esq: mais(mais(PANELA, CABO, 0.29), maoE, -0.085), maoEsq: maoE }; }
// sentado na cadeira de pesca, comendo: prato na mão esquerda, garfo do prato à boca e de volta
export const PRATO = [0.05, 0.745, 0.34];
export function comer(g, t) { const f = t / 6.28318, m = (a, b) => { const x = Math.max(0, Math.min(1, (f - a) / (b - a))); return x * x * (3 - 2 * x); }, k = m(0.3, 0.46) - m(0.58, 0.74), l = (a, b) => a.map((v, i) => v + (b[i] - v) * k), r = 0.026 * (1 - k), ponta = l([PRATO[0] - 0.01 + r * Math.cos(4 * t), PRATO[1] + 0.022, PRATO[2] + r * Math.sin(4 * t)], [0, OMBRO[g] + BOCA[g][1], BOCA[g][2] + 0.025]); ponta[2] += 0.07 * Math.sin(Math.PI * k);
  const haste = norma(l([-0.5, 0.62, -0.1], [-0.66, -0.26, 0.55])), mao = norma(l([0.45, -0.5, 0.6], [0.74, 0.16, -0.5])), maoE = norma([-0.55, 0.05, 0.62]); return { ponta, haste, dir: mais(mais(ponta, haste, 0.16), mao, -0.085), maoDir: mao, esq: mais([PRATO[0] + 0.085, PRATO[1] - 0.022, PRATO[2] - 0.045], maoE, -0.085), maoEsq: maoE, cabeca: 0.3 - 0.2 * k }; }
export const COLEIRA = [-0.27, 0.86, 0.24]; // mão de quem leva o cachorro
export const POSES = { violino, violoncelo, clarinete, trompete, timpano, regente, cozinha, comer }, QUADROS = { violino: 30, violoncelo: 30, clarinete: 45, trompete: 45, timpano: 15, regente: 30, cozinha: 45, comer: 75 };

// quem pilota (origem = chão, no meio da moto): quadril no banco, pés no piso, punhos atrás das manoplas, olhando a rua. pilota = scooter da rua; eletrica = a da ciclovia
export const GUIAR = {
  pilota: { quadril: [0, 0.855, -0.27], pe: [0.095, 0.338, 0], frente: 0, esq: [0.275, 1.012, 0.068], dir: [-0.275, 1.034, 0.162] },
  eletrica: { quadril: [0, 0.822, -0.26], pe: [0.07, 0.345, 0.05], frente: 0.03, esq: [0.31, 1.055, 0.085], dir: [-0.31, 1.055, 0.085] },
};
export const guiar = (n, t) => { const p = GUIAR[n]; return { ...p, maoEsq: norma([-0.08, -0.22, 0.95]), maoDir: norma([0.08, -0.22, 0.95]), olha: 0.16 * Math.sin(t) + 0.08 * Math.sin(2 * t + 1), sobe: 0.004 * Math.sin(3 * t) }; };

// ─── quem está sentado assistindo ou conversando: 8 jeitos além do parado do modelo ───
// frente/torce = tronco (rad), olha = cabeça [para os lados, para baixo]; punhos e direção das mãos no mesmo espaço (x = esquerda)
const S1 = Math.sin, C1 = Math.cos, janela = (t, a, b, d = 0.5) => { const m = (x) => { const k = Math.max(0, Math.min(1, x / d)); return k * k * (3 - 2 * k); }; return m(t - a) * (1 - m(t - b)); }, entre = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);
const COXA = (l) => ({ p: [l * 0.165, 0.665, 0.27], m: norma([-l * 0.22, -0.22, 0.95]) });
const mirado = (f) => (g, t) => { const o = f(g, t), v = (a) => [-a[0], a[1], a[2]]; return { ...o, torce: -(o.torce || 0), olha: [-o.olha[0], o.olha[1]], esq: v(o.dir), maoEsq: v(o.maoDir), dir: v(o.esq), maoDir: v(o.maoEsq) }; };
const conta = (g, t) => { const E = COXA(1), D = COXA(-1), s = OMBRO[g], a = janela(t, 0.3, 4.4, 0.7), b = janela(t, 2.1, 3.7, 0.6); // conta uma história para quem está à esquerda
  return { frente: 0.07 + 0.03 * S1(t), torce: 0.16 + 0.05 * S1(t + 1), olha: [0.5 + 0.1 * S1(2 * t), 0.02 + 0.05 * S1(3 * t)], dir: entre(D.p, [-0.13 + 0.05 * S1(3 * t), s - 0.2 + 0.05 * C1(4 * t), 0.34 + 0.03 * S1(4 * t)], a), maoDir: norma(entre(D.m, [0.35, 0.45 + 0.25 * S1(4 * t), 0.7], a)), esq: entre(E.p, [0.24, s - 0.26 + 0.04 * S1(5 * t), 0.33], b), maoEsq: norma(entre(E.m, [0.1, 0.4 + 0.2 * C1(5 * t), 0.8], b)) }; };
const escuta = (g, t) => { const E = COXA(1), n = janela(t, 1.6, 3.2, 0.3); return { frente: 0.03 + 0.015 * S1(t), torce: 0.1, olha: [0.42 + 0.06 * S1(t), 0.04 + 0.09 * n * S1(6 * t)], esq: E.p, maoEsq: E.m, dir: [-0.02, 0.69, 0.25 + 0.01 * S1(t)], maoDir: norma([0.75, -0.15, 0.55]) }; }; // ouve e concorda com a cabeça
export const SENTADOS = { conta_e: conta, conta_d: mirado(conta), escuta_e: escuta, escuta_d: mirado(escuta),
  apoiado: (g, t) => ({ torce: 0.02 * S1(t), olha: [0.16 * S1(t + 0.6), 0], olhar: 0.06 + 0.04 * S1(2 * t), cotovelo: { coxa: 0.8 + 0.012 * S1(t), alto: g === 'm' ? 0.105 : 0.095 }, maos: [0.045, 0.75 + 0.006 * S1(t)], maoEsq: norma([-0.6, -0.3, 0.6]), maoDir: norma([0.6, -0.35, 0.55]) }), // cotovelos nos joelhos: o gerador acha a inclinação do tronco que encosta o cotovelo na coxa
  vira: (g, t) => { const E = COXA(1), D = COXA(-1), k = 0.55 * (janela(t, 0.5, 2.3, 0.7) - janela(t, 3.3, 5.0, 0.7)); return { frente: 0.02 + 0.012 * S1(2 * t), torce: k * 0.25, olha: [k, 0.03], esq: E.p, maoEsq: E.m, dir: D.p, maoDir: D.m }; }, // olha para um lado e para o outro
  palmas: (g, t) => { const E = COXA(1), D = COXA(-1), s = OMBRO[g], a = janela(t, 0.2, 4.5, 0.5), v = 0.045 + 0.075 * (0.5 + 0.5 * C1(12 * t)); return { frente: 0.05, torce: 0, olha: [0.05 * S1(t), 0], esq: entre(E.p, [v, s - 0.19, 0.31], a), maoEsq: norma(entre(E.m, [-0.12, 0.75, 0.6], a)), dir: entre(D.p, [-v, s - 0.2, 0.31], a), maoDir: norma(entre(D.m, [0.12, 0.7, 0.65], a)) }; },
  largado: (g, t) => ({ frente: -0.17 + 0.012 * S1(t), torce: 0.03 * S1(t), olha: [0.2 * S1(t), 0.14], pes: 0.12, esq: [0.31, 0.53, -0.17], maoEsq: norma([0.3, -0.25, -0.75]), dir: [-0.31, 0.53, -0.17], maoDir: norma([-0.3, -0.25, -0.75]) }) }; // mãos apoiadas atrás, no degrau
