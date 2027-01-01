// O que fica em pé no quarteirão do Lago dos Pedalinhos: as duas pontes, os lances de escada, os píeres, o vertedouro, postes e, por enquanto, os prédios em volume liso.
// MEDIDO: plantas pelo OpenStreetMap. PROVISÓRIO: desenho das pontes, alturas e fachadas dos prédios, quiosques e cobertura: falta foto de cada lugar.
import * as THREE from 'three';
import { V, barra, caixa, pinta } from '../taquaral/pecas.js';
import * as P from './pedalinhos-lugares.js';
import * as Q from './quarteirao-lugares.js';
import { poste, predio } from './quarteirao-pecas.js';

const { M } = P, { sv, acaso } = Q, mix = (a, b, t) => a + (b - a) * t, li = (t) => Math.max(0, Math.min(1, t));
/** altura do tabuleiro em cada metro da ponte: de uma margem à outra em reta, com um arco de leve no meio */
export const tabuleiros = (alto) => P.PONTES.map((p, i) => { const ya = alto(...p.a) + 0.1, yb = alto(...p.b) + 0.1, arco = [0.9, 0.25][i]; return (s) => { const t = li(s / p.l); return mix(ya, yb, t) + arco * Math.sin(Math.PI * t) ** 1.2; }; });
/** píer: [contorno, nível do piso] */
export const PIERES = [[M.PIER[0], P.NIVEL_LAGO + 0.5], [[[1483.3, -210.6], [1486.5, -210.6], [1486.9, -217.5], [1483.6, -216.8]], P.NIVEL_LAGO + 0.5] /* passarela da margem até ele */, [M.PIER[1].filter((_, i) => ![3, 4].includes(i)), P.NIVEL_RAIA + 0.5]];
/** lances de escada: degraus de 32 cm, na altura do barranco */
export const degraus = (alto) => P.DEGRAUS.map((d) => { const n = Math.max(4, Math.round(d.l / 0.34)), ya = alto(...d.a) + 0.06, yb = alto(...d.b) + 0.06; return { ...d, n, y: (s) => mix(ya, yb, (Math.min(n - 1, Math.max(0, Math.floor(s / d.l * n))) + 0.5) / n) }; });

const extrude = (R, y, h, cor) => { const s = new THREE.Shape(R.map(([x, z]) => new THREE.Vector2(x, -z))); return pinta(new THREE.ExtrudeGeometry(s, { depth: h, bevelEnabled: false }).rotateX(-Math.PI / 2).translate(0, y, 0), cor); };
/** retângulo que melhor abraça um contorno de quatro cantos: [x, z, comprimento, largura, giro] */
export const retangulo = (R) => { const n = R.length, [a, b, c] = [R[0], R[1], R[2]], l1 = Math.hypot(b[0] - a[0], b[1] - a[1]), l2 = Math.hypot(c[0] - b[0], c[1] - b[1]), x = R.reduce((s, q) => s + q[0], 0) / n, z = R.reduce((s, q) => s + q[1], 0) / n; return l1 >= l2 ? [x, z, l1, l2, Math.atan2(b[1] - a[1], b[0] - a[0])] : [x, z, l2, l1, Math.atan2(c[1] - b[1], c[0] - b[0])]; };

export function pecasP({ alto }) {
  const G = { concreto: [], liso: [], parede: [] }, tocos = [], luzes = [], muros = [], TAB = tabuleiros(alto), ESC = degraus(alto);
  // ── pontes: tabuleiro de tábuas, guarda-corpo dos dois lados e pilares
  P.PONTES.forEach((p, i) => { const u = (p.b[0] - p.a[0]) / p.l, v = (p.b[1] - p.a[1]) / p.l, a = -Math.atan2(v, u), em = (s, d) => [p.a[0] + u * s - v * d, p.a[1] + v * s + u * d], n = Math.round(p.l / 1.1), W = p.m, MAD = 0x8c6f52, AÇO = 0x54615a;
    for (let k = 0; k < n; k++) { const s = (k + 0.5) * p.l / n, [x, z] = em(s, 0), y = TAB[i](s), inc = Math.atan2(TAB[i](s + 0.5) - TAB[i](s - 0.5), 1); const g = new THREE.BoxGeometry(p.l / n + 0.03, 0.14, W * 2 + 0.16).rotateZ(inc).rotateY(a).translate(x, y - 0.07, z); G.liso.push(pinta(g, new THREE.Color(MAD).multiplyScalar(0.88 + 0.2 * acaso(k, 3)).getHex())); }
    for (const d of [-1, 1]) { const L = []; for (let s = 0; s <= p.l + 0.01; s += p.l / Math.round(p.l / 2.2)) { const [x, z] = em(s, d * W), y = TAB[i](s); L.push(V(x, y, z)); G.liso.push(barra(V(x, y - 0.1, z), V(x, y + 1.08, z), 0.045, AÇO, 0.04, 5)); } for (const h of [0.35, 0.7, 1.06]) for (let k = 1; k < L.length; k++) G.liso.push(barra(L[k - 1].clone().setY(L[k - 1].y + h), L[k].clone().setY(L[k].y + h), h > 1 ? 0.045 : 0.025, AÇO, h > 1 ? 0.045 : 0.025, 5)); }
    for (let s = 9; s < p.l - 4; s += 9.6) for (const d of [-1, 1]) { const [x, z] = em(s, d * (W - 0.25)), y = TAB[i](s); G.concreto.push(caixa(0.42, y - 0.14 - alto(x, z) + 0.6, 0.42, [x, (y - 0.14 + alto(x, z) - 0.6) / 2, z], 0xa9a79e, a)); } });
  // ── escadas no barranco
  for (const e of ESC) { const u = (e.b[0] - e.a[0]) / e.l, v = (e.b[1] - e.a[1]) / e.l, a = -Math.atan2(v, u); for (let k = 0; k < e.n; k++) { const s = (k + 0.5) * e.l / e.n, x = e.a[0] + u * s, z = e.a[1] + v * s; G.concreto.push(caixa(e.l / e.n + 0.03, 0.9, e.m * 2, [x, e.y(s) - 0.45, z], k % 2 ? 0xb7b3a8 : 0xaeaa9f, a)); } }
  // ── píeres de tábua sobre estacas
  for (const [R, y] of PIERES) { G.liso.push(extrude(R, y - 0.16, 0.16, 0x94775a)); for (const [x, z] of R) G.liso.push(barra(V(x, y - 2.2, z), V(x, y + 0.02, z), 0.13, 0x6f5942, 0.13, 7)); }
  // ── vertedouro debaixo da segunda ponte: soleira do lago, paredes e dissipador
  { const { x0, x1, z0, z1, topo } = P.VERTE, zc = (z0 + z1) / 2, w = z1 - z0, K = 0xa7a49a, n = 7, d = (x1 - x0 - 1) / n, h = (topo - 0.05 - P.NIVEL_RAIA) / n; G.concreto.push(caixa(1.1, 3.4, w + 1, [x0 + 0.1, topo - 1.7, zc], K)); for (let k = 0; k < n; k++) G.concreto.push(caixa(d + 0.02, 2.2, w, [x0 + 0.6 + d * (k + 0.5), topo - 0.12 - h * (k + 1) - 1.1, zc], k % 2 ? 0x8f8c81 : 0x98958a)); for (const z of [z0 - 0.3, z1 + 0.3]) for (let k = 0; k < 6; k++) { const x = mix(x0, x1 + 2, (k + 0.5) / 6), y = mix(topo + 1, P.NIVEL_RAIA + 0.9, sv(k / 5)); G.concreto.push(caixa((x1 + 2 - x0) / 6 + 0.02, y - P.NIVEL_RAIA + 2, 0.5, [x, (y + P.NIVEL_RAIA - 2) / 2, z], K)); } }
  // ── prédios, em volume liso
  const nivel = (R) => { const [x, z] = R.reduce((s, q) => [s[0] + q[0] / R.length, s[1] + q[1] / R.length], [0, 0]); return alto(x, z); }, anel = (R) => R.forEach((q, i) => muros.push([q, R[(i + 1) % R.length], '']));
  const laje = (R, h, cor, fx = 0x39464f) => { const y = nivel(R); G.parede.push(extrude(R, y - 2, h + 2, cor)); const [cx, cz] = R.reduce((s, q) => [s[0] + q[0] / R.length, s[1] + q[1] / R.length], [0, 0]), abre = (f) => R.map(([x, z]) => { const l = Math.hypot(x - cx, z - cz); return [cx + (x - cx) * (l + f) / l, cz + (z - cz) * (l + f) / l]; }); G.liso.push(extrude(abre(0.05), y + 1.1, 1.15, fx), extrude(abre(0.28), y + h - 0.15, 0.4, 0xd9d6cc)); if (h > 6) G.liso.push(extrude(abre(0.05), y + 4.5, 1.15, fx)); anel(R); };
  const reto = (R, h, parede, telha, i, o = {}) => { const [x, z, w, d, a] = retangulo(R); predio(G, [x, z, w, d, h, a, parede, telha], nivel(R), i, o); anel(R); };
  laje(M.PREDIOS.ciaei, 7.6, 0xe4e1d8); laje(M.PREDIOS.ciaeiB, 4.4, 0xdcd8cc); laje(M.PREDIOS.ciaeiC, 4.4, 0xe4e1d8); reto(M.PREDIOS.galpao, 5.6, 0xdedbd0, 0x9a9da0, 301); reto(M.PREDIOS.criancaA, 3.4, 0xe9dfca, 0xa5573d, 302); reto(M.PREDIOS.sanitarios, 3.1, 0xe9dfca, 0xa5573d, 303); reto(M.PREDIOS.criancaB, 3.6, 0xe9dfca, 0xa5573d, 304); reto(M.PREDIOS.criancaC.slice(0, 4), 3.4, 0xe9dfca, 0xa5573d, 305);
  // quiosques: só o telhado sobre pilares, com o chão livre embaixo
  for (const k of ['quiosqueA', 'quiosqueB']) { const [x, z, w, d, a] = retangulo(M.PREDIOS[k]), y = alto(x, z), c = Math.cos(a), s = Math.sin(a), g = (u, h, v) => [x + u * c - v * s, y + h, z + u * s + v * c], T = []; G.concreto.push(caixa(w, 0.3, d, g(0, 0, 0), 0xb5b1a6, -a)); for (const u of [-1, -0.33, 0.33, 1]) for (const v of [-1, 1]) { const q = g(u * (w / 2 - 0.5), 1.6, v * (d / 2 - 0.5)); G.liso.push(caixa(0.28, 3.2, 0.28, q, 0x8a6b4c, -a)); tocos.push([q[0], q[2], 0.25]); } const quad = (A, B, C, D) => T.push(...A, ...B, ...C, ...A, ...C, ...D), W = w / 2 + 0.7, D2 = d / 2 + 0.7; quad(g(-W, 3.1, D2), g(W, 3.1, D2), g(W - 1.5, 4.9, 0), g(-W + 1.5, 4.9, 0)); quad(g(W, 3.1, -D2), g(-W, 3.1, -D2), g(-W + 1.5, 4.9, 0), g(W - 1.5, 4.9, 0)); T.push(...g(-W, 3.1, -D2), ...g(-W, 3.1, D2), ...g(-W + 1.5, 4.9, 0), ...g(W, 3.1, D2), ...g(W, 3.1, -D2), ...g(W - 1.5, 4.9, 0)); const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(T, 3)); q.computeVertexNormals(); G.liso.push(pinta(q, 0xa5573d)); }
  Object.values(M.VIZINHOS).forEach((R, i) => { const [x, z] = R[0]; if (P.noNovoP(x, z, 1)) reto(R, [4.2, 6, 5, 4.6][i % 4], [0xe6dcc8, 0xd9d6cc, 0xe9dfca][i % 3], [0x9a9da0, 0xa5573d][i % 2], 320 + i); });
  // cercas do mapa: mourões e dois fios
  for (const L of [M.CERCAS.ciaei, M.CERCAS.estacionamento]) { const D = Q.emLinha(L.filter(([x, z]) => P.noNovoP(x, z, 0)), 2.6, 0, 0); D.forEach(([x, z], i) => { const y = alto(x, z); G.liso.push(barra(V(x, y - 0.2, z), V(x, y + 1.3, z), 0.045, 0xc9ccc8, 0.045, 5)); if (i && Math.hypot(D[i - 1][0] - x, D[i - 1][1] - z) < 4) { const [a, b] = D[i - 1], q = alto(a, b); for (const h of [0.45, 0.85, 1.25]) G.liso.push(barra(V(a, q + h, b), V(x, y + h, z), 0.02, 0xc9ccc8, 0.02, 4)); muros.push([[a, b], [x, z], '']); } }); }
  // ── postes
  const um = ([x, z, a], h, l, lado, f, r) => { const y = alto(x, z), g = a + lado * Math.PI / 2; poste(G, x, y, z, g, h, l, false); tocos.push([x, z, 0.3]); luzes.push(Object.assign([x + Math.cos(g) * l, y + h + 0.25, z + Math.sin(g) * l, f, r], { chao: (u, v) => alto(u, v) + 0.12 })); };
  for (const q of P.POSTES_O) um(q, 9.6, 2.6, 1, 1, 11); for (const q of P.POSTES_L) um(q, 9.6, 2.6, -1, 1, 11); for (const q of P.POSTES_P) um(q, 5.4, 0.9, -1, 0.6, 7);
  for (const [x, z, , r] of P.CIPRESTES_P) tocos.push([x, z, r * 0.7]);
  return { G, tocos, luzes, muros, TAB, ESC };
}
