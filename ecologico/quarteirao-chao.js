// Chão do quarteirão do velódromo: malha do terreno, ruas, ciclovias, trilhas, pista de aeromodelismo, estacionamentos e terreiro. Contornos e fontes em quarteirao-lugares.js, alturas em quarteirao-relevo.js.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import * as Q from './quarteirao-lugares.js';
import { FINA, LARGA } from './quarteirao-relevo.js';
import { CORES } from './entorno.js';

const li = (t) => Math.max(0, Math.min(1, t)), { sv } = Q, BR = 0xe9e9e6, AM = 0xd8a93a, GUIA = 0xcfccc2, TERRA = 0x90a8b0; // TERRA: a foto da terra é vermelha, esta tinta a leva ao bege (a mesma da alça)
const acaso = (i, j) => { const v = Math.sin(i * 127.1 + j * 311.7) * 43758.5453; return v - Math.floor(v); };
export const manchas = (x, z) => { const i = Math.floor(x), j = Math.floor(z), a = sv(x - i), b = sv(z - j); return (acaso(i, j) * (1 - a) + acaso(i + 1, j) * a) * (1 - b) + (acaso(i, j + 1) * (1 - a) + acaso(i + 1, j + 1) * a) * b; };

// ─── cor do gramado: a mesma receita do parque (alto seco, baixada úmida, ladeira na sombra), terra gasta, folha no chão da mata e lama na beira da água ───
const GR = new THREE.Color(CORES.grama), SECA = new THREE.Color(0x85804a), UMIDA = new THREE.Color(0x3f5530), FOLHA = new THREE.Color(0x5d5138), LAMA = new THREE.Color(0x57493a), BREJO = new THREE.Color(0x5f6a3a), QUINTAL = new THREE.Color(0xa39c8c);
/** bairro do outro lado das avenidas: chão de lote, sem gramado */
export const urbano = (x, z) => { if (z < -210) { const [d, , , l] = Q.ate(Q.GUIA_N, x, z); if (l < 0 && d > 17) return li((d - 17) / 3); } if (x > 1020 && z > -60) { const [d, , , l] = Q.ate(Q.EIXO_S, x, z); if (l > 0 && d > 8) return li((d - 8) / 3); } return 0; };
export function corDoChao(c, x, z, alto) {
  const h = alto(x, z), r = 13, m = (alto(x + r, z) + alto(x - r, z) + alto(x, z + r) + alto(x, z - r)) / 4, k = Math.max(-1, Math.min(1, (h - m) / 0.6 + (manchas(x / 27, z / 27) * 0.55 + manchas(x / 8 + 40, z / 8) * 0.45 - 0.5) * 2.3)), i = Math.min(1, Math.hypot(alto(x + 2, z) - alto(x - 2, z), alto(x, z + 2) - alto(x, z - 2)) / 4 / 0.22);
  c.copy(GR); if (k > 0) c.lerp(SECA, k * 0.62); else c.lerp(UMIDA, -k * 0.45); c.multiplyScalar(1.05 - 0.2 * i);
  for (const [a, b, ra, rb, g, cor, f] of Q.TERRAS) { const u = (x - a) * Math.cos(g) + (z - b) * Math.sin(g), v = -(x - a) * Math.sin(g) + (z - b) * Math.cos(g), d = Math.hypot(u / ra, v / rb); if (d < 1.25) c.lerp(T1.set(cor), f * (1 - sv((d - 0.55 - manchas(x / 4, z / 4) * 0.35) / 0.35))); }
  for (const P of [Q.BOSQUE_L, Q.BOSQUE_N]) if (x > 640 && x < 890 && z > -178 && z < 142) { const d = Q.beira(P, x, z); if (d < 3) c.lerp(FOLHA, 0.85 * sv((3 - d) / 7) * (0.7 + 0.3 * manchas(x / 5, z / 5))); }
  if (x > 790 && x < 930 && z < -140 && z > -305) { const d = Q.beira(Q.BREJO, x, z); if (d < 4) c.lerp(BREJO, 0.75 * sv((4 - d) / 8)); }
  if (h < Q.NIVEL_LAGOA + 0.5 && x < 1150) c.lerp(LAMA, sv((Q.NIVEL_LAGOA + 0.5 - h) / 0.45)); const u = urbano(x, z); if (u) c.lerp(QUINTAL, u * (0.7 + 0.3 * manchas(x / 9, z / 9))); return c;
}
const T1 = new THREE.Color();

// ─── malha do terreno: quadros de 40 m; onde o chão é liso os triângulos são grandes, onde há barranco são de 2,5 m ───
export function criarTerrenoNovo({ alto, material, nivel, baixa = () => 0 }) {
  const g = new THREE.Group(), F = FINA, N = 16, folga = [0.05, 0.08, 0.14][nivel]; g.name = 'terreno do quarteirão'; const c = new THREE.Color();
  const cestos = new Map(), feito = (P, K, I, NO) => { const q = `${Math.floor((P[0] - 580) / 120)},${Math.floor((P[2] + 390) / 120)}`; let c = cestos.get(q); if (!c) cestos.set(q, c = { P: [], K: [], I: [], NO: [] }); const b = c.P.length / 3; c.P.push(...P); c.K.push(...K); c.NO.push(...NO); for (const i of I) c.I.push(i + b); }, monta = ({ P, K, I, NO }) => { const o = new THREE.BufferGeometry(); o.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); o.setAttribute('color', new THREE.Float32BufferAttribute(K, 3)); o.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(P.length / 3 * 2), 2)); o.setIndex(I); o.setAttribute('normal', new THREE.Float32BufferAttribute(NO, 3)); o.computeBoundingSphere(); const m = new THREE.Mesh(o, material); m.receiveShadow = true; m.name = 'terreno do quarteirão'; m.userData.fatia = true; g.add(m); };
  const quadro = (x0, z0, p, n, vale) => { const P = [], K = [], I = [], NO = [], w = n + 1, y = (x, z) => alto(x, z) - 0.03 - baixa(x, z); for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) { const x = x0 + i * p, z = z0 + j * p; P.push(x, y(x, z), z); { const e = 2.5, a = alto(x - e, z) - alto(x + e, z), b = alto(x, z - e) - alto(x, z + e), l = Math.hypot(a, 2 * e, b); NO.push(a / l, 2 * e / l, b / l); } /* a luz vem da altura, não da malha: a emenda de um quadro com o outro não aparece */ corDoChao(c, x, z, alto); K.push(c.r, c.g, c.b); }
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) if (vale(x0 + i * p, z0 + j * p, p)) { const a = j * w + i; I.push(a, a + w, a + w + 1, a, a + w + 1, a + 1); } if (!I.length) return;
    const beira = [[0, 1, 0, 0], [w * n, 1, 0, 1], [0, w, 1, 0], [n, w, 1, 1]]; for (const [de, passo, , vira] of beira) { const b = P.length / 3; for (let k = 0; k <= n; k++) { const v = de + k * passo; P.push(P[v * 3], P[v * 3 + 1] - 0.5, P[v * 3 + 2]); K.push(K[v * 3], K[v * 3 + 1], K[v * 3 + 2]); NO.push(NO[v * 3], NO[v * 3 + 1], NO[v * 3 + 2]); } for (let k = 0; k < n; k++) { const s = de + k * passo, t = s + passo, [i, j] = [s % w, Math.floor(s / w)]; if (!vale(x0 + Math.min(i, n - 1) * p, z0 + Math.min(j, n - 1) * p, p)) continue; const q = [s, b + k, b + k + 1, s, b + k + 1, t]; I.push(...((passo === 1) === !!vira ? q : q.reverse())); } } feito(P, K, I, NO); }; // saia de meio metro: esconde a fresta entre quadros de malhas diferentes
  const erro = (x0, z0, k) => { let m = 0; for (let j = 0; j <= N; j++) for (let i = 0; i <= N; i++) { const u = Math.min(N - k, Math.floor(i / k) * k), v = Math.min(N - k, Math.floor(j / k) * k), a = (i - u) / k, b = (j - v) / k, h = (p, q) => alto(x0 + p * F.p, z0 + q * F.p), A = h(u, v), C = h(u + k, v + k), y = b >= a ? A * (1 - b) + h(u, v + k) * (b - a) + C * a : A * (1 - a) + h(u + k, v) * (a - b) + C * b; m = Math.max(m, Math.abs(y - h(i, j))); } return m; };
  const meu = (x, z, p) => [[0, 0], [p, 0], [0, p], [p, p]].some(([a, b]) => Q.noNovo(x + a, z + b, -1.5)), X1 = F.x0 + 14 * 40, Z1 = F.z0 + 14 * 40; // a grade fina termina em x = 1140 e z = 170
  for (let z = F.z0; z < Z1 - 1; z += N * F.p) for (let x = F.x0; x < X1 - 1; x += N * F.p) { if (![0, 10, 20, 30].some((a) => [0, 10, 20, 30].some((b) => meu(x + a, z + b, 10)))) continue; const inteiro = [0, 20].every((a) => [0, 20].every((b) => Q.noNovo(x + a, z + b, 2) && Q.noNovo(x + a + 20, z + b + 20, 2))); let k = 1; if (inteiro) for (const q of [16, 8, 4, 2]) if (erro(x, z, q) < folga) { k = q; break; } quadro(x, z, F.p * k, N / k, inteiro ? () => true : meu); }
  // em volta, até o fundo: quadros de 10 m
  const fora = (x, z, p) => (x + p > X1 || z < F.z0 || z + p > Z1) && meu(x, z, p); for (let z = LARGA.z0; z < 250; z += 80) for (let x = 740; x < 1340; x += 100) quadro(x, z, 10, 10, (a, b, p) => fora(a, b, p) && b < z + 80 && b < 260);
  for (const c of cestos.values()) monta(c); return g; // nove quadros por malha: menos chamadas de desenho
}

// ─── pisos ───
/** junta os pisos por material e guarda o contorno de cada um: serve à grama (não nasce em cima), ao pé de quem anda (altura do piso) e ao mapa */
export function criarPisos(alto) {
  const por = { asfalto: [], concreto: [], terraSolta: [], liso: [], pista: [], grama: [] }, contornos = [], C = new THREE.Color();
  const dir = (P) => P.map((p, i) => { const a = P[Math.max(0, i - 1)], b = P[Math.min(P.length - 1, i + 1)], u = b[0] - a[0], v = b[1] - a[1], l = Math.hypot(u, v) || 1; return [-v / l, u / l]; });
  const poe = (mat, T, cor) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(T, 3)); C.set(cor); g.setAttribute('color', new THREE.Float32BufferAttribute(Float32Array.from(T, (_, i) => [C.r, C.g, C.b][i % 3]), 3)); g.computeVertexNormals(); por[mat].push(g); };
  /** faixa ao longo da linha P, de d0 a d1 metros à direita dela, h acima do chão */
  const fita = (mat, P, d0, d1, h, cor, { mapa = null, saia = 0.3, risco = false, solta = 0, corta = null } = {}) => { const N = dir(P), n = risco ? 1 : Math.max(1, Math.ceil((d1 - d0) / 2.6)), L = P.map(([x, z], i) => Array.from({ length: n + 1 }, (_, k) => { const d = d0 + (d1 - d0) * k / n + (solta && (k === 0 || k === n) ? (acaso(i, k + d0) - 0.5) * solta : 0), a = x + N[i][0] * d, b = z + N[i][1] * d; return [a, alto(a, b) + h, b]; })), T = [], tri = (a, b, c) => T.push(...a, ...b, ...c);
    for (let i = 1; i < L.length; i++) { if (corta?.(P[i])) continue; const A = L[i - 1], B = L[i]; for (let k = 0; k < n; k++) { tri(A[k], B[k + 1], B[k]); tri(A[k], A[k + 1], B[k + 1]); } if (saia) for (const [k, s] of [[0, 1], [n, 0]]) { const a = A[k], b = B[k], c = [a[0], a[1] - saia, a[2]], e = [b[0], b[1] - saia, b[2]]; if (s) { tri(a, b, e); tri(a, e, c); } else { tri(a, e, b); tri(a, c, e); } } }
    if (T.length) poe(mat, T, cor); if (!risco) contornos.push({ Q: [...L.map((l) => [l[0][0], l[0][2]]), ...L.map((l) => [l[n][0], l[n][2]]).reverse()], h, mapa }); };
  /** chapa de contorno livre, em triângulos de até 2,5 m, que acompanha o chão */
  const chapa = (mat, R, h, cor, { mapa = null, max = 2.6, saia = 0.25 } = {}) => { const e = new THREE.ShapeGeometry(new THREE.Shape(R.map(([x, z]) => new THREE.Vector2(x, -z)))).toNonIndexed().attributes.position, T = [], l = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]), y = ([x, z], q = h) => [x, alto(x, z) + q, z], corta = (a, b, c) => { const A = l(a, b), B = l(b, c), D = l(c, a), M = Math.max(A, B, D); if (M <= max) return T.push(...y(a), ...y(b), ...y(c)); if (M !== A) return M === B ? corta(b, c, a) : corta(c, a, b); const m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; corta(a, m, c); corta(m, b, c); }; for (let i = 0; i < e.count; i += 3) corta(...[0, 1, 2].map((k) => [e.getX(i + k), -e.getY(i + k)]));
    if (saia) { const area = R.reduce((s, p, i) => { const q = R[(i + 1) % R.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0), V = area < 0 ? R : [...R].reverse(); V.forEach((p, i) => { const q = V[(i + 1) % V.length], n = Math.max(1, Math.ceil(l(p, q) / 2.5)); for (let k = 0; k < n; k++) { const a = [p[0] + (q[0] - p[0]) * k / n, p[1] + (q[1] - p[1]) * k / n], b = [p[0] + (q[0] - p[0]) * (k + 1) / n, p[1] + (q[1] - p[1]) * (k + 1) / n]; T.push(...y(a), ...y(a, h - saia), ...y(b, h - saia), ...y(a), ...y(b, h - saia), ...y(b)); } }); }
    poe(mat, T, cor); contornos.push({ Q: R, h, mapa }); };
  const traco = (P, d, w, h, cor, cheio = 0, vao = 0) => { if (!cheio) return fita('liso', P, d - w / 2, d + w / 2, h, cor, { risco: true, saia: 0 }); let s = 0, L = []; const solta = () => { if (L.length > 1) fita('liso', L, d - w / 2, d + w / 2, h, cor, { risco: true, saia: 0 }); L = []; }; P.forEach((p, i) => { if (i) s += Math.hypot(p[0] - P[i - 1][0], p[1] - P[i - 1][1]); if (s % (cheio + vao) < cheio) L.push(p); else solta(); }); solta(); };
  const risco = (a, b, w, h, cor = BR) => { const n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 2.5)); fita('liso', Array.from({ length: n + 1 }, (_, i) => [a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n]), -w / 2, w / 2, h, cor, { risco: true, saia: 0 }); };
  return { por, contornos, fita, chapa, traco, risco, malhas: (mats) => Object.entries(por).filter(([, L]) => L.length).map(([m, L]) => { const g = mergeGeometries(L); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(g.attributes.position.count * 2), 2)); const o = new THREE.Mesh(g, mats[m]); o.receiveShadow = true; o.name = 'piso do quarteirão: ' + m; return o; }) };
}
const denso = (P, n) => P.flatMap((p, i) => { if (!i) return [p]; const a = P[i - 1], k = Math.max(1, Math.round(Math.hypot(p[0] - a[0], p[1] - a[1]) / n)); return Array.from({ length: k }, (_, j) => [a[0] + (p[0] - a[0]) * (j + 1) / k, a[1] + (p[1] - a[1]) * (j + 1) / k]); });

export function porPisos(p) {
  const { fita, chapa, traco, risco } = p, A = CORES.asfalto, K = CORES.concreto, H = 0.09;
  // avenida do sul: ciclovia de beiras vermelhas, guia, três faixas e calçada, na mesma medida do trecho que já existe
  { const C = Q.CICLO_S.filter(([x]) => x > 699), E = Q.EIXO_S.filter(([x]) => x > 699), a = C.filter(([x]) => x < 1136);
    fita('asfalto', a, -1.95, 1.95, 0.07, CORES.ciclo, { mapa: '#5f6065' }); for (const s of [-1, 1]) traco(a, s * 1.83, 0.22, 0.082, CORES.vermelho); traco(denso(a, 1.2), 0, 0.12, 0.084, AM, 1.6, 2.4);
    fita('concreto', a, 2.2, 2.42, 0.16, GUIA); fita('asfalto', E, -5.4, 5.2, H, A, { mapa: '#8d8f94' }); fita('concreto', E, 5.2, 5.45, 0.2, GUIA); fita('concreto', E, 5.45, 7.9, 0.18, K, { mapa: '#d9cfc4', corta: ([x]) => (x > 938 && x < 958) || (x > 1066 && x < 1088) || (x > 1150 && x < 1180) });
    const D = denso(E, 1.5); for (const d of [-1.75, 1.75]) traco(D, d, 0.13, H + 0.014, BR, 3, 6); for (const d of [-5.1, 4.95]) traco(E, d, 0.14, H + 0.014, BR); }
  // avenida de lá: a pista do norte, a calçada de lá e, do lado do parque, a calçada com a ciclovia
  { const G = Q.GUIA_N.filter(([x]) => x > 738.5), D = denso(G, 1.5), P = G.filter(([x]) => x < 1030), boca = ([x]) => (x > 838 && x < 862) || (x > 1088 && x < 1102) || (x > 1148 && x < 1180);
    fita('asfalto', G, -14.65, 0, H, A, { mapa: '#8d8f94' }); fita('concreto', G, -0.02, 0.3, 0.16, GUIA, { corta: ([x]) => x > 1040 && x < 1180 }); fita('concreto', G, -17.4, -14.9, 0.17, K, { mapa: '#d9cfc4', corta: boca }); fita('concreto', G, -14.9, -14.62, 0.2, GUIA, { corta: boca }); for (const d of [-4.9, -9.8]) traco(D, d, 0.13, H + 0.014, BR, 3, 6); for (const d of [-0.3, -14.3]) traco(G, d, 0.14, H + 0.014, BR);
    fita('concreto', P, 0.32, 2.7, 0.13, 0x9b8a80, { mapa: '#d9cfc4' }); traco(P, 2.83, 0.25, 0.137, 0xa5463f); fita('asfalto', P, 2.95, 5.75, 0.12, 0x5d5b5a, { mapa: '#5f6065' }); traco(denso(P, 1.2), 4.36, 0.12, 0.134, AM, 1.6, 2.4); }
  // avenida do fundo e a alça de saída
  for (const [P, s] of [[Q.PISTA_O, 1], [Q.PISTA_L, -1]]) { const D = denso(P, 1.5); fita('asfalto', P, -3.8, 3.8, H, A, { mapa: '#8d8f94' }); for (const d of [-3.5, 3.5]) traco(P, d, 0.14, H + 0.014, BR); traco(D, 0, 0.13, H + 0.014, BR, 3, 6); for (const d of [-3.95, 3.95]) fita('concreto', P, d - 0.14, d + 0.14, 0.2, GUIA, { corta: ([, z]) => s > 0 && d < 0 && (z > -186 && z < -170 || z > -106 && z < -96 || z < -306) }); }
  fita('concreto', Q.PISTA_L, 4.1, 6.4, 0.18, K, { mapa: '#d9cfc4' }); fita('asfalto', Q.LIGA_N, -3.2, 3.2, H + 0.004, A, { mapa: '#8d8f94' }); traco(Q.LIGA_N, -2.9, 0.14, H + 0.018, BR); traco(Q.LIGA_N, 2.9, 0.14, H + 0.018, BR);
  { const o = [[1127, -12], [1141, -22], [1148.6, -33], [1155, -40], [1166, -38], [1176, -30], [1178, -14], [1160, -14], [1146, -2], [1134, 2]]; chapa('asfalto', o, H - 0.006, A, { mapa: '#8d8f94' }); }
  { const o = [[1026, -391], [1060, -377], [1090, -369], [1150, -362], [1182, -362], [1182, -392], [1060, -392]]; chapa('asfalto', o, H - 0.008, A, { mapa: '#8d8f94' }); }
  // ruas de serviço, trilhas e caminhos
  for (const [P, l] of Q.SERVICO) { fita('asfalto', P, -l / 2, l / 2, H - 0.01, 0x626268, { mapa: '#9a9ca1' }); for (const s of [-1, 1]) fita('concreto', P, s * (l / 2 + 0.1) - 0.1, s * (l / 2 + 0.1) + 0.1, 0.14, GUIA); }
  for (const [P, l] of Q.RUAS_FORA) { fita('asfalto', P, -l / 2, l / 2, H - 0.012, A, { mapa: '#a9abb0' }); for (const s of [-1, 1]) fita('concreto', P, s * (l / 2 + 1) - 1, s * (l / 2 + 1) + 1, 0.17, K, { corta: ([x, z]) => Q.ate(Q.EIXO_S, x, z)[0] < 9 || Q.ate(Q.GUIA_N, x, z)[0] < 18 }); }
  fita('terraSolta', Q.TRILHA_B, -0.8, 0.8, 0.045, TERRA, { mapa: '#f3e6cf', solta: 0.5, saia: 0.12 }); fita('terraSolta', Q.ATALHO, -0.75, 0.75, 0.045, TERRA, { mapa: '#f3e6cf', solta: 0.5, saia: 0.12 }); fita('concreto', Q.PASSEIO_N, -0.9, 0.9, 0.06, K, { mapa: '#f3e6cf' });
  // pista de aeromodelismo: asfalto claro de 7,2 m, cabeceiras mais claras (satélite); o tracejado do eixo é APROXIMADO
  { const [a, b] = Q.EIXO_AERO, E = denso([a, b], 4), m = Q.MEIA_AERO; fita('asfalto', E, -m, m, 0.07, 0x7f8084, { mapa: '#9a9ca1' }); traco(denso([a, b], 1), 0, 0.16, 0.084, BR, 3, 3); const u = [(b[0] - a[0]) / 92, (b[1] - a[1]) / 92], n = [-u[1], u[0]]; for (const [c, s] of [[a, 1], [b, -1]]) for (let k = -3; k <= 3; k++) if (k) { const o = [c[0] + n[0] * k * 0.9 + u[0] * s * 1.2, c[1] + n[1] * k * 0.9 + u[1] * s * 1.2]; risco(o, [o[0] + u[0] * s * 5, o[1] + u[1] * s * 5], 0.42, 0.084); } }
  // terreiro de terra vermelha, chão de areia dos prédios e pátio
  const roto = (R, n, k) => denso([...R, R[0]], n).slice(0, -1).map(([x, z], i) => [x + (acaso(i, k) - 0.5) * 1.6, z + (acaso(i, k + 3) - 0.5) * 1.6]);
  chapa('terraSolta', roto(Q.QUADRA_TERRA, 4, 1), 0.04, 0xa89a94, { mapa: '#c98f63', saia: 0.1 }); chapa('terraSolta', roto(Q.TERREIRO_E, 4, 2), 0.04, 0xb4b9ae, { mapa: '#dccfb4', saia: 0.1 }); chapa('concreto', Q.PATIO_ENSINO, 0.05, 0x9f9c93, { mapa: '#cfcabd' });
  { const [x, z, r] = Q.REDONDO; chapa('concreto', Array.from({ length: 30 }, (_, i) => [x + Math.cos(i / 30 * 6.28318) * r, z + Math.sin(i / 30 * 6.28318) * r]), 0.07, 0x55524e, { mapa: '#8f8a82' }); }
  // estacionamentos: vagas de 2,6 m
  for (const { q } of [...Q.LOTES, { q: Q.LOTE_FORA }]) chapa('asfalto', q, 0.075, 0x606167, { mapa: '#9a9ca1' });
  for (const { a, b } of Q.VAGAS_L.riscos) risco(a, b, 0.11, 0.089);
}
export { denso };
