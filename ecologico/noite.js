// Anoitecer e amanhecer aos poucos: um número n (0 = dia, 1 = noite) anda devagar até o alvo e tudo é misturado por ele: céu, sol, luar, névoa, postes, janelas.
// A luz de sombra não muda de rumo (as sombras de longe são desenhadas para um rumo só): de noite ela vira o luar, e a lua aparece no lugar certo.
import * as THREE from 'three';
import { ESTRELAS, direcao, noHorario } from '../taquaral/ceu.js';
import { alcance, contexto, saida } from '../taquaral/sons.js';
import { ALTO_AV, curvaAv } from './entorno.js';
import { POSTES_ALTOS } from './alca-lugares.js';
import { POSTES_LESTE } from './leste.js';
import { ARCOS, POSTES_TRILHA } from './oeste.js';
import { POSTES_O } from './lago-oeste-lugares.js';
import { LUZES_NORTE } from './norte.js';
import { MERCADO, patioMercado, pisoDaAvenida, POSTES_LUZ, zPoste } from './avenida-norte-lugares.js';
import { LUZES_AV } from './comercio-leste.js';
import { POSTES_LOTE, PALCO } from './estacionamento.js';
import { LUZ } from './bicicross.js';
import { paraMundo } from './leste-lugares.js';
import { DIA } from './dia.js';
import { acabarCena, assarOclusao } from './acabamento.js';

export const DURACAO = 48; // segundos do dia claro à noite fechada
// fim de tarde dourado (pedido do dono: luz mais quente no fim de tarde) e luar um pouco mais claro na beira do lago
// quadros da passagem: [n, zênite, meio, horizonte, cor da luz, força da luz, luz do ambiente, névoa, exposição, noite no céu, altura do sol no céu]
const QUADROS = [[0, 0x2a6fd0, 0x86bdf0, 0xf2ede0, 0xfff4e4, 3.8, 1.4, 0xcfe0e6, 1.2, 0, 1], [0.28, 0x3a72c4, 0xb4c4dc, 0xffdca0, 0xffcf92, 3.5, 1.2, 0xe8d8ba, 1.2, 0, 0.42], [0.48, 0x466aa8, 0xe6b586, 0xffa94c, 0xffa050, 2.7, 0.92, 0xe2b27e, 1.24, 0.06, 0.1], [0.68, 0x16234f, 0x54426f, 0xc4604e, 0xb98a9a, 0.6, 0.5, 0x5d4d66, 1.28, 0.7, -0.08], [0.85, 0x0a1330, 0x1c2448, 0x4a3c58, 0x8fa8dc, 0.7, 0.38, 0x232844, 1.34, 1, -0.2], [1, 0x050b1e, 0x0d1938, 0x1d2c4c, 0xb2c2e2, 1.25, 0.41, 0x101a30, 1.4, 1, -0.25]];
export function mistura(n) { let i = 1; while (i < QUADROS.length - 1 && QUADROS[i][0] < n) i++; const a = QUADROS[i - 1], b = QUADROS[i], k = Math.max(0, Math.min(1, (n - a[0]) / (b[0] - a[0]))); return { a, b, k, v: (c) => a[c] + (b[c] - a[c]) * k }; }
const passa = (a, b, x) => { const k = Math.max(0, Math.min(1, (x - a) / (b - a))); return k * k * (3 - 2 * k); };

// onde há lâmpada: [x, y, z, força, alcance do clarão no chão (m)]
export function lampadas(solo) {
  const L = [], tres = (x, z, y) => L.push([x, y + 0.42, z, 1, 11]), arco = (x, y, z, giro) => { for (const u of [-2.6, 2.6]) L.push([x + u * Math.cos(giro), y + 11.25, z - u * Math.sin(giro), 0.8, 9]); };
  for (const [x, z] of [[10.0, 8.7], [21.2, 15.0], [41.7, 14.4], [61.3, 14.4], [9.6, 49.9], [35.7, 50.0], [60.1, 50.0], [-20.8, 24.8], [-15.5, 53.2]]) tres(x, z, 11.2); for (const x of [-14.6, 31.8, 62, 92]) tres(x, curvaAv(x) - 0.9, ALTO_AV + 9);
  for (const [x, z] of POSTES_LOTE) tres(x, z, solo(x, z) + 11.2); for (const [x, z] of POSTES_ALTOS) if (z < -150) arco(x, solo(x, z), z, 1.6); else tres(x, z, solo(x, z) + 9); for (const [s, t] of LUZ) { const [x, z] = paraMundo(s, t); L.push([x, solo(x, z) + 12.8, z, 1.3, 15]); }
  POSTES_LESTE.forEach(([x, z], i) => arco(x, solo(x, z), z, 0.3 + (i % 2) * 0.06)); ARCOS.forEach(([x, z], i) => arco(x, solo(x, z), z, [0.25, 0.1, 0.5][i])); for (const [x, y, z, a] of LUZES_NORTE()) { const de = L.length; arco(x, solo(x, z) + y, z, a); if (x < -46) for (const l of L.slice(de)) l[4] = Math.min(l[4], 2.3); /* ao lado da boca da ponte o chão cai: o clarão largo ficava no ar, na frente do vão */ } /* y é só a altura da guia; quem dá o chão é o terreno */ for (const x of POSTES_LUZ) L.push(Object.assign([x, solo(x, zPoste(x)) + 8.28, zPoste(x) + 2.4, 0.7, 8], { chao: (u, v) => solo(u, v) + 0.24 }) /* a calçada de lá fica 21 cm acima do terreno: mais baixo que isso, o clarão sumia embaixo dela */); // luminárias dos postes de concreto do lado de lá
  for (const [x, h, z, f, r] of LUZES_AV) L.push([x, solo(x, z) + h, z, f, r]);
  for (const P of [POSTES_TRILHA, POSTES_O]) for (const [x, z] of P) L.push([x, solo(x, z) + 6.47, z - 1.35, P === POSTES_O ? 0.36 /* o concreto e a terra são mais claros que o asfalto da outra trilha */ : 0.7, 7]); return L;
}
// teto do estacionamento coberto do supermercado, do lado de lá da avenida norte (a posição das luzes é nossa)
const luzesMercado = () => { const L = []; for (let x = MERCADO.x0 + 9.6; x < MERCADO.x1 - 4; x += 18.4) for (const v of [-3.4, -9.4]) L.push(Object.assign([x, 6.3, MERCADO.z + v, 0.45, 6.5], { chao: (u) => patioMercado(u) + 0.13 })); return L; };
const brilho = (miolo) => { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'), q = g.createRadialGradient(64, 64, 0, 64, 64, 64); if (miolo) { q.addColorStop(0, 'rgba(255,255,255,1)'); q.addColorStop(0.09, 'rgba(255,255,255,.95)'); q.addColorStop(0.2, 'rgba(255,255,255,.28)'); q.addColorStop(0.5, 'rgba(255,255,255,.07)'); } else { q.addColorStop(0, 'rgba(255,255,255,1)'); q.addColorStop(0.35, 'rgba(255,255,255,.62)'); q.addColorStop(0.7, 'rgba(255,255,255,.16)'); } q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q; g.fillRect(0, 0, 128, 128); return new THREE.CanvasTexture(c); };

export function criarNoite({ cena, ceu, sol, renderer, solo, nivel = 0, SOL, casas = [], uTempo, orquestra }) {
  acabarCena(cena, nivel); cena.userData.oclusao = assarOclusao(renderer, cena, solo, nivel); // a luz do ambiente ganha a sombra de contato (acabamento.js)
  const g = new THREE.Group(), L = lampadas(solo).concat(luzesMercado()), QUENTE = 0xffd79a, V = (x, y, z) => new THREE.Vector3(x, y, z); let n = 0, alvo = 0, feito = -1, ja = false; g.name = 'noite';
  // lâmpadas e clarões
  const halo = brilho(true), pontos = (P, cor, tam, map) => { const o = new THREE.BufferGeometry(); o.setAttribute('position', new THREE.Float32BufferAttribute(P.flat(), 3)); const m = new THREE.Points(o, new THREE.PointsMaterial({ map, color: cor, size: tam, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, fog: false })); m.frustumCulled = false; m.visible = false; g.add(m); return m; };
  const focos = pontos(L.map(([x, y, z]) => [x, y, z]), 0xffe2b0, 5.2, halo);
  const poca = new THREE.InstancedMesh(new THREE.PlaneGeometry(2, 2).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: brilho(false), color: QUENTE, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, polygonOffset: true, polygonOffsetFactor: -5, polygonOffsetUnits: -12 }), L.length); poca.renderOrder = -2; /* antes dos carros que andam (transito.js), senão a poça passa por cima do pneu */ poca.material.userData.luz = true; poca.visible = false; poca.frustumCulled = false; g.add(poca);
  const pocas = (poca, L) => { const o = new THREE.Object3D(), nn = V(0, 1, 0), h = 3; L.forEach((l, i) => { const [x, , z, , r] = l, y = l.chao ?? ((u, v) => solo(u, v) + 0.1); nn.set(y(x - h, z) - y(x + h, z), 2 * h, y(x, z - h) - y(x, z + h)).normalize(); o.position.set(x, y(x, z), z); o.quaternion.setFromUnitVectors(V(0, 1, 0), nn); o.scale.set(r, 1, r); o.updateMatrix(); poca.setMatrixAt(i, o.matrix); }); }; pocas(poca, L); const FOCOS = [focos], POCAS = [poca];
  // luz de verdade nas lâmpadas mais perto: sempre na cena, apagadas de dia, para acender sem engasgar
  const reais = Array.from({ length: [4, 3, 1][nivel] }, () => { const l = new THREE.PointLight(0xffe2b6 /* mais clara que o brilho da lâmpada: senão a sombra da lua, que só a lâmpada ilumina, ficava amarela */, 0, 34, 1.5); l.position.set(0, -50, 0); l.userData = { i: -1, k: 0 }; g.add(l); return l; });
  // janelas das casas do outro lado e estrelas de verdade, no céu de um começo de noite de verão
  const jan = pontos(casas.flatMap((c, i) => { const q = Math.sin(i * 77.7) * 43758.5, r = q - Math.floor(q); return r > 0.55 ? [] : [[c.x + (r - 0.27) * c.w * 1.4, c.y + 0.6 + (i % 3) * 0.5, c.z + (c.z < 0 ? 1 : -1) * (c.d / 2 + 0.3)]]; }), 0xffc777, 2.6, halo); jan.material.fog = true;
  const est = new THREE.Group(); { const P = [], T = []; for (const e of ESTRELAS) { const d = noHorario(direcao(e.ra, e.dec), 5.6); if (d[1] > 0.02) { P.push(d.map((v) => v * 1500)); T.push(e.mag); } } const R = (i, k) => { const v = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453; return v - Math.floor(v); }; for (let i = 0; i < 520; i++) { const y = 0.04 + R(i, 1) * 0.94, a = R(i, 2) * 6.28318, h = Math.sqrt(1 - y * y); P.push([Math.cos(a) * h * 1500, y * 1500, Math.sin(a) * h * 1500]); T.push(4 + R(i, 3) * 1.5); }
    for (const [de, ate, tam] of [[-9, 1.4, 7], [1.4, 3, 4.6], [3, 4.7, 2.9], [4.7, 9, 2]]) { const Q = P.filter((_, i) => T[i] >= de && T[i] < ate); if (!Q.length) continue; const m = pontos(Q, 0xdfe8ff, tam, null); m.material.sizeAttenuation = false; m.material.size = tam * 0.62; m.visible = true; est.add(m); } }
  const lua = new THREE.Sprite(new THREE.SpriteMaterial({ map: (() => { const c = document.createElement('canvas'); c.width = c.height = 256; const k = c.getContext('2d'), h = k.createRadialGradient(128, 128, 50, 128, 128, 128); h.addColorStop(0, 'rgba(200,215,255,.5)'); h.addColorStop(1, 'rgba(200,215,255,0)'); k.fillStyle = h; k.fillRect(0, 0, 256, 256); k.fillStyle = '#f6f3e6'; k.beginPath(); k.arc(128, 128, 56, 0, 7); k.fill(); k.fillStyle = 'rgba(150,155,170,.35)'; for (const [x, y, r] of [[108, 108, 16], [140, 98, 11], [146, 138, 19], [112, 146, 12], [128, 122, 7]]) { k.beginPath(); k.arc(x, y, r, 0, 7); k.fill(); } const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })(), transparent: true, opacity: 0, depthWrite: false, fog: false })); lua.scale.setScalar(150); lua.position.copy(SOL).multiplyScalar(1450); est.add(lua); est.visible = false; g.add(est);
  // grilos: três pios curtos, repetidos
  let gr = null; const grilos = (forca) => { if (!gr) { if (forca < 0.02 || !saida()) return; const X = contexto(), k = X.createGain(); k.gain.value = 0; k.connect(saida()); const t = X.sampleRate * 2 | 0, b = X.createBuffer(1, t, X.sampleRate), d = b.getChannelData(0); for (const [f, de, v] of [[4300, 0, 0.5], [4750, 0.62, 0.3], [3950, 1.17, 0.35]]) for (let p = 0; p < 3; p++) { const s = (de + p * 0.09) * X.sampleRate | 0, m = 0.055 * X.sampleRate | 0; for (let i = 0; i < m && s + i < t; i++) d[s + i] += Math.sin(i / X.sampleRate * f * 6.28318) * v * Math.sin(i / m * Math.PI) ** 2 * (0.7 + 0.3 * Math.sin(i / X.sampleRate * 1100)); } const s = X.createBufferSource(); s.buffer = b; s.loop = true; s.connect(k); s.start(); gr = { X, k }; } gr.k.gain.setTargetAtTime(forca * 0.035, gr.X.currentTime, 0.6); };

  // tudo que tem luz própria no jogo e precisa escurecer junto
  let basicos = null, janelas = null; const visto = new Set(), junta = (onde = cena) => { basicos ??= []; janelas ??= []; onde.traverse((o) => { if (!o.material || o === ceu) return; for (const m of [].concat(o.material)) { if (visto.has(m)) continue; visto.add(m); if (m.userData?.janela) janelas.push(m); else if ((m.isMeshBasicMaterial || m.isSpriteMaterial) && !m.userData.luz && m.blending !== THREE.AdditiveBlending && m !== lua.material) basicos.push([m, m.color.clone()]); if (m.envMap) basicos.push([m, null, m.envMapIntensity]); } }); };
  const A = new THREE.Color(), B = new THREE.Color(), cor = (alvo_, m, c) => alvo_.copy(A.set(m.a[c])).lerp(B.set(m.b[c]), m.k), u = ceu.material.uniforms, rumo = V(0, 0, 0), chao = Math.hypot(SOL.x, SOL.z);
  function pinta() {
    if (!basicos) junta(); const m = mistura(n), acesa = passa(0.52, 0.74, n); cor(u.uZenite.value, m, 1); cor(u.uMeio.value, m, 2); cor(u.uHorizonte.value, m, 3); cor(sol.color, m, 4); sol.intensity = m.v(5); sol.shadow.intensity = 0.9 - 0.32 * passa(0.55, 0.85, n); cena.environmentIntensity = m.v(6); cor(cena.fog.color, m, 7); renderer.toneMappingExposure = m.v(8); u.uNoite.value = m.v(9);
    const y = m.v(10) * SOL.y; u.uSol.value.copy(rumo.set(SOL.x / chao, y / Math.max(0.2, Math.sqrt(1 - Math.min(0.96, y * y))), SOL.z / chao).normalize()); DIA.value = 1 - passa(0.3, 0.85, n) * 0.96; const e = m.v(6) / 1.4; for (const [q, c, i] of basicos) if (c) q.color.copy(c).multiplyScalar(Math.max(0.035, (e - 0.22) / 0.78)); else q.envMapIntensity = i * Math.max(0.05, (e - 0.2) / 0.8); for (const q of janelas) q.emissiveIntensity = q.userData.janela * acesa;
    jan.visible = acesa > 0.01; for (const o of [...FOCOS, ...POCAS]) o.visible = acesa > 0.01; for (const o of FOCOS) o.material.opacity = acesa; poca.material.opacity = acesa * 0.45; jan.material.opacity = acesa * 0.9; const estrelas = passa(0.72, 1, n); est.visible = estrelas > 0.01; for (const o of est.children) o.material.opacity = estrelas * (o === lua ? 1 : 0.92);
  }
  const api = { g, get n() { return n; }, get alvo() { return alvo; }, lampadas: L, troca() { alvo = alvo ? 0 : 1; return alvo; }, /** some com as luzes de onde f(x, z) der verdadeiro */
    tira(f) { for (const o of [focos, jan]) { const p = o.geometry.attributes.position; for (let i = 0; i < p.count; i++) if (f(p.getX(i), p.getZ(i))) p.setY(i, -900); p.needsUpdate = true; } const m = new THREE.Matrix4(); L.forEach((l, i) => { if (f(l[0], l[2])) { poca.setMatrixAt(i, m.makeScale(0, 0, 0)); l[0] = 1e6; } }); poca.instanceMatrix.needsUpdate = true; },
    /** lugar que chegou depois (quarteirao.js): lâmpadas novas e materiais que também escurecem */
    acrescenta(todas, grupo) { const novas = todas.filter((l) => !l.oculta) /* a oculta só ilumina quem está perto, sem brilho nem clarão no chão */, f = pontos(novas.map(([x, y, z]) => [x, y, z]), 0xffe2b0, 5.2, halo), p = new THREE.InstancedMesh(poca.geometry, poca.material, novas.length); f.material.opacity = 0; p.renderOrder = -2; p.visible = p.frustumCulled = false; pocas(p, novas); g.add(p); FOCOS.push(f); POCAS.push(p); L.push(...novas, ...todas.filter((l) => l.oculta)); if (basicos) junta(grupo); feito = -1; },
    vai(v) { n = alvo = v; ja = true; }, // sem esperar, para conferir (?noite=1)
    atualizar(dt, p, cam) { if (n !== alvo) n = alvo > n ? Math.min(alvo, n + dt / DURACAO) : Math.max(alvo, n - dt / DURACAO); if (n !== feito) { feito = n; pinta(); } est.position.copy(cam.position); const acesa = passa(0.52, 0.74, n);
      if (acesa > 0) { const perto = L.map((l, i) => [Math.hypot(l[0] - p.x, l[2] - p.z), i]).sort((a, b) => a[0] - b[0]).slice(0, reais.length).map((q) => q[1]); for (const l of reais) { const s = l.userData; if (ja) s.k = 0; if (!perto.includes(s.i)) { s.k -= dt * 2.5; if (s.k <= 0) { s.k = 0; s.i = perto.find((i) => !reais.some((o) => o.userData.i === i)) ?? s.i; s.k = +ja; const q = L[s.i]; l.position.set(q[0], q[1] - 0.5, q[2]); } } else s.k = Math.min(1, s.k + dt * 2.5); l.intensity = 85 * L[s.i][3] * s.k * acesa; } ja = false; } else for (const l of reais) l.intensity = 0;
      grilos(p.modo ? 0 : passa(0.6, 0.95, n)); } };
  return api;
}
