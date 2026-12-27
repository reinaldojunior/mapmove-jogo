// Torcida nova: pessoas do Microsoft Rocketbox (MIT) com movimento capturado, todas animadas na placa de vídeo.
// Cada pessoa é um InstancedMesh por nível de detalhe; os ossos de todos os movimentos ficam numa textura pequena
// (meia precisão, com o filtro linear fazendo a passagem entre os quadros). `aAnim` = (linha inicial, quadros,
// velocidade, fase) e `aCor` = cor da camiseta (a = quanto do segundo movimento, `aAnim2`, entra).
import * as THREE from 'three';

const uTempo = { value: 0 };
export const relogioDaGente = (t) => { uTempo.value = t; };

const PARS = /* glsl */`
attribute vec4 aJunta; attribute vec4 aPeso; attribute vec4 aAnim; attribute vec4 aAnim2; attribute vec4 aCor;
uniform sampler2D uOssos; uniform vec2 uTamOssos; uniform float uTempo;
varying vec4 vCor; varying vec2 vPele;
mat4 ossoEm(float j, float linha) {
  float v = (linha + 0.5) / uTamOssos.y, u = j * 3.0 + 0.5;
  vec4 a = texture2D(uOssos, vec2(u / uTamOssos.x, v)), b = texture2D(uOssos, vec2((u + 1.0) / uTamOssos.x, v)), c = texture2D(uOssos, vec2((u + 2.0) / uTamOssos.x, v));
  return mat4(a.x, b.x, c.x, 0.0, a.y, b.y, c.y, 0.0, a.z, b.z, c.z, 0.0, a.w, b.w, c.w, 1.0);
}
mat4 peleDe(vec4 an) {
  float linha = an.x + mod(uTempo * QPS * an.z + an.w * an.y, an.y - 1.0);
  mat4 m = ossoEm(aJunta.x, linha) * aPeso.x;
  if (aPeso.y > 0.02) m += ossoEm(aJunta.y, linha) * aPeso.y;
  #if N_PESOS > 2
  if (aPeso.z > 0.02) m += ossoEm(aJunta.z, linha) * aPeso.z;
  #endif
  return m / m[3][3];
}
// aAnim2 = segundo movimento; aCor.a = quanto dele entra (0 = só o primeiro): a pessoa passa de um para o outro sem pulo
mat4 pele() { float w = aCor.a; if (w < 0.004) return peleDe(aAnim); if (w > 0.996) return peleDe(aAnim2); return peleDe(aAnim) * (1.0 - w) + peleDe(aAnim2) * w; }`;

function vestir(mat, u, pesos) {
  mat.defines = { ...(mat.defines || {}), QPS: '15.0', N_PESOS: pesos };
  mat.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, u);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n' + PARS)
      .replace('#include <uv_vertex>', '#include <uv_vertex>\nmat4 mPele = pele(); vCor = aCor; vPele = uv;')
      .replace('#include <beginnormal_vertex>', 'vec3 objectNormal = mat3(mPele) * normal;')
      .replace('#include <begin_vertex>', 'vec3 transformed = (mPele * vec4(position, 1.0)).xyz;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec4 vCor; varying vec2 vPele;')
      .replace('#include <map_fragment>', /* glsl */`
      vec4 px = texture2D(map, vPele);
      if (vPele.x > 0.5) { if (px.a < 0.42) discard; }
      else { float m = clamp((1.0 - px.a) * 2.0, 0.0, 1.0); px.rgb = mix(px.rgb, px.rgb * vCor.rgb * 2.1, m); }
      diffuseColor.rgb *= px.rgb;`);
  };
  mat.customProgramCacheKey = () => 'gente' + mat.type + pesos;
  return mat;
}

const le = (buf, T, o, n) => new T(buf, o, n);

// ossos no espaço do modelo para todos os quadros de todos os movimentos (rotação vem do movimento; o tamanho dos
// membros é o da própria pessoa, então o mesmo movimento serve para adulto e criança)
function assar(buf, p, clipes, nomes) {
  const N = 24, bind = le(buf, Float32Array, p.bind, N * 12), H = nomes.reduce((a, c) => a + clipes[c].n, 0), W = N * 3;
  const dados = new Uint16Array(W * H * 4), h = THREE.DataUtils.toHalfFloat, B = [], pos = [];
  for (let i = 0; i < N; i++) { const o = i * 12; B.push([bind[o], bind[o + 1], bind[o + 2], bind[o + 4], bind[o + 5], bind[o + 6], bind[o + 8], bind[o + 9], bind[o + 10]]); pos.push([bind[o + 3], bind[o + 7], bind[o + 11]]); }
  const tv = (m, v) => [m[0] * v[0] + m[3] * v[1] + m[6] * v[2], m[1] * v[0] + m[4] * v[1] + m[7] * v[2], m[2] * v[0] + m[5] * v[1] + m[8] * v[2]]; // transposta × v
  const mv = (m, v) => [m[0] * v[0] + m[1] * v[1] + m[2] * v[2], m[3] * v[0] + m[4] * v[1] + m[5] * v[2], m[6] * v[0] + m[7] * v[1] + m[8] * v[2]];
  const off = pos.map((q, i) => (p.pais[i] < 0 ? null : tv(B[p.pais[i]], q.map((x, k) => x - pos[p.pais[i]][k])))), dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
  const perna = dist(pos[16], pos[17]) + dist(pos[17], pos[18]), inicio = {};
  let linha = 0;
  for (const nome of nomes) {
    const c = clipes[nome], R = c.R || le(buf, Int16Array, c.r, c.n * N * 4), Q = c.Q || le(buf, Float32Array, c.q, c.n * 3); inicio[nome] = [linha, c.n];
    for (let f = 0; f < c.n; f++, linha++) {
      const M = [], T = [];
      for (let i = 0; i < N; i++) {
        const o = (f * N + i) * 4; let x = R[o], y = R[o + 1], z = R[o + 2], w = R[o + 3]; const l = 1 / Math.hypot(x, y, z, w); x *= l; y *= l; z *= l; w *= l;
        M.push([1 - 2 * (y * y + z * z), 2 * (x * y - z * w), 2 * (x * z + y * w), 2 * (x * y + z * w), 1 - 2 * (x * x + z * z), 2 * (y * z - x * w), 2 * (x * z - y * w), 2 * (y * z + x * w), 1 - 2 * (x * x + y * y)]);
        const pai = p.pais[i];
        T.push(pai < 0 ? [Q[f * 3] * perna, Q[f * 3 + 1] * perna, Q[f * 3 + 2] * perna] : mv(M[pai], off[i]).map((v, k) => v + T[pai][k]));
        // matriz de pele = R · Bᵗ, com a translação do osso
        const S = []; for (let r = 0; r < 3; r++) for (let k = 0; k < 3; k++) S.push(M[i][r * 3] * B[i][k * 3] + M[i][r * 3 + 1] * B[i][k * 3 + 1] + M[i][r * 3 + 2] * B[i][k * 3 + 2]);
        const t = mv(S, pos[i]);
        for (let r = 0; r < 3; r++) { const d = (linha * W + i * 3 + r) * 4; dados[d] = h(S[r * 3]); dados[d + 1] = h(S[r * 3 + 1]); dados[d + 2] = h(S[r * 3 + 2]); dados[d + 3] = h(T[i][r] - t[r]); }
      }
    }
  }
  const tex = new THREE.DataTexture(dados, W, H, THREE.RGBAFormat, THREE.HalfFloatType);
  tex.minFilter = tex.magFilter = THREE.LinearFilter; tex.generateMipmaps = false; tex.needsUpdate = true;
  return { tex, W, H, inicio };
}

export async function carregarGente(base, { ids = null, max = 40, sombra = true, aniso = 4, fosco = false, extras = null, so = null, sombraLonge = false } = {}) { // extras = arquivo com mais movimentos; so = lista dos movimentos que serão usados (sem o f_/m_)
  const [j, buf] = await Promise.all([fetch(base + 'gente.json').then((r) => r.json()), fetch(base + 'gente.bin').then((r) => r.arrayBuffer())]);
  if (extras) for (const [n, c] of Object.entries(await fetch(extras).then((r) => r.json()))) j.clipes[n] = { n: c.n, R: new Int16Array(Uint8Array.from(atob(c.r), (x) => x.charCodeAt(0)).buffer), Q: Float32Array.from(c.q) };
  const grupo = new THREE.Group(), pessoas = {}, carga = new THREE.TextureLoader();
  await Promise.all(j.pessoas.filter((p) => !ids || ids.includes(p.id)).map(async (p) => {
    const map = await carga.loadAsync(base + p.id + '.webp'); map.flipY = false; map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = aniso;
    const O = assar(buf, p, j.clipes, Object.keys(j.clipes).filter((c) => c[0] === p.g && (!so || so.includes(c.slice(2)))));
    const u = { uOssos: { value: O.tex }, uTamOssos: { value: new THREE.Vector2(O.W, O.H) }, uTempo }, lods = p.lod.map((l, k) => {
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.BufferAttribute((() => { const a = le(buf, Int16Array, l.v, l.nv * 4), f = new Float32Array(l.nv * 3); for (let i = 0; i < l.nv; i++) for (let q = 0; q < 3; q++) f[i * 3 + q] = a[i * 4 + q] / 32767 * 2; return f; })(), 3));
      g.setAttribute('normal', new THREE.BufferAttribute((() => { const a = le(buf, Int8Array, l.n, l.nv * 4), f = new Int8Array(l.nv * 4); f.set(a); return f; })(), 4, true));
      g.setAttribute('uv', new THREE.BufferAttribute(le(buf, Uint16Array, l.u, l.nv * 2).slice(), 2, true));
      g.setAttribute('aJunta', new THREE.BufferAttribute(le(buf, Uint8Array, l.j, l.nv * 4).slice(), 4));
      g.setAttribute('aPeso', new THREE.BufferAttribute(le(buf, Uint8Array, l.q, l.nv * 4).slice(), 4, true));
      g.setIndex(new THREE.BufferAttribute(le(buf, Uint16Array, l.t, l.nt * 3).slice(), 1));
      const an = new THREE.InstancedBufferAttribute(new Float32Array(max * 4), 4), cor = new THREE.InstancedBufferAttribute(new Float32Array(max * 4), 4);
      const an2 = new THREE.InstancedBufferAttribute(new Float32Array(max * 4), 4);
      for (const a of [an, an2, cor]) a.setUsage(THREE.DynamicDrawUsage); g.setAttribute('aAnim', an); g.setAttribute('aAnim2', an2); g.setAttribute('aCor', cor);
      const pesos = k ? 2 : 3, m = vestir(fosco ? new THREE.MeshLambertMaterial({ map, side: THREE.DoubleSide }) : new THREE.MeshStandardMaterial({ map, roughness: 0.82, metalness: 0, side: THREE.DoubleSide }), u, pesos);
      const me = new THREE.InstancedMesh(g, m, max); me.count = 0; me.frustumCulled = false; me.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
      me.castShadow = sombra && (!k || sombraLonge); me.receiveShadow = true;
      if (me.castShadow) me.customDepthMaterial = vestir(new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map, side: THREE.DoubleSide }), u, 2);
      grupo.add(me); return me;
    });
    pessoas[p.id] = { ...p, lods, inicio: O.inicio, clipes: Object.keys(O.inicio) };
  }));
  // lista = [{ id, m: Matrix4, clipe, vel, fase, cor, clipe2, mistura }]; `detalhe(item)` = 0 usa o modelo detalhado, 1 o leve
  function mostrar(lista, detalhe) {
    for (const p of Object.values(pessoas)) for (const l of p.lods) l.count = 0;
    for (const it of lista) {
      const p = pessoas[it.id]; if (!p) continue;
      const l = p.lods[detalhe(it)], i = l.count; if (i >= max) continue;
      l.setMatrixAt(i, it.m); const [a, n] = p.inicio[it.clipe] || p.inicio[p.clipes[0]];
      const w = it.clipe2 ? it.mistura || 0 : 0, at = l.geometry.attributes; at.aAnim.setXYZW(i, a, n, it.vel, it.fase); at.aCor.setXYZW(i, it.cor.r, it.cor.g, it.cor.b, w);
      if (w) { const [a2, n2] = p.inicio[it.clipe2] || [a, n]; at.aAnim2.setXYZW(i, a2, n2, it.vel, it.fase); } l.count = i + 1;
    }
    for (const p of Object.values(pessoas)) for (const l of p.lods) if (l.count) { l.instanceMatrix.needsUpdate = true; l.geometry.attributes.aAnim.needsUpdate = l.geometry.attributes.aAnim2.needsUpdate = true; l.geometry.attributes.aCor.needsUpdate = true; }
  }
  return { grupo, pessoas, mostrar };
}
