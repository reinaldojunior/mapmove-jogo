// O mapa de luz quente da noite. Fica sozinho neste arquivo, sem importar nada do parque, porque o piso, a grama e as árvores precisam dele (de fora só vêm as medidas do velódromo).
import * as THREE from 'three';
import { VELO } from './velodromo-lugares.js';

// ─── refletores do velódromo (velodromo-luz.js): quatro torres, a linha azul da mureta e a luz dos três ciclistas, em conta direta, sem mapa. uV = força; uVc = onde está cada ciclista e a força dele
export const VELODROMO_ACESO = { uV: { value: 0 }, uVc: { value: [new THREE.Vector4(), new THREE.Vector4(), new THREE.Vector4()] } };
const n3 = (v) => v.toFixed(3), REFLETOR_GLSL = /* glsl */`uniform float uV; uniform vec4 uVc[3];
  vec3 refletor(vec3 p) { if (uV < 0.01) return vec3(0.0); vec2 q = p.xz - vec2(${n3(VELO.x)}, ${n3(VELO.z)}); if (dot(q, q) > 9000.0) return vec3(0.0); q = vec2(q.x * ${n3(Math.cos(VELO.a))} + q.y * ${n3(Math.sin(VELO.a))}, q.y * ${n3(Math.cos(VELO.a))} - q.x * ${n3(Math.sin(VELO.a))});
    float d = length(vec2(max(0.0, abs(q.x) - ${n3(VELO.reta)}), q.y)) - ${n3(VELO.raio)}, h = p.y - ${n3(VELO.nivel)}; vec2 a = abs(q); vec4 x2 = vec4(a.x - 46.5, a.x + 46.5, a.x - 46.5, a.x + 46.5), y2 = vec4(a.y - 28.6, a.y - 28.6, a.y + 28.6, a.y + 28.6), r2 = x2 * x2 + y2 * y2 + (16.0 - h) * (16.0 - h);
    vec3 l = vec3(0.21, 0.24, 0.3) * dot(1.0 / (1.0 + r2 / 700.0), vec4(1.0)) * (1.0 - smoothstep(3.0, 24.0, d)) * (1.0 - smoothstep(8.0, 17.0, h)); float b = d - 7.0; l += vec3(0.04, 0.26, 1.0) * 1.1 * exp(-b * b * 0.5) * exp(-max(0.0, h - 5.5));
    for (int i = 0; i < 3; i++) { vec3 k = p - uVc[i].xyz; l += uVc[i].w * (i == 0 ? vec3(0.1, 0.8, 1.0) : i == 1 ? vec3(1.0, 0.5, 0.08) : vec3(1.0, 0.15, 0.5)) * 2.2 * exp(-dot(k, k) * 0.28); } return uV * l; }`;

// ─── luz quente das lâmpadas baixas (luzes.js): um mapa do parque visto de cima diz quanto de luz chega em cada ponto, e tudo que está ali (piso, grama, tronco, copa, banco) clareia na própria cor.
// R = luz para baixo (some acima de 1 m), G = luz para cima (vai do pé até a copa), B = altura do chão. Uma leitura de textura, só de noite; nenhuma luz de verdade a mais.
export const QUENTES = { ...VELODROMO_ACESO, tQ: { value: new THREE.DataTexture(new Uint8Array(4), 1, 1) }, uQ: { value: 0 } }, LQ = { x0: -72, z0: -212, w: 664, d: 364 }, MW = 1328, MH = 728;
// o quarteirão do velódromo (x > 592) é uma segunda folha, embaixo da primeira na mesma textura: nenhuma leitura a mais
export const LQ2 = { x0: 592, z0: -212, w: 560, d: 216 }; const MH2 = LQ2.d * 2, MT = MH + MH2;
export const QUENTES_GLSL = /* glsl */`uniform sampler2D tQ; uniform float uQ; ${REFLETOR_GLSL}
  vec2 folhaQ(vec2 p) { bool l = p.x > ${LQ2.x0}.0; vec2 q = l ? (p - vec2(${LQ2.x0}.0, ${LQ2.z0}.0)) / vec2(${LQ2.w}.0, ${LQ2.d}.0) : (p - vec2(${LQ.x0}.0, ${LQ.z0}.0)) / vec2(${LQ.w}.0, ${LQ.d}.0); if (q.x < 0.0 || q.y < 0.0 || q.x > 1.0 || q.y > 1.0) return vec2(-1.0); return l ? vec2(q.x * ${n3(LQ2.w * 2 / MW)}, (q.y * ${MH2}.0 + ${MH}.0) / ${MT}.0) : vec2(q.x, q.y * ${(MH / MT).toFixed(6)}); }
  vec3 quente(vec3 p) { vec3 f = p.x > ${LQ2.x0}.0 ? refletor(p) : vec3(0.0); if (uQ < 0.01) return f; vec2 q = folhaQ(p.xz); if (q.x < 0.0) return f; vec4 o = textureLod(tQ, q, 0.0); float h = max(0.0, p.y - (o.b * 24.0 - 12.0)); return f + uQ * (vec3(1.0, 0.62, 0.3) * o.r * o.r * exp(-h * 0.9) + vec3(1.0, 0.66, 0.34) * o.g * o.g * mix(0.75, 2.0, smoothstep(0.1, 1.6, h)) * exp(-h * 0.13)); }`;
// árvore com refletor só dela (luzes.js): o canal A do mapa guarda, no pé dela, de que lado está a luz (1 a 255 = uma volta; 0 = nenhuma). O tronco e a copa dessa árvore acendem do lado da luz e as vizinhas continuam no escuro.
export const QUENTE_ARVORE_GLSL = /* glsl */`vec3 quenteArvore(vec3 p, vec3 pe) { if (uQ < 0.01) return vec3(0.0); vec3 l = quente(p); vec2 f = folhaQ(pe.xz); float a = f.x < 0.0 ? 0.0 : textureLod(tQ, f, 0.0).a * 255.0; if (a < 0.5) return l;
  float g = (a - 1.0) / 254.0 * 6.2831853, h = max(0.0, p.y - pe.y), w = mix(0.3, 3.2, smoothstep(1.5, 6.0, h)), lado = smoothstep(-w, w, dot(p.xz - pe.xz, vec2(cos(g), sin(g)))); return l + uQ * vec3(1.0, 0.66, 0.34) * 0.62 * mix(0.75, 2.0, smoothstep(0.1, 1.6, h)) * exp(-h * 0.15) * mix(0.05, 1.0, lado); }`;
// P = [[x, z, altura do chão, raio, força, para cima?, [x, z] da árvore só dela]]


let D = null; const FOLHAS = [[LQ, MW, MH, 0], [LQ2, LQ2.w * 2, MH2, MH]], K = MW / LQ.w;
/** mais = true soma às luzes que já estão no mapa (o quarteirão do velódromo chega depois) */
export function assarQuentes(P, mais = false) {
  const t = mais && D ? QUENTES.tQ.value : new THREE.DataTexture(D = new Uint8Array(MW * MT * 4), MW, MT);
  for (const [F, W, H, desce] of FOLHAS) for (const [x, z, y, r, f, cima, dela] of P) {
    if (dela) { const a = Math.atan2(z - dela[1], x - dela[0]), c = 1 + Math.round(((a / 6.2831853 + 1) % 1) * 254), i0 = Math.round((dela[0] - F.x0) * K), j0 = Math.round((dela[1] - F.z0) * K); for (let j = j0 - 2; j < j0 + 2; j++) for (let i = i0 - 2; i < i0 + 2; i++) if (i >= 0 && j >= 0 && i < W && j < H) D[((j + desce) * MW + i) * 4 + 3] = c; }
    const u = (x - F.x0) * K, v = (z - F.z0) * K, R = r * K; if (u < -R || v < -R || u > W + R || v > H + R) continue;
    for (let j = Math.max(0, Math.floor(v - R)); j <= Math.min(H - 1, v + R); j++) for (let i = Math.max(0, Math.floor(u - R)); i <= Math.min(W - 1, u + R); i++) { const d = Math.hypot(i + 0.5 - u, j + 0.5 - v) / R; if (d >= 1) continue; const q = ((j + desce) * MW + i) * 4, c = cima ? 1 : 0, l = f * (1 - d * d) ** 2 * (0.3 + 0.7 / (1 + 9 * d * d)); D[q + 2] = Math.round(Math.max(0, Math.min(1, (y + 12) / 24)) * 255); D[q + c] = Math.min(255, Math.round(Math.sqrt((D[q + c] / 255) ** 2 + l) * 255)); }
  }
  t.magFilter = t.minFilter = THREE.LinearFilter; t.needsUpdate = true; QUENTES.tQ.value = t; return t;
}
