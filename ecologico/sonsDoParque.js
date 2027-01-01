// Os sons do Parque Ecológico: natureza conforme o lugar e a hora, passos, skate (o seu e o da turma) e bicicross. As receitas ficam em sonsGerados.js; as gravações (sabiá, bem-te-vi,
// pato, passos, mergulho) são as livres que o Taquaral já usa (public/taquaral/sons/LICENCAS.md); a água que corre e a que bate na beira vêm de duas delas (scripts/ecologico/sons-agua.py). Um contexto só, o do Taquaral: o botão de som cala tudo, a orquestra inclusive.
import { AVES, alcance, contexto, criarSons, lado, passada, saida } from '../taquaral/sons.js';
import { RECEITAS, SR } from './sonsGerados.js';

const lim = (a, b, x) => Math.max(a, Math.min(b, x)), passa = (a, b, x) => { const k = lim(0, 1, (x - a) / (b - a)); return k * k * (3 - 2 * k); };
export const contagem = {}; const conta = (n) => { contagem[n] = (contagem[n] || 0) + 1; };

// ─── contas, sem áudio ───
export const horaDo = { aves: (n) => 1 - passa(0.36, 0.62, n), cigarras: (n) => 0.3 + 0.7 * passa(0.06, 0.24, n) - passa(0.5, 0.7, n), sapos: (n) => passa(0.52, 0.8, n) }; // n: 0 = dia, 1 = noite
// folhagem em volta de um ponto: [quanto (0 a 1), lado leste-oeste, lado norte-sul]
export function mata(arvores, x, z) { let s = 0, u = 0, v = 0; for (const [a, b, r] of arvores) { const dx = a - x, dz = b - z; if (dx > 34 || dx < -34 || dz > 34 || dz < -34) continue; const d = Math.hypot(dx, dz), k = alcance(d - r, 0, 24) * Math.min(1.5, r / 4.5); s += k; if (d > 0.5) { u += dx / d * k; v += dz / d * k; } } return [1 - Math.exp(-s / 3.2), s ? u / s : 0, s ? v / s : 0]; }
// ponto da margem mais perto: [distância (0 em cima da água), x, z]
export function margemPerto(P, x, z) { let m = 1e9, a = x, b = z, dentro = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const [x0, z0] = P[j], [x1, z1] = P[i], ex = x1 - x0, ez = z1 - z0, k = lim(0, 1, ((x - x0) * ex + (z - z0) * ez) / (ex * ex + ez * ez || 1)), u = x0 + ex * k, v = z0 + ez * k, d = (u - x) ** 2 + (v - z) ** 2; if (d < m) { m = d; a = u; b = v; } if (z1 > z !== z0 > z && x < (x0 - x1) * (z - z1) / (z0 - z1) + x1) dentro = !dentro; } return [dentro ? 0 : Math.sqrt(m), a, b]; }
// juntas de dilatação do piso, no lugar em que detalhesPista.js as desenha
export const pano = (u, v) => Math.floor((u - 1.5) / 5.02) * 100 + Math.floor((v - 17.35) / 4.96);

// ─── áudio comum ───
let c = null, fim = null; const B = {}, filaB = [];
// limitador na saída: orquestra, skate e aves juntos nunca estouram. O navegador compensa o volume sozinho; `fim` devolve ao que era
function prepara() { try { c = contexto(); } catch { c = null; return false; } if (fim) return true; const l = c.createDynamicsCompressor(); fim = c.createGain(); l.threshold.value = -7; l.knee.value = 5; l.ratio.value = 14; l.attack.value = 0.002; l.release.value = 0.16; fim.gain.value = 0.76; saida().disconnect(); saida().connect(l).connect(fim).connect(c.destination); return true; }
export const fimDoSom = () => fim; // para medir
function onda(n) { if (!B[n]) { const d = RECEITAS[n](), b = c.createBuffer(1, d.length, SR); b.getChannelData(0).set(d); B[n] = b; } return B[n]; }
const pede = (...N) => { for (const n of N) if (!B[n] && !filaB.includes(n)) filaB.push(n); };
const ganho = (v, para) => { const g = c.createGain(); g.gain.value = v; g.connect(para); return g; }, vai = (p, v, k) => p?.setTargetAtTime(v, c.currentTime, k);
const abafa = (f, para) => { const k = c.createBiquadFilter(); k.type = 'lowpass'; k.frequency.value = f; k.Q.value = 0.5; k.connect(para); return k; }, doLado = (l, para) => { const p = c.createStereoPanner(); p.pan.value = l; p.connect(para); return p; };
function voz(n, para, { corte = 0, pan = false } = {}) { const s = c.createBufferSource(), g = ganho(0, para), v = { g: g.gain, r: s.playbackRate }; let e = g; if (pan && c.createStereoPanner) { e = doLado(0, e); v.p = e.pan; } if (corte) { e = abafa(corte, e); v.f = e.frequency; } s.buffer = onda(n); s.loop = true; s.connect(e); s.start(0, Math.random() * s.buffer.duration); return v; }
// uma batida: volume, velocidade, quando, lado e abafado (longe, o ar come o agudo); `dura` = laço que nasce e morre devagar
function um(n, { vol = 1, taxa = 1, em = 0, pan = 0, corte = 0, para = saida(), dura = 0 } = {}) {
  if (!c || vol < 0.003) return; const s = c.createBufferSource(), g = ganho(vol, para), t = c.currentTime + em; let e = g; if (pan && c.createStereoPanner) e = doLado(pan, e); if (corte && corte < 15000) e = abafa(corte, e); if (typeof n === 'string') { conta(n); n = onda(n); } s.buffer = n; s.playbackRate.value = taxa; s.connect(e); s.start(t);
  if (dura) { s.loop = true; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + 1.6); g.gain.setValueAtTime(vol, t + dura - 1.2); g.gain.linearRampToValueAtTime(0, t + dura); s.playbackRate.setValueAtTime(taxa, t + dura - 1); s.playbackRate.linearRampToValueAtTime(taxa * 0.9, t + dura); s.stop(t + dura + 0.05); } }
const doLugar = (x, z, J, giro, vol, perto, longe) => { const dx = x - J.p.x, dz = z - J.p.z, d = Math.hypot(dx, dz); return { vol: vol * alcance(d, perto, longe), pan: lado(dx, dz, giro) * 0.8 * Math.min(1, d / 4), corte: 17000 * Math.exp(-d / 42) }; };

// ─── skate ───
export function criarSomSkate() {
  let V = null, ant = 'chao', cel = 0, peca = '', vy = 0, tr = '', rem = 0, flip = null, segura = null, caiu = 0, voo = 0, t0 = 0, manha = -1, pulos = 0;
  const liga = () => { if (!prepara() || V) return; const S = saida(); V = { piso: voz('rodasPiso', S, { corte: 2500 }), rampa: voz('rodasRampa', S, { corte: 2500 }), ar: voz('rodasAr', S), metal: voz('raspaMetal', S), madeira: voz('raspaMadeira', S), concreto: voz('raspaConcreto', S), freio: voz('freada', S) }; pede('emenda', 'estalo', 'pousa', 'bateMetal', 'remada', 'tombo', 'tenis'); };
  const eixos = (s, vol, taxa = 1) => { um('emenda', { vol, taxa }); um('emenda', { vol: vol * 0.8, taxa: taxa * 0.94, em: 0.43 / Math.max(1.2, s) }); }; // passa o eixo da frente e, 43 cm depois, o de trás
  return { liga, cala() { if (V) for (const v of Object.values(V)) vai(v.g, 0, 0.04); }, toca(S, { freia = false, onde = '' } = {}) {
    if (!V) return; const t = c.currentTime, s = S.s, m = S.modo, chao = m === 'chao', g = S.grind, treme = 1 + 0.05 * Math.sin(t * 5.3) * Math.sin(t * 2.1 + 1), R = Math.random();
    // rodas: mais depressa = mais agudo, mais cheio e mais alto. O piso de concreto tem grão; a rampa pintada é lisa
    const liso = onde ? 1 : 0, v = (chao || (m === 'parede' && !S.parede.planta)) && s > 0.12 ? (0.05 * Math.min(1, s) + 0.056 * Math.min(9, s)) * (S.manual ? 0.62 : 1) * treme : 0, taxa = 0.62 + Math.min(11, s) * 0.066 + (S.manual ? 0.08 : 0); vai(V.piso.g, v * (1 - liso * 0.85), 0.035); vai(V.rampa.g, v * liso * 1.05, 0.035); for (const q of [V.piso, V.rampa]) { vai(q.r, taxa, 0.06); vai(q.f, 900 + s * 780, 0.06); }
    voo = m === 'ar' ? voo + lim(0, 0.1, t - t0) : 0; t0 = t; vai(V.ar.g, m === 'ar' ? 0.1 * Math.min(1, 0.3 + s / 6) * Math.exp(-voo * 0.55) : 0, 0.05); vai(V.ar.r, 0.75 + Math.min(1, s / 9) * 0.5 * Math.exp(-voo * 0.7), 0.08); // no ar as rodas seguem girando, cada vez mais devagar
    // deslizando: eixo de aço no cano (zune), prancha de lado no cano (madeira) ou borda de concreto (surda)
    const deLado = !!g && /slide/i.test(g.nome), cano = g?.tr.tipo === 'cano', f = g ? Math.min(1, 0.55 + s * 0.07) * treme : 0, k0 = g ? 0.012 : 0.05; vai(V.metal.g, cano ? f * (deLado ? 0.2 : 0.62) : 0, k0); vai(V.madeira.g, deLado ? f * (cano ? 0.55 : 0.2) : 0, k0); vai(V.concreto.g, g && !cano ? f * 0.55 : 0, k0); if (g) { vai(V.metal.r, 0.8 + s * 0.045 + S.eq * 0.05, 0.05); vai(V.concreto.r, 0.72 + s * 0.055, 0.05); vai(V.madeira.r, 0.8 + s * 0.045, 0.05); }
    const torto = chao && s > 1.5 ? lim(0, 1, Math.abs(S.desvio) % Math.PI - 0.3) : 0; vai(V.freio.g, chao ? Math.max(freia && s > 0.5 ? 0.34 * Math.min(1, 0.35 + s / 5) : 0, torto * 0.3) : m === 'queda' && S.queda < 0.7 ? 0.12 * Math.min(1, s / 4) : 0, 0.03); vai(V.freio.r, 0.8 + s * 0.05, 0.05);
    // juntas do piso e pé das rampas
    const k = pano(S.u, S.v); if (chao && ant === 'chao' && s > 0.8) { if (onde !== peca) eixos(s, Math.min(0.42, 0.1 + s * 0.045), 0.86); else if (!onde && k !== cel) eixos(s, Math.min(0.55, 0.12 + s * 0.06), 0.96 + R * 0.08); } cel = k; peca = onde;
    // remada: o tênis empurra o chão uma vez por ciclo do corpo (1,13 s)
    if (chao && S.rema > 0) { const n = Math.floor((S.rema + 0.72) / 1.13); if (n !== rem) { rem = n; if (n) um('remada', { vol: 0.3, taxa: 0.92 + R * 0.16 }); } } else rem = 0;
    if (m !== ant) {
      if (m === 'ar') { if (ant === 'grind') um(tr === 'cano' ? 'bateMetal' : 'emenda', { vol: 0.2, taxa: 1.12 }); if (S.estalo > 0.5) um('estalo', { vol: 0.62 + 0.18 * R, taxa: 0.96 + R * 0.08 }); else if (ant === 'chao') um('emenda', { vol: 0.32, taxa: 1.1 }); }
      else if (m === 'chao' && ant === 'ar') { const b = Math.min(1, Math.abs(vy) / 8); um('pousa', { vol: 0.4 + b * 0.45, taxa: 1.06 - b * 0.12 + R * 0.05 }); }
      else if (m === 'grind') { if (cano) um('bateMetal', { vol: 0.55, taxa: 0.95 + R * 0.12 }); else { um('emenda', { vol: 0.6, taxa: 0.9 }); um('estalo', { vol: 0.2, taxa: 0.8 }); } }
      else if (m === 'parede') { um('emenda', { vol: 0.6, taxa: 0.92 }); if (S.parede.planta) um('tenis', { vol: 0.4, taxa: 0.9 }); }
      else if (m === 'para') { um('estalo', { vol: 0.42, taxa: 0.86 }); um('emenda', { vol: 0.5, taxa: 0.9, em: 0.03 }); } else if (m === 'chao' && ant === 'para') um('pousa', { vol: 0.35, taxa: 1.08 });
      ant = m; }
    if (S.solo && S.solo.i !== manha) um('emenda', { vol: 0.5, taxa: 1 + S.solo.i * 0.08 }); manha = S.solo ? S.solo.i : -1; { const h = S.solo?.i === 2 ? Math.floor(S.solo.T * 6.5 / Math.PI) : 0; if (h && h !== pulos) um('estalo', { vol: 0.16, taxa: 1.25 }); pulos = h; } // manobra parada: a prancha bate no chão; no Pogo, a cada pulinho
    if (g) tr = g.tr.tipo; if ((S.caiu || 0) > caiu) um('tombo', { vol: 0.8, taxa: 0.96 + R * 0.08 }); caiu = S.caiu || 0;
    if (m === 'ar') { vy = S.vy; if (S.flip && !flip) um('remada', { vol: 0.2, taxa: 1.7 }); if (!S.flip && flip) um('estalo', { vol: 0.24, taxa: 1.35 }); if (S.grab && !segura) um('tenis', { vol: 0.25, taxa: 1.3 }); } flip = S.flip; segura = S.grab;
  } };
}

// ─── bicicross: pneu no asfalto, corrente quando pedala, catraca quando deixa rolar ───
export function criarSomBmx() {
  let V = null, caiu = -9; const liga = () => { if (!prepara() || V) return; const S = saida(); V = { pneu: voz('pneu', S, { corte: 2500 }), corrente: voz('corrente', S), catraca: voz('catraca', S) }; pede('pousaBici', 'portao'); };
  const EV = { salto: ['pousaBici', 0.16, 1.4], pousou: ['pousaBici', 0.5, 1.05], perfeito: ['pousaBici', 0.42, 1.15], pesado: ['pousaBici', 0.85, 0.86], abriu: ['portao', 0.6, 1] };
  return { liga, cala() { if (V) for (const v of Object.values(V)) vai(v.g, 0, 0.04); }, evento(e) { const q = EV[e]; if (!V || !q) return; if (q[0] === 'portao') { if (c.currentTime - caiu < 1) return; caiu = c.currentTime; } um(q[0], { vol: q[1], taxa: q[2] }); },
    toca(S) { if (!V) return; const v = S.v, ar = S.noAr, ped = S.pedalando && !ar && S.fase === 'corre'; vai(V.pneu.g, ar || v < 0.2 ? 0 : 0.03 + Math.min(0.42, v * 0.042), 0.03); vai(V.pneu.r, 0.55 + v * 0.062, 0.06); vai(V.pneu.f, 700 + v * 420, 0.06); vai(V.corrente.g, ped ? 0.16 + Math.min(0.2, v * 0.02) : 0, 0.05); vai(V.corrente.r, 0.5 + Math.min(1.1, v * 0.085), 0.06); vai(V.catraca.g, !ped && v > 0.7 && S.fase !== 'portao' ? 0.3 : 0, 0.05); vai(V.catraca.r, lim(0.3, 1.7, v / 6.5), 0.06); } };
}

// ─── natureza, passos e a turma da pista ───
// onde a água corre: as três bocas da rua da alça e as do outro lado dela, o córrego que segue depois da rua e a queda da ponte do oeste
export const CORRENTES = [[[560.2, -75.5], [561.6, -68]], [[594.4, -88], [594.4, -76]], [[597, -82], [612, -82.5], [630, -86], [646, -94.5], [668, -97], [690, -97.5]], [[-48.6, -54.3], [-47, -64.1]]];
// a gravação vira laço sem estalo: tira o silêncio que o mp3 põe nas pontas e funde o fim com o começo
function emLaco(b) { const r = b.sampleRate, d = b.getChannelData(0), i0 = Math.round(r * 0.06), m = Math.round(r * 0.5), n = d.length - 2 * i0 - m, o = c.createBuffer(1, n, r), q = o.getChannelData(0); for (let i = 0; i < n; i++) { const k = i < m ? i / m : 1; q[i] = d[i0 + i] * Math.sqrt(k) + (k < 1 ? d[i0 + n + i] * Math.sqrt(1 - k) : 0); } return o; }
export function criarSonsDoParque({ agua, agua2 = [], arvores, naGrama, naMadeira = () => false, orquestra = () => 0, base = '/taquaral/sons/' }) {
  const botao = criarSons({ margem: () => 99, naGrama, lugares: [] }); // só o botão de som (mudo); nada dele é ligado
  let N = null, tLonge = 0, M = [0, 0, 0], A = [99, 0, 0], tAve = 2, tPato = 5, tCig = 3, tGrilo = 1, tSapo = 0, pe = 0, ultima = '', noAr = false, vy = 0, turma = null, chafariz = null, torcida = null, tPede = false, fogos = null, fPede = false, R = [1e9, 0, 0]; const G = {}, r = Math.random;
  const carrega = (n) => (G[n] ||= fetch(`${base}${n}.mp3`).then((q) => (q.ok ? q.arrayBuffer() : Promise.reject(new Error(n)))).then((a) => new Promise((ok, no) => { c.decodeAudioData(a, ok, no)?.catch?.(() => {}); })).then((b) => (G[n] = b)).catch(() => (G[n] = 'falta'))), mp3 = (n, o) => { const b = G[n]; if (!b) carrega(n); if (!b?.duration || o.vol < 0.004) return false; um(b, o); conta(n); return true; };
  // cada sapo mora num ponto da margem e tem a sua voz e o seu tempo
  const aguas = [agua, agua2].filter((P) => P.length), sapos = [], comSapos = (agua) => { let s = 0; for (let i = 1; i < agua.length; i++) { s += Math.hypot(agua[i][0] - agua[i - 1][0], agua[i][1] - agua[i - 1][1]); if (s > 9) { s = 0; const k = sapos.length, q = Math.sin(k * 12.99) * 43758.5, v = q - Math.floor(q); sapos.push({ x: agua[i][0], z: agua[i][1], tipo: ['perereca', 'cururu', 'perereca', 'ferreiro', 'perereca', 'perereca'][k % 6], taxa: 0.9 + v * 0.22, prox: v * 6 }); } } }; aguas.forEach(comSapos);
  function liga() { if (!prepara() || N) return; N = { S: ganho(1, saida()) }; for (const n of ['aguaCorre', 'aguaBeira']) fetch(`/ecologico/sons/${n}.mp3`).then((q) => q.arrayBuffer()).then((a) => new Promise((ok, no) => { c.decodeAudioData(a, ok, no)?.catch?.(() => {}); })).then((b) => { B[n] = emLaco(b); }).catch((e) => console.warn('som da água', e)); pede('folhas', 'folhas2', 'tenis', 'rolamento', 'passoMadeira', 'rangido', 'cigarra', ...Object.keys(RECEITAS)); for (const n of ['passo1', 'passo2', 'grama1', 'grama2', 'pato1', 'pato2', 'mergulho', 'bracada', ...AVES.map((a) => a[0])]) carrega(n); }
  function natureza(dt, J, giro, n) {
    if (!N.folhas) { if (!B.folhas || !B.folhas2) return; const o = { pan: true, corte: 9000 }; N.folhas = [voz('folhas', N.S, o), voz('folhas2', N.S, o)]; }
    if (!N.agua && B.aguaBeira) N.agua = voz('aguaBeira', N.S, { pan: true, corte: 6000 }); if (!N.corre && B.aguaCorre) N.corre = voz('aguaCorre', N.S, { pan: true, corte: 6000 });
    if ((tLonge -= dt) < 0) { tLonge = 0.25; M = mata(arvores, J.p.x, J.p.z); A = [1e9, 0, 0]; for (const P of aguas) { const q = margemPerto(P, J.p.x, J.p.z); if (q[0] < A[0]) A = q; } /* vale a margem mais perto */ R = [1e9, 0, 0]; for (const P of CORRENTES) { const q = margemPerto(P, J.p.x, J.p.z); if (q[0] < R[0]) R = q; } }
    const t = c.currentTime, para = N.S, rajada = 0.5 + 0.5 * Math.sin(t * 0.23) * Math.sin(t * 0.131 + 1.7) + 0.16 * Math.sin(t * 0.71), vento = Math.min(0.06, (J.modo ? 0.6 : 1) * J.v * 0.005), lm = M[1] * Math.cos(giro) + M[2] * Math.sin(giro); vai(N.S.gain, (1 - 0.45 * orquestra(J)) * (J.modo === 'skate' || J.modo === 'bmx' ? 0.8 : 1), 0.8);
    N.folhas.forEach((f, i) => { const l = i ? 0.75 : -0.75; vai(f.g, (0.028 + M[0] * (0.05 + 0.1 * rajada) + vento) * (1 + 0.45 * l * lm * M[0]), 0.7); vai(f.p, l, 0.2); vai(f.f, 2600 + 5200 * M[0] * rajada + 2000 * (1 - M[0]), 0.7); vai(f.r, (i ? 0.97 : 1.03) * (0.9 + 0.16 * rajada), 1); });
    const da = A[0], dr = R[0]; if (N.agua) { vai(N.agua.g, alcance(da, 1.5, 34) * 0.3, 0.4); vai(N.agua.p, lado(A[1] - J.p.x, A[2] - J.p.z, giro) * 0.7 * Math.min(1, da / 4), 0.3); vai(N.agua.f, 1400 + 6000 * alcance(da, 1, 30), 0.4); }
    if (N.corre) { vai(N.corre.g, alcance(dr, 4, 60) * 0.42, 0.4); vai(N.corre.p, lado(R[1] - J.p.x, R[2] - J.p.z, giro) * 0.7 * Math.min(1, dr / 5), 0.3); vai(N.corre.f, 1300 + 11000 * alcance(dr, 4, 55), 0.4); } // água passando: cheia e clara de perto, abafada de longe
    if (chafariz && B.jatos) { const k = chafariz.forca, dx = chafariz.x - J.p.x, dz = chafariz.z - J.p.z, d = Math.hypot(dx, dz); if (!N.jatos && k > 0.02 && d < 150) N.jatos = voz('jatos', N.S, { pan: true, corte: 4000 }); if (N.jatos) { vai(N.jatos.g, k * 0.3 * alcance(d, 18, 130), 0.5); vai(N.jatos.p, lado(dx, dz, giro) * 0.8, 0.3); vai(N.jatos.f, 900 + 6500 * alcance(d, 20, 110), 0.5); } }
    // torcida da arquibancada do velódromo: a mesma gravação das corridas do jogo, só buscada quando há prova
    if (torcida) { const k = torcida.forca, dx = torcida.x - J.p.x, dz = torcida.z - J.p.z, d = Math.hypot(dx, dz); if (k > 0.05 && d < 120 && !tPede) { tPede = true; fetch('/som/torcida.mp3').then((q) => q.arrayBuffer()).then((a) => new Promise((ok, no) => { c.decodeAudioData(a, ok, no)?.catch?.(() => {}); })).then((b) => { B.torcida = b; }).catch(() => {}); } if (B.torcida && !N.torcida) N.torcida = voz('torcida', N.S, { pan: true, corte: 5000 }); if (N.torcida) { vai(N.torcida.g, k * k * 0.5 * alcance(d, 16, 120), 0.35); vai(N.torcida.p, lado(dx, dz, giro) * 0.7 * Math.min(1, d / 10), 0.3); vai(N.torcida.f, 1500 + 7000 * alcance(d, 14, 90), 0.5); } }
    // fogos do show de drones: a mesma gravação da chegada das corridas, só buscada quando o show estoura perto
    if (fogos) { const k = fogos.estouro, dx = fogos.x - J.p.x, dz = fogos.z - J.p.z, d = Math.hypot(dx, dz); if (k > 0.05 && d < 300 && !fPede) { fPede = true; fetch('/som/fogos.mp3').then((q) => q.arrayBuffer()).then((a) => new Promise((ok, no) => { c.decodeAudioData(a, ok, no)?.catch?.(() => {}); })).then((b) => { B.fogos = b; }).catch(() => {}); } if (B.fogos && !N.fogos) N.fogos = voz('fogos', N.S, { pan: true, corte: 4000 }); if (N.fogos) { vai(N.fogos.g, k * 0.34 * alcance(d, 60, 300), 0.5); vai(N.fogos.p, lado(dx, dz, giro) * 0.5, 0.3); vai(N.fogos.f, 900 + 5200 * alcance(d, 60, 260), 0.5); } }
    const deOnde = (a, b) => { const P = arvores.filter(([x, z]) => { const d = Math.hypot(x - J.p.x, z - J.p.z); return d > a && d < b; }); if (P.length) return P[r() * P.length | 0]; const g = r() * 6.283, d = a + r() * (b - a); return [J.p.x + Math.sin(g) * d, J.p.z + Math.cos(g) * d]; }, dia = horaDo.aves(n), tarde = passa(0.08, 0.3, n);
    if ((tAve -= dt) < 0) { tAve = (2.2 + r() * 6.5) * (1 - 0.45 * tarde) * (1.25 - 0.4 * M[0]); if (r() < dia) { const L = AVES.filter((a) => a[0] !== ultima && !(tarde > 0.5 && a[0].startsWith('bem') && r() < 0.6)), a = L[r() * L.length | 0], [x, z] = deOnde(8, 46); ultima = a[0]; if (mp3(a[0], { ...doLugar(x, z, J, giro, a[1], 6, 66), taxa: 0.96 + r() * 0.08, para })) conta('aves'); } }
    if ((tPato -= dt) < 0) { tPato = 5 + r() * 11; if (da < 30 && dia > 0.3 && !naMadeira(J.p.x, J.p.z)) { const k = 5 + r() * 10, dx = A[1] - J.p.x, dz = A[2] - J.p.z, d = Math.hypot(dx, dz) || 1; mp3(r() < 0.5 ? 'pato1' : 'pato2', { ...doLugar(A[1] + dx / d * k + (r() - 0.5) * 16, A[2] + dz / d * k + (r() - 0.5) * 16, J, giro, 0.5, 5, 48), taxa: 0.94 + r() * 0.12, para }); } }
    const cg = horaDo.cigarras(n); if ((tCig -= dt) < 0) { tCig = cg > 0.6 ? 3 + r() * 4 : 12 + r() * 16; if (cg > 0.05 && M[0] > 0.05 && B.cigarra) { const [x, z] = deOnde(10, 40); um('cigarra', { ...doLugar(x, z, J, giro, 0.16 * Math.min(1, cg + 0.15), 7, 60), taxa: 0.94 + r() * 0.12, dura: 5 + r() * 5, para }); } }
    const noite = horaDo.sapos(n); if (noite < 0.03) return;
    if ((tGrilo -= dt) < 0) { tGrilo = 0.45 + r() * 1.1; const g = r() * 6.283, d = 5 + r() * 20, x = J.p.x + Math.sin(g) * d, z = J.p.z + Math.cos(g) * d; if (B.grilo && naGrama(x, z)) um('grilo', { ...doLugar(x, z, J, giro, 0.11 * noite, 4, 32), taxa: 0.9 + r() * 0.24, para }); }
    if ((tSapo -= dt) < 0) { tSapo = 0.3; const P = sapos.filter((s) => s.prox < t && Math.abs(s.x - J.p.x) < 62 && Math.abs(s.z - J.p.z) < 62 && B[s.tipo]); if (!P.length) return; const s = P[r() * P.length | 0], o = { ...doLugar(s.x, s.z, J, giro, noite * { cururu: 0.28, ferreiro: 0.28, perereca: 0.21 }[s.tipo], 5, 60), para, taxa: s.taxa }; for (let i = 0, q = s.tipo === 'ferreiro' ? 4 + r() * 6 | 0 : 1; i < q; i++) um(s.tipo, { ...o, em: i * 0.52 }); s.prox = t + (s.tipo === 'perereca' ? 2.5 + r() * 5 : 8 + r() * 10); }
  }
  function passos(dt, J) {
    if (J.modo) { pe = 0; noAr = false; return; } if (J.nada) { noAr = false; if (J.v > 0.4 && (pe += dt) > 1.15) { pe = 0; mp3('bracada', { vol: 0.28 + r() * 0.1, taxa: 0.92 + r() * 0.2 }); } return; }
    const mad = naMadeira(J.p.x, J.p.z), pisa = (vol, taxa) => { if (mad) { um('passoMadeira', { vol: vol * 1.25, taxa: 0.9 + r() * 0.2 }); if (r() < 0.09) um('rangido', { vol: 0.09, taxa: 0.85 + r() * 0.3, em: 0.05 }); } else mp3((naGrama(J.p.x, J.p.z) ? 'grama' : 'passo') + (r() < 0.5 ? 1 : 2), { vol: vol * 0.62, taxa }); };
    if (J.noAr) vy = J.vy; if (J.noAr !== noAr) { noAr = J.noAr; if (noAr) { if (J.vy > 1) um('tenis', { vol: 0.3, taxa: 1.1 }); } else { const b = Math.min(1, Math.abs(vy) / 9); pisa(0.35 + b * 0.35, 0.86); um('tenis', { vol: 0.15 + b * 0.3, taxa: 0.85, em: 0.012 }); if (J.rola > 0) um('rolamento', { vol: 0.5 }); } }
    if (!J.noAr && J.v > 0.5 && (pe += J.v * dt) > passada(J.v)) { pe = 0; conta('passos'); pisa(0.2 + Math.min(0.3, J.v * 0.05), 0.92 + r() * 0.16); }
  }
  // os skatistas que andam sozinhos: rodas baixinho de perto e o toque do eixo na boca da rampa
  function osOutros(L, J, giro) {
    if (!L || !B.rodasRampa || !B.emenda) { if (turma) for (const v of turma) vai(v.g, 0, 0.1); return; } const onde = L.map((o) => { const e = o.it.m.elements; return doLugar(e[12], e[14], J, giro, 1, 2.5, 34); }); if (!turma) { if (!onde.some((l) => l.vol)) return; turma = L.map(() => voz('rodasRampa', saida(), { pan: true, corte: 2000 })); }
    L.forEach((o, i) => { const l = onde[i], v = turma[i], s = Math.min(8, o.v); vai(v.g, l.vol * (0.03 + s * 0.036), 0.08); vai(v.p, l.pan, 0.1); vai(v.f, Math.min(l.corte, 900 + s * 600), 0.1); vai(v.r, 0.62 + s * 0.066, 0.08); if (v.rumo && v.rumo !== o.rumo) { um('emenda', { ...l, vol: l.vol * 0.3, taxa: 0.95 + i * 0.05 }); um('emenda', { ...l, vol: l.vol * 0.24, taxa: 0.9 + i * 0.05, em: 0.07 }); } v.rumo = o.rumo; }); }
  return { liga, /** mata e água de um lugar que chegou depois (quarteirao.js) */ lugar({ agua: P, arvores: L = [], jatos = null, torcida: T = null, fogos: F = null }) { arvores = [...arvores, ...L]; chafariz ??= jatos; torcida ??= T; fogos ??= F; if (P) { aguas.push(P); comSapos(P); } }, get mudo() { return botao.mudo; }, silencia: (v) => botao.silencia(v), contagem,
    mergulho(forca = 1) { if (N) mp3('mergulho', { vol: Math.min(1, 0.35 + forca * 0.5), taxa: 1.18 - Math.min(0.35, forca * 0.22) }); },
    nivel: () => ({ folhas: N?.folhas?.map((f) => f.g.value), agua: N?.agua?.g.value, corrente: N?.corre?.g.value, mata: M[0], margem: A[0], estado: c?.state }),
    atualizar(dt, J, giro, { hora = 0, skatistas = null } = {}) { if (!N || c.state !== 'running') return; if (filaB.length) onda(filaB.shift()); /* uma receita por quadro, para não engasgar */ natureza(dt, J, giro, hora); passos(dt, J); osOutros(skatistas, J, giro); } };
}
