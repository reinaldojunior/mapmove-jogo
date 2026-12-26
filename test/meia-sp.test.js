import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { placasDaMeiaSP, catedral, bandeiras } from '../src/meiaSP.js';

const dados = JSON.parse(fs.readFileSync('public/mundo/meia-de-sao-paulo/arvores.json', 'utf8'));
const local = JSON.parse(fs.readFileSync('public/locais/meia-de-sao-paulo.json', 'utf8'));

test('placas da Meia de SP: só ruas e lugares conhecidos, uma vez cada, sem nome de patrocinador', () => {
  const p = (s, nome, tipo = 'ponto', lado = 1) => ({ s, nome, tipo, lado });
  const r = placasDaMeiaSP([p(10, 'Busto de Alguém'), p(20, 'Catedral da Sé'), p(400, 'Catedral da Sé'), p(500, 'Mercado Livre Arena Pacaembu'), p(600, 'Rua Aurora', 'rua'), p(900, 'Rua Aurora', 'rua'), p(1200, 'Avenida A', 'rua')], (s) => s < 1000);
  assert.deepEqual(r.map((q) => q.nome), ['Catedral da Sé', 'Rua Aurora']);
});

test('árvores: perto do percurso, com copa de tamanho possível', () => {
  assert.ok(dados.arvores.length > 4000);
  const P = local.corrida_distancias.flatMap((d) => d.percurso);
  for (const [la, lo, r] of dados.arvores) assert.ok(r > 0.5 && r < 16 && la < -23.5 && la > -23.62 && lo < -46.6 && lo > -46.7);
  for (let i = 0; i < dados.arvores.length; i += 97) { const [la, lo] = dados.arvores[i]; assert.ok(P.some((q) => Math.hypot((q[0] - la) * 110850, (q[1] - lo) * 102030) < 260), `árvore ${i}`); }
});

test('marcos feitos aqui: tamanho real e malha leve', () => {
  const c = catedral(); c.computeBoundingBox(); assert.ok(c.boundingBox.max.y > 90 && c.boundingBox.max.y < 94); // torres de 92 m
  const b = bandeiras(); b.computeBoundingBox(); assert.ok(b.boundingBox.max.y < 13);
  for (const g of [c, b]) { const n = (g.index || g.attributes.position).count / 3; assert.ok(n < 9000, `${n} triângulos`); for (const v of g.attributes.position.array) assert.ok(Number.isFinite(v)); }
});
