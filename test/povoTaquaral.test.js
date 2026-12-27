import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { encadear, trilha, ponto } from '../taquaral/trilhas.js';
import { sortearGrupo, sorteador, NIVEIS } from '../taquaral/povo.js';
import { ESPECIES } from '../taquaral/bichos.js';

const D = JSON.parse(readFileSync(new URL('../public/taquaral/parque.json', import.meta.url))), M = JSON.parse(readFileSync(new URL('../public/taquaral/movimentos.json', import.meta.url)));
const G = JSON.parse(readFileSync(new URL('../public/modelos/torcida/gente.json', import.meta.url)));
test('parque: trechos soltos viram um caminho só, mesmo com um deles invertido', () => { const [c, ...resto] = encadear([[[0, 0], [10, 0]], [[20, 0], [10, 0]], [[20, 0], [30, 1]]]); assert.equal(resto.length, 0); assert.equal(c.p.length, 4); assert.equal(c.fechado, false); });
test('parque: a ciclovia dá a volta e o ponto anda um metro por metro, sem salto', () => {
  const [t] = encadear(D.linha.filter((o) => o.t.highway === 'cycleway').map((o) => o.p)).map(trilha).sort((a, b) => b.L - a.L); assert.ok(t.L > 2000, t.L); let [x, z] = ponto(t, 0);
  for (let s = 1; s < t.L; s++) { const [X, Z, dx, dz] = ponto(t, s), d = Math.hypot(X - x, Z - z); assert.ok(d < 1.3, `${s}: ${d}`); assert.ok(Math.abs(Math.hypot(dx, dz) - 1) < 1e-6); x = X; z = Z; } });
test('parque: todo grupo tem gente e movimento que existem', () => { const R = sorteador(1), ids = new Set(G.pessoas.map((p) => p.id)); for (let i = 0; i < 400; i++) { const o = sortearGrupo(R); assert.ok(o.v > 0.9 && o.v < 3.6); assert.ok(o.gente.length >= 1 && o.gente.length <= 3); for (const [id, , , clipe] of o.gente) { assert.ok(ids.has(id), id); const k = (id[0] === 'f' || id === 'cf001' ? 'f_' : 'm_') + clipe; assert.ok(M[k] || G.clipes[k], k); } } });
test('parque: movimentos completos para homem e mulher, e o ciclo fecha', () => { for (const s of ['m_', 'f_']) for (const c of ['andar', 'pedala', 'chao', 'estica', 'empurra', 'foto', 'serve']) { const o = M[s + c]; assert.ok(o, s + c); const r = new Int16Array(new Uint8Array(Buffer.from(o.r, 'base64')).buffer); assert.equal(r.length, o.n * 24 * 4); assert.equal(o.q.length, o.n * 3); } });
test('parque: aves com tamanho de verdade', () => { for (const [n, a, b] of [['pato', 0.3, 0.45], ['pata', 0.3, 0.45], ['ganso', 0.7, 0.9], ['garca', 1, 1.15], ['pombo', 0.2, 0.3]]) { const g = ESPECIES[n](); g.computeBoundingBox(); assert.ok(g.boundingBox.max.y > a && g.boundingBox.max.y < b, `${n} ${g.boundingBox.max.y}`); } });
test('parque: celular fraco tem menos gente', () => { assert.ok(NIVEIS[0].grupos > NIVEIS[1].grupos && NIVEIS[1].grupos > NIVEIS[2].grupos); });
