// Motinhas andando, com gente pilotando. Duas frotas:
//  - CICLOVIA: a elétrica de cestinha (eletrica-modelo.js), da avenida da pista, pela ponte do oeste, até a margem norte. De 23 a 27 km/h: mais rápida que as bicicletas, que ela ultrapassa com a outra mão livre; freia e contorna quem está a pé.
//  - RUA: a scooter das motos paradas (sem motor à mostra, escapamento e cavalete, rodas à parte), a uns 36 a 40 km/h, no sentido das pistas: avenida do norte para o oeste, ponte para o sul, avenida da pista para o leste; e a pista que sobe do sul para o norte.
// Como os ciclistas, só existem em volta de quem joga.
// NOSSO: quantidade, cores e quem pilota. O sentido das pistas foi lido nas pinturas do satélite (boxes de bicicleta e setas do cruzamento).
import * as THREE from 'three';
import { pintura, encolher } from './carros.js';
import { trilha, ponto } from '../taquaral/trilhas.js';
import { capaceteEscalada } from '../taquaral/capacete.js';
import { juntar } from '../taquaral/pecas.js';
import { curvaAv } from './entorno.js';
import { EIXO, eixoOeste } from './oeste.js';
import { guiaNorte, guiaSul } from './norte.js';
import { EIXO_ALCA2 } from './alca-lugares.js';
import { AVENIDA_O, guiaLa } from './avenida-norte-lugares.js';
import { eletricaDaCiclovia, so, tinge, RAIO_E, FRENTE_E, TRAS_E, FAROL_E, LANTERNA_E } from './eletrica-modelo.js';

export const MAO = 0.95, QUANTAS = { ciclovia: [6, 4, 2], rua: [4, 3, 1] }, LONGE = { ciclovia: [150, 115, 85], rua: [190, 140, 100] }, PERTO_E = [22, 14, 8], SCOOTER = 1.65;
/** meio da ciclovia inteira: do leste da avenida do sul até a esquina, e dali pela ponte até a margem norte */
export const CAMINHO_E = () => [...Array.from({ length: 160 }, (_, i) => { const x = 594 - i * 4; return [x, curvaAv(x) + 1.95]; }), ...EIXO];
const passos = (a, b, d) => Array.from({ length: Math.floor(Math.abs(b - a) / d) + 1 }, (_, i) => a + Math.sign(b - a) * i * d);
/** ruas, cada uma no sentido em que se anda: [0] volta fechada em torno do lago: avenida do norte para o oeste, ponte para o sul, avenida da pista para o leste e a rua do fundo para o norte; [1] do sul pela ponte até a avenida do norte, seguindo para o oeste */
const FECHA = [616, -193.3];
export const RUAS_E = () => [
  [FECHA, ...passos(605, 495, 10).map((x) => [x, guiaLa(x) - 7]), ...passos(478, 118, 10).map((x) => [x, (guiaNorte(x) + guiaSul(x)) / 2]), ...[104, 90, 75, 60, 41, 25, 8, -4].map((x) => [x, guiaNorte(x) + 3.9]), [-15, -96], [-29, -98.6], [-44, -98.2], [-55, -95.6], [-63.5, -90.4], [-68.6, -83], ...passos(-76, 40, 8).map((z) => [eixoOeste(z) - 19.75, z]), [-82.1, 50], [-82.1, 62], [-81.4, 73], [-78.4, 80], [-71.5, 84], [-61, 83.8], [-49, 80.6], [-35, 77.4], [-20, 75.2], [-6, 74.6], ...passos(6, 622, 8).map((x) => [x, curvaAv(x) + 11]), [632, 156.2], [642, 155], [652, 154.2], [661, 153], [668.5, 149.6], [672.6, 144], ...EIXO_ALCA2.slice(1, -1), [636, -172], [635.4, -182], [631, -189.6], [624, -192.8], FECHA],
  [[-74.6, 118], [-74.6, 106], [-74.6, 94], [-74.8, 80], [-74.4, 66], [-74.15, 54], ...passos(42, -70, 8).map((z) => [eixoOeste(z) - 11.75, z]), [-63.4, -78], [-67.4, -86.6], [-75, -92.6], [-86, -94.6], ...AVENIDA_O.slice(2).map(([x, z], i, L) => [x, z - (i < L.length - 3 ? 2.4 : 1.6)])],
];
// quanto o asfalto desenhado passa da conta do piso nas ruas (medido no jogo a cada 2 m; onde não há número, a sobra é menor que 4 cm): [metros desde o começo, sobra]
export const SOBRA = [[[3, 0], [147, 0], [149, 0.06], [151, 0.06], [153, 0], [537, 0], [539, -0.04], [541, 0], [669, 0], [671, -0.06], [673, -0.08], [699, -0.09], [701, -0.08], [703, 0], [837, 0], [839, -0.06], [841, 0], [897, 0], [899, 0.05], [901, 0], [903, 0], [905, 0.06], [907, 0.06], [909, 0], [1461, 0], [1463, 0.17], [1467, 0.17], [1469, 0], [1555, 0], [1557, 0.17], [1561, 0.17], [1563, 0], [1587, 0], [1589, 0.18], [1593, 0.18], [1595, 0.29], [1597, 0], [1629, 0], [1631, 0.05], [1633, 0], [1635, 0.1], [1747, 0.1], [1755, 0.07], [1813, 0.07], [1815, 0.14], [1817, 0.07], [2011, 0.07], [2015, 0.07], [2017, 0], [2033, 0]], [[3, 0], [67, 0], [69, -0.04], [71, 0], [203, 0], [205, -0.08], [207, 0], [211, 0], [213, 0.06], [215, 0.06], [217, 0.13], [223, 0.13], [225, 0.06], [291, 0.06], [293, 0.13], [297, 0.13], [299, 0.07], [305, 0.06], [323, 0.06], [325, 0.15], [327, 0.06], [375, 0.06]]];
const sobra = (T, s) => { let i = 1; while (i < T.length - 1 && T[i][0] < s) i++; const a = T[i - 1], b = T[i] || a; return a === b ? a[1] : a[1] + (b[1] - a[1]) * lim((s - a[0]) / (b[0] - a[0]), 0, 1); };
const QUEM = { ciclovia: [['m012', 0x1c1d20, 0xf1f1ef], ['f001', 0xe9e9e6, null], ['m026', 0x1c1d20, 0xd93434], ['f006', 0xc23630, null], ['m002', 0x33506e, 0x1b1c1f], ['f022', 0x1c1d20, 0x2a78cf]], rua: [['m019', 0xf1f1ef, 0x1b1c1f], ['f014', 0x3aa6a0, 0xf1f1ef], ['m002', 0xc9362f, 0x1b1c1f], ['f001', 0x1b1c1f, 0xd93434]] };
const CAMISA = [0x2a78cf, 0xe0588f, 0x39424e, 0xf0b428, 0x2a9d62, 0xf4f1ea, 0x8a8f96, 0xf1f1ef, 0x24405f, 0xc9566a];
const volta = (a) => Math.atan2(Math.sin(a), Math.cos(a)), lim = (v, a, b) => Math.max(a, Math.min(b, v));

/** um passo de quem pilota. outros = [{ x, z, ang, v }] em volta; j = quem joga. Muda o (s, x, z, ang, v, lado) */
export function conduzir(o, t, dt, outros, j) {
  let alvo = o.vmax, passa = false, abre = -0.72; const rua = o.rua, freia = 5.5, cego = rua ? 24 : 7; const sx = Math.sin(o.ang), sz = Math.cos(o.ang), ve = (q, larg) => { const dx = q.x - o.x, dz = q.z - o.z, f = dx * sx + dz * sz, l = dx * sz - dz * sx; return Math.abs(l) < larg ? f : -1; }; // distância à frente, se estiver na faixa
  const [bx, bz, dx, dz] = ponto(t, o.s), naVia = (q) => { const f = ((q.x - bx) * dx + (q.z - bz) * dz) * o.sen, l = (-(q.x - bx) * dz + (q.z - bz) * dx) * o.sen; return [f, l]; }; // à frente e para a direita, medido na ciclovia
  const contra = outros.some((q) => { const [f, l] = naVia(q); return f > 0 && f < 8 + (o.v + (q.v || 0)) * 3.6 && l < 0.35 && Math.abs(l) < 2.2 && Math.cos(q.ang - o.ang) < 0; }) || (() => { const [f, l] = naVia(j); return f > -1 && f < 14 && l < -0.35 && l > -2.2; })();
  for (const q of outros) { const [f, l] = naVia(q); if (rua || Math.cos(q.ang - o.ang) < 0.3 || l < 0 || l > 2 || f < -2.6 || f > 9) continue; if (q.v < o.vmax - 0.4 && !contra) passa = true; const d = ve(q, 0.75); if (d > 0 && d < 7) alvo = Math.min(alvo, q.v + (d - 3.2) * 0.8); }
  if (rua) for (const q of outros) { const dx = q.x - o.x, dz = q.z - o.z, f = dx * sx + dz * sz, l = Math.abs(dx * sz - dz * sx); if (f > 0 && f < cego && l < 1.6 + f * 0.35 && (Math.cos(q.ang - o.ang) > 0.7 || q.i < o.i)) alvo = Math.min(alvo, Math.max(0, (Math.cos(q.ang - o.ang) > 0.7 ? q.v : 0) + (f - 6) * 0.6)); } // na rua não ultrapassa; no cruzamento, um dos dois espera
  { const [f, l] = naVia(j); if (!j.alto && f > -2 && f < 5 + o.v * 1.6 && l > -1.2 && l < 2) { if (l < 0.15) { passa = true; abre = 1.42; } /* está no meio: passa pela beira da direita */ else if (!contra) { passa = true; abre = lim(l - 1.35, -1.45, -0.72); } } const d = ve(j, 0.85); if (!j.alto && d > -0.4 && d < 9) alvo = Math.min(alvo, Math.max(0, (d - 2.2) * 0.8)); }
  { const D = 3 + o.v * 1.1, [, , ax, az] = ponto(t, o.s + o.sen * 1), [, , ex, ez] = ponto(t, o.s + o.sen * (1 + D)), vira = Math.acos(lim(ax * ex + az * ez, -1, 1)); if (vira > 0.05) alvo = Math.min(alvo, Math.max(2.5, Math.sqrt(2.4 * D / vira))); } // curva fechada: chega mais devagar
  if (passa && alvo < 1.1 && (!contra || abre > 0)) alvo = 1.1 * (ve(j, 0.7) > 0 && ve(j, 0.7) < 1.3 && !j.alto ? 0 : 1); // devagar, o bastante para contornar
  o.lado += lim((passa ? abre : o.mao ?? MAO) - o.lado, -1.1 * dt, 1.1 * dt); alvo = Math.max(0, alvo); o.v += lim(alvo - o.v, -freia * dt, 1.9 * dt);
  o.s += o.v * o.sen * dt; const olha = 2.2 + o.v * 0.5, [ax, az] = ponto(t, o.s + o.sen * olha, o.lado * o.sen), quer = volta(Math.atan2(ax - o.x, az - o.z) - o.ang), gira = lim(quer * Math.min(1, dt * 6), -1.5 * dt, 1.5 * dt) * Math.min(1, o.v / 1.2);
  o.ang += gira; o.x += Math.sin(o.ang) * o.v * dt; o.z += Math.cos(o.ang) * o.v * dt; const [px, pz] = ponto(t, o.s, o.lado * o.sen), k = Math.min(1, dt * 0.8) * Math.min(1, o.v); o.x += (px - o.x) * k; o.z += (pz - o.z) * k; // não escorrega para fora da faixa
  o.tomba += (lim(-gira / dt * o.v * 0.09, -0.24, 0.24) - o.tomba) * Math.min(1, dt * 5); o.roda += o.v * dt / o.raio;
}


export async function criarEletricas({ loader, piso, nivel = 0 }) {
  const g = new THREE.Group(), cor = new THREE.Color(), cena = (await loader.loadAsync('/modelos/motos-parque/eletrica.glb')).scene, geo = (o) => cena.getObjectByName(o).geometry, mapa = cena.getObjectByName('perto').material.map, preta = tinge(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.5 })); g.name = 'motinhas andando';
  const inst = (geo, m, n, sombra = true) => { const I = new THREE.InstancedMesh(geo, m, n); I.count = 0; I.frustumCulled = false; I.castShadow = I.receiveShadow = sombra; I.setColorAt(0, cor.set(0xffffff)); I.instanceMatrix.setUsage(THREE.DynamicDrawUsage); g.add(I); return I; };
  const frota = (tipo, G, mat, dados) => ({ tipo, n: QUANTAS[tipo][nivel], longe: LONGE[tipo][nivel], ...dados, I: Object.fromEntries(['perto', 'longe', 'rodaF', 'rodaT'].map((k) => [k, inst(G[k], mat, QUANTAS[tipo][nivel])])) });
  const F = [
    frota('ciclovia', eletricaDaCiclovia(nivel), preta, { trilhas: [trilha({ p: CAMINHO_E(), fechado: false })], tam: 1, raio: RAIO_E, eixos: [FRENTE_E, TRAS_E], farol: FAROL_E, lanterna: LANTERNA_E, clipe: '_eletrica', v: [6.4, 1.2], cabeca: { m: [0, 1.623, -0.121], f: [0, 1.566, -0.131] } }),
    frota('rua', { perto: geo('perto'), longe: geo('longe'), rodaF: geo('rodaF'), rodaT: geo('rodaT') }, pintura(nivel > 1 ? await encolher(mapa, 512) : mapa, 9, nivel), { trilhas: RUAS_E().map((p, i) => ({ ...trilha({ p, fechado: !i }), sobra: SOBRA[i] })), tam: SCOOTER, raio: 0.137 * SCOOTER, eixos: [[0.1361, 0.3701], [0.138, -0.33]], farol: [1.09, 0.34], lanterna: [0.62, -0.79], clipe: '_pilota', v: [10, 1.2], cabeca: { m: [0, 1.655, -0.135], f: [0, 1.6, -0.145] } })];
  const total = F.reduce((a, f) => a + f.n, 0), elmo = juntar(capaceteEscalada({ det: [0.8, 0.5, 0.35][nivel] }), tinge(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.6 }))), casco = inst(so(elmo.geometry), elmo.material, total);
  // farol e lanterna: acendem de noite
  const luz = (c) => new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }), mF = luz(0xfff1d0), mT = luz(0xff2a1c), farol = inst(new THREE.SphereGeometry(0.07, 12, 8).scale(1, 1, 0.35), mF, total, false), lanterna = inst(new THREE.SphereGeometry(0.045, 10, 6).scale(1.5, 0.8, 0.4), mT, total, false), apoio = (() => { // sombra do contato do pneu: a do sol começa uns centímetros longe da roda e a moto parecia flutuar
    const geo = new THREE.PlaneGeometry(1, 1, 8, 8).rotateX(-Math.PI / 2), P = geo.attributes.position, a = new Float32Array(P.count * 4); for (let i = 0; i < P.count; i++) a[i * 4 + 3] = Math.max(0, 1 - Math.hypot(P.getX(i), P.getZ(i)) * 2) ** 0.75; geo.setAttribute('color', new THREE.BufferAttribute(a, 4)); return inst(geo, new THREE.MeshBasicMaterial({ color: 0x000000, vertexColors: true, transparent: true, opacity: 0.85, depthWrite: false, fog: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 }), total * 3, false); })(), todos = [...F.flatMap((f) => Object.values(f.I)), casco, farol, lanterna, apoio];
  const L = F.flatMap((f, k) => QUEM[f.tipo].slice(0, f.n).map(([id, tinta, elmo], i) => ({ i, f, rua: f.tipo === 'rua', id, tinta, elmo, cor: new THREE.Color(CAMISA[k * 6 + i]), clipe: id[0] + f.clipe, vel: 0.8 + i * 0.05, fase: (k * 6 + i) * 0.618 % 1, vmax: f.v[0] + (i * 0.37 % 1) * f.v[1], mao: f.tipo === 'rua' ? 1.1 : MAO, raio: f.raio, t: f.trilhas[0], m: new THREE.Matrix4(), vivo: false, s: 0, sen: 1, x: 0, z: 0, y: 0, ang: 0, v: 0, lado: MAO, tomba: 0, roda: 0, sobe: 0 })));
  let semente = 77, jx = 1e9, jz = 1e9, espera = 0; const R = () => (semente = (semente * 16807) % 2147483647) / 2147483647;
  /** nasce fora da vista (ou em qualquer canto, quando quem joga acaba de chegar), de preferência vindo para cá */
  function nasce(o, x, z, d0, d1) {
    const bons = [], outros = []; for (const t of o.f.trilhas) for (let s = 4 + R() * 6; s < t.L - 8; s += 6) for (const sen of o.rua ? [1] : [1, -1]) { const [px, pz, dx, dz] = ponto(t, s, o.mao * sen), d = Math.hypot(px - x, pz - z); if (d < d0 || d > d1 || L.some((q) => q !== o && q.vivo && Math.hypot(q.x - px, q.z - pz) < 14)) continue; ((x - px) * dx + (z - pz) * dz) * sen > 0 ? bons.push([t, s, sen, px, pz, dx, dz]) : outros.push([t, s, sen, px, pz, dx, dz]); }
    const C = bons.length ? bons : d0 < 50 ? outros : [], c = C[Math.floor(R() * C.length)]; o.vivo = !!c; if (!c) return; const [t, s, sen, px, pz, dx, dz] = c; Object.assign(o, { t, s, sen, x: px, z: pz, ang: Math.atan2(dx * sen, dz * sen), v: o.vmax * 0.8, lado: o.mao, tomba: 0, y: piso(px, pz) });
  }
  const E = new THREE.Euler(0, 0, 0, 'YXZ'), Q = new THREE.Quaternion(), P = new THREE.Vector3(), um = new THREE.Vector3(1, 1, 1), M = new THREE.Matrix4(), W = new THREE.Matrix4(), tela = new THREE.Frustum(), bola = new THREE.Sphere(new THREE.Vector3(), 1.4);
  const poe = (I, m, c) => { I.setMatrixAt(I.count, m); I.setColorAt(I.count++, cor.set(c)); };
  /** devolve quem pilota, para ser desenhado junto com a gente do parque */
  function atualizar(dt, J, cam, bicicletas = [], noite = 0) {
    const chegou = Math.hypot(J.p.x - jx, J.p.z - jz) > 60; jx = J.p.x; jz = J.p.z; espera -= dt; const tenta = chegou || espera <= 0; if (espera <= 0) espera = 0.7;
    const bikes = bicicletas.map((b) => ({ x: b.gente[0].x, z: b.gente[0].z, ang: b.gente[0].ang, v: b.v })), j = { x: jx, z: jz, ang: 0, alto: !!J.modo || J.p.y - piso(jx, jz) > 1.6 }, visto = []; for (const I of todos) I.count = 0; tela.setFromProjectionMatrix(W.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse));
    if (chegou) for (const o of L) o.vivo = false;
    for (const o of L) {
      const f = o.f; if (!o.vivo || Math.hypot(o.x - jx, o.z - jz) > f.longe + 34 || (!o.t.fechado && (o.s < 2 || o.s > o.t.L - 2))) { o.vivo = false; if (tenta) nasce(o, jx, jz, chegou ? 14 : f.longe + 3, f.longe + 30); if (!o.vivo) continue; }
      if (dt > 0) conduzir(o, o.t, Math.min(dt, 0.05), [...(o.rua ? [] : bikes), ...L.filter((q) => q !== o && q.vivo && q.rua === o.rua)], j);
      const s = Math.sin(o.ang) * 0.55, c = Math.cos(o.ang) * 0.55, S = o.t.sobra, onde = ((o.s % o.t.L) + o.t.L) % o.t.L, fr = piso(o.x + s, o.z + c) + (S ? sobra(S, onde + 0.55) : 0), at = piso(o.x - s, o.z - c) + (S ? sobra(S, onde - 0.55) : 0), quer = (fr + at) / 2; o.y = Math.abs(quer - o.y) > 0.5 ? quer : o.y + (quer - o.y) * Math.min(1, dt * 22 || 1); o.sobe += (Math.atan2(fr - at, 1.1) - o.sobe) * Math.min(1, dt * 12 || 1);
      o.m.compose(P.set(o.x, o.y, o.z), Q.setFromEuler(E.set(-o.sobe, o.ang, o.tomba)), um); const d = Math.hypot(o.x - cam.position.x, o.z - cam.position.z); bola.center.set(o.x, o.y + 0.9, o.z); if (d > f.longe || d < 1.3 || (d > 9 && !tela.intersectsSphere(bola))) continue;
      visto.push(o); M.copy(o.m).multiply(W.makeScale(f.tam, f.tam, f.tam)); if (d < PERTO_E[nivel]) { poe(f.I.perto, M, o.tinta); f.eixos.forEach(([y, z], k) => { const co = Math.cos(o.roda), se = Math.sin(o.roda); W.makeRotationX(o.roda); if (o.rua) W.setPosition(0, y - y * co + z * se, z - y * se - z * co); else W.setPosition(0, y, z); poe(k ? f.I.rodaT : f.I.rodaF, W.premultiply(M), 0xffffff); poe(apoio, W.makeScale(0.5, 1, 0.7).setPosition(0, 0.034, z * f.tam).premultiply(o.m), 0xffffff); }); poe(apoio, W.makeScale(0.75, 1, 1.7).setPosition(0, 0.031, 0).premultiply(o.m), 0xffffff); } else poe(f.I.longe, M, o.tinta);
      if (o.elmo !== null) poe(casco, W.makeRotationX(0.04).setPosition(...f.cabeca[o.id[0]]).premultiply(o.m), o.elmo); if (noite > 0.3) { poe(farol, W.makeTranslation(0, ...f.farol).premultiply(o.m), 0xffffff); poe(lanterna, W.makeTranslation(0, ...f.lanterna).premultiply(o.m), 0xffffff); }
    }
    mF.opacity = mT.opacity = lim((noite - 0.3) * 2, 0, 0.95); for (const I of todos) { I.visible = I.count > 0; if (I.count) { I.instanceMatrix.needsUpdate = true; I.instanceColor.needsUpdate = true; } } return visto;
  }
  return { g, lista: L, frotas: F, atualizar };
}
