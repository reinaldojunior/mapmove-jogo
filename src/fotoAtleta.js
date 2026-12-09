// Fotos do personagem do jogador, tiradas no próprio aparelho: clona o boneco (com os acessórios presos nos ossos),
// para a animação num quadro escolhido e fotografa com luz de estúdio num renderizador só para isso, que é descartado
// logo depois.
// - fotografarAtleta: corpo inteiro, de lado, em passada larga (arte de compartilhar). Canvas recortado no corpo.
// - retratarAtleta: de frente, comemorando com os braços para cima, num fundo azul (foto de perfil "Avatar"). Canvas quadrado.

import * as THREE from 'three';
import { clone as clonarComOssos } from 'three/addons/utils/SkeletonUtils.js';

// monta a cena com o boneco parado no quadro pedido; devolve null se não houver boneco
function montar(parte, { giroGraus, fase, melhorQuadro }) {
  const clipe = parte?.acao?.getClip?.();
  if (!parte?.model || !clipe) return null;
  const model = clonarComOssos(parte.model);
  // materiais copiados (os do jogo não mudam): sem metal e mais foscos, que sem o ambiente da cena o metal fica preto
  model.traverse((o) => {
    if (!o.isMesh) return;
    o.frustumCulled = false;
    const ajustar = (m) => { const c = m.clone(); if (c.metalnessMap) c.metalnessMap = null; if ('metalness' in c) c.metalness = 0; if ('roughness' in c) c.roughness = Math.max(c.roughness ?? 1, 0.75); return c; };
    o.material = Array.isArray(o.material) ? o.material.map(ajustar) : ajustar(o.material);
  });
  const raiz = new THREE.Group(); raiz.add(model);
  raiz.updateMatrixWorld(true);
  const base = new THREE.Box3().setFromObject(raiz, true); // pose de base (em pé): a altura do corpo
  const altura = base.isEmpty() ? 0 : base.max.y - base.min.y;
  const mixer = new THREE.AnimationMixer(model);
  mixer.clipAction(clipe).play();
  raiz.rotation.y = (giroGraus * Math.PI) / 180;
  if (melhorQuadro) {
    // procura na animação o quadro com a maior nota (ex.: as duas mãos mais altas na comemoração)
    let melhor = { nota: -Infinity, f: fase };
    for (let f = 0.04; f < 0.97; f += 0.04) {
      mixer.setTime(clipe.duration * f); raiz.updateMatrixWorld(true);
      const nota = melhorQuadro(raiz);
      if (nota > melhor.nota) melhor = { nota, f };
    }
    fase = melhor.f;
  }
  mixer.setTime(clipe.duration * fase);
  raiz.updateMatrixWorld(true);
  const caixa = new THREE.Box3().setFromObject(raiz, true);
  if (caixa.isEmpty()) return null;
  return { raiz, caixa, altura: altura || caixa.max.y - caixa.min.y };
}

function luzes(cena, centro) {
  cena.add(new THREE.HemisphereLight(0xcfe3ff, 0x0a1f5e, 1.1));
  const luz = (cor, int, x, y, z) => { const l = new THREE.DirectionalLight(cor, int); l.position.set(x, y, z).add(centro); l.target.position.copy(centro); cena.add(l, l.target); };
  luz(0xfff1dc, 2.6, 2.5, 4, 3.5); // principal, quente
  luz(0x4fc3ff, 3.2, -3, 2.5, -2.5); // contraluz azul
  luz(0xffd21f, 1.6, 3, 1.5, -3); // contraluz amarelo
}

// renderiza num canvas 2D (fundo transparente) e descarta o renderizador
function renderizar(cena, camera, lado) {
  let renderer = null;
  try {
    const tela = document.createElement('canvas');
    renderer = new THREE.WebGLRenderer({ canvas: tela, alpha: true, antialias: true, preserveDrawingBuffer: true });
    renderer.setPixelRatio(1);
    renderer.setSize(lado, lado, false);
    renderer.setClearColor(0x000000, 0);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    renderer.render(cena, camera);
    const copia = document.createElement('canvas');
    copia.width = lado; copia.height = lado;
    copia.getContext('2d', { willReadFrequently: true }).drawImage(tela, 0, 0);
    return copia;
  } finally {
    if (renderer) { renderer.dispose(); renderer.forceContextLoss(); }
  }
}

export function fotografarAtleta(parte, { lado = 1100, giroGraus = -58, fase = 0.3, elevacaoGraus = -4, fov = 22 } = {}) {
  try {
    const m = montar(parte, { giroGraus, fase });
    if (!m) return null;
    const tam = m.caixa.getSize(new THREE.Vector3()), centro = m.caixa.getCenter(new THREE.Vector3());
    const cena = new THREE.Scene();
    cena.add(m.raiz);
    luzes(cena, centro);
    const camera = new THREE.PerspectiveCamera(fov, 1, 0.05, 200);
    const maior = Math.max(tam.x, tam.y, tam.z) * 1.15;
    const dist = maior / 2 / Math.tan((fov * Math.PI) / 360) + tam.z;
    const el = (elevacaoGraus * Math.PI) / 180;
    camera.position.set(centro.x, centro.y + Math.sin(el) * dist, centro.z + Math.cos(el) * dist);
    camera.lookAt(centro);
    return recortarNoCorpo(renderizar(cena, camera, lado));
  } catch (e) {
    console.warn('foto do atleta', e);
    return null;
  }
}

// ossos pelo fim do nome (Mixamo: mixamorigHead; Meshy: Head)
function osso(raiz, fim) {
  let achou = null;
  raiz.traverse((o) => { if (!achou && o.isBone && fim.test(o.name)) achou = o; });
  return achou;
}
const posicao = (o) => o.getWorldPosition(new THREE.Vector3());

// Retrato de frente comemorando: o quadro da animação com as mãos mais altas, enquadrando cabeça e mãos juntas.
// Sem os ossos das mãos (ou sem animação de comemorar), fica só o rosto.
export function retratarAtleta(parte, { lado = 256, fov = 20, elevacao = -0.06 } = {}) {
  try {
    // nota do quadro: mãos altas e o corpo de frente para a câmera (ombros alinhados de lado a lado)
    const nota = (r) => {
      const c = osso(r, /head$/i), e = osso(r, /lefthand$/i), d = osso(r, /righthand$/i), n = osso(r, /neck$/i);
      const oe = osso(r, /leftarm$/i), od = osso(r, /rightarm$/i);
      if (!c || !e || !d || !n) return 0;
      const u = posicao(c).distanceTo(posicao(n)) || 1;
      let giro = 0;
      if (oe && od) { const a = posicao(oe), b = posicao(od); giro = Math.abs(a.z - b.z) / (Math.abs(a.x - b.x) + 1e-6); }
      return (Math.min(posicao(e).y, posicao(d).y) - posicao(c).y) / u - giro * 2;
    };
    const m = montar(parte, { giroGraus: 0, fase: 0.3, melhorQuadro: nota });
    if (!m) return null;
    // quadro do tamanho da cabeça (o mesmo rosto em todo personagem): rosto no meio, braços erguidos saindo pelo topo
    // quadro proporcional à altura do corpo (o mesmo enquadramento em todo personagem): rosto no meio,
    // braços erguidos saindo pelo topo
    const cab = osso(m.raiz, /head$/i);
    let alvo, lado3d;
    if (cab) {
      alvo = posicao(cab).add(new THREE.Vector3(0, m.altura * 0.05, 0)); lado3d = m.altura * 0.36;
    } else {
      const alt = m.caixa.max.y - m.caixa.min.y;
      alvo = m.caixa.getCenter(new THREE.Vector3()).setY(m.caixa.max.y - alt * 0.15); lado3d = alt * 0.3;
    }
    const cena = new THREE.Scene();
    cena.add(m.raiz);
    luzes(cena, alvo);
    const camera = new THREE.PerspectiveCamera(fov, 1, 0.01, 200);
    const dist = lado3d / 2 / Math.tan((fov * Math.PI) / 360);
    camera.position.set(alvo.x, alvo.y + dist * elevacao, alvo.z + dist);
    camera.lookAt(alvo);
    const foto = renderizar(cena, camera, lado);
    // fundo azul do jogo, com luz no meio
    const out = document.createElement('canvas');
    out.width = out.height = lado;
    const g = out.getContext('2d');
    const luz = g.createRadialGradient(lado / 2, lado * 0.42, 0, lado / 2, lado / 2, lado * 0.72);
    luz.addColorStop(0, '#2a63d8'); luz.addColorStop(0.55, '#123a9c'); luz.addColorStop(1, '#061440');
    g.fillStyle = luz; g.fillRect(0, 0, lado, lado);
    g.drawImage(foto, 0, 0);
    return out;
  } catch (e) {
    console.warn('retrato do atleta', e);
    return null;
  }
}

// recorta a imagem no retângulo dos pixels visíveis
function recortarNoCorpo(c) {
  const g = c.getContext('2d', { willReadFrequently: true });
  const { data, width: w, height: h } = g.getImageData(0, 0, c.width, c.height);
  let x0 = w, y0 = h, x1 = -1, y1 = -1;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      if (data[(y * w + x) * 4 + 3] > 8) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    }
  }
  if (x1 < 0) return null;
  const out = document.createElement('canvas');
  out.width = x1 - x0 + 1; out.height = y1 - y0 + 1;
  out.getContext('2d').drawImage(c, x0, y0, out.width, out.height, 0, 0, out.width, out.height);
  return out;
}
