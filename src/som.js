// Sons da corrida (Web Audio): os mesmos arquivos do simulador de percurso do Portal,
// mais os passos sintetizados aqui. Tudo só começa depois de um toque, como exigem os navegadores.

const ARQUIVOS = { largada: 'corneta-largada', voz: 'voz-conseguimos', torcida: 'torcida', fogos: 'fogos', resp: 'respiracao', carro: 'carro-drift' };

export function criarSom() {
  const S = { ctx: null, master: null, buf: {}, carregando: null, resp: null, respGain: null, torc: null, torcGain: null, ruido: null, ligado: true };

  function iniciar() {
    if (!S.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      // iPhone (Safari 17+): toca como mídia mesmo com a chave de silencioso
      try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch { /* sem suporte */ }
      S.ctx = new AC();
      S.master = S.ctx.createGain(); S.master.gain.value = S.ligado ? 1 : 0; S.master.connect(S.ctx.destination);
      S.respGain = S.ctx.createGain(); S.respGain.gain.value = 0; S.respGain.connect(S.master);
      S.torcGain = S.ctx.createGain(); S.torcGain.gain.value = 0; S.torcGain.connect(S.master);
      S.carroGain = S.ctx.createGain(); S.carroGain.gain.value = 0; S.carroGain.connect(S.master);
      // ruído curto para os passos
      const n = Math.floor(S.ctx.sampleRate * 0.09);
      S.ruido = S.ctx.createBuffer(1, n, S.ctx.sampleRate);
      const d = S.ruido.getChannelData(0);
      for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 3);
      // iPhone: destrava o áudio tocando algo ainda dentro do toque
      const z = S.ctx.createBufferSource(); z.buffer = S.ctx.createBuffer(1, 1, 22050); z.connect(S.ctx.destination); z.start(0);
    }
    if (S.ctx.state !== 'running') S.ctx.resume().catch(() => {});
    S.carregando ??= Promise.all(Object.entries(ARQUIVOS).map(async ([k, f]) => {
      try { const r = await fetch(`/som/${f}.mp3`); S.buf[k] = await S.ctx.decodeAudioData(await r.arrayBuffer()); } catch { /* sem o arquivo */ }
    }));
  }

  function tocar(k, vol = 1, depois = 0) {
    const b = S.buf[k];
    if (!S.ctx || !b) return;
    const src = S.ctx.createBufferSource(), g = S.ctx.createGain();
    g.gain.value = vol; src.buffer = b;
    src.connect(g).connect(S.master); src.start(S.ctx.currentTime + depois);
  }

  // loop sem emenda (os MP3 têm ~50 ms de silêncio nas pontas)
  function loop(k, destino) {
    const b = S.buf[k];
    if (!b) return null;
    const src = S.ctx.createBufferSource();
    src.buffer = b; src.loop = true; src.loopStart = 0.05; src.loopEnd = b.duration - 0.05;
    src.connect(destino); src.start(S.ctx.currentTime, 0.05);
    return src;
  }

  // um passo: estalo de ruído filtrado; na calçada soa mais grave. `calcada` = true/false (como sempre) ou o nome da
  // superfície da prova na terra: 'terra', 'madeira', 'asfalto' ou 'capim'
  function passo(calcada = false) {
    if (!S.ctx || !S.ruido || S.ctx.state !== 'running') return;
    if (calcada === 'terra' || calcada === 'madeira' || calcada === 'capim') return passoNaFazenda(calcada);
    const t = S.ctx.currentTime;
    const src = S.ctx.createBufferSource(), f = S.ctx.createBiquadFilter(), g = S.ctx.createGain();
    src.buffer = S.ruido; src.playbackRate.value = 0.9 + Math.random() * 0.2;
    f.type = 'bandpass'; f.frequency.value = calcada === true ? 520 : 900 + Math.random() * 200; f.Q.value = 1.1;
    g.gain.value = 0.16 + Math.random() * 0.05;
    src.connect(f).connect(g).connect(S.master); src.start(t);
  }

  // ─── fazenda (Corrida Rústica): tudo sintetizado aqui, sem arquivo ───
  // ruído filtrado curto: o tijolo dos passos, cascos, lama e galinhas
  function ruidoFiltrado(t, tipo, freq, q, ganho, dur, destino = S.master) {
    const src = S.ctx.createBufferSource(), f = S.ctx.createBiquadFilter(), g = S.ctx.createGain();
    src.buffer = S.ruido; src.playbackRate.value = 0.9 + Math.random() * 0.2;
    f.type = tipo; f.frequency.value = freq; f.Q.value = q;
    g.gain.setValueAtTime(ganho, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(f).connect(g).connect(destino); src.start(t); src.stop(t + dur + 0.02);
  }
  // nota com o tom indo de f0 a f1 em `dur` segundos
  function nota(t, tipo, f0, f1, dur, ganho, { ataque = 0.005, destino = S.master, filtro = null } = {}) {
    const o = S.ctx.createOscillator(), g = S.ctx.createGain();
    o.type = tipo; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(1, f1), t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(ganho, t + ataque); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    let saida = o.connect(g);
    if (filtro) saida = saida.connect(filtro);
    saida.connect(destino); o.start(t); o.stop(t + dur + 0.02);
    return o;
  }
  const pronto = () => S.ctx && S.ruido && S.ctx.state === 'running';

  function passoNaFazenda(sup) {
    const t = S.ctx.currentTime, tom = 0.92 + Math.random() * 0.16;
    if (sup === 'terra') { // terra batida com pedrisco
      ruidoFiltrado(t, 'bandpass', 700 * tom, 0.7, 0.13, 0.08);
      ruidoFiltrado(t + 0.005, 'highpass', 2500, 0.7, 0.04, 0.02);
    } else if (sup === 'madeira') { // tábua oca da ponte
      nota(t, 'sine', 150 * tom, 95 * tom, 0.11, 0.22);
      ruidoFiltrado(t, 'bandpass', 450 * tom, 3, 0.22, 0.06);
    } else ruidoFiltrado(t, 'lowpass', 600, 0.7, 0.08, 0.07); // capim
  }

  // cascos do cavalo batedor: três batidas por passada; chamado a cada quadro, agenda as próximas (vol 0 desliga)
  function cascos(vol, ritmo = 1) {
    if (!pronto()) return;
    const t = S.ctx.currentTime;
    if (!(vol > 0.001)) { S.cascos = null; return; }
    S.cascos ||= { prox: t + 0.02 };
    const periodo = 1 / (2.1 * Math.max(0.3, ritmo));
    if (S.cascos.prox < t) S.cascos.prox = t + 0.02;
    while (S.cascos.prox < t + 0.12) {
      for (const dt of [0, 0.07, 0.14]) {
        ruidoFiltrado(S.cascos.prox + dt, 'bandpass', 380, 1.5, 0.5 * vol, 0.04);
        nota(S.cascos.prox + dt, 'sine', 120, 110, 0.03, 0.35 * vol);
      }
      S.cascos.prox += periodo;
    }
  }

  // motor do trator: "puc-puc" grave em loop; o volume segue a distância (0 desliga)
  function trator(vol) {
    if (!pronto()) return;
    const t = S.ctx.currentTime;
    if (vol > 0.001 && !S.trator) {
      const g = S.ctx.createGain(); g.gain.value = 0; g.connect(S.master);
      const f = S.ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 380;
      const am = S.ctx.createGain(); am.gain.value = 0.6; // modulado a 11 Hz
      const a = S.ctx.createOscillator(); a.type = 'sawtooth'; a.frequency.value = 48;
      const b = S.ctx.createOscillator(); b.type = 'square'; b.frequency.value = 96;
      const bg = S.ctx.createGain(); bg.gain.value = 0.4;
      const lfo = S.ctx.createOscillator(); lfo.frequency.value = 11;
      const prof = S.ctx.createGain(); prof.gain.value = 0.4; lfo.connect(prof).connect(am.gain);
      a.connect(f); b.connect(bg).connect(f); f.connect(am).connect(g);
      a.start(t); b.start(t); lfo.start(t);
      S.trator = { g, oscs: [a, b, lfo] };
    }
    if (S.trator) S.trator.g.gain.setTargetAtTime(Math.max(0, Math.min(1, vol)) * 0.3, t, 0.2);
    if (vol <= 0.001 && S.trator) { const x = S.trator; S.trator = null; setTimeout(() => { for (const o of x.oscs) try { o.stop(); } catch { /* já parou */ } }, 900); }
  }

  // helicóptero de TV: "vup-vup" do rotor (ruído grave pulsando a 17 Hz) em loop; o volume segue a distância (0 desliga)
  function helicoptero(vol) {
    if (!pronto()) return;
    const t = S.ctx.currentTime;
    if (vol > 0.001 && !S.heli) {
      const g = S.ctx.createGain(); g.gain.value = 0; g.connect(S.master);
      const src = S.ctx.createBufferSource(); src.buffer = S.ruido; src.loop = true;
      const f = S.ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 520;
      const am = S.ctx.createGain(); am.gain.value = 0.55;
      const lfo = S.ctx.createOscillator(); lfo.type = 'square'; lfo.frequency.value = 17;
      const prof = S.ctx.createGain(); prof.gain.value = 0.45; lfo.connect(prof).connect(am.gain);
      const turb = S.ctx.createOscillator(); turb.type = 'sawtooth'; turb.frequency.value = 68;
      const tg = S.ctx.createGain(); tg.gain.value = 0.05;
      src.connect(f).connect(am).connect(g); turb.connect(tg).connect(g);
      src.start(t); lfo.start(t); turb.start(t);
      S.heli = { g, oscs: [src, lfo, turb] };
    }
    if (S.heli) S.heli.g.gain.setTargetAtTime(Math.max(0, Math.min(1, vol)) * 0.35, t, 0.25);
    if (vol <= 0.001 && S.heli) { const x = S.heli; S.heli = null; x.g.gain.setTargetAtTime(0, t, 0.2); setTimeout(() => { for (const o of x.oscs) try { o.stop(); } catch { /* já parou */ } }, 900); }
  }

  function buzinaTrator() {
    if (!pronto()) return;
    const t = S.ctx.currentTime, f = S.ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 1200; f.connect(S.master);
    for (const [ini, dur] of [[0, 0.18], [0.26, 0.25]]) {
      const o = S.ctx.createOscillator(), g = S.ctx.createGain(); o.type = 'square'; o.frequency.value = 300;
      g.gain.setValueAtTime(0.0001, t + ini); g.gain.linearRampToValueAtTime(0.25, t + ini + 0.01);
      g.gain.setValueAtTime(0.25, t + ini + dur - 0.02); g.gain.linearRampToValueAtTime(0.0001, t + ini + dur);
      o.connect(g).connect(f); o.start(t + ini); o.stop(t + ini + dur + 0.02);
    }
  }

  // mugido: dente de serra grave com vibrato, por formantes de "u-ô"
  function mugido(vol = 1) {
    if (!pronto()) return;
    if (S.buf.mugido) return tocar('mugido', 0.35 * vol);
    const c = S.ctx, t = c.currentTime, dur = 1.3;
    const o = c.createOscillator(); o.type = 'sawtooth';
    o.frequency.setValueAtTime(125, t); o.frequency.linearRampToValueAtTime(140, t + 0.25); o.frequency.linearRampToValueAtTime(105, t + 1.1);
    const vib = c.createOscillator(), vp = c.createGain(); vib.frequency.value = 5; vp.gain.value = 3; vib.connect(vp).connect(o.frequency);
    const lp = c.createBiquadFilter(); lp.type = 'lowpass';
    lp.frequency.setValueAtTime(400, t); lp.frequency.linearRampToValueAtTime(1200, t + 0.3); lp.frequency.linearRampToValueAtTime(500, t + dur);
    const g = c.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.35 * vol, t + 0.08);
    g.gain.setValueAtTime(0.35 * vol, t + dur - 0.3); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(lp);
    for (const [fq, q] of [[700, 5], [1150, 6]]) { const f = c.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = fq; f.Q.value = q; lp.connect(f).connect(g); }
    const seco = c.createGain(); seco.gain.value = 0.25; lp.connect(seco).connect(g);
    g.connect(S.master); o.start(t); vib.start(t); o.stop(t + dur + 0.05); vib.stop(t + dur + 0.05);
  }

  // quero-quero: um par "qué-ro" agudo
  function queroQuero(vol = 1) {
    if (!pronto()) return;
    if (S.buf.queroquero) return tocar('queroquero', 0.3 * vol);
    const t = S.ctx.currentTime;
    nota(t, 'triangle', 2900, 2300, 0.11, 0.3 * vol);
    nota(t + 0.15, 'triangle', 2600, 2100, 0.09, 0.3 * vol);
  }

  // galinha-d'angola: "tô-fra-co" de 2 ou 3 vozes, ásperas
  function toFraco(vol = 1) {
    if (!pronto()) return;
    if (S.buf.angola) return tocar('angola', 0.35 * vol);
    const c = S.ctx, vozes = 2 + (Math.random() < 0.5 ? 1 : 0);
    for (let v = 0; v < vozes; v++) {
      const t = c.currentTime + Math.random() * 0.35, k = 0.94 + Math.random() * 0.14;
      const f = c.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 1600; f.Q.value = 1.2;
      const am = c.createGain(); am.gain.value = 0.7;
      const lfo = c.createOscillator(); lfo.frequency.value = 60; const lp = c.createGain(); lp.gain.value = 0.3; lfo.connect(lp).connect(am.gain);
      f.connect(am).connect(S.master); lfo.start(t); lfo.stop(t + 0.5);
      nota(t, 'square', 1150 * k, 1150 * k, 0.11, 0.35 * vol, { destino: f });
      nota(t + 0.16, 'square', 1500 * k, 1500 * k, 0.07, 0.35 * vol, { destino: f });
      ruidoFiltrado(t + 0.16, 'bandpass', 1500 * k, 1.2, 0.14 * vol, 0.07, f);
      nota(t + 0.26, 'square', 1300 * k, 1050 * k, 0.13, 0.35 * vol, { destino: f });
    }
  }

  // alarme do bando: "tchek-tchek" rápido
  function alarmeAngola() {
    if (!pronto()) return;
    let t = S.ctx.currentTime;
    for (let i = 0; i < 12; i++) { nota(t, 'square', 1800, 1700, 0.04, 0.3); t += 0.07 + (Math.random() - 0.5) * 0.04; }
  }

  // pisada na lama: "tchapt"
  function lama() {
    if (!pronto()) return;
    const t = S.ctx.currentTime;
    ruidoFiltrado(t, 'lowpass', 300, 0.8, 0.4, 0.15);
    nota(t, 'sine', 90, 50, 0.12, 0.4);
  }

  // água correndo no córrego (perto da ponte): ruído em loop com o volume oscilando devagar
  function corrego(vol) {
    if (!pronto()) return;
    const c = S.ctx, t = c.currentTime;
    if (vol > 0.001 && !S.corrego) {
      const n = c.sampleRate * 2, b = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0);
      for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
      const src = c.createBufferSource(); src.buffer = b; src.loop = true;
      const f = c.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 1800; f.Q.value = 0.8;
      const osc = c.createGain(); osc.gain.value = 1;
      const lfo = c.createOscillator(); lfo.frequency.value = 0.3; const lp = c.createGain(); lp.gain.value = 0.3; lfo.connect(lp).connect(osc.gain);
      const g = c.createGain(); g.gain.value = 0;
      src.connect(f).connect(osc).connect(g).connect(S.master); src.start(t); lfo.start(t);
      S.corrego = { g, oscs: [src, lfo] };
    }
    if (S.corrego) S.corrego.g.gain.setTargetAtTime(Math.max(0, Math.min(1, vol)) * 0.12, t, 0.3);
    if (vol <= 0.001 && S.corrego) { const x = S.corrego; S.corrego = null; setTimeout(() => { for (const o of x.oscs) try { o.stop(); } catch { /* já parou */ } }, 1200); }
  }

  // ─── Corrida de Americana: maria-fumaça, apito da fábrica e patos (tudo sintetizado aqui, sem arquivo) ───
  // apito a vapor: acorde de três tubos com o tom subindo no começo e chiado de vapor; `vol` 0–1
  function apitoTrem(vol = 1) {
    if (!pronto()) return;
    const c = S.ctx, t = c.currentTime, dur = 1.5;
    const g = c.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.22 * vol, t + 0.08);
    g.gain.setValueAtTime(0.22 * vol, t + dur - 0.35); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    const f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 2600; f.connect(g).connect(S.master);
    for (const fq of [523, 659, 784]) {
      const o = c.createOscillator(); o.type = 'triangle';
      o.frequency.setValueAtTime(fq * 0.9, t); o.frequency.exponentialRampToValueAtTime(fq, t + 0.12);
      const vib = c.createOscillator(), vp = c.createGain(); vib.frequency.value = 5.5; vp.gain.value = fq * 0.004; vib.connect(vp).connect(o.frequency);
      o.connect(f); o.start(t); vib.start(t); o.stop(t + dur + 0.05); vib.stop(t + dur + 0.05);
    }
    for (let k = 0; k < 16; k++) ruidoFiltrado(t + k * 0.09, 'bandpass', 3200, 1.2, 0.05 * vol, 0.12); // chiado do vapor
  }
  // apito de fábrica (a sirene da troca de turno): um tom grave que sobe, fica e desce
  function apitoFabrica(vol = 1) {
    if (!pronto()) return;
    const c = S.ctx, t = c.currentTime, dur = 2.2;
    const g = c.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.16 * vol, t + 0.3);
    g.gain.setValueAtTime(0.16 * vol, t + dur - 0.6); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    const f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 1400; f.connect(g).connect(S.master);
    for (const fq of [262, 330]) {
      const o = c.createOscillator(); o.type = 'sawtooth';
      o.frequency.setValueAtTime(fq * 0.7, t); o.frequency.exponentialRampToValueAtTime(fq, t + 0.45);
      o.frequency.setValueAtTime(fq, t + dur - 0.6); o.frequency.exponentialRampToValueAtTime(fq * 0.8, t + dur);
      o.connect(f); o.start(t); o.stop(t + dur + 0.05);
    }
  }
  // "tchu-tchu" da locomotiva: quatro baforadas de vapor por ciclo; chamado a cada quadro, agenda as próximas (vol 0
  // desliga). `ritmo` 1 ≈ 2,4 ciclos por segundo
  function tremVapor(vol, ritmo = 1) {
    if (!pronto()) return;
    const t = S.ctx.currentTime;
    if (!(vol > 0.001)) { S.trem = null; return; }
    S.trem ||= { prox: t + 0.02, k: 0 };
    const periodo = 1 / (9.6 * Math.max(0.4, Math.min(1.6, ritmo)));
    if (S.trem.prox < t) S.trem.prox = t + 0.02;
    while (S.trem.prox < t + 0.12) {
      const forte = S.trem.k % 4 === 0 ? 1 : 0.6;
      ruidoFiltrado(S.trem.prox, 'bandpass', 900, 0.8, 0.32 * vol * forte, 0.11);
      ruidoFiltrado(S.trem.prox, 'lowpass', 260, 0.7, 0.25 * vol * forte, 0.08);
      S.trem.prox += periodo; S.trem.k++;
    }
  }
  // pato: "quá-quá" anasalado
  function quack(vol = 1) {
    if (!pronto()) return;
    const c = S.ctx;
    for (const [dt, f0] of [[0, 620], [0.22, 560]]) {
      const t = c.currentTime + dt, f = c.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 1100; f.Q.value = 2.5; f.connect(S.master);
      nota(t, 'sawtooth', f0, f0 * 0.75, 0.16, 0.3 * vol, { destino: f });
    }
  }

  // ─── Corrida de Campinas: sino do bonde, banda na concha, gansos, aeromodelos e o gol da pelada (sintetizados) ───
  // sino do bonde: "blém-blém", parciais de sino (1; 2,76; 5,4) caindo devagar
  function sinoBonde(vol = 1) {
    if (!pronto()) return;
    const c = S.ctx;
    for (const dt of [0, 0.34]) {
      const t = c.currentTime + dt;
      for (const [k, g] of [[1, 0.24], [2.76, 0.1], [5.4, 0.05]]) nota(t, 'sine', 1180 * k, 1180 * k * 0.995, 1.1 / Math.sqrt(k), g * vol, { ataque: 0.003 });
      ruidoFiltrado(t, 'highpass', 5000, 0.7, 0.05 * vol, 0.03);
    }
  }
  // banda da concha (~2,6 s): trompete (dente de serra filtrado com vibrato), tuba no tempo forte, caixa e bumbo
  function banda(vol = 1) {
    if (!pronto()) return;
    const c = S.ctx, t0 = c.currentTime + 0.05, b = 0.27; // colcheia a ~111 bpm
    const f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 2400; f.connect(S.master);
    const MEL = [[523, 0, 1], [659, 1, 1], [784, 2, 1], [1047, 3, 2], [784, 5, 1], [880, 6, 1], [784, 7, 1], [659, 8, 2], [523, 10, 1], [587, 11, 1], [659, 12, 1], [523, 13, 3]];
    for (const [fq, k, n] of MEL) nota(t0 + k * b, 'sawtooth', fq, fq * 0.998, n * b * 0.95, 0.09 * vol, { ataque: 0.02, destino: f });
    for (let k = 0; k < 16; k += 2) {
      const t = t0 + k * b;
      nota(t, 'triangle', k % 4 ? 98 : 131, (k % 4 ? 98 : 131) * 0.99, b * 0.9, 0.22 * vol, { ataque: 0.01 });
      nota(t, 'sine', 90, 45, 0.18, 0.3 * vol);
      ruidoFiltrado(t + b, 'bandpass', 2200, 0.9, 0.16 * vol, 0.09);
    }
  }
  // ganso: "quén-quén" anasalado, mais grave que o pato
  function ganso(vol = 1) {
    if (!pronto()) return;
    const c = S.ctx;
    for (const [dt, f0] of [[0, 430], [0.26, 400], [0.55, 440]]) {
      const t = c.currentTime + dt, f = c.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 900; f.Q.value = 3; f.connect(S.master);
      nota(t, 'sawtooth', f0, f0 * 0.82, 0.17, 0.26 * vol, { destino: f });
    }
  }
  // zumbido dos aeromodelos: motorzinho a explosão (dente de serra ~190 Hz com o tom variando), em loop; vol 0 desliga
  function aeromodelo(vol, tom = 1) {
    if (!pronto()) return;
    const c = S.ctx, t = c.currentTime;
    if (vol > 0.001 && !S.aero) {
      const g = c.createGain(); g.gain.value = 0;
      const f = c.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 900; f.Q.value = 0.8;
      const o = c.createOscillator(); o.type = 'sawtooth'; o.frequency.value = 190;
      const o2 = c.createOscillator(); o2.type = 'square'; o2.frequency.value = 383;
      const lfo = c.createOscillator(); lfo.frequency.value = 0.4; const lp = c.createGain(); lp.gain.value = 14; lfo.connect(lp).connect(o.frequency);
      const g2 = c.createGain(); g2.gain.value = 0.3; o2.connect(g2).connect(f);
      o.connect(f).connect(g).connect(S.master); o.start(t); o2.start(t); lfo.start(t);
      S.aero = { g, o, o2, oscs: [o, o2, lfo] };
    }
    if (S.aero) {
      S.aero.g.gain.setTargetAtTime(Math.max(0, Math.min(1, vol)) * 0.07, t, 0.25);
      S.aero.o.frequency.setTargetAtTime(190 * tom, t, 0.4); S.aero.o2.frequency.setTargetAtTime(383 * tom, t, 0.4);
    }
    if (vol <= 0.001 && S.aero) { const x = S.aero; S.aero = null; x.g.gain.setTargetAtTime(0, t, 0.1); setTimeout(() => { for (const o of x.oscs) try { o.stop(); } catch { /* já parou */ } }, 800); }
  }
  // gol da pelada: apito curto e a turminha gritando "gooool" (vozes em vogal "o" subindo e caindo). As 5 vozes
  // somadas passavam de 1 (estourava) com 0,45: com 0,2 o pico fica em ~0,5, como o sino e a banda
  function gol(vol = 1) {
    if (!pronto()) return;
    const c = S.ctx, t = c.currentTime;
    nota(t, 'sine', 2900, 2950, 0.22, 0.08 * vol, { ataque: 0.01 });
    const mix = c.createGain(), f1 = c.createBiquadFilter(), f2 = c.createBiquadFilter(), vg = c.createGain();
    f1.type = f2.type = 'bandpass'; f1.frequency.value = 500; f1.Q.value = 4; f2.frequency.value = 850; f2.Q.value = 5;
    vg.gain.setValueAtTime(0.0001, t + 0.3); vg.gain.exponentialRampToValueAtTime(0.2 * vol, t + 0.45); vg.gain.setValueAtTime(0.2 * vol, t + 1.3); vg.gain.exponentialRampToValueAtTime(0.0001, t + 1.9);
    mix.connect(f1).connect(vg); mix.connect(f2).connect(vg); vg.connect(S.master);
    for (const fq of [180, 196, 210, 233, 262]) {
      const v = c.createOscillator(); v.type = 'sawtooth';
      v.frequency.setValueAtTime(fq, t + 0.3); v.frequency.linearRampToValueAtTime(fq * 1.25, t + 0.7); v.frequency.linearRampToValueAtTime(fq * 1.1, t + 1.9);
      v.connect(mix); v.start(t + 0.3); v.stop(t + 1.95);
    }
  }

  // sons curtos das surpresas da Run for Girls (src/rfg/*.js pede por nome); tudo sintetizado, ganho baixo (picos ~0,2)
  const EFEITOS_RFG = {
    brasa: (c, t) => { ruidoFiltrado(t, 'bandpass', 2600, 0.8, 0.05, 0.12); ruidoFiltrado(t + 0.07, 'highpass', 4500, 0.7, 0.03, 0.05); },
    pregao: (c, t) => { for (const [dt, f] of [[0, 392], [0.22, 494], [0.44, 392], [0.8, 523]]) nota(t + dt, 'triangle', f, f * 1.02, 0.28, 0.1, { ataque: 0.02 }); },
    manivela: (c, t) => { ruidoFiltrado(t, 'lowpass', 500, 1.5, 0.07, 0.22); nota(t, 'sawtooth', 90, 70, 0.2, 0.025, { ataque: 0.04 }); },
    capivara: (c, t) => { nota(t, 'triangle', 780, 620, 0.12, 0.09, { ataque: 0.01 }); nota(t + 0.14, 'triangle', 820, 600, 0.14, 0.08, { ataque: 0.01 }); },
    puxao: (c, t) => { nota(t, 'sawtooth', 160, 120, 0.2, 0.04, { ataque: 0.05 }); ruidoFiltrado(t, 'highpass', 3000, 0.7, 0.05, 0.08); },
    splash: (c, t) => { ruidoFiltrado(t, 'bandpass', 1400, 0.6, 0.13, 0.35); ruidoFiltrado(t + 0.05, 'highpass', 3500, 0.7, 0.06, 0.2); nota(t, 'sine', 500, 180, 0.2, 0.06); },
    rodinhas: (c, t) => { ruidoFiltrado(t, 'bandpass', 2200, 1.2, 0.05, 0.3); },
    ollie: (c, t) => { nota(t, 'square', 140, 70, 0.07, 0.07); ruidoFiltrado(t + 0.4, 'lowpass', 900, 0.8, 0.1, 0.12); },
    bola: (c, t) => { nota(t, 'sine', 210, 90, 0.12, 0.14, { ataque: 0.003 }); ruidoFiltrado(t, 'lowpass', 700, 0.8, 0.05, 0.06); },
    apito: (c, t) => { nota(t, 'sine', 2900, 2950, 0.22, 0.08, { ataque: 0.01 }); },
    torcida: (c, t) => { for (const [dt, f] of [[0, 520], [0.12, 600], [0.24, 560], [0.36, 680]]) nota(t + dt, 'sawtooth', f, f * 1.1, 0.4, 0.04, { ataque: 0.03 }); ruidoFiltrado(t, 'bandpass', 1800, 0.5, 0.05, 0.6); },
    bandeirada: (c, t) => { for (const [dt, f] of [[0, 523], [0.14, 659], [0.28, 784]]) nota(t + dt, 'square', f, f, 0.2, 0.05, { ataque: 0.01 }); ruidoFiltrado(t, 'highpass', 4000, 0.7, 0.04, 0.2); },
    lapis: (c, t) => { ruidoFiltrado(t, 'highpass', 5000, 0.8, 0.04, 0.07); ruidoFiltrado(t + 0.09, 'highpass', 5000, 0.8, 0.04, 0.07); },
    // surpresas de Piracicaba (src/surpresasPiracicaba.js)
    apitoUsina: (c, t) => { for (const [k, g] of [[1, 0.07], [1.26, 0.05], [1.5, 0.035]]) nota(t, 'triangle', 392 * k, 398 * k, 1.5, g, { ataque: 0.12 }); ruidoFiltrado(t, 'bandpass', 2400, 0.6, 0.05, 1.4); },
    encanto: (c, t) => { [659, 784, 988, 1175, 1319, 1568].forEach((f, i) => nota(t + i * 0.11, 'sine', f, f, 0.9, 0.05, { ataque: 0.02 })); },
    tremor: (c, t) => { ruidoFiltrado(t, 'lowpass', 120, 1.2, 0.3, 1.8); nota(t, 'sine', 48, 38, 1.7, 0.16, { ataque: 0.25 }); },
    chocalho: (c, t) => { for (let i = 0; i < 9; i++) ruidoFiltrado(t + i * 0.055, 'highpass', 5200, 0.8, 0.05 * (1 - i / 14), 0.05); ruidoFiltrado(t + 0.4, 'highpass', 3600, 0.6, 0.06, 0.7); },
    freada: (c, t) => { nota(t, 'triangle', 900, 1250, 0.09, 0.07, { ataque: 0.01 }); nota(t + 0.1, 'triangle', 1250, 520, 0.2, 0.07, { ataque: 0.01 }); nota(t + 0.32, 'sine', 330, 325, 0.25, 0.09); },
    sino: (c, t) => { for (const [k, g] of [[1, 0.2], [2.4, 0.09], [4.1, 0.04]]) nota(t, 'sine', 523 * k, 523 * k * 0.998, 2.2 / Math.sqrt(k), g, { ataque: 0.004 }); }
  };
  function efeito(nome) {
    if (!pronto()) return;
    const fn = EFEITOS_RFG[nome];
    if (fn) try { fn(S.ctx, S.ctx.currentTime); } catch { /* sem o som */ }
  }

  // duelo de cururu: viola em terças, melodia nossa; 16 colcheias por verso e o segundo violeiro responde mais alto. Chamado a cada quadro
  // (marca as notas um pouco à frente); vol 0 para
  const VERSOS = [[7, 9, 11, 9, 7, 4, 2, 4, 7, 7, 9, 7, 4, 2, 0, -1], [12, 11, 9, 11, 12, 14, 16, 14, 12, 11, 9, 7, 9, 7, 7, -1]], TERCA = { 0: 4, 2: 5, 4: 7, 7: 11, 9: 12, 11: 14, 12: 16, 14: 17, 16: 19 };
  function cururu(vol, canta = 0) {
    if (!pronto() || vol <= 0.001) { S.viola = null; return; }
    const t = S.ctx.currentTime, v = S.viola || (S.viola = { prox: t + 0.05, i: 0, canta }); if (v.canta !== canta && v.i % 16 === 0) v.canta = canta; if (v.prox < t - 0.3) v.prox = t + 0.05; // aba parada
    while (v.prox < t + 0.22) {
      const i = v.i % 16, n = VERSOS[v.canta][i], g = 0.075 * vol, hz = (k) => 196 * 2 ** (k / 12);
      if (n >= 0) for (const k of [n, TERCA[n]]) { nota(v.prox, 'triangle', hz(k), hz(k) * 0.999, 0.34, g, { ataque: 0.004 }); nota(v.prox, 'sawtooth', hz(k + 12), hz(k + 12) * 0.999, 0.16, g * 0.16, { ataque: 0.003 }); }
      if (i % 4 === 0) nota(v.prox, 'triangle', hz(i % 8 ? -5 : -12), hz(i % 8 ? -5 : -12) * 0.998, 0.4, g * 1.1); if (i % 4 === 2 || i % 8 === 5) ruidoFiltrado(v.prox, 'bandpass', 3200, 1, 0.03 * vol, 0.05);
      v.prox += 0.19; v.i++; if (v.i % 16 === 0) v.canta = canta;
    }
  }

  // a cada quadro: respiração (volume e ritmo) e torcida de fundo
  function atualizar({ correndo, progresso = 1, inclinacao = 0, energia = 100, velocidade = 2.2, torcida = 0 }) {
    if (!S.ctx || S.ctx.state !== 'running') return;
    const t = S.ctx.currentTime;
    if (correndo && !S.resp) S.resp = loop('resp', S.respGain);
    if (correndo && !S.torc) S.torc = loop('torcida', S.torcGain);
    // ninguém larga ofegante: cresce no começo, pesa na subida e com pouca energia
    const aquece = progresso * progresso * (3 - 2 * progresso);
    const sobe = Math.max(0, Math.min(0.1, inclinacao));
    const cansado = 1 + (1 - energia / 100) * 0.7;
    const volResp = correndo ? 0.8 * (0.08 + 0.92 * aquece) * (0.45 + sobe * 3) * cansado : 0;
    S.respGain.gain.setTargetAtTime(Math.min(1.1, volResp), t, 0.5);
    if (S.resp) S.resp.playbackRate.value = Math.max(0.85, Math.min(1.25, 0.9 + (velocidade - 2.2) * 0.25 + (1 - energia / 100) * 0.12));
    S.torcGain.gain.setTargetAtTime(correndo ? 0.32 * torcida : 0, t, 0.8);
  }

  // carro desgovernado: o som de pneu cantando em loop; o volume segue a distância (0 = some, 1 = colado)
  function carro(vol) {
    if (!S.ctx || S.ctx.state !== 'running') return;
    if (vol > 0.001 && !S.carro) S.carro = loop('carro', S.carroGain);
    S.carroGain.gain.setTargetAtTime(Math.max(0, Math.min(1, vol)), S.ctx.currentTime, 0.12);
    if (vol <= 0.001 && S.carro) { const src = S.carro; S.carro = null; setTimeout(() => { try { src.stop(); } catch { /* já parou */ } }, 800); }
  }

  // sirene de polícia feita na hora (sem arquivo): dois osciladores com o tom subindo e descendo
  function sirene(vol) {
    if (!S.ctx || S.ctx.state !== 'running') return;
    const t = S.ctx.currentTime;
    if (vol > 0.001 && !S.sirene) {
      const g = S.ctx.createGain(); g.gain.value = 0; g.connect(S.master);
      const o = S.ctx.createOscillator(); o.type = 'sawtooth'; o.frequency.value = 760;
      const lfo = S.ctx.createOscillator(); lfo.type = 'triangle'; lfo.frequency.value = 0.55;
      const prof = S.ctx.createGain(); prof.gain.value = 260; lfo.connect(prof).connect(o.frequency);
      const f = S.ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 2200;
      o.connect(f).connect(g); o.start(t); lfo.start(t);
      S.sirene = { g, o, lfo };
    }
    if (S.sirene) S.sirene.g.gain.setTargetAtTime(Math.max(0, Math.min(1, vol)) * 0.22, t, 0.15);
    if (vol <= 0.001 && S.sirene) { const x = S.sirene; S.sirene = null; setTimeout(() => { try { x.o.stop(); x.lfo.stop(); } catch { /* já parou */ } }, 900); }
  }

  function pararLoops() {
    if (S.carro) carro(0);
    if (S.sirene) sirene(0);
    S.cascos = null;
    if (S.trator) trator(0);
    if (S.heli) helicoptero(0);
    if (S.corrego) corrego(0);
    S.trem = null;
    if (S.aero) { const x = S.aero; S.aero = null; x.g.gain.value = 0; for (const o of x.oscs) try { o.stop(); } catch { /* já parou */ } }
    for (const k of ['resp', 'torc']) {
      const src = S[k];
      if (!src) continue;
      S[k] = null;
      setTimeout(() => { try { src.stop(); } catch { /* já parou */ } }, 1500);
    }
    if (S.ctx) { S.respGain.gain.setTargetAtTime(0, S.ctx.currentTime, 0.3); S.torcGain.gain.setTargetAtTime(0, S.ctx.currentTime, 0.3); }
  }

  // largada: corneta e a torcida explodindo
  function largada() { tocar('largada', 0.8); tocar('torcida', 0.7, 0.2); }

  // grito viking (Vikings Run): batida grave + palma + "HUH!" de um coro, cada vez mais rápido. Sintetizado aqui,
  // sem gravação. Devolve os instantes das batidas (em segundos a partir de agora) para a animação acompanhar
  const BATIDAS_HUH = [0, 1.7, 3.3, 4.7, 5.9, 6.9, 7.7, 8.35, 8.85, 9.25, 9.6, 9.9, 10.17, 10.42, 10.65, 10.87];
  // (gravação feita no Higgsfield: tambor, palma e coro numa batida, duas variações, e a corneta com a torcida no fim; sem os arquivos fica o som sintetizado)
  const VIKINGS = { huh1: 'vikings-huh-1', huh2: 'vikings-huh-2', vitoria: 'vikings-vitoria' };
  let vikings = null;
  function prepararHuh() {
    if (!S.ctx) return null;
    return (vikings ??= Promise.all(Object.entries(VIKINGS).map(async ([k, f]) => {
      const r = await fetch(`/som/${f}.mp3`), b = await S.ctx.decodeAudioData(await r.arrayBuffer()), d = b.getChannelData(0); let i = 0; while (i < d.length && Math.abs(d[i]) < 0.05) i++;
      S.buf[k] = b; b.comeco = Math.max(0, i / b.sampleRate - 0.004); // o MP3 começa com uns 30 ms de silêncio: a batida atrasava em relação aos braços
    })).catch(() => { vikings = null; }));
  }
  function huh() {
    if (!S.ctx) return BATIDAS_HUH;
    const c = S.ctx, t0 = c.currentTime + 0.05;
    if (S.buf.huh1 && S.buf.huh2) {
      const toca = (k, t, vol, tom = 1, ate = 0) => { const src = c.createBufferSource(), g = c.createGain(); src.buffer = S.buf[k]; src.playbackRate.value = tom; g.gain.setValueAtTime(vol, t); src.connect(g).connect(S.master); src.start(t, S.buf[k].comeco); if (ate) { g.gain.setValueAtTime(vol, ate); g.gain.linearRampToValueAtTime(0, ate + 0.06); src.stop(ate + 0.08); } }; // (ate: a batida seguinte corta a cauda desta; somadas no fim, quando aceleram, estouravam o volume)
      BATIDAS_HUH.forEach((bt, k) => toca(k % 2 ? 'huh2' : 'huh1', t0 + bt, 0.5 + 0.35 * (k / (BATIDAS_HUH.length - 1)), 0.97 + 0.03 * (k % 3), k < BATIDAS_HUH.length - 1 ? t0 + BATIDAS_HUH[k + 1] : 0));
      if (S.buf.vitoria) toca('vitoria', t0 + BATIDAS_HUH.at(-1) + 0.4, 0.8);
      return BATIDAS_HUH;
    }
    prepararHuh();
    const n = Math.floor(c.sampleRate * 0.3), ruido = c.createBuffer(1, n, c.sampleRate), d = ruido.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
    BATIDAS_HUH.forEach((bt, k) => {
      const t = t0 + bt, forte = 0.55 + 0.45 * (k / (BATIDAS_HUH.length - 1));
      // tambor: seno grave caindo de tom
      const o = c.createOscillator(), g = c.createGain();
      o.frequency.setValueAtTime(95, t); o.frequency.exponentialRampToValueAtTime(42, t + 0.3);
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.9 * forte, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.45);
      o.connect(g).connect(S.master); o.start(t); o.stop(t + 0.5);
      // palmas: ruído curto em faixa média
      const p = c.createBufferSource(), pf = c.createBiquadFilter(), pg = c.createGain();
      p.buffer = ruido; pf.type = 'bandpass'; pf.frequency.value = 1400; pf.Q.value = 0.7;
      pg.gain.setValueAtTime(0.5 * forte, t); pg.gain.exponentialRampToValueAtTime(0.0001, t + 0.12);
      p.connect(pf).connect(pg).connect(S.master); p.start(t); p.stop(t + 0.15);
      // coro "HUH!": vozes graves desafinadas passando por formantes de "u"
      const vg = c.createGain(), f1 = c.createBiquadFilter(), f2 = c.createBiquadFilter(), mix = c.createGain();
      f1.type = f2.type = 'bandpass'; f1.frequency.value = 380; f1.Q.value = 3; f2.frequency.value = 820; f2.Q.value = 4;
      vg.gain.setValueAtTime(0.0001, t + 0.03); vg.gain.exponentialRampToValueAtTime(0.75 * forte, t + 0.07); vg.gain.exponentialRampToValueAtTime(0.0001, t + 0.34);
      mix.connect(f1).connect(vg); mix.connect(f2).connect(vg); vg.connect(S.master);
      for (const fq of [98, 104, 110, 117, 124, 131, 139]) {
        const v = c.createOscillator(); v.type = 'sawtooth';
        v.frequency.setValueAtTime(fq * 1.08, t + 0.03); v.frequency.exponentialRampToValueAtTime(fq * 0.9, t + 0.32);
        v.connect(mix); v.start(t + 0.03); v.stop(t + 0.36);
      }
      const ar = c.createBufferSource(), ag = c.createGain(), af = c.createBiquadFilter(); // fôlego do grito
      ar.buffer = ruido; af.type = 'bandpass'; af.frequency.value = 600; af.Q.value = 1;
      ag.gain.setValueAtTime(0.0001, t + 0.03); ag.gain.exponentialRampToValueAtTime(0.35 * forte, t + 0.06); ag.gain.exponentialRampToValueAtTime(0.0001, t + 0.25);
      ar.connect(af).connect(ag).connect(S.master); ar.start(t + 0.03); ar.stop(t + 0.3);
    });
    return BATIDAS_HUH;
  }

  // chegada: torcida, "Yes! Conseguimos!" e fogos
  function chegada() { pararLoops(); tocar('torcida', 0.8); tocar('voz', 1, 0.5); tocar('fogos', 0.8, 1.2); }

  function pausar(sim) {
    if (!S.ctx) return;
    if (sim) S.ctx.suspend().catch(() => {}); else S.ctx.resume().catch(() => {});
  }

  // jato de CO₂ do palco (como o do DJ na balada): pancada grave de pressão e um chiado forte e contínuo ("PSSSHHH")
  // por `dur` segundos, que corta seco no fim
  function jatoCO2(dur = 1.5, vol = 1) {
    if (!pronto()) return;
    const c = S.ctx, t = c.currentTime;
    if (!S.ruidoLongo) { // 2,5 s de ruído branco
      const n = Math.floor(c.sampleRate * 2.5); S.ruidoLongo = c.createBuffer(1, n, c.sampleRate);
      const d = S.ruidoLongo.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
    }
    const src = c.createBufferSource(); src.buffer = S.ruidoLongo; src.loop = true;
    const hp = c.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 900;
    const pico = c.createBiquadFilter(); pico.type = 'peaking'; pico.frequency.value = 5200; pico.Q.value = 0.8; pico.gain.value = 9;
    const g = c.createGain(), V = 0.55 * vol;
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(V, t + 0.03);
    g.gain.setValueAtTime(V, t + 0.12); g.gain.linearRampToValueAtTime(V * 0.75, t + Math.max(0.15, dur - 0.08));
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur + 0.12);
    hp.frequency.setValueAtTime(900, t); hp.frequency.linearRampToValueAtTime(1500, t + dur); // o jato vai "afinando"
    src.connect(hp).connect(pico).connect(g).connect(S.master); src.start(t); src.stop(t + dur + 0.2);
    // pancada de pressão na abertura da válvula
    const b = c.createBufferSource(); b.buffer = S.ruidoLongo;
    const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 260;
    const gb = c.createGain(); gb.gain.setValueAtTime(0.0001, t); gb.gain.exponentialRampToValueAtTime(0.9 * vol, t + 0.01); gb.gain.exponentialRampToValueAtTime(0.0001, t + 0.28);
    b.connect(lp).connect(gb).connect(S.master); b.start(t); b.stop(t + 0.3);
    nota(t, 'sine', 95, 45, 0.25, 0.45 * vol);
  }

  // elemento <audio> tocando pelo mesmo contexto (volume por GainNode: no iPhone o `volume` do elemento não muda nada)
  function conectarElemento(el) {
    if (!S.ctx) return null;
    const src = S.ctx.createMediaElementSource(el), g = S.ctx.createGain();
    g.gain.value = 0; src.connect(g).connect(S.master);
    return { gain: g.gain, ctx: S.ctx };
  }

  function ligar(sim) {
    S.ligado = sim;
    if (S.master) S.master.gain.setTargetAtTime(sim ? 1 : 0, S.ctx.currentTime, 0.05);
  }

  return { iniciar, tocar, passo, atualizar, pararLoops, largada, chegada, huh, prepararHuh, pausar, ligar, conectarElemento, jatoCO2, carro, sirene,
    cascos, trator, helicoptero, buzinaTrator, mugido, queroQuero, toFraco, alarmeAngola, lama, corrego, cururu,
    apitoTrem, apitoFabrica, tremVapor, quack,
    sinoBonde, banda, ganso, aeromodelo, gol, efeito,
    // estado dos loops da fazenda (para os testes)
    loops: () => ({ cascos: !!S.cascos, trator: !!S.trator, corrego: !!S.corrego, trem: !!S.trem, aero: !!S.aero }),
    get ligado() { return S.ligado; } };
}
