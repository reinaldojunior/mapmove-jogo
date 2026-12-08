// Competição nivelada: divisões, rival e pace do pelotão por nível.

// XP mínimo de cada divisão (calculado de NIVEIS em perfil.js; manter em sincronia se mudar a progressão)
const XP_DIVISAO = [0, 1322, 3867, 10195, 31730];
export const NOMES_DIVISAO = ['Iniciante', 'Intermediário', 'Avançado', 'Sub-elite', 'Elite'];

// índice da divisão (0–4) a partir do XP total
export function divisaoPorXp(xp) {
  let d = 0;
  for (let i = 1; i < XP_DIVISAO.length; i++) if ((xp || 0) >= XP_DIVISAO[i]) d = i;
  return d;
}

// pace (s/km) [min, max] de cada divisão — faixa real de competidores
export const PACE_DIVISAO = [
  [360, 480], // Iniciante:     6:00–8:00
  [315, 360], // Intermediário: 5:15–6:00
  [270, 315], // Avançado:      4:30–5:15
  [225, 270], // Sub-elite:     3:45–4:30
  [180, 225], // Elite:         3:00–3:45
];

// limites de pace para o pelotão da divisão do jogador
export function limitesNPC(indDivisao) {
  const [min, max] = PACE_DIVISAO[Math.min(indDivisao, PACE_DIVISAO.length - 1)];
  return { min, max };
}

// rival: quem está imediatamente acima de "eu" na lista (posicao − 1)
export function encontrarRival(lista) {
  const euIdx = lista.findIndex((r) => r.eu);
  if (euIdx <= 0) return null;
  return lista[euIdx - 1];
}
