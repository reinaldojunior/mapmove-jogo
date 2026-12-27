// Meia de Indaiatuba: retornos em U (10K e 21K) e esquina de 121° (6K) com curva automática; calçada do leque com a textura andando
import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs';
import { PistaReal } from '../src/pista.js'; import { amostrasDoPercurso, planoFita, avancoDoLeque } from '../src/faixas.js';
const SLUG = '1-meia-maratona-de-indaiatuba-2026-12-13', main = fs.readFileSync(new URL('../src/main.js', import.meta.url), 'utf8');
const ficha = main.slice(main.indexOf(`slug: '${SLUG}'`), main.indexOf('{ slug:', main.indexOf(`slug: '${SLUG}'`) + 10));
const lista = JSON.parse(ficha.match(/curvaAutomaticaEm: (\[[^\]]*\])/)[1].replace(/'/g, '"'));
const dif = (a, b) => Math.atan2(Math.sin(a - b), Math.cos(a - b));

const PERCURSOS = JSON.parse(fs.readFileSync(new URL(`../dados/percursos/${SLUG}.json`, import.meta.url))).distancias.map((d) => [d.rotulo, new PistaReal(d.percurso, { exagero: 0 })]);

test('toda distância com curva de mais de 120° em 24 m tem curva automática', () => {
  for (const [rotulo, p] of PERCURSOS) {
    let maior = 0;
    for (let s = 10; s < p.total - 20; s += 5) maior = Math.max(maior, Math.abs(dif(p.em(s + 16).ang, p.em(s - 8).ang)) * 180 / Math.PI);
    assert.ok(maior < 120 || lista.includes(rotulo), `${rotulo}: maior curva ${maior.toFixed(0)}°`);
  }
});

test('calçada no leque da curva: a textura anda junto com o arco', () => {
  for (const [rotulo, p] of PERCURSOS) {
    const am = amostrasDoPercurso(p); let arcos = 0;
    for (const [d0, d1] of [[-7.6, -4], [4, 7.6]]) {
      const { xz } = planoFita(am, d0, d1), x = avancoDoLeque(am, xz);
      for (let i = 1; i < am.length; i++) {
        const arco = (Math.hypot(xz[i * 4] - xz[i * 4 - 4], xz[i * 4 + 1] - xz[i * 4 - 3]) + Math.hypot(xz[i * 4 + 2] - xz[i * 4 - 2], xz[i * 4 + 3] - xz[i * 4 - 1])) / 2;
        assert.ok(x[i] >= x[i - 1]);
        if (!am[i].leque || !am[i - 1].leque || Math.abs(am[i].s - am[i - 1].s) > 0.01) assert.equal(x[i], x[i - 1]);
        else if (arco > 0.5) { arcos++; assert.ok(x[i] - x[i - 1] > arco * 0.9, `${rotulo} s ${am[i].s.toFixed(0)}`); }
      }
    }
    if (rotulo === '21K') assert.ok(arcos > 10, `leques na 21K: ${arcos}`);
  }
});

test('a opção chega ao objeto prova', () => {
  for (const k of ['retornoGuiado', 'curvasSeguras']) assert.match(main, new RegExp(`${k}: !!PROVAS\\.find\\(.*\\)\\?\\.${k} \\|\\| curvaAutomatica,`));
});
