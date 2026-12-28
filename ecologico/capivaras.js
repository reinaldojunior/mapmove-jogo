// Família de capivaras num canto sossegado da margem de lá, longe dos caminhos (pedido do dono). Dois adultos e três filhotes: pastam, andam um pouco, uma fica deitada;
// se alguém chega muito perto, saem andando e depois voltam. Lugar inventado. O modelo é o que o jogo já tinha e só é baixado quando alguém chega a 130 m.
import * as THREE from 'three';
import { clone as clonarComOssos } from 'three/addons/utils/SkeletonUtils.js';
import { rigarQuadrupede } from '../src/quadrupede.js';

export const RECANTO = [272, -29.5];
// [x, z a partir do recanto, tamanho, o que faz]
export const FAMILIA = [[0, 0, 1, 'deitada'], [2.6, 0.9, 0.94, 'pasta'], [1.1, 1.7, 0.42, 'pasta'], [-1.5, 1.2, 0.38, 'pasta'], [3.4, 2.2, 0.4, 'pasta']];
const TAU = Math.PI * 2, volta = (a) => Math.atan2(Math.sin(a), Math.cos(a));
export function criarCapivaras({ solo, livre, loader, nivel = 0 }) {
  const g = new THREE.Group(), C = []; g.name = 'capivaras'; let pediu = false, sem = 7; const R = () => { sem = (sem * 16807) % 2147483647; return sem / 2147483647; };
  const pede = () => { pediu = true; loader.loadAsync('/modelos/capivara-leve.glb').then((gl) => { gl.scene.traverse((o) => { if (o.isMesh) for (const m of [].concat(o.material)) { m.metalness = 0; m.metalnessMap = null; m.roughness = 1; m.envMapIntensity = 0.7; m.color.setRGB(0.4, 0.72, 1); } }); // o modelo é laranja; a capivara de verdade é parda
    const modelo = rigarQuadrupede(gl.scene, 0.62); for (const [u, v, e, faz] of FAMILIA) { const m = clonarComOssos(modelo), h = new THREE.Group(), x = RECANTO[0] + u, z = RECANTO[1] + v; m.castShadow = nivel < 2; m.frustumCulled = false; h.add(m); h.scale.setScalar(e); g.add(h); C.push({ h, e, faz, x, z, casa: [x, z], ang: R() * TAU, t: R() * 9, anda: 0, para: null, f: 0, q: 0, d: faz === 'deitada' ? 1 : 0, giro: modelo.userData.giroCabeca || 0, b: Object.fromEntries(m.skeleton.bones.map((o) => [o.name, o])), y0: m.skeleton.bones[0].position.y }); } }).catch((e) => console.warn('capivaras', e)); };
  return { g, bichos: C, atualizar(dt, J, cam) {
    const longe = Math.hypot(cam.position.x - RECANTO[0], cam.position.z - RECANTO[1]); if (longe < 130 && !pediu) pede(); g.visible = longe < 150; if (!g.visible) return;
    for (const c of C) { c.t += dt; const dj = Math.hypot(c.x - J.p.x, c.z - J.p.z), medo = dj < 3.2 && !J.modo;
      if (medo && !c.foge) { const a = Math.atan2(c.x - J.p.x, c.z - J.p.z); for (const q of [0, 0.7, -0.7, 1.4, -1.4]) { const X = c.x + Math.sin(a + q) * 4, Z = c.z + Math.cos(a + q) * 4; if (livre(X, Z)) { c.para = [X, Z]; break; } } c.foge = true; } else if (c.foge && dj > 9) { c.foge = false; c.para = [...c.casa]; }
      if (!c.para && c.faz === 'pasta' && c.t > 8 && R() < dt * 0.14) { const X = c.casa[0] + (R() - 0.5) * 5, Z = c.casa[1] + (R() - 0.5) * 4; if (livre(X, Z)) c.para = [X, Z]; }
      let v = 0; if (c.para) { const X = c.para[0] - c.x, Z = c.para[1] - c.z, l = Math.hypot(X, Z); if (l < 0.25) { c.para = null; c.t = 0; } else { c.ang += Math.max(-dt * 2.6, Math.min(dt * 2.6, volta(Math.atan2(X, Z) - c.ang))); v = c.foge ? 1.9 : 0.55; const nx = c.x + Math.sin(c.ang) * v * dt, nz = c.z + Math.cos(c.ang) * v * dt; if (livre(nx, nz)) { c.x = nx; c.z = nz; } else { c.para = null; v = 0; } } } c.anda += (v - c.anda) * Math.min(1, dt * 6);
      const deita = c.faz === 'deitada' && !c.para && !c.foge ? 1 : 0, B = c.b; c.d += (deita - c.d) * Math.min(1, dt * 2.2); c.f += dt * (2 + c.anda * 6.5 / Math.sqrt(c.e)); const am = Math.min(0.55, c.anda * 0.5); for (let k = 0; k < 4; k++) { const f = c.f + (k === 0 || k === 3 ? 0 : Math.PI), fr = k < 2; B['coxa' + k].rotation.z = Math.sin(f) * am + c.d * (fr ? 1.45 : 1.3); B['canela' + k].rotation.z = Math.max(0, Math.cos(f)) * am * (fr ? -0.9 : 0.9) + c.d * (fr ? -0.2 : 0.15); }
      B.corpo.position.y = c.y0 - c.d * 0.2; const pasta = c.faz === 'pasta' && !c.para ? 0.5 + 0.5 * Math.max(-0.6, Math.sin(c.t * 0.45 + c.casa[0])) : 0; c.q += (pasta - c.q) * Math.min(1, dt * 1.6); B.cabeca.rotation.z = -0.75 * c.q + Math.sin(c.t * 7) * 0.02 * c.q; B.cabeca.rotation.y = c.giro + Math.sin(c.t * 0.31) * 0.35 * (1 - c.q); c.h.position.set(c.x, solo(c.x, c.z) + 0.02, c.z); c.h.rotation.y = c.ang - Math.PI / 2; } } }; // a frente do modelo é +x
}
