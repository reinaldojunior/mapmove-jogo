// Surpresas de esporte e lazer da Run for Girls (Piracicaba): capivaras, pescadora, skatista e vôlei (src/rfg/esporte.js).
// Cria cada modelo SEM navegador e confere: grupo com filhos, tamanho coerente com largura/profundidade/altura, nada atrás
// da rua (z < −0,5) nem acima de 8 m (a vara da pescadora até 6 m, sempre sobre z > 0), animar/descartar rodando em vários
// pontos da corrida, sem NaN e dentro do orçamento de triângulos e desenhos.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { criarCapivaras, criarPescadora, criarSkatista, criarVolei } from '../src/rfg/esporte.js';

const MODELOS = {
  capivaras: { criar: criarCapivaras, sons: ['capivara'], tetoY: 8, zMin: -0.5 },
  pescadora: { criar: criarPescadora, sons: ['puxao', 'splash'], tetoY: 6, zMin: 0 },
  skatista: { criar: criarSkatista, sons: ['rodinhas', 'ollie'], tetoY: 8, zMin: -0.5 },
  volei: { criar: criarVolei, sons: ['bola', 'apito'], tetoY: 8, zMin: -0.5 }
};
const DS = [-60, -10, 0, 30];

// anima do ds = −60 ao +30 (corrida a 4 m/s) e devolve a caixa que une todos os quadros e os sons pedidos
function varrer(m) {
  const sons = new Set();
  const caixa = new THREE.Box3();
  const tmp = new THREE.Box3();
  for (let k = 0; k <= 750; k++) {
    const t = k / 30, ds = -60 + 4 * t;
    m.animar(1 / 30, t, ds, (nome) => sons.add(nome));
    if (k % 5 === 0) caixa.union(tmp.setFromObject(m.grupo, true));
  }
  return { caixa, sons };
}
const contar = (grupo) => {
  let tri = 0, malhas = 0, nan = 0;
  grupo.traverse((o) => {
    if (!o.isMesh) return;
    malhas++;
    const pos = o.geometry.attributes.position;
    tri += (o.geometry.index ? o.geometry.index.count : pos.count) / 3;
    for (let i = 0; i < pos.array.length; i++) if (!Number.isFinite(pos.array[i])) nan++;
  });
  return { tri, malhas, nan };
};

for (const [nome, cfg] of Object.entries(MODELOS)) {
  test(`${nome}: estrutura, orçamento e API`, () => {
    const m = cfg.criar();
    assert.ok(m.grupo instanceof THREE.Group && m.grupo.children.length > 0, 'grupo com filhos');
    assert.equal(typeof m.animar, 'function');
    assert.equal(typeof m.descartar, 'function');
    for (const k of ['largura', 'profundidade', 'altura']) assert.ok(Number.isFinite(m[k]) && m[k] > 0, k);
    assert.ok(m.largura <= 22 && m.profundidade <= 20, 'pegada dentro da faixa reservada');
    const { tri, malhas } = contar(m.grupo);
    assert.ok(tri <= 15000, `triângulos ${tri}`);
    assert.ok(malhas <= 8, `desenhos ${malhas}`);
    m.descartar();
  });

  test(`${nome}: animar/descartar rodam em ds = ${DS.join(', ')} sem erro e sem NaN`, () => {
    const m = cfg.criar();
    let t = 0;
    for (const ds of DS) for (let i = 0; i < 40; i++) { t += 1 / 30; m.animar(1 / 30, t, ds, () => {}); }
    assert.equal(contar(m.grupo).nan, 0, 'sem NaN nas posições');
    m.descartar();
    m.descartar(); // descartar duas vezes não pode quebrar
  });

  test(`${nome}: tamanho coerente, nada atrás da rua e nada acima do teto`, () => {
    const m = cfg.criar();
    const { caixa, sons } = varrer(m);
    const tam = caixa.getSize(new THREE.Vector3());
    assert.ok(caixa.min.z >= cfg.zMin, `z mínimo ${caixa.min.z.toFixed(2)}`);
    assert.ok(caixa.max.y <= cfg.tetoY, `altura máxima ${caixa.max.y.toFixed(2)}`);
    assert.ok(caixa.min.y >= -1, `abaixo do chão ${caixa.min.y.toFixed(2)}`);
    // o declarado cobre o real (± 0,5 m) sem exagero (até 4 m a mais)
    for (const [k, real, rep] of [['largura', tam.x, m.largura], ['profundidade', caixa.max.z, m.profundidade], ['altura', caixa.max.y, m.altura]]) {
      assert.ok(rep >= real - 0.5, `${k} declarada ${rep} menor que a real ${real.toFixed(2)}`);
      assert.ok(rep <= real + 4, `${k} declarada ${rep} muito maior que a real ${real.toFixed(2)}`);
    }
    // a cena fica centrada em x = 0 (±4 m)
    assert.ok(Math.abs((caixa.min.x + caixa.max.x) / 2) <= 4, 'cena centrada em x = 0');
    for (const s of cfg.sons) assert.ok(sons.has(s), `pediu o som ${s}`);
    for (const s of sons) assert.match(s, /^[a-z]+$/, `nome de som minúsculo e sem acento: ${s}`);
    m.descartar();
  });
}

test('capivaras: o som da capivara toca uma vez só ao se aproximar (ds ≈ −30)', () => {
  const m = criarCapivaras();
  let n = 0;
  for (let k = 0; k <= 600; k++) { const t = k / 30, ds = -60 + 4 * t; m.animar(1 / 30, t, ds, (s) => { if (s === 'capivara') n++; }); }
  assert.equal(n, 1);
  m.descartar();
});

test('pescadora: vara sempre sobre o parque (z > 0) e dentro de 6 m durante o puxão', () => {
  const m = criarPescadora();
  const caixa = new THREE.Box3(), tmp = new THREE.Box3();
  for (let k = 0; k <= 600; k++) {
    const t = k / 30, ds = -30 + 4 * t;
    m.animar(1 / 30, t, ds, () => {});
    caixa.union(tmp.setFromObject(m.grupo, true));
  }
  assert.ok(caixa.min.z > 0 && caixa.max.y <= 6, `z ${caixa.min.z.toFixed(2)} y ${caixa.max.y.toFixed(2)}`);
  m.descartar();
});

test('vôlei: a bola nunca cruza z < 0 nem quando quica ao lado da pista', () => {
  const m = criarVolei();
  const caixa = new THREE.Box3(), tmp = new THREE.Box3();
  for (let k = 0; k <= 750; k++) {
    const t = k / 30, ds = -30 + 4 * t;
    m.animar(1 / 30, t, ds, () => {});
    caixa.union(tmp.setFromObject(m.grupo, true));
  }
  assert.ok(caixa.min.z >= 0, `z mínimo ${caixa.min.z.toFixed(2)}`);
  m.descartar();
});
