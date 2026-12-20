import { test } from 'node:test';
import assert from 'node:assert/strict';
import { HELI, planejarPassagem } from '../src/helicoptero.js';

// o helicóptero é só cenário: cruza à frente do corredor, bem acima da cabeça, de lado
test('helicóptero cruza à frente do corredor, alto e de lado', () => {
  for (let i = 0; i < 200; i++) {
    const ang = (i / 200) * Math.PI * 2, x = 100, z = -50, y = -20;
    const v = planejarPassagem(x, z, y, ang);
    assert.ok(v.y - y >= HELI.altura[0] && v.y - y <= HELI.altura[1]);
    assert.ok(v.y - y > 20, 'nunca na altura da cabeça');
    // ponto do meio da reta: à frente do corredor, na distância combinada
    const mx = v.x0 + v.dx * v.comp / 2, mz = v.z0 + v.dz * v.comp / 2;
    const fx = Math.sin(ang), fz = -Math.cos(ang);
    const adiante = (mx - x) * fx + (mz - z) * fz;
    assert.ok(adiante >= HELI.adiante[0] - 1e-6 && adiante <= HELI.adiante[1] + 1e-6);
    // rumo de lado (perto da perpendicular ao do corredor)
    assert.ok(Math.abs(v.dx * fx + v.dz * fz) < 0.5);
  }
});
