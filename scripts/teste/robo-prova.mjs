// robô que corre uma prova inteira guiando pelo meio e desviando dos obstáculos; conta penalidades e tropeços
// uso: PROVA=<slug> PORTA=5191 node robo-prova.mjs <5K|10K|21K> [pace s/km=240] [s0=0] [ate=total]
// (servidor de dev rodando: npx vite --port 5191 --strictPort)
import { chromium, devices } from 'playwright';
const [, , dist = '10K', pace = '240', s0 = '0', ate = '99999'] = process.argv;
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const ctx = await b.newContext({ ...devices['Pixel 7'] });
const p = await ctx.newPage();
p.on('pageerror', (e) => console.log('[err]', e.message));
const PROVA = process.env.PROVA || 'circuito-de-corridas-pague-menos-3-etapa-campinas-2027-2027-04-18';
await p.addInitScript((s) => localStorage.setItem('mapmove-prova', s), PROVA);
await p.goto(`http://localhost:${process.env.PORTA || 5191}/`, { waitUntil: 'load' });
await p.waitForTimeout(5000);
if (await p.isVisible('#btnPopupAgoraNao')) await p.click('#btnPopupAgoraNao');
await p.click('#btnJogar'); await p.waitForTimeout(800);
await p.locator('#provaDistancias button', { hasText: dist }).first().click();
await p.click('#btnCorrer');
await p.waitForSelector('#btnLargar', { state: 'visible', timeout: 90000 });
await p.click('#btnLargar');
await p.waitForFunction(() => window.__jogo.estado.modo === 'jogando', null, { timeout: 90000 });
await p.waitForTimeout(4000);
const t0 = Date.now();
const r = await p.evaluate(async ([s0, ate, pace]) => {
  const J = window.__jogo, s = J.estado, pista = J.pista();
  if (s0 > 0) { const q = pista.em(s0); Object.assign(s, { s: s0, sMax: s0, x: q.x, z: q.z, ang: q.ang, d: 0, parado: 0, giroPend: 0 }); }
  s.modo = 'teste-manual';
  if (pace) s.paceBase = pace;
  const dif = (a, b) => Math.atan2(Math.sin(a - b), Math.cos(a - b));
  // escolhe o lado livre: obstáculos (com larg/prof) e poças nos próximos 30 m; trator conta para onde ele vai
  let alvoD = 0;
  const livre = (d) => J.entidades().every((e) => {
    const ds = e.s - s.s;
    if (ds < -1.5 || ds > 30 || e.atingido || e.pego || e.item) return true;
    if (e.tipo === 'lama') return Math.abs(d - e.d) > 1.9 || Math.abs(ds) > 3.2 && ds < 0;
    if (!e.larg || e.tipo === 'decor') return true;
    const m = e.tipo === 'trator' ? 1.3 : 0.7; let a = e.d - e.larg / 2 - m, z = e.d + e.larg / 2 + m;
    if (e.tipo === 'trator' && e.andando) { const ida = -Math.sign(e.lado) * 2.4 * Math.max(0, ds) / Math.max(4, s.v * 6); a = Math.min(a, a + ida); z = Math.max(z, z + ida); }
    if (e.tipo === 'galinha') return true; // essas ele pula
    return !(d > a && d < z);
  });
  J.controles.giro = () => {
    if (s.retornoAuto) return 0;
    let melhor = null;
    for (let d = 0; d <= 3.4; d += 0.2) { for (const x of [d, -d]) if (melhor == null && livre(x)) melhor = x; }
    alvoD = melhor ?? alvoD;
    const a = pista.em(Math.min(pista.total, s.s + 10)).ang;
    return Math.max(-1, Math.min(1, dif(a, s.ang) * 3 - ((s.d || 0) - alvoD) * 0.35));
  };
  const log = [], motivos = [];
  let penal = s.penal, trop = s.tropecos, quadros = 0, pulos = 0;
  const avisos = new Set();
  const obs = new MutationObserver(() => document.querySelectorAll('.aviso, #aviso, .toast').forEach((e) => e.textContent && avisos.add(e.textContent.trim())));
  obs.observe(document.body, { subtree: true, childList: true, characterData: true });
  const t0 = performance.now();
  for (let i = 0; i < 400000 && s.s < Math.min(ate, pista.total - 40) && s.penal < 3; i++) {
    // galinhas atravessando bem na frente: pula
    if (s.y === 0 && J.entidades().some((e) => e.tipo === 'galinha' && !e.atingido && e.s - s.s > 0.5 && e.s - s.s < 8 && Math.abs(e.d - s.d) < 2.5)) { s.modo = 'jogando'; J.acao('pular'); s.modo = 'teste-manual'; pulos++; }
    s.agua = 100; s.energia = Math.max(s.energia, 60); s.modo = 'jogando'; J.passo(1 / 60); s.modo = 'teste-manual'; quadros++;
    if (s.modo === 'fim') break;
    if (s.penal !== penal) { log.push(`penalidade em ${s.s.toFixed(0)} m (d=${s.d?.toFixed(1)}) alvo=${alvoD.toFixed(1)} curva=${s.retornoAuto}`); penal = s.penal; }
    if (s.tropecos !== trop) { trop = s.tropecos; const at = J.entidades().find((e) => e.atingido && !e.logado); if (at) at.logado = true; log.push(`tropeço em ${s.s.toFixed(0)} m d=${s.d.toFixed(1)} ${at?.tipo} ${at?.d?.toFixed(1)} ${at?.larg}`); }
    if (i % 600 === 0) await new Promise((r) => setTimeout(r, 0));
  }
  const fz = (window.__dbg.americana?.()?.els || []).map((e) => [e.tipo, Math.round(e.s)]);
  return { pace: s.paceBase, s: s.s.toFixed(0), total: pista.total.toFixed(0), tempo: s.tempoReal?.toFixed(0), penal: s.penal, tropecos: s.tropecos, pulos, quadros, ms: (performance.now() - t0).toFixed(0), pontos: Math.round(s.pontos), log: log.slice(0, 30), avisos: [...avisos].filter((a) => /🚂|🧵|🦆|💥|😅|penal/i.test(a)).slice(0, 40), fz };
}, [Number(s0), Number(ate), Number(pace)]);
r.fz = r.fz.map((x) => x.join(":")).join(" "); r.avisos = r.avisos.join(" | "); console.log(JSON.stringify(r, null, 1), 'real', ((Date.now() - t0) / 1000).toFixed(0), 's');
await b.close();
