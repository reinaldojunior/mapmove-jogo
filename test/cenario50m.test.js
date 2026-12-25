import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { montarRua, juntarObjetos, geometriaGrade, COMPR, MEIA } from '../cenario-50m/rua.js';

const P = new URL('../public/cenario-50m/', import.meta.url), perto = montarRua(), longe = montarRua({ longe: true });
const lerObjetos = () => { const b = fs.readFileSync(new URL('objetos.bin', P)); return { j: JSON.parse(fs.readFileSync(new URL('objetos.json', P))), b: b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength) }; };

test('a rua de 50 m não tem ponto quebrado e a versão leve é mais leve', () => {
  for (const r of [perto, longe]) for (const k of ['paredes', 'vidros', 'chao', 'letreiros', 'marcas']) {
    const p = r[k].attributes.position.array; assert.ok(p.length > 0, k); assert.ok(p.every(Number.isFinite), k);
  }
  assert.ok(longe.paredes.index.count < perto.paredes.index.count);
});

test('o chão cobre os 50 m inteiros, para emendar sem buraco', () => {
  const p = perto.chao.attributes.position.array; let a = Infinity, b = -Infinity;
  for (let i = 0; i < p.length; i += 3) if (Math.abs(p[i]) <= MEIA) { a = Math.min(a, p[i + 2]); b = Math.max(b, p[i + 2]); }
  assert.ok(Math.abs(b) < 1e-6 && Math.abs(a + COMPR) < 1e-6);
});

test('nada em cima da pista na altura da cabeça', () => {
  const livre = (p, onde) => { for (let i = 0; i < p.length; i += 3) if (Math.abs(p[i]) < MEIA && p[i + 1] > 0.05) assert.ok(p[i + 1] > 4.5, `${onde}: x ${p[i].toFixed(2)} y ${p[i + 1].toFixed(2)} z ${p[i + 2].toFixed(2)}`); };
  livre(perto.paredes.attributes.position.array, 'paredes');
  const [a, b] = juntarObjetos(lerObjetos(), perto.objs); livre(a.attributes.position.array, 'objetos'); livre(b.attributes.position.array, 'folhas');
});

test('todo objeto pedido existe no pacote e a versão leve reduz', () => {
  const o = lerObjetos(); for (const x of perto.objs) assert.ok(o.j[x.nome], x.nome);
  const [a1, b1] = juntarObjetos(o, perto.objs), [a2, b2] = juntarObjetos(o, perto.objs, 'longe'); assert.ok(a2.index.count < a1.index.count / 2 && b2.index.count < b1.index.count / 2);
  assert.ok(geometriaGrade().index.count / 3 < 250);
});

test('a licença dos torcedores (MIT) vai junto com os arquivos', () => {
  const t = fs.readFileSync(new URL('LICENCAS.txt', P), 'utf8'); assert.match(t, /Copyright \(c\) 2020 Microsoft/); assert.match(t, /Permission is hereby granted/);
  // os torcedores moram em modelos/torcida (as provas também usam); a licença vai na mesma pasta
  const T = new URL('../modelos/torcida/', P), g = JSON.parse(fs.readFileSync(new URL('gente.json', T))); assert.equal(g.pessoas.length, 14); for (const p of g.pessoas) assert.ok(fs.existsSync(new URL(`${p.id}.webp`, T)), p.id);
  const l = fs.readFileSync(new URL('LICENCA.txt', T), 'utf8'); assert.match(l, /Copyright \(c\) 2020 Microsoft/); assert.match(l, /Permission is hereby granted/);
});
