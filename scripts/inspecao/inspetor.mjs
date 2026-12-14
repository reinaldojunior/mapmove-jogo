#!/usr/bin/env node
// Inspetor do cenário: percorre a prova inteira no jogo de verdade (navegador sem tela) e acusa os defeitos visuais
// que já apareceram no celular e que um conserto pontual não impede de voltar em outro trecho:
//
//   chao-sobre-pista   o chão (malha do Mundo Real) passa por cima do asfalto ou da calçada da prova
//                      (ex.: "dentes de grama" no 10K, 2,6 km: duas passagens lado a lado com alturas diferentes)
//   boca-solta         pedaço de rua transversal do jogo flutuando ou afundado sobre a pista
//                      (ex.: plano cinza no 10K, 602 m: a tira reta de 34 m atravessando a pista na curva)
//   urbano-sobre-pista rua, calçada, lago ou campo da reconstrução urbana (?urbano=1) em cima da prova
//   chao-sobre-rua-urbana  o chão passa por cima do asfalto de uma rua da reconstrução urbana (até ~120 m da prova)
//                      (ex.: buracos na rodovia perto do 6K, 240 m: o chão pegava a altura de outro ponto da rua em rampa)
//
// uso (servidor de dev rodando: npx vite --port 5191 --strictPort):
//   node scripts/inspecao/inspetor.mjs [--prova slug] [--dist 10K,21K] [--urbano] [--passo 2] [--fotos pasta] [--falhar]
//   sem --prova: todas as provas com Mundo Real. --fotos: um print na câmera do jogo no começo de cada trecho com defeito.
//   --falhar: sai com código 1 se achar defeito (para rodar antes de publicar).
// Saída: lista de trechos (distância de início e fim, lado, quanto passou) e um resumo por tipo.
import { createRequire } from 'node:module';
import fs from 'node:fs';
const require = createRequire(import.meta.url);
const { chromium, devices } = require('playwright');

const arg = (k, pad) => { const i = process.argv.indexOf(k); return i < 0 ? pad : process.argv[i + 1]; };
const tem = (k) => process.argv.includes(k);
const PORTA = process.env.PORTA || 5191, PASSO = +arg('--passo', 2), ATE = +arg('--ate', 1e9), FOTOS = arg('--fotos', null), URBANO = tem('--urbano');
const src = fs.readFileSync(new URL('../../src/main.js', import.meta.url), 'utf8');
const comMundo = [...src.matchAll(/\{ slug: '([^']+)'[^\n]*?mundo: '/g)].map((m) => m[1]);
const provas = arg('--prova', null) ? [arg('--prova')] : comMundo;
const distFiltro = arg('--dist', null)?.split(',');

const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
let total = 0;
for (const slug of provas) {
  // distâncias da prova (a tela de escolha mostra uma por botão)
  const ctx = await b.newContext({ ...devices['Pixel 7'] }), p = await ctx.newPage();
  p.on('pageerror', (e) => console.log('  [erro na página]', e.message));
  await p.addInitScript((s) => localStorage.setItem('mapmove-prova', s), slug);
  const abrir = async () => {
    await p.goto(`http://localhost:${PORTA}/${URBANO ? '?urbano=1' : ''}`, { waitUntil: 'load' });
    await p.waitForTimeout(4000);
    if (await p.isVisible('#btnPopupAgoraNao')) await p.click('#btnPopupAgoraNao');
    await p.click('#btnJogar'); await p.waitForTimeout(1200);
  };
  await abrir();
  const dists = (await p.evaluate(() => [...document.querySelectorAll('#provaDistancias button')].map((x) => x.dataset.rotulo || x.textContent.trim())))
    .filter((d) => !distFiltro || distFiltro.some((f) => d.includes(f)));
  for (const [n, dist] of dists.entries()) {
    if (n) await abrir();
    await p.locator('#provaDistancias button', { hasText: dist }).first().click();
    await p.click('#btnCorrer');
    await p.waitForSelector('#btnLargar', { state: 'visible', timeout: 600000 });
    await p.click('#btnLargar');
    await p.waitForFunction(() => window.__jogo.estado.modo === 'jogando', null, { timeout: 600000 });
    // o mapa (ruas transversais, placas) chega depois da largada: espera ele montar
    await p.waitForFunction(() => window.__jogo.osm?.() && window.__jogo.travessas().length > 0, null, { timeout: 120000 }).catch(() => console.log('  (sem ruas transversais nesta prova)'));
    await p.waitForTimeout(2000);
    const r = await p.evaluate(async ([PASSO, ATE]) => {
      const J = window.__jogo, D = window.__dbg, m = J.mundo(), pista = J.pista(), T = D.THREE, cena = D.cena();
      if (!m) return { semMundo: true };
      const urb = cena.getObjectByName('construcoesUrbanas');
      const bocas = J.travessas().flatMap((t) => (t.objs || []).flatMap((o) => { const a = []; o.updateMatrixWorld(true); o.traverse((c) => { if (c.isMesh) a.push(c); }); return a; }));
      const ray = new T.Raycaster(), baixo = new T.Vector3(0, -1, 0), achados = [];
      const LIM = 7.4; // beira da calçada da prova (LIMITE_CALCADA = 7,6)
      for (let s = 0; s < Math.min(ATE, pista.total); s += PASSO) {
        const q = pista.em(s), [rx, rz] = [Math.cos(q.ang), Math.sin(q.ang)];
        // urbano: monta o que fica em volta deste ponto (a camada só mostra os pedaços perto do corredor)
        if (urb && s % 100 < PASSO) {
          J.urbano()?.atualizar(q.x, q.z, 1e12, true); urb.updateMatrixWorld(true);
          // chão por cima do asfalto das ruas urbanas em volta (100 × 240 m em volta, a cada 6 m)
          for (let a = -50; a < 50; a += 6) for (let d = -120; d <= 120; d += 6) {
            if (Math.abs(d) < 10) continue;
            const x = q.x + Math.cos(q.ang + Math.PI / 2) * a + rx * d, z = q.z + Math.sin(q.ang + Math.PI / 2) * a + rz * d;
            if (pista.pertoDe(x, z, 12).dist < 12) continue; // outra passagem da prova: o desenho dela manda
            ray.set(new T.Vector3(x, q.y + 200, z), baixo);
            const hit = ray.intersectObject(urb, true).find((h) => !h.object.isInstancedMesh);
            if (!hit || !/asfalto|cruzamento/.test(hit.object.material.name)) continue;
            const h = m.alturaMalha ? m.alturaMalha(x, z) : m.altura(x, z);
            if (h > hit.point.y + 0.08) achados.push({ tipo: 'chao-sobre-rua-urbana', s, d, mais: h - hit.point.y, mat: hit.object.material.name });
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
        }
      }
      return { total: pista.total, achados, bocas: bocas.length, exemplo: bocas[0] && [bocas[0].position.toArray().map((v) => +v.toFixed(1)), bocas[0].geometry.type, bocas[0].material.side, bocas[0].parent?.parent === cena || bocas[0].parent === cena] };
    }, [PASSO, ATE]);
    if (process.env.DEPURAR) { console.log('bocas', r.bocas, JSON.stringify(r.exemplo)); for (const a of r.achados.filter((a) => a.tipo === 'urbano-sobre-pista')) console.log(' ', a.s, a.d.toFixed(1), a.mais.toFixed(2), a.mat); }
    if (r.semMundo) { console.log(`${slug} ${dist}: sem Mundo Real, pulado`); continue; }
    // junta em trechos: mesmo tipo, mesmo lado, pontos a até 6 m
    const trechos = [];
    for (const a of r.achados.sort((u, v) => u.tipo.localeCompare(v.tipo) || u.s - v.s)) {
      const lado = a.d < 0 ? 'esquerda' : 'direita', t = trechos.at(-1);
      if (t && t.tipo === a.tipo && a.s - t.fim <= 6) { t.fim = a.s; t.max = Math.max(t.max, Math.abs(a.mais)); t.lados.add(lado); }
      else trechos.push({ tipo: a.tipo, ini: a.s, fim: a.s, max: Math.abs(a.mais), lados: new Set([lado]) });
    }
    console.log(`\n${slug} ${dist}${URBANO ? ' (urbano)' : ''}: ${(r.total / 1000).toFixed(2)} km, ${trechos.length} trecho(s) com defeito`);
    const porTipo = {};
    for (const t of trechos) {
      porTipo[t.tipo] = (porTipo[t.tipo] || 0) + 1;
      console.log(`  ${t.tipo.padEnd(19)} ${(t.ini / 1000).toFixed(3)}–${(t.fim / 1000).toFixed(3)} km  ${[...t.lados].join('/')}  até ${t.max.toFixed(2)} m`);
    }
    if (trechos.length) console.log('  resumo:', JSON.stringify(porTipo));
    total += trechos.length;
    if (FOTOS && trechos.length) {
      fs.mkdirSync(FOTOS, { recursive: true });
      for (const t of trechos.slice(0, 12)) {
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
console.log(`\n${total} trecho(s) com defeito no total`);
if (tem('--falhar') && total) process.exit(1);
