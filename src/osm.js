// Cenário real a partir do OpenStreetMap (arquivo em public/osm/<slug>.json).
// Funções puras: conversão para metros locais, ponto dentro de polígono e zonas ao longo do percurso.

const AREAS = ['parque', 'grama', 'mata', 'esporte', 'agua', 'bairro'];

export function pontoNoPoligono(x, z, pts) {
  let dentro = false;
  for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
    const [xi, zi] = pts[i], [xj, zj] = pts[j];
    if ((zi > z) !== (zj > z) && x < ((xj - xi) * (z - zi)) / (zj - zi) + xi) dentro = !dentro;
  }
  return dentro;
}

export function areaPoligono(pts) {
  let a = 0;
  for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) a += (pts[j][0] + pts[i][0]) * (pts[j][1] - pts[i][1]);
  return Math.abs(a / 2);
}

// converte os polígonos e linhas do arquivo para metros locais da pista
export function prepararOSM(dados, paraLocal) {
  const conv = (p) => p.map(([la, lo]) => { const q = paraLocal(la, lo); return [q.x, q.z]; });
  const caixa = (pts) => {
    let x0 = Infinity, z0 = Infinity, x1 = -Infinity, z1 = -Infinity;
    for (const [x, z] of pts) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); z0 = Math.min(z0, z); z1 = Math.max(z1, z); }
    return [x0, z0, x1, z1];
  };
  const areas = [];
  for (const tipo of AREAS) {
    for (const a of dados[tipo] || []) {
      if (a.p.length < 3) continue;
      const pts = conv(a.p);
      areas.push({ tipo, nome: a.nome, pts, caixa: caixa(pts), area: areaPoligono(pts) });
    }
  }
  const predios = (dados.predio || []).filter((b) => b.p.length >= 3).map((b) => ({ ...b, pts: conv(b.p), ...(b.f && { furos: b.f.map(conv) }) })); // f: pátios internos
  const linhas = (lista) => (lista || []).map((l) => conv(l.p)).filter((l) => l.length > 1);
  const ruas = (dados.via || []).filter((v) => v.n).map((v) => ({ nome: v.n, pts: conv(v.p) }));
  const pontos = (dados.poi || []).map((p) => { const q = paraLocal(p.la, p.lo); return { nome: p.nome, tipo: p.tipo, x: q.x, z: q.z }; });
  // parques e lagos com nome que não vieram como ponto: usa o centro da área
  for (const a of areas) {
    if (!a.nome || !['parque', 'agua'].includes(a.tipo) || pontos.some((p) => p.nome === a.nome)) continue;
    let x = 0, z = 0;
    for (const [px, pz] of a.pts) { x += px; z += pz; }
    pontos.push({ nome: a.nome, tipo: a.tipo === 'agua' ? 'lago' : 'parque', x: x / a.pts.length, z: z / a.pts.length });
  }
  return {
    areas, predios, ruas, pontos,
    rios: linhas(dados.rio),
    caminhos: linhas(dados.caminho),
    pistas: linhas(dados.pista), // pista principal do parque (asfalto): os pedaços fora do percurso viram caminho igual ao da prova
    locais: (dados.local || []).map((l) => { const q = paraLocal(l.la, l.lo); return { tipo: l.c, x: q.x, z: q.z }; }),
    semaforos: (dados.semaforo || []).map(([la, lo]) => { const q = paraLocal(la, lo); return [q.x, q.z]; }),
    arvores: (dados.arvore || []).map(([la, lo]) => { const q = paraLocal(la, lo); return [q.x, q.z]; }),
    vias: (dados.via || []).map((v) => ({ tipo: v.t, pontos: v.p, nome: v.n })),
    pontes: (dados.ponte || []).map((v) => ({ nome: v.n, pts: conv(v.p) })).filter((v) => v.pts.length > 1)
  };
}

// tipo de área num ponto: a menor área que contém o ponto vence (um lago dentro do parque é lago)
export function areaEm(osm, x, z) {
  let melhor = null;
  for (const a of osm.areas) {
    const [x0, z0, x1, z1] = a.caixa;
    if (x < x0 || x > x1 || z < z0 || z > z1) continue;
    if (pontoNoPoligono(x, z, a.pts) && (!melhor || a.area < melhor.area)) melhor = a;
  }
  return melhor;
}

const VERDE = new Set(['parque', 'grama', 'mata', 'esporte', 'agua']);

// zona de cada lado do percurso a cada `passo` metros: 'parque' (verde/água), 'cidade' ou 'livre'
export function zonasDoPercurso(osm, pista, passo = 10, afastamento = 22) {
  const n = Math.ceil(pista.total / passo) + 1;
  const zonas = { [-1]: new Array(n), [1]: new Array(n), passo };
  const perto = osm.predios.map((b) => {
    let cx = 0, cz = 0;
    for (const [x, z] of b.pts) { cx += x; cz += z; }
    return [cx / b.pts.length, cz / b.pts.length];
  });
  for (let i = 0; i < n; i++) {
    const p = pista.em(i * passo);
    const rx = Math.cos(p.ang), rz = Math.sin(p.ang);
    for (const lado of [-1, 1]) {
      const x = p.x + rx * lado * afastamento, z = p.z + rz * lado * afastamento;
      const a = areaEm(osm, x, z);
      const temPredio = perto.some(([bx, bz]) => (bx - x) ** 2 + (bz - z) ** 2 < 35 * 35);
      zonas[lado][i] = a && VERDE.has(a.tipo) && !temPredio ? 'parque' : (temPredio || a?.tipo === 'bairro') ? 'cidade' : 'livre';
    }
  }
  return zonas;
}

export function zonaEm(zonas, s, lado) {
  if (!zonas) return 'cidade';
  const arr = zonas[lado];
  return arr[Math.max(0, Math.min(arr.length - 1, Math.round(s / zonas.passo)))];
}

// por qual rua o percurso passa em cada trecho: rua com nome paralela e a menos de 14 m
export function ruasDoPercurso(osm, pista, passo = 10) {
  const amostras = [];
  for (let s = 0; s <= pista.total; s += passo) {
    const p = pista.em(s);
    const fx = Math.sin(p.ang), fz = -Math.cos(p.ang);
    let melhor = null;
    for (const r of osm.ruas) {
      for (let i = 0; i < r.pts.length - 1; i++) {
        const [ax, az] = r.pts[i], [bx, bz] = r.pts[i + 1];
        const dx = bx - ax, dz = bz - az, l2 = dx * dx + dz * dz;
        if (!l2) continue;
        const t = Math.max(0, Math.min(1, ((p.x - ax) * dx + (p.z - az) * dz) / l2));
        const dist = Math.hypot(p.x - ax - dx * t, p.z - az - dz * t);
        if (dist > 14) continue;
        const alinhado = Math.abs(dx * fx + dz * fz) / Math.sqrt(l2);
        if (alinhado < 0.85) continue;
        if (!melhor || dist < melhor.dist) melhor = { dist, nome: r.nome };
      }
    }
    amostras.push(melhor?.nome || null);
  }
  // junta em trechos, tolerando falhas curtas, e descarta trechos pequenos
  const trechos = [];
  amostras.forEach((nome, i) => {
    if (!nome) return;
    const s = i * passo, ult = trechos[trechos.length - 1];
    if (ult && ult.nome === nome && s - ult.s1 <= 50) ult.s1 = s;
    else trechos.push({ nome, s0: s, s1: s });
  });
  return trechos.filter((t) => t.s1 - t.s0 >= 60);
}

// abreviações das placas de rua brasileiras
export function abreviarRua(nome) {
  return nome
    .replace(/^Avenida /, 'Av. ').replace(/^Rua /, 'R. ').replace(/^Estrada /, 'Estr. ').replace(/^Alameda /, 'Al. ')
    .replace(/^Praça /, 'Pça. ').replace(/ Engenheiro /, ' Eng. ').replace(/ Doutor /, ' Dr. ').replace(/ Professora? /, (m) => (m.includes('ora') ? ' Profa. ' : ' Prof. '))
    .replace(/ Prefeito /, ' Pref. ').replace(/ Vereador /, ' Ver. ');
}

// placas ao longo do percurso: nome da rua no começo de cada trecho (e a cada 700 m),
// nome das ruas que cruzam e pontos de referência a até 220 m
export function placasDoPercurso(osm, pista, travessas = []) {
  const placas = [];
  const trechos = ruasDoPercurso(osm, pista);
  const ruaEm = (s) => trechos.find((t) => s >= t.s0 - 20 && s <= t.s1 + 20)?.nome;
  for (const t of trechos) {
    for (let s = t.s0 + 20; s < t.s1 - 30 || s === t.s0 + 20; s += 700) placas.push({ s, lado: 1, tipo: 'rua', nome: t.nome });
  }
  // ruas que cruzam: as principais sempre; as pequenas no máximo uma a cada 180 m, senão vira um paliteiro
  const cruzam = travessas.filter((t) => t.nome && t.nome !== ruaEm(t.s)).sort((a, b) => (b.principal ? 1 : 0) - (a.principal ? 1 : 0));
  for (const t of cruzam) {
    if (!t.principal && placas.some((p) => Math.abs(p.s - t.s) < 180)) continue;
    placas.push({ s: t.s - 7 - (t.vao || 0) / 2, lado: t.lados.includes(1) ? 1 : -1, tipo: 'rua', nome: t.nome });
  }
  const PULAR = /parquinho|playground|^play /i;
  const melhores = new Map();
  for (const p of osm.pontos) {
    if (PULAR.test(p.nome)) continue;
    const perto = pista.pertoDe(p.x, p.z, 300);
    if (perto.dist > 220) continue;
    const q = pista.projetar(p.x, p.z, perto.s, 10, 10);
    const atual = melhores.get(p.nome);
    if (!atual || perto.dist < atual.dist) melhores.set(p.nome, { s: Math.max(15, perto.s - 25), sPonto: perto.s, lado: Math.sign(q.d) || 1, tipo: 'ponto', nome: p.nome, categoria: p.tipo, dist: perto.dist });
  }
  placas.push(...melhores.values());
  placas.sort((a, b) => a.s - b.s);
  // nada de placas umas em cima das outras
  const finais = [];
  for (const p of placas) {
    if (p.s < 10 || p.s > pista.total - 10) continue;
    if (finais.some((f) => f.lado === p.lado && Math.abs(f.s - p.s) < 25)) p.s += 25;
    finais.push(p);
  }
  return finais.sort((a, b) => a.s - b.s);
}

// avenidas de pista dupla: onde a rua do percurso tem uma "gêmea" com o mesmo nome, paralela, do outro lado
// de um canteiro. Devolve trechos { s0, s1, lado (-1 esquerda / 1 direita), passo, dist[] } com a distância
// entre o eixo da pista do corredor e o eixo da outra pista, a cada `passo` metros.
export function pistasDuplas(osm, pista, passo = 5) {
  const amostras = [];
  for (let s = 0; s <= pista.total; s += passo) {
    const p = pista.em(s);
    const fx = Math.sin(p.ang), fz = -Math.cos(p.ang);
    const rx = -fz, rz = fx; // direita
    let propria = null;
    const candidatas = [];
    for (const r of osm.ruas) {
      for (let i = 0; i < r.pts.length - 1; i++) {
        const [ax, az] = r.pts[i], [bx, bz] = r.pts[i + 1];
        const dx = bx - ax, dz = bz - az, l2 = dx * dx + dz * dz;
        if (l2 < 1) continue;
        if (Math.abs(dx * fx + dz * fz) / Math.sqrt(l2) < 0.94) continue; // paralela (±20°)
        const t = Math.max(0, Math.min(1, ((p.x - ax) * dx + (p.z - az) * dz) / l2));
        const qx = ax + dx * t, qz = az + dz * t;
        const lat = (qx - p.x) * rx + (qz - p.z) * rz;
        const ao = Math.abs((qx - p.x) * fx + (qz - p.z) * fz);
        if (ao > 6) continue; // o ponto mais perto tem que estar "do lado", não lá na frente
        if (Math.abs(lat) < 7) { if (!propria || Math.abs(lat) < propria.d) propria = { nome: r.nome, d: Math.abs(lat) }; }
        else if (Math.abs(lat) <= 40) candidatas.push({ nome: r.nome, lat });
      }
    }
    const gemea = propria && candidatas.filter((c) => c.nome === propria.nome).sort((a, b) => Math.abs(a.lat) - Math.abs(b.lat))[0];
    amostras.push(gemea ? { lado: Math.sign(gemea.lat), dist: Math.abs(gemea.lat) } : null);
  }
  // junta em trechos (mesmo lado), preenche falhas curtas e descarta trechos pequenos
  const trechos = [];
  amostras.forEach((a, i) => {
    if (!a) return;
    const s = i * passo, ult = trechos[trechos.length - 1];
    if (ult && ult.lado === a.lado && s - ult.s1 <= 40) { ult.s1 = s; ult.pts.push([s, a.dist]); }
    else trechos.push({ s0: s, s1: s, lado: a.lado, pts: [[s, a.dist]] });
  });
  return trechos.filter((t) => t.s1 - t.s0 >= 80).map((t) => {
    // distância a cada passo, interpolando as falhas e suavizando (média móvel de ~40 m)
    const n = Math.round((t.s1 - t.s0) / passo) + 1, bruta = new Array(n).fill(null);
    for (const [s, d] of t.pts) bruta[Math.round((s - t.s0) / passo)] = d;
    let ant = 0;
    for (let i = 0; i < n; i++) {
      if (bruta[i] != null) { ant = i; continue; }
      let prox = i; while (prox < n && bruta[prox] == null) prox++;
      bruta[i] = prox < n ? bruta[ant] + (bruta[prox] - bruta[ant]) * ((i - ant) / (prox - ant)) : bruta[ant];
    }
    const dist = bruta.map((_, i) => {
      let soma = 0, k = 0;
      for (let j = Math.max(0, i - 4); j <= Math.min(n - 1, i + 4); j++) { soma += bruta[j]; k++; }
      return Math.max(11, Math.min(30, soma / k));
    });
    return { s0: t.s0, s1: t.s1, lado: t.lado, passo, dist };
  });
}

// avenida dupla neste ponto do percurso? { lado, dist } ou null
export function duplaEm(duplas, s) {
  for (const t of duplas || []) {
    if (s < t.s0 || s > t.s1) continue;
    const i = Math.min(t.dist.length - 1, Math.max(0, Math.round((s - t.s0) / t.passo)));
    return { lado: t.lado, dist: t.dist[i] };
  }
  return null;
}

// viadutos do percurso: trecho que vai por cima de uma ponte/viaduto do mapa E passa por cima de outro trecho do
// próprio percurso (cruzamento em ângulo, não ida e volta). Esse trecho é desenhado elevado (pista.elevar) em vez de
// cruzar a outra rua no chão. Devolve [{ s0, s1, sob: [s do trecho de baixo, ...] }] (s0..s1 = extensão da ponte).
//
// mesmaPassagem (só no percurso ajustado, modo de teste): ignora como "trecho de baixo" o que corre AO LONGO do próprio
// caminho perto da ponte (±60 m) — é a mesma passagem numa outra volta. No percurso ajustado as voltas caem
// exatamente no mesmo lugar e a esquina da volta 2, logo depois de uma ponte baixa, passava a < 4 m da volta 1 em
// ângulo e virava um viaduto falso (42K de Sorocaba, Rua Ubirajara). Uma rua que cruza por baixo de verdade só
// encosta no caminho num ponto; os pontos 10 m antes e depois dela ficam longe. Sem a opção, nada muda.
// amostras do percurso em cima de uma ponte (a menos de 8 m do eixo dela e andando junto): índice da ponte ou -1
function amostrasNaPonte(pontes, pista) {
  const { x, z, s } = pista, n = s.length;
  const dirEm = (i) => { const a = Math.max(0, i - 1), b = Math.min(n - 1, i + 1); const dx = x[b] - x[a], dz = z[b] - z[a], l = Math.hypot(dx, dz) || 1; return [dx / l, dz / l]; };
  const naPonte = new Int16Array(n).fill(-1);
  for (let i = 0; i < n; i++) {
    const [fx, fz] = dirEm(i);
    for (let k = 0; k < pontes.length && naPonte[i] < 0; k++) {
      const pts = pontes[k].pts;
      for (let j = 0; j < pts.length - 1; j++) {
        const [ax, az] = pts[j], [bx, bz] = pts[j + 1], dx = bx - ax, dz = bz - az, l2 = dx * dx + dz * dz;
        if (l2 < 1) continue;
        const t = Math.max(0, Math.min(1, ((x[i] - ax) * dx + (z[i] - az) * dz) / l2));
        if (Math.hypot(x[i] - ax - dx * t, z[i] - az - dz * t) > 8) continue;
        if (Math.abs(fx * dx + fz * dz) / Math.sqrt(l2) < 0.8) continue;
        naPonte[i] = k; break;
      }
    }
  }
  return naPonte;
}

// elevado sobre rua (Etapa 5, só nas provas com `elevados`): a prova passa numa ponte do mapa e uma rua cruza por
// baixo dela (cruzamentos = metros s das ruas que cruzam a prova, de encontrarTravessas). Cada ponte assim vira um
// trecho elevado como os de viadutosDoPercurso, com `sentir`: a subida entra na inclinação da corrida
export function elevadosSobreRuas(osm, pista, cruzamentos) {
  const pontes = osm?.pontes || [];
  if (!pontes.length || !cruzamentos.length) return [];
  const { s } = pista, n = s.length, passo = n > 1 ? (s[n - 1] - s[0]) / (n - 1) : 5;
  const naPonte = amostrasNaPonte(pontes, pista), trechos = [];
  for (const c of [...cruzamentos].sort((a, b) => a - b)) {
    const i = Math.max(0, Math.min(n - 1, Math.round(c / passo)));
    // (a rua de baixo cruza no meio da ponte: a amostra dela ou a vizinha está em cima da ponte)
    const k = [i, i - 1, i + 1].find((j) => j >= 0 && j < n && naPonte[j] >= 0);
    if (k === undefined) continue;
    let a = k, b = k;
    while (a > 0 && naPonte[a - 1] >= 0) a--;
    while (b < n - 1 && naPonte[b + 1] >= 0) b++;
    const ult = trechos[trechos.length - 1];
    if (ult && s[a] <= ult.s1) { ult.cruz.push(c); continue; }
    trechos.push({ s0: s[a], s1: s[b], cruz: [c], sob: [], sobreRua: true, sentir: true });
  }
  return trechos;
}

export function viadutosDoPercurso(osm, pista, { mesmaPassagem = false } = {}) {
  const pontes = osm?.pontes || [];
  if (!pontes.length) return [];
  const { x, z, s } = pista, n = s.length;
  const pertoDoCaminho = (px, pz, sRef) => {
    for (let k = 0; k < n - 1; k++) {
      if (Math.abs(s[k] - sRef) > 60) continue;
      const dx = x[k + 1] - x[k], dz = z[k + 1] - z[k], l2 = dx * dx + dz * dz || 1;
      const t = Math.max(0, Math.min(1, ((px - x[k]) * dx + (pz - z[k]) * dz) / l2));
      if (Math.hypot(px - x[k] - dx * t, pz - z[k] - dz * t) < 4) return true;
    }
    return false;
  };
  const passo = n > 1 ? (s[n - 1] - s[0]) / (n - 1) : 5, viz = Math.max(1, Math.round(10 / passo));
  const dirEm = (i) => { const a = Math.max(0, i - 1), b = Math.min(n - 1, i + 1); const dx = x[b] - x[a], dz = z[b] - z[a], l = Math.hypot(dx, dz) || 1; return [dx / l, dz / l]; };
  const naPonte = amostrasNaPonte(pontes, pista);
  // cruzamentos: amostra na ponte com outro trecho (|Δs| > 60 m, fora da ponte) passando por baixo em ângulo
  const trechos = [];
  for (let i = 0; i < n; i++) {
    if (naPonte[i] < 0) continue;
    const [fx, fz] = dirEm(i);
    const sob = [];
    for (let j = 0; j < n - 1; j++) {
      if (Math.abs(s[j] - s[i]) < 60 || naPonte[j] >= 0) continue;
      const dx = x[j + 1] - x[j], dz = z[j + 1] - z[j], l2 = dx * dx + dz * dz || 1;
      const t = Math.max(0, Math.min(1, ((x[i] - x[j]) * dx + (z[i] - z[j]) * dz) / l2));
      if (Math.hypot(x[i] - x[j] - dx * t, z[i] - z[j] - dz * t) > 4) continue;
      if (Math.abs(fx * dx + fz * dz) / Math.sqrt(l2) > 0.7) continue; // andando junto: não é viaduto
      if (mesmaPassagem && j - viz >= 0 && j + viz < n && pertoDoCaminho(x[j - viz], z[j - viz], s[i]) && pertoDoCaminho(x[j + viz], z[j + viz], s[i])) continue;
      sob.push(s[j] + (s[j + 1] - s[j]) * t);
    }
    if (!sob.length) continue;
    // a ponte inteira (amostras seguidas em cima de ponte) vira um trecho elevado
    let a = i, b = i;
    while (a > 0 && naPonte[a - 1] >= 0) a--;
    while (b < n - 1 && naPonte[b + 1] >= 0) b++;
    const ult = trechos[trechos.length - 1];
    if (ult && s[a] <= ult.s1) {
      for (const v of sob) if (!ult.sob.some((u) => Math.abs(u - v) < 20)) ult.sob.push(v);
      ult.cruz.push(s[i]);
    } else trechos.push({ s0: s[a], s1: s[b], cruz: [s[i]], sob: sob.filter((v, k) => !sob.slice(0, k).some((u) => Math.abs(u - v) < 20)) });
  }
  return trechos;
}
