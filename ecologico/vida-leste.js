// Vida no quarteirão do velódromo (pedido do dono, 01/01/2027, "vida no parque", nada para apertar): torcida na arquibancada durante as provas, patos e capivaras na lagoa, gente a pé e
// ciclistas de capacete nos caminhos. Quem anda é a mesma gente do resto do parque (taquaral/povo.js): ela só ganha mais caminhos, então o peso não muda.
// NOSSO: quantas pessoas, onde cada uma senta, os bichos e por onde passeiam.
import * as THREE from 'three';
import { trilha } from '../taquaral/trilhas.js';
import { curvaAv } from './entorno.js';
import * as Q from './quarteirao-lugares.js';
import { ARQ, ESCADAS_A, VELO, doVelo } from './velodromo-lugares.js';
import { ponto } from './pista-conta.js';
import { criarCapivaras } from './capivaras.js';
import { criarPatos } from './patos.js';
import { ESPELHO_L } from './lago.js';

const li = (a, b, x) => Math.max(a, Math.min(b, x)), sv = (t) => { t = li(0, 1, t); return t * t * (3 - 2 * t); }, { acaso } = Q, longe = (P, x, z) => Q.ate(P, x, z)[0];

// ─── por onde a gente anda: [caminho, quanto cada um fica para a direita do meio] ───
export const CALCADA_ACESSO = Q.paralela(Q.denso2(Q.ACESSO, 1.5), (Q.CALCADA_A[0] + Q.CALCADA_A[1]) / 2).filter((_, i, L) => Q.temCalcadaA(Q.denso2(Q.ACESSO, 1.5)[i]) && i < L.length);
export const A_PE = [[Q.TRILHA_B, 0.42], [Q.ATALHO.slice(0, -2), 0.4], [Q.PASSEIO_N, 0.55], [Q.PASSEIO_S, 0.55], [Q.ANEL, 0.6], [CALCADA_ACESSO, 0.4]];
export const DE_BICI = [[[...Array.from({ length: 14 }, (_, i) => [600 + i * 6.6, curvaAv(600 + i * 6.6) + 1.95]), ...Q.CICLO_S.slice(1)], 0.9], [Q.ACESSO.slice(2, -2), 1.5]];
/** põe os caminhos novos na roda do povo; quem nasce e quem anda continua sendo por conta dele */
export function abrirCaminhos(povo) { const poe = (L, onde) => { for (const [p, fora] of L) { const t = Object.assign(trilha({ p, fechado: false }), { fora }); for (let s = 3; s < t.L; s += 6) onde.push({ t, s, x: t.x[s], z: t.z[s] }); } }; poe(A_PE, povo.amostras.PE); poe(DE_BICI, povo.amostras.CICLO); }

// ─── arquibancada ───
export const LUGARES_TORCIDA = [132, 66, 30]; // só com prova; fora dela a arquibancada fica vazia
const PESSOAS = ['f001', 'm019', 'f013', 'm007', 'f022', 'm002', 'f012', 'cm012', 'm026', 'f006', 'm012', 'f014', 'm006', 'cf001'], CORES = [0xd93434, 0xf0b428, 0x2a78cf, 0x2a9d62, 0xef8426, 0x7e4cba, 0xf4f1ea, 0xe0588f, 0x20a6a6, 0x39424e, 0x9a5b34, 0x8fc1e3];
/** [u, fila, vaga]: turmas de duas a cinco pessoas lado a lado, mais cheio embaixo e no meio, com as escadas livres */
export function assentos(quantos) {
  const livre = (u) => u > ARQ.u0 + 0.5 && u < ARQ.u1 - 0.5 && !ESCADAS_A.some(([a, b]) => u > a - 0.45 && u < b + 0.45), ocupado = new Set(), L = [], P = 0.68;
  for (let n = 0; L.length < quantos && n < 4000; n++) { const fila = Math.floor(8 * acaso(n, 1) ** 1.12), meio = (acaso(n, 2) * 0.72 + acaso(n, 3) * 0.28 - 0.5) * 50 + 1, turma = 2 + Math.floor(acaso(n, 4) * 4), i0 = Math.round((meio - ARQ.u0) / P); for (let k = 0; k < turma && L.length < quantos; k++) { const i = i0 + k, u = ARQ.u0 + i * P + (fila % 2) * 0.2, c = fila * 1000 + i; if (!livre(u) || ocupado.has(c)) continue; ocupado.add(c); L.push([u + (acaso(c, 5) - 0.5) * 0.14, fila, c]); } }
  return L;
}
/** quanto a torcida está animada, de 0 a 1, pelo momento da prova (S de pista-conta.js ou pista-provas.js) */
export function animo(S) {
  if (!S) return 0; if (S.fase === 'conta') return 0.3; if (S.fase === 'fim') return S.tFim < 9 ? 1 : 0.45; const V = S.P?.voltas || 0, falta = V ? V - S.voltas : 9;
  return Math.max(S.t < 5 ? 0.85 - S.t * 0.1 : 0, falta <= 1 ? 0.75 : falta === 2 && V > 3 ? 0.42 : 0.16);
}
/** quem passa na frente levanta quem está ali perto: [u, força] de cada ciclista na reta da arquibancada */
export const passando = (S) => (S && S.fase !== 'conta' ? S.grupo.filter((C) => !C.fora && C.v > 4).map((C) => [ponto(C.d, C.e), C.v]).filter(([p]) => p.v > 0).map(([p, v]) => [p.u, Math.min(1, v / 11)]) : []);

export function criarTorcida({ nivel = 0 }) {
  const ang = Math.atan2(...(() => { const a = doVelo(0, 1), b = doVelo(0, 0); return [b[0] - a[0], b[1] - a[1]]; })()), eixoY = new THREE.Vector3(0, 1, 0), G = new THREE.Quaternion(), W = new THREE.Vector3(), E = new THREE.Vector3(), tela = new THREE.Frustum(), M4 = new THREE.Matrix4(), bola = new THREE.Sphere(new THREE.Vector3(), 1.3);
  const gente = assentos(LUGARES_TORCIDA[nivel]).map(([u, fila, c], i) => { const id = PESSOAS[(i * 5 + fila * 3) % 14], s = id === 'cm012' || id[0] === 'm' ? 'm_' : 'f_', crianca = id[0] === 'c', gesto = acaso(c, 6), esc = crianca ? 0.86 : 0.96 + acaso(c, 7) * 0.07;
    return { id, u, fila, senta: 1, clipe: s + 'sit_chair_idle_relaxed_01', clipe2: s + (gesto < 0.55 ? 'cheer_02' : gesto < 0.88 ? 'claphands_01' : 'wave_01'), mistura: 0, k: 0, limiar: 0.06 + 0.92 * acaso(c, 8), demora: acaso(c, 9) * 0.5, vel: 0.85 + acaso(c, 10) * 0.28, fase: acaso(c, 11), cor: new THREE.Color(CORES[Math.floor(acaso(c, 12) * 12)]), giro: (acaso(c, 13) - 0.5) * 0.3 - li(-0.35, 0.35, u * 0.012), esc, sobe: crianca ? 0.2 : 0, m: new THREE.Matrix4(), feito: -1, det: 1 }; });
  const poe = (p) => { if (p.feito === p.k) return; p.feito = p.k; const k = sv(p.k), v = ARQ.v0 + p.fila * ARQ.passo + 0.27 - 0.5 * k, y = ARQ.frente + ARQ.alto * p.fila - 0.03 + p.sobe * (1 - k); const [x, z] = doVelo(p.u, v); p.x = x; p.z = z; p.y = VELO.nivel + y; p.m.compose(W.set(x, p.y, z), G.setFromAxisAngle(eixoY, ang + p.giro), E.setScalar(p.esc)); p.mistura = k; }; // em pé: um palmo à frente, no degrau em que já tinha o pé
  for (const p of gente) poe(p); const meio = doVelo(1, 35), lugar = { x: meio[0], z: meio[1], forca: 0 };
  return { gente, lugar, /** quem aparece agora, pronto para o desenho do povo */ quem(dt, S, modo, cam) {
    const longe = [165, 130, 95][nivel], d0 = Math.hypot(meio[0] - cam.position.x, meio[1] - cam.position.z), prova = S && modo !== 'livre', a = prova ? animo(S) : 0, passa = prova ? passando(S) : []; lugar.forca += ((prova ? 0.3 + 0.7 * a : 0) - lugar.forca) * Math.min(1, dt * 1.5); if (d0 > longe || !prova) return [];
    tela.setFromProjectionMatrix(M4.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse)); const L = [], n = gente.length;
    for (let i = 0; i < n; i++) { const p = gente[i]; let q = a; for (const [u, f] of passa) q = Math.max(q, a + 0.55 * f * (1 - Math.abs(u - p.u) / 10)); const quer = q > p.limiar; p.espera = quer === p.queria ? Math.max(0, (p.espera || 0) - dt) : p.demora; p.queria = quer; if (!p.espera) p.k = li(0, 1, p.k + (quer ? 1 : -0.7) * dt * 1.9); poe(p);
      const d = Math.hypot(p.x - cam.position.x, p.z - cam.position.z); if (d < 1.2) continue; bola.center.set(p.x, p.y + 0.9, p.z); if (!tela.intersectsSphere(bola)) continue; p.det = d < [13, 7, 4][nivel] ? 0 : 1; L.push(p); }
    return L; } };
}

// ─── capivaras na língua de grama da lagoa (o lugar é de verdade, a família é inventada) ───
export const RECANTO_L = [655.5, -94.6], FAMILIA_L = [[0, 0, 1, 'deitada'], [3.1, 0.7, 0.95, 'pasta'], [0.9, 1.5, 0.42, 'pasta'], [0, 0, 0.9, 'nada'], [-2.6, 0.5, 0.38, 'pasta'], [-4.2, -0.9, 0.9, 'pasta']];
export const RODA_L = { x: 652, z: -106.6, a: 11, b: 2.6, v: 0.55 }; // por onde nada a que está na água
export const podeCapivara = (x, z) => Math.hypot(x - RECANTO_L[0], z - RECANTO_L[1]) < 16 && Q.beira(Q.LAGOA, x, z) > 0.55 && longe(Q.TRILHA_B, x, z) > 3.2 && !Q.MOITAS_L.some(([a, b, r]) => Math.hypot(a - x, b - z) < r * 0.6 + 0.6);

export function criarVidaLeste({ novo, povo, loader, nivel = 0 }) {
  const g = new THREE.Group(); g.name = 'vida do quarteirão'; abrirCaminhos(povo); povo.outroChao((x, z) => (novo.dentro(x, z) ? novo.piso(x, z) : null));
  const torcida = criarTorcida({ nivel }), esteira = { x: 0, z: 0, a: 0, v: 0, t: 2 }, capivaras = criarCapivaras({ solo: novo.piso, livre: podeCapivara, loader, nivel, recanto: RECANTO_L, familia: FAMILIA_L.slice(0, [6, 5, 3][nivel]), agua: novo.nivelDaAgua, roda: RODA_L, esteira }), patos = criarPatos({ agua: novo.nivelDaAgua, dentro: (x, z) => Q.beira(Q.LAGOA, x, z), piso: novo.piso, nivel, camada: ESPELHO_L, extras: [esteira] });
  g.add(capivaras.g, patos.g); return { g, torcida, capivaras, patos, lugar: torcida.lugar, atualizar(dt, J, cam, noite, pista) { capivaras.atualizar(dt, J, cam); patos.atualizar(dt, J, cam, noite); povo.mais = torcida.quem(dt, pista?.S, pista?.modo, cam); } };
}
