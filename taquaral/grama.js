// Gramado de verdade: lâminas em 3D em volta da câmera, presas ao mundo (andam em blocos, sem escorregar). A pintura do chão diz onde nasce:
// nada em piso, terra, sombra fechada de copa, beira do lago ou área marcada em P.semGrama. A cor sai da mesma conta do chão, para as lâminas sumirem nele ao longe.
import * as THREE from 'three';
import { fotos } from './mundo.js';
import { GLSL } from './beira.js';

const CAMADAS = [ // passo da malha (m), alcance (m), lâminas por tufo, espalhamento do tufo, largura e altura da lâmina
  [[0.15, 9, 5, 0.12, 0.012, 0.1], [0.34, 27, 5, 0.26, 0.026, 0.105]],
  [[0.19, 6.5, 5, 0.14, 0.014, 0.1], [0.46, 19, 5, 0.34, 0.034, 0.11]],
  [[0.36, 11, 5, 0.27, 0.028, 0.105]]];

export function criarGramado(chao, uTempo, { nivel = 0 } = {}) {
  const grupo = new THREE.Group(), uC = { value: new THREE.Vector4() }, frente = new THREE.Vector3(), { uP, tP, cP } = chao.mascara;
  const m = new THREE.MeshStandardMaterial({ roughness: 1, side: THREE.DoubleSide, envMapIntensity: 0.6 });
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, fotos, chao.mascara.beira, { uC, uP, tP: { value: tP }, cP: { value: cP }, uTempo });
    s.vertexShader = s.vertexShader.replace('#include <common>', /* glsl */`#include <common>
      precision highp sampler2DArray; uniform sampler2DArray uCor; uniform sampler2D tP, cP; uniform vec3 uP; uniform vec4 uC; uniform float uTempo; attribute vec2 _cel; attribute vec4 _lam; attribute vec4 _cam; varying vec3 vG; ${GLSL}
      float hs(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
      float ru(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(hs(i), hs(i + vec2(1, 0)), f.x), mix(hs(i + vec2(0, 1)), hs(i + vec2(1, 1)), f.x), f.y); }`)
      .replace('#include <beginnormal_vertex>', 'vec3 objectNormal = vec3(0.0, 1.0, 0.0);')
      .replace('#include <begin_vertex>', /* glsl */`vec3 transformed; {
        // _cam: passo, alcance, largura, altura · _lam: giro, afastamento, sorteio, lado (-1, 0 = ponta, 1)
        vec2 cen = uC.xy + uC.zw * _cam.y * 0.45, c = _cel + floor(cen / _cam.x), q = mod(c, 509.0); float a = hs(q + 0.5), b = hs(q.yx + 17.3), gi = a * 6.283 + _lam.x; vec2 w = (c + vec2(a, b)) * _cam.x + vec2(cos(gi), sin(gi)) * _lam.y;
        vec2 uv = (w - uP.xy) / uP.z; vec3 t = texture2DLodEXT(tP, uv, 0.0).rgb, base = texture2DLodEXT(cP, uv, 0.0).rgb; float d = distance(w, cen), dc = distance(w, uC.xy), n1 = ru(w * 0.045) * 0.6 + ru(w * 0.13 + 7.0) * 0.4, n2 = ru(w * 0.7);
        float vale = step(max(t.r, t.g), 0.04) * smoothstep(0.34, 0.06, t.b) * (1.0 - smoothstep(0.0, 0.07, base.r - base.g + (n2 - 0.5) * 0.09)) * (1.0 - smoothstep(_cam.y * 0.62, _cam.y, d)); float h = _cam.w * (0.55 + 0.55 * n2 + 0.5 * fract(a * 7.0 + _lam.z)) * vale, ponta = 1.0 - abs(_lam.w), bd = beira(w), borda = 1.0 - smoothstep(0.7, 1.8, bd); h *= step(0.25, bd) * (1.0 - smoothstep(0.25, 0.6, barroB(w, bd) * step(bd, 5.05))) * (1.0 + 0.9 * borda); // na borda a grama é mais comprida
        float g2 = gi * 1.7 + _lam.z * 6.283; vec2 dir = vec2(cos(g2), sin(g2)); float vento = sin(uTempo * 1.9 + w.x * 0.55 + w.y * 0.35) * 0.18 + sin(uTempo * 4.3 + a * 6.0) * 0.06;
        transformed = vec3(w.x, h * ponta - 0.004 + (bd < 2.6 ? perfil(bd) : 0.0), w.y); transformed.xz += dir.yx * vec2(1.0, -1.0) * _lam.w * _cam.z * (0.7 + 0.6 * b) * clamp(dc / (_cam.y * 0.5), 0.32, 1.25) * step(0.001, h) + ponta * h * (dir * (0.35 + 0.5 * _lam.z) + vec2(vento, vento * 0.6));
        vec3 fg = textureLod(uCor, vec3(w / 2.6, 0.0), 5.0).rgb; vG = fg * base / vec3(0.205, 0.323, 0.065) * mix(vec3(0.72, 0.86, 0.66), vec3(1.30, 1.12, 0.86), n1) * mix(0.5, 1.5 + 0.4 * (_lam.z - 0.5), ponta); }`.replaceAll('texture2DLodEXT', 'textureLod'));
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vG;').replace('#include <map_fragment>', 'diffuseColor.rgb = vG;')
      .replace('#include <normal_fragment_begin>', 'float faceDirection = 1.0; vec3 normal = normalize(vNormal); vec3 nonPerturbedNormal = normal;');
  };
  m.customProgramCacheKey = () => 'gramado';
  for (const [passo, R, L, esp, larg, alt] of CAMADAS[Math.min(2, nivel)]) {
    const g = new THREE.InstancedBufferGeometry(), lam = [], cam = [], pos = []; for (let i = 0; i < L; i++) for (const l of [-1, 1, 0]) { lam.push(i / L * 6.283, esp * (0.25 + 0.75 * ((i * 0.618) % 1)), (i * 0.381 + 0.13) % 1, l); cam.push(passo, R, larg, alt); pos.push(0, 0, 0); }
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(pos.map((_, i) => +(i % 3 === 1)), 3)); g.setAttribute('_lam', new THREE.Float32BufferAttribute(lam, 4)); g.setAttribute('_cam', new THREE.Float32BufferAttribute(cam, 4));
    const n = Math.ceil(R / passo), cel = []; for (let i = -n; i <= n; i++) for (let j = -n; j <= n; j++) if (Math.hypot(i, j) <= n + 1) cel.push(i, j); g.setAttribute('_cel', new THREE.InstancedBufferAttribute(new Float32Array(cel), 2)); g.instanceCount = cel.length / 2;
    const q = new THREE.Mesh(g, m); q.frustumCulled = false; q.receiveShadow = true; q.userData.R = R; q.matrixAutoUpdate = false; grupo.add(q);
  }
  // o centro fica à frente da câmera, para não gastar lâmina atrás dela; de cima (pulo, tirolesa) as lâminas nem aparecem
  return { grupo, material: m, atualizar(cam) { grupo.visible = cam.position.y < 14; cam.getWorldDirection(frente); const l = Math.hypot(frente.x, frente.z) || 1; uC.value.set(cam.position.x, cam.position.z, frente.x / l, frente.z / l); } };
}
