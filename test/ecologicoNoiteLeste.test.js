// As três atrações da noite no quarteirão do velódromo: torres e ciclistas de luz (velodromo-luz.js), show de drones (drones.js) e águas dançantes (aguasDancantes.js). Só contas, sem tela.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as Q from '../ecologico/quarteirao-lugares.js';
import * as B from '../ecologico/velodromo-lugares.js';
import { VOLTA } from '../ecologico/pista-conta.js';
import { CENTRO, DURA, ESCALA, MENOR, PASSA, PROGRAMA, QUANTOS, SOBE, VAGAS, cabe, momento, pouso } from '../ecologico/drones.js';
import { FIGURAS, MEXE, TIPO, letreiro, montar } from '../ecologico/drones-figuras.js';
import { BOMBAS, LEQUES, PERIODO, RAIOS, RASTRO, SUBIDA } from '../ecologico/fogosDoShow.js';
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
  assert.deepEqual(Object.keys(FIGURAS), PROGRAMA.map(([k]) => k), 'os desenhos contam com a ordem do programa'); assert.ok(!Object.keys(FIGURAS).some((k) => /cicl|bici|drag/.test(k)), 'o dono não quer bicicleta nem dragão'); assert.ok(QUANTOS[0] >= 9000 && QUANTOS[0] > QUANTOS[1] && QUANTOS[1] > QUANTOS[2], 'show de milhares de luzes');
  for (const n of QUANTOS) for (const k in FIGURAS) { const M = montar(FIGURAS[k](2027), n), viu = new Set(); assert.equal(M.a.length, n * 4); assert.ok(M.a.every(Number.isFinite) && M.c.every(Number.isFinite), k); let soltas = 0;
    for (let i = 0; i < n; i++) { const tipo = M.a[i * 4 + 3], [x, y] = [M.perto[i * 2], M.perto[i * 2 + 1]]; assert.ok(Object.values(TIPO).includes(tipo), `${k}: parte ${tipo}`); assert.ok(Math.abs(x) < 1.9 && y > -1.1 && y < 1.45, `${k} saiu do quadro: ${x}, ${y}`); assert.ok(CENTRO[1] + y * ESCALA > 9, `${k} desce até as árvores`); soltas += tipo === TIPO.brilho; for (let c = 0; c < 3; c++) assert.ok(M.c[i * 4 + c] >= 0 && M.c[i * 4 + c] <= 1.35, `${k}: cor`); viu.add([...[0, 1, 2, 3].map((j) => M.a[i * 4 + j].toFixed(4)), M.c[i * 4 + 3].toFixed(3)].join()); }
    assert.ok(soltas < n * 0.1, `${k}: ${soltas} luzes sem desenho`); assert.ok(viu.size > n * 0.9, `${k}: luzes amontoadas`); }
  assert.equal(cabe(150, 50, 16 / 9), ESCALA); assert.equal(cabe(20, 50, 1), MENOR); for (const d of [100, 112, 140, 200]) for (const k in FIGURAS) { const M = montar(FIGURAS[k](2027), QUANTOS[1]); let meia = 0; for (let i = 0; i < M.perto.length; i += 2) meia = Math.max(meia, Math.abs(M.perto[i])); assert.ok(meia * cabe(d, 66, 390 / 844) < d * Math.tan(33 * Math.PI / 180) * 390 / 844, `${k} a ${d} m não cabe no celular em pé`); }
  for (const ano of [2028, 2034, 2056, 2079, 2100]) assert.ok(montar(letreiro(ano), QUANTOS[1]).a.every(Number.isFinite), `ano ${ano}`); assert.ok(!/\$\{|NaN|undefined/.test(MEXE));
  assert.deepEqual(momento(-1).slice(0, 2), [-1, -1]); assert.deepEqual(momento(DURA + 1).slice(0, 2), [-1, -1]); assert.deepEqual(momento(SOBE / 2).slice(0, 2), [-1, 0]); assert.equal(momento(DURA - 1)[1], -1);
  for (let i = 0; i < VAGAS * 2; i++) { const [x, z] = pouso(i), [a, b, , d] = Q.PISTA_AERO; for (const [p, q] of Q.ARVORES_L) assert.ok(Math.hypot(p - x, q - z) > 1.5, 'drone pousado numa árvore'); const lado = (d[0] - a[0]) * (z - a[1]) - (d[1] - a[1]) * (x - a[0]), dentro = (d[0] - a[0]) * (b[1] - a[1]) - (d[1] - a[1]) * (b[0] - a[0]); assert.ok(lado * dentro < 0, 'drone pousado na pista dos aviões'); assert.ok(x > 620, 'drone pousado na rua'); }
  let antes = null; for (let t = 0; t < DURA; t += 0.1) { const [de, para, k, s] = momento(t); assert.ok(k >= 0 && k <= 1); if (antes && de === antes[0] && para === antes[1]) assert.ok(k >= antes[2] && s >= antes[3], 'o tempo da figura não volta'); if (antes && antes[1] !== para && antes[0] === antes[1]) assert.equal(de, antes[1]); antes = [de, para, k, s]; } assert.ok(PASSA > 3);
});

test('fogos do show: saem da água, têm tempo de subir e apagar, e o céu não pesa', () => {
  for (const [x, z] of LEQUES) assert.ok(Q.beira(Q.LAGOA, x, z) < -2, `leque fora da água: ${x}, ${z}`); assert.ok(PERIODO - SUBIDA > 3); for (const i of [0, 1, 2]) assert.ok(BOMBAS[i] * RAIOS[i] * RASTRO[i] < 12000); assert.ok(BOMBAS[2] * RAIOS[2] * RASTRO[2] < 1000);
});

test('águas dançantes: todos os bicos dentro da lagoa, longe da margem, e cada gota tem tempo de cair', () => {
  assert.ok(BICOS.length > 30); for (const [x, z] of BICOS) { const d = margemPerto(Q.LAGOA, x, z)[0], folga = Math.min(...Q.LAGOA.map(([a, b]) => Math.hypot(a - x, b - z))); assert.equal(d, 0, `bico fora da água: ${x.toFixed(0)}, ${z.toFixed(0)}`); assert.ok(folga > 6, `bico colado na margem: ${x.toFixed(0)}, ${z.toFixed(0)} (${folga.toFixed(1)} m)`); }
  for (const k in ALTOS) assert.ok(CICLO[k] >= 2 * Math.sqrt(2 * ALTOS[k] / 9.81), k);
});

test('atrações da noite: nenhuma luz de verdade a mais e nenhuma imagem de fora', () => {
  for (const f of ['pontosDeLuz', 'velodromo-luz', 'drones', 'drones-figuras', 'fogosDoShow', 'aguasDancantes']) { const s = readFileSync(new URL(`../ecologico/${f}.js`, import.meta.url), 'utf8'); assert.ok(!/PointLight|SpotLight|DirectionalLight|TextureLoader|fetch\(/.test(s), f); }
});

test('luz dos três caminhos: balizas e postes fora do piso, da água, dos troncos e uns dos outros, sem trecho escuro', () => {
  const L = Q.BALIZAS_L, pisos = [[Q.TRILHA_B, 0.8], [Q.ANEL, 1.35], [Q.ATALHO, 0.75], [Q.PASSEIO_N, 1.15], [Q.ACESSO, 2.8]]; assert.ok(L.length >= 40 && L.length <= 60, `${L.length} balizas`);
  for (const [x, z] of [...L, ...Q.POSTES_ACESSO]) { for (const [P, m] of pisos) assert.ok(perto(P, x, z) > m + 0.3, `luz em cima do piso em ${x},${z}`); assert.ok(Q.beira(Q.LAGOA, x, z) > 1, `luz na água em ${x},${z}`); for (const [a, b] of Q.ARVORES_L) assert.ok(Math.hypot(a - x, b - z) > 1, `luz no tronco em ${x},${z}`); }
  L.forEach(([x, z], i) => L.slice(i + 1).forEach(([a, b]) => assert.ok(Math.hypot(a - x, b - z) > 9, `balizas coladas em ${x},${z}`)));
  const luzes = [...L.map((q) => [q[0], q[1], 16]), ...Q.POSTES_TRILHA_L.map((q) => [q[0], q[1], 20]), ...Q.POSTES_ACESSO.map((q) => [q[0], q[1], 26]), ...TORRES.map(([u, v]) => [...B.doVelo(u, v), 30])];
  for (const P of [Q.TRILHA_B, Q.ANEL]) for (const [x, z] of P) { if (x < 612) continue; /* a ponta já é iluminada pelos postes da Rua da Alça */ assert.ok(luzes.some(([a, b, r]) => Math.hypot(a - x, b - z) < r), `trecho escuro em ${x.toFixed(0)},${z.toFixed(0)}`); }
});
