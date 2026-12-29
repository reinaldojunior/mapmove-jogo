// O mapa de luz quente da noite. Fica sozinho neste arquivo, sem importar nada do parque, porque o piso, a grama e as árvores precisam dele.
import * as THREE from 'three';

// ─── luz quente das lâmpadas baixas (luzes.js): um mapa do parque visto de cima diz quanto de luz chega em cada ponto, e tudo que está ali (piso, grama, tronco, copa, banco) clareia na própria cor.
// R = luz para baixo (some acima de 1 m), G = luz para cima (vai do pé até a copa), B = altura do chão. Uma leitura de textura, só de noite; nenhuma luz de verdade a mais.
export const QUENTES = { tQ: { value: new THREE.DataTexture(new Uint8Array(4), 1, 1) }, uQ: { value: 0 } }, LQ = { x0: -72, z0: -212, w: 664, d: 364 }, MW = 1328, MH = 728;
export const QUENTES_GLSL = /* glsl */`uniform sampler2D tQ; uniform float uQ;
  vec3 quente(vec3 p) { if (uQ < 0.01) return vec3(0.0); vec2 q = (p.xz - vec2(${LQ.x0}.0, ${LQ.z0}.0)) / vec2(${LQ.w}.0, ${LQ.d}.0); if (q.x < 0.0 || q.y < 0.0 || q.x > 1.0 || q.y > 1.0) return vec3(0.0); vec4 o = textureLod(tQ, q, 0.0); float h = max(0.0, p.y - (o.b * 24.0 - 12.0)); return uQ * (vec3(1.0, 0.62, 0.3) * o.r * o.r * exp(-h * 0.9) + vec3(1.0, 0.66, 0.34) * o.g * o.g * mix(0.75, 2.0, smoothstep(0.1, 1.6, h)) * exp(-h * 0.13)); }`;
// P = [[x, z, altura do chão, raio, força, para cima?]]

export function assarQuentes(P) { const D = new Uint8Array(MW * MH * 4), k = MW / LQ.w; for (const [x, z, y, r, f, cima] of P) { const u = (x - LQ.x0) * k, v = (z - LQ.z0) * k, R = r * k; for (let j = Math.max(0, Math.floor(v - R)); j <= Math.min(MH - 1, v + R); j++) for (let i = Math.max(0, Math.floor(u - R)); i <= Math.min(MW - 1, u + R); i++) { const d = Math.hypot(i + 0.5 - u, j + 0.5 - v) / R; if (d >= 1) continue; const q = (j * MW + i) * 4, c = cima ? 1 : 0, l = f * (1 - d * d) ** 2 * (0.3 + 0.7 / (1 + 9 * d * d)); D[q + 2] = Math.round(Math.max(0, Math.min(1, (y + 12) / 24)) * 255); D[q + c] = Math.min(255, Math.round(Math.sqrt((D[q + c] / 255) ** 2 + l) * 255)); } } const t = new THREE.DataTexture(D, MW, MH); t.magFilter = t.minFilter = THREE.LinearFilter; t.needsUpdate = true; QUENTES.tQ.value = t; return t; }
