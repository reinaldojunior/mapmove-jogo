import { test } from 'node:test'; import assert from 'node:assert/strict'; import { readFileSync } from 'node:fs';
import { quadrasDoMapa } from '../taquaral/quadras.js';
const D = JSON.parse(readFileSync(new URL('../public/taquaral/parque.json', import.meta.url)));
test('quadras: as 19 do mapa são achadas, com medida de quadra', () => { const L = quadrasDoMapa(D); assert.equal(L.length, 19); assert.equal(new Set(L.map((q) => q.p)).size, 19); for (const q of L) { assert.ok(q.l >= q.w && q.w > 8 && q.l < 100, `${q.tipo} ${q.l} x ${q.w}`); assert.ok(Number.isFinite(q.t)); } });
test('quadras: uma de futsal e uma de basquete têm bola', () => { const j = quadrasDoMapa(D).filter((q) => q.cor?.jogo).map((q) => q.tipo).sort(); assert.deepEqual(j, ['basquete', 'futsal']); });
