// Duas ajudas para os jogos do parque: devolver os ossos ao lugar da animação e sons curtos feitos na hora (nenhuma gravação).
import { contexto, saida } from '../taquaral/sons.js';
// O animador não reescreve o osso que a animação deixa parado; sem isto, a pose da jogada anterior ficava presa no corpo.
export function animar(o, dt) { if (o.limpos) for (const [b, q] of o.limpos) b.quaternion.copy(q); o.mix.update(dt); o.limpos ||= Object.values(o.ossos).map((b) => [b, b.quaternion.clone()]); for (const [b, q] of o.limpos) q.copy(b.quaternion); }
export const esquece = (o) => { if (o?.limpos) { for (const [b, q] of o.limpos) b.quaternion.copy(q); o.limpos = null; } };
let ruido = null;
// tom: frequência (Hz) ou 0 para chiado; v: volume; t: duração (s)
export function som(tom, v = 0.2, t = 0.12, tipo = 'sine', desce = 1) {
  if (!saida()) return; const c = contexto(), a = c.createGain(), n = c.currentTime; a.gain.setValueAtTime(v, n); a.gain.exponentialRampToValueAtTime(0.001, n + t); a.connect(saida());
  if (tom) { const o = c.createOscillator(); o.type = tipo; o.frequency.setValueAtTime(tom, n); o.frequency.exponentialRampToValueAtTime(Math.max(20, tom * desce), n + t); o.connect(a); o.start(n); o.stop(n + t); return; }
  if (!ruido) { ruido = c.createBuffer(1, c.sampleRate, c.sampleRate); const d = ruido.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; } const s = c.createBufferSource(), f = c.createBiquadFilter(); s.buffer = ruido; f.type = 'bandpass'; f.frequency.value = 900; f.Q.value = 0.6; s.connect(f).connect(a); s.start(n, Math.random() * 0.5); s.stop(n + t);
}
