// Fotos do Parque Ecológico sem mostrar a tela: abre a página, deixa o tempo parado e roda um roteiro.
// Uso (com `npx vite --port 5191 --strictPort` rodando): node scripts/teste/parque-foto.mjs roteiro.js [largura altura q toque extra]
//   q = 0 computador, 1 celular, 2 leve; toque = 1 simula tela de toque; extra = "&quem=vovo", "&palco=0", "&juntos=0"...
// No roteiro existem `p` (página do Playwright) e `foto(arquivo)`. Exemplo de câmera livre, olhando a boca da ponte:
//   await p.evaluate(() => { const e = __eco, k = e.cam; for (let i = 0; i < 8; i++) e.passo(1 / 30); k.clearViewOffset(); k.fov = 60; k.position.set(-38, -0.6, -55);
//     k.lookAt(-52, -2.2, -58); k.updateProjectionMatrix(); k.updateMatrixWorld(); e.arv.atualizar(k); e.mirarSol(-52, -58); e.renderer.render(e.cena, k); });
//   await p.screenshot({ path: 'ponte.png' });
// Noite: await p.evaluate(() => __eco.noite.liga(true)). Barreiras: __eco.barrado(x0, z0, x, z). Altura do chão: __eco.piso(x, z).
import fs from 'node:fs';
import { createRequire } from 'node:module';
const acha = () => { for (const base of [import.meta.url, '/opt/node22/lib/node_modules/']) try { return createRequire(base)('playwright'); } catch { /* tenta o próximo */ } throw new Error('Playwright não encontrado'); };
const { chromium } = acha(), [, , roteiro, w = '1280', h = '720', q = '1', toque = '', extra = ''] = process.argv;
const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist'] });
try {
  const p = await (await b.newContext({ viewport: { width: +w, height: +h }, hasTouch: !!toque, isMobile: !!toque })).newPage();
  p.on('pageerror', (e) => console.log('[erro]', e.stack?.slice(0, 700)));
  await p.goto(`http://localhost:${process.env.PORTA || 5191}/ecologico/?q=${q}${extra}`); await p.waitForFunction(() => window.__eco?.pronto, null, { timeout: 60000, polling: 300 });
  await p.evaluate(() => { __eco.parado = true; });
  const foto = async (n) => { await p.evaluate(() => __eco.desenha()); await p.screenshot({ path: n }); };
  await new Function('p', 'foto', `return (async () => {${fs.readFileSync(roteiro, 'utf8')}\n})()`)(p, foto);
} finally { await b.close(); }
