// Pessoas juntas no parque: conversa entre aparelhos, economia de mensagens e lixo que chega pela rede
import { test } from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs';
import { criarRoda, curto, GESTOS, GRUPOS, intervalo, LOTA, lerCorpo, lerEstado, MODO, novoId, previsto, sinal, sumiu } from '../ecologico/juntos-rede.js';
import { PERSONAGENS } from '../src/personagens.js'; import { itensDoCorpo } from '../src/itensPadrao.js';
const L = { x0: -200, x1: 660, z0: -212, z1: 204 }, catalogo = { pers: PERSONAGENS, itens: (p) => itensDoCorpo(PERSONAGENS[p].padrao) }, semente = (s) => () => (s = (s * 16807) % 2147483647) / 2147483647;
// uma rede de mentira, com atraso; conta cada mensagem mandada e cada recebida, como o plano grátis conta
function rede(atraso = 0.12) { const R = { t: 0, fila: [], todos: [], total: 0, pico: 0, seg: 0, porSeg: 0, poe(k, corpo = { id: 'portal', itens: [] }) { const o = { log: [], pos: [0, 0, 0, 0, 0, 0] }; o.roda = criarRoda({ id: novoId(semente(k * 7919 + 13)), limites: L, catalogo, corpo, sorte: semente(k + 5), manda: (tipo, d) => { R.total++; R.porSeg++; const txt = JSON.stringify(d); for (const q of R.todos) if (q !== o) { R.total++; R.porSeg++; R.fila.push([R.t + atraso, q, tipo, txt]); } }, ouve: { chegou: (p) => o.log.push(['chegou', p.i]), saiu: (p) => o.log.push(['saiu', p.i]), gesto: (p) => o.log.push([p.gesto.g, p.i, p.gesto.p]) } }); R.todos.push(o); return o; },
  roda(s, f, dt = 1 / 30) { for (let i = 0; i < s / dt; i++) { R.t += dt; const vai = R.fila.filter((q) => q[0] <= R.t); R.fila = R.fila.filter((q) => q[0] > R.t); for (const [, q, tipo, txt] of vai) if (R.todos.includes(q)) q.roda.recebe(tipo, JSON.parse(txt)); f?.(R.t, dt); for (const o of R.todos) if (!o.morto) o.roda.anda(dt, o.pos); if (R.t - R.seg > 1) { R.pico = Math.max(R.pico, R.porSeg); R.seg = R.t; R.porSeg = 0; } } } }; return R; }
const passeia = (o, t, k) => { const a = Math.sin(t * 0.25 + k) * 3, v = Math.sin(t * 0.4 + k * 2) > -0.4 ? (k % 2 ? 6.4 : 2) : 0; o.pos = [o.pos[0] + Math.sin(a) * v / 30, 0, o.pos[2] - Math.cos(a) * v / 30, a, v, 0]; };

test('dois chegam, se veem com o personagem certo, e quem sai some na hora', () => {
  const R = rede(), a = R.poe(1, { id: 'viking', itens: ['oculos'] }); a.roda.entra(a.pos); R.roda(2); const b = R.poe(2, { id: 'onca', itens: [] }); b.pos = [10, 0, 5, 1, 0, 0]; b.roda.entra(b.pos); R.roda(3);
  assert.equal(a.roda.n, 2); assert.equal(b.roda.n, 2); const v = b.roda.G.get(a.roda.id); assert.equal(v.corpo.id, 'viking'); assert.deepEqual(a.roda.G.get(b.roda.id).e, [10, 0, 5, 1, 0, 0]); assert.equal(a.log.filter((q) => q[0] === 'chegou').length, 1);
  b.roda.sai(); R.roda(1); assert.equal(a.roda.n, 1); assert.equal(a.log.at(-1)[0], 'saiu');
});
test('quem perde a internet some depois de um tempo; quem está parado continua', () => {
  const R = rede(), a = R.poe(1), b = R.poe(2), c = R.poe(3); for (const o of R.todos) o.roda.entra(o.pos); R.roda(3); assert.equal(a.roda.n, 3); b.morto = true; R.roda(90); assert.equal(a.roda.n, 2); assert.ok(a.roda.G.has(c.roda.id)); assert.ok(sumiu(3) > sinal(3) * 2);
});
test('posição prevista fica perto da verdadeira com gente andando e correndo', () => {
  const R = rede(), P = [1, 2, 3].map((k) => R.poe(k)); for (const o of P) o.roda.entra(o.pos); let pior = 0, soma = 0, n = 0; R.roda(60, (t) => { P.forEach((o, k) => passeia(o, t, k)); if (t > 3) for (const o of P) for (const q of P) if (o !== q) { const p = o.roda.G.get(q.roda.id), e = previsto(p.e, o.roda.agora - p.t), d = Math.hypot(e[0] - q.pos[0], e[2] - q.pos[2]); pior = Math.max(pior, d); soma += d; n++; } });
  assert.ok(soma / n < 0.7, 'erro médio ' + (soma / n).toFixed(2)); assert.ok(pior < 3.5, 'pior ' + pior.toFixed(2));
});
test('mensagens por segundo cabem no plano grátis (100) de 2 a 6 pessoas; sozinho quase não gasta', () => {
  for (const n of [2, 3, 6]) { const R = rede(), P = Array.from({ length: n }, (_, k) => R.poe(k + 1)); P.forEach((o) => o.roda.entra(o.pos)); R.roda(6, (t) => P.forEach((o, k) => passeia(o, t, k))); R.pico = 0; R.roda(25, (t) => P.forEach((o, k) => passeia(o, t, k))); if (process.env.VER) console.log(n, R.pico); assert.ok(R.pico <= 45, `${n} pessoas: ${R.pico} por segundo`); assert.equal(P[0].roda.n, n); }
  const R = rede(), a = R.poe(1); a.roda.entra(a.pos); R.roda(60, (t) => passeia(a, t, 1)); assert.ok(R.total < 6, 'sozinho: ' + R.total);
  assert.ok(LOTA * LOTA / intervalo(LOTA) * GRUPOS <= 20.01 && LOTA === 6);
});
test('gestos chegam, e o "toca aqui" vai para a pessoa certa', () => {
  const R = rede(), a = R.poe(1), b = R.poe(2), c = R.poe(3); for (const o of R.todos) o.roda.entra(o.pos); R.roda(3); a.roda.gesto('toca', b.roda.id); R.roda(1); for (const o of [b, c]) assert.deepEqual(o.log.at(-1), ['toca', a.roda.id, b.roda.id]); b.roda.gesto('bate', a.roda.id); R.roda(1); assert.deepEqual(a.log.at(-1), ['bate', b.roda.id, a.roda.id]);
});
test('lixo pela rede: fora de medida, texto, código e enxurrada não entram', () => {
  for (const e of [null, 'oi', [1, 2, 3], [NaN, 0, 0, 0, 0, 0], [0, 0, 0, 0, 0, 9], [1e9, 0, 0, 0, 0, 0], [0, 0, 0, 0, 99, 0], [0, 0, 0, 0, -1, 0], ['1', 0, 0, 0, 0, 0], [0, 900, 0, 0, 0, 0], [0, 0, 0, Infinity, 0, 0]]) assert.equal(lerEstado(e, L), null, JSON.stringify(e));
  assert.deepEqual(lerCorpo('__proto__', ['constructor', '<img>', 3], catalogo), { id: 'portal', itens: [] }); assert.deepEqual(lerCorpo({}, 'x', catalogo), { id: 'portal', itens: [] });
  const R = rede(), a = R.poe(1); a.roda.entra(a.pos); const i = 'abcdefghjk'; for (const d of [null, 5, 'x', {}, { i: '<b>' }, { i, e: [] }, { i, e: [0, 0, 0, 0, 0, 0, 0] }]) for (const t of ['oi', 'a', 'g', 'x', 'constructor']) a.roda.recebe(t, d); assert.equal(a.roda.n, 1);
  R.roda(2); a.roda.recebe('oi', { i, e: [1, 0, 1, 0, 0, 0] }); a.roda.recebe('g', { i, g: 'toString' }); a.roda.recebe('g', { i, g: 'aceno', p: {} }); assert.deepEqual(a.log.at(-1), ['aceno', i, null]); for (let k = 0; k < 50; k++) a.roda.recebe('a', { i, e: [k, 0, 1, 0, 0, 0] }); assert.ok(a.roda.G.get(i).e[0] < 12, 'enxurrada passou');
  R.roda(2); for (let k = 0; k < 99; k++) a.roda.recebe('oi', { i: 'aaaaaaaa' + String(k + 100).slice(1), e: [0, 0, 0, 0, 0, 0] }); assert.ok(a.roda.n <= 25);
});
test('o que viaja: só número sorteado, personagem, itens, posição e gesto; nada de tabela nem chave secreta', () => {
  const vistos = []; const r = criarRoda({ limites: L, catalogo, corpo: { id: 'vovo', itens: [] }, manda: (t, d) => vistos.push([t, Object.keys(d).sort().join()]) }); r.entra([0, 0, 0, 0, 0, 0]); r.recebe('oi', { i: 'abcdefghjk', e: [0, 0, 0, 0, 0, 0] }); r.anda(0.1, [5, 0, 0, 0, 2, 0]); r.anda(0.5, [9, 0, 0, 0, 2, 0]); r.gesto('aceno'); r.sai();
  assert.deepEqual([...new Set(vistos.map((v) => v.join(':')))].sort(), ['a:e,i', 'g:e,g,i,p', 'oi:e,i,q,r,v', 'x:i']); assert.match(r.id, /^[a-z0-9]{10}$/); assert.deepEqual(curto([1.23456, 0, 0, 0, 0, 3]), [1.23, 0, 0, 0, 0, 3]); for (const g of Object.values(GESTOS)) assert.ok(g.dura > 0); assert.equal(new Set(Object.values(MODO)).size, 7);
  const liga = fs.readFileSync(new URL('../ecologico/juntos-ligacao.js', import.meta.url), 'utf8'); assert.ok(!/sb_secret|service_role/.test(liga)); for (const f of ['juntos.js', 'juntos-rede.js']) assert.ok(!/sb\.from\(|\.rpc\(|\.auth\b|\.storage\b/.test(fs.readFileSync(new URL('../ecologico/' + f, import.meta.url), 'utf8')), f + ' mexe em dados');
});
test('ligação: no computador fica desligada; na prévia e na versão oficial liga, em canais separados', async () => {
  const fora = await import('../ecologico/juntos-ligacao.js?fora'); assert.deepEqual(fora.LIGACAO, { url: '', chave: '' }); globalThis.location = { hostname: 'jogo.exemplo.com' };
  try { const oficial = (await import('../ecologico/juntos-ligacao.js?oficial')).LIGACAO; globalThis.__MAPMOVE_PREVIA__ = true; const previa = (await import('../ecologico/juntos-ligacao.js?previa')).LIGACAO; assert.match(oficial.url, /^https:\/\/[a-z]+\.supabase\.co$/); assert.match(oficial.chave, /^sb_publishable_/); assert.notEqual(oficial.canal, previa.canal); } finally { delete globalThis.location; delete globalThis.__MAPMOVE_PREVIA__; }
});
test('a Meia de Indaiatuba abre este parque, e o parque volta para ela', () => {
  const jogo = fs.readFileSync(new URL('../src/main.js', import.meta.url), 'utf8'), tela = fs.readFileSync(new URL('../ecologico/juntos.js', import.meta.url), 'utf8'), prova = tela.match(/PROVA = '([^']+)'/)[1], trecho = jogo.slice(jogo.indexOf(`slug: '${prova}'`)).split('{ slug:')[0]; assert.match(trecho, /passeio: '\/ecologico\/'/); assert.match(trecho, /passeioFoto: '\/ui\/parque-ecologico\.webp'/); assert.ok(fs.existsSync(new URL('../public/ui/parque-ecologico.webp', import.meta.url))); assert.match(tela, /'\/\?largada=' \+ PROVA/);
});
test('link direto do parque vai para a tela da prova no jogo; quem vem pelo botão entra', () => {
  const pagina = fs.readFileSync(new URL('../ecologico/index.html', import.meta.url), 'utf8'), porta = pagina.match(/<script>([\s\S]*?)<\/script>/)[1], abre = (recado, hostname, search = '') => { let foi = null; new Function('sessionStorage', 'location', 'window', porta)({ getItem: () => { if (recado === 'erro') throw new Error('bloqueado'); return recado; } }, { hostname, search, replace: (u) => { foi = u; } }, {}); return foi; };
  assert.equal(abre(null, 'jogo.exemplo.com'), '/?conhecer=1-meia-maratona-de-indaiatuba-2026-12-13'); assert.equal(abre('/taquaral/', 'jogo.exemplo.com') !== null, true); for (const r of ['/ecologico/', 'erro']) assert.equal(abre(r, 'jogo.exemplo.com'), null); assert.equal(abre(null, 'localhost'), null); assert.ok(pagina.indexOf('<script>') < pagina.indexOf('type="module"'));
});
