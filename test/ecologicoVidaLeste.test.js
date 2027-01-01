// Vida no quarteirão do velódromo: torcida, patos, capivaras, gente a pé e ciclistas (vida-leste.js, patos.js, capivaras.js). Só contas, sem tela.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as Q from '../ecologico/quarteirao-lugares.js';
import { ARQ, ESCADAS_A } from '../ecologico/velodromo-lugares.js';
import { A_PE, CALCADA_ACESSO, DE_BICI, FAMILIA_L, LUGARES_TORCIDA, RECANTO_L, RODA_L, abrirCaminhos, animo, assentos, criarTorcida, passando, podeCapivara } from '../ecologico/vida-leste.js';
import { BANDOS, NA_GRAMA, criarPatos, nadar, triangulos } from '../ecologico/patos.js';

const agua = (x, z) => Q.beira(Q.LAGOA, x, z);

test('torcida: cada um no seu lugar, com as escadas livres, e mais gente no computador que no celular', () => {
  assert.ok(LUGARES_TORCIDA[0] > LUGARES_TORCIDA[1] && LUGARES_TORCIDA[1] > LUGARES_TORCIDA[2]);
  for (const n of LUGARES_TORCIDA) { const L = assentos(n); assert.equal(L.length, n); assert.equal(new Set(L.map((a) => a[2])).size, n, 'dois no mesmo lugar');
    for (const [u, fila] of L) { assert.ok(u > ARQ.u0 && u < ARQ.u1 && fila >= 0 && fila < ARQ.degraus); for (const [a, b] of ESCADAS_A) assert.ok(u < a || u > b, 'gente sentada na escada'); } }
});

test('torcida: só aparece com prova, levanta na largada, na última volta e na chegada', () => {
  const S = (o) => ({ fase: 'corre', t: 40, tFim: 0, voltas: 2, P: { voltas: 8 }, grupo: [], ...o });
  assert.equal(animo(null), 0); assert.ok(animo(S({ t: 1 })) > 0.6); assert.ok(animo(S()) < 0.3); assert.ok(animo(S({ voltas: 7 })) > 0.6); assert.equal(animo(S({ fase: 'fim', tFim: 2 })), 1); assert.ok(animo(S({ fase: 'fim', tFim: 20 })) < 0.6);
  assert.deepEqual(passando(S({ fase: 'conta', grupo: [{ d: 0, e: 0, v: 9 }] })), []); for (const [, f] of passando(S({ grupo: Array.from({ length: 30 }, (_, i) => ({ d: i * 8, e: 0, v: 12 })) }))) assert.ok(f > 0 && f <= 1);
  const T = criarTorcida({ nivel: 1 }); assert.equal(T.gente.length, LUGARES_TORCIDA[1]); const cam = { position: { x: T.lugar.x, y: 0, z: T.lugar.z } }; assert.deepEqual(T.quem(0.1, null, null, cam), []); assert.deepEqual(T.quem(0.1, S(), 'livre', cam), [], 'na volta livre a arquibancada fica vazia');
});

test('patos: nadam sempre dentro da água, também quando alguém chega perto', () => {
  let sem = 5; const sorte = () => { sem = (sem * 16807) % 2147483647; return sem / 2147483647; };
  for (const nivel of [0, 2]) { const { bandos } = criarPatos({ agua: 0, dentro: agua, piso: () => 0, nivel }); assert.equal(bandos.length, BANDOS.length);
    for (const B of bandos) { assert.ok(agua(...B.casa) < -1, `casa de ${B.tipo} fora da água`); for (let i = 0; i < 4000; i++) { nadar(B, 0.05, { dentro: agua, sorte, fugir: i % 500 < 60 ? { x: B.P[0].x + 3, z: B.P[0].z + 1 } : null }); if (i % 20 === 0) for (const p of B.P) assert.ok(agua(p.x, p.z) < 0, `${p.tipo} fora da água em ${p.x}, ${p.z}`); } } }
  for (const [tipo, x, z] of NA_GRAMA) assert.ok(agua(x, z) > 0.2 && Q.ate(Q.TRILHA_B, x, z)[0] > 2, `${tipo} na grama em lugar errado`);
  for (const tipo of ['irere', 'branco', 'filhote']) { assert.ok(triangulos(tipo, 0) < 2600, `${tipo} pesado`); assert.ok(triangulos(tipo, 2) <= triangulos(tipo, 0)); }
});

test('capivaras: a família fica na grama, fora da trilha, e a que nada não encosta na margem', () => {
  for (const [u, v, , faz] of FAMILIA_L) if (faz !== 'nada') assert.ok(podeCapivara(RECANTO_L[0] + u, RECANTO_L[1] + v), `capivara em lugar errado: ${u}, ${v}`);
  for (let i = 0; i < 48; i++) { const f = i / 48 * Math.PI * 2; assert.ok(agua(RODA_L.x + Math.cos(f) * RODA_L.a, RODA_L.z + Math.sin(f) * RODA_L.b) < -0.5, 'a que nada bate na margem'); }
});

test('gente e bicicletas: cada um no seu caminho, e o povo do parque ganha os trechos novos', () => {
  assert.ok(CALCADA_ACESSO.length > 20); for (const [x, z] of CALCADA_ACESSO) { const d = Q.ate(Q.ACESSO, x, z)[0]; assert.ok(d > Q.CALCADA_A[0] - 0.3 && d < Q.CALCADA_A[1] + 0.3, `fora da calçada: ${d}`); }
  const povo = { amostras: { PE: [], CICLO: [] } }; abrirCaminhos(povo); assert.ok(povo.amostras.PE.length > 100 && povo.amostras.CICLO.length > 40);
  for (const [nome, L] of [['a pé', A_PE], ['bicicleta', DE_BICI]]) for (const [P, fora] of L) { assert.ok(fora > 0 && fora < 2, nome); for (const [x, z] of P) assert.ok(agua(x, z) > 0, `${nome} dentro da lagoa em ${x}, ${z}`); }
});

test('vida: nada de fora, nada que gaste rede além do que o jogo já tem', () => {
  for (const f of ['vida-leste', 'patos']) { const s = readFileSync(new URL(`../ecologico/${f}.js`, import.meta.url), 'utf8'); assert.ok(!/PointLight|SpotLight|DirectionalLight|TextureLoader|fetch\(|https?:/.test(s), f); }
});
