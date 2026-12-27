import test from 'node:test';
import assert from 'node:assert/strict';
import { criarTracado, criarBateria, MEIA } from '../taquaral/bateria.js';

const T = criarTracado(), corre = (piloto, seg = 260) => { const B = criarBateria(T), dt = 1 / 60; let fora = 0, juntos = 0; for (let i = 0; i < seg * 60 && B.fase !== 'chegada'; i++) { B.anda(dt, piloto(B)); for (let a = 0; a < 10; a++) { const p = B.karts[a]; if (Math.abs(p.lado) > MEIA + 0.4) fora++; for (let b = a + 1; b < 10; b++) if (Math.hypot(p.x - B.karts[b].x, p.z - B.karts[b].z) < 1.1) juntos++; } } return { B, fora, juntos }; };
const bom = (B) => { const k = B.eu, o = T.em(k.s + 3 + k.v * 0.45), d = Math.atan2(o.x - o.tz * o.linha * 0.8 - k.x, -(o.z + o.tx * o.linha * 0.8 - k.z)) - k.ang, e = ((d + Math.PI) % 6.283185 + 6.283185) % 6.283185 - Math.PI; return { vira: e * 3, freio: k.v > T.em(k.s + k.v * 0.5).vel + 0.6 }; };

test('kart: circuito fechado, com o tamanho medido e curvas que o kart faz', () => { assert.ok(T.L > 725 && T.L < 750, T.L); assert.ok(1 / Math.max(...[...T.k].map(Math.abs)) > 7); assert.ok(Math.hypot(T.x[0] - T.x.at(-1), T.z[0] - T.z.at(-1)) < 1.2); });
test('kart: 10 pilotos, 3 voltas, ninguém sai da pista nem atravessa o outro', () => { const { B, fora, juntos } = corre(bom); assert.equal(B.karts.length, 10); assert.equal(B.fase, 'chegada'); assert.equal(B.eu.voltas, 3); assert.equal(fora, 0); assert.equal(juntos, 0); assert.ok(B.tempo > 130 && B.tempo < 185, B.tempo); });
test('kart: antes do sinal ninguém anda', () => { const B = criarBateria(T); for (let i = 0; i < 180; i++) B.anda(1 / 60, {}); assert.equal(B.fase, 'grade'); assert.ok(B.karts.every((k) => k.v === 0)); });
test('kart: cortar pela grama não adianta a volta', () => { const { B } = corre((B) => ({ vira: B.eu.s > 100 ? -1 : 0 }), 60); assert.ok(B.eu.voltas < 1); });
