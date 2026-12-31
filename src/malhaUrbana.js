// Malha urbana unificada no jogo (experimental: ?urbano=1&malha=unificada). A geometria vem pronta de
// public/urbano/<slug>/malha.json (scripts/urbano/malha.py): asfalto, calçada e canteiro de uma área como superfícies
// únicas, já trianguladas, com as bordas (guia e saia). Aqui só as contas leves:
//   - altura de cada vértice: o perfil da rua a que ele pertence (o mesmo jeito do resto da camada urbana: chão alisado,
//     preso na altura do cruzamento até a beira da área dele, no nível da prova perto dela; ponte reta de uma ponta à
//     outra) ou a do cruzamento
//   - corte na faixa da prova (depende da distância escolhida): cada triângulo é cortado onde o vértice passa do limite,
//     ponto a ponto (a rua que cruza a prova vem até a beira do asfalto dela; a que corre junto da prova, a calçada e o
//     canteiro param na calçada da prova). A grade de 4 m do gerador garante triângulos menores que a faixa cortada
// A malha cobre as ruas inteiras perto da prova; nos cruzamentos da borda ela termina num corte reto, onde a rua antiga
// (a de construcoesUrbanas.js) continua: ruasCobertas() diz quais ruas antigas saem, e noDaMalha() onde cortar as outras.
// Os triângulos ficam guardados por pedaço de 250 m e só são cortados e escritos quando o pedaço é montado (aos poucos,
// como o resto da camada urbana). Cada vértice escrito: x, y, z, quanto sobe lá longe, folga até o corte, altura do
// chão da rua, 1 = tabuleiro de ponte.

const liso = (t) => (t >= 1 ? 1 : t <= 0 ? 0 : t * t * (3 - 2 * t));

// arquivo (versão 4), todo em inteiros pequenos: x, z (mm), referência e posição na rua em diferenças; triângulos pela
// marca d'água (próximo vértice novo − índice); bordas pelo lado do triângulo (2 × (3 × triângulo + lado) + guia, em
// diferenças)
const soma = (l) => { const o = new Int32Array(l.length); let a = 0; for (let i = 0; i < l.length; i++) o[i] = a += l[i]; return o; };
export function decodificar(d) {
  const x = soma(d.x), z = soma(d.z), v = new Int32Array(x.length * 2);
  for (let i = 0; i < x.length; i++) { v[2 * i] = x[i]; v[2 * i + 1] = z[i]; }
  const t = new Int32Array(d.t.length); let hw = 0;
  for (let k = 0; k < t.length; k++) { const i = hw - d.t[k]; t[k] = i; if (i === hw) hw++; }
  const paredes = []; let c = 0;
  for (const dp of d.p) { c += dp; const lado = c >> 1, tri = Math.floor(lado / 3), k = lado % 3; paredes.push([t[3 * tri + k], t[3 * tri + (k + 1) % 3], c & 1]); }
  return { v, r: soma(d.r), s: soma(d.s), t, p: paredes };
}

// pontos a cada ~3 m ao longo da linha (pontas exatas), igual ao gerador
export function reamostrar(L, passo = 3) {
  const acc = [0]; for (let i = 1; i < L.length; i++) acc.push(acc[i - 1] + Math.hypot(L[i][0] - L[i - 1][0], L[i][1] - L[i - 1][1]));
  const tot = acc[acc.length - 1], n = Math.max(1, Math.ceil(tot / passo)), out = [];
  for (let k = 0, i = 1; k <= n; k++) {
    const a = (tot * k) / n; while (i < L.length - 1 && acc[i] < a) i++;
    const f = (a - acc[i - 1]) / ((acc[i] - acc[i - 1]) || 1), t = Math.max(0, Math.min(1, f));
    out.push([L[i - 1][0] + (L[i][0] - L[i - 1][0]) * t, L[i - 1][1] + (L[i][1] - L[i - 1][1]) * t]);
  }
  return out;
}

// ladeira máxima das ruas (só nas provas com alturaDasRuas): onde o terreno cai muito em poucos metros (cabeceira de ponte), cruzamentos vizinhos
// ficavam em alturas diferentes e a rua curta entre eles virava parede. Aqui a diferença é repartida pelas ruas que saem dali: nenhuma passa de
// `g` (metros por metro). O que está a menos de `preso` metros da prova não sai do lugar. ruas: { nos, acc, n, perfil, ds, R }; nos: { x, z, y }
export function amaciar(ruas, nos, g, preso, dist, voltas = 400) {
  const V = [], fixo = [], novo = (y, f) => { V.push(y); fixo.push(f); return V.length - 1; }, pares = [];
  const no = nos.map((n) => novo(n.y, dist(n.x, n.z) < preso));
  for (const r of ruas) {
    const L = r.acc[r.n - 1], [Ra, Rb] = r.R, de = r.nos[0] >= 0 ? Ra : -1, ate = r.nos[1] >= 0 ? L - Rb : L + 1;
    const elo = []; if (r.nos[0] >= 0) elo.push([no[r.nos[0]], Math.min(Ra, L)]);
    r.v = r.perfil.map((y, i) => { if (r.acc[i] <= de || r.acc[i] >= ate) return -1; const k = novo(y, r.ds[i] < preso); if (!r.ponte) elo.push([k, r.acc[i]]); return k; });
    if (r.nos[1] >= 0) elo.push([no[r.nos[1]], Math.max(L - Rb, Math.min(Ra, L))]);
    for (let i = 1; i < elo.length; i++) pares.push([elo[i - 1][0], elo[i][0], g * Math.max(0, elo[i][1] - elo[i - 1][1])]);
  }
  for (let k = 0; k < voltas; k++) {
    let pior = 0;
    for (const [a, b, m] of pares) {
      const d = V[b] - V[a], e = Math.abs(d) - m; if (e <= 0.005 || (fixo[a] && fixo[b])) continue;
      const q = Math.sign(d) * e; pior = Math.max(pior, e); if (fixo[a]) V[b] -= q; else if (fixo[b]) V[a] += q; else { V[a] += q / 2; V[b] -= q / 2; }
    }
    if (pior < 0.02) break;
  }
  nos.forEach((n, i) => { n.y = V[no[i]]; });
  for (const r of ruas) {
    const L = r.acc[r.n - 1] || 1, [Ra, Rb] = r.R, ya = r.nos[0] >= 0 ? nos[r.nos[0]].y : null, yb = r.nos[1] >= 0 ? nos[r.nos[1]].y : null;
    r.perfil = r.perfil.map((y, i) => {
      if (r.ponte && ya != null && yb != null) return ya + (yb - ya) * (r.acc[i] / L);
      if (r.v[i] >= 0) return V[r.v[i]]; if (ya == null) return yb; if (yb == null) return ya;
      return r.acc[i] / L <= Ra / (Ra + Rb || 1) && r.acc[i] <= Ra ? ya : yb;
    });
    delete r.v;
  }
}

// corte (circuito de Interlagos): nenhuma superfície a menos de `corte` metros do eixo da prova (as ruas internas do autódromo abriam a faixa verde
// e pareciam continuação da pista) nem onde livre(s, lat) < 0 (arquibancada, boxes, muro); perto do corte, a rua fica na altura do chão
// fimProva (metro da linha final, só em prova que não é circuito): depois dela a prova não corta a malha (a esquina
// da rua em que a prova termina fica inteira; a prova é desenhada só até ali, ver main.js)
// altR (prova na terra): relevo real sem o nivelamento em volta da prova. A rua que corre junto da prova (a rodovia ao
// lado da estrada de terra da Rústica, a 9–27 m dela) segue o relevo, alisado, e não é puxada para o nível da prova:
// antes ela pegava a altura da faixa onde o chão passa do nível da estrada ao relevo (4,8 a 22 m do eixo), subia e
// descia com a distância até a prova e tombava para o lado dela (Rústica 6K, 240 m: 1,1 m de um lado ao outro)
// tira os triângulos e as bordas com o meio dentro da área (os vértices ficam: ninguém os usa)
function semArea(d, fora, lugar) {
  const F = new Map(), f = (i) => { let v = F.get(i); if (v === undefined) F.set(i, v = fora(...lugar(i))); return v; }, t = [];
  for (let k = 0; k < d.t.length; k += 3) if (f(d.t[k]) + f(d.t[k + 1]) + f(d.t[k + 2]) < 2) t.push(d.t[k], d.t[k + 1], d.t[k + 2]);
  d.t = t; if (d.p) d.p = d.p.filter(([a, b]) => !(f(a) && f(b)));
}
export function montarMalhaUnificada({ malha, deDados, altB: altB0, altR = null, perto, dyDe = () => 0, chaveDe = () => 0, BEIRA = 7.4, MEIA = 4.3, A = 0.08, C = 0.2, S = 1.5, fimProva = null, outra = null, ladeira = 0, preso = BEIRA + 2, DIF = 0.15, RAMPA = 0.12, corte = 0, livre = null }) {
  const t0 = performance.now(), E = malha.escala || 1000;

  // ─── ruas: perfil (altura do meio), quanto sobe lá longe e se corre junto da prova, a cada amostra ───
  // chão de base: o da cidade fica no nível da passagem mais perto da prova até 38 m dela. Entre duas passagens lado a
  // lado em alturas diferentes (canteiro da ida e volta) isso é um degrau no meio do canteiro (21K, 10,95 km: 2,3 m entre
  // a volta e a largada), que a grama copiava em zigue-zague na grade dos triângulos. Aqui: rampa de uma calçada à outra
  // (a meio caminho, as duas dão a mesma altura); com a outra passagem longe (30 a 40 m), volta ao de antes
  const NADA = { w: 0, dh: 0 };
  const entre = (x, z) => { // { w: peso da rampa (0 fora do canteiro), dh: quanto ela sobe ou desce ali }
    const pp = perto(x, z); if (pp.i < 0 || pp.d >= 40) return NADA; // (entre as duas, a mais perto está a menos de 40 m)
    const o = outra(x, z); if (!o || o.d >= 40 || (fimProva != null && o.s > fimProva)) return NADA;
    if ((o.x - x) * (pp.x - x) + (o.z - z) * (pp.z - z) >= 0) return NADA;
    if (ladeira && Math.abs(o.ra - pp.ra) > 1) return NADA; // acima de 1 m o chão já faz a rampa (encostasSuaves): com as duas somadas, sobrava um degrau no meio
    const t = Math.min(0.5, Math.max(0, (pp.d - BEIRA) / Math.max(1e-6, pp.d + o.d - 2 * BEIRA)));
    return { w: 1 - liso((o.d - 30) / 10), dh: (o.ra - pp.ra) * t };
  };
  const altB = !outra ? altB0 : (x, z) => { const e = entre(x, z); return altB0(x, z) + e.w * e.dh; };
  const comEntre = outra ? entre : () => NADA;
  const ruas = malha.ruas.map((r) => {
    const P = reamostrar(r.linha).map(([X, Z]) => deDados(X, Z)), n = P.length, acc = [0];
    for (let i = 1; i < n; i++) acc.push(acc[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]));
    return { ...r, P, n, acc, base: (r.tipo || '').replace('_link', '') };
  });
  const yNos = malha.nos.map((no) => {
    const [x, z] = deDados(no.x, no.z); let s0 = altB(x, z), c0 = 1;
    for (const [e, p] of no.ruas) { const r = ruas[e], i = p === 0 ? Math.min(2, r.n - 1) : Math.max(0, r.n - 3); s0 += altB(...r.P[i]); c0++; }
    return { x, z, y: s0 / c0 };
  });
  for (const r of ruas) {
    const { P, n, acc } = r;
    const ds = P.map(([x, z]) => perto(x, z).d);
    // corre junto da prova (seno do ângulo entre a rua e a prova pequeno)
    r.para = ds.map((d, i) => {
      if (d > 24) return 0;
      const j = Math.min(n - 1, i + 2), k = Math.max(0, i - 2), l = Math.hypot(P[j][0] - P[k][0], P[j][1] - P[k][1]) || 1;
      return Math.abs(ds[j] - ds[k]) / l < 0.45 ? 1 : 0;
    });
    // na terra: peso do relevo real (rua junto da prova e longe da beira dela), espalhado e alisado ao longo da rua
    let wR = null;
    if (altR) {
      wR = r.para.map((p, i) => (p && ds[i] > BEIRA + 1 ? 1 : 0));
      for (let k = 0; k < 6; k++) { const o = wR.slice(); for (let i = 0; i < n; i++) wR[i] = Math.max(o[i], (o[Math.max(0, i - 1)] + o[Math.min(n - 1, i + 1)]) / 2); }
      for (let k = 0; k < 6; k++) { const o = wR.slice(); for (let i = 0; i < n; i++) { let s1 = 0, c1 = 0; for (let j = Math.max(0, i - 2); j <= Math.min(n - 1, i + 2); j++) { s1 += o[j]; c1++; } wR[i] = s1 / c1; } }
      // longe da prova (mais de 22 m) o chão já é o relevo: a mistura não muda nada
      for (let i = 0; i < n; i++) if (ds[i] > 22) wR[i] = 1;
    }
    r.wR = wR || new Array(n).fill(0);
    // o relevo (grade de 20–30 m) não vê o aterro: a rodovia fica no máximo num talude de 1:2 acima ou abaixo da beira
    // da estrada de terra (5 m do eixo) até a beira de asfalto mais perto (a ~6 m do meio da rodovia, nunca antes de 7,4 m)
    const relevo = (x, z, i) => {
      const pp = perto(x, z), lvl = pp.i >= 0 ? altB(pp.x, pp.z) : altB(x, z), lim = 0.5 * Math.max(0, Math.max(BEIRA, ds[i] - 6) - 5);
      return Math.max(lvl - lim, Math.min(lvl + lim, altR(x, z)));
    };
    const cru = P.map(([x, z], i) => (wR && wR[i] > 0 ? altB(x, z) + (relevo(x, z, i) - altB(x, z)) * wR[i] : altB(x, z)));
    const ya = r.nos[0] >= 0 ? yNos[r.nos[0]].y : null, yb = r.nos[1] >= 0 ? yNos[r.nos[1]].y : null;
    const Ra = r.nos[0] >= 0 ? malha.nos[r.nos[0]].R || 0 : 0, Rb = r.nos[1] >= 0 ? malha.nos[r.nos[1]].R || 0 : 0;
    let v;
    if (r.ponte) { const a0 = ya ?? cru[0], b0 = yb ?? cru[n - 1]; v = acc.map((t) => a0 + (b0 - a0) * (t / (acc[n - 1] || 1))); } else {
      v = cru.slice();
      for (let k = 0; k < (altR ? 8 : 3); k++) { const o = v.slice(); for (let i = 0; i < n; i++) { let s1 = 0, c1 = 0; for (let j = Math.max(0, i - 2); j <= Math.min(n - 1, i + 2); j++) { s1 += o[j]; c1++; } v[i] = s1 / c1; } }
      for (let i = 0; i < n; i++) {
        // presa na altura do cruzamento até a beira da área dele (R), e volta ao perfil em 15 m: sem degrau na emenda
        if (ya != null) v[i] = ya + (v[i] - ya) * liso((acc[i] - Ra) / 15);
        if (yb != null) v[i] = yb + (v[i] - yb) * liso((acc[n - 1] - acc[i] - Rb) / 15);
        if (ds[i] < 16) v[i] = cru[i] + (v[i] - cru[i]) * Math.max(liso((ds[i] - 10) / 6), r.wR[i]); // perto da prova: o nível dela
      }
    }
    // quanto subir lá longe (malha grossa do chão): o maior valor em ~±10 m, alisado (igual às ruas de antes)
    const bruto = P.map(([x, z], i) => dyDe(x, z, v[i])), sobe = bruto.map((_, i) => Math.max(...bruto.slice(Math.max(0, i - 3), i + 4)));
    for (let k = 0; k < 2; k++) { const o = sobe.slice(); for (let i = 0; i < n; i++) { const f = o.slice(Math.max(0, i - 2), i + 3); sobe[i] = f.reduce((t, x) => t + x, 0) / f.length; } }
    r.perfil = v; r.sobe = sobe; r.ds = ds; r.R = [Ra, Rb];
  }
  if (ladeira) amaciar(ruas, yNos, ladeira, preso, (x, z) => perto(x, z).d);
  const naRua = (r, s, campo) => { // valor do campo da rua na distância s (interpolado entre as amostras)
    const { acc, n } = r, L = r[campo];
    if (s <= 0) return L[0]; if (s >= acc[n - 1]) return L[n - 1];
    let a = 0, b = n - 1; while (b - a > 1) { const m = (a + b) >> 1; if (acc[m] <= s) a = m; else b = m; }
    const f = (s - acc[a]) / ((acc[b] - acc[a]) || 1); return L[a] + (L[b] - L[a]) * f;
  };
  const sobeNo = malha.nos.map((no) => Math.max(0, ...no.ruas.map(([e, p]) => ruas[e].sobe[p === 0 ? 0 : ruas[e].n - 1])));

  // ─── vértices de cada superfície: posição no jogo, altura, sobe, e quanto passa do limite da prova (f ≥ 0 fica) ───
  const camadas = [];
  let nVert = 0, nTri = 0;
  for (const [cam, superf] of Object.entries(malha.camadas || {})) for (const [cl, bruta] of Object.entries(superf)) {
    const d = decodificar(bruta), nv = d.r.length;
    if (malha.fora) semArea(d, malha.fora, (i) => deDados(d.v[2 * i] / E, d.v[2 * i + 1] / E)); // área com cenário próprio (src/parqueNaProva.js)
    const X = new Float32Array(nv), Z = new Float32Array(nv), Y = new Float32Array(nv), H = new Float32Array(nv), DY = new Float32Array(nv), F = new Float32Array(nv);
    const B = new Uint8Array(nv), DD = new Float32Array(nv), G = new Float32Array(nv).fill(-1e9), O = new Float32Array(nv).fill(1e3), PS = new Float32Array(nv).fill(NaN), AX = new Float32Array(nv), AZ = new Float32Array(nv);
    for (let i = 0; i < nv; i++) {
      const [x, z] = deDados(d.v[2 * i] / E, d.v[2 * i + 1] / E), ref = d.r[i], pp = perto(x, z), dd = pp.d;
      let h, dy, f;
      if (ref >= 0) {
        const r = ruas[ref], s = d.s[i] / 10;
        h = naRua(r, s, 'perfil'); dy = naRua(r, s, 'sobe');
        // asfalto: a rua que cruza a prova vem até a beira do asfalto dela (a boca); a que corre junto da prova (a própria
        // rua do percurso no mapa, a outra pista da avenida) para na calçada da prova. Calçada e canteiro também param na
        // calçada da prova. Tudo ponto a ponto: cortar a rua inteira na altura da amostra deixava vão entre ela e a prova
        f = dd - (cl === 'asfalto' && naRua(r, s, 'para') < 0.5 ? MEIA : BEIRA);
        // a boca encosta no nível da prova; no canteiro entre duas passagens, a rampa de uma à outra (o perfil da rua ali
        // é o da outra passagem, e a mistura em 4 m fazia rampa de 57%)
        if (!r.ponte) { const e = comEntre(x, z), b = altB0(x, z) + e.w * e.dh, w = naRua(r, s, 'wR'); h = b + (h - b) * Math.max(liso((dd - (BEIRA + 2)) / 4) * (1 - e.w), w); }
      } else {
        const no = yNos[-1 - ref]; h = no.y; dy = sobeNo[-1 - ref];
        f = dd - (cl === 'asfalto' ? MEIA : BEIRA);
        if (cam !== 'ponte') { const e = comEntre(x, z), b = altB0(x, z) + e.w * e.dh; h = b + (h - b) * liso((dd - (BEIRA + 2)) / 4) * (1 - e.w); }
      }
      if (corte) {
        f = Math.min(dd - corte, pp.i >= 0 && livre ? livre(pp.s, pp.lat) : 1e3); const b = altB0(x, z), l = liso((dd - corte - 2) / 10); h = b + 0.06 * (1 - l) + (h - b) * l; // (o chão usa a mesma mistura: pesoDoAjuste)
      }
      // asfalto cortado na beira do asfalto da prova (MEIA): só fica debaixo da calçada da prova onde ela abre (definirBocas)
      B[i] = !corte && cl === 'asfalto' && f === dd - MEIA ? 1 : 0; DD[i] = dd; if (pp.i >= 0) { PS[i] = pp.s; AX[i] = pp.x; AZ[i] = pp.z; }
      // depois da linha final: G = quanto passou dela (a malha fica, ver fimProva)
      if (fimProva != null && pp.i >= 0 && pp.s > fimProva - 40) { G[i] = pp.s - fimProva; f = Math.max(f, G[i]); }
      // entre duas passagens da prova (ida e volta lado a lado, curva em U) com alturas que não cabem numa rampa de
      // até 12% de uma calçada à outra: a malha não liga as duas (fica o desenho da prova e o chão, como sem a malha).
      // Seguir a altura da mais perto fazia degrau no canteiro (10K, 2,5 km) ou rampa de 28% com guias (10K, 2,86 km)
      // (só asfalto e calçada: o canteiro de grama pode ser barranco; cortado, ficava em retalhos com o chão, 21K 0,7 km)
      if (outra && dd < 25 && cl !== 'grama') {
        const o = outra(x, z), dh = o ? Math.abs(o.ra - pp.ra) : 0;
        if (o && o.d < 40 && dh > DIF && (fimProva == null || o.s <= fimProva) && (o.x - x) * (pp.x - x) + (o.z - z) * (pp.z - z) < 0 &&
          dh > RAMPA * Math.max(0, dd + o.d - 2 * BEIRA)) { O[i] = RAMPA * Math.max(0, dd + o.d - 2 * BEIRA) - dh; f = Math.min(f, O[i]); }
      }
      X[i] = x; Z[i] = z; H[i] = h; DY[i] = dy; F[i] = f;
      Y[i] = h + (cl === 'asfalto' ? 0.02 + (A - 0.02) * liso((dd - (BEIRA + 1)) / 1.5) : C);
    }
    nVert += nv; nTri += d.t.length / 3;
    camadas.push({ cam, cl, ponte: cam === 'ponte' ? 1 : 0, X, Z, Y, H, DY, F, B, DD, G, O, PS, AX, AZ, t: d.t, p: d.p });
  }
  // cada triângulo e cada borda no pedaço de 250 m do seu meio
  const porPedaco = new Map(), lista = (k) => { let l = porPedaco.get(k); if (!l) porPedaco.set(k, (l = { tris: [], bordas: [] })); return l; };
  camadas.forEach((c, ic) => {
    for (let k = 0; k < c.t.length; k += 3) { const a = c.t[k], b = c.t[k + 1], q = c.t[k + 2]; lista(chaveDe((c.X[a] + c.X[b] + c.X[q]) / 3, (c.Z[a] + c.Z[b] + c.Z[q]) / 3)).tris.push(ic, k); }
    c.p.forEach(([a, b], k) => lista(chaveDe((c.X[a] + c.X[b]) / 2, (c.Z[a] + c.Z[b]) / 2)).bordas.push(ic, k));
  });
  // escreve o pedaço k: os triângulos cortados na linha f = 0 e as bordas (guia: da altura dela até a do asfalto;
  // saia: 1,5 m para baixo). tri(cl, a, b, c) e parede(cl, p, q, yp, yq), com cada vértice [x, y, z, sobe, f, h, ponte]
  const yAsf = (h, dd) => h + 0.02 + (A - 0.02) * liso((dd - (BEIRA + 1)) / 1.5);
  const mix = (p, q) => { const t = p[4] / (p[4] - q[4]); return p.map((v, k) => v + (q[k] - v) * t); };
  // polígono P (vértices [..., f1, f2, g]) recortado onde sinal × P[k] ≥ 0 (estrito para sinal −1: sem sobrepor)
  const recorta = (P, k, sinal) => {
    const out = [], dentro = (v) => (sinal > 0 ? v[k] >= 0 : v[k] < 0);
    for (let i = 0; i < P.length; i++) {
      const a = P[i], b = P[(i + 1) % P.length], da = dentro(a), db = dentro(b);
      if (da) out.push(a);
      if (da !== db) { const t = a[k] / (a[k] - b[k]); out.push(a.map((v, m) => v + (b[m] - v) * t)); }
    }
    return out;
  };
  // vértice para o recorte: [x, y, z, sobe, f, h, ponte, f1, f2, aberta, O] (f1 e f2: limites do asfalto da boca) e, à
  // parte, a distância à prova (dd) e o metro da passagem mais perto (s)
  const reg = (c, i) => {
    const v = [c.X[i], c.Y[i], c.Z[i], c.DY[i], c.F[i], c.H[i], c.ponte, c.B[i] ? Math.max(c.DD[i] - BEIRA, c.G[i]) : c.F[i], c.B[i] ? c.DD[i] - MEIA : c.F[i], c.AB ? c.AB[i] : 1e3, c.O[i]];
    v.dd = c.DD[i]; v.s = c.PS[i]; v.ax = c.AX[i]; v.az = c.AZ[i]; return v;
  };
  // meio de uma aresta: tudo pela média, menos a distância à prova, medida de novo (os limites f, f1 e f2 andam junto)
  const meio = (p, q) => {
    const v = p.map((a, k) => (a + q[k]) / 2), pp = perto(v[0], v[2]), e = pp.d - (p.dd + q.dd) / 2;
    v[4] += e; v[7] += e; v[8] += e; v.dd = pp.d; v.s = pp.i >= 0 ? pp.s : NaN; v.ax = pp.x; v.az = pp.z; return v;
  };
  // triângulo com vértices em passagens diferentes da prova (ida e volta, canteiro entre elas): a distância à prova é
  // a da mais perto e tem uma quina no meio do canteiro, que a interpolação linear não vê (o canteiro sumia ou ficava
  // serrilhado, 10K, 0,49 km). Ele é dividido em quatro até as arestas terem ~1 m ou caírem numa passagem só.
  // Passagens diferentes: longe no percurso (> 40 m) e perto no mapa, lado a lado (os pontos do eixo mais perto a mais
  // de 6 m, para a volta que passa em cima da outra não contar, e bem menos que a distância no percurso)
  const outraEm = (V) => {
    if (!(Math.min(...V.map((v) => v.dd)) < 30)) return false;
    for (let a = 0; a < V.length; a++) for (let b = a + 1; b < V.length; b++) {
      const ds = Math.abs(V[a].s - V[b].s), dx = Math.hypot(V[a].ax - V[b].ax, V[a].az - V[b].az);
      if (ds > 40 && dx > 6 && dx < ds - 20) return true;
    }
    return false;
  };
  const dividir = (V, fazer, n = 0) => {
    const [a, b, q] = V, maior = Math.max(Math.hypot(a[0] - b[0], a[2] - b[2]), Math.hypot(b[0] - q[0], b[2] - q[2]), Math.hypot(q[0] - a[0], q[2] - a[2]));
    if (n >= 7 || maior < 1.2 || !outraEm(V)) { fazer(V); return; }
    const ab = meio(a, b), bq = meio(b, q), qa = meio(q, a);
    dividir([a, ab, qa], fazer, n + 1); dividir([ab, b, bq], fazer, n + 1); dividir([qa, bq, q], fazer, n + 1); dividir([ab, bq, qa], fazer, n + 1);
  };
  const escrever = (k, tri, parede) => {
    const l = porPedaco.get(k); if (!l) return 0;
    let n = 0;
    for (let j = 0; j < l.tris.length; j += 2) {
      const c = camadas[l.tris[j]], kk = l.tris[j + 1], ids = [c.t[kk], c.t[kk + 1], c.t[kk + 2]];
      // asfalto que vem até a beira do asfalto da prova, perto da calçada dela: recorte exato em vez da linha f = 0
      // (o f de definirBocas junta três limites num só e, num triângulo de 4 m, errava a beira da boca em até 2 m)
      const boca = c.AB && ids.some((i) => c.B[i] && c.DD[i] < BEIRA + 6);
      dividir(ids.map((i) => reg(c, i)), (V) => {
        if (boca) {
          const fan = (P) => { P = recorta(P, 10, 1); for (let q = 1; q + 1 < P.length; q++) { tri(c.cl, P[0], P[q], P[q + 1]); n++; } };
          fan(recorta(V, 7, 1)); // depois da beira da calçada da prova (ou da linha final)
          fan(recorta(recorta(recorta(V, 8, 1), 9, 1), 7, -1)); // debaixo da calçada da prova, só onde ela abre
          // (e, nos dois, fora da calçada de outra passagem em outra altura: O)
          return;
        }
        const dentro = V.map((p) => p[4] >= 0), nd = dentro.filter(Boolean).length;
        if (nd === 3) { tri(c.cl, ...V); n++; } else if (nd) {
          const i0 = nd === 1 ? dentro.indexOf(true) : dentro.indexOf(false), a = V[i0], b = V[(i0 + 1) % 3], q = V[(i0 + 2) % 3];
          const ab = mix(a, b), aq = mix(a, q);
          if (nd === 1) { tri(c.cl, a, ab, aq); n++; } else { tri(c.cl, ab, b, q); tri(c.cl, ab, q, aq); n += 2; }
        }
      });
    }
    for (let j = 0; j < l.bordas.length; j += 2) {
      const c = camadas[l.bordas[j]], [a, b, guia] = c.p[l.bordas[j + 1]];
      // aresta de uma passagem à outra: em pedaços de ~1 m, como os triângulos
      const pts = [reg(c, a), reg(c, b)];
      for (let u = 0; u + 1 < pts.length;) {
        const p = pts[u], q = pts[u + 1];
        if (pts.length < 200 && Math.hypot(p[0] - q[0], p[2] - q[2]) >= 1.2 && outraEm([p, q])) pts.splice(u + 1, 0, meio(p, q)); else u++;
      }
      for (let u = 0; u + 1 < pts.length; u++) {
        let p = pts[u], q = pts[u + 1];
        if (p[4] < 0 && q[4] < 0) continue;
        if (p[4] < 0) p = mix(q, p); else if (q[4] < 0) q = mix(p, q);
        const baixo = (v) => (guia ? yAsf(v[5], perto(v[0], v[2]).d) : v[5] - S);
        parede(c.cl === 'asfalto' || (c.cl === 'grama' && !guia) ? 'grama' : 'calcada', p, q, baixo(p), baixo(q));
      }
    }
    porPedaco.delete(k);
    return n;
  };
  // ─── ligação com a rede antiga (no plano do jogo) ───
  // ruas cobertas: células de 2 m ao longo do eixo de cada rua da malha; a rua antiga com 2/3 dos pontos nelas sai
  const CEL = 2, cel = (x, z) => Math.floor(x / CEL) * 1e6 + Math.floor(z / CEL), eixo = new Set();
  for (const r of ruas) for (let i = 1; i < r.n; i++) {
    const [ax, az] = r.P[i - 1], [bx, bz] = r.P[i], m = Math.max(1, Math.ceil(Math.hypot(bx - ax, bz - az)));
    for (let j = 0; j <= m; j++) eixo.add(cel(ax + (bx - ax) * j / m, az + (bz - az) * j / m));
  }
  const coberta = (linha) => {
    let tot = 0, ok = 0;
    for (let i = 1; i < linha.length; i++) {
      const [ax, az] = linha[i - 1], [bx, bz] = linha[i], m = Math.max(1, Math.ceil(Math.hypot(bx - ax, bz - az) / 1.5));
      for (let j = i === 1 ? 0 : 1; j <= m; j++) { tot++; if (eixo.has(cel(ax + (bx - ax) * j / m, az + (bz - az) * j / m))) ok++; }
    }
    return tot > 0 && ok >= tot * 2 / 3;
  };
  const nosJogo = new Map(); yNos.forEach((n, i) => { const k = cel(n.x, n.z); for (let u = -1; u <= 1; u++) for (let w = -1; w <= 1; w++) { const kk = k + u * 1e6 + w; if (!nosJogo.has(kk)) nosJogo.set(kk, []); nosJogo.get(kk).push(i); } });
  const noDaMalha = (x, z) => { // cruzamento da malha neste ponto (até 0,6 m): índice, altura e onde cortar a rua de fora
    for (const i of nosJogo.get(cel(x, z)) || []) if (Math.hypot(yNos[i].x - x, yNos[i].z - z) < 0.6) return { i, y: yNos[i].y, corte: malha.nos[i].corte || 0 };
    return null;
  };
  // pontos do chão debaixo da malha (para o chão acompanhar), sem a ponte: x, z e a altura do chão da rua ali. Os
  // vértices e, dentro de cada triângulo, uma grade de ~2 m (longe da prova os triângulos têm até 8 m)
  // chão debaixo da malha (sem a ponte), em duas partes para não pesar no celular:
  // celulas(CELA): cada ponto da grade do chão que cai dentro de um triângulo, com a altura do chão da rua ali;
  // borda(): a beira de fora da malha (as arestas que têm parede), a cada ~2 m, de onde o chão volta ao de verdade
  const celulas = function* (CELA) {
    for (const c of camadas) {
      if (c.ponte) continue;
      const { X, Z, H, t } = c;
      for (let k = 0; k < t.length; k += 3) {
        const a = t[k], b = t[k + 1], q = t[k + 2];
        const x0 = Math.min(X[a], X[b], X[q]), x1 = Math.max(X[a], X[b], X[q]), z0 = Math.min(Z[a], Z[b], Z[q]), z1 = Math.max(Z[a], Z[b], Z[q]);
        const den = (Z[b] - Z[q]) * (X[a] - X[q]) + (X[q] - X[b]) * (Z[a] - Z[q]); if (Math.abs(den) < 1e-9) continue;
        for (let i = Math.ceil(x0 / CELA); i * CELA <= x1; i++) for (let j = Math.ceil(z0 / CELA); j * CELA <= z1; j++) {
          const px = i * CELA, pz = j * CELA;
          const la = ((Z[b] - Z[q]) * (px - X[q]) + (X[q] - X[b]) * (pz - Z[q])) / den, lb = ((Z[q] - Z[a]) * (px - X[q]) + (X[a] - X[q]) * (pz - Z[q])) / den, lq = 1 - la - lb;
          if (la < -1e-6 || lb < -1e-6 || lq < -1e-6) continue;
          yield [px, pz, H[a] * la + H[b] * lb + H[q] * lq];
        }
      }
    }
  };
  const borda = function* () {
    for (const c of camadas) {
      if (c.ponte) continue;
      for (const [a, b] of c.p) {
        const m = Math.max(1, Math.ceil(Math.hypot(c.X[a] - c.X[b], c.Z[a] - c.Z[b]) / 2));
        for (let u = 0; u < m; u++) { const f = u / m; yield [c.X[a] + (c.X[b] - c.X[a]) * f, c.Z[a] + (c.Z[b] - c.Z[a]) * f, c.H[a] + (c.H[b] - c.H[a]) * f]; }
      }
    }
  };
  // ponto no leito de uma rua da malha (asfalto do chão, fora do corte da prova)? Para o cenário do jogo não pôr poste ou
  // banco no meio da rua. Índice dos triângulos (sem a ponte) em células de 8 m, feito na primeira consulta
  let idxAsf = null;
  const triangulosEm = (x, z) => {
    const CA = 8, ch = (i, j) => i * 100003 + j;
    if (!idxAsf) {
      idxAsf = new Map();
      for (const c of camadas) {
        if (c.ponte) continue;
        const { X, Z, t } = c;
        for (let k = 0; k < t.length; k += 3) {
          const a = t[k], b = t[k + 1], q = t[k + 2];
          for (let i = Math.floor(Math.min(X[a], X[b], X[q]) / CA); i <= Math.floor(Math.max(X[a], X[b], X[q]) / CA); i++)
            for (let j = Math.floor(Math.min(Z[a], Z[b], Z[q]) / CA); j <= Math.floor(Math.max(Z[a], Z[b], Z[q]) / CA); j++) {
              const kk = ch(i, j); let l = idxAsf.get(kk); if (!l) idxAsf.set(kk, (l = [])); l.push(c, k);
            }
        }
      }
    }
    const l = idxAsf.get(ch(Math.floor(x / CA), Math.floor(z / CA))), out = [];
    if (l) for (let n = 0; n < l.length; n += 2) {
      const c = l[n], { X, Z, F, Y, t } = c, k = l[n + 1], a = t[k], b = t[k + 1], q = t[k + 2];
      const den = (Z[b] - Z[q]) * (X[a] - X[q]) + (X[q] - X[b]) * (Z[a] - Z[q]); if (Math.abs(den) < 1e-9) continue;
      const la = ((Z[b] - Z[q]) * (x - X[q]) + (X[q] - X[b]) * (z - Z[q])) / den, lb = ((Z[q] - Z[a]) * (x - X[q]) + (X[a] - X[q]) * (z - Z[q])) / den, lq = 1 - la - lb;
      if (la < 0 || lb < 0 || lq < 0) continue;
      let f = F[a] * la + F[b] * lb + F[q] * lq; // (canteiro entre duas passagens: distância à prova medida no ponto, ver dividir)
      if (outraEm([a, b, q].map((i) => ({ s: c.PS[i], dd: c.DD[i], ax: c.AX[i], az: c.AZ[i] })))) f += perto(x, z).d - (c.DD[a] * la + c.DD[b] * lb + c.DD[q] * lq);
      if (f >= 0) out.push(c.cl, Y[a] * la + Y[b] * lb + Y[q] * lq);
    }
    return out;
  };
  const noAsfalto = (x, z) => { const l = triangulosEm(x, z); for (let n = 0; n < l.length; n += 2) if (l[n] === 'asfalto') return true; return false; };
  // altura do piso da malha em (x, z) (o mais alto, sem a ponte), ou null fora dela: o enfeite do jogo fica em cima dele
  // e não no chão escondido embaixo (atrás da largada da 10K o chão antigo fica 1,3 m abaixo da calçada da malha)
  const alturaPiso = (x, z) => { const l = triangulosEm(x, z); let y = null; for (let n = 1; n < l.length; n += 2) if (y === null || l[n] > y) y = l[n]; return y; };
  // calçada da prova aberta (boca de rua): aberta(x, z) = quantos metros o ponto está dentro do trecho aberto da calçada
  // (negativo: fora dele, com calçada da prova em cima). O asfalto que vinha até a beira do asfalto da prova passa a
  // parar na beira da calçada da prova (BEIRA) onde ela não abre: debaixo dela, 3 a 5 cm abaixo, as duas brigavam na
  // tela. Chamar antes de montar os pedaços (main.js chama ao desenhar a prova)
  const definirBocas = (aberta) => {
    let n = 0;
    for (const c of camadas) {
      if (c.cl !== 'asfalto' || !c.B.some((b) => b)) continue;
      c.AB = new Float32Array(c.F.length).fill(1e3);
      for (let i = 0; i < c.F.length; i++) {
        if (c.DD[i] > BEIRA + 6) continue;
        const g = (c.AB[i] = aberta(c.X[i], c.Z[i])); // (em todos os vértices perto: o recorte interpola entre eles)
        if (!c.B[i]) continue;
        const dd = c.DD[i], f = Math.min(Math.max(dd - BEIRA, Math.min(dd - MEIA, g), c.G[i]), c.O[i]);
        if (f !== c.F[i]) { c.F[i] = f; n++; }
      }
    }
    idxAsf = null;
    return n;
  };
  // ruas em ponte da malha (a camada `ponte` é só o asfalto): linha, altura do piso e largura, para a obra e para o cenário não atravessar
  const pontes = ruas.filter((r) => r.ponte).map((r) => ({ P: r.P, y: r.perfil, w: r.w }));
  // inspetor (scripts/inspecao): pedaços de asfalto e calçada em pé, mais inclinados que `lim` (ruas de alturas diferentes ligadas pelo mesmo cruzamento)
  const tortas = (lim = 0.5, area = 1) => {
    const out = [];
    for (const { cl, ponte, X, Z, Y, F, DD, PS, t } of camadas) if (cl !== 'grama' && !ponte) for (let k = 0; k < t.length; k += 3) {
      const [a, b, q] = [t[k], t[k + 1], t[k + 2]]; if (F[a] < 0 && F[b] < 0 && F[q] < 0) continue;
      const ux = X[b] - X[a], uy = Y[b] - Y[a], uz = Z[b] - Z[a], vx = X[q] - X[a], vy = Y[q] - Y[a], vz = Z[q] - Z[a], nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
      if (Math.hypot(nx, nz) > lim * Math.abs(ny) && Math.hypot(nx, ny, nz) / 2 > area) out.push({ cl, x: (X[a] + X[b] + X[q]) / 3, z: (Z[a] + Z[b] + Z[q]) / 3, incl: Math.hypot(nx, nz) / Math.max(0.01, Math.abs(ny)), area: Math.hypot(nx, ny, nz) / 2, pts: [a, b, q].map((i) => [X[i], Z[i], Y[i], DD[i], PS[i]]) });
    }
    return out;
  };
  return { escrever, coberta, noDaMalha, noAsfalto, alturaPiso, definirBocas, pontes, tortas, nos: yNos, chao: { celulas, borda }, pedacos: () => [...porPedaco.keys()],
    info: { vertices: nVert, triangulos: nTri, ruas: ruas.length, cruzamentos: yNos.length, ms: Math.round(performance.now() - t0) } };
}
