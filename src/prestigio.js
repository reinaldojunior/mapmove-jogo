// Prestígio: após Maestria ★★ em todos os eixos, o jogador pode reiniciar voluntariamente
// o XP (voltando ao Iniciante) em troca de uma estrela permanente de Prestígio.
// Preserva tudo (itens, medalhas, recordes, desafios, coleções). Funções puras (testadas em test/prestigio.test.js).

export const REQUISITO_ESTRELAS = 2; // ★★ em todos os eixos para ativar

// Verifica se o perfil pode ativar o Prestígio (requer estadoMaestria de src/maestria.js)
export function podePrestigiar(estadoMaestria) {
  return estadoMaestria.ritmo.estrelas >= REQUISITO_ESTRELAS &&
         estadoMaestria.res.estrelas >= REQUISITO_ESTRELAS &&
         estadoMaestria.rec.estrelas >= REQUISITO_ESTRELAS;
}

// Ativa o Prestígio: reseta XP para 0, incrementa perfil.prestigio, preserva o resto.
// Os eixos.res e eixos.rec (Maestria Res/Rec) são preservados.
// Maestria Ritmo volta a 0 naturalmente (baseada em XP acima do Elite, que reseta).
export function ativarPrestigio(perfil) {
  const nivel = (perfil.prestigio || 0) + 1;
  return { perfil: { ...perfil, xp: 0, prestigio: nivel }, nivel };
}

// Rótulo visual: "✦", "✦✦", "✦✦✦" (máx 5)
export function rotuloPrestigio(n) {
  if (!n || n <= 0) return '';
  return '✦'.repeat(Math.min(n, 5));
}

// Bônus passivo por nível de Prestígio: +2% de Move$ ganhos por corrida/treino
export function efeitosPrestigio(nivel) {
  return { bonusMove: (nivel || 0) * 0.02 };
}
