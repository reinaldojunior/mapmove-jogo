// Trecho de teste de 50 m com tudo que dá para trazer de material livre: torcida do Microsoft Rocketbox (MIT), texturas,
// objetos e céu do Poly Haven (CC0), salas atrás das janelas. Separado do jogo: não usa conta, prova nem Supabase.
// A rua emenda de 50 em 50 m: o corredor anda de s = 0 a 50 e volta, e a torcida muda a cada trecho.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/addons/loaders/DRACOLoader.js';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { calcar } from '../src/itensPadrao.js';
import { carregarGente, relogioDaGente } from '../src/gente.js';
import { pilha, textura, superficie, vidro, folhagem, ceuFoto } from './materiais.js';
import { montarRua, pintarLetreiros, carregarObjetos, juntarObjetos, geometriaGrade, sorteio, COMPR, GUIA } from './rua.js';
import { pintarMarcas } from './marcas.js';

const BASE = '/cenario-50m/', qs = new URLSearchParams(location.search), $ = (s) => document.querySelector(s);
const NIVEIS = {
  alto: { dpr: 2, sombra: 2048, chao: 1024, trechos: 5, perto: 20, aniso: 8, msaa: true, plantas: 1, gente: 1, publico: 3 },
  medio: { dpr: 1.5, sombra: 1536, chao: 1024, trechos: 4, perto: 12, aniso: 4, msaa: true, plantas: 0.55, gente: 0.85, publico: 2 },
  baixo: { dpr: 1, sombra: 1024, chao: 512, trechos: 4, perto: 7, aniso: 2, msaa: false, plantas: 0.3, gente: 0.6, publico: 2, simples: true }
};
const nomeNivel = NIVEIS[qs.get('q')] ? qs.get('q') : (matchMedia('(pointer: coarse)').matches ? 'medio' : 'alto'), Q = NIVEIS[nomeNivel], manual = qs.has('foto');

const renderer = new THREE.WebGLRenderer({ antialias: Q.msaa, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(devicePixelRatio, Q.dpr)); renderer.setSize(innerWidth, innerHeight);
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 0.92; renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap; renderer.info.autoReset = false;
document.body.prepend(renderer.domElement);
const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(60, innerWidth / innerHeight, 0.15, 400), uTempo = { value: 0 };

// sol: atrás e à direita de quem corre, na mesma posição do sol da foto do céu
const SOL_U = 0.595, SOL_EL = THREE.MathUtils.degToRad(47.9), RUMO = THREE.MathUtils.degToRad(52), giro = SOL_U - (RUMO / (Math.PI * 2) + 0.5);
const dirSol = new THREE.Vector3(Math.cos(RUMO) * Math.cos(SOL_EL), Math.sin(SOL_EL), Math.sin(RUMO) * Math.cos(SOL_EL));
const sol = new THREE.DirectionalLight(0xfff0d9, 4.1); sol.castShadow = true; sol.shadow.mapSize.set(Q.sombra, Q.sombra); sol.shadow.bias = -0.0004; sol.shadow.normalBias = 0.035; sol.shadow.radius = 2.2;
Object.assign(sol.shadow.camera, { left: -27, right: 27, top: 24, bottom: -22, near: 1, far: 110 }); scene.add(sol, sol.target);

const E = { s: 6, volta: 0, v: 5.6, corre: true, x: 0, alvoX: 0, t: 0, modo: 'jogo' };
// A malha completa só existe nos trechos perto (0, 1 e o de trás); de 100 m em diante e na sombra vale a versão leve.
const PERTO = [0, 1, -1], LONGE = []; for (let k = 2; k < Q.trechos; k++) LONGE.push(k); const comTras = [], nPerto = () => (E.modo !== 'jogo' || E.s < 9 ? 3 : 2), nSombra = () => (E.s < 26 ? 3 : 2);
function emTrechos(geo, mat, lista, { recebe = true } = {}) {
  const m = new THREE.InstancedMesh(geo, mat, lista.length), t = new THREE.Matrix4(); lista.forEach((k, i) => m.setMatrixAt(i, t.makeTranslation(0, 0, -COMPR * k))); m.frustumCulled = false; m.receiveShadow = recebe; scene.add(m); return m;
}
// perto + longe com o mesmo material; `sombra` = malha leve que só aparece no mapa de sombra
function repetir(geo, geoLonge, mat, { sombra = null, recebe = true, molde = null } = {}) {
  if (!geoLonge || geoLonge === geo) comTras.push([emTrechos(geo, mat, [...PERTO.slice(0, 2), ...LONGE, -1], { recebe }), LONGE.length]);
  else { comTras.push([emTrechos(geo, mat, PERTO, { recebe }), 0]); if (LONGE.length) emTrechos(geoLonge, mat, LONGE, { recebe: false }); }
  if (sombra) { const m = emTrechos(sombra, mat, PERTO, { recebe: false }); m.castShadow = true; if (molde) m.customDepthMaterial = molde; m.count = 0; m.onBeforeShadow = () => { m.count = nSombra(); }; m.onAfterShadow = () => { m.count = 0; }; }
}

const [corP, relP, corC, relC, salas, texObj, texVerde, C, gente, objetos, letras, glb] = await Promise.all([
  pilha(BASE + 'parede.webp', 10, 512, true, Q.aniso), pilha(BASE + 'parede-r.webp', 10, 512, false, 2), pilha(BASE + 'chao.webp', 6, Q.chao, true, Q.aniso * 2), pilha(BASE + 'chao-r.webp', 6, Q.chao, false, 4),
  textura(BASE + 'salas.webp', { aniso: 1 }), textura(BASE + 'objetos.webp', { aniso: Q.aniso }), textura(BASE + 'verde.webp', { aniso: Q.aniso }), ceuFoto(BASE + 'ceu.jpg', giro),
  carregarGente('/modelos/torcida/', { max: 48, aniso: Q.aniso }), carregarObjetos(BASE), pintarLetreiros(),
  new GLTFLoader().setDRACOLoader(new DRACOLoader().setDecoderPath('/draco/')).loadAsync('/modelos/corredor.glb')
]);

// céu e luz do ambiente
scene.add(C.fundo); const nevoa = C.horizonte.clone().multiplyScalar(1.0); C.fundo.material.uniforms.hz.value.copy(nevoa); scene.fog = new THREE.Fog(nevoa, 45, 50 * (Q.trechos - 1) + 25);
{ const pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromEquirectangular(C.eq).texture; scene.environmentRotation.y = giro * Math.PI * 2; scene.environmentIntensity = 1.0; pm.dispose(); C.eq.dispose(); }

const rua = montarRua(), ruaL = montarRua({ longe: true }), [opacos, verdes] = juntarObjetos(objetos, rua.objs, 'perto', Q.plantas), [opacosL, verdesL] = juntarObjetos(objetos, rua.objs, 'longe'), [opacosS, verdesS] = juntarObjetos(objetos, rua.objs, 'sombra');
const matFolha = folhagem(texVerde, uTempo), matObj = new THREE.MeshStandardMaterial({ map: texObj, roughness: 0.72, metalness: 0, vertexColors: true });
repetir(rua.chao, null, superficie(corC, relC, { chao: true, relevo: 0.9, simples: Q.simples }));
repetir(rua.paredes, ruaL.paredes, superficie(corP, relP, { relevo: 0.8 }), { sombra: ruaL.paredes });
repetir(rua.vidros, null, vidro(salas), { recebe: false });
repetir(rua.letreiros, null, new THREE.MeshStandardMaterial({ map: letras, roughness: 0.6, vertexColors: true }));
repetir(opacos, opacosL, matObj, { sombra: opacosS });
repetir(verdes, verdesL, matFolha, { sombra: verdesS, molde: new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: texVerde, alphaTest: 0.45, side: THREE.DoubleSide }) });
{ const m = new THREE.MeshStandardMaterial({ map: pintarMarcas(Q.aniso), transparent: true, depthWrite: false, roughness: 0.85, vertexColors: true, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }); repetir(rua.marcas, null, m); }

// ─── grades e torcida ───
const LADOS = [{ l: -1, tr: [[2.2, 17.6], [32.6, 48.6]] }, { l: 1, tr: [[2.2, 24.4], [33.4, 48.8]] }], grades = [];
for (const { l, tr } of LADOS) for (const [a, b] of tr) { const n = Math.floor((b - a) / 2.25); for (let i = 0; i < n; i++) grades.push([l * 4.42, a + 1.1 + i * 2.25]); }
{
  const m = new THREE.InstancedMesh(geometriaGrade(), new THREE.MeshStandardMaterial({ color: 0xb9c0c6, roughness: 0.38, metalness: 0.75 }), grades.length * (Q.trechos + 1)), t = new THREE.Matrix4(), ordem = [0, 1, ...LONGE, -1]; let i = 0;
  for (const k of ordem) for (const [x, s] of grades) m.setMatrixAt(i++, t.makeRotationY(x > 0 ? 0 : Math.PI).setPosition(x, GUIA, -s - k * COMPR)); m.frustumCulled = false; m.castShadow = true; m.receiveShadow = true;
  m.count = grades.length * (1 + ordem.length - 1); m.onBeforeShadow = () => { m.count = grades.length * 2; }; m.onAfterShadow = () => { m.count = grades.length * ordem.length; }; scene.add(m);
  // faixas de pano em algumas grades, com a marca do próprio jogo (um texto inteiro por grade)
  const c = document.createElement('canvas'); c.width = 1024; c.height = 1504; const x = c.getContext('2d'); await document.fonts.load('italic 900 90px "Barlow Condensed"');
  [['MAPMOVE RUN', '#0f3f8f', '#ffffff'], ['BORA CORRER!', '#f2b51d', '#14233f'], ['FALTA POUCO!', '#c92f2f', '#ffffff'], ['VAI, VAI, VAI!', '#0b8f7a', '#ffffff']].forEach(([a, f, l], q) => { const y = q * 376; x.fillStyle = f; x.fillRect(0, y, 1024, 376); x.fillStyle = l; x.globalAlpha = 0.9; x.fillRect(0, y + 326, 1024, 10); x.globalAlpha = 1; x.font = 'italic 900 210px "Barlow Condensed", sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(a, 512, y + 178, 960); for (let k = 0; k < 9; k++) { const g = x.createLinearGradient(k * 114, 0, k * 114 + 114, 0); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(0.5, `rgba(0,0,0,${0.05 + (k % 3) * 0.03})`); g.addColorStop(1, 'rgba(255,255,255,0.03)'); x.fillStyle = g; x.fillRect(k * 114, y, 114, 376); } });
  const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = Q.aniso; tx.flipY = false; const p = [], n = [], u = [], ix = [];
  grades.forEach(([gx, s], k) => { if (k % 3 === 2) return; const l = Math.sign(gx), xx = gx - l * 0.03, b = p.length / 3, li = [0, 1, 0, 2, 0, 3][(k - Math.floor(k / 3)) % 6], z0 = l < 0 ? -s + 1.04 : -s - 1.04, z1 = l < 0 ? -s - 1.04 : -s + 1.04; p.push(xx, GUIA + 0.24, z0, xx, GUIA + 0.24, z1, xx, GUIA + 1.03, z1, xx, GUIA + 1.03, z0); for (let e = 0; e < 4; e++) n.push(-l, 0, 0); u.push(0, (li + 1) / 4, 1, (li + 1) / 4, 1, li / 4, 0, li / 4); ix.push(b, b + 1, b + 2, b, b + 2, b + 3); });
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(u, 2)); g.setIndex(ix); repetir(g, null, new THREE.MeshStandardMaterial({ map: tx, roughness: 0.85, side: THREE.DoubleSide }), { sombra: g });
}
const CORES = [0xd93434, 0xf0b428, 0x2a78cf, 0x2a9d62, 0xef8426, 0x7e4cba, 0xf4f1ea, 0xe0588f, 0x20a6a6, 0x9fb62f].map((h) => new THREE.Color(h)), IDS = Object.keys(gente.pessoas), cheio = new Map();
const ANIMADOS = ['cheer_01', 'cheer_02', 'cheer_03', 'cheer_04', 'cheer_05', 'claphands_01', 'claphands_02', 'wave_01', 'wave_02', 'claphands_01', 'cheer_01', 'cheer_04'];
function torcidaDoTrecho(k) { // cada trecho tem a sua torcida; guarda para não refazer
  if (cheio.has(k)) return cheio.get(k); const R = sorteio(1000 + k), L = [], ult = [];
  const pessoa = (x, z, ry, clipe, id) => { let n = 0; if (!id) do id = IDS[Math.floor(R() * IDS.length)]; while (ult.includes(id) && n++ < 30); ult.push(id); if (ult.length > 7) ult.shift(); const p = gente.pessoas[id]; L.push({ id, x, z, ry, clipe: p.g + '_' + clipe, vel: 0.88 + R() * 0.28, fase: R(), cor: CORES[Math.floor(R() * CORES.length)], e: 0.96 + R() * 0.08, m: new THREE.Matrix4(), gira: !clipe.startsWith('sit') }); };
  for (const { l, tr } of LADOS) for (const [a, b] of tr) {
    for (let s = a + 0.5; s < b - 0.3; s += 0.72 + R() * 0.62) if (R() < 0.9 * Q.gente) pessoa(l * (4.86 + R() * 0.16), -s, 0, ANIMADOS[Math.floor(R() * ANIMADOS.length)]);
    for (let s = a + 0.9; s < b - 0.4; s += 1.0 + R() * 1.5) if (R() < 0.8 * Q.gente) { const x = l * (5.55 + R() * 0.5); if (!rua.objs.some((o) => Math.hypot(o.x - x, o.z + s) < 0.75 && o.nome !== 'jacaranda_flor')) pessoa(x, -s, 0, ANIMADOS[Math.floor(R() * ANIMADOS.length)]); }
  }
  rua.sentados.forEach((c, i) => { if (i % 6 !== 4) pessoa(c.x, c.z, c.ry, 'sit_chair_idle_relaxed_01', ['m014', 'm012', 'f001', 'm019', 'f022', 'f006'].filter((i) => gente.pessoas[i])[Math.floor(R() * 4)]); });
  for (const [x, s, ry] of [[-6.9, 28.2, 1.2], [-6.3, 29.6, 1.0], [6.9, 27.2, -1.3], [6.2, 30.0, -1.6]]) if (R() < 0.8) pessoa(x, -s, ry, R() < 0.5 ? 'claphands_02' : 'cell_phone_textmessage');
  if (cheio.size > 24) cheio.delete(cheio.keys().next().value); cheio.set(k, L); return L;
}
scene.add(gente.grupo);

// ─── corredor do jogo ───
const heroi = glb.scene, mix = new THREE.AnimationMixer(heroi); calcar(heroi, false); heroi.rotation.y = Math.PI; heroi.traverse((o) => { if (o.isMesh) { o.castShadow = o.receiveShadow = true; o.frustumCulled = false; if (o.material.map) o.material.map.anisotropy = Q.aniso; o.material.metalness = 0; o.material.roughness = 0.8; } });
const acao = mix.clipAction(glb.animations.find((a) => a.name === 'Run_02') || glb.animations[0]), parado = glb.animations.find((a) => a.name === 'Parado'), acaoP = parado && mix.clipAction(parado); acao.play(); if (acaoP) { acaoP.play(); acaoP.setEffectiveWeight(0); }
const corredor = new THREE.Group(); corredor.add(heroi); scene.add(corredor);
// companheiros de prova: gente do Rocketbox com a corrida capturada
const PELOTAO = [['m026', -2.6, 5.5, 0], ['f013', 2.5, 8.5, 1], ['m026', 0.7, 13.5, 2], ['f013', -1.4, 17, 7], ['m026', 2.7, 21, 4], ['f013', -2.9, 26, 8]].map(([id, x, ds, c]) => ({ id, x, ds, clipe: gente.pessoas[id]?.g + '_run_neutral_01', vel: 1.9, fase: c * 0.23, cor: CORES[c], e: 1, m: new THREE.Matrix4(), corre: true })).filter((p) => gente.pessoas[p.id]);

// ─── comando, câmera e laço ───
const orb = new OrbitControls(camera, renderer.domElement); orb.enabled = false; orb.enableDamping = true; orb.maxPolarAngle = 1.62; orb.minDistance = 1.8; orb.maxDistance = 40;
let toque = null; const mover = (d) => { E.alvoX = THREE.MathUtils.clamp(E.alvoX + d * 1.35, -2.7, 2.7); };
renderer.domElement.addEventListener('pointerdown', (e) => { toque = [e.clientX, false]; }); addEventListener('pointerup', () => { toque = null; });
addEventListener('pointermove', (e) => { if (!toque || orb.enabled || toque[1]) return; const d = e.clientX - toque[0]; if (Math.abs(d) > 26) { mover(Math.sign(d)); toque[1] = true; } });
addEventListener('keydown', (e) => { if (e.key === 'ArrowLeft') mover(-1); if (e.key === 'ArrowRight') mover(1); });
function modo(m) {
  E.modo = m; orb.enabled = m !== 'jogo'; $('#btnCamera').classList.toggle('ativo', m === 'livre'); $('#btnGente').classList.toggle('ativo', m === 'gente'); if (m === 'jogo') return; E.corre = false; rotulo(); const z = -E.s;
  if (m === 'livre') { orb.target.set(E.x, 1.4, z - 2); camera.position.set(E.x + 1.5, 2.2, z + 5); } else { const q = [5, 9, 13, 36, 40, 44].reduce((a, b) => (Math.abs(b - E.s - 3) < Math.abs(a - E.s - 3) ? b : a)); orb.target.set(-4.9, 1.25, -q); camera.position.set(-1.9, 1.65, 1.8 - q); } orb.update();
}
const rotulo = () => { $('#btnCorrer').textContent = E.corre ? 'Parar' : 'Correr'; };
$('#btnCorrer').onclick = () => { E.corre = !E.corre; if (E.corre) modo('jogo'); rotulo(); }; $('#btnCamera').onclick = () => modo(E.modo === 'livre' ? 'jogo' : 'livre'); $('#btnGente').onclick = () => modo(E.modo === 'gente' ? 'jogo' : 'gente');
document.querySelectorAll('[data-q]').forEach((b) => { b.classList.toggle('ativo', b.dataset.q === nomeNivel); b.onclick = () => { const u = new URL(location.href); u.searchParams.set('q', b.dataset.q); location.href = u; }; });
addEventListener('resize', () => { camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); renderer.setSize(innerWidth, innerHeight); });

const m4 = new THREE.Matrix4(), q4 = new THREE.Quaternion(), EIXO = new THREE.Vector3(0, 1, 0), p3 = new THREE.Vector3(), e3 = new THREE.Vector3(), LISTA = [], base2 = new THREE.Vector3(); let peso = 1;
function publico() {
  LISTA.length = 0; const kMin = E.modo === 'jogo' ? 0 : -1;
  for (let k = kMin; k < Q.publico; k++) for (const p of torcidaDoTrecho(E.volta + k)) {
    const z = p.z - k * COMPR, dz = z - camera.position.z; if (E.modo === 'jogo' && (dz > 2 || dz < -120)) continue; let ry = p.ry;
    if (p.gira && !p.ry) { const lado = p.x < 0 ? Math.PI / 2 : -Math.PI / 2; let g = Math.atan2(E.x - p.x, -E.s - 1.5 - z); let d = g - lado; d = Math.atan2(Math.sin(d), Math.cos(d)); ry = lado + THREE.MathUtils.clamp(d, -0.62, 0.62); }
    p.m.compose(p3.set(p.x, GUIA, z), q4.setFromAxisAngle(EIXO, ry), e3.setScalar(p.e)); LISTA.push(p);
  }
  for (const p of PELOTAO) { p.m.compose(p3.set(p.x, 0, -E.s - p.ds), q4.setFromAxisAngle(EIXO, Math.PI), e3.setScalar(1)); p.vel = E.corre || p.anda ? 1.9 : 0; LISTA.push(p); }
  gente.mostrar(LISTA, (it) => { const o = it.m.elements; return Math.hypot(o[12] - camera.position.x, o[14] - camera.position.z) < Q.perto ? 0 : 1; });
}
function quadro(dt) {
  E.t += dt; uTempo.value = E.t; relogioDaGente(E.t);
  if (E.corre) { E.s += E.v * dt; if (E.s >= COMPR) { E.s -= COMPR; E.volta++; camera.position.z += COMPR; } }
  E.x += (E.alvoX - E.x) * Math.min(1, dt * 7); peso += ((E.corre ? 1 : 0) - peso) * Math.min(1, dt * 6); acao.setEffectiveWeight(acaoP ? peso : 1); acaoP?.setEffectiveWeight(1 - peso); acao.timeScale = acaoP ? 1.12 : peso; mix.update(dt);
  corredor.position.set(E.x, 0, -E.s); corredor.rotation.y = -(E.alvoX - E.x) * 0.22;
  if (E.modo === 'jogo') { camera.position.set(E.x * 0.82, 3.75, -E.s + 6.9); camera.lookAt(E.x * 0.7, 1.35, -E.s - 8.5); } else orb.update();
  C.fundo.position.copy(camera.position);
  // a sombra anda em passos de um texel, para não tremer
  const pt = 54 / Q.sombra; base2.set(0, 0, Math.round((-E.s - 13) / (pt * 4)) * pt * 4); sol.target.position.copy(base2); sol.position.copy(base2).addScaledVector(dirSol, 52); sol.target.updateMatrixWorld();
  { const n = nPerto(); for (const [m, extra] of comTras) m.count = n + extra; }
  publico(); renderer.info.reset(); renderer.render(scene, camera);
}
void m4;
renderer.compile(scene, camera); quadro(0.016); $('#carregando').style.opacity = 0; setTimeout(() => $('#carregando').remove(), 450);
if (manual) { // fotos e medidas: a página só anda quando mandam
  window.E = E; window.partes = scene.children; window.gente3 = gente; window.cam = camera; window.quadro = (o = {}) => { Object.assign(E, o.E || {}); if (o.x !== undefined) E.x = E.alvoX = o.x; peso = E.corre ? 1 : 0; const c = o.cam; if (c) { E.modo = 'foto'; orb.enabled = false; orb.target.set(...c[1]); camera.position.set(...c[0]); if (c[2]) { camera.fov = c[2]; camera.updateProjectionMatrix(); } } else { E.modo = 'jogo'; camera.fov = 60; camera.updateProjectionMatrix(); } const v = E.corre; quadro(o.dt ?? 0.016); E.corre = v; const i = renderer.info; return { desenhos: i.render.calls, tri: i.render.triangles, geos: i.memory.geometries, tex: i.memory.textures }; }; window.pronto = true;
} else {
  let ant = performance.now(), n = 0, t0 = ant; const laco = (t) => { requestAnimationFrame(laco); const dt = Math.min(0.05, (t - ant) / 1000); ant = t; quadro(dt); if (++n === 30) { $('#fps').textContent = Math.round(30000 / (t - t0)) + ' fps'; n = 0; t0 = t; } }; requestAnimationFrame(laco); window.pronto = true;
}
