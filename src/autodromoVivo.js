// Vikings Run no Mundo Vivo: o autódromo de Piracicaba em volta da prova. Nada aqui muda o percurso, o GPS ou a corrida, e nada tem colisão.
//  - os pedaços da pista, do kartódromo e das ruas internas que a prova não usa, pintados no próprio chão do Mundo Real (`pistas` em dados.json, do OpenStreetMap)
//  - a pista de 15 m dividida: asfalto entre a ida e a volta e discos baixos de treino marcando o meio
//  - barreira de pneus só do lado de fora das curvas fechadas
import * as THREE from 'three';
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';

const direita = (a) => [Math.cos(a), Math.sin(a)];
const LINHA = 0.3, PX = 4; // linha branca da beira (m); pontos por metro da pintura
const COR_DISCO = [0xff6a13, 0xffd21f], PNEUS = [0xc9302c, 0xe9e7e0, 0x1b1b1d];

// distância de (x, z) à linha quebrada p
function aLinha(p, x, z) {
  let m = Infinity;
  for (let i = 0; i < p.length - 1; i++) {
    const [ax, az] = p[i], dx = p[i + 1][0] - ax, dz = p[i + 1][1] - az, l = dx * dx + dz * dz || 1, t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / l));
    m = Math.min(m, Math.hypot(ax + dx * t - x, az + dz * t - z));
  }
  return m;
}

// lugares em que as duas mãos correm lado a lado: [{ s, sVolta, ida, volta, lado, dist }] a cada `passo` m, uma vez por par (a passagem de menor s)
export function maosLadoALado(pista, passo = 2) {
  const l = [], n = Math.ceil(pista.total / passo), q = Array.from({ length: n + 1 }, (_, i) => pista.em(Math.min(pista.total, i * passo)));
  for (let i = 0; i <= n; i++) {
    const a = q[i], [rx, rz] = direita(a.ang); let m = 9.6, b = null;
    for (let k = i + Math.ceil(120 / passo); k <= n; k++) {
      const dx = q[k].x - a.x, dz = q[k].z - a.z, d = Math.abs(dx) + Math.abs(dz) > 14 ? 99 : Math.hypot(dx, dz);
      if (d < m && Math.cos(q[k].ang - a.ang) < -0.9) { m = d; b = { k, q: q[k], lado: Math.sign(dx * rx + dz * rz) || 1, d }; }
    }
    if (b && b.d > 6.5) l.push({ i, s: i * passo, sVolta: b.k * passo, ida: a, volta: b.q, lado: b.lado, dist: b.d });
  }
  return l;
}

export function criarAutodromo({ scene, mundo, pista, pistas = [], nivel = 0, matAsfalto }) {
  const grupo = new THREE.Group(); grupo.name = 'autodromo-vivo'; scene.add(grupo);
  const lixo = [], vias = pistas.map(({ l, p }) => ({ l, p: p.map(([X, Z]) => mundo.deDados(X, Z)) }));
  // (x, z) está no asfalto do mapa que a prova não usa?
  const noAsfalto = (x, z, folga = 0) => vias.some((v) => aLinha(v.p, x, z) < v.l / 2 + folga);

  // ─── pintura no chão ───
  if (vias.length) {
    const xs = vias.flatMap((v) => v.p.map((q) => q[0])), zs = vias.flatMap((v) => v.p.map((q) => q[1])), x0 = Math.min(...xs) - 12, z0 = Math.min(...zs) - 12, W = Math.max(...xs) + 12 - x0, H = Math.max(...zs) + 12 - z0;
    const k = Math.min(nivel >= 2 ? 1024 / Math.max(W, H) : 2048 / Math.max(W, H), PX), c = document.createElement('canvas'); c.width = Math.round(W * k); c.height = Math.round(H * k);
    const g = c.getContext('2d'); g.fillStyle = '#000'; g.fillRect(0, 0, c.width, c.height); g.lineJoin = 'round'; g.lineCap = 'butt';
    const risco = (v, larg, cor) => { g.strokeStyle = cor; g.lineWidth = larg * k; g.beginPath(); v.p.forEach(([x, z], i) => g[i ? 'lineTo' : 'moveTo']((x - x0) * k, (z - z0) * k)); g.stroke(); };
    for (const v of vias) if (v.l > 6) risco(v, v.l, '#fff'); // só a pista tem linha branca na beira; a rua interna não
    for (const v of vias) risco(v, v.l > 6 ? v.l - 2 * LINHA : v.l, '#f00');
    const t = new THREE.CanvasTexture(c); t.flipY = false; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.anisotropy = 8;
    const vazia = new THREE.DataTexture(new Uint8Array([0]), 1, 1, THREE.RedFormat); vazia.needsUpdate = true;
    mundo.calcar(vazia, [x0, z0, W, H], { textura: t, info: [x0, z0, c.width / k, c.height / k] }); lixo.push(t, vazia);
  }

  // ─── entre as duas mãos ───
  const pares = maosLadoALado(pista), pos = [], uv = [], cor = [], idx = [], discos = [];
  pares.forEach((a, k) => {
    const [rx, rz] = direita(a.ida.ang), [vx, vz] = direita(a.volta.ang), sv = Math.sign((a.ida.x - a.volta.x) * vx + (a.ida.z - a.volta.z) * vz) || 1, M = 3.85;
    const p = [a.ida.x + rx * a.lado * M, a.ida.y + 0.012, a.ida.z + rz * a.lado * M], q = [a.volta.x + vx * sv * M, a.volta.y + 0.012, a.volta.z + vz * sv * M], n = pos.length / 3;
    pos.push(...p, ...q); uv.push(0, a.s / 8, 0.1, a.s / 8); cor.push(1, 1, 1, 1, 1, 1);
    if (k && pares[k - 1].i === a.i - 1 && pares[k - 1].lado === a.lado) idx.push(...(a.lado > 0 ? [n - 2, n - 1, n, n - 1, n + 1, n] : [n - 2, n, n - 1, n - 1, n, n + 1]));
    if (a.i % 4 === 0) discos.push([(p[0] + q[0]) / 2, (p[1] + q[1]) / 2, (p[2] + q[2]) / 2]);
  });
  if (idx.length) {
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(cor, 3)); g.setIndex(idx); g.computeVertexNormals();
    const m = new THREE.Mesh(g, matAsfalto); m.receiveShadow = true; m.name = 'asfalto-do-meio'; grupo.add(m); lixo.push(g);
  }
  // lado em que a outra mão corre encostada no metro s (1 direita, -1 esquerda, 0 nenhuma), nas duas passagens
  const encostado = new Map(); for (const p of pares) { const [vx, vz] = direita(p.volta.ang); encostado.set(p.i, p.lado); encostado.set(Math.round(p.sVolta / 2), Math.sign((p.ida.x - p.volta.x) * vx + (p.ida.z - p.volta.z) * vz) || 1); }
  const outraMao = (s) => { const k = Math.round(s / 2); return encostado.get(k) || encostado.get(k + 1) || encostado.get(k - 1) || 0; };
  const parDe = (s) => { const p = pares.reduce((m, q) => (Math.abs(q.s - s) < Math.abs(m.s - s) ? q : m), pares[0]); return p && Math.abs(p.s - s) < 3 ? p : null; };
  const M4 = new THREE.Matrix4(), C = new THREE.Color();
  if (discos.length) {
    const g = new THREE.CylinderGeometry(0.07, 0.2, 0.09, 10, 1, true).translate(0, 0.045, 0), m = new THREE.MeshStandardMaterial({ roughness: 0.6, side: THREE.DoubleSide }), im = new THREE.InstancedMesh(g, m, discos.length);
    discos.forEach((d, i) => { im.setMatrixAt(i, M4.makeTranslation(...d)); im.setColorAt(i, C.set(COR_DISCO[i % 2])); }); im.computeBoundingSphere(); im.name = 'discos-do-meio'; grupo.add(im); lixo.push(g, m, im);
  }

  // ─── pneus do lado de fora das curvas ───
  // pilha de 3 pneus numa malha só (torno de 9 lados)
  const perfil = []; for (let k = 0; k < 3; k++) perfil.push([0.28, k * 0.25 + 0.02], [0.33, k * 0.25 + 0.06], [0.33, k * 0.25 + 0.2], [0.28, k * 0.25 + 0.24]); perfil.push([0.14, 0.74], [0.13, 0.6]);
  const gPneu = mergeVertices(new THREE.LatheGeometry(perfil.map(([r, y]) => new THREE.Vector2(r, y)), 9)), mPneu = new THREE.MeshStandardMaterial({ roughness: 0.85 }); lixo.push(gPneu, mPneu);
  const D = 9.2, passo = 0.7, muros = []; let muro = null;
  for (let s = 12; s < pista.total - 12; s += 1) {
    const a = pista.em(s - 6).ang, b = pista.em(s + 6).ang, giro = Math.atan2(Math.sin(b - a), Math.cos(b - a)), p = pista.em(s), lado = giro > 0 ? -1 : 1, [rx, rz] = direita(p.ang);
    const x = p.x + rx * lado * D, z = p.z + rz * lado * D, serve = Math.abs(giro) > 0.42 && pista.pertoDe(x, z, 60).dist > D - 0.7 && !noAsfalto(x, z, 0.8) && mundo.altura(x, z) - p.y < 1.2;
    if (!serve) { if (muro && s - muro.ate > 6) muro = null; continue; }
    if (!muro || muro.lado !== lado) muros.push(muro = { lado, pontos: [] }); muro.ate = s;
    const u = muro.pontos.at(-1), v = [x, z]; if (!u) { muro.pontos.push(v); continue; }
    const l = Math.hypot(x - u[0], z - u[1]); for (let d = passo; d <= l && l < 9; d += passo) muro.pontos.push([u[0] + (x - u[0]) * d / l, u[1] + (z - u[1]) * d / l]);
  }
  let pneus = 0;
  for (const { pontos } of muros) {
    if (pontos.length < 10) continue; const im = new THREE.InstancedMesh(gPneu, mPneu, pontos.length);
    pontos.forEach(([x, z], i) => { im.setMatrixAt(i, M4.makeTranslation(x, mundo.altura(x, z) - 0.17, z)); im.setColorAt(i, C.set(i % 8 < 3 ? PNEUS[0] : i % 8 < 6 ? PNEUS[1] : PNEUS[2])); });
    im.computeBoundingSphere(); im.castShadow = nivel < 1; im.receiveShadow = true; im.name = 'barreira-de-pneus'; grupo.add(im); lixo.push(im); pneus += pontos.length;
  }
  grupo.traverse((o) => { o.matrixAutoUpdate = false; });
  return { grupo, noAsfalto, pares, outraMao, parDe, info: () => ({ pares: pares.length, discos: discos.length, muros: muros.length, pneus }), descartar() { scene.remove(grupo); lixo.forEach((o) => o.dispose()); } };
}

// O lago do barco viking no relevo real: o terreno em volta da pista passava por cima dele (a água sumia e o barco ficava enterrado). O fundo desce dentro do contorno do mapa, a beira
// fica 15 cm abaixo da água por 7 m (a malha do terreno é larga e serrilhava a margem: quem desenha a beira é o contorno do lago) e volta ao terreno em 18 m; a menos de 9,5 m do eixo da pista nada muda. `plano` é o f(x, z, h) de mundo.nivelar.
export function lagoNoRelevo({ pts, pista, nivel }) {
  let x0 = Infinity, x1 = -Infinity, z0 = Infinity, z1 = -Infinity; for (const [x, z] of pts) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); z0 = Math.min(z0, z); z1 = Math.max(z1, z); }
  const sobe = (v, a, b) => { const t = Math.max(0, Math.min(1, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
  // distância até a beira: positiva dentro do lago, negativa fora
  const beira = (x, z) => { let d = Infinity, dentro = false; for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) { const [ax, az] = pts[j], [bx, bz] = pts[i], ux = bx - ax, uz = bz - az, t = Math.max(0, Math.min(1, ((x - ax) * ux + (z - az) * uz) / (ux * ux + uz * uz || 1)));
    d = Math.min(d, Math.hypot(ax + ux * t - x, az + uz * t - z)); if ((az > z) !== (bz > z) && x < ((bx - ax) * (z - az)) / (bz - az) + ax) dentro = !dentro; } return dentro ? d : -d; };
  const plano = (x, z, h) => {
    if (x < x0 - 18 || x > x1 + 18 || z < z0 - 18 || z > z1 + 18) return h;
    const d = beira(x, z); if (d < -18) return h;
    const alvo = nivel - 0.15 - 1.2 * sobe(d, 0, 5), peso = 1 - sobe(-d, 7, 18), q = pista.pertoDe(x, z, 24);
    return h + (alvo - h) * peso * (q ? sobe(q.dist, 9.5, 13) : 1);
  };
  return { plano, beira };
}
