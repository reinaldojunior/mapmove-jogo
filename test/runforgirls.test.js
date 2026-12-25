// Run for Girls: onde ficam as surpresas do percurso (src/runforgirls.js; docs/percursos/runforgirls/CONSTRUCAO.md)
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { PistaReal } from '../src/pista.js';
import { refinarDistancias } from '../src/refino.js';
import { prepararOSM } from '../src/osm.js';
import { encontrarTravessas } from '../src/travessas.js';
import * as RG from '../src/runforgirls.js';
import { juntarBuracos } from '../src/faixas.js';

const SLUG = 'run-for-girls-2027-2027-03-07';
const dados = JSON.parse(fs.readFileSync(new URL(`../public/locais/${SLUG}.json`, import.meta.url)));
const osmBruto = JSON.parse(fs.readFileSync(new URL(`../public/osm/${SLUG}.json`, import.meta.url)));
const pistas = Object.fromEntries(refinarDistancias(dados.corrida_distancias.map((d) => ({ rotulo: d.rotulo, km: d.km, percurso: d.percurso })))
  .map((d) => [d.rotulo, new PistaReal(d.percurso, { exagero: 1.6 })]));
const osms = Object.fromEntries(Object.entries(pistas).map(([r, p]) => [r, prepararOSM(osmBruto, p.paraLocal.bind(p))]));
const lista = (rot) => RG.surpresasDaProva(pistas[rot], rot);

test('run for girls: as surpresas de cada distância, na ordem, perto da fração e longe das pontas', () => {
  const ordem = {
    '5K': ['pescadora', 'torcida', 'pamonha'],
    '10K': ['pescadora', 'torcida', 'volei', 'capivaras', 'skate', 'peixe', 'piracema', 'bandeirada', 'bandeirada', 'piracema', 'engenho', 'pamonha'],
    '15K': ['pescadora', 'torcida', 'volei', 'capivaras', 'skate', 'peixe', 'piracema', 'bandeirada', 'cavalete', 'santuario', 'cavalete', 'bandeirada', 'bandeirada', 'piracema', 'engenho', 'pamonha']
  };
  for (const rot of ['5K', '10K', '15K']) {
    const pista = pistas[rot], els = lista(rot);
    assert.deepEqual(els.map((e) => e.tipo), ordem[rot], rot);
    for (const e of els) {
      assert.ok(Math.abs(e.s - e.fracao * pista.total) < 80, `${rot} ${e.tipo} s ${e.s.toFixed(0)} longe de ${(e.fracao * pista.total).toFixed(0)}`);
      assert.ok(e.s > 300 && e.s < pista.total - 150, `${rot} ${e.tipo} perto das pontas`);
      assert.ok(e.lado === 1 || e.lado === -1, `${rot} ${e.tipo} lado ${e.lado}`);
      assert.ok(e.distReal < 12, `${rot} ${e.tipo}: o ponto escolhido fica a ${e.distReal.toFixed(1)} m do percurso`);
    }
  }
  assert.deepEqual(RG.surpresasDaProva(pistas['10K'], '42K'), []);
});

test('run for girls: nenhuma rua cruza as surpresas', () => {
  for (const rot of ['5K', '10K', '15K']) {
    const pista = pistas[rot], trav = encontrarTravessas(pista, osms[rot].vias);
    for (const f of RG.faixasDasSurpresas(lista(rot))) {
      const dentro = trav.filter((t) => t.s > f.s0 - 6 && t.s < f.s1 + 6 && t.lados.includes(f.lado));
      assert.deepEqual(dentro.map((t) => Math.round(t.s)), [], `${rot} ${f.tipo}`);
    }
  }
});

test('run for girls: nada na rua nem na calçada, e nenhuma outra passagem do percurso dentro das faixas', () => {
  for (const [tipo, m] of Object.entries(RG.OVOS)) assert.ok(m.d >= 8.5, `${tipo} começa além da calçada`);
  for (const rot of ['5K', '10K', '15K']) {
    const pista = pistas[rot];
    for (const f of RG.faixasDasSurpresas(lista(rot))) {
      assert.ok(f.d0 >= 8.5, `${rot} ${f.tipo}`);
      // amostra a faixa por dentro e confere que não cai em cima de outra passagem (a outra pista da avenida)
      for (let s = f.s0; s <= f.s1; s += 4) {
        const q = pista.em(Math.max(0, Math.min(pista.total, s))), rx = Math.cos(q.ang), rz = Math.sin(q.ang);
        for (const d of [f.d0 + 0.5, (f.d0 + f.d1) / 2, f.d1 - 0.5]) {
          const x = q.x + rx * d * f.lado, z = q.z + rz * d * f.lado;
          const outras = []; for (let u = 0; u <= pista.total; u += 5) { const p = pista.em(u); if (Math.abs(u - s) > 60 && Math.hypot(p.x - x, p.z - z) < 8) outras.push(u); }
          assert.deepEqual(outras, [], `${rot} ${f.tipo} s ${Math.round(s)} d ${d}: outra passagem do percurso dentro da faixa`);
        }
      }
    }
  }
});

test('run for girls: dentroDaFaixa, ocupado e semTorcida', () => {
  const pista = pistas['10K'], els = lista('10K'), f = RG.faixasDasSurpresas(els)[0], e = pista.em((f.s0 + f.s1) / 2);
  const ponto = (d) => [e.x + Math.cos(e.ang) * d, e.z + Math.sin(e.ang) * d];
  assert.equal(RG.dentroDaFaixa(pista, f, ...ponto(f.lado * (f.d0 + 2))), true);
  assert.equal(RG.dentroDaFaixa(pista, f, ...ponto(-f.lado * (f.d0 + 2))), false, 'do outro lado da rua');
  assert.equal(RG.dentroDaFaixa(pista, f, ...ponto(f.lado * 4)), false, 'na calçada');
  assert.equal(RG.ocupado(pista, RG.faixasDasSurpresas(els), ...ponto(f.lado * (f.d0 + 2))), true);
  assert.equal(RG.semTorcida(els, els[0].s, els[0].lado), true);
  assert.equal(RG.semTorcida(els, els[0].s, -els[0].lado), false);
});

test('run for girls: a bandeirada muda de luz a cada passagem (vermelho, amarelo, verde)', () => {
  const pas = [1000, 2500, 8000];
  assert.equal(RG.estagioDaBandeirada(pas, 900), 0);
  assert.equal(RG.estagioDaBandeirada(pas, 1020), 0, 'ainda perto da rotatória');
  assert.equal(RG.estagioDaBandeirada(pas, 1200), 1);
  assert.equal(RG.estagioDaBandeirada(pas, 2800), 2);
  assert.equal(RG.estagioDaBandeirada(pas, 9000), 3);
});

test('run for girls: aviso de todas as surpresas, placas do mapa e flag só nesta prova', () => {
  for (const tipo of Object.keys(RG.OVOS)) { const [txt, m] = RG.AVISOS[tipo]; assert.ok(txt.length > 10 && m >= 0, tipo); }
  const placas = [{ tipo: 'ponto', nome: 'Parque da Rua do Porto' }, { tipo: 'ponto', nome: 'Outra' }, { tipo: 'rua', nome: 'Parque da Rua do Porto' }];
  assert.deepEqual(RG.semPlacaDaSurpresa(placas).map((p) => p.nome + p.tipo), ['Outraponto', 'Parque da Rua do Portorua']);
  const main = fs.readFileSync(new URL('../src/main.js', import.meta.url), 'utf8');
  assert.equal((main.match(/runforgirls:\s*true/g) || []).length, 1, 'a flag runforgirls só existe numa entrada de PROVAS');
});

test('run for girls: os modelos cabem na faixa reservada de cada surpresa', async () => {
  const [RFC, RFE, RFD] = await Promise.all([import('../src/rfg/comida.js'), import('../src/rfg/esporte.js'), import('../src/rfg/cidade.js')]);
  const criar = { pescadora: RFE.criarPescadora, torcida: RFD.criarTorcidaMirim, volei: RFE.criarVolei, capivaras: RFE.criarCapivaras, skate: RFE.criarSkatista,
    peixe: RFC.criarPeixeNoTambor, piracema: RFD.criarPiracema, engenho: RFC.criarMiniEngenho, pamonha: RFC.criarPamonha,
    bandeirada: RFD.criarBandeirada, cavalete: RFD.criarCavaleteHumor, santuario: RFD.criarSantuario };
  assert.deepEqual(Object.keys(criar).sort(), Object.keys(RG.OVOS).sort());
  for (const [tipo, fn] of Object.entries(criar)) {
    const m = fn(), o = RG.OVOS[tipo];
    assert.ok(m.largura <= o.larg + 0.01 && m.profundidade <= o.prof + 0.01, `${tipo}: modelo ${m.largura}x${m.profundidade} maior que a faixa ${o.larg}x${o.prof}`);
    m.descartar();
  }
});

// três queixas do dono com foto (25/12/2026): saía na grama na meia-volta, o asfalto trocava no meio da rua e as ruas ao fundo tinham borda preta
test('run for girls: curva automática na meia-volta e na esquina, um asfalto só e beira da rua sem parede preta', () => {
  const ler = (f) => fs.readFileSync(new URL(`../src/${f}`, import.meta.url), 'utf8'), main = ler('main.js'), urb = ler('construcoesUrbanas.js');
  const ini = main.indexOf(`slug: '${SLUG}'`), ficha = main.slice(ini, main.indexOf('runforgirls: true', ini));
  for (const f of ['retornoGuiado', 'curvasSeguras', 'encostasSuaves']) assert.match(ficha, new RegExp(`${f}: true`), f);
  assert.equal((main.match(/curvasSeguras:\s*true/g) || []).length, 2, 'curvasSeguras só nesta prova e na Maratona de Piracicaba: as outras não mudam');
  assert.match(main, /curvasSeguras: !!PROVAS\.find/, 'a opção tem de chegar ao objeto prova');
  assert.match(main, /const limiteAuto = \(\) => \(prova\?\.curvasSeguras \? AUTO_SEGURA : RETORNO_AUTO\)/);
  assert.match(main, /duplasDesenhadas = prova\?\.maosSeparadas \? \[\] : duplas/); // `duplas` continua para a torcida não ficar na outra pista
  assert.match(ficha, /maosSeparadas: true/); assert.match(main, /if \(prova\?\.maosSeparadas\) return out\.setRGB\(1, 1, 1\)/); // uma mão sobe e a outra desce: a cor da inclinação parecia asfalto trocado
  assert.match(ficha, /cruzamentosLimpos: true/); // fila de cones atravessada na pista: 10K km 2,43 e 15K km 6,43
  assert.match(main, /beiraClara: !!cfg\?\.maosSeparadas/);
  // sem a chave própria o three reaproveita o programa do asfalto e a beira continua preta
  assert.match(urb, /if \(beiraClara\) matGrama\.customProgramCacheKey/);
});

test('run for girls: a ida e a volta pela mesma rua correm em mãos separadas, com a mesma distância do GPS', () => {
  const dif = (a, b) => Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b)));
  const original = JSON.parse(fs.readFileSync(new URL(`../dados/percursos/${SLUG}.json`, import.meta.url)));
  const antes = Object.fromEntries(refinarDistancias(original.distancias.map((d) => ({ rotulo: d.rotulo, km: d.kmOficial, percurso: d.percurso }))).map((d) => [d.rotulo, new PistaReal(d.percurso, { exagero: 1.6 })]));
  for (const [rot, ponta] of [['5K', 2510], ['10K', 5194], ['15K', 5576]]) {
    const p = pistas[rot], Q = []; assert.ok(Math.abs(p.total - antes[rot].total) < 5, `${rot}: ${p.total.toFixed(0)} m, o GPS tem ${antes[rot].total.toFixed(0)} m`);
    for (let s = 0; s <= p.total; s += 5) { const q = p.em(s); Q.push([q.x, q.z, q.ang, s]); }
    let perto = Infinity, lado = 0; // duas pistas de 8 m: os eixos das mãos nunca a menos de 8 m um do outro
    for (const a of Q) for (const b of Q) if (b[3] - a[3] > 40 && Math.cos(a[2] - b[2]) < -0.7) { const d = Math.hypot(a[0] - b[0], a[1] - b[1]); perto = Math.min(perto, d); if (d < 14) lado += (b[0] - a[0]) * Math.cos(a[2]) + (b[1] - a[1]) * Math.sin(a[2]) < 0 ? 1 : -1; }
    assert.ok(perto >= 8, `${rot}: as mãos chegam a ${perto.toFixed(1)} m`); assert.ok(lado > 200, `${rot}: a volta fica à esquerda de quem vai`);
    // a meia-volta é um arco (raio de ~5 m) que vira para a esquerda, para a outra mão
    let maior = 0; for (let s = ponta - 20; s <= ponta + 20; s++) maior = Math.max(maior, dif(p.em(s - 10).ang, p.em(s + 10).ang)); assert.ok(maior > 2.6, `${rot}: giro ${maior.toFixed(2)} rad em ${ponta} m`);
    // o Mundo Real guarda o mesmo percurso (sem isso o chão não abre)
    const mundo = JSON.parse(fs.readFileSync(new URL(`../public/mundo/${SLUG}/dados.json`, import.meta.url))); assert.equal(mundo.percursos[rot].length, dados.corrida_distancias.find((d) => d.rotulo === rot).percurso.length, rot);
  }
});

test('run for girls: o vão fino entre a ida e a volta é remendado inteiro, sem ligar buracos longe um do outro', () => {
  const j = juntarBuracos([{ s: 10, d0: -3.5, d1: -3 }, { s: 14, d0: -3.3, d1: -2.8 }, { s: 14.5, d0: -3.3, d1: -2.8 }, { s: 40, d0: -3, d1: -2.5 }, { s: 42, d0: 2, d1: 2.5 }], 0.5, 12);
  assert.equal(j.length, 5 + 7); // só entre 10 e 14: 14→14,5 já é vizinho, 14,5→40 é longe, 40→42 é do outro lado
  assert.ok(j.every((b, i) => !i || b.s >= j[i - 1].s) && j.filter((b) => b.s > 10 && b.s < 14).every((b) => b.d0 >= -3.5 && b.d1 <= -2.8));
});
