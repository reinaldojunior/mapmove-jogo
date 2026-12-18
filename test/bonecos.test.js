import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import * as BN from '../src/bonecos.js';
import { PACE_BASE } from '../src/regras.js';

// sorteio repetível
const semente = (n = 1) => { let s = n; return () => ((s = (s * 16807) % 2147483647) / 2147483647); };

test('passada do pelotão segue o mesmo critério da do jogador (1,25 × PACE_BASE / pace)', () => {
  // jogador no pace 360: 1,25 × 450 / 360
  const jogador = 1.25 * PACE_BASE / 360;
  assert.ok(Math.abs(BN.ritmoAnimNpc({ pace: 360, paceRef: PACE_BASE }) - jogador) < 1e-9);
  // quem corre mais rápido mexe as pernas mais rápido; tropeçou (fator 0,55) fica mais lento; no ar, quase parado
  assert.ok(BN.ritmoAnimNpc({ pace: 300, paceRef: PACE_BASE }) > BN.ritmoAnimNpc({ pace: 400, paceRef: PACE_BASE }));
  assert.ok(BN.ritmoAnimNpc({ pace: 360, paceRef: PACE_BASE, fator: 0.55 }) < jogador);
  assert.equal(BN.ritmoAnimNpc({ pace: 360, paceRef: PACE_BASE, noAr: true }), 0.25);
});

test('jeito de correr: altura e cadência variam pouco, e quem é mais alto tem cadência menor em média', () => {
  const r = semente(7), js = Array.from({ length: 400 }, () => BN.jeitoDeCorrer(r));
  for (const j of js) {
    assert.ok(j.altura >= 0.93 && j.altura <= 1.04);
    assert.ok(j.cadencia > 0.85 && j.cadencia < 1.15);
  }
  const altos = js.filter((j) => j.altura > 1.0), baixos = js.filter((j) => j.altura < 0.96);
  const media = (l) => l.reduce((a, j) => a + j.cadencia, 0) / l.length;
  assert.ok(media(altos) < media(baixos));
});

test('pessoa da torcida: tronco é o primeiro filho, pés no chão e braço levantado marcado para o aceno', () => {
  const r = semente(3);
  for (const pose of ['baixo', 'cima', 'acena', 'bandeira', 'palmas', 'grade']) {
    const v = { ...BN.sortearPessoa(r), esc: 1 };
    const g = BN.pessoa(v, pose, { colete: pose === 'baixo' ? 0xff8c1a : null });
    assert.ok(g.children[0].isMesh);
    if (pose === 'baixo') assert.equal(g.children[0].material.color.getHex(), new THREE.Color(0xff8c1a).getHex());
    g.updateMatrixWorld(true);
    const box = new THREE.Box3().setFromObject(g);
    assert.ok(Math.abs(box.min.y) < 0.02, `${pose}: pés em ${box.min.y}`);
    assert.ok(box.max.y > 1.6 && box.max.y < 2.6, `${pose}: altura ${box.max.y}`);
    const levantados = []; g.traverse((o) => { if (o.userData.braco) levantados.push(o); });
    assert.equal(levantados.length > 0, ['cima', 'acena', 'bandeira'].includes(pose), pose);
  }
});

test('torcida achatada: uma malha só com cor, pessoa e braço por vértice; grade fica parada', () => {
  const r = semente(5), g = new THREE.Group(), pessoas = [];
  const grade = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.1, 6), new THREE.MeshStandardMaterial({ color: 0xdddddd })); g.add(grade);
  for (let i = 0; i < 4; i++) {
    const pose = ['cima', 'acena', 'palmas', 'baixo'][i];
    const p = BN.pessoa(BN.sortearPessoa(r), pose);
    p.position.set(1.2, 0, -2.5 + i * 1.7); p.rotation.y = -Math.PI / 2;
    g.add(p); pessoas.push({ grupo: p, modo: BN.modoDaPose(pose, r), fase: i });
  }
  const material = BN.matTorcida(new THREE.MeshStandardMaterial({ vertexColors: true }));
  const novo = BN.achatarTorcida(g, pessoas, material);
  assert.equal(novo.children.length, 1);
  const geo = novo.children[0].geometry, ap = geo.attributes.aPessoa, ab = geo.attributes.aBraco;
  assert.ok(geo.attributes.color && ap && ab);
  let parados = 0, bracos = 0;
  for (let i = 0; i < ap.count; i++) { if (ap.getW(i) < 0) parados++; if (ab.getW(i) > 0.5) bracos++; }
  assert.equal(parados, grade.geometry.index.count); // só a grade fica parada
  assert.ok(bracos > 0);
  // a direção para onde a pessoa olha (parte fracionária do modo) aponta para −x (a rua, deste lado)
  const k = [...Array(ap.count).keys()].find((i) => ap.getW(i) >= 0);
  const ang = ((ap.getW(k) % 1) / 0.9) * Math.PI * 2;
  assert.ok(Math.abs(Math.sin(ang) + 1) < 0.01, `olha para ${Math.sin(ang).toFixed(2)}, ${Math.cos(ang).toFixed(2)}`);
});
