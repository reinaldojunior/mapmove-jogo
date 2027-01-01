// Queda de lugar muito alto termina em rolamento (pedido do dono, 01/01/2027): o mesmo movimento que os personagens fazem nas corridas ao pular carro, que já vem no arquivo de cada um. Aqui entra só a parte do chão: encosta, rola e fica de pé.
// A altura conta do ponto mais alto do pulo até o chão. Um pulo no lugar sobe 1,28 m, então pular no plano, da mureta ou do degrau não rola: precisa de 1,6 m para mais embaixo dos pés.
export const ROLA = { clipe: 'Run_Jump_and_Roll', de: 1.84, ate: 3.2, vel: 1.5, queda: 2.8 }, DURA_ROLA = (ROLA.ate - ROLA.de) / ROLA.vel;
export const vaiRolar = (topo, chao) => topo - chao >= ROLA.queda;
/** o quadril fica no lugar (quem anda é a pessoa no parque); a altura é a do próprio movimento */
export function prendeQuadril(clipe) { if (clipe.name !== ROLA.clipe) return clipe; const c = clipe.clone(); for (const tr of c.tracks) { if (!/Hips\.position$/.test(tr.name)) continue; const v = tr.values, x = v[0], z = v[2]; for (let i = 0; i < v.length; i += 3) { v[i] = x; v[i + 2] = z; } } return c; }
/** velocidade para a frente enquanto rola: quem veio correndo segue rápido, quem caiu parado anda um pouco, e no fim desacelera */
export const passoDaRola = (v, falta) => Math.max(2, Math.min(5, v)) * (0.55 + 0.45 * Math.min(1, falta / (DURA_ROLA * 0.5)));
/** chamar na chegada ao chão e a cada quadro; J: rola (segundos que faltam), vRola */
export function comecaRola(J) { J.rola = DURA_ROLA; J.vRola = J.v; J.pousa = 9; }
export function tocaRola(o) { o.toca(ROLA.clipe, ROLA.vel, 0.09, ROLA.de); }
