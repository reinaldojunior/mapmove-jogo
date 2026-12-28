// Parque Ecológico de Indaiatuba, primeiro pedaço: Skate Park e o que há em volta. Página de teste, separada do jogo e do Taquaral.
import * as THREE from 'three';
import { criarPista } from './skatepark.js';
import { criarEntorno, criarArvores } from './entorno.js';

const Q = new URLSearchParams(location.search), FOTO = Q.get('foto'), $ = (s) => document.querySelector(s);
const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: !!FOTO }); renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap; renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.2; renderer.outputColorSpace = THREE.SRGBColorSpace;
document.body.prepend(renderer.domElement);
const cena = new THREE.Scene(), cam = new THREE.PerspectiveCamera(55, 1, 0.1, 1500);
cena.background = new THREE.Color(0x9fc9ee); cena.fog = new THREE.Fog(0xcfe3f2, 160, 700);
cena.add(new THREE.HemisphereLight(0xdcecff, 0x6a8a4a, 1.3));
const sol = new THREE.DirectionalLight(0xfff0d6, 3.2); sol.position.set(0, 72, 111); sol.target.position.set(33, 0, 28); cena.add(sol, sol.target); sol.castShadow = true; sol.shadow.mapSize.set(4096, 4096);
Object.assign(sol.shadow.camera, { left: -70, right: 70, top: 60, bottom: -60, near: 10, far: 260 }); sol.shadow.bias = -0.0014; sol.shadow.normalBias = 0.05;
// chão de grama
const gt = document.createElement('canvas'); gt.width = gt.height = 256; { const c = gt.getContext('2d'); c.fillStyle = '#6d8048'; c.fillRect(0, 0, 256, 256); for (let i = 0; i < 2600; i++) { c.fillStyle = `rgba(${85 + Math.random() * 60},${105 + Math.random() * 40},${30 + Math.random() * 30},.35)`; c.fillRect(Math.random() * 256, Math.random() * 256, 2, 3); } }
const tex = new THREE.CanvasTexture(gt); tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.repeat.set(70, 70); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
const chao = new THREE.Mesh(new THREE.PlaneGeometry(900, 900).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ map: tex, roughness: 1 })); chao.position.set(33, -0.06, 28); chao.receiveShadow = true; cena.add(chao); chao.geometry.translate(0, 0, -430.5); // termina antes do barranco da avenida
cena.add(criarPista(), criarEntorno(), criarArvores());

const PRE = { // câmeras iguais às das fotos de referência, calculadas pelos pontos medidos: f (px), eixos R (direita, baixo, frente), c (posição, m), w × h
  cima: { f: 1329.7, c: [33.0, 52.712, 30.0], R: [[0.9999, -0.00221, -0.01423], [0.01415, -0.03337, 0.99934], [-0.00269, -0.99944, -0.03334]], w: 2000, h: 1125 },
  inclinada: { f: 1323.3, c: [32.825, 32.082, 78.674], R: [[0.99994, 0.00491, 0.00989], [-0.00207, -0.79612, 0.60513], [0.01084, -0.60512, -0.79606]], w: 2000, h: 1125 },
  rua: { f: 788.7, c: [20.39, 5.142, 69.453], R: [[0.9795, 0.00951, 0.2012], [-0.0128, -0.99392, 0.10932], [0.20101, -0.10966, -0.97343]], w: 1896, h: 883 },
  baixa: { f: 1346.7, c: [6.999, 3.01, 26.347], R: [[0.05828, -0.02342, 0.99803], [0.01338, -0.99962, -0.02423], [0.99821, 0.01476, -0.05794]], w: 2000, h: 1125 },
  aberta: { f: 800.3, c: [31.464, 56.004, 34.055], R: [[0.99981, -0.00825, -0.01748], [0.01746, -0.00224, 0.99985], [-0.00829, -0.99996, -0.00209]], w: 2000, h: 1125 },
  geral: { f: 1468.2, c: [-94.629, 71.716, -39.809], R: [[-0.61544, 0.00897, 0.78813], [-0.47164, -0.80535, -0.35913], [0.6315, -0.59273, 0.49988]], w: 1499, h: 999 },
};
let yaw = 0, pitch = -0.2, pos = new THREE.Vector3(30, 4.2, 63.5);
function olhar() { cam.position.copy(pos); cam.rotation.set(pitch, yaw, 0, 'YXZ'); }
function ajusta() { const p = PRE[FOTO]; if (p) { renderer.setSize(p.w, p.h, false); renderer.setPixelRatio(1); renderer.domElement.style.cssText = `width:${p.w}px;height:${p.h}px`; cam.aspect = p.w / p.h; cam.fov = 2 * Math.atan(p.h / 2 / p.f) * 180 / Math.PI; } else { renderer.setSize(innerWidth, innerHeight); cam.aspect = innerWidth / innerHeight; } cam.updateProjectionMatrix(); }
addEventListener('resize', ajusta);
if (PRE[FOTO]) { const p = PRE[FOTO]; ajusta(); cam.position.set(...p.c); const [r, d, f] = p.R.map((v) => new THREE.Vector3(...v)); cam.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(r, d.negate(), f.negate())); $('#aviso').style.display = 'none'; $('#cred').style.display = 'none'; }
else { ajusta(); olhar(); }
// controles: arrastar olha, WASD/setas andam, alavanca no toque
const tecla = {}, alav = { x: 0, y: 0 }; addEventListener('keydown', (e) => (tecla[e.code] = true)); addEventListener('keyup', (e) => (tecla[e.code] = false));
let arrasta = null; renderer.domElement.addEventListener('pointerdown', (e) => { arrasta = [e.clientX, e.clientY]; }); addEventListener('pointerup', () => (arrasta = null));
addEventListener('pointermove', (e) => { if (!arrasta || PRE[FOTO]) return; yaw -= (e.clientX - arrasta[0]) * 0.005; pitch = Math.max(-1.4, Math.min(1.2, pitch - (e.clientY - arrasta[1]) * 0.005)); arrasta = [e.clientX, e.clientY]; });
if (matchMedia('(pointer: coarse)').matches) { document.body.classList.add('toque'); const a = $('#alav'), b = a.querySelector('i'); const mover = (e) => { const r = a.getBoundingClientRect(), x = (e.clientX - r.left - 60) / 60, y = (e.clientY - r.top - 60) / 60, d = Math.min(1, Math.hypot(x, y)), t = Math.atan2(y, x); alav.x = Math.cos(t) * d; alav.y = Math.sin(t) * d; b.style.transform = `translate(${alav.x * 40}px,${alav.y * 40}px)`; }; a.addEventListener('pointerdown', (e) => { a.setPointerCapture(e.pointerId); mover(e); }); a.addEventListener('pointermove', (e) => { if (e.buttons) mover(e); }); a.addEventListener('pointerup', () => { alav.x = alav.y = 0; b.style.transform = ''; }); }
let t0 = performance.now(), nq = 0;
function quadro(t) {
  const dt = Math.min(0.05, (t - t0) / 1000); t0 = t;
  if (!PRE[FOTO]) {
    const v = (tecla.ShiftLeft ? 9 : 4.5) * dt, f = (tecla.KeyW || tecla.ArrowUp ? 1 : 0) - (tecla.KeyS || tecla.ArrowDown ? 1 : 0) - alav.y, l = (tecla.KeyD || tecla.ArrowRight ? 1 : 0) - (tecla.KeyA || tecla.ArrowLeft ? 1 : 0) + alav.x;
    pos.x += (-Math.sin(yaw) * f + Math.cos(yaw) * l) * v; pos.z += (-Math.cos(yaw) * f - Math.sin(yaw) * l) * v; olhar();
  }
  renderer.render(cena, cam); if (!PRE[FOTO] || ++nq < 2) requestAnimationFrame(quadro); else window.__eco.pronto = true;
}
requestAnimationFrame(quadro);
window.__eco = { cam, cena, renderer, pronto: !PRE[FOTO] };
