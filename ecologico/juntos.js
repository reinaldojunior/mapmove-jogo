// As outras pessoas que estão no parque agora, os gestos e o botão. O corpo de cada uma usa as mesmas peças do corredor daqui: andar, correr, pular e nadar iguais.
import * as THREE from 'three';
import { PERSONAGENS } from '../src/personagens.js';
import { itensDoCorpo } from '../src/itensPadrao.js';
import { apontar, alcancar } from '../taquaral/nado.js';
import { posarPulo } from '../taquaral/pulo.js';
import { prancha, DECK } from '../taquaral/skate.js';
import { criarNado } from './nadar.js';
import { som } from './corpo.js';
import { LIGACAO } from './juntos-ligacao.js';
import { criarRoda, porAbas, porInternet, previsto, curto, GESTOS, GRUPOS, LOTA, MODO, PARADO, PERTO } from './juntos-rede.js';

export const PROVA = '1-meia-maratona-de-indaiatuba-2026-12-13';
const CORES = ['#ff5a5f', '#2f9bff', '#ffb000', '#8a5cff', '#19b36b', '#ff7ad1', '#00b8c4', '#e06b1f'], CHAVE = 'ecologico-juntos', sv = (k) => { const c = Math.max(0, Math.min(1, k)); return c * c * (3 - 2 * c); };
const giroCerto = (d) => ((d + Math.PI) % 6.28318 + 6.28318) % 6.28318 - Math.PI;
export const corDe = (i) => CORES[[...i].reduce((a, c) => (a * 31 + c.charCodeAt(0)) % 9973, 7) % CORES.length];

// gesto por cima da animação; t = segundos desde o começo. alvo: ponto da mão no "toca aqui"
const polo = new THREE.Vector3(), mao = new THREE.Vector3(), qm = new THREE.Quaternion();
export function posarGesto(o, g, t, alvo) {
  const G = GESTOS[g]; if (!G || !o.ossos.RightArm) return; const k = sv(t / 0.25) * sv((G.dura - t) / 0.3); if (k <= 0) return; o.f.updateMatrixWorld(true); const S = Math.sin(t * 9);
  if (g === 'aceno') { apontar(o, 'RightArm', 'RightForeArm', -0.75, 0.55, 0.15, k); apontar(o, 'RightForeArm', 'RightHand', -0.12 + S * 0.42, 1, 0.12, k); }
  else if (g === 'palmas') { const a = 0.32 + 0.3 * Math.abs(Math.sin(t * 8)); for (const [n, l] of [['Left', 1], ['Right', -1]]) { apontar(o, n + 'Arm', n + 'ForeArm', l * 0.45, -0.75, 0.6, k); apontar(o, n + 'ForeArm', n + 'Hand', l * (a - 0.62), 0.45, 1, k); } }
  else if (g === 'danca') { const s = Math.sin(t * 6), c = Math.cos(t * 6); o.ossos.Hips?.rotateY(s * 0.22 * k); o.ossos.Spine?.rotateZ(s * 0.13 * k); o.f.updateMatrixWorld(true); for (const [n, l] of [['Left', 1], ['Right', -1]]) { const u = l * s; apontar(o, n + 'Arm', n + 'ForeArm', l * 0.8, 0.1 + u * 0.55, 0.35, k); apontar(o, n + 'ForeArm', n + 'Hand', l * (0.1 + 0.3 * c * l), 1, 0.35, k); const j = Math.max(0, u) * 0.6 * k; apontar(o, n + 'UpLeg', n + 'Leg', l * 0.16, -Math.cos(j), Math.sin(j), k); apontar(o, n + 'Leg', n + 'Foot', l * 0.06, -Math.cos(j), -Math.sin(j), k); } }
  else if (g === 'toca' || g === 'bate') {
    if (alvo) { o.corpo.getWorldQuaternion(qm); polo.set(-0.6, -1, 0).applyQuaternion(qm); o.ossos.RightHand.getWorldPosition(mao).lerp(alvo, k); alcancar(o, 'RightArm', 'RightForeArm', 'RightHand', mao, polo); }
    else { apontar(o, 'RightArm', 'RightForeArm', -0.35, 0.5, 0.75, k); apontar(o, 'RightForeArm', 'RightHand', 0, 1, 0.35 + 0.08 * S, k); }
  }
}

// marca de cor em cima da cabeça: distingue quem é gente de verdade de quem é do cenário; mostra o desenho do gesto por um instante
function marca(cor) {
  const c = document.createElement('canvas'); c.width = c.height = 96; const g = c.getContext('2d'), t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, depthWrite: false, transparent: true, toneMapped: false, fog: false })); let tem = null;
  s.desenha = (e) => { if (e === tem) return; tem = e; g.clearRect(0, 0, 96, 96); if (e) { g.fillStyle = '#fff'; g.beginPath(); g.arc(48, 48, 44, 0, 7); g.fill(); g.lineWidth = 6; g.strokeStyle = cor; g.stroke(); g.font = '52px system-ui, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(e, 48, 52); } else { g.fillStyle = cor; g.strokeStyle = '#fff'; g.lineWidth = 7; g.lineJoin = 'round'; g.beginPath(); g.moveTo(24, 34); g.lineTo(72, 34); g.lineTo(48, 70); g.closePath(); g.stroke(); g.fill(); } t.needsUpdate = true; }; s.desenha(null); return s;
}

const CSS = `#jt { position: fixed; right: calc(14px + var(--sr)); top: max(12px, var(--st)); display: grid; grid-template-areas: "q" "a" "g" "l"; justify-items: end; align-items: start; gap: 8px; z-index: 3; } #jt button { height: 42px; border: 2px solid rgba(255,255,255,.75); border-radius: 21px; background: rgba(20,32,48,.82); color: #fff; font: 800 14px system-ui, sans-serif; padding: 0 13px; white-space: nowrap; touch-action: manipulation; }
#jt button:focus-visible { outline: 3px solid #ffd21f; outline-offset: 2px; } #jtQ { grid-area: q; } #jtA { grid-area: a; } #jt #bLargada { grid-area: l; background: rgba(211,34,58,.92); } #jt:not(.on) #jtQ, #jt:not(.on) #jtA { display: none; } #jt #jtQ.nao { opacity: .7; } #jtG { grid-area: g; display: none; gap: 8px; justify-items: end; } #jt.abre #jtG { display: grid; }
html.deitada #jt { grid-template-areas: "l q" "g a"; } html.deitada #jtG { grid-template-columns: auto auto; } body.noSkate #jt, body.noJogo #jt, body.foto #jt { display: none; }`;

export function criarJuntos({ J, eu, quem, cena, cam, pessoa, piso, limites, uTempo, nivel, aviso, estado, modo = null }) {
  const VEMOS = [8, 6, 4][nivel], catalogo = { pers: PERSONAGENS, itens: (p) => itensDoCorpo(PERSONAGENS[p].padrao) }, meu = { id: quem.id, itens: quem.itens }, corpos = new Map(); let grupo = 1, entrou = 0, quieto = 0, dorme = null, lotado = false, via = null, on = false, conectado = false, pedido = null, meuGesto = null, tentando = false, fila = Promise.resolve(), oculta = 0;
  const S = document.createElement('style'); S.textContent = CSS; document.head.append(S); const caixa = document.createElement('div'); caixa.id = 'jt'; caixa.innerHTML = '<button id="jtQ" aria-live="polite"></button><button id="jtA" aria-expanded="false">👋 Gestos</button><div id="jtG"></div><button id="bLargada">🏁 Ir para a largada</button>'; document.body.append(caixa); const bQ = caixa.querySelector('#jtQ'), bL = caixa.querySelector('#bLargada'), bA = caixa.querySelector('#jtA'), bG = caixa.querySelector('#jtG');
  bL.addEventListener('click', () => { location.href = '/?largada=' + PROVA; }); // volta para a prova que abre este parque, como no Taquaral
  const texto = () => { const n = roda.G.size; bQ.className = on ? '' : 'nao'; bQ.textContent = dorme ? '👥 Em pausa' : !on ? (lotado ? '👥 Parque cheio' : '👥 Sozinho') : !conectado ? '👥 Conectando…' : n ? `👥 ${n + 1} no parque` : '👥 Só você agora'; bQ.setAttribute('aria-label', bQ.textContent + (on ? '. Toque para passear sozinho' : '. Toque para ver quem está no parque')); bA.style.display = on ? '' : 'none'; if (!on) abre(false); };
  const abre = (v) => { caixa.classList.toggle('abre', v); bA.setAttribute('aria-expanded', v); };
  const roda = criarRoda({ limites, catalogo, corpo: meu, manda: (t, d) => via?.manda(t, d), ouve: {
    chegou: (p) => { aviso('Chegou alguém no parque 👋'); texto(); const c = corpos.get(p.i) ?? { p }; corpos.set(p.i, c); fila = fila.then(() => nasce(p)).catch((e) => console.warn('juntos', e)); },
    saiu: (p) => { const c = corpos.get(p.i); corpos.delete(p.i); some(c); if (pedido?.p === p) pedido = null; texto(); },
    gesto: (p) => { const c = corpos.get(p.i), g = p.gesto; if (c) c.gesto = { g: g.g, t: 0, com: g.p }; if (g.g === 'toca' && g.p === roda.id) pedido = { p, t: 0 }; if (g.g === 'bate' && g.p === roda.id && meuGesto?.g === 'toca') bate(p, false); else if (g.g === 'bate' && g.p && corpos.get(g.p)?.gesto) corpos.get(g.p).gesto = { g: 'bate', t: 0, com: p.i }; },
  } });
  // um corpo por vez, para o jogo não engasgar quando chega muita gente
  async function nasce(p) {
    if (!roda.G.has(p.i)) return; const c = corpos.get(p.i), o = await pessoa({ id: p.corpo.id, pers: PERSONAGENS[p.corpo.id], capacete: PERSONAGENS[p.corpo.id].humano !== false, itens: p.corpo.itens }, 1.78); if (corpos.get(p.i) !== c || !roda.G.has(p.i)) { some({ o }); return; }
    cena.add(o.f); const [x, , z] = p.e, j = { p: new THREE.Vector3(x, piso(x, z), z), vy: 0, ang: p.e[3], v: 0, noAr: false, nada: false, salta: false, pousa: 9 }; Object.assign(c, { o, j, nado: criarNado({ J: j, eu: o, uTempo, piso, sons: null, nivel: 2 }), marca: marca(corDe(p.i)) }); cena.add(c.marca);
  }
  function some(c) { if (!c) return; if (c.o) { c.o.f.removeFromParent(); c.o.mix.stopAllAction(); c.o.f.traverse((m) => { if (!m.isMesh) return; m.geometry.dispose(); for (const t of [].concat(m.material)) { t.map?.dispose(); t.dispose(); } m.skeleton?.dispose(); }); } if (c.marca) { c.marca.removeFromParent(); c.marca.material.map.dispose(); c.marca.material.dispose(); } if (c.tab) { c.tab.removeFromParent(); c.tab.traverse((m) => { m.geometry?.dispose(); }); } }
  const pe = new THREE.Vector3(), M = new THREE.Vector3();
  // ponto em que as duas mãos se encontram: no meio dos dois, na altura do rosto do mais baixo
  const encontro = (a, b) => M.set((a.x + b.x) / 2, Math.min(a.y, b.y) + 1.52, (a.z + b.z) / 2), daPessoa = (i) => (i === roda.id ? J.p : corpos.get(i)?.j?.p);
  function mexe(c, dt) {
    const { p, j, o } = c, t = roda.agora - p.t, [x, y, z] = previsto(p.e, t), m = p.e[5], longe = Math.hypot(x - j.p.x, z - j.p.z), k = longe > 14 ? 1 : Math.min(1, dt * 7), vai = t < 2.5 && m !== MODO.parado ? p.e[4] : 0; j.p.x += (x - j.p.x) * k; j.p.z += (z - j.p.z) * k; j.v += (vai - j.v) * Math.min(1, dt * 8); j.ang += giroCerto(p.e[3] - j.ang) * Math.min(1, dt * 9);
    const chao = piso(j.p.x, j.p.z); j.nada = m === MODO.agua; if (m === MODO.ar && !j.noAr && !c.voou) { j.noAr = c.voou = true; j.vy = 6.6; j.tAr = 0; j.y0 = j.p.y; } if (m !== MODO.ar) c.voou = false; j.pousa += dt;
    if (j.noAr) { j.tAr += dt; j.vy -= 17 * dt; j.p.y += j.vy * dt; if (j.vy < 0 && (j.p.y <= chao || m === MODO.agua || j.tAr > 3)) { j.noAr = false; j.pousa = 0; } } else { const a = m === MODO.agua || m === MODO.skate ? y : chao; j.p.y += (a - j.p.y) * (Math.abs(a - j.p.y) > 3 ? 1 : Math.min(1, dt * 14)); }
    if (m === MODO.skate) { if (!c.tab) { c.tab = prancha(); cena.add(c.tab); } c.tab.visible = true; c.tab.position.copy(j.p); c.tab.rotation.set(0, Math.PI - j.ang, 0); } else if (c.tab) c.tab.visible = false;
    if (j.noAr || j.nada || m === MODO.skate) o.toca('Parado', 1, 0.1); else if (j.v > 3.4) o.toca('Run_02', j.v / 6); else if (j.v > 0.25) o.toca('Walking', j.v / 1.7); else o.toca('Parado');
    let lado = j.ang; const G = c.gesto, com = G?.com && daPessoa(G.com); if (com && j.v < 0.5) lado = Math.atan2(com.x - j.p.x, -(com.z - j.p.z)); c.giro = (c.giro ?? lado) + giroCerto(lado - (c.giro ?? lado)) * Math.min(1, dt * 10);
    o.f.position.copy(j.p); o.f.rotation.set(0, Math.PI - (com ? c.giro : j.ang) + (m === MODO.skate ? Math.PI / 2 : 0), 0); c.nado.postura(dt, pe); if (!j.nada) { if (m === MODO.skate) deSkate(o); else posarPulo(o, j); }
    if (G) { G.t += dt; if (G.t > GESTOS[G.g].dura || j.nada || (G.g !== 'aceno' && j.v > 0.8)) c.gesto = null; else posarGesto(o, G.g, G.t, G.g === 'bate' && com ? encontro(j.p, com) : null); }
    c.marca.desenha(c.gesto ? GESTOS[c.gesto.g].e : null); c.marca.position.set(j.p.x, j.p.y + (j.nada ? 1.75 : 2.3), j.p.z); const d = cam.position.distanceTo(c.marca.position); c.marca.scale.setScalar((c.gesto ? 0.52 : 0.36) * Math.max(1, d / 14));
  }
  function deSkate(o) { o.f.position.y += DECK - 0.17; o.f.updateMatrixWorld(true); for (const [n, l] of [['Left', 1], ['Right', -1]]) { apontar(o, n + 'UpLeg', n + 'Leg', l * 0.42, -0.85, 0.5); apontar(o, n + 'Leg', n + 'Foot', l * 0.12, -1, -0.42); apontar(o, n + 'Foot', n + 'ToeBase', 0, -0.35, 1); apontar(o, n + 'Arm', n + 'ForeArm', l * 0.9, -0.45, 0.2); apontar(o, n + 'ForeArm', n + 'Hand', l * 0.6, -0.3, 0.6); } o.ossos.Spine?.rotateX(0.25); }
  function meuGestoAgora(g, com = null) { meuGesto = { g, t: 0, com }; }
  function bate(p, avisa) { meuGestoAgora('bate', p.i); const c = corpos.get(p.i); if (c) c.gesto = { g: 'bate', t: 0, com: roda.id }; if (avisa) roda.gesto('bate', p.i); pedido = null; som(0, 0.35, 0.09); aviso('Toca aqui! 🙌'); }
  const vizinho = () => { let m = null, d = PERTO; for (const [, c] of corpos) if (c.j && c.p.e[5] === MODO.solto) { const q = Math.hypot(c.j.p.x - J.p.x, c.j.p.z - J.p.z); if (q < d) { d = q; m = c.p; } } return m; };
  function faz(g) { if (J.modo || J.nada || J.noAr) return; abre(false); if (g === 'toca') { if (pedido) return bate(pedido.p, true); const p = vizinho(); if (!p) { aviso('Chegue perto de alguém'); return; } meuGestoAgora('toca', p.i); roda.gesto('toca', p.i); return; } meuGestoAgora(g); roda.gesto(g); }
  for (const g of ['aceno', 'palmas', 'danca', 'toca']) { const b = document.createElement('button'); b.textContent = `${GESTOS[g].e} ${GESTOS[g].t}`; b.addEventListener('click', () => { faz(g); b.blur(); }); bG.append(b); }
  bA.addEventListener('click', () => { abre(!caixa.classList.contains('abre')); bA.blur(); }); bQ.addEventListener('click', () => { bQ.blur(); dorme = null; lotado = false; if (on) desliga(); else liga(); try { localStorage.setItem(CHAVE, on ? '1' : '0'); } catch { /* sem armazenamento */ } });

  const recebe = (t, d) => roda.recebe(t, d), pronto = (v) => { if (!on) return; if (v) { conectado = true; entrou = 0; roda.entra(curto(estado())); } else { conectado = false; roda.sai(); } texto(); };
  let vez = 0;
  async function liga() { if (on || tentando) return; on = tentando = true; const minha = ++vez; caixa.classList.add('on'); texto(); try { const v = modo === 'aba' ? porAbas(recebe, (k) => { if (minha === vez) pronto(k); }, grupo) : await porInternet(LIGACAO, recebe, (k) => { if (minha === vez) pronto(k); }, grupo); if (minha !== vez || !on) v.fecha(); else via = v; } catch (e) { console.warn('juntos', e); on = false; } tentando = false; texto(); }
  function desliga() { vez++; tentando = false; if (conectado) roda.sai(); conectado = false; on = false; const v = via; via = null; setTimeout(() => v?.fecha(), 250); /* tempo de a despedida sair */ meuGesto = pedido = null; texto(); }
  const podia = modo === 'aba' || !!(LIGACAO.url && LIGACAO.chave); let guardou = null; try { guardou = localStorage.getItem(CHAVE); } catch { /* sem armazenamento */ }
  if (podia && modo !== '0') { caixa.classList.add('on'); texto(); if (guardou !== '0') liga(); }
  // tela apagada ou outra aba por mais de 40 s: sai da roda e volta sozinho
  let dormia = false; document.addEventListener('visibilitychange', () => { clearTimeout(oculta); if (document.hidden) { if (on) oculta = setTimeout(() => { dormia = true; desliga(); }, 40000); } else if (dormia) { dormia = false; if (!dorme) liga(); } }); addEventListener('pagehide', () => { if (conectado) roda.sai(); }); addEventListener('pageshow', (e) => { if (e.persisted && conectado) roda.entra(curto(estado())); });
  return { roda, corpos, faz, liga, desliga, get on() { return on; }, get conectado() { return conectado; }, get pedido() { return pedido; },
    // botão de ação: alguém aqui do lado está com a mão levantada
    acao: () => (pedido && Math.hypot(pedido.p.e[0] - J.p.x, pedido.p.e[2] - J.p.z) < PERTO + 1 ? ['🙌 Toca aqui!', () => { if (pedido) bate(pedido.p, true); }] : null),
    atualizar(dt) {
      // freio: dois minutos sem se mexer, sai da roda; andou de novo, volta
      if (dorme) { if (Math.hypot(J.p.x - dorme[0], J.p.z - dorme[1]) > 0.5) { dorme = null; quieto = 0; liga(); } return; }
      if (!on || !conectado) return; quieto = J.v > 0.1 || J.modo || J.noAr || meuGesto || pedido ? 0 : quieto + dt; if (quieto > PARADO) { desliga(); dorme = [J.p.x, J.p.z]; texto(); return; }

      // grupo cheio: quem acabou de chegar vai para o próximo; sem lugar em nenhum, passeia sozinho
      if (entrou < 3 && (entrou += dt) >= 3 && roda.G.size >= LOTA) { const ha = grupo < GRUPOS; grupo = ha ? grupo + 1 : 1; desliga(); if (ha) setTimeout(liga, 400); else { lotado = true; texto(); aviso('Parque cheio: passeio sozinho por enquanto'); } return; }
      roda.anda(dt, estado()); if (pedido && (pedido.t += dt) > GESTOS.toca.dura) pedido = null;
      const L = [...corpos.values()].filter((c) => c.j).map((c) => [Math.hypot(c.p.e[0] - J.p.x, c.p.e[2] - J.p.z), c]).sort((a, b) => a[0] - b[0]);
      L.forEach(([d, c], i) => { const v = i < VEMOS && d < 160 && c.p.e[5] !== MODO.oculto && J.modo !== 'fundo' && J.modo !== 'motorhome'; if (v || c.o.f.visible) { if (v) mexe(c, dt); else if (c.tab) c.tab.visible = false; } c.o.f.visible = v && c.o.f.position.distanceTo(cam.position) > 1.3; c.marca.visible = v; });
    },
    // o gesto de quem joga: chamar depois da pose do corpo
    posarEu(dt) { if (!meuGesto) return; const G = meuGesto; G.t += dt; if (G.t > GESTOS[G.g].dura || J.modo || J.noAr || J.nada || (G.g !== 'aceno' && J.v > 0.8)) { meuGesto = null; return; } const com = G.com && daPessoa(G.com); if (com && J.v < 0.5) { J.ang += giroCerto(Math.atan2(com.x - J.p.x, -(com.z - J.p.z)) - J.ang) * Math.min(1, dt * 10); eu.f.rotation.y = Math.PI - J.ang; } posarGesto(eu, G.g, G.t, G.g === 'bate' && com ? encontro(J.p, com) : null); },
    pontos: () => [...corpos.values()].filter((c) => c.p.e[5] !== MODO.oculto).map((c) => [c.j?.p.x ?? c.p.e[0], c.j?.p.z ?? c.p.e[2], corDe(c.p.i)]) };
}
