// Voo do aeromodelo da pista de aeromodelismo: conta pura, sem Three.js (testada em test/vooTaquaral.test.js).
// Rumo como o do corredor: 0 = norte, cresce para a direita; frente = (sen, −cos). Metros e segundos.
// Quem pilota sobe, desce, vira e pousa; bater em copa, telhado ou água, ou encostar no chão com a asa inclinada, derruba o avião e se recomeça.
// Ajudas: subida automática nos primeiros segundos, meia-volta antes de sair do parque, colchão de ar perto do chão e pouso sozinho no botão.
const PI = Math.PI, volta = (a) => ((a + PI) % (2 * PI) + 2 * PI) % (2 * PI) - PI, prende = (v, a, b) => Math.max(a, Math.min(b, v));
export const PISTA = { x: -886.6, z: -312.8, dentro: 15.3, fora: 24, meio: 19.4 }; // anel pavimentado: linha do meio do mapa aberto, larguras da vista de cima
export const RUMO = 2.4, LADO = 1; // rumo da decolagem e lado do anel usado (escolhidos onde as copas deixam a subida e a chegada livres)
const f0 = [Math.sin(RUMO), -Math.cos(RUMO)], d0 = [Math.cos(RUMO) * LADO, Math.sin(RUMO) * LADO], AFAST = 18.6, MEIA = Math.sqrt(PISTA.fora ** 2 - AFAST ** 2);
// ponto da faixa de decolagem: s = metros a partir do começo
export const naFaixa = (s, l = 0) => [PISTA.x + d0[0] * (AFAST + l) + f0[0] * (s - MEIA), PISTA.z + d0[1] * (AFAST + l) + f0[1] * (s - MEIA)];
// o pouso vem do lado de dentro do parque, no sentido contrário, e termina onde a decolagem começa
const chega = (s, l = 0) => naFaixa(FAIXA - s, l), CHEGA = RUMO + PI;
export const FAIXA = 2 * MEIA, INICIO = 1.4, PILOTO = naFaixa(3, -6.2);
export const V = { cruza: 13.5, sai: 8.2, teto: 58, giro: 1.15, sobe: 5.2, desce: 6 };
const DESCIDA = 0.32, LONGE = 56, AJUDA = 3; // rampa do pouso (m de altura por m) e onde ela começa
const alturaNaRampa = (s) => prende((3 - s) * DESCIDA, 0, LONGE * DESCIDA);

export function criarVoo({ dentro = () => true, chao = () => 0, solo = () => 'grama', seguros = [[PISTA.x, PISTA.z]] } = {}) {
  const S = { fase: 'chao', x: 0, y: 0, z: 0, ang: RUMO, v: 0, vy: 0, rola: 0, arfa: 0, t: 0, voltando: false, faixa: INICIO, pousos: 0, perigo: false, motivo: null, tc: 0, naPista: false };
  const poe = (s) => { [S.x, S.z] = naFaixa(s); S.faixa = s; S.y = 0; }; poe(INICIO);
  const naReta = () => { const [ax, az] = chega(0), dx = S.x - ax, dz = S.z - az; return [-dx * f0[0] - dz * f0[1], dx * d0[0] + dz * d0[1]]; };
  // caminho por dentro do parque (a divisa tem um recorte a oeste): direto se der, senão pelos pontos seguros
  const ve = (x, z, a, b) => { const n = Math.ceil(Math.hypot(a - x, b - z) / 9); for (let i = 1; i <= n; i++) if (!dentro(x + (a - x) * i / n, z + (b - z) * i / n)) return false; return true; };
  const LIGA = seguros.map(([x, z]) => seguros.map(([a, b]) => (ve(x, z, a, b) ? Math.hypot(a - x, b - z) : 1e9)));
  const porOnde = (ax, az) => { if (ve(S.x, S.z, ax, az)) return [ax, az]; const D = seguros.map(([x, z]) => (ve(x, z, ax, az) ? Math.hypot(ax - x, az - z) : 1e9)); for (let v = 0; v < 6; v++) D.forEach((_, i) => D.forEach((q, j) => { if (q + LIGA[i][j] < D[i]) D[i] = q + LIGA[i][j]; })); let m = null; seguros.forEach(([x, z], i) => { const d = Math.hypot(x - S.x, z - S.z); if (d < 14) return; const c = d + D[i] + (ve(S.x, S.z, x, z) ? 0 : 4000); if (!m || c < m[0]) m = [c, x, z]; }); return m ? [m[1], m[2]] : [ax, az]; };
  S.reinicia = () => { Object.assign(S, { fase: 'chao', ang: RUMO, v: 0, vy: 0, rola: 0, arfa: 0, voltando: false, perigo: false, motivo: null, tc: 0 }); poe(INICIO); };
  S.decola = () => { if (S.fase !== 'chao') return false; S.fase = 'corre'; return true; };
  S.pousa = () => { if (S.fase !== 'ar') return false; S.fase = 'pouso'; S.perna = 0; S.alvo = null; return true; };
  S.arremete = () => { if (S.fase !== 'pouso') return false; S.fase = 'ar'; return true; };
  const cai = (motivo) => { Object.assign(S, { fase: 'caiu', motivo, tc: 0, perigo: false, voltando: false }); return 'bateu'; };
  const vira = (quer, dt) => { S.rola += (quer - S.rola) * Math.min(1, dt * 3.6); S.ang += S.rola * V.giro * dt; };
  const rumoA = (x, z) => volta(Math.atan2(x - S.x, -(z - S.z)) - S.ang);
  const anda = (dt) => { S.x += Math.sin(S.ang) * S.v * dt; S.z -= Math.cos(S.ang) * S.v * dt; };
  // altura que o caminho à frente pede (copas e telhados)
  const pede = () => { let h = 0; for (const k of [0, 4, 8, 13, 19, 26, 34]) { const a = S.ang + S.rola * V.giro * k / 26, c = chao(S.x + Math.sin(a) * k, S.z - Math.cos(a) * k); if (c > 0.5) h = Math.max(h, c + 2.6 - Math.max(0, k - 8) * 0.32); } return h; };
  S.anda = (dt, { vira: lado = 0, sobe = 0 } = {}) => {
    let novo = null; S.t += dt; S.voltando = S.perigo = false;
    if (S.fase === 'chao') { S.v = 0; S.rola *= 1 - Math.min(1, dt * 6); S.arfa *= 1 - Math.min(1, dt * 6); return novo; }
    if (S.fase === 'corre') { S.v += 6.4 * dt; S.faixa += S.v * dt; [S.x, S.z] = naFaixa(S.faixa); S.ang = RUMO; if (S.v > V.sai) { S.fase = 'ar'; S.t = 0; S.vy = 0.6; novo = 'decolou'; } return novo; }
    if (S.fase === 'caiu') { // despenca girando e fica no chão (ou boiando) até recomeçar
      S.tc += dt; const piso = S.motivo === 'agua' ? -0.7 : 0; if (S.y > piso + 0.02) { S.v *= 1 - Math.min(1, dt * 1.6); S.vy -= 9.8 * dt; S.y = Math.max(piso, S.y + S.vy * dt); anda(dt); S.arfa += (-1.1 - S.arfa) * Math.min(1, dt * 2.5); S.rola += dt * 2.2; } else { S.v = S.vy = 0; S.arfa += (-0.32 - S.arfa) * Math.min(1, dt * 8); S.rola += (0.5 - S.rola) * Math.min(1, dt * 8); } return novo; }
    if (S.fase === 'freia' || S.fase === 'parado') { // pouso feito por quem pilota
      S.v = Math.max(0, S.v - 5.4 * dt); if (chao(S.x + Math.sin(S.ang) * 1.6, S.z - Math.cos(S.ang) * 1.6) > 0.5 || solo(S.x + Math.sin(S.ang) * 2, S.z - Math.cos(S.ang) * 2) === 'agua') S.v = 0; anda(dt); S.rola *= 1 - Math.min(1, dt * 5); S.arfa *= 1 - Math.min(1, dt * 5); if (S.fase === 'freia' && S.v === 0) { S.fase = 'parado'; return 'parou'; } return novo; }
    if (S.fase === 'rola') { // no chão depois do pouso: freia, rola até o começo da faixa e dá meia-volta
      const fim = FAIXA - INICIO; if (S.perna === 0) { S.v = Math.max(0, S.v - 5.2 * dt); S.faixa = Math.min(fim, S.faixa + S.v * dt); if (S.v <= 1.5 || S.faixa >= fim) S.perna = 1; }
      else if (S.perna === 1) { S.v = Math.min(4, S.v + 4 * dt, 0.8 + (fim - S.faixa) * 1.6); S.faixa = Math.min(fim, S.faixa + S.v * dt); if (S.faixa >= fim - 0.02) { S.v = 0; S.perna = 2; S.gira = 0; } }
      else { S.gira = Math.min(1, S.gira + dt / 0.8); S.ang = CHEGA + PI * S.gira; if (S.gira >= 1) { S.reinicia(); return 'pronto'; } }
      S.rola *= 1 - Math.min(1, dt * 5); S.arfa *= 1 - Math.min(1, dt * 5); [S.x, S.z] = chega(S.faixa); return novo;
    }
    let quer = lado * 0.95, vy = sobe > 0 ? V.sobe * sobe : V.desce * sobe, vel = V.cruza;
    if (S.fase === 'pouso') {
      const [s, l] = naReta(); if (S.perna === 0) { // vai até o começo da rampa, com folga para entrar alinhado
        const [ax, az] = chega(-LONGE - 20), d = Math.hypot(ax - S.x, az - S.z); S.pensa = (S.pensa || 0) - dt; if (S.pensa <= 0 || !S.alvo) { S.pensa = 0.4; S.alvo = porOnde(ax, az); } quer = prende(rumoA(...S.alvo) * 1.5, -0.95, 0.95); vy = prende(LONGE * DESCIDA + 2 - S.y, -5, 5); if (d < 20 || s < -45 && Math.abs(l) < 7 && Math.abs(volta(CHEGA - S.ang)) < 0.5 && Math.abs(S.y - alturaNaRampa(s)) < 5) S.perna = 1; }
      else { const [cx, cz] = chega(Math.min(s + 17, FAIXA + 40)); quer = prende(rumoA(cx, cz) * 2.4, -0.95, 0.95); const h = alturaNaRampa(s); vy = prende((h - S.y) * 2.2 - (s < 3 && s > -LONGE + 3 ? DESCIDA * S.v : 0), -7, 4); if (S.y < 1.6 && s < 3) vy = Math.max(vy, -1.4 - S.y); vel = s > -60 ? 10.5 : 12.5; if (s > 9 && S.y > 1.4 || s > -14 && Math.abs(l) > 3.2) S.perna = 0; // passou: dá a volta e tenta de novo
        if (S.perna === 1 && S.y <= 0.05 && s > -1 && s < FAIXA - 6) { S.fase = 'rola'; S.perna = 0; S.faixa = s; S.y = 0; S.vy = 0; S.pousos++; return 'pousou'; } }
    } else { // meia-volta perto da divisa: vence o comando de quem pilota
      const fora = (S.y < 9 ? [0, 6, 12] : [0, 14, 28, 40]).some((k) => !dentro(S.x + Math.sin(S.ang) * k, S.z - Math.cos(S.ang) * k)); if (fora) { let m = null; for (const [x, z] of seguros) { const d = Math.hypot(x - S.x, z - S.z); const c = d + (ve(S.x, S.z, x, z) ? 0 : 400); if (d > 24 && (!m || c < m[0])) m = [c, x, z]; } if (m) { const r = rumoA(m[1], m[2]); S.lado = Math.abs(r) > 2.6 && S.lado ? S.lado : Math.sign(r) || 1; quer = Math.abs(r) < 0.25 ? r * 2 : S.lado * 1.1; S.voltando = true; } } else S.lado = 0;
    }
    const sozinho = S.fase === 'pouso' || S.voltando || S.t < AJUDA; vira(quer, dt); vel -= S.vy * 0.45; S.v += (vel - S.v) * Math.min(1, dt * 1.4);
    if (!(S.fase === 'pouso' && S.perna === 1)) { const h = S.t < AJUDA ? Math.max(pede(), S.t < 0.4 ? 0 : 12) : S.fase === 'pouso' ? Math.max(pede(), 3.2) : pede(); if (S.y < h) { if (sozinho) vy = Math.max(vy, Math.min(S.fase === 'ar' && !S.voltando ? 6 : 13, (h - S.y) * 3 + 1)); else S.perigo = true; } if (S.y > V.teto) vy = Math.min(vy, (V.teto - S.y) * 1.5); }
    if (S.fase === 'ar' && S.y < 3) vy = Math.max(vy, -1.5 - S.y * 1.3); // colchão de ar
    S.vy += (vy - S.vy) * Math.min(1, dt * (S.fase === 'ar' && S.y < 3 ? 9 : 4.5)); anda(dt); S.y = Math.max(0, S.y + S.vy * dt); S.arfa += (Math.atan2(S.vy, Math.max(4, S.v)) - S.arfa) * Math.min(1, dt * 6);
    if (S.fase === 'ar' && !sozinho) {
      if (S.y < chao(S.x, S.z, 0.82) - 0.5) return cai('copa');
      if (S.y <= 0.03 && S.vy <= 0.2) { const s = solo(S.x, S.z); if (s === 'agua') return cai('agua'); if (Math.abs(S.rola) > 0.62) return cai('asa'); Object.assign(S, { fase: 'freia', y: 0, vy: 0, pousos: S.pousos + 1, naPista: Math.hypot(S.x - PISTA.x, S.z - PISTA.z) < PISTA.fora + 1 }); return 'pousou'; }
    }
    return novo;
  };
  return S;
}

// argolas no ar, na ordem: [x, z, altura] — uma volta por cima dos lugares do lado oeste do parque
export const ARGOLAS = [[-742, -330, 19], [-652, -326, 17], [-578, -214, 21], [-592, -44, 24], [-690, 60, 20], [-730, 222, 17], [-868, 250, 20], [-782, 98, 18], [-640, -96, 22], [-672, -262, 18]], RAIO = 3.4;
// o aviãozinho passou dentro da argola? (de um passo para o outro)
export const passou = (a, b, [x, z, y]) => { const dx = b.x - a.x, dy = b.y - a.y, dz = b.z - a.z, L = dx * dx + dy * dy + dz * dz || 1, t = prende(((x - a.x) * dx + (y - a.y) * dy + (z - a.z) * dz) / L, 0, 1); return Math.hypot(a.x + dx * t - x, a.y + dy * t - y, a.z + dz * t - z) < RAIO + 0.5; };
