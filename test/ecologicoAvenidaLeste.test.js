// O outro lado da avenida, do supermercado até a esquina do velódromo, e a avenida do fundo. Só contas: nada aqui abre o navegador.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as THREE from 'three';
import * as Q from '../ecologico/quarteirao-lugares.js';
import { lerAlturas } from '../ecologico/quarteirao-relevo.js';
import { avenidaLeste } from '../ecologico/avenida-leste.js';
import { criarPisos, porPisos } from '../ecologico/quarteirao-chao.js';

const { N } = Q, cru = readFileSync(new URL('../public/ecologico/quarteirao.bin', import.meta.url));
const { alto } = lerAlturas(cru.buffer.slice(cru.byteOffset, cru.byteOffset + cru.byteLength));
/** metros da guia do parque para o lado de lá (negativo = lado do parque) */
const daGuia = (x, z) => { const [d, , , lado] = Q.ate(Q.GUIA_N, x, z); return lado > 0 ? -d : d; };

test('avenida: 10,9 m em três faixas, 14,65 m na baia do ônibus, e a guia de lá nunca cruza a de cá', () => {
  assert.ok(Math.abs(N.LARGURA(735) - 14.65) < 0.1); assert.ok(Math.abs(N.LARGURA(820) - 10.9) < 0.1); assert.ok(Math.abs(N.LARGURA(1040) - 10.9) < 0.1);
  for (const [x, z] of Q.naAvenida(1).filter(([x]) => x > 740 && x < 1140)) { const d = Q.ate(Q.GUIA_N, x, z)[0]; assert.ok(d > 9 && d < 15, `avenida com ${d.toFixed(1)} m em ${x.toFixed(0)}`); }
});

test('postes, palmeiras, muretas e placas ficam fora do asfalto', () => {
  for (const [x, z] of N.POSTES_LA) assert.ok(daGuia(x, z) > N.LARGURA(x) - 0.05, `poste no asfalto em ${x},${z}: ${daGuia(x, z).toFixed(1)} m`);
  for (const [x, z] of N.PLANTAS_LA) if (x < 1140) assert.ok(daGuia(x, z) > N.LARGURA(x) || daGuia(x, z) < 0, `planta no asfalto em ${x},${z}`);
  for (const [x, z] of [...Q.ARVORES_L, ...Q.CIPRESTES]) if (x > 1140 && z < -60 && z > -340) for (const P of [Q.PISTA_O, Q.PISTA_L]) assert.ok(Q.ate(P, x, z)[0] > 4, `árvore na avenida do fundo em ${x.toFixed(1)},${z.toFixed(1)}`);
  for (const [x, z] of Q.ARCOS_FUNDO) for (const P of [Q.PISTA_O, Q.PISTA_L]) assert.ok(Q.ate(P, x, z)[0] > 4.2, `poste de arco na pista em z ${z}`);
});

test('caminho do lago: dá para andar da ponte até a esquina sem entrar na água nem na avenida', () => {
  for (const P of [Q.PASSEIO_N, Q.paralela(Q.PISTA_O, -6).filter(([, z]) => z < -196 && z > -312)]) for (const [x, z] of P) { assert.ok(Q.noLimiteL(x, z) || x < 745, `fora do limite em ${x.toFixed(0)},${z.toFixed(0)}`); assert.ok(alto(x, z) > Q.NIVEL_LAGOA + 0.4, `caminho molhado em ${x.toFixed(0)},${z.toFixed(0)}`); }
  for (const [a, b] of [...N.BALAUSTRES.slice(1, 4).map(([p]) => p), Q.PONTES_FUNDO[0]]) assert.ok(Q.MUROS_L.some(([p, q]) => Math.hypot(p[0] - a[0], p[1] - a[1]) < 0.01 && Math.hypot(q[0] - b[0], q[1] - b[1]) < 0.01), 'mureta que não segura ninguém');
});

test('pisos: a tinta e a calçada ficam coladas no chão, sem letra enterrada', () => {
  const p = criarPisos(alto); porPisos(p); let n = 0;
  for (const g of p.por.liso) { const q = g.attributes.position; for (let i = 0; i < q.count; i++) { const x = q.getX(i), z = q.getZ(i), h = q.getY(i) - alto(x, z); if (z > -190) continue; n++; assert.ok(h > 0.05 && h < 0.2, `tinta a ${h.toFixed(2)} m do chão em ${x.toFixed(0)},${z.toFixed(0)}`); } }
  assert.ok(n > 500);
});

test('o que está em pé: números inteiros, nada no asfalto na altura de quem passa e luz em todos os postes', () => {
  const P = Object.fromEntries(['liso', 'concreto', 'parede', 'fio', 'vidro', 'telha', 'grade'].map((k) => [k, []])), cesto = new Proxy(P, { get: (o, k) => (o[k] ??= []) }), tocos = [], luzes = [], mat = new THREE.MeshStandardMaterial();
  avenidaLeste({ P: cesto, alto, tocos, nivel: 1, mats: new Proxy({}, { get: () => mat }), luzes });
  const lampadas = N.POSTES_LA.reduce((s, p) => s + (p[4] || 0), 0) + N.ARCOS_L.length + Q.ARCOS_FUNDO.length; assert.equal(luzes.length, lampadas); for (const [x, y, z] of luzes) assert.ok(y - alto(x, z) > 6, `lâmpada baixa em ${x},${z}`);
  for (const [nome, L] of Object.entries(P)) for (const g of L) { const q = g.attributes.position; for (let i = 0; i < q.count; i++) { const x = q.getX(i), y = q.getY(i), z = q.getZ(i); assert.ok(Number.isFinite(x + y + z), nome); if (x < 745 || x > 1145 || N.BOCAS_N.some(([a, b]) => x > a - 2 && x < b + 2)) continue; const d = daGuia(x, z), h = y - alto(x, z); assert.ok(!(d > 0.5 && d < N.LARGURA(x) - 0.4 && h > 0.25 && h < 4.5), `${nome} no meio da avenida em ${x.toFixed(1)},${z.toFixed(1)}, ${h.toFixed(1)} m`); } }
});

test('sem nome de loja, marca ou anúncio escrito no código do trecho', () => {
  for (const f of ['avenida-leste.js', 'avenida-leste-chao.js', 'avenida-leste-lugares.js']) assert.doesNotMatch(readFileSync(new URL(`../ecologico/${f}`, import.meta.url), 'utf8'), /mc ?donald|drive.?thru|jardin|prolink|an[ií]bal/i, f);
});
