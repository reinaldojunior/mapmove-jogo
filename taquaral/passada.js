// Passada do cachorro conforme a velocidade: passo (quatro tempos), trote (patas em diagonal) e galope (as de trás empurram quase juntas, depois as da frente).
// A fase anda com a distância percorrida, não com o relógio, e cada pata é resolvida pela posição do pé no chão. Patas: 0 e 1 frente (esquerda, direita), 2 e 3 trás.
const TAU = Math.PI * 2, passa = (a, b, x) => { const k = Math.max(0, Math.min(1, (x - a) / (b - a))); return k * k * (3 - 2 * k); }, mix = (a, b, k) => a + (b - a) * k;
const FASES = { passo: [0.25, 0.75, 0, 0.5], trote: [0, 0.5, 0.5, 0], galope: [0.5, 0.62, 0, 0.11] };
// comprimento da passada completa (m) para um cão de 70 cm
export const amplitude = (v) => (v < 1.4 ? 0.55 + v * 0.35 : v < 4.6 ? 0.62 + v * 0.3 : 0.55 + v * 0.31);
export const andadura = (v) => ({ trote: passa(1, 1.7, v) * (1 - passa(4.3, 5.1, v)), galope: passa(4.3, 5.1, v) });
// posição do pé (frente, altura) em relação ao quadril, em fração do comprimento da pata; f = fase da pata, 0 = toca o chão
export function pe(f, v, frente) {
  const { galope: g } = andadura(v), A = mix(0.25, 0.62, passa(0.3, 3.2, v)) + g * 0.12, apoio = mix(mix(0.62, 0.42, passa(1, 1.7, v)), 0.3, g), centro = g * (frente ? 0.1 : 0.16), alto = mix(mix(0.14, 0.34, passa(1, 3, v)), frente ? 0.5 : 0.42, g); f = ((f % 1) + 1) % 1;
  if (f < apoio) return [centro + A * (1 - 2 * f / apoio), 0, true]; const q = (f - apoio) / (1 - apoio), s = q * q * (3 - 2 * q); return [centro + A * (-1 + 2 * s), alto * Math.sin(Math.PI * Math.pow(q, 0.85)), false];
}
export function fases(v) { const { trote: t, galope: g } = andadura(v); return [0, 1, 2, 3].map((n) => mix(mix(FASES.passo[n], FASES.trote[n], Math.max(t, g)), FASES.galope[n], g)); }
// c: { m malha, alt altura, v velocidade, passo fase acumulada, t relógio }
export function andar(c, dt) {
  const B = (c.ossos ||= Object.fromEntries(['corpo', 'cabeca', 'rabo', 'coxa0', 'coxa1', 'coxa2', 'coxa3', 'canela0', 'canela1', 'canela2', 'canela3'].map((n) => [n, c.m.skeleton.getBoneByName(n)]))), v = c.v, ativo = passa(0.12, 0.5, v), { trote: tr, galope: g } = andadura(v), L = B.canela0.position.y * -2; c.passo = ((c.passo || 0) + v * dt / (amplitude(v) * c.alt / 0.7)) % 1; const f = c.passo, F = fases(v);
  B.corpo.userData.y0 ??= B.corpo.position.y;
  const inclina = ativo * (g * 0.13 * Math.cos((f - 0.2) * TAU) + tr * 0.012 * Math.sin(f * 2 * TAU)), sobe = ativo * (tr * 0.022 * Math.sin((f * 2 - 0.12) * TAU) + g * 0.05 * Math.sin((f - 0.42) * TAU)) * c.alt / 0.7 - ativo * (0.05 + 0.03 * g) * L; B.corpo.position.y = B.corpo.userData.y0 + sobe; B.corpo.rotation.z = inclina;
  for (let n = 0; n < 4; n++) { const frente = n < 2, lado = frente ? -1 : 1, [px, py] = pe(f + 1 - F[n], v, frente), x = px * L * ativo, y = -(L + Math.min(0, sobe) - py * L * ativo) - Math.max(0, sobe) * 0.6 - B['coxa' + n].position.x * Math.sin(inclina) * 0.6, d = Math.min(L * 0.998, Math.hypot(x, y)), k = 2 * Math.acos(Math.min(1, d / L)), a = Math.atan2(x, -y); B['canela' + n].rotation.z = lado * k; B['coxa' + n].rotation.z = a - lado * k / 2 - inclina; } // joelho da frente dobra a pata para trás; o jarrete, para a frente
  B.cabeca.rotation.z = -inclina * 0.7 + ativo * (tr * 0.03 * Math.sin((f * 2 + 0.2) * TAU) - g * 0.1) + (1 - ativo) * Math.sin(c.t * 2) * 0.05; B.cabeca.rotation.y = (c.m.userData.giroCabeca || 0) + (1 - g) * Math.sin(c.t * 0.37 + c.fase) * Math.max(0, Math.sin(c.t * 0.21 + 1.3 + c.fase)) * 0.45;
  B.rabo.rotation.y = Math.sin(c.t * (9 + 4 * (1 - ativo))) * mix(0.42, 0.1, g); B.rabo.rotation.z = -g * 0.25 * Math.cos((f - 0.1) * TAU);
}
// O esqueleto automático prende tudo o que fica abaixo da barriga às patas, e o rabo caído ia junto com a pata de trás. Aqui, os pedaços baixos lá atrás que não chegam ao chão voltam para o rabo.
// ate = fração do comprimento, a partir da ponta de trás, que com certeza é rabo (só nos modelos em que ele é baixo e comprido)
export function soltaRabo(malha, ate = 0) {
  const g = malha.geometry, P = g.attributes.position, ix = g.index, n = P.count, ossos = malha.skeleton.bones, b = (nome) => ossos.findIndex((o) => o.name === nome), alto = ossos[b('corpo')].position.y; g.computeBoundingBox(); const { min, max } = g.boundingBox, L = max.x - min.x, H = max.y - min.y, atras = Math.min(ossos[b('coxa2')].position.x, ossos[b('coxa3')].position.x);
  const pai = new Int32Array(n).map((_, i) => i), raiz = (i) => { while (pai[i] !== i) i = pai[i] = pai[pai[i]]; return i; }, une = (a, c) => { pai[raiz(a)] = raiz(c); }, baixo = (i) => P.getX(i) < 0 && P.getY(i) < alto * 1.02, solda = new Map(); // costuras da textura repetem o vértice: junta pela posição
  for (let i = 0; i < n; i++) if (baixo(i)) { const k = [P.getX(i), P.getY(i), P.getZ(i)].map((v) => Math.round(v * 2000)).join(); if (solda.has(k)) une(i, solda.get(k)); else solda.set(k, i); }
  const T = ix ? ix.count : n, v = (k) => (ix ? ix.getX(k) : k); for (let k = 0; k < T; k += 3) { const t = [v(k), v(k + 1), v(k + 2)]; for (const [a, c] of [[0, 1], [1, 2], [2, 0]]) if (baixo(t[a]) && baixo(t[c])) une(t[a], t[c]); }
  const piso = new Map(); for (let i = 0; i < n; i++) if (baixo(i)) { const r = raiz(i); piso.set(r, Math.min(piso.get(r) ?? 9, P.getY(i))); }
  let q = 0; const I = g.attributes.skinIndex, W = g.attributes.skinWeight, rabo = b('rabo'), corpo = b('corpo'); for (let i = 0; i < n; i++) if (baixo(i)) { const x = P.getX(i), solto = piso.get(raiz(i)) > H * 0.1 && x < atras - L * 0.06, longe = x < atras - L * 0.17 && P.getY(i) > H * 0.1 || x < min.x + L * ate && P.getY(i) > H * 0.1; if (!solto && !longe) continue; const f = Math.max(0, Math.min(1, (-x - L * 0.34) / (L * 0.1))); I.setXYZW(i, rabo, corpo, 0, 0); W.setXYZW(i, f, 1 - f, 0, 0); q++; }
  return q;
}
