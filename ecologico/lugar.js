// Onde a pessoa parou: guardado só no aparelho dela. Um lugar estragado, fora do parque ou em cima da água não vale, e o passeio começa na pista.
export const LUGAR_K = 'ecologico-lugar';
export function lerLugar(texto, serve = () => true) { let l; try { l = JSON.parse(texto); } catch { return null; } return l && [l.x, l.z, l.giro].every(Number.isFinite) && serve(l.x, l.z) ? { x: l.x, z: l.z, giro: l.giro } : null; }
