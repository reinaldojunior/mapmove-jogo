// O programa do teatro do CIAEI: três sinais, a luz da plateia baixa, a cortina abre, a orquestra toca três obras com palmas entre elas, a cortina fecha e a luz volta. Só contas; quem mostra é ciaei-dentro.js.
import { OBRAS, segundos } from './partituras.js';

/** ordem das obras: cada sessão pega as três seguintes */
export const ORDEM = [1, 5, 6, 2, 3, 0, 4], POR_SESSAO = 3, SINAIS = [4, 16, 28], ESPERA = 75, RESPIRO = 1.3, PALMAS = 6.5, INTERVALO = 20;
export const dura = (obra) => segundos(OBRAS[obra], OBRAS[obra].tempos);
export const criarPrograma = (vez = 0) => ({ fase: 'espera', t: 0, sinal: 0, vez, peca: 0, obra: ORDEM[vez * POR_SESSAO % ORDEM.length], luz: 1, palco: 0, cortina: 0, palmas: 0 });
const lim = (v) => Math.max(0, Math.min(1, v)), vai = (S, k, alvo, passo) => { S[k] += Math.max(-passo, Math.min(passo, alvo - S[k])); };
const escolhe = (S) => { S.obra = ORDEM[(S.vez * POR_SESSAO + S.peca) % ORDEM.length]; };
/** o tempo passa; `sentado` = a pessoa já está na poltrona, e a casa não faz esperar; `naSala` = já entrou na sala: o terceiro sinal espera por ela até ESPERA segundos. Devolve o que aconteceu agora: 'sinal', 'abre', 'obra', 'palmas', 'fecha', 'fim' */
export function segue(S, dt, { sentado = false, naSala = true, relogio = null } = {}) {
  const E = []; S.t += dt;
  if (S.fase === 'espera') { const quando = SINAIS[S.sinal]; if (sentado && S.sinal < 3 && quando - S.t > 1.8) S.t = quando - 1.8; if (S.sinal === 2 && !naSala && S.t >= quando && !S.demorou) { S.atraso = (S.atraso || 0) + dt; S.t = quando; if (S.atraso > ESPERA) S.demorou = true; else return ajeita(S, dt, E); } if (S.sinal < 3 && S.t >= quando) { S.sinal++; E.push('sinal'); } else if (S.sinal === 3 && S.t > SINAIS[2] + 2.5) { S.fase = 'abre'; S.t = 0; E.push('abre'); } }
  else if (S.fase === 'abre') { if (S.t > 6.5) { S.peca = 0; escolhe(S); S.fase = 'toca'; S.t = -RESPIRO; E.push('obra'); } }
  else if (S.fase === 'toca') { if (relogio !== null && relogio > -RESPIRO - 0.5) S.t = Math.abs(relogio - S.t) < 0.6 ? S.t + (relogio - S.t) * 0.2 : relogio; /* quem manda é o ouvido: em aparelho lento o espetáculo não fica para trás da música */ if (S.t >= dura(S.obra)) { S.fase = 'palmas'; S.t = 0; E.push('palmas'); } }
  else if (S.fase === 'palmas') { if (S.t > PALMAS) { S.peca++; if (S.peca < POR_SESSAO) { escolhe(S); S.fase = 'toca'; S.t = -RESPIRO; E.push('obra'); } else { S.fase = 'fecha'; S.t = 0; E.push('fecha'); } } }
  else if (S.fase === 'fecha') { if (S.t > 6) { const v = S.vez + 1, L = [S.luz, S.palco]; Object.assign(S, criarPrograma(v), { luz: L[0], palco: L[1], t: -INTERVALO }); E.push('fim'); } }
  return ajeita(S, dt, E);
}
function ajeita(S, dt, E) {
  const escuro = S.fase === 'toca' || S.fase === 'abre' || S.fase === 'palmas'; vai(S, 'luz', escuro ? 0 : S.fase === 'fecha' && S.t < 3.5 ? 0 : 1, dt / 2.6); vai(S, 'cortina', (S.fase === 'abre' && S.t > 2.4) || S.fase === 'toca' || S.fase === 'palmas' ? 1 : 0, dt / 3.6); vai(S, 'palco', escuro || (S.fase === 'fecha' && S.t < 3) ? 1 : 0, dt / 2.4); vai(S, 'palmas', S.fase === 'palmas' && S.t < PALMAS - 1 ? 1 : 0, dt / 0.5); S.palmas = lim(S.palmas);
  return E;
}
/** pula para a obra seguinte (ou começa logo, se ainda está na espera) */
export function adianta(S) { if (S.fase === 'espera') { S.fase = 'abre'; S.t = 0; S.sinal = 3; return 'abre'; } if (S.fase === 'toca') { S.t = dura(S.obra); return 'palmas'; } if (S.fase === 'palmas') { S.t = PALMAS; return 'obra'; } return null; }
/** o nome da obra e a vez dela, para a tela */
export const cartaz = (S) => (S.fase === 'toca' || S.fase === 'palmas' ? [OBRAS[S.obra].nome, `${S.peca + 1} de ${POR_SESSAO}`] : S.fase === 'espera' ? ['', S.sinal ? `${['', 'Primeiro', 'Segundo', 'Terceiro'][S.sinal]} sinal` : 'A apresentação já vai começar'] : ['', '']);
