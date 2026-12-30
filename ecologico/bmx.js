// Andar de bicicross na pista de Indaiatuba: portão, rampa, saltos, curvas inclinadas e costelas, contra o relógio. O recorde fica no aparelho da pessoa.
// A conta anda sobre a linha do meio da pista: u = metros percorridos, w = metros para a direita do meio, y = altura no mundo.
import * as THREE from 'three';
import { V, pinta, caixa, barra, juntar } from '../taquaral/pecas.js';
import { alcancar, apontar } from '../taquaral/nado.js';
import { centroDoCapacete } from '../taquaral/personagem.js';
import { planoBmx } from './alturas.js';
import { ARCO } from './bicicross.js';
import { GATE, TRECHOS, alturaPista } from './bicicross-tracado.js';
import { AREA, paraMundo, paraPista } from './leste-lugares.js';
import { animar, esquece, som } from './corpo.js';
import { criarSomBmx } from './sonsDoParque.js';
import { guarda, guardado } from './painel.js';

export const GUARDA = 'eco-bmx', PASSO_U = 0.5, FOLGA = 0.75, EIXO_T = -0.4, EIXO_F = 0.55, G = 9.8; const li = (a, b, x) => Math.max(a, Math.min(b, x));
export const perto = (x, z) => { if (x < 255 || x > 402) return false; const [s, t] = paraPista(x, z); return s > AREA.s0 + 4 && s < 79 && t > -26.5 && t < 31 && !(s > 66 && t > 6); };
// ── linha do meio: largada → curva azul → reta vermelha → curva → costelas → curva do oeste → reta final
let linha = null;
export function percurso() {
  if (linha) return linha; const { largada, curva1, reta2, reta2b, curva2, ritmo1, curva3, final } = TRECHOS, B = [];
  for (const F of [largada.f.filter((q) => q[0] < 62), curva1.f, reta2.f.filter((q) => q[0] < 1), reta2b.f.filter((q) => q[0] > 6 && q[0] < 27), curva2.f.slice(6), ritmo1.f, curva3.f.slice(4), final.f.filter((q) => q[0] < 70)]) for (const [a, b, c, d] of F) { const p = [(a + c) / 2, (b + d) / 2, Math.hypot(c - a, d - b) / 2], q = B.at(-1); if (!q || Math.hypot(p[0] - q[0], p[1] - q[1]) > 0.2) B.push(p); }
  const passa = (L) => { const N = [L[0]]; let falta = PASSO_U; for (let i = 1; i < L.length; i++) { let [a, b] = [L[i - 1], L[i]], d = Math.hypot(b[0] - a[0], b[1] - a[1]); while (d >= falta && d > 0) { const k = falta / d; a = [0, 1, 2].map((j) => a[j] + (b[j] - a[j]) * k); N.push(a); d = Math.hypot(b[0] - a[0], b[1] - a[1]); falta = PASSO_U; } falta -= d; } return N; };
  let P = passa(B); for (let v = 0; v < 5; v++) P = P.map((p, i) => { const s = [0, 0, 0]; let n = 0; for (let k = -4; k <= 4; k++) { const q = P[li(0, P.length - 1, i + k)]; for (let j = 0; j < 3; j++) s[j] += q[j]; n++; } return i < 4 || i > P.length - 5 ? p : s.map((x) => x / n); }); P = passa(P);
  const n = P.length, D = P.map((_, i) => { const a = P[Math.max(0, i - 1)], b = P[Math.min(n - 1, i + 1)], d = Math.hypot(b[0] - a[0], b[1] - a[1]); return [(b[0] - a[0]) / d, (b[1] - a[1]) / d]; }), K = P.map((_, i) => { const a = D[Math.max(0, i - 2)], b = D[Math.min(n - 1, i + 2)]; return Math.asin(li(-1, 1, a[0] * b[1] - a[1] * b[0])) / (4 * PASSO_U); }); // K > 0: curva para a direita
  const total = (n - 1) * PASSO_U; let chegada = total, largou = 0; for (let i = n - 1; i > n / 2; i--) if (P[i][1] < -15 && P[i][0] >= ARCO.s) chegada = i * PASSO_U; for (let i = 0; i < 40; i++) if (P[i][0] >= GATE + 0.95) largou = i * PASSO_U;
  const no = (u) => { const i = li(0, n - 2, u / PASSO_U | 0), k = li(0, 1, u / PASSO_U - i), a = P[i], b = P[i + 1], d = D[i], e = D[i + 1], ds = d[0] + (e[0] - d[0]) * k, dt = d[1] + (e[1] - d[1]) * k, m = Math.hypot(ds, dt); return { s: a[0] + (b[0] - a[0]) * k, t: a[1] + (b[1] - a[1]) * k, ds: ds / m, dt: dt / m, meia: Math.max(1.2, a[2] + (b[2] - a[2]) * k - FOLGA), K: K[i] + (K[i + 1] - K[i]) * k }; };
  const st = (u, w) => { const q = no(u); return [q.s - q.dt * w, q.t + q.ds * w]; }, alt = (u, w) => { const [s, t] = st(u, w); return planoBmx(...paraMundo(s, t)) + alturaPista(s, t); };
  return (linha = { total, chegada, largou, no, st, alt, P });
}
// ── a corrida, sem tela
export function criarCorrida() {
  const L = percurso(), S = { u: L.largou, w: 0, v: 0, y: 0, vy: 0, ar: 0, noAr: false, carga: 0, segura: false, fase: 'portao', t: 0, tempo: 0, abre: 2.6 + Math.random() * 1.2, pedal: 0, pedalando: false, evento: null, voo: 0, L };
  S.y = L.alt(S.u, 0); const incl = (u, w) => (L.alt(u + 0.45, w) - L.alt(u - 0.45, w)) / 0.9;
  S.labio = () => { if (S.noAr) return false; const m = incl(S.u, S.w); return m > 0.07 && incl(S.u + 1.3 + S.v * 0.05, S.w) < m * 0.75; }; // fim da rampa: a hora boa de saltar
  S.solta = () => { if (S.fase !== 'corre' && S.fase !== 'fim') return; const c = li(0, 1, S.carga / 0.4); if (!S.noAr) { const m = incl(S.u, S.w); S.vy = S.v * Math.sin(Math.atan(m)) + 0.6 + c * 0.9 + (S.labio() ? 0.4 : 0); S.vh = S.v * Math.cos(Math.atan(m)); S.noAr = true; S.ar = 0; S.y += 0.02; S.evento = 'salto'; } S.carga = 0; };
  function passo(dt, { pedala, lado }) {
    if (S.fase === 'portao') { S.t += dt; if (S.t < S.abre) { if (pedala && !S.pedalando) S.apertou = S.t; S.pedalando = pedala; return; } S.fase = 'corre'; S.t = 0; S.evento = 'abriu'; if (pedala && S.apertou > S.abre - 0.22) { S.v = 1.6; S.evento = 'boa'; } }
    S.t += dt; if (S.fase === 'corre') S.tempo += dt; if (S.fase === 'corre' && S.t < 0.45 && pedala && !S.pedalando && !S.v) { S.v = 1.2; S.evento = 'boa'; } S.pedalando = pedala; if (S.segura) S.carga += dt; if (S.fase === 'fim') pedala = false;
    const q = L.no(S.u), estica = li(0.72, 1.5, 1 / (1 - q.K * S.w)), lim = q.meia; // por dentro da curva o caminho é mais curto
    if (!S.noAr) { const m = incl(S.u, S.w), a = Math.atan(m); let ac = -G * Math.sin(a) * 0.9 - 0.12 - 0.0105 * S.v * S.v; if (pedala) ac += Math.min(3.6, 9.5 / Math.max(1, S.v)); if (S.segura) ac += a < -0.06 ? 2.4 : a > 0.06 ? -1.6 : -0.3; if (S.fase === 'fim') ac -= 2.6; S.v = Math.max(pedala ? 1.4 : S.fase === 'fim' && S.t > 1 ? 0 : 0.5, S.v + ac * dt); if (S.fase === 'fim' && S.u > L.total - 4) S.v = 0;
      S.w += (lado * (1.4 + S.v * 0.3) * Math.min(1, S.v / 2) - q.K * S.v * S.v * 0.13) * dt; if (Math.abs(S.w) > lim) { S.w = li(-lim, lim, S.w); S.v = Math.max(0, S.v - 1.6 * dt); }
      const vh = S.v * Math.cos(a), vy = S.v * Math.sin(a); S.u = Math.min(L.total - 1, S.u + vh * estica * dt); const h = L.alt(S.u, S.w), y = S.y + vy * dt - G * dt * dt / 2; if (y > h + 0.004 && S.v > 3) { S.livre = (S.livre || 0) + dt; } else S.livre = 0; if (S.livre > 0.03) { S.noAr = true; S.ar = 0; S.vy = vy; S.vh = vh; S.y = y; S.livre = 0; } else S.y = h; S.inc = a; S.pedal += pedala ? dt * (4 + S.v * 1.1) : 0; }
    else { S.ar += dt; S.vy -= G * dt; S.y += S.vy * dt; S.u = Math.min(L.total - 1, S.u + S.vh * estica * dt); S.w = li(-lim, lim, S.w + lado * 1.6 * dt); const h = L.alt(S.u, S.w); S.inc += (Math.atan2(S.vy, S.vh) * 0.8 - S.inc) * Math.min(1, dt * 5);
      if (S.y <= h) { const m = incl(S.u, S.w), a = Math.atan(m), bate = S.vh * m - S.vy; S.v = Math.max(0.5, S.vh * Math.cos(a) + S.vy * Math.sin(a)); S.noAr = false; S.y = h; S.voo = S.ar; if (S.ar > 0.32) { if (a < -0.07 && bate < 4.2) { S.v += 0.9; S.evento = 'perfeito'; } else if (bate > 6) { S.v *= 0.86; S.evento = 'pesado'; } else S.evento = 'pousou'; } if (S.segura) S.carga = 0; } }
    if (S.fase === 'corre' && S.u >= L.chegada) { S.fase = 'fim'; S.t = 0; S.evento = 'chegou'; }
  }
  S.anda = (dt, o) => { const n = Math.max(1, Math.ceil(dt * 120)), E = []; for (let i = 0; i < n; i++) { passo(dt / n, o); if (S.evento) { E.push(S.evento); S.evento = null; } } return E; };
  return S;
}
export const relogio = (t) => (t >= 60 ? Math.floor(t / 60) + ':' + (t % 60).toFixed(2).padStart(5, '0') : t.toFixed(2)).replace('.', ',') + ' s';

// ── bicicleta de bicicross aro 20: banco baixo, guidão alto e placa; eixo do pedal em z = 0, frente para +z
const RODA = 0.255, PV = 0.17, PEDAL = V(0, 0.29, 0);
function bicicleta() {
  const Q = 0xe8622a, P = 0x1b1e23, A = 0xc3c9ce, az = 0x1f9e9a, s = V(0, 0.55, -0.2), d = V(0, 0.68, 0.36), q = V(0, 0.57, 0.4), t = V(0, RODA, EIXO_T), f = V(0, RODA, EIXO_F), L = [barra(PEDAL, s, 0.018, Q), barra(s, d, 0.02, Q), barra(PEDAL, q, 0.024, Q), barra(d, q, 0.026, P), barra(s, V(0, 0.63, -0.225), 0.014, A), pinta(new THREE.CapsuleGeometry(0.05, 0.15, 3, 8).scale(1.1, 1, 0.55).rotateX(Math.PI / 2 - 0.14).translate(0, 0.655, -0.24), P), barra(d, V(0, 0.75, 0.35), 0.018, P), barra(V(0, 0.75, 0.35), V(0, 0.76, 0.4), 0.024, P)];
  for (const l of [-1, 1]) L.push(barra(V(l * 0.055, t.y, t.z), V(l * 0.02, 0.54, -0.19), 0.009, Q), barra(V(l * 0.055, t.y, t.z), V(l * 0.02, 0.29, -0.02), 0.01, Q), barra(V(l * 0.06, f.y, f.z), V(l * 0.045, 0.53, 0.415), 0.014, P), barra(V(l * 0.03, 0.765, 0.4), V(l * 0.17, 0.95, 0.37), 0.012, P), barra(V(l * 0.17, 0.95, 0.37), V(l * 0.35, 0.965, 0.32), 0.012, P), barra(V(l * 0.24, 0.956, 0.35), V(l * 0.365, 0.966, 0.315), 0.018, az)); L.push(barra(V(-0.13, 0.89, 0.38), V(0.13, 0.89, 0.38), 0.009, P), caixa(0.2, 0.2, 0.012, [0, 0.86, 0.43], 0xf4f5f5), caixa(0.2, 0.045, 0.014, [0, 0.945, 0.43], az));
  const roda = [pinta(new THREE.TorusGeometry(RODA - 0.026, 0.026, 8, 26).rotateY(Math.PI / 2), P), pinta(new THREE.TorusGeometry(RODA - 0.056, 0.011, 5, 26).rotateY(Math.PI / 2), az), barra(V(-0.05, 0, 0), V(0.05, 0, 0), 0.022, A)]; for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2; roda.push(barra(V(i % 2 ? 0.03 : -0.03, 0, 0), V(0, Math.sin(a) * (RODA - 0.056), Math.cos(a) * (RODA - 0.056)), 0.0028, A, 0.0028, 3)); }
  const pe = [barra(V(-0.06, 0, 0), V(0.06, 0, 0), 0.02, A), barra(V(-0.052, 0, 0), V(-0.046, 0, 0), 0.08, P, 0.08, 16)]; for (const l of [1, -1]) pe.push(barra(V(l * 0.065, 0, 0), V(l * 0.075, 0, l * PV), 0.012, P), caixa(0.1, 0.02, 0.09, [l * 0.135, 0, l * PV], az)); return { L, roda, pe };
}
// capacete fechado, com queixeira e pala; medidas em metros, centro no meio da cabeça
function capacete() { const C = 0xe8622a, P = 0x1b1e23, W = 0xf4f5f5; return [pinta(new THREE.SphereGeometry(0.148, 22, 14, 0, Math.PI * 2, 0, Math.PI * 0.56).scale(0.92, 1, 1.08), C), pinta(new THREE.TorusGeometry(0.125, 0.034, 8, 22, Math.PI).rotateX(Math.PI / 2).scale(0.92, 1.5, 1.26).translate(0, -0.12, 0.02), C), pinta(new THREE.CylinderGeometry(0.142, 0.12, 0.13, 18, 1, true, Math.PI * 0.55, Math.PI * 0.9).translate(0, -0.075, 0), C), caixa(0.2, 0.012, 0.13, [0, 0.085, 0.19], W), pinta(new THREE.TorusGeometry(0.139, 0.012, 6, 24).rotateX(Math.PI / 2).scale(0.92, 1, 1.08).translate(0, 0.012, 0), P), caixa(0.05, 0.02, 0.2, [0, 0.143, 0], W)]; }

export function criarBmx({ painel, portao, luzes = [] }) {
  const g = new THREE.Group(), mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.45, metalness: 0.2, side: THREE.DoubleSide }), junta = (L) => { const m = juntar(L, mat); m.castShadow = true; return m; }, B = bicicleta(), bici = new THREE.Group(), T = junta(B.roda), F = T.clone(), pe = junta(B.pe), elmo = junta(capacete()); g.name = 'bicicleta de bicicross'; g.visible = false; g.add(bici, elmo); bici.add(junta(B.L), T, F, pe); T.position.set(0, RODA, EIXO_T); F.position.set(0, RODA, EIXO_F); pe.position.copy(PEDAL);
  const lampadas = luzes.map(([x, y, z, c]) => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.17, 14, 10), new THREE.MeshBasicMaterial({ color: c, fog: false })); m.position.set(x, y, z); m.visible = false; m.material.userData.luz = true; g.add(m); return m; });
  const dados = guardado(GUARDA), ez = V(), ey = V(), ex = V(), M = new THREE.Matrix4(), H = V(), a = V(), b = V(), q = new THREE.Quaternion(), cen = V(); let S = null, topo = null, roda = 0, ang = 0, tomba = 0, senta = 0.9, apitos = 0, ginga = 0, atras = -0.1, tr = 0.5; const bici_ = criarSomBmx();
  const mundo = (u, w, o) => { const [s, t] = S.L.st(u, w), [x, z] = paraMundo(s, t); return o.set(x, 0, z); }, rumo = () => { const n = S.L.no(S.u); const [x0, z0] = paraMundo(0, 0), [x, z] = paraMundo(n.ds, n.dt); return [x - x0, z - z0]; };
  const texto = () => painel.placar(relogio(S.tempo), `${Math.round(S.v * 3.6)} km/h\n${dados.melhor ? 'Recorde: ' + relogio(dados.melhor) : 'Sem recorde ainda'}`);
  const api = { g, dados, bici, elmo, ouviu: null, get S() { return S; }, percurso,
    comeca(eu) { S = criarCorrida(); bici_.liga(); g.visible = true; roda = tomba = 0; senta = 0.9; apitos = 0; if (portao) portao.rotation.z = 0; for (const m of lampadas) m.visible = false; if (eu.capacete !== false && !topo) { const e = eu.ossos.Head; e.updateWorldMatrix(true, false); topo = centroDoCapacete(eu.padrao).multiplyScalar(eu.alt / (e.getWorldScale(a).x || 1)); } elmo.visible = !!topo; for (const m of eu.cabeca || []) m.visible = !topo; for (const m of eu.rosto || []) m.visible = !topo; const [dx, dz] = rumo(); ang = Math.atan2(dx, -dz); mundo(S.u, 0, cen); texto(); return { x: cen.x, y: S.y, z: cen.z, ang }; },
    sai(eu) { bici_.cala(); g.visible = false; esquece(eu); if (portao) portao.rotation.z = 0; for (const m of [...(eu.cabeca || []), ...(eu.rosto || [])]) m.visible = true; eu.f.rotation.set(0, 0, 0); },
    segura(v) { if (!S) return; if (v) { S.segura = true; S.carga = 0; } else if (S.segura) { S.segura = false; S.solta(); } },
    anda(dt, fx, fy, eu, J) {
      const pedala = fy > 0.25, E = S.anda(dt, { pedala, lado: Math.abs(fx) > 0.15 ? fx : 0 }); if (S.fase === 'portao') { const f = S.abre - S.t, n = f > 1.35 ? 0 : Math.min(3, 1 + Math.floor((1.35 - f) / 0.45)); if (n > apitos) { apitos = n; som(620, 0.22, 0.14, 'square'); } lampadas.forEach((m, i) => (m.visible = i < n && i < 3)); }
      bici_.toca(S); for (const e of E) { api.ouviu?.(e, S); bici_.evento(e === 'boa' ? 'abriu' : e); if (e === 'abriu' || e === 'boa') { if (!lampadas[3]?.visible) { som(930, 0.26, 0.5, 'square'); } lampadas.forEach((m, i) => (m.visible = i === 3)); painel.avisa(e === 'boa' ? 'Largada perfeita!' : 'Vai!', 1, 'bom'); } if (e === 'perfeito') { painel.avisa('Pouso perfeito!', 0.9, 'bom'); som(560, 0.12, 0.16, 'triangle', 1.4); } if (e === 'pesado') { painel.avisa('Pousou pesado', 0.9, 'ruim'); }
        if (e === 'chegou') { const novo = !dados.melhor || S.tempo < dados.melhor; if (novo) { dados.melhor = Math.round(S.tempo * 100) / 100; guarda(GUARDA, dados); } painel.avisa(relogio(S.tempo) + (novo ? ' · Novo recorde! 🏆' : ''), 5, 'bom'); [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => som(f, 0.15, 0.3, 'triangle'), i * 120)); } }
      if (portao && S.fase !== 'portao') portao.rotation.z = Math.min(1.45, portao.rotation.z + dt * 6);
      // bicicleta: frente pela inclinação do chão (ou do voo), tombada para dentro da curva
      const [dx, dz] = rumo(), n = S.L.no(S.u), k = Math.min(1, dt * 8), lado = Math.abs(fx) > 0.15 ? fx : 0; mundo(S.u, S.w, cen); cen.y = S.y; const c = Math.cos(S.inc || 0); ez.set(dx * c, Math.sin(S.inc || 0), dz * c).normalize(); let inc = S.inc; if (!S.noAr) { const h0 = S.L.alt(S.u - 0.4, S.w), h1 = S.L.alt(S.u + 0.55, S.w); inc = Math.atan2(h1 - h0, 0.95); ez.set(dx * Math.cos(inc), Math.sin(inc), dz * Math.cos(inc)); cen.y = h0 + (h1 - h0) * 0.42; }
      tomba += (li(-0.75, 0.75, Math.atan(S.v * S.v * n.K / G) * 0.85 + lado * 0.16 * Math.min(1, S.v / 4)) - tomba) * k; ex.set(0, 1, 0).cross(ez).normalize(); /* x do corpo = esquerda */ ey.crossVectors(ez, ex); q.setFromAxisAngle(ez, tomba); ey.applyQuaternion(q); ex.crossVectors(ey, ez); M.makeBasis(ex, ey, ez).setPosition(cen); bici.position.copy(cen); bici.quaternion.setFromRotationMatrix(M);
      roda += S.v * dt / RODA; T.rotation.x = F.rotation.x = roda; const parado = S.fase === 'portao'; pe.rotation.x = parado ? 0.15 : S.pedal; const ped = pedala && !parado && !S.noAr && S.fase === 'corre'; if (!ped && !parado) { const m = Math.PI, alvo = Math.round(S.pedal / m) * m; S.pedal += (alvo - S.pedal) * Math.min(1, dt * 7); }
      // corpo: em pé nos pedais; agacha quando segura, estica no salto, balança a bicicleta quando pedala
      const quer = S.segura ? 0.68 : S.noAr ? 0.8 : ped ? 0.93 : 0.82, zq = S.segura ? -0.3 : S.noAr ? -0.24 : ped ? -0.03 : -0.24, tq = S.segura ? 1.25 : ped ? 0.62 : 0.95; senta += (quer - senta) * Math.min(1, dt * 11); atras += (zq - atras) * Math.min(1, dt * 9); tr += (tq - tr) * Math.min(1, dt * 9); ginga += ((ped ? 1 : 0) - ginga) * Math.min(1, dt * 6); bici.rotateZ(Math.sin(S.pedal) * 0.1 * ginga); bici.updateMatrixWorld(true);
      eu.toca('Parado'); eu.f.position.copy(cen); eu.f.quaternion.setFromRotationMatrix(M); animar(eu, dt); eu.f.updateMatrixWorld(true); H.setFromMatrixPosition(eu.ossos.Hips.matrixWorld); a.set(-Math.sin(S.pedal) * 0.03 * ginga, senta, atras).applyMatrix4(M); eu.f.position.add(a.sub(H)); eu.f.updateMatrixWorld(true); apontar(eu, 'Hips', 'Spine', 0, 1, tr * 0.8); apontar(eu, 'Spine', 'neck', 0, 1, tr); apontar(eu, 'neck', 'Head', 0, 1, 0.25);
      if (eu.ossos.Head && eu.cabeca0) { b.copy(ez); b.y = b.y * 0.5 - 0.12; const e = eu.ossos.Head; ey.set(0, 1, 0).addScaledVector(b.normalize(), -b.y).normalize(); ex.crossVectors(ey, b); M.makeBasis(ex, ey, b); q.setFromRotationMatrix(M).multiply(eu.cabeca0); e.quaternion.copy(e.parent.getWorldQuaternion(new THREE.Quaternion()).invert().multiply(q)); }
      for (const [nm, l] of [['Left', 1], ['Right', -1]]) { const t = pe.rotation.x, cy = -Math.sin(t) * l * PV, cz = Math.cos(t) * l * PV; a.set(l * 0.135, PEDAL.y + cy + 0.1, cz - 0.07).applyMatrix4(bici.matrixWorld); b.set(l * 0.35, 0.35, 1).transformDirection(bici.matrixWorld); alcancar(eu, nm + 'UpLeg', nm + 'Leg', nm + 'Foot', a, b); apontar(eu, nm + 'Foot', nm + 'ToeBase', l * 0.05, -0.42, 1); a.set(l * 0.325, 0.985, 0.3).applyMatrix4(bici.matrixWorld); b.set(l * 1, 0.25, -0.35).transformDirection(bici.matrixWorld); alcancar(eu, nm + 'Arm', nm + 'ForeArm', nm + 'Hand', a, b); }
      if (topo) { eu.f.updateMatrixWorld(true); const e = eu.ossos.Head; elmo.position.copy(topo).applyMatrix4(e.matrixWorld); e.getWorldQuaternion(elmo.quaternion); if (eu.cabeca0) elmo.quaternion.multiply(q.copy(eu.cabeca0).invert()); }
      J.p.copy(cen); J.v = 0; const quero = Math.atan2(dx, -dz); let d = quero - ang; d = ((d + Math.PI) % 6.28318 + 6.28318) % 6.28318 - Math.PI; ang += d * Math.min(1, dt * 4.5); J.ang = quero; J.giro = ang; painel.anel('salto', S.segura ? Math.min(1, S.carga / 0.4) : 0, S.labio()); texto(); return S.fase === 'fim' && S.t > 4.5;
    } };
  return api;
}
