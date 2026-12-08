// Maestria: progressão pós-Elite em 3 eixos (Ritmo, Resistência, Recuperação).
// Cada eixo tem 5 estrelas. Funções puras (testadas em test/maestria.test.js).
//
// Ritmo usa XP acumulado ACIMA de XP_TOTAL (após completo=true em perfil.js).
// Res e Rec usam os pontos de eixo brutos de eixos.js (campo perfil.eixos.res / .rec).
// As estrelas são permanentes e nunca retrocedem.

import { XP_TOTAL, custoDegrau, DEGRAUS } from './perfil.js';

// Custo base = custo do último degrau do Elite (índice 33 → ≈ 7 548 XP)
const CUSTO_BASE = custoDegrau(DEGRAUS.length - 1);

// Custo INCREMENTAL de cada estrela (1×, 2×, 4×, 7×, 12× o custo base)
// Estrela 1: ~4 meses para jogador ativo pós-Elite; ★5: objetivo de anos
export const CUSTO_INCREMENTAL = [1, 2, 4, 7, 12].map((f) => Math.round(CUSTO_BASE * f));
export const NUM_ESTRELAS = CUSTO_INCREMENTAL.length;

// Thresholds cumulativos para cada estrela (pontos totais necessários)
export const LIMIAR = CUSTO_INCREMENTAL.reduce((acc, v) => {
  acc.push((acc.at(-1) || 0) + v);
  return acc;
}, []);

// Quantas estrelas (0–5) para uma quantidade de pontos
export function estrelas(pontos) {
  let n = 0;
  for (const lim of LIMIAR) { if ((pontos || 0) >= lim) n++; else break; }
  return n;
}

// Progresso dentro da estrela atual (0–1); retorna 1 se todas conquistadas
export function progressoEstrela(pontos) {
  const n = estrelas(pontos || 0);
  if (n >= NUM_ESTRELAS) return 1;
  const base = n > 0 ? LIMIAR[n - 1] : 0;
  return Math.min(1, ((pontos || 0) - base) / CUSTO_INCREMENTAL[n]);
}

// Pontos de Ritmo = XP acumulado além do XP_TOTAL
export function pontosRitmo(xp) {
  return Math.max(0, (xp || 0) - XP_TOTAL);
}

// Estado completo da Maestria de um perfil
export function estadoMaestria(perfil) {
  const pRitmo = pontosRitmo(perfil.xp || 0);
  const pRes = perfil.eixos?.res || 0;
  const pRec = perfil.eixos?.rec || 0;

  const estRitmo = estrelas(pRitmo);
  const estRes = estrelas(pRes);
  const estRec = estrelas(pRec);

  return {
    ritmo: { estrelas: estRitmo, pontos: pRitmo, progresso: progressoEstrela(pRitmo) },
    res: { estrelas: estRes, pontos: pRes, progresso: progressoEstrela(pRes) },
    rec: { estrelas: estRec, pontos: pRec, progresso: progressoEstrela(pRec) },
    efeitos: efeitosMaestria(estRitmo, estRes, estRec),
    temMaestria: estRitmo > 0 || estRes > 0 || estRec > 0
  };
}

// Efeitos adicionais (pequenos bônus sobre o que os eixos já concedem):
//   Ritmo  → −1 s/km por estrela (máx −5 s/km; reduz o pace base)
//   Res    → −2 pp no limiar de energia por estrela (máx −10 pp além do eixo)
//   Rec    → −5% na perda de forma por estrela (fator adicional; máx −25%)
export function efeitosMaestria(estRitmo, estRes, estRec) {
  return {
    reducaoPace: estRitmo,            // s/km a subtrair do pace base (integer)
    reducaoLimiar: estRes * 2,        // pontos percentuais a mais no limiar (ex.: energia < 20% em vez de 30%)
    reducaoPerda: estRec * 0.05       // fator extra sobre fatorPerda do eixo (0 → 0,25)
  };
}

// Aplica o efeito de Maestria de Ritmo ao pace (para calcular o paceBase)
export function paceComMaestria(pace, perfil) {
  const { reducaoPace } = efeitosMaestria(
    estrelas(pontosRitmo(perfil.xp || 0)), 0, 0
  );
  return Math.max(0, Math.round(pace) - reducaoPace);
}

// Texto de rótulo: "★★★☆☆" para 3 estrelas
export function rotuloEstrelas(n) {
  return '★'.repeat(n) + '☆'.repeat(NUM_ESTRELAS - n);
}
