// Sombra comprida de prédio e árvore no chão (Meia de São Paulo). A sombra de verdade do jogo só alcança 24 m em volta do corredor; esta é
// desenhada numa imagem de 360 m que o acompanha: cada prédio deita o contorno dele no rumo contrário ao do sol, cada árvore deita a copa.
// No material, ela só tira a luz direta do sol (a do céu continua), então soma certo com a sombra de perto. Uma leitura de textura por ponto.
import * as THREE from 'three';

const LADO = 360, CELA = 90, MAIOR = 75; // m: tamanho da imagem, da grade de busca e da sombra mais comprida
const U = { uSomb: { value: null }, uSombInfo: { value: new THREE.Vector4(1e9, 1e9, LADO, LADO) }, uSombForca: { value: 0 } };

export const forcaDaSombraLonga = (k) => { U.uSombForca.value = k; }; // nublado: mais fraca

// contorno e deslocamento da sombra de um prédio: os lados "varridos" até a ponta. Separado para o teste
export function sombraDoPredio(pts, h, [dx, dz], alcance) {
  const k = Math.min(h * alcance, MAIOR), vx = dx * k, vz = dz * k, out = [pts, pts.map(([x, z]) => [x + vx, z + vz])];
  pts.forEach(([ax, az], i) => { const [bx, bz] = pts[(i + 1) % pts.length]; out.push([[ax, az], [bx, bz], [bx + vx, bz + vz], [ax + vx, az + vz]]); });
  return out;
}

// predios = [{ pts, h }], arvores = [{ x, z, r, h }], sol = direção de onde vem a luz (Vector3)
export function criarSombraLonga({ predios, arvores, sol, nivel }) {
  const N = nivel >= 2 ? 512 : 1024, cv = document.createElement('canvas'), g = cv.getContext('2d'); cv.width = cv.height = N;
  const tex = new THREE.CanvasTexture(cv); tex.flipY = false; tex.generateMipmaps = false; tex.minFilter = tex.magFilter = THREE.LinearFilter; tex.colorSpace = THREE.NoColorSpace;
  const plano = Math.hypot(sol.x, sol.z) || 1, rumo = [-sol.x / plano, -sol.z / plano], alcance = plano / Math.max(0.2, sol.y), grade = new Map();
  const guarda = (o, x0, z0, x1, z1) => { for (let i = Math.floor(x0 / CELA); i <= Math.floor(x1 / CELA); i++) for (let j = Math.floor(z0 / CELA); j <= Math.floor(z1 / CELA); j++) { const k = i + ',' + j; if (!grade.has(k)) grade.set(k, []); grade.get(k).push(o); } };
  for (const b of predios) {
    const k = Math.min(b.h * alcance, MAIOR), xs = b.pts.flatMap((p) => [p[0], p[0] + rumo[0] * k]), zs = b.pts.flatMap((p) => [p[1], p[1] + rumo[1] * k]);
    guarda({ pts: b.pts, h: b.h }, Math.min(...xs), Math.min(...zs), Math.max(...xs), Math.max(...zs));
  }
  arvores.forEach((a, i) => { const k = a.h * alcance, x = a.x + rumo[0] * k, z = a.z + rumo[1] * k; guarda({ x, z, r: a.r, i, tronco: [a.x, a.z] }, Math.min(x, a.x) - a.r, Math.min(z, a.z) - a.r, Math.max(x, a.x) + a.r, Math.max(z, a.z) + a.r); });
  let xP = 1e9, zP = 1e9;
  function pintar(cx, cz) {
    const x0 = cx - LADO / 2, z0 = cz - LADO / 2, k = N / LADO, vistos = new Set();
    g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#000'; g.fillRect(0, 0, N, N); g.setTransform(k, 0, 0, k, -x0 * k, -z0 * k); g.fillStyle = '#fff'; g.strokeStyle = '#fff'; g.lineWidth = 0.35;
    for (let i = Math.floor(x0 / CELA); i <= Math.floor((x0 + LADO) / CELA); i++) for (let j = Math.floor(z0 / CELA); j <= Math.floor((z0 + LADO) / CELA); j++) for (const o of grade.get(i + ',' + j) || []) {
      if (vistos.has(o)) continue; vistos.add(o);
      if (o.pts) for (const p of sombraDoPredio(o.pts, o.h, rumo, alcance)) { g.beginPath(); p.forEach(([x, z], n) => (n ? g.lineTo(x, z) : g.moveTo(x, z))); g.closePath(); g.fill(); }
      else { // copa recortada: cinco bolas em volta do meio
        g.beginPath(); for (let n = 0; n < 6; n++) { const a = n * 1.2566 + o.i, d = n < 5 ? o.r * 0.42 : 0, r = o.r * (n < 5 ? 0.5 + ((o.i * 7 + n * 3) % 5) * 0.035 : 0.66), x = o.x + Math.cos(a) * d, z = o.z + Math.sin(a) * d; g.moveTo(x + r, z); g.arc(x, z, r, 0, 6.2832); } g.fill();
        g.beginPath(); g.moveTo(...o.tronco); g.lineTo(o.x, o.z); g.stroke();
      }
    }
    U.uSombInfo.value.set(x0, z0, LADO, LADO); tex.needsUpdate = true;
  }
  U.uSomb.value = tex;
  return {
    // a imagem é redesenhada quando o corredor anda 45 m (120 m dela sempre sobram à frente e atrás)
    atualizar(x, z) { if (Math.hypot(x - xP, z - zP) < 45) return; xP = x; zP = z; pintar(x, z); },
    descartar() { U.uSombInfo.value.set(1e9, 1e9, LADO, LADO); tex.dispose(); }
  };
}

// põe a sombra num material (uma vez; fora da prova a força é 0 e nada muda)
export function receberSombraLonga(m) {
  if (!m?.isMeshStandardMaterial || m.onBeforeCompile?.sombraLonga) return;
  const antes = m.onBeforeCompile, chave = m.customProgramCacheKey;
  const f = function (sh, r) {
    antes?.call(this, sh, r); if (sh.fragmentShader.includes('uSombInfo')) return; // já veio de dentro
    Object.assign(sh.uniforms, U);
    sh.vertexShader = 'varying vec2 vSomb;\n' + sh.vertexShader.replace('#include <project_vertex>', `#include <project_vertex>
      { vec4 pS = vec4(transformed, 1.0);
      #ifdef USE_INSTANCING
        pS = instanceMatrix * pS;
      #endif
      vSomb = (modelMatrix * pS).xz; }`);
    sh.fragmentShader = 'varying vec2 vSomb; uniform sampler2D uSomb; uniform vec4 uSombInfo; uniform float uSombForca;\n' + sh.fragmentShader.replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
      { vec2 uvS = (vSomb - uSombInfo.xy) / uSombInfo.zw, bS = min(uvS, 1.0 - uvS); float sS = 1.0 - 0.9 * uSombForca * smoothstep(0.25, 0.75, texture2D(uSomb, uvS).r) * smoothstep(0.0, 0.12, min(bS.x, bS.y));
        reflectedLight.directDiffuse *= sS; reflectedLight.directSpecular *= sS; }`);
  };
  f.sombraLonga = true; m.onBeforeCompile = f; m.customProgramCacheKey = function () { return 'sombra-longa|' + chave.call(this) + '|' + String(antes); }; m.needsUpdate = true;
}
