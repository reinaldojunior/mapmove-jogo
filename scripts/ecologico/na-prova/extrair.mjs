// Parque Ecológico dentro da Meia de Indaiatuba, passo 1: abre a página do parque e copia as peças que ficam ao alcance da vista de quem corre,
// com a cor já pronta em cada vértice (cor da peça × cor do material × cor da cópia) e as poucas imagens que valem a pena.
// Uso (com `npx vite --port 5191 --strictPort`): node scripts/ecologico/na-prova/extrair.mjs pista.json pasta-de-saida
//   pista.json = { trilha: [[x, z], ...] } no sistema do parque. Saída: bruto.json + bruto.bin + imagens PNG.
import fs from 'node:fs';
import { createRequire } from 'node:module';
const acha = () => { for (const base of [import.meta.url, '/opt/node22/lib/node_modules/']) try { return createRequire(base)('playwright'); } catch { /* tenta o próximo */ } throw new Error('Playwright não encontrado'); };
const { chromium } = acha(), [, , entrada, saida] = process.argv, { trilha } = JSON.parse(fs.readFileSync(entrada)); fs.mkdirSync(saida, { recursive: true });
const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist'] });
try {
  const p = await (await b.newContext({ viewport: { width: 320, height: 200 } })).newPage(); p.on('pageerror', (e) => console.log('[erro]', e.stack?.slice(0, 500)));
  await p.goto(`http://localhost:${process.env.PORTA || 5191}/ecologico/?q=2&palco=1&festas=0&juntos=0`); await p.waitForFunction(() => window.__eco?.pronto, null, { timeout: 60000, polling: 300 });
  const L = await p.evaluate(async (trilha) => {
    __eco.parado = true; const e = __eco, V3 = e.cam.position.constructor, M4 = e.cam.matrixWorld.constructor, cena = e.cena; cena.updateMatrixWorld(true);
    const longe = (x, z) => { let m = 1e9; for (const [a, b] of trilha) { const d = (a - x) ** 2 + (b - z) ** 2; if (d < m) m = d; } return Math.sqrt(m); };
    // quais grupos vêm, até que distância da pista (m) e que imagens ficam; as outras imagens viram a cor média delas
    const GRUPO = { 4: 150, 5: 150, 8: 120, 9: 170, 12: 120, 13: 150, 14: 175, 16: 175, 17: 330, 18: 260, 19: 260, 21: 170, 22: 2000, 23: 2000, 25: 170, 39: 120, 48: 90, 52: 120 };
    const FORA = /aguapés|clarão|horizonte|dentro do|grama em volta/, GUARDA = [[4, 0, 500], [5, 320, 192], [9, 1000, 700], [22, 256, 512], [23, 2048, 512], [25, 256, 1024], [25, 512, 256], [25, 1024, 1024], [52, 0, 1000], [13, 512, 1024], [13, 1024, 128]];
    const nome = (o) => { let q = o, n = ''; while (q && q !== cena) { if (q.name) n = q.name + '/' + n; q = q.parent; } return n; };
    const ims = new Map(), imagens = [], medias = new Map();
    const tela = (im, w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; let f = im; if (im.data) { f = document.createElement('canvas'); f.width = im.width; f.height = im.height; const D = new ImageData(im.width, im.height), t = im.data.length / (im.width * im.height); for (let i = 0; i < im.width * im.height; i++) for (let q = 0; q < 4; q++) D.data[i * 4 + q] = q < t ? im.data[i * t + q] : q === 3 ? 255 : im.data[i * t]; f.getContext('2d').putImageData(D, 0, 0); } c.getContext('2d', { willReadFrequently: true }).drawImage(f, 0, 0, w, h); return c; };
    const media = (im) => { if (!medias.has(im)) { const D = tela(im, 32, 32).getContext('2d').getImageData(0, 0, 32, 32).data, s = [0, 0, 0, 0]; for (let i = 0; i < D.length; i += 4) { const a = D[i + 3] / 255; for (let k = 0; k < 3; k++) s[k] += a * ((D[i + k] / 255) ** 2.2); s[3] += a; } medias.set(im, s.slice(0, 3).map((v) => v / (s[3] || 1))); } return medias.get(im); };
    const guarda = (im, flip) => { if (!ims.has(im)) { const m = Math.min(1, 2048 / Math.max(im.width, im.height)); ims.set(im, imagens.length); imagens.push({ w: Math.round(im.width * m), h: Math.round(im.height * m), flip, dado: tela(im, Math.round(im.width * m), Math.round(im.height * m)).toDataURL('image/png') }); } return ims.get(im); };
    // cor média de cada foto de piso (MEDIA, em taquaral/mundo.js): no parque ela tinge a peça; aqui entra na cor do vértice
    const TOM = [[0.1197, 0.203, 0.0426], [0.069, 0.0436, 0.0157], [0.1391, 0.0981, 0.034], [0.1089, 0.0799, 0.053], [0.0613, 0.0382, 0.025], [0.0799, 0.0551, 0.0404], [0.1278, 0.104, 0.0609], [0.2716, 0.2414, 0.1634], [0.228, 0.0972, 0.0382], [0.3156, 0.0847, 0.023]];
    const pecas = []; let k = 0;
    for (const c of cena.children) { k++; const ate = GRUPO[k]; if (!ate) continue;
      c.traverseVisible((o) => {
        if (!o.isMesh || o.isSkinnedMesh || !o.geometry.attributes.position) return; const n = nome(o); if (FORA.test(n)) return; const g = o.geometry, P = g.attributes.position, N = g.attributes.normal, C = g.attributes.color, U = g.attributes.uv, ix = g.index, mats = [o.material].flat();
        for (const [mi, m] of mats.entries()) {
          if (m.visible === false || m.isShaderMaterial || m.transparent) continue; const faixa = Array.isArray(o.material) ? g.groups.filter((q) => q.materialIndex === mi) : [{ start: 0, count: Infinity }];
          const chave = String(m.customProgramCacheKey?.()), [, v, forca] = /^veste(\d+)\|[^|]*\|([\d.]+)/.exec(chave) || [], tom = v ? TOM[v].map((c) => 1 + (c / (TOM[v][0] * 0.3 + TOM[v][1] * 0.6 + TOM[v][2] * 0.1) - 1) * +forca) : [1, 1, 1], classe = { 0: 'grama', 4: 'asfalto', 7: 'concreto', 8: 'terra', 3: 'bloquete' }[v] || 'liso', im = m.map?.image, tex = im?.width && U && GUARDA.some(([q, w, h]) => q === k && im.width >= w && im.height >= h && (w < 1000 || k !== 25 || im.width === im.height)) && !(m.map.wrapS === 1000 && k !== 5) ? guarda(im, m.map.flipY) : -1, md = im?.width && tex < 0 ? media(im) : [1, 1, 1], base = [m.color.r * md[0] * tom[0], m.color.g * md[1] * tom[1], m.color.b * md[2] * tom[2]];
          const faz = (mat, cor, ref) => {
            const pos = [], nor = [], col = [], uv = [], idx = [], novo = new Map(), a = new V3(), nm = new V3(), d9 = mat.determinant() < 0;
            for (const f of faixa) { const fim = Math.min(f.start + f.count, ix ? ix.count : P.count, g.drawRange.start + g.drawRange.count);
              for (let i = Math.max(f.start, g.drawRange.start); i + 2 < fim; i += 3) { const t = [0, 1, 2].map((j) => (ix ? ix.getX(i + j) : i + j)); if (!ref) { a.fromBufferAttribute(P, t[0]).applyMatrix4(mat); if (longe(a.x, a.z) > ate) continue; } if (d9) t.reverse();
                for (const j of t) { let q = novo.get(j); if (q === undefined) { novo.set(j, q = pos.length / 3); a.fromBufferAttribute(P, j).applyMatrix4(mat); pos.push(a.x, a.y, a.z); if (N) nm.fromBufferAttribute(N, j).transformDirection(mat); else nm.set(0, 1, 0); nor.push(nm.x, nm.y, nm.z); const vc = m.vertexColors && C ? [C.getX(j), C.getY(j), C.getZ(j)] : [1, 1, 1]; col.push(...vc.map((w, h) => w * base[h] * cor[h])); if (tex >= 0) uv.push(U.getX(j), U.getY(j)); } idx.push(q); } } }
            if (idx.length) pecas.push({ k, n, classe, tex, dupla: m.side === 2, corte: m.alphaTest || 0, pos, nor, col, uv, idx });
          };
          if (o.isInstancedMesh) { const q = new M4(), a = new V3(); for (let i = 0; i < o.count; i++) { o.getMatrixAt(i, q); q.premultiply(o.matrixWorld); a.setFromMatrixPosition(q); if (longe(a.x, a.z) > ate) continue; const cor = o.instanceColor ? [0, 1, 2].map((h) => o.instanceColor.array[i * 3 + h]) : [1, 1, 1]; faz(q, cor, true); } } else faz(o.matrixWorld, [1, 1, 1], false);
        } }); }
    // junta por (grupo, nome, classe, imagem) para não mandar milhares de pedacinhos
    const J = new Map(); for (const q of pecas) { const c = [q.k, q.n, q.classe, q.tex, q.dupla, q.corte].join('|'); if (!J.has(c)) J.set(c, { ...q, pos: [], nor: [], col: [], uv: [], idx: [] }); const d = J.get(c), b = d.pos.length / 3; for (const h of ['pos', 'nor', 'col', 'uv']) for (const v of q[h]) d[h].push(v); for (const v of q.idx) d.idx.push(v + b); }
    const b64 = (a) => { const u = new Uint8Array(a.buffer); let s = ''; for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode.apply(null, u.subarray(i, i + 32768)); return btoa(s); };
    window.__L = [...J.values()]; window.__pega = (i) => { const q = window.__L[i]; return { k: q.k, n: q.n, classe: q.classe, tex: q.tex, dupla: q.dupla, corte: q.corte, nv: q.pos.length / 3, ni: q.idx.length, pos: b64(Float32Array.from(q.pos)), nor: b64(Float32Array.from(q.nor)), col: b64(Float32Array.from(q.col)), uv: b64(Float32Array.from(q.uv)), idx: b64(Uint32Array.from(q.idx)) }; };
    // árvores (espécie, raio e altura já decididos), moitas, carros parados, água e a grade do chão
    const [veg, ent, viv, rel, alt, lag, lao, car] = await Promise.all(['vegetacao', 'entorno', 'vivo', 'relevo', 'alturas', 'lago', 'lago-oeste-lugares', 'carros'].map((q) => import(`/ecologico/${q}.js`)));
    const arvores = veg.plantio(ent.ARVORES, viv.VIAS_A_PE).filter((t) => longe(t.x, t.z) < 210).map((t) => [+t.x.toFixed(2), +t.z.toFixed(2), +t.r.toFixed(2), +t.h.toFixed(2), t.n, t.tinta || 0]);
    const carros = [], q4 = new M4(), a = new V3(), dir = new V3(); cena.getObjectByName('carros parados').traverse((o) => { if (!o.isInstancedMesh || !/^carro /.test(o.name)) return; for (let i = 0; i < o.count; i++) { o.getMatrixAt(i, q4); q4.premultiply(o.matrixWorld); a.setFromMatrixPosition(q4); if (longe(a.x, a.z) < 130) carros.push([o.name.split(' ')[1], ...q4.elements.map((v) => +v.toFixed(4)), ...(o.instanceColor ? [0, 1, 2].map((h) => +o.instanceColor.array[i * 3 + h].toFixed(4)) : [1, 1, 1])]); } });
    const G = { x0: -300, z0: -290, p: 2, nx: 536, nz: 296 }, h = new Float32Array(G.nx * G.nz); for (let j = 0; j < G.nz; j++) for (let i = 0; i < G.nx; i++) { const x = G.x0 + i * G.p, z = G.z0 + j * G.p; h[j * G.nx + i] = z < -84 || (x < -66 && z < -40) ? rel.soloLonge(x, z) : rel.solo(x, z); }
    return { total: window.__L.length, imagens, arvores, carros, solo: { ...G, h: b64(h) }, agua: { y: alt.NIVEL_LAGO, leste: lag.AGUA, oeste: Object.fromEntries(Object.entries(lao).filter(([, v]) => Array.isArray(v) || typeof v === 'number')) } };
  }, trilha);
  const ficha = { pecas: [], imagens: L.imagens.map(({ w, h, flip }) => ({ w, h, flip })), arvores: L.arvores, carros: L.carros, solo: { ...L.solo, h: 0 }, agua: L.agua }, partes = []; let fim = 0; const poe = (s) => { const d = Buffer.from(s, 'base64'), i = fim; partes.push(d); fim += d.length; return i; };
  L.imagens.forEach((m, i) => fs.writeFileSync(`${saida}/im-${i}.png`, Buffer.from(m.dado.split(',')[1], 'base64'))); ficha.solo.h = poe(L.solo.h);
  for (let i = 0; i < L.total; i++) { const q = await p.evaluate((i) => window.__pega(i), i); for (const h of ['pos', 'nor', 'col', 'uv', 'idx']) q[h] = poe(q[h]); ficha.pecas.push(q); }
  fs.writeFileSync(`${saida}/bruto.bin`, Buffer.concat(partes)); fs.writeFileSync(`${saida}/bruto.json`, JSON.stringify(ficha));
  console.log(ficha.pecas.length, 'peças,', Math.round(ficha.pecas.reduce((s, q) => s + q.ni / 3, 0)), 'triângulos,', L.imagens.length, 'imagens,', L.arvores.length, 'árvores,', L.carros.length, 'carros,', Math.round(fim / 1e6), 'MB');
} finally { await b.close(); }
