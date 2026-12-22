// Material único da cidade nova: uma textura em camadas (texture array) para chão, guia, tinta, laje e parede. Como o
// material é um só, chão e prédios de um quarteirão viram UM desenho, sem perder variedade: a camada vem do vértice.
// Etapa 1: camadas feitas por código (as mesmas texturas de asfalto e calçada que a pista já usa). Nada baixado.
import * as THREE from 'three';
import * as TX from '../../teste-grafico/texturas.js';

// mesma ordem de scripts/cidade/entorno.py; metros cobertos por repetição e rugosidade de cada camada
export const CAMADAS = [['asfalto', 8, 0.95], ['calcada', 2.25, 0.9], ['mosaico', 2.4, 0.82], ['grama', 3, 1], ['lote', 4, 0.95], ['guia', 1, 0.8], ['tinta', 2, 0.85], ['laje', 6, 0.95], ['parede', 3.2, 0.9]];

const sorteador = (a) => () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
function tela(n, cor) { const c = document.createElement('canvas'); c.width = c.height = n; const g = c.getContext('2d', { willReadFrequently: true }); g.fillStyle = cor; g.fillRect(0, 0, n, n); return [c, g]; }
function graos(g, n, r, qtd, a, claro = 255, escuro = 0) { for (let i = 0; i < n * n * qtd; i++) { const v = r() < 0.5 ? escuro : claro; g.fillStyle = `rgba(${v},${v},${v},${a * r()})`; g.fillRect(r() * n, r() * n, 1 + (r() < 0.2), 1); } }

// calçada portuguesa: pedrinhas de ~6 cm, fundo claro com faixas escuras onduladas (desenho próprio, genérico)
function mosaico(n) {
  const r = sorteador(21), [c, g] = tela(n, '#8f8b82'), N = 40, p = n / N;
  for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) {
    const x = j / N, y = i / N, onda = (y + 0.11 * Math.sin(x * Math.PI * 2) + 1) % 0.5, preta = onda < 0.16, v = (preta ? 62 : 196) + (r() - 0.5) * (preta ? 26 : 34);
    g.fillStyle = `rgb(${v},${v * 0.985},${v * 0.95})`; const d = p * 0.1; g.beginPath();
    g.moveTo(j * p + d * (1 + r()), i * p + d * (1 + r())); g.lineTo((j + 1) * p - d * r(), i * p + d * (1 + r())); g.lineTo((j + 1) * p - d * (1 + r()), (i + 1) * p - d * r()); g.lineTo(j * p + d * r(), (i + 1) * p - d * (1 + r())); g.fill();
  }
  graos(g, n, r, 0.05, 0.12); return c;
}
function concreto(n, cor, juntas, semente) { const r = sorteador(semente), [c, g] = tela(n, cor); graos(g, n, r, 0.25, 0.1); g.strokeStyle = 'rgba(40,40,40,0.45)'; g.lineWidth = Math.max(1, n / 256); for (let k = 0; k < juntas; k++) { const q = (k * n) / juntas + 0.5; g.beginPath(); g.moveTo(q, 0); g.lineTo(q, n); g.moveTo(0, q); g.lineTo(n, q); g.stroke(); } return c; }
function tinta(n) { const r = sorteador(5), [c, g] = tela(n, '#dcdcd4'); for (let i = 0; i < n * n * 0.03; i++) { g.fillStyle = `rgba(84,86,88,${0.25 + r() * 0.5})`; g.fillRect(r() * n, r() * n, 1 + r() * 3, 1 + r() * 2); } return c; }
// volume neutro: reboco liso com a linha de cada andar (3,2 m), para ler a escala enquanto não há fachada
function parede(n) { const r = sorteador(9), [c, g] = tela(n, '#ffffff'); graos(g, n, r, 0.2, 0.05); g.fillStyle = 'rgba(0,0,0,0.2)'; g.fillRect(0, n - Math.ceil(n * 0.03), n, Math.ceil(n * 0.03)); return c; }

// textura repetida mostra as manchas grandes em xadrez, vista de cima: tira a variação larga (médias de N × N pedaços, com
// emenda contínua) e deixa a miúda. A mancha larga volta no shader, em outra escala
function semManchas(t, N = 5, forca = 0.85) {
  const n = t.width, g = t.getContext('2d', { willReadFrequently: true }), im = g.getImageData(0, 0, n, n), D = im.data, M = new Float32Array(N * N), C = new Float32Array(N * N); let geral = 0;
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const k = Math.floor(i * N / n) * N + Math.floor(j * N / n), q = (i * n + j) * 4, v = D[q] + D[q + 1] + D[q + 2]; M[k] += v; C[k]++; geral += v; }
  geral /= n * n; for (let k = 0; k < N * N; k++) M[k] /= C[k];
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
    const v = (i + 0.5) * N / n - 0.5 + N, u = (j + 0.5) * N / n - 0.5 + N, a = Math.floor(v), b = Math.floor(u), fv = v - a, fu = u - b, m = (y, x) => M[(y % N) * N + (x % N)];
    const med = (m(a, b) * (1 - fu) + m(a, b + 1) * fu) * (1 - fv) + (m(a + 1, b) * (1 - fu) + m(a + 1, b + 1) * fu) * fv, f = 1 + (geral / med - 1) * forca, q = (i * n + j) * 4; D[q] *= f; D[q + 1] *= f; D[q + 2] *= f;
  }
  g.putImageData(im, 0, 0); return t;
}

function camadas(telas, n, cor) {
  const dados = new Uint8Array(n * n * 4 * telas.length), [c, g] = tela(n, '#808080');
  telas.forEach((t, i) => { g.globalAlpha = 1; g.fillStyle = '#8080ff'; g.fillRect(0, 0, n, n); if (t) g.drawImage(t, 0, 0, n, n); dados.set(g.getImageData(0, 0, n, n).data, i * n * n * 4); });
  const t = new THREE.DataArrayTexture(dados, n, n, telas.length);
  t.colorSpace = cor ? THREE.SRGBColorSpace : THREE.NoColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter;
  t.generateMipmaps = true; t.anisotropy = 8; t.needsUpdate = true; return t;
}

// n: lado da textura de cor (512 alta, 256 média e baixa); a de relevo tem metade
export function materialDaCidade(nivel = 0) {
  const n = nivel === 0 ? 512 : 256, a = TX.asfalto(n, false, true), k = TX.calcada(n), gr = TX.gramado(n);
  const cor = camadas([a.cor.image, semManchas(k.cor.image), mosaico(n), gr.cor.image, concreto(n, '#77756f', 2, 3), concreto(n, '#a9a7a2', 1, 4), tinta(n), concreto(n, '#ffffff', 0, 6), parede(n)], n, true);
  const relevo = nivel < 2 ? camadas([a.normal.image, k.normal.image, null, gr.normal.image, null, null, null, null, null], n / 2, false) : null;
  for (const t of [a, k, gr]) { t.cor.dispose(); t.normal.dispose(); }
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9, metalness: 0, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -8 });
  const lista = (i) => CAMADAS.map((q) => q[i].toFixed(3)).join(', '), N = CAMADAS.length;
  m.onBeforeCompile = (sh) => {
    sh.uniforms.uCor = { value: cor }; if (relevo) sh.uniforms.uRelevo = { value: relevo };
    sh.vertexShader = 'attribute vec2 aUv; attribute float aCamada; varying vec2 vUvC; flat varying int vCam;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vUvC = aUv; vCam = int(aCamada + 0.5);');
    sh.fragmentShader = `precision highp sampler2DArray; uniform sampler2DArray uCor; ${relevo ? 'uniform sampler2DArray uRelevo;' : ''} varying vec2 vUvC; flat varying int vCam;
      const float ESC[${N}] = float[${N}](${lista(1)}); const float RUG[${N}] = float[${N}](${lista(2)});\n` + sh.fragmentShader
      .replace('#include <map_fragment>', `vec2 uvC = vUvC / ESC[vCam]; vec3 texC = texture(uCor, vec3(uvC, float(vCam))).rgb;
        // chão: a mesma textura bem ampliada quebra a repetição
        if (vCam < 5) { float mac = dot(texture(uCor, vec3(uvC * 0.137, float(vCam))).rgb, vec3(0.333)) / max(0.02, dot(textureLod(uCor, vec3(uvC, float(vCam)), 8.0).rgb, vec3(0.333))); texC *= mix(1.0, clamp(mac, 0.6, 1.5), 0.5); }
        diffuseColor.rgb *= texC;`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = RUG[vCam];')
      .replace('#include <normal_fragment_maps>', relevo ? `if (vCam < 4 && vCam != 2) {
          vec3 nT = texture(uRelevo, vec3(uvC, float(vCam))).xyz * 2.0 - 1.0; nT.xy *= 0.6;
          vec3 q0 = dFdx(-vViewPosition), q1 = dFdy(-vViewPosition); vec2 st0 = dFdx(uvC), st1 = dFdy(uvC);
          vec3 q1p = cross(q1, normal), q0p = cross(normal, q0), T = q1p * st0.x + q0p * st1.x, B = q1p * st0.y + q0p * st1.y;
          float det = max(dot(T, T), dot(B, B)), es = det == 0.0 ? 0.0 : inversesqrt(det); normal = normalize(T * (nT.x * es) + B * (nT.y * es) + normal * nT.z); }` : '');
  };
  m.customProgramCacheKey = () => 'cidade-' + (relevo ? 1 : 0);
  m.userData.bytes = n * n * 4 * N * 4 / 3 * (relevo ? 1.25 : 1);
  m.userData.descartar = () => { cor.dispose(); relevo?.dispose(); m.dispose(); };
  return m;
}
