import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as R from '../src/regras.js';
import {
  colide, coleta, desidratar, hidratar, formatarPace, formatarKm, formatarTempo,
  velocidadeAlvo, aproximarVelocidade, resultadoAgua, mps, PACE_BASE, PACE_GEL, ALTURA_EM_PE, ALTURA_AGACHADO
} from '../src/regras.js';

const cone = { s: 50, d: 0, larg: 0.8, prof: 0.8, h: 0.95 };
const galho = { s: 50, d: -2, larg: 4.2, prof: 0.6, h: 3.5, base: 1.45 };
const emPe = (s, d, y = 0) => ({ s, d, y, altura: ALTURA_EM_PE });

test('bate no cone no chão e passa pulando ou ao lado', () => {
  assert.equal(colide(emPe(50.4, 0.2), cone), true);
  assert.equal(colide(emPe(50, 0, 1.2), cone), false);
  assert.equal(colide(emPe(50, 1.6), cone), false);
});

test('galho baixo: bate em pé, passa agachado', () => {
  assert.equal(colide(emPe(50, -1), galho), true);
  assert.equal(colide({ s: 50, d: -1, y: 0, altura: ALTURA_AGACHADO }, galho), false);
});

test('pega moeda na mesma posição', () => {
  assert.equal(coleta(emPe(10, 0.5), { s: 10.3, d: 0 }), true);
  assert.equal(coleta(emPe(10, 2.5), { s: 10, d: 0 }), false);
});

test('ritmo: 7:30 correndo sozinho, 6:30 com gel, mais lento na subida e na calçada', () => {
  assert.equal(formatarPace(velocidadeAlvo()), '7:30');
  assert.equal(formatarPace(velocidadeAlvo({ gel: true })), '6:30');
  assert.ok(velocidadeAlvo({ inclinacao: 0.05 }) < mps(PACE_BASE));
  assert.ok(velocidadeAlvo({ inclinacao: -0.05 }) > mps(PACE_BASE));
  assert.ok(velocidadeAlvo({ naCalcada: true }) < mps(PACE_BASE));
});

test('quando o gel acaba ele volta aos poucos para 7:30', () => {
  let v = mps(PACE_GEL);
  v = aproximarVelocidade(v, mps(PACE_BASE), 0.5);
  assert.ok(v < mps(PACE_GEL) && v > mps(PACE_BASE));
  for (let i = 0; i < 100; i++) v = aproximarVelocidade(v, mps(PACE_BASE), 0.1);
  assert.equal(v, mps(PACE_BASE));
});

test('hidratação fica entre 0 e 100', () => {
  assert.equal(desidratar(0.2, 1), 0);
  assert.equal(hidratar(95), 100);
});

test('formatos brasileiros', () => {
  assert.equal(formatarKm(3240), '3,24');
  assert.equal(formatarTempo(1567), '26:07');
  assert.equal(formatarTempo(9725), '2:42:05');
});

test('pegar água: só no verde e encostado do lado da mesa', () => {
  const mesa = { s: 100, lado: 1 };
  assert.equal(resultadoAgua(99, 2, mesa), 'pegou');
  assert.equal(resultadoAgua(90, 2, mesa), 'cedo');
  assert.equal(resultadoAgua(104, 2, mesa), 'tarde');
  assert.equal(resultadoAgua(100, -2, mesa), 'longe');
});

test('energia: gasta mais na subida e com sede, quase nada com gel', () => {
  const plano = 100 - R.gastarEnergia(100, 10);
  const subida = 100 - R.gastarEnergia(100, 10, { inclinacao: 0.06 });
  const sede = 100 - R.gastarEnergia(100, 10, { sede: true });
  const gel = 100 - R.gastarEnergia(100, 10, { gel: true, inclinacao: 0.06 });
  assert.ok(Math.abs(plano - R.ENERGIA_GASTO * 10) < 1e-9);
  assert.ok(subida > plano * 2 && sede > plano * 1.7 && gel < subida / 3);
  assert.equal(R.gastarEnergia(0.1, 10), 0);
});

test('energia baixa deixa o corredor mais lento; gel e água repõem', () => {
  assert.equal(R.fatorEnergia(80), 1);
  assert.ok(Math.abs(R.fatorEnergia(0) - 0.72) < 1e-9);
  assert.ok(R.velocidadeAlvo({ energia: 10 }) < R.velocidadeAlvo({ energia: 50 }));
  assert.equal(R.reporEnergia(90, R.ENERGIA_GEL), 100);
  assert.equal(R.reporEnergia(20, R.ENERGIA_AGUA), 20 + R.ENERGIA_AGUA);
});

test('janela da água dura ~1 s em qualquer pace', () => {
  // ~1 s de verde: no pace inicial são ±6,7 m em volta da mesa
  assert.ok(Math.abs(R.janelaAgua(450) - 0.5 * (1000 / 450) * 6) < 1e-9);
  assert.ok(R.janelaAgua(420) > 7);
  assert.ok(Math.abs(R.janelaAgua(225) - R.janelaAgua(450) * 2) < 1e-9); // mais rápido, mais metros, mesmo tempo
  assert.equal(R.resultadoAgua(100, 2, { s: 104, lado: 1 }, R.janelaAgua(225)), 'pegou');
  assert.equal(R.resultadoAgua(100, 2, { s: 104, lado: 1 }), 'cedo');
});

// simula um toque de pulo com o carro a `dist` m: passa por cima sem bater?
function passaCarro(dist, W, carro) {
  const o = { d: 0, larg: 3.4, prof: 1.7, ...carro, s: dist };
  const v0 = R.saltoSobreCarro(0, W, [o]) ?? R.PULO.velocidade;
  let s = 0, y = 0, vy = v0;
  for (let t = 0; t < 3; t += 1 / 240) {
    s += W / 240; o.s += (o.vs || 0) / 240;
    vy += R.PULO.gravidade / 240; y = Math.max(0, y + vy / 240);
    if (R.colide({ s, d: 0, y, altura: R.ALTURA_EM_PE }, o)) return false;
    if (s > o.s + 4) return true;
  }
  return true;
}
// tempo (s) da janela de toques que passam o carro
const janela = (W, carro) => { let ok = 0; for (let x = 0; x < 40; x += 0.05) if (passaCarro(x, W, carro)) ok += 0.05; return ok / W; };

test('salto sobre o carro: passa qualquer carro, em qualquer ritmo, com tempo de sobra para acertar o toque', () => {
  // 10 m/s (trote) a 30 m/s (4:00/km com tênis e gel); do esportivo (1,45 m) à van (2,3 m)
  for (const W of [10, 13.3, 18, 25, 30]) for (const h of [1.45, 1.7, 2.1, 2.3]) {
    const j = janela(W, { h });
    assert.ok(j > 0.4, `W ${W} h ${h}: janela ${j.toFixed(2)} s`);
  }
  // carro desgovernado vindo de frente (9,5 m/s), comprido no sentido da rua
  assert.ok(janela(13.3, { h: 1.6, prof: 4.2, larg: 1.9, vs: -9.5 }) > 0.25);
  // sem carro perto: pulo normal; colado demais: pulo normal (não dá mais)
  assert.equal(R.saltoSobreCarro(0, 13.3, [{ s: 40, h: 1.7 }]), null);
  assert.equal(R.saltoSobreCarro(0, 13.3, [{ s: 1, h: 1.7 }]), null);
  // o salto nunca passa do teto (sobe no máximo ~3,6 m)
  const alturaMax = R.SALTO_CARRO.maximo ** 2 / (2 * -R.PULO.gravidade);
  assert.ok(alturaMax < 3.8, `altura ${alturaMax}`);
});

test('deslizar para baixo reduz o ritmo e poupa energia', () => {
  assert.ok(Math.abs(R.velocidadeAlvo({ freando: true }) - R.velocidadeAlvo() * R.FREIO.fator) < 1e-9);
  const normal = 100 - R.gastarEnergia(100, 10), freando = 100 - R.gastarEnergia(100, 10, { freando: true });
  assert.ok(Math.abs(freando - normal * R.FREIO.economia) < 1e-9);
});

test('desidratação: perde ritmo aos poucos e só para depois de um tempo sem água', () => {
  assert.equal(R.fatorHidratacao(50), 1);
  assert.ok(Math.abs(R.fatorHidratacao(7.5) - 0.9) < 1e-9);
  assert.equal(R.fatorHidratacao(0, 0), 0.8);
  assert.ok(Math.abs(R.fatorHidratacao(0, 30) - 0.4) < 1e-9);
  assert.equal(R.fatorHidratacao(0, 999), 0);
});

test('pulo: passa o cavalete com folga de tempo e sobe pouco o bastante para cair logo', () => {
  const { velocidade: v, gravidade: g } = R.PULO;
  const h = 1.08 - R.FOLGA_PE; // cavalete, com a folga do pé
  // tempo acima do cavalete: raízes de v t + g t²/2 = h
  const disc = v * v + 2 * g * h, acima = (2 * Math.sqrt(disc)) / -g;
  assert.ok(acima > 0.45, `só ${acima.toFixed(2)} s acima do cavalete`);
  assert.ok((2 * v) / -g < 0.9, 'fica tempo demais no ar');
});

test('pé raspando no alto do cone não conta como batida', () => {
  assert.equal(colide(emPe(50, 0, 0.85), cone), false);
  assert.equal(colide(emPe(50, 0, 0.7), cone), true);
});

test('curva fechada: reta e curva leve sem freio, retorno bem mais devagar', () => {
  assert.equal(R.fatorCurva(0), 1);
  assert.equal(R.fatorCurva(0.3), 1);
  assert.ok(R.fatorCurva(Math.PI / 2) < 0.85 && R.fatorCurva(Math.PI / 2) > 0.6);
  assert.ok(Math.abs(R.fatorCurva(Math.PI) - R.CURVA.minimo) < 1e-9);
  assert.ok(R.fatorCurva(-Math.PI / 2) === R.fatorCurva(Math.PI / 2));
});

test('poça de lama: dentro, na borda, fora e no ar', () => {
  const poca = { s: 300, d: -0.9 };
  assert.equal(R.naPoca({ s: 300, d: -0.9, y: 0 }, poca), true, 'no meio');
  assert.equal(R.naPoca({ s: 302.2, d: -0.9, y: 0 }, poca), true, 'perto da ponta (2,2 < 2,4)');
  assert.equal(R.naPoca({ s: 300, d: 0.5, y: 0 }, poca), true, 'meio da estrada é pego (1,4 < 1,55)');
  assert.equal(R.naPoca({ s: 302.5, d: -0.9, y: 0 }, poca), false, 'depois da ponta');
  assert.equal(R.naPoca({ s: 300, d: 0.7, y: 0 }, poca), false, 'do outro lado da borda (1,6 > 1,55)');
  assert.equal(R.naPoca({ s: 300, d: 2.6, y: 0 }, poca), false, 'passagem livre do outro lado');
  assert.equal(R.naPoca({ s: 300, d: -0.9, y: 0.05 }, poca), false, 'no ar não pega');
  assert.equal(R.naPoca({ s: 301.6, d: 0.1, y: 0 }, poca), true, 'diagonal dentro da elipse');
  assert.equal(R.naPoca({ s: 302, d: 0.3, y: 0 }, poca), false, 'diagonal fora da elipse');
});
