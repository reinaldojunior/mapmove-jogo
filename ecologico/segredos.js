// Segredos do parque: duas surpresas pequenas, uma no lago e uma na ruína. Nada aqui existe no lugar de verdade (é brincadeira nossa), por isso
// tudo fica fora dos caminhos e longe do que foi medido. O que já foi achado fica só no aparelho (localStorage 'eco-segredos'); não vai para ranking.
import * as THREE from 'three';
import { V, pinta, caixa, barra, juntar } from '../taquaral/pecas.js';
import { NIVEL_LAGO } from './alturas.js';
import { RUINA } from './ruina.js';

const TAU = Math.PI * 2, CHAVE = 'eco-segredos';
// onde está cada um e de onde se acha: [x, z, raio] do jogador
export const SEGREDOS = {
  garrafa: { em: [405.2, 37], de: [405.2, 38.8, 2.2], rotulo: '✨ Pescar a garrafa', frase: '🍾 O bilhete diz: “O sol se põe melhor visto daqui.”' },
  skate: { em: [RUINA.x, RUINA.z], de: [40, -45, 7], rotulo: '✨ Olhar o brilho na ruína', frase: '🛹 O skate dourado! Como foi parar lá em cima?' }
};
export const segredoPerto = (x, z) => Object.keys(SEGREDOS).find((n) => { const { de } = SEGREDOS[n]; return Math.hypot(x - de[0], z - de[1]) < de[2]; }) || null;
const ler = () => { try { return JSON.parse(localStorage.getItem(CHAVE)) || []; } catch { return []; } };

const bruto = (L, op) => juntar(L.map((q) => (q.index ? q.toNonIndexed() : q)), op);
const ouro = () => new THREE.MeshStandardMaterial({ vertexColors: true, metalness: 0.9, roughness: 0.24, emissive: 0x6b4a08, emissiveIntensity: 0.5 });
function skateDourado() { const O = 0xffc53d, L = [caixa(0.2, 0.018, 0.56, [0, 0.1, 0], O)]; for (const s of [-1, 1]) { L.push(pinta(new THREE.BoxGeometry(0.2, 0.018, 0.16).rotateX(-s * 0.38).translate(0, 0.128, s * 0.352), O), caixa(0.05, 0.045, 0.06, [0, 0.07, s * 0.2], 0xd9a02a), barra(V(-0.09, 0.045, s * 0.2), V(0.09, 0.045, s * 0.2), 0.01, 0xd9a02a)); for (const l of [-1, 1]) L.push(pinta(new THREE.CylinderGeometry(0.03, 0.03, 0.035, 12).rotateZ(Math.PI / 2).translate(l * 0.085, 0.03, s * 0.2), 0xfff3c4)); } return bruto(L, ouro()); }
function garrafa() { const g = new THREE.Group(), v = new THREE.Mesh(new THREE.LatheGeometry([[0, 0], [0.05, 0], [0.055, 0.02], [0.055, 0.17], [0.02, 0.24], [0.02, 0.29]].map(([a, b]) => new THREE.Vector2(a, b)), 14), new THREE.MeshStandardMaterial({ color: 0x5fae86, transparent: true, opacity: 0.45, roughness: 0.08, side: THREE.DoubleSide })); g.add(v, bruto([pinta(new THREE.CylinderGeometry(0.019, 0.017, 0.05, 8).translate(0, 0.3, 0), 0xb98a54), pinta(new THREE.CylinderGeometry(0.022, 0.022, 0.15, 10).translate(0, 0.1, 0), 0xf4e6bf), pinta(new THREE.CylinderGeometry(0.0235, 0.0235, 0.018, 10).translate(0, 0.1, 0), 0xc3303a)])); g.children[0].renderOrder = 2; return g; }
const brilho = () => { const c = document.createElement('canvas'); c.width = c.height = 64; const k = c.getContext('2d'), q = k.createRadialGradient(32, 32, 0, 32, 32, 32); q.addColorStop(0, '#fff'); q.addColorStop(0.25, 'rgba(255,255,255,.7)'); q.addColorStop(1, 'rgba(255,255,255,0)'); k.fillStyle = q; k.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c); };

export function criarSegredos({ solo, nivel, uTempo, mudo = () => false }) {
  const g = new THREE.Group(), tem = new Set(ler().filter((n) => SEGREDOS[n])), S = SEGREDOS, luzMap = brilho(); g.name = 'segredos'; let avisa = null, aud = null, festa = 0;
  const plim = () => { if (mudo()) return; try { aud ||= new AudioContext(); aud.resume?.(); [523.3, 659.3, 784, 1046.5].forEach((f, i) => { const o = aud.createOscillator(), k = aud.createGain(), t = aud.currentTime + i * 0.09; o.type = 'triangle'; o.frequency.value = f; k.gain.setValueAtTime(0, t); k.gain.linearRampToValueAtTime(0.09, t + 0.015); k.gain.exponentialRampToValueAtTime(0.0008, t + 0.5); o.connect(k).connect(aud.destination); o.start(t); o.stop(t + 0.55); }); } catch { /* sem som */ } };
  const gar = garrafa(), [bx, bz] = S.garrafa.em; gar.position.set(bx, NIVEL_LAGO, bz); g.add(gar);
  const sk = skateDourado(); sk.position.set(RUINA.x + 1.1, RUINA.topo + 0.34, RUINA.z + 3.2); sk.rotation.set(-1.15, 0.5, 0.1); sk.scale.setScalar(1.25); g.add(sk);
  const raio = new THREE.Sprite(new THREE.SpriteMaterial({ map: luzMap, color: 0xffd76a, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); raio.position.copy(sk.position).add(V(0, 0.4, 0.15)); g.add(raio);
  // confete dourado no lugar do achado
  const F = 40, fp = new Float32Array(F * 3), fg = new THREE.BufferGeometry(); fg.setAttribute('position', new THREE.BufferAttribute(fp, 3)); const con = new THREE.Points(fg, new THREE.PointsMaterial({ map: luzMap, size: 0.14, color: 0xffd257, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); con.visible = false; con.frustumCulled = false; g.add(con);
  const LUGAR = { garrafa: gar, skate: sk }, total = Object.keys(S).length;
  function acha(n) { const novo = !tem.has(n); if (novo) { tem.add(n); try { localStorage.setItem(CHAVE, JSON.stringify([...tem])); } catch { /* sem guardar */ } } plim(); festa = 1.6; con.position.copy(LUGAR[n].position); avisa?.(S[n].frase + (novo ? tem.size === total ? ' 🏆 Você achou todos os segredos do parque!' : ` (${tem.size} de ${total} segredos)` : '')); }
  const api = { g, achados: () => [...tem], total,
    perto(x, z) { const n = segredoPerto(x, z); return n ? { rotulo: S[n].rotulo, fn: () => acha(n) } : null; },
    atualizar(dt, J, diz) {
      avisa = diz || avisa; const t = uTempo.value, { x, z } = J.p, ds = Math.hypot(x - RUINA.x, z - RUINA.z);
      gar.visible = Math.hypot(x - bx, z - bz) < 70; if (gar.visible) { gar.position.y = NIVEL_LAGO + 0.02 + Math.sin(t * 1.7) * 0.03; gar.rotation.set(0.6 + Math.sin(t * 1.2) * 0.14, t * 0.1, 0.35 + Math.sin(t * 1.5) * 0.12); }
      sk.visible = ds < 160; raio.visible = ds < 14; const longe = Math.min(1, (14 - ds) / 7), pi = Math.max(0, Math.sin(t * 1.4)) ** 12; raio.scale.setScalar(0.12 + pi * 0.6); raio.material.opacity = (0.2 + pi * 0.6) * longe; /* o brilho só aparece para quem chega perto */ raio.material.rotation = t;
      con.visible = festa > 0; if (festa > 0) { festa -= dt; const u = 1.6 - festa; for (let i = 0; i < F; i++) { const a = r(i, 8) * TAU, v = 0.5 + r(i, 9) * 0.9; fp[i * 3] = Math.cos(a) * v * u; fp[i * 3 + 1] = 0.3 + (1.2 + r(i, 10) * 1.5) * u - 1.1 * u * u; fp[i * 3 + 2] = Math.sin(a) * v * u; } fg.attributes.position.needsUpdate = true; con.material.opacity = Math.max(0, festa / 1.6); }
    } };
  return api;
}
