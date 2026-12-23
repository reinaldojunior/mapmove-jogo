// Fotos e números do piloto, no próprio jogo: a mesma prova, câmera, hora e clima no cenário original e no novo.
// uso (com npx vite --port 5191 --strictPort rodando): node scripts/cidade/capturas.mjs <pasta> [original|nova|ambos] [nivel 0|1|2] [vistas,separadas,por,vírgula]
// sai: <modo>-<vista>.png (Pixel 7, tela do jogo) e <modo>-n<nivel>.json (triângulos, desenhos por quadro, texturas, download).
// Sem placa de vídeo cada modo leva uns 2 minutos; "ambos" roda os dois ao mesmo tempo. FPS não sai daqui: só no celular (?fps=1).
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
const { chromium, devices } = createRequire(import.meta.url)('playwright');

const [pasta, quais = 'ambos', nivel = '0', so = ''] = process.argv.slice(2); fs.mkdirSync(pasta, { recursive: true });
const PROVA = 'corrida-da-virada-sp', TELA = { width: 412, height: 839 }, MINI = { width: 80, height: 160 };
// lugares fixos (lat, lng), iguais nos dois modos: `em` põe o corredor; `de`/`para` = câmera livre [lat, lng, altura]
const VISTAS = {
  corredor: { em: [-23.545142, -46.638015] },
  chegando: { s: 11558 }, esquina: { s: 11618 }, flanco: { s: 11708 }, viaduto: { s: 11758 }, xavier: { s: 11848 },
  aerea: { em: [-23.545142, -46.638015], aerea: [-23.5461, -46.6388] },
  lateral: { em: [-23.545939, -46.638775], de: [-23.545939, -46.638775, 1.7], para: [-23.54562, -46.63905, 11] },
  theatro: { em: [-23.5456, -46.6385], de: [-23.54575, -46.63822, 2.2], para: [-23.5456, -46.6388, 11] },
  // etapa 2: o Theatro por todos os lados. `s` põe o corredor (a luz da prova anda com ele); uv = câmera no plano do prédio
  // [largura, profundidade, altura sobre o piso dele] → alvo, igual nos dois cenários
  thFundosCorrida: { s: 11566 }, thPracaCorrida: { s: 11680 },
  thFundos: { s: 11613, uv: [[-7, 113, 2.4], [1, 84, 15]] }, thPraca: { s: 11710, uv: [[36.5, 76, 2.2], [19, 42, 10]] }, thGaleria: { s: 11724, uv: [[35, 33, 1.5], [18, 37, 9.5]] },
  thRua: { s: 11570, uv: [[-46, 92, 3.2], [-19, 52, 11]] }, thFrente: { s: 11778, uv: [[7, -33, 2.5], [-1, 0, 12.5]] }, thTelhado: { s: 11668, uv: [[50, 118, 62], [0, 42, 20]] }, thCupula: { s: 11778, uv: [[-32, -26, 48], [1, 46, 22]] }, thQuina: { s: 11739 }
};
const TH = { o: [-23.5455, -46.6388], c: [-9, 10.55], u: [0.80914, 0.58761], v: [0.58761, -0.80914], y: -71.99 };

async function rodar(modo) {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const cx = await b.newContext({ ...devices['Pixel 7'], deviceScaleFactor: 2, serviceWorkers: 'block' }), p = await cx.newPage(), erros = [];
  p.on('pageerror', (e) => erros.push(e.message));
  await p.addInitScript(() => { let a = 7; window.__semente = (v) => { a = v; }; Math.random = () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }); // torcida igual nos dois modos
  await p.addInitScript(([q, n]) => { localStorage.setItem('mapmove-prova', q); localStorage.setItem('mapmove-qualidade', n); }, [PROVA, nivel]);
  await p.goto('http://localhost:5191/' + (modo === 'nova' ? '?cidade=nova' : ''), { waitUntil: 'load' }); await p.waitForTimeout(3000);
  if (await p.isVisible('#btnPopupAgoraNao')) await p.click('#btnPopupAgoraNao');
  await p.click('#btnJogar'); await p.waitForTimeout(500); await p.locator('#provaDistancias button').first().click(); await p.click('#btnCorrer');
  await p.waitForTimeout(1500); await p.setViewportSize(MINI); // tela mínima só durante a carga
  await p.waitForSelector('#btnLargar', { state: 'visible', timeout: 300000 }); await p.evaluate(() => document.querySelector('#btnLargar').click());
  await p.waitForFunction(() => window.__jogo.estado.modo === 'jogando', null, { timeout: 300000 });
  await p.evaluate((n) => { window.__dbg.qualidade(n); window.requestAnimationFrame = () => 0; const e = document.createElement('style'); e.textContent = '#hud,#controles,#aviso,.toast{display:none!important}'; document.head.append(e); }, +nivel);
  const saida = { modo, nivel: +nivel, vistas: {} };
  for (const [nome, v] of Object.entries(VISTAS)) {
    if (so && !so.split(',').includes(nome)) continue;
    await p.setViewportSize(MINI);
    await p.evaluate(([v, TH]) => {
      const J = window.__jogo, D = window.__dbg, P = J.pista(), e = J.estado, s = v.s ?? P.localizar(...v.em).s, q = P.em(s); D.clima('sol');
      window.__semente(Math.round(s)); const n = Math.abs((e.sMax || 0) - s) > 600 ? 45 : 12; Object.assign(e, { s, sMax: s, x: q.x, z: q.z, ang: q.ang, d: 0, camTeste: null });
      for (let i = 0; i < n; i++) { e.s = e.sMax = s; D.desenhar(0.1); } // o cenário reciclado alcança o corredor
      if (v.aerea) { const a = P.paraLocal(...v.em), t = P.paraLocal(...v.aerea), dx = t.x - a.x, dz = t.z - a.z, l = Math.hypot(dx, dz); e.camTeste = { pos: [a.x - dx / l * 50, q.y + 55, a.z - dz / l * 50], alvo: [a.x + dx / l * 60, q.y, a.z + dz / l * 60] }; }
      if (v.de) { const a = P.paraLocal(v.de[0], v.de[1]), t = P.paraLocal(v.para[0], v.para[1]); e.camTeste = { pos: [a.x, q.y + v.de[2], a.z], alvo: [t.x, q.y + v.para[2], t.z] }; }
      if (v.uv) { const O = P.paraLocal(...TH.o), l = ([a, b, h]) => [O.x + TH.c[0] + a * TH.u[0] + b * TH.v[0], TH.y + h, O.z + TH.c[1] + a * TH.u[1] + b * TH.v[1]]; e.camTeste = { pos: l(v.uv[0]), alvo: l(v.uv[1]) }; }
    }, [v, TH]);
    await p.setViewportSize(TELA);
    await p.evaluate(() => { window.dispatchEvent(new Event('resize')); for (let i = 0; i < 3; i++) window.__dbg.desenhar(1 / 60); });
    saida.vistas[nome] = await p.evaluate(() => { // desenhos do quadro inteiro e só os da cidade nova
      const D = window.__dbg, R = D.renderer(), g = D.cidade()?.grupo, fn = R.renderBufferDirect; let cidade = 0, cidadeSombra = 0, cidadeTri = 0;
      R.renderBufferDirect = function (c, s, geo, m, o) { if (g && o.parent === g) { if (m.type === 'MeshDepthMaterial') cidadeSombra++; else { cidade++; cidadeTri += (Math.min(geo.drawRange.count, (geo.index || geo.attributes.position).count) / 3) * (o.count || 1); } } return fn.apply(this, arguments); };
      R.info.autoReset = false; R.info.reset(); D.desenhar(1 / 60); const i = R.info; R.renderBufferDirect = fn; R.info.autoReset = true;
      return { desenhos: i.render.calls, triangulos: i.render.triangles, texturas: i.memory.textures, geometrias: i.memory.geometries, cidade, cidadeSombra, cidadeTri: Math.round(cidadeTri) };
    });
    await p.screenshot({ path: path.join(pasta, `${modo}-${nome}.png`) });
    console.log(modo, nome, JSON.stringify(saida.vistas[nome]));
  }
  saida.cidade = await p.evaluate(() => window.__dbg.cidade()?.info() || null); { const d = `public/cidade/${PROVA}/`; saida.baixadoKB = modo === 'nova' ? Math.round(fs.readdirSync(d).reduce((t, f) => t + fs.statSync(d + f).size, 0) / 1024) : 0; } saida.erros = erros;
  fs.writeFileSync(path.join(pasta, `${modo}-n${nivel}.json`), JSON.stringify(saida, null, 1)); console.log(modo, JSON.stringify(saida.cidade), saida.baixadoKB, 'KB', erros.length, 'erros'); await b.close();
}
await Promise.all((quais === 'ambos' ? ['original', 'nova'] : [quais]).map(rodar));
