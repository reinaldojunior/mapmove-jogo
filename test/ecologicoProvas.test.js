// As provas oficiais do velódromo: velocidade, equipes, keirin, omnium e madison. Só as regras: nada aqui abre o navegador.
import test from 'node:test';
import assert from 'node:assert/strict';
import { VOLTA, criarCiclista, dif, mira } from '../ecologico/pista-conta.js';
import { LUGARES, MOTO, OFICIAIS, OMNIUM, criarOficial, segue } from '../ecologico/pista-provas.js';
import { ETAPAS, PROVAS_OFICIAIS, motoDe, rivaisDe } from '../ecologico/pista-jogo.js';
import { pecasMotor } from '../ecologico/pista-bici.js';
import { PERSONAGENS } from '../src/personagens.js';

const sorteDe = (s) => () => (s = (s * 16807) % 2147483647) / 2147483647, passeia = (S) => ({ forca: 'ritmo', lado: mira(S.eu, 0.3) });
/** quem joga direito: fica na roda, poupa e ataca no fim; reveza e troca quando a prova pede */
function joga(S) {
  const C = S.eu, falta = S.meta - S.andou(C), volta = VOLTA - (S.andou(C) - S.voltas * VOLTA), n = S.P.sprint ? (S.P.sprint - S.voltas % S.P.sprint - 1) * VOLTA + volta : ['tempo', 'eliminacao'].includes(S.modo) ? volta : falta, G = (S.moto?.fila ? [...S.grupo, S.moto] : S.grupo).filter((o) => o !== C && !o.fora && !o.descansa && !o.saiu && (o.time === undefined || o.time === C.time)); let A = null, g0 = 9; for (const o of G) { const g = dif(C, o); if (g > 0 && g < g0) { g0 = g; A = o; } }
  if (S.modo === 'madison' && S.perto) S.troca = true; if (S.modo === 'persEquipes') { if (S.puxo && C.puxou > VOLTA && falta > 200) C.sai = true; if (C.sai) { const T = S.grupo.filter((o) => o.time === 0 && o !== C && o.e < 1.9).sort((a, b) => a.d - b.d)[0]; if (dif(C, T) > 1.2) C.sai = false; else return { forca: 'alivia', lado: mira(C, 3.5), freia: C.v > T.v - 1 }; } return A && !S.puxo ? segue(C, A) : { forca: falta < 130 ? 'arranca' : 'forte', lado: mira(C, 0.3) }; }
  if (S.modo === 'velEquipes' && S.vez !== 2) return A ? segue(C, A) : { forca: 'forte', lado: mira(C, 0.3) }; if (n < 125 && (C.folego > 0.3 || falta < 130 || C.at) || (S.modo === 'velEquipes' && C.folego > n / VOLTA)) { C.at = n < 125; return { forca: 'arranca', lado: mira(C, A && g0 < 6 ? A.e + 1 : 0.3) }; } C.at = false; return S.t < 3 ? { forca: 'arranca', lado: mira(C, 0.3) } : A ? segue(C, A) : { forca: C.folego > 0.7 ? 'forte' : 'ritmo', lado: mira(C, 0.3) };
}
const roda = (modo, nivel, tatica, semente = 77, ver = null, mais = {}) => { const S = criarOficial(modo, { nivel, sorte: sorteDe(semente), ...mais }), E = []; for (let t = 0; t < 260 && S.fase !== 'fim'; t += 1 / 30) { E.push(...S.anda(1 / 30, { freia: false, ...tatica(S) })); ver?.(S); } return { S, E }; };

test('as modalidades de verdade estão todas no cartão, e o omnium tem as suas quatro provas', () => {
  assert.deepEqual(PROVAS_OFICIAIS.map(([k]) => k), ['velocidade', 'velEquipes', 'keirin', 'persEquipes', 'omnium', 'madison']); assert.deepEqual(ETAPAS.map(([k]) => k), OMNIUM); assert.deepEqual(OMNIUM, ['scratch', 'tempo', 'eliminacao', 'pontos']); assert.deepEqual(LUGARES.slice(0, 3), [40, 38, 36]);
});
for (const modo of Object.keys(OFICIAIS)) test(`${modo}: acaba, quem joga direito ganha no leve, quem só passeia perde no médio e ninguém atravessa ninguém`, () => {
  let dentro = 0, n = 0; const ver = (S) => { n++; for (const A of S.grupo) { assert.ok(Number.isFinite(A.d + A.e + A.v + A.folego)); for (const B of S.grupo) if (A.i < B.i && Math.abs(dif(A, B)) < 1 && Math.abs(A.e - B.e) < 0.3) dentro++; } };
  const bom = [3, 77, 512].map((s) => roda(modo, 0, joga, s, ver).S); assert.ok(bom.every((S) => S.resultado && S.lugar <= (modo === 'keirin' ? 4 : 3))); if (modo !== 'keirin') assert.ok(bom.some((S) => S.lugar === 1), bom.map((S) => S.lugar).join()); assert.ok(dentro / n < 0.05, `${dentro} de ${n} quadros encostados`);
  const S = roda(modo, 1, passeia).S; assert.equal(S.resultado.ganhou, false); assert.ok(S.resultado.linhas.length && S.resultado.linhas.every((l) => typeof l === 'string' && !/NaN|undefined/.test(l))); for (const t of S.placar('40 km/h')) assert.doesNotMatch(t, /NaN|undefined/); const r = JSON.stringify(S.resultado); for (let i = 0; i < 150; i++) S.anda(1 / 30, { forca: 'arranca', lado: 1 }); assert.equal(JSON.stringify(S.resultado), r, 'o resultado não muda depois do fim');
});
test('velocidade: melhor de três; a segunda bateria ganha encerra', () => {
  const a = roda('velocidade', 0, joga, 3).S.resultado; assert.equal(a.serie[0] + a.serie[1], 1); assert.equal(a.segue, true); const b = roda('velocidade', 1, passeia, 3, null, { serie: [1, 1] }).S.resultado; assert.deepEqual(b.serie, [1, 2]); assert.equal(b.segue, false); assert.equal(b.ganhou, false);
});
test('keirin: a moto vai de 30 a 50 km/h, sai a três voltas do fim e ninguém passa antes', () => {
  let maior = 0, saiu = null; const tudo = () => ({ forca: 'arranca', lado: 0 }); roda('keirin', 1, tudo, 9, (S) => { const M = S.moto; if (M.fila) { maior = Math.max(maior, M.v); for (const C of S.grupo) assert.ok(C.d <= M.d - 1.9, `${C.nome} passou a moto`); } else saiu ??= M.d / VOLTA; }); assert.ok(maior > 13.3 && maior <= MOTO.ate + 0.01, `${maior * 3.6} km/h`); assert.ok(Math.abs(saiu - 3) < 0.03, `saiu em ${saiu} voltas`); assert.equal(OFICIAIS.keirin.voltas - MOTO.voltas, 3);
});
test('equipes: na velocidade cada um puxa uma volta; na perseguição a fila reveza e vale o terceiro do time', () => {
  const puxou = new Set(); roda('velEquipes', 1, joga, 77, (S) => { const T = S.grupo.slice(3).filter((C) => !C.saiu).sort((a, b) => b.d - a.d); if (T[0]) puxou.add(T[0].i); }); assert.equal(puxou.size, 3);
  const frente = [new Set(), new Set()], { S } = roda('persEquipes', 1, joga, 77, (S) => { for (const t of [0, 1]) frente[t].add(S.grupo.filter((C) => C.time === t && !C.saindo && C.e < 1.2).sort((a, b) => b.d - a.d)[0]?.i); }); assert.ok(frente[0].size >= 4 && frente[1].size >= 4, `${frente.map((f) => f.size)}`); const feitos = S.grupo.filter((C) => C.time === 0 && S.andou(C) >= S.meta).length; assert.ok(feitos >= 3 || S.grupo.filter((C) => C.time === 1 && S.andou(C) >= S.meta).length >= 3);
});
test('pontos: tempo dá 1 por volta a partir da segunda; sprints dão 5, 3, 2 e 1, e o último vale o dobro', () => {
  const soma = (S) => S.grupo.reduce((a, C) => a + C.pts - 20 * C.ganhas, 0); assert.equal(soma(roda('tempo', 0, joga).S), 5); assert.equal(soma(roda('pontos', 0, joga).S), 3 * 11 + 22); assert.equal(soma(roda('madison', 0, joga).S), 2 * 11 + 22);
  const S = roda('pontos', 0, joga, 77, null, { soma: [100, 0, 0, 0, 0, 0] }).S; assert.equal(S.resultado.ordem[0], 0, 'os pontos das outras provas do omnium contam'); assert.ok(S.grupo[0].pts >= 100);
});
test('eliminação: a primeira volta não tira ninguém; depois sai um por volta, até a final entre dois', () => {
  const por = {}; const { S } = roda('eliminacao', 0, joga, 77, (S) => { const n = Math.max(...S.grupo.map((C) => C.volta)); (por[n] ||= new Set()).add(S.grupo.filter((C) => C.fora).length); }); assert.deepEqual([...por[0]], [0]); if (S.grupo[0].fora) assert.fail('no leve, quem joga direito chega à final'); assert.equal(S.grupo.filter((C) => C.fora).length, 4); assert.equal(new Set(S.resultado.ordem).size, 6);
  const P = roda('eliminacao', 2, passeia).S; assert.match(P.resultado.titulo, /Eliminado/); assert.ok(P.resultado.lugar > 2);
});
test('madison: só troca perto do parceiro; quem entra herda a velocidade e a volta, quem sai descansa', () => {
  const longe = criarOficial('madison', { nivel: 1, sorte: sorteDe(5) }); for (let i = 0; i < 120; i++) { longe.troca = true; longe.anda(1 / 30, passeia(longe)); } assert.equal(longe.eu, longe.grupo[0], 'longe não troca'); let antes = null, trocas = 0, v = 0, volta = 0; roda('madison', 1, joga, 77, (S) => { if (antes && S.eu !== antes) { trocas++; assert.equal(S.eu.i ^ 1, antes.i); assert.ok(S.eu.v > v * 0.85, `entrou a ${S.eu.v}, vinha a ${v}`); assert.ok(Math.abs(S.voltas - volta) <= 1); assert.ok(antes.descansa && !S.eu.descansa); } antes = S.eu; v = S.eu.v; volta = S.voltas; }); assert.ok(trocas >= 3, `${trocas} trocas`);
});
test('elenco: personagens que existem, com capacete, sem repetir ninguém, e cada time com a sua cor', () => {
  for (const modo of Object.keys(OFICIAIS)) for (const n of [0, 1, 2]) for (const meu of Object.keys(PERSONAGENS)) { const L = rivaisDe(modo, n, meu), ids = [...L.map(([id]) => id), meu, ...(modo === 'keirin' ? [motoDe(meu)[0]] : [])]; assert.equal(L.length, OFICIAIS[modo].gente - 1, modo); assert.equal(new Set(ids).size, ids.length, `${modo}, ${meu}`); for (const [id] of L) assert.ok(PERSONAGENS[id] && PERSONAGENS[id].humano !== false, id); }
  const cor = (m) => rivaisDe(m, 0, 'portal').map(([, c]) => c); for (const [m, k] of [['velEquipes', 2], ['persEquipes', 3]]) { assert.equal(new Set(cor(m).slice(0, k)).size, 1); assert.equal(new Set(cor(m).slice(k)).size, 1); assert.notEqual(cor(m)[0], cor(m)[k]); } assert.equal(new Set([cor('madison')[1], cor('madison')[3], cor('madison')[5]]).size, 3);
});
test('moto do keirin: peças leves e na altura da bicicleta', () => { let n = 0; for (const g of pecasMotor(0x23262b, 1)) { n += g.attributes.position.count / 3; for (const v of g.attributes.position.array) assert.ok(Number.isFinite(v)); g.computeBoundingBox(); assert.ok(g.boundingBox.min.y > 0 && g.boundingBox.max.y < 1); } assert.ok(n < 2600, `${n}`); assert.ok(segue(criarCiclista(), criarCiclista({ d: 30 })).forca === 'arranca'); });
