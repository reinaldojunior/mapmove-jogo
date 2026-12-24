// Surpresas da cidade da prova Run for Girls (src/rfg/cidade.js): criadas sem navegador (sem canvas, sem texturas),
// com tamanho coerente, dentro do orçamento (≤ 8 desenhos, ≤ 15 mil triângulos), nada atrás da calçada (z < −0,5) nem
// acima de 10 m, e `animar`/`descartar` rodando sem erro e sem posições inválidas.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { criarTorcidaMirim, criarBandeirada, criarCavaleteHumor, criarSantuario, criarPiracema } from '../src/rfg/cidade.js';

const MODELOS = [
  ['torcida mirim', () => criarTorcidaMirim(), 'torcida'],
  ['bandeirada', () => criarBandeirada(), 'bandeirada'],
  ['bandeirada (estágio 1)', () => criarBandeirada({ estagio: 1 }), 'bandeirada'],
  ['bandeirada (estágio 2)', () => criarBandeirada({ estagio: 2 }), 'bandeirada'],
  ['cavalete do humor', () => criarCavaleteHumor(), 'lapis'],
  ['cavalete do humor (versão 1)', () => criarCavaleteHumor({ versao: 1 }), 'lapis'],
  ['santuário', () => criarSantuario(), 'sino'],
  ['piracema', () => criarPiracema(), 'splash']
];
const DS = [-60, -10, 0, 30];

function inspecionar(m) {
  m.grupo.updateMatrixWorld(true);
  let tris = 0, malhas = 0, invalidos = 0;
  m.grupo.traverse((o) => {
    if (!o.isMesh) return;
    malhas++;
    const g = o.geometry;
    tris += (g.index ? g.index.count : g.attributes.position.count) / 3;
    const a = g.attributes.position.array;
    for (let i = 0; i < a.length; i++) if (!Number.isFinite(a[i])) invalidos++;
  });
  const caixa = new THREE.Box3().setFromObject(m.grupo);
  return { tris, malhas, invalidos, caixa };
}

for (const [nome, fabrica, som] of MODELOS) {
  test(`cidade: ${nome}: grupo com filhos, medidas coerentes e orçamento`, () => {
    const m = fabrica();
    assert.ok(m.grupo instanceof THREE.Group && m.grupo.children.length > 0);
    const { tris, malhas, invalidos, caixa } = inspecionar(m);
    assert.equal(invalidos, 0);
    assert.ok(malhas <= 8, `${malhas} desenhos`);
    assert.ok(tris <= 15000, `${tris} triângulos`);
    for (const v of [m.largura, m.profundidade, m.altura]) assert.ok(Number.isFinite(v) && v > 0);
    assert.ok(m.largura <= 22 && m.profundidade <= 20, 'cabe na faixa reservada');
    const w = caixa.max.x - caixa.min.x, d = caixa.max.z - caixa.min.z, h = caixa.max.y - caixa.min.y;
    assert.ok(w <= m.largura + 0.05 && d <= m.profundidade + 0.05 && h <= m.altura + 0.05, `caixa ${w.toFixed(1)}x${d.toFixed(1)}x${h.toFixed(1)} cabe em ${m.largura}x${m.profundidade}x${m.altura}`);
    assert.ok(w >= m.largura * 0.4 && h >= m.altura * 0.4, 'medidas declaradas não são exageradas');
    assert.ok(Math.max(Math.abs(caixa.min.x), Math.abs(caixa.max.x)) <= m.largura / 2 + 0.05, 'cena centrada em x = 0');
    assert.ok(caixa.min.z >= -0.5, `nada atrás da calçada (z mínimo ${caixa.min.z.toFixed(2)})`);
    assert.ok(caixa.max.y <= 10, `nada acima de 10 m (${caixa.max.y.toFixed(2)})`);
    assert.ok(caixa.min.y >= -0.05, 'nada abaixo do chão');
    assert.equal(typeof m.animar, 'function');
    assert.equal(typeof m.descartar, 'function');
    m.descartar();
  });

  test(`cidade: ${nome}: animar em ds = −60, −10, 0 e +30 roda sem erro e sem posições inválidas`, () => {
    const m = fabrica();
    const sons = [];
    let t = 0;
    for (const ds of DS) {
      for (let i = 0; i < 60; i++) { t += 1 / 30; m.animar(1 / 30, t, ds, (n) => sons.push(n)); }
      const { invalidos, caixa } = inspecionar(m);
      assert.equal(invalidos, 0, `vértices inválidos em ds = ${ds}`);
      assert.ok(caixa.min.z >= -0.5, `z mínimo ${caixa.min.z.toFixed(2)} em ds = ${ds}`);
      assert.ok(caixa.max.y <= 10, `altura ${caixa.max.y.toFixed(2)} em ds = ${ds}`);
      assert.ok(caixa.max.z <= m.profundidade + 0.5 && Math.max(Math.abs(caixa.min.x), Math.abs(caixa.max.x)) <= m.largura / 2 + 0.5, `fora da faixa reservada em ds = ${ds}`);
    }
    assert.ok(sons.every((s) => /^[a-z]+$/.test(s)), 'nomes de som em minúsculas, sem acento');
    m.descartar();
  });

  test(`cidade: ${nome}: pede o som '${som}' ao passar por perto e volta ao repouso depois`, () => {
    const m = fabrica();
    const sons = [];
    let t = 0;
    for (let ds = -60; ds <= 80; ds += 5 / 30) { t += 1 / 30; m.animar(1 / 30, t, ds, (n) => sons.push(n)); }
    assert.ok(sons.includes(som), `esperava '${som}' em ${JSON.stringify(sons)}`);
    // corredor volta para bem antes: rearma sem erro
    for (let ds = -80; ds <= -40; ds += 5 / 30) { t += 1 / 30; m.animar(1 / 30, t, ds, () => {}); }
    const { invalidos, caixa } = inspecionar(m);
    assert.equal(invalidos, 0);
    assert.ok(caixa.max.y <= 10);
    m.descartar();
  });
}

test('cidade: pombas decolam para o fundo do parque (z ≥ 0) e nunca sobem de 9,5 m; piracema: peixes saltam dentro da água', () => {
  const s = criarSantuario();
  let t = 0, zMax = 0, yMax = 0, zMin = 99;
  for (let ds = -30; ds <= 60; ds += 5 / 30) {
    t += 1 / 30; s.animar(1 / 30, t, ds, () => {});
    const c = inspecionar(s).caixa; zMax = Math.max(zMax, c.max.z); yMax = Math.max(yMax, c.max.y); zMin = Math.min(zMin, c.min.z);
  }
  assert.ok(zMin >= -0.5 && yMax <= 9.5 && zMax <= 19.5, `pombas: z ${zMin.toFixed(1)}..${zMax.toFixed(1)}, y ≤ ${yMax.toFixed(1)}`);
  const p = criarPiracema();
  t = 0; let hMax = 0;
  for (let i = 0; i < 600; i++) { t += 1 / 30; p.animar(1 / 30, t, -12, () => {}); hMax = Math.max(hMax, inspecionar(p).caixa.max.y); }
  assert.ok(hMax > 1.5 && hMax < 4, `altura máxima dos saltos ${hMax.toFixed(2)} m`);
  s.descartar(); p.descartar();
});
