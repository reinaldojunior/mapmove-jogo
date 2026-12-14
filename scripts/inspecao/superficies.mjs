// Medidor das superfícies da reconstrução urbana (?urbano=1), vistas de cima numa grade de 25 cm.
// Mede três defeitos de emenda entre as malhas do piso (asfalto, cruzamento, calçada, grama):
//
//   fresta               buraco pequeno (< 40 m²) entre superfícies que deviam se encostar: aparece o chão (grama do
//                        Mundo Real) no meio do asfalto, na boca de uma rua ou entre a rua e a esquina
//   asfalto-sobreposto   duas peças de asfalto uma em cima da outra na mesma altura (diferença < 0,6 m; ponte sobre rua
//                        não conta): pisca no celular (z-fighting) e mostra a emenda
//   calcada-sobre-asfalto  calçada mais alta que o asfalto no mesmo lugar (até 0,6 m): calçada invadindo a rua
//
// É a mesma conta da auditoria (docs/auditoria-ruas/ferramentas/diagrama.py), em JavaScript puro, para o inspetor rodar
// na prova inteira: a área é dividida em ladrilhos com margem, para caber na memória e não cortar fresta na borda.
//
//   medirSuperficies(tris, { faixa, ladrilho, margem, x0, z0, x1, z1 })
//     tris    Float32Array com 10 números por triângulo: tipo (0 asfalto/cruzamento, 1 calçada, 2 grama), x0 y0 z0 x1 y1 z1 x2 y2 z2
//     faixa   [[x, z], ...] do eixo da prova (opcional): a fita e a calçada da prova (7,6 m para cada lado) contam como
//             piso coberto, porque o jogo desenha a prova por cima. Sem faixa = conta igual à da auditoria.
//     x0..z1  janela opcional (senão, a caixa de todos os triângulos)
//     conta   'auditoria' = exatamente a conta do diagrama.py (912 frestas na largada da 6K). O padrão corrige dois
//             falsos positivos daquela conta:
//               - serrilhado: a célula cujo centro cai bem na diagonal comum a dois triângulos não entrava em nenhum
//                 dos dois (fresta de 1 célula); agora vale a regra de borda de cima/esquerda (entra em um só)
//               - canto de quarteirão: o fechamento de 2 m preenche todo canto côncavo (90° ou mais aberto) e chamava
//                 isso de fresta; agora a mancha só conta se estiver quase toda cercada de piso (menos de 30% da borda
//                 aberta para o terreno), que é o jeito de uma fresta entre duas peças
//               - lasca plana: triângulo fino do piso (pouca área vista de cima) era tomado por parede e jogado fora
//             e acha mais um caso que a conta da auditoria deixava passar: o buraco pequeno (< 40 m²) todo cercado de
//             piso mas mais largo que 4 m (o fechamento de 2 m não alcança), como um pedaço de canteiro que faltou
//   devolve { frestas, sobreposto, invasao, ilhas: [{x, z, m2}, ...], area: {asfalto, calcada, grama} }
//     ilhas = buraco de 40 a 400 m² todo cercado de piso: pode ser ilha de verdade (entre alças) ou pedaço de canteiro ou
//     de cruzamento que faltou. Só informativo (não conta como defeito); serve para comparar antes e depois.
export const R = 0.25; // metros por célula
export const FRESTA_MAX = 40; // m²: buraco maior que isso é quarteirão/terreno, não fresta
export const FECHA = 8; // células (2 m): fecha buracos de até ~4 m de largura
export const ILHA_MAX = 400; // m²: buraco cercado de piso entre 40 e 400 m² = ilha (informativo, não é defeito)
export const FAIXA_PROVA = 7.6; // metros de cada lado do eixo (LIMITE_CALCADA)
const ASF = 0, CAL = 1, GRA = 2;

export function medirSuperficies(tris, op = {}) {
  const n = tris.length / 10;
  let { x0, z0, x1, z1 } = op;
  if (x0 === undefined) {
    x0 = z0 = Infinity; x1 = z1 = -Infinity;
    for (let t = 0; t < n; t++) for (let k = 0; k < 3; k++) {
      const x = tris[t * 10 + 1 + k * 3], z = tris[t * 10 + 3 + k * 3];
      if (x < x0) x0 = x; if (x > x1) x1 = x; if (z < z0) z0 = z; if (z > z1) z1 = z;
    }
  }
  const LAD = op.ladrilho ?? 250, MAR = op.margem ?? 12;
  // triângulos por ladrilho (pela caixa de cada um, com a margem)
  const ni = Math.max(1, Math.ceil((x1 - x0) / LAD)), nj = Math.max(1, Math.ceil((z1 - z0) / LAD));
  const balde = new Map();
  for (let t = 0; t < n; t++) {
    const o = t * 10;
    const bx0 = Math.min(tris[o + 1], tris[o + 4], tris[o + 7]), bx1 = Math.max(tris[o + 1], tris[o + 4], tris[o + 7]);
    const bz0 = Math.min(tris[o + 3], tris[o + 6], tris[o + 9]), bz1 = Math.max(tris[o + 3], tris[o + 6], tris[o + 9]);
    const i0 = Math.max(0, Math.floor((bx0 - MAR - x0) / LAD)), i1 = Math.min(ni - 1, Math.floor((bx1 + MAR - x0) / LAD));
    const j0 = Math.max(0, Math.floor((bz0 - MAR - z0) / LAD)), j1 = Math.min(nj - 1, Math.floor((bz1 + MAR - z0) / LAD));
    for (let i = i0; i <= i1; i++) for (let j = j0; j <= j1; j++) { const k = i * nj + j; let b = balde.get(k); if (!b) balde.set(k, (b = [])); b.push(t); }
  }
  const res = { frestas: [], sobreposto: [], invasao: [], ilhas: [], area: { asfalto: 0, calcada: 0, grama: 0 } };
  for (const [k, lista] of balde) {
    const i = Math.floor(k / nj), j = k % nj;
    const nucleo = [x0 + i * LAD, z0 + j * LAD, Math.min(x1, x0 + (i + 1) * LAD), Math.min(z1, z0 + (j + 1) * LAD)];
    // com um ladrilho só e sem margem (janela da auditoria), a conta é idêntica à do diagrama.py
    const m = ni * nj === 1 && op.margem === 0 ? 0 : MAR;
    ladrilho(tris, lista, nucleo, m, op.faixa, op.conta === 'auditoria', res);
  }
  return res;
}

export const ABERTA_MAX = 0.3; // fração da borda da mancha que dá para o terreno (canto de quarteirão ≥ 1/3)

function ladrilho(tris, lista, [cx0, cz0, cx1, cz1], MAR, faixa, auditoria, res) {
  const ox = cx0 - MAR, oz = cz0 - MAR;
  const W = Math.ceil((cx1 - cx0 + 2 * MAR) / R), H = Math.ceil((cz1 - cz0 + 2 * MAR) / R), N = W * H;
  const nRua = new Uint8Array(N), calc = new Uint8Array(N), gram = new Uint8Array(N);
  const yMin = new Float32Array(N).fill(1e9), yMax = new Float32Array(N).fill(-1e9), yCal = new Float32Array(N).fill(-1e9);
  for (const t of lista) {
    const o = t * 10, tipo = tris[o];
    let ax = (tris[o + 1] - ox) / R, az = (tris[o + 3] - oz) / R, bx = (tris[o + 4] - ox) / R, bz = (tris[o + 6] - oz) / R, qx = (tris[o + 7] - ox) / R, qz = (tris[o + 9] - oz) / R;
    let ay = tris[o + 2], by = tris[o + 5], qy = tris[o + 8];
    let area = (bx - ax) * (qz - az) - (bz - az) * (qx - ax);
    if (!auditoria && area < 0) { [bx, bz, by, qx, qz, qy] = [qx, qz, qy, bx, bz, by]; area = -area; }
    // regra de borda: na aresta exatamente sobre o centro da célula, só um dos dois triângulos vizinhos fica com ela
    const tl = (ux, uz, vx, vz) => (vz - uz > 0 || (vz === uz && vx - ux < 0) ? 0 : -1e-12);
    const t0 = auditoria ? 0 : tl(bx, bz, qx, qz), t1 = auditoria ? 0 : tl(qx, qz, ax, az), t2 = auditoria ? 0 : tl(ax, az, bx, bz);
    // parede vertical (guia, saia): não é piso. A conta da auditoria olhava só a área vista de cima (< 0,01 m²) e jogava
    // fora também a lasca plana e fina do piso (comum na borda de uma malha triangulada), que virava fresta falsa;
    // agora parede é o triângulo quase em pé (área vista de cima < 10% da área de verdade)
    if (auditoria ? Math.abs(area) * R * R < 0.02 : emPe(tris, o)) continue;
    const i0 = Math.max(0, Math.floor(Math.min(ax, bx, qx))), i1 = Math.min(W - 1, Math.floor(Math.max(ax, bx, qx)) + 1);
    const j0 = Math.max(0, Math.floor(Math.min(az, bz, qz))), j1 = Math.min(H - 1, Math.floor(Math.max(az, bz, qz)) + 1);
    for (let jj = j0; jj <= j1; jj++) {
      const J = jj + 0.5;
      for (let ii = i0; ii <= i1; ii++) {
        const I = ii + 0.5;
        let w0, w1, w2;
        if (auditoria) {
          w0 = ((bx - I) * (qz - J) - (bz - J) * (qx - I)) / area; if (!(w0 > 0)) continue;
          w1 = ((qx - I) * (az - J) - (qz - J) * (ax - I)) / area; if (!(w1 > 0)) continue;
          w2 = 1 - w0 - w1; if (!(w2 > 0)) continue;
        } else {
          const e0 = (bx - I) * (qz - J) - (bz - J) * (qx - I); if (!(e0 > t0)) continue;
          const e1 = (qx - I) * (az - J) - (qz - J) * (ax - I); if (!(e1 > t1)) continue;
          const e2 = (ax - I) * (bz - J) - (az - J) * (bx - I); if (!(e2 > t2)) continue;
          w0 = e0 / area; w1 = e1 / area; w2 = 1 - w0 - w1;
        }
        const y = w0 * ay + w1 * by + w2 * qy, c = jj * W + ii;
        if (tipo === ASF) { if (nRua[c] < 255) nRua[c]++; if (y < yMin[c]) yMin[c] = y; if (y > yMax[c]) yMax[c] = y; }
        else if (tipo === CAL) { calc[c] = 1; if (y > yCal[c]) yCal[c] = y; }
        else if (tipo === GRA) gram[c] = 1;
      }
    }
  }
  // faixa da prova (fita + calçada da prova, desenhadas pelo jogo por cima): conta como piso coberto
  const prova = new Uint8Array(N);
  if (faixa) {
    const rr = FAIXA_PROVA / R, r2 = rr * rr;
    for (let s = 0; s < faixa.length; s++) {
      const [px, pz] = faixa[s], [qx, qz] = faixa[Math.min(s + 1, faixa.length - 1)];
      const ax = (px - ox) / R, az = (pz - oz) / R, bx = (qx - ox) / R, bz = (qz - oz) / R;
      if (Math.max(ax, bx) < -rr || Math.min(ax, bx) > W + rr || Math.max(az, bz) < -rr || Math.min(az, bz) > H + rr) continue;
      const dx = bx - ax, dz = bz - az, l2 = dx * dx + dz * dz || 1;
      const i0 = Math.max(0, Math.floor(Math.min(ax, bx) - rr)), i1 = Math.min(W - 1, Math.ceil(Math.max(ax, bx) + rr));
      const j0 = Math.max(0, Math.floor(Math.min(az, bz) - rr)), j1 = Math.min(H - 1, Math.ceil(Math.max(az, bz) + rr));
      for (let jj = j0; jj <= j1; jj++) for (let ii = i0; ii <= i1; ii++) {
        const I = ii + 0.5, J = jj + 0.5, u = Math.max(0, Math.min(1, ((I - ax) * dx + (J - az) * dz) / l2));
        const ex = ax + u * dx - I, ez = az + u * dz - J;
        if (ex * ex + ez * ez <= r2) prova[jj * W + ii] = 1;
      }
    }
  }
  const noNucleo = (c) => { const ii = c % W, jj = (c - ii) / W, x = ox + (ii + 0.5) * R, z = oz + (jj + 0.5) * R; return x >= cx0 && x < cx1 && z >= cz0 && z < cz1; };
  // áreas (só no núcleo do ladrilho, para não contar a margem duas vezes)
  for (let c = 0; c < N; c++) if (noNucleo(c)) { if (nRua[c]) res.area.asfalto += R * R; if (calc[c]) res.area.calcada += R * R; if (gram[c]) res.area.grama += R * R; }
  // sobreposição de asfalto na mesma altura; calçada por cima do asfalto (abertura 3×3 tira o serrilhado das bordas)
  const sobre = new Uint8Array(N), inv = new Uint8Array(N);
  for (let c = 0; c < N; c++) {
    if (nRua[c] >= 2 && yMax[c] - yMin[c] < 0.6) sobre[c] = 1;
    if (nRua[c] && calc[c] && yCal[c] > yMin[c] + 0.05 && yCal[c] < yMin[c] + 0.6) inv[c] = 1;
  }
  manchas(abertura3(sobre, W, H), W, H, ox, oz, noNucleo, Infinity, res.sobreposto);
  manchas(abertura3(inv, W, H), W, H, ox, oz, noNucleo, Infinity, res.invasao);
  // frestas: fecha o piso 2 m (losango, como 8 passos em cruz) e fica com os buracos pequenos que sobraram
  const piso = new Uint8Array(N);
  for (let c = 0; c < N; c++) piso[c] = nRua[c] || calc[c] || gram[c] ? 1 : 0;
  const dil = new Uint8Array(N), d1 = distL1(piso, W, H, false);
  for (let c = 0; c < N; c++) dil[c] = d1[c] <= FECHA ? 1 : 0;
  const d2 = distL1(dil, W, H, true, true); // distância até o que ficou de fora (a borda conta como fora)
  const fr = new Uint8Array(N);
  for (let c = 0; c < N; c++) if (d2[c] > FECHA && !piso[c] && !prova[c]) fr[c] = 1;
  // e o buraco pequeno todo cercado de piso, mesmo mais largo que 4 m (pedaço de canteiro que faltou, por exemplo)
  if (!auditoria) {
    const livre = new Uint8Array(N); for (let c = 0; c < N; c++) livre[c] = piso[c] || prova[c] ? 0 : 1;
    buracosFechados(livre, W, H, FRESTA_MAX / (R * R), ILHA_MAX / (R * R), fr, (cel, n) => {
      let sx = 0, sz = 0; for (let k = 0; k < n; k++) { const ii = cel[k] % W; sx += ii; sz += (cel[k] - ii) / W; }
      const mi = Math.round(sx / n), mj = Math.round(sz / n);
      if (noNucleo(mj * W + mi)) res.ilhas.push({ x: +(ox + (sx / n + 0.5) * R).toFixed(1), z: +(oz + (sz / n + 0.5) * R).toFixed(1), m2: n * R * R });
    });
  }
  // borda da mancha: quanto encosta no piso (ou na faixa da prova) e quanto dá para o terreno aberto
  const cercada = auditoria ? null : (cel, n, lab, id) => {
    let pis = 0, abre = 0;
    for (let k = 0; k < n; k++) {
      const c = cel[k], ii = c % W;
      for (const v of [ii > 0 ? c - 1 : -1, ii < W - 1 ? c + 1 : -1, c - W, c + W]) {
        if (v < 0 || v >= N || lab[v] === id) continue;
        if (piso[v] || prova[v]) pis++; else abre++;
      }
    }
    return abre < ABERTA_MAX * (abre + pis);
  };
  manchas(fr, W, H, ox, oz, noNucleo, FRESTA_MAX / (R * R), res.frestas, cercada);
}

// triângulo quase em pé: a área vista de cima é menos de 10% da área de verdade
function emPe(t, o) {
  const ux = t[o + 4] - t[o + 1], uy = t[o + 5] - t[o + 2], uz = t[o + 6] - t[o + 3], vx = t[o + 7] - t[o + 1], vy = t[o + 8] - t[o + 2], vz = t[o + 9] - t[o + 3];
  const cx = uy * vz - uz * vy, cy = uz * vx - ux * vz, cz = ux * vy - uy * vx, a3 = Math.hypot(cx, cy, cz);
  return a3 < 1e-9 || Math.abs(cy) < 0.1 * a3;
}

// distância L1 (em células) de cada célula até a mais próxima com valor 1 (ou 0, se inverso); borda = fora se bordaFora
function distL1(a, W, H, inverso, bordaFora = false) {
  const INF = 1e6, d = new Int32Array(W * H);
  for (let c = 0; c < W * H; c++) d[c] = (inverso ? !a[c] : a[c]) ? 0 : INF;
  const borda = (ii, jj) => (bordaFora ? Math.min(ii + 1, jj + 1, W - ii, H - jj) : INF);
  for (let jj = 0; jj < H; jj++) for (let ii = 0; ii < W; ii++) {
    const c = jj * W + ii; let v = Math.min(d[c], borda(ii, jj));
    if (ii > 0) v = Math.min(v, d[c - 1] + 1); if (jj > 0) v = Math.min(v, d[c - W] + 1); d[c] = v;
  }
  for (let jj = H - 1; jj >= 0; jj--) for (let ii = W - 1; ii >= 0; ii--) {
    const c = jj * W + ii; let v = d[c];
    if (ii < W - 1) v = Math.min(v, d[c + 1] + 1); if (jj < H - 1) v = Math.min(v, d[c + W] + 1); d[c] = v;
  }
  return d;
}

// abertura com quadrado 3×3: erosão (fora da grade conta como 0) e depois dilatação
function abertura3(a, W, H) {
  const e = new Uint8Array(W * H), o = new Uint8Array(W * H);
  for (let jj = 1; jj < H - 1; jj++) for (let ii = 1; ii < W - 1; ii++) {
    const c = jj * W + ii; let ok = 1;
    for (let b = -1; b <= 1 && ok; b++) for (let q = -1; q <= 1; q++) if (!a[c + b * W + q]) { ok = 0; break; }
    e[c] = ok;
  }
  for (let jj = 0; jj < H; jj++) for (let ii = 0; ii < W; ii++) {
    if (!e[jj * W + ii]) continue;
    for (let b = -1; b <= 1; b++) for (let q = -1; q <= 1; q++) { const y = jj + b, x = ii + q; if (x >= 0 && y >= 0 && x < W && y < H) o[y * W + x] = 1; }
  }
  return o;
}

// marca em 'fr' as manchas de 'a' menores que 'max' células que não encostam na borda do ladrilho (todas cercadas)
function buracosFechados(a, W, H, max, maxIlha, fr, ilha) {
  const vis = new Uint8Array(W * H), fila = new Int32Array(W * H);
  for (let c0 = 0; c0 < W * H; c0++) {
    if (!a[c0] || vis[c0]) continue;
    let ini = 0, fim = 0, borda = false; fila[fim++] = c0; vis[c0] = 1;
    while (ini < fim) {
      const c = fila[ini++], ii = c % W, jj = (c - ii) / W;
      if (ii === 0 || jj === 0 || ii === W - 1 || jj === H - 1) borda = true;
      for (const v of [ii > 0 ? c - 1 : -1, ii < W - 1 ? c + 1 : -1, jj > 0 ? c - W : -1, jj < H - 1 ? c + W : -1]) if (v >= 0 && a[v] && !vis[v]) { vis[v] = 1; fila[fim++] = v; }
    }
    if (!borda && fim < max) for (let k = 0; k < fim; k++) fr[fila[k]] = 1;
    else if (!borda && fim < maxIlha) ilha(fila, fim);
  }
}

// componentes ligadas em cruz; guarda as menores que 'max' células cujo centro cai no núcleo do ladrilho
function manchas(a, W, H, ox, oz, noNucleo, max, saida, aceita = null) {
  const lab = new Int32Array(W * H), fila = new Int32Array(W * H);
  let id = 0;
  for (let c0 = 0; c0 < W * H; c0++) {
    if (!a[c0] || lab[c0]) continue;
    id++; let ini = 0, fim = 0; fila[fim++] = c0; lab[c0] = id; let sx = 0, sz = 0;
    while (ini < fim) {
      const c = fila[ini++], ii = c % W, jj = (c - ii) / W; sx += ii; sz += jj;
      if (ii > 0 && a[c - 1] && !lab[c - 1]) { lab[c - 1] = id; fila[fim++] = c - 1; }
      if (ii < W - 1 && a[c + 1] && !lab[c + 1]) { lab[c + 1] = id; fila[fim++] = c + 1; }
      if (jj > 0 && a[c - W] && !lab[c - W]) { lab[c - W] = id; fila[fim++] = c - W; }
      if (jj < H - 1 && a[c + W] && !lab[c + W]) { lab[c + W] = id; fila[fim++] = c + W; }
    }
    if (fim >= max) continue;
    const mi = Math.round(sx / fim), mj = Math.round(sz / fim);
    if (!noNucleo(mj * W + mi)) continue;
    if (aceita && !aceita(fila, fim, lab, id)) continue;
    saida.push({ x: +(ox + (sx / fim + 0.5) * R).toFixed(1), z: +(oz + (sz / fim + 0.5) * R).toFixed(1), m2: fim * R * R });
  }
}

// resumo: número e área de cada defeito
export function resumoSuperficies(r) {
  const soma = (l) => +l.reduce((t, a) => t + a.m2, 0).toFixed(1);
  return {
    frestas: r.frestas.length, frestasM2: soma(r.frestas),
    sobreposto: r.sobreposto.length, sobrepostoM2: soma(r.sobreposto),
    invasao: r.invasao.length, invasaoM2: soma(r.invasao), ilhas: r.ilhas?.length ?? 0, ilhasM2: soma(r.ilhas || []),
    asfaltoM2: Math.round(r.area.asfalto), calcadaM2: Math.round(r.area.calcada), gramaM2: Math.round(r.area.grama),
  };
}
