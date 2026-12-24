// Pontas da prova na cidade nova: a rua segue reta 60 m antes da largada e 80 m depois da chegada (src/faixas.js), fora do
// percurso. Ali o terreno do satélite subia por cima do asfalto e entravam casas do mapa. Só desenho: nada do percurso muda
import { posicaoEstendida } from '../faixas.js';

const sstep = (v, a, b) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
export const ANTES = 60, DEPOIS = 80;

export function criarPontas(pista) {
  const real = Number.isFinite(pista.total), eixo = (s0, s1) => { const a = posicaoEstendida(pista, s0), b = posicaoEstendida(pista, s1); return { ax: a.x, az: a.z, dx: b.x - a.x, dz: b.z - a.z, l: Math.hypot(b.x - a.x, b.z - a.z) || 1, y: a.y }; };
  const L = real ? [eixo(0, -ANTES), eixo(pista.total, pista.total + DEPOIS)] : [];
  // [distância ao eixo, quanto já andou depois da ponta (m), altura da ponta]; atrás da ponta não conta: ali vale o percurso
  const medir = (x, z) => { let m = null; for (const e of L) { const u = ((x - e.ax) * e.dx + (z - e.az) * e.dz) / e.l; if (u < 0 || u > e.l + 12) continue; const v = Math.abs((x - e.ax) * e.dz - (z - e.az) * e.dx) / e.l; if (!m || v < m[0]) m = [v, u, e.y, e.l]; } return m; };
  // rua do mapa que corre quase paralela à reta (a outra pista da avenida, a 6° dela) entrava aos poucos na calçada: a linha é empurrada
  // para o lado até a beira dela, com os 2,5 m de acostamento, ficar a 8 m do eixo. Quem cruza a reta é cortado (noEixo). pts no plano do jogo, w = largura da rua
  const desviar = (pts, w) => {
    const perto = L.filter((e) => pts.some(([x, z], i) => { const [p, q] = pts[i + 1] || [x, z], t = Math.max(0, Math.min(1, ((e.ax - x) * (p - x) + (e.az - z) * (q - z)) / ((p - x) ** 2 + (q - z) ** 2 || 1))); return Math.hypot(x + (p - x) * t - e.ax, z + (q - z) * t - e.az) < e.l + 40; }));
    if (!perto.length) return pts;
    const fino = [pts[0]]; for (let i = 1; i < pts.length; i++) { const [a, b] = pts[i - 1], [c, d] = pts[i], n = Math.max(1, Math.ceil(Math.hypot(c - a, d - b) / 6)); for (let k = 1; k <= n; k++) fino.push([a + (c - a) * k / n, b + (d - b) * k / n]); }
    return fino.map(([x, z], i) => {
      const [ax, az] = fino[Math.max(0, i - 1)], [bx, bz] = fino[Math.min(fino.length - 1, i + 1)], l = Math.hypot(bx - ax, bz - az) || 1;
      for (const e of perto) {
        const ux = e.dx / e.l, uz = e.dz / e.l, u = (x - e.ax) * ux + (z - e.az) * uz, v = (x - e.ax) * -uz + (z - e.az) * ux, min = 10.6 + w / 2;
        if (u < -45 || u > e.l + 20 || Math.abs(v) >= min || Math.abs(v) < 3 || Math.abs(((bx - ax) * ux + (bz - az) * uz) / l) < 0.9) continue;
        const k = sstep(u, -45, -14) * (1 - sstep(u, e.l, e.l + 20)), f = (Math.sign(v) * min - v) * k; return [x - uz * f, z + ux * f];
      }
      return [x, z];
    });
  };
  return {
    desviar, noEixo: (x, z) => (medir(x, z)?.[0] ?? Infinity) < 3,
    dist: (x, z) => medir(x, z)?.[0] ?? Infinity,
    // chão: 35 cm abaixo da rua (como mundoReal.js faz no percurso) até 8 m do eixo, plano na altura da ponta até 9 m, volta ao terreno em 24 m; no fim da reta solta aos poucos
    nivelar(x, z, h) { const m = medir(x, z); if (!m || m[0] > 24) return h; const k = (1 - sstep(m[0], 9, 24)) * sstep(m[1], 0, 6) * (1 - sstep(m[1], m[3] - 6, m[3] + 12)); return h + (m[2] - 0.35 * (1 - sstep(m[0], 8, 10.5)) - h) * k; }
  };
}
