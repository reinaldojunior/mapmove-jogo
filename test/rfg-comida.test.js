// Run for Girls: as três surpresas de comida (peixe no tambor, pamonha, mini-engenho de cana) de src/rfg/comida.js.
// Cria cada modelo sem navegador (as texturas de canvas só existem com `document`) e confere o que o briefing pede:
// grupo com filhos, pegada coerente, nada atrás de z = −0,5 nem acima de 8 m, animar/descartar rodando sem erro e o
// orçamento de triângulos e de desenhos para celular.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { criarPeixeNoTambor, criarPamonha, criarMiniEngenho } from '../src/rfg/comida.js';

const MODELOS = [
  ['peixe no tambor', criarPeixeNoTambor, ['brasa']],
  ['pamonha', criarPamonha, ['pregao']],
  ['mini-engenho', criarMiniEngenho, ['manivela']]
];
const DS = [-60, -10, 0, 30];

function triangulos(grupo) {
  let n = 0;
  grupo.traverse((o) => {
    if (!o.isMesh) return;
    const g = o.geometry;
    n += ((g.index ? g.index.count : g.attributes.position.count) / 3) * (o.isInstancedMesh ? o.count : 1);
  });
  return n;
}
function desenhos(grupo) { let n = 0; grupo.traverse((o) => { if (o.isMesh) n++; }); return n; }
function caixa(grupo) { grupo.updateMatrixWorld(true); return new THREE.Box3().setFromObject(grupo); }

for (const [nome, criar, sons] of MODELOS) {
  test(`${nome}: grupo com filhos e pegada coerente`, () => {
    const m = criar();
    assert.ok(m.grupo instanceof THREE.Group);
    assert.ok(m.grupo.children.length > 0);
    for (const k of ['largura', 'profundidade', 'altura']) assert.ok(Number.isFinite(m[k]) && m[k] > 0, k);
    assert.ok(m.largura <= 22 && m.profundidade <= 20, 'cabe na faixa reservada');
    const b = caixa(m.grupo), tam = b.getSize(new THREE.Vector3());
    assert.ok(tam.x <= m.largura + 0.05, `largura real ${tam.x.toFixed(2)} > ${m.largura}`);
    assert.ok(tam.x >= m.largura * 0.5, 'largura declarada não pode ser muito maior que a real');
    assert.ok(b.max.z <= m.profundidade + 0.05, `profundidade real ${b.max.z.toFixed(2)} > ${m.profundidade}`);
    assert.ok(b.max.y <= m.altura + 0.05 && b.max.y >= m.altura * 0.6, `altura real ${b.max.y.toFixed(2)} x ${m.altura}`);
    assert.ok(b.min.y >= -0.1, 'nada abaixo do chão');
    m.descartar();
  });

  test(`${nome}: nenhuma peça com z < −0,5 nem acima de 8 m, parado e animando`, () => {
    const m = criar();
    const confere = (rotulo) => {
      const b = caixa(m.grupo);
      assert.ok(b.min.z >= -0.5, `${rotulo}: z mínimo ${b.min.z.toFixed(2)}`);
      assert.ok(b.max.y <= 8, `${rotulo}: altura ${b.max.y.toFixed(2)}`);
      assert.ok(Math.abs(b.min.x) <= m.largura / 2 + 0.05 && Math.abs(b.max.x) <= m.largura / 2 + 0.05, `${rotulo}: x fora da largura`);
    };
    confere('parado');
    let t = 0;
    for (const ds of DS) for (let i = 0; i < 90; i++) { t += 1 / 30; m.animar(1 / 30, t, ds, () => {}); if (i % 30 === 29) confere(`ds=${ds} t=${t.toFixed(1)}`); }
    m.descartar();
  });

  test(`${nome}: animar e descartar são funções e rodam sem erro em ds = −60, −10, 0 e +30`, () => {
    const m = criar();
    assert.equal(typeof m.animar, 'function');
    assert.equal(typeof m.descartar, 'function');
    const pedidos = [];
    let t = 0;
    for (const ds of DS) { t += 0.5; assert.doesNotThrow(() => m.animar(1 / 30, t, ds, (n) => pedidos.push(n))); }
    assert.doesNotThrow(() => m.animar(0, 0, 0, undefined), 'sem `tocar` também funciona');
    for (const p of pedidos) assert.ok(/^[a-z]+$/.test(p), `nome de som "${p}" em minúsculas e sem acento`);
    assert.doesNotThrow(() => m.descartar());
    assert.doesNotThrow(() => m.descartar(), 'descartar duas vezes é inofensivo');
  });

  test(`${nome}: pede só os sons documentados`, () => {
    const m = criar();
    const pedidos = new Set();
    let t = 0;
    for (const ds of [-70, -60, -50, -40, -35, -30, -20, -10, 0, 10, 20, 30, 40]) for (let i = 0; i < 60; i++) { t += 1 / 30; m.animar(1 / 30, t, ds, (n) => pedidos.add(n)); }
    assert.deepEqual([...pedidos].sort(), [...sons].sort());
    m.descartar();
  });

  test(`${nome}: orçamento de celular (≤ 15000 triângulos, ≤ 8 desenhos)`, () => {
    const m = criar();
    m.animar(1 / 30, 1, -10, () => {});
    const tri = triangulos(m.grupo), dr = desenhos(m.grupo);
    assert.ok(tri <= 15000, `${tri} triângulos`);
    assert.ok(dr <= 8, `${dr} desenhos`);
    m.descartar();
  });
}

test('peixe no tambor: o peixe dá um pulinho em ds ≈ −8 e volta ao lugar; a brasa só toca perto', () => {
  const m = criarPeixeNoTambor();
  const peixe = m.grupo.children.find((o) => o.isGroup);
  assert.ok(peixe, 'grupo do peixe');
  const y0 = peixe.position.y;
  let t = 0, maximo = y0;
  for (let i = 0; i < 20; i++) { t += 1 / 30; m.animar(1 / 30, t, -30, () => {}); }
  assert.ok(Math.abs(peixe.position.y - y0) < 1e-6, 'longe: parado');
  for (let i = 0; i < 60; i++) { t += 1 / 30; m.animar(1 / 30, t, -8, () => {}); maximo = Math.max(maximo, peixe.position.y); }
  assert.ok(maximo > y0 + 0.5, `pulo de ${(maximo - y0).toFixed(2)} m`);
  assert.ok(Math.abs(peixe.position.y - y0) < 1e-6, 'voltou ao lugar');
  const sons = [];
  const m2 = criarPeixeNoTambor();
  for (let i = 0; i < 120; i++) m2.animar(1 / 30, i / 30, -100, (n) => sons.push(n));
  assert.equal(sons.length, 0, 'sem som a 100 m');
  m.descartar(); m2.descartar();
});

test('pamonha: o pregão toca uma vez só; a pamonheira acena entre ds −20 e 0 e relaxa depois', () => {
  const m = criarPamonha();
  const braco = m.grupo.children.find((o) => o.isMesh && o.geometry.attributes.position.count < 2000 && o.position.y > 1.3);
  assert.ok(braco, 'braço animado');
  let t = 0, pregoes = 0;
  const tocar = (n) => { if (n === 'pregao') pregoes++; };
  const direcaoY = () => new THREE.Vector3(0, -1, 0).applyQuaternion(braco.quaternion).y;
  for (let ds = -60; ds <= 30; ds += 1) for (let i = 0; i < 6; i++) { t += 1 / 30; m.animar(1 / 30, t, ds, tocar); }
  assert.equal(pregoes, 1, 'um pregão por passagem');
  for (let i = 0; i < 20; i++) { t += 1 / 30; m.animar(1 / 30, t, -10, tocar); }
  assert.ok(direcaoY() > 0.5, 'braço erguido');
  for (let i = 0; i < 20; i++) { t += 1 / 30; m.animar(1 / 30, t, 30, tocar); }
  assert.ok(direcaoY() < 0, 'braço abaixado depois de passar');
  for (let i = 0; i < 5; i++) m.animar(1 / 30, t, -80, tocar);
  for (let i = 0; i < 5; i++) m.animar(1 / 30, t, -30, tocar);
  assert.equal(pregoes, 2, 'o pregão volta na passagem seguinte');
  m.descartar();
});

test('mini-engenho: a manivela gira sem parar e o caldo cai', () => {
  const m = criarMiniEngenho();
  const rotor = m.grupo.children.find((o) => o.isMesh && Math.abs(o.position.y - 1.1) < 1e-6);
  assert.ok(rotor, 'rotor');
  m.animar(1 / 30, 1, 0, () => {});
  const a = rotor.rotation.z;
  m.animar(1 / 30, 1.2, 0, () => {});
  assert.notEqual(rotor.rotation.z, a);
  const gotas = m.grupo.children.find((o) => o.isInstancedMesh);
  assert.ok(gotas && gotas.count >= 3, 'gotas');
  m.descartar();
});

test('mini-engenho: só a chaminé de enfeite (uns 5 m) passa dos 3 m', () => {
  const m = criarMiniEngenho();
  m.grupo.updateMatrixWorld(true);
  const b = caixa(m.grupo);
  assert.ok(b.max.y <= 5.3, 'só a chaminé passa de 3 m');
  assert.ok(b.max.y >= 4.6, 'chaminé de uns 5 m');
  m.descartar();
});

test('mini-engenho: as bandeirolas ficam num varal baixo (≤ 2,6 m) e dentro da pegada do engenho', () => {
  const m = criarMiniEngenho();
  const band = m.grupo.children.find((o) => o.name === 'bandeirolas');
  assert.ok(band, 'malha das bandeirolas');
  const b = caixa(band);
  assert.ok(b.max.y <= 2.6, `bandeirolas até ${b.max.y.toFixed(2)} m`);
  assert.ok(b.min.z >= 1 && b.max.z <= m.profundidade, 'só entre os postes do próprio engenho, longe da rua');
  m.descartar();
});
