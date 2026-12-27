import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { criarTracado, ANEL, MEIA } from '../taquaral/bateria.js';
import { PALMEIRAS, POSTES, CHEIO, FAIXA, naFaixa } from '../taquaral/pista-lazer.js';

const R = criarTracado(ANEL, 740), T = criarTracado(), fora = (x, z) => Math.min(Math.abs(R.projeta(x, z).lado), Math.abs(T.projeta(x, z).lado));
test('antigo kartódromo: palmeiras e postes ficam na grama, fora da pista e do traçado da corrida', () => { for (const [x, z] of [...PALMEIRAS, ...POSTES]) assert.ok(fora(x, z) > MEIA + 0.6, `${x}, ${z}: ${fora(x, z).toFixed(1)}`); });
test('antigo kartódromo: a ciclovia fica dentro do asfalto, na borda de dentro, e sobra pista para caminhar', () => { const r = { h: MEIA, lado: 1 }; assert.ok(naFaixa(r, MEIA - FAIXA / 2)); assert.ok(!naFaixa(r, 0)); assert.ok(!naFaixa(r, -MEIA + 0.5)); assert.ok(2 * MEIA - FAIXA > 4.5); });
test('antigo kartódromo: o rosa cheio fica nos cruzamentos, em cima da pista', () => { for (const [x, z, r] of CHEIO) assert.ok(fora(x, z) < r, `${x}, ${z}`); });
test('antigo kartódromo: peças de kart só no grupo da corrida, que nasce escondido', () => { const s = readFileSync(new URL('../taquaral/kart.js', import.meta.url), 'utf8'); assert.match(s, /corrida\.visible = false/); for (const n of ['lampadas.push(m); corrida.add(m)', 'receiveShadow = true; corrida.add(q)', 'corrida.add(juntar(pec', 'liso, corrida)', 'borr, corrida)']) assert.ok(s.includes(n), n); assert.match(s, /encerrar\(\) \{ ligada = false; vale\(false\)/); });
