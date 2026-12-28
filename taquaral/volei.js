// Jogo de vôlei do ginásio: a bola segue arcos com a gravidade de verdade e sempre passa por cima da rede; cada toque é do jogador mais perto.
// Coordenadas da quadra: u ao longo (rede em u = 0), w de lado, y para cima; metros.
export const REDE = 2.43, G = 9.8, BASE = [[2.6, -3], [2.2, 0], [2.6, 3], [7, -3], [7.4, 0], [7, 3]];
// posição num arco que sai de a e chega em b depois de T segundos
export const arco = (a, b, T, t) => [a[0] + (b[0] - a[0]) * t / T, a[1] + ((b[1] - a[1]) / T + G * T / 2) * t - G * t * t / 2, a[2] + (b[2] - a[2]) * t / T];
// altura da bola ao cruzar a rede (null se não cruza)
export const naRede = (a, b, T) => (a[0] * b[0] < 0 ? arco(a, b, T, T * a[0] / (a[0] - b[0]))[1] : null);
// próximo toque: de onde a bola está, quem é a vez (s = lado, −1 ou 1) e a fase da jogada
export function proximo(fase, s, de, R) {
  if (fase === 'saque') { const b = [-s * (5.4 + R() * 2.4), 0.95, (R() - 0.5) * 6]; let T = 1.15; while (naRede(de, b, T) < REDE + 0.35) T += 0.05; return { b, T, s: -s, fase: 'passe' }; }
  if (fase === 'passe') return { b: [s * 1.1, 2.35, (R() - 0.5) * 1.6], T: 1.15 + R() * 0.15, s, fase: 'levanta' };
  if (fase === 'levanta') return { b: [s * 1.15, 2.95, (R() < 0.5 ? -1 : 1) * (2.6 + R() * 0.6)], T: 1.1, s, fase: 'ataque' };
  const cai = R() < 0.36, b = [-s * (4.6 + R() * 3.6), cai ? 0.12 : 0.9, (R() - 0.5) * 7.6]; let T = 0.5; while (naRede(de, b, T) < REDE + 0.18) T += 0.03; return { b, T, s: -s, fase: cai ? 'chao' : 'passe' };
}
export function criarJogo(R = Math.random) {
  const X = { bola: [0, 1, 0], pontos: [0, 0], saca: -1, festa: 0, espera: 1.2, lance: null, t: 0, meu: false, gente: [-1, 1].flatMap((s) => BASE.map(([u, w]) => ({ s, base: [s * u, w * s], u: s * u, w: w * s, y: 0, v: 0, ang: 0, toque: 0 }))) };
  const comeca = (de, s) => { X.lance = { a: de, ...proximo('saque', s, de, R) }; X.t = 0; X.espera = 0; X.alvo = null; };
  X.sacar = (u, w) => { const s = Math.sign(u) || 1; X.meu = true; comeca([u, 2.35, w], s); }; // o corredor saca de onde está
  X.anda = (dt) => {
    X.festa = Math.max(0, X.festa - dt * 0.42); let novo = null;
    if (!X.lance) { X.espera -= dt; const q = X.gente.filter((g) => g.s === X.saca)[4]; q.alvo = [X.saca * 9.4, 1.5]; X.bola = [q.u, 1.05, q.w + 0.25]; if (X.espera <= 0 && Math.abs(q.u) > 9) { q.alvo = null; q.toque = 0.5; comeca([q.u, 2.4, q.w], X.saca); } }
    else { X.t += dt; const L = X.lance; X.bola = arco(L.a, L.b, L.T, Math.min(X.t, L.T));
      if (!X.alvo && L.fase !== 'chao') { X.alvo = X.gente.filter((g) => g.s === L.s && g !== X.ultimo).sort((p, q) => Math.hypot(p.u - L.b[0], p.w - L.b[2]) - Math.hypot(q.u - L.b[0], q.w - L.b[2]))[0]; X.alvo.alvo = [L.b[0] + L.s * 0.25, L.b[2]]; }
      if (X.t >= L.T) { if (L.fase === 'chao') { const g = -L.s; X.pontos[g < 0 ? 0 : 1]++; if (Math.max(...X.pontos) >= 25 && Math.abs(X.pontos[0] - X.pontos[1]) > 1) { novo = 'set'; X.placar = [...X.pontos]; X.pontos = [0, 0]; } else novo = 'ponto'; X.saca = g; X.festa = 1; X.espera = 3.2; X.lance = null; X.ultimo = null; X.meu = false; for (const p of X.gente) p.alvo = null; }
        else { const q = X.alvo; q.toque = L.fase === 'ataque' ? 0.45 : 0.4; q.alvo = null; X.ultimo = q; X.alvo = null; X.lance = { a: L.b, ...proximo(L.fase, L.s, L.b, R) }; X.t = 0; } } }
    for (const g of X.gente) { const [u, w] = g.alvo || g.base, du = u - g.u, dw = w - g.w, d = Math.hypot(du, dw), v = Math.min(5.2, d * 3.2); g.v = d > 0.12 ? v : 0; if (g.v) { g.u += du / d * v * dt; g.w += dw / d * v * dt; } const olha = g.v > 1.4 ? Math.atan2(du, dw) : Math.atan2(X.bola[0] - g.u, X.bola[2] - g.w); g.ang += (((olha - g.ang + Math.PI) % 6.28318 + 6.28318) % 6.28318 - Math.PI) * Math.min(1, dt * 9); g.toque = Math.max(0, g.toque - dt); const L = X.lance, salta = L && X.alvo === g && L.fase === 'ataque' ? Math.max(0, 1 - Math.abs(X.t - L.T) / 0.34) : g.toque > 0 && X.ultimo === g && L?.fase !== 'levanta' && Math.abs(g.u) < 2 ? g.toque / 0.45 : 0; g.y = 0.62 * (1 - (1 - salta) ** 2); }
    return novo;
  };
  return X;
}
