// Campos de futebol e de futebol americano do lado oeste: riscos de cal, traves com rede, traves em H, bancos de concreto, postes de luz e a pelada
// no campo grande. Contornos do mapa aberto; cor de terra e grama gasta já vem do chão (mundo.js). Bancos e postes: lugares aproximados pela vista de cima.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { V, caixa, barra, juntar } from './pecas.js';
import { quadrasDoMapa } from './quadras.js';
import { criarPelada } from './pelada.js';

export const AMERICANO = [-729, 224], PELADA = [-790, 250];
const BORDA = 1.6; // do contorno do campo até o risco
// medidas de cada campo: a × b = meio comprimento e meia largura entre os riscos; k = tamanho em relação ao campo oficial
export function medidas(q) { const de = ([x, z]) => Math.hypot(q.x - x, q.z - z) < 5, am = de(AMERICANO), a = q.l / 2 - BORDA, b = q.w / 2 - BORDA, grande = q.l > 60; return { a, b, am, joga: de(PELADA), grande, k: Math.min(1, a / 52.5), gol: grande ? 3 : 2.4, alto: grande ? 2.4 : 2.2 }; }
export const camposDoMapa = (D) => quadrasDoMapa(D).filter((q) => q.tipo === 'campo').map((q) => ({ ...q, ...medidas(q) }));
export const doCampo = (q, u, v) => [q.x + u * Math.cos(q.t) - v * Math.sin(q.t), q.z + u * Math.sin(q.t) + v * Math.cos(q.t)];
export const noCampo = (q, x, z) => { const dx = x - q.x, dz = z - q.z; return [dx * Math.cos(q.t) + dz * Math.sin(q.t), -dx * Math.sin(q.t) + dz * Math.cos(q.t)]; };

// riscos: lista de [pontos (u, v), largura]
export function riscos(q) {
  const { a, b, k, am } = q, L = [], w = q.grande ? 0.12 : 0.1, ret = (u0, v0, u1, v1) => L.push([[[u0, v0], [u1, v0], [u1, v1], [u0, v1], [u0, v0]], w]), arco = (u, v, r, i, f) => { const n = Math.max(6, Math.ceil(Math.abs(f - i) * r / 0.7)); L.push([Array.from({ length: n + 1 }, (_, j) => { const t = i + (f - i) * j / n; return [u + Math.cos(t) * r, v + Math.sin(t) * r]; }), w]); };
  ret(-a, -b, a, b); L.push([[[0, -b], [0, b]], w]);
  if (am) { // de 5 em 5 jardas, com as marquinhas do meio; a última faixa de cada lado é a do ponto
    const J5 = 4.572, n = Math.floor((a - 7) / J5), g = n * J5; for (let i = -n; i <= n; i++) if (i) L.push([[[i * J5, -b], [i * J5, b]], Math.abs(i) === n ? 0.18 : 0.11]); for (let i = -n * 5 + 1; i < n * 5; i++) if (i % 5) for (const v of [-b + 0.6, -3, 3, b - 0.6]) L.push([[[i * J5 / 5, v - 0.3], [i * J5 / 5, v + 0.3]], 0.08]); L.g = g; L.J5 = J5; L.n = n; return L; }
  const pa = 16.5 * k * 1.05, pv = Math.min(b - 2, 20.16 * k * 1.05), ga = 5.5 * k * 1.05, gv = Math.min(b - 3, 9.16 * k * 1.05), p = 11 * k * 1.05, r = 9.15 * k; arco(0, 0, r, 0, Math.PI * 2); arco(0, 0, 0.09, 0, Math.PI * 2);
  for (const s of [-1, 1]) { ret(s * (a - pa), -pv, s * a, pv); ret(s * (a - ga), -gv, s * a, gv); arco(s * (a - p), 0, 0.09, 0, Math.PI * 2); const h = Math.acos((pa - p) / r); arco(s * (a - p), 0, r, (s > 0 ? Math.PI : 0) - h, (s > 0 ? Math.PI : 0) + h); for (const l of [-1, 1]) { const i = s > 0 ? (l > 0 ? Math.PI : Math.PI / 2) : l > 0 ? Math.PI * 1.5 : 0; arco(s * a, l * b, 0.9, i, i + Math.PI / 2); } }
  return L;
}
// uma via do mapa passa por aqui?
export function criaVias(D) { const L = D.linha.filter((o) => o.t.highway).map(({ p, t }) => [p, (t.width === '10' ? 6.4 : +t.width || 3) / 2]); return (x, z, f = 0) => L.some(([p, r]) => p.some((q, i) => { const n = p[i + 1]; if (!n) return false; const u = n[0] - q[0], v = n[1] - q[1], t = Math.max(0, Math.min(1, ((x - q[0]) * u + (z - q[1]) * v) / (u * u + v * v || 1))); return Math.hypot(x - q[0] - u * t, z - q[1] - v * t) < r + f; })); }

const tela = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d')); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
const cru = (P, U, N = [0, 1, 0]) => { const g = new THREE.BufferGeometry(), n = P.length / 3, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) a.set(N, i * 3); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(a, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); return g; };

export function criarCampos(P, { nivel = 0, livre = () => true } = {}) {
  const g = new THREE.Group(), L = camposDoMapa(P.D), via = criaVias(P.D), pecas = [], redes = [], obst = [], linhas = [], gente = [], cal = [], calU = [], num = [], numU = [];
  const ponto = (q, u, v, x, y) => { const [a, b] = doCampo(q, u, v); cal.push(a, 0.022, b); calU.push(x, y); };
  const faixa = (q, pts, w) => pts.forEach(([u, v], i) => { const n = pts[i + 1]; if (!n) return; const d = Math.hypot(n[0] - u, n[1] - v) || 1, e = (n[0] - u) / d, f = (n[1] - v) / d, h = w / 2, x0 = u - e * h, y0 = v - f * h, x1 = n[0] + e * h, y1 = n[1] + f * h, C = [[x0 - f * h, y0 + e * h], [x0 + f * h, y0 - e * h], [x1 + f * h, y1 - e * h], [x1 - f * h, y1 + e * h]]; for (const j of [0, 2, 1, 0, 3, 2]) ponto(q, ...C[j], C[j][0] / 5.3, C[j][1] / 5.3 + (j > 1 ? 0.001 : 0)); });
  for (const q of L) {
    const { a, b, gol: G, alto: h, am } = q, R = (m) => m.rotateY(-q.t).translate(q.x, 0, q.z), B = (p, s, r, c, n = 8) => pecas.push(R(barra(V(...p), V(...s), r, c, r, n))), ob = (u, v, r) => obst.push([...doCampo(q, u, v), r]), BR = 0xf3f1ea, RS = riscos(q);
    for (const [p, w] of RS) { faixa(q, p, w); linhas.push([p.map(([u, v]) => doCampo(q, u, v)), 0.5]); }
    for (const s of [-1, 1]) { const x = s * a, f = x + s * 0.8, F = x + s * 1.7; // trave, armação de trás e rede em quatro panos
      for (const l of [-1, 1]) { B([x, 0, l * G], [x, h, l * G], 0.06, BR, 10); B([x, h, l * G], [f, h - 0.06, l * G], 0.025, BR, 5); B([f, h - 0.06, l * G], [F, 0.02, l * G], 0.025, BR, 5); B([x, 0.03, l * G], [F, 0.03, l * G], 0.025, BR, 5); ob(x, l * G, 0.28); for (const k of [0.6, 1.2, 1.7]) ob(x + s * k, l * G, 0.2); } B([x, h, -G - 0.06], [x, h, G + 0.06], 0.06, BR, 10); B([F, 0.03, -G], [F, 0.03, G], 0.025, BR, 5); B([f, h - 0.06, -G], [f, h - 0.06, G], 0.025, BR, 5); for (let v = -G; v <= G; v += 0.7) ob(F, v, 0.35);
      const pano = (A) => { const [p0, p1, p2, p3] = A.map((p) => new THREE.Vector3(...p)), w = p0.distanceTo(p1) / 0.96, k = p1.distanceTo(p2) / 0.96, N = p1.clone().sub(p0).cross(p2.clone().sub(p0)).normalize(); redes.push(R(cru([p0, p1, p2, p0, p2, p3].flatMap((p) => p.toArray()), [0, 0, w, 0, w, k, 0, 0, w, k, 0, k], N.toArray()))); };
      pano([[F, 0.03, -G], [F, 0.03, G], [f, h - 0.06, G], [f, h - 0.06, -G]]); pano([[f, h - 0.06, -G], [f, h - 0.06, G], [x, h, G], [x, h, -G]]); for (const l of [-1, 1]) pano([[x, 0.03, l * G], [F, 0.03, l * G], [f, h - 0.06, l * G], [x, h, l * G]]);
      if (am) { const y = 3.2, X = x + s * 1.95, A = 0xf2c53a, H = 2.82; for (const l of [-1, 1]) { B([X, 0, l * H], [X, 8.6, l * H], 0.07, A, 10); ob(X, l * H, 0.3); pecas.push(R(caixa(0.34, 1.5, 0.34, [X, 0.75, l * H], 0x2d5f9c))); } B([X, y, -H], [X, y, H], 0.07, A, 10); } // trave em H atrás do gol de futebol, com proteção acolchoada
    }
    if (am) for (const s of [-1, 1]) for (let i = -RS.n + 2; i <= RS.n - 2; i += 2) { const N = [10, 20, 30, 40, 50][(RS.n - Math.abs(i)) / 2 - 1 | 0]; if (!N || (RS.n - Math.abs(i)) % 2) continue; const u0 = (N / 10 - 1) / 5, W = 1.7, K = 1, cv = s * (b - 4.6), C = [[-W, -K], [W, -K], [W, K], [-W, K]].map(([x, y]) => [i * RS.J5 + (s > 0 ? x : -x), cv + (s > 0 ? y : -y)]), T = [[0, 1], [1, 1], [1, 0], [0, 0]]; for (const j of [0, 2, 1, 0, 3, 2]) { const [x, z] = doCampo(q, ...C[j]); num.push(x, 0.024, z); numU.push(u0 + T[j][0] / 5, T[j][1]); } }
    // bancos de concreto em par e postes de luz ao longo dos dois lados compridos, fora dos caminhos
    const cabe = (u, v, f) => { const [x, z] = doCampo(q, u, v); return !via(x, z, f) && livre(x, z) && !L.some((o) => { if (o === q) return false; const [e, i] = noCampo(o, x, z); return Math.abs(e) < o.l / 2 + 0.6 && Math.abs(i) < o.w / 2 + 0.6; }) && !obst.some(([c, d, r]) => Math.hypot(c - x, d - z) < r + 1); };
    for (const s of [-1, 1]) { const v = s * (q.w / 2 + 1.1); for (const c of q.grande ? [-a * 0.42, a * 0.42] : [0]) for (const o of [-1.25, 1.25]) { const u = c + o; if (!cabe(u, v, 0.9) || !cabe(u + 0.8, v, 0.5) || !cabe(u - 0.8, v, 0.5)) continue; const K = 0xc9c3b4; pecas.push(R(caixa(1.9, 0.11, 0.46, [u, 0.45, v], K)), ...[-0.62, 0.62].map((k) => R(caixa(0.16, 0.4, 0.36, [u + k, 0.2, v], 0xb3ad9f)))); for (const k of [-0.6, 0, 0.6]) ob(u + k, v, 0.42); if (gente.length < 9 && (q.joga || Math.abs(o + c) % 3 < 1.4)) { const [x, z] = doCampo(q, u, v), [m, n] = doCampo(q, u, 0); gente.push([x, z, m, n, 'sit_chair_idle_relaxed_01']); } }
      const H = q.grande ? 12 : 9.5, w = s * (q.w / 2 + 2.6); for (const u of q.grande ? [-a * 0.8, 0, a * 0.8] : [-a * 0.62, a * 0.62]) { if (!cabe(u, w, 0.5)) continue; ob(u, w, 0.34); pecas.push(R(barra(V(u, 0, w), V(u, H, w), 0.13, 0xaeb0ab, 0.075, 10)), R(caixa(0.5, 0.18, 0.5, [u, 0.07, w], 0xa7a296)), R(barra(V(u - 1.05, H - 0.15, w), V(u + 1.05, H - 0.15, w), 0.045, 0x8f9490))); for (const k of [-0.85, 0, 0.85]) { const F = caixa(0.52, 0.4, 0.16, [0, 0, 0], 0x4c5257), Lz = caixa(0.44, 0.32, 0.02, [0, 0, -s * 0.09], 0xf5f1de); for (const m of [F, Lz]) pecas.push(R(m.rotateX(-s * 0.55).translate(u + k, H + 0.1, w - s * 0.12))); } } }
  }
  // cal gasta: falhas e manchas pela textura
  const ruido = tela(256, 256, (c) => { let s = 9; const R = () => (s = (s * 16807) % 2147483647) / 2147483647; c.fillStyle = 'rgba(252,250,242,.9)'; c.fillRect(0, 0, 256, 256); c.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 900; i++) { const x = R() * 256, y = R() * 256, r = 1 + R() * R() * 15; c.fillStyle = `rgba(0,0,0,${0.08 + R() * 0.3})`; for (const [a, b] of [[0, 0], [256, 0], [-256, 0], [0, 256], [0, -256]]) { c.beginPath(); c.arc(x + a, y + b, r, 0, 7); c.fill(); } } }); ruido.wrapS = ruido.wrapT = THREE.RepeatWrapping;
  const plano = (o) => new THREE.MeshStandardMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3, roughness: 1, ...o }), chao = new THREE.Mesh(cru(cal, calU), plano({ map: ruido })); chao.receiveShadow = true; chao.renderOrder = 1; g.add(chao);
  if (num.length) { const m = new THREE.Mesh(cru(num, numU), plano({ map: tela(1280, 160, (c) => { c.fillStyle = 'rgba(250,247,238,.72)'; c.font = '900 150px Arial, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; [10, 20, 30, 40, 50].forEach((n, i) => c.fillText(String(n).split('').join(' '), i * 256 + 128, 86, 240)); }) })); m.receiveShadow = true; m.renderOrder = 1; g.add(m); }
  const trama = tela(128, 128, (c) => { c.strokeStyle = '#f4f2ea'; c.lineWidth = 6; c.beginPath(); for (let i = 0; i < 8; i++) { c.moveTo(i * 16 + 8, 0); c.lineTo(i * 16 + 8, 128); c.moveTo(0, i * 16 + 8); c.lineTo(128, i * 16 + 8); } c.stroke(); }); trama.wrapS = trama.wrapT = THREE.RepeatWrapping;
  g.add(juntar(pecas), new THREE.Mesh(mergeGeometries(redes), new THREE.MeshStandardMaterial({ map: trama, transparent: true, alphaTest: 0.18, side: THREE.DoubleSide, roughness: 1 })));
  // ─── a pelada ───
  const q = L.find((o) => o.joga), jogo = criarPelada({ a: q.a, b: q.b, gol: q.gol, alto: q.alto, porTime: [6, 5, 4][nivel] }), bola = new THREE.Mesh(new THREE.SphereGeometry(0.135, 18, 12), new THREE.MeshStandardMaterial({ roughness: 0.6, map: tela(256, 128, (c) => { c.fillStyle = '#f6f4ee'; c.fillRect(0, 0, 256, 128); c.fillStyle = '#20252b'; for (let j = 0; j < 4; j++) for (let i = 0; i < 6; i++) { const x = (i + (j % 2) / 2) * 43 + 12, y = 16 + j * 32; c.beginPath(); for (let k = 0; k < 5; k++) c.lineTo(x + Math.cos(k * 1.257) * 9, y + Math.sin(k * 1.257) * 8); c.fill(); } }) })); bola.castShadow = true; g.add(bola);
  const eixo = new THREE.Vector3(); let corpos = [], perto = false;
  return { g, obst, linhas, gente, campos: L, jogo, bola,
    escala(povo) { const base = povo.parados[0]; if (!base) return; const H = ['m002', 'm007', 'm012', 'm019', 'm026']; corpos = jogo.gente.map((p, i) => { const o = { ...base, id: H[i % 5], cor: new THREE.Color(!p.i ? (p.t ? 0x3a3f46 : 0x2f9e58) : p.t ? 0xf2c230 : 0x2b62c4), clipe: 'm_idle_neutral_01', clipe2: 'm_cheer_02', senta: false, fixo: true, correndo: false, encosta: 0, mistura: 0, fase: (i * 0.37) % 1, vel: 1, esc: 1 + (i % 3) * 0.025, m: new THREE.Matrix4(), x: 1e6, z: 0, y: 0, ang: 0 }; povo.parados.push(o); return o; }); },
    empurra(p) { if (!perto) return; for (const o of corpos) { const dx = p.x - o.x, dz = p.z - o.z, D = Math.hypot(dx, dz); if (D < 0.55 && D > 1e-4) { p.x = o.x + dx / D * 0.55; p.z = o.z + dz / D * 0.55; } } },
    atualizar(dt, J, aviso) {
      const d = Math.hypot(J.p.x - q.x, J.p.z - q.z); if (d > 135) { if (perto) for (const o of corpos) o.x = 1e6; perto = false; return; } perto = true;
      if (!J.modo) { const [u, v] = noCampo(q, J.p.x, J.p.z), [e, f] = noCampo(q, J.p.x + Math.sin(J.ang), J.p.z - Math.cos(J.ang)); if (jogo.toca(u, v, e - u, f - v, J.v)) J.arrem = 0.25; }
      const e = jogo.anda(Math.min(dt, 0.1)); if (e === 'gol' && d < 62 && !J.modo) aviso(`⚽ Gol! Azul ${jogo.placar[0]} a ${jogo.placar[1]} Amarelo`);
      const b = jogo.bola, [x, z] = doCampo(q, b.u, b.v), dx = x - bola.position.x, dz = z - bola.position.z, s = Math.hypot(dx, dz); bola.position.set(x, b.y + 0.02, z); if (s > 1e-3 && s < 3) bola.rotateOnWorldAxis(eixo.set(dz / s, 0, -dx / s), s / 0.135);
      jogo.gente.forEach((p, i) => { const o = corpos[i]; if (!o) return; [o.x, o.z] = doCampo(q, p.u, p.v); o.y = 0; o.ang = p.ang - q.t; const c = p.vel > 0.7; o.clipe = c ? 'm_run_neutral_01' : jogo.festa > 0 && p.t === jogo.fez ? 'm_cheer_02' : 'm_idle_neutral_01'; o.vel = c ? 0.55 + p.vel * 0.13 : 1; });
    } };
}
