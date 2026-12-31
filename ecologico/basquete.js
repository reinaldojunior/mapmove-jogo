// Arremesso na meia quadra, com as mesmas contas da bola de basquete do Taquaral (só diversão: não conta para nada).
import * as THREE from 'three';
import { ALTO_QUADRA, CESTA_POS, ladosDaQuadra, naQuadra } from './pecasEntorno.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z), R = 0.135, CHAO = ALTO_QUADRA;
export const CESTA = { x: CESTA_POS.x, y: CESTA_POS.y, z: CESTA_POS.z, tz: CESTA_POS.tabela };
const MEIO = [CESTA.x + 1.2, 41.2];
export function criarBasquete() {
  const c = document.createElement('canvas'); c.width = 256; c.height = 128; const g = c.getContext('2d'); g.fillStyle = '#d9702a'; g.fillRect(0, 0, 256, 128); g.strokeStyle = '#2a1a12'; g.lineWidth = 3; for (const x of [0, 64, 128, 192]) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 128); g.stroke(); } g.beginPath(); g.moveTo(0, 64); g.lineTo(256, 64); g.stroke();
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const m = new THREE.Mesh(new THREE.SphereGeometry(R, 20, 14), new THREE.MeshStandardMaterial({ map: t, roughness: 0.6 })); m.castShadow = true;
  const B = { p: V(MEIO[0], CHAO + R, MEIO[1]), v: V(0, 0, 0), vai: null, seguidas: 0, feitas: 0 }, eixo = V(0, 0, 0); m.position.copy(B.p);
  return { g: m, B,
    perto(x, z) { const d = Math.hypot(x - CESTA.x, z - CESTA.z); return !B.vai && naQuadra(x, z, 0.3) && d > 0.7 && d < 10.5 ? d : null; },
    arremessa(p, d, parado, sorte = Math.random()) { const acerta = sorte < (0.98 - d * 0.055) * (parado ? 1 : 0.6), T = 0.62 + d * 0.075, e = acerta ? [0, 0] : [Math.cos(sorte * 91) * 0.27, Math.sin(sorte * 91) * 0.27]; B.p.set(p.x, p.y + 2.05, p.z); B.v.set((CESTA.x + e[0] - B.p.x) / T, (CESTA.y + 0.02 - B.p.y) / T + 4.9 * T, (CESTA.z + e[1] - B.p.z) / T); B.vai = { t: 0, T, acerta, pts: d > 6.9 ? 3 : 2 }; },
    atualizar(dt, diz) {
      B.v.y -= 9.8 * dt; B.p.addScaledVector(B.v, dt);
      if (B.vai) { const a = B.vai; a.t += dt; if (a.t >= a.T) { B.vai = null; if (a.acerta) { B.seguidas++; B.feitas++; diz(`🏀 Cesta! ${a.pts} pontos` + (B.seguidas > 1 ? ` · ${B.seguidas} seguidas` : '')); B.p.set(CESTA.x, CESTA.y - 0.15, CESTA.z); B.v.set(0, -2.2, 0); } else { B.seguidas = 0; diz('🏀 Bateu no aro'); B.v.set(B.v.z * 0.3, 2.2, 1.8 - B.v.x * 0.3); } } }
      else { if (B.p.y < CHAO + R) { B.p.y = CHAO + R; B.v.y = B.v.y < -0.8 ? -B.v.y * 0.62 : 0; const a = Math.exp(-dt * (B.v.y ? 0.4 : 0.75)); B.v.x *= a; B.v.z *= a; } for (const l of ladosDaQuadra(B.p.x, B.p.z)) if (l.d < R) { B.p.x += l.nx * (R - l.d); B.p.z += l.nz * (R - l.d); const vn = B.v.x * l.nx + B.v.z * l.nz; if (vn < 0) { B.v.x -= 1.6 * vn * l.nx; B.v.z -= 1.6 * vn * l.nz; } } } // o alambrado segura a bola
      m.position.copy(B.p); const s = Math.hypot(B.v.x, B.v.z); if (s > 0.02) m.rotateOnWorldAxis(eixo.set(B.v.z / s, 0, -B.v.x / s), s * dt / R);
    } };
}
