// Voo do aviãozinho da pista de aeromodelismo do Parque Ecológico: conta pura, sem Three.js (testada em test/ecologicoVoo.test.js). O mesmo esquema do Taquaral (taquaral/voo.js),
// refeito para uma pista reta em chão inclinado: aqui a altura S.y é a do parque (0 = pista de skate) e S.alt é a altura acima do chão ou da água.
// Rumo como o do corredor: 0 = norte, cresce para a direita; frente = (sen, −cos). Metros e segundos.
import { EIXO_AERO, MEIA_AERO } from './quarteirao-lugares.js';

const PI = Math.PI, volta = (a) => ((a + PI) % (2 * PI) + 2 * PI) % (2 * PI) - PI, prende = (v, a, b) => Math.max(a, Math.min(b, v));
const [A, B] = EIXO_AERO; export const PISTA = Math.hypot(B[0] - A[0], B[1] - A[1]); // comprimento
const u = [(B[0] - A[0]) / PISTA, (B[1] - A[1]) / PISTA];
/** ponto da pista: s = metros a partir da ponta norte; l = metros para o lado da mata (leste), onde fica quem pilota */
export const daPista = (s, l = 0) => [A[0] + u[0] * s + u[1] * l, A[1] + u[1] * s - u[0] * l], naPista = (x, z) => [(x - A[0]) * u[0] + (z - A[1]) * u[1], (x - A[0]) * u[1] - (z - A[1]) * u[0]];
// decola do meio da pista para o norte, por cima da lagoa; o pouso vem de lá, subindo a ladeira, e termina onde a decolagem começa
export const DECOLA = 44, INICIO = 1.4, PILOTO = daPista(34, 6.4), CHEGA = Math.atan2(u[0], -u[1]), RUMO = volta(CHEGA - PI), naFaixa = (k) => daPista(DECOLA - k);
// Os quatro aviões e o jeito de cada um. cruza: velocidade de voo; sai: velocidade em que descola; acel: arrancada; giro: quanto vira; rapidez: demora para inclinar; sobe e desce: m/s; pega: demora para obedecer ao subir e descer;
// perde: quanto freia na subida (e ganha na descida); vento: balanço; ajuda, alto, puxa: segundos, altura e força da subida logo depois da decolagem; pouso: velocidade no fim da rampa e antes dela. notas de 1 a 5, para a tela de escolha
export const MODELOS = {
  treino: { nome: 'Treinador', sobre: 'Asa alta, calmo e estável. O melhor para começar.', notas: { Velocidade: 3, Curva: 3, Subida: 3, Facilidade: 5 }, cruza: 13.5, sai: 8.4, acel: 5, giro: 1.15, rapidez: 3.6, sobe: 5.2, desce: 6, pega: 4.5, perde: 0.45, vento: 0, ajuda: 3, alto: 12, puxa: 6, pouso: [10.5, 12.5] },
  esporte: { nome: 'Esportivo', sobre: 'Asa baixa: rápido, sobe forte e obedece na hora. Precisa de mais pista.', notas: { Velocidade: 5, Curva: 4, Subida: 5, Facilidade: 2 }, cruza: 20, sai: 11.5, acel: 4.6, giro: 1.55, rapidez: 7, sobe: 9, desce: 10, pega: 7, perde: 0.3, vento: 0, ajuda: 2.4, alto: 12, puxa: 8, pouso: [12.5, 15.5] },
  bi: { nome: 'Biplano', sobre: 'Duas asas: lento, decola curto e vira em pouco espaço. Balança com o vento.', notas: { Velocidade: 2, Curva: 5, Subida: 2, Facilidade: 3 }, cruza: 10.2, sai: 6, acel: 4.4, giro: 1.7, rapidez: 3, sobe: 3.8, desce: 4.6, pega: 3.4, perde: 0.8, vento: 0.09, ajuda: 3.6, alto: 12, puxa: 5, pouso: [8.4, 10] },
  planador: { nome: 'Planador', sobre: 'Sem motor: sai puxado por elástico e plana. Gire junto dos urubus, no ar quente, para subir.', notas: { Velocidade: 2, Curva: 2, Subida: 1, Facilidade: 2 }, cruza: 11, sai: 9, acel: 11, giro: 0.98, rapidez: 2.4, sobe: 4.4, desce: 5.5, pega: 3, perde: 0, vento: 0, ajuda: 6, alto: 34, puxa: 8.5, pouso: [9.6, 11], plana: true },
};
export const TETO = 62;
/** ar quente que sobe do chão seco, só para o planador: [x, z, raio, m/s no meio] */
export const TERMICAS = [[866, 14, 27, 4], [1000, -40, 27, 4], [716, 40, 24, 3.4]];
export const sustenta = (x, z, y) => TERMICAS.reduce((q, [a, b, r, f]) => Math.max(q, f * Math.exp(-((Math.hypot(x - a, z - b) / r) ** 3))), 0) * prende((56 - y) / 12, 0, 1);
/** quanto o planador afunda no ar parado (m/s): mais depressa, muito devagar ou inclinado, afunda mais */
export const afunda = (v, rola = 0) => 0.3 * (v / 10) ** 3 + 0.35 * 10 / Math.max(5, v) + 0.4 * rola * rola;
const DESCIDA = 0.24, LONGE = 62, ALVO = 9; // rampa do pouso (m de altura por m), onde ela começa e onde encontra a pista

/** caminho por dentro do quarteirão: direto se der, senão pelos pontos seguros (as argolas) */
export function caminhos(dentro, seguros) {
  const ve = (x, z, a, b) => { const n = Math.ceil(Math.hypot(a - x, b - z) / 9); for (let i = 1; i <= n; i++) if (!dentro(x + (a - x) * i / n, z + (b - z) * i / n)) return false; return true; };
  const LIGA = seguros.map(([x, z]) => seguros.map(([a, b]) => (ve(x, z, a, b) ? Math.hypot(a - x, b - z) : 1e9)));
  const porOnde = (px, pz, ax, az) => { if (ve(px, pz, ax, az)) return [ax, az]; const D = seguros.map(([x, z]) => (ve(x, z, ax, az) ? Math.hypot(ax - x, az - z) : 1e9)); for (let v = 0; v < 6; v++) D.forEach((_, i) => D.forEach((q, j) => { if (q + LIGA[i][j] < D[i]) D[i] = q + LIGA[i][j]; })); let m = null; seguros.forEach(([x, z], i) => { const d = Math.hypot(x - px, z - pz); if (d < 14) return; const c = d + D[i] + (ve(px, pz, x, z) ? 0 : 4000); if (!m || c < m[0]) m = [c, x, z]; }); return m ? [m[1], m[2]] : [ax, az]; };
  return { ve, porOnde };
}

/** dentro = até onde se voa; topo = altura do que está em pé (árvore, telhado, poste), −99 se nada; base = chão ou lâmina d'água; molhado = é água */
export function criarVoo({ dentro = () => true, topo = () => -99, base = () => 0, molhado = () => false, seguros = [daPista(DECOLA, -20)] } = {}) {
  const S = { fase: 'chao', x: 0, y: 0, z: 0, alt: 0, ang: RUMO, v: 0, vy: 0, rola: 0, arfa: 0, t: 0, voltando: false, faixa: INICIO, pousos: 0, perigo: false, motivo: null, tc: 0, naPista: false, quente: 0, lerdo: false, tipo: 'treino' }; let M = MODELOS.treino;
  const noChao = () => { S.y = base(S.x, S.z); S.alt = 0; }, poe = (k) => { [S.x, S.z] = naFaixa(k); S.faixa = k; noChao(); }; poe(INICIO); const y0 = S.y, yPonta = base(...daPista(0));
  const emPe = (x, z) => { const t = topo(x, z); return t > base(x, z) + 0.6 ? t : -99; }, ladeira = () => { const a = Math.sin(S.ang) * 0.6, b = Math.cos(S.ang) * 0.6; return Math.atan2(base(S.x + a, S.z - b) - base(S.x - a, S.z + b), 1.2); }, assenta = (dt, k = 5) => { S.rola *= 1 - Math.min(1, dt * k); S.arfa += (ladeira() - S.arfa) * Math.min(1, dt * k); };
  const C = caminhos(dentro, seguros), { ve } = C, porOnde = (ax, az) => C.porOnde(S.x, S.z, ax, az);
  S.reinicia = () => { Object.assign(S, { fase: 'chao', ang: RUMO, v: 0, vy: 0, rola: 0, voltando: false, perigo: false, motivo: null, tc: 0, quente: 0, lerdo: false }); poe(INICIO); S.arfa = ladeira(); }; S.reinicia();
  /** troca de avião, só com ele parado na pista */
  S.escolhe = (tipo) => { if (S.fase !== 'chao' || !MODELOS[tipo]) return false; M = MODELOS[S.tipo = tipo]; S.reinicia(); return true; };
  S.decola = () => { if (S.fase !== 'chao') return false; S.fase = 'corre'; return true; };
  S.pousa = () => { if (S.fase !== 'ar') return false; S.fase = 'pouso'; S.perna = 0; S.alvo = null; return true; };
  S.arremete = () => { if (S.fase !== 'pouso') return false; S.fase = 'ar'; return true; };
  const cai = (motivo) => { Object.assign(S, { fase: 'caiu', motivo, tc: 0, perigo: false, voltando: false }); return 'bateu'; };
  const vira = (quer, dt) => { S.rola += (quer - S.rola) * Math.min(1, dt * M.rapidez); S.ang += S.rola * M.giro * dt; }, rumoA = (x, z) => volta(Math.atan2(x - S.x, -(z - S.z)) - S.ang);
  const anda = (dt) => { S.x += Math.sin(S.ang) * S.v * dt; S.z -= Math.cos(S.ang) * S.v * dt; }, frente = (k) => [S.x + Math.sin(S.ang) * k, S.z - Math.cos(S.ang) * k];
  // altura que o caminho à frente pede: copas, telhados e postes; voando sozinho, também o morro
  const pede = (sozinho) => { let h = -99; const f = Math.max(1, M.cruza / 13.5); for (const q of [0, 4, 8, 13, 19, 26, 34]) { const k = q * f, a = S.ang + S.rola * M.giro * k / (2 * M.cruza), x = S.x + Math.sin(a) * k, z = S.z - Math.cos(a) * k, c = Math.max(emPe(x, z) + 2.6, sozinho ? base(x, z) + 3.2 : -99); h = Math.max(h, c - Math.max(0, k - 8) * 0.32); } return h; };
  const rampa = (s) => (s < 0 ? yPonta : base(...daPista(s))) + prende((ALVO - s) * DESCIDA, 0, LONGE * DESCIDA);
  S.anda = (dt, { vira: lado = 0, sobe = 0 } = {}) => {
    S.t += dt; S.voltando = S.perigo = S.lerdo = false;
    if (S.fase === 'chao') { S.v = 0; assenta(dt, 6); return null; }
    if (S.fase === 'corre') { S.v += M.acel * dt; poe(S.faixa + S.v * dt); S.ang = RUMO; assenta(dt); if (S.v <= M.sai) return null; S.fase = 'ar'; S.t = 0; S.vy = 0.6; return 'decolou'; }
    if (S.fase === 'caiu') { // despenca girando e fica no chão (ou boiando) até recomeçar
      S.tc += dt; const piso = base(S.x, S.z) - (S.motivo === 'agua' ? 0.12 : 0); if (S.y > piso + 0.02) { S.v *= 1 - Math.min(1, dt * 1.6); S.vy -= 9.8 * dt; anda(dt); S.y = Math.max(base(S.x, S.z) - (S.motivo === 'agua' ? 0.12 : 0), S.y + S.vy * dt); S.arfa += (-1.1 - S.arfa) * Math.min(1, dt * 2.5); S.rola += dt * 2.2; } else { S.y = piso; S.v = S.vy = 0; S.arfa += (-0.32 - S.arfa) * Math.min(1, dt * 8); S.rola += (0.5 - S.rola) * Math.min(1, dt * 8); } S.alt = S.y - piso; return null; }
    if (S.fase === 'freia' || S.fase === 'parado') { // pouso feito por quem pilota
      S.v = Math.max(0, S.v - 5.4 * dt); const a = frente(1.6), b = frente(2); if (emPe(...a) > -99 || molhado(...b) || Math.abs(base(...a) - S.y) > 0.9) S.v = 0; anda(dt); noChao(); assenta(dt); if (S.fase === 'freia' && S.v === 0) { S.fase = 'parado'; return 'parou'; } return null; }
    if (S.fase === 'rola') { // no chão depois do pouso: freia, rola até o lugar da decolagem e dá meia-volta
      const fim = DECOLA - INICIO; if (S.perna === 0) { S.v = Math.max(0, S.v - 5.2 * dt); S.faixa = Math.min(fim, S.faixa + S.v * dt); if (S.v <= 2 || S.faixa >= fim) S.perna = 1; }
      else if (S.perna === 1) { S.v = Math.min(5, S.v + 4 * dt, 0.8 + (fim - S.faixa) * 1.6); S.faixa = Math.min(fim, S.faixa + S.v * dt); if (S.faixa >= fim - 0.02) { S.v = 0; S.perna = 2; S.gira = 0; } }
      else { S.gira = Math.min(1, S.gira + dt / 0.8); S.ang = CHEGA + PI * S.gira; if (S.gira >= 1) { S.reinicia(); return 'pronto'; } }
      [S.x, S.z] = daPista(S.faixa); noChao(); assenta(dt); return null;
    }
    let quer = lado * 0.95 + M.vento * (Math.sin(S.t * 1.9) + 0.6 * Math.sin(S.t * 3.1 + 1)), vy = sobe > 0 ? M.sobe * sobe : M.desce * sobe, vel = M.cruza; S.alt = S.y - base(S.x, S.z);
    if (S.fase === 'pouso') {
      const [s, l] = naPista(S.x, S.z); if (S.perna === 0) { // vai até o começo da rampa, com folga para entrar alinhado
        const [ax, az] = daPista(-LONGE - 20), d = Math.hypot(ax - S.x, az - S.z), topoR = yPonta + LONGE * DESCIDA; S.pensa = (S.pensa || 0) - dt; if (S.pensa <= 0 || !S.alvo) { S.pensa = 0.4; S.alvo = porOnde(ax, az); } quer = prende(rumoA(...S.alvo) * 1.5, -0.95, 0.95); vy = prende(topoR + 2 - S.y, -5, 5); if (d < 20 || s < -45 && Math.abs(l) < 7 && Math.abs(volta(CHEGA - S.ang)) < 0.5 && Math.abs(S.y - rampa(s)) < 5) S.perna = 1; }
      else { const [cx, cz] = daPista(Math.min(s + 17, DECOLA + 40)); quer = prende(rumoA(cx, cz) * 2.4, -0.95, 0.95); vy = prende((rampa(s) - S.y) * 2.2 - (s < ALVO && s > -LONGE + 3 ? DESCIDA * S.v : 0), -7, 4); if (S.alt < 1.6 && s < ALVO) vy = Math.max(vy, -1.4 - S.alt); vel = M.pouso[s > -60 ? 0 : 1]; if (s > 24 && S.alt > 1.4 || s > -14 && Math.abs(l) > 3.2) S.perna = 0; // passou: dá a volta e tenta de novo
        if (S.perna === 1 && S.alt <= 0.06 && s > -1 && s < DECOLA - 13) { Object.assign(S, { fase: 'rola', perna: 0, faixa: s, vy: 0, naPista: true }); noChao(); S.pousos++; return 'pousou'; } }
    } else { // meia-volta perto do limite: vence o comando de quem pilota
      const fora = (S.alt < 9 ? [0, 6, 12] : [0, 14, 28, 40]).some((k) => !dentro(...frente(k * Math.max(1, M.cruza / 12)))); if (fora) { let m = null; for (const [x, z] of seguros) { const d = Math.hypot(x - S.x, z - S.z), c = d + (ve(S.x, S.z, x, z) ? 0 : 400); if (d > 24 && (!m || c < m[0])) m = [c, x, z]; } if (m) { const r = rumoA(m[1], m[2]); S.lado = Math.abs(r) > 2.6 && S.lado ? S.lado : Math.sign(r) || 1; quer = Math.abs(r) < 0.25 ? r * 2 : S.lado * 1.1 * Math.min(1.3, Math.max(1, M.cruza / 13.5)); S.voltando = true; } } else S.lado = 0;
    }
    const sozinho = S.fase === 'pouso' || S.voltando || S.t < M.ajuda; vira(quer, dt);
    if (M.plana && S.fase === 'ar' && S.t >= M.ajuda) { // sem motor: a altura vira velocidade e a velocidade vira altura; o que falta só o ar quente devolve. (No pouso sozinho ele segura a altura, para chegar à pista de qualquer lugar.)
      const q = afunda(S.v, S.rola); S.quente = sustenta(S.x, S.z, S.y); vy = -q + (S.v - M.cruza) * 0.28 + (sobe > 0 ? M.sobe * sobe * prende((S.v - 7.4) / 3, 0, 1) : M.desce * sobe); if (S.v < 7.4) { S.lerdo = true; vy = Math.min(vy, -1.9); } S.v = prende(S.v - 9.8 * (S.vy - S.quente + q) / Math.max(6, S.v) * dt, 5, 25); vy += S.quente;
    } else { S.quente = 0; vel -= S.vy * M.perde; S.v += (vel - S.v) * Math.min(1, dt * 1.4); }
    if (!(S.fase === 'pouso' && S.perna === 1)) { const h = Math.max(pede(sozinho), S.t < M.ajuda && S.t > 0.4 ? y0 + M.alto : -99); if (S.y < h) { if (sozinho) vy = Math.max(vy, Math.min(S.fase === 'ar' && !S.voltando ? M.puxa : 13, (h - S.y) * 3 + 1)); else S.perigo = true; } if (S.y > TETO) vy = Math.min(vy, (TETO - S.y) * 1.5); }
    if (S.fase === 'ar' && S.alt < 3) vy = Math.max(vy, -1.5 - S.alt * 1.3); // colchão de ar
    S.vy += (vy - S.vy) * Math.min(1, dt * (S.fase === 'ar' && S.alt < 3 ? 9 : S.fase === 'ar' ? M.pega : 4.5)); anda(dt); const b = base(S.x, S.z), y = S.y + S.vy * dt; if (S.fase === 'ar' && y < b - 0.7) return cai('copa'); S.y = Math.max(b, y); S.alt = S.y - b; S.arfa += (Math.atan2(S.vy, Math.max(4, S.v)) - S.arfa) * Math.min(1, dt * 6);
    if (S.fase === 'ar' && !sozinho) {
      if (S.y < emPe(S.x, S.z) - 0.5) return cai('copa');
      if (S.alt <= 0.03 && S.vy <= 0.2) { if (molhado(S.x, S.z)) return cai('agua'); if (Math.abs(S.rola) > 0.62) return cai('asa'); const [s, l] = naPista(S.x, S.z); Object.assign(S, { fase: 'freia', vy: 0, pousos: S.pousos + 1, naPista: s > -1 && s < PISTA + 1 && Math.abs(l) < MEIA_AERO + 0.6 }); return 'pousou'; }
    }
    return null;
  };
  return S;
}

/** argolas no ar, na ordem: [x, z, altura]: lagoa, velódromo, Fiec, gramado, mata e de volta à pista */
export const ARGOLAS = [[672, -92, 9], [752, -114, 5], [848, -128, 3], [934, -164, 7], [1036, -142, 12], [1098, -74, 17], [1046, 8, 25], [936, 42, 16], [826, 66, 19], [716, 84, 13]], RAIO = 3.4;
/** a volta do planador é mais curta e vai perdendo altura; a quarta argola fica no alto, dentro do ar quente */
export const ARGOLAS_PLANADOR = [[672, -98, 24], [748, -112, 17], [812, -58, 15], [872, 22, 26], [800, 70, 18], [716, 78, 11]];
/** o aviãozinho passou dentro da argola? (de um passo para o outro) */
export const passou = (a, b, [x, z, y]) => { const dx = b.x - a.x, dy = b.y - a.y, dz = b.z - a.z, L = dx * dx + dy * dy + dz * dz || 1, t = prende(((x - a.x) * dx + (y - a.y) * dy + (z - a.z) * dz) / L, 0, 1); return Math.hypot(a.x + dx * t - x, a.y + dy * t - y, a.z + dz * t - z) < RAIO + 0.5; };

/** mapa de alturas do que está em pé, um valor por metro: triângulos das peças prontas e copas das árvores */
export function criarTopo({ x0, z0, w, h }) {
  const T = new Float32Array(w * h).fill(-99), marca = (i, j, y) => { if (i >= 0 && j >= 0 && i < w && j < h && y > T[j * w + i]) T[j * w + i] = y; };
  return { T, topo: (x, z) => { const i = Math.floor(x - x0), j = Math.floor(z - z0); return i >= 0 && j >= 0 && i < w && j < h ? T[j * w + i] : -99; },
    /** três cantos seguidos por triângulo */
    triangulos(p) { for (let k = 0; k + 8 < p.length; k += 9) { const ax = p[k] - x0, ay = p[k + 1], az = p[k + 2] - z0, bx = p[k + 3] - x0, by = p[k + 4], bz = p[k + 5] - z0, cx = p[k + 6] - x0, cy = p[k + 7], cz = p[k + 8] - z0; marca(Math.floor(ax), Math.floor(az), ay); marca(Math.floor(bx), Math.floor(bz), by); marca(Math.floor(cx), Math.floor(cz), cy);
      const i0 = Math.floor(Math.min(ax, bx, cx)), i1 = Math.floor(Math.max(ax, bx, cx)), j0 = Math.floor(Math.min(az, bz, cz)), j1 = Math.floor(Math.max(az, bz, cz)); if (i1 - i0 < 2 && j1 - j0 < 2) continue; const d = (bz - cz) * (ax - cx) + (cx - bx) * (az - cz); if (Math.abs(d) < 1e-6) { const n = Math.max(i1 - i0, j1 - j0); for (let q = 1; q < n; q++) { marca(Math.floor(ax + (bx - ax) * q / n), Math.floor(az + (bz - az) * q / n), ay + (by - ay) * q / n); marca(Math.floor(bx + (cx - bx) * q / n), Math.floor(bz + (cz - bz) * q / n), by + (cy - by) * q / n); marca(Math.floor(cx + (ax - cx) * q / n), Math.floor(cz + (az - cz) * q / n), cy + (ay - cy) * q / n); } continue; }
      for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const u = ((bz - cz) * (i + 0.5 - cx) + (cx - bx) * (j + 0.5 - cz)) / d, v = ((cz - az) * (i + 0.5 - cx) + (ax - cx) * (j + 0.5 - cz)) / d; if (u >= -0.001 && v >= -0.001 && u + v <= 1.001) marca(i, j, u * ay + v * by + (1 - u - v) * cy); } } },
    copa(x, z, r, y, alt) { const R = r * 0.85; for (let j = Math.floor(z - z0 - R); j <= z - z0 + R; j++) for (let i = Math.floor(x - x0 - R); i <= x - x0 + R; i++) { const d = Math.hypot(i + 0.5 + x0 - x, j + 0.5 + z0 - z) / r; if (d < 0.85 || r < 1) marca(i, j, y + alt * (1 - 0.35 * d * d)); } } };
}
