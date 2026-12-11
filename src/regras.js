// Regras puras do jogo (sem Three.js), testadas em test/regras.test.js

// 1 km a 6:00/km leva 1 minuto de jogo: o tempo de jogo corre 6x mais rápido que o real
export const ESCALA_TEMPO = 6;

export const PACE_BASE = 450; // 7:30/km: o corredor corre sozinho nesse ritmo
export const PACE_GEL = 390; // 6:30/km enquanto o gel faz efeito
export const GEL_DURACAO = 15; // segundos de jogo
export const GEL_MAX = 5;
export const mps = (paceSegKm) => 1000 / paceSegKm;

export const MEIA_RUA = 4; // rua com 8 m de largura
export const LIMITE_CALCADA = 7.6; // além disso saiu do percurso
export const PENALIDADES_MAX = 3;

export const PULO = { velocidade: 9.4, gravidade: -24 }; // sobe ~1,8 m e fica ~0,5 s acima do cavalete (1,1 m)
export const PULO_ANTECIPADO = 0.22; // deslizou para cima um pouco antes de pousar: pula assim que encostar no chão
export const FOLGA_PE = 0.15; // o pé raspando no alto do obstáculo não conta como batida
// salto sobre o carro: com um carro chegando, o pulo sai na medida para passar por cima dele inteiro, com folga.
// Antes era um salto fixo (sobe 2,8 m) só com o carro a 3–9 m: correndo rápido sobrava ~0,1 s para acertar, e tocar
// um pouco antes dava o pulo normal (1,8 m), que nunca passa um carro. Agora a força do salto vem da distância e da
// velocidade de aproximação (corredor + carro que vem de frente), em qualquer ritmo e para qualquer altura de carro.
// tMin/tMax: tempo até a frente do carro (em s); fora disso é o pulo normal
export const SALTO_CARRO = { maximo: 13.2, folga: 0.3, tMin: 0.12, tMax: 1.1, margem: 0.35 };
const precisa = (H, t) => H / t - (PULO.gravidade / 2) * t; // velocidade inicial para estar a H metros no instante t
export function saltoSobreCarro(sCorredor, vCorredor, carros) {
  let melhor = null;
  for (const c of carros) {
    const fecha = vCorredor - (c.vs || 0); // o carro desgovernado vem de frente: aproxima mais rápido
    if (fecha <= 1) continue;
    const meia = (c.prof ?? 1.7) / 2 + SALTO_CARRO.margem;
    const t1 = (c.s - sCorredor - meia) / fecha, t2 = (c.s - sCorredor + meia) / fecha;
    if (t1 < SALTO_CARRO.tMin || t1 > SALTO_CARRO.tMax) continue;
    const H = (c.h ?? 2.2) - FOLGA_PE + SALTO_CARRO.folga;
    const v = Math.min(SALTO_CARRO.maximo, Math.max(PULO.velocidade, precisa(H, t1), precisa(H, t2)));
    if (!melhor || t1 < melhor.t1) melhor = { v, t1 };
  }
  return melhor ? melhor.v : null;
}
export const ALTURA_EM_PE = 2.1;
export const ALTURA_AGACHADO = 1.2;
export const TEMPO_AGACHADO = 0.9;

// postos reais ficam a ~2,5–3 km: dá para chegar no próximo com folga pegando os 2 copos
export const DESIDRATACAO_POR_S = 0.26;
export const AGUA_GOLE = 25;
export const POSTO_PADRAO_M = 2000; // quando o KML não marca os postos
export const JANELA_AGUA_M = 2.5; // distância da mesa em que a gota fica verde
export const PERTO_DA_MESA = 1.3; // quão encostado no lado da mesa precisa estar
export const PERDA_TROPECO = 0.35; // velocidade que sobra depois de tropeçar

// energia (0–100): gasta devagar no plano, mais nas subidas e com sede; o gel repõe
export const ENERGIA_GASTO = 0.085; // por segundo: o 10K termina com ~40%; o 21K pede 1 ou 2 géis
export const ENERGIA_SUBIDA = 2.5; // a mais por segundo a cada 100% de inclinação (5% de subida ≈ +0,125/s)
export const ENERGIA_GEL = 35;
export const ENERGIA_AGUA = 3;
export const ENERGIA_BAIXA = 30;
// isotônico: um gole de água e um pouco de energia (mais fraco que o gel, que dá 35 e acelera)
export const ISOTONICO_AGUA = 30;
export const ISOTONICO_ENERGIA = 15;
export const GARRAFA_AGUA = 20; // garrafinha de água: só hidrata, sem boost de energia

// deslizar para baixo: reduz o ritmo por um tempo (e poupa energia)
export const FREIO = { fator: 0.7, duracao: 2.5, economia: 0.5 };

// fator: Resistência (etapa 4) gasta um pouco menos; fatorSubida: tênis de trilha reduz custo das subidas; 1 = como sempre
export function gastarEnergia(e, dt, { inclinacao = 0, gel = false, sede = false, freando = false, calor = 1, fator = 1, fatorSubida = 1 } = {}) {
  let gasto = (ENERGIA_GASTO + Math.max(0, inclinacao) * ENERGIA_SUBIDA * fatorSubida) * calor * fator;
  if (freando) gasto *= FREIO.economia;
  if (gel) gasto *= 0.3; // com gel fazendo efeito, quase não gasta
  if (sede) gasto *= 1.8; // com pouca água, gasta quase o dobro
  return Math.max(0, e - gasto * dt);
}

export const reporEnergia = (e, qtd) => Math.min(100, e + qtd);

// abaixo de 30% o corredor vai "quebrando": até 72% da velocidade com o tanque vazio
// baixa: com Resistência (etapa 4) a quebra começa mais tarde; o padrão é 30%
export const fatorEnergia = (e, baixa = ENERGIA_BAIXA) => (e >= baixa ? 1 : 0.72 + 0.28 * Math.max(0, e) / baixa);

// o gel deixa o pace ~13% mais rápido que o pace base do nível (7:30 → 6:30)
export const paceDoGel = (pace) => Math.round((pace * PACE_GEL) / PACE_BASE);

// subida deixa o pace mais lento e descida mais rápido (5% de subida ≈ 15% mais devagar); vale também para o pelotão
export const fatorInclinacao = (inclinacao = 0) => Math.max(0.6, Math.min(1.25, 1 - 3 * inclinacao));
export function velocidadeAlvo({ gel = false, inclinacao = 0, naCalcada = false, energia = 100, pace = PACE_BASE, freando = false, energiaBaixa = ENERGIA_BAIXA } = {}) {
  let v = mps(gel ? paceDoGel(pace) : pace) * fatorEnergia(energia, energiaBaixa);
  if (freando) v *= FREIO.fator;
  // subida deixa o pace mais lento e descida mais rápido (5% de subida ≈ 15% mais devagar)
  v *= fatorInclinacao(inclinacao);
  if (naCalcada) v *= 0.6;
  return v;
}

// curva fechada à frente: o corredor tira o pé sozinho para conseguir virar (como na vida real).
// `curva` = quanto a direção muda (rad) nos próximos metros; até ~25° não freia, retorno (180°) corre à metade
export const PACE_REF_GIRO = 360; // s/km: nas curvas guiadas, o giro escala para manter o raio de curva deste ritmo
export const CURVA = { livre: 0.45, minimo: 0.5, freio: 1.4, atras: 6, olhar: [6, 12, 18, 24] };
export function fatorCurva(curva) {
  const f = (Math.abs(curva) - CURVA.livre) / (Math.PI - CURVA.livre);
  return f <= 0 ? 1 : Math.max(CURVA.minimo, 1 - (1 - CURVA.minimo) * Math.min(1, f));
}

// acelera mais rápido do que freia: ao soltar, o corredor vai perdendo velocidade aos poucos
export function aproximarVelocidade(v, alvo, dt) {
  const taxa = alvo > v ? 0.7 : 0.35;
  const passo = taxa * dt;
  return Math.abs(alvo - v) <= passo ? alvo : v + Math.sign(alvo - v) * passo;
}

// colisão no espaço da pista: s ao longo do percurso, d para os lados, y altura do pé
export const colide = (c, o) =>
  Math.abs(c.s - o.s) < o.prof / 2 + 0.35 &&
  Math.abs(c.d - o.d) < o.larg / 2 + 0.35 &&
  c.y + FOLGA_PE < o.h &&
  c.y + c.altura > (o.base || 0);

// poça de lama (prova na terra): elipse no espaço da pista com o meio-eixo de 1,4 m para o lado e 2,25 m ao longo, mais a
// folga de 0,15 m; só pega quem está com o pé no chão (pulando por cima, nada)
export const POCA = { meiaLarg: 1.4, meioComp: 2.25, folga: 0.15, chao: 0.05 };
export const naPoca = (c, p) => c.y < POCA.chao
  && ((c.d - p.d) / (POCA.meiaLarg + POCA.folga)) ** 2 + ((c.s - p.s) / (POCA.meioComp + POCA.folga)) ** 2 < 1;

// pegar água: só no verde (mesa ao lado) e encostado do lado da mesa
// a gota fica verde por ~1 segundo de tela (meio segundo antes e meio depois da mesa), em qualquer pace
export const JANELA_AGUA_S = 0.5;
export const janelaAgua = (pace = PACE_BASE, escala = ESCALA_TEMPO) => JANELA_AGUA_S * mps(pace) * escala;

export function resultadoAgua(sCorredor, dCorredor, mesa, janela = JANELA_AGUA_M) {
  if (dCorredor * mesa.lado < PERTO_DA_MESA) return 'longe';
  const dist = mesa.s - sCorredor;
  if (dist > janela) return 'cedo';
  if (dist < -janela) return 'tarde';
  return 'pegou';
}

export const coleta = (c, item) =>
  Math.abs(c.s - item.s) < 1.1 && Math.abs(c.d - item.d) < 1.1 && c.y < 2.2;

export const desidratar = (h, dt) => Math.max(0, h - dt * DESIDRATACAO_POR_S);

// desidratação aos poucos: abaixo de 15% de água o ritmo cai até 20%; com a água zerada o corredor vai
// perdendo força até parar em ~60 s de jogo (dá para chegar ao próximo posto ou tomar um isotônico)
export const AGUA_BAIXA = 15;
export const SEM_AGUA_ATE_PARAR = 60;
export function fatorHidratacao(agua, semAgua = 0) {
  if (agua >= AGUA_BAIXA) return 1;
  if (agua > 0) return 0.8 + 0.2 * (agua / AGUA_BAIXA);
  return Math.max(0, 0.8 * (1 - semAgua / SEM_AGUA_ATE_PARAR));
}
export const hidratar = (h, qtd = AGUA_GOLE) => Math.min(100, h + qtd);

export function formatarPace(v) {
  if (!(v > 0.6)) return '--:--';
  const s = Math.round(1000 / v);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

export function formatarTempo(seg) {
  const t = Math.max(0, Math.round(seg));
  const h = Math.floor(t / 3600), m = Math.floor((t % 3600) / 60), s = t % 60;
  return h ? `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}` : `${m}:${String(s).padStart(2, '0')}`;
}

export const formatarKm = (m) => `${(m / 1000).toFixed(2).replace('.', ',')}`;

