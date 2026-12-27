// Vikings Run: percurso em cima da pista do OpenStreetMap (scripts/percurso/vikings.mjs) e autódromo no Mundo Vivo
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { PistaReal, JANELA_SEPARADAS } from '../src/pista.js';
import { maosLadoALado, lagoNoRelevo } from '../src/autodromoVivo.js';

const RAIZ = new URL('../', import.meta.url), SLUG = 'vikings-run-2027-2027-01-23', ler = (f) => JSON.parse(fs.readFileSync(new URL(f, RAIZ)));
const d = ler(`public/locais/${SLUG}.json`).corrida_distancias[0], mundo = ler(`public/mundo/${SLUG}/dados.json`), pista = new PistaReal(d.percurso, { exagero: 0, janela: JANELA_SEPARADAS });

test('vikings: 5 km, mesma ladeira do Portal e cópia do percurso no Mundo Real com os mesmos pontos', () => {
  assert.ok(Math.abs(pista.total - 5000) < 3, `total ${pista.total}`); assert.equal(d.separadas, true);
  const portal = ler(`dados/percursos/${SLUG}.json`).distancias[0]; assert.ok(Math.abs(d.subida_m - portal.subida_m) <= 6, `${d.subida_m} m de subida; Portal ${portal.subida_m}`);
  assert.equal(mundo.percursos['5K'].length, d.percurso.length); assert.ok(mundo.pistas.length > 8);
});

test('vikings: nenhuma curva com raio de meia-volta (< 6,5 m) nem vai e volta no mesmo lugar', () => {
  let menor = [Infinity, 0]; for (let s = 6; s < pista.total - 6; s += 1) { const g = pista.em(s + 4).ang - pista.em(s - 4).ang, r = 8 / Math.max(1e-6, Math.abs(Math.atan2(Math.sin(g), Math.cos(g)))); if (r < menor[0]) menor = [r, s]; }
  assert.ok(menor[0] > 6.5, `raio ${menor[0].toFixed(1)} m aos ${menor[1]} m`);
});

test('vikings: a ida e a volta dividem a pista (8,8 m entre os eixos) e nunca se cruzam', () => {
  const pares = maosLadoALado(pista); assert.ok(pares.length * 2 > 1500, `${pares.length * 2} m lado a lado`);
  assert.ok(pares.every((p) => p.lado === pares[0].lado), 'as mãos trocaram de lado');
  for (const p of pares) { const l = Math.hypot(p.ida.x - p.volta.x, p.ida.z - p.volta.z); assert.ok(l > 7.8 && l < 9.7, `${l.toFixed(1)} m aos ${p.s} m`); }
});

test('vikings: o grito gravado está na pasta e é leve', () => {
  for (const f of ['vikings-huh-1', 'vikings-huh-2', 'vikings-vitoria']) { const t = fs.statSync(new URL(`public/som/${f}.mp3`, RAIZ)).size; assert.ok(t > 3000 && t < 60000, `${f}: ${t}`); }
});

test('vikings: o lago do barco afunda dentro do contorno, tem beira rente à água e não mexe no chão da pista', () => {
  const pts = [[0, 0], [60, 0], [60, 40], [0, 40]], pistaFalsa = { pertoDe: (x) => ({ dist: Math.abs(x + 14) }) }, { plano, beira } = lagoNoRelevo({ pts, pista: pistaFalsa, nivel: 1 });
  assert.equal(beira(30, 20), 20); assert.ok(plano(30, 20, 5) < 0, 'fundo abaixo da água'); assert.ok(Math.abs(plano(62, 20, -4) - 0.85) < 0.01, 'beira 15 cm abaixo da água'); assert.equal(plano(90, 20, -4), -4);
  assert.equal(plano(-6, 20, 5), 5, 'a 8 m do eixo o chão não muda');
});
