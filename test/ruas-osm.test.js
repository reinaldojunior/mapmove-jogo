// Etapa 4a: novo desenho das ruas (só dados; o jogo ainda não usa). Geometria e regras da corrida.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { larguraAresta, poligonoTriangulos, faixaTriangulos, cruzamentos, montarRede, densificar } from '../scripts/percurso/ruas-geometria.mjs';
import { desenharDistancia } from '../scripts/percurso/exportar-ruas.mjs';

const area = (t) => Math.abs((t[1][0] - t[0][0]) * (t[2][1] - t[0][1]) - (t[2][0] - t[0][0]) * (t[1][1] - t[0][1])) / 2;

test('largura: OSM width > lanes × 3,3 m > padrão da categoria', () => {
  assert.deepEqual(larguraAresta({ tipo: 'primary', largura: 12, faixas: 2, mao: 'ida' }), { w: 12, fonte: 'OSM width' });
  assert.equal(larguraAresta({ tipo: 'primary', faixas: 3, mao: 'ida' }).w.toFixed(1), '9.9');
  assert.equal(larguraAresta({ tipo: 'residential', mao: 'dupla' }).fonte, 'padrão da categoria');
  assert.equal(larguraAresta({ tipo: 'cycleway', largura: 1.5 }).w, 2.5);
});

test('triangulação: polígono côncavo preenchido sem sobrar nem passar', () => {
  const L = [[0, 0], [10, 0], [10, 10], [5, 4], [0, 10]];
  const tri = poligonoTriangulos(L);
  assert.equal(tri.length, 3);
  assert.ok(Math.abs(tri.reduce((s, t) => s + area(t), 0) - 70) < 1e-6);
  const f = faixaTriangulos(densificar([[0, 0], [20, 0], [20, 20]], 4), -3, 3);
  assert.ok(f.every((t) => area(t) > 0.01));
});

test('cruzamento em X: um polígono só, as quatro pontas recortadas', () => {
  const grafo = { nos: { c: [0, 0], n: [0.001, 0], s: [-0.001, 0], l: [0, 0.001], o: [0, -0.001] }, arestas: [
    { id: 'a', nos: ['c', 'n'], tipo: 'residential', mao: 'dupla' }, { id: 'b', nos: ['c', 's'], tipo: 'residential', mao: 'dupla' },
    { id: 'c1', nos: ['c', 'l'], tipo: 'primary', mao: 'dupla', faixas: 2 }, { id: 'd', nos: ['c', 'o'], tipo: 'primary', mao: 'dupla', faixas: 2 }] };
  const conv = (la, lo) => ({ x: lo * 100000, z: -la * 100000 });
  const rede = montarRede(grafo, conv, new Set(['a', 'b', 'c1', 'd']));
  const { polis, recorte } = cruzamentos(rede);
  assert.equal(polis.length, 1);
  assert.ok(recorte.every(([r0, r1]) => r0 > 2 || r1 > 2));
  assert.ok(poligonoTriangulos(polis[0].pol).reduce((s, t) => s + area(t), 0) > 40);
});

test('protótipo da 4a (só imagens), Indaiatuba 6K: faixa do corredor (±4 m) e calçada (±7,6 m) 100% cobertas', () => {
  const r = desenharDistancia('1-meia-maratona-de-indaiatuba-2026-12-13', '6K');
  assert.equal(r.resumo.cobertura.depois.faltaAsfaltoPontos, 0);
  assert.equal(r.resumo.cobertura.depois.faltaCalcadaPontos, 0);
  // o protótipo não tem o recurso da fita de sempre: com os cantos arredondados da 4c sobram 2 degraus no km 0,28–0,30
  // (lá o jogo usa a fita de sempre; o teste do jogo exige zero degraus — ver "etapa 4b/4c" abaixo)
  assert.ok(r.resumo.degraus <= 2, `${r.resumo.degraus} degraus`);
  assert.ok(r.resumo.triangulos.novoMalha <= r.resumo.triangulos.atualFaixas * 1.15);
});

test('as cinco distâncias (resultado gravado): cobertura total, alargamentos listados, ponte Dom José no viaduto', () => {
  for (const [slug, rots] of [['9-maratona-sorocaba-novembro-azul-2026-11-21', ['21K', '42K']], ['1-meia-maratona-de-indaiatuba-2026-12-13', ['6K', '10K', '21K']]]) {
    for (const rot of rots) {
      const d = JSON.parse(fs.readFileSync(new URL(`../dados/ruas/${slug}/${rot}.json`, import.meta.url)));
      assert.equal(d.resumo.cobertura.depois.faltaAsfaltoPontos, 0, `${rot} asfalto`);
      assert.equal(d.resumo.cobertura.depois.faltaCalcadaPontos, 0, `${rot} calçada`);
      assert.ok(d.alargamentos.every((a) => a.km && a.motivo), 'todo alargamento tem km e motivo');
      assert.ok(d.resumo.ruasAlargadas.every((a) => a.larguraRealM < a.desenhadaM));
      assert.ok(d.resumo.triangulos.novoMalha <= d.resumo.triangulos.atualFaixas * 1.15, `${rot} triângulos`);
      if (slug.startsWith('9-')) {
        assert.equal(d.resumo.pontesOsmNoPercurso.find((p) => /Melhado/.test(p.nome)).noTrechoElevado, 1);
        assert.ok(d.resumo.vaoLivreMinM >= 5.5, `${rot} vão livre`);
      }
    }
  }
});

test('etapa 4b: desenho novo com o percurso ajustado (?ruas=osm ou padrão da prova); ?ruas=atual, o de sempre', async () => {
  const { modoRuas, aplicarRuasOSM, CHAVE_RUAS } = await import('../src/percursoAjustado.js');
  const m = new Map(), st = { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v) };
  assert.equal(modoRuas('', st), 'padrao');
  assert.equal(modoRuas('?ruas=osm', st), 'osm'); assert.equal(m.get(CHAVE_RUAS), 'osm');
  assert.equal(modoRuas('?ruas=atual', st), 'atual');
  // só distâncias com percurso ajustado recebem as ruas, e só se o arquivo for da mesma versão e origem
  const slug = '9-maratona-sorocaba-novembro-azul-2026-11-21';
  const ruas = JSON.parse(fs.readFileSync(new URL(`../public/ruas/${slug}.json`, import.meta.url)));
  const aj = JSON.parse(fs.readFileSync(new URL(`../public/percursos/${slug}.json`, import.meta.url)));
  const resp = (c) => async () => ({ ok: true, json: async () => c });
  const semAjuste = [{ rotulo: '21K', percurso: [[0, 0, 0]] }];
  assert.equal(await aplicarRuasOSM(slug, semAjuste, resp(ruas)), semAjuste);
  const ajust = [{ rotulo: '21K', percurso: aj.distancias['21K'].percurso, ajustado: { versao: aj.versao } }];
  assert.ok((await aplicarRuasOSM(slug, ajust, resp(ruas)))[0].ruas);
  assert.ok(!(await aplicarRuasOSM(slug, ajust, resp({ ...ruas, percurso: 'outra' })))[0].ruas);
  assert.ok(!(await aplicarRuasOSM(slug, ajust, async () => { throw new Error('rede'); }))[0].ruas);
  // main.js: as malhas novas só dentro de prova.ruasOSM; avenidas antigas desligadas só nesse caso
  const main = fs.readFileSync(new URL('../src/main.js', import.meta.url), 'utf8');
  assert.match(main, /if \(prova\?\.ruasOSM\) \{[\s\S]{0,400}malhasRuasOSM\(prova\.ruasOSM\)/);
  assert.match(main, /if \(prova\?\.ruasOSM\) return; \/\/ ruas do mapa/);
  assert.match(main, /const slug = PROVA_SLUG, vez/); assert.match(main, /usaAjustado\(MODO_PERCURSO, slug\) && usaRuasOSM\(MODO_RUAS, slug\)/);
});

test('etapa 4b: arquivo do jogo cobre a faixa do corredor nas 5 distâncias; refeito ao vivo no 6K e no 21K de Sorocaba', async () => {
  const { PistaReal } = await import('../src/pista.js');
  const { JANELA } = await import('../src/percursoAjustado.js');
  const { prepararOSM, viadutosDoPercurso } = await import('../src/osm.js');
  const { montarRuas, fitaDasZonas, medirFaixa } = await import('../src/ruasOSM.js');
  const ler = (p) => JSON.parse(fs.readFileSync(new URL(p, import.meta.url)));
  for (const [slug, ex, rots] of [['9-maratona-sorocaba-novembro-azul-2026-11-21', 0, ['21K', '42K']], ['1-meia-maratona-de-indaiatuba-2026-12-13', 1.6, ['6K', '10K', '21K']]]) {
    const ruas = ler(`../public/ruas/${slug}.json`), aj = ler(`../public/percursos/${slug}.json`);
    assert.equal(ruas.percurso, aj.versao);
    for (const rot of rots) {
      const d = ruas.distancias[rot];
      assert.equal(d.resumo.faltaDepois, 0, `${rot}: faixa sem cobertura`);
      assert.equal(d.resumo.porCima, 0, `${rot}: rua de outra passagem por cima do corredor`);
      // 4c: cruzamentos e ruas que cruzam, sem degrau entre peças nem fresta nas emendas
      assert.ok(d.cruzamentos.length > 50 && d.ramos.some((r) => r.tipo === 'toco'), `${rot}: cruzamentos e ruas que cruzam`);
      assert.equal(d.resumo.degrausEntrePecas, 0, `${rot}: degrau entre peças`);
      assert.equal(d.resumo.frestas, 0, `${rot}: fresta nas emendas`);
      assert.ok(d.ramos.every((r) => !('_recortado' in r)));
      assert.ok(d.resumo.beiraAcimaNaRuaMaxM <= 0.5, `${rot}: beira da própria rua ${d.resumo.beiraAcimaNaRuaMaxM} m acima na faixa ±4 m`);
      if (!['6K', '21K'].includes(rot) || (rot === '21K' && !slug.startsWith('9-'))) continue;
      // o jogo monta a pista assim (modo de teste) e desenha com montarRuas; a fita de sempre só nas zonas
      const p = new PistaReal(aj.distancias[rot].percurso, { exagero: ex, janela: JANELA });
      const v = viadutosDoPercurso(prepararOSM(ler(`../public/osm/${slug}.json`), p.paraLocal), p, { mesmaPassagem: true });
      if (v.length) p.elevar(v, { altura: 7 });
      assert.ok(Math.abs(p.total - d.pistaTotal) < 0.5);
      const m = medirFaixa(p, [...montarRuas(p, d), ...fitaDasZonas(p, d.zonasFita)], { passo: 2, zonas: d.zonasFita });
      assert.equal(m.falta.length, 0, `${rot}: ${JSON.stringify(m.falta.slice(0, 3))}`);
      assert.equal(m.porCima.filter((q) => q.tipo === 'outra').length, 0, `${rot}: rua de outra passagem por cima`);
    }
  }
});

test('etapa 4d: ponte Dom José com o desenho novo — vão livre ≥ 5,5 m, tabuleiro fora da fita, nada além da barreira', async () => {
  const fs2 = await import('node:fs');
  const { pistaDoJogo } = await import('../scripts/percurso/exportar-ruas-jogo.mjs');
  const { montarRuas, eixoDaPista } = await import('../src/ruasOSM.js');
  const SO = '9-maratona-sorocaba-novembro-azul-2026-11-21';
  const ruas = JSON.parse(fs2.readFileSync(new URL(`../public/ruas/${SO}.json`, import.meta.url)));
  for (const rot of ['21K', '42K']) {
    const d = ruas.distancias[rot], r = d.resumo;
    assert.ok(r.vaoLivreMinM >= 5.5, `${rot}: vão livre ${r.vaoLivreMinM} m`);
    assert.equal(r.trechosElevadosKm.length, rot === '42K' ? 2 : 1, `${rot}: uma ponte por volta`);
    // o meio de cada trecho elevado (o tabuleiro) não está em zona de fita: é desenhado pelo desenho novo
    for (const [a, b] of r.trechosElevadosKm) {
      const meio = ((a + b) / 2) * 1000;
      assert.ok(!d.zonasFita.some(([z0, z1]) => meio >= z0 && meio <= z1), `${rot}: tabuleiro no km ${((a + b) / 2).toFixed(2)} ainda na fita`);
    }
  }
  // no trecho elevado nada do desenho novo passa da barreira (7,6 m do eixo) e nenhuma rua que cruza sai dali
  const { pista } = pistaDoJogo(SO, '21K'), E = eixoDaPista(pista), d = ruas.distancias['21K'];
  const tris = montarRuas(pista, d, { eixo: E });
  let fora = 0, tocoNoAlto = 0;
  for (const q of tris) {
    const x = (q.t[0][0] + q.t[1][0] + q.t[2][0]) / 3, z = (q.t[0][1] + q.t[1][1] + q.t[2][1]) / 3, h = E.alturaEm(x, z, null, null, 12);
    if ((pista.elevacao(h.s) || 0) <= 0.3) continue;
    if (h.d > 7.6 + 0.15 + 0.5 && !q.tipo.startsWith('alargamento')) fora++;
    if (q.tipo === 'toco' && h.d < 7.6) tocoNoAlto++;
  }
  assert.equal(fora, 0, 'pedaços além da barreira no trecho elevado');
  assert.equal(tocoNoAlto, 0, 'rua que cruza saindo do trecho elevado');
});

test('etapa 4d: pontes baixas (sobre córrego) ficam no chão, como no jogo', () => {
  for (const slug of ['1-meia-maratona-de-indaiatuba-2026-12-13']) {
    const ruas = JSON.parse(fs.readFileSync(new URL(`../public/ruas/${slug}.json`, import.meta.url)));
    for (const [rot, d] of Object.entries(ruas.distancias)) {
      assert.equal(d.resumo.trechosElevadosKm.length, 0, `${rot}: sem viaduto`);
      assert.ok(d.ramos.every((r) => r.camada === 0), `${rot}: todas as ruas no chão`);
    }
  }
  // Rua Ubirajara (ponte baixa) no 42K: sem viaduto falso e no chão
  const so = JSON.parse(fs.readFileSync(new URL('../public/ruas/9-maratona-sorocaba-novembro-azul-2026-11-21.json', import.meta.url)));
  assert.ok(so.distancias['42K'].ramos.filter((r) => /Ubirajara/.test(r.nome || '')).every((r) => r.camada === 0));
});

test('etapa 4e: pintura só sobre o asfalto novo, borda na largura real, acostamento, faixas de pedestre e cones (só enfeite)', async () => {
  const { pistaDoJogo } = await import('../scripts/percurso/exportar-ruas-jogo.mjs');
  const { montarRuas, pinturaRuas, conesDosRetornos, eixoDaPista, medirFaixa, fitaDasZonas } = await import('../src/ruasOSM.js');
  const SO = '9-maratona-sorocaba-novembro-azul-2026-11-21';
  const d = JSON.parse(fs.readFileSync(new URL(`../public/ruas/${SO}.json`, import.meta.url))).distancias['21K'];
  const { pista } = pistaDoJogo(SO, '21K'), E = eixoDaPista(pista);
  const sup = montarRuas(pista, d, { eixo: E }), pint = pinturaRuas(pista, d, sup, { eixo: E });
  const tipos = new Set(pint.map((q) => q.tipo));
  assert.ok(['pinturaBranca', 'pinturaAmarela', 'azul'].every((t) => tipos.has(t)));
  // acostamento só onde a regra D1 alargou, e as linhas de borda ficam dentro da largura real
  assert.ok(sup.some((q) => q.tipo === 'acostamento'));
  assert.ok(d.ramos.filter((r) => r.tipo !== 'toco').every((r) => r.pistas >= 1 && r.mao && Array.isArray(r.zebra)));
  assert.ok(d.ramos.some((r) => r.zebra.some(Boolean)), 'faixas de pedestre do OSM');
  // a pintura não muda nada da corrida: medir a faixa com ou sem ela dá o mesmo (ela não é superfície nem obstáculo)
  const m1 = medirFaixa(pista, [...sup, ...fitaDasZonas(pista, d.zonasFita)], { passo: 4, zonas: d.zonasFita, eixo: E });
  assert.equal(m1.falta.length, 0);
  assert.equal(m1.porCima.filter((q) => q.tipo === 'outra').length, 0);
  // cones: um retorno na mesma rua (Alameda CIESP), na linha do meio, fora da ponta da curva
  const cones = conesDosRetornos(pista, d);
  assert.equal(cones.length, 5);
  // cor da subida: o asfalto leva o km da pista em cada vértice (a cor sai da inclinação, a altitude não muda)
  assert.ok(sup.filter((q) => q.tipo === 'asfalto').every((q) => q.s && q.s.length === 3));
  // o jogo usa tudo isso só com ?ruas=osm, e a junta da ponte só muda nesse modo
  const main = fs.readFileSync(new URL('../src/main.js', import.meta.url), 'utf8');
  assert.match(main, /prova\?\.ruasOSM \? \{ alturaJunta:/);
  assert.match(fs.readFileSync(new URL('../src/viaduto.js', import.meta.url), 'utf8'), /alturaJunta = \{ rua: 0\.004, calcada: 0\.066 \}/);
});
