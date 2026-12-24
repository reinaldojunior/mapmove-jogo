// Cidade nova: o chão de verdade debaixo dos prédios. O relevo do satélite mede o topo de tudo: no Centro e na Paulista cada quarteirão de
// prédio virava um morro de até 17 m, as avenidas subiam e desciam de 7 a 17% onde a prova é plana, e atrás das esquinas aparecia uma
// encosta. Aqui os topos saem (abertura: o menor valor em 260 m, do tamanho de um quarteirão inteiro de torres, e depois o maior, o que mantém as ladeiras) e o que sobra é acertado
// pela altitude do próprio percurso, a mesma da altimetria da prova. Só o desenho do chão muda: a inclinação que o jogo usa vem do GPS.
// Tudo no plano dos dados. chao: Float32Array w × h em metros; percurso: [[X, Z, altitude], ...]
export function chaoSemPredios({ chao, w, h, passo, x0, z0, percurso }) {
  if (!percurso?.length || !percurso.every((p) => Number.isFinite(p[2]))) return chao;
  const linhas = (g, faz) => { // aplica faz(valores) em cada linha e depois em cada coluna
    const o = g.slice(), l = new Float32Array(w), c = new Float32Array(h);
    for (let i = 0; i < h; i++) { for (let j = 0; j < w; j++) l[j] = o[i * w + j]; const r = faz(l); for (let j = 0; j < w; j++) o[i * w + j] = r[j]; }
    for (let j = 0; j < w; j++) { for (let i = 0; i < h; i++) c[i] = o[i * w + j]; const r = faz(c); for (let i = 0; i < h; i++) o[i * w + j] = r[i]; }
    return o;
  };
  const extremo = (R, f) => (v) => v.map((_, i) => { let m = v[i]; for (let q = Math.max(0, i - R); q <= Math.min(v.length - 1, i + R); q++) m = f(m, v[q]); return m; });
  const borrar = (sig) => { const R = Math.ceil(sig * 3), p = Array.from({ length: 2 * R + 1 }, (_, k) => Math.exp(-((k - R) ** 2) / (2 * sig * sig))), t = p.reduce((a, b) => a + b, 0); return (v) => { const n = v.length; return v.map((_, i) => { let s = 0; for (let k = -R; k <= R; k++) s += v[Math.min(n - 1, Math.max(0, i + k))] * p[k + R]; return s / t; }); }; };
  let g = linhas(linhas(linhas(chao, extremo(6, Math.min)), extremo(6, Math.max)), borrar(1.6));
  const em = (X, Z) => { const j = Math.min(w - 1.001, Math.max(0, (X - x0) / passo - 0.5)), i = Math.min(h - 1.001, Math.max(0, (Z - z0) / passo - 0.5)), a = j | 0, b = i | 0, u = j - a, v = i - b, k = b * w + a; return (g[k] * (1 - u) + g[k + 1] * u) * (1 - v) + (g[k + w] * (1 - u) + g[k + w + 1] * u) * v; };
  const P = []; // o percurso a cada ~5 m
  for (let i = 1; i < percurso.length; i++) { const [a, b, c] = percurso[i - 1], [d, e, f] = percurso[i], n = Math.max(1, Math.round(Math.hypot(d - a, e - b) / 5)); for (let k = 0; k < n; k++) P.push([a + (d - a) * k / n, b + (e - b) * k / n, c + (f - c) * k / n]); }
  const base = P.reduce((t, [X, Z, H]) => t + em(X, Z) - H, 0) / P.length; // as duas altitudes têm referências diferentes
  // a diferença até a altitude da prova se espalha em volta dela: primeiro larga (160 m), depois cada vez mais perto
  for (const [sig, eps] of [[8, 1e-4], [3, 1e-3], [1.6, 5e-3], [1.6, 5e-3]]) {
    let n = new Float32Array(w * h), d = new Float32Array(w * h);
    for (const [X, Z, H] of P) { const k = Math.min(h - 1, Math.max(0, Math.floor((Z - z0) / passo))) * w + Math.min(w - 1, Math.max(0, Math.floor((X - x0) / passo))); n[k] += em(X, Z) - H - base; d[k]++; }
    n = linhas(n, borrar(sig)); d = linhas(d, borrar(sig)); g = g.map((v, k) => v - n[k] / (d[k] + eps));
  }
  return g;
}
