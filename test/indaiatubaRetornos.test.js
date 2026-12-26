// Meia de Indaiatuba: retornos em U com curva automática nos 10K e 21K; o 6K não tem retorno e fica como sempre foi
import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs';
import { PistaReal } from '../src/pista.js';
const SLUG = '1-meia-maratona-de-indaiatuba-2026-12-13', main = fs.readFileSync(new URL('../src/main.js', import.meta.url), 'utf8');
const ficha = main.slice(main.indexOf(`slug: '${SLUG}'`), main.indexOf('{ slug:', main.indexOf(`slug: '${SLUG}'`) + 10));
const lista = JSON.parse(ficha.match(/curvaAutomaticaEm: (\[[^\]]*\])/)[1].replace(/'/g, '"'));
const dif = (a, b) => Math.atan2(Math.sin(a - b), Math.cos(a - b));

test('toda distância com retorno em U tem curva automática, e só elas', () => {
  for (const d of JSON.parse(fs.readFileSync(new URL(`../dados/percursos/${SLUG}.json`, import.meta.url))).distancias) {
    const p = new PistaReal(d.percurso, { exagero: 0 }); let maior = 0;
    for (let s = 10; s < p.total - 10; s += 5) maior = Math.max(maior, Math.abs(dif(p.em(s + 8).ang, p.em(s - 8).ang)) * 180 / Math.PI);
    assert.equal(lista.includes(d.rotulo), maior > 100, `${d.rotulo}: maior curva ${maior.toFixed(0)}°`);
  }
});

test('a opção chega ao objeto prova', () => {
  for (const k of ['retornoGuiado', 'curvasSeguras']) assert.match(main, new RegExp(`${k}: !!PROVAS\\.find\\(.*\\)\\?\\.${k} \\|\\| curvaAutomatica,`));
});
