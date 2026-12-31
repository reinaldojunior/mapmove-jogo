// Parque Ecológico no fim da 21K da Meia de Indaiatuba: o cenário muda, a prova não. Pacote feito por scripts/ecologico/na-prova/
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { lugarDoParque, mesmaPista } from '../src/parqueNaProva.js';
import { MeshoptDecoder as MD } from 'three/addons/libs/meshopt_decoder.module.js';

const PASTA = 'public/mundo/1-meia-maratona-de-indaiatuba-2026-12-13/parque', ficha = JSON.parse(fs.readFileSync(PASTA + '/parque.json')), bin = fs.readFileSync(PASTA + '/parque.bin'), main = fs.readFileSync('src/main.js', 'utf8');
await MD.ready;
const le = ([i, n], conta, passo, modo) => { const o = new Uint8Array(conta * passo); MD.decodeGltfBuffer(o, conta, passo, new Uint8Array(bin.buffer, bin.byteOffset + i, n), modo); return o.buffer; };
const A = ficha.alturas, h2 = new Int16Array(le(A.b, A.nx * A.nz, 4, 'ATTRIBUTES')), alturas = Float32Array.from({ length: A.nx * A.nz }, (_, i) => (h2[i * 2] === -32768 ? NaN : h2[i * 2] / 100)), peso = new Uint8Array(bin.buffer.slice(bin.byteOffset + ficha.peso.b[0], bin.byteOffset + ficha.peso.b[0] + ficha.peso.b[1]));
const L = lugarDoParque({ ficha, alturas, peso });

test('pacote leve: o que o celular baixa e desenha cabe no limite', () => {
  const kb = fs.readdirSync(PASTA).reduce((s, f) => s + fs.statSync(`${PASTA}/${f}`).size, 0) / 1024; assert.ok(kb < 4200, kb + ' KB');
  assert.deepEqual(fs.readdirSync(PASTA).sort(), ['imagens.webp', 'parque.bin', 'parque.json', 'pisos.webp']);
  const tri = ficha.malhas.reduce((s, m) => s + m.i / 3, 0); assert.ok(tri > 1e5 && tri < 2.4e5, tri); assert.ok(ficha.malhas.length < 130);
  for (const m of ficha.malhas) { const idx = new Uint32Array(le(m.x, m.i, 4, 'TRIANGLES')); assert.ok(idx.every((v) => v < m.n)); }
});

test('a pista não muda: o parque só entra se ela for a mesma em que ele foi encaixado', () => {
  const certa = { total: ficha.total, em: (s) => { const q = ficha.confere.find((c) => c[0] === s); return { x: q[1], z: q[2] }; } };
  assert.equal(mesmaPista(certa, ficha), true); assert.equal(mesmaPista({ ...certa, total: ficha.total + 5 }, ficha), false);
  assert.equal(mesmaPista({ ...certa, em: (s) => { const q = certa.em(s); return { x: q.x + 2, z: q.z }; } }, ficha), false);
  assert.match(main, /parqueFim: \{ pasta: 'mundo\/1-meia-maratona-de-indaiatuba-2026-12-13\/parque', em: \['21K'\] \}/); assert.equal((main.match(/parqueFim: \{ pasta/g) || []).length, 1);
});

test('contas de lugar: ida e volta, área em cima da pista e chão com altura em toda a área', () => {
  for (const [, x, z] of ficha.confere) { const [px, pz] = L.parque(x, z), [gx, gz] = L.jogo(px, pz); assert.ok(Math.hypot(gx - x, gz - z) < 1e-6); }
  for (const [s, x, z] of ficha.confere) if (s >= 19500 && s < ficha.total) { assert.ok(L.peso(x, z) > 0.99, `metro ${s}`); assert.ok(Number.isFinite(L.altura(x, z))); }
  const [, x0, z0] = ficha.confere[0]; assert.ok(L.peso(x0 + 900, z0) === 0);
});

test('nada do parque em cima da rua da prova: nem árvore, nem carro', () => {
  // as árvores e os carros guardam o lugar do jogo; a pista é conferida nos pontos de 100 em 100 m e na linha entre eles só onde ela é reta (o teste fino é scripts/ecologico/na-prova/livre.mjs)
  for (const [, x, z] of ficha.confere) { for (const a of ficha.arvores) assert.ok(Math.hypot(a[0] - x, a[1] - z) > 8.5); for (const c of ficha.carros) assert.ok(Math.hypot(c[1] - x, c[3] - z) > 8.5); }
});

test('sem o pacote, ou com ?parque=0, fica o cenário de sempre', () => {
  assert.match(main, /const PARQUE_FIM = new URLSearchParams\(location\.search\)\.get\('parque'\) !== '0'/);
  assert.match(main, /return montarMundo\(escolha, semCidade, true\)/); assert.match(main, /PD\.comLimite\(carregarParque\(pasta\), 45000\)\.catch/);
});
