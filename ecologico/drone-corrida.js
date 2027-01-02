// Corrida de drones da pista de aeromodelismo (pedido do dono, 02/01/2027): quem joga e três rivais, duas voltas nos mesmos 16 portais, três níveis. Conta pura, sem Three.js (testada em test/ecologicoCorridaDrones.test.js).
// Os rivais voam com o mesmo voo de quem joga (drone-voo.js): inclinam, freiam, encostam e batem de verdade; ninguém anda em trilho. Quem bate volta do último portal. Só diversão: nada vai para ranking nem para conta.
import { daPista } from './voo.js';
import { DRONE, PORTAIS, criarDrone, passouPortal } from './drone-voo.js';

export const VOLTAS = 2, TOTAL = VOLTAS * PORTAIS.length, CAIDO = 1.5, CONTA = 3; // CAIDO: segundos no chão até voltar do último portal; CONTA: 3, 2, 1
/** Quanto do acelerador os rivais usam: passo = andando no lugar que querem; lento = esperando quem ficou para trás; forte = correndo atrás, na primeira e na segunda volta (no fácil eles cansam na segunda).
    vao: quantos metros à frente de quem joga o primeiro deles quer andar, em cada volta; freio: com que folga freia antes da curva; erra: chance de bater em cada portal */
export const NIVEIS = [
  { nome: 'Fácil', lento: 0.34, passo: 0.52, forte: [0.9, 0.62], vao: [26, -20], freio: 0.9, erra: 0.035 },
  { nome: 'Médio', lento: 0.63, passo: 0.76, forte: [1, 0.9], vao: [26, 8], freio: 1, erra: 0.016 },
  { nome: 'Difícil', lento: 0.88, passo: 0.94, forte: [1, 1], vao: [30, 20], freio: 1.2, erra: 0.005 },
];
/** vagas da largada, em escada na pista: metros para a frente do meio dela e para o lado. A última é a de quem joga, que vê os três na frente */
export const VAGAS = [[9.5, -1.5], [7.4, 1.5], [5.3, -1.5], [2.2, 0.5]].map(([k, l]) => daPista(44 - k, l));
const PI = Math.PI, volta = (a) => ((a + PI) % (2 * PI) + 2 * PI) % (2 * PI) - PI, prende = (v, a, b) => Math.max(a, Math.min(b, v)), N = PORTAIS.length;
const LADO = [-0.75, 0.75, 0, 0], RITMO = [1.03, 1, 0.97]; // por onde cada um passa no vão do portal, para não irem um dentro do outro; e o ritmo dos três, sorteado a cada corrida

/** mundo = o que criarDrone recebe; eu = o drone de quem joga (S); sorte = de 0 a 1 */
export function criarCorrida({ mundo = {}, eu, nivel = 0, sorte = Math.random } = {}) {
  const Z = NIVEIS[nivel] || NIVEIS[0], base = mundo.base || (() => 0), C = PORTAIS.map(([x, z, h]) => [x, base(x, z) + h, z]), jeito = C.map(([x, , z], i) => { const a = C[(i + N - 1) % N], b = C[(i + 1) % N], l = Math.hypot(b[0] - a[0], b[2] - a[2]) || 1; return [(b[0] - a[0]) / l, (b[2] - a[2]) / l]; }); // jeito: para onde se atravessa cada portal
  const LADOS = C.map((c, i) => Math.hypot(c[0] - C[(i + N - 1) % N][0], c[1] - C[(i + N - 1) % N][1], c[2] - C[(i + N - 1) % N][2])), DA_VOLTA = LADOS.reduce((a, b) => a + b, 0), ACUM = LADOS.map((_, i) => LADOS.slice(1, i + 1).reduce((a, b) => a + b, 0) + LADOS[0]); // metros da linha até cada portal
  const ritmo = [...RITMO]; for (let i = 2; i > 0; i--) { const k = Math.min(i, Math.floor(sorte() * (i + 1))); [ritmo[i], ritmo[k]] = [ritmo[k], ritmo[i]]; }
  const turma = [0, 1, 2, 3].map((i) => { const P = { i, meu: i === 3, feitos: 0, fim: 0, quedas: 0, seguidas: 0, livre: false, andou: 0, lugar: i + 1, antes: { x: 0, y: 0, z: 0 }, erra: -1, demora: 0 }; P.S = P.meu ? eu : criarDrone({ ...mundo, bate: (x, y, z) => !P.livre && !!mundo.bate?.(x, y, z) }); P.S.vaga(...VAGAS[i]); P.S.gasto = 0.3; P.S.decola(); return P; }), meu = turma[3]; // a bateria de corrida dura três vezes mais
  const K = { turma, meu, nivel, fase: 'larga', conta: CONTA + 1.9, t: 0, centros: C, get lugar() { return meu.lugar; }, jeito, get volta() { return Math.min(VOLTAS, Math.floor(meu.feitos / N) + 1); }, get acabou() { return turma.every((p) => p.fim); } };
  const alvo = (P) => C[P.feitos % N], onde = (P) => { const q = P.feitos % N, c = C[q], S = P.S, d = Math.hypot(c[0] - S.x, c[1] - S.y, c[2] - S.z); return Math.floor(P.feitos / N) * DA_VOLTA + ACUM[q] - d; };
  const ordena = () => { for (const P of turma) P.andou = P.fim ? 1e7 - P.fim : onde(P); [...turma].sort((a, b) => b.andou - a.andou || a.i - b.i).forEach((P, i) => { P.lugar = i + 1; }); };
  /** quem bateu volta parado no ar, no meio do último portal, de frente para o próximo; antes do primeiro, volta da vaga */
  const resgata = (P) => { const n = P.feitos, [x, z] = n ? [C[(n - 1) % N][0], C[(n - 1) % N][2]] : VAGAS[P.i], y = n ? C[(n - 1) % N][1] : base(x, z) + 2.2, c = alvo(P); P.S.noAr(x, y, z, Math.atan2(c[0] - x, z - c[2])); };
  /** o piloto dos rivais: mira no portal da vez, já abrindo para o seguinte, e freia conforme o tamanho da curva que vem */
  function pilota(P, dt) {
    const S = P.S, q = P.feitos % N, c = C[q], s = C[(q + 1) % N], j = jeito[q], perto = Math.hypot(c[0] - S.x, c[2] - S.z), l = LADO[P.i] * Math.min(1, perto / 12 + 0.55); let x = c[0] - j[1] * l, z = c[2] + j[0] * l; const y = c[1] + (P.i - 1) * 0.35;
    if (perto > 16) { const k = Math.min(1, (perto - 16) / 26) * 5; x -= j[0] * k; z -= j[1] * k; } // entra de frente, não de lado
    const r = volta(Math.atan2(x - S.x, S.z - z) - S.ang), curva = Math.abs(volta(Math.atan2(s[0] - c[0], c[2] - s[2]) - Math.atan2(c[0] - S.x, S.z - c[2]))), pode = (5.5 + 8 * Math.max(0, 1.15 - curva)) * Z.freio, teto = Math.min(1, (pode + perto * 0.42 * Z.freio) / DRONE.frente); // velocidade com que dá para passar no portal, mais o que ainda dá para frear
    const v = meu.feitos < N ? 0 : 1, vao = meu.fim ? 0 : prende((meu.andou - P.andou + Z.vao[v] - (1.03 - ritmo[P.i]) * 400) / 40, -1, 1), forca = Z.passo + vao * (vao > 0 ? Z.forte[v] - Z.passo : Z.passo - Z.lento), gas = Math.abs(r) > 0.9 ? 0.18 : Math.min(teto, forca * ritmo[P.i]); P.demora = Math.max(0, P.demora - dt);
    return { vira: prende(r * 2.2, -1, 1), frente: P.demora > 0 ? 0 : prende(gas, 0, 1), sobe: prende((y - S.y) * (perto < 28 || y > S.y ? 0.6 : 0), -1, 1) };
  }
  /** um passo; comando = o de quem joga. Devolve o que aconteceu, em lista: [nome, piloto, valor]. conta (3, 2, 1), vale, portal, volta, bateu, tocou, voltou, chegou, passei, perdi (posição de quem joga) */
  K.anda = (dt, comando = {}) => {
    const E = [], era = meu.lugar; if (K.fase === 'larga') { const a = Math.ceil(K.conta); K.conta -= dt; const b = Math.ceil(K.conta); if (b !== a && b >= 1 && b <= CONTA) E.push(['conta', meu, b]); if (K.conta <= 0) { K.fase = 'corre'; E.push(['vale', meu]); } } else K.t += dt;
    for (const P of turma) { const S = P.S; Object.assign(P.antes, { x: S.x, y: S.y, z: S.z }); const e = S.anda(dt, K.fase === 'larga' ? {} : P.fim ? (P.meu ? {} : { frente: 0.3, sobe: S.y < C[N - 1][1] + 5 ? 0.6 : 0 }) : P.meu ? comando : pilota(P, dt)); if (S.fase === 'chao' || S.fase === 'parado') S.decola(); /* na corrida ninguém fica no chão; quem já chegou sobe e deixa o portal livre */ if (e === 'bateu') { P.quedas++; E.push(['bateu', P]); } else if (e === 'tocou') E.push(['tocou', P]); else if (e === 'sozinho') E.push(['sozinho', P]);
      if (S.fase === 'caiu') { if (S.tc > CAIDO) { P.seguidas++; P.livre = !P.meu || P.seguidas > 1; resgata(P); E.push(['voltou', P]); } continue; } // livre: atravessa árvore e prédio até o próximo portal. Os rivais, sempre que caem; quem joga, na segunda queda seguida, para ninguém ficar preso no mesmo galho
      if (K.fase === 'larga' || P.fim || S.fase !== 'ar') continue;
      if (!P.meu && P.erra === P.feitos && Math.hypot(alvo(P)[0] - S.x, alvo(P)[2] - S.z) < 9) { P.erra = -1; S.derruba(); P.quedas++; E.push(['bateu', P]); continue; } // de vez em quando um rival erra o portal
      if (passouPortal(P.antes, S, alvo(P))) { P.feitos++; P.seguidas = 0; P.livre = false; if (!P.meu && P.feitos > 1 && P.feitos < TOTAL - 1 && sorte() < Z.erra) P.erra = P.feitos; if (P.feitos === TOTAL) { P.fim = K.t; P.livre = !P.meu; E.push(['chegou', P, K.t]); } else E.push([P.feitos % N ? 'portal' : 'volta', P, P.feitos]); } }
    for (let i = 0; i < 4; i++) for (let k = i + 1; k < 4; k++) { const a = turma[i].S, b = turma[k].S; if (a.fase !== 'ar' || b.fase !== 'ar') continue; const x = a.x - b.x, y = a.y - b.y, z = a.z - b.z, d = Math.hypot(x, y, z); if (d > 0.85 || d < 1e-4) continue; const f = (0.85 - d) * 9 / d; /* dois drones se empurram para os lados, sem derrubar */ a.vx += x * f; a.vz += z * f; b.vx -= x * f; b.vz -= z * f; if (k === 3 && !(b.toque > 0)) { b.toque = 0.3; E.push(['raspou', turma[i]]); } }
    ordena(); if (K.fase === 'corre' && meu.lugar < era) E.push(['passei', meu, meu.lugar]); else if (K.fase === 'corre' && meu.lugar > era) E.push(['perdi', meu, meu.lugar]); if (meu.fim && K.fase === 'corre') K.fase = 'fim'; return E;
  };
  /** quem joga já chegou: corre o resto da prova dos outros de uma vez (até `passos` por chamada), para o pódio ter o tempo de verdade de todos */
  K.adianta = (passos = 200, dt = 1 / 30) => { for (let i = 0; i < passos && !K.acabou; i++) { K.anda(dt); if (K.t > meu.fim + 400) for (const P of turma) P.fim ||= K.t; } ordena(); return K.acabou; };
  K.podio = () => [...turma].sort((a, b) => a.lugar - b.lugar).map((P) => ({ i: P.i, meu: P.meu, lugar: P.lugar, t: P.fim, quedas: P.quedas })); ordena(); return K;
}
export const relogio = (t) => { const d = Math.round(t * 10); return `${Math.floor(d / 600)}:${String(Math.floor(d / 10) % 60).padStart(2, '0')},${d % 10}`; };
