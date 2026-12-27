// Sombra comprida de prédio e árvore no chão (Meia de São Paulo). A sombra de verdade do jogo só alcança 24 m em volta do corredor; esta é
// desenhada numa imagem de 360 m que o acompanha: cada prédio deita o contorno dele no rumo contrário ao do sol, cada árvore deita a copa.
// No material, ela só tira a luz direta do sol (a do céu continua), então soma certo com a sombra de perto. Uma leitura de textura por ponto.
import * as THREE from 'three';

const LADO = 360, CELA = 90, MAIOR = 75; // m: tamanho da imagem, da grade de busca e da sombra mais comprida
const U = { uSomb: { value: null }, uSombInfo: { value: new THREE.Vector4(1e9, 1e9, LADO, LADO) }, uSombForca: { value: 0 } };

export const forcaDaSombraLonga = (k) => { U.uSombForca.value = k; }; // nublado: mais fraca

// modo opcional (parque do Taquaral): o sol passa entre as folhas e faz manchas de luz, e a sombra vale também para o que está acima do chão.
// Precisa ser ligado antes de receberSombraLonga; desligado, as corridas ficam com a conta de sempre.
let furos = false;
export function luzEntreFolhas() {
  if (furos) return; furos = true; const n = 256, c = document.createElement('canvas'), g = c.getContext('2d'); c.width = c.height = n; g.fillStyle = '#000'; g.fillRect(0, 0, n, n); let s = 9; const R = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 330; i++) { const r = 2.5 + 13 * R() ** 2.6, x = R() * n, y = R() * n, a = 0.45 + R() * 0.55; for (const i of [-n, 0, n]) for (const j of [-n, 0, n]) { const X = x + i, Y = y + j; if (X < -r || Y < -r || X > n + r || Y > n + r) continue; const d = g.createRadialGradient(X, Y, r * 0.35, X, Y, r); d.addColorStop(0, `rgba(255,255,255,${a})`); d.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = d; g.fillRect(X - r, Y - r, 2 * r, 2 * r); } }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.NoColorSpace; t.anisotropy = 4; U.uFuro = { value: t }; U.uSombRumo = { value: new THREE.Vector2() }; U.uSombT = { value: 0 };
}
export const ventoNaSombra = (t) => { if (U.uSombT) U.uSombT.value = t; };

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
  U.uSomb.value = tex; U.uSombRumo?.value.set(rumo[0] * alcance, rumo[1] * alcance);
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
  const f = furos ? function (sh, r) {
    antes?.call(this, sh, r); if (sh.fragmentShader.includes('uSombInfo')) return; Object.assign(sh.uniforms, U);
    sh.vertexShader = 'varying vec2 vSomb; uniform vec2 uSombRumo;\n' + sh.vertexShader.replace('#include <project_vertex>', `#include <project_vertex>
      { vec4 pS = vec4(transformed, 1.0);
      #ifdef USE_INSTANCING
        pS = instanceMatrix * pS;
      #endif
      pS = modelMatrix * pS; vSomb = pS.xz + uSombRumo * pS.y; }`);
    sh.fragmentShader = 'varying vec2 vSomb; uniform sampler2D uSomb, uFuro; uniform vec4 uSombInfo; uniform vec2 uSombRumo; uniform float uSombForca, uSombT;\n' + sh.fragmentShader.replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
      { vec2 uvS = (vSomb - uSombInfo.xy) / uSombInfo.zw, bS = min(uvS, 1.0 - uvS), eS = normalize(uSombRumo), qS = vec2(dot(vSomb, eS) * 0.55, dot(vSomb, vec2(-eS.y, eS.x)));
      float ba = sin(uSombT * 0.9) * 0.05, f1 = texture2D(uFuro, qS / 5.3 + vec2(ba * 0.3, 0.0)).r, f2 = texture2D(uFuro, qS.yx / 8.7 + vec2(0.37, 0.11 - ba * 0.4)).r;
      float cS = smoothstep(0.20, 0.62, texture2D(uSomb, uvS).r + (f2 - 0.35) * 0.35) * smoothstep(0.0, 0.12, min(bS.x, bS.y)) * uSombForca, f3 = texture2D(uFuro, qS / 17.0 + 0.61).r, lS = smoothstep(0.16, 0.74, f1 * 0.62 + f2 * 0.42 + (f3 - 0.4) * 0.5);
      float sS = 1.0 - cS * (1.0 - mix(0.10, 0.95, lS)); reflectedLight.directDiffuse *= sS; reflectedLight.directSpecular *= sS; }`);
  } : function (sh, r) {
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
  f.sombraLonga = true; m.onBeforeCompile = f; m.customProgramCacheKey = function () { return (furos ? 'sombra-furos|' : 'sombra-longa|') + chave.call(this) + '|' + String(antes); }; m.needsUpdate = true;
}
