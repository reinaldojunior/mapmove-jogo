// Abertura do jogo, largada do treino e fim de prova no jogo de verdade: node scripts/inspecao/largada.mjs   (com `npx vite --port 5191 --strictPort`; outra porta em PORTA)
// Largada: em 12/2026 o treino parou de largar no jogo publicado (a escolha da torcida nova quebrava quando a largada não era de uma prova).
// Abertura: também em 12/2026, quem estava no último degrau do Elite abria o jogo e a tela de provas ficava em "Carregando…" (não há próximo
// nível e a abertura parava no meio). Aqui o jogo abre com perfis salvos de cada faixa e num celular que não consegue abrir o segundo 3D.
// Voltar: o do Android fechava o jogo no meio da corrida, o da previsão perdia o resultado, e o "Correr de novo" ficava fora da tela do celular.
import { createRequire } from 'node:module'; const { chromium } = createRequire(import.meta.url)('playwright');
import * as P from '../../src/perfil.js';

const URL = `http://localhost:${process.env.PORTA || 5191}/`, b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
async function abrir(erros, { perfil = null, umSo3D = false, prova = null } = {}) {
  const x = await b.newContext({ viewport: { width: 200, height: 400 }, serviceWorkers: 'block' }), p = await x.newPage();
  p.on('pageerror', (e) => erros.push((e.stack || e.message).slice(0, 400))); p.on('console', (m) => { if (/^abertura/.test(m.text())) erros.push(m.text().slice(0, 400)); });
  await p.addInitScript(([perfil, umSo3D, prova]) => {
    if (prova) localStorage.setItem('mapmove-prova', prova);
    if (perfil) localStorage.setItem('mapmove-perfil-v1', JSON.stringify({ versao: 1, moves: 10, corridas: 3, kmTotal: 30, ultimaCorrida: Date.now(), ...perfil }));
    if (umSo3D) { let n = 0; const g = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (t, ...a) { return /webgl/.test(t) && ++n > 1 ? null : g.call(this, t, ...a); }; }
  }, [perfil, umSo3D, prova]);
  await p.goto(URL, { waitUntil: 'load' });
  await p.waitForFunction(() => window.__jogo?.estado, null, { timeout: 30000 });
  await p.evaluate(() => document.querySelector('#btnPopupAgoraNao')?.click());
  return p;
}
async function caso(nome, f) {
  const erros = []; let ok = false;
  try { ok = await f(erros); } catch (e) { erros.push(e.message.slice(0, 300)); }
  ok &&= !erros.length; console.log(ok ? `${nome}: ok` : `${nome}: FALHOU\n${erros.join('\n')}`); return ok;
}
const provasCarregam = (o) => async (erros) => {
  const p = await abrir(erros, o);
  await p.evaluate(() => document.querySelector('#btnJogar').click());
  await p.waitForFunction(() => document.querySelectorAll('#provasAbas button').length > 5 && document.querySelector('#provaDistancias button'), null, { timeout: 20000 }).catch(() => erros.push('as provas não carregaram'));
  await p.evaluate(() => { window.__jogo.abrirLoja('personagem'); for (let k = 0; k < 3; k++) document.querySelector('.vitrine-seta.dir').click(); });
  if (!(await p.evaluate(() => document.querySelector('#vitrineNome').textContent))) erros.push('loja sem personagem');
  await p.context().close(); return true;
};
const treino = async (erros) => {
  const p = await abrir(erros); let modo = '?';
  await p.evaluate(() => document.querySelector('#btnTreino').click());
  await p.waitForSelector('#btnLargar', { state: 'visible', timeout: 30000 });
  await p.evaluate(() => document.querySelector('#btnLargar').click());
  // pausa durante o 3-2-1: o botão está na tela e não respondia (12/2026)
  await p.waitForFunction(() => window.__jogo.estado.modo === 'contagem', null, { timeout: 60000 });
  const pausa = await p.evaluate(() => { const J = window.__jogo, m = []; for (const b of ['#btnPausa', '#btnContinuar']) { document.querySelector(b).click(); m.push(J.estado.modo); } return m.join(' '); });
  if (pausa !== 'pausa contagem') erros.push(`pausar e continuar na contagem: ${pausa}`);
  // para de esperar assim que der erro: sem isso o defeito só aparecia como demora
  for (let k = 0; k < 80 && !erros.length && modo !== 'jogando'; k++) { await p.waitForTimeout(500); modo = await p.evaluate(() => window.__jogo.estado.modo); }
  if (modo !== 'jogando') erros.push(`não largou (modo ${modo})`);
  // acaba a corrida (sem água) no último degrau do Elite: a tela de resultado também falava do "próximo nível"
  if (!erros.length) {
    await p.evaluate((xp) => { const J = window.__jogo; Object.assign(J.perfil(), { xp, ultimaCorrida: Date.now() }); }, P.XP_INICIO.at(-1) + 100);
    let fim = null;
    for (let k = 0; k < 60 && !erros.length && !fim; k++) {
      fim = await p.evaluate(() => { const e = window.__jogo.estado; if (e.modo === 'jogando') Object.assign(e, { agua: 0, semAgua: 1e6, v: 0, sMax: Math.max(e.sMax, 300) }); return e.modo === 'fim' && !document.querySelector('#telaFim').hidden && document.querySelector('#fimEvolucao').textContent; });
      await p.waitForTimeout(250);
    }
    if (!/Elite 10/.test(fim || '')) erros.push(`resultado sem a evolução: ${fim}`);
    const fora = await p.evaluate(() => ['btnDeNovo', 'btnTrocar'].filter((id) => { const q = document.getElementById(id).getBoundingClientRect(); return q.top < 0 || q.bottom > innerHeight; }));
    if (fora.length) erros.push(`fora da tela no fim da corrida: ${fora}`);
    await p.evaluate(() => { document.querySelector('#btnDeNovo').click(); document.querySelector('#btnClimaVoltar').click(); });
    if (await p.evaluate(() => document.querySelector('#telaFim').hidden)) erros.push('Correr de novo → Voltar não voltou ao resultado');
  }
  await p.context().close(); return true;
};
// sair de uma prova com a torcida nova: ela ficava montada na troca de pista e a tela não saía do resultado (nem os outros botões dela funcionavam)
const sairDaProva = async (erros) => {
  const p = await abrir(erros, { prova: 'circuito-de-corridas-pague-menos-4-etapa-ribeirao-preto-2027-2027-06-13' });
  await p.waitForSelector('#provaDistancias button', { state: 'attached', timeout: 30000 });
  // (o 5K: a torcida nova de Ribeirão não vale para o 10K, que é o que vem marcado)
  await p.evaluate(() => { for (const b of ['#btnJogar', '#provaDistancias button[data-rotulo="5K"]', '#btnCorrer', '#btnLargar']) document.querySelector(b).click(); });
  await p.waitForFunction(() => window.__jogo.estado.modo === 'jogando', null, { timeout: 90000 });
  await p.keyboard.press('Escape');
  if (await p.evaluate(() => document.querySelector('#telaPausa').hidden)) erros.push('o Esc não pausou a corrida');
  await p.evaluate(() => { document.querySelector('#btnSair').click(); });
  if (await p.evaluate(() => document.querySelector('#telaInicio').hidden)) erros.push('sair da prova não abriu a tela inicial');
  await p.waitForTimeout(1000); await p.context().close(); return true;
};
// o Esc sem o keydown da página chega ao jogo pelo mesmo caminho do botão voltar do Android (CloseWatcher)
const voltarDoAndroid = async (erros) => {
  const p = await abrir(erros), onde = () => p.evaluate(() => document.querySelector('#telaInicio').hidden ? 'outra tela' : document.querySelector('#telaInicio').dataset.painel || 'início');
  await p.waitForSelector('#provaDistancias button', { state: 'attached', timeout: 20000 });
  await p.evaluate(() => { window.addEventListener('keydown', (e) => e.stopImmediatePropagation(), true); document.querySelector('#btnJogar').click(); document.querySelector('#btnCorrer').click(); });
  for (const quer of ['provas', 'início']) { await p.keyboard.press('Escape'); await p.waitForTimeout(400); const foi = await onde(); if (foi !== quer) erros.push(`voltar do Android foi para ${foi}, e não ${quer}`); }
  await p.context().close(); return true;
};
// menus (12/2026): prova trocada com a internet lenta ficava com as distâncias da anterior, letras do código do amigo eram engolidas, cartões escondidos apareciam e o toque duplo no baú escondia o prêmio
const menus = async (erros) => {
  const p = await abrir(erros, { perfil: { xp: 4000, bausPendentes: [{ tipo: 'dia', ref: 'x' }] } }); let lento = true;
  await p.waitForSelector('#provaDistancias button', { state: 'attached', timeout: 20000 });
  await p.route(/corridas\?slug=eq\.|\/locais\/.*\.json/, async (r) => { if (lento) { lento = false; await new Promise((k) => setTimeout(k, 2500)); } await r.continue().catch(() => {}); });
  const cidade = (c) => p.evaluate((c) => [...document.querySelectorAll('#provasAbas button[data-cidade]')].find((e) => e.textContent.includes(c)).click(), c);
  await p.evaluate(() => document.querySelector('#btnJogar').click()); await cidade('Americana'); await p.waitForTimeout(200); await cidade('Campinas'); await p.waitForTimeout(4500);
  const d = await p.evaluate(() => [...document.querySelectorAll('#provaDistancias button')].map((e) => e.dataset.rotulo).join(' ')); if (d !== '5K 10K') erros.push(`Americana e logo Campinas: distâncias ${d || 'nenhuma'}, e não 5K 10K`);
  await p.evaluate(() => { document.querySelector('#btnProvasVoltar').click(); document.querySelector('#btnMissoes').click(); }); await p.waitForTimeout(500);
  await p.locator('#btnAbrirBau').scrollIntoViewIfNeeded(); const q = await p.locator('#btnAbrirBau').boundingBox(); await p.mouse.dblclick(q.x + q.width / 2, q.y + q.height / 2); await p.waitForTimeout(1200);
  if (await p.evaluate(() => document.querySelector('#bauTela').hidden)) erros.push('toque duplo no baú escondeu o prêmio');
  await p.evaluate(() => { document.querySelector('#btnBauOk').click(); document.querySelector('#btnPainelVoltar').click(); document.querySelector('#btnRanking').click(); const c = document.querySelector('#codigoAmigo'); for (let e = c; e; e = e.parentElement) e.hidden = false; c.focus(); });
  await p.keyboard.type('ACDEGS'); const v = await p.evaluate(() => document.querySelector('#codigoAmigo').value); if (v !== 'ACDEGS') erros.push(`código do amigo digitado ACDEGS virou "${v}"`);
  const vazou = await p.evaluate(() => [...document.querySelectorAll('[hidden]')].filter((e) => getComputedStyle(e).display !== 'none').map((e) => e.id || e.className)); if (vazou.length) erros.push(`escondidos que aparecem: ${vazou.join(', ')}`);
  await p.context().close(); return true;
};
// JUNTOS=2: poucos navegadores de cada vez, para máquina ocupada (com todos juntos a abertura passava dos 30 s e o teste falhava sem defeito no jogo)
const ultimo = P.XP_INICIO.at(-1), r = [], CASOS = [
  () => caso('treino larga e mostra o resultado', treino),
  () => caso('sair de uma prova com a torcida nova', sairDaProva),
  () => caso('voltar do Android', voltarDoAndroid),
  () => caso('menus', menus),
  () => caso('abre: jogador novo', provasCarregam({})),
  () => caso('abre: último degrau do Elite', provasCarregam({ perfil: { xp: ultimo + 100, personagem: 'coelho' } })),
  () => caso('abre: nível máximo', provasCarregam({ perfil: { xp: P.XP_TOTAL + 500 } })),
  () => caso('abre: celular sem o segundo 3D', provasCarregam({ umSo3D: true }))
];
const fila = CASOS.map((c, i) => [c, i]).filter(([c]) => !process.env.SO || c.toString().includes(process.env.SO)); // SO=menus: só esse caso
 await Promise.all(Array.from({ length: +process.env.JUNTOS || CASOS.length }, async () => { for (let v; (v = fila.shift());) r[v[1]] = await v[0](); }));
await b.close();
process.exit(r.every(Boolean) ? 0 : 1);
