// Theatro Municipal da cidade nova: um GLB próprio (scripts/cidade/theatro.py), desenhado com o mesmo material dos quarteirões.
// É sempre UM desenho: a lista de triângulos traz os três níveis de detalhe e, em cada um, os lados na ordem fundos, praça,
// coroamento, frente, rua, coroamento, fundos. Assim o que se vê de qualquer lugar é uma faixa contínua, escolhida na hora
import * as THREE from 'three';

const M = new THREE.Matrix4(), C = new THREE.Vector3();
// de que lados o ponto (u, v, y) do plano do prédio enxerga o Theatro → [primeira parte, última parte] da ordem acima
export function partesVistas(u, v, y) {
  // na rua ao lado, dos pavilhões e da galeria para a frente, a platibanda (23,3 m) tapa a cúpula (36,5 m, 9 m mais para dentro) e as
  // esculturas da frente: olhando de baixo elas ficam atrás dela. Ali basta a lateral
  if (y < 0 && v > 12 && v < 60 && Math.abs(u) > 22 && Math.abs(u) < 34) return u > 0 ? [1, 1] : [4, 4];
  if (y > 21) return [0, 4]; // de cima: tudo, uma vez
  const E = u > 14, W = u < -14, F = v < 12, R = v > 78;
  if (E && W) return [0, 4];
  if (F && R) return [0, 4];
  if (E) return [R ? 0 : 1, F ? 3 : 2]; // fundos? praça, coroamento, frente?
  if (W) return [F ? 3 : 4, R ? 6 : 5];
  return F ? [2, 3] : R ? [5, 6] : [0, 4];
}
// nível de detalhe pela distância (m) até o contorno do prédio
export const nivelDoTheatro = (dist, qualidade) => (qualidade < 2 && dist < (qualidade ? 45 : 75) ? 2 : dist < (qualidade < 2 ? 170 : 60) ? 1 : 0);

export function montarTheatro({ geo, extras, ficha, O, altura, material, qualidade }) {
  const { faixas, porMetro } = extras, g = new THREE.BufferGeometry(), [ox, oz] = ficha.origem, [ux, uz] = ficha.u, [vx, vz] = ficha.v, k = 1 / porMetro;
  for (const [de, para] of [['position', 'position'], ['normal', 'normal'], ['color', 'color'], ['uv', 'aUv'], ['_camada', 'aCamada']]) g.setAttribute(para, geo.attributes[de]);
  g.setIndex(geo.index); g.boundingSphere = (geo.computeBoundingSphere(), geo.boundingSphere.clone()); g.boundingBox = (geo.computeBoundingBox(), geo.boundingBox.clone());
  const chao = Math.max(...ficha.assento.p.map(([x, z]) => altura(O.x + x, O.z + z))) - ficha.assento.desce, X = O.x + ox, Z = O.z + oz;
  const m = new THREE.Mesh(g, material); m.name = 'theatro'; m.castShadow = m.receiveShadow = true; m.matrixAutoUpdate = false;
  m.matrix.makeBasis(new THREE.Vector3(ux, 0, uz), new THREE.Vector3(0, 1, 0), new THREE.Vector3(-vx, 0, -vz)).scale(new THREE.Vector3(k, k, k)).setPosition(X, chao, Z); m.updateMatrixWorld(true); M.copy(m.matrixWorld);
  const faixa = (n, a, b) => { const f = faixas[n]; g.setDrawRange(f[a][0], f[b][0] + f[b][1] - f[a][0]); };
  const escolha = { nivel: 0, partes: [0, 0] };
  m.onBeforeRender = (r, s, cam) => {
    C.setFromMatrixPosition(cam.matrixWorld); const dx = C.x - X, dz = C.z - Z, u = dx * ux + dz * uz, v = dx * vx + dz * vz, y = C.y - chao;
    const dist = Math.hypot(Math.max(0, Math.abs(u) - 22), Math.max(0, -v, v - 88), Math.max(0, y - 22)), n = nivelDoTheatro(dist, qualidade), p = n ? partesVistas(u, v, y) : [0, 0]; faixa(n, p[0], p[1]); escolha.nivel = n; escolha.partes = p;
  };
  m.onBeforeShadow = () => faixa(-1, 0, 0); // na sombra, um volume simples: a forma projetada no chão é a mesma
  faixa(1, 0, 4); m.userData = { chao, escolha, faixas, definirQualidade: (n) => { qualidade = n; }, triangulos: () => g.drawRange.count / 3 }; return m;
}

// grade de evento em volta da quina da ala que avança na calçada (opção aprovada): só desenho, em uma malha. Não entra em
// obstáculos, colisão nem penalidade, e não muda por onde o corredor passa
export function gradeDoEvento({ pista, altura, ficha, material }) {
  const { s0, s1, lado, perto, longe } = ficha, pts = [];
  for (let s = s0; s <= s1 + 0.01; s += 0.5) { const t = Math.min(s - s0, s1 - s) / 6, d = lado * (longe + (perto - longe) * Math.min(1, Math.max(0, t)) ** 0.8), q = pista.em(s); pts.push([q.x + Math.cos(q.ang) * d, q.z + Math.sin(q.ang) * d]); }
  const pos = [], nor = [], cor = [], uv = [], cam = [], idx = [], LADO = 2.1; let resto = 0, a = pts[0];
  const barra = (p, q, r, c) => { // tubo de três lados entre dois pontos
    const d = q.clone().sub(p).normalize(), l = new THREE.Vector3(0, 1, 0).cross(d); if (l.lengthSq() < 1e-4) l.set(1, 0, 0); l.normalize(); const w = d.clone().cross(l), n0 = pos.length / 3;
    for (let i = 0; i < 3; i++) { const t = i * 2.0944, n = l.clone().multiplyScalar(Math.cos(t)).addScaledVector(w, Math.sin(t)); for (const e of [p, q]) { pos.push(e.x + n.x * r, e.y + n.y * r, e.z + n.z * r); nor.push(n.x, n.y, n.z); cor.push(...c, 1); uv.push(e.x * 100 % 9000, e.y * 100 % 9000); cam.push(12); } }
    for (let i = 0; i < 3; i++) { const j = (i + 1) % 3, A = n0 + i * 2, B = n0 + j * 2; idx.push(A, B, B + 1, A, B + 1, A + 1); }
  };
  const paineis = [[pts[0], null]]; for (let i = 1; i < pts.length; i++) { const b = pts[i]; resto += Math.hypot(b[0] - a[0], b[1] - a[1]); a = b; if (resto >= LADO) { paineis[paineis.length - 1][1] = b; paineis.push([b, null]); resto = 0; } }
  const V = (x, y, z) => new THREE.Vector3(x, y, z), aco = [0.62, 0.64, 0.66], tarja = [0.85, 0.28, 0.05];
  for (const [p, q] of paineis) {
    if (!q) continue; const h = (e) => altura(e[0], e[1]) + 0.12, hp = h(p), hq = h(q), em = (t, y) => V(p[0] + (q[0] - p[0]) * t, hp + (hq - hp) * t + y, p[1] + (q[1] - p[1]) * t);
    barra(em(0.02, 1.1), em(0.98, 1.1), 0.026, aco); barra(em(0.02, 0.2), em(0.98, 0.2), 0.02, aco); barra(em(0.02, 0), em(0.02, 1.1), 0.026, aco); barra(em(0.98, 0), em(0.98, 1.1), 0.026, aco); barra(em(0.02, 0.9), em(0.98, 0.9), 0.045, tarja);
    for (let i = 1; i < 14; i++) barra(em(i / 14, 0.2), em(i / 14, 1.1), 0.011, aco);
    const nx = -(q[1] - p[1]) / LADO, nz = (q[0] - p[0]) / LADO; for (const t of [0.12, 0.88]) { const c = em(t, 0.04); barra(V(c.x - nx * 0.32, c.y, c.z - nz * 0.32), V(c.x + nx * 0.32, c.y, c.z + nz * 0.32), 0.03, aco); }
  }
  const g = new THREE.BufferGeometry(), f = (n, a, k) => g.setAttribute(n, new THREE.BufferAttribute(new Float32Array(a), k)); f('position', pos, 3); f('normal', nor, 3); f('color', cor, 4); f('aUv', uv, 2); f('aCamada', cam, 1); g.setIndex(idx); g.computeBoundingSphere();
  const m = new THREE.Mesh(g, material); m.name = 'grade-do-evento'; m.castShadow = false; m.receiveShadow = true; m.matrixAutoUpdate = false; return m;
}
