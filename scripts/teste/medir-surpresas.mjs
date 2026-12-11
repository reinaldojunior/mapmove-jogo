// mede quantos pixels de cada surpresa de Campinas aparecem na câmera do jogo (fora do HUD), de 10 em 10 m
// uso: (servidor de dev na 5191) TIPOS=aero,planetario node medir-surpresas.mjs <5K|10K> [pace=300] [passo=10]
import { abrir } from './abrir-campinas.mjs';
import fs from 'fs';
const [, , dist = '5K', pace = '300', passoM = '5'] = process.argv;
const { b, p } = await abrir(dist);
p.on('console', (m) => { if (m.text().startsWith('ponto')) console.log(m.text(), new Date().toISOString().slice(11, 19)); });
const res = await p.evaluate(async ([pace, passoM, TIPOS]) => {
  const D = window.__dbg, J = window.__jogo, s = J.estado, pista = J.pista(), T = D.THREE, R = D.renderer(), sc = D.cena(), cam = D.camera();
  const cv = R.domElement.getBoundingClientRect();
  const K = 0.5, W = Math.round(cv.width * K), H = Math.round(cv.height * K);
  const rt = new T.WebGLRenderTarget(W, H); const buf = new Uint8Array(W * H * 4);
  // áreas cobertas pelo HUD (em pixels do canvas)
  const hud = [];
  for (const e of document.querySelectorAll('#hud *, #palco button, #minimapa')) {
    const r = e.getBoundingClientRect(), cs = getComputedStyle(e);
    if (e.closest('#dicaGestos') || !r.width || !r.height || cs.visibility === 'hidden' || cs.display === 'none' || +cs.opacity === 0) continue;
    const fundo = cs.backgroundColor !== 'rgba(0, 0, 0, 0)' || cs.backgroundImage !== 'none' || e.tagName === 'CANVAS' || e.tagName === 'BUTTON';
    if (fundo && r.width * r.height < cv.width * cv.height * 0.3) hud.push([(r.x - cv.x) * K, (r.y - cv.y) * K, (r.x - cv.x + r.width) * K, (r.y - cv.y + r.height) * K, e.id || e.className]);
  }
  const coberto = new Uint8Array(W * H);
  for (const [x0, y0, x1, y1] of hud) for (let y = Math.max(0, Math.floor(y0)); y < Math.min(H, y1); y++) for (let x = Math.max(0, Math.floor(x0)); x < Math.min(W, x1); x++) coberto[y * W + x] = 1;
  const preto = new T.MeshBasicMaterial({ color: 0, side: T.DoubleSide, toneMapped: false });
  const medir = () => {
    const grupos = D.campinas().grupos || [];
    const dono = new Map(); grupos.forEach((o, i) => o.g.traverse((x) => dono.set(x, i)));
    const mats = grupos.map((o, i) => new T.MeshBasicMaterial({ color: new T.Color().setRGB((10 * (i + 1)) / 255, 1, 0, T.LinearSRGBColorSpace), side: T.DoubleSide, toneMapped: false }));
    const salvo = [];
    sc.traverse((o) => {
      if (o.isMesh) { salvo.push([o, 'material', o.material]); o.material = dono.has(o) ? mats[dono.get(o)] : preto; }
      else if (o.isPoints || o.isSprite || o.isLine) { salvo.push([o, 'visible', o.visible]); o.visible = false; }
    });
    const bg = sc.background, fog = sc.fog; sc.background = new T.Color(0); sc.fog = null;
    R.setRenderTarget(rt); R.render(sc, cam); R.readRenderTargetPixels(rt, 0, 0, W, H, buf); R.setRenderTarget(null);
    sc.background = bg; sc.fog = fog;
    for (const [o, k, v] of salvo) o[k] = v;
    mats.forEach((m) => m.dispose());
    const cont = grupos.map(() => [0, 0]); // [livre, debaixo do HUD]
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const i = ((H - 1 - y) * W + x) * 4;
      if (buf[i + 1] !== 255 || buf[i] === 0 || buf[i + 2] !== 0) continue;
      const k = Math.round(buf[i] / 10) - 1; if (!cont[k]) continue;
      cont[k][coberto[y * W + x]]++;
    }
    return grupos.map((o, i) => [o.tipo, cont[i][0], cont[i][1]]);
  };
  const els = D.campinas().els.map((e) => ({ tipo: e.tipo, s: e.s, lado: e.lado }));
  const janelas = els.filter((e) => !TIPOS || TIPOS.includes(e.tipo)).map((e) => [e.s - 320, e.s + (e.tipo === 'aero' ? 160 : 60)]);
  const dif = (a, b2) => Math.atan2(Math.sin(a - b2), Math.cos(a - b2));
  J.controles.giro = () => { if (s.retornoAuto) return 0; const a = pista.em(Math.min(pista.total, s.s + 10)).ang; return Math.max(-1, Math.min(1, dif(a, s.ang) * 3 - (s.d || 0) * 0.35)); };
  s.modo = 'teste-manual'; s.paceBase = pace;
  const amostras = [];
  const pontos = new Set();
  for (const [a, z] of janelas) for (let x = Math.ceil(a / passoM) * passoM; x <= z; x += passoM) if (x > 5 && x < pista.total - 5) pontos.add(x);
  for (const alvo of [...pontos].sort((a, b) => a - b)) {
    const s0 = Math.max(0, alvo - 1.5), q = pista.em(s0);
    Object.assign(s, { s: s0, sMax: s0, x: q.x, z: q.z, ang: q.ang, camAng: q.ang, d: 0, parado: 0, giroPend: 0, y: 0, v: 1000 / pace });
    const t0p = performance.now();
    for (let i = 0; i < 30 && s.s < alvo; i++) { s.agua = 100; s.energia = 100; s.penal = 0; s.modo = 'jogando'; J.passo(1 / 60); D.desenhar(1 / 60); s.modo = 'teste-manual'; }
    if (amostras.length % 25 === 0) console.log('ponto', alvo, pontos.size);
    const tm = performance.now(); const med = medir(); if (amostras.length === 3) console.log('ponto ms', (tm - t0p).toFixed(0), (performance.now() - tm).toFixed(0));
    amostras.push([alvo, med.filter((x) => x[1] + x[2] > 0)]);
    await new Promise((r) => setTimeout(r, 0));
  }
  return { W, H, hud: hud.map((h) => h.map((v) => (typeof v === 'number' ? Math.round(v) : v))), els, amostras };
}, [Number(pace), Number(passoM), process.env.TIPOS || '']);
fs.writeFileSync(`vista-${dist}.json`, JSON.stringify(res));
// resumo: para cada surpresa, metros em que aparece com ≥ 0,3% da tela livre, pico e onde
const tela = res.W * res.H;
for (const e of res.els) {
  const serie = res.amostras.map(([ss, l]) => [ss, ...(l.find((x) => x[0] === e.tipo) || [0, 0, 0]).slice(1)]);
  const bons = serie.filter((x) => x[1] / tela >= 0.003);
  const pico = serie.reduce((m, x) => (x[1] > m[1] ? x : m), [0, 0, 0]);
  const cob = serie.reduce((m, x) => m + x[2], 0), liv = serie.reduce((m, x) => m + x[1], 0);
  console.log(`${e.tipo.padEnd(11)} s=${Math.round(e.s)} lado=${e.lado} | ${bons.length * Number(passoM)} m com ≥0,3% | pico ${(100 * pico[1] / tela).toFixed(1)}% em s=${pico[0]} | sob HUD ${(100 * cob / Math.max(1, cob + liv)).toFixed(0)}%`);
}
await b.close();
