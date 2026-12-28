// Área dos painéis solares a leste do Skate Park, no quadro de medidas de entorno.js.
// MEDIDO na foto de cima antiga (sem data, de antes da quadra) e conferido na aérea recente (sem data): cantos e postes da cerca, 4 fileiras de 17 placas, brita, eletrodutos, portão e caixa cinza do canto.
// APROXIMADO: alturas e inclinação de 15° (tiradas das sombras e da largura vista de cima; o dono confirmou que são mais inclinadas que na 1ª versão), pés de metal, desenho da caixa cinza e para que ela serve (na foto recente a árvore cobre a caixa).
import * as THREE from 'three';
import { V, pinta, caixa, barra } from '../taquaral/pecas.js';

export const SOLAR_P = [[75.4, 17.1], [89.15, 17.75], [88.5, 39.45], [74.75, 38.85]]; // cantos da cerca verde
export const CAIXA_SOLAR = { x0: 72.3, x1: 74.45, z0: 37.0, z1: 38.85, alto: 1.15 };
export const FILEIRAS = 4, PLACAS = 17, PASSO_FILEIRA = 2.63;
const PLACA = 0.98, LARG = 1.5, INCL = 0.262, BAIXO = 0.2, GIRO = -0.032, QUADRO = new THREE.Matrix4().makeRotationY(GIRO).setPosition(77.36, 0, 20.2), COMP = PLACA * PLACAS;
const em = (u, y, v) => V(u, y, v).applyMatrix4(QUADRO), alto = (d) => BAIXO + d * Math.tan(INCL);

function textura() { const c = document.createElement('canvas'); c.width = 320; c.height = 192; const g = c.getContext('2d'); g.fillStyle = '#e4eaef'; g.fillRect(0, 0, 320, 192); g.fillStyle = '#2c3850'; g.fillRect(6, 6, 308, 180); for (let i = 0; i < 9; i++) for (let k = 0; k < 6; k++) { g.fillStyle = (i * 7 + k * 3) % 5 ? '#394866' : '#40506f'; g.fillRect(8 + i * 33.9, 8 + k * 29.4, 32.4, 28); } g.fillStyle = 'rgba(200,214,232,.35)'; for (let k = 0; k < 6; k++) for (const d of [8, 18]) g.fillRect(10, 10 + k * 28.8 + d, 300, 0.8); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; return t; }

// as 68 placas numa malha só
export function placasSolares() {
  const P = [], T = [], K = []; for (let f = 0; f < FILEIRAS; f++) for (let i = 0; i < PLACAS; i++) { const u0 = f * PASSO_FILEIRA, u1 = u0 + LARG * Math.cos(INCL), a = em(u0, BAIXO + 0.03, i * PLACA), b = em(u1, alto(u1 - u0) + 0.03, i * PLACA), c = em(u1, alto(u1 - u0) + 0.03, (i + 1) * PLACA), d = em(u0, BAIXO + 0.03, (i + 1) * PLACA), k = (f === 2 && i === 3) || (f === 1 && i === 5) /* as duas mais claras, set/2025 */; for (const [p, s, t] of [[a, 0, 1], [d, 0, 0], [c, 1, 0], [a, 0, 1], [c, 1, 0], [b, 1, 1]]) { P.push(p.x, p.y, p.z); T.push(s, t); K.push(...(k ? [1.5, 1.35, 1.15] : [1, 1, 1])); } } // uma placa é mais clara na foto
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(T, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(K, 3)); g.computeVertexNormals();
  const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ map: textura(), vertexColors: true, roughness: 0.32, metalness: 0.1 })); m.receiveShadow = true; m.name = 'placas solares'; return m;
}

export function solar(L, { alambrado, brita, concreto }) {
  // brita entre as fileiras
  { const q = [[-0.15, -0.35], [FILEIRAS * PASSO_FILEIRA - 0.65, -0.35], [FILEIRAS * PASSO_FILEIRA - 0.65, COMP + 0.35], [-0.15, COMP + 0.35]].map(([u, v]) => em(u, 0, v)), e = new THREE.ExtrudeGeometry(new THREE.Shape(q.map((p) => new THREE.Vector2(p.x, -p.z))), { depth: 0.05, bevelEnabled: false }); e.rotateX(-Math.PI / 2); L.push(brita(e)); }
  // corpo das fileiras, trilhos e pés
  for (let f = 0; f < FILEIRAS; f++) {
    const u = f * PASSO_FILEIRA, w = LARG * Math.cos(INCL), e = new THREE.BoxGeometry(LARG, 0.045, COMP); e.rotateZ(INCL); e.translate(u + w / 2, (BAIXO + alto(w)) / 2 - 0.045, COMP / 2); e.applyMatrix4(QUADRO); L.push(pinta(e, 0xc3cad0));
    for (const d of [0.3, w - 0.3]) L.push(barra(em(u + d, alto(d) - 0.05, 0.05), em(u + d, alto(d) - 0.05, COMP - 0.05), 0.025, 0x9aa1a6));
    for (let k = 0; k < 7; k++) { const v = 0.35 + k * (COMP - 0.7) / 6; for (const d of [0.3, w - 0.3]) L.push(barra(em(u + d, 0, v), em(u + d, alto(d) - 0.05, v), 0.03, 0x9aa1a6)); }
    const j = em(u + 0.12, 0.2, -0.3); L.push(caixa(0.2, 0.26, 0.12, [j.x, j.y, j.z], 0xe9ecec, GIRO)); for (const d of [0.1, 1.1]) { const s = em(u + d, 0.12, COMP + 0.22); L.push(caixa(0.22, 0.1, 0.14, [s.x, s.y, s.z], 0xdfe3e3, GIRO)); }
  }
  const fim = (FILEIRAS - 1) * PASSO_FILEIRA; L.push(barra(em(0.1, 0.1, -0.3), em(fim + 0.2, 0.1, -0.3), 0.03, 0x3a3d40), barra(em(1.1, 0.1, COMP + 0.24), em(fim + 1.4, 0.1, COMP + 0.24), 0.03, 0xc9cdcd));
  // cerca verde de 1,5 m, poste a cada 2 m, e o portão do lado sul
  alambrado([...SOLAR_P, SOLAR_P[0]], 1.5, 1.97, 0x2e6b46);
  { const [, , c, d] = SOLAR_P, s = (x) => d[1] + (c[1] - d[1]) * (x - d[0]) / (c[0] - d[0]), a = V(85.5, 0, s(85.5) + 0.05), b = V(86.52, 0, s(86.52) + 0.05), y = (p, h) => V(p.x, h, p.z), k = 0x255a3a; for (const p of [a, b]) L.push(barra(p, y(p, 1.62), 0.045, k)); L.push(barra(y(a, 0.1), y(b, 0.1), 0.03, k), barra(y(a, 1.5), y(b, 1.5), 0.03, k), barra(y(a, 0.1), y(b, 1.5), 0.022, k), caixa(0.14, 0.12, 0.08, [b.x - 0.12, 0.85, b.z + 0.03], 0xb9bdbd)); }
  // caixa cinza encostada no canto da cerca, com tampa
  { const c = CAIXA_SOLAR, x = (c.x0 + c.x1) / 2, z = (c.z0 + c.z1) / 2; L.push(concreto(caixa(c.x1 - c.x0 - 0.16, c.alto - 0.1, c.z1 - c.z0 - 0.16, [x, (c.alto - 0.1) / 2, z], 0xb5b3aa)), concreto(caixa(c.x1 - c.x0, 0.1, c.z1 - c.z0, [x, c.alto - 0.05, z], 0xb5b3aa))); }
}
