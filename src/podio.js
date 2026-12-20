// Pódio da Corrida em Interlagos: quem termina entre os 3 primeiros sobe no seu degrau na chegada, com confete
// caindo e a câmera de frente, antes da tela de resultado. Os degraus ficam centrados no corredor (o dele embaixo dele).
import * as THREE from 'three';

// degraus: [posição, lado (m, + à direita de quem olha a câmera), altura]; confete: quantos, raio e altura de onde cai;
// câmera: distância à frente do pódio e altura; `ms`: quanto tempo o pódio fica antes da tela de resultado
export const PODIO = {
  degraus: [[2, -1.7, 0.6], [1, 0, 0.95], [3, 1.7, 0.4]], larg: 1.6, fundo: 1.4,
  confete: 260, raio: 5, alto: 9, cam: { dist: 7.5, alto: 2.4 }, ms: 4500
};
export const noPodio = (posicao) => Number.isInteger(posicao) && posicao >= 1 && posicao <= 3;
export const degrauDe = (posicao) => PODIO.degraus.find((d) => d[0] === posicao);

const CORES = { 1: '#e9b824', 2: '#c9ced6', 3: '#c98a4b' };

function placa(n) {
  const c = document.createElement('canvas'); c.width = 128; c.height = 128;
  const g = c.getContext('2d');
  g.fillStyle = '#ffffff'; g.fillRect(0, 0, 128, 128);
  g.fillStyle = CORES[n]; g.beginPath(); g.arc(64, 64, 50, 0, Math.PI * 2); g.fill();
  g.fillStyle = '#1b2333'; g.font = '800 74px "Baloo 2", system-ui, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText(String(n), 64, 70);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

export function criarPodio(scene) {
  let grupo = null, confete = null, vel = null, ativo = null;
  const lixo = [];

  function limpar() {
    if (grupo) scene.remove(grupo);
    for (const o of lixo) o.dispose();
    lixo.length = 0; grupo = null; confete = null; ativo = null;
  }

  // x, y (chão), z e ang do corredor (frente = [sin, -cos]); devolve a altura do degrau dele
  function mostrar(x, y, z, ang, posicao) {
    limpar();
    const meu = degrauDe(posicao);
    if (!meu) return 0;
    grupo = new THREE.Group(); grupo.name = 'podio';
    // o pódio olha para a câmera, que fica à frente do corredor: "direita de quem olha a câmera" é a esquerda dele
    const [fx, fz] = [Math.sin(ang), -Math.cos(ang)], [rx, rz] = [-Math.cos(ang), -Math.sin(ang)];
    const ox = x - rx * meu[1], oz = z - rz * meu[1];
    grupo.position.set(ox, y, oz); grupo.rotation.y = -ang + Math.PI;
    const matBranco = new THREE.MeshStandardMaterial({ color: 0xf4f5f7, roughness: 0.6 }); lixo.push(matBranco);
    for (const [n, lado, alto] of PODIO.degraus) {
      const geo = new THREE.BoxGeometry(PODIO.larg, alto, PODIO.fundo); lixo.push(geo);
      const topo = new THREE.MeshStandardMaterial({ color: CORES[n], roughness: 0.4, metalness: 0.3 }); lixo.push(topo);
      // faces da caixa: +x, -x, +y (topo), -y, +z (frente, para a câmera), -z
      const tex = placa(n); lixo.push(tex);
      const frenteMat = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.6 }); lixo.push(frenteMat);
      const m = new THREE.Mesh(geo, [matBranco, matBranco, topo, matBranco, frenteMat, matBranco]);
      m.position.set(lado, alto / 2, 0); m.castShadow = true; m.receiveShadow = true;
      grupo.add(m);
    }
    // confete: quadradinhos coloridos caindo e girando em volta do pódio
    const N = PODIO.confete, pos = new Float32Array(N * 3), cor = new Float32Array(N * 3);
    vel = new Float32Array(N * 2);
    const paleta = [0xe53935, 0x1e88e5, 0xfdd835, 0x43a047, 0xffffff, 0xfb8c00].map((h) => new THREE.Color(h));
    for (let i = 0; i < N; i++) {
      pos[i * 3] = (Math.random() * 2 - 1) * PODIO.raio; pos[i * 3 + 1] = Math.random() * PODIO.alto; pos[i * 3 + 2] = (Math.random() * 2 - 1) * PODIO.raio * 0.6;
      const c = paleta[i % paleta.length]; cor[i * 3] = c.r; cor[i * 3 + 1] = c.g; cor[i * 3 + 2] = c.b;
      vel[i * 2] = 0.9 + Math.random() * 0.8; vel[i * 2 + 1] = Math.random() * Math.PI * 2;
    }
    const geoC = new THREE.BufferGeometry(); lixo.push(geoC);
    geoC.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geoC.setAttribute('color', new THREE.BufferAttribute(cor, 3));
    const matC = new THREE.PointsMaterial({ size: 0.13, vertexColors: true, fog: false }); lixo.push(matC);
    confete = new THREE.Points(geoC, matC); confete.frustumCulled = false;
    grupo.add(confete);
    scene.add(grupo);
    ativo = { x, y, z, fx, fz, alto: meu[2] };
    return meu[2];
  }

  function atualizar(dt, t) {
    if (!confete) return;
    const p = confete.geometry.attributes.position, a = p.array;
    for (let i = 0; i < a.length / 3; i++) {
      a[i * 3 + 1] -= vel[i * 2] * dt;
      a[i * 3] += Math.sin(t * 3 + vel[i * 2 + 1]) * dt * 0.6;
      if (a[i * 3 + 1] < 0.05) a[i * 3 + 1] += PODIO.alto;
    }
    p.needsUpdate = true;
  }

  // câmera de frente para o corredor no degrau
  function camera(cam) {
    if (!ativo) return false;
    const { x, y, z, fx, fz, alto } = ativo, k = PODIO.cam;
    cam.position.set(x + fx * k.dist, y + alto + k.alto, z + fz * k.dist);
    cam.lookAt(x, y + alto + 1.1, z);
    return true;
  }

  return { mostrar, limpar, atualizar, camera, ativo: () => !!ativo };
}
