// Concha Acústica (Auditório Beethoven): arco pontudo de 14 m, moldura grossa rosada por fora e branca na beira, casca preta com
// nervuras que se encontram no alto, parede branca com pilastras, janelinhas e portas, palco com degraus e arquibancada de blocos.
import * as THREE from 'three';
import { V, caixa, barra, malhaDe, juntar, pinta, matDuplo } from './pecas.js';

const PISO = 1.05, ROSA = 0xc9a9a6, ROSAC = 0xd8bdb8, BRANCO = 0xe9e4dd, PRETO = 0x17161a, NERV = 0x35333a, PEDRA = 0xb9ab96;
const PERF = [[0, 7.75], [1.4, 7.75], [2.8, 7.6], [4.6, 7.0], [6.4, 6.05], [8.2, 4.75], [9.8, 3.3], [11.2, 1.85], [12.2, 0.75], [12.85, 0]]; // altura sobre o palco → meia largura do vão
const larg = (h) => { for (let i = 1; i < PERF.length; i++) if (h <= PERF[i][0]) { const [a, b] = PERF[i - 1], [c, d] = PERF[i], k = (h - a) / (c - a); return b + (d - b) * k; } return 0; };
const ALTO = PERF.at(-1)[0], MURO = 2.75, FUNDO = 1.05; // a casca é funda como o vão é largo

// frente = +z (para a arquibancada); chão em y = 0
export function criarConcha() {
  const g = new THREE.Group(); g.name = 'concha'; const P = [];
  const q = (h, a, k = 1, dy = 0) => V(Math.cos(a) * larg(h) * k, PISO + h + dy, -Math.sin(a) * larg(h) * FUNDO * k); // a: 0 = direita, π = esquerda, pelo fundo
  // casca: por dentro preta, por fora rosada
  P.push(pinta(malhaDe((u, v) => q(MURO + (ALTO - MURO) * v, u * Math.PI), 48, 22), PRETO));
  P.push(pinta(malhaDe((u, v) => { const h = MURO * 0 + ALTO * v, w = larg(h) + 0.5; return V(Math.cos(u * Math.PI) * w, PISO + h + 0.25 * v, -Math.sin(u * Math.PI) * w * FUNDO); }, 48, 22), ROSAC));
  // nervuras de dentro (12 vãos) e de fora
  const N = 13; for (let i = 0; i <= N; i++) {
    const a = Math.PI * (0.035 + 0.93 * i / N), dir = V(Math.cos(a), 0, -Math.sin(a)), tg = V(dir.z, 0, -dir.x);
    const faixa = (dentro, w, cor, h0, h1) => { const p = (v, s, f) => { const h = h0 + (h1 - h0) * v, o = q(h, a), e = Math.min(1, larg(h) / 2.2); return o.addScaledVector(dir, f ? dentro * e : 0).addScaledVector(tg, s * w * (0.35 + 0.65 * e)); };
      P.push(pinta(malhaDe((u, v) => p(v, u * 2 - 1, 1), 1, 20), cor), pinta(malhaDe((u, v) => p(v, -1, u), 1, 20), cor), pinta(malhaDe((u, v) => p(v, 1, u), 1, 20), cor)); };
    faixa(-0.42, 0.13, NERV, MURO, ALTO - 0.7); faixa(0.85, 0.12, BRANCO, 0.4, ALTO - 0.3);
    const c = q(0, a), b = q(MURO, a); P.push(barra(c.addScaledVector(dir, -0.12), b.addScaledVector(dir, -0.12), 0.2, 0xf2eee8, 0.13, 4)); // pilastra
  }
  // parede branca do fundo, janelinhas e portas
  P.push(pinta(malhaDe((u, v) => q(MURO * v, u * Math.PI), 48, 2), BRANCO), pinta(malhaDe((u, v) => q(MURO, u * Math.PI, 1 - v * 0.04), 48, 1), 0xf5f1ea));
  for (let i = 0; i < N; i++) for (const s of [-0.22, 0.22]) {
    const a = Math.PI * (0.035 + 0.93 * (i + 0.5 + s) / N), o = q(1.35, a, 0.975), porta = [1, 6, 11].includes(i), ry = -a + Math.PI / 2 + Math.PI;
    if (porta) { if (s < 0) { const c = q(1.0, Math.PI * (0.035 + 0.93 * (i + 0.5) / N), 0.975); P.push(caixa(1.15, 2.0, 0.08, [c.x, c.y, c.z], 0xd5cfc6, Math.PI / 2 - Math.PI * (0.035 + 0.93 * (i + 0.5) / N) + Math.PI * 0 ), caixa(0.05, 1.9, 0.1, [c.x, c.y, c.z], 0x9b958c)); } }
    else P.push(caixa(0.34, 0.42, 0.08, [o.x, o.y, o.z], 0x8f7b62, Math.PI / 2 - a), caixa(0.24, 0.32, 0.11, [o.x, o.y, o.z], 0x26282c, Math.PI / 2 - a));
  }
  // moldura da frente: chapa grossa com o vão recortado
  const f = new THREE.Shape(); f.moveTo(-11.8, 0); f.lineTo(-11.2, 1.2); f.quadraticCurveTo(-5.4, 8.6, 0, ALTO + PISO + 1.35); f.quadraticCurveTo(5.4, 8.6, 11.2, 1.2); f.lineTo(11.8, 0); f.lineTo(7.75, 0); for (const [h, w] of PERF) f.lineTo(w, PISO + h); for (const [h, w] of [...PERF].reverse().slice(1)) f.lineTo(-w, PISO + h); f.lineTo(-7.75, 0); f.closePath();
  P.push(pinta(new THREE.ExtrudeGeometry(f, { depth: 1.0, bevelEnabled: false, curveSegments: 20 }).translate(0, 0, -0.35), ROSA));
  for (const l of [-1, 1]) P.push(pinta(malhaDe((u, v) => { const h = ALTO * v, w = larg(h); return V(l * (w + u * (0.62 - 0.25 * v)), PISO + h + (u ? 0.18 : 0), 0.67); }, 1, 22), 0xf0ebe4), pinta(malhaDe((u, v) => { const h = ALTO * v, w = larg(h); return V(l * w, PISO + h, 0.67 - u * 0.9); }, 1, 22), 0xf0ebe4));
  // refletor pendurado no alto
  P.push(caixa(0.7, 0.75, 0.5, [0, PISO + 10.6, 0.1], 0xcfc9b8), caixa(0.52, 0.56, 0.52, [0, PISO + 10.6, 0.14], 0xfff3c8), barra(V(0, PISO + 11, 0.1), V(0, PISO + 12.4, 0), 0.05, NERV));
  // quadros laterais (sem marca nenhuma)
  for (const l of [-1, 1]) P.push(caixa(1.25, 1.9, 0.06, [l * 9.3, 3.1, 0.72], 0x5a2f2f), caixa(1.05, 1.7, 0.08, [l * 9.3, 3.1, 0.73], 0x9c8f80), caixa(1.1, 1.0, 0.06, [l * 9.3, 1.5, 0.72], 0xe8e6e0));
  // palco e degraus em meia-lua
  for (let i = 0; i < 6; i++) { const r = 8.1 + i * 0.62, h = PISO - i * 0.175; P.push(pinta(new THREE.CylinderGeometry(r, r, h, 56, 1, false, -Math.PI / 2, Math.PI).scale(1.12, 1, 0.92).translate(0, h / 2, 0.5), i ? (i % 2 ? 0xa99a84 : PEDRA) : 0xa58a70)); }
  P.push(pinta(new THREE.CylinderGeometry(7.8, 7.8, PISO, 40, 1, false, Math.PI / 2, Math.PI).scale(1, 1, FUNDO).translate(0, PISO / 2, 0.55), 0xa58a70));
  for (const l of [-1, 1]) { for (let i = 0; i < 5; i++) P.push(barra(V(l * (12.2 + i * 0.75), 0, 1.2 + i * 0.9), V(l * (12.2 + i * 0.75), 1, 1.2 + i * 0.9), 0.035, 0x3a3a3c)); for (const y of [0.5, 1]) P.push(barra(V(l * 12.2, y, 1.2), V(l * 15.2, y, 4.8), 0.035, 0x3a3a3c)); }
  g.add(juntar(P, matDuplo));
  // arquibancada: blocos de concreto soltos, em leque, com corredores
  const BL = [], cor = new THREE.Color(); for (let f = 0; f < 17; f++) { const r = 17 + f * 1.75; for (let s = 0; s < 5; s++) { const a0 = -0.62 + s * 0.248 + 0.5 / r, a1 = -0.62 + (s + 1) * 0.248 - 0.5 / r, n = Math.max(1, Math.round((a1 - a0) * r / 1.02)); for (let k = 0; k < n; k++) BL.push([a0 + (a1 - a0) * (k + 0.5) / n, r, (a1 - a0) * r / n - 0.05]); } }
  const bl = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 0.42, 0.62).translate(0, 0.21, 0), new THREE.MeshStandardMaterial({ roughness: 0.95 }), BL.length), m = new THREE.Matrix4(), rot = new THREE.Quaternion();
  BL.forEach(([a, r, w], i) => { const t = ((i * 7919) % 97) / 97; bl.setMatrixAt(i, m.compose(V(Math.sin(a) * r, alturaArquibancada(r), Math.cos(a) * r), rot.setFromAxisAngle(V(0, 1, 0), a + (t - 0.5) * 0.03), V(w, 1, 1))); bl.setColorAt(i, cor.setHSL(0.09, 0.08 + t * 0.07, 0.62 + ((i * 31) % 17) / 90)); }); bl.castShadow = bl.receiveShadow = true; g.add(bl);
  return g;
}
export const alturaArquibancada = (r) => Math.max(0, Math.min(1, (r - 22) / 24)) * 2.6; // o gramado sobe devagar atrás das primeiras filas
export const leque = { a: 0.66, r0: 15, r1: 47 };
