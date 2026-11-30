// Apaga logos claros de uma faixa de altura do corpo, direto na textura de cor do GLB.
// uso: node logo.mjs entrada.glb saida.glb ymin ymax [limiar=0.72] [sat=0.35] [faixas extras "ymin:ymax,..."]
// - ymin/ymax: faixa em metros, medida com o modelo em pé (pés em y=0)
// - marca texels "brancos" (min(r,g,b) > limiar e pouca saturação) cujos pontos 3D caem na faixa
// - pinta cada texel marcado com a média dos vizinhos não marcados (preenchimento por dentro)
import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import draco3d from 'draco3dgltf';
import sharp from 'sharp';
import { mat4, vec3 } from './mat.mjs';

const [entrada, saida, ymin, ymax, limiarS = '0.72', satS = '0.35', extras = ''] = process.argv.slice(2);
const faixas = [[+ymin, +ymax], ...extras.split(',').filter(Boolean).map((f) => f.split(':').map(Number))];
const limiar = +limiarS, satMax = +satS;
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({
  'draco3d.decoder': await draco3d.createDecoderModule(), 'draco3d.encoder': await draco3d.createEncoderModule() });
const doc = await io.read(entrada);
const root = doc.getRoot();

// textura de cor e malhas que a usam
const mat0 = root.listMaterials()[0];
const tex = mat0.getBaseColorTexture();
const img = sharp(Buffer.from(tex.getImage()));
const { data, info } = await img.ensureAlpha().raw().toBuffer({ resolveWithObject: true });
const W = info.width, H = info.height;

// posições no mundo (pose de repouso) de cada primitiva
const tris = [];
let yMin = Infinity;
for (const node of root.listNodes()) {
  const mesh = node.getMesh(); if (!mesh) continue;
  const M = node.getSkin() ? [1,0,0,0, 0,1,0,0, 0,0,1,0, 0,0,0,1] : node.getWorldMatrix(); // malha com esqueleto: a posição já vem no espaço do corpo
  for (const prim of mesh.listPrimitives()) {
    const pos = prim.getAttribute('POSITION'), uv = prim.getAttribute('TEXCOORD_0'), idx = prim.getIndices();
    const n = pos.getCount(), P = new Float32Array(n * 3), U = new Float32Array(n * 2);
    const t = [0, 0, 0], u = [0, 0];
    for (let i = 0; i < n; i++) {
      pos.getElement(i, t); const w = vec3.transformMat4(t, M); P.set(w, i * 3); yMin = Math.min(yMin, w[1]);
      uv.getElement(i, u); U[i * 2] = u[0]; U[i * 2 + 1] = u[1];
    }
    const I = idx ? idx.getArray() : Array.from({ length: n }, (_, i) => i);
    tris.push({ P, U, I });
  }
}

// rasteriza cada triângulo no espaço UV, interpolando a altura do ponto 3D
const marca = new Uint8Array(W * H);
const naFaixa = (y) => faixas.some(([a, b]) => y >= a && y <= b);
const claro = (k) => { const r = data[k] / 255, g = data[k + 1] / 255, b = data[k + 2] / 255; const mn = Math.min(r, g, b), mx = Math.max(r, g, b); return mn > limiar && (mx - mn) < satMax; };

let marcados = 0;
for (const { P, U, I } of tris) {
  for (let f = 0; f < I.length; f += 3) {
    const a = I[f], b = I[f + 1], c = I[f + 2];
    const ys = [P[a * 3 + 1] - yMin, P[b * 3 + 1] - yMin, P[c * 3 + 1] - yMin];
    if (!ys.some(naFaixa) && !(Math.min(...ys) < faixas[0][0] && Math.max(...ys) > faixas[0][1])) continue;
    const px = [U[a * 2] * W, U[b * 2] * W, U[c * 2] * W], py = [U[a * 2 + 1] * H, U[b * 2 + 1] * H, U[c * 2 + 1] * H];
    const x0 = Math.max(0, Math.floor(Math.min(...px))), x1 = Math.min(W - 1, Math.ceil(Math.max(...px)));
    const y0 = Math.max(0, Math.floor(Math.min(...py))), y1 = Math.min(H - 1, Math.ceil(Math.max(...py)));
    const den = (py[1] - py[2]) * (px[0] - px[2]) + (px[2] - px[1]) * (py[0] - py[2]);
    if (Math.abs(den) < 1e-9) continue;
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const sx = x + 0.5, sy = y + 0.5;
      const l0 = ((py[1] - py[2]) * (sx - px[2]) + (px[2] - px[1]) * (sy - py[2])) / den;
      const l1 = ((py[2] - py[0]) * (sx - px[2]) + (px[0] - px[2]) * (sy - py[2])) / den;
      const l2 = 1 - l0 - l1;
      if (l0 < -0.02 || l1 < -0.02 || l2 < -0.02) continue;
      const yy = l0 * ys[0] + l1 * ys[1] + l2 * ys[2];
      if (!naFaixa(yy)) continue;
      const k = (y * W + x) * 4;
      if (claro(k) && !marca[y * W + x]) { marca[y * W + x] = 1; marcados++; }
    }
  }
}
// engorda a marca em 2 texels (borda borrada do logo)
for (let it = 0; it < 2; it++) {
  const m2 = marca.slice();
  for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) if (!marca[y * W + x] && (marca[y * W + x - 1] || marca[y * W + x + 1] || marca[(y - 1) * W + x] || marca[(y + 1) * W + x])) {
    const k = (y * W + x) * 4, r = data[k], g = data[k + 1], b = data[k + 2];
    if (Math.max(r, g, b) > 90) m2[y * W + x] = 1; // só a borda clara/borrada, não o tecido escuro
  }
  marca.set(m2);
}
// preenche de fora para dentro com a média dos vizinhos já resolvidos
let falta = marca.reduce((s, v) => s + v, 0); const total = falta;
for (let it = 0; it < 200 && falta > 0; it++) {
  const novos = [];
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    if (!marca[y * W + x]) continue;
    let r = 0, g = 0, b = 0, n = 0;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, -1], [1, -1], [-1, 1]]) {
      const xx = x + dx, yy = y + dy; if (xx < 0 || yy < 0 || xx >= W || yy >= H || marca[yy * W + xx]) continue;
      const k = (yy * W + xx) * 4; r += data[k]; g += data[k + 1]; b += data[k + 2]; n++;
    }
    if (n >= 2) novos.push([y * W + x, r / n, g / n, b / n]);
  }
  for (const [i, r, g, b] of novos) { data[i * 4] = r; data[i * 4 + 1] = g; data[i * 4 + 2] = b; marca[i] = 0; falta--; }
}
const nova = await sharp(data, { raw: { width: W, height: H, channels: 4 } }).removeAlpha().webp({ quality: 88 }).toBuffer();
tex.setImage(new Uint8Array(nova)).setMimeType('image/webp');
await io.write(saida, doc);
console.log(JSON.stringify({ textura: [W, H], marcados, pintados: total, faixas }));
