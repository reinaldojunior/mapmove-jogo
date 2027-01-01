// As três atrações da noite no quarteirão do velódromo: torres e ciclistas de luz (velodromo-luz.js), show de drones (drones.js) e águas dançantes (aguasDancantes.js). Só contas, sem tela.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as Q from '../ecologico/quarteirao-lugares.js';
import * as B from '../ecologico/velodromo-lugares.js';
import { VOLTA } from '../ecologico/pista-conta.js';
import { CENTRO, DURA, ESCALA, FIGURAS, PASSA, PROGRAMA, QUANTOS, SOBE, momento, montar, pouso } from '../ecologico/drones.js';
import { ALTOS, BICOS, CICLO } from '../ecologico/aguasDancantes.js';
import { ALTURA, CICLISTAS, RITMO, TORRES, lampadasDaPista, ritmo } from '../ecologico/velodromo-luz.js';
import { margemPerto } from '../ecologico/sonsDoParque.js';

const perto = (P, x, z) => Q.ate(P, x, z)[0];

test('torres de refletor: fora da pista, dos caminhos e dos troncos, com a luz acima da cabeça de todo mundo', () => {
  assert.equal(TORRES.length, 4); assert.ok(ALTURA > 10);
  for (const [u, v] of TORRES) {
    const d = Math.hypot(Math.max(0, Math.abs(u) - B.VELO.reta), v), [x, z] = B.doVelo(u, v); assert.ok(d > B.VELO.raio + B.VELO.faixa + 2.5, `torre em cima da pista: ${d}`);
    for (const k of ['ANEL', 'PASSEIO_N', 'PASSEIO_S', 'ACESSO', 'TRILHA_B']) if (Q[k]) assert.ok(perto(Q[k], x, z) > 2.5, `torre no caminho ${k}`); for (const [a, b] of Q.ARVORES_L) assert.ok(Math.hypot(a - x, b - z) > 1.5, 'torre em cima de um tronco'); assert.equal(B.altoArq(u, v), null);
  }
});

test('ciclistas de luz: três, em fila, e acompanham quem pedala perto sem encostar nem disparar', () => {
  assert.equal(CICLISTAS.length, 3); assert.equal(new Set(CICLISTAS.map((c) => c.e)).size, 3); for (const c of CICLISTAS) assert.ok(c.e > 0.5 && c.e < B.VELO.faixa - 0.5);
  const roda = (ele, eu, dt = 1 / 30, T = 60) => { let v = RITMO; for (let t = 0; t < T; t += dt) { v = ritmo(v, ele.d, eu, dt); ele.d += v * dt; eu.d += eu.v * dt; assert.ok(v > 5 && v < 14.5); } return [v, eu.d - ele.d]; };
  assert.ok(Math.abs(roda({ d: 0 }, { d: VOLTA / 2, v: RITMO })[0] - RITMO) < 0.1, 'longe: ritmo de passeio'); const [v, g] = roda({ d: 15 }, { d: 0, v: 11 }); assert.ok(Math.abs(v - 11) < 0.3 && Math.abs(g) < 4, `perto: vão juntos (${v}, ${g})`);
  assert.equal(lampadasDaPista().length, 14); for (const l of lampadasDaPista()) assert.ok(l.oculta && l[1] > B.VELO.nivel + 6);
});

test('show de drones: todas as luzes trabalham, o desenho cabe no céu e o programa começa e termina no chão', () => {
  assert.deepEqual(Object.keys(FIGURAS).sort(), PROGRAMA.map(([k]) => k).sort()); for (const k of ['ciclista', 'aviaozinho', 'garca', 'ipe']) assert.ok(FIGURAS[k], k);
  for (const n of QUANTOS) for (const k in FIGURAS) { const f = montar(k, n), viu = new Set(); for (const t of [0, 2.7, 6.1, 11.3]) { let baixo = 9, acesas = 0; for (let i = 0; i < n; i++) { const [x, y, c, w] = f(i, t); assert.ok([x, y, c, w].every(Number.isFinite), `${k} ${i}`); assert.ok(Math.abs(x) < 1.35 && Math.abs(y) < 1.1, `${k} saiu do quadro`); baixo = Math.min(baixo, y); acesas += w > 0.5; viu.add(`${x.toFixed(3)} ${y.toFixed(3)}`); } assert.ok(CENTRO[1] + baixo * ESCALA > 9, `${k} desce até as árvores`); assert.ok(acesas > n * 0.85, `${k}: poucas acesas`); } assert.ok(viu.size > n * 2.2, `${k} parado ou amontoado`); }
  assert.deepEqual(momento(-1).slice(0, 2), [-1, -1]); assert.deepEqual(momento(DURA + 1).slice(0, 2), [-1, -1]); assert.deepEqual(momento(SOBE / 2).slice(0, 2), [-1, 0]); assert.equal(momento(DURA - 1)[1], -1);
  for (const n of QUANTOS) for (let i = 0; i < n; i++) { const [x, z] = pouso(i, n), [a, b, , d] = Q.PISTA_AERO; for (const [p, q] of Q.ARVORES_L) assert.ok(Math.hypot(p - x, q - z) > 1.5, 'drone pousado numa árvore'); const lado = (d[0] - a[0]) * (z - a[1]) - (d[1] - a[1]) * (x - a[0]), dentro = (d[0] - a[0]) * (b[1] - a[1]) - (d[1] - a[1]) * (b[0] - a[0]); assert.ok(lado * dentro < 0, 'drone pousado na pista dos aviões'); assert.ok(x > 620, 'drone pousado na rua'); }
  let antes = null; for (let t = 0; t < DURA; t += 0.1) { const [de, para, k, s] = momento(t); assert.ok(k >= 0 && k <= 1); if (antes && de === antes[0] && para === antes[1]) assert.ok(k >= antes[2] && s >= antes[3], 'o tempo da figura não volta'); if (antes && antes[1] !== para && antes[0] === antes[1]) assert.equal(de, antes[1]); antes = [de, para, k, s]; } assert.ok(PASSA > 3);
});

test('águas dançantes: todos os bicos dentro da lagoa, longe da margem, e cada gota tem tempo de cair', () => {
  assert.ok(BICOS.length > 30); for (const [x, z] of BICOS) { const d = margemPerto(Q.LAGOA, x, z)[0], folga = Math.min(...Q.LAGOA.map(([a, b]) => Math.hypot(a - x, b - z))); assert.equal(d, 0, `bico fora da água: ${x.toFixed(0)}, ${z.toFixed(0)}`); assert.ok(folga > 6, `bico colado na margem: ${x.toFixed(0)}, ${z.toFixed(0)} (${folga.toFixed(1)} m)`); }
  for (const k in ALTOS) assert.ok(CICLO[k] >= 2 * Math.sqrt(2 * ALTOS[k] / 9.81), k);
});

test('atrações da noite: nenhuma luz de verdade a mais e nenhuma imagem de fora', () => {
  for (const f of ['pontosDeLuz', 'velodromo-luz', 'drones', 'aguasDancantes']) { const s = readFileSync(new URL(`../ecologico/${f}.js`, import.meta.url), 'utf8'); assert.ok(!/PointLight|SpotLight|DirectionalLight|TextureLoader|fetch\(/.test(s), f); }
});

test('luz dos três caminhos: balizas e postes fora do piso, da água, dos troncos e uns dos outros, sem trecho escuro', () => {
  const L = Q.BALIZAS_L, pisos = [[Q.TRILHA_B, 0.8], [Q.ANEL, 1.35], [Q.ATALHO, 0.75], [Q.PASSEIO_N, 1.15], [Q.ACESSO, 2.8]]; assert.ok(L.length >= 40 && L.length <= 60, `${L.length} balizas`);
  for (const [x, z] of [...L, ...Q.POSTES_ACESSO]) { for (const [P, m] of pisos) assert.ok(perto(P, x, z) > m + 0.3, `luz em cima do piso em ${x},${z}`); assert.ok(Q.beira(Q.LAGOA, x, z) > 1, `luz na água em ${x},${z}`); for (const [a, b] of Q.ARVORES_L) assert.ok(Math.hypot(a - x, b - z) > 1, `luz no tronco em ${x},${z}`); }
  L.forEach(([x, z], i) => L.slice(i + 1).forEach(([a, b]) => assert.ok(Math.hypot(a - x, b - z) > 9, `balizas coladas em ${x},${z}`)));
  const luzes = [...L.map((q) => [q[0], q[1], 16]), ...Q.POSTES_TRILHA_L.map((q) => [q[0], q[1], 20]), ...Q.POSTES_ACESSO.map((q) => [q[0], q[1], 26]), ...TORRES.map(([u, v]) => [...B.doVelo(u, v), 30])];
  for (const P of [Q.TRILHA_B, Q.ANEL]) for (const [x, z] of P) { if (x < 612) continue; /* a ponta já é iluminada pelos postes da Rua da Alça */ assert.ok(luzes.some(([a, b, r]) => Math.hypot(a - x, b - z) < r), `trecho escuro em ${x.toFixed(0)},${z.toFixed(0)}`); }
});
