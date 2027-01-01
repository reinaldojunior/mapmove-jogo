// Chão do quarteirão a leste da alça: lê as duas grades prontas de public/ecologico/quarteirao.bin (geradas por scripts/ecologico/relevo-do-quarteirao.mjs a partir do satélite; nenhuma altura digitada à mão, fora os platôs anotados lá).
export const FINA = { x0: 580, z0: -470, p: 2.5, nx: 235, nz: 257 }; // 580 a 1165, -470 a 170: tudo onde se anda e o outro lado da avenida
export const LARGA = { x0: 560, z0: -470, p: 10, nx: 79, nz: 74 }; // 560 a 1340, -470 a 260: o fundo
export const TOTAL = FINA.nx * FINA.nz + LARGA.nx * LARGA.nz;
const naGrade = (h, G, x, z) => { const u = Math.max(0, Math.min(G.nx - 1.001, (x - G.x0) / G.p)), v = Math.max(0, Math.min(G.nz - 1.001, (z - G.z0) / G.p)), i = u | 0, j = v | 0, a = u - i, b = v - j, k = j * G.nx + i; return (h[k] * (1 - a) + h[k + 1] * a) * (1 - b) + (h[k + G.nx] * (1 - a) + h[k + G.nx + 1] * a) * b; };
/** buffer do .bin (Int16, centímetros) → função de altura em metros; nos últimos 15 m a grade fina se desfaz na larga, sem degrau */
export const leitor = (F, L) => (buf) => {
  const dentro = (x, z) => { const d = Math.min(x - F.x0 + 15, F.x0 + (F.nx - 1) * F.p - x, z - F.z0, F.z0 + (F.nz - 1) * F.p - z); return Math.max(0, Math.min(1, d / 15)); };
  const q = new Int16Array(buf), n = F.nx * F.nz; if (q.length !== n + L.nx * L.nz) throw new Error('grade de alturas com tamanho errado'); const f = Float32Array.from(q.subarray(0, n), (v) => v / 100), l = Float32Array.from(q.subarray(n), (v) => v / 100);
  return { fina: f, larga: l, alto: (x, z) => { const k = dentro(x, z); return k >= 1 ? naGrade(f, F, x, z) : k <= 0 ? naGrade(l, L, x, z) : naGrade(f, F, x, z) * k + naGrade(l, L, x, z) * (1 - k); } };
};
export const lerAlturas = leitor(FINA, LARGA);
