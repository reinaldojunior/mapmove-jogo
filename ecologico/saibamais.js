// "Saiba mais": perto da ruína aparece um botão, e ele abre um cartão com a história do lugar (pedido do dono: nada de placa no chão).
// FONTES dos fatos (consultadas em dezembro de 2026): Prefeitura de Indaiatuba (turismo), Museu Ferroviário/FIEC e estacoesferroviarias.com.br. Sobre a ponte em si não achamos documento: o texto diz isso. Data ou nome novo só entra com fonte.
import { RUINA } from './ruina.js';

export const HISTORIAS = { ruina: { em: [RUINA.x, RUINA.z], raio: 29, rotulo: '📖 Saiba mais', titulo: 'Ruína da Ponte Férrea', linhas: [
  ['', 'Estas pedras no meio do lago são lembradas como a antiga ponte férrea, do tempo em que o trem fazia parte da vida da cidade.'],
  ['1873', 'A Companhia Ytuana de Estradas de Ferro chega a Indaiatuba.'],
  ['1892', 'A Ytuana se une à Companhia Sorocabana.'],
  ['1911', 'A Sorocabana constrói a estação que hoje é o Museu Ferroviário.'],
  ['1990', 'Os trilhos são retirados da cidade.'],
  ['1992', 'É inaugurado o Parque Ecológico, em volta do Córrego do Barnabé.'],
  ['', 'Ainda falta descobrir: em que ano a ponte foi feita e quando deixou de ser usada. Sabe a história? Conte para o Museu Ferroviário.']] } };
export const historiaPerto = (x, z) => Object.keys(HISTORIAS).find((n) => Math.hypot(x - HISTORIAS[n].em[0], z - HISTORIAS[n].em[1]) < HISTORIAS[n].raio) || null;
const CSS = `#saiba { display: none; position: fixed; inset: 0; z-index: 6; align-items: center; justify-content: center; padding: 14px; box-sizing: border-box; background: rgba(8,18,34,.45); } #saiba.abre { display: flex; }
#saiba > div { position: relative; width: min(520px, 100%); max-height: 100%; overflow-y: auto; box-sizing: border-box; padding: 22px 24px 20px; border-radius: 18px; background: #fbf6ea; color: #2b2620; font: 500 15px/1.5 system-ui, sans-serif; box-shadow: 0 14px 44px rgba(0,0,0,.45); }
#saiba h2 { margin: 0 44px 10px 0; font: 800 22px/1.2 system-ui, sans-serif; color: #7a3b1e; } #saiba p { margin: 0 0 8px; } #saiba p.ano { display: grid; grid-template-columns: 58px 1fr; } #saiba b { color: #b0532a; font-variant-numeric: tabular-nums; } #saiba p:last-of-type { margin: 12px 0 0; padding-top: 10px; border-top: 1px solid #ddd0b8; font-size: 13.5px; }
#saiba button { position: absolute; right: 12px; top: 12px; width: 44px; height: 44px; border: 0; border-radius: 50%; background: #eadfca; color: #2b2620; font-size: 18px; cursor: pointer; }`;
export function criarSaibaMais() {
  const st = document.createElement('style'), el = document.createElement('div'); st.textContent = CSS; document.head.append(st); el.id = 'saiba'; el.innerHTML = '<div role="dialog" aria-modal="true" aria-labelledby="saibaT"><h2 id="saibaT"></h2><section></section><button aria-label="Fechar">✕</button></div>'; document.body.append(el); const x = el.querySelector('button');
  const fecha = () => el.classList.remove('abre'), abre = (n) => { const H = HISTORIAS[n]; el.querySelector('h2').textContent = H.titulo; el.querySelector('section').replaceChildren(...H.linhas.map(([ano, t]) => { const p = document.createElement('p'); if (ano) { p.className = 'ano'; const b = document.createElement('b'), s = document.createElement('span'); b.textContent = ano; s.textContent = t; p.append(b, s); } else p.textContent = t; return p; })); el.classList.add('abre'); el.firstChild.scrollTop = 0; x.focus({ preventScroll: true }); };
  x.addEventListener('click', fecha); el.addEventListener('click', (e) => { if (e.target === el) fecha(); }); addEventListener('keydown', (e) => { if (e.code === 'Escape') fecha(); });
  return { abre, fecha, get aberto() { return el.classList.contains('abre'); }, perto(px, pz) { const n = historiaPerto(px, pz); return n ? { rotulo: HISTORIAS[n].rotulo, fn: () => abre(n) } : null; } };
}
