// Quem está no parque ao mesmo tempo: o que um aparelho conta ao outro. Só contas, sem tela (testado em test/ecologicoJuntos.test.js).
// Viaja: um número sorteado na hora, o personagem com os itens, onde está, para onde anda e o gesto. Nunca nome, conta, e-mail ou texto livre.
export const MODO = { solto: 0, ar: 1, agua: 2, skate: 3, parado: 4, oculto: 5, eletrica: 6 };
export const GESTOS = { aceno: { t: 'Acenar', dura: 2.6 }, toca: { t: 'Toca aqui', dura: 6 }, bate: { t: '', dura: 1.1 } };
export const PERTO = 2.6, MAIOR = 24, LOTA = 6, GRUPOS = 1, PARADO = 120; // m para o "toca aqui"; quantas pessoas se guarda no máximo; gente por grupo e grupos (freio: o limite grátis é dividido com o Portal); segundos parado até desligar sozinho
export const novoId = (sorte = Math.random) => Array.from({ length: 10 }, () => 'abcdefghijkmnpqrstuvwxyz23456789'[Math.floor(sorte() * 32)]).join('');

// ─── economia de mensagens: o plano grátis passa 100 por segundo, contando quem manda e cada um que recebe ───
// com n pessoas mandando a cada t segundos são n² / t mensagens por segundo; ficamos em 20
export const intervalo = (n) => Math.max(0.25, n * n / 20), sinal = (n) => (n < 2 ? 30 : Math.max(12, n * n / 3)), sumiu = (n) => sinal(n) * 2.5 + 3;
// onde a pessoa deve estar t segundos depois da última notícia; quem manda e quem recebe fazem a mesma conta
export const PREVE = 2.5;
export function previsto([x, y, z, ang, v, m], t) { const d = m === MODO.solto || m === MODO.ar || m === MODO.skate || m === MODO.agua || m === MODO.eletrica ? v * Math.max(0, Math.min(PREVE, t)) : 0; return [x + Math.sin(ang) * d, y, z - Math.cos(ang) * d]; }
const volta = (a) => ((a + Math.PI) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI) - Math.PI;
export const curto = (e) => e.map((k, i) => (i === 5 ? k : Math.round(k * 100) / 100));
// só manda quando o que os outros estão vendo já não serve
export function criarEnvio(sorte = Math.random) {
  let ult = null, quando = -99, solto = 1; // solto: cada envio espera um pouco mais ou um pouco menos, para os aparelhos não falarem em coro
  return { zera() { ult = null; quando = -99; }, precisa(agora, e, n) {
    if (n < 2) return false; const t = agora - quando; if (!ult) return true; if (t < intervalo(n) * solto) return false; if (t > sinal(n) * solto) return true;
    const p = previsto(ult, t); return e[5] !== ult[5] || Math.hypot(e[0] - p[0], e[2] - p[2]) > 0.3 || (e[5] === MODO.skate && Math.abs(e[1] - p[1]) > 0.3) || Math.abs(volta(e[3] - ult[3])) > 0.3 || (e[4] > 0.25) !== (ult[4] > 0.25) || (e[4] > 3.4) !== (ult[4] > 3.4) || (e[4] > 0.25 && t > PREVE - 0.3);
  }, mandou(agora, e) { ult = e; quando = agora; solto = 0.8 + sorte() * 0.4; } };
}

// ─── nada do que chega é de confiança: fora de medida, vai para o lixo ───
const num = (k) => typeof k === 'number' && Number.isFinite(k), idBom = (i) => typeof i === 'string' && /^[a-z0-9]{10}$/.test(i);
export function lerEstado(e, L) { if (!Array.isArray(e) || e.length !== 6 || !e.every(num)) return null; const [x, y, z, ang, v, m] = e; if (x < L.x0 || x > L.x1 || z < L.z0 || z > L.z1 || y < -8 || y > 40 || v < 0 || v > 16 || Math.abs(ang) > 1e4 || !Object.values(MODO).includes(m)) return null; return [x, y, z, ang, v, m]; }
export function lerCorpo(q, v, catalogo) { const p = typeof q === 'string' && Object.hasOwn(catalogo.pers, q) ? q : 'portal', bons = catalogo.itens(p); return { id: p, itens: [...new Set(Array.isArray(v) ? v.slice(0, 8) : [])].filter((k) => typeof k === 'string' && Object.hasOwn(bons, k)) }; }

// ─── a roda de quem está no parque ───
// manda(tipo, dados): entrega aos outros. ouve: { chegou, saiu, gesto }
export function criarRoda({ id = novoId(), limites, catalogo, corpo, manda, ouve = {}, sorte = Math.random }) {
  const G = new Map(), envio = criarEnvio(sorte), conta = new Map(); let agora = 0, responde = null, estado = null, batida = 0, perguntou = -99, ligada = false;
  const n = () => G.size + 1, ola = (r) => { if (!estado) return; manda('oi', { i: id, q: corpo.id, v: corpo.itens, e: curto(estado), r }); envio.mandou(agora, estado); batida = agora; };
  const tira = (i) => { const p = G.get(i); if (p) { G.delete(i); ouve.saiu?.(p); } };
  function cheio(i) { const c = conta.get(i) || { t: agora, k: 0 }; if (agora - c.t > 1) { c.t = agora; c.k = 0; } c.k++; if (conta.size > 200) conta.clear(); conta.set(i, c); return c.k > 12; } // quem manda demais é ignorado
  return { id, G, get n() { return n(); },
    entra(e) { ligada = true; estado = e; envio.zera(); ola(1); },
    sai() { if (ligada) manda('x', { i: id }); ligada = false; responde = null; for (const i of [...G.keys()]) tira(i); },
    recebe(tipo, d) {
      if (!ligada || !d || typeof d !== 'object' || !idBom(d.i) || d.i === id || cheio(d.i)) return;
      if (tipo === 'x') { tira(d.i); return; }
      const p = G.get(d.i);
      if (tipo === 'oi') {
        const e = lerEstado(d.e, limites); if (!e) return; if (d.r === 1) responde ??= agora + 0.1 + sorte() * Math.min(1.5, n() * 0.15); // cada um responde numa hora, para não falarem todos juntos
        if (p) { p.e = e; p.t = agora; return; } if (G.size >= MAIOR) return; const novo = { i: d.i, corpo: lerCorpo(d.q, d.v, catalogo), e, t: agora, gesto: null }; G.set(d.i, novo); ouve.chegou?.(novo); return;
      }
      if (!p) { if (agora - perguntou > 3) { perguntou = agora; ola(1); } return; } // chegou notícia de quem não se apresentou
      if (tipo === 'a') { const e = lerEstado(d.e, limites); if (e) { p.e = e; p.t = agora; } }
      else if (tipo === 'g' && typeof d.g === 'string' && Object.hasOwn(GESTOS, d.g)) { p.t0 = agora; p.gesto = { g: d.g, t: agora, p: idBom(d.p) ? d.p : null }; const e = lerEstado(d.e, limites); if (e) { p.e = e; p.t = agora; } ouve.gesto?.(p); }
      else if (tipo === 'd') ouve.duelo?.(d.i, d); // disputa: quem confere o que veio é duelo.js
    },
    fala(d) { if (ligada && G.size) manda('d', { i: id, ...d }); },
    gesto(g, p = null) { if (ligada && estado && G.size) { manda('g', { i: id, g, p, e: curto(estado) }); envio.mandou(agora, estado); batida = agora; } },
    anda(dt, e) {
      agora += dt; if (!ligada) return; estado = e; for (const [i, p] of G) if (agora - p.t > sumiu(n())) tira(i);
      if (responde !== null && agora >= responde) { responde = null; ola(0); return; }
      if (G.size ? envio.precisa(agora, e, n()) : agora - batida > sinal(1)) { if (G.size) manda('a', { i: id, e: curto(e) }); else { ola(1); return; } envio.mandou(agora, e); batida = agora; }
    },
    get agora() { return agora; } };
}

// ─── os dois jeitos de entregar: abas do mesmo aparelho (teste) e internet ───
export function porAbas(recebe, pronto, grupo = 1) { const c = new BroadcastChannel('parque-ecologico-' + grupo); c.onmessage = ({ data }) => recebe(data?.t, data?.d); queueMicrotask(() => pronto(true)); return { manda: (t, d) => c.postMessage({ t, d }), fecha: () => c.close() }; }
export async function porInternet({ url, chave, canal = 'parque' }, recebe, pronto, grupo = 1) {
  const { createClient } = await import('@supabase/supabase-js'); // só baixa quando liga; projeto separado, sem login nem dados do jogo
  const sb = createClient(url, chave, { auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false, storageKey: 'parque-juntos' } }), c = sb.channel(`eco-${canal}-${grupo}`, { config: { broadcast: { self: false, ack: false } } }); let vale = false;
  for (const t of ['oi', 'a', 'g', 'd', 'x']) c.on('broadcast', { event: t }, ({ payload }) => recebe(t, payload)); c.subscribe((s) => { const v = s === 'SUBSCRIBED'; if (v !== vale) { vale = v; pronto(v); } });
  return { manda: (t, d) => { if (vale) c.send({ type: 'broadcast', event: t, payload: d }); }, fecha: () => { vale = false; sb.removeAllChannels(); sb.realtime.disconnect(); } };
}
