// A rua que leva ao velódromo enquanto o pedaço novo do parque abre, sem internet, e a troca de versão de quem volta ao aplicativo (02/01/2027).
import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs';
import { ABRINDO, AVISO, CAIU, recado } from '../ecologico/limite.js'; import { arquivoDoParque, ficarNaNova } from '../ecologico/versao.js';

test('na rua do velódromo, "em construção" só aparece quando é verdade', () => {
  assert.equal(recado(600, 'abrindo'), ABRINDO); assert.equal(recado(600, 'caiu'), CAIU); assert.equal(recado(600, 'aberto'), AVISO); assert.equal(recado(1140, 'aberto'), AVISO); assert.equal(recado(600, 'fora'), AVISO);
  for (const e of ['abrindo', 'caiu', 'aberto']) assert.equal(recado(-60, e), AVISO); // os outros lados continuam fechados
  for (const t of [ABRINDO, CAIU]) assert.doesNotMatch(t, /constru/i);
});
test('a rede que falha não deixa a rua fechada: tenta de novo sozinho e tudo o que vem da rede chega antes da obra', () => {
  const m = fs.readFileSync(new URL('../ecologico/main.js', import.meta.url), 'utf8'), q = m.slice(m.indexOf('const abreQuarteirao'), m.indexOf('let abrindoP'));
  assert.match(q, /abrindo = null; abreQuarteirao\(\)/); assert.match(q, /addEventListener\('online', outra\)/); assert.ok(q.indexOf('vida-leste.js') < q.indexOf('criarQuarteirao({'), 'vida-leste baixa antes de montar');
});
test('voltar ao aplicativo troca para a versão nova uma vez só, e nunca no meio de um jogo', async () => {
  const pag = (n) => `<script type="module" crossorigin src="/assets/ecologico-${n}.js"></script>`; assert.equal(arquivoDoParque(pag('Ab_1-x')), '/assets/ecologico-Ab_1-x.js'); assert.equal(arquivoDoParque('<html>'), null);
  const guarda = new Map(), antes = {}, poe = (k, v) => { antes[k] = Object.getOwnPropertyDescriptor(globalThis, k); Object.defineProperty(globalThis, k, { value: v, configurable: true, writable: true }); }; let volta, servidor = 'velho', livre = true, n = 0, guardou = 0;
  poe('location', { search: '', reload() {} }); poe('navigator', { onLine: true }); poe('document', { visibilityState: 'visible', addEventListener: (_, f) => { volta = f; } }); poe('sessionStorage', { getItem: (k) => guarda.get(k) ?? null, setItem: (k, v) => guarda.set(k, v) });
  poe('caches', { open: async () => ({ put: async () => { guardou++; } }) }); poe('fetch', async () => new Response(pag(servidor)));
  try {
    ficarNaNova({ livre: () => livre, rodando: '/assets/ecologico-velho.js', recarrega: () => { n++; } });
    await volta(); assert.equal(n, 0); servidor = 'novo'; livre = false; await volta(); assert.equal(n, 0, 'no meio de um jogo'); livre = true; await volta(); assert.deepEqual([n, guardou], [1, 1]); await volta(); assert.equal(n, 1, 'sem laço');
  } finally { for (const k in antes) if (antes[k]) Object.defineProperty(globalThis, k, antes[k]); else delete globalThis[k]; }
});
