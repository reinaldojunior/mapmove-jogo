import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as THREE from 'three';
import { SEGREDOS, CANO, JATO, CURUPIRA, BATIDA, adianteNaBeira, pontoDoJato, recadoDoRelogio, geometriaCano, geometriaJato, geometriaRelogio, geometriaPegada, mirar, virarPes, capivaraDeitada, criarSegredosRibeirao } from '../src/segredosRibeirao.js';

// pista reta para o norte (z negativo), com cada segredo num metro conhecido
const METROS = { '-21.19837': 600, '-21.19101': 1450, '-21.20283': 3450, '-21.20479': 4800 };
function bonecoFalso() { // esqueleto mínimo: basta ter os ossos que o jogo mexe
  const cena = new THREE.Group(), o = {}; const osso = (n, pai, x, y, z) => { const b = new THREE.Bone(); b.name = n; b.position.set(x, y, z); (pai || cena).add(b); o[n] = b; return b; };
  const q = osso('Hips', null, 0, 1, 0); for (const [L, s] of [['Left', 1], ['Right', -1]]) { osso(`${L}Hand`, osso(`${L}ForeArm`, osso(`${L}Arm`, q, 0.2 * s, 0.5, 0), 0.3 * s, 0, 0), 0.3 * s, 0, 0); osso(`${L}Foot`, osso(`${L}Leg`, osso(`${L}UpLeg`, q, 0.1 * s, 0, 0), 0, -0.45, 0), 0, -0.45, 0); }
  cena.add(new THREE.Mesh(new THREE.BoxGeometry(0.6, 2, 0.4).translate(0, 1, 0), new THREE.MeshBasicMaterial())); return { scene: cena, animations: [new THREE.AnimationClip('Run_02', 1, [new THREE.VectorKeyframeTrack('Hips.position', [0, 1], [0, 1, 0, 0, 1, 0])])] };
}
function jogo({ falha = false, volta = 0 } = {}) {
  const estado = { modo: 'jogando', s: 0, d: 0, v: 1000 / 240, clima: { id: 'sol', temp: 24 } }, avisos = [];
  const g = criarSegredosRibeirao({ scene: new THREE.Scene(), estado: () => estado, som: () => null, em: (s) => ({ x: 0, z: -s, ang: 0 }), localizar: (la) => ({ s: METROS[String(la)] }), volta: () => volta, chao: () => 0, aviso: (t) => avisos.push([Math.round(estado.s), t]), velocidade: () => estado.v * 6, carregar: () => (falha ? Promise.reject(new Error('sem rede')) : Promise.resolve(bonecoFalso())) });
  return { estado, avisos, g, corre(ate, dt = 1 / 30, cada) { while (estado.s < ate) { estado.s += estado.v * 6 * dt; g.atualizar(dt); cada?.(); } } };
}
const pronto = () => new Promise((r) => setTimeout(r, 5));
global.document ||= { createElement: () => ({ getContext: () => new Proxy({}, { get: () => () => {}, set: () => true }) }) };

test('os quatro segredos aparecem, dizem o recado uma vez só e na ordem da prova', async () => {
  const j = jogo(); j.g.definir(); j.g.montar(); await pronto(); j.corre(5000);
  assert.equal(j.avisos.length, 4); assert.deepEqual(j.avisos.map(([, t]) => [...t][0]), ['👣', '🚰', '😎', '🐾']);
  // o recado vem depois de ver, nunca antes de o segredo entrar em cena
  assert.ok(j.avisos[0][0] > 600 && j.avisos[1][0] > 1450 - CANO.jato && j.avisos[3][0] > 4800 - BATIDA.de);
  j.g.limpar(); assert.equal(j.g.info(), null);
});
test('tudo fica fora da pista: além de 8,5 m do eixo e sempre à esquerda', async () => {
  for (const c of Object.values(SEGREDOS)) assert.ok(c.d >= 8.5);
  const j = jogo(); j.g.definir(); j.g.montar(); await pronto(); let perto = 99;
  j.corre(5000, 1 / 30, () => { for (const el of Object.values(j.g.els())) if (el.g.visible) perto = Math.min(perto, -el.g.position.x); }); assert.ok(perto >= 8.5, `${perto}`);
  // a água cai dentro do córrego (8,5 a 13,5 m do eixo), não na rua
  assert.ok(SEGREDOS.cano.d - JATO.cai[0] > 9);
});
test('jato sobe da boca do cano e cai no córrego', () => {
  assert.deepEqual(pontoDoJato(0).map((v) => +v.toFixed(3)), JATO.pe); assert.deepEqual(pontoDoJato(1).map((v) => +v.toFixed(3)), JATO.cai);
  const alto = Math.max(...Array.from({ length: 101 }, (_, i) => pontoDoJato(i / 100)[1])); assert.ok(Math.abs(alto - JATO.pe[1] - JATO.topo) < 0.05);
});
test('Curupira e mascotes cabem na tela em pé e com o corredor na outra beira', () => {
  for (const meia of [0.2835, 0.325, 1.0]) for (const lat of [-3, 0, 3]) { const d = 8.7, a = adianteNaBeira(d, meia, 7.6, lat, 1); assert.ok(a >= 20 && a <= 46); if (a < 46) assert.ok((a + 7.6) * meia >= d + lat + 0.99); }
});
test('recado do relógio segue a temperatura sorteada', () => {
  assert.match(recadoDoRelogio({ temp: 34 }), /34°\? Em Ribeirão isso é fresquinho/); assert.match(recadoDoRelogio({ temp: 11 }), /11°.*casaco/); assert.match(recadoDoRelogio({ temp: 22 }), /22°/); assert.match(recadoDoRelogio({ temp: 20, chuva: 1 }), /Chuva/); assert.doesNotMatch(recadoDoRelogio({ temp: 22 }, false) + recadoDoRelogio({ temp: 20, chuva: 1 }, false), /capivara/); // sem o modelo não fala dela
  assert.ok(recadoDoRelogio(undefined)); // sem clima ainda
});
test('pés virados para trás e pegadas com os dedos para trás', () => {
  const { scene } = bonecoFalso(), o = {}; scene.traverse((b) => { if (b.isBone) o[b.name] = b; }); scene.updateMatrixWorld(true);
  const frente = () => new THREE.Vector3(0, 0, 1).applyQuaternion(o.LeftFoot.getWorldQuaternion(new THREE.Quaternion())); assert.ok(frente().z > 0.99); virarPes(o); scene.updateMatrixWorld(true); assert.ok(frente().z < -0.99);
});
test('mão chega ao ponto da batida', () => {
  const { scene } = bonecoFalso(), o = {}; scene.traverse((b) => { if (b.isBone) o[b.name] = b; }); const alvo = new THREE.Vector3(0.5, 2, 0.1); mirar(o.LeftArm, o.LeftForeArm, alvo); mirar(o.LeftForeArm, o.LeftHand, alvo); scene.updateMatrixWorld(true);
  assert.ok(o.LeftHand.getWorldPosition(new THREE.Vector3()).distanceTo(alvo) < 0.15);
});
test('abre espaço só na frente dos segredos e só à esquerda', () => {
  const { g } = jogo(); assert.equal(g.semTorcida(1400, -1), false); g.definir(); assert.equal(g.semTorcida(1400, -1), true); assert.equal(g.semTorcida(1400, 1), false); assert.equal(g.semTorcida(2500, -1), false);
  assert.equal(g.ocupa(1440, -10), true); assert.equal(g.ocupa(1440, -5), false); assert.equal(g.ocupa(1440, 10), false); assert.equal(g.ocupaPonto(-10, -1440), true); assert.equal(g.ocupaPonto(10, -1440), false); assert.equal(g.ocupaPonto(-10, -2500), false); g.limpar(); assert.equal(g.ocupaPonto(-10, -1440), false);
});
test('sem os modelos (sem rede na primeira vez) a corrida segue e não há recado do que não apareceu', async () => {
  const j = jogo({ falha: true }); j.g.definir(); j.g.montar(); await pronto(); j.corre(5000); assert.deepEqual(j.avisos.map(([, t]) => [...t][0]), ['🚰', '😎']);
});
test('correr de novo mostra tudo outra vez; parar no meio não trava', async () => {
  const j = jogo(); j.g.definir(); j.g.montar(); await pronto(); j.corre(1500); j.estado.modo = 'fim'; j.g.atualizar(0.03); assert.ok(Object.values(j.g.info()).every((i) => !i.dito && !i.visto)); j.estado.modo = 'jogando'; j.estado.s = 0; j.corre(590);
  for (let i = 0; i < 400; i++) j.g.atualizar(1 / 30); assert.equal(j.g.els().curupira.g.visible, false); j.corre(5000); assert.equal(j.avisos.filter(([, t]) => t.startsWith('🚰')).length, 2);
});
test('montar de novo (segunda corrida) não muda tamanho nem lugar dos personagens', async () => {
  const j = jogo(); const med = async () => { j.g.definir(); j.g.montar(); await pronto(); const el = j.g.els().mascotes; el.g.updateMatrixWorld(true); const b = new THREE.Box3().setFromObject(el.bs[0].g.children[0], true); return [b.max.y - b.min.y, b.min.y].map((v) => +v.toFixed(3)); };
  const a = await med(); j.estado.s = 0; j.corre(5000); j.g.limpar(); const b = await med(); assert.deepEqual(a, b); assert.ok(Math.abs(a[0] - SEGREDOS.mascotes.altura) < 0.01);
});
test('leves: peças de código com poucos triângulos e modelos com menos de 250 KB', () => {
  const tri = (g) => (g.index?.count ?? g.attributes.position.count) / 3; assert.ok(tri(geometriaCano()) + tri(geometriaJato()) < 1800); assert.ok(tri(geometriaRelogio()) < 300 && tri(geometriaPegada()) < 80);
  assert.ok(fs.statSync(new URL('../public/modelos/capivara-leve.glb', import.meta.url)).size < 330e3);
  for (const f of ['curupira', 'pantera', 'leao']) assert.ok(fs.statSync(new URL(`../public/modelos/${f}.glb`, import.meta.url)).size < 250e3); assert.ok(CURUPIRA.corre > 2);
});
test('capivara do relógio é a 3D do jogo, deitada: barriga no chão, patas da frente esticadas e óculos na cabeça', () => {
  const g = capivaraDeitada({ scene: new THREE.Group().add(new THREE.Mesh(new THREE.BoxGeometry(2, 1.4, 0.8, 12, 8, 4).translate(0, 0.7, 0), new THREE.MeshBasicMaterial())) }), m = g.userData.malha; g.updateMatrixWorld(true);
  assert.ok(m.position.y < -0.4); for (const k of [0, 1]) assert.ok(m.skeleton.getBoneByName(`canela${k}`).getWorldPosition(new THREE.Vector3()).x > m.skeleton.getBoneByName(`coxa${k}`).getWorldPosition(new THREE.Vector3()).x + 0.2);
  const b = new THREE.Box3().setFromObject(g.userData.oculos), c = b.getCenter(new THREE.Vector3()); assert.ok(c.y > 0.7 && c.y < 1.3 && Math.abs(c.z) < 0.05, JSON.stringify(c));
});
test('10K em duas voltas: os quatro voltam na segunda, na mesma ordem, e a corrida nova começa do zero', async () => {
  const V = 5010, j = jogo({ volta: V }); j.g.definir(); j.g.montar(); await pronto(); j.corre(V * 2);
  assert.deepEqual(j.avisos.map(([, t]) => [...t][0]), ['👣', '🚰', '😎', '🐾', '👣', '🚰', '😎', '🐾']);
  for (let i = 0; i < 4; i++) assert.ok(Math.abs(j.avisos[i + 4][0] - j.avisos[i][0] - V) < 25, `${j.avisos[i]} e ${j.avisos[i + 4]}`);
  // espaço livre (torcida, árvore, poste) nas duas passagens, e só nelas
  for (const s of [1440, V + 1440]) { assert.equal(j.g.semTorcida(s, -1), true); assert.equal(j.g.ocupa(s, -10), true); } assert.equal(j.g.semTorcida(V + 2500, -1), false);
  j.estado.modo = 'inicio'; j.g.atualizar(0.1); Object.assign(j.estado, { modo: 'jogando', s: 0 }); j.avisos.length = 0; j.corre(V); assert.equal(j.avisos.length, 4);
});
