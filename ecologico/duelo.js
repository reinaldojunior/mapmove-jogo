// Disputas entre duas pessoas que estão no parque ao mesmo tempo (pedido do dono, 30/12/2026): pênaltis, faltas, pontos no skate, pontos no bicicross, uma milha a pé, lado a lado, e reger a mesma música.
// Uma convida quem estiver no parque; a primeira que aceita joga. Só diversão: nada é gravado, não vai para ranking nem para conta. Viaja só o lance e o placar, sem nome (juntos-rede.js).
export const JOGOS = { penalti: { nome: 'Disputa de pênaltis', curto: 'pênaltis' }, falta: { nome: 'Disputa de faltas', curto: 'faltas' }, skate: { nome: 'Skate: mais pontos em 2 minutos', curto: 'skate' }, bmx: { nome: 'Bicicross: mais pontos numa volta', curto: 'bicicross' }, milha: { nome: '1 milha a pé', curto: 'milha' }, reger: { nome: 'Reger: quem marca melhor o tempo', curto: 'regência' } };
const FALAS = ['convida', 'cancela', 'aceita', 'vale', 'nao', 'sai', 'chute', 'defesa', 'placar'], idBom = (i) => typeof i === 'string' && /^[a-z0-9]{10}$/.test(i);
export const CONVITE = 25, RESPOSTA = 6, CADA = 5, EXTRAS = 3; // s que o convite dura; s de espera depois de aceitar; chutes de cada um; rodadas a mais se empatar
/** nada do que chega é de confiança: fora de medida vira null */
export function lerFala(d) { if (!d || !FALAS.includes(d.c) || !Object.hasOwn(JOGOS, d.j) || !(d.p === null || idBom(d.p))) return null; const n = d.n ?? []; if (!Array.isArray(n) || n.length > 6 || !n.every((k) => typeof k === 'number' && Number.isFinite(k) && Math.abs(k) < 1e7)) return null; return { c: d.c, j: d.j, p: d.p, n }; }

/** quem ganhou a série de chutes: L[k] = foi gol; os pares são de quem convidou. null = ainda não acabou; 0, 1 ou 'empate' */
export function vencedorDosChutes(L) {
  const g = [0, 0], b = [0, 0]; L.forEach((v, k) => { b[k % 2]++; if (v) g[k % 2]++; }); if (b[0] <= CADA && b[1] <= CADA) { const falta = [CADA - b[0], CADA - b[1]]; if (g[0] > g[1] + falta[1]) return 0; if (g[1] > g[0] + falta[0]) return 1; if (falta[0] || falta[1]) return null; }
  if (b[0] !== b[1]) return null; return g[0] !== g[1] ? +(g[1] > g[0]) : b[0] >= CADA + EXTRAS ? 'empate' : null;
}
/** pontos do bicicross na disputa */
export const PONTOS_BMX = { boa: 200, perfeito: 300, pousou: 100, pesado: 0 }; export const bonusDoTempo = (t) => Math.max(0, Math.round((75 - t) * 40));

/** o combinado entre os dois aparelhos, sem tela. manda(fala); ouve: { convite, some, comecou, fala, acabou } */
export function criarDuelo({ id, manda, ouve = {} }) {
  const D = { fase: 'nada', jogo: null, com: null, meu: 0, t: 0, fala }; let repetiu = false;
  function fala(c, n = [], p = D.com) { manda({ c, j: D.jogo, p, n }); }
  const zera = () => { D.fase = 'nada'; D.jogo = D.com = null; D.t = 0; }, comeca = (meu) => { D.fase = 'jogando'; D.meu = meu; D.t = 0; ouve.comecou?.(D); };
  return Object.assign(D, {
    convida(jogo) { if (D.fase === 'jogando' || D.fase === 'aceitei') return false; if (D.fase === 'convidado') ouve.some?.(); D.fase = 'convidei'; D.jogo = jogo; D.com = null; D.t = 0; repetiu = false; fala('convida', [], null); return true; },
    aceita() { if (D.fase !== 'convidado') return; D.fase = 'aceitei'; D.t = 0; fala('aceita'); }, recusa() { if (D.fase === 'convidado') { zera(); ouve.some?.(); } },
    /** desistir: do convite ou no meio do jogo */
    sai() { if (D.fase === 'nada') return; if (D.fase === 'convidei') fala('cancela', [], null); else if (D.fase !== 'convidado') fala('sai'); zera(); }, fim() { zera(); },
    saiu(i) { if (i !== D.com) return; const f = D.fase; if (f === 'jogando') { zera(); ouve.acabou?.('saiu'); } else if (f === 'convidado' || f === 'aceitei') { zera(); ouve.some?.(f === 'aceitei' ? 'saiu' : ''); } },
    recebe(i, d) {
      const q = lerFala(d); if (!q || !idBom(i) || i === id) return; const { c, j, n } = q, meu = q.p === id;
      if (c === 'convida') { if (D.fase === 'nada') { D.fase = 'convidado'; D.jogo = j; D.com = i; D.t = 0; ouve.convite?.(j); } else if (D.fase === 'convidei' && j === D.jogo && id < i) { D.fase = 'aceitei'; D.com = i; D.t = 0; fala('aceita'); } /* os dois convidaram juntos: um deles aceita */ else if (D.fase === 'convidado' && i === D.com) D.t = 0; return; }
      if (c === 'aceita' && meu) { if (D.fase === 'convidei' && j === D.jogo) { D.com = i; fala('vale'); comeca(0); } else manda({ c: 'nao', j, p: i, n: [] }); return; }
      if (i !== D.com) return; if (c === 'vale') { if (meu && D.fase === 'aceitei') comeca(1); else if (!meu && (D.fase === 'convidado' || D.fase === 'aceitei')) { const f = D.fase; zera(); ouve.some?.(f === 'aceitei' ? 'tarde' : ''); } return; }
      if (c === 'cancela' || (c === 'nao' && meu)) { const f = D.fase; if (f === 'convidado' || f === 'aceitei') { zera(); ouve.some?.(f === 'aceitei' ? 'tarde' : ''); } return; }
      if (D.fase !== 'jogando' || !meu) return; if (c === 'sai') D.saiu(i); else if (c === 'chute' || c === 'defesa' || c === 'placar') ouve.fala?.(c, n);
    },
    anda(dt) { if (D.fase === 'nada' || D.fase === 'jogando') return; D.t += dt; if (D.fase === 'convidei') { if (!repetiu && D.t > 9) { repetiu = true; fala('convida', [], null); } if (D.t > CONVITE) { fala('cancela', [], null); zera(); ouve.some?.('ninguem'); } } else if (D.fase === 'convidado' && D.t > CONVITE) { zera(); ouve.some?.(); } else if (D.fase === 'aceitei' && D.t > RESPOSTA) { zera(); ouve.some?.('tarde'); } } });
}

// ─── tela: o convite, o placar dos dois e o resultado ───
const num = (n) => Math.round(n).toLocaleString('pt-BR'), CSS = `#dC, #dR { display: none; position: fixed; left: 50%; transform: translateX(-50%); z-index: 7; width: min(330px, calc(100% - 28px)); box-sizing: border-box; padding: 14px 16px 15px; border-radius: 16px; background: rgba(11,29,58,.94); color: #fff; text-align: center; font: 600 14px/1.35 system-ui, sans-serif; box-shadow: 0 8px 30px rgba(0,0,0,.45); overflow: hidden; } #dC { top: 21%; } #dR { top: 24%; } #dC.on, #dR.on { display: block; }
#dC b, #dR b { display: block; font-size: 18px; font-weight: 800; margin: 1px 0 11px; } #dR b { font-size: 25px; margin: 0 0 2px; color: #ffd21f; } #dR p { margin: 0 0 12px; font-size: 16px; font-variant-numeric: tabular-nums; } #dC button, #dR button { min-height: 44px; padding: 0 18px; margin: 0 3px; border: 0; border-radius: 13px; background: #188c42; color: #fff; font: 800 14.5px system-ui, sans-serif; touch-action: manipulation; } #dC button.b, #dR button.b { background: #2b4a78; } #dC i { position: absolute; left: 0; bottom: 0; height: 4px; width: 100%; background: #ffd21f; transform-origin: left; }
#dP { display: none; position: fixed; left: 50%; top: max(10px, var(--st)); transform: translateX(-50%); z-index: 5; padding: 6px 14px; border-radius: 14px; background: rgba(11,29,58,.78); color: #fff; font: 700 12px/1.2 system-ui, sans-serif; text-align: center; white-space: nowrap; pointer-events: none; } #dP.on { display: block; } #dP b { font-size: 19px; font-weight: 800; font-variant-numeric: tabular-nums; } body.noSkate #dP.on, body.noJogo #dP.on { top: calc(max(12px, var(--st)) + 150px); } html.deitada body.noSkate #dP.on, html.deitada body.noJogo #dP.on { top: calc(max(12px, var(--st)) + 38px); } body.emDuelo #skD, body.emDuelo #skV { display: none; } #dC button:focus-visible, #dR button:focus-visible { outline: 3px solid #ffd21f; outline-offset: 2px; }`;
export function criarTelaDoDuelo({ aceita, recusa, revanche, fecha }) {
  const st = document.createElement('style'), [C, R, P] = ['dC', 'dR', 'dP'].map((id) => { const e = document.createElement('div'); e.id = id; e.setAttribute('role', 'status'); return e; }); st.textContent = CSS; document.head.append(st); document.body.append(C, R, P);
  C.addEventListener('click', (e) => { const f = e.target.dataset.f; if (f === 'sim') aceita(); else if (f === 'nao') recusa(); }); R.addEventListener('click', (e) => { const f = e.target.dataset.f; if (!f) return; R.classList.remove('on'); if (f === 'de-novo') revanche(); else fecha?.(); });
  return { convite(j) { C.innerHTML = `Alguém no parque desafia você<b>${JOGOS[j].nome}</b><button data-f="sim">Aceitar</button><button data-f="nao" class="b">Agora não</button><i></i>`; C.classList.add('on'); }, tempo(k) { const i = C.querySelector('i'); if (i) i.style.transform = `scaleX(${Math.max(0, k)})`; }, some() { C.classList.remove('on'); }, get convidando() { return C.classList.contains('on'); },
    placar(a, b) { if (a === null) { P.classList.remove('on'); return; } P.classList.add('on'); const t = `Você <b>${num(a)} × ${num(b)}</b> Rival`; if (P.dataset.t !== t) { P.dataset.t = t; P.innerHTML = t; } },
    resultado(titulo, linha, outra = true) { P.classList.remove('on'); R.innerHTML = `<b></b><p></p>${outra ? '<button data-f="de-novo">Revanche</button>' : ''}<button data-f="fecha" class="b">Fechar</button>`; R.querySelector('b').textContent = titulo; R.querySelector('p').textContent = linha; R.classList.add('on'); }, limpa() { for (const e of [C, R, P]) e.classList.remove('on'); }, num };
}
