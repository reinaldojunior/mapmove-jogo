// Até onde se anda no Parque Ecológico (pedido do dono, 30/12/2026) e a altura do piso desenhado.
import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs';
import { passouDoLimite, limiteOeste, limiteSul, limiteDeLa, AVISO } from '../ecologico/limite.js';
import { curvaAv, ARVORES, CAMINHO } from '../ecologico/entorno.js';
import { PORTOES, MUROS_QUADRA } from '../ecologico/pecasEntorno.js';
import { abrirCamadas } from '../ecologico/camadasDoPiso.js';

test('o limite fecha o parque: cada avenida para na guia do lado de cá', () => {
  for (let z = -78; z < 62; z += 1) { assert.ok(!passouDoLimite(limiteOeste(z) + 0.2, z), 'oeste ' + z); assert.ok(passouDoLimite(limiteOeste(z) - 0.2, z)); }
  for (let x = -60; x < 655; x += 1) { assert.ok(limiteSul(x) > curvaAv(x) + 3.9 && limiteSul(x) < curvaAv(x) + 4.6, 'sul ' + x); assert.ok(passouDoLimite(x, limiteSul(x) + 0.2)); }
  for (let x = -44; x < 585; x += 1) assert.ok(passouDoLimite(x, limiteDeLa(x) - 0.2) && limiteDeLa(x) < -74, 'norte ' + x);
  for (const [x, z] of [[-125, -12.5], [-98.6, 9], [601.6, 180], [20, 95], [700, 100], [626, 80]]) assert.ok(passouDoLimite(x, z), `${x}, ${z}`);
  for (const [x, z] of [[33, 32], [-63, 42.5], [391, 50], [598, 128], [570, -136], [450, -138], [20, -75.6]]) assert.ok(!passouDoLimite(x, z), `${x}, ${z}`); assert.match(AVISO, /em breve/i);
});
test('quadra: o alambrado não tem botão de passar e os dois portões têm vão para uma pessoa', () => { for (const [, , nome] of MUROS_QUADRA) assert.equal(nome, ''); for (const [a, b] of PORTOES) { const l = Math.hypot(a[0] - b[0], a[1] - b[1]); assert.ok(l > 1 && l < 1.5); } });
test('nenhuma árvore nasce no caminho de asfalto', () => { for (const [x, z] of ARVORES) for (let i = 1; i < CAMINHO.length; i++) { const [a, b] = CAMINHO[i - 1], u = CAMINHO[i][0] - a, v = CAMINHO[i][1] - b, t = Math.max(0, Math.min(1, ((x - a) * u + (z - b) * v) / (u * u + v * v || 1))); assert.ok(Math.hypot(a + u * t - x, b + v * t - z) > 1.75, `árvore em ${x}, ${z}`); } });
test('camadas do piso: tabela inteira e valores de asfalto, nunca de degrau', () => { const d = JSON.parse(fs.readFileSync(new URL('../public/ecologico/camadas-do-piso.json', import.meta.url))), h = abrirCamadas(d); assert.equal(d.v.reduce((s, n, i) => s + (i % 2 ? n : 0), 0) % d.largura, 0); for (let i = 0; i < d.v.length; i += 2) assert.ok(Math.abs(d.v[i]) <= 24); assert.ok(h(577, -12) > 0.05); assert.equal(h(33, 32), 0); assert.equal(h(-900, 0), 0); });
