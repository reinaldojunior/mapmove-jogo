// Bicicleta no velódromo: pista, força, vácuo, rivais, provas e o que fica guardado. Só contas: nada aqui abre o navegador.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as P from '../ecologico/pista-conta.js';
import { altoVelo, doVelo, noVelo, naVolta } from '../ecologico/velodromo-lugares.js';
import { capacetePista, cavalete, pecasBici } from '../ecologico/pista-bici.js';
import { CAVALETE, MODOS, lerDados, perto, rivaisDe } from '../ecologico/pista-jogo.js';
import { PERSONAGENS } from '../src/personagens.js';

const sorteDe = (s) => () => (s = (s * 16807) % 2147483647) / 2147483647;
/** mantém a linha preta, como quem segura a alavanca um pouco na curva */
const segura = (C, e = 0.25) => { const p = P.ponto(C.d, C.e), k = p.r ? Math.max(-0.5, Math.min(0.75, (C.v * C.v / p.r * Math.cos(p.k) - P.G * Math.sin(p.k)) * 0.13)) : 0; return Math.max(-1, Math.min(1, (e - C.e) * 1.1 - k * 0.3)); };
const roda = (modo, nivel, tatica, max = 200, semente = 7) => { const S = P.criarProva(modo, { nivel, sorte: sorteDe(semente) }), E = []; for (let t = 0; t < max && S.fase !== 'fim'; t += 1 / 30) E.push(...S.anda(1 / 30, { freia: false, ...tatica(S) })); return { S, E }; };
const ritmo = (S) => ({ forca: 'ritmo', lado: segura(S.eu) }), forte = (S) => ({ forca: 'forte', lado: segura(S.eu) }), sempre = (S) => ({ forca: 'arranca', lado: segura(S.eu) }), poupa = (S) => { const falta = S.P.voltas * P.VOLTA - S.andou(S.eu); return { forca: S.t < 3 || falta < 130 ? 'arranca' : S.eu.folego > 0.4 ? 'forte' : 'ritmo', lado: segura(S.eu) }; };

test('pista: volta fechada, sem salto, na mesma altura do chão que já existe e sempre virando à esquerda', () => {
  assert.ok(P.VOLTA > 240 && P.VOLTA < 252); for (const e of [-0.5, 0.2, 3, 6]) { let a = P.ponto(0, e); const ini = a; for (let q = 0.25; q <= P.VOLTA + 0.01; q += 0.25) { const b = P.ponto(q, e), d = Math.hypot(b.u - a.u, b.v - a.v); assert.ok(d < 0.34, `salto de ${d} em ${q}`); assert.ok((b.u - a.u) * a.tu + (b.v - a.v) * a.tv > 0, 'andou para trás'); assert.ok(a.tu * b.tv - a.tv * b.tu < 1e-9, 'virou à direita'); if (e > 0) assert.ok(Math.abs(altoVelo(...doVelo(b.u, b.v)) - b.y) < 0.02, `altura em ${q}, ${e}`); a = b; } assert.ok(Math.hypot(a.u - ini.u, a.v - ini.v) < 0.6); }
  const c = P.ponto(0, 0.3); assert.ok(Math.abs(c.u - P.CHEGADA_U) < 0.01 && c.v > 0, 'a chegada é na reta da arquibancada');
});
test('sem mexer na alavanca a bicicleta fica na linha preta; para a esquerda ela desce na faixa azul, que é mais lenta', () => {
  const solto = roda('relogio', 1, () => ({ forca: 'ritmo', lado: 0 }), 70).S, azul = roda('relogio', 1, () => ({ forca: 'ritmo', lado: -1 }), 70).S; assert.ok(solto.eu.e > 0.1 && solto.eu.e < 1, `parou em ${solto.eu.e}`); assert.ok(azul.eu.e < -0.3); assert.ok(azul.eu.d < solto.eu.d - 60);
});
test('rampa: devagar demais na curva escorrega para baixo, com velocidade fica; no alto ninguém passa da mureta; descer dá velocidade', () => {
  const C = P.criarCiclista({ d: 45, e: 4 }); C.v = 3; C.y = P.ponto(45, 4).y; const E = []; for (let i = 0; i < 120; i++) E.push(...P.pedala(C, 1 / 60, { forca: 'alivia', lado: 0 })); assert.ok(E.includes('escorregou')); assert.ok(C.e < 0.4 && !C.cai);
  const D = P.criarCiclista({ d: 30, e: 4 }); D.v = 12; D.y = P.ponto(30, 4).y; for (let i = 0; i < 120; i++) P.pedala(D, 1 / 60, { forca: 'forte', lado: 0 }); assert.ok(D.e > 2.5 && D.e < 5); for (let i = 0; i < 600; i++) P.pedala(D, 1 / 60, { forca: 'forte', lado: 1 }); assert.ok(D.e <= P.ALTO);
  const A = P.criarCiclista({ d: 30, e: 6 }); A.v = 11; A.y = P.ponto(30, 6).y; for (let i = 0; i < 150 && A.e > 0.5; i++) P.pedala(A, 1 / 60, { forca: 'alivia', lado: -1 }); assert.ok(A.v > 12, `desceu a ${A.v}`);
});
test('fôlego e vácuo: arrancada cansa, atrás de alguém o vento diminui e o fôlego volta mais depressa', () => {
  const C = P.criarCiclista(); let cansou = 0; for (let i = 0; i < 60 * 12; i++) if (P.pedala(C, 1 / 60, { forca: 'arranca', lado: 0 }).includes('cansou')) cansou++; assert.equal(cansou, 1); assert.equal(C.forca, 'cansado');
  const par = (gap) => { const A = P.criarCiclista({ d: 0 }), B = P.criarCiclista({ d: gap }); A.v = B.v = 12; A.folego = 0.4; for (let i = 0; i < 720; i++) { /* 12 s: dá tempo de a velocidade assentar */ B.v = 12; B.e = A.e; P.pedala(A, 1 / 60, { forca: 'ritmo', lado: 0 }, { grupo: [A, B] }); B.d = A.d + gap; } return A; }; const perto_ = par(2.2), longe = par(60); assert.ok(perto_.vacuo > 0.8 && longe.vacuo === 0); assert.ok(perto_.v > longe.v + 0.4); assert.ok(perto_.folego > longe.folego + 0.04);
});
test('contra o relógio: conta a volta, guarda a melhor com as parciais e diz a diferença', () => {
  const { S, E } = roda('relogio', 1, forte, 75), V = E.filter(([e]) => e === 'volta'); assert.ok(V.length >= 3); assert.equal(V[0][2], true); assert.equal(V[0][3], null); assert.equal(S.melhor.t, Math.min(...S.tempos)); assert.equal(S.melhor.q.length, 3); assert.ok(S.melhor.q[0] < S.melhor.q[1] && S.melhor.q[2] < S.melhor.t); assert.ok(S.tempos.every((t) => t > 14 && t < 40), S.tempos.join()); assert.equal(E.filter(([e]) => e === 'conta').length, 2);
});
test('corrida: quem só passeia perde, quem aperta arrancada o tempo todo não ganha no médio, quem poupa ganha no leve', () => {
  for (const n of [0, 1, 2]) assert.equal(roda('corrida', n, ritmo).S.resultado.lugar, 4); assert.ok(roda('corrida', 2, sempre).S.resultado.lugar >= 3); for (const s of [3, 50, 900]) assert.equal(roda('corrida', 0, poupa, 200, s).S.resultado.lugar, 1);
  const { S } = roda('corrida', 1, forte); assert.ok(S.resultado.t > 55 && S.resultado.t < 90); for (const C of S.rivais) assert.ok(C.d > 620, `${C.nome} ficou para trás: ${C.d}`);
});
test('corrida: ninguém passa por dentro de ninguém', () => {
  const S = P.criarProva('corrida', { nivel: 1, sorte: sorteDe(5) }); let dentro = 0, n = 0; while (S.fase !== 'fim' && n++ < 6000) { S.anda(1 / 30, forte(S)); for (const A of S.grupo) for (const B of S.grupo) if (A !== B && Math.abs(A.d - B.d) < 1.1 && Math.abs(A.e - B.e) < 0.34) dentro++; } assert.ok(dentro < 12, `${dentro} quadros encostados`);
});
test('perseguição: começa um de cada lado; alcançar encerra antes, e sem alcançar vale quem está na frente', () => {
  const S0 = P.criarProva('perseguicao'); assert.ok(Math.abs(S0.rivais[0].d - P.VOLTA / 2) < 0.01); const g = roda('perseguicao', 0, poupa).S.resultado, p = roda('perseguicao', 2, () => ({ forca: 'alivia', lado: 0 })).S.resultado; assert.equal(g.ganhou, true); assert.equal(p.ganhou, false); assert.equal(p.como, 'alcancou'); assert.ok(p.t < 60);
});
test('depois da chegada todos freiam e a prova não muda mais de resultado', () => { const { S } = roda('corrida', 0, poupa), r = JSON.stringify(S.resultado); for (let i = 0; i < 300; i++) S.anda(1 / 30, { forca: 'arranca', lado: 1 }); assert.equal(JSON.stringify(S.resultado), r); assert.ok(S.eu.v < 9); });
test('guardado no aparelho: aceita só o que faz sentido; nada vai para ranking ou conta', () => {
  const zero = lerDados({}); assert.equal(zero.melhor, null); assert.equal(zero.nivel, 0); assert.equal(Object.keys(zero.ganhou).length, 12); assert.ok(Object.values(zero.ganhou).every((v) => v.join() === '0,0,0')); assert.equal(lerDados({ melhor: { t: 1 } }).melhor, null); assert.deepEqual(lerDados({ melhor: { t: 18.2, q: [4, 'x', 9] }, nivel: 2, ganhou: { corrida: [3, -2] } }), { melhor: { t: 18.2, q: [4, 9] }, ganhou: { ...zero.ganhou, corrida: [3, 0, 0] }, nivel: 2 });
  for (const f of ['pista-conta.js', 'pista-provas.js', 'pista-bici.js', 'pista-jogo.js']) assert.doesNotMatch(readFileSync(new URL('../ecologico/' + f, import.meta.url), 'utf8').replace(/^\/\/.*$/gm, ''), /supabase|fetch\(|ranking|recordes?\.js|portal/i, f);
});
test('rivais: personagens que existem, com capacete, e nunca iguais ao de quem joga', () => { for (const m of MODOS.map(([k]) => k)) for (const n of [0, 1, 2]) for (const meu of Object.keys(PERSONAGENS)) { const L = rivaisDe(m, n, meu).map(([id]) => id); assert.equal(L.length, P.PROVAS[m].rivais); assert.equal(new Set([...L, meu]).size, L.length + 1); for (const id of L) assert.ok(PERSONAGENS[id] && PERSONAGENS[id].humano !== false, id); } });
test('onde pegar a bicicleta: na pista e em volta dela, não na grama, no túnel nem na rua; o cavalete fica fora da pista', () => {
  const em = (u, v, y) => perto(...doVelo(u, v), y); assert.ok(em(10, 21) && em(0, 17) && em(0.6, 28.5) && em(50, 2)); assert.ok(!em(0, 0) && !em(-20, 30) && !em(80, 0)); assert.ok(!em(50, -0.7, -5.9)); const [d] = naVolta(...CAVALETE); assert.ok(d < -1.8 && d > -4, `cavalete a ${d}`); assert.ok(noVelo(...doVelo(3, 4)).every((x, i) => Math.abs(x - [3, 4][i]) < 1e-9));
});
test('peso das peças: bicicleta, capacete e cavalete leves', () => { const n = (L) => L.reduce((s, g) => s + g.attributes.position.count / 3, 0), b = (d) => Object.values(pecasBici(0xff0000, d)).reduce((s, L) => s + n(L), 0); assert.ok(b(0) < 1600 && b(2) < 3500); assert.ok(n(capacetePista(0xff0000, 2)) < 1800); assert.ok(cavalete(0).geometry.attributes.position.count / 3 < 5200); for (const g of capacetePista(0xff0000, 2)) for (const v of g.attributes.position.array) assert.ok(Number.isFinite(v)); });
