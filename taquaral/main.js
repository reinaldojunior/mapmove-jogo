// Parque Taquaral de mundo aberto (teste em separado): andar, correr, pular e nadar livre pelo parque, como aquecimento antes da
// Corrida de Campinas. Página à parte: nada aqui mexe na corrida, no percurso, no tempo ou no ranking.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/addons/loaders/DRACOLoader.js';
import { criarCeu } from '../src/ceu.js';
import { ambienteDoCeu } from '../src/gfx2.js';
import { criarSombraLonga, receberSombraLonga, forcaDaSombraLonga } from '../src/sombraLonga.js';
import { lerParque, criarChao, criarAgua, criarArvores, criarTrilho, criarDeque, criarMobilia, criarChafariz, criarCasas, criarPedalinhos, carregarFotos, vestir, CAM, noPoligono, NIVEL_AGUA } from './mundo.js';
import { criarCaravela, pisoCaravela, cruzaGradil, CARAVELA_L, CARAVELA_B } from './caravela.js';
import { criarConcha } from './concha.js';
import { nadarGravado, carregarNado, mergulhar, ESTILOS } from './nado.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z), $ = (s) => document.querySelector(s), Q = new URLSearchParams(location.search);
const NIVEL = Q.has('q') ? +Q.get('q') : /Android|iPhone|iPad/.test(navigator.userAgent) ? 1 : 0, FOTO = Q.get('foto') === '1';
const SOL = V(0, 0, 0).setFromSphericalCoords(1, THREE.MathUtils.degToRad(57), THREE.MathUtils.degToRad(248)); // manhã: do lado da lagoa, para a caravela pegar luz
const uTempo = { value: 0 };

const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: FOTO, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(devicePixelRatio, [2, 1.6, 1.2][NIVEL])); renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap; renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.2; document.body.prepend(renderer.domElement);
const cena = new THREE.Scene(), cam = new THREE.PerspectiveCamera(58, 1, 0.15, 2200);
const ajusta = () => { renderer.setSize(innerWidth, innerHeight); cam.aspect = innerWidth / innerHeight; cam.fov = cam.aspect < 0.8 ? 66 : 54; cam.updateProjectionMatrix(); }; addEventListener('resize', ajusta); ajusta();

const ceu = criarCeu({ oitavas: NIVEL ? 4 : 5, cobertura: 0.46 }); { const u = ceu.material.uniforms; u.uSol.value.copy(SOL); u.uZenite.value.set(0x2a6fd0); u.uMeio.value.set(0x86bdf0); u.uHorizonte.value.set(0xffe9cf); } cena.add(ceu);
cena.environment = ambienteDoCeu(renderer, ceu, 0x5b6048); cena.environmentIntensity = 1.05; cena.fog = new THREE.Fog(0xcfe0e6, 220, 1500);
const sol = new THREE.DirectionalLight(0xffe4bd, 3.9); sol.castShadow = true; sol.shadow.mapSize.setScalar([3072, 2048, 1024][NIVEL]); Object.assign(sol.shadow.camera, { left: -42, right: 42, top: 42, bottom: -42, near: 10, far: 260 }); sol.shadow.bias = -0.0006; sol.shadow.normalBias = 0.05; cena.add(sol, sol.target);

// ─── o parque ───
const PROVA = '/urbano/circuito-de-corridas-pague-menos-3-etapa-campinas-2027-2027-04-18/percurso.json';
const [dados, cidade] = await Promise.all([fetch('/taquaral/parque.json').then((r) => r.json()), fetch(PROVA).then((r) => r.json()), carregarFotos(NIVEL)]), P = lerParque(dados); P.ruas = cidade.ruas.filter(([, p]) => p.some(([x, z]) => !noPoligono(x, z, dados.limite)));
const chao = criarChao(P, { nivel: NIVEL }); cena.add(chao.grupo);
const agua = criarAgua(P, SOL, { espelho: [768, 512, 256][NIVEL] }); cena.add(agua);
const NAVIO = { x: 679.5, z: -262.5, ang: Math.atan2(24.5, 14.5) }; // proa a noroeste, popa a sudeste (medido no Mini World)
const eixo = [Math.cos(NAVIO.ang), Math.sin(NAVIO.ang)], noNavio = (x, z) => [(x - NAVIO.x) * eixo[0] + (z - NAVIO.z) * eixo[1], -(x - NAVIO.x) * eixo[1] + (z - NAVIO.z) * eixo[0]];
const caravela = criarCaravela(); caravela.position.set(NAVIO.x, 0.05, NAVIO.z); caravela.rotation.y = -NAVIO.ang; cena.add(caravela);
const cisnes = criarPedalinhos(P, [[655, -228, 8, 0.9, 1], [618, -258, 12, 0.8, 3], [640, -262, 7, -0.7, 5], [600, -225, 15, 1, 0], [585, -285, 14, -0.9, 2]]); cena.add(cisnes.g); let hora = 0;
const poliDeque = P.deques.find((p) => noPoligono(680, -262, p)); cena.add(criarDeque(P, poliDeque, eixo));
const CONCHA = { x: -28, z: -88, ang: Math.atan2(-6, -38) }; const concha = criarConcha(); concha.position.set(CONCHA.x, 0, CONCHA.z); concha.rotation.y = CONCHA.ang; cena.add(concha);
const chafariz = criarChafariz(uTempo, NIVEL ? 2600 : 5200); chafariz.position.set(541, NIVEL_AGUA, -270); chafariz.rotation.y = 0.15; cena.add(chafariz);
cena.add(criarTrilho(P), criarCasas(P, cidade.casas));
const semArvore = (x, z) => !noPoligono(x, z, poliDeque) && Math.hypot(x - CONCHA.x, z - CONCHA.z) > 13;
{ const [c, s] = [Math.cos(CONCHA.ang), Math.sin(CONCHA.ang)]; P.D.arvores = P.D.arvores.filter(([x, z, r]) => { const [u, w] = noNavio(x, z); if (Math.abs(u) < CARAVELA_L / 2 + r + 1 && Math.abs(w) < CARAVELA_B / 2 + r + 1) return false; const dx = x - CONCHA.x, dz = z - CONCHA.z, f = dx * s + dz * c, l = dx * c - dz * s, R = Math.hypot(f, l); return semArvore(x, z) && !(f > 0 && R < 46 && Math.abs(Math.atan2(l, f)) < 0.68); }); }
const arv = await criarArvores(P, uTempo, { nivel: NIVEL }); cena.add(arv.grupo);
const livreMovel = (x, z) => P.margem(x, z) > 1.2 && !P.D.arvores.some(([a, b]) => Math.hypot(a - x, b - z) < 1.2) && !noPoligono(x, z, poliDeque); cena.add(criarMobilia(P, livreMovel));
const longa = criarSombraLonga({ predios: [], arvores: arv.copas, sol: SOL, nivel: NIVEL }); forcaDaSombraLonga(0.75); receberSombraLonga(chao.material);

// colisão: grade com os troncos
const TR = new Map(); for (const [x, z] of P.D.arvores) { const k = Math.floor(x / 6) + ',' + Math.floor(z / 6); if (!TR.has(k)) TR.set(k, []); TR.get(k).push([x, z]); }
const alturaDoPiso = (x, z, y = 0.2) => { if (noPoligono(x, z, poliDeque)) { const h = pisoCaravela(...noNavio(x, z), y); return h === null ? 0.05 : Math.max(0.05, h); } const dx = x - CONCHA.x, dz = z - CONCHA.z, f = dx * Math.sin(CONCHA.ang) + dz * Math.cos(CONCHA.ang), l = dx * Math.cos(CONCHA.ang) - dz * Math.sin(CONCHA.ang); if (Math.hypot(f, l) < 14) { const r = Math.hypot(l / 1.12, (f - 0.5) / 0.92); if (f > 0) for (let i = 0; i < 6; i++) if (r < 8.1 + i * 0.62) return 1.05 - i * 0.175; } return P.altura(x, z); };
const LIM = P.D.limite;
function empurra(p) { // devolve a posição corrigida: troncos, casco da caravela e o limite do parque
  for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) for (const [x, z] of TR.get((Math.floor(p.x / 6) + i) + ',' + (Math.floor(p.z / 6) + j)) || []) { const d = Math.hypot(p.x - x, p.z - z); if (d < 0.75 && d > 1e-4) { p.x = x + (p.x - x) / d * 0.75; p.z = z + (p.z - z) / d * 0.75; } }
  const [u, w] = noNavio(p.x, p.z); if (p.y < 3 && Math.abs(u) < 9.5 && Math.abs(w) < 1.6) { const n = Math.sign(w || 1) * 1.6; p.x += -eixo[1] * (n - w); p.z += eixo[0] * (n - w); } // debaixo do casco dá para passar; a quilha não
  return p;
}

// ─── o corredor ───
const loader = new GLTFLoader().setDRACOLoader(new DRACOLoader().setDecoderPath('/draco/'));
const pessoa = async (arq, alt) => { const g = await loader.loadAsync('/modelos/' + arq), o = g.scene, box = new THREE.Box3().setFromObject(o, true), h = box.max.y - box.min.y; o.traverse((m) => { if (!m.isMesh) return; m.castShadow = true; m.receiveShadow = true; m.frustumCulled = false; for (const t of [].concat(m.material)) { t.metalness = 0; t.metalnessMap = null; t.roughness = 0.9; t.envMapIntensity = 0.8; } });
  const f = new THREE.Group(), g2 = new THREE.Group(); o.position.y = -box.min.y; g2.add(o); g2.scale.setScalar(alt / h); f.add(g2); cena.add(f); const mix = new THREE.AnimationMixer(o), ac = Object.fromEntries(g.animations.map((a) => [a.name, mix.clipAction(a)])); let atual = null;
  const ossos = {}; o.traverse((b) => { if (b.isBone) ossos[b.name] = b; });
  f.updateMatrixWorld(true); const cabeca0 = ossos.Head?.getWorldQuaternion(new THREE.Quaternion()); return { f, corpo: g2, mix, ossos, cabeca0, toca(n, vel = 1, tempo = 0.22) { const a = ac[n] || ac.Walking || Object.values(ac)[0]; a.timeScale = vel; if (a === atual) return; a.reset().play(); if (atual) atual.crossFadeTo(a, tempo, false); atual = a; } }; };
await carregarNado('/taquaral/nado.json'); const eu = await pessoa(Q.get('quem') || 'corredor.glb', 1.78);
const J = { p: V(+(Q.get('x') ?? 655), 0, +(Q.get('z') ?? -299)), vy: 0, ang: 0, v: 0, noAr: false, nada: false, poli: 0, giro: +(Q.get('giro') ?? 2.45), incl: +(Q.get('incl') ?? 0.2), dist: +(Q.get('dist') ?? 5.6), aquece: 0, resta: 240 };
J.p.y = alturaDoPiso(J.p.x, J.p.z); J.ang = J.giro;

// gente passeando: vai e volta pelo caminho em volta da lagoa
const CAMINHOS = P.D.linha.filter((o) => o.t.highway === 'footway' && o.t.width === '10').map((o) => { const c = new THREE.CatmullRomCurve3(o.p.map(([x, z]) => V(x, 0, z)), false, 'centripetal'); return { c, L: c.getLength() }; }).filter((o) => o.L > 30), GENTE = [];
(async () => { const lista = [['vovo.glb', 1.62, 1.1], ['corredora-rosa-2.glb', 1.68, 3.1], ['tiozao.glb', 1.74, 1.25], ['executivo.glb', 1.8, 2.9], ['bailarina.glb', 1.66, 1.35], ['roqueiro.glb', 1.8, 1.3]]; let k = 0; for (const [arq, alt, vel] of lista.slice(0, [6, 5, 3][NIVEL])) { const o = await pessoa(arq, alt); o.toca(vel > 2 ? 'Run_02' : 'Walking', vel > 2 ? 0.95 : 0.95); const perto = CAMINHOS.map((c) => ({ c, d: Math.min(...[0, 0.25, 0.5, 0.75, 1].map((t) => c.c.getPointAt(t).distanceTo(J.p))) })).sort((a, b) => a.d - b.d); const cc = perto[k % 2].c; GENTE.push({ o, cc, s: (0.12 + 0.17 * k) % 1 * cc.L, vel: vel * (k % 2 ? 1 : -1), lado: (k % 3 - 1) * 1.6 }); k++; } })();
const andaGente = (dt) => { for (const g of GENTE) { g.s += g.vel * dt; if (g.s > g.cc.L - 0.5 || g.s < 0.5) { g.vel *= -1; g.s = Math.max(0.5, Math.min(g.cc.L - 0.5, g.s)); } const t = g.s / g.cc.L, p = g.cc.c.getPointAt(t), d = g.cc.c.getTangentAt(t), k = Math.sign(g.vel); g.o.f.position.set(p.x - d.z * g.lado, alturaDoPiso(p.x, p.z), p.z + d.x * g.lado); g.o.f.rotation.y = Math.atan2(d.x * k, d.z * k); if (g.o.f.position.distanceTo(cam.position) < 120) g.o.mix.update(dt); } };

// respingo do mergulho e ondas em volta de quem nada
const bolinha = () => { const c = document.createElement('canvas'); c.width = c.height = 32; const g = c.getContext('2d'), r = g.createRadialGradient(16, 16, 1, 16, 16, 15); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.45, 'rgba(255,255,255,.75)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 32, 32); return new THREE.CanvasTexture(c); };
const NG = 420, gotas = { p: new Float32Array(NG * 3), v: new Float32Array(NG * 3), t: 9 }, gG = new THREE.BufferGeometry(); gG.setAttribute('position', new THREE.BufferAttribute(gotas.p, 3)); const mG = new THREE.Points(gG, new THREE.PointsMaterial({ color: 0xf2fbff, size: 0.2, map: bolinha(), transparent: true, opacity: 0.75, depthWrite: false })); mG.frustumCulled = false; mG.visible = false; cena.add(mG);
const ANEIS = Array.from({ length: 6 }, () => { const m = new THREE.Mesh(new THREE.RingGeometry(0.955, 1, 56).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, depthWrite: false })); m.position.y = -99; m.t = 9; cena.add(m); return m; }); let aVez = 0;
const anel = (x, z, r = 1) => { const a = ANEIS[aVez++ % 6]; a.position.set(x, NIVEL_AGUA + 0.02, z); a.t = 0; a.r = r; };
function respingo(x, z, forca = 1) { gotas.t = 0; mG.visible = true; for (let i = 0; i < NG; i++) { const a = i * 2.4, r = 0.25 + (i % 17) / 17 * 0.7; gotas.p.set([x + Math.cos(a) * r, NIVEL_AGUA, z + Math.sin(a) * r], i * 3); gotas.v.set([Math.cos(a) * r * 3.2 * forca, (2.4 + (i * 7 % 13) / 13 * 4.6) * forca, Math.sin(a) * r * 3.2 * forca], i * 3); } for (const r of [1, 1.7, 2.6]) anel(x, z, r); }
// espuma pequena: pés batendo e mãos entrando na água
const NE = 110, esp = { p: new Float32Array(NE * 3).fill(-50), v: new Float32Array(NE * 3), i: 0, mao: {} }, gE = new THREE.BufferGeometry(); gE.setAttribute('position', new THREE.BufferAttribute(esp.p, 3)); const mE = new THREE.Points(gE, new THREE.PointsMaterial({ color: 0xffffff, size: 0.13, map: bolinha(), transparent: true, opacity: 0.7, depthWrite: false })); mE.frustumCulled = false; mE.visible = false; cena.add(mE); const pe = new THREE.Vector3();
const solta = (n, x, z, f) => { for (let k = 0; k < n; k++) { const i = esp.i++ % NE, a = esp.i * 2.4, r = 0.05 + (esp.i * 7 % 11) / 11 * 0.16; esp.p.set([x + Math.cos(a) * r, NIVEL_AGUA + 0.01, z + Math.sin(a) * r], i * 3); esp.v.set([Math.cos(a) * 0.5 * f, (0.6 + (esp.i * 5 % 9) / 9 * 1.5) * f, Math.sin(a) * 0.5 * f], i * 3); } };
function espuma(dt) { const nada = J.nada && J.desliza <= 0 && J.deita > 1; if (nada) { esp.t = 1.2; eu.f.updateMatrixWorld(true); if (J.estilo !== 2) for (const n of ['LeftFoot', 'RightFoot']) { pe.setFromMatrixPosition(eu.ossos[n].matrixWorld); if (pe.y > NIVEL_AGUA - 0.24) solta(1, pe.x, pe.z, 0.85); } for (const n of ['LeftHand', 'RightHand']) { pe.setFromMatrixPosition(eu.ossos[n].matrixWorld); const fora = pe.y > NIVEL_AGUA + 0.03; if (esp.mao[n] && !fora) solta(9, pe.x, pe.z, 0.8); esp.mao[n] = fora; } } else esp.t = (esp.t || 0) - dt; mE.visible = esp.t > 0; if (!mE.visible) return; for (let i = 0; i < NE * 3; i += 3) { if (esp.p[i + 1] < -40) continue; esp.v[i + 1] -= 7 * dt; for (let k = 0; k < 3; k++) esp.p[i + k] += esp.v[i + k] * dt; if (esp.p[i + 1] < NIVEL_AGUA - 0.03) esp.p[i + 1] = -50; } gE.attributes.position.needsUpdate = true; }
const andaRespingo = (dt) => { espuma(dt);  if (gotas.t < 1.6) { gotas.t += dt; for (let i = 0; i < NG; i++) { gotas.v[i * 3 + 1] -= 9.8 * dt; for (let k = 0; k < 3; k++) gotas.p[i * 3 + k] += gotas.v[i * 3 + k] * dt; if (gotas.p[i * 3 + 1] < NIVEL_AGUA - 0.1) gotas.p[i * 3 + 1] = -50; } gG.attributes.position.needsUpdate = true; } else mG.visible = false; for (const a of ANEIS) { a.t += dt; const k = Math.min(1, a.t / 1.7); a.scale.setScalar(0.4 + k * 2.6 * (a.r || 1)); a.material.opacity = 0.3 * (1 - k); } };

// ─── controles: alavanca e toque no celular; teclado e mouse no computador ───
const T = {}, al = { x: 0, y: 0, id: null }, olho = { id: null, x: 0, y: 0 }; let corre = false;
addEventListener('keydown', (e) => { T[e.code] = true; if (e.code === 'Space') pular(); if (e.code === 'KeyE') J.poli = 4; if (/Arrow|Space/.test(e.code)) e.preventDefault(); }); addEventListener('keyup', (e) => { T[e.code] = false; });
const A = $('#alav'), bola = A.firstElementChild, mexe = (e) => { const r = A.getBoundingClientRect(); let x = (e.clientX - r.left - 62) / 46, y = (e.clientY - r.top - 62) / 46; const l = Math.max(1, Math.hypot(x, y)); al.x = x / l; al.y = y / l; bola.style.transform = `translate(${al.x * 38}px, ${al.y * 38}px)`; };
A.addEventListener('pointerdown', (e) => { al.id = e.pointerId; A.setPointerCapture(e.pointerId); mexe(e); }); A.addEventListener('pointermove', (e) => { if (e.pointerId === al.id) mexe(e); }); for (const f of ['pointerup', 'pointercancel']) A.addEventListener(f, () => { al.id = null; al.x = al.y = 0; bola.style.transform = ''; });
const C = renderer.domElement; C.addEventListener('pointerdown', (e) => { olho.id = e.pointerId; olho.x = e.clientX; olho.y = e.clientY; C.setPointerCapture(e.pointerId); }); C.addEventListener('pointermove', (e) => { if (e.pointerId !== olho.id) return; J.giro -= (e.clientX - olho.x) * -0.0062; J.incl = Math.max(-0.12, Math.min(1.25, J.incl + (e.clientY - olho.y) * 0.0045)); olho.x = e.clientX; olho.y = e.clientY; J.mexeu = 0; }); for (const f of ['pointerup', 'pointercancel']) C.addEventListener(f, () => { olho.id = null; }); C.addEventListener('wheel', (e) => { J.dist = Math.max(3, Math.min(16, J.dist * (1 + Math.sign(e.deltaY) * 0.08))); }, { passive: true });
$('#bCorre').addEventListener('pointerdown', (e) => { corre = !corre; e.currentTarget.classList.toggle('ativo', corre); }); $('#bPula').addEventListener('pointerdown', () => pular()); $('#bPoli').addEventListener('pointerdown', () => { J.poli = 4; });
const temAgua = (d) => { const x = J.p.x + Math.sin(J.ang) * d, z = J.p.z - Math.cos(J.ang) * d; return alturaDoPiso(x, z) < NIVEL_AGUA - 0.75; };
function pular() { if (J.noAr) return; J.poli = 0; J.merg = !J.nada && J.v > 1.2 && [0.6, 0.85, 1.1].some((k) => temAgua(Math.max(J.v, 4) * k)); J.tAr = 0; J.vy = J.nada ? 5.2 : 6.6; J.noAr = true; if (J.nada) { J.nada = false; respingo(J.p.x, J.p.z, 0.6); } eu.toca(J.merg ? 'Parado' : 'Run_Jump_and_Roll', 1.5, 0.08); if (J.merg) J.vy = 6.9; }

// lugares com nome
const LUGARES = [['Caravela Anunciação', NAVIO.x, NAVIO.z, 30], ['Chafariz da lagoa', 541, -270, 45], ['Concha Acústica', CONCHA.x, CONCHA.z, 34], ['Pedalinhos', 382, -286, 40], ['Estação do Bondinho', 440, -347, 35], ['Planetário', -510, 17, 30], ['Ginásio de Esportes', -400, 120, 45], ['Relógio de Sol', -526, 145, 25], ['Esplanada das Nações', -622, 52, 45]]; let aqui = null, some = 0; const aviso = (t) => { $('#lugar').textContent = t; $('#lugar').style.opacity = 1; some = uTempo.value + 3; };

// minimapa redondo, virado para onde a câmera olha
const M = $('#mapa'), g = M.getContext('2d'), base = document.createElement('canvas'); { const k = 1, xs = LIM.map((p) => p[0]), zs = LIM.map((p) => p[1]); base.x0 = Math.min(...xs) - 60; base.z0 = Math.min(...zs) - 60; base.width = (Math.max(...xs) - base.x0 + 60) * k; base.height = (Math.max(...zs) - base.z0 + 60) * k; const b = base.getContext('2d'); b.fillStyle = '#c9c2b4'; b.fillRect(0, 0, base.width, base.height); b.translate(-base.x0, -base.z0); const f = (p, c, s) => { b.beginPath(); p.forEach((q, i) => (i ? b.lineTo(...q) : b.moveTo(...q))); if (s) { b.strokeStyle = c; b.lineWidth = s; b.lineJoin = 'round'; b.stroke(); } else { b.fillStyle = c; b.fill(); } }; f(LIM, '#8dbb62'); for (const [x, z, r] of P.D.arvores) { b.fillStyle = '#6fa34c'; b.beginPath(); b.arc(x, z, r, 0, 7); b.fill(); } for (const o of P.D.linha) if (o.t.highway) f(o.p, '#f3e6cf', o.t.width === '10' ? 6 : 3.5); for (const o of P.D.area) { const t = o.t; f(o.p, t.natural === 'water' ? '#3b8fc2' : t.building ? '#b0685a' : t.highway || t.amenity === 'parking' ? '#eadcc2' : t.leisure === 'pitch' ? '#d99a6c' : 'rgba(0,0,0,0)'); } for (const o of P.D.linha) if (o.t.railway) f(o.p, '#5b4a44', 1.6); }
function minimapa() { const E = 1.35; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, 264, 264); g.save(); g.beginPath(); g.arc(132, 132, 130, 0, 7); g.clip(); g.fillStyle = '#c9c2b4'; g.fillRect(0, 0, 264, 264); g.translate(132, 132); g.rotate(-J.giro); g.scale(E, E); g.drawImage(base, base.x0 - J.p.x, base.z0 - J.p.z); for (const [, x, z] of LUGARES) { g.fillStyle = '#d3223a'; g.strokeStyle = '#fff'; g.lineWidth = 1.6; g.beginPath(); g.arc(x - J.p.x, z - J.p.z, 5, 0, 7); g.fill(); g.stroke(); } g.restore(); g.save(); g.translate(132, 132); g.rotate(J.ang - J.giro); g.fillStyle = '#ffd21f'; g.strokeStyle = '#10233f'; g.lineWidth = 3; g.beginPath(); g.moveTo(0, -15); g.lineTo(10, 11); g.lineTo(0, 5); g.lineTo(-10, 11); g.closePath(); g.fill(); g.stroke(); g.restore(); }

const alvo = V(0, 0, 0), des = V(0, 0, 0), raio = new THREE.Raycaster(); let conta = 0, braco = 0;
function passo(dt) {
  uTempo.value += dt; agua.material.uniforms.time.value += dt * 0.45;
  let fx = al.x + (T.KeyD || T.ArrowRight ? 1 : 0) - (T.KeyA || T.ArrowLeft ? 1 : 0), fy = -al.y + (T.KeyW || T.ArrowUp ? 1 : 0) - (T.KeyS || T.ArrowDown ? 1 : 0); const forca = Math.min(1, Math.hypot(fx, fy)), correndo = corre || T.ShiftLeft || T.ShiftRight;
  if (forca > 0.12) { J.poli = 0; const q = J.giro + Math.atan2(fx, fy); let d = ((q - J.ang + Math.PI) % 6.28318 + 6.28318) % 6.28318 - Math.PI; J.ang += d * Math.min(1, dt * (J.nada ? 5 : 10)); if (olho.id === null && Math.abs(fx) > 0.25) J.giro += fx * dt * 0.75; }
  const vmax = J.nada ? (correndo ? 2.4 : 1.5) : correndo ? 6.4 : 2.0 + forca * 0.0; J.desliza = Math.max(0, (J.desliza || 0) - dt); if (J.desliza <= 0) J.v += ((forca > 0.12 ? vmax * Math.max(0.55, forca) : 0) - J.v) * Math.min(1, dt * (J.noAr ? 1.5 : 7));
  const ax = J.p.x, az = J.p.z, noDeque = !J.noAr && !J.nada && noPoligono(ax, az, poliDeque); J.p.x += Math.sin(J.ang) * J.v * dt; J.p.z -= Math.cos(J.ang) * J.v * dt; empurra(J.p); if (!noPoligono(J.p.x, J.p.z, LIM) || noDeque && !noPoligono(J.p.x, J.p.z, poliDeque) && P.margem(J.p.x, J.p.z) < 2.2) { J.p.x = ax; J.p.z = az; }
  // subir de um degrau alto (guarda-corpo do deque visto da água) só pulando
  let piso = alturaDoPiso(J.p.x, J.p.z, J.p.y), fundo = piso < NIVEL_AGUA - 0.75, nivelN = NIVEL_AGUA - 1.22; if (!J.noAr && !J.nada && piso - J.p.y > 0.55 || !J.noAr && !J.nada && J.p.y > 1 && piso < J.p.y - 0.6 || !J.nada && J.p.y < 1.1 && cruzaGradil(noNavio(ax, az)[0], noNavio(ax, az)[1], noNavio(J.p.x, J.p.z)[1]) || J.nada && piso > nivelN + 1.0 && !fundo && piso > -0.1) { J.p.x = ax; J.p.z = az; piso = alturaDoPiso(ax, az, J.p.y); fundo = piso < NIVEL_AGUA - 0.75; }
  if (J.noAr) { J.tAr += dt; J.vy -= (J.merg ? 13 : 17) * dt; J.p.y += J.vy * dt; if (J.vy < 0) { if (fundo && J.p.y < NIVEL_AGUA - 0.5) { J.noAr = false; J.nada = true; respingo(J.p.x, J.p.z, Math.min(1.5, -J.vy / 6)); J.afunda = J.merg ? 1.2 : 0.7; J.v = J.merg ? 3.4 : J.v * 0.5; J.desliza = J.merg ? 1.1 : 0; J.merg = false; } else if (!fundo && J.p.y <= piso) { J.p.y = piso; J.noAr = false; J.vy = 0; } } }
  else if (fundo && !J.nada) { if (J.p.y - piso > 0.9) { J.noAr = true; J.vy = 0; } else { J.nada = true; respingo(J.p.x, J.p.z, 0.35); } }
  else if (J.nada) { if (!fundo) J.nada = false; J.afunda = Math.max(0, (J.afunda || 0) - dt * 1.3); J.p.y += (nivelN - J.afunda + Math.sin(uTempo.value * 2) * 0.05 - J.p.y) * Math.min(1, dt * 4.5); if (J.v > 0.6 && (braco += dt) > 0.75) { braco = 0; anel(J.p.x, J.p.z, 0.8); } }
  else if (piso < J.p.y - 0.8) { J.noAr = true; J.vy = 0; } else J.p.y += (piso - J.p.y) * Math.min(1, dt * 14);
  // animação e postura
  J.poli = Math.max(0, J.poli - dt); if (!J.noAr) { if (J.nada) eu.toca('Parado'); else if (J.poli > 0) eu.toca('jumping_jacks'); else if (J.v > 3.4) eu.toca('Run_02', J.v / 6); else if (J.v > 0.25) eu.toca('Walking', J.v / 1.7); else eu.toca('Parado'); }
  // postura: em pé, deitado na água (1,45 rad) ou no arco do mergulho (o corpo acompanha a velocidade, braços juntos à frente)
  const alvoP = J.nada ? (J.desliza > 0 ? 1.75 : J.v > 0.45 ? [1.27, 1.48, 1.34, 1.36][J.estilo ?? 0] : 0.12) : J.noAr && J.merg ? Math.min(2.55, 0.35 + Math.max(0, 1.25 - J.vy * 0.19)) : 0; J.deita = (J.deita || 0) + (alvoP - (J.deita || 0)) * Math.min(1, dt * (J.merg ? 11 : J.nada ? 5 : 9));
  const cy = 0.95; eu.corpo.rotation.x = J.deita; eu.corpo.position.set(0, cy - cy * Math.cos(J.deita) + (J.nada ? 0.24 * Math.min(1, J.deita / 1.3) + (J.boia || 0) : 0), -cy * Math.sin(J.deita)); eu.f.position.copy(J.p); eu.f.rotation.y = Math.PI - J.ang; eu.mix.update(dt); J.fase = (J.fase || 0) + dt * (J.nada ? (J.v > 0.45 ? 0.55 + J.v * 0.28 : 0.75) : 0); if (J.nada && J.desliza <= 0) {
    // rodízio: 10 s em cada estilo; na troca o corpo mistura os movimentos e, no de costas, vira de barriga para cima
    const nadando = J.v > 0.45; if (nadando) J.tNado = (J.tNado || 0) + dt; const e = Math.floor((J.tNado || 0) / 10) % 4; if (e !== J.estilo && nadando) { J.antes = J.estilo ?? e; J.estilo = e; J.troca = J.estilo === J.antes ? 1 : 0; aviso('Nado ' + ESTILOS[e][1].toLowerCase()); } J.troca = Math.min(1, (J.troca ?? 1) + dt / 0.9);
    const m = J.troca * J.troca * (3 - 2 * J.troca), k = Math.max(0, Math.min(1, (J.deita - 0.3) / 0.9)), r = (i) => (ESTILOS[i ?? 0][0] === 'costas' ? Math.PI : 0); J.rola = r(J.antes) * (1 - m) + r(J.estilo) * m;
    nadarGravado(eu, J.fase, ESTILOS[J.antes ?? 0][0], ESTILOS[J.estilo ?? 0][0], m, J.rola * k, k);
    // altura: ombros na superfície, com o corpo inclinado para o quadril e as pernas ficarem debaixo d'água; filtro lento para sobrar o sobe e desce de cada estilo
    eu.f.updateMatrixWorld(true); pe.setFromMatrixPosition(eu.ossos.neck.matrixWorld); const falta = NIVEL_AGUA + 0.02 - (pe.y - (J.boia || 0)); if (k > 0.6) J.boia = (J.boia || 0) + (Math.max(-0.4, Math.min(0.4, falta)) - (J.boia || 0)) * Math.min(1, dt * 1.6); else J.boia = (J.boia || 0) * (1 - Math.min(1, dt * 4)); } else J.boia = 0;
  if (J.nada && J.desliza > 0 || J.merg && J.noAr) mergulhar(eu, J.nada ? 1 : Math.min(1, J.tAr * 4)); andaGente(dt); cisnes.andar(hora += dt); andaRespingo(dt);
  J.aquece = Math.min(100, J.aquece + dt * (J.poli > 0 ? 4 : J.nada && J.v > 0.5 ? 2.4 : J.v > 3.4 ? 1.7 : J.v > 0.5 ? 0.6 : 0)); if (conta++ % 12 === 0) { $('#pct').textContent = Math.floor(J.aquece) + '%'; $('#aquece b').style.width = J.aquece + '%'; const l = LUGARES.find(([, x, z, r]) => Math.hypot(J.p.x - x, J.p.z - z) < r)?.[0] || null; if (l && l !== aqui) { aviso(l); } aqui = l; if (uTempo.value > some) $('#lugar').style.opacity = 0; }
  if (!J.fim) { J.resta = Math.max(0, J.resta - dt); if (conta % 12 === 1) $('#tempo').textContent = `${Math.floor(J.resta / 60)}:${String(Math.floor(J.resta % 60)).padStart(2, '0')}`; if (J.resta <= 0) largada(); }
  camera(dt); minimapa();
}
function largada() { J.fim = true; $('#largada').style.display = 'grid'; }
$('#bLargada').addEventListener('click', largada); $('#bFicar').addEventListener('click', () => { $('#largada').style.display = 'none'; });
function camera(dt) {
  alvo.copy(J.p); alvo.y += J.nada ? 1.35 : 1.45; const ci = Math.cos(J.incl), d = J.dist; des.set(alvo.x - Math.sin(J.giro) * ci * d, alvo.y + Math.sin(J.incl) * d + 0.25, alvo.z + Math.cos(J.giro) * ci * d);
  des.y = Math.max(des.y, Math.max(P.altura(des.x, des.z), NIVEL_AGUA) + 0.45); if (!FOTO && dt < 1) cam.position.lerp(des, Math.min(1, dt * 9)); else cam.position.copy(des); cam.lookAt(alvo);
  sol.target.position.set(J.p.x + Math.sin(J.giro) * 16, 0, J.p.z - Math.cos(J.giro) * 16); sol.position.copy(sol.target.position).addScaledVector(SOL, 130); ceu.position.copy(cam.position);
  chao.atualizar(J.p.x, J.p.z); arv.atualizar(cam.position.x, cam.position.z); longa.atualizar(J.p.x, J.p.z); const pt = chafariz.children[1].material.uniforms.uPx; pt.value = renderer.domElement.height * 0.9;
}
camera(9); for (const m of cena.children) m.updateMatrixWorld(true);
const relogio = new THREE.Timer(); const quadro = (a) => { requestAnimationFrame(quadro); relogio.update(a); passo(Math.max(0, Math.min(0.05, relogio.getDelta()))); renderer.render(cena, cam); }; if (!FOTO) requestAnimationFrame(quadro);
window.__taq = { J, passo, cam, cena, renderer, P, GENTE, corre: (v) => { corre = v; }, tecla: T, camera, desenha: () => renderer.render(cena, cam), livre(px, py, pz, ax, ay, az) { cam.position.set(px, py, pz); cam.lookAt(ax, ay, az); arv.atualizar(px, pz); } };
$('#carregando').style.opacity = 0; setTimeout(() => $('#carregando').remove(), 600);
