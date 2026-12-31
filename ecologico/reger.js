// Reger a orquestra do palco (pedido do dono, 30/12/2026): quem joga sobe no praticável e marca o tempo da música, um toque por batida. Vale pontos contra o próprio recorde ou numa disputa com quem estiver no parque.
// O relógio é o da música que está tocando; sem som, segue o relógio do jogo. O recorde fica só no aparelho.
import * as THREE from 'three';
import { alcancar } from '../taquaral/nado.js';
import { animar, esquece, som } from './corpo.js';
import { guarda, guardado } from './painel.js';
import { OBRAS, segundos } from './partituras.js';

export const K = 'eco-reger', JANELA = { perfeito: 0.085, bom: 0.17 }, VALE = { perfeito: 100, bom: 60 }, PREPARO = 4; // s de folga para cada lado; pontos; batidas de aviso antes de começar
const COMPASSO = { 'Ode à Alegria': [1, 0, 4], Primavera: [1, 1, 4], 'Danúbio Azul': [3, 1, 4], 'Pequena Serenata Noturna': [2, 0, 2], 'Cânone em Ré': [1, 0, 4], Carmen: [1, 0, 4], 'Na Gruta do Rei da Montanha': [2, 0, 2] }; // tempos por batida; primeira batida; batidas até a próxima forte
/** as batidas de uma obra: [segundo, forte] */
export function pauta(O) { const [passo, ini, forte] = COMPASSO[O.nome], fim = Math.max(...O.vozes.flatMap(([, L]) => L.map(([t]) => t))), B = []; for (let i = 0, t = ini; t <= fim; i++, t += passo) B.push([segundos(O, t), i % forte === 0]); return B; }
export function criarRegencia(obra) { const O = OBRAS[obra], B = pauta(O), passo = B[1][0] - B[0][0]; return { obra, nome: O.nome, B, passo, fim: segundos(O, O.tempos), t: B[0][0] - passo * PREPARO - 0.6, prox: 0, feitas: [], pontos: 0, seguidas: 0, maior: 0, fase: 'toca' }; }
const marca = (S, q) => { S.feitas.push(q); if (q === 'errou') S.seguidas = 0; else { S.seguidas++; S.maior = Math.max(S.maior, S.seguidas); S.pontos += (VALE[q] + Math.min(20, S.seguidas) * 2) * (S.B[S.prox][1] ? 2 : 1); } S.prox++; return q; };
/** o toque: acha a batida mais perto. Devolve 'perfeito', 'bom', 'errou' ou null (fora de qualquer batida, antes de começar) */
export function toque(S) { if (S.fase !== 'toca' || S.prox >= S.B.length) return null; const d = S.t - S.B[S.prox][0], perto = S.passo; if (d < -Math.min(perto * 0.5, 0.34)) { if (S.prox === 0) return null; S.seguidas = 0; return 'errou'; } return marca(S, Math.abs(d) <= JANELA.perfeito ? 'perfeito' : Math.abs(d) <= JANELA.bom ? 'bom' : 'errou'); }
/** o tempo passa; batida que ficou para trás sem toque conta como perdida. Devolve quantas perdeu agora */
export function segue(S, t) { if (S.fase !== 'toca') return 0; S.t = t; let n = 0; while (S.prox < S.B.length && S.t - S.B[S.prox][0] > JANELA.bom) { marca(S, 'errou'); n++; } if (S.t >= S.fim) S.fase = 'fim'; return n; }
export const acerto = (S) => { const n = S.feitas.length; return n ? Math.round(100 * S.feitas.reduce((s, q) => s + (q === 'perfeito' ? 1 : q === 'bom' ? 0.6 : 0), 0) / n) : 0; };
/** a música da disputa: a mesma nos dois aparelhos, sem precisar combinar */
export const obraDaDupla = (a, b, vez = 0) => ([...a, ...b].reduce((s, c) => s + c.charCodeAt(0), 0) + vez) % OBRAS.length;

const CSS = `#rgL { display: none; position: fixed; left: 50%; bottom: max(30px, var(--sb)); transform: translateX(-50%); width: min(420px, 46vw); aspect-ratio: 840 / 128; border-radius: 40px; background: rgba(11,29,58,.72); box-shadow: 0 0 0 2px rgba(255,255,255,.4); touch-action: none; z-index: 3; } body.noReger #rgL { display: block; } html.empe #rgL { bottom: calc(max(28px, var(--sb)) + 128px); width: calc(100% - 28px); } body.noReger #pjB button.g { width: 118px; height: 118px; }`;
export function criarReger({ orquestra, painel, mudo = () => false }) {
  const st = document.createElement('style'), tela = document.createElement('canvas'), c = tela.getContext('2d'), dados = guardado(K), regente = orquestra.gente.find((p) => p.tipo === 'regente'), { x: px, y: py, z: pz } = regente; st.textContent = CSS; document.head.append(st); tela.id = 'rgL'; tela.width = 840; tela.height = 128; tela.setAttribute('aria-hidden', 'true'); document.body.append(tela);
  let S = null, obra = 0, dupla = false, brilho = 1, luz = 0, corLuz = '#fff', lado = 0, de = 0, conta = 0; const mao = new THREE.Vector3(), esq = new THREE.Vector3(), polo = new THREE.Vector3(), M = new THREE.Matrix4(), X = new THREE.Vector3(), Y = new THREE.Vector3(), Z = new THREE.Vector3(), LADOS = [0, -0.2, 0.22, 0.06];
  const recorde = () => dados[S.nome] || 0, bip = (f, v = 0.12) => { if (!mudo()) som(f, v, 0.06, 'triangle'); };
  const comeca = (i) => { obra = (i + OBRAS.length) % OBRAS.length; S = criarRegencia(obra); brilho = 1; conta = 0; lado = de = 0; painel.nome('bate', 'Marcar'); orquestra.musica.rege(obra, S.B[0][0] - S.t); painel.avisa(S.nome, 2.2); };
  tela.addEventListener('pointerdown', (e) => { e.preventDefault(); api.bate(true); });
  const api = { get S() { return S; }, get px() { return px; }, dados, perto: (x, z) => !S && Math.abs(x - px) < 5 && z > pz + 5 && z < pz + 9.4,
    entra(i = null) { document.body.classList.add('noReger'); dupla = i !== null; orquestra.regendo = true; comeca(i ?? (OBRAS.findIndex((O) => O.nome === orquestra.musica.tocando) + OBRAS.length) % OBRAS.length); return { x: px, y: py, z: pz, ang: 0 }; },
    outra() { if (!dupla) comeca(obra + 1); }, denovo() { if (!dupla) comeca(obra); }, sozinho() { dupla = false; if (S?.fase === 'fim') painel.nome('bate', 'De novo'); },
    sai(eu) { document.body.classList.remove('noReger'); orquestra.regendo = false; orquestra.batuta = null; orquestra.musica.larga(); esquece(eu); eu.corpo.rotation.set(0, 0, 0); S = null; },
    bate(v) { if (!v || !S) return; if (S.fase === 'fim') { if (!dupla && S.t > S.fim + 1.2) comeca(obra); return; } const q = toque(S); if (!q) return; luz = 1; corLuz = q === 'perfeito' ? '#6dff9b' : q === 'bom' ? '#ffd21f' : '#ff8a75'; brilho = Math.max(0.45, Math.min(1, brilho + (q === 'errou' ? -0.16 : 0.1))); if (q === 'errou') bip(174, 0.14); else if (S.seguidas && S.seguidas % 10 === 0) painel.avisa(`${S.seguidas} seguidas!`, 1, 'bom'); },
    anda(dt, eu) {
      if (!S) return; const r = orquestra.musica.relogio(); let t = S.t + dt; if (r !== null && Math.abs(r - t) < 0.6) t += (r - t) * 0.25; else if (r !== null && S.fase === 'toca') t = r; const antes = S.t;
      if (S.fase === 'toca') { const n = segue(S, t); if (n) { brilho = Math.max(0.45, brilho - 0.14 * n); luz = 1; corLuz = '#ff8a75'; } const falta = (S.B[0][0] - S.t) / S.passo; if (falta > 0 && falta < PREPARO && Math.ceil(falta) !== conta) { conta = Math.ceil(falta); painel.avisa(String(conta), 0.6); bip(conta === 1 ? 990 : 740, 0.2); }
        if (S.fase === 'fim') { const novo = S.pontos > recorde(); if (novo) { dados[S.nome] = S.pontos; guarda(K, dados); } const a = acerto(S); painel.avisa(a > 85 ? 'Bravo!' : a > 60 ? 'Muito bem!' : 'Fim da música', 2.6, 'bom'); S.novo = novo; if (!dupla) painel.nome('bate', 'De novo'); } } else S.t += dt;
      orquestra.musica.brilho(S.fase === 'fim' ? 1 : brilho, acerto(S) / 100); luz = Math.max(0, luz - dt * 3.2); painel.placar(`${S.pontos}`, `${S.nome}\nAcerto: ${acerto(S)}%${dupla ? '' : `\nRecorde: ${recorde()}`}`); pose(eu, dt, antes); desenha();
    },
    /** lente atrás do regente, com a orquestra inteira na frente */
    lente(des, alvo, estreita) { des.set(px + (estreita ? 0.5 : 1.1), py + (estreita ? 2.5 : 2.1), pz + (estreita ? 4.6 : 3.7)); alvo.set(px, py + (estreita ? 0.7 : 0.95), pz - 2); } };
  // o gesto desce em cada batida e sobe entre elas; o lado muda a cada tempo do compasso
  function pose(eu, dt) {
    const i = S.B.findIndex((b) => b[0] > S.t), a = i > 0 ? S.B[i - 1][0] : S.B[0][0] - S.passo * Math.ceil((S.B[0][0] - S.t) / S.passo), b = i > 0 ? S.B[i][0] : a + S.passo, parado = i < 0, k = parado ? 1 : Math.max(0, Math.min(1, (S.t - a) / (b - a))), n = parado ? 0 : Math.max(0, i - 1), forte = i > 0 && S.B[i - 1][1], alto = parado ? 0.02 : Math.sin(k * Math.PI) * (forte ? 0.3 : 0.2), l = parado ? 0 : LADOS[n % 4] + (LADOS[(n + 1) % 4] - LADOS[n % 4]) * k * k * (3 - 2 * k);
    eu.toca('Parado', 1, 0.15); eu.f.position.set(px, py, pz); eu.f.rotation.set(0, Math.PI, 0); animar(eu, dt); eu.f.updateMatrixWorld(true); mao.set(px + 0.43 + l * 0.8, py + 1.2 + alto * 1.6, pz - 0.36); esq.set(px - 0.43 - l * 0.5, py + 1.18 + alto * 1.25, pz - 0.33); if (parado) { mao.set(px + 0.3, py + 0.95, pz - 0.25); esq.set(px - 0.3, py + 0.95, pz - 0.25); }
    polo.set(0.7, -0.6, 0.35); alcancar(eu, 'RightArm', 'RightForeArm', 'RightHand', mao, polo); polo.set(-0.7, -0.6, 0.35); alcancar(eu, 'LeftArm', 'LeftForeArm', 'LeftHand', esq, polo); eu.f.updateMatrixWorld(true); eu.ossos.RightHand?.getWorldPosition(X); Y.set(-0.1, 0.55 + alto * 2, -0.75).normalize(); X.addScaledVector(Y, 0.07); const p = X.clone(); Z.set(0, 1, 0); X.crossVectors(Y, Z).normalize(); Z.crossVectors(X, Y); orquestra.batuta = M.makeBasis(X, Y, Z).setPosition(p);
  }
  function desenha() { const W = 840, A = 128, x0 = 150, escala = 230; c.clearRect(0, 0, W, A); c.lineWidth = 3; c.strokeStyle = 'rgba(255,255,255,.35)'; c.beginPath(); c.moveTo(30, 64); c.lineTo(W - 30, 64); c.stroke(); for (let i = Math.max(0, S.prox - 1); i < S.B.length; i++) { const d = S.B[i][0] - S.t, x = x0 + d * escala; if (x > W - 34) break; if (x < 30 || i < S.prox) continue; const f = S.B[i][1]; c.fillStyle = f ? '#ffd21f' : '#fff'; c.globalAlpha = Math.min(1, (W - 34 - x) / 60); c.beginPath(); c.arc(x, 64, f ? 25 : 17, 0, 7); c.fill(); c.globalAlpha = 1; } c.lineWidth = 7; c.strokeStyle = luz > 0 ? corLuz : 'rgba(255,255,255,.9)'; c.beginPath(); c.arc(x0, 64, 36 + luz * 11, 0, 7); c.stroke(); }
  return api;
}
