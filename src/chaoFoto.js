// Asfalto e calçada de foto (Poly Haven, CC0) nas provas com `mundoVivo` (vieram do trecho de 50 m, /cenario-50m/).
// O asfalto é preso ao chão (x, z do mundo): a rua da prova, a transversal e o cruzamento usam a mesma foto, sem emenda
// nem troca de textura, e a curva não estica o desenho. Só o material muda: a malha, o traçado e as alturas são os de sempre.
import * as THREE from 'three';

const BASE = '/texturas/rua/';
const imagem = async (url) => { const r = await fetch(url); if (!r.ok) throw new Error(`${url}: ${r.status}`); return createImageBitmap(await r.blob(), { colorSpaceConversion: 'none', premultiplyAlpha: 'none' }); };

// a imagem traz as camadas empilhadas; vira uma textura em camadas
export async function pilha(url, camadas, lado, srgb, aniso) {
  const im = await imagem(url), c = document.createElement('canvas'); c.width = lado; c.height = lado * camadas;
  const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(im, 0, 0, lado, lado * camadas); im.close();
  const t = new THREE.DataArrayTexture(new Uint8Array(x.getImageData(0, 0, lado, lado * camadas).data.buffer), lado, lado, camadas);
  t.format = THREE.RGBAFormat; t.type = THREE.UnsignedByteType; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter;
  t.generateMipmaps = true; t.anisotropy = aniso; if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.needsUpdate = true; c.width = c.height = 0; return t;
}

const guardado = new Map();
let pronto = null; // { cor, rel, calcadas }
// baixa uma vez por sessão; `calcada` = 'placa' ou 'sextavada'
export async function carregarChao(calcada, nivel = 0) {
  const lado = nivel >= 2 ? 512 : 1024, an = [8, 6, 4][nivel] || 4, k = lado + calcada;
  if (!guardado.has(k)) guardado.set(k, (async () => {
    const foto = async (nome, srgb) => { const t = await new THREE.TextureLoader().loadAsync(BASE + nome); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = an; if (srgb) t.colorSpace = THREE.SRGBColorSpace; return t; };
    const [cor, rel, c, n] = await Promise.all([pilha(BASE + 'asfalto.webp', 2, lado, true, an), pilha(BASE + 'asfalto-r.webp', 2, lado / 2, false, 2), foto(`calcada-${calcada}.webp`, true), foto(`calcada-${calcada}-n.webp`, false)]);
    return { cor, rel, calcada: { cor: c, normal: n, metros: calcada === 'placa' ? 2.4 : 2.2 } };
  })().catch((e) => { guardado.delete(k); throw e; }));
  pronto = await guardado.get(k); return pronto;
}
export const chaoPronto = () => pronto;

// pintura feita na conta (nítida de longe e de perto, gasta pelo tempo). x = metros do eixo, s = metros ao longo
const PINTURAS = {
  nenhuma: '',
  // rua comum: tracejado do meio (3 m pintados, 5 m vazios) e a linha branca da beira, do lado de fora da linha azul
  rua: 'tinta = max(risca(x, 0.0, 0.06) * traco(s, 8.0, 0.8, 3.0), risca(abs(x), 3.80, 0.05));',
  // avenida de 3 faixas
  faixas: 'tinta = risca(abs(x), 1.33, 0.06) * traco(s, 4.0, 0.5, 2.2);',
  outra: 'tinta = max(risca(abs(x), 1.33, 0.06) * traco(s, 4.0, 0.5, 2.2), risca(abs(x), 3.80, 0.06));'
};

// troca a cor, o relevo e a aspereza de um material de rua pela foto. Devolve a função que desfaz
export function vestirAsfalto(m, pintura = 'nenhuma', simples = false) {
  const T = pronto, antes = { onBeforeCompile: m.onBeforeCompile, customProgramCacheKey: m.customProgramCacheKey, normalMap: m.normalMap }, tem = pintura !== 'nenhuma', chave = m.customProgramCacheKey();
  m.normalMap = null;
  m.onBeforeCompile = function (sh, r) {
    antes.onBeforeCompile?.call(this, sh, r);
    sh.uniforms.uAsfCor = { value: T.cor }; sh.uniforms.uAsfRel = { value: T.rel };
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vChao; varying vec2 vRua;')
      .replace('#include <project_vertex>', '#include <project_vertex>\nvChao = (modelMatrix * vec4(transformed, 1.0)).xz; vRua = vec2(uv.x * 8.0 - 4.0, uv.y * 8.0);');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', /* glsl */`#include <common>
      precision highp sampler2DArray; uniform sampler2DArray uAsfCor; uniform sampler2DArray uAsfRel; varying vec2 vChao; varying vec2 vRua; vec3 gRel;
      float risca(float x, float c, float w) { float p = fwidth(x) * 0.7 + 0.004; return (1.0 - smoothstep(w - p, w + p, abs(x - c))) * min(1.0, w / p); }
      float traco(float s, float per, float ini, float comp) { float d = mod(s - ini, per), p = fwidth(s) * 0.7 + 0.004; return smoothstep(0.0, p, d) * (1.0 - smoothstep(comp - p, comp, d)); }`)
      .replace('#include <map_fragment>', /* glsl */`{
        vec2 g = vChao; vec4 cr = texture(uAsfCor, vec3(g / 2.5, 0.0)); gRel = texture(uAsfRel, vec3(g / 2.5, 0.0)).rgb;
        // manchas grandes: onde o asfalto está mais gasto aparece a brita e as rachaduras da outra foto
        float n1 = texture(uAsfCor, vec3(g / 27.0, 1.0)).g, n2 = texture(uAsfCor, vec3(g.yx / 9.3 + 0.37, 0.0)).g;
        #ifndef CHAO_SIMPLES
        float gasto = smoothstep(0.115, 0.165, n1 * 0.75 + n2 * 0.4) * 0.8; vec2 g2 = g.yx / 5.0;
        cr = mix(cr, texture(uAsfCor, vec3(g2, 1.0)), gasto); vec3 r2 = texture(uAsfRel, vec3(g2, 1.0)).rgb; gRel = mix(gRel, vec3(1.0 - r2.g, 1.0 - r2.r, r2.b), gasto); // (virada 90°, para as rachaduras não irem todas no mesmo rumo)
        #endif
        cr.rgb *= 0.86 + n1 * 1.1;
        ${tem ? /* glsl */`float x = vRua.x, s = vRua.y, ax = abs(x), tinta = 0.0;
        float rastro = exp(-pow((ax - 2.0) * 1.5, 2.0)); cr.rgb *= 1.0 - 0.10 * rastro; gRel.b *= 1.0 - 0.10 * rastro; cr.rgb *= mix(0.74, 1.0, smoothstep(0.0, 0.5, 4.0 - ax));
        ${PINTURAS[pintura]}
        float falha = smoothstep(0.05, 0.13, cr.g * 0.6 + texture(uAsfCor, vec3(g / 6.25 + 0.2, 1.0)).g * 0.5); tinta *= 0.55 + 0.4 * falha;
        cr.rgb = mix(cr.rgb, vec3(0.78, 0.78, 0.74), tinta); gRel.b = mix(gRel.b, 0.6, tinta);` : ''}
        diffuseColor.rgb *= cr.rgb * vec3(0.88, 0.86, 0.83); }`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = clamp(roughness * (0.35 + gRel.b * 0.75), 0.12, 1.0);')
      // relevo no plano do chão: os eixos da foto são o x e o z do mundo
      .replace('#include <normal_fragment_maps>', '{ vec2 q = (gRel.xy * 2.0 - 1.0) * 0.9; normal = normalize(normal + (viewMatrix * vec4(q.x, 0.0, -q.y, 0.0)).xyz); }');
  };
  if (simples) m.defines = { ...(m.defines || {}), CHAO_SIMPLES: 1 };
  m.customProgramCacheKey = () => `asfalto-foto-${pintura}|${chave}`;
  m.needsUpdate = true;
  return () => { m.onBeforeCompile = antes.onBeforeCompile; m.customProgramCacheKey = antes.customProgramCacheKey; m.normalMap = antes.normalMap; if (m.defines) delete m.defines.CHAO_SIMPLES; m.needsUpdate = true; };
}

// calçada: a foto acompanha a guia (usa a UV da malha). `uM`, `vM` = metros que uma unidade de u e de v cobre
export function texCalcadaFoto(uM, vM) {
  const { cor, normal, metros } = pronto.calcada;
  return [cor, normal].map((t) => { const c = t.clone(); c.wrapS = c.wrapT = THREE.RepeatWrapping; c.repeat.set(uM / metros, vM / metros); c.needsUpdate = true; return c; });
}
