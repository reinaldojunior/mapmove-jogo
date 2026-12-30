// As duas placas que estavam sem nada escrito (pedido do dono do jogo).
// Bege, na entrada do estacionamento do lago: na foto real ela traz o desenho do parque, sem detalhe que dê para ler. Aqui o mapa é o do próprio jogo, com os lugares que existem.
// Preta, ao lado do caminho da entrada da trilha: a real não tem nada que dê para ler; o desenho (ipês, lago e capivara de um lado, a corrida do outro) é nosso.
import * as THREE from 'three';
import { solo } from './relevo.js';
import { PAINEL } from './leste.js';

const LETRA = (n, p = 900) => `${p} ${n}px "Arial Black", Inter, system-ui, sans-serif`;
const tela = (w, h, faz) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); g.lineCap = g.lineJoin = 'round'; g.textAlign = 'center'; g.textBaseline = 'middle'; faz(g, w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return new THREE.MeshStandardMaterial({ map: t, roughness: 0.7 }); };
const linha = (g, txt, x, y, corpo, larg, cor) => { g.font = LETRA(corpo); const w = g.measureText(txt).width; g.save(); g.translate(x, y); if (w > larg) g.scale(larg / w, 1); g.fillStyle = cor; g.fillText(txt, 0, 0); g.restore(); };
const bloco = (g, x, y, w, h, r, cor) => { g.fillStyle = cor; g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); };

// ── o mapa: [nome, x, z do lugar, x, z da etiqueta]
export const NO_MAPA = [['Pista de skate', 34, 32, 72, 92], ['Quadra', -20, 41, -36, 72], ['Ruína', 34, -22, 28, -98], ['Campo', 218, -70, 196, -30], ['Bicicross', 320, -90, 322, -36], ['Bosque dos ipês', 140, 58, 228, 94], ['Deck', 391, 41, 352, 80], ['Figueira', 463, 23, 470, 84], ['Estacionamento', 445, -128, 520, -92]];
const AREA = { x0: -78, x1: 602, z0: -186, z1: 116 };
function mapa(g, w, h, base, LIM) {
  g.fillStyle = '#f3ead2'; g.fillRect(0, 0, w, h); bloco(g, 24, 22, w - 48, 130, 26, '#1f5a3c'); linha(g, 'PARQUE ECOLÓGICO DE INDAIATUBA', w / 2, 90, 96, w - 130, '#fff8e4');
  const X = 24, Y = 168, L = w - 48, A = h - 192, e = L / (AREA.x1 - AREA.x0), px = (x) => X + (x - AREA.x0) * e, pz = (z) => Y + (z - AREA.z0) * e, k = base.k;
  g.save(); g.beginPath(); g.roundRect(X, Y, L, A, 22); g.clip(); g.drawImage(base, (AREA.x0 - LIM.x0) * k, (AREA.z0 - LIM.z0) * k, L / e * k, A / e * k, X, Y, L, A); g.fillStyle = 'rgba(243,234,210,.16)'; g.fillRect(X, Y, L, A);
  g.save(); g.translate(px(262), pz(6)); g.rotate(-0.1); g.font = `italic ${LETRA(58, 800)}`; g.fillStyle = '#eaf7fa'; g.fillText('Lago', 0, 0); g.restore();
  for (const [n, x, z, a, b] of NO_MAPA) { g.strokeStyle = '#7d1f2b'; g.lineWidth = 7; g.beginPath(); g.moveTo(px(x), pz(z)); g.lineTo(px(a), pz(b)); g.stroke(); g.fillStyle = '#d3223a'; g.strokeStyle = '#fff'; g.lineWidth = 6; g.beginPath(); g.arc(px(x), pz(z), 15, 0, 7); g.fill(); g.stroke(); }
  for (const [n, , , a, b] of NO_MAPA) { g.font = LETRA(50, 800); const l = g.measureText(n).width + 40; bloco(g, px(a) - l / 2 - 4, pz(b) - 40, l + 8, 80, 24, '#7d1f2b'); bloco(g, px(a) - l / 2, pz(b) - 36, l, 72, 20, '#fffaf0'); g.fillStyle = '#2a2320'; g.fillText(n, px(a), pz(b) + 3); }
  { const x = px(PAINEL[0]), y = pz(PAINEL[1]), q = 'Você está aqui'; g.fillStyle = '#ffd21f'; g.strokeStyle = '#10233f'; g.lineWidth = 7; g.beginPath(); for (let i = 0; i < 10; i++) { const r = i % 2 ? 17 : 40, a = -Math.PI / 2 + i * Math.PI / 5; g.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); } g.closePath(); g.fill(); g.stroke(); g.font = LETRA(52, 800); const l = g.measureText(q).width + 40; bloco(g, x - l - 58, y - 38, l, 76, 20, '#10233f'); g.fillStyle = '#ffd21f'; g.fillText(q, x - l / 2 - 58, y + 3); }
  g.restore();
}

// ── os desenhos da placa preta
const ipe = (g, x, y, t, cores, s = 1) => { g.strokeStyle = '#5a3b2c'; g.lineWidth = 0.1 * t; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 0.05 * t * s, y - 0.4 * t, x, y - 0.75 * t); g.moveTo(x, y - 0.5 * t); g.lineTo(x - 0.28 * t, y - 0.85 * t); g.moveTo(x, y - 0.55 * t); g.lineTo(x + 0.3 * t, y - 0.9 * t); g.stroke(); for (let i = 0; i < 90; i++) { const a = i * 2.39996, r = Math.sqrt(i / 90) * 0.52 * t; g.fillStyle = cores[Math.floor(Math.abs(Math.sin(i * 91.7) * 997)) % cores.length]; g.beginPath(); g.arc(x + Math.cos(a) * r * 1.15, y - 1.02 * t + Math.sin(a) * r * 0.75, 0.085 * t, 0, 7); g.fill(); } };
const capivara = (g, x, y, t, cor = '#6b4630', claro = '#8a5e41') => { g.save(); g.translate(x, y); g.scale(t, t); g.fillStyle = cor; g.beginPath(); g.moveTo(-0.92, 0.02); g.bezierCurveTo(-1.02, -0.6, -0.5, -0.78, 0.1, -0.7); g.bezierCurveTo(0.3, -0.68, 0.42, -0.86, 0.6, -0.92); g.bezierCurveTo(0.8, -0.98, 1.16, -0.86, 1.2, -0.72); g.bezierCurveTo(1.24, -0.52, 1.1, -0.44, 0.9, -0.44); g.bezierCurveTo(0.74, -0.42, 0.66, -0.2, 0.52, 0.02); g.closePath(); g.fill(); for (const u of [-0.74, -0.5, 0.18, 0.4]) { g.beginPath(); g.roundRect(u - 0.08, -0.1, 0.17, 0.42, 0.06); g.fill(); } g.fillStyle = claro; g.beginPath(); g.ellipse(-0.25, -0.5, 0.5, 0.14, -0.05, 0, 7); g.fill(); g.fillStyle = cor; g.beginPath(); g.ellipse(0.62, -0.93, 0.08, 0.1, -0.3, 0, 7); g.fill(); g.fillStyle = '#17100c'; g.beginPath(); g.arc(0.84, -0.76, 0.035, 0, 7); g.fill(); g.beginPath(); g.ellipse(1.16, -0.72, 0.035, 0.05, 0, 0, 7); g.fill(); g.restore(); };
const ROSA = ['#e46a9a', '#f08db4', '#d6558a', '#f7b0cb'], OURO = ['#f6b81c', '#ffd34a', '#eda10c', '#ffe07e'];
function boasVindas(g, w, h) {
  const ceu = g.createLinearGradient(0, 0, 0, h * 0.7); ceu.addColorStop(0, '#2f8fc4'); ceu.addColorStop(1, '#fbe3b5'); g.fillStyle = ceu; g.fillRect(0, 0, w, h);
  g.fillStyle = '#ffe9a6'; g.beginPath(); g.arc(w * 0.5, h * 0.55, 88, 0, 7); g.fill(); g.fillStyle = '#4c7f58'; g.beginPath(); g.moveTo(0, h * 0.62); for (let i = 0; i <= 24; i++) g.lineTo(i / 24 * w, h * (0.585 - 0.028 * Math.abs(Math.sin(i * 1.7)))); g.lineTo(w, h * 0.66); g.lineTo(0, h * 0.66); g.fill();
  g.fillStyle = '#2f7f94'; g.fillRect(0, h * 0.635, w, h * 0.2); g.strokeStyle = 'rgba(255,240,200,.6)'; g.lineWidth = 6; for (let i = 0; i < 9; i++) { const y = h * (0.655 + i * 0.019), l = 40 + (i * 37 % 60); g.beginPath(); g.moveTo(w / 2 - l + (i * 53 % 40), y); g.lineTo(w / 2 + l, y); g.stroke(); }
  g.fillStyle = '#6fa34c'; g.beginPath(); g.moveTo(0, h * 0.78); g.quadraticCurveTo(w * 0.5, h * 0.87, w, h * 0.77); g.lineTo(w, h); g.lineTo(0, h); g.fill();
  ipe(g, w * 0.14, h * 0.87, 300, ROSA); ipe(g, w * 0.87, h * 0.86, 290, OURO, -1); capivara(g, w * 0.42, h * 0.89, 120); capivara(g, w * 0.66, h * 0.92, 66, '#7a5238', '#96694a');
  linha(g, 'BEM-VINDOS AO', w / 2, 84, 74, w - 120, '#fff8e4'); g.shadowColor = 'rgba(10,40,60,.55)'; g.shadowBlur = 14; linha(g, 'PARQUE ECOLÓGICO', w / 2, 190, 136, w - 90, '#ffffff'); linha(g, 'DE INDAIATUBA', w / 2, 318, 128, w - 200, '#ffffff'); g.shadowBlur = 0;
}
const atleta = (g, x, y, t, camisa, pele, dx = 1) => { const m = (P, l, cor) => { g.strokeStyle = cor; g.lineWidth = l * t; g.beginPath(); P.forEach(([u, v], i) => (i ? g.lineTo(x + u * t * dx, y + v * t) : g.moveTo(x + u * t * dx, y + v * t))); g.stroke(); }; m([[-0.02, -0.95], [-0.22, -0.62], [-0.55, -0.55]], 0.115, pele); m([[0.02, -0.95], [0.28, -0.7], [0.12, -0.36]], 0.14, pele); m([[-0.55, -0.55], [-0.62, -0.42]], 0.1, '#f4f4f4'); m([[0.12, -0.36], [0.27, -0.33]], 0.1, '#f4f4f4'); m([[0.12, -1.48], [-0.14, -1.28], [-0.34, -1.36]], 0.085, pele); m([[0, -1.0], [0.11, -1.5]], 0.27, camisa); m([[0, -0.96], [0.13, -0.84]], 0.2, '#1c2530'); m([[0.14, -1.5], [0.26, -1.22], [0.5, -1.34]], 0.085, pele); g.fillStyle = pele; g.beginPath(); g.arc(x + 0.21 * t * dx, y - 1.83 * t, 0.145 * t, 0, 7); g.fill(); g.fillStyle = '#231a17'; g.beginPath(); g.arc(x + 0.18 * t * dx, y - 1.88 * t, 0.15 * t, dx > 0 ? 2.7 : 3.3, dx > 0 ? 6.1 : 6.7); g.fill(); };
function meia(g, w, h) {
  const f = g.createLinearGradient(0, 0, w, h); f.addColorStop(0, '#16324f'); f.addColorStop(1, '#0c1f35'); g.fillStyle = f; g.fillRect(0, 0, w, h);
  g.fillStyle = '#e8622c'; g.beginPath(); g.moveTo(0, h * 0.63); g.lineTo(w, h * 0.5); g.lineTo(w, h * 0.545); g.lineTo(0, h * 0.675); g.fill(); g.fillStyle = '#ffd21f'; g.beginPath(); g.moveTo(0, h * 0.69); g.lineTo(w, h * 0.56); g.lineTo(w, h * 0.575); g.lineTo(0, h * 0.705); g.fill();
  g.fillStyle = '#3a3d42'; g.beginPath(); g.moveTo(0, h * 0.86); g.lineTo(w, h * 0.8); g.lineTo(w, h); g.lineTo(0, h); g.fill(); g.strokeStyle = '#ffd21f'; g.lineWidth = 9; g.setLineDash([70, 46]); g.beginPath(); g.moveTo(0, h * 0.955); g.lineTo(w, h * 0.9); g.stroke(); g.setLineDash([]);
  atleta(g, w * 0.2, h * 0.955, 205, '#ffd21f', '#6e4630'); atleta(g, w * 0.5, h * 0.945, 218, '#2fa7a0', '#c98d66'); atleta(g, w * 0.8, h * 0.915, 200, '#e8622c', '#8d5b3e');
  linha(g, 'MEIA DE', w / 2, 88, 104, w - 120, '#ffd21f'); linha(g, 'INDAIATUBA', w / 2, 212, 156, w - 80, '#ffffff'); linha(g, 'Treine aqui e corra a prova!', w / 2, 334, 72, w - 90, '#ffd21f');
}

export function criarPlacas(base, LIM) {
  const G = new THREE.Group(); G.name = 'placas'; const poe = (mat, w, h, x, y, z, giro) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat); m.position.set(x, y, z); m.rotation.y = giro; m.receiveShadow = true; G.add(m); return m; };
  { const [x, z] = PAINEL, g = 1.94, d = 0.052; poe(tela(2048, 1066, (c, w, h) => mapa(c, w, h, base, LIM)), 2.38, 1.24, x + Math.sin(g) * d, solo(x, z) + 1.55, z + Math.cos(g) * d, g); }
  { const [x, z] = [-37.2, -12.7], y = solo(x, z) + 1.7, d = 0.068, g = 0.12 /* o giro do painel em oeste.js */, dx = Math.cos(g) * d, dz = -Math.sin(g) * d; poe(tela(1140, 1020, boasVindas), 1.8, 1.61, x - dx, y, z - dz, g - Math.PI / 2); poe(tela(1140, 1020, meia), 1.8, 1.61, x + dx, y, z + dz, g + Math.PI / 2); }
  return G;
}
