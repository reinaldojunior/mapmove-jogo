// Corrida de Campinas: onde ficam as surpresas do Taquaral e as contas puras do bonde, dos bichos, dos aviões, da bola,
// da ciclovia e das pipas (src/campinas.js; docs/percursos/campinas/CONSTRUCAO.md)
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { PistaReal, difAngulo } from '../src/pista.js';
import { refinarDistancias } from '../src/refino.js';
import { posicaoEstendida } from '../src/faixas.js';
import { prepararOSM, placasDoPercurso } from '../src/osm.js';
import { encontrarTravessas } from '../src/travessas.js';
import * as R from '../src/regras.js';
import * as CP from '../src/campinas.js';

const SLUG = 'circuito-de-corridas-pague-menos-3-etapa-campinas-2027-2027-04-18';
const dados = JSON.parse(fs.readFileSync(new URL(`../dados/percursos/${SLUG}.json`, import.meta.url)));
const osmBruto = JSON.parse(fs.readFileSync(new URL(`../public/osm/${SLUG}.json`, import.meta.url)));
// como o jogo monta: refino entre as distâncias e PistaReal com o relevo padrão
const pistas = Object.fromEntries(refinarDistancias(dados.distancias.map((d) => ({ rotulo: d.rotulo, km: d.kmOficial, percurso: d.percurso })))
  .map((d) => [d.rotulo, new PistaReal(d.percurso, { exagero: 1.6 })]));
const osms = Object.fromEntries(Object.entries(pistas).map(([r, p]) => [r, prepararOSM(osmBruto, p.paraLocal.bind(p))]));
const DISTS = ['5K', '10K'];
const lista = (rot) => CP.surpresasDaProva(pistas[rot], rot);
const doTipo = (rot, tipo) => lista(rot).find((e) => e.tipo === tipo);
const ESTATICAS = ['concha', 'planetario', 'barraca', 'esplanada', 'pelada', 'academia', 'aero', 'domingo', 'cafe', 'lagoa'];
// mesma conta de curvaEm/pertoDeCurva do jogo (src/main.js)
function curva(pista, s0) {
  const emEst = (s) => posicaoEstendida(pista, s);
  const atras = emEst(s0 - R.CURVA.atras).ang, aqui = emEst(s0).ang;
  let c = 0;
  for (const m of R.CURVA.olhar) { const a = emEst(s0 + m).ang; c = Math.max(c, Math.abs(difAngulo(a, atras)), Math.abs(difAngulo(a, aqui))); }
  return c;
}

test('campinas: as 11 surpresas de cada distância, na ordem, perto da fração e longe das pontas', () => {
  const ordem = {
    '5K': ['concha', 'planetario', 'pelada', 'academia', 'barraca', 'aero', 'domingo', 'esplanada', 'bonde', 'cafe', 'lagoa'],
    '10K': ['concha', 'barraca', 'domingo', 'bonde', 'lagoa', 'cafe', 'aero', 'academia', 'pelada', 'esplanada', 'planetario']
  };
  for (const rot of DISTS) {
    const pista = pistas[rot], els = lista(rot);
    assert.deepEqual(els.map((e) => e.tipo), ordem[rot], rot);
    for (const e of els) {
      assert.ok(Math.abs(e.s - e.fracao * pista.total) < 80, `${rot} ${e.tipo} s ${e.s.toFixed(0)} longe de ${(e.fracao * pista.total).toFixed(0)}`);
      assert.ok(e.s > 500 && e.s < pista.total - 300, `${rot} ${e.tipo} perto das pontas`);
      assert.ok(e.lado === 1 || e.lado === -1, `${rot} ${e.tipo} lado ${e.lado}`);
    }
    // no 10K, bandeiras, campinho, academia, aeromodelos e planetário ficam na segunda volta (as outras na primeira)
    if (rot === '10K') for (const e of els) assert.equal(e.s > pista.total / 2, ['aero', 'academia', 'pelada', 'esplanada', 'planetario'].includes(e.tipo) || e.tipo === 'cafe', e.tipo);
  }
  assert.deepEqual(CP.surpresasDaProva(pistas['10K'], '42K'), []);
});

test('campinas: a concha, o planetário, a caravela, a pista dos aviões e o Lago do Café ficam do lado e na distância de verdade', () => {
  for (const rot of DISTS) {
    const dist = (t) => doTipo(rot, t).distReal;
    assert.ok(dist('concha') > 150 && dist('concha') < 200, `${rot} concha a ${dist('concha').toFixed(0)} m`);
    if (rot === '10K') assert.ok(dist('planetario') > 150 && dist('planetario') < 200, `${rot} planetário a ${dist('planetario').toFixed(0)} m`);
    assert.ok(dist('lagoa') > 40 && dist('lagoa') < 80, `${rot} caravela a ${dist('lagoa').toFixed(0)} m`);
    assert.ok(dist('aero') > 25 && dist('aero') < 60, `${rot} pista de aeromodelismo a ${dist('aero').toFixed(0)} m`);
    assert.ok(dist('cafe') > 120 && dist('cafe') < 200, `${rot} Lago do Café a ${dist('cafe').toFixed(0)} m`);
    for (const t of ['concha', 'planetario', 'lagoa', 'aero', 'cafe']) {
      const e = doTipo(rot, t), c = pistas[rot].paraLocal(e.lat, e.lon), q = pistas[rot].projetar(c.x, c.z, e.s, 250, 250);
      assert.equal(Math.sign(q.d), e.lado, `${rot} ${t}`);
    }
  }
  // no 5K o planetário vem para a reta depois da curva (no lugar dele a cúpula ficava atrás do minimapa), do mesmo lado
  // e a menos de 300 m do de verdade
  const pl = doTipo('5K', 'planetario'), pista5 = pistas['5K'], cv = pista5.paraLocal(...CP.PLANETARIO), qp = pista5.em(pl.s);
  assert.deepEqual([pl.lat, pl.lon], CP.RUA_PLANETARIO);
  assert.ok(Math.hypot(cv.x - qp.x, cv.z - qp.z) < 300, `planetário do 5K a ${Math.hypot(cv.x - qp.x, cv.z - qp.z).toFixed(0)} m do de verdade`);
  assert.equal(Math.sign(pista5.projetar(cv.x, cv.z, pl.s, 250, 250).d), pl.lado, '5K planetário do lado de verdade');
  // no 5K o Lago do Café fica do outro lado da avenida dupla (espelho a partir de 26 m); no 10K, na pista de cima
  assert.deepEqual([doTipo('5K', 'cafe').lado, CP.cafeD(doTipo('5K', 'cafe'))[0]], [-1, 26]);
  assert.deepEqual([doTipo('10K', 'cafe').lado, CP.cafeD(doTipo('10K', 'cafe'))[0]], [1, 12]);
});

test('campinas: o trilho do bonde, a barraca, as bandeiras, o campinho e a academia ficam em trecho reto', () => {
  for (const rot of DISTS) {
    const pista = pistas[rot], b = doTipo(rot, 'bonde');
    for (let s = b.s0; s <= b.s1; s += 8) assert.ok(curva(pista, s) < 0.6, `${rot} trilho em curva (${s.toFixed(0)})`);
    for (const f of CP.faixasDasSurpresas(lista(rot)).filter((x) => ['barraca', 'esplanada', 'pelada', 'academia'].includes(x.tipo))) {
      for (let s = f.s0; s <= f.s1; s += 4) assert.ok(curva(pista, s) < 0.6, `${rot} ${f.tipo} em curva (${s.toFixed(0)})`);
    }
  }
});

test('campinas: nenhuma outra passagem do percurso, prédio do mapa ou local dentro das faixas das surpresas', () => {
  for (const rot of DISTS) {
    const pista = pistas[rot], osm = osms[rot], faixas = CP.faixasDasSurpresas(lista(rot));
    assert.equal(faixas.length, 11);
    for (const f of faixas) {
      assert.ok(f.d0 > 7.6, 'a faixa começa depois da calçada');
      for (let s = 0; s <= pista.total; s += 4) {
        if (s > f.s0 - 30 && s < f.s1 + 30) continue;
        const e = pista.em(s);
        assert.equal(CP.dentroDaFaixa(pista, f, e.x, e.z, 4), false, `${rot} ${f.tipo}: a passagem em ${s} cruza a faixa`);
      }
      assert.equal(osm.predios.filter((b) => CP.predioNaFaixa(pista, f, b.pts)).length, 0, `${rot} ${f.tipo}: prédio do mapa`);
      assert.equal(osm.locais.filter((l) => CP.dentroDaFaixa(pista, f, l.x, l.z)).length, 0, `${rot} ${f.tipo}: local do mapa`);
    }
  }
});

test('campinas: nenhuma rua cruza as surpresas (nem o trilho do bonde)', () => {
  for (const rot of DISTS) {
    const pista = pistas[rot], trav = encontrarTravessas(pista, osms[rot].vias);
    for (const f of CP.faixasDasSurpresas(lista(rot))) {
      const dentro = trav.filter((t) => t.s > f.s0 - 6 && t.s < f.s1 + 6 && t.lados.includes(f.lado));
      assert.deepEqual(dentro.map((t) => Math.round(t.s)), [], `${rot} ${f.tipo}`);
    }
  }
});

test('campinas: nada na rua nem na calçada (tudo além de 8,5 m do eixo)', () => {
  const ALEM = 8.5;
  assert.ok(CP.BARRACA_M.d >= ALEM - 0.1 + 1, 'balcão da barraca fora da calçada');
  assert.ok(CP.CONCHA_AC.dFrente - 3 >= ALEM, 'degraus da concha');
  assert.ok(CP.PLANETARIO_M.dCentro - CP.PLANETARIO_M.raio - 5 >= ALEM, 'entrada do planetário');
  assert.ok(CP.PLANETARIO_M.relogio.d - 1.5 >= ALEM, 'relógio de sol');
  assert.ok(CP.ESPLANADA_M.d - 1.7 >= ALEM, 'calçada da esplanada');
  assert.ok(CP.PELADA.d0 - 1 >= ALEM, 'campinho');
  assert.ok(CP.ACADEMIA_M.d0 >= ALEM, 'academia');
  assert.ok(CP.AERO.dPiloto >= ALEM, 'piloto dos aeromodelos');
  assert.ok(CP.DOMINGO.d0 >= ALEM, 'ciclovia');
  assert.ok(CP.BONDE.d - 1.4 >= ALEM, 'bonde e estribo');
  assert.ok(CP.LAGOA.d0 - 1.8 >= ALEM, 'margem da lagoa');
  for (const rot of DISTS) assert.ok(CP.cafeD(doTipo(rot, 'cafe'))[0] - 1.8 >= ALEM, `${rot} margem do Lago do Café`);
  for (const rot of DISTS) for (const f of CP.faixasDasSurpresas(lista(rot))) assert.ok(f.d0 >= ALEM, `${rot} ${f.tipo}`);
});

test('campinas: dentroDaFaixa e ocupado', () => {
  const pista = pistas['5K'], f = CP.faixasDasSurpresas([doTipo('5K', 'pelada')])[0], e = pista.em((f.s0 + f.s1) / 2);
  const ponto = (d) => { const [rx, rz] = [Math.cos(e.ang), Math.sin(e.ang)]; return [e.x + rx * d, e.z + rz * d]; };
  assert.equal(CP.dentroDaFaixa(pista, f, ...ponto(f.lado * 20)), true);
  assert.equal(CP.dentroDaFaixa(pista, f, ...ponto(-f.lado * 20)), false, 'do outro lado da rua');
  assert.equal(CP.dentroDaFaixa(pista, f, ...ponto(f.lado * 5)), false, 'na calçada');
  assert.equal(CP.ocupado(pista, [f], ...ponto(f.lado * 25)), true);
  assert.equal(CP.ocupado(pista, [], ...ponto(f.lado * 25)), false);
});

test('campinas: a grade da torcida sai na beira das lagoas, na frente da barraca, da ciclovia e da academia', () => {
  for (const rot of DISTS) {
    const els = lista(rot), t = (tipo) => els.find((e) => e.tipo === tipo);
    for (const tipo of ['lagoa', 'barraca', 'domingo', 'academia']) {
      const e = t(tipo), s = e.sC ?? e.s;
      assert.equal(CP.semTorcida(els, s, e.lado), true, `${rot} ${tipo}`);
      assert.equal(CP.semTorcida(els, s, -e.lado), false, `${rot} ${tipo} do outro lado`);
    }
    const l = t('lagoa');
    assert.equal(CP.semTorcida(els, l.sC - CP.LAGOA.comp / 2 - 20, l.lado), true, `${rot} chegando na lagoa`);
    assert.equal(CP.semTorcida(els, l.sC - CP.LAGOA.comp / 2 - 30, l.lado), false, `${rot} antes da lagoa`);
    for (const tipo of ['concha', 'planetario', 'esplanada', 'pelada', 'aero']) assert.equal(CP.semTorcida(els, t(tipo).s, t(tipo).lado), false, `${rot} ${tipo}`);
  }
  // o Lago do Café só tira a grade quando fica colado (10K, na pista de cima)
  const c5 = doTipo('5K', 'cafe'), c10 = doTipo('10K', 'cafe');
  assert.equal(CP.semTorcida(lista('5K'), c5.sC, c5.lado), false);
  assert.equal(CP.semTorcida(lista('10K'), c10.sC, c10.lado), true);
});

test('bondinho: sai quando o corredor passa e é alcançado dentro do trilho em qualquer ritmo', () => {
  for (const rot of DISTS) {
    const t = doTipo(rot, 'bonde');
    assert.equal(t.s1 - t.s0, CP.BONDE.atras + CP.BONDE.frente);
    assert.equal(t.sA, t.s);
    for (const pace of [150, 240, 300, 450, 600, 900]) {
      const v = (1000 / pace) * 6; // m/s do mundo
      const enc = CP.encontroDoBonde(t, v);
      assert.ok(enc != null && enc > CP.frenteAoSair(t) && enc < CP.fimDoBonde(t), `${rot} ${pace}: encontro em ${enc?.toFixed(0)}`);
      // conferindo com a conta passo a passo
      let sc = t.sA, tempo = 0;
      while (sc < CP.frenteDoBonde(t, tempo, v) && tempo < 300) { tempo += 0.05; sc += v * 0.05; }
      assert.ok(Math.abs(sc - enc) < 1, `${rot} ${pace}: ${sc.toFixed(1)} × ${enc.toFixed(1)}`);
    }
  }
  const t = CP.trilhoBonde(1000);
  assert.deepEqual([t.sA, t.s0, t.s1], [1000, 960, 1340]);
  assert.equal(CP.disparaBonde(999, t), false);
  assert.equal(CP.disparaBonde(1000, t), true);
  assert.equal(CP.disparaBonde(1050, t), false, 'passou do ponto: não dispara mais');
  assert.equal(CP.frenteDoBonde(t, 0, 5), 1090);
  assert.equal(CP.frenteDoBonde(t, 1e4, 5), CP.fimDoBonde(t), 'para na ponta do trilho');
  assert.equal(CP.velBonde(1), CP.BONDE.vMin);
  assert.ok(Math.abs(CP.velBonde(20) - 10) < 1e-9);
  assert.equal(CP.encontroDoBonde(t, 2), null, 'corredor mais devagar que o bonde');
});

test('lagoa: pedalinhos na água, longe da caravela e do chafariz; gansos e capivaras na grama', () => {
  const L = CP.LAGOA, cv = L.caravela, u = cv.rumo.map((x) => x / Math.hypot(...cv.rumo)); // eixo da caravela (como no jogo)
  const distCaravela = (ds, d) => {
    const x = ds - cv.ds, y = d - cv.d, k = Math.max(-cv.comp / 2, Math.min(cv.comp / 2, x * u[0] + y * u[1]));
    return Math.hypot(x - k * u[0], y - k * u[1]);
  };
  for (const p of CP.PEDALINHOS) for (let t = 0; t < 120; t += 0.5) {
    const q = CP.pedalinhoEm(p, t);
    assert.ok(CP.naAgua(q.s, q.d, 2.2), `pedalinho fora d'água em t ${t} (${q.s.toFixed(1)}, ${q.d.toFixed(1)})`);
    assert.ok(distCaravela(q.s, q.d) > 4, `pedalinho na caravela em t ${t}`);
    assert.ok(Math.hypot(q.s - L.chafariz.ds, q.d - L.chafariz.d) > 4, `pedalinho no chafariz em t ${t}`);
  }
  assert.ok(CP.naAgua(L.chafariz.ds, L.chafariz.d, 4) && CP.naAgua(cv.ds, cv.d, 6), 'chafariz e caravela na água');
  for (let t = 0; t < 200; t += 0.5) for (let k = 0; k < CP.GANSOS.n; k++) {
    const g = CP.gansoEm(t, k);
    assert.ok(!CP.naAgua(g.s, g.d, -2.5) && g.d > 9, `ganso ${k} em t ${t}`);
  }
  // em fila: cada ganso a mais de 0,6 m do da frente
  for (let t = 0; t < 80; t += 0.37) for (let k = 1; k < CP.GANSOS.n; k++) {
    const a = CP.gansoEm(t, k - 1), b = CP.gansoEm(t, k);
    assert.ok(Math.hypot(a.s - b.s, a.d - b.d) > 0.6, `gansos amontoados em t ${t.toFixed(2)}`);
  }
  for (const c of CP.CAPIVARAS) assert.ok(!CP.naAgua(c.ds, c.d, -2.5) && c.d > 9 && Math.abs(c.ds) < L.comp / 2, `capivara em ${c.ds}`);
});

// revisão (12/2026): na câmera do jogo (retrato) a rua chega na lagoa fazendo a curva para o lado dela e o minimapa
// cobre o horizonte à direita; a caravela a 30 m, no meio do espelho, nunca entrava no quadro
test('lagoa: a caravela inteira na água, na metade de depois do espelho e perto da beira (aparece na câmera do jogo)', () => {
  const L = CP.LAGOA, cv = L.caravela, n = Math.hypot(...cv.rumo), u = cv.rumo.map((x) => x / n), w = [-u[1], u[0]];
  // casco (proa, popa e os quatro cantos) e a ponta do gurupés (4,5 m além da proa)
  for (const k of [-1, 1]) for (const m of [-1, 0, 1]) {
    const ds = cv.ds + k * (cv.comp / 2) * u[0] + m * (cv.larg / 2) * (k > 0 ? 0.3 : 0.8) * w[0];
    const d = cv.d + k * (cv.comp / 2) * u[1] + m * (cv.larg / 2) * (k > 0 ? 0.3 : 0.8) * w[1];
    assert.ok(CP.naAgua(ds, d, 0.3), `caravela fora d'água em (${ds.toFixed(1)}, ${d.toFixed(1)})`);
  }
  assert.ok(CP.naAgua(cv.ds + (cv.comp / 2 + 4.5) * u[0], cv.d + (cv.comp / 2 + 4.5) * u[1], 0), 'gurupés sobre a água');
  assert.ok(cv.ds > 0 && cv.d <= 24, 'caravela na metade de depois, a até 24 m do eixo');
  assert.ok(L.chafariz.d <= 20 && CP.naAgua(L.chafariz.ds, L.chafariz.d, 3), 'chafariz perto da beira');
  // o espelho não passa da rua que cruza depois da lagoa (o teste das faixas confere com as ruas do mapa)
  assert.ok(L.desloc + L.comp / 2 <= 50);
});

test('campinas: sem a placa (nem o cartão) de ponto turístico dos lugares que viraram surpresa', () => {
  for (const rot of DISTS) {
    const pista = pistas[rot], osm = osms[rot], placas = placasDoPercurso(osm, pista, encontrarTravessas(pista, osm.vias));
    const nomes = placas.filter((p) => p.tipo === 'ponto').map((p) => p.nome);
    for (const n of ['Caravela Anunciação', 'Chafariz', 'Planetário de Campinas', 'Concha Acústica', 'Lago do Café']) assert.ok(nomes.includes(n), `${rot}: o mapa tem ${n}`);
    const ficam = CP.semPlacaDaSurpresa(placas);
    assert.deepEqual(ficam.filter((p) => CP.PONTOS_COM_SURPRESA.includes(p.nome)), [], rot);
    assert.equal(placas.length - ficam.length, CP.PONTOS_COM_SURPRESA.length, `${rot}: só essas saem`);
    assert.ok(ficam.some((p) => p.tipo === 'ponto' && /Lagoa Isaura/.test(p.nome)) && ficam.some((p) => p.tipo === 'rua'), `${rot}: as outras ficam`);
  }
});

test('aeromodelos: sempre de 8 a 40 m de altura, e por cima da rua só bem acima da cabeça', () => {
  let porCima = 0;
  for (const a of CP.AVIOES) for (let t = 0; t < 90; t += 0.25) {
    const q = CP.aviaoEm(a, t);
    assert.ok(q.y >= 8 && q.y <= 40, `avião a ${q.y.toFixed(1)} m`);
    if (CP.AERO.dCentro + q.d < 8.5) { porCima++; assert.ok(q.y >= 9, `avião baixo em cima da rua (${q.y.toFixed(1)} m)`); }
    assert.ok(Math.abs(q.s) < 45, 'avião longe demais');
    // o rumo aponta para onde ele vai
    const q2 = CP.aviaoEm(a, t + 0.02);
    assert.ok(Math.cos(q.rumo) * (q2.s - q.s) + Math.sin(q.rumo) * (q2.d - q.d) > 0, `rumo do avião em t ${t}`);
  }
  assert.ok(porCima > 0, 'algum avião cruza por cima da rua (senão no 5K ele fica atrás do minimapa)');
});

test('pelada, ciclovia e pipas: a bola no campo, bicicletas só na ciclovia e pipas no céu', () => {
  const P = CP.PELADA, D = CP.DOMINGO;
  let ida = 0;
  for (let t = 0; t < 30; t += 0.1) {
    const b = CP.bolaEm(t);
    assert.ok(Math.abs(b.ds) < P.comp / 2 && b.d > 0 && b.d < P.larg && b.y >= 0.1 && b.y < 3, `bola em t ${t.toFixed(1)}`);
    if (b.ida) ida++;
  }
  assert.ok(ida > 100 && ida < 200, 'vai e volta');
  let antes = CP.naCiclovia(0);
  for (let u = 0.001; u <= 1.0001; u += 0.001) {
    const q = CP.naCiclovia(u);
    assert.ok(q.d >= D.d0 && q.d <= D.d1 && Math.abs(q.ds) <= D.comp / 2, `fora da ciclovia em u ${u}`);
    assert.ok(Math.hypot(q.ds - antes.ds, q.d - antes.d) < 0.5, `pulo em u ${u}`);
    antes = q;
  }
  assert.ok(Math.abs(CP.naCiclovia(0.25).rumo) < 1e-9 && Math.abs(CP.naCiclovia(0.75).rumo - Math.PI) < 1e-9);
  for (const p of CP.PIPAS) for (let t = 0; t < 60; t += 0.5) {
    const q = CP.pipaEm(p, t, 1);
    assert.ok(q.y > 12 && q.y < 30 && q.d > D.dLonge && Math.abs(q.ds) < D.comp / 2, `pipa em t ${t}`);
  }
});

test('campinas: a flag só está na prova de Campinas', () => {
  const src = fs.readFileSync(new URL('../src/main.js', import.meta.url), 'utf8');
  const blocos = src.slice(src.indexOf('const PROVAS = ['), src.indexOf('];', src.indexOf('const PROVAS = ['))).split(/\n\s*\{\s*slug:/).slice(1);
  const com = blocos.filter((b) => /campinas:\s*true/.test(b));
  assert.equal(com.length, 1);
  assert.ok(com[0].includes(SLUG));
});
