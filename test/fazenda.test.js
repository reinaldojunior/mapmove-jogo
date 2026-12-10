// Corrida Rústica (prova na terra): posições dos elementos da fazenda no percurso do jogo e contas puras
// (critérios 1–3, 8, 9, 11–13 de docs/percursos/rustica/DESIGN.md)
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { PistaReal, difAngulo } from '../src/pista.js';
import { refinarDistancias } from '../src/refino.js';
import { posicaoEstendida } from '../src/faixas.js';
import * as R from '../src/regras.js';
import * as F from '../src/fazenda.js';

const dados = JSON.parse(fs.readFileSync(new URL('../dados/percursos/10-corrida-rustica-de-indaiatuba-2027-01-10.json', import.meta.url)));
const osm = JSON.parse(fs.readFileSync(new URL('../public/osm/10-corrida-rustica-de-indaiatuba-2027-01-10.json', import.meta.url)));
// como o jogo monta: refino entre as distâncias e PistaReal com o relevo padrão
const pistas = Object.fromEntries(refinarDistancias(dados.distancias).map((d) => [d.rotulo, new PistaReal(d.percurso, { exagero: 1.6 })]));
const postosPadrao = (pista) => { const l = []; for (let s = R.POSTO_PADRAO_M, i = 0; s < pista.total - 300; s += R.POSTO_PADRAO_M, i++) l.push({ s, lado: i % 2 ? -1 : 1 }); return l; };
// mesma conta de curvaEm/pertoDeCurva do jogo (src/main.js)
function pertoDeCurva(pista, sx) {
  const emEst = (s) => posicaoEstendida(pista, s);
  const curva = (s0) => {
    const atras = emEst(s0 - R.CURVA.atras).ang, aqui = emEst(s0).ang;
    let c = 0;
    for (const m of R.CURVA.olhar) { const a = emEst(s0 + m).ang; c = Math.max(c, Math.abs(difAngulo(a, atras)), Math.abs(difAngulo(a, aqui))); }
    return c;
  };
  for (let d = -40; d <= 40; d += 8) if (curva(Math.round((sx + d) / 4) * 4) > 0.6) return true;
  return false;
}
const contar = (lista) => lista.reduce((o, e) => ({ ...o, [e.tipo]: (o[e.tipo] || 0) + 1 }), {});

test('elementos da fazenda: contagens das tabelas e cada um perto da fração da distância', () => {
  for (const [rot, esperado] of [['6K', { cavaleiros: 5, queroquero: 3, lama: 5, galinhas: 2, trator: 3, vaca: 2 }],
    ['10K', { cavaleiros: 5, queroquero: 3, lama: 6, galinhas: 3, trator: 5, vaca: 3, ponte: 1 }]]) {
    const pista = pistas[rot], els = F.elementosDaFazenda(pista, F.FAZENDA_RUSTICA, rot);
    assert.deepEqual(contar(els), esperado, rot);
    for (const e of els) assert.ok(Math.abs(e.s - e.fracao * pista.total) < 55, `${rot} ${e.tipo} s ${e.s.toFixed(0)} longe de ${(e.fracao * pista.total).toFixed(0)}`);
    // a ordem por s é a da tabela (cada coordenada caiu na passagem certa da ida e volta)
    assert.deepEqual(els.map((e) => e.fracao), [...F.FAZENDA_RUSTICA[rot]].map((x) => x[3]).sort((a, b) => a - b), rot);
  }
});

test('elementos da fazenda: fora das curvas, das pontas da prova e com espaço entre eles', () => {
  for (const rot of ['6K', '10K']) {
    const pista = pistas[rot], els = F.elementosDaFazenda(pista, F.FAZENDA_RUSTICA, rot);
    let ant = null;
    for (const e of els) {
      assert.ok(e.s >= 150 && e.s <= pista.total - 150, `${rot} ${e.tipo} ${e.s}`);
      assert.equal(pertoDeCurva(pista, e.s), false, `${rot} ${e.tipo} em curva (${e.s.toFixed(0)})`);
      if (!F.DE_JOGO.has(e.tipo)) continue;
      if (ant) assert.ok(e.s - ant.s >= 120, `${rot} ${ant.tipo} ${ant.s.toFixed(0)} → ${e.tipo} ${e.s.toFixed(0)}`);
      ant = e;
    }
  }
});

test('posto de água a menos de 40 m: o elemento é pulado (10K: trator do J8 colado no posto do km 4)', () => {
  const pista = pistas['10K'], els = F.elementosDaFazenda(pista, F.FAZENDA_RUSTICA, '10K', { postos: postosPadrao(pista) });
  const pulados = els.filter((e) => e.pulado);
  assert.deepEqual(pulados.map((e) => e.tipo), ['trator']);
  assert.ok(Math.abs(pulados[0].s - 4000) < 40);
  assert.deepEqual(F.elementosDaFazenda(pistas['6K'], F.FAZENDA_RUSTICA, '6K', { postos: postosPadrao(pistas['6K']) }).filter((e) => e.pulado), []);
});

test('obstáculos sorteados longe dos elementos fixos e da ponte', () => {
  const lista = [{ tipo: 'lama', s: 1000 }, { tipo: 'cavaleiros', s: 2000 }, { tipo: 'ponte', s: 3000 }, { tipo: 'trator', s: 4000, pulado: 'posto' }];
  assert.equal(F.livreDeFixos(lista, 1059), false);
  assert.equal(F.livreDeFixos(lista, 1061), true);
  assert.equal(F.livreDeFixos(lista, 2000), true, 'cavaleiros ficam fora da pista: não contam');
  assert.equal(F.livreDeFixos(lista, 3040), false, 'ponte: 40 m além do tabuleiro');
  assert.equal(F.livreDeFixos(lista, 3070), true);
  assert.equal(F.livreDeFixos(lista, 4000), true, 'pulado não conta');
});

test('superfície: rodovia de asfalto só no fim do 6K; madeira na ponte; capim fora da estrada', () => {
  const vias = osm.via.map((v) => ({ tipo: v.t, pontos: v.p }));
  const a6 = F.trechosDeAsfalto(pistas['6K'], vias);
  assert.equal(a6.length, 1);
  assert.ok(a6[0][0] / pistas['6K'].total > 0.9 && a6[0][1] / pistas['6K'].total > 0.98, JSON.stringify(a6));
  // no 10K a volta final segue a estrada da ida (o jogo junta as duas passagens): não pisa na rodovia
  assert.deepEqual(F.trechosDeAsfalto(pistas['10K'], vias), []);
  const sup = { ponte: [[4579, 4591]], asfalto: a6 };
  assert.equal(F.superficieEm(4585, 0, sup), 'madeira');
  assert.equal(F.superficieEm(4585, 5, sup), 'capim');
  assert.equal(F.superficieEm(a6[0][0] + 10, 1, sup), 'asfalto');
  assert.equal(F.superficieEm(3000, -3.9, sup), 'terra');
});

test('pelotão abre espaço para o obstáculo e usa o lado com espaço', () => {
  const pel = [{ s: 90, d: 1.0, alvoD: 1.0 }, { s: 90, d: -0.5, alvoD: -0.5 }, { s: 50, d: 0, alvoD: 0 }, { s: 101, d: 0, alvoD: 0 }, { s: 95, d: 3.2, alvoD: 3.2 }];
  F.desviarPelotao(pel, { s: 100, d: 0 }, { antes: 35, meia: 1.55 }, 0.016);
  assert.ok(Math.abs(pel[0].alvoD - 2.45) < 1e-9, 'vai para a direita');
  assert.ok(Math.abs(pel[1].alvoD + 2.45) < 1e-9, 'vai para a esquerda');
  assert.equal(pel[2].alvoD, 0, 'longe ainda: não muda');
  assert.equal(pel[3].alvoD, 0, 'já passou: não muda');
  assert.equal(pel[4].alvoD, 3.2, 'já está fora do caminho');
  // sem espaço do lado escolhido (obstáculo encostado na direita): vai para o outro
  const p2 = [{ s: 90, d: 2.6, alvoD: 2.6 }];
  F.desviarPelotao(p2, { s: 100, d: 2.4 }, { antes: 35, meia: 1.7 }, 0.016);
  assert.ok(p2[0].alvoD < 0, `alvoD ${p2[0].alvoD}`);
});

test('trator: arranca 4,5 s antes e está em d = lado × 1,2 quando o corredor chega, em qualquer pace', () => {
  assert.ok(Math.abs(F.TRATOR.arranca - 4.5) < 0.01);
  for (const lado of [-1, 1]) {
    assert.equal(F.dTrator(lado, 0), lado * 12);
    assert.ok(Math.abs(F.dTrator(lado, F.TRATOR.arranca) - lado * 1.2) < 1e-9);
    assert.equal(F.dTrator(lado, 60), -lado * 14, 'para na porteira');
  }
  // pace de 3:00 a 9:00/km (velocidade de mundo = 6 × a real): o gatilho por tempo dá a mesma posição na chegada
  for (const pace of [180, 240, 360, 540]) {
    const v = R.mps(pace) * R.ESCALA_TEMPO, sT = 1000;
    let sC = 0, tAnda = null;
    for (let t = 0; t < 200 && sC < sT; t += 1 / 60) {
      if (tAnda == null && F.tempoAte(sT, sC, v) <= F.TRATOR.arranca) tAnda = 0;
      if (tAnda != null) tAnda += 1 / 60;
      sC += v / 60;
    }
    assert.ok(Math.abs(F.dTrator(-1, tAnda) + 1.2) < 0.4, `pace ${pace}: d ${F.dTrator(-1, tAnda)}`);
  }
});

test('galinhas: fila de ~6 m na chegada deixa o outro lado livre', () => {
  const ds = [0, 1, 2, 3, 4, 5, 6, 7].map((k) => F.dGalinha(-1, k, F.GALINHAS.sai));
  assert.ok(Math.max(...ds) < 1.0 && Math.min(...ds) > -4.6, ds.join(' '));
  assert.ok(Math.max(...ds) + F.GALINHAS.larg / 2 + 0.35 < 2.4, 'corredor em d = 2,4 passa');
  assert.equal(F.dGalinha(-1, 0, 30), 9, 'param do outro lado');
  assert.equal(F.dGalinha(1, 3, 0), 7.5, 'esperando no capim');
});

test('lama: perde 40% correndo, 8% freando, nada no ar; quero-quero persegue 1,8 s ou até 40 m', () => {
  assert.equal(F.efeitoLama(), 0.6);
  assert.equal(F.efeitoLama({ freando: true }), 0.92);
  assert.equal(F.efeitoLama({ noAr: true }), 1);
  assert.equal(F.quero(1.7, 520, 500), true);
  assert.equal(F.quero(1.81, 520, 500), false);
  assert.equal(F.quero(1.0, 541, 500), false);
});

test('batedor passa ao lado da vaca e da poça, sem andar colado nelas', () => {
  const B = F.BATEDOR;
  assert.equal(F.dDoBatedor([], 100), B.base);
  assert.equal(F.dDoBatedor([{ s: 300, d: -1, meia: 1.3 }], 100), B.base); // longe: fica no lugar
  for (const lado of [-1, 1]) {
    const vaca = { s: 110, d: lado * 1.0, meia: 1.3 }, poca = { s: 110, d: lado * 0.9, meia: 1.55 };
    for (const o of [vaca, poca]) {
      const d = F.dDoBatedor([o], 100);
      assert.ok(Math.abs(d - o.d) - o.meia > B.margem, `lado ${lado}: d ${d}`);
      assert.ok(Math.abs(d) <= 3.1, `dentro da estrada: ${d}`);
    }
  }
  // vaca de um lado e bezerro do outro: passa no meio (o mais longe dos dois)
  const d = F.dDoBatedor([{ s: 110, d: -1, meia: 1.3 }, { s: 111, d: 2.4, meia: 0.25 }], 100);
  assert.ok(d > 0.3 && d < 2.15, `${d}`);
});
