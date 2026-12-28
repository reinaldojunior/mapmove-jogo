// Caminhos por onde a gente anda: os trechos do mapa aberto emendados pelas pontas e medidos de metro em metro.
export function encadear(vias, folga = 1.5) { // vias = [[x, z], ...]; devolve [{ p, fechado }]
  const resta = vias.filter((p) => p.length > 1).map((p) => p.slice()), sai = [], D = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]), rumo = (a, b) => Math.atan2(b[0] - a[0], b[1] - a[1]);
  while (resta.length) {
    let L = resta.shift(), mais = true;
    while (mais && !(L.length > 3 && D(L[0], L.at(-1)) < folga)) { // cresce pela ponta, preferindo quem segue reto (até 75°)
      mais = false; for (let volta = 0; volta < 2 && !mais; volta++) { const f = L.at(-1), r = rumo(L.at(-2), f); let m = null;
        resta.forEach((q, i) => { for (const c of [q, [...q].reverse()]) if (D(c[0], f) < folga) { const a = Math.abs(Math.atan2(Math.sin(rumo(c[0], c[1]) - r), Math.cos(rumo(c[0], c[1]) - r))); if (a < 1.31 && (!m || a < m.a)) m = { a, i, c }; } });
        if (m) { L = [...L, ...m.c.slice(1)]; resta.splice(m.i, 1); mais = true; } else L.reverse(); }
    }
    sai.push({ p: L, fechado: L.length > 3 && D(L[0], L.at(-1)) < folga });
  }
  return sai;
}
export function trilha({ p, fechado }) { // curva suave passando pelos pontos, com um ponto por metro
  const x = [], z = [], n = p.length, em = (i) => (fechado ? p[(i + n - 1) % (n - 1)] : p[Math.max(0, Math.min(n - 1, i))]); let sobra = 0, ax = p[0][0], az = p[0][1]; x.push(ax); z.push(az);
  for (let i = 0; i + 1 < n; i++) { const [a, b, c, d] = [em(i - 1), p[i], p[i + 1], em(i + 2)], L = Math.hypot(c[0] - b[0], c[1] - b[1]), k = Math.max(2, Math.ceil(L * 5));
    for (let j = 1; j <= k; j++) { const t = j / k, f = (q) => 0.5 * (2 * b[q] + (c[q] - a[q]) * t + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * t * t + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * t * t * t), X = f(0), Z = f(1), passo = Math.hypot(X - ax, Z - az); let anda = 1 - sobra; for (; anda <= passo; anda++) { x.push(ax + (X - ax) * anda / passo); z.push(az + (Z - az) * anda / passo); } sobra = passo - anda + 1; ax = X; az = Z; } }
  const L = x.length - 1; return { x, z, L, fechado };
}
export function ponto(t, s, fora = 0) { // s em metros; fora = metros para a direita de quem anda no sentido do s crescente
  const L = t.L; s = t.fechado ? ((s % L) + L) % L : Math.max(0, Math.min(L - 1e-3, s)); const i = Math.floor(s), k = s - i, dx = t.x[i + 1] - t.x[i], dz = t.z[i + 1] - t.z[i], h = Math.hypot(dx, dz) || 1; return [t.x[i] + dx * k - dz / h * fora, t.z[i] + dz * k + dx / h * fora, dx / h, dz / h];
}
