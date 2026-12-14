import fs from 'fs';
import { medirSuperficies, resumoSuperficies } from '../../../scripts/inspecao/superficies.mjs';
const r = JSON.parse(fs.readFileSync(process.argv[2]));
const TIPO = { 'urbano-asfalto': 0, 'urbano-cruzamento': 0, 'urbano-calcada': 1, 'urbano-grama': 2 };
const l = r.tris.filter((t) => t[1] in TIPO);
const tris = new Float32Array(l.length * 10);
l.forEach((t, i) => { tris[i * 10] = TIPO[t[1]]; for (let k = 0; k < 9; k++) tris[i * 10 + 1 + k] = t[2 + k]; });
const [cx, cz] = r.centro, GW = Math.trunc(1600 * 0.342 / 0.25), GH = Math.trunc(900 * 0.342 / 0.25);
const jan = { x0: cx - GW / 2 * 0.25, z0: cz - GH / 2 * 0.25, x1: cx + GW / 2 * 0.25, z1: cz + GH / 2 * 0.25 };
const faixa = r.pista.map(([x, z]) => [x, z]);
const casos = {
  'conta da auditoria (janela inteira, sem margem)': { ...jan, ladrilho: 1e6, margem: 0, conta: 'auditoria' },
  'conta da auditoria, em ladrilhos de 250 m': { ...jan, conta: 'auditoria' },
  'conta nova (sem serrilhado e sem canto de quarteirão)': { ...jan },
  'conta nova + faixa da prova como piso (= inspetor)': { ...jan, faixa },
};
const out = {};
for (const [nome, op] of Object.entries(casos)) {
  const t = Date.now(), m = medirSuperficies(tris, op); out[nome] = m;
  const h = [0, 0, 0, 0]; for (const f of m.frestas) h[f.m2 <= 0.0625 ? 0 : f.m2 < 1 ? 1 : f.m2 < 5 ? 2 : 3]++;
  console.log(nome + ':', JSON.stringify(resumoSuperficies(m)), `| frestas por tamanho: 1 célula ${h[0]}, <1 m² ${h[1]}, 1–5 m² ${h[2]}, ≥5 m² ${h[3]}`, `| ${Date.now() - t} ms`);
}
console.log('ilhas na janela:', out['conta nova + faixa da prova como piso (= inspetor)'].ilhas.map((a) => a.m2.toFixed(0) + ' m²').join(', '));
fs.writeFileSync(process.argv[3], JSON.stringify({ aud: out['conta da auditoria (janela inteira, sem margem)'], novo: out['conta nova + faixa da prova como piso (= inspetor)'] }));
