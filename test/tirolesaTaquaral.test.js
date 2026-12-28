import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const T = fs.readFileSync(new URL('../taquaral/tirolesa.js', import.meta.url), 'utf8'), M = fs.readFileSync(new URL('../taquaral/main.js', import.meta.url), 'utf8');

test('tirolesa: tudo o que o parque usa dela existe', () => {
  const volta = T.slice(T.lastIndexOf('return { g, linhas'));
  for (const [, nome] of M.matchAll(/(?<!\/)\btirolesa\.([a-zA-Z]+)/g)) assert.match(volta, new RegExp(`\\b${nome}\\b`), nome);
});

test('tirolesa: nenhuma constante de cor sem definição', () => {
  const nomes = new Set([...T.matchAll(/\b[A-Z][A-Z0-9]{2,}\b/g)].map((m) => m[0])); const codigo = T.replace(/'[^']*'/g, "''").replace(/\/\/.*$/gm, '');
  for (const n of nomes) if (new RegExp(`[ (,\\[]${n}\\b`).test(codigo) && !['CAM', 'THREE'].includes(n)) assert.ok(new RegExp(`(const|,) (\\{[^}]*)?${n}\\b *=|import[^;]*\\b${n}\\b|function ${n}\\b`).test(codigo), n);
});
