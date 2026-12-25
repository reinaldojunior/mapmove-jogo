// Sensação do tropeço, da batida e do pouso do pulo. É só imagem e vibração: velocidade, relógio, distância e
// penalidade continuam nas regras de sempre (src/regras.js e passo(), em src/main.js).

// ─── tremor da câmera ─────────────────────────────────────────────────────────
// `estado.tremor` é a força, de 0 a 1. Cada susto soma força, ela cai sozinha e o deslocamento é força ao quadrado
// vezes um ruído suave: começa forte e morre macio (o sorteio novo a cada quadro tremia "elétrico").
export const TREMOR = { tropeco: 0.85, lama: 0.5, parada: 0.85, queda: 1.7, lado: 0.26, alto: 0.17, giro: 0.02, ritmo: 9 };

const acaso = (i, k) => { const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return (v - Math.floor(v)) * 2 - 1; };
// ruído suave entre −1 e 1: passa de um valor sorteado ao próximo sem degrau; o mesmo instante dá sempre o mesmo valor
export function ruido(t, k = 0) {
  const i = Math.floor(t), f = t - i, u = f * f * (3 - 2 * f);
  return acaso(i, k) * (1 - u) + acaso(i + 1, k) * u;
}
export const somarTremor = (atual, forca) => Math.min(1, Math.max(0, atual || 0) + forca);
export const cairTremor = (atual, dt) => Math.max(0, atual - TREMOR.queda * dt);
// deslocamento da câmera: para o lado e para cima (m) e inclinação (rad)
export function tremorDaCamera(forca, t) {
  const a = Math.min(1, forca) ** 2, r = t * TREMOR.ritmo;
  return { lado: a * TREMOR.lado * ruido(r, 1), alto: a * TREMOR.alto * ruido(r, 2), giro: a * TREMOR.giro * ruido(r, 3) };
}

// ─── pouso do pulo ────────────────────────────────────────────────────────────
// a câmera cede (o ponto mais baixo vem em 1/3 do tempo) e volta sem passar do lugar
export const POUSO = { dura: 0.38, cede: 0.17, quedaMinima: 3, quedaNormal: 9.4 };
// força do pouso pela velocidade da queda: 1 no pulo comum, um pouco mais no salto sobre o carro, 0 num degrau
export const forcaDoPouso = (queda) => (queda < POUSO.quedaMinima ? 0 : Math.min(1.3, queda / POUSO.quedaNormal));
export function cedida(t, forca) {
  if (!(forca > 0) || t < 0 || t >= POUSO.dura) return 0;
  const u = t / POUSO.dura;
  return -POUSO.cede * forca * 6.75 * u * (1 - u) ** 2;
}

// ─── vibração do celular ──────────────────────────────────────────────────────
// tropeço: um toque curto; batida em coisa grande: dois toques fortes. Encostar em outro atleta não vibra.
// (Android; o iPhone não deixa página da internet vibrar e simplesmente ignora)
export const VIBRA = { tropeco: 70, batida: [130, 50, 170] };
const GRANDES = new Set(['carro', 'trator', 'ciclista', 'barreira', 'mesa', 'vaca', 'baterista']);
export const vibracaoDe = (tipo) => (GRANDES.has(tipo) ? VIBRA.batida : VIBRA.tropeco);
export function vibrar(padrao, nav = globalThis.navigator) {
  try { return !!nav?.vibrate?.(padrao); } catch { return false; }
}
