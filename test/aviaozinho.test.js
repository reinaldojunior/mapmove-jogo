import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as THREE from 'three';
import { PistaReal } from '../src/pista.js';
import { repetirVolta } from '../src/refino.js';
import { juntar } from '../src/americanaModelos.js';
import { AVIAO, DURACAO, RECADO, adianteNaTela, posicaoNoVoo, pecasDoAviao, criarAviaozinho } from '../src/aviaozinho.js';

const SL = 'circuito-de-corridas-pague-menos-4-etapa-ribeirao-preto-2027-2027-06-13';
const pista = new PistaReal(JSON.parse(fs.readFileSync(`dados/percursos/${SL}.json`)).distancias[0].percurso, { exagero: 0 });
const montar = (pace = 300, { pista: daProva = pista, volta = 0 } = {}) => {
  const e = { modo: 'jogando', s: 0, x: 0, z: 0, d: 0, v: 1000 / pace }, recados = [], sons = [];
  const av = criarAviaozinho({ scene: new THREE.Scene(), estado: () => e, som: () => ({ aeromodelo: (v) => sons.push(v) }), em: (s) => daProva.em(s), localizar: (a, b) => daProva.localizar(a, b), aviso: (t) => recados.push([t, e.s]), velocidade: () => e.v * 6, volta: () => volta });
  av.montar();
  const andar = (seg, dt = 1 / 30, cada) => { for (let k = 0; k < seg / dt; k++) { e.s += e.v * 6 * dt; const q = daProva.em(e.s); e.x = q.x; e.z = q.z; av.atualizar(dt); cada?.(q); } };
  const ir = (s) => { const q = pista.em(s); Object.assign(e, { s, x: q.x, z: q.z }); };
  return { e, av, recados, sons, andar, ir };
};

test('começa na volta pela Maurílio Biagi e nunca passa a menos de 12 m do chão', () => {
  const { av } = montar(); assert.ok(Math.abs(av.info().s0 - 2540) < 40, `s0 ${av.info().s0}`);
  for (const ad of AVIAO.adiante) for (let t = 0; t <= DURACAO; t += 0.05) { const v = posicaoNoVoo(t, ad); assert.ok(v.h >= 12 - 1e-9, `t ${t}: ${v.h}`); if (t < AVIAO.chega + AVIAO.junto) assert.ok(v.lado < -5, `t ${t}: lado ${v.lado}`); else assert.ok(v.lado <= 0); assert.ok(Math.abs(v.rola) < 0.45); }
});

test('enquanto voa junto fica no céu livre: abaixo do painel, acima do horizonte e dentro da largura da tela, em qualquer ritmo', () => {
  for (const [w, h, painel] of [[412, 839, 162], [390, 844, 162], [360, 640, 147], [360, 800, 160]]) for (const pace of [180, 300, 420]) {
    const { e, av, andar, ir } = montar(pace); ir(av.info().s0 + 1); const ad = adianteNaTela(h, painel); assert.ok(ad >= AVIAO.adiante[0] && ad <= AVIAO.adiante[1]);
    let fora = 0, n = 0, cam = e.ang ?? pista.em(e.s).ang;
    andar(AVIAO.chega + AVIAO.junto, 1 / 30, (q) => {
      const { t, pos } = av.info(); cam += Math.atan2(Math.sin(q.ang - cam), Math.cos(q.ang - cam)) * 4 / 30; if (t < AVIAO.chega) return;
      const dx = pos[0] - q.x, dz = pos[2] - q.z, f = dx * Math.sin(cam) - dz * Math.cos(cam) + 7.6, l = dx * Math.cos(cam) + dz * Math.sin(cam);
      n++; if (Math.abs(l) / f > Math.tan(Math.PI / 6) * w / h) fora++;
      const el = Math.atan((pos[1] - q.y - 4.3) / f); assert.ok(el > 0.03 && el < 0.2, `altura na tela ${el}`);
    });
    assert.ok(n > 170 && fora / n < 0.05, `${w}x${h} a ${pace}: ${fora} de ${n} quadros fora da largura`);
  }
});

test('uma passagem por corrida, com um recado só, já com o avião indo embora e antes dos 3 km', () => {
  const { e, av, recados, sons, andar, ir } = montar(180); ir(2300); andar(24);
  assert.equal(recados.length, 1); assert.equal(recados[0][0], RECADO); assert.ok(recados[0][1] < 2900, `recado no metro ${recados[0][1]}`);
  assert.equal(av.info().pos, null); assert.equal(sons.at(-1), 0);
  ir(2540); andar(3); assert.equal(av.info().pos, null, 'não passa de novo na mesma corrida');
  ir(0); andar(1); ir(2540); andar(1); assert.ok(av.info().pos, 'corrida nova: passa outra vez');
  e.modo = 'inicio'; av.atualizar(0.03); assert.equal(av.info().pos, null, 'some ao sair da corrida');
});

test('pausa congela, parar não pendura o avião no ar e voltar ao começo não o faz voar de ré', () => {
  const { e, av, andar, ir } = montar(); ir(2540); andar(4); const a = av.info();
  e.modo = 'pausa'; av.atualizar(0.05); assert.deepEqual(av.info(), a); e.modo = 'jogando';
  e.v = 0; const p0 = av.info().pos; andar(1); assert.ok(Math.hypot(av.info().pos[0] - p0[0], av.info().pos[2] - p0[2]) > 5);
  let ant = av.info().pos, maior = 0; e.s -= 60; andar(2, 1 / 30, () => { const p = av.info().pos; maior = Math.max(maior, Math.hypot(p[0] - ant[0], p[2] - ant[2])); ant = p; }); assert.ok(maior < 2, `tranco de ${maior} m`);
});

test('voa sem trancos nas quinas do traçado e só lê o estado da corrida', () => {
  const { e, av, andar, ir } = montar(180); ir(av.info().s0 + 1); let ant = null, passo = 0, pior = 0; const chaves = JSON.stringify(Object.keys(e));
  andar(DURACAO - 0.1, 1 / 30, () => { const p = av.info().pos; if (ant) { const d = Math.hypot(p[0] - ant[0], p[1] - ant[1], p[2] - ant[2]); if (passo) pior = Math.max(pior, Math.abs(d - passo)); passo = d; } ant = p; });
  assert.ok(pior < 0.6, `variação de ${pior} m entre quadros`); assert.equal(JSON.stringify(Object.keys(e)), chaves);
});

test('modelo leve: até 6 mil triângulos em 3 desenhos', () => {
  const { armacao, pano } = pecasDoAviao(), tri = [armacao, pano].reduce((n, p) => n + juntar(p).attributes.position.count / 3, 0); assert.ok(tri < 6000, `${tri}`);
  const { av } = montar(); let malhas = 0; av.obj.traverse((o) => { if (o.isMesh) malhas++; }); assert.equal(malhas, 3);
});

test('10K em duas voltas: passa uma vez em cada volta, no mesmo lugar', () => {
  const uma = JSON.parse(fs.readFileSync(`dados/percursos/${SL}.json`)).distancias[0].percurso, duas = new PistaReal(repetirVolta(uma, 2), { exagero: 0 });
  const p = duas.passagensPerto(uma[0][0], uma[0][1], 20), V = p[1].s - p[0].s, { recados, andar, av, e } = montar(300, { pista: duas, volta: V });
  assert.ok(Math.abs(duas.total - 2 * V) < 20, `volta de ${V} m em ${duas.total} m`);
  andar(600); assert.ok(e.s > duas.total); assert.equal(recados.length, 2); assert.ok(Math.abs(recados[1][1] - recados[0][1] - V) < 40, JSON.stringify(recados)); assert.equal(av.info().pos, null);
});
