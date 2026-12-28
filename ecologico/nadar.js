// Mergulho e nado no lago. Só mergulha quem corre ou anda para a água e a alcança; em qualquer outro lugar o pulo é o comum (taquaral/pulo.js).
// Quem está na água volta andando pelo barranco, ou pelo botão "Sair da água". O corpo usa os movimentos do Taquaral (nado.js).
import * as THREE from 'three';
import { nadarGravado, mergulhar, ESTILOS } from '../taquaral/nado.js';
import { NIVEL_LAGO as N } from './alturas.js';
import { AGUA, BEIRA } from './lago.js';
import { noDeck } from './deck.js';
import { CANTOS_RUINA, RUINA, ILHOTA } from './ruina.js';

export const dentro = (p, x, z) => { let d = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) { const [a, b] = p[i], [u, v] = p[j]; if (b > z !== v > z && x < (u - a) * (z - b) / (v - b) + a) d = !d; } return d; };
// no lago, o que segura quem nada: o pilar da ruína e a ilhota
const FOLGA = 1 + 1.3 / RUINA.larg, PILAR = CANTOS_RUINA.map(([x, z]) => [RUINA.x + (x - RUINA.x) * FOLGA, RUINA.z + (z - RUINA.z) * FOLGA]);
export const preso = (x, z) => dentro(PILAR, x, z) || Math.hypot(x - ILHOTA.x, z - ILHOTA.z) < ILHOTA.a + 0.3;
export const noBarranco = (x, z) => dentro(BEIRA, x, z);
export const G = 13, SOBE = 6.9, VMAX = 6.4;
// tempo no ar de quem pula da altura y até o corpo entrar na água
export const tempoNoAr = (y) => (SOBE + Math.sqrt(SOBE * SOBE + 2 * G * Math.max(0, y - N + 0.5))) / G;
// velocidade para cair na água seguindo no rumo ang, ou null se ela não está ao alcance
export function alcanceDaAgua(funda, x, z, y, ang) { const T = tempoNoAr(y), s = Math.sin(ang), c = -Math.cos(ang); for (let d = 0.6; d < VMAX * T - 0.7; d += 0.3) if (funda(x + s * d, z + c * d) && funda(x + s * (d + 0.7), z + c * (d + 0.7))) return Math.max(2.4, (d + 0.7) / T); return null; }

function bolinha() { const c = document.createElement('canvas'); c.width = c.height = 32; const g = c.getContext('2d'), r = g.createRadialGradient(16, 16, 1, 16, 16, 15); r.addColorStop(0, '#fff'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 32, 32); return new THREE.CanvasTexture(c); }
export function criarNado({ J, eu, uTempo, piso, sons, nivel = 0 }) {
  const g = new THREE.Group(); g.name = 'nado'; const funda = (x, z) => piso(x, z) < N - 0.5 && !noDeck(x, z) && !preso(x, z) && dentro(AGUA, x, z);
  const Q = [260, 180, 110][nivel], p = new Float32Array(Q * 3), v = new Float32Array(Q * 3), geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(p, 3)); let tG = 9;
  const gotas = new THREE.Points(geo, new THREE.PointsMaterial({ color: 0xeef8fb, size: 0.17, map: bolinha(), transparent: true, opacity: 0.8, depthWrite: false })); gotas.frustumCulled = false; gotas.visible = false; g.add(gotas);
  const gA = new THREE.RingGeometry(0.86, 1, 40).rotateX(-Math.PI / 2), aneis = Array.from({ length: 7 }, () => { const m = new THREE.Mesh(gA, new THREE.MeshBasicMaterial({ color: 0xdcecee, transparent: true, opacity: 0, depthWrite: false })); m.visible = false; m.userData.t = 9; g.add(m); return m; }); let vez = 0, braco = 0;
  const anel = (x, z, r) => { const a = aneis[vez++ % aneis.length]; a.position.set(x, N + 0.025, z); a.userData.t = 0; a.userData.r = r; a.visible = true; };
  function respingo(x, z, f) { sons?.mergulho(f); tG = 0; gotas.visible = true; for (let i = 0; i < Q; i++) { const a = i * 2.4, r = 0.2 + (i % 17) / 17 * 0.65; p.set([x + Math.cos(a) * r, N, z + Math.sin(a) * r], i * 3); v.set([Math.cos(a) * r * 3 * f, (2.2 + (i * 7 % 13) / 13 * 4.2) * f, Math.sin(a) * r * 3 * f], i * 3); } geo.attributes.position.needsUpdate = true; for (const r of [1, 1.7, 2.5]) anel(x, z, r); }
  return { g, funda, respingo,
    // tenta mergulhar: ajusta o impulso para o corpo cair na água
    mergulha() { if (J.v < 1.2) return false; const k = alcanceDaAgua(funda, J.p.x, J.p.z, J.p.y, J.ang); if (k === null) return false; J.salta = true; J.v = Math.max(k, Math.min(J.v, VMAX)); J.vy = SOBE; J.noAr = true; J.tAr = 0; eu.toca('Parado', 1, 0.1); return true; },
    // por onde o corpo passa na água e no ar do mergulho
    livre: (x, z) => noBarranco(x, z) && !noDeck(x, z) && !preso(x, z) && piso(x, z) < J.p.y + 1.9,
    entra(f) { J.noAr = J.salta ? false : J.noAr; J.nada = true; respingo(J.p.x, J.p.z, f); },
    // altura de quem nada; devolve falso quando já dá pé
    boia(dt) { if (piso(J.p.x, J.p.z) > N - 0.42) { J.nada = false; J.desliza = 0; return false; } J.afunda = Math.max(0, (J.afunda || 0) - dt * 1.3); J.p.y += (N - 1.22 - J.afunda + Math.sin(uTempo.value * 2) * 0.05 - J.p.y) * Math.min(1, dt * 4.5); if (J.v > 0.6 && (braco += dt) > 0.75) { braco = 0; anel(J.p.x, J.p.z, 0.8); } return true; },
    // corpo deitado na água ou no arco do mergulho; chamar no lugar de mix.update
    postura(dt, pe) {
      const alvo = J.nada ? (J.desliza > 0 ? 1.75 : J.v > 0.45 ? [1.27, 1.48, 1.34, 1.36][J.estilo ?? 0] : 0.12) : J.salta ? Math.min(2.55, 0.35 + Math.max(0, 1.25 - J.vy * 0.19)) : 0; J.deita = (J.deita || 0) + (alvo - (J.deita || 0)) * Math.min(1, dt * (J.salta ? 11 : J.nada ? 5 : 9)); if (J.deita < 0.004) J.deita = 0;
      const cy = 0.95; eu.corpo.rotation.x = J.deita; eu.corpo.position.set(0, cy - cy * Math.cos(J.deita) + (J.nada ? 0.24 * Math.min(1, J.deita / 1.3) + (J.boia || 0) : 0), -cy * Math.sin(J.deita)); eu.mix.update(dt); if (!J.nada && !J.salta) { J.boia = 0; return; }
      if (J.nada && J.desliza <= 0) { J.fase = (J.fase || 0) + dt * (J.v > 0.45 ? 0.55 + J.v * 0.28 : 0.75); const vai = J.v > 0.45; if (vai) J.tNado = (J.tNado || 0) + dt; const e = Math.floor((J.tNado || 0) / 10) % 4; if (e !== J.estilo && vai) { J.antes = J.estilo ?? e; J.estilo = e; J.troca = J.estilo === J.antes ? 1 : 0; } J.troca = Math.min(1, (J.troca ?? 1) + dt / 0.9); // 10 s em cada estilo, com mistura na troca
        const m = J.troca * J.troca * (3 - 2 * J.troca), k = Math.max(0, Math.min(1, (J.deita - 0.3) / 0.9)), r = (i) => (ESTILOS[i ?? 0] === 'costas' ? Math.PI : 0); nadarGravado(eu, J.fase, ESTILOS[J.antes ?? 0], ESTILOS[J.estilo ?? 0], m, (r(J.antes) * (1 - m) + r(J.estilo) * m) * k, k);
        eu.f.updateMatrixWorld(true); pe.setFromMatrixPosition(eu.ossos.neck.matrixWorld); const falta = N + 0.02 - (pe.y - (J.boia || 0)); J.boia = k > 0.6 ? (J.boia || 0) + (Math.max(-0.4, Math.min(0.4, falta)) - (J.boia || 0)) * Math.min(1, dt * 1.6) : (J.boia || 0) * (1 - Math.min(1, dt * 4));
      } else { J.boia = 0; mergulhar(eu, J.nada ? 1 : Math.min(1, J.tAr * 4)); } },
    atualizar(dt) { if (tG < 1.6) { tG += dt; for (let i = 0; i < Q; i++) { v[i * 3 + 1] -= 9.8 * dt; for (let k = 0; k < 3; k++) p[i * 3 + k] += v[i * 3 + k] * dt; if (p[i * 3 + 1] < N - 0.1) p[i * 3 + 1] = -60; } geo.attributes.position.needsUpdate = true; } else gotas.visible = false;
      for (const a of aneis) if (a.visible) { const d = a.userData; d.t += dt; const k = d.t / 1.7; if (k >= 1) { a.visible = false; continue; } a.scale.setScalar(0.4 + k * 2.6 * d.r); a.material.opacity = 0.32 * (1 - k); } } };
}
