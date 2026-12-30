// Guia do parque: o que dá para fazer aqui, um carimbo para cada coisa feita, e uma seta no mapa para quem quer ser guiado (pedido do dono, 30/12/2026: sem prêmio e sem item especial).
// Fica só no aparelho (localStorage 'eco-guia'): não vai para ranking nem para conta. Segredos do parque NÃO entram na lista: quem acha, acha.
import { guarda, guardado } from './painel.js';
import { som } from './corpo.js';

export const GUIA_K = 'eco-guia';
// [chave, nome, como fazer, lugar do mapa grande, x, z, figura, quantas vezes]. Lugar sem x e z: quem chama diz onde é (o cachorro anda)
export const MISSOES = [
  ['skate', 'Skate na pista', 'Faça 1.000 pontos numa volta de skate.', 'Pista de Skate', 43.5, 32.5, 'M4 14c3 4 5 4 8 4h8c3 0 5 0 8-4M10 22.5a2 2 0 1 0 .1 0M22 22.5a2 2 0 1 0 .1 0'],
  ['half', 'Half pipe', 'Desça o half pipe de skate.', 'Half Pipe', 12, 24, 'M3 7h4c0 10 4 16 9 16s9-6 9-16h4M12 13l8-3'],
  ['cestas', 'Três cestas', 'Acerte 3 arremessos na meia quadra.', 'Meia Quadra de Basquete', -20.5, 41, 'M16 4a12 12 0 1 0 .1 0M4 16h24M16 4v24M7.5 7.5c5 5 5 12 0 17M24.5 7.5c-5 5-5 12 0 17', 3],
  ['academia', 'Academia ao ar livre', 'Complete uma série em qualquer aparelho.', 'Academia ao Ar Livre', null, null, 'M9 16h14M9 9v14M23 9v14M5 12v8M27 12v8'],
  ['ruina', 'História da ruína', 'Chegue perto da ruína e toque em “Saiba mais”.', 'Ruína da Ponte Férrea', 29, -10, 'M4 27h24M7 27V13l4-3v6l4-6 3 3v14M22 27V15l4 3v9'],
  ['ponte', 'Outra margem', 'Atravesse a ponte até a margem de lá.', 'Ponte', -42, -80, 'M3 20c5-9 21-9 26 0M3 25h26M9 25v-9.5M16 25V13.5M23 25v-9.5'],
  ['penalti', 'Gol de pênalti', 'Faça um gol de pênalti no campo.', 'Campo de Futebol', null, null, 'M4 24V8h24v16M4 13h24M4 18.5h24M10 8v16M16 8v7M22 8v16M16 19.5a3.5 3.5 0 1 0 .1 0'],
  ['falta', 'Gol de falta', 'No pênalti, toque em “Faltas” e passe da barreira.', 'Campo de Futebol', null, null, 'M5 25c4-16 14-19 22-14M22.5 7.5l4.5 3.5-3.5 4.5M9 27V17M14 27V17M19 27V17'],
  ['bmx', 'Volta de bicicross', 'Complete a pista da largada à chegada.', 'Largada do Bicicross', null, null, 'M8 16.5a5 5 0 1 0 .1 0M24 16.5a5 5 0 1 0 .1 0M8 21.5l5-9h7l4 9M13 12.5l4 9 3-9M20 12.5l-1-4h4'],
  ['ipes', 'Bosque dos Ipês', 'Caminhe até o meio dos ipês.', 'Bosque dos Ipês', 130, 58, 'M16 28V15M16 21l-5-4M16 19l5-4M16 3a6 6 0 0 1 6 5 5 5 0 0 1-1 9.5H11A5 5 0 0 1 10 8a6 6 0 0 1 6-5'],
  ['mergulho', 'Mergulho no lago', 'Corra no deck, pule na água e toque em “Mergulhar”.', 'Deck do Lago', 391, 41, 'M3 24c3-3 5-3 8 0s5 3 8 0 5-3 8 0M22 6a2.5 2.5 0 1 0 .1 0M19 11l-9 2-4 5M12 13l5 5'],
  ['figueira', 'Grande Figueira', 'Descanse embaixo da figueira.', 'Grande Figueira', 463, 23, 'M4 14c0-6 6-10 12-10s12 4 12 10c0 2-2 3-4 3H8c-2 0-4-1-4-3M16 28V16M16 23l-6-6M16 23l6-6M10 28h12'],
  ['agua', 'Água fresca', 'Refresque-se na estação de hidratação.', 'Estação de Hidratação', 507.6, 84.6, 'M16 4c5 7 8 11 8 15a8 8 0 0 1-16 0c0-4 3-8 8-15M12.5 20a4 4 0 0 0 3 4'],
  ['folhas', 'Jardim das Folhas', 'Encontre o jardim no fim do lago.', 'Jardim das Folhas', 536, -152, 'M7 26C4 12 14 5 27 5c0 13-7 22-17 19M7 27c3-8 8-13 14-16'],
  ['eletrica', 'Volta de elétrica', 'Pegue uma elétrica ao lado da ciclovia e ande 100 metros.', null, null, null, 'M7.5 19a4 4 0 1 0 .1 0M25 19a4 4 0 1 0 .1 0M11.500 23h9.5L18 9h-3M20 15l5 6M6 14h7M9 14v5'],
  ['milha', 'Uma milha a pé', 'Corra a volta inteira do parque, da largada até a chegada.', 'Largada da Milha', 337.5, 115.5, 'M20 4.500a2.500 2.500 0 1 0 .1 0M8 13l6-4 5 3-3 7 5 3-1 6M16 19l-3 4H6M19 12l3 4h5'],
  ['pipa', 'Pipa no alto', 'Empine a pipa na beira do lago e passe de 35 metros de altura.', 'Pipa na Beira do Lago', 342, 46, 'M19 3l8 9-9 9-7-9 8-9M18 21c-1 4-5 2-6 5s-4 2-6 3M19 3l-1 18M11 12h16'],
  ['carinho', 'Amigo de quatro patas', 'Faça carinho num cachorro que passeia.', null, null, null, 'M16 16c4 0 8 5 8 8 0 4-5 2-8 2s-8 2-8-2c0-3 4-8 8-8M7 12a2 2.5 0 1 0 .1 0M13 6a2 2.5 0 1 0 .1 0M19 6a2 2.5 0 1 0 .1 0M25 12a2 2.5 0 1 0 .1 0'],
  ['noite', 'Noite no parque', 'Toque em “Anoitecer” e veja as luzes se acenderem.', null, null, null, 'M21 4a12 12 0 1 0 7 17A11 11 0 0 1 21 4M8 5v4M6 7h4'],
].map(([k, nome, como, lugar, x, z, fig, vezes = 1]) => ({ k, nome, como, lugar, x, z, fig, vezes }));
const DE = Object.fromEntries(MISSOES.map((m) => [m.k, m])), CHEGA = { ponte: 9, ipes: 14, figueira: 14, folhas: 22 }; // raio, em metros, em volta do ponto para onde a seta aponta
/** missões que só pedem para chegar no lugar */
export const chegouEm = (x, z) => Object.keys(CHEGA).filter((k) => Math.hypot(x - DE[k].x, z - DE[k].z) < CHEGA[k]);

/** as contas, sem tela. dados = o que estava guardado; mudou(k, novo) quando algo muda */
export function criarCaderno(dados, salva = () => {}, hoje = () => new Date()) {
  const feitos = {}, conta = {}; for (const m of MISSOES) { const d = dados?.feitos?.[m.k], c = dados?.conta?.[m.k]; if (typeof d === 'string' && /^\d{4}-\d\d-\d\d$/.test(d)) feitos[m.k] = d; if (Number.isInteger(c) && c > 0) conta[m.k] = Math.min(c, m.vezes); }
  const C = { feitos, conta, segue: DE[dados?.segue] && !feitos[dados.segue] ? dados.segue : null, get total() { return Object.keys(feitos).length; },
    /** devolve true só quando o carimbo é novo */
    faz(k, n = 1) { if (!DE[k] || feitos[k]) return false; conta[k] = Math.min(DE[k].vezes, (conta[k] || 0) + n); const ok = conta[k] >= DE[k].vezes; if (ok) { const d = hoje(); feitos[k] = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; if (C.segue === k) C.segue = null; } C.guarda(); return ok; },
    seguir(k) { C.segue = DE[k] && !feitos[k] ? k : null; C.guarda(); }, guarda() { salva({ feitos, conta, segue: C.segue }); } };
  return C;
}

// ─── tela ───
const TINTA = ['#b0382c', '#23508e', '#1f6f4a', '#7a3a86', '#a85a12'], MES = ['JAN', 'FEV', 'MAR', 'ABR', 'MAI', 'JUN', 'JUL', 'AGO', 'SET', 'OUT', 'NOV', 'DEZ'];
/** carimbo redondo: nome em cima, data embaixo, figura no meio; sem data = o lugar vazio, em pontilhado */
export function carimbo(m, data, i = 0) {
  const c = data ? TINTA[i % TINTA.length] : '#b9ab90', [a, b, d] = (data || '--').split('-'), giro = data ? [-9, 6, -4, 10, -12, 3][i % 6] : 0, id = `gc${i}${data ? 'c' : 'v'}`;
  return `<svg class="cr" viewBox="0 0 120 120" aria-hidden="true" style="color:${c};transform:rotate(${giro}deg)"><g fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round">${data ? '<circle cx="60" cy="60" r="56" stroke-width="3.5"/><circle cx="60" cy="60" r="37" stroke-width="1.8"/>' : '<circle cx="60" cy="60" r="55" stroke-width="2.5" stroke-dasharray="5 7"/>'}<path d="${m.fig}" transform="translate(33.6 33.6) scale(1.65)" stroke-width="2"/></g>${data ? `<defs><path id="${id}" d="M60 60m-42.5 0a42.5 42.5 0 0 1 85 0"/><path id="${id}b" d="M60 60m-50.5 0a50.5 50.5 0 0 0 101 0"/></defs><g fill="currentColor" font-family="system-ui,sans-serif" font-weight="800" text-anchor="middle"><text font-size="11"${m.nome.length > 15 ? ' textLength="122" lengthAdjust="spacingAndGlyphs"' : ''}><textPath href="#${id}" startOffset="50%">${m.nome.toUpperCase()}</textPath></text><text font-size="10.5" letter-spacing="1.5"><textPath href="#${id}b" startOffset="50%">${+d} ${MES[b - 1]} ${a}</textPath></text></g>` : ''}</svg>`;
}
const CSS = `#gB { position: fixed; left: calc(14px + var(--sl)); top: calc(max(14px, var(--st)) + 168px); width: 138px; height: 34px; display: flex; align-items: center; justify-content: center; gap: 6px; padding: 0; border: 2px solid rgba(255,255,255,.85); border-radius: 17px; background: rgba(20,32,48,.82); color: #fff; font: 800 12px system-ui, sans-serif; z-index: 3; touch-action: manipulation; } #gB b { color: #ffd21f; font-variant-numeric: tabular-nums; }
#gS { display: none; position: fixed; left: calc(14px + var(--sl)); top: calc(max(14px, var(--st)) + 207px); width: 138px; text-align: center; color: #fff; font: 700 12px/1.25 system-ui, sans-serif; text-shadow: 0 1px 4px rgba(0,0,0,.85); pointer-events: none; } #gS b { display: block; color: #ffd21f; font-size: 14px; } #gS.on { display: block; } html.deitada #gB { height: 30px; top: calc(max(14px, var(--st)) + 162px); }
@media (max-height: 519px) { #gN { top: 12%; } html.deitada #gS { left: calc(166px + var(--sl)); top: calc(max(14px, var(--st)) + 146px); width: auto; max-width: 30vw; text-align: left; } html.deitada #gS b { display: inline; margin-right: 5px; } }
body.noSkate #gB, body.noJogo #gB, body.foto #gB, body.noSkate #gS, body.noJogo #gS { display: none; }
#gC { display: none; position: fixed; inset: 0; z-index: 6; box-sizing: border-box; padding: max(10px, var(--st)) calc(10px + var(--sr)) max(10px, var(--sb)) calc(10px + var(--sl)); background: rgba(8,18,34,.72); align-items: center; justify-content: center; } #gC.abre { display: flex; }
#gC > div { position: relative; width: min(980px, 100%); max-height: 100%; box-sizing: border-box; overflow-y: auto; -webkit-overflow-scrolling: touch; padding: 20px 22px 22px; border-radius: 16px; background: #fbf6ea; color: #2b2620; font: 500 14px/1.4 system-ui, sans-serif; box-shadow: 0 14px 44px rgba(0,0,0,.45); }
#gC h2 { margin: 0 52px 2px 0; font: 800 23px/1.2 system-ui, sans-serif; color: #7a3b1e; } #gC > div > p { margin: 0 52px 14px 0; color: #6b5f4d; } #gC ul { list-style: none; margin: 0; padding: 0; display: grid; grid-template-columns: repeat(auto-fill, minmax(min(280px, 100%), 1fr)); gap: 10px; }
#gC li { display: grid; grid-template-columns: 92px 1fr; gap: 12px; align-items: center; padding: 10px 12px; border: 1px solid #e6dac0; border-radius: 12px; background: #fffdf6; } #gC li.segue { border-color: #d98a12; box-shadow: 0 0 0 2px #f2b134; } .cr { width: 92px; height: 92px; display: block; } #gC li.ok .cr { opacity: .92; mix-blend-mode: multiply; }
#gC h3 { margin: 0 0 2px; font: 800 15px/1.25 system-ui, sans-serif; } #gC li p { margin: 0; color: #5c5243; font-size: 13px; } #gC li div div { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 7px; } #gC li button { min-height: 34px; padding: 0 12px; border: 0; border-radius: 17px; background: #7a3b1e; color: #fff; font: 800 12.5px system-ui, sans-serif; cursor: pointer; } #gC li button.b { background: #eadfca; color: #4a3a26; }
#gX { position: sticky; float: right; top: 0; width: 44px; height: 44px; border: 0; border-radius: 50%; background: #eadfca; color: #2b2620; font-size: 18px; cursor: pointer; } #gC button:focus-visible, #gB:focus-visible { outline: 3px solid #d98a12; outline-offset: 2px; }
#gN { position: fixed; left: 50%; top: 30%; z-index: 7; width: 148px; margin-left: -74px; pointer-events: none; opacity: 0; } #gN .cr { width: 148px; height: 148px; background: #fbf6ea; border-radius: 50%; box-shadow: 0 6px 24px rgba(0,0,0,.45); } #gN.vai { animation: gN 2.6s both; } @keyframes gN { 0% { opacity: 0; transform: scale(1.9); } 9% { opacity: 1; transform: scale(.94); } 14%, 84% { opacity: 1; transform: scale(1); } 100% { opacity: 0; transform: scale(1) translateY(-14px); } }
@media (prefers-reduced-motion: reduce) { #gN.vai { animation-name: gR; } @keyframes gR { 0%, 100% { opacity: 0; } 10%, 85% { opacity: 1; } } }`;

/** onde(m) = [x, z] do lugar agora, ou null; ir(m) = leva até lá, ou null quando não há para onde ir */
export function criarGuia({ onde, ir, aviso = () => {}, mudo = () => false, livre = () => true, dados = guardado(GUIA_K) }) {
  const C = criarCaderno(dados, (d) => guarda(GUIA_K, d)), st = document.createElement('style'); st.textContent = CSS; document.head.append(st);
  const bt = document.createElement('button'), seg = document.createElement('div'), cx = document.createElement('div'), novo = document.createElement('div'); bt.id = 'gB'; seg.id = 'gS'; cx.id = 'gC'; novo.id = 'gN'; cx.innerHTML = '<div role="dialog" aria-modal="true" aria-labelledby="gT"><button id="gX" aria-label="Fechar">✕</button><h2 id="gT">Guia do parque</h2><p></p><ul></ul></div>'; document.body.append(bt, seg, cx, novo);
  const fila = []; let mostrando = 0;
  const botao = () => { bt.innerHTML = `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 4h11a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3zM5 17a3 3 0 0 1 3-3h11M9 8h6"/></svg>Guia <b>${C.total}/${MISSOES.length}</b>`; bt.setAttribute('aria-label', `Guia do parque: ${C.total} de ${MISSOES.length} carimbos`); };
  const lista = () => { const n = C.total, T = MISSOES.length; cx.querySelector('p').textContent = n === T ? 'Caderno completo: você conheceu o parque inteiro!' : `${n} de ${T} carimbos. Escolha uma missão e siga a seta amarela do mapa.`; cx.querySelector('ul').innerHTML = MISSOES.map((m, i) => { const d = C.feitos[m.k], q = m.vezes > 1 && !d ? ` <b>${C.conta[m.k] || 0} de ${m.vezes}</b>` : ''; return `<li class="${d ? 'ok' : ''} ${C.segue === m.k ? 'segue' : ''}">${carimbo(m, d, i)}<div><h3>${m.nome}</h3><p>${m.como}${q}</p>${d || m.k === 'noite' ? '' : `<div><button data-g="${m.k}">${C.segue === m.k ? 'Parar guia' : 'Me guie'}</button>${m.lugar ? `<button class="b" data-i="${m.k}">Ir direto</button>` : ''}</div>`}</div></li>`; }).join(''); };
  const abre = () => { if (!livre()) return; lista(); cx.classList.add('abre'); cx.firstChild.scrollTop = 0; cx.querySelector('#gX').focus({ preventScroll: true }); }, fecha = () => cx.classList.remove('abre');
  bt.addEventListener('click', () => { bt.blur(); abre(); }); cx.addEventListener('click', (e) => { const { g, i } = e.target.dataset; if (e.target === cx || e.target.id === 'gX') fecha(); else if (g) { const para = C.segue === g; C.seguir(para ? null : g); if (para) lista(); else { fecha(); aviso(DE[g].nome); } anda(0); } else if (i) { fecha(); C.seguir(i); ir(DE[i]); } });
  addEventListener('keydown', (e) => { if (e.code === 'Escape') fecha(); else if (e.code === 'KeyG' && !e.repeat) { if (api.aberto) fecha(); else abre(); } });
  const bum = () => { if (!mudo()) { som(95, 0.5, 0.13, 'sine', 0.5); som(0, 0.2, 0.05); } };
  function proximo() { if (mostrando > 0 || !fila.length || document.querySelector('#mR.on, #dR.on, body.naMilha')) return; /* o tempo da milha se lê primeiro */ const k = fila.shift(), i = MISSOES.indexOf(DE[k]); mostrando = 2.7; novo.innerHTML = carimbo(DE[k], C.feitos[k], i); novo.classList.remove('vai'); void novo.offsetWidth; novo.classList.add('vai'); setTimeout(bum, 210); if (C.total === MISSOES.length && !fila.length) setTimeout(() => aviso('Guia do parque completo!'), 2600); }
  let alvo = null;
  function anda(dt, x, z) { if ((mostrando -= dt) <= 0) proximo(); if (x === undefined) return; const m = C.segue && DE[C.segue], p = m && onde(m); alvo = p || null; seg.classList.toggle('on', !!m); if (m) { const d = p ? Math.hypot(p[0] - x, p[1] - z) : null, t = `<b>${d === null ? '' : d < 12 ? 'É aqui!' : Math.round(d / 5) * 5 + ' m'}</b>${m.nome}${m.vezes > 1 ? ` · ${C.conta[m.k] || 0} de ${m.vezes}` : ''}`; if (seg.dataset.t !== t) { seg.dataset.t = t; seg.innerHTML = t; } } }
  const api = { C, abre, fecha, get aberto() { return cx.classList.contains('abre'); }, get alvo() { return alvo; }, atualizar: anda,
    /** fez a missão; quieto = já estava feita antes de o guia existir */
    faz(k, n = 1, quieto = false) { if (!C.faz(k, n)) return false; botao(); if (api.aberto) lista(); if (!quieto) fila.push(k); return true; } };
  botao(); return api;
}

/** seta amarela no mapa redondo (264 px, raio 132): em cima do lugar, ou na beira apontando para ele */
export function setaDoGuia(g, dx, dz, giro, escala) {
  const c = Math.cos(-giro), s = Math.sin(-giro), x = (dx * c - dz * s) * escala, y = (dx * s + dz * c) * escala, d = Math.hypot(x, y), longe = d > 108, k = longe ? 108 / d : 1;
  g.save(); g.translate(132 + x * k, 132 + y * k); g.fillStyle = '#ffd21f'; g.strokeStyle = '#10233f'; g.lineWidth = 4; g.lineJoin = 'round'; g.beginPath(); if (longe) { g.rotate(Math.atan2(y, x)); g.moveTo(18, 0); g.lineTo(-9, 14); g.lineTo(-4, 0); g.lineTo(-9, -14); } else g.arc(0, 0, 10, 0, 7); g.closePath(); g.stroke(); g.fill(); g.restore();
}
