import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { PistaReal } from '../src/pista.js';
import { repetirVolta } from '../src/refino.js';
import { encontrarTravessas } from '../src/travessas.js';
import { prepararOSM } from '../src/osm.js';
import { perfilDoViaduto, apoiosDoViaduto, prepararCanal, distanciaAoCanal, mascaraDoCanal, GABARITO, VIGA } from '../src/ribeirao.js';

const SL = 'circuito-de-corridas-pague-menos-4-etapa-ribeirao-preto-2027-2027-06-13', ler = (f) => JSON.parse(fs.readFileSync(f));
const urb = ler(`public/urbano/${SL}/percurso.json`), eixo = ler('scripts/urbano/eixos/ribeirao-5k.json').eixo, osmBruto = ler(`public/osm/${SL}.json`);
const pista = new PistaReal(ler(`dados/percursos/${SL}.json`).distancias[0].percurso, { exagero: 0 });
// no plano dos dados: distância ao eixo da prova
const perto = (x, z) => { let m = Infinity; for (let i = 1; i < eixo.length; i++) { const [ax, az] = eixo[i - 1], [bx, bz] = eixo[i], dx = bx - ax, dz = bz - az, t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1))); m = Math.min(m, Math.hypot(x - ax - dx * t, z - az - dz * t)); } return m; };
const canal = prepararCanal(urb.canal, (x, z) => [x, z]);

test('os viadutos passam por cima da prova com vão livre de 5,5 m, rampa suave e nenhum pilar na rua, na calçada ou no canal', () => {
  assert.equal(urb.viadutos.length, 2);
  for (const v of urb.viadutos) for (const [chao, max] of [[() => 0, 0.15], [(x, z) => Math.min(6, Math.max(0, (perto(x, z) - 38) / 52 * 6)), 0.13]]) { // terreno plano e encosta que sobe dos dois lados
    const r = perfilDoViaduto({ linha: v.p, larg: v.larg, perto, chao });
    assert.ok(r.vao >= GABARITO - 0.01, `${v.nome}: vão ${r.vao}`);
    for (const p of r.P) if (p.sobre) assert.ok(p.y - VIGA - p.chao >= GABARITO - 0.01);
    assert.ok(r.inclinacao < max, `${v.nome}: rampa ${r.inclinacao}`);
    const ap = apoiosDoViaduto(r, { perto, livre: (x, z, f) => distanciaAoCanal(canal, x, z) > f + 0.4 }); assert.ok(ap.length >= 1);
    for (const a of ap) for (const d of a.colunas) { const x = a.x + a.rx * d, z = a.z + a.rz * d; assert.ok(perto(x, z) >= 8.4, 'pilar na rua da prova'); assert.ok(distanciaAoCanal(canal, x, z) > 0.4, 'pilar no canal'); }
  }
});

test('as vias dos viadutos saíram das ruas: nenhum cruzamento, cone ou placa debaixo deles', () => {
  const o = prepararOSM(osmBruto, pista.paraLocal), t = encontrarTravessas(pista, o.vias);
  // (a alça que chega pelo lado, no chão, continua)
  for (const s of [1062, 1313, 2123, 2342]) assert.ok(!t.some((q) => Math.abs(q.s - s) < 15 && q.lados.length > 1), `cruzamento em ${s}`);
  assert.ok(!t.some((q) => /Viaduto/.test(q.nome || '')));
  assert.ok(!osmBruto.poi.some((p) => /COC|Cury/.test(p.nome)));
});

test('o canal fica entre a ida e a volta, fora da calçada da prova, e o recorte do chão acaba na beira dele', () => {
  assert.ok(canal.reduce((t, p) => t + p.length * 2, 0) > 2000);
  for (const p of canal) for (const [x, z, m] of p) { assert.ok(m >= 1.2 && m <= 4.6); assert.ok(perto(x, z) - m >= 8.3, `beira a ${perto(x, z) - m} m do eixo`); }
  const k = mascaraDoCanal(canal), em = (x, z) => k.dados[Math.floor(z - k.info[1]) * k.W + Math.floor(x - k.info[0])];
  for (const p of canal) for (let i = 3; i < p.length - 3; i += 7) assert.ok(em(p[i][0], p[i][1]) < 128);
  for (const [x, z] of eixo) { const u = Math.floor(x - k.info[0]), v = Math.floor(z - k.info[1]); if (u >= 0 && v >= 0 && u < k.W && v < k.H) assert.equal(k.dados[v * k.W + u], 255); }
});

test('casas: nenhuma prova sai mais sem casas, e nenhuma fica em cima da pista', () => {
  assert.ok(urb.casas.length > 1500); assert.equal(urb.areas.length, 25);
  assert.ok(!/CBERS/.test(urb.creditos)); // o satélite do INPE não foi usado: a cor do telhado é estimada
});

test('10K: duas voltas do 5K, uma em cima da outra, com o mapa e a malha de ruas do 5K', () => {
  const uma = ler(`dados/percursos/${SL}.json`).distancias[0].percurso, p10 = repetirVolta(uma, 2), dez = new PistaReal(p10, { exagero: 0 });
  assert.equal(p10.length, uma.length * 2); // nada cortado: a chegada fica logo antes da largada
  const linha = fs.readFileSync('src/main.js', 'utf8').match(/slug: 'circuito-de-corridas-pague-menos-4-etapa[\s\S]*?\n {2}\{ slug/)?.[0] || '';
  assert.match(linha, /voltas: \{ '10K': \['5K', 2\] \}, malhaDe: \{ '10K': '5K' \}/);
  const mundo = ler(`public/mundo/${SL}/dados.json`).percursos; assert.equal(mundo['10K'].length, p10.length); assert.deepEqual(mundo['10K'].slice(0, uma.length), mundo['5K']);
  // a segunda volta inteira corre em cima da primeira (o jogo desenha a rua uma vez só) e a emenda não faz curva
  assert.ok(dez.total > 9900 && dez.total < 10200, `${dez.total}`);
  const meio = dez.dup.findIndex((v) => v === 1); assert.ok(meio * 5 > 4980 && meio * 5 < 5080, `${meio * 5}`); assert.ok(dez.dup.slice(meio).every((v) => v === 1));
  for (let s = dez.total / 2 - 60; s < dez.total / 2 + 60; s += 5) { const a = dez.em(s).ang, b = dez.em(s + 10).ang; assert.ok(Math.abs(Math.atan2(Math.sin(b - a), Math.cos(b - a))) < 0.2, `curva na emenda, ${s} m`); }
});
