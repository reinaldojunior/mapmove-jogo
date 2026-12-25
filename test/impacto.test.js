import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as IM from '../src/impacto.js';
import { FONTES } from '../src/poeira.js';
const main = fs.readFileSync(new URL('../src/main.js', import.meta.url), 'utf8');

test('tremor: começa forte, cai sozinho em meio segundo e nunca passa do limite', () => {
  let f = IM.somarTremor(0, IM.TREMOR.tropeco), t = 0;
  while (f > 0) { const d = IM.tremorDaCamera(f, t); assert.ok(Math.abs(d.lado) <= IM.TREMOR.lado && Math.abs(d.alto) <= IM.TREMOR.alto && Math.abs(d.giro) <= IM.TREMOR.giro); f = IM.cairTremor(f, 1 / 60); t += 1 / 60; }
  assert.ok(t > 0.4 && t < 0.6, `durou ${t.toFixed(2)} s`);
  assert.equal(IM.somarTremor(0.9, 0.85), 1);
  assert.ok(Object.values(IM.tremorDaCamera(0, 3)).every((v) => Math.abs(v) === 0));
});

test('tremor: é suave, sem salto de um quadro para o outro', () => {
  for (let k = 1; k <= 3; k++) for (let t = 0; t < 40; t += 0.01) assert.ok(Math.abs(IM.ruido(t + 0.01, k) - IM.ruido(t, k)) < 0.04);
  for (let t = 0; t < 40; t += 0.37) assert.ok(Math.abs(IM.ruido(t, 1)) <= 1);
});

test('pouso: a câmera cede, volta ao lugar e não passa dele; degrau pequeno não conta', () => {
  assert.equal(IM.forcaDoPouso(1.5), 0);
  assert.ok(Math.abs(IM.forcaDoPouso(9.4) - 1) < 1e-9);
  assert.ok(IM.forcaDoPouso(30) <= 1.3);
  let min = 0;
  for (let t = 0; t <= 0.5; t += 0.005) { const c = IM.cedida(t, 1); assert.ok(c <= 0); min = Math.min(min, c); }
  assert.ok(Math.abs(min + IM.POUSO.cede) < 0.002);
  assert.ok(Math.abs(IM.cedida(IM.POUSO.dura - 0.004, 1)) < 0.001);
  assert.equal(IM.cedida(IM.POUSO.dura, 1), 0);
  for (const f of ['pouso', 'pousoTerra', 'pousoMolhado']) assert.ok(FONTES[f], f);
});

test('vibração: toque curto no tropeço, forte na batida, e aparelho sem vibração não dá erro', () => {
  assert.equal(IM.vibracaoDe('cone'), IM.VIBRA.tropeco);
  assert.equal(IM.vibracaoDe('cachorro'), IM.VIBRA.tropeco);
  assert.equal(IM.vibracaoDe('carro'), IM.VIBRA.batida);
  assert.equal(IM.vibracaoDe('ciclista'), IM.VIBRA.batida);
  const pedidos = [];
  assert.equal(IM.vibrar(70, { vibrate: (p) => { pedidos.push(p); return true; } }), true);
  assert.deepEqual(pedidos, [70]);
  assert.equal(IM.vibrar(70, {}), false);
  assert.equal(IM.vibrar(70, { vibrate() { throw new Error('bloqueado'); } }), false);
});

test('vibração: esbarrar em outro atleta não vibra', () => {
  assert.equal(main.split('IM.vibrar(').length - 1, 1, 'só a batida em obstáculo vibra');
  const linha = main.split('\n').find((l) => l.includes('Esbarrou num corredor'));
  assert.ok(linha && !linha.includes('vibrar'));
});
