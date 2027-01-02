// Voo do drone da pista de aeromodelismo do Parque Ecológico: conta pura, sem Three.js (testada em test/ecologicoDrone.test.js). O que se vê (óculos, portais, modelo) está em drone-oculos.js.
// Mesma medida do aviãozinho (voo.js): rumo 0 = norte, cresce para a direita; frente = (sen, −cos); S.y é a altura do parque e S.alt a altura acima do chão ou da água.
// É o modo fácil de um drone de verdade: solta os comandos e ele para no ar. Sensor de chão (não raspa nem molha), cerca eletrônica na beira do quarteirão e botão de voltar sozinho.
import { INICIO, RUMO, TETO, caminhos, naFaixa } from './voo.js';

const PI = Math.PI, volta = (a) => ((a + PI) % (2 * PI) + 2 * PI) % (2 * PI) - PI, prende = (v, a, b) => Math.max(a, Math.min(b, v));
/** a mesma ficha dos aviões, para a tela de escolha. frente, re, sobe e desce em m/s; giro em rad/s; bateria em segundos */
export const DRONE = { nome: 'Drone', sobre: 'Você põe os óculos e vê pela câmera dele. Para no ar, voa baixo e passa em lugar apertado.', notas: { Velocidade: 5, Curva: 5, Subida: 5, Facilidade: 3 }, frente: 26, re: 7, giro: 2.1, sobe: 11, desce: 10, bateria: 240 }; // mais rápido a pedido do dono em 02/01/2027 (era 17 de frente, 6,5 de subida e 5,5 de descida)
export const BASE = naFaixa(INICIO), FRACA = 0.25, VOLTA_SOZINHO = 0.12, BATE = 4.5; // BATE: acima disso (m/s) o toque derruba; abaixo ele só rebate
const BAIXO = 0.45, FOLGA = 4; // altura mínima segurada pelo sensor; folga da volta sozinho por cima de tudo

/** dentro, base, molhado, topo e seguros: como no aviãozinho; bate(x, y, z) = encostou em parede, poste, tronco ou copa */
export function criarDrone({ dentro = () => true, base = () => 0, molhado = () => false, topo = () => -99, bate = () => false, seguros = [naFaixa(20)] } = {}) {
  const M = DRONE, S = { tipo: 'drone', fase: 'chao', x: 0, y: 0, z: 0, alt: 0, ang: RUMO, v: 0, vx: 0, vy: 0, vz: 0, gira: 0, rola: 0, arfa: 0, t: 0, tc: 0, bateria: 1, sinal: 1, voltando: false, perigo: false, motivo: null, toque: 0, pousos: 0, gasto: 1, insiste: 0, rumoV: 0 }, { porOnde } = caminhos(dentro, seguros);
  S.reinicia = () => { [S.x, S.z] = BASE; Object.assign(S, { fase: 'chao', ang: RUMO, v: 0, vx: 0, vy: 0, vz: 0, gira: 0, rola: 0, arfa: 0, t: 0, tc: 0, bateria: 1, sinal: 1, voltando: false, perigo: false, motivo: null, toque: 0, alt: 0 }); S.y = base(S.x, S.z); }; S.reinicia();
  /** para a corrida (drone-corrida.js): pousado numa vaga da largada, parado no ar num ponto (volta do último portal) e derrubado de propósito */
  S.vaga = (x, z) => { S.reinicia(); S.x = x; S.z = z; S.y = base(x, z); }; S.noAr = (x, y, z, ang) => { const { t, bateria } = S; S.reinicia(); Object.assign(S, { x, y, z, ang, t, bateria, fase: 'ar', alt: y - base(x, z) }); }; S.derruba = () => S.fase === 'ar' && !!cai('batida');
  S.decola = () => { if (S.fase !== 'chao' && S.fase !== 'parado') return false; S.fase = 'sobe'; S.y0 = S.y; return true; };
  S.pousa = () => { if (S.fase !== 'ar') return false; S.fase = 'volta'; S.pensa = 0; return true; }; // volta sozinho para a pista
  S.arremete = () => { if (S.fase !== 'volta' || S.bateria <= VOLTA_SOZINHO) return false; S.fase = 'ar'; return true; };
  const cai = (motivo) => { Object.assign(S, { fase: 'caiu', motivo, tc: 0, perigo: false, voltando: false }); return 'bateu'; };
  const velocidade = (tx, tz, dt, k = 1.6) => { const f = [Math.sin(S.ang), -Math.cos(S.ang)], ax = prende((tx - S.vx) * k, -22, 22), az = prende((tz - S.vz) * k, -22, 22); S.vx += ax * dt; S.vz += az * dt; S.v = Math.hypot(S.vx, S.vz); const e = Math.min(1, dt * 6), lado = ax * f[1] * -1 + az * f[0], pra = ax * f[0] + az * f[1]; S.rola += (prende(lado * 0.04, -0.62, 0.62) - S.rola) * e; S.arfa += (prende(-pra * 0.02 - (S.vx * f[0] + S.vz * f[1]) * 0.0115, -0.55, 0.4) - S.arfa) * e; }; // inclina para onde está sendo empurrado, como um drone
  const limites = () => { const d = Math.hypot(S.x - BASE[0], S.z - BASE[1]), b = [0, 1, 2, 3].some((i) => !dentro(S.x + Math.sin(i * PI / 2) * 14, S.z - Math.cos(i * PI / 2) * 14)); S.sinal = prende(1 - Math.max(0, d - 180) / 640 - (b ? 0.16 : 0), 0.3, 1); };
  /** um passo. frente, vira e sobe de −1 a 1. Devolve decolou, pousou, bateu, tocou, fraca (bateria) ou sozinho (voltando por falta de bateria) */
  S.anda = (dt, { frente = 0, vira = 0, sobe = 0 } = {}) => {
    S.t += dt; S.voltando = S.perigo = false; S.toque = Math.max(0, S.toque - dt); if (S.fase === 'chao' || S.fase === 'parado') { S.v = S.vx = S.vy = S.vz = S.gira = 0; S.rola *= 1 - Math.min(1, dt * 8); S.arfa *= 1 - Math.min(1, dt * 8); return null; }
    if (S.fase === 'caiu') { S.tc += dt; const piso = base(S.x, S.z) - (molhado(S.x, S.z) ? 0.05 : 0); if (S.y > piso + 0.02) { S.vy -= 9.8 * dt; S.x += S.vx * dt * 0.3; S.z += S.vz * dt * 0.3; S.y = Math.max(piso, S.y + S.vy * dt); S.rola += dt * 4.4; S.arfa += dt * 1.6; } else { S.v = S.vx = S.vy = S.vz = 0; S.y = piso; S.rola += (0.5 - S.rola) * Math.min(1, dt * 9); S.arfa += (-0.25 - S.arfa) * Math.min(1, dt * 9); } S.alt = S.y - piso; return null; }
    const antes = S.bateria; S.bateria = Math.max(0.01, S.bateria - dt * S.gasto / M.bateria); limites();
    if (S.fase === 'sobe') { S.vy += (prende((S.y0 + 2.2 - S.y) * 2.4, 0, 2.6) - S.vy) * Math.min(1, dt * 5); S.y += S.vy * dt; S.alt = S.y - base(S.x, S.z); velocidade(0, 0, dt); if (S.y < S.y0 + 1.9) return null; S.fase = 'ar'; return 'decolou'; }
    if (S.fase === 'volta') { // sobe até ficar acima de tudo o que há no caminho, vai reto e desce na pista
      const d = Math.hypot(BASE[0] - S.x, BASE[1] - S.z); S.pensa -= dt; if (S.pensa <= 0) { S.pensa = 0.4; S.via = d < 3 ? BASE : porOnde(S.x, S.z, ...BASE); const [a, b] = S.via, L = Math.hypot(a - S.x, b - S.z), n = Math.ceil(L / 1.4) || 1; let h = base(...BASE) + 3; for (let i = 0; i <= n; i++) { const x = S.x + (a - S.x) * i / n, z = S.z + (b - S.z) * i / n; for (const [u, v] of [[0, 0], [1.4, 0], [-1.4, 0], [0, 1.4], [0, -1.4]]) h = Math.max(h, topo(x + u, z + v) + FOLGA, base(x + u, z + v) + FOLGA); } S.segura = h; }
      const [a, b] = S.via, dx = a - S.x, dz = b - S.z, l = Math.hypot(dx, dz) || 1, perto = d < 1.3, vel = perto ? Math.min(1.2, d * 2) : S.y < S.segura - 0.6 ? 0 : prende(d * 0.7, 1.2, 18), vy = perto ? -prende((S.y - base(...BASE)) * 0.9, 0.5, 4) : prende((S.segura - S.y) * 1.6, -4, M.sobe);
      S.gira = prende(volta((perto ? RUMO : Math.atan2(dx, -dz)) - S.ang) * 2.2, -1.8, 1.8); S.ang += S.gira * dt; velocidade(dx / l * vel, dz / l * vel, dt, 2.2); S.vy += (vy - S.vy) * Math.min(1, dt * 4); S.x += S.vx * dt; S.z += S.vz * dt; const c = base(S.x, S.z); S.y = Math.max(c, S.y + S.vy * dt); S.alt = S.y - c; if (!perto || S.alt > 0.04) return null; S.pousos++; S.reinicia(); return 'pousou'; }
    // ─── no ar, com quem joga no comando ───
    S.gira += (vira * M.giro - S.gira) * Math.min(1, dt * 7); S.ang += S.gira * dt; const quer = frente > 0 ? frente * M.frente : frente * M.re, f = [Math.sin(S.ang), -Math.cos(S.ang)]; velocidade(f[0] * quer, f[1] * quer, dt, quer * (S.vx * f[0] + S.vz * f[1]) < 0 || Math.abs(quer) < S.v * 0.7 ? 2.6 : 1.7);
    const rumoV = Math.abs(sobe) > 0.5 ? Math.sign(sobe) : 0; S.insiste = rumoV && rumoV === S.rumoV ? Math.min(1, S.insiste + dt / 0.45) : 0; S.rumoV = rumoV; // toque curto sobe ou desce pouco, para acertar o portal; segurando, vai a toda
    let vy = (sobe > 0 ? sobe * M.sobe : sobe * M.desce) * (0.6 + 0.4 * S.insiste); const aqui = base(S.x, S.z), pousando = sobe < -0.3 && S.v < 2.5 && !molhado(S.x, S.z); S.alt = S.y - aqui;
    if (!pousando) { let c = aqui; for (const k of [0.15, 0.35, 0.6]) { const b = base(S.x + S.vx * k, S.z + S.vz * k); if (b < S.y + 0.7 + k * 3) c = Math.max(c, b); } const falta = c + BAIXO - S.y; if (falta > 0) vy = Math.max(vy, falta * 6); else if (vy < 0) vy = Math.max(vy, falta * 3.2); } else if (S.alt < 1.5) vy = Math.max(vy, -0.5 - S.alt);
    if (S.y > TETO) vy = Math.min(vy, (TETO - S.y) * 1.5); S.vy += (vy - S.vy) * Math.min(1, dt * (S.alt < 2.5 ? 9 : 5));
    let nx = S.x + S.vx * dt, nz = S.z + S.vz * dt; if (!dentro(nx, nz)) { S.voltando = true; if (dentro(nx, S.z)) { nz = S.z; S.vz = 0; } else if (dentro(S.x, nz)) { nx = S.x; S.vx = 0; } else { nx = S.x; nz = S.z; S.vx = S.vz = 0; } } // cerca eletrônica: escorrega pela beira
    const ny = S.y + S.vy * dt, c = base(nx, nz), forte = Math.hypot(S.vx, S.vy, S.vz), muro = c - ny > 0.7, n = Math.ceil(forte * dt / 0.3) || 1; let pegou = false; for (let i = 1; i <= n && !pegou; i++) { const k = i / n; pegou = bate(S.x + (nx - S.x) * k, S.y + (ny - S.y) * k, S.z + (nz - S.z) * k); } // confere o caminho de 30 em 30 cm: depressa assim, daria para pular por cima de um tronco
    if (muro || pegou && !bate(S.x, S.y, S.z)) { if (forte > BATE) return cai('batida'); S.vx *= -0.5; S.vz *= -0.5; S.vy = bate(S.x, ny, S.z) ? -S.vy * 0.5 : S.vy; if (S.toque > 0) return null; S.toque = 0.5; return 'tocou'; }
    S.x = nx; S.z = nz; S.y = Math.max(c, ny); S.alt = S.y - c; S.perigo = S.v > 3 && [0.35, 0.6, 0.9].some((k) => bate(S.x + S.vx * k, S.y + S.vy * k, S.z + S.vz * k));
    if (pousando && S.alt <= 0.04) { S.pousos++; if (Math.hypot(S.x - BASE[0], S.z - BASE[1]) < 4) S.reinicia(); else Object.assign(S, { fase: 'parado', v: 0, vx: 0, vy: 0, vz: 0 }); return 'pousou'; }
    if (S.bateria <= VOLTA_SOZINHO) { S.pousa(); return 'sozinho'; } return antes > FRACA && S.bateria <= FRACA ? 'fraca' : null;
  };
  return S;
}

/** a volta dos portais: [x, z, altura do meio acima do chão ou da água]: pista, lagoa rente à água, velódromo, terreiro, gramado, por cima da mata e de volta à pista */
export const PORTAIS = [[679, -36, 2.3], [676, -80, 2.4], [712, -109, 2.2], [770, -119, 2.2], [838, -131, 2.2], [906, -160, 2.4], [968, -188, 2.6], [1028, -160, 3.4], [1052, -138, 2.6], [1022, -114, 3.4], [1005, -103, 3.4], [950, -46, 2.4], [905, 18, 2.4], [806, 52, 17], [713, 66, 6], [692, 32, 2.4]], VAO = 3.6;
/** passou por dentro do portal? a e b = de um passo para o outro; o portal é um quadrado de VAO de lado, com meio metro de perdão */
export const passouPortal = (a, b, [x, y, z]) => { const dx = b.x - a.x, dy = b.y - a.y, dz = b.z - a.z, L = dx * dx + dy * dy + dz * dz || 1, t = prende(((x - a.x) * dx + (y - a.y) * dy + (z - a.z) * dz) / L, 0, 1); return Math.hypot(a.x + dx * t - x, a.z + dz * t - z) < VAO / 2 + 0.5 && Math.abs(a.y + dy * t - y) < VAO / 2 + 0.5; };

/** o que está em pé, em caixinhas de 1 m por 1 m por 50 cm: dá para passar por baixo de um telhado ou entre dois prédios. chao = altura do chão (o que fica a menos de 60 cm dele não conta) */
export function criarCaixinhas({ x0, z0, w, h, y0 = -12, chao }) {
  const A = new Uint32Array(w * h * 3), C = new Float32Array(w * h).fill(NaN); let feitos = 0;
  const marca = (x, y, z) => { const i = Math.floor(x - x0), j = Math.floor(z - z0), k = Math.floor((y - y0) * 2); if (i < 0 || j < 0 || i >= w || j >= h || k < 0 || k > 95) return; const c = j * w + i; let b = C[c]; if (b !== b) b = C[c] = chao(x0 + i + 0.5, z0 + j + 0.5); if (y < b + 0.6) return; A[c * 3 + (k >> 5)] |= 1 << (k & 31); };
  return { get feitos() { return feitos; }, cheia: (x, y, z) => { const i = Math.floor(x - x0), j = Math.floor(z - z0), k = Math.floor((y - y0) * 2); return i >= 0 && j >= 0 && i < w && j < h && k >= 0 && k < 96 && (A[(j * w + i) * 3 + (k >> 5)] >>> (k & 31) & 1) === 1; },
    /** três cantos seguidos por triângulo; cada um é coberto de pontos a menos de meio metro */
    triangulos(p) { for (let q = 0; q + 8 < p.length; q += 9) { feitos++; const ax = p[q], ay = p[q + 1], az = p[q + 2], ux = p[q + 3] - ax, uy = p[q + 4] - ay, uz = p[q + 5] - az, vx = p[q + 6] - ax, vy = p[q + 7] - ay, vz = p[q + 8] - az, n = Math.ceil(Math.max(Math.hypot(ux, uy, uz), Math.hypot(vx, vy, vz), Math.hypot(ux - vx, uy - vy, uz - vz)) / 0.45) || 1; for (let i = 0; i <= n; i++) for (let j = 0; i + j <= n; j++) marca(ax + (ux * i + vx * j) / n, ay + (uy * i + vy * j) / n, az + (uz * i + vz * j) / n); } } };
}

const PE = { mata: 0.38, sibipiruna: 0.34, tipuana: 0.48, mangueira: 0.2, larga: 0.28 }; // onde a copa começa, em parte da altura (vegetacao.js)
/** troncos e copas: [x, z, raio, altura, , , espécie]. A copa é um ovo um pouco menor que a folhagem: raspar na ponta das folhas não derruba */
export function criarArvores(lista, alto) {
  const Q = new Map(), T = 12, de = (x, z) => Math.floor(x / T) * 4096 + Math.floor(z / T); for (const [x, z, r, h, , , nome] of lista) { const y = alto(x, z), pe = h * (PE[nome] ?? 0.33), o = { x, z, r: r * 0.8, y, meio: y + (h + pe) / 2, meia: (h - pe) / 2 * 0.9, tronco: r > 2.4 ? 0.34 : 0.2, pe: y + pe }; for (let a = Math.floor((x - r) / T); a <= Math.floor((x + r) / T); a++) for (let b = Math.floor((z - r) / T); b <= Math.floor((z + r) / T); b++) { const k = a * 4096 + b; if (!Q.has(k)) Q.set(k, []); Q.get(k).push(o); } }
  return (x, y, z) => { const L = Q.get(de(x, z)); if (!L) return false; for (const o of L) { const d = Math.hypot(x - o.x, z - o.z); if (d > o.r) continue; if (d < o.tronco && y > o.y && y < o.meio) return true; if ((d / o.r) ** 2 + ((y - o.meio) / o.meia) ** 2 < 1) return true; } return false; };
}
