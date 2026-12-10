// Fotos do personagem do jogador, tiradas no próprio aparelho: clona o boneco (com os acessórios presos nos ossos),
// para a animação num quadro escolhido e fotografa com luz de estúdio num renderizador só para isso, que é descartado
// logo depois.
// - fotografarAtleta: corpo inteiro, de lado, em passada larga (arte de compartilhar). Canvas recortado no corpo.
// - fotografarComemoracao: corpo inteiro, de frente, no quadro mais alto da comemoração (modelo "Medalha").

import * as THREE from 'three';
import { clone as clonarComOssos } from 'three/addons/utils/SkeletonUtils.js';

// monta a cena com o boneco parado no quadro pedido; devolve null se não houver boneco
function montar(parte, { giroGraus, fase }) {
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
  const mixer = new THREE.AnimationMixer(model);
  mixer.clipAction(clipe).play();
  raiz.rotation.y = (giroGraus * Math.PI) / 180;
  // fase 'alto': o quadro em que o boneco fica mais alto (braços para cima na comemoração, seja qual for o clipe)
  let t = clipe.duration * (fase === 'alto' ? 0 : fase);
  if (fase === 'alto') {
    let topo = -Infinity;
    for (let k = 0; k < 16; k++) {
      mixer.setTime(clipe.duration * (k / 16));
      raiz.updateMatrixWorld(true);
      const y = new THREE.Box3().setFromObject(raiz, true).max.y;
      if (y > topo) { topo = y; t = clipe.duration * (k / 16); }
    }
  }
  mixer.setTime(t);
  raiz.updateMatrixWorld(true);
  const caixa = new THREE.Box3().setFromObject(raiz, true);
  if (caixa.isEmpty()) return null;
  return { raiz, caixa };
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

export const fotografarComemoracao = (parte) => fotografarAtleta(parte, { giroGraus: 0, fase: 'alto', elevacaoGraus: 4, fov: 24 });
