// Museu, convivência, aeromodelismo e campos do Taquaral: medidas, lugares e o que não pode ficar no caminho de quem corre.
import { test } from 'node:test'; import assert from 'node:assert/strict'; import { readFileSync } from 'node:fs';
import { REDONDO, PAVILHOES, LAJE, PATIO, CARRO, ARVORES as ARV_MUSEU } from '../taquaral/museu.js';
import { CONTORNO, CERCA, FAIXA_FORA, SEM_SEBE, TERRA, ARVORES as ARV_NO, AREA as AREA_NO } from '../taquaral/convivencia.js';
import { camposDoMapa, riscos, doCampo, noCampo, criaVias, ajustaSociety, ARVORES as ARV_CAMPOS, CERCA_GRAMADO, GRAMADO, PELADA, AMERICANO } from '../taquaral/campos.js';
import { quadrasDoMapa } from '../taquaral/quadras.js'; import { noPoligono } from '../taquaral/mundo.js'; import { PISTA } from '../taquaral/voo.js';
const ler = () => JSON.parse(readFileSync(new URL('../public/taquaral/parque.json', import.meta.url))), D = ler(), via = criaVias(D);
const perto = ([x, z], [a, b]) => Math.hypot(x - a, z - b);

test('museu: pátio aberto com quase metade do anel, prédios e carro dentro do parque', () => {
  const k = REDONDO.dentro / (REDONDO.fora + REDONDO.beiral); assert.ok(k > 0.4 && k < 0.6, `abertura ${k}`); assert.ok(REDONDO.h > 2.5, 'beiral acima da cabeça');
  for (const p of [...PAVILHOES.flat(), ...LAJE]) assert.ok(noPoligono(...p, D.limite));
  for (const P of PAVILHOES) for (const [x, z] of P) assert.ok(Math.hypot(x - REDONDO.x, z - REDONDO.z) > REDONDO.fora, 'pavilhão fora do anel');
  assert.ok(noPoligono(CARRO[0], CARRO[1], PATIO), 'carro no asfalto');
});
test('museu: uma árvore no pátio e nenhuma nascendo em prédio ou no asfalto', () => {
  const noPatio = ARV_MUSEU.filter(([x, z]) => Math.hypot(x - REDONDO.x, z - REDONDO.z) < REDONDO.fora + REDONDO.beiral); assert.equal(noPatio.length, 1);
  for (const [x, z, , f] of ARV_MUSEU) { assert.ok(!PAVILHOES.some((p) => noPoligono(x, z, p)), `${x},${z} em pavilhão`); assert.ok(!noPoligono(x, z, PATIO), `${x},${z} no asfalto`); assert.notEqual(f, 4, 'sem florida perto do museu'); }
});
test('convivência: grade contínua, sem cerca viva por cima e com calçada do lado de fora', () => {
  assert.equal(FAIXA_FORA.length, CERCA.length - 1); for (const p of CERCA.slice(1, -1)) assert.ok(noPoligono(...p, SEM_SEBE), `${p} fora da faixa sem cerca viva`);
  for (const [x, z] of ARV_NO) { assert.ok(noPoligono(x, z, AREA_NO), `${x},${z}`); assert.ok(!noPoligono(x, z, CONTORNO), `árvore dentro do prédio: ${x},${z}`); }
  for (const [p, w] of TERRA) assert.ok(p.length >= 1 && w > 1 && w < 12);
});
test('aeromodelismo: nenhuma árvore em cima do anel', () => { for (const [x, z] of ARV_NO) assert.ok(perto([x, z], [PISTA.x, PISTA.z]) > PISTA.fora, `${x},${z}`); });
test('campos: os cinco do mapa, com riscos dentro do campo e o gramado sem riscos', () => {
  const L = camposDoMapa(D); assert.equal(L.length, 5); assert.equal(L.filter((q) => q.joga).length, 1); assert.equal(L.filter((q) => q.am).length, 1); assert.equal(L.filter((q) => q.limpo).length, 1);
  for (const q of L) { const R = riscos(q); if (q.limpo) { assert.equal(R.length, 0); assert.ok(perto([q.x, q.z], GRAMADO) < 5); continue; } assert.ok(R.length > 5); for (const [p] of R) for (const [u, v] of p) assert.ok(Math.abs(u) <= q.a + 0.02 && Math.abs(v) <= q.b + 0.02, `risco fora: ${u},${v}`); }
  assert.ok(perto(PELADA, AMERICANO) > 50);
});
test('campos: ida e volta entre o campo e o mapa', () => { for (const q of camposDoMapa(D)) { const [u, v] = noCampo(q, ...doCampo(q, 12.5, -7)); assert.ok(Math.abs(u - 12.5) < 1e-9 && Math.abs(v + 7) < 1e-9); } });
test('society: encolhe em volta do próprio centro e continua sendo achado', () => {
  const E = ler(), a = quadrasDoMapa(E).find((q) => q.tipo === 'society'); ajustaSociety(E); const b = quadrasDoMapa(E).find((q) => q.tipo === 'society');
  assert.ok(Math.abs(b.l / a.l - 0.855) < 0.01 && Math.abs(b.w / a.w - 0.68) < 0.01, `${b.l} x ${b.w}`); assert.ok(perto([a.x, a.z], [b.x, b.z]) < 0.3); assert.equal(quadrasDoMapa(E).length, 19);
});
test('campos: árvores e cerca do gramado não fecham caminho', () => {
  for (const [x, z, r] of ARV_CAMPOS) { assert.ok(!via(x, z, 1.5), `árvore na via: ${x},${z}`); assert.ok(r > 1.5 && r < 3.2); }
  for (const T of CERCA_GRAMADO) for (let i = 0; i + 1 < T.length; i++) for (let k = 0; k <= 10; k++) assert.ok(!via(T[i][0] + (T[i + 1][0] - T[i][0]) * k / 10, T[i][1] + (T[i + 1][1] - T[i][1]) * k / 10), `cerca na via em ${T[i]}`);
  for (let i = 0; i + 1 < CERCA_GRAMADO.length; i++) assert.ok(perto(CERCA_GRAMADO[i].at(-1), CERCA_GRAMADO[i + 1][0]) > 2, 'passagem aberta');
});
