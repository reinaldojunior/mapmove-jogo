// Capacete de escalada (rapel, tirolesa, bicicleta): casco com vincos e aberturas, abinha na frente, clipes da lanterna e tira no queixo.
// Origem no centro da cabeça, na altura da testa; frente = +z. O casco branco (0xffffff) recebe a cor de cada um nas peças repetidas.
import * as THREE from 'three';
import { V, tubo, caixa, pinta, malhaDe } from './pecas.js';

const PI = Math.PI, suave = (a, b, v) => { const t = Math.max(0, Math.min(1, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
// ponto do casco: a = volta (0 = frente, + para a direita dele), v = 0 no topo e 1 na borda; fora = metros para fora
function casco(a, v, fora = 0) {
  const fr = Math.max(0, Math.cos(a)), tr = Math.max(0, -Math.cos(a)), t = v * (1.52 + 0.1 * Math.sin(a) ** 2 + 0.3 * tr * tr), s = Math.sin(t), x = Math.sin(a) * s, z = Math.cos(a) * s, vinco = Math.exp(-((Math.abs(x) - 0.42) ** 2) / 0.012) * 0.0055 + Math.exp(-(x * x) / 0.02) * 0.004, borda = suave(0.86, 1, v), r = 1 + (vinco * (1 - borda) * suave(0.1, 0.4, v) + fora) / 0.13 + borda * (0.035 + 0.17 * fr ** 3);
  return V(x * 0.117 * r, Math.cos(t) * 0.128 * (1 + (r - 1) * (1 - borda)) - borda * 0.006 * fr, z * 0.143 * r - 0.006);
}
export function capaceteEscalada({ cor = 0xffffff, det = 1, faixa = 0x23272c } = {}) {
  const n = (k) => Math.max(5, Math.round(k * det)), g = [pinta(malhaDe((u, v) => casco(-u * PI * 2, v), n(40), n(16)), cor), pinta(malhaDe((u, v) => casco(u * PI * 2, 0.8 + v * 0.2, -0.007), n(40), 2), faixa)];
  const abre = (a, v, da, dv, gira = 0) => { for (const l of [1, -1]) g.push(pinta(malhaDe((u, w) => { const q = -u * PI * 2 * l, x = Math.cos(q) * w, y = Math.sin(q) * w; return casco(l * (a + (x * Math.cos(gira) - y * Math.sin(gira)) * da), v + (x * Math.sin(gira) + y * Math.cos(gira)) * dv, 0.0014); }, n(12), 1), 0x14171a)); }; // aberturas
  abre(0.62, 0.58, 0.12, 0.13); abre(1.12, 0.66, 0.2, 0.085, 0.25); abre(1.72, 0.64, 0.2, 0.085); abre(2.35, 0.6, 0.16, 0.12);
  const beira = Array.from({ length: n(28) + 1 }, (_, i) => casco(i / n(28) * PI * 2, 1, 0)); g.push(tubo(beira.map((p) => p.clone().multiplyScalar(0.997)), 0.0035, faixa, 4));
  for (const a of [0.6, -0.6, 2.75, -2.75]) { const p = casco(a, 0.86, 0.004); g.push(caixa(0.016, 0.022, 0.01, [p.x, p.y, p.z], faixa, a)); } // clipes da lanterna
  if (det > 0.4) for (const l of [1, -1]) { const orelha = V(l * 0.089, -0.088, 0.004), q = V(l * 0.045, -0.172, 0.048); g.push(tubo([casco(l * 1.0, 0.98, -0.012), V(l * 0.094, -0.045, 0.034), orelha], 0.0042, faixa, 4), tubo([casco(l * 2.2, 0.98, -0.012), V(l * 0.093, -0.052, -0.035), orelha], 0.0042, faixa, 4), tubo([orelha, V(l * 0.078, -0.135, 0.03), q, V(0, -0.182, 0.056)], 0.0048, faixa, 4)); }
  if (det > 0.4) g.push(caixa(0.024, 0.02, 0.012, [0.05, -0.166, 0.046], 0xd9372c)); return g;
}
