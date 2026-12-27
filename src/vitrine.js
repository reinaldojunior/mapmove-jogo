// Vitrine de personagens da loja: o boneco escolhido fica no centro, parado, e gira só em volta do próprio eixo
// (de pé, sem tombar) quando o jogador arrasta o dedo para os lados. Tem seu próprio canvas e renderizador.

import * as THREE from 'three';

// algumas animações andam (o quadril sai do lugar): na vitrine o boneco fica no mesmo ponto, só sobe e desce
function semAndar(clipe) {
  const c = clipe.clone();
  for (const tr of c.tracks) {
    if (!/Hips\.position$/.test(tr.name)) continue;
    const v = tr.values, x0 = v[0], z0 = v[2];
    for (let i = 0; i < v.length; i += 3) { v[i] = x0; v[i + 2] = z0; }
  }
  return c;
}

export const GUARDADOS = 5;
// devolve a memória de vídeo de um boneco que saiu da vitrine
export function soltarModelo(raiz) {
  raiz.traverse((o) => {
    o.geometry?.dispose(); o.skeleton?.dispose();
    for (const m of [o.material].flat()) {
      if (!m) continue;
      for (const v of Object.values(m)) if (v?.isTexture) v.dispose();
      m.dispose();
    }
  });
}

export function criarVitrine({ loader, preparar, personagens }) {
  const canvas = document.createElement('canvas');
  canvas.className = 'vitrine-canvas';
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.0;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));

  const scene = new THREE.Scene();
  scene.add(new THREE.HemisphereLight(0xffffff, 0x445566, 1.6));
  const sol = new THREE.DirectionalLight(0xffffff, 2.2); sol.position.set(2, 4, 3); scene.add(sol);
  const contra = new THREE.DirectionalLight(0x9fc8ff, 1.0); contra.position.set(-3, 2, -3); scene.add(contra);
  // sombra de contato: um degradê suave (mais escuro no centro), para o personagem "pisar" no chão sem um disco duro
  const texSombra = (() => {
    const c = document.createElement('canvas'); c.width = c.height = 128;
    const g = c.getContext('2d'), gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    gr.addColorStop(0, 'rgba(0,0,0,0.55)'); gr.addColorStop(0.45, 'rgba(0,0,0,0.3)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
    return new THREE.CanvasTexture(c);
  })();
  const chao = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 1.5), new THREE.MeshBasicMaterial({ map: texSombra, transparent: true, depthWrite: false }));
  chao.rotation.x = -Math.PI / 2; scene.add(chao);
  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 50);
  camera.position.set(0, 1.0, 4.4); camera.lookAt(0, 0.92, 0);

  const giro = new THREE.Group(); scene.add(giro); // só gira no eixo vertical
  const cache = new Map(); // id → Promise<{ grp, mixer }>, do visto há mais tempo para o mais recente
  // a loja tem dezenas de personagens: na memória ficam só os últimos vistos, para o celular não acumular todos
  function podar() {
    for (const chave of [...cache.keys()]) {
      if (cache.size <= GUARDADOS) return;
      if (chave === idAtual) continue;
      const pr = cache.get(chave); cache.delete(chave);
      pr.then((m) => soltarModelo(m.grp)).catch(() => {});
    }
  }
  let atual = null, idAtual = null, pedido = 0;
  let angulo = 0, velocidade = 0, arrastando = false, ultimoX = 0, ultimoT = 0;
  let ligado = false, relogio = new THREE.Clock(), aoCarregar = () => {};

  // anim: 'parado' na loja, 'correr' na tela inicial (correndo no lugar)
  function montar(id, anim = 'parado') {
    const chave = `${id}:${anim}`;
    if (cache.has(chave)) { const pr = cache.get(chave); cache.delete(chave); cache.set(chave, pr); return pr; } // volta para o fim da fila
    const p = personagens[id];
    const entrada = p.arquivo ? null : (p.anims.find(([n]) => n === anim) || p.anims.find(([n]) => n === 'parado') || p.anims[0]);
    const arquivo = p.arquivo || entrada[1];
    const yaw = p.arquivo ? 0 : entrada[2];
    const pr = loader.loadAsync(`/modelos/${arquivo}`).then((gltf) => {
      const model = gltf.scene;
      model.updateMatrixWorld(true);
      const box = new THREE.Box3().setFromObject(model, true), h = ((box.max.y - box.min.y) || 1) * (p.corpo || 1);
      model.position.set(-(box.min.x + box.max.x) / 2, -box.min.y, -(box.min.z + box.max.z) / 2);
      preparar(model);
      const grp = new THREE.Group(); grp.add(model);
      grp.scale.setScalar(1.8 / h);
      grp.rotation.y = (yaw * Math.PI) / 180; // o modelo olha para +z, de frente para a câmera
      const mixer = new THREE.AnimationMixer(model);
      const nomeClipe = p.clipes?.[anim] || p.clipes?.parado;
      const clipe = (nomeClipe && gltf.animations.find((a) => a.name === nomeClipe)) || gltf.animations[0];
      if (clipe) mixer.clipAction(semAndar(clipe)).play();
      return { grp, mixer };
    });
    pr.catch(() => cache.delete(chave));
    cache.set(chave, pr);
    podar();
    return pr;
  }

  async function mostrar(id, { anim = 'parado', angulo: a0 = 0 } = {}) {
    const chave = `${id}:${anim}`;
    if (chave === idAtual && atual) return;
    idAtual = chave;
    const vez = ++pedido;
    if (atual) { giro.remove(atual.grp); atual = null; }
    canvas.classList.add('carregando');
    try {
      const m = await montar(id, anim);
      if (vez !== pedido) return;
      atual = m; giro.add(m.grp);
      angulo = a0; velocidade = 0; // cada personagem começa de frente (ou no ângulo pedido)
    } catch (e) { console.warn('vitrine', e); }
    finally { if (vez === pedido) { canvas.classList.remove('carregando'); aoCarregar(id); } }
  }

  // arrastar para os lados gira o boneco; ao soltar, continua um pouco e para sozinho
  canvas.addEventListener('pointerdown', (e) => {
    arrastando = true; ultimoX = e.clientX; ultimoT = performance.now(); velocidade = 0;
    canvas.setPointerCapture(e.pointerId);
  });
  canvas.addEventListener('pointermove', (e) => {
    if (!arrastando) return;
    const dx = e.clientX - ultimoX, agora = performance.now(), dt = Math.max(1, agora - ultimoT);
    const d = (dx / Math.max(canvas.clientWidth, 1)) * Math.PI * 2; // largura inteira = uma volta
    angulo += d;
    velocidade = (d / dt) * 1000;
    ultimoX = e.clientX; ultimoT = agora;
  });
  const soltar = () => { arrastando = false; };
  canvas.addEventListener('pointerup', soltar);
  canvas.addEventListener('pointercancel', soltar);

  function quadro() {
    if (!ligado) return;
    requestAnimationFrame(quadro);
    const dt = Math.min(relogio.getDelta(), 0.05);
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return;
    if (canvas.width !== Math.round(w * renderer.getPixelRatio()) || canvas.height !== Math.round(h * renderer.getPixelRatio())) {
      renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
    }
    if (!arrastando) { angulo += velocidade * dt; velocidade *= Math.pow(0.04, dt); if (Math.abs(velocidade) < 0.02) velocidade = 0; }
    giro.rotation.y = angulo;
    atual?.mixer.update(dt);
    renderer.render(scene, camera);
  }

  return {
    canvas,
    mostrar,
    aoCarregar(fn) { aoCarregar = fn; },
    ligar() { if (ligado) return; ligado = true; relogio.getDelta(); quadro(); },
    desligar() { ligado = false; },
    preCarregar(id, anim) { montar(id, anim).catch(() => {}); }
  };
}
