// Até onde se anda: a guia do lado do parque em cada avenida. PEDIDO do dono do jogo (30/12/2026, com prints dos quatro lados): o que já foi feito do outro lado continua à vista,
// mas ainda não se vai até lá; quem encosta no limite lê o aviso, que some sozinho.
import { eixoOeste } from './oeste.js';
import { NA_AVENIDA } from './cruzamento.js';
import { curvaAv } from './entorno.js';
import { guiaSul } from './norte.js';
import { guiaLa } from './avenida-norte-lugares.js';
import { EIXO_ALCA2, MEIA, naRua } from './alca-lugares.js';

export const AVISO = 'Em construção: em breve você vai poder explorar este lado!';
/** oeste: a beira do canteiro, depois da pista onde fica a faixa PEDESTRE */
export const limiteOeste = (z) => eixoOeste(Math.max(-84, Math.min(z, 42))) + NA_AVENIDA.marginal[0] + 0.35;
/** sul: a guia branca do outro lado da ciclovia, da esquina do oeste até a frente da Prefeitura */
export const limiteSul = (x) => curvaAv(x) + 4.3;
/** norte: a guia da avenida, na margem de lá do lago */
export const limiteDeLa = (x) => { const k = Math.max(0, Math.min(1, (x - 470) / 16)); return (x < 470 ? guiaSul(Math.max(-40, x)) : guiaSul(470) * (1 - k) + guiaLa(Math.max(486, x)) * k) + 0.4; };
/** leste: a guia da rua do urso iluminado */
export const alemDaAlca = (x, z) => { if (x <= 540) return false; const [d, , , lado] = naRua(EIXO_ALCA2, x, z); return lado > 0 || d < MEIA + 0.3; };
export const passouDoLimite = (x, z) => x < limiteOeste(z) || z > limiteSul(x) || z < limiteDeLa(x) || x > 659 || alemDaAlca(x, z);

export function criarAvisoDoLimite() {
  const st = document.createElement('style'); st.textContent = '#emBreve { position: fixed; left: 50%; top: 26%; transform: translate(-50%, 8px); max-width: min(360px, calc(82 * var(--w, 1vw))); box-sizing: border-box; padding: 12px 18px; border-radius: 14px; background: rgba(11,29,58,.86); color: #fff; font: 700 15px/1.35 system-ui, sans-serif; text-align: center; opacity: 0; transition: opacity .3s, transform .3s; pointer-events: none; z-index: 4; } #emBreve.on { opacity: 1; transform: translate(-50%, 0); }';
  const el = document.createElement('div'); el.id = 'emBreve'; el.setAttribute('role', 'status'); el.textContent = AVISO; document.head.append(st); document.body.append(el); let resta = 0;
  return { mostra() { resta = 3.2; el.classList.add('on'); }, atualizar(dt) { if (resta > 0 && (resta -= dt) <= 0) el.classList.remove('on'); }, get aberto() { return resta > 0; } };
}
