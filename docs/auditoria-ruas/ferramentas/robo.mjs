// Robô corredor só com a física, sem desenhar (42 km em ~1 min): para cada distância e ritmo, se chegou, onde levou penalidade e o ponto em que mais se afastou do eixo.
// uso: SLUG=<slug> [PORTA=5191] node docs/auditoria-ruas/ferramentas/robo.mjs 42K 180 [de] [ate]   (180 = 3:00/km; servidor de dev rodando; NODE_PATH com o playwright)
import { createRequire } from 'node:module'; const { chromium, devices } = createRequire(import.meta.url)('playwright');
const [,, dist, pace, de = 0, ate = 1e9] = process.argv, SL = process.env.SLUG || '2-maratona-de-piracicaba-2027-05-02', t0 = Date.now();
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }), c = await b.newContext({ ...devices['Pixel 7'], viewport: { width: 200, height: 300 }, deviceScaleFactor: 1, serviceWorkers: 'block' }), p = await c.newPage(), er = [];
p.on('pageerror', (e) => er.push(e.message.slice(0, 160)));
await p.addInitScript(([s]) => { localStorage.setItem('mapmove-prova', s); localStorage.setItem('mapmove-qualidade', '2'); }, [SL]); await p.goto(`http://localhost:${process.env.PORTA || 5191}/`, { waitUntil: 'load' }); await p.waitForTimeout(2500);
await p.evaluate(() => { const x = document.querySelector('#btnPopupAgoraNao'); if (x?.offsetParent) x.click(); document.querySelector('#btnJogar').click(); }); await p.waitForTimeout(1500);
await p.evaluate((d) => { [...document.querySelectorAll('#provaDistancias button')].find((x) => x.dataset.rotulo === d).click(); document.querySelector('#btnCorrer').click(); }, dist);
await p.waitForSelector('#btnLargar', { state: 'visible', timeout: 150000 }); await p.evaluate(() => document.querySelector('#btnLargar').click()); await p.waitForFunction(() => window.__jogo.estado.modo === 'jogando', null, { timeout: 200000 });
const r = await p.evaluate(async ([pace, de, ate]) => { const J = window.__jogo, D = window.__dbg, s = J.estado, pista = J.pista(); s.modo = 'teste-manual'; s.paceBase = pace;
  if (de) { const q = pista.em(de); Object.assign(s, { s: de, sMax: de, x: q.x, z: q.z, ang: q.ang, d: 0, parado: 0 }); }
  const dif = (a, b) => Math.atan2(Math.sin(a - b), Math.cos(a - b)); let alvoD = 0, foraMax = 0, foraEm = 0;
  const livre = (d) => J.entidades().every((e) => { const ds = e.s - s.s; if (ds < -1.5 || ds > 30 || e.atingido || e.pego || e.item || !e.larg || e.tipo === 'decor') return true; return !(d > e.d - e.larg / 2 - 0.7 && d < e.d + e.larg / 2 + 0.7); });
  J.controles.giro = () => { if (s.retornoAuto) return 0; let m = null; for (let d = 0; d <= 3.4 && m == null; d += 0.2) for (const x of [d, -d]) if (m == null && livre(x)) m = x; alvoD = m ?? alvoD; const a = pista.em(Math.min(pista.total, s.s + 10)).ang; return Math.max(-1, Math.min(1, dif(a, s.ang) * 3 - ((s.d || 0) - alvoD) * 0.35)); };
  let penal = s.penal, ult = -1e9, preso = 0, ps = s.s, n = 0; const log = [], fim = Math.min(pista.total - 30, ate);
  for (let i = 0; i < 2e6 && s.s < fim && n < 12; i++) { s.agua = 100; s.energia = Math.max(s.energia, 60); s.modo = 'jogando'; J.passo(1 / 60); if (s.modo !== 'jogando') { log.push(`modo ${s.modo} em ${s.s.toFixed(0)}`); break; } s.modo = 'teste-manual';
    if (Math.abs(s.d || 0) > foraMax) { foraMax = Math.abs(s.d); foraEm = Math.round(s.s); }
    if (s.penal !== penal) { n++; log.push(`penalidade em ${s.s.toFixed(0)} m (d ${(s.d || 0).toFixed(1)})`); s.penal = penal = 0; }
    if (s.s - ult >= 200) { ult = s.s; D.desenhar(1 / 60); }
    if (i % 3600 === 0) { if (i && s.s - ps < 1) { log.push(`parado em ${s.s.toFixed(0)}`); break; } ps = s.s; await new Promise((r) => setTimeout(r, 0)); } }
  return { ate: Math.round(s.s), total: Math.round(pista.total), log, longeDoEixo: `${foraMax.toFixed(1)} m em ${foraEm}` }; }, [+pace, +de, +ate]);
console.log(dist, pace, JSON.stringify(r), 'erros', er.length, er[0] || '', Math.round((Date.now() - t0) / 1000) + 's'); await b.close();
