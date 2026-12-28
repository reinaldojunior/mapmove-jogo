import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { escolhido, centroDoCapacete } from '../taquaral/personagem.js';
import { PERSONAGENS } from '../src/personagens.js';

const p = (o) => JSON.stringify({ xp: 1, ...o });
test('parque: usa o personagem e os itens do perfil; perfil vazio ou estragado cai no Corredor Mapmove', () => {
  const e = escolhido(p({ personagem: 'vovo', usando: { cabeca: 'bone', pes: 'tenis-subida', olhos: 'coisa-que-nao-existe', x: 'constructor', y: 7 } })); assert.equal(e.id, 'vovo'); assert.deepEqual(e.itens, ['bone', 'tenis-subida']);
  for (const t of [null, '', '{quebrado', p({}), p({ personagem: 'personagem-que-saiu' }), p({ personagem: 'constructor' })]) { const q = escolhido(t); assert.equal(q.id, 'portal'); assert.deepEqual(q.itens, []); }
});
test('parque: quem não é humano anda de kart e de tirolesa sem capacete', () => {
  const sem = Object.keys(PERSONAGENS).filter((id) => !escolhido(p({ personagem: id })).capacete); assert.deepEqual(sem.sort(), ['androide', 'capivara', 'coelho', 'extraterrestre', 'onca']);
});
test('parque: todo personagem tem os movimentos e os ossos que o parque usa', () => {
  for (const [id, c] of Object.entries(PERSONAGENS)) { const b = fs.readFileSync(new URL(`../public/modelos/${c.arquivo}`, import.meta.url)), j = JSON.parse(b.subarray(20, 20 + b.readUInt32LE(12))), n = new Set(j.nodes.map((k) => k.name)), a = new Set(j.animations.map((k) => k.name));
    for (const k of ['Walking', 'Run_02', 'Parado', 'jumping_jacks', 'Run_Jump_and_Roll']) assert.ok(a.has(k), `${id}: ${k}`); for (const k of ['Hips', 'Spine', 'neck', 'Head', 'LeftHand', 'RightHand', 'LeftFoot', 'RightFoot', 'LeftToeBase', 'RightToeBase', 'LeftUpLeg', 'RightForeArm']) assert.ok(n.has(k), `${id}: osso ${k}`); }
});
test('parque: o capacete fica no alto da cabeça de cada um', () => { const c = centroDoCapacete('corredor'); assert.ok(Math.abs(c.y - 0.0932) < 0.002 && Math.abs(c.x) < 0.002); for (const [id, k] of Object.entries(PERSONAGENS)) { if (k.humano === false) continue; const v = centroDoCapacete(k.padrao); assert.ok(v.length() > 0.08 && v.length() < 0.125, `${id} ${v.length()}`); } });

test('parque: o passeio não tem limite de tempo; só o botão leva para a largada', () => {
  const m = fs.readFileSync(new URL('../taquaral/main.js', import.meta.url), 'utf8'), h = fs.readFileSync(new URL('../taquaral/index.html', import.meta.url), 'utf8'), i = fs.readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  assert.doesNotMatch(m, /J\.resta|#tempo/); assert.doesNotMatch(h, /id="tempo"/); assert.doesNotMatch(i, /4 min para passear/);
  assert.equal([...m.matchAll(/\blargada\(/g)].length, 2); // a função e o clique do botão
});
