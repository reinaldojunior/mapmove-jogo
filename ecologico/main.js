// Parque Ecológico de Indaiatuba, primeiro pedaço: Skate Park e o que há em volta. Página de teste, separada do jogo e do Taquaral.
import * as THREE from 'three';
import { criarPista } from './skatepark.js';
import { criarEntorno, criarArvores } from './entorno.js';

const Q = new URLSearchParams(location.search), FOTO = Q.get('foto'), $ = (s) => document.querySelector(s);
const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: !!FOTO }); renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.0; renderer.outputColorSpace = THREE.SRGBColorSpace;
document.body.prepend(renderer.domElement);
const cena = new THREE.Scene(), cam = new THREE.PerspectiveCamera(55, 1, 0.1, 1500);
cena.background = new THREE.Color(0x9fc9ee); cena.fog = new THREE.Fog(0xcfe3f2, 160, 700);
cena.add(new THREE.HemisphereLight(0xdcecff, 0x6a8a4a, 1.3));
const sol = new THREE.DirectionalLight(0xfff0d6, 3.2); sol.position.set(-40, 90, 60); sol.target.position.set(33, 0, 28); cena.add(sol, sol.target); sol.castShadow = true; sol.shadow.mapSize.set(4096, 4096);
Object.assign(sol.shadow.camera, { left: -70, right: 70, top: 60, bottom: -60, near: 10, far: 260 }); sol.shadow.bias = -0.0004;
// chão de grama
const gt = document.createElement('canvas'); gt.width = gt.height = 256; { const c = gt.getContext('2d'); c.fillStyle = '#5f9a33'; c.fillRect(0, 0, 256, 256); for (let i = 0; i < 2600; i++) { c.fillStyle = `rgba(${60 + Math.random() * 70},${120 + Math.random() * 60},${30 + Math.random() * 30},.35)`; c.fillRect(Math.random() * 256, Math.random() * 256, 2, 3); } }
const tex = new THREE.CanvasTexture(gt); tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.repeat.set(70, 70); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
const chao = new THREE.Mesh(new THREE.PlaneGeometry(900, 900).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ map: tex, roughness: 1 })); chao.position.set(33, -0.01, 28); chao.receiveShadow = true; cena.add(chao);
cena.add(criarPista(), criarEntorno(), criarArvores());

const PRE = { // câmeras para comparar com as fotos de referência (tamanho da foto de referência)
  cima: { p: [33.7, 84, 22.2], a: [33.7, 0, 22.2], fov: 30, up: [0, 0, -1], w: 1256, h: 828 },
  drone: { p: [31, 19, 76], a: [31, 0, 34], fov: 50, w: 1500, h: 843 },
  rua: { p: [24, 2.5, 67], a: [24, 2.2, 0], fov: 50, w: 1896, h: 883 },
  geral: { p: [-6, 46, -22], a: [6, 0, 36], fov: 52, w: 1499, h: 999 },
  quadra: { p: [-9, 2.5, 67], a: [-9, 1.8, 30], fov: 46, w: 1646, h: 892 },
  drone2: { p: [34, 27, 80], a: [34, 0, 30], fov: 54, w: 2000, h: 1125 },
  esq: { p: [-4, 12, 62], a: [16, 0, 30], fov: 50, w: 2000, h: 1125 },
  half: { p: [-6, 5, 40], a: [14, 2.5, 12], fov: 60, w: 1600, h: 900 },
};
let yaw = 0, pitch = -0.2, pos = new THREE.Vector3(30, 1.7, 66);
function olhar() { cam.position.copy(pos); cam.rotation.set(pitch, yaw, 0, 'YXZ'); }
function ajusta() { const p = PRE[FOTO]; if (p) { renderer.setSize(p.w, p.h, false); renderer.setPixelRatio(1); renderer.domElement.style.cssText = `width:${p.w}px;height:${p.h}px`; cam.aspect = p.w / p.h; cam.fov = p.fov; } else { renderer.setSize(innerWidth, innerHeight); cam.aspect = innerWidth / innerHeight; } cam.updateProjectionMatrix(); }
addEventListener('resize', ajusta);
if (PRE[FOTO]) { const p = PRE[FOTO]; ajusta(); cam.position.set(...p.p); if (p.up) cam.up.set(...p.up); cam.lookAt(...p.a); $('#aviso').style.display = 'none'; $('#cred').style.display = 'none'; }
else { ajusta(); olhar(); }
// controles: arrastar olha, WASD/setas andam, alavanca no toque
const tecla = {}, alav = { x: 0, y: 0 }; addEventListener('keydown', (e) => (tecla[e.code] = true)); addEventListener('keyup', (e) => (tecla[e.code] = false));
let arrasta = null; renderer.domElement.addEventListener('pointerdown', (e) => { arrasta = [e.clientX, e.clientY]; }); addEventListener('pointerup', () => (arrasta = null));
addEventListener('pointermove', (e) => { if (!arrasta || PRE[FOTO]) return; yaw -= (e.clientX - arrasta[0]) * 0.005; pitch = Math.max(-1.4, Math.min(1.2, pitch - (e.clientY - arrasta[1]) * 0.005)); arrasta = [e.clientX, e.clientY]; });
if (matchMedia('(pointer: coarse)').matches) { document.body.classList.add('toque'); const a = $('#alav'), b = a.querySelector('i'); const mover = (e) => { const r = a.getBoundingClientRect(), x = (e.clientX - r.left - 60) / 60, y = (e.clientY - r.top - 60) / 60, d = Math.min(1, Math.hypot(x, y)), t = Math.atan2(y, x); alav.x = Math.cos(t) * d; alav.y = Math.sin(t) * d; b.style.transform = `translate(${alav.x * 40}px,${alav.y * 40}px)`; }; a.addEventListener('pointerdown', (e) => { a.setPointerCapture(e.pointerId); mover(e); }); a.addEventListener('pointermove', (e) => { if (e.buttons) mover(e); }); a.addEventListener('pointerup', () => { alav.x = alav.y = 0; b.style.transform = ''; }); }
let t0 = performance.now();
function quadro(t) {
  const dt = Math.min(0.05, (t - t0) / 1000); t0 = t;
  if (!PRE[FOTO]) {
    const v = (tecla.ShiftLeft ? 9 : 4.5) * dt, f = (tecla.KeyW || tecla.ArrowUp ? 1 : 0) - (tecla.KeyS || tecla.ArrowDown ? 1 : 0) - alav.y, l = (tecla.KeyD || tecla.ArrowRight ? 1 : 0) - (tecla.KeyA || tecla.ArrowLeft ? 1 : 0) + alav.x;
    pos.x += (-Math.sin(yaw) * f + Math.cos(yaw) * l) * v; pos.z += (-Math.cos(yaw) * f - Math.sin(yaw) * l) * v; olhar();
  }
  renderer.render(cena, cam); requestAnimationFrame(quadro);
}
requestAnimationFrame(quadro);
window.__eco = { cam, cena, renderer, pronto: true };
