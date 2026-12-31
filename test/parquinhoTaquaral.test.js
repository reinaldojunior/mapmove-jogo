import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { PRACA, A, ANEL_A, B, ANEL_B, AZUL, CLAROS, MOLHADO, MOLHADO2, ARVORES_PARQUINHO, VIAS_PARQUINHO, ajustarCaminhos } from '../taquaral/parquinho.js';

const D = JSON.parse(fs.readFileSync(new URL('../public/taquaral/parque.json', import.meta.url))), num = (p) => p.every((q) => q.slice(0, 2).every(Number.isFinite));

test('Taquaralzinho: contornos sem número quebrado e círculos no lugar medido', () => {
  for (const p of [MOLHADO, MOLHADO2, CLAROS, ARVORES_PARQUINHO, ...VIAS_PARQUINHO.map((v) => v.p)]) assert.ok(num(p));
  for (const [c, x, z] of [[A, 296.3, -289.8], [B, 268.5, -240.3], [AZUL, 305.4, -271], [PRACA, 329, -293.6]]) assert.ok(Math.hypot(c.x - x, c.z - z) < 0.2);
  // o verde fica dentro do anel e encosta nele do lado de fora, como nos prints
  for (const [v, a] of [[A, ANEL_A], [B, ANEL_B]]) assert.ok(Math.hypot(v.x - a.x, v.z - a.z) + v.r <= a.r + 0.1);
  assert.equal(CLAROS.length, 4);
});

test('Taquaralzinho: nenhum círculo encosta no outro nem cai na lagoa', () => {
  const L = [ANEL_A, ANEL_B, AZUL, PRACA, ...CLAROS.slice(0, 3).map(([x, z, r]) => ({ x, z, r }))]; for (let i = 0; i < L.length; i++) for (let j = 0; j < i; j++) assert.ok(Math.hypot(L[i].x - L[j].x, L[i].z - L[j].z) > L[i].r + L[j].r - 0.2, `${i} ${j}`);
});

test('mapa de ruas: o caminho largo que cortava o parquinho sai e a volta por fora fica', () => {
  const d = structuredClone(D), n = d.linha.length; assert.ok(ajustarCaminhos(d)); assert.equal(d.linha.length, n + 1);
  const largos = d.linha.filter((o) => o.t.width === '10'); for (const { p } of largos) for (const [x, z] of p) for (const c of [ANEL_A, ANEL_B, AZUL, PRACA]) assert.ok(Math.hypot(x - c.x, z - c.z) > c.r + 2.5, `${x},${z}`);
  assert.ok(largos.some((o) => o.p.some(([x, z]) => Math.hypot(x - 296.3, z + 302.2) < 0.2)));
});
