// Botão "Manobras" do skate: abre a lista de como se faz cada uma e segura o jogo enquanto está aberta. Usado nas duas pistas.
const LISTA = [
  ['No Comply', 'segure Pular, toque ↑ e solte'], ['Boneless', 'segure Pular, toque ↑ ↑ e solte (sobe mais)'], ['Nollie', 'segure Pular, puxe ↓ e solte'],
  ['Wallride', 'no ar, chegue de lado numa parede e aperte Desliza'], ['Wallplant', 'no ar, chegue de frente numa parede e aperte Desliza'], ['Sair da parede', 'segure e solte Pular'],
  ['De uma rampa à outra', 'suba reto na curva e, no ar, toque ↑'], ['Vãos', 'pule de uma peça para outra: os que têm nome valem pontos']];
const CSS = `#skM { position: fixed; left: calc(16px + var(--sl, 0px)); top: calc(max(12px, var(--st)) + 104px); border: 0; border-radius: 12px; padding: 8px 12px; background: rgba(11,29,58,.7); } #skH { display: none; position: fixed; inset: 0; place-items: center; background: rgba(8,18,34,.62); z-index: 6; } #skH > div { background: #10233f; border-radius: 20px; padding: 16px 20px; width: min(420px, calc(88 * var(--w))); max-height: calc(92 * var(--h)); overflow-y: auto; box-sizing: border-box; text-shadow: none; } #skH h2 { margin: 0 0 8px; font-size: 19px; text-align: center; } #skH dl { margin: 0 0 12px; font: 600 13.5px/1.35 system-ui, sans-serif; } #skH dt { color: #ffd21f; font-weight: 800; } #skH dd { margin: 0 0 7px; } #skH button { display: block; margin: 0 auto; border: 0; border-radius: 13px; padding: 12px 22px; background: #ff7a2f; font-size: 14px; } @media (max-height: 460px) { #skH > div { width: min(640px, calc(88 * var(--w))); } #skH dl { columns: 2; column-gap: 22px; } #skH dl div { break-inside: avoid; } }`;
export function criarAjuda(el) {
  const st = document.createElement('style'); st.textContent = CSS; document.head.append(st);
  el.insertAdjacentHTML('beforeend', `<button id="skM">Manobras</button><div id="skH"><div><h2>Como fazer as manobras</h2><dl>${LISTA.map(([n, t]) => `<div><dt>${n}</dt><dd>${t}</dd></div>`).join('')}</dl><button>Voltar a andar</button></div></div>`);
  const h = el.querySelector('#skH'), api = { aberta: false, mostra(v) { api.aberta = v; h.style.display = v ? 'grid' : 'none'; } };
  el.querySelector('#skM').addEventListener('click', (e) => { api.mostra(true); e.currentTarget.blur(); }); h.addEventListener('click', (e) => { if (e.target === h || e.target.tagName === 'BUTTON') { api.mostra(false); document.activeElement?.blur?.(); } });
  return api;
}
