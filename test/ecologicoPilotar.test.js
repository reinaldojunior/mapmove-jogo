import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs';
import { PONTOS_E, TETO, vagasE, naCiclovia, dirigir, genteNaFrente } from '../ecologico/pilotar.js'; import { passouDoLimite } from '../ecologico/limite.js'; import { ARVORES_LESTE } from '../ecologico/leste-lugares.js'; import { MODO, previsto, lerEstado } from '../ecologico/juntos-rede.js';
const novo = () => ({ x: 0, z: 0, ang: 0, v: 0, guidao: 0, tomba: 0 }), roda = (S, seg, o) => { for (let i = 0; i < seg * 30; i++) { const [a, b] = dirigir(S, 1 / 30, typeof o === 'function' ? o(S) : o); S.x += a; S.z += b; } return S; };
test('elétricas do parque: paradas fora da ciclovia, dentro do limite e uma ao lado da outra', () => {
  const V = vagasE(); assert.equal(V.length, PONTOS_E.length * 2); for (let i = 0; i < V.length; i++) { const v = V[i], [d] = naCiclovia(v.x, v.z); assert.ok(d > 2.3, `${v.nome} a ${d.toFixed(1)} m do meio da ciclovia`); assert.ok(!passouDoLimite(v.x, v.z), v.nome); for (const [x, z, r] of ARVORES_LESTE) assert.ok(Math.hypot(x - v.x, z - v.z) > (r > 4 ? 1.2 : 0.8), `${v.nome}: árvore`); if (i % 2) assert.ok(Math.abs(Math.hypot(v.x - V[i - 1].x, v.z - V[i - 1].z) - 1.05) < 0.01); }
});
test('elétrica: chega ao teto da ciclovia, freia em poucos metros, dá ré devagar e para sozinha', () => {
  const S = roda(novo(), 8, { acel: 1 }); assert.ok(Math.abs(S.v - TETO.ciclovia) < 0.01); assert.ok(S.z < -40 && Math.abs(S.x) < 0.01, 'ângulo zero anda para o norte'); const z = S.z; roda(S, 1.4, { acel: -1, livre: 99 }); assert.ok(z - S.z < 6, `freou em ${(z - S.z).toFixed(1)} m`); roda(S, 2, { acel: -1 }); assert.ok(S.v > -1.31 && S.v < -1); roda(S, 2, {}); assert.equal(S.v, 0);
  assert.ok(TETO.ciclovia > 6.4, 'mais rápida que correr'); assert.ok(TETO.grama < TETO.caminho && TETO.caminho < TETO.ciclovia); const T = roda(novo(), 5, { acel: 1, teto: TETO.grama }); assert.ok(T.v <= TETO.grama + 0.01);
});
test('elétrica: vira para o lado certo, tomba para dentro da curva e parada não gira', () => {
  const S = roda(roda(novo(), 3, { acel: 1 }), 1, { acel: 1, lado: 1 }); assert.ok(S.ang > 0.3 && S.x > 0.5 && S.tomba > 0.1 && S.tomba < 0.6); const E = roda(roda(novo(), 3, { acel: 1 }), 1, { acel: 1, lado: -1 }); assert.ok(E.x < -0.5 && E.tomba < 0); assert.ok(Math.abs(roda(novo(), 2, { lado: 1 }).ang) < 1e-9);
});
test('elétrica: freia sozinha antes de encostar em quem está na frente', () => {
  for (const v of [1, 0.5]) { const p = { x: 0.2, z: -30 }, S = roda(novo(), 14, (s) => ({ acel: v, livre: genteNaFrente(s, [p]) })); assert.ok(p.z - S.z < -0.9, `parou a ${(S.z - p.z).toFixed(2)} m`); assert.ok(Math.abs(S.v) < 0.1); } assert.equal(genteNaFrente(novo(), [{ x: 2, z: -3 }, { x: 0, z: 4 }]), 99);
});
test('elétrica: os outros recebem o passeio, com a velocidade', () => {
  const L = { x0: -100, x1: 100, z0: -100, z1: 100 }, e = [0, 0, 0, 0, 8, MODO.eletrica]; assert.deepEqual(lerEstado(e, L), e); assert.ok(Math.abs(previsto(e, 1)[2] + 8) < 1e-9); assert.equal(new Set(Object.values(MODO)).size, Object.keys(MODO).length); const M = fs.readFileSync(new URL('../ecologico/main.js', import.meta.url), 'utf8'); assert.match(M, /m === 'eletrica'\) return ondeVisto = .*MODO\.eletrica/); assert.match(M, /proibido: \(x, z\) => naPista\(x, z, 0\.3\) \|\| noDeck/);
});
