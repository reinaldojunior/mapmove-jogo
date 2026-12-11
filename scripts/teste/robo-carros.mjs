// robô que só pula os carros (toca 0,25–0,75 s antes) e conta quantos passou: PORTA=5191 node robo-carros.mjs <slug> <dist> <pace> <metros>
import { chromium, devices } from 'playwright';
const [, , slug, dist = '10K', pace = '450', ate = '6000'] = process.argv;
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const ctx = await b.newContext({ ...devices['Pixel 7'] });
const p = await ctx.newPage();
p.on('pageerror', (e) => console.log('[err]', e.message));
await p.addInitScript((s) => localStorage.setItem('mapmove-prova', s), slug);
await p.goto(`http://localhost:${process.env.PORTA || 5191}/`, { waitUntil: 'load' });
await p.waitForTimeout(5000);
if (await p.isVisible('#btnPopupAgoraNao')) await p.click('#btnPopupAgoraNao');
await p.click('#btnJogar'); await p.waitForTimeout(800);
await p.locator('#provaDistancias button', { hasText: dist }).first().click();
await p.click('#btnCorrer');
await p.waitForSelector('#btnLargar', { state: 'visible', timeout: 90000 });
await p.click('#btnLargar');
await p.waitForFunction(() => window.__jogo.estado.modo === 'jogando', null, { timeout: 90000 });
await p.waitForTimeout(3000);
const r = await p.evaluate(async ([ate, pace]) => {
  const J = window.__jogo, s = J.estado, pista = J.pista();
  s.modo = 'teste-manual'; s.paceBase = pace;
  const dif = (a, b) => Math.atan2(Math.sin(a - b), Math.cos(a - b));
  J.controles.giro = () => { if (s.retornoAuto) return 0; const a = pista.em(Math.min(pista.total, s.s + 10)).ang; return Math.max(-1, Math.min(1, dif(a, s.ang) * 3 - (s.d || 0) * 0.35)); };
  const res = { carros: 0, passou: 0, bateu: 0, outros: 0, alturas: [] };
  let alvoT = null, carroAlvo = null, trop = s.tropecos;
  for (let i = 0; i < 400000 && s.s < ate && s.penal < 3; i++) {
    const W = s.v * 6;
    const c = J.entidades().find((e) => e.tipo === 'carro' && !e.atingido && !e.contado && e.s - s.s > 0);
    if (c && c !== carroAlvo) { carroAlvo = c; alvoT = 0.25 + Math.random() * 0.5; } // toca quando faltam 0,25–0,75 s
    if (c && s.y === 0 && (c.s - s.s) / W < alvoT) { s.modo = 'jogando'; J.acao('pular'); s.modo = 'teste-manual'; c.contado = true; res.carros++; res.alturas.push(c.h); c.pulou = true; }
    const o = J.entidades().find((e) => e.tipo !== 'carro' && e.larg && !e.item && !e.mesa && e.tipo !== 'decor' && !e.atingido && e.h <= 1.2 && e.s - s.s > 0 && (e.s - s.s) / W < 0.3 && Math.abs(e.d - s.d) < e.larg / 2 + 0.5);
    if (o && s.y === 0 && !c?.pulou) { s.modo = 'jogando'; J.acao('pular'); s.modo = 'teste-manual'; }
    s.agua = 100; s.energia = Math.max(s.energia, 60); s.parado = 0; s.modo = 'jogando'; J.passo(1 / 60); s.modo = 'teste-manual';
    if (s.modo === 'fim') break;
    if (s.tropecos !== trop) { trop = s.tropecos; const at = J.entidades().find((e) => e.atingido && !e.logado); if (at) { at.logado = true; if (at.tipo === 'carro') res.bateu++; else res.outros++; } }
    if (i % 600 === 0) await new Promise((r) => setTimeout(r, 0));
  }
  res.passou = res.carros - res.bateu; res.s = Math.round(s.s); res.W = (s.v * 6).toFixed(1);
  return res;
}, [Number(ate), Number(pace)]);
console.log(JSON.stringify(r));
await b.close();
