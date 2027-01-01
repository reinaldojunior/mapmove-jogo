// Quarteirão a leste da alça: velódromo, Secretaria e Fiec. Só contas: nada aqui abre o navegador.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as Q from '../ecologico/quarteirao-lugares.js';
import * as B from '../ecologico/velodromo-lugares.js';
import * as F from '../ecologico/fiec-lugares.js';
import { FINA, TOTAL, lerAlturas } from '../ecologico/quarteirao-relevo.js';

const cru = readFileSync(new URL('../public/ecologico/quarteirao.bin', import.meta.url));
const { alto } = lerAlturas(cru.buffer.slice(cru.byteOffset, cru.byteOffset + cru.byteLength));
const V = B.VELO;

test('relevo do quarteirão: arquivo inteiro, alturas possíveis e o velódromo na altura dele', () => {
  assert.equal(cru.byteLength, TOTAL * 2);
  for (let x = FINA.x0; x < 1160; x += 10) for (let z = -380; z < 160; z += 10) { const h = alto(x, z); assert.ok(Number.isFinite(h) && h > -14 && h < 40, `${x},${z}: ${h}`); }
  assert.ok(Math.abs(alto(...B.doVelo(0, 50)) - (V.nivel + B.ARQ.topo)) < 0.3, 'pátio atrás da arquibancada fora de nível');
});

test('velódromo: volta de 250 m, inclinação de 12° na reta e até 37° na curva', () => {
  const linha = B.volta(200).map(([c, a, b]) => [c + a * V.raio, b * V.raio]); let l = 0; linha.forEach(([u, v], i) => { const [p, q] = linha[(i + 1) % linha.length]; l += Math.hypot(p - u, q - v); });
  assert.ok(l > 235 && l < 260, `volta de ${l.toFixed(0)} m`);
  const g = (s) => B.banca(s) * 180 / Math.PI; assert.ok(Math.abs(g(0) - 12) < 0.5); assert.ok(g(60) > 35 && g(60) <= 37.01);
});

test('velódromo: o gramado não entra na pista nem na vala do túnel', () => {
  for (let i = 0; i < FINA.nx - 1; i++) for (let j = 0; j < FINA.nz - 1; j++) {
    const x = FINA.x0 + (i + 0.5) * FINA.p, z = FINA.z0 + (j + 0.5) * FINA.p; if (B.foraDoTerreno(x, z)) continue;
    for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { const [u, v] = B.noVelo(x + a * FINA.p / 2, z + b * FINA.p / 2), [d, s] = B.naVolta(u, v); assert.ok(d > B.largura(s), `grama na pista em ${x},${z}`); assert.ok(!(u > B.TUNEL.u2 + 1 && u < B.TUNEL.u3 - 4 && B.naVala(u, v)), `grama na vala em ${x},${z}`); }
  }
});

test('túnel do velódromo: ninguém abaixa a cabeça', () => {
  assert.ok(B.TUNEL.teto - B.TUNEL.piso >= 2.2); for (let u = B.TUNEL.u1; u < B.TUNEL.u2; u += 1) assert.ok(B.TUNEL.teto - B.pisoTunel(u) >= 2.2, `u ${u}`);
  for (let u = B.TUNEL.u0 + 1; u < B.TUNEL.u3; u += 0.5) assert.ok(Math.abs(B.pisoTunel(u + 0.5) - B.pisoTunel(u)) < 0.25, `degrau na rampa em ${u}`);
});

test('velódromo: a mureta segura quem corre, o portão deixa passar e a parede do túnel também segura', () => {
  const bate = (a, b, y) => !!B.barraVelo(...B.doVelo(...a), ...B.doVelo(...b), y), pista = V.nivel + 1.4, vala = V.nivel + B.TUNEL.piso;
  assert.ok(bate([20, 26.8], [20, 27.8], pista)); assert.ok(bate([-20, -26.8], [-20, -27.8], pista)); assert.ok(!bate([B.PORTAO.u, 26.6], [B.PORTAO.u, 27.8], pista));
  assert.ok(bate([55, -0.7], [55, 2.2], vala)); assert.ok(bate([55, -0.7], [55, -3.6], vala)); assert.ok(!bate([50, -0.7], [52, -0.7], vala));
});

test('arquibancada: oito degraus que se sobem andando', () => {
  let antes = null, n = 0; for (let v = 30.7; v < B.ARQ.fundo; v += 0.1) { const y = B.altoArq(...B.doVelo(12, v)); assert.ok(Number.isFinite(y)); if (antes !== null && y > antes + 0.01) { n++; assert.ok(y - antes < 0.5, `degrau de ${(y - antes).toFixed(2)} m`); } antes = y; }
  assert.ok(n >= 7 && n <= 9, `${n} degraus`);
});

test('árvores: nenhuma na pista, na arquibancada, na Secretaria, na Fiec nem no asfalto das vagas', () => {
  const lote = [...B.SEC.frente, ...[...B.SEC.costas].reverse()];
  for (const [x, z] of Q.ARVORES_L) {
    const [u, v] = B.noVelo(x, z), [d, s] = B.naVolta(u, v), [p, q] = F.naFiec(x, z);
    assert.ok(d > B.largura(s) + 0.5, `árvore na pista: ${u.toFixed(0)},${v.toFixed(0)}`); assert.equal(B.altoArq(x, z), null, `árvore na arquibancada: ${u.toFixed(0)},${v.toFixed(0)}`); assert.ok(!Q.dentroDe(lote, u, v), `árvore na Secretaria: ${u.toFixed(0)},${v.toFixed(0)}`);
    assert.ok(!B.naVala(u, v), 'árvore na rampa do túnel'); assert.ok(!Q.dentroDe(F.ENTRADA_F, p, q), 'árvore na entrada das vagas');
    for (const b of Object.values(F.BLOCOS)) assert.ok(!(p > b.p0 && p < b.p1 && q > b.q0 && q < b.q1), `árvore dentro da Fiec: ${p.toFixed(0)},${q.toFixed(0)}`);
  }
});

test('Fiec: os prédios ficam apoiados no chão, dentro do lote e longe da avenida', () => {
  for (const [x, z, w, d] of Q.PREDIOS_E) { assert.ok(w > 2 && d > 2); assert.ok(alto(x, z) > V.nivel, `${x},${z}`); }
  assert.equal(F.VAOS.length, 10); for (const [p, q] of F.LISTRAS_F) assert.ok(!Object.values(F.BLOCOS).some((b) => p > b.p0 && p < b.p1 && q > b.q0 && q < b.q1));
});

test('Fiec: o pátio é plano e fica uns 2,5 m abaixo da calçada da avenida, com barranco no meio', () => {
  const h = (p, q) => alto(...F.daFiec(p, q)), base = h(10, 36);
  for (const [p, q] of [[-28, 50], [-18, 54], [-4, 53], [8, 51], [20, 47], [30, 44], [38, 38], [-10, 46]]) assert.ok(Math.abs(h(p, q) - base) < 0.35, `pátio torto em ${p},${q}: ${(h(p, q) - base).toFixed(2)}`);
  for (const L of F.RUA_F) for (const [p, q] of L.filter(([p]) => p > -20)) assert.ok(h(p, q + 1) - base > 2 && h(p, q + 1) - base < 3.2, `calçada em ${p}: ${(h(p, q + 1) - base).toFixed(2)}`);
  for (const [p, q] of F.LISTRAS_F) assert.ok(!F.SEGURA_F.flat().some(([a, b]) => Math.hypot(a - p, b - q) < 1.7), `faixa listrada presa em ${p},${q}`);
});

test('escada da Fiec: liga a calçada à faixa listrada, em degraus de altura normal, e o barranco não fura os degraus', () => {
  const E = F.ESCADA_F, Y = F.pontasEscada(alto), sobe = (q, p = E.p) => F.altoEscadaF(...F.daFiec(p, q), Y), degrau = (Y[1] - Y[0]) / E.n; assert.ok(degrau > 0.14 && degrau < 0.2, `degrau de ${degrau.toFixed(3)}`);
  let antes = Y[0]; for (let q = E.q0 + 0.01; q < E.q1 + 0.28; q += 0.05) { const y = sobe(q); assert.ok(y >= antes - 1e-9 && y - antes < 0.2, `salto em ${q.toFixed(2)}`); antes = y; for (const s of [-1, 0, 1]) assert.ok(alto(...F.daFiec(E.p + s * E.m, q)) < y + 0.06, `barranco por cima do degrau em ${q.toFixed(2)}: ${(alto(...F.daFiec(E.p + s * E.m, q)) - y).toFixed(2)}`); }
  assert.ok(Math.abs(antes - Y[1]) < 0.01); assert.equal(sobe(E.q0 - 0.5), null); assert.equal(sobe(E.q0 + 2, E.p + E.m + 0.3), null);
  for (const L of F.RUA_F) for (let i = 1; i < L.length; i++) assert.ok(Math.max(...[L[i - 1][0], L[i][0]]) < E.p - E.m + 0.2 || Math.min(L[i - 1][0], L[i][0]) > E.p + E.m - 0.2, 'cerca na boca da escada');
});

test('queda d’água: laje lisa, sem degraus, da boca debaixo da rua até as pedras, e o chão não fura a laje', async () => {
  const { laje } = await import('../ecologico/queda-da-alca.js'), { fim, m } = Q.QUEDA; let antes = laje(0);
  for (let u = 0.1; u <= fim; u += 0.1) { const y = laje(u); assert.ok(y <= antes && antes - y < 0.02, `degrau em ${u.toFixed(1)}`); antes = y; }
  assert.ok(antes > Q.NIVEL_LAGOA + 0.5 && antes < Q.NIVEL_LAGOA + 1.5, `a ponta cai ${(antes - Q.NIVEL_LAGOA).toFixed(2)} m`);
  for (let u = 0; u <= fim; u += 0.5) for (let v = -m; v <= m; v += 0.5) { const [x, z] = Q.daQueda(u, v); if (x > Q.beiraDaQueda(z)) assert.ok(alto(x, z) < laje(u) - 0.1, `chão por cima da laje em ${u}, ${v}: ${alto(x, z).toFixed(2)}`); }
  for (let z = -88; z <= -71; z += 1) { const t = Q.topoDaRua(alto, z); assert.ok(t > Q.NIVEL_LAGOA + 4 && t < 0, `topo ${t}`); }
  const [u, v] = Q.naQueda(...Q.daQueda(7, -3)); assert.ok(Math.abs(u - 7) < 1e-3 && Math.abs(v + 3) < 1e-3);
});

test('queda d’água: quem anda não chega na laje por nenhum lado', () => {
  const o = (p, q, r) => (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]), cruza = (a, b, c, d) => o(a, b, c) * o(a, b, d) < 0 && o(c, d, a) * o(c, d, b) < 0, P = 0.5, X = 570.011, Z = -129.987, NX = 140, NZ = 150;
  const M = Q.MUROS_L.filter(([a, b]) => Math.min(a[0], b[0]) < 645 && Math.min(a[1], b[1]) < -50 && Math.max(a[1], b[1]) > -135), ponto = (i, j) => [X + i * P, Z + j * P], meio = Q.daQueda(6, 0), fila = [[Math.round((meio[0] - X) / P), Math.round((meio[1] - Z) / P)]], visto = new Set([fila[0].join()]);
  while (fila.length) { const [i, j] = fila.pop(); assert.ok(i > 0 && j > 0 && i < NX && j < NZ, `vazou em ${ponto(i, j)}`); for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const q = [i + a, j + b]; if (q[0] * P + X > 640 || visto.has(q.join()) || M.some(([c, d]) => cruza(ponto(i, j), ponto(...q), c, d))) continue; visto.add(q.join()); fila.push(q); } }
  for (const [x, z] of [[591, -80], [602, -100], [600, -66], [592, -92], [592, -69]]) assert.ok(!visto.has([Math.round((x - X) / P), Math.round((z - Z) / P)].join()), `${x}, ${z}`);
  for (const [x, z, r] of Q.MOITAS_L.slice(-46)) assert.ok(x > 594.5 || z > -70 || z < -92, `moita em cima da calçada: ${x.toFixed(1)}, ${z.toFixed(1)}, ${r.toFixed(1)}`);
});

test('lugares do quarteirão: nomes curtos, sem repetir, todos dentro do limite de quem anda', () => {
  const nomes = Q.LUGARES_L.map((l) => l[0]); assert.equal(new Set(nomes).size, nomes.length);
  for (const [n, x, z, r] of Q.LUGARES_L) { assert.ok(n.length <= 26, n); assert.ok(r > 5); assert.ok(Q.noLimiteL(x, z), `${n} fora do limite`); }
});

test('caminhos do quarteirão: longe da barreira da lagoa e sem tronco no meio', () => {
  for (const k of ['TRILHA_B', 'PASSEIO_N', 'PASSEIO_S', 'ATALHO', 'ANEL', 'CICLO_S']) {
    for (const [x, z] of Q[k]) assert.ok(!Q.dentroDe(Q.BEIRA_LAGOA, x, z) && Q.beira(Q.BEIRA_LAGOA, x, z) > 1.2, `${k} encosta na barreira em ${x.toFixed(0)}, ${z.toFixed(0)}`);
    for (const [x, z] of Q.ARVORES_L) assert.ok(Q.ate(Q[k], x, z)[0] > 1.5, `árvore em cima de ${k}: ${x.toFixed(1)}, ${z.toFixed(1)}`);
  }
});
