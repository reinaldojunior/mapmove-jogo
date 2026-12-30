import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { faixas, andarNaRua, por, nascerNaRua, QUANTOS, LONGE_C } from '../ecologico/transito.js';
import { SOBRA } from '../ecologico/transito-alturas.js';
import { passouDoLimite } from '../ecologico/limite.js';
import { ponto } from '../taquaral/trilhas.js';

const F = faixas(), sorteio = (s) => () => (s = (s * 16807) % 2147483647) / 2147483647;
const novo = (t, s, comp, vmax) => { const o = { t, s, comp, eF: comp * 0.3, eT: -comp * 0.3, raio: 0.3, piso: () => 0, vmax, vivo: true, x: 0, z: 0, y: 0, ang: 0, v: vmax * 0.8, tomba: 0, sobe: 0, roda: 0 }; por(o); return o; };

test('quatro faixas, com a altura do asfalto medida, e nenhuma onde quem joga alcança', () => {
  assert.equal(F.length, 4); assert.equal(SOBRA.length, 4); F.forEach((t, k) => { assert.ok(SOBRA[k].length > 1 && Math.abs(SOBRA[k].at(-1)[0] - t.L) < 4, `altura da faixa ${k}`); for (let s = 0; s < t.L; s += 3) for (const l of [-1, 1]) { const [x, z] = ponto(t, s, l); assert.ok(passouDoLimite(x, z), `faixa ${k} em ${x.toFixed(0)}, ${z.toFixed(0)}`); } });
});
test('cinco minutos de rua cheia: ninguém bate, ninguém trava e quem vem do sul consegue entrar', () => {
  const V = [], R = sorteio(5); for (let i = 0; i < 26; i++) V.push(novo(F[i % 2], (i * 71 + 13) % F[i % 2].L, i % 5 ? 4.3 : 1.7, 10.5 + R() * 3)); let entrou = 0, saiu = 0;
  const cantos = (o) => { const h = o.comp / 2, w = o.comp > 2 ? 0.9 : 0.35, s = Math.sin(o.ang), c = Math.cos(o.ang); return [[h, w], [h, -w], [-h, w], [-h, -w], [0, w], [0, -w]].map(([f, l]) => [o.x + s * f + c * l, o.z + c * f - s * l]); }, dentro = ([x, z], o) => { const dx = x - o.x, dz = z - o.z, s = Math.sin(o.ang), c = Math.cos(o.ang); return Math.abs(dx * s + dz * c) < o.comp / 2 && Math.abs(dx * c - dz * s) < (o.comp > 2 ? 0.9 : 0.35); };
  for (let k = 0; k < 9000; k++) {
    if (k % 200 === 0) { const t = F[2 + (entrou % 2)]; if (!V.some((q) => q.vivo && q.t === t && q.s < 25)) { V.push(novo(t, 6, 4.3, 12)); entrou++; } }
    for (const o of V) if (o.vivo) { andarNaRua(o, 1 / 30, V); o.parado = o.v < 0.1 ? (o.parado || 0) + 1 / 30 : 0; assert.ok(o.parado < 60, 'parado mais de um minuto'); if (!o.t.fechado && o.s > o.t.L - 6) { o.vivo = false; saiu++; } }
    if (k % 3 === 0) for (const a of V) if (a.vivo) for (const b of V) if (a !== b && b.vivo && Math.hypot(a.x - b.x, a.z - b.z) < 5) assert.ok(!cantos(a).some((p) => dentro(p, b)), `batida em ${a.x.toFixed(0)}, ${a.z.toFixed(0)}`);
  }
  assert.ok(entrou > 25 && saiu > 20, `${entrou} entraram, ${saiu} saíram`);
});
test('o carro nasce fora da vista e longe dos outros, e a rua perto de quem joga não fica vazia', () => {
  const R = sorteio(77), V = Array.from({ length: QUANTOS[0] }, () => ({ ...novo(F[0], 0, 4.3, 12), vivo: false })), [x, z] = [40, 57], perto = []; for (const o of V) nascerNaRua(o, F, V, x, z, 12, 330, R, true);
  for (let k = 0; k < 5400; k++) { for (const o of V) { if (!o.vivo || Math.hypot(o.x - x, o.z - z) > LONGE_C[0] + 60 || (!o.t.fechado && o.s > o.t.L - 4)) { o.vivo = false; if (k % 27 === 0 && nascerNaRua(o, F, V, x, z, LONGE_C[0] + 4, LONGE_C[0] + 56, R)) assert.ok(Math.hypot(o.x - x, o.z - z) > LONGE_C[0]); } else andarNaRua(o, 1 / 30, V); } if (k > 1800 && k % 30 === 0) perto.push(V.filter((o) => o.vivo && Math.hypot(o.x - x, o.z - z) < 90).length); }
  const media = perto.reduce((a, b) => a + b, 0) / perto.length; assert.ok(media > 1.5, `média de ${media.toFixed(1)} carros a menos de 90 m`);
});
test('carros sem crédito novo: os seis modelos que já estavam no parque, sem marca nem placa', () => { const T = fs.readFileSync(new URL('../ecologico/transito.js', import.meta.url), 'utf8'); assert.ok(!/\.glb/.test(T)); assert.match(fs.readFileSync(new URL('../ecologico/main.js', import.meta.url), 'utf8'), /criarCarros\(\{ modelos: carros\.modelos/); });
