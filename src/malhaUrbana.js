// Malha urbana unificada no jogo (experimental: ?urbano=1&malha=unificada). A geometria vem pronta de
// public/urbano/<slug>/malha.json (scripts/urbano/malha.py): asfalto, calçada e canteiro de uma área como superfícies
// únicas, já trianguladas, com as bordas (guia e saia). Aqui só as contas leves:
//   - altura de cada vértice: o perfil da rua a que ele pertence (o mesmo jeito do resto da camada urbana: chão alisado,
//     preso na altura do cruzamento até a beira da área dele, no nível da prova perto dela; ponte reta de uma ponta à
//     outra) ou a do cruzamento
//   - corte na faixa da prova (depende da distância escolhida): cada triângulo é cortado onde o vértice passa do limite,
//     ponto a ponto (a rua que cruza a prova vem até a beira do asfalto dela; a que corre junto da prova, a calçada e o
//     canteiro param na calçada da prova). A grade de 4 m do gerador garante triângulos menores que a faixa cortada
// Devolve os triângulos já no plano do jogo, para a camada urbana distribuir pelos pedaços de 250 m (cada vértice:
// x, y, z, quanto sobe lá longe, folga até o corte, altura do chão da rua, 1 = tabuleiro de ponte), e as bordas.

const liso = (t) => (t >= 1 ? 1 : t <= 0 ? 0 : t * t * (3 - 2 * t));

export function montarMalhaUnificada({ malha, deDados, altB, perto, dyDe = () => 0, BEIRA = 7.4, MEIA = 4.3, A = 0.08, C = 0.2, S = 1.5 }) {
  const t0 = performance.now(), E = malha.escala || 1000;
  // caixa (dados → jogo; o ajuste pode girar e espelhar: teste no quadrilátero)
  const [X0, Z0, X1, Z1] = malha.caixa, quad = [[X0, Z0], [X1, Z0], [X1, Z1], [X0, Z1]].map(([X, Z]) => deDados(X, Z));
  const dentro = (x, z) => { let d = false; for (let i = 0, j = 3; i < 4; j = i++) { const [xi, zi] = quad[i], [xj, zj] = quad[j]; if ((zi > z) !== (zj > z) && x < (xj - xi) * (z - zi) / (zj - zi) + xi) d = !d; } return d; };

  // ─── ruas: perfil (altura do meio), quanto sobe lá longe e o corte junto da prova, a cada amostra ───
  const ruas = malha.ruas.map((r) => {
    const P = r.linha.map(([X, Z]) => deDados(X, Z)), n = P.length, acc = [0];
    for (let i = 1; i < n; i++) acc.push(acc[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]));
    return { ...r, P, n, acc, base: (r.tipo || '').replace('_link', '') };
  });
  const yNos = malha.nos.map((no) => {
    const [x, z] = deDados(no.x, no.z); let s0 = altB(x, z), c0 = 1;
    for (const [e, p] of no.ruas) { const r = ruas[e], i = p === 0 ? Math.min(2, r.n - 1) : Math.max(0, r.n - 3); s0 += altB(...r.P[i]); c0++; }
    return { x, z, y: s0 / c0 };
  });
  for (const r of ruas) {
    const { P, n, acc, w } = r;
    const ds = P.map(([x, z]) => perto(x, z).d), cru = P.map(([x, z]) => altB(x, z));
    const ya = r.nos[0] >= 0 ? yNos[r.nos[0]].y : null, yb = r.nos[1] >= 0 ? yNos[r.nos[1]].y : null;
    const Ra = r.nos[0] >= 0 ? malha.nos[r.nos[0]].R || 0 : 0, Rb = r.nos[1] >= 0 ? malha.nos[r.nos[1]].R || 0 : 0;
    let v;
    if (r.ponte) { const a0 = ya ?? cru[0], b0 = yb ?? cru[n - 1]; v = acc.map((t) => a0 + (b0 - a0) * (t / (acc[n - 1] || 1))); } else {
      v = cru.slice();
      for (let k = 0; k < 3; k++) { const o = v.slice(); for (let i = 0; i < n; i++) { let s1 = 0, c1 = 0; for (let j = Math.max(0, i - 2); j <= Math.min(n - 1, i + 2); j++) { s1 += o[j]; c1++; } v[i] = s1 / c1; } }
      for (let i = 0; i < n; i++) {
        // presa na altura do cruzamento até a beira da área dele (R), e volta ao perfil em 15 m: sem degrau na emenda
        if (ya != null) v[i] = ya + (v[i] - ya) * liso((acc[i] - Ra) / 15);
        if (yb != null) v[i] = yb + (v[i] - yb) * liso((acc[n - 1] - acc[i] - Rb) / 15);
        if (ds[i] < 16) v[i] = cru[i] + (v[i] - cru[i]) * liso((ds[i] - 10) / 6); // perto da prova: o nível dela
      }
    }
    // quanto subir lá longe (malha grossa do chão): o maior valor em ~±10 m, alisado (igual às ruas de antes)
    const bruto = P.map(([x, z], i) => dyDe(x, z, v[i])), sobe = bruto.map((_, i) => Math.max(...bruto.slice(Math.max(0, i - 3), i + 4)));
    for (let k = 0; k < 2; k++) { const o = sobe.slice(); for (let i = 0; i < n; i++) { const f = o.slice(Math.max(0, i - 2), i + 3); sobe[i] = f.reduce((t, x) => t + x, 0) / f.length; } }
    // corte junto da prova (mesma regra de antes): g = seno do ângulo entre a rua e a prova
    const gs = ds.map((d, i) => {
      if (d > 24) return 1;
      const j = Math.min(n - 1, i + 2), k = Math.max(0, i - 2), l = Math.hypot(P[j][0] - P[k][0], P[j][1] - P[k][1]) || 1;
      return Math.min(1, Math.abs(ds[j] - ds[k]) / l);
    });
    r.perfil = v; r.sobe = sobe;
    r.para = gs.map((g) => (g < 0.45 ? 1 : 0)); // corre junto da prova
  }
  const naRua = (r, s, campo) => { // valor do campo da rua na distância s (interpolado entre as amostras)
    const { acc, n } = r, L = r[campo];
    if (s <= 0) return L[0]; if (s >= acc[n - 1]) return L[n - 1];
    let a = 0, b = n - 1; while (b - a > 1) { const m = (a + b) >> 1; if (acc[m] <= s) a = m; else b = m; }
    const f = (s - acc[a]) / ((acc[b] - acc[a]) || 1); return L[a] + (L[b] - L[a]) * f;
  };
  const sobeNo = malha.nos.map((no) => Math.max(0, ...no.ruas.map(([e, p]) => ruas[e].sobe[p === 0 ? 0 : ruas[e].n - 1])));

  // ─── vértices de cada superfície: posição no jogo, altura, sobe, e quanto passa do limite da prova (f ≥ 0 fica) ───
  const saida = { asfalto: [], calcada: [], grama: [] }, paredes = [];
  let nTri = 0;
  for (const [cam, superf] of Object.entries(malha.camadas || {})) for (const [cl, d] of Object.entries(superf)) {
    const nv = d.r.length, X = new Float64Array(nv), Z = new Float64Array(nv), Y = new Float64Array(nv), H = new Float64Array(nv), DY = new Float64Array(nv), F = new Float64Array(nv);
    for (let i = 0; i < nv; i++) {
      const [x, z] = deDados(d.v[2 * i] / E, d.v[2 * i + 1] / E), ref = d.r[i], dd = perto(x, z).d;
      let h, dy, f;
      if (ref >= 0) {
        const r = ruas[ref], s = d.s[i] / 10;
        h = naRua(r, s, 'perfil'); dy = naRua(r, s, 'sobe');
        // asfalto: a rua que cruza a prova vem até a beira do asfalto dela (a boca); a que corre junto da prova (a própria
        // rua do percurso no mapa, a outra pista da avenida) para na calçada da prova. Calçada e canteiro também param na
        // calçada da prova. Tudo ponto a ponto: cortar a rua inteira na altura da amostra deixava vão entre ela e a prova
        f = dd - (cl === 'asfalto' && naRua(r, s, 'para') < 0.5 ? MEIA : BEIRA);
        if (!r.ponte) h = altB(x, z) + (h - altB(x, z)) * liso((dd - (BEIRA + 2)) / 4); // a boca encosta no nível da prova
      } else {
        const no = yNos[-1 - ref]; h = no.y; dy = sobeNo[-1 - ref];
        f = dd - (cl === 'asfalto' ? MEIA : BEIRA);
        if (cam !== 'ponte') h = altB(x, z) + (h - altB(x, z)) * liso((dd - (BEIRA + 2)) / 4);
      }
      X[i] = x; Z[i] = z; H[i] = h; DY[i] = dy; F[i] = f;
      Y[i] = h + (cl === 'asfalto' ? 0.02 + (A - 0.02) * liso((dd - (BEIRA + 1)) / 1.5) : C);
    }
    // triângulos, cortados na linha f = 0
    const vert = (i) => [X[i], Y[i], Z[i], DY[i], F[i], H[i], cam === 'ponte' ? 1 : 0];
    const mix = (p, q) => { const t = p[4] / (p[4] - q[4]); return p.map((v, k) => v + (q[k] - v) * t); };
    const poe = (a, b, c) => { saida[cl].push([a, b, c]); nTri++; };
    for (let k = 0; k < d.t.length; k += 3) {
      const V = [vert(d.t[k]), vert(d.t[k + 1]), vert(d.t[k + 2])], dentroF = V.map((p) => p[4] >= 0), nd = dentroF.filter(Boolean).length;
      if (nd === 3) poe(...V); else if (nd === 0) continue;
      else {
        const i0 = nd === 1 ? dentroF.indexOf(true) : dentroF.indexOf(false), a = V[i0], b = V[(i0 + 1) % 3], c = V[(i0 + 2) % 3];
        const ab = mix(a, b), ac = mix(a, c);
        if (nd === 1) poe(a, ab, ac); else { poe(ab, b, c); poe(ab, c, ac); }
      }
    }
    // bordas: guia (calçada/canteiro encostando no asfalto: da altura dela até a do asfalto) ou saia (1,5 m para baixo)
    const yAsf = (h, dd) => h + 0.02 + (A - 0.02) * liso((dd - (BEIRA + 1)) / 1.5);
    for (const [a, b, guia] of d.p) {
      let p = vert(a), q = vert(b);
      if (p[4] < 0 && q[4] < 0) continue;
      if (p[4] < 0) p = mix(q, p); else if (q[4] < 0) q = mix(p, q);
      const baixo = (v) => (guia ? yAsf(v[5], perto(v[0], v[2]).d) : v[5] - S);
      paredes.push({ cl: cl === 'asfalto' || (cl === 'grama' && !guia) ? 'grama' : 'calcada', p, q, yp: baixo(p), yq: baixo(q) });
    }
  }
  return { dentro, saida, paredes, info: { triangulos: nTri, paredes: paredes.length, ms: Math.round(performance.now() - t0) } };
}
