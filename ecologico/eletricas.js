// Motinhas andando, com gente pilotando. Duas frotas:
//  - CICLOVIA: a elétrica de cestinha (eletrica-modelo.js), da avenida da pista, pela ponte do oeste, até a margem norte. De 23 a 27 km/h: mais rápida que as bicicletas, que ela ultrapassa com a outra mão livre; freia e contorna quem está a pé.
//  - RUA: a scooter das motos paradas (sem motor à mostra, escapamento e cavalete, rodas à parte), a uns 36 a 40 km/h, no meio dos carros: faixas, sentido e cruzamento estão em transito.js.
// Como os ciclistas, só existem em volta de quem joga.
// NOSSO: quantidade, cores e quem pilota.
import * as THREE from 'three';
import { pintura, encolher } from './carros.js';
import { trilha, ponto } from '../taquaral/trilhas.js';
import { capaceteEscalada } from '../taquaral/capacete.js';
import { juntar } from '../taquaral/pecas.js';
import { curvaAv } from './entorno.js';
import { EIXO } from './oeste.js';
import { andarNaRua, nascerNaRua } from './transito.js';
import { eletricaDaCiclovia, so, tinge, RAIO_E, FRENTE_E, TRAS_E, FAROL_E, LANTERNA_E } from './eletrica-modelo.js';

export const MAO = 0.95, QUANTAS = { ciclovia: [6, 4, 2], rua: [4, 3, 1] }, LONGE = { ciclovia: [150, 115, 85], rua: [190, 140, 100] }, PERTO_E = [22, 14, 8], SCOOTER = 1.65;
/** meio da ciclovia inteira: do leste da avenida do sul até a esquina, e dali pela ponte até a margem norte */
export const CAMINHO_E = () => [...Array.from({ length: 160 }, (_, i) => { const x = 594 - i * 4; return [x, curvaAv(x) + 1.95]; }), ...EIXO];
const QUEM = { ciclovia: [['m012', 0x1c1d20, 0xf1f1ef], ['f001', 0xe9e9e6, null], ['m026', 0x1c1d20, 0xd93434], ['f006', 0xc23630, null], ['m002', 0x33506e, 0x1b1c1f], ['f022', 0x1c1d20, 0x2a78cf]], rua: [['m019', 0xf1f1ef, 0x1b1c1f], ['f014', 0x3aa6a0, 0xf1f1ef], ['m002', 0xc9362f, 0x1b1c1f], ['f001', 0x1b1c1f, 0xd93434]] };
const CAMISA = [0x2a78cf, 0xe0588f, 0x39424e, 0xf0b428, 0x2a9d62, 0xf4f1ea, 0x8a8f96, 0xf1f1ef, 0x24405f, 0xc9566a];
const volta = (a) => Math.atan2(Math.sin(a), Math.cos(a)), lim = (v, a, b) => Math.max(a, Math.min(b, v));

/** um passo de quem pilota. outros = [{ x, z, ang, v }] em volta; j = quem joga. Muda o (s, x, z, ang, v, lado) */
export function conduzir(o, t, dt, outros, j) {
  let alvo = o.vmax, passa = false, abre = -0.72; const sx = Math.sin(o.ang), sz = Math.cos(o.ang), ve = (q, larg) => { const dx = q.x - o.x, dz = q.z - o.z, f = dx * sx + dz * sz, l = dx * sz - dz * sx; return Math.abs(l) < larg ? f : -1; }; // distância à frente, se estiver na faixa
  const [bx, bz, dx, dz] = ponto(t, o.s), naVia = (q) => { const f = ((q.x - bx) * dx + (q.z - bz) * dz) * o.sen, l = (-(q.x - bx) * dz + (q.z - bz) * dx) * o.sen; return [f, l]; }; // à frente e para a direita, medido na ciclovia
  const contra = outros.some((q) => { const [f, l] = naVia(q); return f > 0 && f < 8 + (o.v + (q.v || 0)) * 3.6 && l < 0.35 && Math.abs(l) < 2.2 && Math.cos(q.ang - o.ang) < 0; }) || (() => { const [f, l] = naVia(j); return f > -1 && f < 14 && l < -0.35 && l > -2.2; })();
  for (const q of outros) { const [f, l] = naVia(q); if (Math.cos(q.ang - o.ang) < 0.3 || l < 0 || l > 2 || f < -2.6 || f > 9) continue; if (q.v < o.vmax - 0.4 && !contra) passa = true; const d = ve(q, 0.75); if (d > 0 && d < 7) alvo = Math.min(alvo, q.v + (d - 3.2) * 0.8); }
  { const [f, l] = naVia(j); if (!j.alto && f > -2 && f < 5 + o.v * 1.6 && l > -1.2 && l < 2) { if (l < 0.15) { passa = true; abre = 1.42; } /* está no meio: passa pela beira da direita */ else if (!contra) { passa = true; abre = lim(l - 1.35, -1.45, -0.72); } } const d = ve(j, 0.85); if (!j.alto && d > -0.4 && d < 9) alvo = Math.min(alvo, Math.max(0, (d - 2.2) * 0.8)); }
  { const D = 3 + o.v * 1.1, [, , ax, az] = ponto(t, o.s + o.sen * 1), [, , ex, ez] = ponto(t, o.s + o.sen * (1 + D)), vira = Math.acos(lim(ax * ex + az * ez, -1, 1)); if (vira > 0.05) alvo = Math.min(alvo, Math.max(2.5, Math.sqrt(2.4 * D / vira))); } // curva fechada: chega mais devagar
  if (passa && alvo < 1.1 && (!contra || abre > 0)) alvo = 1.1 * (ve(j, 0.7) > 0 && ve(j, 0.7) < 1.3 && !j.alto ? 0 : 1); // devagar, o bastante para contornar
  o.lado += lim((passa ? abre : MAO) - o.lado, -1.1 * dt, 1.1 * dt); alvo = Math.max(0, alvo); o.v += lim(alvo - o.v, -5.5 * dt, 1.9 * dt);
  o.s += o.v * o.sen * dt; const olha = 2.2 + o.v * 0.5, [ax, az] = ponto(t, o.s + o.sen * olha, o.lado * o.sen), quer = volta(Math.atan2(ax - o.x, az - o.z) - o.ang), gira = lim(quer * Math.min(1, dt * 6), -1.5 * dt, 1.5 * dt) * Math.min(1, o.v / 1.2);
  o.ang += gira; o.x += Math.sin(o.ang) * o.v * dt; o.z += Math.cos(o.ang) * o.v * dt; const [px, pz] = ponto(t, o.s, o.lado * o.sen), k = Math.min(1, dt * 0.8) * Math.min(1, o.v); o.x += (px - o.x) * k; o.z += (pz - o.z) * k; // não escorrega para fora da faixa
  o.tomba += (lim(-gira / dt * o.v * 0.09, -0.24, 0.24) - o.tomba) * Math.min(1, dt * 5); o.roda += o.v * dt / o.raio;
}


export async function criarEletricas({ loader, piso, nivel = 0, faixas, via }) {
  const g = new THREE.Group(), cor = new THREE.Color(), cena = (await loader.loadAsync('/modelos/motos-parque/eletrica.glb')).scene, geo = (o) => cena.getObjectByName(o).geometry, mapa = cena.getObjectByName('perto').material.map, preta = tinge(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.5 })); g.name = 'motinhas andando';
  const inst = (geo, m, n, sombra = true) => { const I = new THREE.InstancedMesh(geo, m, n); I.count = 0; I.frustumCulled = false; I.castShadow = I.receiveShadow = sombra; I.setColorAt(0, cor.set(0xffffff)); I.instanceMatrix.setUsage(THREE.DynamicDrawUsage); g.add(I); return I; };
  const MAIS = 20; /* as paradas nos pontos e a de quem joga (pilotar.js) */ const frota = (tipo, G, mat, dados) => ({ tipo, n: QUANTAS[tipo][nivel], longe: LONGE[tipo][nivel], ...dados, I: Object.fromEntries(['perto', 'longe', 'rodaF', 'rodaT'].map((k) => [k, inst(G[k], mat, QUANTAS[tipo][nivel] + MAIS)])) });
  const F = [
    frota('ciclovia', eletricaDaCiclovia(nivel), preta, { trilhas: [trilha({ p: CAMINHO_E(), fechado: false })], tam: 1, raio: RAIO_E, eixos: [FRENTE_E, TRAS_E], farol: FAROL_E, lanterna: LANTERNA_E, clipe: '_eletrica', v: [6.4, 1.2], cabeca: { m: [0, 1.623, -0.121], f: [0, 1.566, -0.131] } }),
    frota('rua', { perto: geo('perto'), longe: geo('longe'), rodaF: geo('rodaF'), rodaT: geo('rodaT') }, pintura(nivel > 1 ? await encolher(mapa, 512) : mapa, 9, nivel), { trilhas: faixas, tam: SCOOTER, raio: 0.137 * SCOOTER, eixos: [[0.1361, 0.3701], [0.138, -0.33]], farol: [1.09, 0.34], lanterna: [0.62, -0.79], clipe: '_pilota', v: [10, 1.2], cabeca: { m: [0, 1.655, -0.135], f: [0, 1.6, -0.145] } })];
  const total = F.reduce((a, f) => a + f.n, 0), elmo = juntar(capaceteEscalada({ det: [0.8, 0.5, 0.35][nivel] }), tinge(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.6 }))), casco = inst(so(elmo.geometry), elmo.material, total + 2), extras = [];
  // farol e lanterna: acendem de noite
  const luz = (c) => new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }), mF = luz(0xfff1d0), mT = luz(0xff2a1c), farol = inst(new THREE.SphereGeometry(0.07, 12, 8).scale(1, 1, 0.35), mF, total + 2, false), lanterna = inst(new THREE.SphereGeometry(0.045, 10, 6).scale(1.5, 0.8, 0.4), mT, total + 2, false), apoio = (() => { // sombra do contato do pneu: a do sol começa uns centímetros longe da roda e a moto parecia flutuar
    const geo = new THREE.PlaneGeometry(1, 1, 8, 8).rotateX(-Math.PI / 2), P = geo.attributes.position, a = new Float32Array(P.count * 4); for (let i = 0; i < P.count; i++) a[i * 4 + 3] = Math.max(0, 1 - Math.hypot(P.getX(i), P.getZ(i)) * 2) ** 0.75; geo.setAttribute('color', new THREE.BufferAttribute(a, 4)); return inst(geo, new THREE.MeshBasicMaterial({ color: 0x000000, vertexColors: true, transparent: true, opacity: 0.85, depthWrite: false, fog: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 }), (total + MAIS) * 3, false); })(), todos = [...F.flatMap((f) => Object.values(f.I)), casco, farol, lanterna, apoio];
  const L = F.flatMap((f, k) => QUEM[f.tipo].slice(0, f.n).map(([id, tinta, elmo], i) => ({ i, f, rua: f.tipo === 'rua', id, tinta, elmo, cor: new THREE.Color(CAMISA[k * 6 + i]), clipe: id[0] + f.clipe, vel: 0.8 + i * 0.05, fase: (k * 6 + i) * 0.618 % 1, vmax: f.v[0] + (i * 0.37 % 1) * f.v[1], comp: 1.7, eF: 0.3701 * SCOOTER, eT: -0.33 * SCOOTER, piso, raio: f.raio, t: f.trilhas[0], m: new THREE.Matrix4(), vivo: false, s: 0, sen: 1, x: 0, z: 0, y: 0, ang: 0, v: 0, lado: MAO, tomba: 0, roda: 0, sobe: 0 }))); via.push(...L.filter((o) => o.rua));
  let semente = 77, jx = 1e9, jz = 1e9, espera = 0; const R = () => (semente = (semente * 16807) % 2147483647) / 2147483647;
  /** nasce fora da vista (ou em qualquer canto, quando quem joga acaba de chegar), de preferência vindo para cá */
  function nasce(o, x, z, d0, d1) {
    if (o.rua) return nascerNaRua(o, faixas, via, x, z, d0, d1, R, d0 < 50); const t = o.t, bons = [], outros = []; for (let s = 4 + R() * 6; s < t.L - 8; s += 6) for (const sen of [1, -1]) { const [px, pz, dx, dz] = ponto(t, s, MAO * sen), d = Math.hypot(px - x, pz - z); if (d < d0 || d > d1 || L.some((q) => q !== o && q.vivo && Math.hypot(q.x - px, q.z - pz) < 14)) continue; (((x - px) * dx + (z - pz) * dz) * sen > 0 ? bons : outros).push([s, sen, px, pz, dx, dz]); }
    const C = bons.length ? bons : d0 < 50 ? outros : [], c = C[Math.floor(R() * C.length)]; o.vivo = !!c; if (!c) return; const [s, sen, px, pz, dx, dz] = c; Object.assign(o, { s, sen, x: px, z: pz, ang: Math.atan2(dx * sen, dz * sen), v: o.vmax * 0.8, lado: MAO, tomba: 0, y: piso(px, pz) });
  }
  const E = new THREE.Euler(0, 0, 0, 'YXZ'), Q = new THREE.Quaternion(), P = new THREE.Vector3(), um = new THREE.Vector3(1, 1, 1), M = new THREE.Matrix4(), W = new THREE.Matrix4(), tela = new THREE.Frustum(), bola = new THREE.Sphere(new THREE.Vector3(), 1.4);
  const poe = (I, m, c) => { I.setMatrixAt(I.count, m); I.setColorAt(I.count++, cor.set(c)); };
  /** devolve quem pilota, para ser desenhado junto com a gente do parque */
  function atualizar(dt, J, cam, bicicletas = [], noite = 0) {
    const chegou = Math.hypot(J.p.x - jx, J.p.z - jz) > 60; jx = J.p.x; jz = J.p.z; espera -= dt; const tenta = chegou || espera <= 0; if (espera <= 0) espera = 0.7;
    const bikes = bicicletas.map((b) => ({ x: b.gente[0].x, z: b.gente[0].z, ang: b.gente[0].ang, v: b.v })), j = { x: jx, z: jz, ang: 0, alto: (!!J.modo && J.modo !== 'eletrica') || J.p.y - piso(jx, jz) > 1.6 }, visto = []; for (const I of todos) I.count = 0; tela.setFromProjectionMatrix(W.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse));
    if (chegou) for (const o of L) o.vivo = false;
    for (const o of L) {
      const f = o.f; if (!o.vivo || Math.hypot(o.x - jx, o.z - jz) > f.longe + 34 || (!o.t.fechado && (o.s < 2 || o.s > o.t.L - 2))) { o.vivo = false; if (tenta) nasce(o, jx, jz, chegou ? 14 : f.longe + 3, f.longe + 30); if (!o.vivo) continue; }
      if (o.rua) { if (dt > 0) andarNaRua(o, Math.min(dt, 0.05), via); } else {
        if (dt > 0) conduzir(o, o.t, Math.min(dt, 0.05), [...bikes, ...L.filter((q) => q !== o && q.vivo && !q.rua)], j);
        const s = Math.sin(o.ang) * 0.55, c = Math.cos(o.ang) * 0.55, fr = piso(o.x + s, o.z + c), at = piso(o.x - s, o.z - c), quer = (fr + at) / 2; o.y = Math.abs(quer - o.y) > 0.5 ? quer : o.y + (quer - o.y) * Math.min(1, dt * 22 || 1); o.sobe += (Math.atan2(fr - at, 1.1) - o.sobe) * Math.min(1, dt * 12 || 1);
      }
      o.m.compose(P.set(o.x, o.y, o.z), Q.setFromEuler(E.set(-o.sobe, o.ang, o.tomba)), um); const d = Math.hypot(o.x - cam.position.x, o.z - cam.position.z); bola.center.set(o.x, o.y + 0.9, o.z); if (d > f.longe || d < 1.3 || (d > 9 && !tela.intersectsSphere(bola))) continue;
      visto.push(o); M.copy(o.m).multiply(W.makeScale(f.tam, f.tam, f.tam)); if (d < PERTO_E[nivel]) { poe(f.I.perto, M, o.tinta); f.eixos.forEach(([y, z], k) => { const co = Math.cos(o.roda), se = Math.sin(o.roda); W.makeRotationX(o.roda); if (o.rua) W.setPosition(0, y - y * co + z * se, z - y * se - z * co); else W.setPosition(0, y, z); poe(k ? f.I.rodaT : f.I.rodaF, W.premultiply(M), 0xffffff); poe(apoio, W.makeScale(0.5, 1, 0.7).setPosition(0, 0.034, z * f.tam).premultiply(o.m), 0xffffff); }); poe(apoio, W.makeScale(0.75, 1, 1.7).setPosition(0, 0.031, 0).premultiply(o.m), 0xffffff); } else poe(f.I.longe, M, o.tinta);
      if (o.elmo !== null) poe(casco, W.makeRotationX(0.04).setPosition(...f.cabeca[o.id[0]]).premultiply(o.m), o.elmo); if (noite > 0.3) { poe(farol, W.makeTranslation(0, ...f.farol).premultiply(o.m), 0xffffff); poe(lanterna, W.makeTranslation(0, ...f.lanterna).premultiply(o.m), 0xffffff); }
    }
    // as paradas nos pontos e a de quem joga: { m, tinta, roda, farol, elmo }
    for (const o of extras) { const f = F[0], d = Math.hypot(o.m.elements[12] - cam.position.x, o.m.elements[14] - cam.position.z); if (d > f.longe) continue; if (d < PERTO_E[nivel]) { poe(f.I.perto, o.m, o.tinta); f.eixos.forEach(([y, z], k) => { poe(k ? f.I.rodaT : f.I.rodaF, W.makeRotationX(o.roda).setPosition(0, y, z).premultiply(o.m), 0xffffff); poe(apoio, W.makeScale(0.5, 1, 0.7).setPosition(0, 0.034, z).premultiply(o.m), 0xffffff); }); poe(apoio, W.makeScale(0.75, 1, 1.7).setPosition(0, 0.031, 0).premultiply(o.m), 0xffffff); } else poe(f.I.longe, o.m, o.tinta);
      if (o.elmo) poe(casco, o.elmo, 0xf1f1ef); if (o.farol && noite > 0.3 && farol.count < total + 2) { poe(farol, W.makeTranslation(0, ...f.farol).premultiply(o.m), 0xffffff); poe(lanterna, W.makeTranslation(0, ...f.lanterna).premultiply(o.m), 0xffffff); } }
    mF.opacity = mT.opacity = lim((noite - 0.3) * 2, 0, 0.95); for (const I of todos) { I.visible = I.count > 0; if (I.count) { I.instanceMatrix.needsUpdate = true; I.instanceColor.needsUpdate = true; } } return visto;
  }
  return { g, lista: L, frotas: F, extras, atualizar };
}
