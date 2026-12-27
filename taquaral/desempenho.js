// Qualidade automática do parque: mede os quadros por segundo e aperta ou solta o que mais pesa, como a corrida já faz (desce abaixo de 40, volta
// acima de 57). Sem Three.js; testado em test/parqueLeve.test.js.
// pr: nitidez · espelho: de quantos em quantos quadros o reflexo é refeito (vezes o normal) · sombra: tamanho do mapa de sombra ·
// alterna: sombra refeita quadro sim, quadro não · longe: alcance das peças pequenas · grama: lâminas em 3D
export const PASSOS = [
  { pr: 1, espelho: 1, sombra: 1, alterna: false, longe: 1, grama: true },
  { pr: 0.82, espelho: 2, sombra: 1, alterna: true, longe: 0.85, grama: true },
  { pr: 0.68, espelho: 3, sombra: 0.5, alterna: true, longe: 0.7, grama: true },
  { pr: 0.55, espelho: 6, sombra: 0.5, alterna: true, longe: 0.55, grama: false }];
const FIM = PASSOS.length - 1, SEMANA = 7 * 864e5;

export function criarMedidor(passo = 0) {
  let soma = 0, n = 0, espera = 4, folga = 0, desceu = false, antes = null, trava = false, eraLento = false; const M = { passo, fps: 0, trava: () => trava,
    // dt em segundos; devolve o passo novo quando muda, senão null
    quadro(dt) { const lento = dt > 0.3, sozinho = lento && !eraLento; eraLento = lento; if (dt <= 0 || dt > 2 || sozinho) return null; // um quadro comprido sozinho é travada de carregamento ou volta de outra aba; vários seguidos são aparelho lento
      if (espera > 0) { espera -= dt; return null; } soma += dt; n++; if (soma < 3) return null; const fps = M.fps = n / soma; soma = n = 0; if (trava) return null;
      if (antes) { const { passo: p, fps: f } = antes; antes = null; if (f > 27 && f < 33 && fps < f * 1.08) { trava = true; return (M.passo = p); } } // preso em 30 pelo aparelho (economia de bateria): apertar não ajuda, volta como estava
      if (fps < 40 && M.passo < FIM) { const de = M.passo; antes = { passo: de, fps }; desceu = true; folga = 0; espera = 0.6; return (M.passo = Math.min(FIM, de + (fps < 22 ? 2 : 1))); }
      folga = fps > 57 ? folga + 1 : 0; if (folga >= 4 && M.passo > 0 && !desceu) { folga = 0; espera = 0.6; return (M.passo -= 1); } return null; } };
  return M;
}

// o que fica guardado de uma visita para outra: { n: nível de montagem, p: passo, ate: até quando não tentar o nível de cima }
export function comecar(texto, base, agora) {
  let g = null; try { g = JSON.parse(texto); } catch { /* estragado: começa do normal */ }
  const ok = g && Number.isInteger(g.n) && Number.isInteger(g.p) && g.n >= 0 && g.n <= 2 && g.p >= 0 && g.p <= FIM; if (!ok || g.n < base) return { n: base, p: 0, ate: 0 };
  let { n, p, ate = 0 } = g; if (p >= 2 && n < 2) { n++; p = 0; ate = agora + SEMANA; } else if (n > base && p === 0 && agora > ate) { n--; p = 1; } return { n, p, ate };
}
