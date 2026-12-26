// Cidade nova (piloto de São Paulo): alternância, área, terreno, arquivos e limites. Documento: docs/graficos/arquitetura-final-piloto.md
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { modoCidade, usaCidadeNova, baixarCidade, beiraConvexa, linhaFora, terrenoDoPiloto, alturaJuntoDaPista } from '../src/cidade/index.js';
import { PistaReal } from '../src/pista.js';
import { JANELA } from '../src/percursoAjustado.js';
import { LIMITE_CALCADA } from '../src/regras.js';

const PASTA = 'public/cidade/corrida-da-virada-sp/', indice = JSON.parse(fs.readFileSync(PASTA + 'indice.json'));
const percurso = Object.values(JSON.parse(fs.readFileSync('public/percursos/corrida-da-virada-sp.json')).distancias)[0].percurso;
const pista = new PistaReal(percurso, { exagero: 0, janela: JANELA }), O = pista.paraLocal(...indice.origem);
const lerGlb = (f) => { const b = fs.readFileSync(PASTA + f), n = b.readUInt32LE(12), j = JSON.parse(b.subarray(20, 20 + n)), bin = b.subarray(28 + n); return { j, bin }; };

test('a cidade nova é o padrão só na prova que pede; ?cidade=original volta ao cenário original', () => {
  for (const q of ['', '?cidade=1', '?urbano=1', '?cidade=NOVA']) assert.equal(modoCidade(q), null, q);
  assert.equal(modoCidade('?cidade=nova'), 'nova'); assert.equal(modoCidade('?cidade=original'), 'original');
  const virada = { cidade3d: '/x/', cidadePadrao: 'nova' }, teste = { cidade3d: '/x/' }, outra = { mundo: '/y/' };
  assert.equal(usaCidadeNova(virada, null), true); assert.equal(usaCidadeNova(virada, 'nova'), true); assert.equal(usaCidadeNova(virada, 'original'), false);
  assert.equal(usaCidadeNova(teste, null), false); assert.equal(usaCidadeNova(teste, 'nova'), true);
  for (const m of [null, 'nova', 'original']) { assert.equal(usaCidadeNova(outra, m), false); assert.equal(usaCidadeNova(undefined, m), false); }
});

test('o atalho ?largar só vale com ?cidade=nova escrito no endereço, e a Virada fica fora do Desafio do Dia', () => {
  const s = fs.readFileSync('src/main.js', 'utf8');
  assert.match(s, /const LARGAR_KM = modoCidade\(\) === 'nova' \?/);
  assert.match(s, /slug: 'corrida-da-virada-sp'[\s\S]{0,500}foraDoDesafio: true/); assert.match(s, /slug: 'circuito-de-corridas-pague-menos-4-etapa-ribeirao-preto-2027-2027-06-13'[\s\S]{0,700}foraDoDesafio: true/);
  assert.equal((s.match(/foraDoDesafio: true/g) || []).length, 4); // só a Virada, Ribeirão (só 5K), a Maratona de Piracicaba (só 5K e 10K) e a Meia de São Paulo (em teste)
  assert.ok(!/desafioDeHoje\(PROVAS\)/.test(s)); // o sorteio usa a lista sem ela: o desafio das outras provas não muda
});

test('rede ruim: a cidade nova não prende a tela de carregamento nem é dada como pronta', async () => {
  const antes = globalThis.fetch; let n = 0; globalThis.fetch = () => { n++; return new Promise(() => {}); };
  try { await assert.rejects(baixarCidade('/teste-pendurado/', 30), /demorou/); await assert.rejects(baixarCidade('/teste-pendurado/', 30), /demorou/); assert.equal(n, 1); } // o segundo pedido espera o mesmo download
  finally { globalThis.fetch = antes; }
});

test('só a Corrida da Virada tem cidade nova', () => {
  const s = fs.readFileSync('src/main.js', 'utf8'), provas = s.slice(s.indexOf('const PROVAS'), s.indexOf('\n];', s.indexOf('const PROVAS')));
  assert.equal((provas.match(/cidade3d: '\/cidade\//g) || []).length, 1);
  // o nome da cidade (menu, carregamento, cartão) não pode ser trocado pelo endereço dos arquivos, nem aparecer duas vezes na ficha
  for (const ficha of provas.split(/\{ slug: /).slice(1)) { const nomes = ficha.match(/\bcidade: '[^']*'/g) || []; assert.equal(nomes.length, 1, ficha.slice(0, 60)); assert.ok(!nomes[0].includes('/'), ficha.slice(0, 60)); }
  assert.match(provas, /slug: 'corrida-da-virada-sp'[\s\S]{0,400}cidade3d: '\/cidade\/corrida-da-virada-sp\/'/);
});

test('a área fica no trecho autorizado: até 150 m da pista e uma passagem só', () => {
  const beira = beiraConvexa(indice.area.map(([x, z]) => [O.x + x, O.z + z])), dentro = [];
  for (let s = 0; s < pista.total; s += 5) { const q = pista.em(s); if (beira(q.x, q.z) > 0) dentro.push(s); }
  assert.equal(dentro[dentro.length - 1] - dentro[0], (dentro.length - 1) * 5, 'a pista passa uma vez só');
  assert.ok(dentro.length * 5 < 600 && dentro.length * 5 > 440, `${dentro.length * 5} m`);
  for (const [x, z] of indice.area) assert.ok(pista.pertoDe(O.x + x, O.z + z).dist <= 150);
});

test('linhaFora corta na beira da área e não perde o que está fora', () => {
  const q = beiraConvexa([[0, 0], [10, 0], [10, 10], [0, 10]]), r = linhaFora([[-20, 5], [30, 5]], (x, z) => q(x, z) > 0);
  assert.equal(r.length, 2); assert.ok(Math.abs(r[0].at(-1)[0]) < 0.01 && Math.abs(r[1][0][0] - 10) < 0.01);
  assert.deepEqual(linhaFora([[-20, 50], [30, 50]], (x, z) => q(x, z) > 0), [[[-20, 50], [30, 50]]]);
});

test('o terreno passa pela altura da pista, encosta no relevo antigo e não herda os morros falsos', () => {
  const area = [[-60, -60], [60, -60], [60, 60], [-60, 60]], beira = beiraConvexa(area), antiga = (x, z) => (Math.abs(x) < 14 ? -2.4 : 15 * Math.sin(x / 9) ** 2); // (rebaixado ao lado da pista, como nas ladeiras)
  const h = terrenoDoPiloto({ caixa: [-60, -60, 60, 60], beira, alturaAntiga: antiga, alturaPista: () => 0, distPista: (x) => Math.abs(x), amostrasPista: [[0, -50, 0], [0, 0, 0], [0, 50, 0]], ruas: [], vale: [], desce: 0 });
  assert.equal(h(0, 10), 0); assert.equal(h(5, -20), 0);
  assert.ok(Math.abs(h(30, 0)) < 5, 'miolo liso'); assert.ok(Math.abs(h(60, 0) - antiga(60, 0)) < 1.5, 'sem degrau na emenda');
});

test('nenhum volume entra na calçada jogável, salvo monumento intacto', () => {
  let pior = 0; const perto = [];
  for (const b of indice.blocos) {
    const { j, bin } = lerGlb(b.arquivo), a = j.meshes[0].primitives[0].attributes, vista = (k) => j.bufferViews[j.accessors[k].bufferView], P = vista(a.POSITION), I = vista(a._INFO);
    for (let i = 0; i < j.accessors[a.POSITION].count; i++) {
      const camada = bin.readUInt16LE(I.byteOffset + i * 4), predio = bin.readUInt16LE(I.byteOffset + i * 4 + 2); if (camada !== 8 || !predio) continue;
      const x = O.x + b.centro[0] + bin.readInt16LE(P.byteOffset + i * 8) / 100, z = O.z + b.centro[1] + bin.readInt16LE(P.byteOffset + i * 8 + 4) / 100, d = pista.pertoDe(x, z, 40).dist;
      if (d < LIMITE_CALCADA) perto.push([predio, +d.toFixed(2)]); pior = Math.max(pior, predio);
    }
  }
  assert.equal(pior <= indice.assentos.length, true);
  const donos = new Set(perto.map(([p]) => p)); for (const p of donos) assert.equal(indice.assentos[p - 1].ref, 'alto', `prédio ${p} na calçada: ${JSON.stringify(perto.find((q) => q[0] === p))}`);
  const mon = indice.interferencias.filter((q) => q.monumento); assert.ok(mon.length <= 1 && mon.every((q) => q.recuo_m === undefined), 'monumento nunca é recuado');
});

test('limites da etapa: um desenho por bloco, triângulos e download', () => {
  assert.ok(indice.blocos.length <= 40); assert.ok(indice.blocos.reduce((t, b) => t + b.triangulos, 0) <= 150000);
  assert.ok(fs.readdirSync(PASTA).reduce((t, f) => t + fs.statSync(PASTA + f).size, 0) <= 6 * 1048576);
  for (const b of indice.blocos) assert.equal(lerGlb(b.arquivo).j.meshes[0].primitives.length, 1);
});

test('calçada em ladeira segue a pista; na quina fica entre as alturas dos dois lados', () => {
  const am = []; for (let s = 0; s <= 100; s++) am.push(s <= 50 ? [s, 0, s * 0.1, s] : [50, s - 50, s * 0.1, s]); // reta, quina de 90° e reta, a 10%
  const perto = (x, z) => { let m = Infinity, r; for (const [a, b, y, s] of am) { const d = Math.hypot(a - x, b - z); if (d < m) { m = d; r = { d, s, y }; } } return r; }, h = alturaJuntoDaPista({ amostras: am, perto });
  assert.equal(h(20, 0), 2); assert.ok(Math.abs(h(20, 7) - 2) < 0.02); assert.ok(Math.abs(h(43, 7) - 5) < 0.1, `${h(43, 7)}`);
});
