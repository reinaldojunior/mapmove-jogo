import { test } from 'node:test'; import assert from 'node:assert/strict'; import { readFileSync } from 'node:fs'; import { criarPedalinhos } from '../taquaral/barcos.js';
const ler = (f) => readFileSync(new URL('../taquaral/' + f, import.meta.url), 'utf8');

test('reflexo da lagoa: barco marcado só enquanto o espelho é desenhado', () => {
  const c = criarPedalinhos([[0, 0, 5, 1, 0]], [], [[0, 0, 0]]), sh = { uniforms: {}, fragmentShader: 'void main() {\n#include <dithering_fragment>\n}' }; c.meu.material.onBeforeCompile(sh);
  assert.match(sh.fragmentShader, /gl_FragColor\.a \+= noEspelho/); assert.equal(sh.uniforms.noEspelho.value, 0); c.espelho(true); assert.equal(sh.uniforms.noEspelho.value, 1); c.espelho(false); assert.equal(sh.uniforms.noEspelho.value, 0);
});
test('reflexo da lagoa: margem de longe entra, cabo da tirolesa não, e tudo volta depois', () => {
  const m = ler('main.js'), i = m.indexOf('agua.onBeforeRender = '), t = m.slice(i, m.indexOf('luzEntreFolhas();', i)), f = t.indexOf('f.apply(agua, a)'); assert.ok(f > 0);
  assert.match(t.slice(0, f), /chao\.detalhe\([^)]*, 420\)/); assert.match(t.slice(0, f), /tirolesa\.cabos\.visible = false/); assert.match(t.slice(f), /tirolesa\.cabos\.visible = true/); assert.match(t.slice(f), /cisnes\.espelho\(false\)/); assert.match(ler('tirolesa.js'), /cabos: mF/);
});
test('reflexo da lagoa: paisagem fraca, só o barco nítido', () => {
  const m = ler('mundo.js'), k = m.match(/max\( reflectance \* ([\d.]+), barco \* ([\d.]+) \)/); assert.ok(k && +k[1] <= 0.55 && +k[2] >= 0.45, String(k)); assert.match(m, /mix\( turvo, perto\.rgb, barco \)/);
});
