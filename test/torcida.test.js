// torcida, asfalto e calçada de foto das provas com `mundoVivo` (src/torcida.js, src/chaoFoto.js)
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { sortearGrade, tapaVista, NIVEL, DEGRAU, FUNDO } from '../src/torcida.js';
import * as R from '../src/regras.js';

const MAIN = fs.readFileSync(new URL('../src/main.js', import.meta.url), 'utf8'), RAIZ = new URL('../public/', import.meta.url);
const ids = JSON.parse(fs.readFileSync(new URL('modelos/torcida/gente.json', RAIZ))).pessoas.map((p) => p.id);

test('a mesma grade mostra sempre as mesmas pessoas, sem repetir ninguém', () => {
  for (let s = 0; s < 5000; s += 7) for (const lado of [-1, 1]) {
    const a = sortearGrade(s, lado, ids, NIVEL[0].gente), b = sortearGrade(s, lado, ids, NIVEL[0].gente);
    assert.deepEqual(a, b); assert.equal(new Set(a.map((g) => g.id)).size, a.length);
  }
});

test('todo mundo fica atrás da grade, fora da calçada e da pista', () => {
  const grade = 7.75; assert.ok(grade > R.LIMITE_CALCADA);
  for (let s = 0; s < 5000; s += 7) for (const g of sortearGrade(s, 1, ids, NIVEL[0].gente)) { assert.ok(g.fora >= 0.5, `fora ${g.fora}`); assert.ok(Math.abs(g.ao) < 3.6, `ao ${g.ao}`); }
});

test('menos qualidade, menos gente e menos longe', () => {
  for (let i = 1; i < NIVEL.length; i++) for (const k of ['perto', 'longe', 'gente']) assert.ok(NIVEL[i][k] <= NIVEL[i - 1][k], k);
  assert.ok(DEGRAU < FUNDO);
});

// pista de teste: reta até 100 m e curva de 90 graus à direita com raio `r`
const pista = (r) => (s) => {
  if (s <= 100) return { x: 0, y: 0, z: -s, ang: 0 };
  const a = Math.min((s - 100) / r, Math.PI / 2), sobra = Math.max(0, s - 100 - r * Math.PI / 2);
  return { x: r - r * Math.cos(a) + sobra, y: 0, z: -100 - r * Math.sin(a), ang: a };
};
test('na reta ninguém atrapalha a visão; dentro da curva fechada, sim', () => {
  const reta = pista(1e6), curva = pista(12);
  for (const lado of [-1, 1]) for (let s = 60; s < 200; s += 7) assert.equal(tapaVista(reta, s, lado * 8.4, 0, -s), false);
  // por dentro da curva, a 8,4 m do eixo: entre a câmera e a saída da curva
  const q = curva(109), x = q.x + Math.cos(q.ang) * 8.4, z = q.z + Math.sin(q.ang) * 8.4;
  assert.equal(tapaVista(curva, 109, x, 0, z), true);
  assert.equal(tapaVista(curva, 109, x, -6, z), false, 'bem abaixo da rua não tampa');
});

test('só o 5K da Run for Girls, o de Ribeirão, a Maratona de Piracicaba, a Meia de São Paulo e a Vikings Run usam o material novo', () => {
  const usos = [...MAIN.matchAll(/mundoVivo: \{ em: (\[[^\]]*\]), calcada: '(\w+)' \}/g)].map((m) => `${m[1]} ${m[2]}`).sort();
  assert.deepEqual(usos, ["['15K', '21K'] placa", "['21K', '30K', '42K'] placa", "['5K', '10K'] placa", "['5K'] placa", "['5K'] placa", "['5K'] sextavada"]);
});

test('texturas do chão e licenças estão na pasta', () => {
  for (const f of ['asfalto.webp', 'asfalto-r.webp', 'calcada-placa.webp', 'calcada-placa-n.webp', 'calcada-sextavada.webp', 'calcada-sextavada-n.webp', 'LICENCA.txt']) assert.ok(fs.existsSync(new URL('texturas/rua/' + f, RAIZ)), f);
  assert.match(fs.readFileSync(new URL('texturas/rua/LICENCA.txt', RAIZ), 'utf8'), /CC0/);
});
