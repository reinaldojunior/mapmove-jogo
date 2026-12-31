// Skate Park do Parque Ecológico: medidas oficiais do half, peças dentro da laje, e sentido das rampas conferido nas fotos.
import test from 'node:test';
import assert from 'node:assert/strict';
import { PECAS, LAJE, HALF, BARRAS } from '../ecologico/skatepark.js';
const peca = (n) => { const p = PECAS.find((q) => q.n === n); assert.ok(p, n); return p; };
const h = (p, u) => { for (let i = 1; i < p.pts.length; i++) { const [a, ha] = p.pts[i - 1], [b, hb] = p.pts[i]; if (u >= a && u <= b) return ha + (hb - ha) * ((u - a) / (b - a || 1)); } return null; };

test('half pipe: medidas da Prefeitura (vão 11,4 m, altura 4 m, flat 4,2 m, raio 3,6 m)', () => {
  assert.ok(Math.abs(HALF.x1 - HALF.x0 - 11.4) < 0.01); assert.equal(HALF.alto, 4); assert.ok(Math.abs(HALF.flat + 2 * HALF.raio - 11.4) < 1e-9);
});
test('toda peça fica dentro da laje e o perfil anda sempre para a frente', () => {
  for (const p of PECAS) {
    const u = p.pts.map((q) => q[0]), [ax0, ax1, bz0, bz1] = p.eixo === 'x' ? [u[0], u.at(-1), p.v0, p.v1] : [p.v0, p.v1, u[0], u.at(-1)];
    assert.ok(ax0 >= LAJE.x0 - 0.1 && ax1 <= LAJE.x1 + 0.1 && bz0 >= LAJE.z0 - 0.1 && bz1 <= LAJE.z1 + 0.1, `${p.n} fora da laje`);
    for (let i = 1; i < u.length; i++) assert.ok(u[i] >= u[i - 1] - 1e-9, `${p.n}: perfil volta`); assert.ok(p.v1 > p.v0, p.n); for (const q of p.pts) assert.ok(q[1] >= -1e-9 && q[1] < 3, `${p.n}: altura`);
  }
});
test('sentido das rampas igual ao das fotos', () => {
  const sobe = (n, a, b) => assert.ok(h(peca(n), b) > h(peca(n), a) + 0.3, `${n} invertida`);
  sobe('oeste: deck e rampa reta', 7, 3); sobe('oeste: curva 1', 6, 3.4); sobe('oeste: curva 2', 6, 3.4); sobe('mesa azul que desce para leste', 12, 9);
  sobe('rampa com deck 1', 41.5, 38); sobe('rampa com deck 2', 41.5, 38); sobe('caixa com rampa', 47.2, 51); sobe('rampa de acesso da plataforma', 46.4, 48.6);
  sobe('plataforma alta e curva leste', 60, 65); sobe('curva leste longa', 63, 65); sobe('telhado partido, metade oeste', 49.6, 52); sobe('telhado partido, metade leste', 55.6, 53);
});
test('corrimão não fica enterrado nem solto acima da peça', () => { for (const b of BARRAS) for (const q of b.p) assert.ok(q[1] >= 0 && q[1] < 3 && b.alt <= 1.1); });
