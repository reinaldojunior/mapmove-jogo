// Karts no Kartódromo Internacional Ayrton Senna, ao lado da Reta Oposta de Interlagos (só cenário: ninguém bate
// neles). O OpenStreetMap só tem a área do kartódromo, sem o traçado; aqui um traçado sinuoso cabe dentro dela, longe
// da pista da corrida, e meia dúzia de karts dá voltas nele.
import * as THREE from 'three';

// área do kartódromo (OSM, leisure=sports_centre "Kartódromo Internacional Ayrton Senna"), contorno simplificado
export const AREA_KART = [[-23.705617, -46.694279], [-23.705403, -46.694656], [-23.705311, -46.694676], [-23.705204, -46.694728], [-23.704026, -46.69445], [-23.704001, -46.694484], [-23.703826, -46.694392], [-23.703548, -46.694258], [-23.70317, -46.694092], [-23.702869, -46.693998], [-23.702592, -46.693919], [-23.702295, -46.693803], [-23.702139, -46.693708], [-23.702063, -46.693628], [-23.702021, -46.693545], [-23.702014, -46.693478], [-23.702187, -46.692803], [-23.70231, -46.69246], [-23.702432, -46.692521], [-23.702638, -46.69267], [-23.703031, -46.692943], [-23.703402, -46.692991], [-23.703901, -46.69305], [-23.704751, -46.69363], [-23.705617, -46.694279]];

// traçado: `pontos` amostras, `larg` m de asfalto, a pelo menos `folga` m da pista da corrida e `margem` m dentro da área;
// karts: quantos, velocidade (m/s) e de quão longe aparecem
export const KART = { pontos: 160, larg: 8, folga: 18, margem: 0, karts: 6, vel: [15, 19], raioVer: 650, escala: 2.4 };

export function dentroDoPoligono(x, z, pol) {
  let dentro = false;
  for (let i = 0, j = pol.length - 1; i < pol.length; j = i++) {
    const [xi, zi] = pol[i], [xj, zj] = pol[j];
    if ((zi > z) !== (zj > z) && x < ((xj - xi) * (z - zi)) / (zj - zi) + xi) dentro = !dentro;
  }
  return dentro;
}

function distAoContorno(x, z, pol) {
  let m = Infinity;
  for (let i = 0; i < pol.length - 1; i++) {
    const [ax, az] = pol[i], [bx, bz] = pol[i + 1], dx = bx - ax, dz = bz - az;
    const t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1)));
    m = Math.min(m, Math.hypot(x - ax - dx * t, z - az - dz * t));
  }
  return m;
}

// traçado fechado dentro do polígono pol ([[x, z]]): uma elipse no eixo comprido da área com ondulações (curvas de
// kart), encolhida até caber; `livre(x, z)` diz se o ponto está longe o bastante da pista da corrida
export function tracadoDoKart(pol, livre = () => true, k = KART) {
  const n = pol.length - 1;
  let cx = 0, cz = 0; for (let i = 0; i < n; i++) { cx += pol[i][0]; cz += pol[i][1]; } cx /= n; cz /= n;
  let sxx = 0, szz = 0, sxz = 0;
  for (let i = 0; i < n; i++) { const x = pol[i][0] - cx, z = pol[i][1] - cz; sxx += x * x; szz += z * z; sxz += x * z; }
  const th = 0.5 * Math.atan2(2 * sxz, sxx - szz), ux = Math.cos(th), uz = Math.sin(th);
  let a = 0, b = 0;
  for (let i = 0; i < n; i++) { const x = pol[i][0] - cx, z = pol[i][1] - cz; a = Math.max(a, Math.abs(x * ux + z * uz)); b = Math.max(b, Math.abs(-x * uz + z * ux)); }
  const cabe = (pts) => pts.every(([x, z]) => dentroDoPoligono(x, z, pol) && distAoContorno(x, z, pol) > k.margem + k.larg / 2 && livre(x, z));
  for (let esc = 0.85; esc > 0.2; esc -= 0.05) {
    const pts = [];
    for (let i = 0; i < k.pontos; i++) {
      const t = (i / k.pontos) * Math.PI * 2;
      const u = a * esc * Math.cos(t), v = b * esc * (Math.sin(t) + 0.28 * Math.sin(3 * t)) * 0.8;
      pts.push([cx + u * ux - v * uz, cz + u * uz + v * ux]);
    }
    // para chegar perto da pista o traçado pode sair da área do mapa (só não pode chegar a menos da folga nem em cima
    // das estruturas do autódromo)
    if (cabe(pts)) return k.aproximar ? aproximar(pts, (q) => q.every(([x, z]) => livre(x, z)), k.aproximar) : pts;
  }
  return null;
}

// empurra o traçado (inteiro) na direção em que dist(x, z) diminui, de 2 em 2 m, enquanto ele ainda cabe:
// fica o mais perto da pista que a folga deixa
function aproximar(pts, cabe, dist) {
  let cx = 0, cz = 0; for (const [x, z] of pts) { cx += x; cz += z; } cx /= pts.length; cz /= pts.length;
  let atual = pts;
  for (let it = 0; it < 120; it++) {
    const [mx, mz] = atual.reduce((m, p) => (dist(p[0], p[1]) < dist(m[0], m[1]) ? p : m));
    const e = 2, gx = dist(mx + e, mz) - dist(mx - e, mz), gz = dist(mx, mz + e) - dist(mx, mz - e), L = Math.hypot(gx, gz);
    if (!L) break;
    const novo = atual.map(([x, z]) => [x - (gx / L) * 2, z - (gz / L) * 2]);
    if (!cabe(novo)) break;
    atual = novo;
  }
  return atual;
}

const CORES = [0xe53935, 0x1e88e5, 0xfdd835, 0x43a047, 0xfb8c00, 0x8e24aa];

function modeloKart(cor, lixo) {
  const g = new THREE.Group();
  const mat = (c, r = 0.5) => { const m = new THREE.MeshStandardMaterial({ color: c, roughness: r }); lixo.push(m); return m; };
  const caixa = (m, x, y, z, sx, sy, sz) => { const geo = new THREE.BoxGeometry(sx, sy, sz); lixo.push(geo); const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = true; g.add(o); return o; };
  const corpo = mat(cor, 0.4), preto = mat(0x1a1a1a, 0.9);
  caixa(corpo, 0, 0.22, 0, 1.1, 0.16, 1.9); // assoalho e carenagem (frente para -z)
  caixa(corpo, 0, 0.34, -0.85, 1.0, 0.16, 0.3); // bico
  caixa(corpo, 0, 0.5, 0.55, 0.5, 0.5, 0.25); // banco
  const geoR = new THREE.CylinderGeometry(0.17, 0.17, 0.2, 10); geoR.rotateZ(Math.PI / 2); lixo.push(geoR);
  for (const [x, z] of [[-0.62, -0.65], [0.62, -0.65], [-0.64, 0.68], [0.64, 0.68]]) { const r = new THREE.Mesh(geoR, preto); r.position.set(x, 0.17, z); g.add(r); }
  caixa(mat(0x263238), 0, 0.72, 0.35, 0.42, 0.42, 0.3); // piloto
  const geoC = new THREE.SphereGeometry(0.17, 12, 8); lixo.push(geoC);
  const capacete = new THREE.Mesh(geoC, mat(0xffffff, 0.3)); capacete.position.set(0, 1.04, 0.3); g.add(capacete);
  return g;
}

// ctx: scene, paraLocal(lat, lng) → {x, z}, chao(x, z) → y, longeDaPista(x, z) → bool
export function criarKarts(ctx) {
  let grupo = null, karts = [], trac = null, comp = 0;
  const lixo = [];

  function limpar() {
    if (grupo) ctx.scene.remove(grupo);
    for (const o of lixo) o.dispose();
    lixo.length = 0; grupo = null; karts = []; trac = null;
  }

  function montar() {
    limpar();
    const pol = AREA_KART.map(([la, ln]) => { const p = ctx.paraLocal(la, ln); return [p.x, p.z]; });
    const pts = tracadoDoKart(pol, ctx.longeDaPista, { ...KART, aproximar: ctx.distPista });
    if (!pts) return null;
    grupo = new THREE.Group(); grupo.name = 'karts';
    // asfalto do traçado: fita fechada colada no chão
    const n = pts.length, ys = pts.map(([x, z]) => ctx.chao(x, z) + 0.06), pos = [], idx = [];
    const acum = [0];
    for (let i = 0; i < n; i++) {
      const [ax, az] = pts[(i - 1 + n) % n], [bx, bz] = pts[(i + 1) % n], L = Math.hypot(bx - ax, bz - az) || 1;
      const nx = -(bz - az) / L, nz = (bx - ax) / L, [x, z] = pts[i], h = KART.larg / 2;
      const ax2 = x + nx * h, az2 = z + nz * h, bx2 = x - nx * h, bz2 = z - nz * h; // cada borda no chão dela (encosta)
      pos.push(ax2, ctx.chao(ax2, az2) + 0.06, az2, bx2, ctx.chao(bx2, bz2) + 0.06, bz2);
      const j = (i + 1) % n; idx.push(2 * i, 2 * j, 2 * i + 1, 2 * i + 1, 2 * j, 2 * j + 1);
      if (i) acum.push(acum[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
    }
    comp = acum[n - 1] + Math.hypot(pts[0][0] - pts[n - 1][0], pts[0][1] - pts[n - 1][1]);
    const geo = new THREE.BufferGeometry(); lixo.push(geo);
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setIndex(idx); geo.computeVertexNormals();
    const matA = new THREE.MeshStandardMaterial({ color: 0x55585e, roughness: 0.95, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }); lixo.push(matA);
    const asfalto = new THREE.Mesh(geo, matA); asfalto.receiveShadow = true; asfalto.renderOrder = -2; grupo.add(asfalto);
    trac = { pts, ys, acum };
    for (let i = 0; i < KART.karts; i++) {
      const g = modeloKart(CORES[i % CORES.length], lixo); g.scale.setScalar(KART.escala); grupo.add(g);
      karts.push({ g, s: (i / KART.karts) * comp + Math.random() * 8, v: KART.vel[0] + Math.random() * (KART.vel[1] - KART.vel[0]), lado: (Math.random() - 0.5) * 3 });
    }
    ctx.scene.add(grupo);
    return { comp: Math.round(comp), pontos: n };
  }

  function ponto(s) {
    const { pts, ys, acum } = trac, n = pts.length;
    s = ((s % comp) + comp) % comp;
    let lo = 0, hi = n - 1;
    while (lo < hi) { const m = (lo + hi + 1) >> 1; if (acum[m] <= s) lo = m; else hi = m - 1; }
    const i = lo, j = (i + 1) % n, L = (j ? acum[j] : comp) - acum[i] || 1, t = (s - acum[i]) / L;
    return { x: pts[i][0] + (pts[j][0] - pts[i][0]) * t, z: pts[i][1] + (pts[j][1] - pts[i][1]) * t, y: ys[i] + (ys[j] - ys[i]) * t, dx: pts[j][0] - pts[i][0], dz: pts[j][1] - pts[i][1] };
  }

  // a cada quadro: anda com os karts se o corredor (x, z) está perto
  function atualizar(dt, x, z) {
    if (!grupo) return;
    const [px, pz] = trac.pts[0], perto = Math.hypot(px - x, pz - z) < KART.raioVer + comp / 4;
    grupo.visible = perto;
    if (!perto) return;
    for (const k of karts) {
      k.s += k.v * dt;
      const p = ponto(k.s), L = Math.hypot(p.dx, p.dz) || 1, nx = -p.dz / L, nz = p.dx / L;
      k.g.position.set(p.x + nx * k.lado, p.y, p.z + nz * k.lado);
      k.g.rotation.y = Math.atan2(-p.dx, -p.dz); // frente do modelo para -z
    }
  }

  return { montar, limpar, atualizar, info: () => (trac ? { comp: Math.round(comp), pts: trac.pts.filter((_, i) => i % 8 === 0).map(([x, z], i) => [Math.round(x), Math.round(z), +trac.ys[i * 8].toFixed(1)]), karts: karts.map((k) => [Math.round(k.g.position.x), Math.round(k.g.position.z)]) } : null) };
}
