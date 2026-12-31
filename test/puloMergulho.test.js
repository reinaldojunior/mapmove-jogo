import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { fase, amortece, DURA } from '../taquaral/pulo.js';
import { alcanceDaAgua, tempoNoAr, preso, noBarranco, dentro, VMAX } from '../ecologico/nadar.js';
import { AGUA, BEIRA, NIVEL_LAGO } from '../ecologico/lago.js';
import { solo } from '../ecologico/relevo.js';
import { RUINA } from '../ecologico/ruina.js';

const funda = (x, z) => solo(x, z) < NIVEL_LAGO - 0.5 && !preso(x, z) && dentro(AGUA, x, z), le = (f) => fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8');
test('o polichinelo saiu dos dois parques, e ninguém mais rola no pulo comum', () => {
  for (const f of ['taquaral/main.js', 'taquaral/index.html', 'ecologico/main.js', 'ecologico/index.html', 'ecologico/futebol.js']) { const t = le(f); assert.doesNotMatch(t, /bPoli|J\.poli|jumping_jacks|Run_Jump_and_Roll/, f); }
});
test('pulo comum: sai do chão aos poucos, encolhe no alto e amortece na chegada', () => {
  assert.equal(fase(0, 6.6, 0).solta, 0); assert.ok(fase(0.2, 3, 0).solta > 0.99); assert.ok(fase(0.38, 0, 0).alto > 0.99 && fase(0.1, 6, 0).alto < 0.05); assert.equal(fase(0.3, 0, 0).passada, 0); assert.ok(fase(0.3, 0, 6.4).passada > 0.99);
  assert.equal(amortece(0), 0); assert.ok(amortece(DURA / 2) > 0.95); assert.equal(amortece(DURA), 0); assert.equal(amortece(9), 0);
});
test('só mergulha quem vai para a água e a alcança', () => {
  const y = solo(44, -7.6); assert.ok(alcanceDaAgua(funda, 44, -7.6, y, 0) > 2); assert.equal(alcanceDaAgua(funda, 44, -7.6, y, Math.PI), null, 'de costas para o lago'); // norte = lago
  assert.equal(alcanceDaAgua(funda, 57, 32.2, 0, 0), null, 'na pista'); assert.equal(alcanceDaAgua(funda, 150, 45, solo(150, 45), 0), null, 'no bosque');
});
test('quem mergulha cai na água, de qualquer ponto da beira em que o mergulho sai', () => {
  let n = 0; for (let i = 20; i < AGUA.length - 20; i += 7) { const [x0, z0] = AGUA[i], [x1, z1] = BEIRA[i], l = Math.hypot(x1 - x0, z1 - z0), s = (x1 - x0) / l, c = (z1 - z0) / l, x = x1 + s * 0.6, z = z1 + c * 0.6, y = solo(x, z), a = Math.atan2(-s, c), v = alcanceDaAgua(funda, x, z, y, a); if (v === null) continue; n++; assert.ok(v <= VMAX); const d = v * tempoNoAr(y); assert.ok(funda(x + Math.sin(a) * d, z - Math.cos(a) * d), `${x} ${z}`); }
  assert.ok(n > 30, `${n}`);
});
test('da água se sai andando: o barranco sobe sem degrau alto e o pilar da ruína segura quem nada', () => {
  let ok = 0, tot = 0; const alto = []; for (let i = 24; i < AGUA.length - 24; i += 9) { const [x0, z0] = AGUA[i], [x1, z1] = BEIRA[i]; let pior = 0, a = solo(x0 - (x1 - x0) * 0.4, z0 - (z1 - z0) * 0.4); for (let k = -0.4; k <= 1.2; k += 0.02) { const h = solo(x0 + (x1 - x0) * k, z0 + (z1 - z0) * k); pior = Math.max(pior, h - a); a = h; } tot++; if (pior < 0.5) ok++; else alto.push([x0, z0]); }
  assert.ok(alto.every(([x]) => x > 540), JSON.stringify(alto)); assert.ok(ok >= tot - 2); // na ponta da alça há muro: ali vale o botão "Sair da água"
 
  assert.ok(preso(RUINA.x, RUINA.z)); assert.ok(!preso(44, -18)); assert.ok(noBarranco(44, -14) && !noBarranco(44, 0));
});
