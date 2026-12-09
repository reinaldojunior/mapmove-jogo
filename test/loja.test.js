import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as L from '../src/loja.js';
import { perfilNovo, XP_INICIO } from '../src/perfil.js';

const iniciante = (moves = 0) => ({ ...perfilNovo(), moves });
const avancado = (moves = 0) => ({ ...perfilNovo(), xp: XP_INICIO[10], moves });

test('tênis de carbono só a partir do Avançado e dá +3%', () => {
  assert.equal(L.estadoItem(iniciante(1000), 'tenis-carbono'), 'nivel');
  assert.equal(L.estadoItem(avancado(100), 'tenis-carbono'), 'sem-moves');
  const r = L.comprar(avancado(700), 'tenis-carbono');
  assert.equal(r.perfil.moves, 100);
  assert.equal(r.perfil.usando.pes, 'tenis-carbono');
  assert.equal(L.efeitos(r.perfil).velocidade, 1.03);
  assert.equal(L.estadoItem(r.perfil, 'tenis-carbono'), 'usando');
});

test('pochete dá +1 gel e relógio mostra a água', () => {
  let p = L.comprar(iniciante(300), 'pochete').perfil;
  p = L.comprar(p, 'relogio').perfil;
  const e = L.efeitos(p);
  assert.equal(e.gelMax, 1);
  assert.equal(e.distanciaAgua, true);
  // tirar a pochete tira o efeito
  assert.equal(L.efeitos(L.equipar(p, 'pochete')).gelMax, 0);
});

test('prêmios por nível; relógio comprado antes do Avançado é reembolsado', () => {
  const comRelogio = L.comprar(iniciante(200), 'relogio').perfil;
  const r = L.receberPremios({ ...comRelogio, xp: XP_INICIO[10] });
  assert.deepEqual(r.novos.map((n) => n.id).sort(), ['bone', 'relogio']);
  assert.equal(r.perfil.moves, 200);
  assert.equal(r.perfil.usando.cabeca, 'bone');
  // de novo não dá nada
  assert.equal(L.receberPremios(r.perfil).novos.length, 0);
  assert.equal(L.estadoItem(iniciante(), 'tenis-dourado'), 'premio');
});

test('um item por slot: viseira troca o boné', () => {
  let p = L.receberPremios({ ...iniciante(100), xp: XP_INICIO[5] }).perfil;
  assert.equal(p.usando.cabeca, 'bone');
  p = L.comprar(p, 'viseira').perfil;
  assert.equal(p.usando.cabeca, 'viseira');
  p = L.equipar(p, 'bone');
  assert.equal(p.usando.cabeca, 'bone');
});

test('consumíveis vão para o bolso na largada, até o limite', () => {
  let p = L.comprar(iniciante(200), 'kit-geis').perfil;
  p = L.comprar(p, 'kit-geis').perfil;
  p = L.comprar(p, 'isotonico').perfil;
  assert.equal(p.consumiveis.gel, 6);
  const r = L.usarConsumiveis(p, { gelMax: 5, prova: true });
  assert.equal(r.geis, 5);
  assert.equal(r.perfil.consumiveis.gel, 6); // continuam na mochila até serem usados
  assert.equal(r.isotonicos, 1); // fica na mochila até tomar
  const t = L.tomarIsotonico(r.perfil);
  assert.equal(t.ok, true);
  assert.equal(t.perfil.consumiveis.isotonico, 0);
  assert.equal(L.tomarIsotonico(t.perfil).ok, false);
});

test('conquistas da prova: medalha da distância e camiseta finisher, uma vez', () => {
  const r = L.conquistasDaProva(iniciante(), '10K');
  assert.deepEqual(r.novas, ['medalha-10k', 'camiseta-finisher']);
  assert.deepEqual(L.conquistasDaProva(r.perfil, '10K').novas, []);
  assert.equal(L.estadoItem(r.perfil, 'medalha-10k'), 'conquistado');
  assert.equal(L.comprar(iniciante(1000), 'medalha-6k').erro, 'bloqueado');
});

test('tênis de aderência: bloqueado no Iniciante, compra no Avançado, efeito aderencia 0.25', () => {
  assert.equal(L.estadoItem(iniciante(1000), 'tenis-aderencia'), 'nivel');
  const r = L.comprar(avancado(700), 'tenis-aderencia');
  assert.equal(r.perfil.moves, 100);
  assert.equal(r.perfil.usando.pes, 'tenis-aderencia');
  assert.equal(L.efeitos(r.perfil).aderencia, 0.25);
  assert.equal(L.efeitos(r.perfil).velocidade, 1); // não aumenta velocidade
});

test('tênis de trilha: efeito subida 0.7, sem mexer em velocidade ou aderência', () => {
  const r = L.comprar(avancado(700), 'tenis-subida');
  assert.equal(r.perfil.usando.pes, 'tenis-subida');
  const e = L.efeitos(r.perfil);
  assert.equal(e.subida, 0.7);
  assert.equal(e.velocidade, 1);
  assert.equal(e.aderencia, 0);
});

test('relógio avançado: dado como prêmio do Elite, efeito distanciaAgua + ritmoAlvo', () => {
  assert.equal(L.estadoItem(iniciante(), 'relogio-avancado'), 'premio');
  const r = L.receberPremios({ ...iniciante(), xp: 60751 }); // XP do Elite
  const rAdv = r.novos.find((n) => n.id === 'relogio-avancado');
  assert.ok(rAdv, 'deve receber relogio-avancado como prêmio');
  // equipa manualmente (o slot pode estar ocupado pelo relógio básico)
  const p = L.equipar(r.perfil, 'relogio-avancado');
  assert.equal(p.usando.pulso, 'relogio-avancado');
  const e = L.efeitos(p);
  assert.equal(e.distanciaAgua, true);
  assert.equal(e.ritmoAlvo, true);
});

test('efeitos padrão sem equipamentos: aderencia 0, subida 1, ritmoAlvo false', () => {
  const e = L.efeitos(iniciante());
  assert.equal(e.aderencia, 0);
  assert.equal(e.subida, 1);
  assert.equal(e.ritmoAlvo, false);
  assert.equal(e.distanciaAgua, false);
});

test('flag competitivo: tênis com efeito tem competitivo:false, visual não tem', () => {
  assert.equal(L.item('tenis-carbono').competitivo, false);
  assert.equal(L.item('tenis-aderencia').competitivo, false);
  assert.equal(L.item('tenis-subida').competitivo, false);
  assert.equal(L.item('pochete').competitivo, false);
  assert.equal(L.item('tenis-dourado').competitivo, false);
  assert.equal(L.item('relogio').competitivo, undefined); // informação, não competitivo
  assert.equal(L.item('bone').competitivo, undefined);
});

test('slot pes: um tênis por vez — comprar tenis-aderencia troca o tenis-carbono', () => {
  const c = L.comprar(avancado(700), 'tenis-carbono').perfil;
  assert.equal(c.usando.pes, 'tenis-carbono');
  const a = L.comprar({ ...c, moves: 700 }, 'tenis-aderencia').perfil;
  assert.equal(a.usando.pes, 'tenis-aderencia');
  assert.equal(L.efeitos(a).velocidade, 1);
  assert.equal(L.efeitos(a).aderencia, 0.25);
});

test('gel comprado só sai da mochila quando é usado; sem gel, não gasta', () => {
  let p = L.comprar(iniciante(200), 'kit-geis').perfil;
  assert.equal(p.consumiveis.gel, 3);
  const largada = L.usarConsumiveis(p, { gelMax: 5 });
  assert.equal(largada.perfil.consumiveis.gel, 3); // largou e não usou: nada some
  let g = L.gastarGel(largada.perfil);
  assert.equal(g.ok, true);
  assert.equal(g.perfil.consumiveis.gel, 2);
  g = L.gastarGel(L.gastarGel(g.perfil).perfil);
  assert.equal(g.perfil.consumiveis.gel, 0);
  assert.equal(L.gastarGel(g.perfil).ok, false);
});

test('garrafa-agua: compra, usarConsumiveis retorna garrafas, tomarGarrafa consome', () => {
  const p0 = iniciante(100);
  assert.equal(L.estadoItem(p0, 'garrafa-agua'), 'comprar');
  const p1 = L.comprar(p0, 'garrafa-agua').perfil;
  assert.equal(p1.moves, 100 - 18);
  assert.equal(p1.consumiveis.garrafa, 1);
  // comprar de novo acumula
  const p2 = L.comprar(p1, 'garrafa-agua').perfil;
  assert.equal(p2.consumiveis.garrafa, 2);
  // usarConsumiveis expõe garrafas
  const largada = L.usarConsumiveis(p2, { gelMax: 5 });
  assert.equal(largada.garrafas, 2);
  // tomarGarrafa desconta do perfil
  const r = L.tomarGarrafa(largada.perfil);
  assert.equal(r.ok, true);
  assert.equal(r.perfil.consumiveis.garrafa, 1);
  // sem garrafa retorna ok: false
  const vazio = L.tomarGarrafa({ consumiveis: { garrafa: 0 } });
  assert.equal(vazio.ok, false);
});

test('garrafa-agua: preço menor que isotônico, sem efeito de equipamento', () => {
  const garrafa = L.item('garrafa-agua'), iso = L.item('isotonico');
  assert.ok(garrafa.preco < iso.preco);
  assert.equal(garrafa.cat, 'consumivel');
  // não tem slot (não é equipamento)
  assert.equal(garrafa.slot, undefined);
});
