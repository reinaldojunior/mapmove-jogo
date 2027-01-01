// Luzes baixas do parque à noite: balizas que jogam luz quente no chão e refletores embutidos com um facho leve. Uma cor só, sem piscar.
// Nenhuma luz de verdade: o que clareia piso, grama, tronco e copa é o mapa de luz de quentes.js (assarQuentes); aqui ficam as peças, os halos e os fachos. No máximo 5 desenhos de noite e 2 de dia.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

import { QUENTES, assarQuentes } from './quentes.js';
import { DECK } from './deck.js';
import { ESPELHO } from './lago.js';

export const TIPOS = ['baliza', 'chao', 'deck'];
// luminárias pequenas presas por dentro do guarda-corpo do deck, viradas para as tábuas
export const LUZES_DECK = [...Array.from({ length: 7 }, (_, i) => [DECK.x0 + 2.4 + i * 6.23, DECK.z0 + 0.16, 'deck']), ...Array.from({ length: 5 }, (_, i) => [DECK.x0 + 5.5 + i * 7.8, DECK.z1 - 0.16, 'deck'])];
export const QUENTE = 0xffc27a; // ~2700 K
const ALTO = 0.7, FACHO = 4.8, RAIO = { baliza: 2.7, chao: 1.3, deck: 0 }, LAMPADA = { baliza: 0.59, chao: 0.1, deck: 0.62 }, ALCANCE = { baliza: [7.5, 1], chao: [10, 0.8], deck: [5.2, 0.85] };
const passa = (a, b, x) => { const k = Math.max(0, Math.min(1, (x - a) / (b - a))); return k * k * (3 - 2 * k); };

// textura branca com transparência f(u, v), com u e v de 0 a 1 (sem canvas, roda também no node)
function textura(l, a, f) {
  const d = new Uint8Array(l * a * 4); for (let j = 0; j < a; j++) for (let i = 0; i < l; i++) { const k = (j * l + i) * 4; d[k] = d[k + 1] = d[k + 2] = 255; d[k + 3] = Math.round(255 * Math.max(0, Math.min(1, f(i / (l - 1), j / (a - 1))))); }
  const t = new THREE.DataTexture(d, l, a); t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.needsUpdate = true; return t;
}
const redondo = (f) => textura(64, 64, (u, v) => { const r = Math.min(1, Math.hypot(u * 2 - 1, v * 2 - 1)); return f(r); });

// cada peça leva a cor nos vértices e um uv fixo: u = 0,25 não acende, u = 0,75 é o vidro da lâmpada
function peca(geo, cor, vidro) {
  const n = geo.attributes.position.count, c = new THREE.Color(cor), C = new Float32Array(n * 3), U = new Float32Array(n * 2);
  for (let i = 0; i < n; i++) { C.set([c.r, c.g, c.b], i * 3); U.set([vidro ? 0.75 : 0.25, 0.5], i * 2); }
  geo.setAttribute('color', new THREE.BufferAttribute(C, 3)); geo.setAttribute('uv', new THREE.BufferAttribute(U, 2)); return geo;
}
const cil = (cima, baixo, alto, y, lados, aberto = false) => new THREE.CylinderGeometry(cima, baixo, alto, lados, 1, aberto).translate(0, y, 0);
const GRAFITE = 0x2b2d2f, VIDRO = 0x9c7f58; // vidro âmbar fosco
const corpoBaliza = (s) => mergeGeometries([
  peca(cil(0.034, 0.038, 0.82, 0.25, s, true), GRAFITE), // haste, enterrada 16 cm para não flutuar na ladeira
  peca(cil(0.062, 0.075, 0.03, 0.015, s), GRAFITE), // pé
  peca(cil(0.105, 0.115, 0.035, ALTO - 0.0175, s), GRAFITE), // chapéu
  peca(cil(0.078, 0.078, 0.15, ALTO - 0.11, s), VIDRO, true), // anel de vidro em toda a volta: é por ele que se vê de onde vem a luz
  peca(cil(0.09, 0.06, 0.03, ALTO - 0.2, s), GRAFITE)]); // anel que segura o vidro
const corpoChao = (s) => mergeGeometries([peca(cil(0.12, 0.14, 0.09, -0.02, s), GRAFITE), peca(new THREE.CircleGeometry(0.088, s).rotateX(-Math.PI / 2).translate(0, 0.029, 0), VIDRO, true)]);

// pontos = [[x, z, 'baliza' | 'chao', força (1 se faltar)], ...]; atualizar(n) com n = 0 dia … 1 noite
// arvores = [[x, z], ...]: o refletor de força inteira a menos de 3 m de um tronco ilumina só aquela árvore, do lado dele
export function criarLuzes({ solo: chao, pontos = [], nivel = 0, arvores = [], mais = false /* soma ao mapa de luz que já existe */, camada = ESPELHO }) {
  const solo = (x, z) => (x > DECK.x0 && x < DECK.x1 && z > DECK.z0 && z < DECK.z1 ? DECK.y : chao(x, z));
  const g = new THREE.Group(); g.name = 'luzes'; const P = pontos.filter((p) => TIPOS.includes(p[2])); if (!P.length) return { g, atualizar() {} };
  const B = P.filter((p) => p[2] === 'baliza'), C = P.filter((p) => p[2] === 'chao'), K = P.filter((p) => p[2] === 'deck'), N = P.filter((p) => p[2] !== 'deck'), o = new THREE.Object3D(), cima = new THREE.Vector3(0, 1, 0), nn = new THREE.Vector3(), lados = nivel === 2 ? 8 : 12;
  const deita = (x, z, h) => { nn.set(solo(x - h, z) - solo(x + h, z), 2 * h, solo(x, z - h) - solo(x, z + h)).normalize(); o.quaternion.setFromUnitVectors(cima, nn); };
  const monta = (geo, mat, Q, poe) => { const m = new THREE.InstancedMesh(geo, mat, Q.length); Q.forEach((p, i) => { o.position.set(p[0], solo(p[0], p[1]), p[1]); o.quaternion.identity(); o.scale.set(1, 1, 1); poe?.(p); o.updateMatrix(); m.setMatrixAt(i, o.matrix); }); m.frustumCulled = false; g.add(m); return m; };
  const clarao = (map, extra) => { const m = new THREE.MeshBasicMaterial({ map, color: QUENTE, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, ...extra }); m.userData.luz = true; return m; };

  // peças: ficam à vista também de dia, com o vidro apagado
  const so = new THREE.DataTexture(new Uint8Array([0, 0, 0, 255, 255, 255, 255, 255]), 2, 1); so.needsUpdate = true;
  const corpo = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.55, metalness: 0.25, emissive: 0xff7a1c /* mais laranja que a luz, senão o vidro aceso vira branco na tela */, emissiveMap: so, emissiveIntensity: 0 });
  if (B.length) monta(corpoBaliza(lados), corpo, B).name = 'balizas';
  if (C.length) monta(corpoChao(lados), corpo, C, ([x, z]) => deita(x, z, 0.3)).name = 'refletores';

  if (K.length) monta(mergeGeometries([peca(new THREE.BoxGeometry(0.2, 0.05, 0.09).translate(0, 0.665, 0), GRAFITE), peca(new THREE.BoxGeometry(0.17, 0.02, 0.07).translate(0, 0.635, 0), VIDRO, true)]), corpo, K).name = 'luzes do deck';
  const dela = (x, z, t, f) => (t === 'chao' && f === 1 ? arvores.filter(([a, b]) => Math.hypot(a - x, b - z) < 3).sort((p, q) => Math.hypot(p[0] - x, p[1] - z) - Math.hypot(q[0] - x, q[1] - z))[0] : null);
  assarQuentes(P.map(([x, z, t, f = 1]) => { const a = dela(x, z, t, f); return a ? [x, z, solo(x, z), 3.4, 0.5, false, a] : [x, z, solo(x, z), ALCANCE[t][0], ALCANCE[t][1] * f, t === 'chao']; }), mais);

  // poça de luz macia, deitada na inclinação do terreno
  const poca = monta(new THREE.PlaneGeometry(2, 2).rotateX(-Math.PI / 2), clarao(redondo((r) => (1 - r * r) ** 2 * (0.35 + 0.65 * Math.exp(-r * r * 5))), { polygonOffset: true, polygonOffsetFactor: -5, polygonOffsetUnits: -12 }), N, ([x, z, t]) => { deita(x, z, RAIO[t] * 0.6); o.position.y += 0.06; o.scale.set(RAIO[t], 1, RAIO[t]); }); poca.name = 'pocas'; poca.renderOrder = -2;

  // brilho pequeno em volta da lâmpada
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(P.flatMap(([x, z, t]) => [x, solo(x, z) + LAMPADA[t], z]), 3));
  const halo = new THREE.Points(geo, new THREE.PointsMaterial({ map: redondo((r) => (1 - r) ** 2 * (0.4 + 0.6 * Math.exp(-r * r * 14))), color: QUENTE, size: 1.1, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, fog: false })); halo.material.userData.luz = true; halo.material.onBeforeCompile = (s) => { s.vertexShader = s.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\nmvPosition.z += 0.16; gl_Position = projectionMatrix * mvPosition;'); }; /* o brilho fica na frente do vidro, não dentro dele */ halo.frustumCulled = false; halo.name = 'halos'; if (nivel < 2) halo.layers.enable(camada); /* brilha também no espelho do lago */ g.add(halo);

  // facho dos refletores: uma folha por luz que gira sozinha para a câmera, com beiras macias; some no alto e quando se chega perto, para não tapar a visão
  let facho = null; if (C.length && nivel < 2) {
    const mat = clarao(textura(32, 64, (u, v) => { const s = Math.abs(u * 2 - 1) / (0.13 + 0.87 * v); return Math.exp(-s * s * 3.2) * (1 - v) ** 1.8 * (1 - Math.abs(u * 2 - 1) ** 4) * passa(0, 0.03, v); }), { side: THREE.DoubleSide });
    mat.onBeforeCompile = (s) => {
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying float vPerto;').replace('#include <project_vertex>', `vec4 pe = modelMatrix * instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0); vec2 ate = cameraPosition.xz - pe.xz; float longe = length(ate); ate /= max(longe, 0.001);
        pe.xyz += vec3(ate.y * position.x, position.y, -ate.x * position.x); vPerto = smoothstep(1.2, 5.0, longe); vec4 mvPosition = viewMatrix * pe; gl_Position = projectionMatrix * mvPosition;`);
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vPerto;').replace('#include <opaque_fragment>', 'diffuseColor.a *= vPerto;\n#include <opaque_fragment>'); };
    mat.customProgramCacheKey = () => 'facho-luzes'; facho = monta(new THREE.PlaneGeometry(1.7, FACHO).translate(0, FACHO / 2, 0), mat, C, () => { o.position.y += 0.03; }); facho.name = 'fachos'; }

  let feito = -1; const atualizar = (n) => { if (n === feito) return; feito = n; const acesa = passa(0.52, 0.74, n), ve = acesa > 0.01; corpo.emissiveIntensity = acesa * 0.8; QUENTES.uQ.value = acesa * 1.15;
    poca.visible = halo.visible = ve; poca.material.opacity = acesa * 0.16; halo.material.opacity = acesa * 0.5; if (facho) { facho.visible = ve; facho.material.opacity = acesa * 0.2; } };
  atualizar(0); return { g, atualizar };
}
