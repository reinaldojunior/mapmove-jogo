// Corrida de Americana: onde ficam as três surpresas (fábrica, lago, maria-fumaça) e as contas puras do trem e dos bichos
// (src/americana.js; docs/percursos/americana/CONSTRUCAO.md)
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { PistaReal, difAngulo } from '../src/pista.js';
import { refinarDistancias } from '../src/refino.js';
import { posicaoEstendida } from '../src/faixas.js';
import { prepararOSM } from '../src/osm.js';
import { encontrarTravessas } from '../src/travessas.js';
import * as R from '../src/regras.js';
import * as AM from '../src/americana.js';

const SLUG = 'circuito-de-corridas-pague-menos-2-etapa-americana-2027-2027-03-14';
const dados = JSON.parse(fs.readFileSync(new URL(`../dados/percursos/${SLUG}.json`, import.meta.url)));
const osmBruto = JSON.parse(fs.readFileSync(new URL(`../public/osm/${SLUG}.json`, import.meta.url)));
// como o jogo monta: refino entre as distâncias e PistaReal com o relevo padrão
const pistas = Object.fromEntries(refinarDistancias(dados.distancias.map((d) => ({ rotulo: d.rotulo, km: d.kmOficial, percurso: d.percurso })))
  .map((d) => [d.rotulo, new PistaReal(d.percurso, { exagero: 1.6 })]));
const osms = Object.fromEntries(Object.entries(pistas).map(([r, p]) => [r, prepararOSM(osmBruto, p.paraLocal.bind(p))]));
const DISTS = ['5K', '10K', '21K'];
const doTipo = (rot, tipo) => AM.surpresasDaProva(pistas[rot], rot).find((e) => e.tipo === tipo);
// mesma conta de curvaEm/pertoDeCurva do jogo (src/main.js)
function curva(pista, s0) {
  const emEst = (s) => posicaoEstendida(pista, s);
  const atras = emEst(s0 - R.CURVA.atras).ang, aqui = emEst(s0).ang;
  let c = 0;
  for (const m of R.CURVA.olhar) { const a = emEst(s0 + m).ang; c = Math.max(c, Math.abs(difAngulo(a, atras)), Math.abs(difAngulo(a, aqui))); }
  return c;
}

test('americana: uma surpresa de cada tipo por distância, perto da fração e na ordem lago → trem → fábrica', () => {
  for (const rot of DISTS) {
    const pista = pistas[rot], els = AM.surpresasDaProva(pista, rot);
    assert.deepEqual(els.map((e) => e.tipo), ['lago', 'trem', 'fabrica'], rot);
    for (const e of els) {
      assert.ok(Math.abs(e.s - e.fracao * pista.total) < 60, `${rot} ${e.tipo} s ${e.s.toFixed(0)} longe de ${(e.fracao * pista.total).toFixed(0)}`);
      assert.ok(e.s > 500 && e.s < pista.total - 300, `${rot} ${e.tipo} perto das pontas`);
      assert.ok(e.lado === 1 || e.lado === -1, `${rot} ${e.tipo} lado ${e.lado}`);
    }
  }
  assert.deepEqual(AM.surpresasDaProva(pistas['10K'], '42K'), []);
});

test('americana: o lago de verdade fica a 60–95 m da rua; o espelho fica do lado dele', () => {
  for (const rot of DISTS) {
    const l = doTipo(rot, 'lago');
    assert.ok(l.distLago > 60 && l.distLago < 95, `${rot} lago a ${l.distLago.toFixed(0)} m`);
    const pista = pistas[rot], [la, lo] = rot === '5K' ? AM.ESPELHO_5K : AM.LAGO_BOTANICO, c = pista.paraLocal(la, lo);
    const q = pista.projetar(c.x, c.z, l.s, 150, 150);
    assert.equal(Math.sign(q.d), l.lado, rot);
  }
  assert.equal(doTipo('10K', 'lago').extra.placa, 'JARDIM BOTÂNICO');
});

test('americana: a fábrica e o trilho ficam em trecho reto (o trilho inteiro)', () => {
  for (const rot of DISTS) {
    const pista = pistas[rot], f = doTipo(rot, 'fabrica'), t = doTipo(rot, 'trem');
    for (let s = f.s - AM.FABRICA.comp / 2; s <= f.s + AM.FABRICA.comp / 2; s += 8) assert.ok(curva(pista, s) < 0.6, `${rot} fábrica em curva (${s.toFixed(0)})`);
    for (let s = t.s0; s <= t.s1; s += 8) assert.ok(curva(pista, s) < 0.6, `${rot} trilho em curva (${s.toFixed(0)})`);
  }
});

test('americana: nenhuma outra passagem do percurso, prédio do mapa ou local dentro das faixas das surpresas', () => {
  for (const rot of DISTS) {
    const pista = pistas[rot], osm = osms[rot], faixas = AM.faixasDasSurpresas(AM.surpresasDaProva(pista, rot));
    assert.equal(faixas.length, 3);
    for (const f of faixas) {
      assert.ok(f.d0 > 7.6, 'a faixa começa depois da calçada');
      for (let s = 0; s <= pista.total; s += 4) {
        if (s > f.s0 - 30 && s < f.s1 + 30) continue;
        const e = pista.em(s);
        assert.equal(AM.dentroDaFaixa(pista, f, e.x, e.z, 4), false, `${rot} ${f.tipo}: a passagem em ${s} cruza a faixa`);
      }
      assert.equal(osm.predios.filter((b) => AM.predioNaFaixa(pista, f, b.pts)).length, 0, `${rot} ${f.tipo}: prédio do mapa`);
      assert.equal(osm.locais.filter((l) => AM.dentroDaFaixa(pista, f, l.x, l.z)).length, 0, `${rot} ${f.tipo}: local do mapa`);
    }
  }
});

test('americana: nenhuma rua cruza a fábrica nem o lago (o trilho tem passagens de nível)', () => {
  for (const rot of DISTS) {
    const pista = pistas[rot], els = AM.surpresasDaProva(pista, rot), trav = encontrarTravessas(pista, osms[rot].vias);
    for (const f of AM.faixasDasSurpresas(els).filter((x) => x.tipo !== 'trem')) {
      const dentro = trav.filter((t) => t.s > f.s0 - 6 && t.s < f.s1 + 6 && t.lados.includes(f.lado));
      assert.deepEqual(dentro.map((t) => Math.round(t.s)), [], `${rot} ${f.tipo}`);
    }
  }
});

test('americana: dentroDaFaixa e ocupado', () => {
  const pista = pistas['10K'], f = AM.faixasDasSurpresas([doTipo('10K', 'fabrica')])[0], e = pista.em((f.s0 + f.s1) / 2);
  const ponto = (d) => { const [rx, rz] = [Math.cos(e.ang), Math.sin(e.ang)]; return [e.x + rx * d, e.z + rz * d]; };
  assert.equal(AM.dentroDaFaixa(pista, f, ...ponto(f.lado * 20)), true);
  assert.equal(AM.dentroDaFaixa(pista, f, ...ponto(-f.lado * 20)), false, 'do outro lado da rua');
  assert.equal(AM.dentroDaFaixa(pista, f, ...ponto(f.lado * 5)), false, 'na calçada');
  assert.equal(AM.dentroDaFaixa(pista, f, ...ponto(f.lado * 5), 4), true, 'com margem');
  assert.equal(AM.ocupado(pista, [f], ...ponto(f.lado * 30)), true);
  assert.equal(AM.ocupado(pista, [], ...ponto(f.lado * 30)), false);
});

test('lago: a grade da torcida sai só na frente do espelho d\'água, do lado dele', () => {
  for (const rot of DISTS) {
    const els = AM.surpresasDaProva(pistas[rot], rot), l = els.find((e) => e.tipo === 'lago'), meia = AM.LAGO.comp / 2;
    assert.equal(AM.naBeiraDoLago(els, l.s, l.lado), true, rot);
    assert.equal(AM.naBeiraDoLago(els, l.s + meia, l.lado), true, `${rot} na ponta`);
    assert.equal(AM.naBeiraDoLago(els, l.s, -l.lado), false, `${rot} do outro lado da rua`);
    assert.equal(AM.naBeiraDoLago(els, l.s - meia - 20, l.lado), true, `${rot} chegando no lago`);
    assert.equal(AM.naBeiraDoLago(els, l.s - meia - 30, l.lado), false, `${rot} antes do lago`);
    for (const e of els.filter((x) => x.tipo !== 'lago')) assert.equal(AM.naBeiraDoLago(els, e.s, e.lado), false, `${rot} ${e.tipo}`);
  }
});

test('maria-fumaça: o encontro com o corredor fica dentro do trilho em qualquer ritmo', () => {
  for (const rot of DISTS) {
    const t = doTipo(rot, 'trem');
    assert.equal(t.s1 - t.s0, AM.TREM.atras + AM.TREM.frente);
    for (const pace of [150, 240, 300, 450, 600, 900]) {
      const v = (1000 / pace) * 6; // m/s do mundo
      const cab = AM.cabecaAoSurgir(t.sA, t), enc = t.sA + ((cab - t.sA) * v) / (v + AM.velTrem(v));
      assert.ok(cab - t.sA > 200, `${rot} o trem surge além da neblina (${(cab - t.sA).toFixed(0)} m)`);
      assert.ok(enc > t.sA + 40 && enc < t.s1 - AM.TREM.comp, `${rot} ${pace}: encontro em ${enc.toFixed(0)}`);
      assert.ok(Math.abs(AM.encontroDoTrem(t.sA, v) - enc) < 0.01 || cab < t.sA + AM.TREM.surge);
    }
  }
  assert.equal(AM.velTrem(1), AM.TREM.vMin);
  assert.ok(Math.abs(AM.velTrem(25) - 25 * AM.TREM.fator) < 1e-9);
});

test('maria-fumaça: disparo, carros em ordem e fim', () => {
  const t = AM.trilho(1000);
  assert.deepEqual([t.sA, t.s0, t.s1], [1000, 945, 1290]);
  assert.equal(AM.disparaTrem(999, t), false);
  assert.equal(AM.disparaTrem(1000, t), true);
  assert.equal(AM.disparaTrem(1050, t), false, 'passou do ponto: não dispara mais');
  const c = AM.carrosDoTrem(1200);
  assert.deepEqual(c.map((x) => x.tipo), ['locomotiva', 'tender', 'vagao', 'vagao']);
  assert.ok(Math.abs(c[0].s - (1200 + 9.2 / 2)) < 1e-9);
  for (let i = 1; i < c.length; i++) assert.ok(Math.abs(c[i].s - c[i].comp / 2 - (c[i - 1].s + c[i - 1].comp / 2) - AM.TREM.engate) < 1e-9);
  const cauda = c.at(-1).s + c.at(-1).comp / 2;
  assert.ok(Math.abs(cauda - 1200 - AM.TREM.comp) < 1e-9);
  assert.ok(Math.abs(AM.TREM.comp - 39.2) < 1e-9);
  assert.equal(AM.tremAcabou(1100, 1100, t), false, 'cruzando o corredor');
  assert.equal(AM.tremAcabou(1100 - AM.TREM.comp - 16, 1100, t), true, 'a cauda passou 15 m atrás do corredor');
  assert.equal(AM.tremAcabou(946, 900, t), true, 'chegou na ponta do trilho');
});

test('lago: patos e filhotes nadam dentro do espelho d\'água, garças voam para longe da rua', () => {
  const L = AM.LAGO, a = L.comp / 2, b = (L.d1 - L.d0) / 2;
  for (const p of AM.PATOS) {
    assert.ok(p.a < a - 4 && p.b < b - 2, 'elipse do pato dentro do lago');
    for (let t = 0; t < 120; t += 0.7) for (let k = 0; k <= p.filhotes; k++) {
      const q = AM.patoEm(p, t, k * 1.1);
      assert.ok((q.s / a) ** 2 + (q.d / b) ** 2 < 1, `pato fora d'água em t ${t}`);
    }
    // o rumo aponta para onde ele vai
    const q0 = AM.patoEm(p, 10), q1 = AM.patoEm(p, 10.05);
    assert.ok(Math.cos(q0.rumo) * (q1.s - q0.s) + Math.sin(q0.rumo) * (q1.d - q0.d) > 0);
  }
  assert.ok(AM.PATOS.some((p) => p.filhotes > 0));
  // filhote vai atrás da mãe
  const p = AM.PATOS[0], mae = AM.patoEm(p, 5), filhote = AM.patoEm(p, 5, 1.1);
  assert.ok(Math.hypot(mae.s - filhote.s, mae.d - filhote.d) > 0.5);
  // em fila em toda a volta (também nas pontas da elipse): cada filhote a mais de 0,45 m do da frente
  for (const pa of AM.PATOS.filter((x) => x.filhotes)) for (let t = 0; t < 80; t += 0.37) for (let k = 1; k <= pa.filhotes; k++) {
    const a0 = AM.patoEm(pa, t, k === 1 ? 0 : 0.9 + (k - 1) * 0.75), a1 = AM.patoEm(pa, t, 0.9 + k * 0.75);
    assert.ok(Math.hypot(a0.s - a1.s, a0.d - a1.d) > 0.45, `filhote ${k} amontoado em t ${t.toFixed(2)}`);
  }
  const v0 = AM.vooDaGarca(0), v5 = AM.vooDaGarca(5);
  assert.deepEqual([v0.s, v0.d, v0.y], [0, 0, 0]);
  assert.ok(v5.d > 10 && v5.y > 8 && v5.y <= 18 && !v5.fim);
  assert.equal(AM.vooDaGarca(AM.GARCA.tempo + 0.1).fim, true);
});

test('americana: a flag só está na prova de Americana', () => {
  const src = fs.readFileSync(new URL('../src/main.js', import.meta.url), 'utf8');
  const blocos = src.slice(src.indexOf('const PROVAS = ['), src.indexOf('];', src.indexOf('const PROVAS = ['))).split(/\n\s*\{\s*slug:/).slice(1);
  const com = blocos.filter((b) => /americana:\s*true/.test(b));
  assert.equal(com.length, 1);
  assert.ok(com[0].includes(SLUG));
});
