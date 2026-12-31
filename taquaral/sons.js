// Sons do parque: gravações livres (origem e licença em public/taquaral/sons/LICENCAS.md) tocadas conforme onde o corredor está. Um contexto de áudio só para o parque todo
// (kart, skate e bonde usam o mesmo), para o botão de som calar tudo de uma vez.
let X = null, saidaX = null, mudo = false;
export function contexto() { if (!X) { X = new (window.AudioContext || window.webkitAudioContext)(); saidaX = X.createGain(); saidaX.gain.value = mudo ? 0 : 1; saidaX.connect(X.destination); } X.resume?.(); return X; }
export const saida = () => saidaX;

// ─── contas, sem áudio ───
// volume de 0 a 1 pela distância: cheio até `perto`, some em `longe`
export const alcance = (d, perto, longe) => { const k = Math.max(0, Math.min(1, (longe - d) / (longe - perto))); return k * k; };
// lado do som (-1 esquerda, 1 direita) para quem olha no rumo giro (0 = norte, para -z)
export const lado = (dx, dz, giro) => { const d = Math.hypot(dx, dz); return d < 0.5 ? 0 : (dx * Math.cos(giro) + dz * Math.sin(giro)) / d; };
// passada: metros por passo conforme a velocidade (andando ~0,7 m, correndo ~1,2 m)
export const passada = (v) => 0.62 + Math.min(6, v) * 0.11;
export const AVES = [['sabia1', 0.42, 10], ['sabia2', 0.42, 10], ['sabia3', 0.42, 10], ['bemtevi1', 0.5, 9], ['bemtevi2', 0.5, 9], ['bemtevi3', 0.5, 9]]; // [arquivo, volume, raridade]

export function criarSons({ base = '/taquaral/sons/', margem, naGrama, lugares }) {
  const B = {}, laços = []; let c = null, amb = null, abafa = null, fundo = null, folhas = null, agua = null, pad = null, tAve = 2, tPato = 6, anda = 0, tLatido = 0, sorte = 1, ultima = ''; const rnd = () => { sorte = (sorte * 16807 + 11) % 2147483647; return sorte / 2147483647; };
  const carrega = (n) => (B[n] ||= fetch(`${base}${n}.mp3`).then((r) => (r.ok ? r.arrayBuffer() : Promise.reject(new Error(n)))).then((a) => new Promise((ok, no) => { c.decodeAudioData(a, ok, no)?.catch?.(() => {}); })).then((b) => (B[n] = b)).catch(() => (B[n] = 'falta'))), pronto = (n) => { const b = B[n]; if (!b) carrega(n); return b && b !== 'falta' && b.duration ? b : null; };
  const ruido = () => { const b = c.createBuffer(1, c.sampleRate * 4, c.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; const n = c.sampleRate / 4; for (let i = 0; i < n; i++) d[i] = d[i] * (i / n) + d[d.length - n + i] * (1 - i / n); const s = c.createBufferSource(); s.buffer = b; s.loop = true; s.loopEnd = 3.75; return s; };
  const filtro = (tipo, f, q = 0.7) => { const k = c.createBiquadFilter(); k.type = tipo; k.frequency.value = f; k.Q.value = q; return k; }, ganho = (v, para) => { const g = c.createGain(); g.gain.value = v; g.connect(para); return g; }, pan = (para) => { if (!c.createStereoPanner) return null; const p = c.createStereoPanner(); p.connect(para); return p; };
  function liga() {
    try { const novo = !c; c = contexto(); if (!novo) return; } catch { c = null; return; }
    abafa = filtro('lowpass', 18000); abafa.connect(saida()); amb = ganho(1, abafa); // tudo do parque passa pelo filtro: debaixo d'água fica abafado
    { const s = ruido(), h = filtro('highpass', 1400), l = filtro('lowpass', 6500); folhas = ganho(0, amb); s.connect(h).connect(l).connect(folhas); s.start(); } // vento nas folhas
    { const s = ruido(), l = filtro('lowpass', 520, 1.6); agua = ganho(0, amb); s.connect(l).connect(agua); s.start(0, 1.3); } // marola na margem
    { fundo = ganho(0, abafa); const s = ruido(), l = filtro('lowpass', 210, 2); s.connect(l).connect(fundo); s.start(0, 0.7); } // debaixo d'água
    { pad = ganho(0, saida()); const l = filtro('lowpass', 900); l.connect(pad); for (const [f, v] of [[110, 0.5], [164.8, 0.3], [220.6, 0.25], [277.2, 0.16], [329.6, 0.12], [440.7, 0.06]]) { const o = c.createOscillator(), g = ganho(v, l), m = c.createOscillator(), mg = ganho(v * 0.45, g.gain); o.frequency.value = f; m.frequency.value = 0.05 + f % 7 * 0.011; m.connect(mg); o.connect(g); o.start(); m.start(); } } // música calma do planetário
    for (const L of lugares) laços.push({ ...L, g: ganho(0, amb), p: null, prox: 0 }); for (const L of laços) { L.p = pan(L.g) || L.g; carrega(L.arq); } for (const n of ['mergulho', 'bracada', 'passo1', 'passo2', 'grama1', 'grama2']) carrega(n); for (const [n] of AVES) carrega(n);
  }
  // toca uma vez: num ponto do parque ou "aqui"
  function toca(n, { x, z, vol = 1, perto = 4, longe = 60, taxa = 1, direto = false } = {}, J, giro) { const b = pronto(n); if (!b || mudo) return false; let v = vol, l = 0; if (x !== undefined) { const dx = x - J.p.x, dz = z - J.p.z, d = Math.hypot(dx, dz); v *= alcance(d, perto, longe); l = lado(dx, dz, giro) * 0.8; } if (v < 0.004) return false; const s = c.createBufferSource(), g = ganho(v, direto ? saida() : amb), p = pan(g); s.buffer = b; s.playbackRate.value = taxa; if (p) { p.pan.value = l; s.connect(p); } else s.connect(g); s.start(); return true; }
  let JJ = null, GG = 0;
  const api = { liga, get mudo() { return mudo; }, silencia(v) { mudo = v; if (saidaX) saidaX.gain.setTargetAtTime(v ? 0 : 1, X.currentTime, 0.05); },
    mergulho(forca) { if (c && JJ) toca('mergulho', { vol: Math.min(1, 0.35 + forca * 0.5), taxa: 1.18 - Math.min(0.35, forca * 0.22) }, JJ, GG); },
    latido(x, z, i = 0) { if (!c || !JJ || tLatido > 0) return; tLatido = 0.5; api.contagem.latidos++; toca('latido' + (1 + i % 3), { x, z, vol: 0.8, perto: 3, longe: 55, taxa: 0.92 + (i % 4) * 0.08 }, JJ, GG); }, contagem: { aves: 0, passos: 0, bracadas: 0, latidos: 0 }, nivel: () => ({ folhas: folhas?.gain.value, agua: agua?.gain.value, pad: pad?.gain.value, corte: abafa?.frequency.value, lacos: laços.map((L) => [L.arq, +L.g.gain.value.toFixed(3), +(L.p.pan?.value ?? 0).toFixed(2)]), ligado: !!c, estado: c?.state }),
    atualizar(dt, J, giro) {
      JJ = J; GG = giro; if (!c) return; const t = c.currentTime, vai = (p, v, k = 0.4) => p.setTargetAtTime(v, t, k), dentro = J.modo === 'ceu', sub = !dentro && (J.desliza > 0 || (J.merg && J.p.y < -1.3)), forte = J.modo === 'kart' ? 0.35 : 1, m = margem(J.p.x, J.p.z), rajada = 0.55 + 0.45 * Math.sin(t * 0.21) * Math.sin(t * 0.13 + 1.7);
      vai(pad.gain, dentro ? 0.09 : 0, 1.2); vai(amb.gain, dentro ? 0 : forte, 0.5); vai(abafa.frequency, sub ? 420 : 18000, 0.08); vai(fundo.gain, sub ? 0.5 : 0, 0.15); if (dentro) return; vai(folhas.gain, 0.016 + 0.03 * rajada + Math.min(0.03, (J.modo ? 0.5 : 1) * J.v * 0.003), 0.8); vai(agua.gain, alcance(Math.abs(m), 1, 22) * (0.05 + 0.05 * Math.max(0, Math.sin(t * 1.9) * Math.sin(t * 0.7 + 1))), 0.3);
      for (const L of laços) { const dx = L.x - J.p.x, dz = L.z - J.p.z, v = L.vol * alcance(Math.hypot(dx, dz), L.perto, L.longe); vai(L.g.gain, v, 0.35); if (L.p.pan) vai(L.p.pan, lado(dx, dz, giro) * 0.7 * Math.min(1, Math.hypot(dx, dz) / L.perto), 0.12); if (v > 0.002 && t >= L.prox - 0.3) { const b = pronto(L.arq); if (b) { const s = c.createBufferSource(), g = ganho(0, L.p), F = 1.4, i = Math.max(t, L.prox), D = b.duration; s.buffer = b; g.gain.setValueAtTime(0, i); g.gain.linearRampToValueAtTime(1, i + F); g.gain.setValueAtTime(1, i + D - F); g.gain.linearRampToValueAtTime(0, i + D); s.connect(g); s.start(i); L.prox = i + D - F; } } } // laço emendado por cruzamento
      if ((tAve -= dt) < 0) { let k = rnd() * AVES.reduce((s, a) => s + 1 / a[2], 0), a = AVES[0]; for (const q of AVES) if ((k -= 1 / q[2]) < 0) { a = q; break; } if (a[0] === ultima) a = AVES[(AVES.indexOf(a) + 1) % AVES.length]; ultima = a[0]; const ang = rnd() * 6.283, d = 9 + rnd() * 34; if (toca(a[0], { x: J.p.x + Math.sin(ang) * d, z: J.p.z + Math.cos(ang) * d, vol: a[1], perto: 6, longe: 62, taxa: 0.96 + rnd() * 0.08 }, J, giro)) api.contagem.aves++; tAve = 2.5 + rnd() * 6.5; }
      if ((tPato -= dt) < 0) { if (Math.abs(m) < 26) { const ang = rnd() * 6.283; for (let q = 0; q < 6; q++) { const x = J.p.x + Math.sin(ang + q) * 15, z = J.p.z + Math.cos(ang + q) * 15; if (margem(x, z) < -1) { toca(rnd() < 0.5 ? 'pato1' : 'pato2', { x, z, vol: 0.5, perto: 5, longe: 40, taxa: 0.94 + rnd() * 0.12 }, J, giro); break; } } } tPato = 6 + rnd() * 12; }
      tLatido -= dt; if (J.modo) return; if (J.nada && J.v > 0.4) { anda += dt; if (anda > 1.15) { anda = 0; api.contagem.bracadas++; toca('bracada', { vol: 0.28 + rnd() * 0.1, taxa: 0.92 + rnd() * 0.2 }, J, giro); } } else if (!J.noAr && !J.nada && J.v > 0.5) { anda += J.v * dt; if (anda > passada(J.v)) { anda = 0; api.contagem.passos++; toca((naGrama(J.p.x, J.p.z) ? 'grama' : 'passo') + (rnd() < 0.5 ? 1 : 2), { vol: 0.12 + Math.min(0.2, J.v * 0.035), taxa: 0.92 + rnd() * 0.16 }, J, giro); } }
    } };
  return api;
}
