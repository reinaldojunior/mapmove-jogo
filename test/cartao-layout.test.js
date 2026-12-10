import test from 'node:test';
import assert from 'node:assert/strict';
import { projecaoDoPercurso, marcosKm, perfilAltitude, kmCartao, paceCartao, dataDoSlug, nomeCurto, caberTexto, ladoDoRotulo, LIMITES_MAPA, CORES } from '../src/cartaoLayout.js';

test('percurso projetado fica dentro dos limites da arte, em qualquer formato', () => {
  const formas = {
    reta: Array.from({ length: 200 }, (_, i) => [i * 50, 0]),
    vaiVolta: Array.from({ length: 200 }, (_, i) => [i < 100 ? i * 30 : (200 - i) * 30, i < 100 ? 0 : 40]),
    volta: Array.from({ length: 360 }, (_, i) => [Math.cos(i / 57.3) * 2000, Math.sin(i / 57.3) * 900]),
    ponto: [[5, 5], [5, 5]]
  };
  for (const [nome, pts] of Object.entries(formas)) {
    const { f } = projecaoDoPercurso(pts);
    for (const p of pts) {
      const [x, y] = f(p);
      assert.ok(Number.isFinite(x) && Number.isFinite(y), nome);
      assert.ok(x >= LIMITES_MAPA[0] - 1 && x <= LIMITES_MAPA[2] + 1 && y >= LIMITES_MAPA[1] - 1 && y <= LIMITES_MAPA[3] + 1, `${nome}: ${x},${y}`);
    }
  }
});

test('marcos de km: 1 km nas curtas, 2 km nas médias, 5 km nas longas, sem colar na chegada', () => {
  const s = (total) => Array.from({ length: Math.round(total / 10) + 1 }, (_, i) => i * 10);
  assert.deepEqual(marcosKm(s(5000)).map((m) => m.km), [1, 2, 3, 4]);
  assert.deepEqual(marcosKm(s(10000)).map((m) => m.km), [2, 4, 6, 8]);
  assert.deepEqual(marcosKm(s(21097)).map((m) => m.km), [5, 10, 15, 20]);
  assert.deepEqual(marcosKm(s(42195)).map((m) => m.km), [5, 10, 15, 20, 25, 30, 35, 40]);
  const st = s(5000);
  for (const m of marcosKm(st)) assert.ok(Math.abs(st[m.i] - m.km * 1000) <= 10);
});

test('perfil de altimetria normalizado entre 0 e 1 e sem serrote em terreno plano', () => {
  const s = Array.from({ length: 101 }, (_, i) => i * 50), e = s.map((v) => 500 + Math.sin(v / 800) * 40);
  const p = perfilAltitude(s, e, 50);
  assert.equal(p.length, 50);
  assert.ok(p.every(([t, v]) => t >= 0 && t <= 1 && v >= 0 && v <= 1));
  const plano = perfilAltitude(s, s.map(() => 600), 20);
  assert.ok(plano.every(([, v]) => Math.abs(v - 0.5) < 1e-9));
  assert.deepEqual(perfilAltitude([], []), []);
});

test('textos do cartão', () => {
  assert.equal(kmCartao(5000), '5,00');
  assert.equal(kmCartao(21097), '21,1');
  assert.equal(paceCartao(292), '4’52”');
  assert.equal(paceCartao(0), '--');
  assert.equal(paceCartao(Infinity), '--');
  assert.equal(dataDoSlug('1-meia-maratona-de-indaiatuba-2026-12-13'), '13 DEZ 2026');
  assert.equal(dataDoSlug('vikings-run-2027-2027-01-23'), '23 JAN 2027');
  assert.equal(dataDoSlug('sem-data'), '');
  assert.equal(nomeCurto('Rafael de Souza Lima'), 'RAFAEL LIMA');
  assert.equal(nomeCurto('ana'), 'ANA');
  assert.equal(nomeCurto('alguem@exemplo.com'), '');
  assert.equal(nomeCurto(''), '');
});

test('caberTexto reduz a fonte e, no limite, corta com reticências', () => {
  const medir = (t, tam) => t.length * tam * 0.5;
  assert.deepEqual(caberTexto('ABC', 100, 40, 20, medir), { texto: 'ABC', tamanho: 40 });
  assert.equal(caberTexto('ABCDEFGHIJ', 150, 40, 20, medir).tamanho, 30);
  const longo = caberTexto('A'.repeat(40), 150, 40, 20, medir);
  assert.ok(longo.texto.endsWith('…') && medir(longo.texto, longo.tamanho) <= 150);
});

test('rótulo troca de lado quando bate em quem corre ou sai da arte', () => {
  const heroi = [[400, 150, 280, 720]];
  assert.equal(ladoDoRotulo(200, 500, 120, 28, heroi), 'dir');
  assert.equal(ladoDoRotulo(380, 500, 120, 28, heroi), 'esq');
  assert.equal(ladoDoRotulo(1000, 300, 120, 28, []), 'esq');
});

test('as duas cores do traçado existem com o que o desenho usa', () => {
  for (const c of Object.values(CORES)) for (const k of ['traco', 'brilho', 'glow', 'meio', 'nucleo', 'perfil', 'perfilRgb', 'ruas', 'ruaOp']) assert.ok(c[k] != null, k);
});

test('modelos da arte: só os conhecidos, o resto vira o mapa', async () => {
  const { MODELOS, modeloValido } = await import('../src/cartaoLayout.js');
  assert.deepEqual(Object.keys(MODELOS), ['mapa', 'chegada', 'percurso', 'medalha']);
  assert.equal(MODELOS.medalha.cores, false);
  for (const m of Object.keys(MODELOS)) assert.equal(modeloValido(m), m);
  for (const m of [null, '', 'toString', '__proto__', 'outro']) assert.equal(modeloValido(m), 'mapa');
});

test('nome da prova quebrado em linhas: cabe na largura e no número de linhas', async () => {
  const { quebrarLinhas } = await import('../src/cartaoLayout.js');
  const medir = (t, tam) => t.length * tam * 0.5;
  const curto = quebrarLinhas('Meia de Indaiatuba', 440, 84, 52, 4, medir);
  assert.equal(curto.tamanho, 84);
  assert.deepEqual(curto.linhas, ['Meia de', 'Indaiatuba']);
  assert.ok(curto.linhas.every((l) => medir(l, 84) <= 440));
  const longo = quebrarLinhas('Corrida Internacional de São Silvestre Edição Especial Comemorativa', 440, 84, 52, 4, medir);
  assert.ok(longo.linhas.length <= 4 && longo.tamanho >= 52);
  assert.ok(longo.linhas.every((l) => medir(l, longo.tamanho) <= 440), JSON.stringify(longo));
  const enorme = quebrarLinhas('Supercalifragilisticexpialidocious '.repeat(8), 300, 84, 52, 2, medir);
  assert.ok(enorme.linhas.length <= 2);
  assert.ok(enorme.linhas.every((l) => medir(l, 52) <= 300));
  assert.ok(enorme.linhas[enorme.linhas.length - 1].endsWith('…'));
});

test('nome dividido nas duas metades da faixa, com larguras parecidas', async () => {
  const { dividirEmDois } = await import('../src/cartaoLayout.js');
  const medir = (t) => t.length;
  assert.deepEqual(dividirEmDois('MEIA MARATONA DE INDAIATUBA', medir), ['MEIA MARATONA', 'DE INDAIATUBA']);
  assert.deepEqual(dividirEmDois('MARATONA', medir), ['MARATONA', '']);
  assert.deepEqual(dividirEmDois('', medir), ['', '']);
});
