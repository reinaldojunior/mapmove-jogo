// Corrida completa com o robô (desvia dos obstáculos) e, ao longo dela, a conferência dos objetos em volta da prova
// (postes, bancos, torcida, placas, semáforos, carros das travessas...) sobre as superfícies urbanas: em que superfície
// cada um está (asfalto de rua, calçada, grama) e a diferença entre a base dele e a superfície embaixo.
// Conta também os erros da página durante a corrida inteira.
// uso: node corrida-objetos.mjs saida.json ['urbano=1&malha=unificada'] [6K] [pace s/km = 300]
// (servidor de dev rodando: npx vite --port 5191 --strictPort; Playwright: NODE_PATH=/opt/node22/lib/node_modules)
import fs from 'node:fs';
import { createRequire } from 'node:module';
const { chromium, devices } = createRequire(import.meta.url)('playwright');
const [, , saida, Q = 'urbano=1', DIST = '6K', PACE = '300'] = process.argv;
const SLUG = process.env.SLUG || '1-meia-maratona-de-indaiatuba-2026-12-13'; // outra prova: SLUG=<slug>
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const ctx = await b.newContext({ ...devices['Pixel 7'] }), p = await ctx.newPage();
const erros = [], consoleErros = [];
p.on('pageerror', (e) => erros.push(e.message));
p.on('console', (m) => { if (m.type() === 'error') consoleErros.push(m.text().slice(0, 200)); });
await p.addInitScript((s) => localStorage.setItem('mapmove-prova', s), SLUG);
await p.goto(`http://localhost:${process.env.PORTA || 5191}/?${Q}`, { waitUntil: 'load' });
await p.waitForTimeout(5000);
if (await p.isVisible('#btnPopupAgoraNao')) await p.click('#btnPopupAgoraNao');
await p.click('#btnJogar'); await p.waitForTimeout(1200);
await p.locator('#provaDistancias button', { hasText: DIST }).first().click();
await p.click('#btnCorrer');
await p.waitForSelector('#btnLargar', { state: 'visible', timeout: 600000 });
await p.click('#btnLargar');
await p.waitForFunction(() => window.__jogo.estado.modo === 'jogando', null, { timeout: 600000 });
await p.waitForFunction(() => window.__jogo.osm?.() && window.__jogo.travessas().length > 0, null, { timeout: 120000 }).catch(() => {});
await p.waitForTimeout(3000);
const t0 = Date.now();
const r = await p.evaluate(async (pace) => {
  const J = window.__jogo, D = window.__dbg, s = J.estado, pista = J.pista(), T = D.THREE, cena = D.cena();
  const urb = cena.getObjectByName('construcoesUrbanas');
  s.modo = 'teste-manual'; s.paceBase = pace;
  const dif = (a, b) => Math.atan2(Math.sin(a - b), Math.cos(a - b));
  let alvoD = 0;
  const livre = (d) => J.entidades().every((e) => {
    const ds = e.s - s.s;
    if (ds < -1.5 || ds > 30 || e.atingido || e.pego || e.item || !e.larg || e.tipo === 'decor') return true;
    return !(d > e.d - e.larg / 2 - 0.7 && d < e.d + e.larg / 2 + 0.7);
  });
  J.controles.giro = () => {
    if (s.retornoAuto) return 0;
    let melhor = null;
    for (let d = 0; d <= 3.4; d += 0.2) for (const x of [d, -d]) if (melhor == null && livre(x)) melhor = x;
    alvoD = melhor ?? alvoD;
    const a = pista.em(Math.min(pista.total, s.s + 10)).ang;
    return Math.max(-1, Math.min(1, dif(a, s.ang) * 3 - ((s.d || 0) - alvoD) * 0.35));
  };
  // objetos em volta: filhos da cena, pequenos (até 14 m), fora da faixa da prova, a até 45 m do corredor
  const ray = new T.Raycaster(), baixo = new T.Vector3(0, -1, 0), caixa = new T.Box3(), tmp = new T.Box3(), vistos = new Map();
  const nomeDe = (o) => {
    let n = o.name || o.userData?.tipo || '';
    if (!n) o.traverse((c) => { if (!n && c.isMesh) n = (c.material?.name || c.geometry?.type || 'malha'); });
    return n || o.type;
  };
  const confere = () => {
    if (!urb) return;
    urb.updateMatrixWorld(true);
    for (const o of cena.children) {
      if (!o.visible || o === urb || o.isLight || o.isCamera || o.name === 'construcoesUrbanas') continue;
      // só o que aparece: uma placa escondida (ex.: na rampa do elevado) dentro de um grupo visível não conta
      caixa.makeEmpty(); o.updateMatrixWorld(true);
      o.traverseVisible((c) => {
        if (!c.isMesh) return;
        if (c.isInstancedMesh) { c.computeBoundingBox(); tmp.copy(c.boundingBox); } else { c.geometry.boundingBox || c.geometry.computeBoundingBox(); tmp.copy(c.geometry.boundingBox); }
        caixa.union(tmp.applyMatrix4(c.matrixWorld));
      });
      if (caixa.isEmpty()) continue;
      const sx = caixa.max.x - caixa.min.x, sz = caixa.max.z - caixa.min.z;
      if (sx > 14 || sz > 14 || sx < 0.05 && sz < 0.05) continue;
      const x = (caixa.min.x + caixa.max.x) / 2, z = (caixa.min.z + caixa.max.z) / 2;
      if (Math.hypot(x - s.x, z - s.z) > 45) continue;
      const pp = pista.pertoDe(x, z, 60); if (pp && pp.dist < 7.4) continue; // na prova: não é cenário urbano
      const k = `${Math.round(x)},${Math.round(z)}`; if (vistos.has(k)) continue;
      ray.set(new T.Vector3(x, caixa.max.y + 30, z), baixo);
      const hit = ray.intersectObject(urb, true).find((h) => !h.object.isInstancedMesh && h.point.y < caixa.max.y + 0.5);
      vistos.set(k, { nome: nomeDe(o), x: +x.toFixed(1), z: +z.toFixed(1), s: Math.round(pp?.s ?? s.s), d: +(pp?.dist ?? 0).toFixed(1),
        sobre: hit ? hit.object.material.name : 'chao', dy: hit ? +(caixa.min.y - hit.point.y).toFixed(2) : null, alto: +(caixa.max.y - caixa.min.y).toFixed(1) });
    }
  };
  let penal = s.penal, ult = -1e9; const log = [];
  for (let i = 0; i < 600000 && s.s < pista.total - 30 && s.penal < 3; i++) {
    s.agua = 100; s.energia = Math.max(s.energia, 60); s.modo = 'jogando'; J.passo(1 / 60); s.modo = 'teste-manual';
    if (s.modo === 'fim') break;
    if (s.penal !== penal) { log.push(`penalidade em ${s.s.toFixed(0)} m`); penal = s.penal; }
    if (s.s - ult >= 40) { ult = s.s; D.desenhar(1 / 60); confere(); }
    if (i % 300 === 0) await new Promise((r) => setTimeout(r, 0));
  }
  return { chegou: s.s >= pista.total - 31, s: Math.round(s.s), total: Math.round(pista.total), penal: s.penal, log, objetos: [...vistos.values()] };
}, Number(PACE));
r.segundos = Math.round((Date.now() - t0) / 1000); r.errosPagina = erros; r.errosConsole = consoleErros; r.consulta = Q;
fs.writeFileSync(saida, JSON.stringify(r, null, 1));
const no = (f) => r.objetos.filter(f).length;
console.log(JSON.stringify({ consulta: Q, chegou: r.chegou, s: r.s, total: r.total, penal: r.penal, segundos: r.segundos, errosPagina: erros.length, errosConsole: consoleErros.length,
  objetos: r.objetos.length, noAsfalto: no((o) => /asfalto|cruzamento/.test(o.sobre)), naCalcada: no((o) => /calcada/.test(o.sobre)), naGrama: no((o) => /grama/.test(o.sobre)),
  noChao: no((o) => o.sobre === 'chao'), flutua: no((o) => o.dy != null && o.dy > 0.2), enterrado: no((o) => o.dy != null && o.dy < -0.3) }));
await b.close();
