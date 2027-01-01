// Acabamento das superfícies deste parque: sombra de contato assada, variação grande e pequena dos pisos, brilho do mobiliário e névoa de distância.
// Tudo feito no código (nenhuma imagem de fora). Nada muda de forma nem de lugar, e a tinta (grafite, quadra azul) não recebe mancha: onde a cor é viva a variação some.
import { QUENTES, QUENTES_GLSL } from './quentes.js';
import * as THREE from 'three';
import { ARVORES } from './entorno.js';
import { NIVEL_LAGO } from './alturas.js';

// ─── névoa de distância: o verde e os prédios de longe azulam aos poucos, como numa foto; perto (até uns 60 m) nada muda. Vale para tudo que já tinha névoa, sem conta nova por textura ───
export const NEVOA = { value: 1 };
THREE.ShaderChunk.fog_fragment = /* glsl */`#ifdef USE_FOG
  #ifdef FOG_EXP2
    float fogFactor = 1.0 - exp(- fogDensity * fogDensity * vFogDepth * vFogDepth);
  #else
    float fogFactor = max(smoothstep(fogNear, fogFar, vFogDepth), 0.42 * (1.0 - exp(- max(0.0, vFogDepth - 55.0) / 330.0)));
  #endif
  gl_FragColor.rgb = mix(gl_FragColor.rgb, fogColor, fogFactor);
#endif`;

// ─── ruído que se emenda dos quatro lados: R = manchas largas, G = manchas miúdas, B = veios (trinca e emenda), A = grão ───
const TAM = 256; let ruido = null;
function texRuido(nivel = 0) {
  if (ruido) return ruido; const D = new Uint8Array(TAM * TAM * 4), h = (i, j, s) => { const v = Math.sin(i * 127.1 + j * 311.7 + s * 74.7) * 43758.5453; return v - Math.floor(v); }, sv = (k) => k * k * (3 - 2 * k);
  const rede = (n, s) => { const T = Float32Array.from({ length: n * n }, (_, i) => h(i % n, i / n | 0, s)); return (x, y) => { const u = x * n / TAM, v = y * n / TAM, i = u | 0, j = v | 0, a = sv(u - i), b = sv(v - j), q = (p, r) => T[(r % n) * n + p % n]; return (q(i, j) * (1 - a) + q(i + 1, j) * a) * (1 - b) + (q(i, j + 1) * (1 - a) + q(i + 1, j + 1) * a) * b; }; };
  const [a, b, c, d, e, f, g, t1, t2] = [[4, 1], [9, 2], [19, 3], [16, 4], [37, 5], [71, 6], [128, 7], [11, 8], [11, 9]].map(([n, s]) => rede(n, s)), P = Array.from({ length: 49 }, (_, i) => [(i % 7 + 0.15 + 0.7 * h(i, 3, 11)) / 7, ((i / 7 | 0) + 0.15 + 0.7 * h(i, 5, 12)) / 7]);
  for (let y = 0; y < TAM; y++) for (let x = 0; x < TAM; x++) { const k = (y * TAM + x) * 4, u = x / TAM + (t1(x, y) - 0.5) * 0.09, v = y / TAM + (t2(x, y) - 0.5) * 0.09; let p = 9, q = 9; for (const [m, n] of P) { let X = Math.abs(u - m), Y = Math.abs(v - n); X = Math.min(X, Math.abs(1 - X)); Y = Math.min(Y, Math.abs(1 - Y)); const r = Math.hypot(X, Y); if (r < p) { q = p; p = r; } else if (r < q) q = r; }
    D[k] = 255 * (a(x, y) * 0.55 + b(x, y) * 0.3 + c(x, y) * 0.15); D[k + 1] = 255 * (d(x, y) * 0.5 + e(x, y) * 0.3 + f(x, y) * 0.2); D[k + 2] = 255 * Math.min(1, (q - p) * 14); D[k + 3] = 255 * (g(x, y) * 0.5 + h(x, y, 9) * 0.5); }
  ruido = new THREE.DataTexture(D, TAM, TAM); ruido.wrapS = ruido.wrapT = THREE.RepeatWrapping; ruido.magFilter = THREE.LinearFilter; ruido.minFilter = THREE.LinearMipmapLinearFilter; ruido.generateMipmaps = true; ruido.anisotropy = nivel > 1 ? 1 : 4; ruido.needsUpdate = true; return ruido;
}

// ─── sombra de contato ───
// Uma foto de altura do parque visto de cima, tirada uma vez ao abrir, e a média dela em volta de cada ponto: quem está abaixo da média (pé de parede, canto, debaixo de carro ou cobertura) recebe menos luz do céu.
// Custa uma leitura de textura por ponto da tela. R = média de perto (0,4 m), G = média larga (1,8 m), B = debaixo de copa, A = pé de tronco
const CX = { x0: -72, z0: -212, w: 664, d: 288 }, vazia = () => { const t = new THREE.DataTexture(new Uint16Array([0xfbd0, 0xfbd0, 0, 0]), 1, 1, THREE.RGBAFormat, THREE.HalfFloatType); t.needsUpdate = true; return t; };
export const OCLUSAO = { tOc: { value: vazia() }, uOc: { value: new THREE.Vector4(CX.x0, CX.z0, 1 / CX.w, 1 / CX.d) } };
export const OCLUSAO_GLSL = /* glsl */`uniform sampler2D tOc; uniform vec4 uOc;
  float oclusao(vec3 p) { vec2 q = (p.xz - uOc.xy) * uOc.zw; if (q.x < 0.0 || q.y < 0.0 || q.x > 1.0 || q.y > 1.0) return 1.0; vec4 o = textureLod(tOc, q, 0.0); float s = clamp(o.r - p.y - 0.03, 0.0, 3.0), l = clamp(o.g - p.y - 0.12, 0.0, 3.0); return max(0.34, 1.0 / ((1.0 + 2.1 * s) * (1.0 + 0.55 * l))) * (1.0 - 0.36 * o.b) * (1.0 - 0.45 * o.a); }`;
export function assarOclusao(renderer, cena, solo, nivel) {
  if (!renderer.extensions.has('EXT_color_buffer_float') && !renderer.extensions.has('EXT_color_buffer_half_float')) return 0; const t0 = performance.now(), W = [4096, 2048, 1536][nivel], H = Math.round(W * CX.d / CX.w), w = [3072, 2048, 1024][nivel], h = Math.round(w * CX.d / CX.w), H16 = THREE.HalfFloatType;
  const alvo = (a, b, format, depth) => new THREE.WebGLRenderTarget(a, b, { type: H16, format, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, depthBuffer: depth, generateMipmaps: false }), foto = alvo(W, H, THREE.RedFormat, true), meio = alvo(w, h, THREE.RGBAFormat, false), fim = alvo(w, h, THREE.RGBAFormat, false);
  // 1) altura de tudo que está parado, vista de cima
  const cam = new THREE.OrthographicCamera(-CX.w / 2, CX.w / 2, CX.d / 2, -CX.d / 2, 1, 200); cam.position.set(CX.x0 + CX.w / 2, 120, CX.z0 + CX.d / 2); cam.up.set(0, 0, -1); cam.lookAt(cam.position.x, 0, cam.position.z); cam.layers.set(9); cam.updateMatrixWorld();
  const tinta = new THREE.MeshBasicMaterial({ side: THREE.DoubleSide, fog: false, toneMapped: false }); tinta.onBeforeCompile = (s) => { s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying float vAl;').replace('#include <project_vertex>', `#include <project_vertex>\n${MUNDO('vAl', '.y')}`); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vAl;').replace(/}\s*$/, 'gl_FragColor = vec4(vAl, 0.0, 0.0, 1.0); }'); };
  const usados = []; cena.updateMatrixWorld(true); cena.traverse((o) => { if (!o.isMesh || o.isSkinnedMesh || !o.material?.isMeshStandardMaterial || o.material.transparent || o.material.alphaTest > 0.35 || !parado(o.material)) return; o.layers.enable(9); usados.push(o); });
  const antes = { alvo: renderer.getRenderTarget(), auto: renderer.shadowMap.autoUpdate, over: cena.overrideMaterial, amb: cena.environment, cor: renderer.getClearColor(new THREE.Color()), a: renderer.getClearAlpha() }; renderer.shadowMap.autoUpdate = false; cena.overrideMaterial = tinta; cena.environment = null; renderer.setClearColor(0, 1); renderer.setRenderTarget(foto); renderer.clear(); renderer.render(cena, cam); cena.overrideMaterial = antes.over; cena.environment = antes.amb; for (const o of usados) o.layers.disable(9);
  // 2) o chão nu, para o prédio de dez andares não pesar mais que um muro de 2,2 m
  const nx = 333, nz = 145, G = new Uint16Array(nx * nz); for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) G[j * nx + i] = THREE.DataUtils.toHalfFloat(solo(CX.x0 + i / (nx - 1) * CX.w, CX.z0 + j / (nz - 1) * CX.d)); const tG = new THREE.DataTexture(G, nx, nz, THREE.RedFormat, H16); tG.minFilter = tG.magFilter = THREE.LinearFilter; tG.needsUpdate = true;
  // 3) copas e pés de tronco, desenhados como discos macios
  const copas = document.createElement('canvas'); copas.width = 1328; copas.height = 576; const c = copas.getContext('2d'); c.fillStyle = '#000'; c.fillRect(0, 0, 1328, 576); c.globalCompositeOperation = 'lighter'; c.scale(2, 2); c.translate(-CX.x0, -CX.z0); for (const [x, z, r] of ARVORES) { if (x < CX.x0 || x > CX.x0 + CX.w || z < CX.z0 || z > CX.z0 + CX.d) continue; for (const [R, cor] of [[r * 1.1, '190,0,0'], [Math.min(1.7, 0.5 + r * 0.16), '0,230,0']]) { const g = c.createRadialGradient(x, z, 0, x, z, R); g.addColorStop(0, `rgba(${cor},1)`); g.addColorStop(0.5, `rgba(${cor},.62)`); g.addColorStop(1, `rgba(${cor},0)`); c.fillStyle = g; c.fillRect(x - R, z - R, 2 * R, 2 * R); } } const tC = new THREE.CanvasTexture(copas); tC.flipY = false; tC.colorSpace = THREE.NoColorSpace; tC.generateMipmaps = false; tC.minFilter = THREE.LinearFilter;
  // 4) média em cruz: na horizontal e depois na vertical, com os dois raios juntos
  const passa = new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: { t: { value: null }, g: { value: tG }, c: { value: tC }, d: { value: new THREE.Vector2() }, um: { value: 1 } }, vertexShader: 'varying vec2 v; void main() { v = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }',
    fragmentShader: 'uniform sampler2D t, g, c; uniform vec2 d; uniform float um; varying vec2 v; vec2 le(vec2 q) { if (um > 0.5) { vec2 s = vec2(q.x, 1.0 - q.y); float y = texture2D(g, (q * (vec2(333.0, 145.0) - 1.0) + 0.5) / vec2(333.0, 145.0)).r; /* o primeiro e o último ponto da grade ficam no MEIO do quadradinho: sem isto a altura vinha de até 1 m ao lado e toda ladeira virava buraco escuro */ return vec2(clamp(texture2D(t, s).r, y - 0.4, y + 2.2)); } return texture2D(t, q).rg; } void main() { vec2 S = vec2(0.0), W = vec2(0.0); for (int i = -12; i <= 12; i++) { float k = float(i) / 12.0, p = exp(-k * k * 3.2); S.x += le(v + d * k * 0.8).x * p; S.y += le(v + d * k * 3.6).y * p; W += p; } gl_FragColor = vec4(S / W, texture2D(c, v).rg); }' });
  const tela = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), passa), so = new THREE.Scene(), ca = new THREE.Camera(); tela.frustumCulled = false; so.add(tela); const u = passa.uniforms; u.t.value = foto.texture; u.d.value.set(1 / CX.w, 0); renderer.setRenderTarget(meio); renderer.render(so, ca); u.um.value = 0; u.t.value = meio.texture; u.d.value.set(0, 1 / CX.d); renderer.setRenderTarget(fim); renderer.render(so, ca);
  renderer.setRenderTarget(antes.alvo); renderer.setClearColor(antes.cor, antes.a); renderer.shadowMap.autoUpdate = antes.auto; for (const x of [foto, meio, tG, tC, tinta, passa, tela.geometry]) x.dispose(); OCLUSAO.tOc.value = fim.texture; return performance.now() - t0;
}
const MUNDO = (nome, parte = '.xyz') => `{ vec4 mu4 = vec4(transformed, 1.0);
  #ifdef USE_INSTANCING
    mu4 = instanceMatrix * mu4;
  #endif
  ${nome} = (modelMatrix * mu4)${parte}; }`;
const CRU = THREE.Material.prototype.onBeforeCompile, parado = (m) => !!m.userData.acabado || m.onBeforeCompile === CRU; // gente, árvore e água têm contas próprias e ficam de fora

// ─── a pele de cada piso, por cima da foto da superfície. n = manchas largas e miúdas, viva = quanto a cor é tinta (ali nada muda) ───
// asfalto: manchas, trinca selada só em alguns trechos e remendo retangular aqui e ali; concreto: encardido e trinca fina. No nível mais leve ficam só as manchas
const PELE = {
  asfalto: (n) => `c *= mix(1.0, 0.78 + 0.44 * largo, seco); c *= mix(1.0, 0.86 + 0.28 * miudo, seco); ${n > 1 ? '' : `{ float tr = texture2D(tRu, p / 9.7).b, on = smoothstep(0.54, 0.62, largo2); c *= 1.0 - 0.2 * seco * on * (1.0 - smoothstep(0.03, 0.12, tr));
      vec2 ce = floor(p / vec2(13.0, 9.0)); float so = fract(sin(dot(ce, vec2(12.9898, 78.233))) * 43758.5453); if (so > 0.87) { vec2 q = abs(fract(p / vec2(13.0, 9.0)) - 0.3 - 0.4 * fract(so * 57.0)) * vec2(13.0, 9.0) - vec2(0.5 + 1.1 * fract(so * 91.0), 0.4 + 0.7 * fract(so * 33.0)); float b = max(q.x, q.y) + (miudo - 0.5) * 0.08; c *= mix(1.0, 0.89, seco * (1.0 - smoothstep(-0.02, 0.02, b))); c *= 1.0 - 0.16 * seco * (1.0 - smoothstep(0.0, 0.035, abs(b))); } }`}`,
  // asfalto antigo do estacionamento do oeste: areia clara que o vento junta, pedrinha à mostra, trinca em toda parte e pingo de óleo no meio das vagas (as vagas vêm de oeste.js)
  velho: (n) => `c *= 0.80 + 0.36 * largo; c *= 0.86 + 0.28 * miudo; c = mix(c, vec3(0.255, 0.222, 0.182), 0.34 * smoothstep(0.52, 0.72, largo2 * 0.65 + miudo * 0.35)); ${n > 1 ? '' : `{ vec2 to = (texture2D(tRu, p / 3.1).rg - 0.5) * 1.6; float tr = texture2D(tRu, (p + to) / 11.3).b, t2 = texture2D(tRu, (p.yx + to) / 3.7 + 0.23).b, on = smoothstep(0.50, 0.60, largo2), fino = 0.35 + 0.65 * miudo; c *= 1.0 - 0.36 * fino * smoothstep(0.36, 0.50, largo2) * (1.0 - smoothstep(0.01, 0.06, tr)); c *= 1.0 - 0.2 * on * fino * (1.0 - smoothstep(0.03, 0.14, t2));
      float gr = texture2D(tRu, p / 0.37).a; c *= 0.88 + 0.24 * gr; }`}
      { vec2 v = p.x < -44.0 ? vec2((p.x + 48.0) / 0.9, (fract((p.y - 15.6) / 2.55) - 0.5) * 2.55 / 0.42) : vec2((p.x + 36.3) / 0.9, (fract((p.y - 18.3) / 2.6) - 0.5) * 2.6 / 0.42); float e = p.y > 15.6 && p.y < 45.0 ? 1.0 - smoothstep(0.25, 1.0, length(v) + (miudo - 0.5) * 0.9) : 0.0; c *= 1.0 - 0.42 * e; }`,
  concreto: (n) => `c *= mix(1.0, 0.86 + 0.28 * largo, seco); c *= mix(vec3(1.0), mix(vec3(0.88, 0.865, 0.82), vec3(1.0), smoothstep(0.24, 0.46, miudo * 0.6 + largo * 0.4)), seco); ${n > 1 ? '' : 'c *= 1.0 - 0.3 * seco * smoothstep(0.52, 0.6, largo2) * (1.0 - smoothstep(0.0, 0.07, texture2D(tRu, p / 6.1).b));'}`,
  terra: () => 'c *= 0.80 + 0.42 * largo; c = mix(c, c * vec3(1.12, 1.02, 0.88), miudo); c *= 0.90 + 0.2 * miudo;',
  grama: (n) => `c *= mix(vec3(0.82, 0.90, 0.80), vec3(1.16, 1.09, 0.98), largo); c = mix(c, c * vec3(1.26, 1.05, 0.74), smoothstep(0.55, 0.78, miudo * 0.55 + largo2 * 0.45) * 0.6); ${n > 1 ? '' : 'c *= 0.90 + 0.2 * texture2D(tRu, p / 1.7).g;'}
      { float h = vMu.y + (vMu.x > 1165.0 ? 10.7 : vMu.x > 606.0 ? (vMu.z > 148.0 && vMu.x > 725.0 && vMu.x < 835.0 ? 3.4 : 7.8) : vMu.x > 590.0 ? 99.0 /* barranco da barragem: nem um lago nem o outro */ : ${(-NIVEL_LAGO).toFixed(3)}); /* a leste da alça a água é a da lagoa de baixo; depois da avenida do fundo e ao sul da avenida do sul cada lago tem a sua (NIVEL_LAGOA, NIVEL_LESTE e NIVEL_SUL, quarteirao-lugares.js) */ if (h < 0.8 && h > -0.55) { float b = 0.15 + 0.24 * largo2 + 0.14 * (miudo - 0.5), lama = (1.0 - smoothstep(b * 0.55, b, h)) * smoothstep(-0.55, -0.05, h), claro = clamp(dot(c, vec3(0.3, 0.6, 0.1)) / max(dot(tt, vec3(0.3, 0.6, 0.1)), 0.004), 0.55, 1.5); gMolhado = lama * (1.0 - smoothstep(0.05, 0.32, h));
        c = mix(c, mix(vec3(0.150, 0.104, 0.064), vec3(0.070, 0.048, 0.030), gMolhado) * claro * (0.8 + 0.4 * miudo), lama * 0.92); } } /* beira do lago: barro que o vaivém da água deixa sem grama, escuro e brilhante onde está molhado */`,
  // parede rebocada e pintada: manchas largas, escorrido de chuva em pé, areia miúda e pó no pé da parede. Vidro, preto e peça deitada ficam como estavam
  parede: (n) => `{ vec3 nP = normalize(cross(dFdx(vMu), dFdy(vMu))); float emPe = smoothstep(0.75, 0.55, abs(nP.y)) * max(smoothstep(0.10, 0.2, mx), smoothstep(0.03, 0.07, tt.r - tt.b)) /* madeira escura também é fosca */, longe = 1.0 - smoothstep(25.0, 90.0, length(vViewPosition)); vec2 w = vec2(abs(nP.x) > abs(nP.z) ? vMu.z : vMu.x, vMu.y);
      vec4 a = texture2D(tRu, w / vec2(7.0, 5.0)), e = texture2D(tRu, vec2(w.x / 2.3, w.y / 21.0)); float mancha = a.r * 0.6 + a.g * 0.4 - 0.5, risco = smoothstep(0.56, 0.8, e.g);
      c *= 1.0 + emPe * mancha * 0.44; c *= mix(vec3(1.0), vec3(0.80, 0.78, 0.74), emPe * risco * 0.72);
      ${n > 1 ? '' : 'float gr = texture2D(tRu, w / 0.62).a * 0.5 + texture2D(tRu, w / 0.23).g * 0.5; c *= 1.0 + emPe * longe * (gr - 0.5) * 0.30; gReboco = emPe * longe;'}
      #ifdef COM_PE
        c = mix(c, c * vec3(0.66, 0.58, 0.48), emPe * (1.0 - smoothstep(0.04, 0.34 + 0.5 * a.g, vPe)) * 0.75);
      #endif
      gFosco = emPe; }`,
  pista: () => '', liso: () => '', carro: () => '', vidro: () => ''
};
export function acabar(m, tipo = 'liso', nivel = 0) {
  if (m.userData.acabado) return m; m.userData.acabado = tipo; const antes = m.onBeforeCompile, chave = m.customProgramCacheKey?.bind(m), pele = PELE[tipo](nivel), cru = antes === CRU;
  m.onBeforeCompile = function (s, r) {
    antes.call(m, s, r); Object.assign(s.uniforms, OCLUSAO, QUENTES, { tRu: { value: texRuido(nivel) } });
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vMu;').replace('#include <project_vertex>', `#include <project_vertex>\n${MUNDO('vMu')}`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vMu; uniform sampler2D tRu; ${tipo === 'grama' ? 'float gMolhado = 0.0;' : tipo === 'parede' ? 'float gFosco = 0.0, gReboco = 0.0;\n#ifdef COM_PE\nvarying float vPe;\n#endif\n' : ''} ${OCLUSAO_GLSL} ${QUENTES_GLSL}`)
      .replace('#include <aomap_fragment>', `#include <aomap_fragment>
        { float oc = oclusao(vMu); reflectedLight.indirectDiffuse *= oc; reflectedLight.indirectSpecular *= oc; reflectedLight.directDiffuse *= mix(1.0, oc, 0.42); reflectedLight.directDiffuse += diffuseColor.rgb * quente(vMu); }`);
    if (pele) s.fragmentShader = s.fragmentShader.replace('#include <alphamap_fragment>', `{ vec3 c = diffuseColor.rgb;
        #if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR )
          vec3 tt = vColor.rgb;
        #else
          vec3 tt = diffuse;
        #endif
        vec2 p = vMu.xz + vMu.y * 0.7; float mx = max(tt.r, max(tt.g, tt.b)), mn = min(tt.r, min(tt.g, tt.b)), seco = ${tipo === 'asfalto' || tipo === 'concreto' ? '1.0 - smoothstep(0.32, 0.6, (mx - mn) / max(mx, 0.001))' : '1.0'};
        vec4 r1 = texture2D(tRu, p / ${nivel > 1 ? '27.0' : '61.0'}), r2 = ${nivel > 1 ? 'r1.grba' : 'texture2D(tRu, p.yx / 14.3 + 0.37)'}; /* celular simples: uma leitura só */ float largo = clamp((r1.r * 0.6 + r2.r * 0.4 - 0.5) * 2.5 + 0.5, 0.0, 1.0), largo2 = r2.g * 0.4 + r1.g * 0.6, miudo = clamp((r2.g - 0.5) * 2.2 + 0.5, 0.0, 1.0); ${pele} diffuseColor.rgb = c; }
        #include <alphamap_fragment>`);
    // pintura e metal do mobiliário: o brilho varia um pouco, como tinta de verdade, em vez de um plástico só
    if (tipo === 'liso' && cru && nivel < 2) s.fragmentShader = s.fragmentShader.replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = clamp(roughnessFactor * (0.72 + 0.5 * texture2D(tRu, vMu.xz * 0.9 + vMu.y * 1.3).g), 0.05, 1.0);');
    if (tipo === 'grama') s.fragmentShader = s.fragmentShader.replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = mix(roughnessFactor, 0.34, gMolhado);');
    if (tipo === 'parede') { if (m.defines?.COM_PE !== undefined) s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float aPe; varying float vPe;').replace('#include <project_vertex>', '#include <project_vertex>\nvPe = aPe;');
      s.fragmentShader = s.fragmentShader.replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = mix(roughnessFactor, 0.93, gFosco);');
      // a areia do reboco aparece na luz rasante: a normal inclina de leve com o grão
      if (nivel < 2) s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
        if (gReboco > 0.01) { vec3 nW = normalize(cross(dFdx(vMu), dFdy(vMu))); vec2 w = vec2(abs(nW.x) > abs(nW.z) ? vMu.z : vMu.x, vMu.y); vec2 g = vec2(texture2D(tRu, w / 0.62).a, texture2D(tRu, w / 0.62 + 0.41).a) - 0.5; vec3 lado = abs(nW.x) > abs(nW.z) ? vec3(0.0, 0.0, 1.0) : vec3(1.0, 0.0, 0.0); normal = normalize(normal + (viewMatrix * vec4(lado * g.x + vec3(0.0, g.y, 0.0), 0.0)).xyz * 0.42 * gReboco); }`); }
    // peças do carro: o vidro é a cor puxada para o azul (espelha o céu), a roda é cinza neutra (metal) e o resto, borracha e lanterna
    if (tipo === 'vidro') s.fragmentShader = s.fragmentShader.replace('#include <metalnessmap_fragment>', `#include <metalnessmap_fragment>
      { float vd = step(vColor.r * 1.2, vColor.b), me = step(0.2, vColor.r) * step(vColor.r, 0.6) * (1.0 - vd); roughnessFactor = mix(mix(0.72, 0.34, me), 0.06, vd); metalnessFactor = max(vd, me * 0.8); }`);
  };
  m.customProgramCacheKey = () => `${cru ? '' : chave?.() ?? ''}|acaba-${tipo}-${nivel}${m.defines?.COM_PE !== undefined ? '-pe' : ''}`; m.needsUpdate = true; return m;
}
// tudo que ficou com o material comum (mobiliário, deck, prédios, carros) recebe a sombra de contato também
export function acabarCena(cena, nivel) { const L = new Set(); cena.traverse((o) => { if (o.isMesh && !o.isSkinnedMesh) for (const m of [].concat(o.material)) if (m?.isMeshStandardMaterial && m.onBeforeCompile === CRU) L.add(m); }); for (const m of L) acabar(m, 'liso', nivel); return L.size; }
