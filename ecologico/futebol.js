// Pênaltis e faltas no campo de futebol do parque: mira, força, efeito, goleiro que se joga e barreira. Só diversão: o recorde fica no aparelho da pessoa.
// Quadro do gol: X para a direita de quem chuta, Y para cima, D da linha do gol para dentro do campo (metros).
import * as THREE from 'three';
import { GOLS } from './leste.js';
import { CAMPO } from './leste-lugares.js';
import { alcancar, apontar } from '../taquaral/nado.js';
import { guarda, guardado } from './painel.js';
import { animar, esquece, som } from './corpo.js';

export const GOL = { meia: 2.6, alto: 2.3 }, PENALTI = 9, FALTA = 17, BARREIRA = 7, SERIE = 5, R = 0.11, IDEAL = [0.55, 0.84], GUARDA = 'eco-futebol';
export const quadro = (i) => { const { p, d } = GOLS[i], r = [d[1], -d[0]]; return { p, d, r, mundo: (X, D) => [p[0] + r[0] * X + d[0] * D, p[1] + r[1] * X + d[1] * D] }; };
const naArea = (x, z) => { let d = false; for (let i = 0, j = 3; i < 4; j = i++) { const [a, b] = CAMPO[i], [u, v] = CAMPO[j]; if (b > z !== v > z && x < (u - a) * (z - b) / (v - b) + a) d = !d; } return d; };
export const perto = (x, z) => { if (!naArea(x, z)) return null; const L = GOLS.map(({ p }) => Math.hypot(p[0] - x, p[1] - z)), i = L[0] < L[1] ? 0 : 1; return L[i] < 21 ? i : null; };
// o chute, sem tela: onde a bola está no tempo t depois do toque. chute = { x0, d0, mx, my, forca, efeito }
export function criarChute({ x0 = 0, d0, mx, my, forca, efeito = 0 }) {
  const passou = Math.max(0, forca - IDEAL[1]), fraca = Math.max(0, IDEAL[0] - forca), v = 11 + 15 * Math.min(1, forca), T = Math.hypot(d0, mx - x0) / v, ay = my + passou * 11 - fraca * 1.6, ax = mx + (mx >= 0 ? 1 : -1) * passou * 2.5;
  const em = (t) => { const k = t / T; return { x: x0 + (ax - x0) * k + efeito * 4 * k * (1 - k), y: Math.max(R, R + (Math.max(R, ay) - R) * k + 4.9 * T * T * k * (1 - k)), d: d0 * (1 - k) }; };
  return { T, v, em, efeito, fim: em(T) };
}
// barreira: posições X das pessoas, a D metros da linha; o pulo sobe 0,35 m
export const naBarreira = (c, d0, B, pula = 0.32) => { if (!B) return null; const t = c.T * (1 - B.d / d0), p = c.em(t); return B.x.some((x) => Math.abs(p.x - x) < 0.3 + R) && p.y < 1.74 + pula ? t : null; };
// o goleiro escolhe o canto e vai: devolve onde as mãos chegam e se pega. sorte = 0..1
export function criarDefesa(c, falta, sorte) {
  const f = c.fim, le = falta ? sorte < 0.86 : sorte < 0.62, lado = le ? Math.sign(f.x) || 1 : -(Math.sign(f.x) || 1), reage = falta ? 0.3 : 0.1, tempo = Math.max(0, c.T - reage), vai = Math.min(1.05, tempo * 3.1) - Math.min(0.35, Math.abs(c.efeito) * 0.2) /* a curva engana o goleiro */, quer = le ? Math.abs(f.x) : 1.4 + sorte * 0.6, x = lado * Math.min(quer, vai + 0.82), y = Math.max(0.3, Math.min(2.15, le ? f.y : 0.6 + sorte)), no = Math.abs(f.x) < GOL.meia && f.y < GOL.alto;
  return { x, y, reage, pega: no && Math.hypot(f.x - x, (f.y - y) * 0.9) < 0.34 };
}
export function resultado(c, d0, B, defesa) {
  const tb = naBarreira(c, d0, B); if (tb !== null) return { q: 'barreira', t: tb }; const { x, y } = c.fim, trave = (Math.abs(Math.abs(x) - GOL.meia) < 0.055 + R * 0.8 && y < GOL.alto + 0.1) || (Math.abs(y - GOL.alto) < 0.055 + R * 0.8 && Math.abs(x) < GOL.meia + 0.1); if (trave) return { q: 'trave', t: c.T }; if (Math.abs(x) > GOL.meia || y > GOL.alto) return { q: 'fora', t: c.T };
  return { q: defesa.pega ? 'defesa' : 'gol', t: c.T };
}
const FALA = { gol: ['GOOOL!', 'bom'], defesa: ['Defendeu!', 'ruim'], trave: ['Na trave!', 'ruim'], fora: ['Pra fora!', 'ruim'], barreira: ['Na barreira!', 'ruim'] };

export function criarFutebol({ solo, painel, nivel = 0 }) {
  const g = new THREE.Group(), V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z); g.name = 'futebol'; g.visible = false;
  const tela = document.createElement('canvas'); tela.width = 256; tela.height = 128; { const c = tela.getContext('2d'); c.fillStyle = '#fff'; c.fillRect(0, 0, 256, 128); c.fillStyle = '#1b1d22'; for (let j = 0; j < 4; j++) for (let i = 0; i < 6; i++) { c.beginPath(); for (let k = 0; k < 5; k++) c.lineTo(21 + i * 43 + (j % 2) * 21 + Math.cos(k * 1.2566) * 9, 16 + j * 32 + Math.sin(k * 1.2566) * 9); c.fill(); } } const mapa = new THREE.CanvasTexture(tela); mapa.colorSpace = THREE.SRGBColorSpace;
  const bola = new THREE.Mesh(new THREE.SphereGeometry(R, 20, 14), new THREE.MeshStandardMaterial({ map: mapa, roughness: 0.5 })); bola.castShadow = true; g.add(bola);
  const alvo = new THREE.Mesh(new THREE.RingGeometry(0.17, 0.23, 28), new THREE.MeshBasicMaterial({ color: 0xffd21f, transparent: true, opacity: 0.95, depthTest: false, side: THREE.DoubleSide, fog: false })), miolo = new THREE.Mesh(new THREE.CircleGeometry(0.045, 14), alvo.material); alvo.renderOrder = 5; miolo.renderOrder = 5; alvo.add(miolo); alvo.material.userData.luz = true; g.add(alvo);
  const NP = 13, pontos = new THREE.InstancedMesh(new THREE.SphereGeometry(0.045, 8, 6), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.75 }), NP); pontos.material.userData.luz = true; pontos.frustumCulled = false; g.add(pontos);
  const luvas = [0, 1].map(() => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.085, 10, 8).scale(1, 1.25, 0.8), new THREE.MeshStandardMaterial({ color: 0xff7a1a, roughness: 0.7 })); m.castShadow = true; g.add(m); return m; });
  const st = { gol: 0, falta: false, X0: 0, D0: PENALTI, B: null, mx: 0, my: 1, fase: 'mira', t: 0, forca: 0, chute: null, def: null, res: null, feitos: [], tempo: 0 }, dados = guardado(GUARDA), M = new THREE.Matrix4(), a = V(), b = V(), eixo = V(); let F = quadro(0), goleiro = null, Y = 0, livre = V(); const cor = new THREE.Color(1, 1, 1), QUEM = ['m012', 'm019', 'f006', 'm026'];
  const chao = (X, D) => { const [x, z] = F.mundo(X, D); return solo(x, z); }, poe = (X, y, D, o) => { const [x, z] = F.mundo(X, D); return o.set(x, y, z); };
  // altura da bola: em cima do chão no ponto do chute, em cima da linha no gol
  const onde = (p, o) => { const k = Math.max(0, Math.min(1, p.d / st.D0)); return poe(p.x, Y + (chao(st.X0, st.D0) - Y) * k + p.y, p.d, o); };
  const texto = () => { const n = st.feitos.length; painel.placar(`${st.feitos.filter((q) => q === 'gol').length} ${st.feitos.filter((q) => q === 'gol').length === 1 ? 'gol' : 'gols'}`, Array.from({ length: SERIE }, (_, i) => (i < n ? (st.feitos[i] === 'gol' ? '🟢' : '🔴') : '⚪')).join(' ') + `\nRecorde: ${dados[st.falta ? 'faltas' : 'penaltis'] || 0} de ${SERIE}`); };
  function prepara() { st.fase = 'mira'; st.t = 0; st.forca = 0; st.chute = st.def = st.res = null; if (st.falta) { const n = st.feitos.length; st.X0 = [-5, 4, 0.5, -3, 5.5][n % SERIE]; st.D0 = FALTA; const dB = FALTA - BARREIRA, perto = st.X0 > 0 ? 1 : -1, xb = st.X0 + (perto * 1.1 - st.X0) * (BARREIRA / FALTA); st.B = { d: dB, x: [-1.5, -0.5, 0.5, 1.5].map((k) => xb + k * 0.52) }; /* no caminho da bola para o lado do gol mais perto */ } else { st.X0 = 0; st.D0 = PENALTI; st.B = null; } st.mx = st.falta ? (st.X0 > 0 ? -1.6 : 1.6) : 0; st.my = 1.1; bola.position.copy(onde({ x: st.X0, y: R, d: st.D0 }, a)); bola.rotation.set(0, 0, 0); texto(); }
  const api = { g, st, perto, dados, 
    get pronto() { return !!goleiro; }, vesteGoleiro(p) { goleiro = p; p.f.visible = g.visible; },
    entra(i, falta) { F = quadro(i); st.gol = i; st.falta = falta; st.feitos = []; Y = solo(...F.p); g.visible = true; if (goleiro) goleiro.f.visible = true; prepara(); return api.ponto(); },
    ponto: () => { const [x, z] = F.mundo(st.X0, st.D0), k = 0.85, [gx, gz] = F.mundo(st.X0 * (1 - k), 0); return { x, y: chao(st.X0, st.D0), z, ang: Math.atan2(gx - x, z - gz) }; },
    sai(eu) { esquece(eu); g.visible = false; if (goleiro) goleiro.f.visible = false; },
    segura(v) { if (v && st.fase === 'mira') { st.fase = 'forca'; st.t = 0; st.forca = 0; } else if (!v && st.fase === 'forca') { st.fase = 'corre'; st.t = 0; } },
    // gente da barreira, para a lista de gente do parque
    barreira(t) { if (!g.visible || !st.B) return []; const pulo = st.fase === 'voa' ? Math.max(0, Math.sin(Math.min(1, st.t / 0.55) * Math.PI)) * 0.32 : 0, ang = Math.atan2(F.d[0], F.d[1]); return st.B.x.map((x, i) => { const [wx, wz] = F.mundo(x, st.B.d); return { id: QUEM[i], m: new THREE.Matrix4().makeRotationY(ang).setPosition(wx, solo(wx, wz) + pulo, wz), clipe: QUEM[i][0] + '_idle_neutral_01', vel: 0.8, fase: i * 0.23, cor }; }); },
    anda(dt, fx, fy, eu) {
      st.t += dt; st.tempo += dt; const seta = st.fase === 'mira' || st.fase === 'forca'; alvo.visible = seta; pontos.visible = seta && st.falta;
      if (st.fase === 'mira') { st.mx = Math.max(-3.1, Math.min(3.1, st.mx + fx * dt * 2.6)); st.my = Math.max(0.15, Math.min(2.7, st.my + fy * dt * 1.9)); }
      if (st.fase === 'forca') { const c = (st.t / 0.95) % 2; st.forca = c < 1 ? c : 2 - c; st.efeito = (st.efeito || 0) + ((st.falta ? fx * 2.1 : fx * 0.7) - (st.efeito || 0)) * Math.min(1, dt * 6); }
      painel.forca(st.fase === 'mira' ? 0 : st.forca, ...IDEAL); poe(st.mx, Y + st.my, 0.02, alvo.position); alvo.rotation.y = Math.atan2(F.d[0], F.d[1]); alvo.scale.setScalar(1 + Math.sin(st.tempo * 5) * 0.06);
      if (pontos.visible) { const c = criarChute({ x0: st.X0, d0: st.D0, mx: st.mx, my: st.my, forca: 0.7, efeito: st.fase === 'forca' ? st.efeito : 0 }); for (let i = 0; i < NP; i++) { onde(c.em(c.T * (i + 1) / (NP + 1)), a); pontos.setMatrixAt(i, M.makeTranslation(a)); } pontos.instanceMatrix.needsUpdate = true; }
      if (st.fase === 'corre' && st.t > 0.62) { st.fase = 'voa'; st.t = 0; st.chute = criarChute({ x0: st.X0, d0: st.D0, mx: st.mx, my: st.my, forca: st.forca, efeito: st.efeito || 0 }); st.def = criarDefesa(st.chute, st.falta, Math.random()); st.res = resultado(st.chute, st.D0, st.B, st.def); st.efeito = 0; som(120, 0.5, 0.12, 'sine', 0.4); som(0, 0.18, 0.06); }
      const antes = eixo.copy(bola.position);
      if (st.fase === 'voa') { onde(st.chute.em(Math.min(st.t, st.res.t)), bola.position); if (st.t >= st.res.t) { const { q } = st.res, k = 1 / 60, p0 = onde(st.chute.em(st.res.t - k), V()), v = bola.position.clone().sub(p0).divideScalar(k); // depois do toque a bola segue solta
          if (q === 'gol') v.multiplyScalar(0.55); else if (q === 'defesa' || q === 'barreira') v.set(-v.x * 0.22 + F.r[0] * (st.res.t * 7 % 3 - 1.5), 1.6, -v.z * 0.22 + F.r[1] * (st.res.t * 7 % 3 - 1.5)); else if (q === 'trave') v.set(-v.x * 0.42, 1.2, -v.z * 0.42); livre.copy(v); st.fase = 'fim'; st.t = 0; st.feitos.push(q); texto(); painel.avisa(FALA[q][0], 1.7, FALA[q][1]); if (q === 'trave') som(820, 0.3, 0.5, 'triangle', 0.97); else if (q === 'gol') [523, 659, 784].forEach((f, i) => setTimeout(() => som(f, 0.16, 0.3, 'triangle'), i * 110)); else if (q !== 'fora') som(170, 0.35, 0.1, 'sine', 0.5); } }
      else if (st.fase === 'fim') { livre.y -= 9.8 * dt; bola.position.addScaledVector(livre, dt); const y = solo(bola.position.x, bola.position.z) + R; if (bola.position.y < y) { bola.position.y = y; livre.y = livre.y < -0.9 ? -livre.y * 0.5 : 0; const f = Math.exp(-dt * (livre.y ? 1 : 1.5)); livre.x *= f; livre.z *= f; } if (!naArea(bola.position.x, bola.position.z)) { livre.x *= -0.25; livre.z *= -0.25; bola.position.addScaledVector(livre, dt * 2); }
        if (st.t > 2.3) { if (st.feitos.length >= SERIE) { const n = st.feitos.filter((q) => q === 'gol').length, k = st.falta ? 'faltas' : 'penaltis', novo = n > (dados[k] || 0); if (novo) { dados[k] = n; guarda(GUARDA, dados); } painel.avisa(`${n} de ${SERIE}!` + (n === SERIE ? ' Série perfeita! 🏆' : novo ? ' Novo recorde!' : ' Mais uma série'), 2.8, n > 2 ? 'bom' : ''); st.feitos = []; } prepara(); api.mudou?.(); } }
      const dx = bola.position.x - antes.x, dz = bola.position.z - antes.z, s = Math.hypot(dx, dz); if (s > 1e-4 && st.fase !== 'mira') bola.rotateOnWorldAxis(b.set(dz / s, 0, -dx / s), s / R * 0.5);
      chutador(eu, dt); if (goleiro) noGol(dt);
    } };
  // quem chuta: espera atrás e à esquerda da bola, corre e bate de direita
  function chutador(eu, dt) { const corre = st.fase === 'corre' ? Math.min(1, st.t / 0.62) : st.fase === 'voa' || st.fase === 'fim' ? 1 : 0, X = st.X0 - 1.25 + 1.0 * corre, D = st.D0 + 2.3 - 2.05 * corre, bate = st.fase === 'corre' ? Math.max(0, (st.t - 0.42) / 0.2) : st.fase === 'voa' || st.fase === 'fim' ? Math.max(0, 2 - (st.fase === 'fim' ? 9 : st.t) / 0.22) : 0; // 0 → 1 leva a perna atrás, 1 → 2 e volta: bate
    if (st.fase === 'corre') eu.toca('Run_02', 0.9, 0.1); else if (st.fase === 'fim' && st.res?.q === 'gol') eu.toca('Cheer_with_Both_Hands_Up'); else eu.toca('Parado'); const [x, z] = F.mundo(X, D); eu.f.position.set(x, chao(X, D), z); eu.f.rotation.set(0, Math.atan2(-F.d[0] - F.r[0] * -0.18, -F.d[1] - F.r[1] * -0.18), 0); animar(eu, dt); eu.f.updateMatrixWorld(true);
    const p = st.fase === 'corre' ? -bate : st.fase === 'voa' ? Math.max(0, 1 - st.t / 0.45) : 0; if (Math.abs(p) > 0.02) { const k = Math.min(1, Math.abs(p) * 1.6); apontar(eu, 'RightUpLeg', 'RightLeg', -0.08, p > 0 ? -0.55 : -0.85, p > 0 ? 0.85 : -0.6, k); apontar(eu, 'RightLeg', 'RightFoot', 0, p > 0 ? -0.5 : -0.35, p > 0 ? 0.85 : -0.95, k); apontar(eu, 'LeftArm', 'LeftForeArm', 0.8, -0.25, p > 0 ? 0.35 : 0.1, k); apontar(eu, 'RightArm', 'RightForeArm', -0.7, -0.5, p > 0 ? -0.6 : 0.2, k); } }
  // goleiro: gingando no meio; no chute se joga para o ponto escolhido, com o corpo deitado no ar, e cai
  let mergulho = 0; function noGol(dt) { const o = goleiro, voa = st.fase === 'voa' || st.fase === 'fim', t = st.fase === 'fim' ? st.res.t + st.t : st.t, d = st.def, dura = voa ? Math.max(0.16, st.chute.T - d.reage) : 1, alvoK = voa ? Math.max(0, Math.min(1, (t - d.reage) / dura)) : 0; mergulho = voa ? alvoK : Math.max(0, mergulho - dt * 2.4);
    o.toca('Parado'); const ang = Math.atan2(F.d[0], F.d[1]), k = mergulho * (2 - mergulho), ginga = voa ? 0 : Math.sin(st.tempo * 2.1) * 0.3, dx = d ? d.x : o.ultX || 0, dy = d ? d.y : 1, lado = Math.sign(dx) || 1, longe = Math.min(1, Math.abs(dx) / 0.9); o.ultX = dx;
    const caiu = voa ? Math.max(0, Math.min(1, (t - st.chute.T) / 0.42)) : 0, fi = (Math.max(0.35, Math.min(1.5, 1.72 - dy * 0.5)) + (1.5 - Math.max(0.35, Math.min(1.5, 1.72 - dy * 0.5))) * caiu) * longe * k, bracoK = Math.min(1, k * 1.5); // fi = quanto o corpo deita
    const alcance = 1.28, mx = dx * k + ginga * (1 - k), my = (dy + (0.24 - dy) * caiu * longe), hx = mx - lado * Math.sin(fi) * alcance * longe * k, hy0 = Math.max(0.24, Math.min(1.25, my - Math.cos(fi) * alcance * 0.62)), hy = 0.93 * (1 - longe * k) + hy0 * longe * k, dH = 0.93; o.corpo.rotation.z = -lado * fi; const [x, z] = F.mundo(hx - lado * Math.sin(fi) * dH, 0.35); o.f.position.set(x, Y + Math.max(-0.02, hy - Math.cos(fi) * dH - 0.06 * (1 - k)), z); o.f.rotation.set(0, ang, 0); animar(o, dt); o.f.updateMatrixWorld(true);
    for (const [n, l] of [['Left', 1], ['Right', -1]]) { if (k < 0.05) { apontar(o, n + 'UpLeg', n + 'Leg', l * 0.28, -1, 0.42); apontar(o, n + 'Leg', n + 'Foot', l * 0.1, -1, -0.45); apontar(o, n + 'Arm', n + 'ForeArm', l * 0.75, -0.7, 0.35); apontar(o, n + 'ForeArm', n + 'Hand', l * 0.35, 0.15, 0.95); } else { poe(dx + l * 0.09, Y + my, 0.42, a); b.set(F.r[0] * l, 0.3, F.r[1] * l); if (caiu < 1 && bracoK > 0.4) alcancar(o, n + 'Arm', n + 'ForeArm', n + 'Hand', a, b); else apontar(o, n + 'Arm', n + 'ForeArm', l * 0.2, 1, 0.3, bracoK); const dobra = l === lado ? 0.7 : 0.15; apontar(o, n + 'UpLeg', n + 'Leg', l * 0.12, -1, dobra * k); apontar(o, n + 'Leg', n + 'Foot', 0, -1, -dobra * 1.2 * k); } }
    ['Left', 'Right'].forEach((n, i) => { const H = o.ossos[n + 'Hand']; if (H) { H.getWorldPosition(luvas[i].position); H.getWorldQuaternion(luvas[i].quaternion); } }); }
  return api;
}
