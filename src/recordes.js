// ─── Recordes pessoais ────────────────────────────────────────────────────────
// Armazenados em perfil.recordes[chave] = { tempo_s, pace_spm, data, corridas, anterior, fantasmaId }

export function chave(provaSlug, rotulo) {
  return rotulo ? `${provaSlug}/${rotulo}` : 'treino';
}

// Atualiza perfil.recordes se tempo_s for novo melhor.
// Retorna { melhorou, diff_s, anterior }:
//   melhorou=true  → diff_s = quanto melhorou (anterior − novo), null se primeiro recorde
//   melhorou=false → diff_s = quanto ficou atrás (atual − recorde)
export function registrarResultado(perfil, chaveRec, tempo_s, pace_spm, data) {
  if (!perfil.recordes) perfil.recordes = {};
  const atual = perfil.recordes[chaveRec];
  const dia = data || new Date().toISOString().slice(0, 10);
  const melhorou = !atual || tempo_s < atual.tempo_s;
  if (melhorou) {
    const anterior = atual
      ? { tempo_s: atual.tempo_s, pace_spm: atual.pace_spm || null, data: atual.data }
      : null;
    perfil.recordes[chaveRec] = {
      tempo_s,
      pace_spm: pace_spm || null,
      data: dia,
      corridas: (atual?.corridas || 0) + 1,
      anterior,
      fantasmaId: null, // o fantasma antigo é o do recorde anterior: "Desafiar meu recorde" corria contra o tempo velho
    };
    return { melhorou: true, diff_s: anterior ? anterior.tempo_s - tempo_s : null, anterior };
  } else {
    perfil.recordes[chaveRec] = { ...atual, corridas: (atual.corridas || 0) + 1 };
    return { melhorou: false, diff_s: tempo_s - atual.tempo_s, anterior: null };
  }
}

export function lerRecorde(perfil, chaveRec) {
  return perfil?.recordes?.[chaveRec] || null;
}

export function todosRecordes(perfil) {
  if (!perfil?.recordes) return [];
  return Object.entries(perfil.recordes).map(([c, v]) => ({ chave: c, ...v }));
}

// Associa o ID do fantasma ao recorde (para o botão "Desafiar meu recorde").
// tempo_s (se vier): só associa se o recorde ainda for o dessa corrida.
export function salvarFantasmaNoRecorde(perfil, chaveRec, fantasmaId, tempo_s = null) {
  if (!perfil?.recordes?.[chaveRec] || (tempo_s != null && perfil.recordes[chaveRec].tempo_s !== tempo_s)) return;
  perfil.recordes[chaveRec] = { ...perfil.recordes[chaveRec], fantasmaId };
}

// diff_s > 0 = melhora. Retorna string como "−1:23" ou "−45s".
export function formatarMelhora(diff_s) {
  if (!diff_s || diff_s <= 0) return null;
  const s = Math.round(diff_s);
  const m = Math.floor(s / 60), sec = s % 60;
  return m > 0 ? `−${m}:${String(sec).padStart(2, '0')}` : `−${sec}s`;
}
