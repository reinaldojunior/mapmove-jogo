import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as THREE from 'three';
import * as OBJ from '../src/objetos.js';

const caixa = (geo) => { geo.computeBoundingBox(); return geo.boundingBox; };
const main = readFileSync(new URL('../src/main.js', import.meta.url), 'utf8');

test('cone novo cabe na caixa de colisão de sempre (0,8 × 0,8 × 0,95) e fica no chão', () => {
  const b = caixa(OBJ.GEO_CONE);
  assert.ok(Math.abs(b.min.y) < 1e-6, 'base no y = 0');
  assert.ok(b.max.y <= 0.95 + 1e-6, `altura ${b.max.y}`);
  assert.ok(b.max.x - b.min.x <= 0.8 && b.max.z - b.min.z <= 0.8, 'largura dentro de 0,8 m');
  const p = caixa(OBJ.GEO_CONE_PEQ);
  assert.ok(Math.abs(p.min.y) < 1e-6 && p.max.y < 0.8, 'cone das curvas: base no chão, 0,78 m');
});

test('colisão dos obstáculos não mudou (cone, cavalete, carro, mesa)', () => {
  assert.match(main, /tipo: 'cone', motivo: 'Tropeçou no cone', obj: null, imCone: idx, s, d, larg: 0\.8, prof: 0\.8, h: 0\.95/);
  assert.match(main, /tipo: 'barreira', motivo: 'Bateu na barreira', obj, s, d, larg: 3\.6, prof: 0\.5, h: 1\.08/);
  assert.match(main, /tipo: 'carro', motivo: 'Bateu no carro'.*larg: 3\.4, prof: 1\.7, h: alturaCarro/);
  assert.match(main, /tipo: 'mesa', mesa: true.*h: 1\.0/);
  // a sombra de contato entra depois de medir o modelo (não muda o tamanho usado na mesa e no cavalete)
  assert.ok(main.indexOf('cfg.tamanho = t2.multiplyScalar(escala);') < main.indexOf('OBJ.sombraDoProp('));
});

test('pórtico de treliça: nada na altura da cabeça entre as colunas', () => {
  const g = OBJ.porticoTrelica(null);
  const t = g.children[0].geometry, pos = t.attributes.position;
  // entre as torres (|x| < 4 m, a rua da prova) só a viga de cima, acima de 4,8 m
  for (let i = 0; i < pos.count; i++) if (Math.abs(pos.getX(i)) < 4.0) assert.ok(pos.getY(i) > 4.8, `vértice baixo em x=${pos.getX(i)}`);
  const lona = caixa(g.children[1].geometry);
  assert.ok(lona.min.y > 4.9 && lona.max.y < 6.1);
  // refletores e bandeiras (20/12): 4 malhas a mais, nenhuma na altura da cabeça entre as colunas
  assert.equal(g.children.length, 6, '6 desenhos');
  for (const m of g.children.slice(2)) {
    const p = m.geometry.attributes.position;
    for (let i = 0; i < p.count; i++) if (Math.abs(p.getX(i)) < 4.6) assert.ok(p.getY(i) > 4.8, `extra baixo em x=${p.getX(i)}`);
  }
});

test('semáforo: 2 malhas com geometria compartilhada; grade da torcida fora da rua', () => {
  const a = OBJ.semaforo(), b = OBJ.semaforo();
  assert.equal(a.children.length, 2);
  assert.equal(a.children[0].geometry, b.children[0].geometry);
  const gb = caixa(OBJ.gradeTorcida().geometry);
  assert.ok(gb.max.y < 1.3 && gb.max.x - gb.min.x <= 0.7);
});

test('cor por instância do cone é estável e não usa Math.random', () => {
  const r = Math.random; let chamou = false; Math.random = () => { chamou = true; return 0.5; };
  const c1 = OBJ.corDoCone(5), c2 = OBJ.corDoCone(5, new THREE.Color());
  Math.random = r;
  assert.ok(!chamou);
  assert.deepEqual(c1.toArray(), c2.toArray());
  assert.ok(c1.r >= 0.8 && c1.r <= 1);
});
