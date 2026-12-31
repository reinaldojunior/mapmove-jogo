#!/usr/bin/env node
// Inspetor do cenário: percorre a prova inteira no jogo de verdade (navegador sem tela) e acusa os defeitos visuais
// que já apareceram no celular e que um conserto pontual não impede de voltar em outro trecho:
//
//   chao-sobre-pista   o chão (malha do Mundo Real) passa por cima do asfalto ou da calçada da prova
//                      (ex.: "dentes de grama" no 10K, 2,6 km: duas passagens lado a lado com alturas diferentes)
//   boca-solta         pedaço de rua transversal do jogo flutuando ou afundado sobre a pista
//                      (ex.: plano cinza no 10K, 602 m: a tira reta de 34 m atravessando a pista na curva)
//   urbano-sobre-pista rua, calçada, lago ou campo da reconstrução urbana (?urbano=1) em cima da prova
//   urbano-rente-calcada   superfície urbana a menos de 5 cm da calçada da prova, por cima ou por baixo: as duas brigam
//                      na tela (manchas serrilhadas; ex.: largada da 6K com a malha, 84 m: asfalto 3 cm abaixo da calçada)
//   chao-sobre-rua-urbana  o chão passa por cima do asfalto de uma rua da reconstrução urbana (até ~120 m da prova)
//                      (ex.: buracos na rodovia perto do 6K, 240 m: o chão pegava a altura de outro ponto da rua em rampa)
//   peca-na-rua        peça do cenário trazida de fora (parque no fim da 21K de Indaiatuba) em cima da rua ou da calçada da prova
//   buraco-visto       buraco no chão do parque trazido para o fim da prova, visto da altura de quem corre (% da tela)
//   fresta-urbana      buraco pequeno (< 40 m²) entre as superfícies da reconstrução urbana (asfalto, esquina, calçada,
//                      grama) que deviam se encostar: aparece o chão no meio da rua (auditoria: 912 na largada da 6K)
//   rua-no-muro        rua da reconstrução urbana chegando na prova onde ela está elevada (rampa do elevado): a rua
//                      bate no muro; a rua de baixo, que passa de um lado ao outro com 4,5 m ou mais, não conta
//   pista-debaixo-dagua  espelho d'água do Mundo Real (açude do satélite) acima do asfalto da prova: a câmera afunda
//                      (ex.: Mirim, 4,3 km: o caminho cruza a ponta da represa 2,4 m abaixo do nível dela)
//   agua-no-canteiro    ida e volta em mãos separadas: espelho d'água acima do chão do canteiro entre as duas (Run for Girls, 10K, 3,5 km)
//   degrau-na-pista      a pista desenhada sobe ou desce bem mais que o GPS da prova (25 m a mais de 9%, 4 pontos acima do percurso)
//   objeto-na-outra-mao  ida e volta em mãos separadas: fotógrafo, ambulância ou posto de uma mão em cima do asfalto da outra (fração dele)
//   arvore-na-rua-urbana  árvore da mata do Mundo Real com o tronco no asfalto da malha unificada (até --vista metros)
//                      (ex.: Rústica 6K, 6,1 km: a mata do satélite chegava até a rodovia e nascia árvore no meio dela)
//   casa-sobre-pista   casa da reconstrução urbana (corpo, muro, telhado; peças instanciadas) a mais de 0,5 m acima da
//                      prova, até a beira da calçada (7,4 m) (ex.: Rústica 6K, 2,40 km: a casa dava os fundos para a
//                      prova, o filtro olhava só a frente do lote e ela ficou no meio da estrada)
//   calcada-na-pista   calçada de uma passagem da prova atravessada no asfalto de outra (Maratona de Piracicaba 10K, 4,49 km: a prova
//                      volta para uma avenida por onde já passou)
//   rua-torta          8 m² ou mais de asfalto ou calçada da malha em pé (mais de 50%) a até 40 m da prova: ruas de alturas diferentes
//                      presas no mesmo cruzamento (Maratona de Piracicaba 10K, 5,56 km: um monte de placas cinza na cabeceira da ponte)
//   chao-longe-acima   o chão de longe do Mundo Real (a malha grossa da área toda, que aparece onde a de perto acaba, a
//                      ~400 m do corredor) acima do chão de perto, na faixa nivelada da prova (até ~50 m): na emenda abre
//                      uma fresta e aparece o fundo (a câmera fica sempre do lado de dentro: abaixo não abre) (ex.: Americana 5K, 2,9 km: a prova num corte de 5 m, a de longe seguia o relevo cru)
//   vao-baixo          viaduto por cima da prova com menos de 5,5 m livres (o que passa mais alto está certo, não conta)
//   vao-sem-pilar      tabuleiro de viaduto com mais de 45 m sem apoio
//   obra-na-pista      pilar, muro ou parede do canal dentro da faixa da prova (até 7,4 m do eixo)
//   poste-na-pista     poste, montante ou outra peça repetida do elevado em pé dentro da rua da prova (alças do Minhocão, Meia de São Paulo,
//                      9,85, 12,67 e 12,73 km: o poste da barreira de uma passagem ficava no asfalto da outra)
//   gente-no-corrego   torcida em pé em cima da água do canal ou debaixo do viaduto (as pessoas ficam atrás da grade)
//   canal-coberto      rua, calçada, grama ou asfalto da prova tapando a água do canal aberto
//                      (os quatro: Ribeirão Preto, onde a prova passa 4 vezes debaixo de viaduto e corre ao lado do córrego)
//   asfalto-sobreposto duas peças de asfalto urbano uma sobre a outra na mesma altura (pisca no celular)
//   calcada-sobre-asfalto  calçada urbana por cima do asfalto
//                      (os três: vista de cima em grade de 25 cm, conta em superficies.mjs; só com --urbano, até
//                      --vista metros da prova, padrão 200; também conta, só para informação, as "ilhas": buraco de
//                      40 a 400 m² todo cercado de piso, que pode ser ilha de verdade ou pedaço de canteiro que faltou)
//
//   só no autódromo de Interlagos (agentes de dezembro de 2026):
//   rua-na-beira           rua interna do mapa a menos de 16 m do eixo da pista: abre a faixa verde e parece continuação da pista (ex.: 1,88 km)
//   corredor-fora-do-asfalto  corredor mais de 12 cm acima ou abaixo do asfalto desenhado (ex.: 2ª volta, 4,94 km: 27 cm no ar)
//   degrau-no-morro        chão que sobe ou desce mais de 6 m em 2 m (a encosta atrás do muro, no 4,13 km, tem 5,4), até 60 m da pista (ex.: 0,16 km: parede de 17,9 m no meio da colina)
//   fiscal-enterrado       fiscal de pista mais de 35 cm fora do chão (ex.: 2,43 km: 4,8 m debaixo da terra)
//
//   com --cidade nova (piloto de São Paulo, src/cidade; só dentro da área dele):
//   cidade-sobre-pista     chão ou volume da cidade nova por cima do asfalto da prova, ou mais de 11 cm acima do pé do corredor na calçada
//   cidade-sem-chao        calçada da prova sem chão nenhum da cidade nova embaixo do corredor (buraco)
//   e na prova inteira com a cidade nova (agentes de dezembro de 2026, Corrida da Virada):
//   poste-na-pista         coluna de semáforo ou perna de pórtico dentro do asfalto de alguma passagem (ex.: km 10 e km 11, na curva)
//   predio-sobre-pista     prédio, monumento ou objeto da cidade nova a mais de 0,5 m acima da rua ou da calçada, até depois da chegada
//   parede-ao-lado         rua do mapa mais de 2,5 m acima da prova a menos de 14 m do eixo (ex.: 3,73 km, o Minhocão descia em parede)
//   cidade-monumento       monumento que invade a calçada: a geometria fica intacta, então só é contado (não é defeito)
//
// uso (servidor de dev rodando: npx vite --port 5191 --strictPort):
//   node scripts/inspecao/inspetor.mjs [--prova slug] [--dist 10K,21K] [--passo 2] [--fotos pasta] [--falhar]
//   sem --prova: todas as provas com Mundo Real. --fotos: um print na câmera do jogo no começo de cada trecho com defeito.
//   --falhar: sai com código 1 se achar defeito (para rodar antes de publicar).
//   --json arquivo: grava todos os defeitos (com x, z, metro da prova e área) para comparar antes e depois.
//   --de / --ate metros: só esse trecho da prova (para conferir um lugar).
//   sem opção: o jogo como está publicado (camada urbana e malha unificada ligadas, desde 15/12).
//   --urbano: camada urbana com as ruas antigas, sem a malha (?malha=0). --sem-urbano: sem a camada urbana (?urbano=0).
//   --cidade original: a Corrida da Virada no cenário original (sem isso vale o padrão do jogo: nela, a cidade nova).
//   --malha: igual a sem opção (ficou para os comandos antigos).
// Depois da linha final a prova é desenhada reta mais um pouco (sem a malha unificada, 80 m): o inspetor varre também
// até 50 m depois dela, enquanto houver desenho da prova (a câmera da chegada mostra esse pedaço; ex.: calçada de rua
// antiga no meio da rua transversal, 6K, 6,134 km).
// Saída: lista de trechos (distância de início e fim, lado, quanto passou) e um resumo por tipo.
import { LIVRE, buracosVistos, pecasNaRua } from './pecasNaRua.mjs';
import { createRequire } from 'node:module';
import fs from 'node:fs';
import { medirSuperficies, resumoSuperficies } from './superficies.mjs';
const require = createRequire(import.meta.url);
const { chromium, devices } = require('playwright');

const arg = (k, pad) => { const i = process.argv.indexOf(k); return i < 0 ? pad : process.argv[i + 1]; };
const tem = (k) => process.argv.includes(k);
const PORTA = process.env.PORTA || 5191, PASSO = +arg('--passo', 2), ATE = +arg('--ate', 1e9), DE = +arg('--de', 0), FOTOS = arg('--fotos', null), SEM_URBANO = tem('--sem-urbano'), URBANO = !SEM_URBANO, MALHA = !SEM_URBANO && !tem('--urbano');
const src = fs.readFileSync(new URL('../../src/main.js', import.meta.url), 'utf8');
// (a entrada da prova pode ocupar várias linhas: vale o `mundo:` antes do próximo `slug:`)
const comMundo = [...src.matchAll(/\{ slug: '([^']+)'(?:(?!\{ slug:)[\s\S])*?mundo: '/g)].map((m) => m[1]);
const provas = arg('--prova', null) ? [arg('--prova')] : comMundo;
const distFiltro = arg('--dist', null)?.split(',');
const CIDADE = arg('--cidade', '');
const VISTA = +arg('--vista', 200), JSON_SAIDA = arg('--json', null), registro = [];

const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
let total = 0;
for (const slug of provas) {
  // distâncias da prova (a tela de escolha mostra uma por botão)
  const ctx = await b.newContext({ ...devices['Pixel 7'] }), p = await ctx.newPage();
  p.on('pageerror', (e) => console.log('  [erro na página]', e.message));
  await p.addInitScript((s) => localStorage.setItem('mapmove-prova', s), slug);
  const abrir = async () => {
    await p.goto(`http://localhost:${PORTA}/${SEM_URBANO ? '?urbano=0' : MALHA ? '' : '?malha=0'}${CIDADE ? (SEM_URBANO || !MALHA ? '&' : '?') + 'cidade=' + CIDADE : ''}`, { waitUntil: 'load' }); // (padrão do jogo: urbano e malha)
    await p.waitForTimeout(4000);
    if (await p.isVisible('#btnPopupAgoraNao')) await p.click('#btnPopupAgoraNao');
    await p.click('#btnJogar'); await p.waitForTimeout(1200);
  };
  await abrir();
  const dists = (await p.evaluate(() => [...document.querySelectorAll('#provaDistancias button')].map((x) => x.dataset.rotulo || x.textContent.trim())))
    .filter((d) => !distFiltro || distFiltro.some((f) => d.includes(f)));
  for (const [n, dist] of dists.entries()) {
    if (n) { await p.setViewportSize(devices['Pixel 7'].viewport); await abrir(); }
    await p.locator('#provaDistancias button', { hasText: dist }).first().click();
    await p.click('#btnCorrer'); await p.waitForTimeout(1500);
    // sem placa de vídeo, desenhar a tela cheia durante a contagem é o que mais demora: a conferência é só de geometria, então a tela fica mínima
    const tela = p.viewportSize(); await p.setViewportSize({ width: 80, height: 160 });
    await p.waitForSelector('#btnLargar', { state: 'visible', timeout: 600000 });
    await p.evaluate(() => document.querySelector('#btnLargar').click());
    await p.waitForFunction(() => window.__jogo.estado.modo === 'jogando', null, { timeout: 600000 });
    // o mapa (ruas transversais, placas) chega depois da largada: espera ele montar
    await p.waitForFunction(() => window.__jogo.osm?.() && (window.__jogo.travessas().length > 0 || window.__dbg.prova?.()?.autodromo), null, { timeout: 120000 }).catch(() => console.log('  (sem ruas transversais nesta prova)'));
    await p.waitForTimeout(2000);
    const r = await p.evaluate(async ([PASSO, ATE, DE, VISTA]) => {
      const J = window.__jogo, D = window.__dbg, m = J.mundo(), pista = J.pista(), T = D.THREE, cena = D.cena();
      if (!m) return { semMundo: true };
      D.qualidade?.(0); // sempre na alta: sem placa de vídeo o jogo baixa a qualidade sozinho, monta a reconstrução urbana num raio menor, e a contagem mudava com a velocidade da máquina
      const urb = cena.getObjectByName('construcoesUrbanas');
      const bocas = J.travessas().flatMap((t) => (t.objs || []).flatMap((o) => { const a = []; o.updateMatrixWorld(true); o.traverse((c) => { if (c.isMesh) a.push(c); }); return a; }));
      const ray = new T.Raycaster(), baixo = new T.Vector3(0, -1, 0), achados = [];
      // beira da calçada da prova (LIMITE_CALCADA = 7,6); na terra, a beira da estrada (10 m; além dela é o barranco)
      const LIM = m.cidade === false ? 5 : 7.4;
      // desenho da prova (rua e calçada): até onde ele vai depois da linha final (no máximo 50 m)
      const visual = cena.children.find((o) => o.userData?.amostras), fimDesenho = visual ? visual.userData.amostras.at(-1).s : pista.total;
      const ALEM = Math.max(0, Math.min(50, fimDesenho - pista.total));
      const fim = pista.em(pista.total), emS = (s) => { // depois da linha final: reto, como o desenho (posicaoEstendida)
        if (s <= pista.total) return pista.em(s);
        const e = s - pista.total; return { ...fim, x: fim.x + Math.sin(fim.ang) * e, z: fim.z - Math.cos(fim.ang) * e };
      };
      for (let s = DE; s < Math.min(ATE, pista.total + ALEM); s += PASSO) {
        const q = emS(s), [rx, rz] = [Math.cos(q.ang), Math.sin(q.ang)];
        // urbano: monta o que fica em volta deste ponto (a camada só mostra os pedaços perto do corredor)
        if (urb && s % 100 < PASSO) {
          J.urbano()?.atualizar(q.x, q.z, 1e12, true); urb.updateMatrixWorld(true);
          // casas (peças instanciadas): a esfera envolvente fica guardada de quando havia outras casas; sem zerar, o raio não as acha
          urb.traverse((o) => { if (o.isInstancedMesh) { o.boundingSphere = null; o.boundingBox = null; } });
          // chão por cima do asfalto das ruas urbanas em volta (100 × 240 m em volta, a cada 6 m)
          for (let a = -50; a < 50; a += 6) for (let d = -120; d <= 120; d += 6) {
            if (Math.abs(d) < 10) continue;
            const x = q.x + Math.cos(q.ang + Math.PI / 2) * a + rx * d, z = q.z + Math.sin(q.ang + Math.PI / 2) * a + rz * d;
            if (pista.pertoDe(x, z, 12).dist < 12) continue; // outra passagem da prova: o desenho dela manda
            ray.set(new T.Vector3(x, q.y + 200, z), baixo);
            const hit = ray.intersectObject(urb, true).find((h) => !h.object.isInstancedMesh);
            if (!hit || !/asfalto|cruzamento/.test(hit.object.material.name)) continue;
            const h = m.alturaMalha ? m.alturaMalha(x, z) : m.altura(x, z);
            if (h > hit.point.y + 0.08) achados.push({ tipo: 'chao-sobre-rua-urbana', s, d, mais: h - hit.point.y, mat: hit.object.material.name, x: +x.toFixed(1), z: +z.toFixed(1) });
          }
        }
        for (let d = -LIM; d <= LIM + 1e-6; d += 0.8) {
          const x = q.x + rx * d, z = q.z + rz * d;
          // ponto em cima do asfalto de OUTRA passagem da prova (retorno, viaduto): o desenho de lá manda, pula
          const outra = pista.pertoDe(x, z, 30);
          if (outra && Math.abs(outra.s - s) > 40 && outra.dist < 4.5) continue;
          const y = q.y;
          const h = m.alturaMalha ? m.alturaMalha(x, z) : m.altura(x, z) - 0.3;
          if (h > y + 0.05) achados.push({ tipo: 'chao-sobre-pista', s, d, mais: h - y });
          if (Math.abs(d) <= 4 && (Math.round(d / 0.8) % 2 === 0)) {
            ray.set(new T.Vector3(x, y + 30, z), baixo);
            for (const hit of ray.intersectObjects(bocas, false).slice(0, 1)) {
              const dy = hit.point.y - y; if (Math.abs(dy) > 0.15) achados.push({ tipo: 'boca-solta', s, d, mais: dy });
            }
            if (urb) for (const hit of ray.intersectObject(urb, true).filter((h) => !h.object.isInstancedMesh).slice(0, 1)) achados.push({ tipo: 'urbano-sobre-pista', s, d, mais: hit.point.y - y, mat: hit.object.material.name });
          } else if (urb && Math.abs(d) > 5.6 && (Math.round(d / 0.8) % 2 === 0)) {
            // faixa da calçada da prova: o leito de uma rua pode chegar ali (boca aberta), na altura da pista; mais alto
            // que isso (calçada, guia ou saia da rua) é defeito
            ray.set(new T.Vector3(x, y + 30, z), baixo);
            for (const hit of ray.intersectObject(urb, true).filter((h) => !h.object.isInstancedMesh).slice(0, 1)) {
              if (hit.point.y - y > 0.15) achados.push({ tipo: 'urbano-sobre-pista', s, d, mais: hit.point.y - y, mat: hit.object.material.name });
            }
          }
          // casa da reconstrução urbana por cima da prova (as peças das casas são instanciadas)
          if (urb && Math.abs(d) <= 7.4 && (Math.round(d / 0.8) % 2 === 0)) {
            ray.set(new T.Vector3(x, y + 40, z), baixo);
            const casa = ray.intersectObject(urb, true).find((h) => h.object.isInstancedMesh && h.point.y - y > 0.5);
            if (casa) achados.push({ tipo: 'casa-sobre-pista', s, d, mais: casa.point.y - y, x: +x.toFixed(1), z: +z.toFixed(1) });
          }
          // calçada da prova com superfície urbana rente (< 5 cm por cima ou por baixo): briga na tela. Só no meio da
          // calçada (a beira de fora, 7,4 a 7,6 m, encosta na calçada e no asfalto das ruas que correm junto)
          if (urb && visual && Math.abs(d) > 5.6 && Math.abs(d) <= 7.2) {
            ray.set(new T.Vector3(x, y + 30, z), baixo);
            const c = ray.intersectObject(visual, true).find((h) => h.object.isMesh && Math.abs(h.point.y - y - 0.06) < 0.03);
            if (c) for (const hit of ray.intersectObject(urb, true)) {
              if (hit.object.isInstancedMesh) continue;
              const dy = hit.point.y - c.point.y;
              if (Math.abs(dy) < 0.05) { achados.push({ tipo: 'urbano-rente-calcada', s, d, mais: dy, mat: hit.object.material.name }); break; }
            }
          }
        }
      }
      // cidade nova (piloto): nada por cima da pista e chão em toda a calçada, dentro da área dela
      const C = D.cidade?.(), monumentos = [];
      if (C) {
        C.grupo.updateMatrixWorld(true);
        // topo da cidade em cada ponto: triângulos virados para cima, guardados em quadrados de 2 m junto à prova (o mesmo que um raio de
        // cima para baixo, em segundos). O Theatro é conferido sempre no nível mais detalhado, não no que a câmera desenhou por último
        const quadros = new Map(), Q = 2, chave = (i, j) => i * 100003 + j, v = [new T.Vector3(), new T.Vector3(), new T.Vector3()];
        for (const [a, b] of C.trechos) for (let s = a; s <= b; s++) { const q = pista.em(s), n = Math.ceil((LIM + 3) / Q); for (let i = -n; i <= n; i++) for (let j = -n; j <= n; j++) { const c = chave(Math.floor(q.x / Q) + i, Math.floor(q.z / Q) + j); if (!quadros.has(c)) quadros.set(c, []); } }
        for (const o of C.grupo.children) if (o.isMesh && !o.isInstancedMesh && o.name !== 'grade-do-evento') { // (a grade da quina do Theatro fica na calçada de propósito: enfeite aprovado)
          const P = o.geometry.attributes.position, I = o.geometry.index;
          for (const [ini, n] of o.userData.faixas ? o.userData.faixas[2].slice(0, 5) : [[0, I.count]]) for (let i = ini; i < ini + n; i += 3) {
            v.forEach((q, k) => q.fromBufferAttribute(P, I.getX(i + k)).applyMatrix4(o.matrixWorld)); const [A, B, D3] = v, det = (B.x - A.x) * (D3.z - A.z) - (D3.x - A.x) * (B.z - A.z); if (det > -1e-7) continue; // de lado ou virado para baixo
            const t = [A.x, A.z, A.y, B.x, B.z, B.y, D3.x, D3.z, D3.y, det];
            for (let a = Math.floor(Math.min(A.x, B.x, D3.x) / Q); a <= Math.floor(Math.max(A.x, B.x, D3.x) / Q); a++) for (let b = Math.floor(Math.min(A.z, B.z, D3.z) / Q); b <= Math.floor(Math.max(A.z, B.z, D3.z) / Q); b++) quadros.get(chave(a, b))?.push(t);
          }
        }
        const topo = (x, z) => { let m = -Infinity; for (const [ax, az, ay, bx, bz, by, cx, cz, cy, det] of quadros.get(chave(Math.floor(x / Q), Math.floor(z / Q))) || []) { const p = ((x - ax) * (cz - az) - (cx - ax) * (z - az)) / det, q = ((bx - ax) * (z - az) - (x - ax) * (bz - az)) / det; if (p >= -1e-6 && q >= -1e-6 && p + q <= 1 + 1e-6) m = Math.max(m, ay + p * (by - ay) + q * (cy - ay)); } return m; };
        for (const [a, b] of C.trechos) for (let s = Math.max(DE, a); s < Math.min(ATE, b); s += Math.min(1, PASSO)) {
          const q = pista.em(s), [rx, rz] = [Math.cos(q.ang), Math.sin(q.ang)];
          for (let d = -LIM; d <= LIM + 1e-6; d += 0.4) {
            const x = q.x + rx * d, z = q.z + rz * d; if (!C.cobre(x, z)) continue;
            if (Math.abs(pista.pertoDe(x, z, 30).dist - Math.abs(d)) > 0.3) continue; // dentro da curva: outro trecho está mais perto e manda
            const h = topo(x, z), dy = h > -1e9 ? h - q.y : -99;
            // o pé do corredor: no asfalto, a altura da pista; na calçada, a da guia e das rampas (degrau, o mesmo que o jogo desenha)
            const pe = C.degrau(x, z, d, q.y), teto = pe + (Math.abs(d) < 3.6 ? 0.04 : 0.11); // (tinta da faixa de pedestre: 3 cm)
            if (dy > teto) { if (dy > 3 && C.monumentoEm(x, z)) monumentos.push([Math.round(s), +d.toFixed(1)]); else achados.push({ tipo: 'cidade-sobre-pista', s, d, mais: dy - pe, x: +x.toFixed(1), z: +z.toFixed(1) }); }
            else if (Math.abs(d) > 4.3 && dy < pe - 0.12) achados.push({ tipo: 'cidade-sem-chao', s, d, mais: Math.min(99, pe - dy), x: +x.toFixed(1), z: +z.toFixed(1) });
          }
        }
      }
      if (C?.grupo) {
        for (const o of D.postes?.() || []) { if (o.s < DE || o.s > ATE) continue; const e = pista.pertoDe(o.x, o.z, 20); if (e.dist < 4.1) achados.push({ tipo: 'poste-na-pista', s: o.s, d: e.dist, mais: 4.1 - e.dist, mat: o.tipo }); }
        C.grupo.updateMatrixWorld(true); const solidos = []; C.grupo.traverse((o) => { if (o.isMesh && !o.material.transparent && !/arvore|copa/.test(o.name)) solidos.push(o); });
        for (let s = Math.max(0, DE); s < Math.min(ATE, pista.total + ALEM); s += PASSO * 2) {
          const q = emS(s), [rx, rz] = [Math.cos(q.ang), Math.sin(q.ang)]; if (C.cobre(q.x, q.z)) continue; // dentro da área vale o item de cima
          for (const d of [-7, -5, -2.5, 0, 2.5, 5, 7]) {
            ray.set(new T.Vector3(q.x + rx * d, q.y + 160, q.z + rz * d), baixo); const h = ray.intersectObjects(solidos, false)[0];
            if (h && h.point.y - q.y > 0.5) achados.push({ tipo: 'predio-sobre-pista', s, d, mais: h.point.y - q.y, mat: h.object.name });
          }
          if (urb) for (const d of [-14, -11.5, -9, 9, 11.5, 14]) {
            const x = q.x + rx * d, z = q.z + rz * d; if (pista.pertoDe(x, z, 30).dist < Math.abs(d) - 1) continue;
            ray.set(new T.Vector3(x, q.y + 60, z), baixo); const h = ray.intersectObject(urb, true).find((k) => !k.object.isInstancedMesh);
            if (h && /asfalto|cruzamento/.test(h.object.material.name) && h.point.y - q.y > 2.5) achados.push({ tipo: 'parede-ao-lado', s, d, mais: h.point.y - q.y, x: +x.toFixed(1), z: +z.toFixed(1) });
          }
        }
      }
      // elevado (pista.elevar): rua da reconstrução urbana que chega na prova onde ela está no alto bate no muro da
      // rampa (ex.: Meia 21K, 17,52 km: a alça encostava na descida a 2 m de altura). A que passa por baixo de um lado
      // ao outro com 4,5 m ou mais de altura é a rua de baixo do elevado e não conta
      const U = J.urbano?.();
      if (U && pista.elev) {
        const amo = [];
        for (let s = Math.max(0, DE); s < Math.min(ATE, pista.total); s += 4) if (pista.elevacao(s) > 0.3) { const q = pista.em(s); amo.push([q.x, q.z]); }
        if (amo.length) for (const boca of U.bocas(amo)) {
          const pts = [];
          for (const [x, z] of boca) {
            const o = pista.pertoDe(x, z, 30); if (!(o.dist < 30)) continue;
            const q = pista.projetar(x, z, o.s, 30, 30);
            if (Math.abs(q.d) <= LIM + 2.7 && pista.elevacao(q.s) > 0.3) pts.push(q);
          }
          if (!pts.length) continue;
          const ambos = pts.some((q) => q.d < 0) && pts.some((q) => q.d > 0), menor = Math.min(...pts.map((q) => pista.elevacao(q.s)));
          if (ambos && menor >= 4.5) continue;
          const q = pts.reduce((m, v) => (pista.elevacao(v.s) > pista.elevacao(m.s) ? v : m));
          achados.push({ tipo: 'rua-no-muro', s: q.s, d: q.d, mais: pista.elevacao(q.s) });
        }
      }
      visual?.traverse((o) => { // peças repetidas do elevado (poste, montante) em pé no asfalto de outra passagem
        if (!o.isInstancedMesh || o.parent?.name !== 'viadutos') return; o.updateWorldMatrix(true, false); if (!o.geometry.boundingBox) o.geometry.computeBoundingBox();
        const M = new T.Matrix4(), v = new T.Vector3(), alto = o.geometry.boundingBox.max.y;
        for (let i = 0; i < o.count; i++) {
          o.getMatrixAt(i, M); v.setFromMatrixPosition(M.premultiply(o.matrixWorld)); const q = pista.pertoDe(v.x, v.z, 20); if (!q || q.dist > 4 || q.s < DE || q.s > ATE) continue;
          const y = pista.em(q.s).y; if (v.y > y - 2 && v.y < y + 2 && v.y + alto > y + 0.3) achados.push({ tipo: 'poste-na-pista', s: q.s, d: q.dist, mais: 4 - q.dist });
        }
      });
      const RB = J.ribeirao?.();
      if (RB?.grupo) {
        RB.grupo.updateMatrixWorld(true); visual?.updateMatrixWorld(true); const cima = new T.Vector3(0, 1, 0), ray2 = new T.Raycaster();
        for (let s = Math.max(0, DE); s < Math.min(ATE, pista.total); s += 1) {
          const q = pista.em(s), [rx, rz] = [Math.cos(q.ang), Math.sin(q.ang)];
          for (const d of [-7.2, -5, -2.5, 0, 2.5, 5, 7.2]) {
            const x = q.x + rx * d, z = q.z + rz * d; if (pista.pertoDe(x, z, 30).dist < Math.abs(d) - 1) continue;
            ray2.set(new T.Vector3(x, q.y + 0.2, z), cima); const t = ray2.intersectObject(RB.grupo, true)[0]; if (t && t.distance + 0.2 < 5.45) achados.push({ tipo: 'vao-baixo', s, d, mais: 5.5 - t.distance - 0.2 });
            ray2.set(new T.Vector3(x, q.y + 4, z), baixo); const o = ray2.intersectObject(RB.grupo, true)[0]; if (o && o.point.y > q.y - 0.02) achados.push({ tipo: 'obra-na-pista', s, d, mais: o.point.y - q.y });
          }
        }
        for (const v of RB.viadutos) {
          const S = [v.P[v.v0].s, ...v.apoios.map((a) => a.s), v.P[v.v1].s]; S.forEach((b, i) => { if (i && b - S[i - 1] > 45) { const p = v.P[Math.round((v.v0 + v.v1) / 2)], o = pista.pertoDe(p.x, p.z, 200); achados.push({ tipo: 'vao-sem-pilar', s: o.s, d: 0, mais: b - S[i - 1] }); } });
          for (const a of v.apoios) for (const c of a.colunas) { const o = pista.pertoDe(a.x + a.rx * c, a.z + a.rz * c, 40); if (o.dist < 7.95) achados.push({ tipo: 'obra-na-pista', s: o.s, d: o.dist, mais: 7.95 - o.dist }); }
        }
        for (const lado of [-1, 1]) { // põe um trecho de torcida de cada lado em cada metro da prova e olha onde as pessoas pisam
          const it = D.cenario?.().find((o) => o.molde.torcida && Math.sign(o.d) === lado); if (!it) continue; const antes = it.s;
          for (let s = Math.max(0, DE); s < Math.min(ATE, pista.total); s += 4) {
            D.posicionarCenario(it, s); if (!it.obj.visible) continue; const q = pista.em(s), rx = Math.cos(q.ang) * lado, rz = Math.sin(q.ang) * lado;
            if ([0.7, 2.2].some((k) => [-2.6, 0, 2.6].some((a) => RB.ocupa(it.obj.position.x + rx * k + Math.sin(q.ang) * a, it.obj.position.z + rz * k - Math.cos(q.ang) * a, -0.7)))) achados.push({ tipo: 'gente-no-corrego', s, d: it.d, mais: 0 });
          }
          D.posicionarCenario(it, antes);
        }
        let ux = 1e9, uz = 1e9; // (a camada urbana só é refeita a cada 60 m, e um ponto a cada ~12 m: 600 pontos levavam minutos)
        for (const p of RB.canal) for (let i = 2; i < p.length - 2; i += 6) {
          const [x, z] = p[i], o = pista.pertoDe(x, z, 80); if (!(o.dist < 80) || o.s < DE || o.s > ATE) continue;
          if (Math.hypot(x - ux, z - uz) > 60) { J.urbano()?.atualizar(x, z, 1e12, true); if (urb) urb.updateMatrixWorld(true); ux = x; uz = z; }
          ray2.set(new T.Vector3(x, o.y !== undefined ? o.y + 60 : 200, z), baixo); const h = ray2.intersectObjects([urb, visual].filter(Boolean), true).find((k) => !k.object.isInstancedMesh);
          if (h && h.point.y > m.altura(x, z) - 3) achados.push({ tipo: 'canal-coberto', s: o.s, d: -o.dist, mais: h.point.y - m.altura(x, z), mat: h.object.material.name, x: +x.toFixed(1), z: +z.toFixed(1) });
        }
      }
      if (D.prova?.()?.interlagos) {
        const fita = []; visual?.traverse((o) => { if (o.isMesh) fita.push(o); }); cena.updateMatrixWorld(true);
        for (let s = Math.max(0, DE); s < Math.min(ATE, pista.total); s += PASSO) {
          const q = pista.em(s), [rx, rz] = [Math.cos(q.ang), Math.sin(q.ang)];
          ray.set(new T.Vector3(q.x, q.y + 3, q.z), baixo); const a = ray.intersectObjects(fita, false)[0], dy = a ? q.y - a.point.y : 9;
          if (Math.abs(dy) > 0.12) achados.push({ tipo: 'corredor-fora-do-asfalto', s, d: 0, mais: Math.abs(dy) });
          if (urb) { if (s % 100 < PASSO) { J.urbano()?.atualizar(q.x, q.z, 1e12, true); urb.updateMatrixWorld(true); }
            if (Math.round(s / PASSO) % 3 === 0) for (const d of [-15.5, -13, -10.5, -8.5, 8.5, 10.5, 13, 15.5]) { // (a cada 6 m: a rua mais estreita tem 5 m)
              ray.set(new T.Vector3(q.x + rx * d, q.y + 60, q.z + rz * d), baixo); const h = ray.intersectObject(urb, true).find((k) => !k.object.isInstancedMesh); if (h) achados.push({ tipo: 'rua-na-beira', s, d, mais: Math.abs(d), mat: h.object.material.name }); } }
          for (const l of [-1, 1]) for (let d = 10; d < 60; d += 2) { const y0 = m.altura(q.x + rx * d * l, q.z + rz * d * l), y1 = m.altura(q.x + rx * (d + 2) * l, q.z + rz * (d + 2) * l); if (Math.abs(y1 - y0) > 6) { achados.push({ tipo: 'degrau-no-morro', s, d: d * l, mais: Math.abs(y1 - y0) }); break; } }
        }
        for (const f of cena.getObjectByName('fiscais-bandeiras')?.children || []) { const o = pista.pertoDe(f.position.x, f.position.z, 60), dy = m.altura(f.position.x, f.position.z) - f.position.y; if (o.s >= DE && o.s <= ATE && Math.abs(dy) > 0.35) achados.push({ tipo: 'fiscal-enterrado', s: o.s, d: o.dist, mais: Math.abs(dy) }); }
      }
      // a pista desenhada sobe mais que o percurso (o jogo levanta o caminho perto da água): degrau que o GPS não tem
      if (m.alturaDasRuas) { const eEm = (s) => { const k = Math.max(0, Math.min(pista.e.length - 1, Math.round(s / (pista.s[1] - pista.s[0])))); return pista.e[k]; };
        for (let s = Math.max(0, DE); s < Math.min(ATE, pista.total) - 25; s += 10) { const des = Math.abs(pista.em(s + 25).y - pista.em(s).y) / 25, gps = Math.abs(eEm(s + 25) - eEm(s)) / 25; if (des > 0.09 && des > gps + 0.04) achados.push({ tipo: 'degrau-na-pista', s, d: 0, mais: des * 25 }); } }
      // ida e volta em mãos separadas: objeto parado (fotógrafo, ambulância, posto) de uma mão em cima do asfalto da outra
      if (window.__dbg.prova()?.maosSeparadas) { const V = new T.Vector3();
        // copo no chão da própria mão: a passagem seguinte pela mesma rua corre por cima, no mesmo sentido, e não é a outra mão
        const naPropria = (e, V) => { if (Math.abs(e.d || 0) > 5) return false; for (let k = -40; k <= 40; k += 2) { const q = pista.em(e.s + k); if (Math.hypot(q.x - V.x, q.z - V.z) < 4.05) return true; } return false; };
        for (const e of J.entidades()) { if (!e.obj || e.tipo !== 'decor' || e.s < DE || e.s > ATE) continue; let n = 0, tot = 0; e.obj.updateMatrixWorld(true);
          e.obj.traverse((m) => { const g = m.isMesh && m.geometry.attributes.position; if (!g) return; const k = Math.max(1, Math.floor(g.count / 60));
            for (let i = 0; i < g.count; i += k) { V.fromBufferAttribute(g, i).applyMatrix4(m.matrixWorld); tot++; const o = pista.pertoDe(V.x, V.z, 30); if ((Math.abs(e.d || 0) > 5 || Math.abs(o.s - e.s) > 40) && o.dist < 4 && V.y - pista.em(o.s).y < 2.5 && !naPropria(e, V)) n++; } });
          if (n > tot * 0.05) achados.push({ tipo: 'objeto-na-outra-mao', s: e.s, d: e.d || 0, mais: n / tot }); } }
      // calçada da própria prova atravessada na pista
      const calc = []; visual?.traverse((o) => { if (o.isMesh && o.name === 'calcadaDaProva') { o.updateMatrixWorld(true); calc.push(o); } });
      if (calc.length) for (let s = Math.max(0, DE); s < Math.min(ATE, pista.total); s += PASSO) {
        const q = pista.em(s), [rx, rz] = [Math.cos(q.ang), Math.sin(q.ang)];
        for (const d of [-2.8, 0, 2.8]) {
          ray.set(new T.Vector3(q.x + rx * d, q.y + 1.5, q.z + rz * d), baixo); const h = ray.intersectObjects(calc, false)[0];
          if (h && h.point.y > q.y - 0.1) achados.push({ tipo: 'calcada-na-pista', s, d, mais: h.point.y - q.y });
        }
      }
      // ruas da malha em pé perto da prova, somadas por lugar
      const tortas = []; for (const t of J.urbano()?.malhaTorta?.(0.5, 0.3) || []) {
        const o = pista.pertoDe(t.x, t.z, 40); if (!o || o.dist > 40 || o.s < DE || o.s > ATE) continue;
        const g = tortas.find((g) => Math.hypot(g.x - t.x, g.z - t.z) < 20); if (g) g.area += t.area; else tortas.push({ x: t.x, z: t.z, s: o.s, d: o.dist, area: t.area });
      }
      for (const g of tortas) if (g.area >= 8) achados.push({ tipo: 'rua-torta', s: g.s, d: g.d, mais: g.area, x: +g.x.toFixed(1), z: +g.z.toFixed(1) });
      // espelho d'água do Mundo Real por cima da pista (eixo e as duas beiras do asfalto)
      const M = J.mundo();
      if (M?.aguaEm) for (let s = Math.max(0, DE); s < Math.min(ATE, pista.total); s += PASSO) {
        const q = pista.em(s), [rx, rz] = [Math.cos(q.ang), Math.sin(q.ang)];
        for (const d of [-3.5, 0, 3.5]) {
          const n = M.aguaEm(q.x + rx * d, q.z + rz * d) - q.y;
          if (n > -0.05) { achados.push({ tipo: 'pista-debaixo-dagua', s, d, mais: n }); break; }
        }
        // canteiro entre a ida e a volta em mãos separadas (a outra mão a menos de 9 m deste ponto): água acima do chão dele
        for (const d of [-5.4, 5.4]) {
          const x = q.x + rx * d, z = q.z + rz * d, o = M.outraPassagem?.(x, z); if (!o || o.d > 9) continue;
          const n = M.aguaEm(x, z) - M.altura(x, z); if (n > -0.02) achados.push({ tipo: 'agua-no-canteiro', s, d, mais: Math.max(0, n) });
        }
      }
      // chão de longe acima do de perto na faixa nivelada da prova (onde o Mundo Real acha a prova, até ~50 m; a cada 50 m
      // da prova e 10 m para o lado; um achado por metro). Mais longe é o relevo cru nas duas (diferença de até ~1 m em
      // valas estreitas, a 400 m, na neblina: fica fora)
      const longe = []; cena.getObjectByName('mundoReal')?.children.forEach((o) => { if (o.isMesh && o.renderOrder === -3) longe.push(o); });
      if (longe.length) for (let s = Math.max(0, DE); s < Math.min(ATE, pista.total); s += 50) {
        const q = pista.em(s), [rx, rz] = [Math.cos(q.ang), Math.sin(q.ang)];
        for (let d = -60; d <= 60; d += 10) {
          const x = q.x + rx * d, z = q.z + rz * d;
          if (!(M.perto(x, z).i >= 0)) continue;
          if (pista.pertoDe(x, z, 100).dist < Math.abs(d) - 1) continue; // mais perto de outro trecho: ele que conta
          ray.set(new T.Vector3(x, q.y + 300, z), baixo);
          const h = ray.intersectObjects(longe, false)[0]; if (!h) continue;
          const dy = h.point.y - M.altura(x, z);
          if (dy > 0.25) { achados.push({ tipo: 'chao-longe-acima', s, d, mais: dy, x: +x.toFixed(1), z: +z.toFixed(1) }); break; }
        }
      }
      // árvore do Mundo Real com o tronco no asfalto da malha unificada (até VISTA metros da prova; um achado por árvore)
      const UA = J.urbano?.();
      if (M?.arvoresEm && UA?.comMalha) {
        const vistos = new Set();
        for (let s = Math.max(0, DE); s < Math.min(ATE, pista.total); s += 50) {
          const q = pista.em(s);
          for (let dx = -VISTA; dx <= VISTA; dx += 50) for (let dz = -VISTA; dz <= VISTA; dz += 50) {
            const k = M.pedacoDe(q.x + dx, q.z + dz);
            if (vistos.has(k)) continue; vistos.add(k);
            for (const a of M.arvoresEm(q.x + dx, q.z + dz)) {
              if (!UA.noLeitoDaMalha(a.x, a.z)) continue;
              const o = pista.pertoDe(a.x, a.z, VISTA); if (!(o?.dist <= VISTA)) continue;
              if (o.s < DE || o.s > ATE) continue;
              achados.push({ tipo: 'arvore-na-rua-urbana', s: o.s, d: o.dist, mais: o.dist, x: +a.x.toFixed(1), z: +a.z.toFixed(1) });
            }
          }
        }
      }
      return { total: pista.total, alem: ALEM, achados, cidade: C ? { ...C.info(), monumentos: monumentos.length, monumentosEm: monumentos.length ? [monumentos[0][0], monumentos.at(-1)[0]] : null } : null, bocas: bocas.length, exemplo: bocas[0] && [bocas[0].position.toArray().map((v) => +v.toFixed(1)), bocas[0].geometry.type, bocas[0].material.side, bocas[0].parent?.parent === cena || bocas[0].parent === cena] };
    }, [PASSO, ATE, DE, VISTA]);
    if (process.env.DEPURAR) { console.log('bocas', r.bocas, JSON.stringify(r.exemplo)); for (const a of r.achados.filter((a) => a.tipo === 'urbano-sobre-pista')) console.log(' ', a.s, a.d.toFixed(1), a.mais.toFixed(2), a.mat); }
    if (r.semMundo) { console.log(`${slug} ${dist}: sem Mundo Real, pulado`); continue; }
    // superfícies urbanas: frestas e sobreposições, vistas de cima (tudo o que foi montado em volta da prova)
    let sup = null;
    if (URBANO) {
      const ex = await p.evaluate(() => {
        const D = window.__dbg, J = window.__jogo, cena = D.cena(), urb = cena.getObjectByName('construcoesUrbanas'), pista = J.pista();
        if (!urb) return null;
        const TIPO = { 'urbano-asfalto': 0, 'urbano-cruzamento': 0, 'urbano-calcada': 1, 'urbano-grama': 2 }, v = new D.THREE.Vector3(), out = [];
        urb.updateMatrixWorld(true);
        urb.traverse((o) => {
          const tipo = o.isMesh && !o.isInstancedMesh ? TIPO[(Array.isArray(o.material) ? o.material[0] : o.material)?.name] : undefined;
          if (tipo === undefined) return;
          const pos = o.geometry.attributes.position, idx = o.geometry.index, n = idx ? idx.count : pos.count;
          for (let t = 0; t + 2 < n; t += 3) {
            out.push(tipo);
            for (let k = 0; k < 3; k++) { v.fromBufferAttribute(pos, idx ? idx.getX(t + k) : t + k).applyMatrix4(o.matrixWorld); out.push(v.x, v.y, v.z); }
          }
        });
        const f = new Float32Array(out), b = new Uint8Array(f.buffer); let s = '';
        for (let i = 0; i < b.length; i += 0x8000) s += String.fromCharCode.apply(null, b.subarray(i, i + 0x8000));
        const faixa = []; for (let d = 0; d < pista.total; d += 2) { const q = pista.em(d); faixa.push([q.x, q.z, d]); }
        return { b64: btoa(s), faixa };
      });
      if (ex) {
        const buf = Buffer.from(ex.b64, 'base64'), tris = new Float32Array(buf.buffer, buf.byteOffset, buf.length / 4);
        // grade presa a múltiplos de 250 m: sem isso ela começava na beira do que estivesse montado, e o mesmo chão dava contas um pouco diferentes
        let x0 = Infinity, z0 = Infinity, x1 = -Infinity, z1 = -Infinity;
        for (let i = 0; i < tris.length; i++) { const k = i % 10; if (!k) continue; const e = (k - 1) % 3, v = tris[i]; if (e === 0) { if (v < x0) x0 = v; if (v > x1) x1 = v; } else if (e === 2) { if (v < z0) z0 = v; if (v > z1) z1 = v; } }
        x0 = Math.floor(x0 / 250) * 250; z0 = Math.floor(z0 / 250) * 250;
        const t0 = Date.now(), m = medirSuperficies(tris, { faixa: ex.faixa, x0, z0, x1, z1 });
        // metro da prova mais perto de cada defeito (grade de 50 m com os pontos do eixo)
        const G = 50, grade = new Map();
        for (const [x, z, d] of ex.faixa) { const k = Math.floor(x / G) + ',' + Math.floor(z / G); if (!grade.has(k)) grade.set(k, []); grade.get(k).push([x, z, d]); }
        const perto = (x, z) => {
          let best = { dist: Infinity, s: 0 };
          const i = Math.floor(x / G), j = Math.floor(z / G), raio = Math.ceil(VISTA / G) + 1;
          for (let a = -raio; a <= raio; a++) for (let c = -raio; c <= raio; c++) for (const [px, pz, d] of grade.get(i + a + ',' + (j + c)) || []) {
            const e = Math.hypot(px - x, pz - z); if (e < best.dist) best = { dist: e, s: d };
          }
          return best;
        };
        const filtra = (l) => l.map((a) => ({ ...a, ...perto(a.x, a.z) })).filter((a) => a.dist <= VISTA && a.s >= DE && a.s <= ATE); // (com --de/--ate, só o trecho pedido: o que está montado na largada não conta)
        sup = { frestas: filtra(m.frestas), sobreposto: filtra(m.sobreposto), invasao: filtra(m.invasao), ilhas: filtra(m.ilhas), area: m.area, ms: Date.now() - t0, tris: tris.length / 10 };
        // na beirada do parque trazido para o fim da prova (src/parqueNaProva.js) a rua da cidade acaba e quem fecha o chão é ele: ali vale o buraco-visto, abaixo
        { const L = sup.frestas, noParque = await p.evaluate((P) => { const F = window.__jogo.parqueFim?.(); return P.map(([x, z]) => !!F && [[0, 0], [7, 0], [-7, 0], [0, 7], [0, -7]].some(([a, b]) => F.peso(x + a, z + b) > 0)); }, L.map((a) => [a.x, a.z])); sup.frestas = L.filter((_, i) => !noParque[i]); }
        const tipo = { frestas: 'fresta-urbana', sobreposto: 'asfalto-sobreposto', invasao: 'calcada-sobre-asfalto' };
        for (const [k, nome] of Object.entries(tipo)) for (const a of sup[k]) r.achados.push({ tipo: nome, s: a.s, d: 0, mais: a.m2, m2: true });
      }
    }
    { const R = await p.evaluate(pecasNaRua); for (const [k, c] of Object.entries(R)) if (c.d < LIVRE && +k.slice(3) * 1000 >= DE - 10 && +k.slice(3) * 1000 <= ATE + 10) r.achados.push({ tipo: 'peca-na-rua', s: +k.slice(3) * 1000, d: c.d, mais: c.h1 }); }
    for (const [s, , pct] of await p.evaluate(buracosVistos)) if (s >= DE && s <= ATE) r.achados.push({ tipo: 'buraco-visto', s, d: 0, mais: pct });
    // junta em trechos: mesmo tipo, mesmo lado, pontos a até 6 m
    const trechos = [];
    for (const a of r.achados.sort((u, v) => u.tipo.localeCompare(v.tipo) || u.s - v.s)) {
      const lado = a.d < 0 ? 'esquerda' : 'direita', t = trechos.at(-1);
      if (a.m2) { // defeitos de área (superfícies urbanas): um trecho a cada 100 m da prova, com quantos e quanto
        if (t && t.tipo === a.tipo && Math.floor(a.s / 100) === Math.floor(t.ini / 100)) { t.fim = a.s; t.n++; t.m2 += a.mais; }
        else trechos.push({ tipo: a.tipo, ini: a.s, fim: a.s, n: 1, m2: a.mais, area: true });
        continue;
      }
      if (t && t.tipo === a.tipo && a.s - t.fim <= 6) { t.fim = a.s; t.max = Math.max(t.max, Math.abs(a.mais)); t.lados.add(lado); }
      else trechos.push({ tipo: a.tipo, ini: a.s, fim: a.s, max: Math.abs(a.mais), lados: new Set([lado]) });
    }
    console.log(`\n${slug} ${dist}${URBANO ? ' (urbano)' : ''}: ${(r.total / 1000).toFixed(2)} km (+ ${Math.round(r.alem)} m depois da chegada), ${trechos.length} trecho(s) com defeito`);
    const porTipo = {};
    if (r.cidade) console.log('  cidade nova:', JSON.stringify(r.cidade)); else if (CIDADE) { console.log('  cidade nova pedida e não montada'); total++; }
    for (const t of trechos) {
      porTipo[t.tipo] = (porTipo[t.tipo] || 0) + 1;
      if (t.area) continue;
      console.log(`  ${t.tipo.padEnd(19)} ${(t.ini / 1000).toFixed(3)}–${(t.fim / 1000).toFixed(3)} km  ${[...t.lados].join('/')}  até ${t.max.toFixed(2)} m`);
    }
    // superfícies urbanas: os 100 m piores de cada tipo e o total
    if (sup) {
      for (const nome of ['fresta-urbana', 'asfalto-sobreposto', 'calcada-sobre-asfalto']) {
        const l = trechos.filter((t) => t.tipo === nome).sort((u, v) => v.m2 - u.m2);
        for (const t of l.slice(0, 8)) console.log(`  ${nome.padEnd(21)} ${(Math.floor(t.ini / 100) / 10).toFixed(1)}–${(Math.floor(t.ini / 100) / 10 + 0.1).toFixed(1)} km  ${t.n} mancha(s), ${t.m2.toFixed(1)} m²`);
        if (l.length > 8) console.log(`  ${nome.padEnd(21)} … mais ${l.length - 8} trecho(s) de 100 m`);
      }
      const rs = resumoSuperficies(sup);
      console.log(`  superfícies urbanas (até ${VISTA} m da prova): ${rs.frestas} frestas (${rs.frestasM2} m²), ${rs.sobreposto} sobreposições (${rs.sobrepostoM2} m²), ${rs.invasao} calçadas sobre asfalto (${rs.invasaoM2} m²); ${rs.ilhas} ilhas cercadas de 40 a 400 m² (${rs.ilhasM2} m², só informativo); ${sup.tris} triângulos medidos em ${(sup.ms / 1000).toFixed(1)} s`);
      const infoMalha = await p.evaluate(() => window.__jogo.urbano?.()?.info?.().malha || null);
      if (MALHA) console.log('  malha unificada:', JSON.stringify(infoMalha));
      const infoCasas = await p.evaluate(() => { const i = window.__jogo.urbano?.()?.info?.(); return i && { casas: i.casas, afastadas: i.casasAfastadas, removidas: i.casasRemovidas }; });
      if (infoCasas) console.log('  casas da reconstrução:', JSON.stringify(infoCasas), '(afastadas/removidas: invadiam a prova)');
      registro.push({ slug, dist, malha: infoMalha, outros: trechos.filter((t) => !t.area).map((t) => ({ ...t, lados: [...t.lados] })), pontos: r.achados.filter((a) => !a.m2), resumo: rs, frestas: sup.frestas, sobreposto: sup.sobreposto, invasao: sup.invasao, ilhas: sup.ilhas });
    }
    if (trechos.length) console.log('  resumo:', JSON.stringify(porTipo));
    total += trechos.length;
    if (FOTOS && trechos.length) {
      fs.mkdirSync(FOTOS, { recursive: true }); await p.setViewportSize(tela);
      for (const t of trechos.filter((t) => !t.area).slice(0, 12)) {
        const s0 = Math.max(0, t.ini - 25);
        await p.evaluate((a) => {
          const J = window.__jogo, s = J.estado, q = J.pista().em(a);
          Object.assign(s, { s: a, sMax: a, x: q.x, z: q.z, ang: q.ang, d: 0, parado: 0 }); s.v = 0.01; s.paceBase = 99999;
          J.mundo()?.atualizar(q.x, q.z, 0, true); J.urbano?.()?.atualizar(q.x, q.z, 1e12, true);
        }, s0);
        await p.waitForTimeout(2500);
        await p.screenshot({ path: `${FOTOS}/${slug.slice(0, 24)}-${dist}-${t.tipo}-${Math.round(t.ini)}.png` });
      }
    }
  }
  await ctx.close();
}
await b.close();
if (JSON_SAIDA) fs.writeFileSync(JSON_SAIDA, JSON.stringify(registro));
console.log(`\n${total} trecho(s) com defeito no total`);
if (tem('--falhar') && total) process.exit(1);
