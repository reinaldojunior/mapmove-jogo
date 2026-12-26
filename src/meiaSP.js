// Meia de São Paulo: o que só esta prova tem em volta da pista.
//   árvores   uma a uma ao longo do percurso (public/mundo/meia-de-sao-paulo/arvores.json), no modelo aprovado nos 50 m da largada
//   marcos    Obelisco, Monumento às Bandeiras, Auditório, Catedral da Sé (feitos aqui, sobre o contorno do OpenStreetMap) e
//             Theatro Municipal, Copan, Altino Arantes, esquina Ipiranga × São João e Pacaembu (os da Corrida da Virada, de dia)
//   placas    só o nome das ruas e dos lugares conhecidos (o mapa traz 221 pontos: bustos, pracinhas, lojas)
// Tudo por código, sem marcas. Nada daqui é obstáculo nem muda percurso, distância, altimetria ou ranking.
import * as THREE from 'three';
import { Montador, matObra, ATERRO } from './viaduto.js';
import { materialDaCidade } from './cidade/materiais.js';
import { comEixos, montarViaduto, apoiosDoViaduto } from './ribeirao.js';
import { fatiar } from './fatiar.js';
import { criarMarcos, dentroDe } from './cidade/marcos.js';
import { montarTheatro } from './cidade/theatro.js';
import { geoArvore, geoPalmeira, texturaPalma, obelisco } from '../meia-sp-50m/parque.js';
import { textura, folhagem } from '../cenario-50m/materiais.js';

const BASE = '/mundo/meia-de-sao-paulo/', CID = '/cidade/corrida-da-virada-sp/';
export const COM_REFERENCIA = 130; // m da pista em que as árvores são as da referência (as do satélite ficam de fora)
const MARCOS_DAQUI = ['copan', 'altino', 'pacaembu'];
let pronto = null, baixando = null;

export function carregarMeiaSP() {
  if (pronto) return Promise.resolve(pronto);
  baixando ||= (async () => {
    const json = async (u) => { const r = await fetch(u); if (!r.ok) throw new Error(`${u}: ${r.status}`); return r.json(); };
    const theatro = (async () => {
      const [{ GLTFLoader }, { MeshoptDecoder }, indice] = await Promise.all([import('three/addons/loaders/GLTFLoader.js'), import('three/addons/libs/meshopt_decoder.module.js'), json(CID + 'indice.json')]);
      const f = indice.monumentos[0]; let q = null; (await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).loadAsync(CID + f.arquivo)).scene.traverse((o) => { if (o.isMesh) q = o; });
      { // telhado e cúpula de cobre oxidado (no arquivo da Virada, à noite, eles são cinza)
        const g = q.geometry, P = g.attributes.position, N = g.attributes.normal, C = g.attributes.color = g.attributes.color.clone(), e = C.array.constructor === Uint8Array ? 255 : 1; for (let i = 0; i < P.count; i++) { const [a, b, c] = [C.getX(i), C.getY(i), C.getZ(i)]; if (P.getY(i) > 15 * q.userData.porMetro && N.getY(i) > 0.12 && Math.max(a, b, c) - Math.min(a, b, c) < 0.16) C.setXYZ(i, 0.2, 0.36, 0.2); } void e;
      }
      return { ficha: f, geo: q.geometry, extras: q.userData, origem: indice.origem };
    })().catch((e) => { console.warn('theatro (fica o prédio do mapa):', e); return null; });
    const [plantas, pisos, faixas, folhas, teatro] = await Promise.all([json(BASE + 'arvores.json'), json(BASE + 'pisos.json'), json(BASE + 'faixas.json').then((f) => f.faixas), textura('/cenario-50m/verde.webp'), theatro]);
    return pronto = { plantas, pisos, faixas, folhas, teatro };
  })().finally(() => { baixando = null; });
  return baixando;
}
export const meiaSPPronta = () => pronto;

// ─── placas ───
const LUGARES = [[/^Obelisco Mausol/, 'Obelisco'], [/^Monumento às Bandeiras$/], [/^Auditório Ibirapuera$/], [/^Oca$/], [/^Centro Cultural São Paulo$/], [/^Catedral da Sé$/], [/^Praça da Sé$/], [/^Convento São Francisco$/, 'Largo São Francisco'], [/^Viaduto do Chá$/], [/^Teatro Municipal/, 'Theatro Municipal'],
  [/^Galeria do Rock$/], [/^Praça da República$/], [/^Edifício Copan$/], [/^Edifício Itália$/], [/^Praça Marechal Deodoro$/], [/^Memorial da América Latina$/], [/^MUSEU DO FUTEBOL$/, 'Museu do Futebol'], [/^Praça Charles Miller$/]];
const SEM_PLACA = /arena|shell|ipiranga s/i;
export function placasDaMeiaSP(lista, livre = () => true) {
  const vistos = new Set(), out = [];
  for (const p of lista) {
    let nome = p.nome;
    if (p.tipo === 'ponto') { const l = LUGARES.find(([r]) => r.test(nome)); if (!l) continue; nome = l[1] || nome; } else if (SEM_PLACA.test(nome) || !livre(p.s)) continue;
    const k = p.tipo + nome; if (vistos.has(k) || out.some((o) => Math.abs(o.s - p.s) < (o.lado === p.lado ? 45 : 12))) continue;
    vistos.add(k); out.push({ ...p, nome });
  }
  return out;
}

// ─── marcos feitos aqui ───
const cor = (h, k = 1) => new THREE.Color(h).multiplyScalar(k);
// contorno em volta da origem (x = lado, z = para dentro), em anéis [y, escala ou meia largura]
function prisma(M, [x, z], lados, aneis, c, topo = true) {
  const p = (i, r, y) => { const a = (i + 0.5) / lados * Math.PI * 2; return [x + Math.cos(a) * r, y, z + Math.sin(a) * r]; };
  for (let j = 1; j < aneis.length; j++) for (let i = 0; i < lados; i++) { const [y0, r0] = aneis[j - 1], [y1, r1] = aneis[j], k = aneis[j][2] || c; M.quad(p(i, r0, y0), p(i, r1, y1), p(i + 1, r1, y1), p(i + 1, r0, y0), k); }
  if (topo) { const [y, r] = aneis.at(-1); if (r > 0.05) for (let i = 0; i < lados; i++) M.tri([x, y, z], p(i + 1, r, y), p(i, r, y), c); }
}
const caixa = (M, x0, x1, y0, y1, z0, z1, c) => M.caixa([(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], [1, 0], (x1 - x0) / 2, (y1 - y0) / 2, (z1 - z0) / 2, c);
// janela ou porta em ogiva numa parede: eixo 'x' (parede de frente, z fixo) ou 'z' (parede do lado, x fixo)
function ogiva(M, eixo, fixo, c, y, w, h, tinta) {
  const P = (u, v) => (eixo === 'x' ? [c + u, y + v, fixo] : [fixo, y + v, c + u]), n = 5, L = [[-w, 0], [w, 0], [w, h * 0.68]]; for (let i = 1; i <= n; i++) L.push([w * Math.cos(i / n * Math.PI / 2) ** 0.8, h * (0.68 + 0.32 * Math.sin(i / n * Math.PI / 2))]);
  for (let i = n - 1; i >= 0; i--) L.push([-w * Math.cos(i / n * Math.PI / 2) ** 0.8, h * (0.68 + 0.32 * Math.sin(i / n * Math.PI / 2))]);
  for (let i = 1; i < L.length - 1; i++) M.tri(P(...L[0]), P(...L[i]), P(...L[i + 1]), tinta);
}
// Catedral da Sé: neogótica, 108 m de comprimento; torres de 92 m na frente, cúpula de cobre no cruzeiro. x = lado, z = da porta para o altar
export function catedral() {
  const M = new Montador(), P = cor(0xcdb48e), E = cor(0xa88f6c), J = cor(0x2a2f38), T = cor(0x5fa088), V = cor(0x55a98f), esc = cor(0xd8ccb4); // granito claro e cobre oxidado
  for (let i = 0; i < 6; i++) caixa(M, -24 + i * 0.5, 24 - i * 0.5, i * 0.35 - 2, i * 0.35 + 0.35, -11 + i * 1.2, 0, esc);
  caixa(M, -20, 20, -2, 17, 8, 104, P); caixa(M, -9.5, 9.5, 17, 30, 6, 100, P); caixa(M, -23, 23, -2, 27, 54, 74, P); // naves laterais, nave central e transepto
  for (const [x0, x1, z0, z1, y, h, ao] of [[-10, 10, 6, 100, 30, 9, 'z'], [-23.5, 23.5, 54, 74, 27, 9, 'x']]) { // telhados de duas águas
    const a = ao === 'z' ? [[x0, y, z0], [x0, y, z1], [0, y + h, z1], [0, y + h, z0], [x1, y, z0], [x1, y, z1]] : [[x0, y, z0], [x1, y, z0], [x1, y + h, 64], [x0, y + h, 64], [x0, y, z1], [x1, y, z1]];
    M.quad(a[0], a[1], a[2], a[3], T); M.quad(a[4], a[3], a[2], a[5], T); M.tri(a[0], a[3], a[4], P); M.tri(a[1], a[5], a[2], P);
  }
  for (const l of [-1, 1]) {
    for (let z = 16; z < 102; z += 8.6) if (z < 52 || z > 76) { caixa(M, l > 0 ? 20 : -22, l > 0 ? 22 : -20, -2, 15, z - 0.8, z + 0.8, E); prisma(M, [l * 21, z], 4, [[15, 1.3], [19.5, 0]], E); ogiva(M, 'z', l * 20.06, z + 4.3, 4, 1.5, 9, J); ogiva(M, 'z', l * 9.56, z + 4.3, 19.5, 1.3, 8, J); }
    ogiva(M, 'z', l * 23.06, 64, 4, 4, 18, J);
    // torres: base, sineira com janelões, cantos em agulha e flecha
    const x = l * 14.5; caixa(M, x - 6.2, x + 6.2, -2, 40, 0, 12.4, P); caixa(M, x - 5.5, x + 5.5, 40, 60, 0.7, 11.7, P); for (const y of [16.5, 28, 40]) caixa(M, x - 6.5, x + 6.5, y, y + 0.8, -0.3, 12.7, E);
    for (const [a, b] of [[-5.6, 0.6], [5.6, 0.6], [-5.6, 11.8], [5.6, 11.8]]) prisma(M, [x + a, b], 6, [[-2, 1.3], [60, 1.1], [68, 0]], E); prisma(M, [x, 6.2], 8, [[60, 5.2], [64, 4.6]], P); prisma(M, [x, 6.2], 8, [[64, 4.6], [92, 0]], V);
    for (const [y, h] of [[4, 9], [19, 7.5], [43, 14]]) for (const o of y > 40 ? [-2.3, 2.3] : [0]) { const z = y > 40 ? 0.64 : -0.06, xl = y > 40 ? 5.56 : 6.26, w = y > 40 ? 1.4 : 1.7; ogiva(M, 'x', z, x + o, y, w, h, J); ogiva(M, 'z', x + xl, 6.2 + o, y, w, h, J); ogiva(M, 'z', x - xl, 6.2 + o, y, w, h, J); }
  }
  caixa(M, -8.3, 8.3, -2, 33, 1.6, 8, P); M.tri([-8.3, 33, 1.6], [0, 42, 1.6], [8.3, 33, 1.6], P); M.quad([-8.3, 33, 1.6], [-8.3, 33, 8], [0, 42, 8], [0, 42, 1.6], T); M.quad([8.3, 33, 1.6], [0, 42, 1.6], [0, 42, 8], [8.3, 33, 8], T); // frente entre as torres
  for (const [w, h, z, c] of [[4.6, 13.4, 1.5, E], [3.9, 12.2, 1.44, esc], [3.1, 11, 1.38, J]]) ogiva(M, 'x', z, 0, 0.2, w, h, c); // portal em camadas
  for (const [r, z, c] of [[5.1, 1.52, E], [4.4, 1.46, J]]) for (let i = 0; i < 20; i++) { const a = i / 20 * 6.2832, b = (i + 1) / 20 * 6.2832; M.tri([0, 23, z], [Math.cos(a) * r, 23 + Math.sin(a) * r, z], [Math.cos(b) * r, 23 + Math.sin(b) * r, z], c); }
  for (let i = 0; i < 12; i++) { const a = i / 12 * 6.2832, d = [-Math.sin(a) * 0.14, Math.cos(a) * 0.14], q = (r, s) => [Math.cos(a) * r + d[0] * s, 23 + Math.sin(a) * r + d[1] * s, 1.38]; M.quad(q(0.8, -1), q(4.4, -1), q(4.4, 1), q(0.8, 1), esc); } // rosácea
  prisma(M, [0, 64], 8, [[27, 14], [33, 14], [33.6, 13.2], [45, 13.2], [45.8, 14, E]], P); for (let i = 0; i < 8; i++) { const a = (i + 1) / 8 * 6.2832; prisma(M, [Math.cos(a + 0.39) * 13.9, 64 + Math.sin(a + 0.39) * 13.9], 6, [[30, 1], [49, 0.9], [54, 0]], E); }
  prisma(M, [0, 64], 16, [[45.8, 13], ...[1, 2, 3, 4, 5, 6].map((i) => [45.8 + Math.sin(i / 6.6 * Math.PI / 2) * 15, Math.cos(i / 6.6 * Math.PI / 2) * 13]), [62, 1.9], [66, 1.7], [72, 0]], V);
  prisma(M, [0, 100], 8, [[-2, 9.5], [30, 9.5]], P); prisma(M, [0, 100], 8, [[30, 10], [38, 0.2]], V); return M.geometria();
}
// Monumento às Bandeiras: rampa de granito, dois cavaleiros na frente, fila de gente puxando e a canoa atrás. x = lado, z = da frente para trás
export function bandeiras() {
  const M = new Montador(), G = cor(0x9b948b), S = cor(0x7c756c), C = cor(0xc98f68); let sem = 7; const r = () => { sem = sem * 16807 % 2147483647; return sem / 2147483647; };
  caixa(M, -10, 10, -1.5, 0.35, -27, 27, C); caixa(M, -7.4, 7.4, 0.35, 0.9, -25, 25, C); M.quad([-4.6, 0.9, 24], [4.6, 0.9, 24], [4.6, 3.6, -20], [-4.6, 3.6, -20], G); M.quad([-4.6, 0.9, 24], [-4.6, 3.6, -20], [-4.6, 0.9, -20], [-4.6, 0.9, 24], S); M.quad([4.6, 0.9, 24], [4.6, 0.9, -20], [4.6, 3.6, -20], [4.6, 0.9, 24], S); M.quad([-4.6, 0.9, -20], [-4.6, 3.6, -20], [4.6, 3.6, -20], [4.6, 0.9, -20], S);
  const piso = (z) => 3.6 - (z + 20) / 44 * 2.7, membro = (a, b, r0, r1, c = G) => { const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], A = new THREE.Vector3(...d).normalize(), U = new THREE.Vector3(Math.abs(A.y) > 0.9 ? 1 : 0, Math.abs(A.y) > 0.9 ? 0 : 1, 0).cross(A).normalize(), W = A.clone().cross(U), n = 6, p = (o, q, i) => { const t = i / n * 6.2832; return [o[0] + (U.x * Math.cos(t) + W.x * Math.sin(t)) * q, o[1] + (U.y * Math.cos(t) + W.y * Math.sin(t)) * q, o[2] + (U.z * Math.cos(t) + W.z * Math.sin(t)) * q]; }; for (let i = 0; i < n; i++) M.quad(p(a, r0, i), p(a, r0, i + 1), p(b, r1, i + 1), p(b, r1, i), c); };
  const cabeca = (x, y, z, q = 0.42) => prisma(M, [x, z], 6, [[y - q, q * 0.5], [y - q * 0.4, q], [y + q * 0.5, q * 0.95], [y + q * 1.1, q * 0.3]], G);
  for (const x of [-2.2, 2.2]) { const z = -16, y = piso(z); // cavalo e cavaleiro
    membro([x, y + 3.4, z + 2.6], [x, y + 3.6, z - 2], 1.15, 1.2); membro([x, y + 3.8, z - 1.8], [x, y + 6, z - 3.6], 1.0, 0.6); membro([x, y + 5.9, z - 3.3], [x, y + 4.9, z - 5], 0.6, 0.34); for (const [a, b] of [[-0.7, -1.8], [0.7, -1.8], [-0.7, 2.3], [0.7, 2.3]]) membro([x + a, y - 0.2, z + b], [x + a, y + 3.2, z + b], 0.32, 0.5, S);
    membro([x, y + 4.2, z + 0.3], [x, y + 7, z + 0.1], 0.75, 0.62); cabeca(x, y + 7.7, z, 0.5); for (const l of [-1, 1]) { membro([x + l * 0.9, y + 4.4, z + 0.1], [x + l * 1.2, y + 2.2, z - 0.4], 0.36, 0.26); membro([x + l * 0.6, y + 6.7, z], [x + l * 0.5, y + 5.4, z - 1.6], 0.24, 0.2); } }
  for (let f = 0; f < 11; f++) for (const x of [-2.4, 0, 2.4]) { const z = -9 + f * 2.2 + r() * 0.7, y = piso(z), inc = 0.7 + r() * 0.5, a = 3.4 + r() * 0.7, X = x + r() * 0.6 - 0.3; if (f > 7 && !x) continue; // gente inclinada, puxando
    for (const l of [-1, 1]) membro([X + l * 0.34, y, z + l * 0.6 + 0.4], [X + l * 0.2, y + a * 0.48, z], 0.28, 0.34, S); membro([X, y + a * 0.45, z], [X, y + a * 0.86, z - inc * 0.6], 0.48, 0.55); cabeca(X, y + a, z - inc * 0.8); membro([X + 0.4, y + a * 0.8, z - inc * 0.5], [X + 0.5, y + a * 0.62, z - 1.7], 0.2, 0.17); }
  { const z = 13, y = piso(z) + 1.6, n = 10, p = (t, l, h) => [l * 1.5 * Math.sin(Math.PI * Math.min(1, 0.12 + t * 0.88)) ** 0.6, y + h + 1.4 * (2 * t - 1) ** 2, z - 5 + t * 14]; for (let i = 0; i < n; i++) for (const l of [-1, 1]) { const a = i / n, b = (i + 1) / n; M.quad(p(a, l * 0.4, -1), p(b, l * 0.4, -1), p(b, l, 0.6), p(a, l, 0.6), G); M.quad(p(a, 0, -1.1), p(b, 0, -1.1), p(b, l * 0.4, -1), p(a, l * 0.4, -1), S); } } // canoa
  return M.geometria();
}
// Auditório Ibirapuera: cunha branca (baixa na frente, 23 m atrás) com a marquise vermelha. p: cantos [NE, NO, SO, SE] no jogo; y: chão
function auditorio(p, y) {
  const M = new Montador(), B = cor(0xf4f1ea), S = cor(0xcfccc4), R = cor(0xc9372a), [NE, NO, SO, SE] = p, s = ([x, z], h) => [x, y + h, z], H = 23, h = 4.5, le = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
  for (const [a, b, ha, hb, c] of [[SE, NE, h, H, S], [NE, NO, H, H, B], [NO, SO, H, h, S], [SO, SE, h, h, B]]) M.quad(s(a, -3), s(b, -3), s(b, hb), s(a, ha), c); M.quad(s(SO, h), s(SE, h), s(NE, H), s(NO, H), B);
  const c = le(SO, SE, 0.55), d = Math.hypot(SE[0] - SO[0], SE[1] - SO[1]), u = [(SE[0] - SO[0]) / d, (SE[1] - SO[1]) / d], meio = le(NE, NO, 0.5), f = [c[0] - meio[0], c[1] - meio[1]], fl = Math.hypot(...f), n = [f[0] / fl, f[1] / fl], q = (i, l) => { const w = 4 - i * 0.28, o = i * 1.5; return [c[0] + n[0] * o + u[0] * w * l, y + 3.4 + Math.sin(i / 8 * Math.PI) * 1.2 + i * 0.35, c[1] + n[1] * o + u[1] * w * l]; };
  for (let i = 0; i < 8; i++) M.quad(q(i, -1), q(i, 1), q(i + 1, 1), q(i + 1, -1), R); return M.geometria();
}

// Pacaembu por dentro: arquibancada em ferradura, pista e campo no nível da praça. A borda de cima acompanha o muro (zona), a de baixo a pista
const DEGRAU = 17.6; // o muro do modelo é desenhado no nível da rua de cima; a fachada da praça fica isto abaixo (src/cidade/marcos.js)
export function arquibancada(zona) {
  const M = new Montador(), A = cor(0xb9b3a8), B = cor(0x8f8a82), V = cor(0x3f8a3c), V2 = cor(0x4a9a45), L = cor(0xf2f2ea), T = cor(0xc9784e), PI = cor(0xd8c8a8), c = [11, 4], Y = 3.2, topo = DEGRAU + 10.6, n = 72;
  const raio = (a, p) => { const d = [Math.cos(a), Math.sin(a)]; let m = 1e9; p.forEach((q, i) => { const w = p[(i + 1) % p.length], e = [w[0] - q[0], w[1] - q[1]], k = d[0] * e[1] - d[1] * e[0]; if (Math.abs(k) < 1e-9) return; const f = [q[0] - c[0], q[1] - c[1]], s = (f[0] * e[1] - f[1] * e[0]) / k, u = (f[0] * d[1] - f[1] * d[0]) / k; if (s > 0 && u >= -1e-6 && u <= 1 + 1e-6) m = Math.min(m, s); }); return m; };
  const oval = (m) => { const o = []; for (let i = 0; i < 40; i++) { const a = i / 40 * 6.2832, s = Math.sin(a); o.push([c[0] + Math.cos(a) * (40 + m), c[1] + s * (38 + m) + Math.sign(s) * 30]); } return o; }, dentroOval = oval(9), P = (a, r, y) => [c[0] + Math.cos(a) * r, y, c[1] + Math.sin(a) * r], ri = (a) => raio(a, dentroOval), re = (a) => Math.max(ri(a) + 1, raio(a, zona) - 0.8);
  for (let i = 0; i < n; i++) { const a = i / n * 6.2832, b = (i + 1) / n * 6.2832, F = 9; for (let j = 0; j < F; j++) { const q = (x, k) => ri(x) + (re(x) - ri(x)) * k / F, y0 = Y + 1.4 + (topo - Y - 1.4) * j / F, y1 = Y + 1.4 + (topo - Y - 1.4) * (j + 1) / F, k = i % 6 ? A : B; M.quad(P(a, q(a, j), y0), P(b, q(b, j), y0), P(b, q(b, j + 0.75), y0), P(a, q(a, j + 0.75), y0), k); M.quad(P(a, q(a, j + 0.75), y0), P(b, q(b, j + 0.75), y0), P(b, q(b, j + 1), y1), P(a, q(a, j + 1), y1), B); }
    M.quad(P(a, ri(a), Y), P(b, ri(b), Y), P(b, ri(b), Y + 1.4), P(a, ri(a), Y + 1.4), PI); M.tri([c[0], Y, c[1]], P(b, ri(b), Y), P(a, ri(a), Y), T); }
  const ret = (x0, x1, z0, z1, y, k) => M.quad([c[0] + x0, y, c[1] + z0], [c[0] + x0, y, c[1] + z1], [c[0] + x1, y, c[1] + z1], [c[0] + x1, y, c[1] + z0], k), ln = (x0, x1, z0, z1) => ret(x0, x1, z0, z1, Y + 0.16, L);
  for (let i = 0; i < 12; i++) ret(-34, 34, -52.5 + i * 8.75, -43.75 + i * 8.75, Y + 0.08, i % 2 ? V : V2); for (const x of [-34, 34]) ln(x - 0.2, x + 0.2, -52.5, 52.5); for (const z of [-52.5, 0, 52.5]) ln(-34, 34, z - 0.2, z + 0.2); for (const s of [-1, 1]) { ln(-20, 20, s * 36 - 0.2, s * 36 + 0.2); for (const x of [-20, 20]) ln(x - 0.2, x + 0.2, Math.min(s * 36, s * 52.5), Math.max(s * 36, s * 52.5)); }
  for (let i = 0; i < 24; i++) { const p = (k, q) => [c[0] + Math.cos(k / 24 * 6.2832) * q, Y + 0.16, c[1] + Math.sin(k / 24 * 6.2832) * q]; M.quad(p(i, 9), p(i, 9.4), p(i + 1, 9.4), p(i + 1, 9), L); } return M.geometria();
}

const SE = { lugar: [-23.5508257, -46.6341557], fundo: [-23.551741, -46.6345994], meia: 24, comp: 112 };
const BAND = { a: [-23.5798791, -46.660874], b: [-23.580224, -46.6605001] };
const OBEL = [[-23.5846939, -46.6547355], [-23.58475, -46.6546888], [-23.5847862, -46.6547406], [-23.5847301, -46.6547873]];

// Praça Charles Miller (chegada): esplanada asfaltada em leve subida até a fachada do estádio, com o morro só dos lados. eixo: do arco ao estádio
const PRACA = [[-23.544577, -46.664901], [-23.545326, -46.664832], [-23.545993, -46.664773], [-23.546589, -46.664705], [-23.546859, -46.664685], [-23.547121, -46.664813], [-23.547274, -46.665028], [-23.547337, -46.665293], [-23.547256, -46.665616], [-23.547049, -46.665842], [-23.546796, -46.66593], [-23.546417, -46.66591], [-23.545001, -46.66593]];
// Praça da Sé (ladrilho); no Centro só estas duas praças são ajardinadas de verdade: República e Ramos de Azevedo
const PRACA_DA_SE = [[-23.54996, -46.634059], [-23.549817, -46.63356], [-23.550156, -46.63308], [-23.551333, -46.632991], [-23.55165, -46.633307], [-23.551307, -46.63373], [-23.55099, -46.633981], [-23.550703, -46.634116]];
const JARDINS = [[-23.5434, -46.6427], [-23.5458, -46.6378]], CENTRO = [6850, 9900];
const VALE = [[-23.547414, -46.636897], [-23.546242, -46.63831]]; // Viaduto do Chá, da Líbero Badaró ao Theatro
const EIXO_PRACA = [[-23.545434, -46.665342], [-23.547346, -46.665342]];
const sstep = (v, a, b) => { const k = Math.min(1, Math.max(0, (v - a) / (b - a))); return k * k * (3 - 2 * k); };
function longeDe(x, z, p) { if (dentroDe(x, z, p)) return 0; let m = 1e9; for (let i = 0, j = p.length - 1; i < p.length; j = i++) { const [ax, az] = p[j], dx = p[i][0] - ax, dz = p[i][1] - az, k = Math.min(1, Math.max(0, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1))); m = Math.min(m, Math.hypot(ax + dx * k - x, az + dz * k - z)); } return m; }

// tinta de faixa gasta: branco com falhas miúdas e trilha de pneu (3 m por repetição), para o asfalto aparecer por baixo
export function tintaGasta() {
  const N = 512, cv = document.createElement('canvas'), g = cv.getContext('2d'); cv.width = cv.height = N; let k = 7; const r = () => (k = (k * 16807) % 2147483647) / 2147483647;
  g.fillStyle = 'rgba(255,255,255,0.93)'; g.fillRect(0, 0, N, N); g.globalCompositeOperation = 'destination-out';
  const mancha = (x, y, q, a) => { g.fillStyle = `rgba(0,0,0,${a})`; for (const dx of [-N, 0, N]) for (const dy of [-N, 0, N]) { if (x + dx < -q || x + dx > N + q || y + dy < -q || y + dy > N + q) continue; g.beginPath(); g.arc(x + dx, y + dy, q, 0, 6.2832); g.fill(); } };
  for (let i = 0; i < 26; i++) mancha(r() * N, r() * N, 18 + r() * 42, 0.05 + r() * 0.07); for (let i = 0; i < 2600; i++) mancha(r() * N, r() * N, 0.5 + r() * 1.5, 0.25 + r() * 0.5);
  for (let i = 0; i < 16; i++) { let x = r() * N, y = r() * N, a = r() * 6.28; for (let j = 0; j < 26; j++) { mancha(x, y, 0.8 + r(), 0.7); a += (r() - 0.5) * 1.1; x = (x + Math.cos(a) * 3 + N) % N; y = (y + Math.sin(a) * 3 + N) % N; } }
  const t = new THREE.CanvasTexture(cv); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}

// ─── árvores em pedaços de 80 m, com três níveis de folha pela distância ───
const LADO = 80, NIVEIS = [{ perto: 85, meio: 190, longe: 420 }, { perto: 60, meio: 150, longe: 340 }, { perto: 0, meio: 110, longe: 240 }];
const uTempo = { value: 0 };

export function criarMeiaSP({ scene, pista, mundo, nivel = 0, maos = [] }) {
  const dados = pronto, grupo = new THREE.Group(), soltar = [], L = (p) => { const q = pista.paraLocal(...p); return [q.x, q.z]; }; grupo.name = 'meia-sp'; let piso = null, xP = 1e9, zP = 1e9, blocos = [], copas = [], cadeia = 0, xA = 1e9, zA = 1e9, material = null;
  const altura = (x, z) => mundo.altura(x, z), marcos = criarMarcos({ pista, altura, ids: MARCOS_DAQUI, aberto: true });
  const f0 = L(SE.lugar), f1 = L(SE.fundo), ls = Math.hypot(f1[0] - f0[0], f1[1] - f0[1]), sz = [(f1[0] - f0[0]) / ls, (f1[1] - f0[1]) / ls], b0 = L(BAND.a), b1 = L(BAND.b), lb = Math.hypot(b1[0] - b0[0], b1[1] - b0[1]), bz = [(b1[0] - b0[0]) / lb, (b1[1] - b0[1]) / lb], ob = OBEL.map(L), oc = [ob.reduce((t, p) => t + p[0], 0) / 4, ob.reduce((t, p) => t + p[1], 0) / 4], au = dados.plantas.auditorio.map(L);
  const ret = ([x, z], [fx, fz], w, de, ate) => [[-w, de], [w, de], [w, ate], [-w, ate]].map(([a, b]) => [x - fz * a + fx * b, z + fx * a + fz * b]);
  const T = dados.teatro && (() => { const o = L(dados.teatro.origem), f = dados.teatro.ficha; return { O: { x: o[0], z: o[1] }, zona: ret([o[0] + f.origem[0], o[1] + f.origem[1]], f.v, 24, -3, 90) }; })();
  const zonas = [ret(f0, sz, SE.meia, -12, SE.comp), ret(b0, bz, 11, -3, lb + 3), ret(oc, [1, 0], 9, -9, 9), au, ...(T ? [T.zona] : [])].map((p) => ({ p, c: [Math.min(...p.map((q) => q[0])), Math.min(...p.map((q) => q[1])), Math.max(...p.map((q) => q[0])), Math.max(...p.map((q) => q[1]))] }));
  const ocupa = (x, z, folga = 0) => zonas.some(({ p, c }) => x > c[0] - folga && z > c[1] - folga && x < c[2] + folga && z < c[3] + folga && (dentroDe(x, z, p) || folga > 0 && [[folga, 0], [-folga, 0], [0, folga], [0, -folga]].some(([a, b]) => dentroDe(x + a, z + b, p)))) || marcos.ocupa(x, z);
  const praca = PRACA.map(L), [e0, e1] = EIXO_PRACA.map(L), le = Math.hypot(e1[0] - e0[0], e1[1] - e0[1]), ez = [(e1[0] - e0[0]) / le, (e1[1] - e0[1]) / le], estadio = marcos.itens.find((q) => q.id === 'pacaembu'), perfil = []; let nivelEstadio = 0;
  const roda = (c, r) => Array.from({ length: 28 }, (_, i) => [c[0] + Math.cos(i / 28 * 6.2832) * r, c[1] + Math.sin(i / 28 * 6.2832) * r]), ladrilhos = [PRACA_DA_SE.map(L), roda(oc, 27), ret(b0, bz, 16, -8, lb + 8)];
  const pal = dados.plantas.palmeiras.slice(0, 10).map(([a, b]) => L([a, b])), ip = pal[0], iq = pal.at(-1), il = Math.hypot(iq[0] - ip[0], iq[1] - ip[1]), ilha = ret(ip, [(iq[0] - ip[0]) / il, (iq[1] - ip[1]) / il], 7, -10, il + 10); // ilha das palmeiras imperiais: pedra portuguesa
  // o relevo do satélite espalhava o morro das laterais por cima da esplanada e do campo
  function nivelarPraca() {
    for (let i = 0; i <= 24; i++) { const t = le * i / 24, x = e0[0] + ez[0] * t, z = e0[1] + ez[1] * t; perfil.push(Math.min(...[-20, 0, 20].map((b) => mundo.alturaBase(x - ez[1] * b, z + ez[0] * b)))); } nivelEstadio = perfil[24];
    // vale do Anhangabaú debaixo do Viaduto do Chá: desce o mesmo que a tabela dos tabuleiros diz para a pista (pista.vale), e some a ~230 m dela
    const va = L(VALE[0]), vb = L(VALE[1]), lv = Math.hypot(vb[0] - va[0], vb[1] - va[1]), vz = [(vb[0] - va[0]) / lv, (vb[1] - va[1]) / lv], desce = (x, z) => { const t = (x - va[0]) * vz[0] + (z - va[1]) * vz[1], q = Math.abs((x - va[0]) * vz[1] - (z - va[1]) * vz[0]); return t <= 0 || t >= lv || q > 230 || !pista.vale ? 0 : 8 * Math.min(sstep(t, 0, 42), sstep(lv - t, 0, 72)) * (1 - sstep(q, 130, 230)); };
    const c = [...praca, ...estadio.zona], cx = [Math.min(...c.map((p) => p[0])) - 24, Math.max(...c.map((p) => p[0])) + 24], cz = [Math.min(...c.map((p) => p[1])) - 24, Math.max(...c.map((p) => p[1])) + 24];
    mundo.nivelar((x, z, h) => {
      h -= desce(x, z);
      if (x < cx[0] || x > cx[1] || z < cz[0] || z > cz[1]) return h; const k = 1 - sstep(Math.min(longeDe(x, z, praca), longeDe(x, z, estadio.zona)), 0, 22); if (k <= 0) return h;
      const t = Math.min(24, Math.max(0, ((x - e0[0]) * ez[0] + (z - e0[1]) * ez[1]) / le * 24)), i = Math.min(23, Math.floor(t)), n = perfil[i] + (perfil[i + 1] - perfil[i]) * (t - i); return h + (n - h) * k * sstep(pista.pertoDe(x, z, 60)?.dist ?? 60, 7, 16);
    });
  }
  const por = (geo, mat, nome, o = {}) => { const m = new THREE.Mesh(geo, mat); m.name = nome; m.castShadow = m.receiveShadow = true; Object.assign(m, o); grupo.add(m); soltar.push(geo); return m; };
  function plantar(livre) {
    copas = []; const mapa = new Map(), folhas = folhagem(dados.folhas, uTempo, 0.3), tronco = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95 }), prof = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: dados.folhas, alphaTest: 0.45, side: THREE.DoubleSide }); soltar.push(folhas, tronco, prof);
    let sem = 21; const r = () => { sem = sem * 16807 % 2147483647; return sem / 2147483647; }; let n = 0;
    for (const [la, lo, raio] of dados.plantas.arvores) {
      const [x, z] = L([la, lo]), pp = pista.pertoDe(x, z, 120), d = pp?.dist ?? 99, R = Math.min(raio * 1.12, (d - (pp && pista.elevacao(pp.s) > 2 ? 8.4 : 4.6)) / 0.95); // ao lado de tabuleiro, nem por cima da calçada
      // a copa pode passar por cima da calçada, nunca da faixa de corrida
      if (d < 7.9 || R < 1.7 || ocupa(x, z, 1) || !livre(x, z, 0.4)) continue;
      const k = `${Math.floor(x / LADO)},${Math.floor(z / LADO)}`; if (!mapa.has(k)) mapa.set(k, []); mapa.get(k).push({ x, z, y: altura(x, z), k: R / 4, h: Math.max(R / 4, Math.min(1.15, raio / 4)) * (0.92 + r() * 0.22), g: r() * 6.28, tom: r() }); copas.push({ x, z, r: R, h: 5.6 * Math.max(R / 4, Math.min(1.15, raio / 4)) }); n++;
    }
    const G = [geoArvore(1, nivel ? 90 : 150, nivel ? 1.35 : 1.1), geoArvore(4, 36, 1.85), geoArvore(5, 14, 2.7)], m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), UP = new THREE.Vector3(0, 1, 0), v = new THREE.Vector3(), e = new THREE.Vector3(), c = new THREE.Color(); for (const g of G.flat()) soltar.push(g);
    for (const lista of mapa.values()) {
      const b = { x: lista.reduce((t, a) => t + a.x, 0) / lista.length, z: lista.reduce((t, a) => t + a.z, 0) / lista.length, ms: [] };
      b.ms = G.map(([gf, gt], j) => [gf, gt].map((g, t) => { const m = new THREE.InstancedMesh(g, t ? tronco : folhas, lista.length); m.name = t ? 'troncos' : 'folhas'; m.castShadow = j < 2 && !(j && t); m.receiveShadow = !j; if (!t) m.customDepthMaterial = prof; m.visible = false;
        lista.forEach((a, i) => { m.setMatrixAt(i, m4.compose(v.set(a.x, a.y, a.z), q.setFromAxisAngle(UP, a.g), e.set(a.k, a.h, a.k))); if (!t) m.setColorAt(i, c.setRGB(0.5 + a.tom * 0.26, 0.68 + (a.tom * 7 % 1) * 0.22, 1.3 + (a.tom * 13 % 1) * 0.9)); }); m.computeBoundingSphere(); m.matrixAutoUpdate = false; grupo.add(m); return m; })); blocos.push(b);
    }
    const [gc, gt] = geoPalmeira(), tp = texturaPalma(), mp = new THREE.MeshStandardMaterial({ map: tp, vertexColors: true, alphaTest: 0.4, side: THREE.DoubleSide, roughness: 0.7 }), P = dados.plantas.palmeiras.map(([la, lo, h]) => [...L([la, lo]), h / 10]).filter(([x, z]) => pista.pertoDe(x, z).dist > 7.9); soltar.push(gc, gt, tp, mp); // palmeiras imperiais da ilha da largada
    if (P.length) for (const [g, mat] of [[gc, mp], [gt, tronco]]) { const m = new THREE.InstancedMesh(g, mat, P.length); P.forEach(([x, z, h], i) => m.setMatrixAt(i, m4.compose(v.set(x, altura(x, z), z), q.setFromAxisAngle(UP, i * 1.7), e.set(h, h, h)))); m.castShadow = true; m.computeBoundingSphere(); grupo.add(m); }
    return n;
  }
  return {
    grupo, ocupa, marcos, nivelarPraca, 
    // piso em vez de grama: esplanadas, volta dos marcos e, no Centro, tudo o que não é jardim
    calcados: () => { const o = [praca, ...ladrilhos, ilha, ...zonas.filter((_, i) => i !== 1 && i !== 2).map((q) => q.p)]; for (let s = CENTRO[0]; s < Math.min(CENTRO[1], pista.total); s += 90) { const q = pista.em(s); o.push([[q.x - 170, q.z - 170], [q.x + 170, q.z - 170], [q.x + 170, q.z + 170], [q.x - 170, q.z + 170]]); } return o; },
    verde: (p) => { const cx = p.reduce((t, q) => t + q[0], 0) / p.length, cz = p.reduce((t, q) => t + q[1], 0) / p.length, q = pista.pertoDe(cx, cz, 260); if (!q || q.dist > 250 || q.s < CENTRO[0] || q.s > CENTRO[1]) return true; return JARDINS.some((j) => dentroDe(...L(j), p)); },
    // janela fina do piso: imagem de 512 m em volta do corredor, redesenhada quando ele anda. grosso: mapa do chão calçado (fachadas.js, mapaCalcado)
    pisoFino(grosso, verdes, aguas) {
      const LADO_J = 512, N = nivel >= 2 ? 512 : 1024, cv = document.createElement('canvas'), g = cv.getContext('2d'); cv.width = cv.height = N; piso?.tex.dispose();
      const tex = new THREE.CanvasTexture(cv); tex.flipY = false; tex.generateMipmaps = false; tex.minFilter = tex.magFilter = THREE.LinearFilter; tex.colorSpace = THREE.NoColorSpace;
      const COR = ['#f00', '#0f0', '#00f', '#ff0'], cx = (p, f = 0) => [Math.min(...p.map((q) => q[0])) - f, Math.min(...p.map((q) => q[1])) - f, Math.max(...p.map((q) => q[0])) + f, Math.max(...p.map((q) => q[1])) + f], D = dados.pisos, F = [];
      const area = (cor, p) => F.push({ cor, p, c: cx(p) }), linha = (cor, w, p) => F.push({ cor, w, p, c: cx(p, w) }); // na ordem do desenho
      for (const p of verdes) area('#000', p); area('#f00', praca); for (const [k, p] of D.areas) if (k !== 2) area(COR[k], p.map(L)); area('#0f0', ladrilhos[0]); area('#0f0', ladrilhos[2]);
      for (const p of verdes) { const m = [p.reduce((s, q) => s + q[0], 0) / p.length, p.reduce((s, q) => s + q[1], 0) / p.length]; if (dentroDe(...m, praca)) { area('#000', p); linha('#0f0', 2.6, [...p, p[0]]); } } // ilhas da Praça Charles Miller, com a beira de ladrilho
      for (const [k, w, p] of D.linhas) linha(COR[k], w, p.map(L)); for (const [k, p] of D.areas) if (k === 2) area(COR[k], p.map(L)); area('#0f0', ladrilhos[1]); linha('#00f', 1.4, [...ladrilhos[1], ladrilhos[1][0]]); for (const p of aguas) area('#000', p);
      const info = new THREE.Vector4(1e9, 1e9, LADO_J, LADO_J), peq = document.createElement('canvas'), [X, Z, W0] = grosso.info, e = W0 / grosso.W, n = Math.ceil(LADO_J / e) + 2; peq.width = peq.height = n;
      piso = { tex, pintar(x, z) {
        const j0 = Math.floor((x - LADO_J / 2 - X) / e), i0 = Math.floor((z - LADO_J / 2 - Z) / e), x0 = X + j0 * e, z0 = Z + i0 * e, k = N / LADO_J, im = new ImageData(n, n); info.x = x0; info.y = z0;
        for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const a = i0 + i, b = j0 + j, q = (i * n + j) * 4; im.data[q] = a >= 0 && b >= 0 && a < grosso.H && b < grosso.W ? grosso.dados[a * grosso.W + b] : 0; im.data[q + 3] = 255; }
        peq.getContext('2d').putImageData(im, 0, 0); g.setTransform(1, 0, 0, 1, 0, 0); g.imageSmoothingEnabled = true; g.drawImage(peq, 0, 0, n * e * k, n * e * k); g.setTransform(k, 0, 0, k, -x0 * k, -z0 * k); g.lineJoin = g.lineCap = 'round';
        for (const f of F) { if (f.c[0] > x0 + LADO_J || f.c[2] < x0 || f.c[1] > z0 + LADO_J || f.c[3] < z0) continue; g.beginPath(); f.p.forEach((q, i) => (i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]))); if (f.w) { g.strokeStyle = f.cor; g.lineWidth = f.w; g.stroke(); } else { g.closePath(); g.fillStyle = f.cor; g.fill('evenodd'); } }
        tex.needsUpdate = true;
      } }; xP = 1e9; return { uPiso: { value: tex }, uPisoInfo: { value: info } };
    }, get arvores() { return cadeia; }, get copas() { return copas; },
    // faixas de pedestre no lugar das do mapa (scripts/meia-sp/faixas.py): listras de 38 cm no sentido da rua, atravessadas de guia a guia, e a linha
    // de retenção antes delas. Na pista da prova ficam entre as duas linhas azuis; debaixo do elevado, na rua de baixo. piso(x, z) = altura da rua
    faixas(piso, mat) {
      const pos = [], uv = [], idx = [], naProva = [], COMP = 3.4, V = 3;
      // retângulo de d0 a d1 (atravessado) e de a0 a a1 (no sentido da rua), em pedaços que seguem a ladeira. Se um canto não tem rua, não sai
      const risca = (ponto, d0, d1, a0, a1) => {
        const v = [], n = a1 - a0 > 1 ? 3 : 1; for (let i = 0; i <= n; i++) for (const d of [d0, d1]) { const q = ponto(a0 + (a1 - a0) * i / n, d); if (!q) return; v.push(q); }
        for (let i = 2; i < v.length; i++) if (Math.abs(v[i][1] - v[i - 2][1]) > 0.35) return;
        const o = pos.length / 3; v.forEach((q) => { pos.push(...q); uv.push(q[0] / V, q[2] / V); }); for (let i = 0; i < n; i++) { const k = o + i * 2; idx.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); }
      };
      // uma listra a cada 66,5 cm, contando do meio da rua: assim elas caem em cima do tracejado (no meio, ou a 1,33 m nas ruas de três faixas)
      const listras = (ponto, meia) => { const n = Math.floor((meia - 0.19) / 0.665); for (let i = -n; i <= n; i++) risca(ponto, i * 0.665 - 0.19, i * 0.665 + 0.19, -COMP / 2, COMP / 2); };
      for (const [X, Z, ux, uz, larg, mao] of dados.faixas) {
        const [x, z] = mundo.deDados(X, Z), [x1, z1] = mundo.deDados(X + ux, Z + uz), tx = x1 - x, tz = z1 - z, p = pista.pertoDe(x, z, 20), e = p && pista.em(p.s);
        if (p && p.dist < 5 && pista.elevacao(p.s) < 1.5 && Math.abs(Math.sin(e.ang) * tx - Math.cos(e.ang) * tz) > 0.9) {
          if (p.s < 25 || p.s > pista.total - 25 || naProva.some((s) => Math.abs(s - p.s) < 14)) continue; const reta = [-7, 7].every((k) => Math.cos(pista.em(p.s + k).ang - e.ang) > 0.97); if (!reta) continue;
          naProva.push(p.s); const ponto = (a, d) => { const q = pista.em(p.s + a); return [q.x + Math.cos(q.ang) * d, q.y + 0.075, q.z + Math.sin(q.ang) * d]; };
          listras(ponto, 3.3); risca(ponto, -3.3, 3.3, -COMP / 2 - 1.6, -COMP / 2 - 1.25); continue;
        }
        const ponto = (a, d) => { const px = x + tx * a - tz * d, pz = z + tz * a + tx * d, y = piso(px, pz), k = pista.pertoDe(px, pz, 12); return y == null || k && k.dist < 7.7 && pista.elevacao(k.s) < 1.5 ? null : [px, y + 0.02, pz]; }, m = larg / 2 - 0.35;
        listras(ponto, m); const r = COMP / 2 + 1.25; if (mao) risca(ponto, -m, m, -r - 0.35, -r); else { risca(ponto, 0.15, m, -r - 0.35, -r); risca(ponto, -m, -0.15, r, r + 0.35); }
      }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(pos.map((_, i) => +(i % 3 === 1)), 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx);
      const m = new THREE.Mesh(g, mat), grupoF = new THREE.Group(); m.receiveShadow = true; m.name = 'faixas-de-pedestre'; grupoF.add(m); return fatiar(grupoF, 240);
    },
    // árvore da mata do satélite: fora da faixa em que as árvores são as da referência
    semMata: (x, z) => (pista.pertoDe(x, z, COM_REFERENCIA)?.dist ?? 999) < COM_REFERENCIA || ocupa(x, z, 2),
    cobrePredio: (pts) => { const cx = pts.reduce((t, q) => t + q[0], 0) / pts.length, cz = pts.reduce((t, q) => t + q[1], 0) / pts.length; return ocupa(cx, cz) || pts.filter(([x, z]) => ocupa(x, z)).length >= pts.length * 0.5 || marcos.cobrePredio(pts); },
    montar(livre) {
      material = materialDaCidade(nivel); marcos.montar(material); grupo.add(marcos.grupo); if (estadio.malha) { estadio.malha.position.y = nivelEstadio + 0.1 + DEGRAU; por(arquibancada(estadio.zona.map(([x, z]) => [x - estadio.x, z - estadio.z])), matObra, 'arquibancada').position.set(estadio.x, nivelEstadio, estadio.z); estadio.malha.updateMatrix(); estadio.malha.updateMatrixWorld(true); } for (const q of marcos.itens) if (q.malha) { const l = q.malha.geometry.attributes.aLuz; if (l) for (let i = 0; i < l.count; i++) l.setXYZ(i, 0, 0, 0); q.malha.castShadow = true; } // de dia: sem refletor na fachada
      if (T) { const t = montarTheatro({ ...dados.teatro, O: T.O, altura, material, qualidade: nivel }); grupo.add(t); }
      const giro = ([fx, fz]) => Math.atan2(fx, fz), pes = (p) => p.map(([x, z]) => altura(x, z));
      por(catedral(), matObra, 'catedral-da-se', {}).position.set(f0[0], Math.max(...pes(ret(f0, sz, 16, -4, 20))), f0[1]); grupo.children.at(-1).rotation.y = giro(sz);
      { const c = [(b0[0] + b1[0]) / 2, (b0[1] + b1[1]) / 2]; por(bandeiras(), matObra, 'bandeiras').position.set(c[0], altura(...c), c[1]); grupo.children.at(-1).rotation.y = giro(bz); }
      { const y = altura(...oc), g = obelisco({ x: oc[0], f: -oc[1], y: y + 1.2, giro: Math.atan2(ob[1][0] - ob[0][0], ob[1][1] - ob[0][1]), h: 72 }); grupo.add(g); const M = new Montador(); caixa(M, -9, 9, -2, 0.6, -9, 9, cor(0xd8cdb6)); caixa(M, -7.4, 7.4, 0.6, 1.25, -7.4, 7.4, cor(0xe4dac4)); const m = por(M.geometria(), matObra, 'base-obelisco'); m.position.set(oc[0], y, oc[1]); m.rotation.y = g.rotation.y; }
      { const M = new Montador(), c = cor(0xd9cbb0), t = cor(0xeee4d0), muro = (p, h, e = 0.25) => { for (let i = 1; i < p.length; i++) { const [a, b] = [p[i - 1], p[i]], d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / d * e, nz = (b[0] - a[0]) / d * e, ya = altura(...a), yb = altura(...b), P = (q, y, s) => [q[0] + nx * s, y, q[1] + nz * s]; for (const s of [-1, 1]) M.quad(P(a, ya - 0.6, s), P(b, yb - 0.6, s), P(b, yb + h, s), P(a, ya + h, s), c); M.quad(P(a, ya + h, -1), P(b, yb + h, -1), P(b, yb + h, 1), P(a, ya + h, 1), t); } };
        for (const p of Object.values(dados.pisos.muros || {})) muro(p.map(L), 1.5); const R = roda(oc, 38.5); muro(R.slice(2, 13), 0.9); muro(R.slice(15, 27), 0.9); muro(roda(oc, 27.3).concat([roda(oc, 27.3)[0]]), 0.35); por(M.geometria(), matObra, 'muros-obelisco'); }
      // outra mão dos viadutos Rio Branco e Pacaembu, na mesma altura do tabuleiro da prova (scripts/meia-sp/maos.py tira a rua dela do chão)
      for (const v of maos) {
        const pts = []; for (let i = 1; i < v.p.length; i++) { const [a, b] = [v.p[i - 1], v.p[i]]; for (const t of [0, 0.34, 0.67]) pts.push(mundo.deDados(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t)); }
        const P = comEixos(pts.map(([x, z]) => ({ x, z }))), w = v.larg / 2, perto = (x, z) => pista.pertoDe(x, z, 40)?.dist ?? 99;
        if (!v.alto && P.some((p) => perto(p.x, p.z) > 30)) continue; // a distância curta não passa ali
        for (const p of P) { const c = [-w, 0, w].map((d) => altura(p.x + p.rx * d, p.z + p.rz * d)); p.chao = Math.max(...c); p.chaoMin = Math.min(...c); p.y = v.alto ? 0 : Math.max(pista.em(pista.pertoDe(p.x, p.z, 40).s).y, p.chao + 0.06); p.h = p.y - p.chaoMin; }
        if (v.alto) { const Lv = P.at(-1).s, a = P[0].chao, b = P.at(-1).chao; for (const p of P) { p.y = Math.max(a + (b - a) * p.s / Lv + v.alto * sstep(Math.min(p.s, Lv - p.s), 0, 42), p.chao + 0.06); p.h = p.y - p.chaoMin; } } // viaduto ao lado da prova: sobe e desce nas próprias pontas
        let v0 = P.findIndex((p) => p.h > ATERRO), v1 = P.length - 1 - [...P].reverse().findIndex((p) => p.h > ATERRO); if (v0 < 0) continue; v0 = Math.max(1, v0); v1 = Math.min(P.length - 2, v1);
        const t = { P, larg: v.larg, v0, v1, umaMao: true }; t.apoios = apoiosDoViaduto(t, { perto, livre: () => true }); montarViaduto(t, (m, mat) => por(m.geometria(), mat, 'viaduto-outra-mao'));
      }
      por(auditorio(au, Math.min(...pes(au)) + 0.2), matObra, 'auditorio'); cadeia = plantar(livre); scene.add(grupo);
    },
    atualizar(x, z, t = 0) {
      uTempo.value = t; if (piso && Math.hypot(x - xP, z - zP) > 100) { xP = x; zP = z; piso.pintar(x, z); }
      if (Math.hypot(x - xA, z - zA) < 6) return; xA = x; zA = z; const q = NIVEIS[Math.min(2, nivel)]; marcos.atualizar(x, z);
      for (const b of blocos) { const d = Math.hypot(b.x - x, b.z - z), n = d < q.perto ? 0 : d < q.meio ? 1 : d < q.longe ? 2 : 3; if (n === b.n) continue; b.n = n; b.ms.forEach((par, j) => par.forEach((m) => { m.visible = j === n; })); }
    },
    descartar() { grupo.removeFromParent(); grupo.traverse((o) => { if (o.isInstancedMesh) o.dispose(); }); for (const s of soltar) if (s !== dados.folhas) s.dispose?.(); marcos.descartar(); piso?.tex.dispose(); material?.userData.descartar?.(); blocos = []; }
  };
}
