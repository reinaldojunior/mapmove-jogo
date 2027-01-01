// Quarteirão do Lago dos Pedalinhos. Só contas: nada aqui abre o navegador.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as P from '../ecologico/pedalinhos-lugares.js';
import * as Q from '../ecologico/quarteirao-lugares.js';
import { FINA, LARGA, lerAlturasP } from '../ecologico/pedalinhos-relevo.js';
import { lerAlturas } from '../ecologico/quarteirao-relevo.js';
import { chao } from '../scripts/ecologico/relevo-dos-pedalinhos.mjs';

const le = (n) => { const b = readFileSync(new URL(`../public/ecologico/${n}.bin`, import.meta.url)); return [b.byteLength, b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength)]; };
const [tam, cru] = le('pedalinhos'), { alto } = lerAlturasP(cru), { alto: velho } = lerAlturas(le('quarteirao')[1]);

test('relevo dos pedalinhos: arquivo inteiro, em dia com as contas e sem altura impossível', () => {
  assert.equal(tam, (FINA.nx * FINA.nz + LARGA.nx * LARGA.nz) * 2);
  for (let x = 1190; x < 1770; x += 37.5) for (let z = -430; z < -40; z += 27.5) { const h = alto(x, z); assert.ok(h > -17 && h < 9, `${x},${z}: ${h}`); assert.ok(Math.abs(h - chao(x, z)) < 0.011, `pedalinhos.bin velho em ${x},${z}: rode scripts/ecologico/relevo-dos-pedalinhos.mjs`); }
});

test('emenda com o quarteirão do velódromo: sem degrau na Rua Miguel Domingues', () => {
  for (let z = -380; z < -30; z += 2) { const x = P.costura(z), d = Math.abs(alto(x + 0.3, z) - velho(x + 0.3, z)); assert.ok(d < 0.12, `degrau de ${d.toFixed(2)} m em ${x.toFixed(0)},${z}`); }
});

test('lago e raia: água sempre abaixo da margem e fundo debaixo da água', () => {
  for (let x = 1190; x < 1770; x += 5) for (let z = -390; z < -180; z += 5) for (const [L, y] of [[P.LAGO, P.NIVEL_LAGO], [P.RAIA, P.NIVEL_RAIA]]) if (Q.beira(L, x, z) < -0.5) assert.ok(chao(x, z) < y - 0.1, `fundo para fora da água em ${x},${z}`);
  for (const { P: C, m } of P.CAMINHOS) for (const [x, z] of C) if (x < P.FIM && Q.beira(P.LAGO, x, z) > m + 1 && Q.beira(P.RAIA, x, z) > m + 1 && !P.PONTES.some((p) => { const [s, d] = P.naPonte(p, x, z); return s > -6 && s < p.l + 6 && Math.abs(d) < 6; })) { const y = Q.beira(P.RAIA, x, z) < Q.beira(P.LAGO, x, z) ? P.NIVEL_RAIA : P.NIVEL_LAGO; if (Math.min(Q.beira(P.RAIA, x, z), Q.beira(P.LAGO, x, z)) < 12) assert.ok(chao(x, z) > y + 0.3, `caminho alagado em ${x.toFixed(0)},${z.toFixed(0)}`); }
});

test('árvores dos pedalinhos: nenhuma em rua, caminho, água, quadra ou prédio', () => {
  assert.ok(P.ARVORES_P.length > 300); for (const [x, z] of P.ARVORES_P) assert.ok(P.cabe(x, z), `${x},${z}`);
});

test('até onde se anda: o parque inteiro, sem passar das avenidas nem da raia', () => {
  for (const [x, z] of [[1296, -174], [1311, -262], [1500, -160], [1655, -250], [1372, -300]]) assert.ok(P.noLimiteP(x, z), `${x},${z}`);
  for (const [x, z] of [[1400, -50], [1400, -420], [P.FIM + 5, -300]]) assert.ok(!P.noLimiteP(x, z), `${x},${z}`);
});
