import { chromium, devices } from 'playwright';
export async function abrir(dist, slug = 'circuito-de-corridas-pague-menos-3-etapa-campinas-2027-2027-04-18') {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const ctx = await b.newContext({ ...devices['Pixel 7'] });
  const p = await ctx.newPage();
  p.on('pageerror', (e) => console.log('[err]', e.message));
  await p.addInitScript((s) => localStorage.setItem('mapmove-prova', s), slug);
  await p.goto('http://localhost:5191/', { waitUntil: 'load' });
  await p.waitForTimeout(5000);
  if (await p.isVisible('#btnPopupAgoraNao')) await p.click('#btnPopupAgoraNao');
  await p.click('#btnJogar'); await p.waitForTimeout(800);
  await p.locator('#provaDistancias button', { hasText: dist }).first().click();
  await p.click('#btnCorrer');
  await p.waitForSelector('#btnLargar', { state: 'visible', timeout: 300000 });
  await p.click('#btnLargar');
  await p.waitForFunction(() => window.__jogo.estado.modo === 'jogando', null, { timeout: 300000 });
  await p.waitForTimeout(3000);
  return { b, p };
}
