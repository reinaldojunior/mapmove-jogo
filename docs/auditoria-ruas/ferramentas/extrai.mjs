// extrai do jogo (vista do 6K perto da largada): triângulos das malhas urbanas e da prova, a rede recalculada e a pista
import { createRequire } from 'node:module'; import fs from 'fs';
const { chromium, devices } = createRequire(import.meta.url)('playwright'); // (instalado fora do projeto)
const [, , saida, Q = 'urbano=1', S = '60', DIST = '6K', MW = '300', MH = '170'] = process.argv;
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const p = await (await b.newContext({ ...devices['Pixel 7'] })).newPage();
p.on('pageerror', (e) => console.log('[err]', e.message));
await p.addInitScript(() => localStorage.setItem('mapmove-prova', '1-meia-maratona-de-indaiatuba-2026-12-13'));
await p.goto('http://localhost:5191/?' + Q); await p.waitForTimeout(4000);
if (await p.isVisible('#btnPopupAgoraNao')) await p.click('#btnPopupAgoraNao');
await p.click('#btnJogar'); await p.waitForTimeout(1200);
await p.locator('#provaDistancias button', { hasText: DIST }).first().click(); await p.click('#btnCorrer');
await p.waitForSelector('#btnLargar', { state: 'visible', timeout: 600000 }); await p.click('#btnLargar');
await p.waitForFunction(() => window.__jogo.estado.modo === 'jogando', null, { timeout: 600000 });
await p.waitForTimeout(3000);
const r = await p.evaluate(async ([S, MW, MH]) => {
  const J = window.__jogo, D = window.__dbg, m = J.mundo(), pista = J.pista(), cena = D.cena(), q = pista.em(S);
  const cx = q.x, cz = q.z, dentro = (x, z) => Math.abs(x - cx) < MW && Math.abs(z - cz) < MH;
  J.urbano?.()?.atualizar(cx, cz, 1e12, true); m.atualizar(cx, cz, 0, true); cena.updateMatrixWorld(true);
  const urb = cena.getObjectByName('construcoesUrbanas'), tris = [], v = new D.THREE.Vector3();
  const pega = (raiz, grupo) => raiz.traverse((o) => {
    if (!o.isMesh || o.isInstancedMesh || !o.geometry?.attributes?.position) return;
    if (grupo === 'prova' && urb && (o === urb || urb.getObjectById(o.id))) return;
    const pos = o.geometry.attributes.position, idx = o.geometry.index, n = idx ? idx.count : pos.count, nome = (Array.isArray(o.material) ? o.material[0] : o.material)?.name || '';
    for (let t = 0; t < n; t += 3) {
      const P = [];
      for (let k = 0; k < 3; k++) { v.fromBufferAttribute(pos, idx ? idx.getX(t + k) : t + k).applyMatrix4(o.matrixWorld); P.push(+v.x.toFixed(2), +v.y.toFixed(2), +v.z.toFixed(2)); }
      if (!dentro(P[0], P[2]) && !dentro(P[3], P[5]) && !dentro(P[6], P[8])) continue;
      tris.push([grupo, nome || o.name || '?', ...P]);
    }
  });
  if (urb) pega(urb, 'urbano');
  // malhas da prova (fita, calçada, travessas, ruas do mapa): tudo que não é o chão nem o urbano, perto do chão
  const nomes = {};
  cena.traverse((o) => { if (o.isMesh && !o.isInstancedMesh && o.geometry?.attributes?.position && !(urb && urb.getObjectById(o.id)) && o !== urb) { const mm = (Array.isArray(o.material) ? o.material[0] : o.material); nomes[(mm?.name || '') + '|' + (o.name || '') + '|' + o.geometry.attributes.position.count] = 1; } });
  // rede recalculada (mesmo módulo e mesma regra de "pular" de construcoesUrbanas.js)
  const dados = await (await fetch('/urbano/1-meia-maratona-de-indaiatuba-2026-12-13/percurso.json')).json();
  const { montarRede } = await import('/src/redeRuas.js');
  const BEIRA = 7.4;
  const rede = montarRede(dados.ruas.map(([w, linha, tipo, ponte, mao = 0, fx = 0]) => ({ w, pts: linha.map(([X, Z]) => m.deDados(X, Z)), tipo, ponte, mao, fx })),
    { pular: (n) => m.perto(n.x, n.z).d < BEIRA + 3 || n.contorno.some(([x, z]) => m.perto(x, z).d < BEIRA + 5.5) });
  const perto = (x, z) => Math.abs(x - cx) < MW + 60 && Math.abs(z - cz) < MH + 60;
  const arestas = rede.arestas.filter((a) => a.amostras.some(([x, z]) => perto(x, z))).map((a) => ({ w: a.w, tipo: a.tipo, ponte: a.ponte, mao: a.mao, fim: a.fim, nos: a.nos, linha: a.linha.map(([x, z]) => [+x.toFixed(2), +z.toFixed(2)]), amostras: a.amostras.map(([x, z]) => [+x.toFixed(2), +z.toFixed(2), +m.perto(x, z).d.toFixed(1)]) }));
  const nos = rede.nos.map((n, i) => ({ i, x: n.x, z: n.z, n: n.ruas.length, pulado: !!n.pulado, contorno: n.contorno })).filter((n) => perto(n.x, n.z));
  const pis = []; for (let s = 0; s < pista.total; s += 2) { const a = pista.em(s); if (perto(a.x, a.z)) pis.push([+a.x.toFixed(2), +a.z.toFixed(2), +s]); }
  const A = m.deDados(0, 0), Bx = m.deDados(1, 0), Bz = m.deDados(0, 1);
  return { centro: [cx, cz], MW, MH, tris, nomes: Object.keys(nomes), arestas, nos, pista: pis, afim: [A, Bx, Bz], info: J.urbano?.()?.info?.() };
}, [+S, +MW, +MH]);
fs.writeFileSync(saida, JSON.stringify(r)); console.log('tris', r.tris.length, 'arestas', r.arestas.length, 'nos', r.nos.length, 'pista', r.pista.length);
await b.close();
