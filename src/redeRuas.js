// Rede de ruas da reconstrução urbana (só geometria, sem altura): junta os trechos do mapa que se continuam numa rua
// só, corta as ruas onde se cruzam e monta cada cruzamento como uma peça (asfalto e esquinas arredondadas).
// Antes cada trecho do OSM virava uma tira com calçada própria e, nos cruzamentos, as tiras se sobrepunham (calçada
// de uma em cima do asfalto da outra, cunhas e bicos): de cima parecia um monte de remendo.
//
// vias: [{ w, pts: [[x, z], ...], tipo, ponte, mao (mão única, pontos no sentido do trânsito), fx (faixas, 0 = não sei) }] no plano do jogo. Dois trechos se ligam quando têm um ponto igual
// (o mesmo nó do OSM vira o mesmo ponto).
// Devolve { arestas, nos }:
//   aresta = { w, tipo, ponte, amostras: [[x, z], ...] (a cada ~passo m, já sem o pedaço dentro do cruzamento),
//              nos: [índice do nó em cada ponta ou -1], fim: [ponta é fim de rua (sem saída)?] }
//   nó (só onde chegam 2 ou mais ruas) = { x, z, contorno: [[x, z], ...] (asfalto do cruzamento, anti-horário),
//              esquinas: [[[x, z], ...], ...] (beira da guia entre duas ruas vizinhas, de uma rua para a outra) }

const chaveDe = ([x, z]) => `${x.toFixed(2)},${z.toFixed(2)}`;
const comp = (l) => { let c = 0; for (let i = 1; i < l.length; i++) c += Math.hypot(l[i][0] - l[i - 1][0], l[i][1] - l[i - 1][1]); return c; };

// pedaço da linha entre as distâncias a e b (ao longo dela), com pontos a cada ~passo (pontas exatas)
export function recortar(linha, a, b, passo = 3) {
  const out = []; if (b - a < 1e-6) return out;
  const n = Math.max(1, Math.ceil((b - a) / passo)), alvos = Array.from({ length: n + 1 }, (_, k) => a + ((b - a) * k) / n);
  let acc = 0, i = 1, k = 0;
  while (k < alvos.length && i < linha.length) {
    const [x0, z0] = linha[i - 1], [x1, z1] = linha[i], l = Math.hypot(x1 - x0, z1 - z0);
    if (alvos[k] <= acc + l + 1e-9 || i === linha.length - 1) {
      const f = l > 0 ? Math.min(1, Math.max(0, (alvos[k] - acc) / l)) : 0;
      out.push([x0 + (x1 - x0) * f, z0 + (z1 - z0) * f]); k++;
    } else { acc += l; i++; }
  }
  return out;
}

// direção da rua saindo da ponta (média dos primeiros ~6 m)
function rumo(linha, daPonta) {
  const l = daPonta ? linha : [...linha].reverse(), [x0, z0] = l[0];
  let acc = 0, p = l[1];
  for (let i = 1; i < l.length; i++) { acc += Math.hypot(l[i][0] - l[i - 1][0], l[i][1] - l[i - 1][1]); p = l[i]; if (acc >= 6) break; }
  const dx = p[0] - x0, dz = p[1] - z0, m = Math.hypot(dx, dz) || 1;
  return [dx / m, dz / m];
}

// ponto de uma curva de Bézier quadrática
const bez = (a, c, b, t) => [(1 - t) ** 2 * a[0] + 2 * (1 - t) * t * c[0] + t * t * b[0], (1 - t) ** 2 * a[1] + 2 * (1 - t) * t * c[1] + t * t * b[1]];

export function montarRede(vias, { passo = 3, raio = 2.5, pular = null } = {}) {
  // 1) quantas vezes cada ponto aparece (ponta de trecho conta 1, ponto do meio conta 2: passa por ele)
  const inc = new Map();
  for (const v of vias) v.pts.forEach((p, i) => { const k = chaveDe(p); inc.set(k, (inc.get(k) || 0) + (i === 0 || i === v.pts.length - 1 ? 1 : 2)); });
  // 2) corta cada trecho nos pontos do meio onde chega outra rua
  const segs = [];
  for (const v of vias) {
    let cur = [v.pts[0]];
    for (let i = 1; i < v.pts.length; i++) {
      cur.push(v.pts[i]);
      if (i < v.pts.length - 1 && inc.get(chaveDe(v.pts[i])) >= 3) { segs.push({ ...v, pts: cur }); cur = [v.pts[i]]; }
    }
    if (cur.length > 1) segs.push({ ...v, pts: cur });
  }
  // 3) junta os trechos que se continuam (ponto com 2 pontas, mesma largura, tipo e ponte)
  const pontas = new Map(); // chave → [{ s, p: 0 | 1 }]
  segs.forEach((s, i) => { for (const p of [0, 1]) { const k = chaveDe(p ? s.pts.at(-1) : s.pts[0]); if (!pontas.has(k)) pontas.set(k, []); pontas.get(k).push({ s: i, p }); } });
  const igual = (a, b) => a.w === b.w && a.tipo === b.tipo && !!a.ponte === !!b.ponte && !!a.mao === !!b.mao && (a.fx || 0) === (b.fx || 0);
  const emenda = (k, s) => { const l = pontas.get(k); if (inc.get(k) !== 2 || l.length !== 2 || l[0].s === l[1].s) return null; const o = l[0].s === s ? l[1] : l[0]; return igual(segs[s], segs[o.s]) ? o : null; };
  const usado = new Uint8Array(segs.length), linhas = [];
  for (let i = 0; i < segs.length; i++) {
    if (usado[i]) continue; usado[i] = 1;
    let pts = [...segs[i].pts];
    for (const lado of [1, 0]) { // estende pelo fim, depois pelo começo
      let s = i;
      for (;;) {
        const k = chaveDe(lado ? pts.at(-1) : pts[0]), o = emenda(k, s);
        if (!o || usado[o.s]) break;
        if (segs[o.s].mao && (o.p === 1) === !!lado) break; // mão única: só emenda no mesmo sentido
        usado[o.s] = 1; s = o.s;
        let q = segs[o.s].pts; if ((o.p === 1) === !!lado) q = [...q].reverse(); // q começa no ponto k (fim) ou termina nele (começo)
        pts = lado ? pts.concat(q.slice(1)) : q.slice(0, -1).concat(pts);
      }
    }
    linhas.push({ ...segs[i], pts });
  }
  // 4) nós: pontas com 2 ou mais ruas
  const nosM = new Map(), nos = [];
  const arestas = linhas.map((l, e) => ({ w: l.w, tipo: l.tipo, ponte: !!l.ponte, mao: !!l.mao, fx: l.fx || 0, linha: l.pts, comp: comp(l.pts), nos: [-1, -1], fim: [false, false], corte: [0, 0] }));
  arestas.forEach((a, e) => {
    for (const p of [0, 1]) {
      const pt = p ? a.linha.at(-1) : a.linha[0], k = chaveDe(pt);
      if ((inc.get(k) || 0) <= 1) { a.fim[p] = true; continue; }
      if (!nosM.has(k)) { nosM.set(k, nos.length); nos.push({ x: pt[0], z: pt[1], ruas: [], contorno: [], esquinas: [] }); }
      const n = nosM.get(k); a.nos[p] = n; nos[n].ruas.push({ e, p, d: rumo(a.linha, p === 0), h: a.w / 2 });
    }
  });
  // anel fechado sem cruzamento: as duas pontas são o mesmo nó com uma rua só; fica como rua sem nó
  for (const n of nos) if (n.ruas.length === 2 && n.ruas[0].e === n.ruas[1].e && arestas[n.ruas[0].e].linha.length > 2) {
    const a = arestas[n.ruas[0].e]; a.nos = [-1, -1]; n.ruas = [];
  }
  // 5) cada cruzamento: ordena as ruas pelo ângulo, acha onde as guias de duas vizinhas se encontram e recua cada rua
  // até lá (mais o raio da esquina); o asfalto do cruzamento é o contorno das pontas recuadas e das esquinas
  for (const n of nos) {
    const R = n.ruas; if (R.length < 2) continue;
    for (const r of R) r.ang = Math.atan2(r.d[1], r.d[0]);
    R.sort((a, b) => a.ang - b.ang);
    const P = [n.x, n.z], cantos = [];
    for (let k = 0; k < R.length; k++) {
      const a = R[k], b = R[(k + 1) % R.length];
      let gap = b.ang - a.ang; if (gap <= 0) gap += 2 * Math.PI;
      const na = [-a.d[1], a.d[0]], nb = [-b.d[1], b.d[0]];
      // guia esquerda de a: P + t·da + ha·na; guia direita de b: P + u·db − hb·nb
      const rx = -b.h * nb[0] - a.h * na[0], rz = -b.h * nb[1] - a.h * na[1];
      const det = -a.d[0] * b.d[1] + b.d[0] * a.d[1];
      let t = -1, u = -1;
      if (gap < Math.PI - 0.12 && Math.abs(det) > 1e-3) { t = (rx * -b.d[1] + b.d[0] * rz) / det; u = (a.d[0] * rz - a.d[1] * rx) / det; }
      cantos.push(t > 0 && u > 0 ? { t, u, I: [P[0] + t * a.d[0] + a.h * na[0], P[1] + t * a.d[1] + a.h * na[1]] } : null);
    }
    for (let k = 0; k < R.length; k++) {
      const antes = cantos[(k - 1 + R.length) % R.length], depois = cantos[k], a = arestas[R[k].e];
      let tau = Math.max(0.5, (depois ? depois.t + raio : 0), (antes ? antes.u + raio : 0));
      tau = Math.min(tau, 30, a.comp * 0.45);
      R[k].tau = tau; a.corte[R[k].p] = tau;
    }
    const L = (r) => [P[0] + r.tau * r.d[0] - r.h * r.d[1], P[1] + r.tau * r.d[1] + r.h * r.d[0]];
    const Rt = (r) => [P[0] + r.tau * r.d[0] + r.h * r.d[1], P[1] + r.tau * r.d[1] - r.h * r.d[0]];
    for (let k = 0; k < R.length; k++) {
      const a = R[k], b = R[(k + 1) % R.length], ini = L(a), fim = Rt(b), c = cantos[k];
      n.contorno.push(Rt(a), ini);
      const curva = [ini];
      for (let j = 1; j < 6; j++) curva.push(c ? bez(ini, c.I, fim, j / 6) : [ini[0] + (fim[0] - ini[0]) * j / 6, ini[1] + (fim[1] - ini[1]) * j / 6]);
      curva.push(fim);
      for (let j = 1; j < curva.length - 1; j++) n.contorno.push(curva[j]);
      n.esquinas.push(curva);
    }
    // pular(nó) = true (depois de montado: o contorno já está lá): cruzamento que não se monta, por exemplo em cima
    // da rua da prova ou da calçada dela; as ruas voltam a ir até o meio do nó
    if (pular?.(n)) { for (const r of R) arestas[r.e].corte[r.p] = 0; n.contorno = []; n.esquinas = []; n.pulado = true; }
  }
  // 6) amostras de cada rua, já sem os pedaços dentro dos cruzamentos
  for (const a of arestas) {
    const ini = a.corte[0], fim = a.comp - a.corte[1];
    a.amostras = fim - ini >= 1 ? recortar(a.linha, ini, fim, passo) : [];
  }
  return { arestas, nos };
}
