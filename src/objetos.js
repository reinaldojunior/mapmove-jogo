// Objetos da prova com mais acabamento: cone de trânsito, pórtico de treliça, semáforo, grade de contenção da torcida,
// cones das travessas e o acerto dos materiais dos modelos 3D (carros, mesa de água, cavalete).
//
// Regras deste módulo:
// - Só o VISUAL muda: largura, profundidade e altura de colisão continuam onde já estavam (no main.js, em addEntidade).
// - Peças sem textura viram UMA geometria com cor por vértice (1 desenho por objeto), compartilhada entre os usos
//   (feita uma vez, nunca descartada); nada de material novo a cada chamada.
// - Nada de logo ou marca: o pórtico leva só o texto da prova (LARGADA, 3 KM...).
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

// ─── AJUDANTES ────────────────────────────────────────────────────────────────

const _cor = new THREE.Color();
// peça pintada: geometria sem índice, só posição, normal e cor (o mergeGeometries exige os mesmos atributos)
function peca(geo, cor, { p = [0, 0, 0], r = [0, 0, 0], e = [1, 1, 1] } = {}) {
  const g = geo.index ? geo.toNonIndexed() : geo;
  for (const k of Object.keys(g.attributes)) if (k !== 'position' && k !== 'normal') g.deleteAttribute(k);
  g.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(...p), new THREE.Quaternion().setFromEuler(new THREE.Euler(...r)), new THREE.Vector3(...e)));
  _cor.set(cor);
  const n = g.attributes.position.count, c = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { c[i * 3] = _cor.r; c[i * 3 + 1] = _cor.g; c[i * 3 + 2] = _cor.b; }
  g.setAttribute('color', new THREE.BufferAttribute(c, 3));
  return g;
}
const juntar = (pecas) => { const g = mergeGeometries(pecas); for (const p of pecas) p.dispose(); g.computeBoundingSphere(); return g; };
// barra entre dois pontos (caixa fina de seção q × q)
function barra(a, b, q, cor) {
  const va = new THREE.Vector3(...a), vb = new THREE.Vector3(...b), d = vb.clone().sub(va), L = d.length();
  const g = new THREE.BoxGeometry(q, L, q);
  const quat = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize());
  g.applyQuaternion(quat); g.translate((va.x + vb.x) / 2, (va.y + vb.y) / 2, (va.z + vb.z) / 2);
  return peca(g, cor);
}
// tubo entre dois pontos (cilindro de poucos lados)
function tubo(a, b, raio, cor, lados = 6) {
  const va = new THREE.Vector3(...a), vb = new THREE.Vector3(...b), d = vb.clone().sub(va), L = d.length();
  const g = new THREE.CylinderGeometry(raio, raio, L, lados, 1, true);
  g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()));
  g.translate((va.x + vb.x) / 2, (va.y + vb.y) / 2, (va.z + vb.z) / 2);
  return peca(g, cor);
}
// sorteio estável (mesma resposta para o mesmo número): não mexe no Math.random do jogo
const hash = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

// ─── CONE DE TRÂNSITO ─────────────────────────────────────────────────────────
// 0,95 m de altura como antes (a colisão é a mesma: 0,8 × 0,8 × 0,95). Base de borracha preta com o canto chanfrado,
// corpo laranja com duas faixas refletivas brancas e a boca de cima com aba.
const LARANJA = 0xff5b0d, BORRACHA = 0x1e1e20, REFLETIVO = 0xf7f9fb;
function pecasCone(alt = 0.95, base = 0.74) {
  const k = alt / 0.95, yb = 0.07 * k, yt = 0.9 * k, r0 = 0.275 * (base / 0.74), r1 = 0.045 * k;
  const raio = (y) => r0 + (r1 - r0) * (y - yb) / (yt - yb);
  const meia = base / 2;
  const lista = [
    // base: quadrada (4 lados girados 45°), com a borda de cima chanfrada e um degrau onde encaixa o corpo
    peca(new THREE.CylinderGeometry(meia * Math.SQRT2 * 0.93, meia * Math.SQRT2, yb * 0.7, 4, 1), BORRACHA, { p: [0, yb * 0.35, 0], r: [0, Math.PI / 4, 0] }),
    peca(new THREE.CylinderGeometry(r0 + 0.035, r0 + 0.06, yb * 0.3, 20, 1, true), BORRACHA, { p: [0, yb * 0.85, 0] }),
    peca(new THREE.CylinderGeometry(raio(yt), r0, yt - yb, 22, 1, true), LARANJA, { p: [0, (yb + yt) / 2, 0] }),
    // aba da boca e o furo escuro em cima
    peca(new THREE.CylinderGeometry(r1 + 0.012, r1 + 0.02, 0.05 * k, 14, 1), 0xe24d08, { p: [0, yt + 0.02 * k, 0] }),
    peca(new THREE.CircleGeometry(r1 * 0.7, 10), 0x3a1a08, { p: [0, yt + 0.046 * k, 0], r: [-Math.PI / 2, 0, 0] })
  ];
  // faixas refletivas: larga em cima, estreita embaixo, um tiquinho por fora do corpo
  for (const [y0, y1] of [[0.5, 0.64], [0.3, 0.39]]) {
    const a = yb + (yt - yb) * (y0 - 0.07) / 0.83, b = yb + (yt - yb) * (y1 - 0.07) / 0.83;
    lista.push(peca(new THREE.CylinderGeometry(raio(b) + 0.006, raio(a) + 0.006, b - a, 22, 1, true), REFLETIVO, { p: [0, (a + b) / 2, 0] }));
  }
  return lista;
}
export const GEO_CONE = juntar(pecasCone());
// cone menor (0,8 m) das curvas, retornos e bocas de travessa: base no y = 0
export const GEO_CONE_PEQ = juntar(pecasCone(0.78, 0.6));
// plástico do cone: fosco, um pouco de brilho; as faixas brancas acendem com a luz (refletivo)
export const matCone = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.55, metalness: 0, envMapIntensity: 0.8 });

// cada cone um pouco diferente: uns mais novos, outros desbotados ou sujos de poeira (cor por instância)
export function corDoCone(idx, alvo = new THREE.Color()) {
  const h = hash(idx), sujo = hash(idx + 0.37);
  const claro = 0.8 + 0.2 * h;
  return alvo.setRGB(claro, claro * (0.95 + 0.05 * sujo), claro * (0.9 + 0.1 * sujo));
}

// ─── SEMÁFORO ─────────────────────────────────────────────────────────────────
// coluna com flange, braço projetado e dois grupos focais (um no braço, um na coluna) com anteparo preto de borda
// amarela e pala sobre cada lâmpada. Antes: 10 malhas e 6 materiais novos a cada semáforo; agora 2 desenhos.
let geoSemCorpo = null, geoSemLuz = null;
const matSemCorpo = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.55, metalness: 0.35 });
const matSemLuz = new THREE.MeshBasicMaterial({ vertexColors: true });
function montarSemaforo() {
  const COLUNA = 0x4a5058, CAIXA = 0x17191d, ANTEPARO = 0x0e0f11, AMARELO = 0xf2c200;
  const corpo = [
    peca(new THREE.CylinderGeometry(0.085, 0.1, 5.2, 10, 1, true), COLUNA, { p: [0, 2.6, 0] }),
    peca(new THREE.CylinderGeometry(0.17, 0.2, 0.12, 10), COLUNA, { p: [0, 0.06, 0] }), // flange
    peca(new THREE.CylinderGeometry(0.11, 0.11, 0.5, 10), 0x2c3036, { p: [0, 0.37, 0] }), // luva da base
    peca(new THREE.SphereGeometry(0.1, 8, 6), COLUNA, { p: [0, 5.2, 0] }),
    tubo([0, 5.02, 0], [-3.05, 5.02, 0], 0.06, COLUNA, 8),
    tubo([0, 4.45, 0], [-1.2, 5.0, 0], 0.035, COLUNA, 6) // mão-francesa
  ];
  const luzes = [];
  for (const [x, y, z0] of [[-2.9, 4.45, 0], [0.0, 2.75, 0.17]]) {
    corpo.push(peca(new THREE.BoxGeometry(0.34, 1.02, 0.3), CAIXA, { p: [x, y, z0] }));
    // anteparo (placa de contraste) com borda amarela, atrás da caixa
    corpo.push(peca(new THREE.BoxGeometry(0.62, 1.3, 0.02), AMARELO, { p: [x, y, z0 - 0.16] }));
    corpo.push(peca(new THREE.BoxGeometry(0.54, 1.22, 0.03), ANTEPARO, { p: [x, y, z0 - 0.15] }));
    [[0xff3b30, 0x5a1410, 0.32], [0xffcc00, 0x5a4a08, 0], [0x3dff7a, 0x3dff7a, -0.32]].forEach(([, cor, dy], i) => {
      luzes.push(peca(new THREE.CircleGeometry(0.105, 14), i === 2 ? 0x3dff7a : cor, { p: [x, y + dy, z0 + 0.152] }));
      // pala: meia casca sobre a lente
      corpo.push(peca(new THREE.CylinderGeometry(0.125, 0.125, 0.16, 10, 1, true, -Math.PI / 2, Math.PI), CAIXA, { p: [x, y + dy + 0.01, z0 + 0.23], r: [Math.PI / 2, 0, 0] }));
    });
  }
  geoSemCorpo = juntar(corpo); geoSemLuz = juntar(luzes);
}
export function semaforo() {
  if (!geoSemCorpo) montarSemaforo();
  const g = new THREE.Group();
  const c = new THREE.Mesh(geoSemCorpo, matSemCorpo); c.castShadow = true; g.add(c);
  g.add(new THREE.Mesh(geoSemLuz, matSemLuz));
  return g;
}

// ─── PÓRTICO DE TRELIÇA (largada, chegada e placas de km) ─────────────────────
// duas torres de treliça de alumínio e uma viga de treliça com a lona impressa dos dois lados. As medidas de fora são
// as do pórtico de antes (colunas em ±4,4 m, lona entre 4,95 e 6,05 m de altura): nada desce na altura da cabeça.
let geoTrelica = null;
const matTrelica = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.38, metalness: 0.65, envMapIntensity: 1 });
function torre(x, alt, q, lista) {
  const ALU = 0xd5d9de, h = q / 2;
  const cantos = [[-h, -h], [h, -h], [h, h], [-h, h]];
  for (const [cx, cz] of cantos) lista.push(tubo([x + cx, 0.08, cz], [x + cx, alt, cz], 0.022, ALU));
  const passo = 0.5;
  for (let y = 0.3; y < alt - 0.1; y += passo) {
    for (let i = 0; i < 4; i++) {
      const [ax, az] = cantos[i], [bx, bz] = cantos[(i + 1) % 4];
      lista.push(tubo([x + ax, y, az], [x + bx, y, bz], 0.011, ALU, 4));
      lista.push(tubo([x + ax, y, az], [x + bx, Math.min(alt, y + passo), bz], 0.009, ALU, 4)); // diagonal
    }
  }
  // sapata de aço com lastro
  lista.push(peca(new THREE.BoxGeometry(q + 0.24, 0.08, q + 0.24), 0x5b6168, { p: [x, 0.04, 0] }));
}
function montarTrelica() {
  const ALU = 0xd5d9de, lista = [], q = 0.42, alt = 6.05, x0 = 4.4;
  torre(-x0, alt, q, lista); torre(x0, alt, q, lista);
  // viga de cima: quatro banzos de ponta a ponta e as diagonais; aparece acima e abaixo da lona
  const h = q / 2, y0 = 4.85, y1 = 6.15, xa = -x0 - h, xb = x0 + h;
  for (const [y, z] of [[y0, -h], [y0, h], [y1, -h], [y1, h]]) lista.push(tubo([xa, y, z], [xb, y, z], 0.022, ALU));
  for (let x = xa, k = 0; x < xb - 0.01; x += 0.55, k++) {
    const xn = Math.min(xb, x + 0.55);
    for (const z of [-h, h]) lista.push(tubo([x, y0, z], [xn, y1, z], 0.009, ALU, 4));
    lista.push(tubo([x, y0, -h], [x, y0, h], 0.009, ALU, 4));
    lista.push(tubo([x, y1, -h], [x, y1, h], 0.009, ALU, 4));
  }
  // conexões das torres com a viga (cubos)
  for (const x of [-x0, x0]) lista.push(peca(new THREE.BoxGeometry(q + 0.06, 0.12, q + 0.06), 0xaeb4bb, { p: [x, y1, 0] }));
  geoTrelica = juntar(lista);
}
// lona: dois planos (frente e verso) numa geometria só, com UV: 1 desenho. Caixa com 6 materiais eram 6 desenhos.
const geoLona = (() => {
  const a = new THREE.PlaneGeometry(9.4, 1.1); a.translate(0, 5.5, 0.24);
  const b = new THREE.PlaneGeometry(9.4, 1.1); b.rotateY(Math.PI); b.translate(0, 5.5, -0.24);
  return mergeGeometries([a, b]);
})();
// tex: textura com o texto (do main.js). Devolve o grupo pronto; a geometria é compartilhada (não descartar)
export function porticoTrelica(tex) {
  if (!geoTrelica) montarTrelica();
  const g = new THREE.Group();
  const t = new THREE.Mesh(geoTrelica, matTrelica); t.castShadow = true; g.add(t);
  const lona = new THREE.Mesh(geoLona, new THREE.MeshStandardMaterial({ map: tex, roughness: 0.85 }));
  lona.castShadow = true; g.add(lona);
  if (!geoExtrasPortico) montarExtrasPortico();
  // refletores em cima da viga e bandeiras altas ao lado das torres (pedido de 20/12): 4 malhas compartilhadas
  for (const [geo, mat] of geoExtrasPortico) { const m = new THREE.Mesh(geo, mat); m.castShadow = mat !== matLente; g.add(m); }
  return g;
}
// pórtico das duas mãos (Vikings Run): duas treliças lado a lado com a torre do meio entre as pistas e uma lona para cada mão; as bandeiras só nas pontas de fora.
// `vao` = distância entre os eixos das duas mãos (negativo: a outra mão fica à esquerda)
export function porticoDuplo(texA, texB, vao) {
  const g = new THREE.Group(), a = porticoTrelica(texA), b = porticoTrelica(texB), fora = Math.sign(vao); b.position.x = vao; g.add(a, b);
  semBandeira(a, fora); semBandeira(b, -fora); return g;
}
// tira as bandeiras altas de um lado do pórtico (1 = direita): do outro lado da torre já é a pista da outra mão
export function semBandeira(portico, lado) {
  for (const m of portico.children) {
    if (m.material !== matPanoBandeira && m.material !== matMastro) continue;
    const P = m.geometry.attributes.position, fica = []; for (let i = 0; i < P.count; i += 3) if (P.getX(i) * lado < 0) fica.push(i, i + 1, i + 2);
    const n = new THREE.BufferGeometry(); for (const k of Object.keys(m.geometry.attributes)) { const at = m.geometry.attributes[k], c = new Float32Array(fica.length * at.itemSize); fica.forEach((i, j) => { for (let e = 0; e < at.itemSize; e++) c[j * at.itemSize + e] = at.array[i * at.itemSize + e]; }); n.setAttribute(k, new THREE.BufferAttribute(c, at.itemSize)); }
    m.geometry = n;
  }
}
// refletores (caixa escura com lente acesa dos dois lados) e bandeiras de evento (mastro curvo e pano azul alto)
let geoExtrasPortico = null;
const matLente = new THREE.MeshStandardMaterial({ color: 0xfff6dc, emissive: 0xfff1c0, emissiveIntensity: 1.4, roughness: 0.3 });
const matCaixaRefletor = new THREE.MeshStandardMaterial({ color: 0x2a2f36, roughness: 0.5, metalness: 0.5 });
const matPanoBandeira = new THREE.MeshStandardMaterial({ color: 0x1f4fd1, roughness: 0.8, side: THREE.DoubleSide });
const matMastro = new THREE.MeshStandardMaterial({ color: 0xd5d9de, roughness: 0.4, metalness: 0.6 });
function montarExtrasPortico() {
  const caixas = [], lentes = [], panos = [], mastros = [];
  for (const x of [-3.3, -1.1, 1.1, 3.3]) {
    const c = new THREE.BoxGeometry(0.62, 0.42, 0.34); c.translate(x, 6.5, 0); caixas.push(c);
    const sup = new THREE.BoxGeometry(0.06, 0.2, 0.06); sup.translate(x, 6.25, 0); caixas.push(sup);
    for (const z of [0.175, -0.175]) { const l = new THREE.PlaneGeometry(0.5, 0.3); if (z < 0) l.rotateY(Math.PI); l.translate(x, 6.5, z); lentes.push(l); }
  }
  for (const x of [-5.5, 5.5]) {
    const m = new THREE.CylinderGeometry(0.035, 0.045, 4.4, 6); m.translate(x, 2.2, 0); mastros.push(m);
    const base = new THREE.CylinderGeometry(0.3, 0.34, 0.1, 10); base.translate(x, 0.05, 0); mastros.push(base);
    // pano de "bandeira pena": mais largo em cima, curvo na ponta
    const pano = new THREE.PlaneGeometry(0.85, 3.2, 1, 6), pos = pano.attributes.position;
    for (let i = 0; i < pos.count; i++) { const y = pos.getY(i), t = (y + 1.6) / 3.2, xx = pos.getX(i); pos.setX(i, xx < 0 ? -0.42 : -0.42 + 0.85 * (0.55 + 0.45 * Math.sin(t * Math.PI * 0.9))); }
    if (x < 0) pano.scale(-1, 1, 1); // de frente para quem chega, presas no mastro e abertas para fora
    pano.translate(x + (x < 0 ? -0.44 : 0.44), 2.65, 0); pano.computeVertexNormals(); panos.push(pano);
  }
  geoExtrasPortico = [[mergeGeometries(caixas.map((g) => g.toNonIndexed())), matCaixaRefletor], [mergeGeometries(lentes.map((g) => g.toNonIndexed())), matLente],
    [mergeGeometries(mastros.map((g) => g.toNonIndexed())), matMastro], [mergeGeometries(panos.map((g) => g.toNonIndexed())), matPanoBandeira]];
}

// ─── GRADE DE CONTENÇÃO DA TORCIDA ────────────────────────────────────────────
// grade metálica de evento (painéis de 2,2 m com pés chatos) atrás da faixa de 6,6 m; o eixo z é o da rua.
// Sem textura: vai junto no achatar do segmento (nenhum desenho a mais, só triângulos).
// O achatar do segmento pinta pela cor do material: a grade é de uma cor só (aço galvanizado). É simétrica (pés para os
// dois lados), então serve para os dois lados da rua.
let geoGrade = null;
const matGrade = new THREE.MeshStandardMaterial({ color: 0xb9bfc6, roughness: 0.5, metalness: 0.4 });
function montarGrade() {
  const lista = [], q = 0.035;
  for (let k = 0; k < 3; k++) {
    const z0 = -3.3 + k * 2.2 + 0.03, z1 = z0 + 2.14;
    for (const z of [z0, z1]) {
      lista.push(barra([0, 0.06, z], [0, 1.16, z], q, 0xffffff)); // montante
      lista.push(barra([-0.32, 0.025, z], [0.32, 0.025, z], 0.05, 0xffffff)); // pé chato
    }
    lista.push(barra([0, 0.14, z0], [0, 0.14, z1], q, 0xffffff)); // travessa de baixo (a de cima é o tubo da faixa)
  }
  geoGrade = juntar(lista);
}
export function gradeTorcida() {
  if (!geoGrade) montarGrade();
  return new THREE.Mesh(geoGrade, matGrade);
}
// torcida nova (src/torcida.js): a mesma grade, já com o tubo de cima, para desenhar todas de uma vez (instâncias)
let geoGradeInteira = null;
export function gradeInteira() {
  if (!geoGrade) montarGrade();
  geoGradeInteira ||= juntar([geoGrade, barra([0, 1.2, -3.3], [0, 1.2, 3.3], 0.04, 0xffffff)]);
  return { geo: geoGradeInteira, mat: matGrade };
}

// ─── CONES DAS BOCAS DE TRAVESSA ──────────────────────────────────────────────
// antes eram 2 malhas por cone (base + corpo); agora 1, com a geometria e o material compartilhados
export function coneDeRua() {
  const m = new THREE.Mesh(GEO_CONE_PEQ, matCone); m.castShadow = true;
  return m;
}

// ─── MATERIAIS DOS MODELOS 3D ─────────────────────────────────────────────────
// carros do pacote low poly: rodas de cor arroxeada, "branco" rosado, faróis apagados e vidro igual a pintura.
// Acerta uma vez, no material compartilhado por todos os clones.
const AJUSTADOS = new WeakSet();
function ajustarCarro(model) {
  model.traverse((o) => {
    if (!o.isMesh) return;
    for (const m of [].concat(o.material)) {
      if (!m?.isMeshStandardMaterial || AJUSTADOS.has(m)) continue;
      AJUSTADOS.add(m);
      const n = (m.name || '').toLowerCase();
      if (n === 'tires') { m.color.setHex(0x1b1b1c); m.roughness = 0.92; m.metalness = 0; }
      else if (n === 'wheels') { m.color.setHex(0xb4b9c0); m.roughness = 0.32; m.metalness = 0.75; }
      else if (n === 'windows') { m.color.setHex(0x16202b); m.roughness = 0.05; m.metalness = 0.1; m.envMapIntensity = 2.2; }
      else if (n === 'headlights') { m.color.setHex(0xfff6e0); m.emissive.setHex(0xfff1c8); m.emissiveIntensity = 0.55; m.roughness = 0.2; }
      else if (/rear lights|siren/.test(n)) { m.color.setHex(0x9c0d0d); m.emissive.setHex(0x5a0000); m.emissiveIntensity = 0.6; m.roughness = 0.25; }
      else if (/^body/.test(n)) {
        if (/white/.test(n)) m.color.setHex(0xeef0f2); // vinha rosado
        m.roughness = 0.26; m.metalness = 0.3; m.envMapIntensity = 1.4; // verniz: reflete o céu
      }
      m.needsUpdate = true;
    }
  });
}
// modelos do Tripo/Meshy com atlas (mesa de água, cavalete): fosco, sem brilho de plástico
function ajustarFosco(model, rough = 0.85) {
  model.traverse((o) => {
    if (!o.isMesh) return;
    for (const m of [].concat(o.material)) {
      if (!m?.isMeshStandardMaterial || AJUSTADOS.has(m)) continue;
      AJUSTADOS.add(m);
      m.roughness = rough; m.metalness = 0; m.envMapIntensity = 0.7; m.needsUpdate = true;
    }
  });
}
// chamado em carregarProp, antes de medir o modelo (não muda o tamanho)
export function ajustarProp(nome, model) {
  if (/^carro|^ambulancia$/.test(nome) && nome !== 'carro' && nome !== 'carro-festa') ajustarCarro(model);
  else if (nome === 'mesa' || nome === 'barreira') ajustarFosco(model);
}
// sombra de contato embaixo dos modelos que ficam no chão da rua (depois de medir: não entra no tamanho).
// g: o grupo já escalado; tam: tamanho final em metros; sombra(x, z): a sombra do main.js
const SOMBRA = { mesa: [1.25, 1.06], ambulancia: [1.12, 1.08] };
export function sombraDoProp(nome, g, tam, sombra) {
  const k = SOMBRA[nome] || (/^carro-(?!festa)/.test(nome) ? [1.1, 1.12] : null);
  if (!k) return;
  const esc = g.scale.x || 1, s = sombra(tam.x * k[0] / esc, tam.z * k[1] / esc);
  s.position.y /= esc;
  g.add(s);
}
