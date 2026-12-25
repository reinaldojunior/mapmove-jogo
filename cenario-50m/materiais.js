// Materiais do trecho de 50 m: pilhas de texturas (Poly Haven, CC0) numa textura em camadas, vidro com sala atrás e céu.
import * as THREE from 'three';

const imagem = async (url) => createImageBitmap(await (await fetch(url)).blob(), { colorSpaceConversion: 'none', premultiplyAlpha: 'none' });

// a imagem traz as camadas empilhadas; vira uma textura em camadas (um só desenho para todas as superfícies)
export async function pilha(url, camadas, lado, srgb, aniso) {
  const im = await imagem(url), c = document.createElement('canvas'); c.width = lado; c.height = lado * camadas;
  const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(im, 0, 0, lado, lado * camadas); im.close();
  const t = new THREE.DataArrayTexture(new Uint8Array(x.getImageData(0, 0, lado, lado * camadas).data.buffer), lado, lado, camadas);
  t.format = THREE.RGBAFormat; t.type = THREE.UnsignedByteType; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter;
  t.generateMipmaps = true; t.anisotropy = aniso; if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.needsUpdate = true; c.width = c.height = 0; return t;
}
export async function textura(url, { srgb = true, repetir = false, aniso = 4, flip = false } = {}) {
  const t = await new THREE.TextureLoader().loadAsync(url); t.flipY = flip; if (srgb) t.colorSpace = THREE.SRGBColorSpace; if (repetir) t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = aniso; return t;
}

const TANGENTE = /* glsl */`
mat3 quadroTg(vec3 olho, vec3 n, vec2 uv) {
  vec3 q0 = dFdx(olho), q1 = dFdy(olho); vec2 s0 = dFdx(uv), s1 = dFdy(uv); vec3 a = cross(q1, n), b = cross(n, q0);
  vec3 T = a * s0.x + b * s1.x, B = a * s0.y + b * s1.y; float d = max(dot(T, T), dot(B, B)); float e = d == 0.0 ? 0.0 : inversesqrt(d); return mat3(T * e, B * e, n);
}`;

// superfície em camadas: `aC` = camada; `color` = tinta e sombra de contato; `chao` liga a mistura do asfalto e a pintura
export function superficie(cor, rel, { chao = false, relevo = 1, brilho = 1, simples = false } = {}) {
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, metalness: 0 });
  if (simples) m.defines = { ...m.defines, SIMPLES: 1 };
  m.onBeforeCompile = (s) => {
    s.uniforms.uCor = { value: cor }; s.uniforms.uRel = { value: rel };
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float aC; varying float vC; varying vec2 vU; varying vec3 vL;')
      .replace('#include <uv_vertex>', '#include <uv_vertex>\nvC = aC; vU = uv; vL = position;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', /* glsl */`#include <common>
      precision highp sampler2DArray; uniform sampler2DArray uCor; uniform sampler2DArray uRel; varying float vC; varying vec2 vU; varying vec3 vL; vec4 gRel; ${TANGENTE}`)
      .replace('#include <map_fragment>', chao ? /* glsl */`
        float cam = floor(vC + 0.5); vec4 cr = texture(uCor, vec3(vU, cam)); gRel = texture(uRel, vec3(vU, cam));
        if (cam < 0.5) {
          vec2 g = vL.xz / 25.0; float n1 = texture(uCor, vec3(g, 1.0)).g, n2 = texture(uCor, vec3(g.yx * 3.0 + 0.37, 0.0)).g, n3 = texture(uCor, vec3(vL.xz / 6.25 + 0.2, 1.0)).g;
          #ifdef SIMPLES
          float gasto = 0.0;
          #else
          float gasto = smoothstep(0.10, 0.16, n1 * 0.75 + n2 * 0.4) * 0.85; vec2 uv2 = vL.zx / 5.0;
          vec4 c2 = texture(uCor, vec3(uv2, 1.0)), r2 = texture(uRel, vec3(uv2, 1.0)); cr = mix(cr, c2, gasto); gRel = mix(gRel, r2, gasto);
          #endif
          cr.rgb *= 0.86 + n1 * 1.1; float ax = abs(vL.x);
          // rastro dos pneus mais liso e escuro; sarjeta suja
          float rastro = exp(-pow((ax - 2.0) * 1.5, 2.0)); cr.rgb *= 1.0 - 0.10 * rastro; gRel.b *= 1.0 - 0.12 * rastro; cr.rgb *= mix(0.72, 1.0, smoothstep(0.0, 0.5, 4.0 - ax));
          // pintura da rua: tracejado amarelo no meio, faixa de pedestre e a linha azul do percurso; gasta pelo tempo
          float s = -vL.z, d10 = mod(s + 1.0, 10.0), px = fwidth(vL.x) * 0.7 + 0.004, pz = fwidth(vL.z) * 0.7 + 0.004, falha = smoothstep(0.052, 0.15, cr.g * 0.55 + n3 * 0.5);
          bool naFaixa = s > 26.6 && s < 31.4;
          float am = (1.0 - smoothstep(0.06 - px, 0.06 + px, ax)) * smoothstep(0.0, pz, d10) * (1.0 - smoothstep(4.0 - pz, 4.0, d10)) * (naFaixa ? 0.0 : 1.0);
          float bz = abs(fract((vL.x + 0.475) / 0.95) - 0.5) * 0.95, ze = (1.0 - smoothstep(0.24 - px, 0.24 + px, bz)) * smoothstep(27.2, 27.2 + pz, s) * (1.0 - smoothstep(30.8 - pz, 30.8, s)) * step(ax, 3.7);
          float az = (1.0 - smoothstep(0.05 - px, 0.05 + px, abs(vL.x - 1.15 - 0.35 * sin(s * 0.12566)))) * (1.0 - ze);
          float w = 0.92 * falha; cr.rgb = mix(cr.rgb, vec3(0.80, 0.50, 0.05), am * w); cr.rgb = mix(cr.rgb, vec3(0.72), ze * w * 0.95); cr.rgb = mix(cr.rgb, vec3(0.03, 0.17, 0.62), az * w * 0.9); gRel.b = mix(gRel.b, 0.55, max(max(am, ze), az) * w);
        } else {
          float n1 = texture(uCor, vec3(vL.xz / 12.5, 3.0)).g; cr.rgb *= 0.62 + n1 * 1.25;
          if (cam > 3.5 && cam < 4.5) cr.rgb *= 0.75 + 0.8 * texture(uCor, vec3(vL.zx / 6.25, 4.0)).g * 2.2;
        }
        diffuseColor.rgb *= cr.rgb;` : /* glsl */`
        float cam = floor(vC + 0.5); vec4 cr = texture(uCor, vec3(vU, cam)); gRel = texture(uRel, vec3(vU, cam)); diffuseColor.rgb *= cr.rgb;`)
      .replace('#include <roughnessmap_fragment>', `float roughnessFactor = clamp(gRel.b * ${brilho.toFixed(2)}, 0.12, 1.0);`)
      .replace('#include <normal_fragment_maps>', relevo > 0 ? /* glsl */`{ vec2 r = (gRel.xy * 2.0 - 1.0) * ${relevo.toFixed(2)}; r.y = -r.y; normal = normalize(quadroTg(-vViewPosition, normal, vU) * vec3(r, sqrt(max(0.05, 1.0 - dot(r, r))))); }` : '');
  };
  m.customProgramCacheKey = () => `sup${chao}${relevo}${brilho}${simples}`;
  return m;
}

// vidro: a sala é uma foto de frente dentro de uma caixa; o raio do olhar acha a parede, o chão ou o teto
export function vidro(salas) {
  const m = new THREE.MeshStandardMaterial({ color: 0x05080a, roughness: 0.06, metalness: 0, envMapIntensity: 1.25 });
  m.onBeforeCompile = (s) => {
    s.uniforms.uSalas = { value: salas };
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 aSala; attribute vec3 aCel; varying vec4 vSala; varying vec3 vCel; varying vec2 vQ; varying vec3 vOlho;')
      .replace('#include <project_vertex>', /* glsl */`#include <project_vertex>
        vSala = aSala; vCel = aCel; vQ = uv; vec4 mu = vec4(transformed, 1.0);
        #ifdef USE_INSTANCING
        mu = instanceMatrix * mu;
        #endif
        vOlho = (modelMatrix * mu).xyz - cameraPosition;`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D uSalas; varying vec4 vSala; varying vec3 vCel; varying vec2 vQ; varying vec3 vOlho;')
      .replace('#include <emissivemap_fragment>', /* glsl */`{
        // vSala = (número da sala, sorte, cortina, claridade); vCel = (largura, altura, lado)
        vec3 d = vec3(vCel.z * vOlho.z, vOlho.y, vCel.z * vOlho.x), p = vec3(vQ * 2.0 - 1.0, 0.0); d.x /= vCel.x * 0.5; d.y /= vCel.y * 0.5; d.z /= 4.0; d.z = max(d.z, 1e-4);
        vec3 t3 = (vec3(sign(d.x), sign(d.y), 1.0) - p) / (abs(d) + 1e-5) * vec3(sign(d.x), sign(d.y), 1.0); t3 = vec3((sign(d.x) - p.x) / (d.x + 1e-6 * sign(d.x)), (sign(d.y) - p.y) / (d.y + 1e-6 * sign(d.y)), 1.0 / d.z);
        float t = min(min(t3.x, t3.y), t3.z); vec3 h = p + d * t; vec2 q = clamp(h.xy / (1.0 + clamp(h.z, 0.0, 1.0)) * 0.5 + 0.5, 0.004, 0.996); q.y = 1.0 - q.y;
        if (vSala.y > 0.5) q.x = 1.0 - q.x;
        float n = floor(vSala.x + 0.5); vec2 c = vec2(mod(n, 4.0), floor(n / 4.0)); vec2 lod = vec2(length(dFdx(vQ)), length(dFdy(vQ))) * 256.0;
        vec3 dentro = textureLod(uSalas, (c + q) / vec2(4.0, 2.0), clamp(log2(max(lod.x, lod.y)), 0.0, 4.0)).rgb * mix(1.0, 0.72, clamp(h.z, 0.0, 1.0)) * vSala.w;
        // cortina: dobras de pano dos dois lados, um palmo atrás do vidro
        vec2 pc = vQ + d.xy * 0.5 * (0.04 / d.z); float abre = vSala.z * 0.5, pano = step(pc.x, abre) + step(1.0 - abre, pc.x);
        if (vSala.z > 0.01 && pano > 0.5) { float o = sin(pc.x * vCel.x * 26.0 + sin(pc.y * 3.0) * 0.6); dentro = mix(vec3(0.62, 0.58, 0.50), vec3(0.36, 0.45, 0.50), step(0.55, fract(vSala.y * 7.3))) * (0.62 + 0.24 * o) * 0.62; }
        // moldura escura por dentro (o vidro fica recuado) e poeira nos cantos
        totalEmissiveRadiance = dentro; }`);
  };
  return m;
}

// folhagem: recorte, luz macia (a normal não vira no verso), claridade por trás e balanço de vento
export function folhagem(map, uTempo, vento = 1) {
  const m = new THREE.MeshStandardMaterial({ map, roughness: 0.78, metalness: 0, side: THREE.DoubleSide, alphaTest: 0.45, vertexColors: true });
  m.onBeforeCompile = (s) => {
    s.uniforms.uTempo = uTempo;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform float uTempo;')
      .replace('#include <begin_vertex>', `#include <begin_vertex>\n{ float a = smoothstep(0.2, 5.0, position.y) * ${vento.toFixed(2)}; float f = uTempo * 1.7 + position.x * 0.9 + position.z * 0.6; transformed += vec3(sin(f) * 0.06, sin(f * 1.9 + 1.0) * 0.03, cos(f * 1.3) * 0.05) * a; }`);
    s.fragmentShader = s.fragmentShader.replace('#include <map_fragment>', /* glsl */`
      vec4 px = texture2D(map, vMapUv); vec2 dx = dFdx(vMapUv) * 1024.0, dy = dFdy(vMapUv) * 1024.0; float mip = max(0.0, 0.5 * log2(max(dot(dx, dx), dot(dy, dy)))); px.a *= 1.0 + mip * 0.13;
      // cartão quase de lado some (senão vira risco)
      vec3 face = normalize(cross(dFdx(vViewPosition), dFdy(vViewPosition))); px.a *= smoothstep(0.08, 0.38, abs(dot(face, normalize(vViewPosition)))); diffuseColor *= px;`)
      .replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\nnormal = normalize(vNormal); nonPerturbedNormal = normal;')
      .replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance += diffuseColor.rgb * vec3(0.10, 0.13, 0.05);');
  };
  return m;
}

// céu fotográfico (Poly Haven, CC0): imagem com a raiz do brilho; serve de fundo e de luz do ambiente
export async function ceuFoto(url, giro) {
  const im = await imagem(url), w = im.width, h = im.height, FR = 0.53, tex = new THREE.Texture(im); tex.flipY = false; tex.wrapS = THREE.RepeatWrapping; tex.minFilter = THREE.LinearFilter; tex.generateMipmaps = false; tex.needsUpdate = true;
  const fundo = new THREE.Mesh(new THREE.SphereGeometry(1, 48, 24), new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, depthTest: false, uniforms: { t: { value: tex }, giro: { value: giro }, hz: { value: new THREE.Color() } },
    vertexShader: 'varying vec3 d; void main() { d = position; gl_Position = projectionMatrix * vec4(mat3(modelViewMatrix) * position * 100.0, 1.0); }',
    fragmentShader: `varying vec3 d; uniform sampler2D t; uniform float giro; uniform vec3 hz; void main() { vec3 n = normalize(d); float u = atan(n.z, n.x) / 6.2831853 + 0.5 + giro, v = acos(clamp(n.y, -1.0, 1.0)) / 3.14159265;
      vec3 c = textureLod(t, vec2(u, min(v / ${FR.toFixed(3)}, 0.93)), 0.0).rgb; c = c * c * 6.0; gl_FragColor = vec4(mix(hz, c, smoothstep(-0.01, 0.10, n.y)) + (fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - 0.5) * 0.012, 1.0);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }` }));
  fundo.frustumCulled = false; fundo.renderOrder = -10;
  // luz do ambiente: versão pequena, em ponto flutuante, com o chão claro da rua na metade de baixo
  const W = 256, H = 128, c = document.createElement('canvas'); c.width = W; c.height = Math.round(H * FR); const x = c.getContext('2d'); x.drawImage(im, 0, 0, W, c.height); const px = x.getImageData(0, 0, W, c.height).data, f = new Float32Array(W * H * 4), hz = [0, 0, 0];
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
    const o = (j * W + i) * 4;
    if (j < c.height - 3) for (let k = 0; k < 3; k++) { const v = px[o + k] / 255; f[o + k] = v * v * 6; if (j === Math.round(H * 0.47)) hz[k] += f[o + k] / W; }
    else { f[o] = 0.30; f[o + 1] = 0.29; f[o + 2] = 0.27; }
    f[o + 3] = 1;
  }
  // DataTexture tem v=0 na primeira linha; o mapa equirretangular do three quer v=1 no zênite
  const g = new Float32Array(f.length); for (let j = 0; j < H; j++) g.set(f.subarray(j * W * 4, (j + 1) * W * 4), (H - 1 - j) * W * 4);
  const eq = new THREE.DataTexture(g, W, H, THREE.RGBAFormat, THREE.FloatType); eq.mapping = THREE.EquirectangularReflectionMapping; eq.minFilter = eq.magFilter = THREE.LinearFilter; eq.wrapS = THREE.RepeatWrapping; eq.needsUpdate = true;
  return { fundo, eq, horizonte: new THREE.Color(...hz) };
}
