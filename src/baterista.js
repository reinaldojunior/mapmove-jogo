// Capivara baterista no alto do elevado da Meia de Indaiatuba (referência ao baterista que tocou ali na prova).
// Só cenário e som: não é obstáculo, não mexe na corrida nem no ranking.
//
// - Modelo: /modelos/capivara-baterista.glb (Meshy, montado em docs/personagens/baterista/): nós `cabeca`, `bracoD` e
//   `bracoE` com o pivô no pescoço e nos ombros, animados aqui no ritmo da música (135 batidas por minuto).
// - Música: /som/baterista.mp3 ("Bateria em Fúria", Suno, enviada pelo dono do site), trecho de 1:10 a 3:06 da
//   faixa. Começa baixinho ~600 m antes do baterista e sobe até o máximo nele; o ápice (2:36 da faixa) cai quando o
//   corredor passa: a velocidade da música varia um pouco (±10%, sem mudar o tom) para acertar a chegada. Depois de
//   passar, baixa e some; a música do jogo abaixa enquanto ela toca e volta ao normal.
// - Fumaça: os dois canhões da frente do palco soltam fumaça no ápice (ou, sem música, quando o corredor chega).

import * as THREE from 'three';

export const BATIDA = 60 / 135; // s por batida
export const INICIO = 70; // s da faixa original em que começa o trecho do arquivo
export const APICE = 156; // s da faixa original (2:36): quando o corredor passa pelo baterista
export const ZONA = 600; // m antes do baterista em que a música começa
export const DEPOIS = 300; // m depois dele em que ela acaba
const ESCALA = 1.7; // palco de ~3,2 m × 2,4 m, baterista com ~2,8 m: dá para ver de longe
// no meio da rua, como o baterista de verdade: quem corre passa pelos lados (é obstáculo: esbarrou, tropeça).
// Com as caixas de som, ocupa ~4,6 m dos 8 m da rua
const CAIXA = { x: 1.98, z: 0.95, larg: 0.62, alt: 1.5, prof: 0.55 }; // caixas de som dos lados, na frente do palco
export const OBSTACULO = { larg: 2 * (CAIXA.x + CAIXA.larg / 2), prof: 2.4, h: 3 };

const VOLUME_MAX = 0.85; // da música do baterista em cima dele (a do jogo toca a 0,4)

// degradê entre as duas músicas pela distância até o baterista (positiva antes de chegar): 0 = só a do jogo,
// 1 = só a do baterista. Sobe aos poucos de 600 m até ele e volta a 0 nos 300 m depois
export function mistura(dist) {
  if (dist > ZONA || dist < -DEPOIS) return 0;
  const x = dist >= 0 ? 1 - dist / ZONA : 1 + dist / DEPOIS;
  return x * x * (3 - 2 * x); // começo e fim suaves
}
// volumes de mesma potência (a soma soa constante, sem buraco no meio do degradê): [baterista 0–1, jogo 0–1]
export const volumes = (x) => [Math.sin((x * Math.PI) / 2), Math.cos((x * Math.PI) / 2)];

// golpes da bateria no trecho do arquivo (detectados no próprio áudio): grade de colcheias (meia batida) a partir de
// GRADE_FASE s; um dígito por colcheia com a força do ataque (0 = nada; 2+ = golpe; 5+ = acento, as duas baquetas)
export const GRADE_FASE = 0.345;
const GOLPES = '10000121323243424342434241313232322122424233514131302220103021313031026352425253424241523242504141413142435342323040312021212030303031234122312223244223233241242224422122235324323262345152402340124011123341334333613231132112412142323323333333423332212111101100426263625252423232423243324231212242323243333332322011211121101132524342333333442222223332223242411121222332213122111242242222204343323223323131223233332322123233332233223213322233232112112121033233333332123221422343334223422000201152224222943510014592328100020';
// golpes de cada braço: direito nas batidas, esquerdo nos contratempos, os dois nos acentos. [tempo, acento]
export const golpesDoBraco = (() => {
  const d = [], e = [];
  for (let k = 0; k < GOLPES.length; k++) {
    const q = +GOLPES[k], t = GRADE_FASE + (k * BATIDA) / 2;
    if (q < 2) continue;
    const ac = q >= 5;
    if (k % 2 === 0 || ac) d.push([t, ac]);
    if (k % 2 === 1 || ac) e.push([t, ac]);
  }
  return { d, e };
})();
// quanto a baqueta está levantada (rad) no tempo t do arquivo: desce e bate no golpe, sobe logo depois e se prepara
// para o próximo; quanto mais espaço até o próximo golpe, mais alto sobe
export function levantar(lista, t) {
  let a = 0, b = lista.length;
  while (a < b) { const m = (a + b) >> 1; if (lista[m][0] <= t) a = m + 1; else b = m; }
  const ant = lista[a - 1], prox = lista[a];
  if (!prox) return 0.2;
  const th = ant ? ant[0] : prox[0] - 1, gap = prox[0] - th, r = Math.min(gap / 2, 0.2);
  const A = (0.16 + 0.26 * Math.min(1, gap / (BATIDA * 1.5))) * (prox[1] ? 1.3 : 1);
  const d1 = t - th, d2 = prox[0] - t;
  const g = d1 < r ? Math.sin((Math.PI / 2) * (d1 / r)) : d2 < r ? Math.sin((Math.PI / 2) * (d2 / r)) : 1;
  return A * g;
}

// velocidade da música para o ápice cair na chegada: `faixa` = segundo da faixa agora, `falta` = segundos até chegar
export function ritmoParaChegar(faixa, falta) {
  if (!(falta > 0.5)) return 1;
  return Math.max(0.9, Math.min(1.1, (APICE - faixa) / falta));
}

// segundo da faixa em que começar para chegar no ápice (nunca antes do começo do arquivo)
export const inicioParaChegar = (falta) => Math.max(INICIO + 0.5, APICE - falta);
// o mais longe (em segundos) que a música consegue começar e ainda acertar o ápice, freando 10%
export const ESPERA_MAX = (APICE - INICIO - 0.5) / 0.9;

let texFumaca = null;
function texturaFumaca() {
  if (texFumaca) return texFumaca;
  const c = document.createElement('canvas'); c.width = c.height = 64;
  const g = c.getContext('2d'), r = g.createRadialGradient(32, 32, 2, 32, 32, 31);
  r.addColorStop(0, 'rgba(255,255,255,0.9)'); r.addColorStop(0.45, 'rgba(240,242,245,0.45)'); r.addColorStop(1, 'rgba(230,232,236,0)');
  g.fillStyle = r; g.fillRect(0, 0, 64, 64);
  texFumaca = new THREE.CanvasTexture(c); texFumaca.colorSpace = THREE.SRGBColorSpace;
  return texFumaca;
}

// bocas dos dois canhões de fumaça da frente do palco (referencial do modelo, antes da escala) e para onde apontam
const CANHOES = [{ p: [-0.79, 0.66, 0.64], dir: [-0.12, 1, 0.08] }, { p: [0.84, 0.66, 0.64], dir: [0.12, 1, 0.08] }];

// pele da frente do bumbo (referencial do modelo, antes da escala): vermelha com "21K INDAIATUBA" e a silhueta da
// cidade, como a da prova, sem as marcas de patrocinador. Centro, raio e inclinação medidos no modelo
const PELE = { c: [0, 0.43, 0.637], r: 0.236, normal: [0.165, 0.14, 1] };
let texPele = null;
function bumbo() {
  if (!texPele) {
    const c = document.createElement('canvas'); c.width = c.height = 512;
    const g = c.getContext('2d');
    g.fillStyle = '#b5121b'; g.beginPath(); g.arc(256, 256, 256, 0, Math.PI * 2); g.fill();
    g.strokeStyle = '#e9d9b0'; g.lineWidth = 14; g.beginPath(); g.arc(256, 256, 246, 0, Math.PI * 2); g.stroke();
    // silhueta de prédios
    g.fillStyle = '#f4e9d0';
    const pred = [[60, 40], [92, 70], [124, 55], [150, 95], [176, 62], [200, 110], [226, 80], [252, 120], [278, 74], [304, 104], [330, 66], [356, 90], [382, 58], [408, 76], [434, 44]];
    for (const [x, h] of pred) g.fillRect(x, 200 - h, 22, h);
    g.fillRect(56, 198, 400, 6);
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#ffffff';
    g.font = 'bold 74px sans-serif'; g.fillText('21K', 256, 262);
    g.font = 'bold 52px sans-serif'; g.fillText('INDAIATUBA', 256, 326);
    g.fillStyle = '#16090a'; g.beginPath(); g.arc(330, 405, 42, 0, Math.PI * 2); g.fill(); // furo do bumbo
    texPele = new THREE.CanvasTexture(c); texPele.colorSpace = THREE.SRGBColorSpace; texPele.anisotropy = 4;
  }
  const m = new THREE.Mesh(new THREE.CircleGeometry(PELE.r, 40), new THREE.MeshStandardMaterial({ map: texPele, roughness: 0.55 }));
  const n = new THREE.Vector3(...PELE.normal).normalize();
  m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), n);
  m.position.set(...PELE.c).addScaledVector(n, 0.006);
  m.name = 'peleDoBumbo';
  return m;
}

// duas caixas de som altas de cada lado, na frente do palco (sem marca), já no tamanho final
function caixasDeSom() {
  const g = new THREE.Group(); g.name = 'caixasDeSom';
  const corpo = new THREE.MeshStandardMaterial({ color: 0x15171b, roughness: 0.6 }), tela = new THREE.MeshStandardMaterial({ color: 0x2a2e35, roughness: 0.9 });
  const aro = new THREE.MeshStandardMaterial({ color: 0x0b0c0e, roughness: 0.4 }), led = new THREE.MeshBasicMaterial({ color: 0x2f7dff });
  for (const lado of [-1, 1]) {
    const c = new THREE.Group();
    const caixa = new THREE.Mesh(new THREE.BoxGeometry(CAIXA.larg, CAIXA.alt, CAIXA.prof), corpo); caixa.position.y = CAIXA.alt / 2 + 0.06; c.add(caixa);
    for (const [y, r] of [[0.45, 0.22], [1.08, 0.22]]) { // dois alto-falantes
      const a = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 0.04, 28), aro); a.rotation.x = Math.PI / 2; a.position.set(0, y + 0.06, CAIXA.prof / 2 + 0.01); c.add(a);
      const t = new THREE.Mesh(new THREE.CircleGeometry(r * 0.8, 28), tela); t.position.set(0, y + 0.06, CAIXA.prof / 2 + 0.032); c.add(t);
    }
    const fita = new THREE.Mesh(new THREE.BoxGeometry(CAIXA.larg + 0.01, 0.03, CAIXA.prof + 0.01), led); fita.position.y = CAIXA.alt * 0.77 + 0.06; c.add(fita);
    for (const [px, pz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { const pe = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.06, 0.08), aro); pe.position.set(px * (CAIXA.larg / 2 - 0.06), 0.03, pz * (CAIXA.prof / 2 - 0.06)); c.add(pe); }
    c.position.set(lado * CAIXA.x, 0, CAIXA.z); c.rotation.y = -lado * 0.18; // viradas um pouco para quem chega
    c.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
    g.add(c);
  }
  return g;
}

export function criarBaterista({ scene, carregar, preparar = () => {}, som, musicaDoJogo, obstaculo = null }) {
  const B = {
    raiz: null, modelo: null, partes: null, s: null, pista: null, ativo: false, pedido: false,
    el: null, saida: null, ganhoEl: false, tocando: false, disparou: false, passou: false, relogio: 0,
    fumaca: [], jatos: 0, proxJato: 0, tf: 0
  };

  function pedir() {
    if (B.pedido) return; B.pedido = true;
    carregar('/modelos/capivara-baterista.glb').then((g) => {
      const m = g.scene; preparar(m);
      m.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
      const caixa = new THREE.Box3().setFromObject(m); m.position.y = -caixa.min.y;
      m.scale.setScalar(ESCALA); m.position.y *= ESCALA;
      m.add(bumbo()); // pele vermelha do bumbo, como a do baterista da prova
      const parte = (n) => { const o = m.getObjectByName(n); return o ? { o, q0: o.quaternion.clone() } : null; };
      B.partes = { cabeca: parte('cabeca'), d: parte('bracoD'), e: parte('bracoE') };
      B.modelo = m;
      montar();
    }).catch((e) => console.warn('baterista', e));
  }

  // pista com o elevado já montado: o baterista fica no meio da rua, no meio do trecho mais alto, de frente para
  // quem sobe
  function posicionar(pista, emEst, s0, s1) {
    limpar();
    let max = 0;
    for (let s = s0; s <= s1; s += 1) max = Math.max(max, pista.elevacao?.(s) || 0);
    if (max < 1) return;
    let a = null, b = null;
    for (let s = s0; s <= s1; s += 1) if ((pista.elevacao?.(s) || 0) > max - 0.05) { a ??= s; b = s; }
    B.s = (a + b) / 2; B.pista = pista; B.ativo = true;
    pedir();
    const p = emEst(B.s);
    B.raiz = new THREE.Group();
    B.raiz.position.set(p.x, p.y + 0.02, p.z);
    B.raiz.rotation.y = -p.ang; // frente do modelo (+z) para trás na prova: de frente para quem sobe
    B.raiz.name = 'capivaraBaterista';
    scene.add(B.raiz);
    montar();
  }
  // só com o modelo carregado: palco, caixas de som e o obstáculo (sem o modelo não fica parede invisível na rua)
  function montar() {
    if (!B.raiz || !B.modelo || B.raiz.children.includes(B.modelo)) return;
    B.raiz.add(B.modelo, caixasDeSom());
    B.ent = obstaculo?.({ s: B.s, d: 0, ...OBSTACULO });
  }

  function limpar() {
    parar();
    if (B.raiz) { scene.remove(B.raiz); if (B.modelo) B.raiz.remove(B.modelo); }
    if (B.ent) { B.ent.pego = true; B.ent = null; } // sai da lista de obstáculos no próximo quadro
    for (const f of B.fumaca) f.parent?.remove(f);
    B.fumaca = []; B.raiz = null; B.ativo = false; B.s = null; B.disparou = false; B.passou = false; B.jatos = 0;
  }

  // ─── música ───
  function audio() {
    if (B.el) return B.el;
    const a = new Audio(); a.preload = 'auto'; a.setAttribute('playsinline', ''); a.src = '/som/baterista.mp3';
    a.preservesPitch = true; a.webkitPreservesPitch = true; a.mozPreservesPitch = true;
    B.el = a;
    return a;
  }
  // iPhone: o elemento só toca depois de um toque; chamado na largada (dentro do toque)
  function destravar() {
    if (!B.ativo && !B.pedido) return;
    const a = audio();
    if (B.destravado) return;
    a.muted = true;
    a.play().then(() => { a.pause(); a.muted = false; B.destravado = true; }).catch(() => { a.muted = false; });
  }
  function ligarSaida() {
    if (B.saida !== null) return;
    B.saida = false;
    try { B.saida = som.conectarElemento?.(audio()) || false; } catch { B.saida = false; }
  }
  function volume(v) {
    if (B.saida) B.saida.gain.setTargetAtTime(v, B.saida.ctx.currentTime, 0.15);
    else if (B.el) B.el.volume = Math.max(0, Math.min(1, v));
  }
  function parar() {
    if (B.el && B.tocando) { B.el.pause(); }
    B.tocando = false;
    musicaDoJogo(1);
  }
  const faixa = () => (B.el ? B.el.currentTime + INICIO : 0);

  // ─── fumaça ───
  function jato(t) {
    if (!B.raiz) return;
    const tex = texturaFumaca();
    for (const c of CANHOES) {
      for (let i = 0; i < 5; i++) {
        const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, opacity: 0.95, color: 0xffffff }));
        sp.position.set(c.p[0] * ESCALA, c.p[1] * ESCALA, c.p[2] * ESCALA);
        const v = new THREE.Vector3(c.dir[0] + (Math.random() - 0.5) * 0.18, c.dir[1], c.dir[2] + (Math.random() - 0.5) * 0.18).normalize().multiplyScalar(7 + Math.random() * 3);
        sp.userData = { v, t0: t, vida: 2.4 + Math.random() * 1, tam: 0.5 + Math.random() * 0.3 };
        sp.scale.setScalar(sp.userData.tam);
        B.raiz.add(sp); B.fumaca.push(sp);
      }
    }
  }
  function soltarFumaca() { B.jatos = 9; B.proxJato = B.tf; } // 9 jatos, um a cada meia batida (~2 s)

  function animarFumaca(dt) {
    B.tf += dt;
    if (B.jatos > 0 && B.tf >= B.proxJato) { jato(B.tf); B.jatos--; B.proxJato = B.tf + BATIDA / 2; }
    B.fumaca = B.fumaca.filter((f) => {
      const u = f.userData, k = (B.tf - u.t0) / u.vida;
      if (k >= 1) { f.parent?.remove(f); f.material.dispose(); return false; }
      u.v.multiplyScalar(Math.exp(-dt * 1.4)); u.v.y += dt * 0.4; // coluna que freia no ar e se abre em nuvem
      f.position.addScaledVector(u.v, dt);
      f.scale.setScalar(u.tam + k * 3.8);
      f.material.opacity = 0.95 * Math.pow(1 - k, 1.3) * Math.min(1, k * 12 + 0.4);
      return true;
    });
  }

  // ─── animação no ritmo ───
  const _q = new THREE.Quaternion(), _x = new THREE.Vector3(1, 0, 0), _y = new THREE.Vector3(0, 1, 0);
  function animar(tFaixa, forte) {
    const P = B.partes;
    if (!P) return;
    const t = tFaixa - INICIO; // tempo no arquivo, o mesmo dos golpes
    // baquetas: cada braço desce no golpe dele (detectado na música) e sobe entre um e outro
    if (P.d) P.d.o.quaternion.copy(P.d.q0).premultiply(_q.setFromAxisAngle(_x, -levantar(golpesDoBraco.d, t)));
    if (P.e) P.e.o.quaternion.copy(P.e.q0).premultiply(_q.setFromAxisAngle(_x, -levantar(golpesDoBraco.e, t)));
    if (P.cabeca) { // balança a cabeça na batida (mais forte no ápice) e vai de um lado para o outro a cada compasso
      const fase = (((t - GRADE_FASE) / BATIDA) % 1 + 1) % 1;
      const nod = Math.pow(Math.cos(Math.PI * fase), 8) * (forte ? 0.16 : 0.09);
      P.cabeca.o.quaternion.copy(P.cabeca.q0).premultiply(_q.setFromAxisAngle(_x, nod))
        .premultiply(_q.setFromAxisAngle(_y, Math.sin((t * Math.PI) / (BATIDA * 4)) * 0.12));
    }
  }

  // a cada quadro: `estado` do jogo (modo, s, v), `velocidadeMundo` em m/s no percurso, `musicaLigada`
  function quadro(dt, { modo, s, velocidadeMundo, musicaLigada }) {
    if (!B.ativo || B.s == null) return;
    const dist = B.s - s, jogando = modo === 'jogando';
    B.relogio += dt;
    // velocidade com que o corredor chega, no relógio de verdade (a música anda no relógio de verdade; com o celular
    // lento o jogo anda mais devagar que ele). Sem medida ainda, a velocidade do jogo
    const agora = performance.now() / 1000;
    if (jogando && B.ultimo != null) {
      const dR = agora - B.ultimo, vR = (B.distAnt - dist) / Math.max(1e-3, dR);
      if (dR > 0 && dR < 1 && Math.abs(vR) < 60) B.vReal = B.vReal == null ? vR : B.vReal + (vR - B.vReal) * Math.min(1, dR / 1.5);
    }
    B.ultimo = jogando ? agora : null; B.distAnt = dist;
    const vChega = Math.max(2, B.vReal ?? velocidadeMundo);
    if (modo === 'inicio' || modo === 'fim') { if (B.tocando || B.disparou || B.iniciado || B.acabou) { parar(); B.disparou = false; B.passou = false; B.iniciado = false; B.acabou = false; } }
    if (B.raiz) B.raiz.visible = dist < 1200 && dist > -400;
    if (B.raiz?.visible) animarFumaca(jogando ? dt : 0);

    const x = mistura(dist), [vb, vj] = volumes(x), vol = vb * VOLUME_MAX;
    // quem vem muito devagar (mais de ~95 s até a capivara, pace acima de ~15 min/km nos 600 m): a música espera para
    // começar, senão o ápice chegaria antes dele. O trecho acabou: não recomeça do zero
    const cedoDemais = !B.iniciado && dist > 0 && dist / vChega > ESPERA_MAX;
    const querTocar = jogando && musicaLigada && x > 0 && !B.acabou && !cedoDemais;
    if (querTocar && !B.tocando) {
      const a = audio();
      const falta = dist / vChega;
      // começa no ponto certo (ou volta da pausa fora do compasso): o ápice cai na chegada
      if (!B.passou && dist > 0 && (!B.iniciado || Math.abs(faixa() + falta - APICE) > 3)) a.currentTime = Math.max(0.5, inicioParaChegar(falta) - INICIO);
      B.iniciado = true;
      ligarSaida();
      volume(0); volume(vol);
      a.playbackRate = 1;
      a.play().catch(() => {});
      B.tocando = true;
    } else if (!querTocar && B.tocando) {
      B.el.pause(); B.tocando = false;
      musicaDoJogo(1);
    }
    if (B.tocando) {
      volume(vol);
      musicaDoJogo(vj); // a do jogo desce na mesma medida em que a do baterista sobe
      if (dist > 25) {
        const falta = dist / vChega, t = faixa();
        if (dist > 250 && Math.abs(t + falta - APICE) > 6 && falta <= ESPERA_MAX) B.el.currentTime = Math.max(0.5, inicioParaChegar(falta) - INICIO);
        else B.el.playbackRate += (ritmoParaChegar(t, falta) - B.el.playbackRate) * Math.min(1, dt * 1.5);
      } else if (dist < 0) B.el.playbackRate += (1 - B.el.playbackRate) * Math.min(1, dt * 2);
      if (B.el.ended || faixa() > INICIO + 115.5) { parar(); B.acabou = true; }
    }
    if (dist < -DEPOIS && B.tocando) { parar(); }
    if (dist < 0) B.passou = true;
    if (dist > ZONA) { B.passou = false; B.iniciado = false; B.acabou = false; }

    // fumaça: no instante em que a música passa pelo ápice (2:36), só subindo (até 150 m antes); sem música, ou se o
    // ápice já passou, quando o corredor chega a ~8 m
    const tAgora = B.tocando ? faixa() : null;
    if (jogando && !B.disparou && dist < 150 && dist > -20) {
      const cruzou = tAgora != null && B.faixaAnt != null && B.faixaAnt < APICE && tAgora >= APICE && tAgora - B.faixaAnt < 1;
      const perto = B.tocando && tAgora < APICE ? 0 : 8; // com a música chegando no ápice, espera por ele
      if (cruzou || dist < perto) { B.disparou = true; soltarFumaca(); }
    }
    B.faixaAnt = tAgora;
    if (dist > ZONA) B.disparou = false;

    const tF = B.tocando ? faixa() : INICIO + (B.relogio % 115); // sem a música: os mesmos golpes, no próprio relógio
    if (B.raiz?.visible) animar(tF, tF >= APICE - 0.2 && tF < APICE + 22);
  }

  return { posicionar, limpar, quadro, destravar, soltarFumaca, get s() { return B.s; }, get raiz() { return B.raiz; }, estado: B };
}
