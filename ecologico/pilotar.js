// Andar de elétrica (pedido do dono, 30/12/2026: "no parque todo"): a mesma motinha que já passa na ciclovia, parada em alguns pontos. Quem pega anda por onde se anda a pé, menos na pista de skate, no bicicross, na quadra e no deck.
// Vai mais rápido na ciclovia, menos nos caminhos, devagar na grama; perto de gente ela freia sozinha e nunca encosta em ninguém. NOSSO: os pontos, as cores e as velocidades; no parque real não achamos ponto de elétrica.
import * as THREE from 'three';
import { alcancar, apontar } from '../taquaral/nado.js';
import { centroDoCapacete } from '../taquaral/personagem.js';
import { contexto, saida } from '../taquaral/sons.js';
import { animar, esquece, som } from './corpo.js';
import { CAMINHO_E } from './eletricas.js';

// [nome, x, z, para onde a frente aponta (x, z)]
export const PONTOS_E = [['Pista de skate', 48.6, 49.6, 0, 1], ['Esquina da quadra', -52, 57.6, -0.7, 0.7], ['Ponte', -51.6, -38, -1, 0.1], ['Bosque dos ipês', 150, 75.4, 0.2, 1], ['Beira do lago', 344, 124.6, 0.2, 1], ['Volta da Figueira', 499, 144, 0, 1], ['Campo', 212, -98.8, -0.35, -1], ['Estacionamento do lago', 462, -175.4, -0.2, -1]];
const TINTAS = [0x1c1d20, 0xe9e9e6, 0xc23630, 0x33506e, 0x2a9d62, 0xf0b428], ENTRE = 1.05;
export const TETO = { ciclovia: 8.3, caminho: 6.8, grama: 4.4 }, RAIO_PEGA = 2.2; // m/s: 30, 24 e 16 km/h
export const vagasE = () => PONTOS_E.flatMap(([nome, x, z, fx, fz], i) => { const l = Math.hypot(fx, fz); return [-0.5, 0.5].map((k, j) => ({ nome, x: x - fz / l * k * ENTRE, z: z + fx / l * k * ENTRE, ang: Math.atan2(fx, -fz), tinta: TINTAS[(i * 2 + j) % TINTAS.length] })); });
const lim = (v, a, b) => Math.max(a, Math.min(b, v)), volta = (a) => Math.atan2(Math.sin(a), Math.cos(a));
const CICLO = CAMINHO_E();
/** distância até o meio da ciclovia, e de que lado: [d, nx, nz] (n = para fora, do meio para o ponto) */
export function naCiclovia(x, z) { let m = [1e9, 0, 1]; for (let i = 1; i < CICLO.length; i++) { const [a, b] = CICLO[i - 1], u = CICLO[i][0] - a, v = CICLO[i][1] - b, l = u * u + v * v || 1, t = lim(((x - a) * u + (z - b) * v) / l, 0, 1), dx = x - a - u * t, dz = z - b - v * t, d = Math.hypot(dx, dz); if (d < m[0]) m = d > 0.01 ? [d, dx / d, dz / d] : [d, -v / Math.sqrt(l), u / Math.sqrt(l)]; } return m; }

/** um passo da direção, sem tela. ang: frente = (sen, -cos), como a de quem joga. acel e lado de -1 a 1; teto = velocidade permitida ali; livre = metros livres à frente */
export function dirigir(S, dt, { acel = 0, lado = 0, teto = TETO.ciclovia, livre = 99 }) {
  const para = livre < 90 ? Math.max(0, (livre - 1.1) * 1.5) : 99, quer = Math.min(para, acel > 0.08 ? Math.max(1.2, acel * teto) : acel < -0.1 ? (S.v > 0.25 ? 0 : -1.3) : Math.max(0, S.v - 1.6 * dt));
  const freia = acel < -0.1 || S.v > para, a = quer > S.v ? 2.6 : freia ? 7.5 : 2.4; S.v += lim(quer - S.v, -a * dt, a * dt);
  S.guidao += (lado - S.guidao) * Math.min(1, dt * 7); const v = Math.abs(S.v), w = S.guidao * Math.min(1.7, 4.8 / Math.max(1, v)) * Math.min(1, v / 0.9) * (S.v < 0 ? -1 : 1); S.ang += w * dt; S.tomba += (Math.atan(S.v * w / 9.8) - S.tomba) * Math.min(1, dt * 6);
  return [Math.sin(S.ang) * S.v * dt, -Math.cos(S.ang) * S.v * dt];
}
/** metros até a pessoa mais perto na frente (99 = ninguém) */
export const genteNaFrente = (S, gente) => { const s = Math.sin(S.ang), c = -Math.cos(S.ang); let m = 99; for (const p of gente) { const x = p.x - S.x, z = p.z - S.z, f = x * s + z * c; if (f > 0 && f < 9 && f < m && Math.abs(x * c - z * s) < 0.75) m = f; } return m; };

// ─── corpo sentado: quadril no banco, pés no piso, punhos nas manoplas. M = onde está a moto (frente = +z) ───
const H = new THREE.Vector3(), A = new THREE.Vector3(), B = new THREE.Vector3(), Qb = new THREE.Quaternion(), UM = new THREE.Vector3(1, 1, 1);
export function sentarNaEletrica(o, M, dt, guidao = 0) {
  o.toca('Parado', 1, 0.1); M.decompose(o.f.position, o.f.quaternion, H); if (dt !== null) animar(o, dt); o.f.updateMatrixWorld(true); H.setFromMatrixPosition(o.ossos.Hips.matrixWorld); A.set(0, 0.86, -0.27).applyMatrix4(M); o.f.position.add(A.sub(H)); o.f.updateMatrixWorld(true); apontar(o, 'Hips', 'Spine', 0, 1, 0.02); apontar(o, 'Spine', 'neck', 0, 1, 0.12);
  for (const [n, l] of [['Left', 1], ['Right', -1]]) { A.set(l * 0.075, 0.43, 0.06).applyMatrix4(M); B.set(l * 0.3, 0.3, 1).transformDirection(M); alcancar(o, n + 'UpLeg', n + 'Leg', n + 'Foot', A, B); apontar(o, n + 'Foot', n + 'ToeBase', l * 0.08, -0.3, 1); A.set(l * 0.31, 1.065, 0.085 + l * guidao * 0.05).applyMatrix4(M); B.set(l, -0.7, -0.35).transformDirection(M); alcancar(o, n + 'Arm', n + 'ForeArm', n + 'Hand', A, B); }
}
const E = new THREE.Euler(0, 0, 0, 'YXZ'), P = new THREE.Vector3();
/** a matriz da moto a partir do lugar, do rumo, da subida e do tombo */
export const matrizE = (M, x, y, z, ang, sobe, tomba) => M.compose(P.set(x, y, z), Qb.setFromEuler(E.set(-sobe, Math.PI - ang, tomba)), UM);

/** zumbido do motor elétrico: baixo e macio, sobe com a velocidade */
function zumbido() { let n = null; return { toca(v) { if (!saida()) return; const c = contexto(); if (!n) { const g = c.createGain(), f = c.createBiquadFilter(), a = c.createOscillator(), b = c.createOscillator(); g.gain.value = 0; f.type = 'lowpass'; f.frequency.value = 700; a.type = 'triangle'; b.type = 'sine'; a.connect(f); b.connect(f); f.connect(g).connect(saida()); a.start(); b.start(); n = { g, a, b }; } const t = c.currentTime, k = Math.abs(v); n.g.gain.setTargetAtTime(k < 0.2 ? 0 : 0.006 + k * 0.0016, t, 0.12); n.a.frequency.setTargetAtTime(85 + k * 19, t, 0.1); n.b.frequency.setTargetAtTime(170 + k * 38.4, t, 0.1); }, cala() { if (!n) return; const { g, a, b } = n, t = contexto().currentTime; g.gain.setTargetAtTime(0, t, 0.08); a.stop(t + 0.5); b.stop(t + 0.5); n = null; } }; }

const CSS = `#eB { display: none; } body.naEletrica #eB { display: contents; } body.naEletrica #bPula, body.naEletrica #bCorre, body.naEletrica #jtA, body.naEletrica #bAcao { display: none !important; } #eB span { display: block; min-width: 74px; text-align: center; color: #fff; font: 700 12px/1.1 system-ui, sans-serif; text-shadow: 0 1px 5px rgba(0,0,0,.8); } #eB span b { display: block; font-size: 30px; font-weight: 800; font-variant-numeric: tabular-nums; } #botoes #bDesce { background: rgba(24,140,66,.86); }`;

export function criarPilotagem({ J, eu, eletricas, piso, bloqueado, proibido, empurra, naGrama, gente, tocos = [], aviso = () => {}, uTempo }) {
  const st = document.createElement('style'), el = document.createElement('div'); st.textContent = CSS; document.head.append(st); el.id = 'eB'; el.innerHTML = '<span aria-hidden="true"><b>0</b>km/h</span><button id="bBuzina">Buzina</button><button id="bDesce">Descer</button>'; document.querySelector('#botoes').prepend(el); const km = el.querySelector('b');
  const motor = zumbido(), motos = vagasE().map((v) => { const y = piso(v.x, v.z), t = [v.x, v.z, 0.32], m = { ...v, casa: v, y, sobe: 0, tomba: -0.07, roda: 0, m: new THREE.Matrix4(), farol: false, toco: t }; matrizE(m.m, m.x, y, m.z, m.ang, 0, m.tomba); tocos.push(t); return m; });
  eletricas.extras.push(...motos); let S = null, eu_ = null, topo = null, conta = 0, teto = TETO.caminho, livre = 99, avisou = -9, antes = null;
  const poe = (m, x, z, ang) => { m.x = x; m.z = z; m.ang = ang; m.y = piso(x, z); m.sobe = 0; m.tomba = -0.07; m.farol = false; m.elmo = null; m.toco[0] = x; m.toco[1] = z; matrizE(m.m, x, m.y, z, ang, 0, m.tomba); };
  const api = { motos, get S() { return S; }, get minha() { return eu_; },
    perto: (x, z) => { let r = null, d = RAIO_PEGA; for (const m of motos) { const q = Math.hypot(m.x - x, m.z - z); if (q < d) { d = q; r = m; } } return r; },
    maisPerto: (x, z) => motos.reduce((a, m) => { const d = Math.hypot(m.x - x, m.z - z); return d < a[2] ? [m.x, m.z, d] : a; }, [0, 0, 1e9]),
    sobe(m) { eu_ = m; for (const o of motos) if (o !== m && o.casa && (o.x !== o.casa.x || o.z !== o.casa.z)) poe(o, o.casa.x, o.casa.z, o.casa.ang); /* a que ficou para trás volta para o ponto dela */ m.toco[0] = 1e6; m.farol = true; S = { x: m.x, z: m.z, y: m.y, ang: m.ang, v: 0, guidao: 0, tomba: 0, sobe: 0, roda: m.roda, dist: 0 }; antes = { dist: J.dist }; J.dist = Math.max(J.dist, 5.8); J.modo = 'eletrica'; J.ang = S.ang; J.v = 0; document.body.classList.add('naEletrica'); conta = 0; api.anda(0, 0, 0);
      if (eu.capacete !== false && !topo && eu.ossos.Head) { const e = eu.ossos.Head; e.updateWorldMatrix(true, false); topo = centroDoCapacete(eu.padrao).multiplyScalar(eu.alt / (e.getWorldScale(A).x || 1)); } if (topo) for (const q of eu.cabeca || []) q.visible = false; som(520, 0.07, 0.09, 'sine'); setTimeout(() => som(780, 0.07, 0.12, 'sine'), 90); },
    desce() { if (!S) return; motor.cala(); esquece(eu); for (const q of eu.cabeca || []) q.visible = true; eu.f.rotation.set(0, 0, 0); let { x, z } = S; const [d, nx, nz] = naCiclovia(x, z); if (d < 2.6) for (const k of [1, -1]) { const a = x + nx * k * (k > 0 ? 2.7 - d : 2.7 + d), b = z + nz * k * (k > 0 ? 2.7 - d : 2.7 + d); if (!bloqueado(x, z, a, b) && !proibido(a, b)) { x = a; z = b; break; } } // não fica largada no meio da ciclovia
      poe(eu_, x, z, S.ang); const c = Math.cos(S.ang), s = Math.sin(S.ang); let onde = null; for (const [a, b] of [[-c, -s], [c, s], [-s, c], [s, -c]]) { const u = x + a * 0.85, v = z + b * 0.85; if (!bloqueado(x, z, u, v) && Math.abs(piso(u, v) - eu_.y) < 0.5) { onde = [u, v]; break; } } const [u, v] = onde || [x, z]; J.p.set(u, piso(u, v), v); J.ang = S.ang; J.v = 0; J.modo = null; J.dist = antes.dist; S = eu_ = null; document.body.classList.remove('naEletrica'); },
    buzina() { if (S) { som(660, 0.16, 0.13, 'square', 1); setTimeout(() => som(660, 0.16, 0.2, 'square', 1), 170); } },
    anda(dt, fx, fy) {
      if (!S) return; if (conta++ % 4 === 0) { const [d] = naCiclovia(S.x, S.z); teto = d < 1.75 ? TETO.ciclovia : naGrama(S.x, S.z) ? TETO.grama : TETO.caminho; livre = genteNaFrente(S, gente()); }
      const x0 = S.x, z0 = S.z, acel = Math.abs(fy) > 0.12 ? fy : Math.abs(fx) > 0.3 ? 0.35 : 0, [mx, mz] = dirigir(S, dt, { acel, lado: Math.abs(fx) > 0.1 ? fx : 0, teto, livre }); P.set(x0 + mx, 0, z0 + mz); empurra(P); const x = P.x, z = P.z, sn = Math.sign(S.v) || 1, bico = [x + Math.sin(S.ang) * 0.6 * sn, z - Math.cos(S.ang) * 0.6 * sn];
      const pode = (a, b) => !bloqueado(x0, z0, a, b) && !proibido(a, b) && Math.abs(piso(a, b) - S.y) < 0.36; // meio-fio passa; degrau, água e palco não
      if (dt > 0) { if (pode(x, z) && pode(...bico)) { S.x = x; S.z = z; } else { if (S.v > 0.6 && uTempo.value - avisou > 4 && proibido(...bico)) { avisou = uTempo.value; aviso('Aqui é só a pé'); } S.v *= Math.max(0, 1 - dt * 14); if (!pode(...bico) && pode(x, z) && S.v < 0) S.v = 0; } }
      S.dist += Math.hypot(S.x - x0, S.z - z0); S.roda += S.v * dt / 0.215; const s = Math.sin(S.ang) * 0.53, c = -Math.cos(S.ang) * 0.53, fr = piso(S.x + s, S.z + c), at = piso(S.x - s, S.z - c), quer = (fr + at) / 2; S.y += (quer - S.y) * (dt > 0 ? Math.min(1, dt * 18) : 1); S.sobe += (lim(Math.atan2(fr - at, 1.06), -0.5, 0.5) - S.sobe) * (dt > 0 ? Math.min(1, dt * 11) : 1);
      const m = eu_; Object.assign(m, { x: S.x, y: S.y, z: S.z, ang: S.ang, sobe: S.sobe, tomba: S.tomba, roda: S.roda }); matrizE(m.m, S.x, S.y, S.z, S.ang, S.sobe, S.tomba); sentarNaEletrica(eu, m.m, dt, S.guidao);
      if (topo) { eu.f.updateMatrixWorld(true); const e = eu.ossos.Head; e.getWorldQuaternion(Qb); if (eu.cabeca0) Qb.multiply(Q2.copy(eu.cabeca0).invert()); (m.elmo ||= new THREE.Matrix4()).compose(P.copy(topo).applyMatrix4(e.matrixWorld), Qb, UM); }
      J.p.set(S.x, S.y, S.z); J.ang = S.ang; J.v = Math.abs(S.v); if (J.olhando !== true) { const d = volta(S.ang - J.giro); J.giro += d * Math.min(1, dt * (S.v > 0.5 ? 2.6 : 0.8)); } motor.toca(S.v); const k = String(Math.round(Math.abs(S.v) * 3.6)); if (km.textContent !== k) km.textContent = k;
    } };
  const clica = (id, f) => { const b = el.querySelector(id); b.addEventListener('pointerdown', (e) => { e.preventDefault(); f(); }); b.addEventListener('keydown', (e) => { if (e.code === 'Enter') f(); }); }; clica('#bBuzina', api.buzina); clica('#bDesce', api.desce);
  addEventListener('keydown', (e) => { if (!S || e.repeat) return; if (e.code === 'Space') api.buzina(); else if (e.code === 'Escape') api.desce(); });
  return api;
}
const Q2 = new THREE.Quaternion();
