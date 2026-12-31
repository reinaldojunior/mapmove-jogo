// os seis defeitos achados na ronda de 29/12/2026: casca que flutuava, rua sem saída na ponte, cerca viva lisa e emenda da rampa do deck
import test from 'node:test'; import assert from 'node:assert/strict'; import * as THREE from 'three';
import { assentaCascas } from '../ecologico/detalhesArvores.js'; import { cercaViva } from '../ecologico/alca.js'; import { FOLHAS } from '../ecologico/alca-lugares.js';
import { RAMPAS, saidaDaRampa } from '../ecologico/deck.js'; import { NA_AVENIDA, altoDaIlha } from '../ecologico/cruzamento.js'; import { eixoOeste } from '../ecologico/oeste.js'; import { solo } from '../ecologico/relevo.js'; import { criarEntorno } from '../ecologico/entorno.js';

const ctx = new Proxy({}, { get: (o, k) => (/Gradient/.test(k) ? () => ({ addColorStop() {} }) : k === 'measureText' ? () => ({ width: 100 }) : /ImageData/.test(k) ? (w, h) => ({ data: new Uint8ClampedArray((w || 1) * (h || 1) * 4) }) : () => {}), set: () => true });
globalThis.document ??= { createElement: () => ({ getContext: () => ctx }) };

test('as lascas de casca encostam no tronco, mesmo torto e fino', () => {
  const geo = new THREE.CylinderGeometry(0.12, 0.16, 3, 10).translate(0.06, 1.2, -0.04), m = new THREE.Matrix4().makeTranslation(-13, 2, 53), L = Array.from({ length: 20 }, (_, i) => ({ x: -13, z: 53, y: 2.2 + i * 0.03, a: i * 0.7, l: 0.15, w: 0.05, abre: 0.04, cor: 0xa08c72 })), o = assentaCascas(L, { geo, m }), p = o.geometry.attributes.position;
  assert.ok(p.count >= 20 * 24); for (let i = 0; i < p.count; i++) { const d = Math.hypot(p.getX(i) + 13 - 0.06, p.getZ(i) - 53 + 0.04); assert.ok(d < 0.2, `lasca a ${d.toFixed(2)} m do meio do tronco`); }
});
test('a cerca viva fecha em volta, tem a altura certa e nenhuma medida inválida', () => {
  let t = 0; FOLHAS.forEach((Q, i) => { const g = cercaViva(Q, 0.5, solo, i), p = g.attributes.position; t += p.count / 3; assert.equal(g.attributes.uv.count, p.count); assert.ok(g.attributes.normal.array.every(Number.isFinite)); for (let k = 0; k < p.count; k++) { const h = p.getY(k) - solo(p.getX(k), p.getZ(k)); assert.ok(h > -0.3 && h < 0.75, h); } }); assert.ok(t < 60000, `${t} triângulos`);
});
test('a passarela sai da rampa do deck com a mesma largura e no mesmo lugar', () => {
  for (const r of RAMPAS) { const Q = saidaDaRampa(r), a = Q[0], f = Q[Q.length - 1]; assert.ok(Math.abs(a.x - a.w - r.x0) < 0.01 && Math.abs(a.x + a.w - r.x1) < 0.01 && Math.abs(a.z - r.fim) < 0.01); assert.ok(Math.abs(f.w - 1.4) < 0.01); }
});
test('na avenida do oeste se pisa em cima do canteiro, e no asfalto não há degrau', () => {
  criarEntorno({}); const z = 0, e = eixoOeste(z), meio = ([a, b]) => e + (a + b) / 2; for (const k of ['canteiroL', 'meio', 'canteiroO']) assert.equal(altoDaIlha(meio(NA_AVENIDA[k]), z, eixoOeste), 0.15); for (const k of ['ida', 'volta', 'marginalO']) assert.equal(altoDaIlha(meio(NA_AVENIDA[k]), z, eixoOeste), 0); assert.equal(altoDaIlha(30, 30, eixoOeste), 0);
});

test('ponte: mureta paralela à ciclovia, à mesma distância dela nas duas pontas, sem parede invisível antes', async () => {
  const { MURETA } = await import('../ecologico/norte.js'), { EIXO } = await import('../ecologico/oeste.js'), { BEIRA } = await import('../ecologico/lago.js');
  const longe = ([x, z]) => Math.min(...EIXO.slice(1).map(([bx, bz], i) => { const [ax, az] = EIXO[i], dx = bx - ax, dz = bz - az, t = Math.min(1, Math.max(0, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz))); return Math.hypot(x - ax - t * dx, z - az - t * dz); }));
  const [a, b] = MURETA.map(longe); assert.ok(Math.abs(a - b) < 0.25 && a > 3.4 && a < 4, 'mureta torta: ' + [a, b]);
  for (const [x, z] of BEIRA) if (z < -53 && z > -63) assert.ok(x > -51 + 1.6 * (-53 - z) / 10, 'barreira na calçada da ponte em ' + [x, z]);
});
