// O ritmo da pessoa no parque é o do personagem dela nas corridas (pedido do dono, 01/01/2027): nível, destreino, forma da semana e maestria, pelas mesmas contas do jogo principal (paceDoPerfil, src/main.js).
// Só lê o perfil guardado no aparelho: nada é gravado nem muda de nível aqui. Quem nunca correu começa como no jogo, no Iniciante 1 (7:00/km).
import { lerPerfil, situacao, xpComDestreino } from '../src/perfil.js';
import { efeitos } from '../src/eixos.js';
import { estadoMaestria, paceComMaestria } from '../src/maestria.js';

const CHAVE = 'mapmove-perfil-v1', guardado = () => { try { return localStorage.getItem(CHAVE); } catch { return null; } };
/** { pace: s/km, nivel: 'Avançado 3' } do personagem de quem joga */
export function ritmoDoJogador(texto = guardado(), agora = Date.now()) {
  const p = lerPerfil(texto), perda = Math.max(0, efeitos(p, { agora }).fatorPerda - estadoMaestria(p).efeitos.reducaoPerda), { xp } = xpComDestreino(p.xp, p.ultimaCorrida, agora, perda), s = situacao(xp);
  return { pace: paceComMaestria(Math.round(s.pace * efeitos(p, { xp, agora }).fatorPace), p), nivel: s.rotulo };
}
export const escrevePace = (s) => { s = Math.round(s); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
