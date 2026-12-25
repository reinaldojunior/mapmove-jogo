// Corrida de Ribeirão Preto, segredo da cidade: um aviãozinho antigo de bambu e pano (como o Demoiselle, de 1908-1910)
// alcança o corredor pela esquerda, voa junto por uns segundos, balança as asas e sobe até sumir. Santos Dumont cresceu
// numa fazenda de café da região. Só cenário: a 12 m ou mais do chão, não é obstáculo, não dá ponto nem muda a corrida.
// Uma passagem por corrida. Piloto só em silhueta (chapéu e terno, sem rosto).
import * as THREE from 'three';
import { juntar } from './americanaModelos.js';

export const AVIAO = {
  inicio: [-21.19598, -47.79857], // onde a passagem começa (volta pela Maurílio Biagi, depois da curva e longe dos viadutos)
  folga: 120, // m depois do início em que a passagem ainda pode começar
  chega: 2.6, junto: 6, sai: 4.2, // s: alcança o corredor, voa ao lado, sobe e some
  atras: -30, adiante: [64, 105], longe: 360, // m à frente do corredor: de onde vem, onde fica (depende da tela: adianteNaTela) e onde some
  lado: 7.5, // m à esquerda do corredor enquanto voa junto (no meio do espaço livre da tela em pé)
  altura: 12, alturaFim: 48, // m acima do chão: subindo assim ele some no céu livre, sem entrar atrás do painel
  minima: 9, // m/s: se o corredor parar, o avião segue em frente (não fica pendurado no ar)
  recado: 8.7, recadoMs: 3400, // s de voo em que o recado aparece, já com ele indo embora
  escala: 1.8, // maior que o de verdade (5,5 m de asa) para ser entendido no celular
  tom: 0.52 // do som de aeromodelo: motor mais grave
};
export const RECADO = '✈️ Um menino da região sonhava em voar: Santos Dumont';
export const DURACAO = AVIAO.chega + AVIAO.junto + AVIAO.sai;

const suave = (a, b, t) => { const k = Math.max(0, Math.min(1, (t - a) / (b - a))); return k * k * (3 - 2 * k); };
const mix = (a, b, k) => a + (b - a) * k;

// a que distância ele voa para caber no céu livre entre o painel de cima e o horizonte. `alto`: altura da tela; `painel`: onde o painel
// acaba (px). Câmera do jogo: 4,3 m do chão, 7,6 m atrás do corredor, inclinada 9,9° para baixo, 60° de abertura
export function adianteNaTela(alto, painel) {
  const livre = Math.atan((1 - 2 * Math.min(0.32, (painel + 8) / alto)) * Math.tan(Math.PI / 6)) - 9.9 * Math.PI / 180, topo = AVIAO.altura + 0.5 + 2.5 * AVIAO.escala - 4.3;
  return Math.max(AVIAO.adiante[0], Math.min(AVIAO.adiante[1], topo / Math.tan(Math.max(0.03, livre)) - 7.6));
}
// onde o avião está em relação ao corredor no instante t (s) da passagem: `u` m à frente, `lado` m (negativo = esquerda),
// `h` m acima do chão, `rola` inclinação das asas
export function posicaoNoVoo(t, adiante = AVIAO.adiante[0]) {
  const A = AVIAO, t2 = A.chega + A.junto, vindo = 1 - (1 - Math.min(1, t / A.chega)) ** 2, indo = Math.max(0, (t - t2) / A.sai);
  const embala = suave(0, A.chega, t) * (1 - suave(t2, t2 + 1, t));
  const aceno = suave(4, 4.5, t) * (1 - suave(6.3, 6.9, t)); // balança as asas: "oi"
  return {
    u: mix(A.atras, adiante, vindo) + embala * 2.2 * Math.sin(t * 0.9) + (A.longe - adiante) * indo ** 1.6,
    lado: -A.lado * (1 - 0.85 * suave(0, 0.5, indo)) - 12 * (1 - vindo) + embala * 0.9 * Math.sin(t * 1.3 + 1), // na despedida vai para o meio do céu (as árvores da esquerda o escondiam)
    h: A.altura + 1.6 * (1 - vindo) + embala * 0.45 * (1 + Math.sin(t * 1.7)) + (A.alturaFim - A.altura) * indo ** 1.6,
    rola: aceno * 0.34 * Math.sin((t - 4) * 5.2) + embala * 0.05 * Math.sin(t * 1.3)
  };
}

// ─── modelo: frente em +z, asa em cima, piloto sentado embaixo dela ───
const CIL = new THREE.CylinderGeometry(1, 1, 1, 6), CIL12 = new THREE.CylinderGeometry(1, 1, 1, 12), BOLA = new THREE.SphereGeometry(1, 10, 7), CAIXA = new THREE.BoxGeometry(1, 1, 1);
const _u = new THREE.Vector3(), _y = new THREE.Vector3(0, 1, 0), _q = new THREE.Quaternion(), _e = new THREE.Euler();
function vara(cor, a, b, r) {
  _u.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]); const L = _u.length(); _e.setFromQuaternion(_q.setFromUnitVectors(_y, _u.normalize()));
  return [CIL, cor, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], [r, L, r], [_e.x, _e.y, _e.z]];
}
// superfície de pano: grade de pontos p(i, j)
function pano(ni, nj, p) {
  const v = [], idx = [];
  for (let i = 0; i <= ni; i++) for (let j = 0; j <= nj; j++) v.push(...p(i / ni, j / nj));
  for (let i = 0; i < ni; i++) for (let j = 0; j < nj; j++) { const a = i * (nj + 1) + j, b = a + nj + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}
// ponto da asa: k = 0 na raiz a 1 na ponta, c = 0 na frente a 1 atrás; diedro (pontas mais altas) e barriga do pano
const naAsa = (sd, k, c) => [sd * (0.12 + 2.63 * k), 1.95 + 0.3 * k + 0.17 * Math.sin(Math.PI * Math.min(1, c * 1.15) ** 0.75), 0.95 - c * (1.95 - 0.18 * k * k)];
export function pecasDoAviao() { // { armacao, pano }
  const PANO = 0xf3e6c4, BAMBU = 0xb98a45, AMARRA = 0x6e4a22, METAL = 0x6b7076, COBRE = 0xb5622e, TERNO = 0x2b2f3a, CHAPEU = 0xe9dcbc, FITA = 0x23262e, PELE = 0xc58f68;
  const p = [], panos = [];
  for (const sd of [-1, 1]) {
    panos.push([pano(4, 6, (i, j) => naAsa(sd, i, j)), PANO, [0, 0, 0], [1, 1, 1]]);
    // nervuras e longarinas de bambu por baixo do pano
    for (const k of [0, 0.25, 0.5, 0.75, 1]) for (const [a, b] of [[0, 0.35], [0.35, 1]]) { const A = naAsa(sd, k, a), B = naAsa(sd, k, b); A[1] -= 0.06; B[1] -= 0.06; p.push(vara(BAMBU, A, B, 0.028)); }
    for (const c of [0.02, 0.62]) { const A = naAsa(sd, 0, c), B = naAsa(sd, 1, c); A[1] -= 0.07; B[1] -= 0.07; p.push(vara(BAMBU, A, B, 0.042)); }
    // estais da asa até o eixo das rodas
    for (const [k, c] of [[0.55, 0.05], [0.55, 0.62], [0.95, 0.05]]) p.push(vara(AMARRA, naAsa(sd, k, c), [sd * 0.5, 0.36, 0.55], 0.014));
    // armação: do eixo ao centro da asa, e a vara comprida de baixo até a cauda
    p.push(vara(BAMBU, [sd * 0.5, 0.36, 0.55], [sd * 0.12, 1.95, 0.85], 0.045), vara(BAMBU, [sd * 0.5, 0.36, 0.55], [sd * 0.12, 1.95, -0.6], 0.04), vara(BAMBU, [sd * 0.5, 0.36, 0.55], [0, 1.25, -4.1], 0.05));
    // roda de bicicleta com raios
    p.push([new THREE.TorusGeometry(0.36, 0.045, 5, 16), 0x2a2622, [sd * 0.72, 0.4, 0.55], [1, 1, 1], [0, Math.PI / 2, 0]]);
    for (const a of [0, Math.PI / 3, Math.PI * 2 / 3]) p.push([CIL, 0xc9ccd0, [sd * 0.72, 0.4, 0.55], [0.014, 0.7, 0.014], [a, 0, 0]]);
    // motor de dois cilindros opostos, em cima da asa
    p.push([CIL12, METAL, [sd * 0.3, 2.34, 0.92], [0.14, 0.36, 0.14], [0, 0, Math.PI / 2]], [CIL12, 0x3c4046, [sd * 0.5, 2.34, 0.92], [0.17, 0.05, 0.17], [0, 0, Math.PI / 2]]);
    // braço do piloto até o manche
    p.push(vara(TERNO, [sd * 0.24, 1.3, 0.1], [sd * 0.14, 1.0, 0.5], 0.065));
    p.push(vara(TERNO, [sd * 0.12, 0.72, 0.1], [sd * 0.17, 0.66, 0.6], 0.09), vara(TERNO, [sd * 0.17, 0.66, 0.6], [sd * 0.18, 0.4, 0.75], 0.075));
  }
  p.push(vara(BAMBU, [0, 1.95, -0.6], [0, 1.45, -4.1], 0.05), vara(BAMBU, [-0.72, 0.4, 0.55], [0.72, 0.4, 0.55], 0.035)); // vara de cima e eixo
  for (const z of [-1.5, -2.5, -3.4]) { const k = (z + 0.6) / -3.5, y = 1.95 - 0.5 * k, b = 0.36 + 0.89 * ((0.55 - z) / 4.65), x = 0.5 * (1 - (0.55 - z) / 4.65); p.push(vara(AMARRA, [0, y, z], [x, b, z], 0.02), vara(AMARRA, [0, y, z], [-x, b, z], 0.02), vara(AMARRA, [-x, b, z], [x, b, z], 0.02)); }
  p.push([CIL12, 0x3c4046, [0, 2.34, 0.92], [0.17, 0.42, 0.17], [Math.PI / 2, 0, 0]], [CIL12, COBRE, [0, 2.4, 0.1], [0.13, 0.7, 0.13], [Math.PI / 2, 0, 0]]); // cárter e tanque de cobre
  // cauda em cruz: deriva e profundor de pano, com a moldura de bambu
  const T = -4.7, L = 0.62, H = 0.78, W = 1.15, yc = 1.36, folha = (q) => pano(2, 2, (i, j) => q((i - 0.5) * 2, (j - 0.5) * 2));
  const forma = (a) => 1 - 0.3 * a * a; // pontas mais estreitas
  panos.push([folha((a, b) => [0, yc + a * H, T + b * L * forma(a)]), PANO, [0, 0, 0], [1, 1, 1]], [folha((a, b) => [a * W, yc, T + b * L * forma(a)]), PANO, [0, 0, 0], [1, 1, 1]]);
  for (const s of [-1, 1]) p.push(vara(BAMBU, [0, yc + s * H, T - L * 0.7], [0, yc + s * H, T + L * 0.7], 0.03), vara(BAMBU, [s * W, yc, T - L * 0.7], [s * W, yc, T + L * 0.7], 0.03), vara(BAMBU, [0, yc, T + s * L], [0, yc + H, T + s * L * 0.7], 0.026), vara(BAMBU, [0, yc, T + s * L], [0, yc - H, T + s * L * 0.7], 0.026), vara(BAMBU, [0, yc, T + s * L], [W, yc, T + s * L * 0.7], 0.026), vara(BAMBU, [0, yc, T + s * L], [-W, yc, T + s * L * 0.7], 0.026));
  // piloto: terno escuro, cachecol e chapéu claro de aba (sem rosto)
  p.push([CAIXA, TERNO, [0, 1.06, 0.02], [0.44, 0.66, 0.27]], [CAIXA, AMARRA, [0, 0.62, 0.05], [0.56, 0.06, 0.46]], [BOLA, PELE, [0, 1.54, 0.05], [0.13, 0.16, 0.14]], [CIL12, 0xf4f4f0, [0, 1.41, 0.03], [0.15, 0.08, 0.15]]);
  p.push([CIL12, CHAPEU, [0, 1.63, 0.05], [0.29, 0.025, 0.31]], [CIL12, CHAPEU, [0, 1.71, 0.05], [0.15, 0.15, 0.17]], [CIL12, FITA, [0, 1.665, 0.05], [0.156, 0.045, 0.176]]);
  return { armacao: p, pano: panos };
}
function modelo() {
  const g = new THREE.Group(), mat = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide, emissive: 0x2c281e });
  const { armacao, pano: panos } = pecasDoAviao();
  g.add(new THREE.Mesh(juntar(armacao), mat), new THREE.Mesh(juntar(panos), new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide, emissive: 0x8d8262 }))); // o sol atravessa o pano: claro também por baixo
  const helice = new THREE.Mesh(juntar([[CAIXA, 0x7a4a22, [0.5, 0, 0], [1, 0.16, 0.05], [0.35, 0, 0]], [CAIXA, 0x7a4a22, [-0.5, 0, 0], [1, 0.16, 0.05], [-0.35, 0, 0]], [CIL12, 0x3c4046, [0, 0, 0], [0.1, 0.14, 0.1], [Math.PI / 2, 0, 0]]]), mat);
  helice.position.set(0, 2.34, 1.22); g.add(helice);
  g.userData.helice = helice; g.scale.setScalar(AVIAO.escala); g.name = 'aviaozinho'; g.rotation.order = 'YXZ'; g.visible = false;
  return g;
}

// tela(): [altura da tela, fim do painel de cima] em px. em(s): ponto da pista { x, y, z }; localizar(lat, lng): { s }; aviso(texto, classe, ms); avisoLivre(): nenhum recado na tela
export function criarAviaozinho({ scene, estado, som, em, localizar, volta = () => 0, aviso, avisoLivre = () => true, velocidade = () => 0, tela = () => [839, 165] }) {
  let obj = null, s0 = null, base = null, t = -1, adiante = 0, guia = 0, d = 0, voou = false, recado = false;
  const parar = () => { if (t >= 0) som()?.aeromodelo?.(0); t = -1; if (obj) obj.visible = false; };
  function montar() { if (!obj) { obj = modelo(); scene.add(obj); } parar(); const V = volta(); s0 = localizar(...AVIAO.inicio).s; if (V && s0 > V) s0 -= V; base = s0; voou = false; }
  function limpar() { parar(); s0 = null; }
  function atualizar(dt) {
    if (s0 === null) return;
    const e = estado();
    if (e.modo === 'pausa') { if (t >= 0) som()?.aeromodelo?.(0); return; }
    if (e.modo !== 'jogando') { parar(); voou = false; s0 = base; return; }
    if (t < 0 && volta() && s0 === base && e.s > s0 + 600) s0 = base + volta(); // prova em duas voltas: passa de novo na segunda
    if (t < 0) {
      if (e.s < s0 - 50) voou = false; // corrida nova
      if (voou || e.s < s0 || e.s > s0 + AVIAO.folga) return;
      t = 0; guia = e.s; d = e.d; voou = true; recado = false; adiante = adianteNaTela(...tela()); obj.visible = true;
    }
    t += dt;
    if (t >= DURACAO) return parar();
    guia = Math.max(guia + AVIAO.minima * dt, Math.min(e.s, guia + (velocidade() * 1.5 + AVIAO.minima) * dt)); // nunca para nem volta
    d += (e.d - d) * Math.min(1, dt * 0.8);
    // o ponto e o rumo saem de uma corda de 28 m da pista: o traçado tem quinas e o avião não pode dar tranco
    const v = posicaoNoVoo(t, adiante), a = em(guia + v.u - 14), b = em(guia + v.u + 14), dx = b.x - a.x, dz = b.z - a.z, L = Math.hypot(dx, dz) || 1, lado = d + v.lado;
    obj.position.set((a.x + b.x) / 2 - dz / L * lado, (a.y + b.y) / 2 + v.h, (a.z + b.z) / 2 + dx / L * lado);
    const q = posicaoNoVoo(t + 0.1, adiante), vf = velocidade() + (q.u - v.u) * 10, sobe = Math.atan2((q.h - v.h) * 10, Math.max(12, vf));
    obj.rotation.set(-sobe * 0.8 - 0.04, Math.atan2(dx, dz) - Math.atan2((q.lado - v.lado) * 10, Math.max(12, vf)), v.rola);
    obj.userData.helice.rotation.z += dt * 34;
    const longe = Math.hypot(obj.position.x - e.x, obj.position.z - e.z, v.h);
    som()?.aeromodelo?.(Math.max(0, 1 - longe / 300) ** 1.4, AVIAO.tom * (1 + 0.04 * Math.sin(t * 2.1) + (t > AVIAO.chega + AVIAO.junto ? 0.12 : 0)));
    if (!recado && t >= AVIAO.recado && avisoLivre()) { recado = true; aviso(RECADO, '', AVIAO.recadoMs); }
  }
  return { montar, limpar, atualizar, info: () => ({ s0, t, voou, recado, pos: obj?.visible ? obj.position.toArray() : null }), get obj() { return obj; } };
}
