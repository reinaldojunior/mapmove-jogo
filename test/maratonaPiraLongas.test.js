// Maratona de Piracicaba, 21K, 30K e 42K: percurso, relevo, mapa e ruas próprios (`longas` na ficha da prova, src/main.js)
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { PistaReal, JANELA_SEPARADAS, direita } from '../src/pista.js';
import * as FX from '../src/faixas.js';
import * as REG from '../src/regras.js';
import * as PT from '../src/pontes.js';
import { BONUS_PROVA, MOVES_PROVA } from '../src/perfil.js';
import { multDistancia } from '../src/medalhas.js';
import { SURPRESAS } from '../src/surpresasPiracicaba.js';

const SLUG = '2-maratona-de-piracicaba-2027-05-02', R = (f) => new URL(`../${f}`, import.meta.url), ler = (f) => JSON.parse(fs.readFileSync(R(f)));
const MAIN = fs.readFileSync(R('src/main.js'), 'utf8'), dados = ler(`public/locais/${SLUG}-longas.json`).corrida_distancias, orig = ler(`dados/percursos/${SLUG}-longas.json`).distancias;
const pistas = Object.fromEntries(dados.map((d) => [d.rotulo, new PistaReal(d.percurso, { exagero: 0, janela: JANELA_SEPARADAS })]));
const ficha = MAIN.slice(MAIN.indexOf("    longas: { em: ['21K'")).split('\n').slice(0, 4).join('\n').trim().replace(/ \},$/, ''), LONGAS = Function(`return ({ ${ficha} }).longas`)();

test('longas: três distâncias com a medida do GPS do Portal, marcadas como separadas', () => {
  assert.deepEqual(Object.keys(pistas), ['21K', '30K', '42K']); assert.deepEqual(LONGAS.em, Object.keys(pistas));
  for (const d of dados) {
    assert.equal(d.separadas, true); const g = new PistaReal(orig.find((o) => o.rotulo === d.rotulo).percurso, { exagero: 0, janela: JANELA_SEPARADAS });
    assert.ok(Math.abs(pistas[d.rotulo].total - g.total) < 60, `${d.rotulo}: ${pistas[d.rotulo].total.toFixed(0)} m, GPS ${g.total.toFixed(0)}`);
    assert.ok(Math.abs(pistas[d.rotulo].total / 1000 - d.km) / d.km < 0.04, d.rotulo);
  }
});

test('longas: nenhuma passagem em sentido contrário em cima da outra (só nas esquinas, por poucos metros)', () => {
  for (const [r, p] of Object.entries(pistas)) {
    const Q = [], G = new Map(); for (let s = 0; s <= p.total; s += 5) { const q = { s, ...p.em(s) }, k = `${Math.floor(q.x / 20)},${Math.floor(q.z / 20)}`; Q.push(q); (G.get(k) || G.set(k, []).get(k)).push(q); }
    let seguido = 0, maior = 0; for (const q of Q) {
      const a = Math.floor(q.x / 20), b = Math.floor(q.z / 20); let ruim = false;
      for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) for (const w of G.get(`${a + i},${b + j}`) || []) if (Math.abs(w.s - q.s) > 60 && Math.hypot(w.x - q.x, w.z - q.z) < 6 && Math.cos(w.ang - q.ang) < -0.7) ruim = true;
      seguido = ruim ? seguido + 5 : 0; maior = Math.max(maior, seguido);
    }
    assert.ok(maior <= 30, `${r}: ${maior} m seguidos`); // onde uma mão cruza a outra, na esquina
  }
});

test('longas: o rio é sempre atravessado em ponte do mapa, e a pista nunca desce para a água', () => {
  const nomes = { '21K': ['Ponte Zé do Prato', 'Ponte Caio Tabajara'], '30K': ['Ponte Zé do Prato', 'Ponte Caio Tabajara', 'Ponte Pedro Chiquito', 'Ponte Pênsil'] }; nomes['42K'] = nomes['30K'];
  for (const [r, p] of Object.entries(pistas)) {
    const l = PT.pontesDaProva(p, LONGAS.pontesDoRio); assert.deepEqual(l.map((q) => q.nome), nomes[r], r);
    for (const q of l) assert.ok(q.s1 - q.s0 > 85 && q.s1 - q.s0 < 230, `${r} ${q.nome} ${q.s1 - q.s0}`);
    assert.ok(Math.min(...p.e) > 463.5, r); // rio a 463 m
  }
});

test('longas: as surpresas da cidade caem na beira da prova, nunca em cima de outra passagem', () => {
  for (const [r, p] of Object.entries(pistas)) for (const [k, c] of Object.entries(SURPRESAS)) if (k !== 'chamine') {
    const m = p.paraLocal(...c.onde), l = PT.passagens(p, m.x, m.z); assert.ok(l.length >= 1, `${r} ${k}`);
    for (const u of l) { const q = p.em(u.s), x = q.x + Math.cos(q.ang) * c.d, z = q.z + Math.sin(q.ang) * c.d; let d = 99; for (let s = 0; s < p.total; s += 2) { const e = p.em(s); d = Math.min(d, Math.hypot(e.x - x, e.z - z)); } assert.ok(d > 8, `${r} ${k}: ${d.toFixed(1)} m`); }
  }
});

test('longas: arquivos próprios no lugar, viadutos fora das ruas, e a ficha do 5K e do 10K sem mudança', () => {
  for (const f of [LONGAS.local, `${LONGAS.mundo}dados.json`, `${LONGAS.mundo}relevo.bin`, LONGAS.urbano, `/osm/${LONGAS.osm}.json`, ...LONGAS.em.map((r) => LONGAS.urbano.replace('percurso.json', `malha-${r}.json`))]) assert.ok(fs.existsSync(R(`public${f}`)), f);
  const u = ler(`public${LONGAS.urbano}`); assert.deepEqual(u.viadutos.map((v) => v.nome).sort(), ['Rua do Rosário', 'Viaduto Braúlio de Azevedo Sobrinho']);
  assert.deepEqual(ler(`public/locais/${SLUG}.json`).corrida_distancias.map((d) => d.rotulo), ['5K', '10K']);
  assert.match(MAIN, /p\?\.longas\?\.em\.includes\(rotulo\) \? \{ \.\.\.p, \.\.\.p\.longas \} : p/);
});

test('longas: nenhuma ladeira inventada pelo relevo de satélite (até 7% em 20 m)', () => {
  for (const [r, p] of Object.entries(pistas)) for (let i = 4; i < p.e.length; i++) assert.ok(Math.abs(p.e[i] - p.e[i - 4]) / (p.s[i] - p.s[i - 4]) < 0.07, `${r}: ${Math.round(p.s[i])} m`);
});

test('30K: prêmio entre o do 21K e o do 42K', () => {
  for (const t of [BONUS_PROVA, MOVES_PROVA, { '21K': multDistancia('21K'), '30K': multDistancia('30K'), '42K': multDistancia('42K') }]) assert.ok(t['21K'] < t['30K'] && t['30K'] < t['42K']);
});

// 26/12/2026: onde as mãos se juntam na esquina (2 a 6° entre elas) sobrava calçada de uma passagem até 1,2 m para dentro da rua da outra
test('longas: calçada de uma passagem não entra na rua de outra', () => {
  const de = MAIN.indexOf('function naRuaDeOutra('), F = MAIN.slice(de, MAIN.indexOf('function ruaComBorda(', de)), L = REG.LIMITE_CALCADA, ks = [0.04, 0.35, 0.65, 0.96];
  const dentro = (x, z, t) => { let k = 0; for (let i = 0; i < 3; i++) { const a = t[i], b = t[(i + 1) % 3]; k += Math.sign((b[0] - a[0]) * (z - a[1]) - (b[1] - a[1]) * (x - a[0])); } return Math.abs(k) === 3; };
  assert.ok(MAIN.includes('prova.separadas || prova.vikings ? [0.04, 0.35, 0.65, 0.96]'));
  for (const [r, pista] of Object.entries(pistas)) {
    const cede = Function('pista', 'prova', 'direita', 'limitarLateral', 'R', `${F}; return naRuaDeOutra;`)(pista, { separadas: true }, direita, FX.limitarLateral, REG), amo = FX.amostrasDoPercurso(pista, { ateFim: true }), G = new Map();
    for (const [a, b] of [[-L, -REG.MEIA_RUA], [REG.MEIA_RUA, L]]) {
      const some = new Set(ks.flatMap((k) => [...cede(amo, a + (b - a) * k, REG.MEIA_RUA)])), { xz, ativo } = FX.planoFita(amo, a, b);
      for (let i = 0; i < amo.length - 1; i++) { if (!ativo[i] || some.has(amo[i].s)) continue; const P = (k) => [xz[i * 4 + k], xz[i * 4 + k + 1]];
        for (const t of [[P(0), P(2), P(4)], [P(2), P(6), P(4)]]) { const k = `${Math.floor(t[0][0] / 12)},${Math.floor(t[0][1] / 12)}`; (G.get(k) || G.set(k, []).get(k)).push(t); } }
    }
    for (let s = 0; s < pista.total; s += 2) { const q = pista.em(s), [rx, rz] = direita(q.ang); for (const d of [-2.8, 0, 2.8]) { const x = q.x + rx * d, z = q.z + rz * d;
      for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) for (const t of G.get(`${Math.floor(x / 12) + i},${Math.floor(z / 12) + j}`) || []) assert.ok(!dentro(x, z, t), `${r}: calçada na rua em ${s} m`); } }
  }
});
