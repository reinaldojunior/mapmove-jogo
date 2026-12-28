// Volta do bondinho: junta os três trechos do mapa aberto num anel só e move o bonde por ele. Sem Three.js no movimento, para dar para testar.
import * as THREE from 'three';

export const PASSO = 0.5, VEL = 7.5, VMAX = 11, FREIO = 1.1, MEIO = 4.3, LADO = 1.18; // passo da tabela (m), velocidades (m/s), freada (m/s²), meio comprimento e meia largura do carro
export const PARADAS = [['Estação do Bondinho', 440, -347, 16], ['Parada Caravela', 700, -278, 11], ['Parada das Piscinas', -300, 28, 11], ['Parada Planetário', -492, -24, 11], ['Parada Portão 2', -88, -200, 11]];

export function anelDoBonde(P) {
  const L = P.D.linha.filter((o) => o.t.railway), curva = (o) => new THREE.CatmullRomCurve3(o.p.map(([x, z]) => new THREE.Vector3(x, 0, z)), false, 'centripetal'), acha = (a, b) => L.find((o) => Math.hypot(o.p[0][0] - a, o.p[0][1] - b) < 3);
  const A = acha(455, -342.8), B = acha(-461.6, -255.5), C = acha(-519.1, -63.3); if (!A || !B || !C) return null; const bruto = [];
  const poe = (c, de = 0) => { const n = Math.ceil(c.getLength() * 4); for (let i = Math.round(n * de); i <= n; i++) { const p = c.getPointAt(i / n); bruto.push([p.x, p.z]); } }, cB = curva(B), junta = C.p.at(-1); let k = 0, m = 1e9; for (let i = 0; i <= 2000; i++) { const p = cB.getPointAt(i / 2000), d = Math.hypot(p.x - junta[0], p.z - junta[1]); if (d < m) { m = d; k = i / 2000; } }
  poe(curva(A)); poe(curva(C)); poe(cB, k); const s = [0]; for (let i = 1; i < bruto.length; i++) s.push(s[i - 1] + Math.hypot(bruto[i][0] - bruto[i - 1][0], bruto[i][1] - bruto[i - 1][1]));
  const total = s.at(-1), N = Math.round(total / PASSO), X = new Float64Array(N), Z = new Float64Array(N); for (let i = 0, j = 0; i < N; i++) { const q = i / N * total; while (j < s.length - 2 && s[j + 1] < q) j++; const t = (q - s[j]) / (s[j + 1] - s[j] || 1); X[i] = bruto[j][0] + (bruto[j + 1][0] - bruto[j][0]) * t; Z[i] = bruto[j][1] + (bruto[j + 1][1] - bruto[j][1]) * t; }
  const passo = total / N, em = (q) => { q = ((q / passo) % N + N) % N; const i = Math.floor(q), j = (i + 1) % N, t = q - i; return [X[i] + (X[j] - X[i]) * t, Z[i] + (Z[j] - Z[i]) * t]; };
  // o carro se apoia nos dois eixos: por isso o rumo muda macio até nas emendas
  const carro = (q) => { const [a, b] = em(q + 1.7), [c, d] = em(q - 1.7), l = Math.hypot(a - c, b - d); return { x: (a + c) / 2, z: (b + d) / 2, tx: (a - c) / l, tz: (b - d) / l }; };
  const perto = (x, z) => { let b = 0, m = 1e18; for (let i = 0; i < N; i++) { const d = (X[i] - x) ** 2 + (Z[i] - z) ** 2; if (d < m) { m = d; b = i; } } return [b * passo, Math.sqrt(m)]; };
  const grade = new Set(); for (let i = 0; i < N; i++) grade.add(Math.round(X[i] / 8) + ',' + Math.round(Z[i] / 8)); const longe = (x, z) => { const a = Math.round(x / 8), b = Math.round(z / 8); for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) if (grade.has(a + i + ',' + (b + j))) return false; return true; };
  return { total, em, carro, perto, livre: (x, z, r) => longe(x, z) || perto(x, z)[1] > r };
}

// movimento: anda sozinho, para em cada estação; quem está a bordo acelera e freia. paradas: posições (m) ao longo do anel
export function criarMovimento(total, paradas) {
  const M = { s: 0, v: 0, parado: 0, em: -1, ultima: -1, desce: false, freando: false }, falta = (de, ate) => ((ate - de) % total + total) % total;
  M.falta = falta; M.proxima = () => { let k = 0; paradas.forEach((p, i) => { const d = falta(M.s, p); if (i !== M.ultima && d < falta(M.s, paradas[k === M.ultima ? (k + 1) % paradas.length : k])) k = i; }); if (k === M.ultima) k = (k + 1) % paradas.length; return k; };
  M.anda = (dt, { bordo = false, fy = 0, obstaculo = false } = {}) => {
    if (M.ultima >= 0 && falta(paradas[M.ultima], M.s) > 6 && falta(paradas[M.ultima], M.s) < total - 6) M.ultima = -1;
    if (M.parado > 0) { M.v = 0; M.parado -= dt; if (bordo && fy > 0.3) M.parado = Math.min(M.parado, 0); if (M.parado <= 0) { M.parado = 0; M.em = -1; } return M; }
    const k = M.proxima(), d = falta(M.s, paradas[k]), corre = bordo && fy > 0.3; let alvo = bordo ? (corre ? VMAX : fy < -0.3 || M.desce ? 0 : VEL) : VEL; if (obstaculo) alvo = 0;
    if (!corre || M.v * M.v < 2 * FREIO * d + 1) { const deve = !corre && d < 90; if (deve) alvo = Math.min(alvo, Math.sqrt(2 * FREIO * 0.85 * Math.max(0, d - 0.04)) + 0.05); }
    M.freando = alvo < M.v - 0.05; M.v = M.freando ? Math.max(alvo, M.v - (obstaculo ? 4 : corre ? 1 : 1.9) * dt) : Math.min(alvo, M.v + 0.95 * dt);
    if (!corre && d < 0.35 && M.v < 0.9) { M.s = paradas[k]; M.v = 0; M.parado = bordo ? 7 : 16; M.em = M.ultima = k; return M; }
    M.s = (M.s + M.v * dt) % total; return M;
  };
  return M;
}
