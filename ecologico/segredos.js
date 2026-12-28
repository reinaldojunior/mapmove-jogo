// Segredos do parque: cinco surpresas ligadas à cidade, à natureza e ao skate. Nada aqui existe no lugar de verdade (é brincadeira nossa), por isso
// tudo fica fora dos caminhos e longe do que foi medido. O que já foi achado fica só no aparelho (localStorage 'eco-segredos'); não vai para ranking.
import * as THREE from 'three';
import { V, pinta, caixa, barra, juntar } from '../taquaral/pecas.js';
import { rigarQuadrupede } from '../src/quadrupede.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/addons/loaders/DRACOLoader.js';
import { NIVEL_LAGO } from './alturas.js';
import { DECK } from './deck.js';
import { RUINA } from './ruina.js';
import { CENTENARIA } from './vegetacao.js';

const TAU = Math.PI * 2, CHAVE = 'eco-segredos';
// onde está cada um e de onde se acha: [x, z, raio] do jogador
export const SEGREDOS = {
  capivara: { em: [381.5, 34.2], de: [381.5, 38.8, 3.4], rotulo: '✨ Acenar para a capivara', frase: '😎 Achou a capivara de férias no lago!' },
  garrafa: { em: [405.2, 37], de: [405.2, 38.8, 2.2], rotulo: '✨ Pescar a garrafa', frase: '🍾 O bilhete diz: “O sol se põe melhor visto daqui.”' },
  indaia: { em: [CENTENARIA[0] - 2.2, CENTENARIA[1] + 2.6], de: [CENTENARIA[0] - 2.2, CENTENARIA[1] + 2.6, 2.6], rotulo: '✨ Abrir a portinha', frase: '🌴 Um coquinho dourado de indaiá, a palmeira que deu nome à cidade!' },
  skate: { em: [RUINA.x, RUINA.z], de: [46, -7.6, 4.5], rotulo: '✨ Olhar o brilho na ruína', frase: '🛹 O skate dourado! Como foi parar lá em cima?' },
  vagalumes: { em: [450, 30], de: [450, 34, 13], noite: 0.6, rotulo: '✨ Chamar os vaga-lumes', frase: '✨ Os vaga-lumes desenharam uma capivara!' }
};
export const segredoPerto = (x, z, noite = 0) => Object.keys(SEGREDOS).find((n) => { const s = SEGREDOS[n]; return noite >= (s.noite || 0) && Math.hypot(x - s.de[0], z - s.de[1]) < s.de[2]; }) || null;
const ler = () => { try { return JSON.parse(localStorage.getItem(CHAVE)) || []; } catch { return []; } };

const bruto = (L, op) => juntar(L.map((q) => (q.index ? q.toNonIndexed() : q)), op);
const ouro = () => new THREE.MeshStandardMaterial({ vertexColors: true, metalness: 0.9, roughness: 0.24, emissive: 0x6b4a08, emissiveIntensity: 0.5 });
function skateDourado() { const O = 0xffc53d, L = [caixa(0.2, 0.018, 0.56, [0, 0.1, 0], O)]; for (const s of [-1, 1]) { L.push(pinta(new THREE.BoxGeometry(0.2, 0.018, 0.16).rotateX(-s * 0.38).translate(0, 0.128, s * 0.352), O), caixa(0.05, 0.045, 0.06, [0, 0.07, s * 0.2], 0xd9a02a), barra(V(-0.09, 0.045, s * 0.2), V(0.09, 0.045, s * 0.2), 0.01, 0xd9a02a)); for (const l of [-1, 1]) L.push(pinta(new THREE.CylinderGeometry(0.03, 0.03, 0.035, 12).rotateZ(Math.PI / 2).translate(l * 0.085, 0.03, s * 0.2), 0xfff3c4)); } return bruto(L, ouro()); }
function boia() { const L = [pinta(new THREE.TorusGeometry(0.5, 0.17, 12, 30).rotateX(Math.PI / 2), 0x24272a)]; for (let i = 0; i < 6; i++) L.push(pinta(new THREE.TorusGeometry(0.17, 0.012, 5, 16).rotateY(-i / 6 * TAU).translate(Math.cos(i / 6 * TAU) * 0.5, 0, Math.sin(i / 6 * TAU) * 0.5), 0xf2c230)); return bruto(L); }
const oculos = () => { const P = 0x0c0d10, L = [barra(V(0.02, 0, -0.05), V(0.02, 0, 0.05), 0.008, P)]; for (const s of [-1, 1]) L.push(pinta(new THREE.SphereGeometry(0.052, 12, 8).scale(0.45, 0.8, 1).translate(0.01, -0.005, s * 0.062), P), barra(V(0, 0.012, s * 0.108), V(-0.16, 0.02, s * 0.12), 0.007, 0xe8457a)); return bruto(L, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.15 })); };
function garrafa() { const g = new THREE.Group(), v = new THREE.Mesh(new THREE.LatheGeometry([[0, 0], [0.05, 0], [0.055, 0.02], [0.055, 0.17], [0.02, 0.24], [0.02, 0.29]].map(([a, b]) => new THREE.Vector2(a, b)), 14), new THREE.MeshStandardMaterial({ color: 0x5fae86, transparent: true, opacity: 0.45, roughness: 0.08, side: THREE.DoubleSide })); g.add(v, bruto([pinta(new THREE.CylinderGeometry(0.019, 0.017, 0.05, 8).translate(0, 0.3, 0), 0xb98a54), pinta(new THREE.CylinderGeometry(0.022, 0.022, 0.15, 10).translate(0, 0.1, 0), 0xf4e6bf), pinta(new THREE.CylinderGeometry(0.0235, 0.0235, 0.018, 10).translate(0, 0.1, 0), 0xc3303a)])); g.children[0].renderOrder = 2; return g; }
// portinha de 42 cm entre as raízes, com degrau, lampião e o coquinho atrás; a frente é +z
function portinha() {
  const g = new THREE.Group(), M = 0x7a4a26, L = [], arco = (r, h) => { const s = new THREE.Shape(); s.moveTo(-r, 0); s.lineTo(-r, h); s.absarc(0, h, r, Math.PI, 0, true); s.lineTo(r, 0); return s; };
  L.push(pinta(new THREE.ExtrudeGeometry(arco(0.2, 0.3), { depth: 0.12, bevelEnabled: false }).translate(0, 0, -0.14), 0x4b3322), pinta(new THREE.ShapeGeometry(arco(0.145, 0.27)).translate(0, 0.03, -0.012), 0x1c0f08), pinta(new THREE.SphereGeometry(0.5, 14, 9, 0, TAU, 0, Math.PI / 2).scale(1, 1.25, 0.95).translate(0, -0.03, -0.52), 0x3a2a1c), pinta(new THREE.CylinderGeometry(0.24, 0.27, 0.07, 12).scale(1, 1, 0.6).translate(0, 0, 0.1), 0x8b8478));
  for (const [x, z, r] of [[-0.3, 0.12, 0.05], [0.33, 0.1, 0.06]]) L.push(pinta(new THREE.CylinderGeometry(0.012, 0.016, r * 2, 6).translate(x, r, z), 0xf0e6d2), pinta(new THREE.SphereGeometry(r, 10, 6, 0, TAU, 0, Math.PI / 2).translate(x, r * 1.8, z), 0xd8452e)); g.add(bruto(L));
  const p = new THREE.Group(), f = [pinta(new THREE.ExtrudeGeometry(arco(0.14, 0.27), { depth: 0.025, bevelEnabled: false }).translate(0.14, 0.03, 0), M), pinta(new THREE.SphereGeometry(0.014, 8, 6).translate(0.24, 0.2, 0.035), 0xffc53d)]; for (const y of [0.1, 0.27]) f.push(caixa(0.2, 0.02, 0.008, [0.11, y, 0.029], 0x2b2b2b)); p.add(bruto(f)); p.position.x = -0.14; g.add(p);
  const c = bruto([pinta(new THREE.SphereGeometry(0.055, 12, 10).scale(0.8, 1.15, 0.8).translate(0, 0.12, 0.02), 0xffc53d), pinta(new THREE.ConeGeometry(0.03, 0.03, 6).translate(0, 0.19, 0.02), 0x9a6a1c)], ouro()); c.visible = false; g.add(c);
  const luz = new THREE.Mesh(new THREE.SphereGeometry(0.026, 10, 8), new THREE.MeshBasicMaterial({ color: 0xffd98a })); luz.position.set(0, 0.55, 0.03); g.add(luz); return { g, p, c };
}
// contorno de uma capivara de perfil, em pontos (x para a frente, y para cima, em metros)
const DESENHO = [[-1.5, 1], [-1.35, 1.45], [-0.9, 1.7], [-0.2, 1.75], [0.45, 1.65], [0.8, 1.85], [0.9, 2.1], [1.05, 1.95], [1.5, 1.8], [1.85, 1.55], [1.85, 1.2], [1.45, 1.05], [1, 0.95], [0.8, 0.6], [0.8, 0], [0.5, 0], [0.45, 0.5], [-0.3, 0.45], [-0.8, 0.5], [-0.85, 0], [-1.15, 0], [-1.2, 0.5], [-1.5, 1]];
const brilho = () => { const c = document.createElement('canvas'); c.width = c.height = 64; const k = c.getContext('2d'), q = k.createRadialGradient(32, 32, 0, 32, 32, 32); q.addColorStop(0, '#fff'); q.addColorStop(0.25, 'rgba(255,255,255,.7)'); q.addColorStop(1, 'rgba(255,255,255,0)'); k.fillStyle = q; k.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c); };

export function criarSegredos({ solo, nivel, uTempo, mudo = () => false }) {
  const g = new THREE.Group(), tem = new Set(ler().filter((n) => SEGREDOS[n])), S = SEGREDOS, luzMap = brilho(); g.name = 'segredos'; let avisa = null, noiteAgora = 0, aud = null, festa = 0, porta = 0, aceno = 0, junta = 0, forma = 0;
  const plim = () => { if (mudo()) return; try { aud ||= new AudioContext(); aud.resume?.(); [523.3, 659.3, 784, 1046.5].forEach((f, i) => { const o = aud.createOscillator(), k = aud.createGain(), t = aud.currentTime + i * 0.09; o.type = 'triangle'; o.frequency.value = f; k.gain.setValueAtTime(0, t); k.gain.linearRampToValueAtTime(0.09, t + 0.015); k.gain.exponentialRampToValueAtTime(0.0008, t + 0.5); o.connect(k).connect(aud.destination); o.start(t); o.stop(t + 0.55); }); } catch { /* sem som */ } };
  // capivara na boia: corpo do modelo do jogo, deitado dentro do pneu; só carrega quando alguém chega perto
  const cap = new THREE.Group(), [cx, cz] = S.capivara.em; cap.position.set(cx, NIVEL_LAGO, cz); cap.add(boia()); g.add(cap); let pediu = false;
  const pede = () => { pediu = true; new GLTFLoader().setDRACOLoader(new DRACOLoader().setDecoderPath('/draco/')).loadAsync('/modelos/capivara-leve.glb').then((gl) => { gl.scene.traverse((o) => { if (o.isMesh) for (const m of [].concat(o.material)) { m.metalness = 0; m.metalnessMap = null; m.roughness = 1; m.envMapIntensity = 0.7; m.color.setRGB(0.4, 0.72, 1); } }); // o modelo é laranja; a capivara do parque é parda
    const m = rigarQuadrupede(gl.scene, 0.62); m.castShadow = true; m.frustumCulled = false; m.position.y = -0.13; cap.add(m); m.geometry.computeBoundingBox(); const b = m.geometry.boundingBox, P = m.geometry.attributes.position; let topo = -9, nx = 0; for (let i = 0; i < P.count; i++) { const x = P.getX(i); if (x > b.max.x * 0.62 && P.getY(i) > topo) { topo = P.getY(i); nx = x; } } // alto da cabeça
    const o = oculos(); o.position.set(nx + 0.07, topo - 0.07 - 0.13, 0); o.scale.setScalar(1.35); o.name = 'óculos'; cap.add(o); }).catch((e) => console.warn('segredos', e)); };
  const gar = garrafa(), [bx, bz] = S.garrafa.em; gar.position.set(bx, NIVEL_LAGO, bz); g.add(gar);
  const por = portinha(), [px, pz] = S.indaia.em; por.g.position.set(px, solo(px, pz) + 0.02, pz); por.g.rotation.y = Math.atan2(px - CENTENARIA[0], pz - CENTENARIA[1]); g.add(por.g);
  const sk = skateDourado(); sk.position.set(RUINA.x + 1.1, RUINA.topo + 0.34, RUINA.z + 3.2); sk.rotation.set(-1.15, 0.5, 0.1); sk.scale.setScalar(1.25); g.add(sk);
  const raio = new THREE.Sprite(new THREE.SpriteMaterial({ map: luzMap, color: 0xffd76a, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); raio.position.copy(sk.position).add(V(0, 0.4, 0.15)); g.add(raio);
  // vaga-lumes: vagam soltos acima da grama; chamados, juntam-se no desenho, acima de 2,6 m
  const N = [120, 90, 60][nivel] ?? 90, [vx, vz] = S.vagalumes.em, solto = [], alvo = [], P = new Float32Array(N * 3), C = new Float32Array(N * 3), chao = solo(vx, vz), r = (i, k) => { const v = Math.sin((i + 1) * 91.7 + k * 47.3) * 43758.5453; return v - Math.floor(v); };
  { const l = DESENHO.slice(1).map(([x, y], i) => Math.hypot(x - DESENHO[i][0], y - DESENHO[i][1])), T = l.reduce((a, b) => a + b, 0); for (let i = 0; i < N; i++) { let d = i / N * T, k = 0; while (k < l.length - 1 && d > l[k]) d -= l[k++]; const [a, b] = [DESENHO[k], DESENHO[k + 1]], t = d / l[k]; alvo.push([(a[0] + (b[0] - a[0]) * t) * 1.5, 2.7 + (a[1] + (b[1] - a[1]) * t) * 1.5]); solto.push([(r(i, 1) - 0.5) * 20, 0.4 + r(i, 2) * 1.6, (r(i, 3) - 0.5) * 14]); } }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(P, 3)); geo.setAttribute('color', new THREE.BufferAttribute(C, 3)); const vaga = new THREE.Points(geo, new THREE.PointsMaterial({ map: luzMap, size: 0.2, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); vaga.position.set(vx, chao, vz); vaga.frustumCulled = false; vaga.visible = false; g.add(vaga);
  // confete dourado no lugar do achado
  const F = 40, fp = new Float32Array(F * 3), fg = new THREE.BufferGeometry(); fg.setAttribute('position', new THREE.BufferAttribute(fp, 3)); const con = new THREE.Points(fg, new THREE.PointsMaterial({ map: luzMap, size: 0.14, color: 0xffd257, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); con.visible = false; con.frustumCulled = false; g.add(con);
  const LUGAR = { capivara: cap, garrafa: gar, indaia: por.g, skate: sk, vagalumes: vaga }, total = Object.keys(S).length;
  function acha(n) { if (n === 'capivara') aceno = 3; if (n === 'indaia') porta = 6; if (n === 'vagalumes') forma = 14; const novo = !tem.has(n); if (novo) { tem.add(n); try { localStorage.setItem(CHAVE, JSON.stringify([...tem])); } catch { /* sem guardar */ } } plim(); festa = 1.6; con.position.copy(LUGAR[n].position); if (n === 'vagalumes') con.position.y += 4; avisa?.(S[n].frase + (novo ? tem.size === total ? ' 🏆 Você achou todos os segredos do parque!' : ` (${tem.size} de ${total} segredos)` : '')); }
  const api = { g, achados: () => [...tem], total,
    perto(x, z) { const n = segredoPerto(x, z, noiteAgora); return n && !(n === 'vagalumes' && forma > 0) ? { rotulo: S[n].rotulo, fn: () => acha(n) } : null; },
    atualizar(dt, J, diz, noite = 0) {
      avisa = diz || avisa; noiteAgora = noite; const t = uTempo.value, { x, z } = J.p, dl = Math.hypot(x - cx, z - cz), da = Math.hypot(x - px, z - pz), ds = Math.hypot(x - RUINA.x, z - RUINA.z);
      if (dl < 120 && !pediu) pede(); cap.visible = dl < 140; if (cap.visible) { aceno = Math.max(0, aceno - dt); cap.position.y = NIVEL_LAGO + 0.03 + Math.sin(t * 1.3) * 0.025; cap.rotation.set(Math.sin(t * 1.1) * 0.05, -Math.PI / 2 + Math.sin(t * 0.22) * 0.6 + aceno * TAU / 3, Math.sin(t * 0.9) * 0.04 + Math.sin(aceno * 9) * 0.06); } // de frente para o deck
      gar.visible = Math.hypot(x - bx, z - bz) < 70; if (gar.visible) { gar.position.y = NIVEL_LAGO + 0.02 + Math.sin(t * 1.7) * 0.03; gar.rotation.set(0.6 + Math.sin(t * 1.2) * 0.14, t * 0.1, 0.35 + Math.sin(t * 1.5) * 0.12); }
      por.g.visible = da < 70; porta = Math.max(0, porta - dt); por.c.visible = porta > 0; const ab = porta > 0 ? -1.9 : 0; por.p.rotation.y += (ab - por.p.rotation.y) * Math.min(1, dt * 5); por.c.rotation.y = t * 1.6;
      sk.visible = ds < 160; raio.visible = sk.visible; const pi = Math.max(0, Math.sin(t * 1.4)) ** 12; raio.scale.setScalar(0.15 + pi * 1.5); raio.material.opacity = 0.25 + pi * 0.75; raio.material.rotation = t;
      forma = Math.max(0, forma - dt); junta += ((forma > 1.5 ? 1 : 0) - junta) * Math.min(1, dt * 1.1); const dv = Math.hypot(x - vx, z - vz), luz = Math.max(0, Math.min(1, (noite - 0.45) / 0.35)); vaga.visible = luz > 0 && dv < 110;
      if (vaga.visible) { for (let i = 0; i < N; i++) { const s = solto[i], a = alvo[i], f = i * 2.4, k = junta, q = luz * (k > 0.5 ? 0.75 + 0.25 * Math.sin(t * 3 + f) : Math.max(0, Math.sin(t * (0.9 + r(i, 5) * 0.8) + f)) ** 2); P[i * 3] = (s[0] + Math.sin(t * 0.31 + f) * 1.6) * (1 - k) + a[0] * k; P[i * 3 + 1] = (s[1] + Math.sin(t * 0.7 + f) * 0.3) * (1 - k) + a[1] * k; P[i * 3 + 2] = (s[2] + Math.cos(t * 0.27 + f) * 1.6) * (1 - k) + Math.sin(t + f) * 0.05 * k; C[i * 3] = 0.85 * q; C[i * 3 + 1] = q; C[i * 3 + 2] = 0.28 * q; } geo.attributes.position.needsUpdate = geo.attributes.color.needsUpdate = true; }
      con.visible = festa > 0; if (festa > 0) { festa -= dt; const u = 1.6 - festa; for (let i = 0; i < F; i++) { const a = r(i, 8) * TAU, v = 0.5 + r(i, 9) * 0.9; fp[i * 3] = Math.cos(a) * v * u; fp[i * 3 + 1] = 0.3 + (1.2 + r(i, 10) * 1.5) * u - 1.1 * u * u; fp[i * 3 + 2] = Math.sin(a) * v * u; } fg.attributes.position.needsUpdate = true; con.material.opacity = Math.max(0, festa / 1.6); }
    } };
  return api;
}
