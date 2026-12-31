import { test } from 'node:test'; import assert from 'node:assert/strict';
import { TIPOS, criarLuzes } from '../ecologico/luzes.js';

const solo = (x, z) => 2 + x * 0.05 - z * 0.03, PONTOS = [[0, 0, 'baliza'], [4, 1, 'baliza'], [8, -3, 'chao']], CLAROES = ['pocas', 'halos', 'fachos'];
const acha = (l, n) => l.g.children.find((o) => o.name === n);
for (const [arq, nome] of [['luzes-oeste.js', 'LUZES_OESTE'], ['luzes-leste.js', 'LUZES_LESTE']]) test(`${nome}: no máximo 80 pontos, com tipo e lugar válidos`, async () => {
  const P = (await import(`../ecologico/${arq}`))[nome]; assert.ok(Array.isArray(P) && P.length > 0 && P.length <= 80, `${P?.length} pontos`);
  for (const [x, z, t] of P) assert.ok(Number.isFinite(x) && Number.isFinite(z) && TIPOS.includes(t), `${x}, ${z}, ${t}`); });
test('luzes: clarões somem de dia, aparecem de noite e as peças ficam sempre', () => { const l = criarLuzes({ solo, pontos: PONTOS });
  for (const n of [0, 0.5]) { l.atualizar(n); for (const c of CLAROES) assert.equal(acha(l, c).visible, false, c); } assert.equal(acha(l, 'balizas').material.emissiveIntensity, 0);
  l.atualizar(1); for (const c of CLAROES) { const o = acha(l, c); assert.ok(o.visible && o.material.opacity > 0, c); assert.ok(o.material.userData.luz && !o.material.depthWrite && !o.frustumCulled, c); }
  l.atualizar(0); for (const c of CLAROES) assert.equal(acha(l, c).visible, false, c); assert.ok(acha(l, 'balizas').visible && acha(l, 'refletores').visible); });
test('luzes: nenhuma luz de verdade, até 5 desenhos, e celular fraco sem fachos', () => { for (const nivel of [0, 1, 2]) { const l = criarLuzes({ solo, pontos: PONTOS, nivel }); let d = 0; l.g.traverse((o) => { assert.ok(!o.isLight); d += o.isMesh || o.isPoints ? 1 : 0; }); assert.ok(d <= 5, `${d} desenhos`); assert.equal(!!acha(l, 'fachos'), nivel < 2); l.atualizar(1); } });
test('luzes: baliza tem 0,7 m e lista vazia ou de um tipo só não dá erro', () => { const l = criarLuzes({ solo, pontos: PONTOS }), b = acha(l, 'balizas').geometry; b.computeBoundingBox(); assert.ok(Math.abs(b.boundingBox.max.y - 0.7) < 1e-6);
  for (const pontos of [[], [PONTOS[0]], [PONTOS[2]]]) { const v = criarLuzes({ solo, pontos }); v.atualizar(0); v.atualizar(1); if (!pontos.length) assert.equal(v.g.children.length, 0); } });
