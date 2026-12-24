// Prédios comuns da Corrida da Virada com ?cidade=nova (src/cidade/fachadas.js). Documento: docs/graficos/fachadas.md
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { montarFachadas, mapaCalcado, luzNoChao, tipoDoPredio, bairroEm, dentro, RECUO_MIN } from '../src/cidade/fachadas.js';
import { ANDARES, CAMADA } from '../src/cidade/fachadasArte.js';
import { PistaReal } from '../src/pista.js';
import { JANELA } from '../src/percursoAjustado.js';

const ler = (f) => JSON.parse(fs.readFileSync(f)), percurso = Object.values(ler('public/percursos/corrida-da-virada-sp.json').distancias)[0].percurso;
const pista = new PistaReal(percurso, { exagero: 0, janela: JANELA }), indice = ler('public/cidade/corrida-da-virada-sp/indice.json');
const pertoDe = (x, z) => { const p = pista.pertoDe(x, z), e = pista.em(p.s); return { dist: p.dist, x: e.x, z: e.z }; };
// os prédios do mapa, com a mesma regra de src/main.js (nada com canto a menos de 9 m do eixo), em chão plano
const lista = ler('public/osm/corrida-da-virada-sp.json').predio.map((b) => { const pts = b.p.map(([a, c]) => { const q = pista.paraLocal(a, c); return [q.x, q.z]; }), d = pts.map(([x, z]) => pista.pertoDe(x, z)), i = d.reduce((m, q, k) => (q.dist < d[m].dist ? k : m), 0); return { aneis: [pts], fundo: -1, rua: 0, h: b.h || (b.n || 2) * 3.2, t: b.t, s: d[i].s, dist: d[i].dist }; }).filter((b) => b.dist >= 9 && b.aneis[0].length > 3);
const r = montarFachadas(lista, { pertoDe });

test('prova inteira: todos os prédios do mapa, sem número inválido, dentro do orçamento', () => {
  assert.ok(r.conta.predios > 6000, `${r.conta.predios}`); assert.ok(r.geometrias.length <= 180, `${r.geometrias.length} desenhos`);
  const tri = r.geometrias.reduce((t, g) => t + g.index.count / 3, 0); assert.ok(tri < 640000, `${tri} triângulos`);
  for (const g of r.geometrias) { assert.ok(g.attributes.position.array.every(Number.isFinite)); assert.ok(g.attributes.aVao.array.every(Number.isFinite)); for (let i = 0; i < g.attributes.aTipo.count; i++) assert.ok(g.attributes.aTipo.getX(i) < CAMADA.total); }
});

test('nada (parede, marquise, toldo, sacada, cornija) passa do recuo em direção à pista', () => {
  let menor = 1e9; for (const g of r.geometrias) { const P = g.attributes.position; for (let i = 0; i < P.count; i++) { const d = pista.pertoDe(P.getX(i), P.getZ(i), 60)?.dist ?? 99; if (d < menor) menor = d; } }
  assert.ok(menor >= RECUO_MIN - 0.02, `a ${menor.toFixed(2)} m do eixo`);
});

test('as paredes olham para fora: um passo para fora da fachada não cai dentro do próprio prédio', () => {
  const q = [[0, 0], [20, 0], [20, 12], [0, 12]];
  for (const p of [q, q.slice().reverse()]) { // o mapa traz contornos nos dois sentidos
    const g = montarFachadas([{ aneis: [p], fundo: 0, rua: 0, h: 20, s: 9000, dist: 200 }], { pertoDe: () => ({ dist: 200, x: 0, z: 0 }) }).geometrias[0], P = g.attributes.position, N = g.attributes.normal, I = g.index.array;
    for (let k = 0; k < I.length; k += 3) { const [a, b, c] = [I[k], I[k + 1], I[k + 2]], n = [N.getX(a), N.getY(a), N.getZ(a)]; if (Math.abs(n[1]) > 0.5) continue; const fachada = P.getY(c) < 20.6, x = (P.getX(a) + P.getX(b) + P.getX(c)) / 3 + n[0] * 0.3, z = (P.getZ(a) + P.getZ(b) + P.getZ(c)) / 3 + n[2] * 0.3; if (fachada) assert.ok(!dentro(x, z, q)); // (a casa de máquinas fica em cima)
      const u = [P.getX(b) - P.getX(a), P.getY(b) - P.getY(a), P.getZ(b) - P.getZ(a)], v = [P.getX(c) - P.getX(a), P.getY(c) - P.getY(a), P.getZ(c) - P.getZ(a)]; assert.ok((u[1] * v[2] - u[2] * v[1]) * n[0] + (u[0] * v[1] - u[1] * v[0]) * n[2] > 0, 'triângulo virado para dentro'); }
  }
});

test('vãos e andares inteiros em cada fachada: nenhuma janela cortada na quina', () => {
  const g = montarFachadas([{ aneis: [[[0, 0], [20, 0], [20, 12], [0, 12]]], fundo: 0, rua: 0, h: 31, tipo: 'antigo', s: 9000, dist: 100 }], { pertoDe: () => ({ dist: 100, x: 0, z: 0 }) }).geometrias[0], V = g.attributes.aVao, T = g.attributes.aTipo;
  let n = 0; for (let i = 0; i < V.count; i++) if (T.getX(i) === CAMADA.antigo) { n++; assert.ok(Math.abs(V.getX(i) - Math.round(V.getX(i))) < 1e-4 && Math.abs(V.getY(i) - Math.round(V.getY(i))) < 1e-4); } assert.equal(n, 16);
});

test('na ladeira cada loja assenta na altura da rua dela, e duas iguais não ficam lado a lado', () => {
  const g = montarFachadas([{ aneis: [[[0, 10], [42, 10], [42, 30], [0, 30]]], fundo: -4, rua: 0, h: 20, tipo: 'antigo', s: 9000, dist: 10 }], { pertoDe: (x, z) => ({ dist: Math.abs(z), x, z: 0 }), chao: (x) => -x * 0.1 }).geometrias[0], P = g.attributes.position, V = g.attributes.aVao, T = g.attributes.aTipo, lojas = new Map();
  for (let i = 0; i < P.count; i += 4) if (T.getX(i) >= CAMADA.lojas && Math.abs(P.getZ(i) - 10) < 0.01 && Math.abs(P.getZ(i + 1) - 10) < 0.01) { const x = (P.getX(i) + P.getX(i + 1)) / 2, topo = Math.max(...[0, 1, 2, 3].map((k) => P.getY(i + k))); lojas.set(Math.floor(Math.min(V.getX(i), V.getX(i + 1)) + 0.01), 1); assert.ok(Math.abs(topo - (-x * 0.1 + 4.2)) < 0.25, `loja em x=${x.toFixed(1)} com topo ${topo.toFixed(2)}`); }
  assert.equal(lojas.size, 10);
});

test('o tipo do prédio combina com o bairro, e todo tipo tem desenho', () => {
  assert.equal(bairroEm(100), 'paulista'); assert.equal(bairroEm(9000), 'centro'); assert.equal(bairroEm(15300), 'paulista');
  assert.equal(tipoDoPredio({ h: 6, area: 150 }, 'bairro', 0.5), 'sobrado'); assert.equal(tipoDoPredio({ h: 100, area: 900 }, 'paulista', 0), 'torre'); assert.equal(tipoDoPredio({ h: 20, area: 500 }, 'centro', 0), 'antigo');
  for (const k of Object.keys(r.conta.tipos)) assert.ok(ANDARES[k], k);
});

test('o piloto guarda os contornos dos prédios no indice.json, cada um com o seu piso', () => {
  assert.ok(indice.predios.length > 150); for (const p of indice.predios) { assert.ok(indice.assentos[p.k - 1], `${p.k}`); assert.ok(p.h > (p.h0 || 0)); assert.ok(p.p.every((a) => a.length >= 3)); }
});

test('entre os prédios é cimento; parque do mapa continua verde e longe de prédio também', () => {
  const casa = [[0, 0], [10, 0], [10, 10], [0, 10]], parque = [[14, 0], [34, 0], [34, 20], [14, 20]], c = mapaCalcado([casa, [[200, 200], [210, 200], [210, 210]]], [parque]), em = (x, z) => c.dados[Math.floor((z - c.info[1]) / 4) * c.W + Math.floor((x - c.info[0]) / 4)];
  assert.equal(em(-6, 5), 255); assert.equal(em(24, 10), 0); assert.equal(em(100, 100), 0);
});

test('a luz das vitrines fica no chão e some a 4,5 m delas', () => {
  const [m, ...mais] = luzNoChao(r.luzes, () => 0); assert.ok(r.luzes.length > 200 && mais.length < 30); const c = m.geometry.attributes.color, p = m.geometry.attributes.position;
  assert.ok(p.array.every(Number.isFinite)); for (let i = 0; i < c.count; i += 4) { assert.equal(c.getX(i + 3), 0); assert.ok(c.getX(i) > 0.3 && c.getX(i) <= 1); assert.ok(Math.abs(p.getY(i) - 0.1) < 1e-6); }
});
