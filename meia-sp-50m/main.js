// Largada da Meia de São Paulo: os 50 primeiros metros, para o dono aprovar o jeito de recriar a prova (dezembro de 2026).
// Av. Pedro Álvares Cabral, entre o Obelisco e o Auditório Ibirapuera. Chão, ilhas, muros, árvores e casas nas posições medidas em planta
// (public/meia-sp-50m/, ver docs/meia-sp-50m/README.md); materiais e torcida do Mundo Vivo. Página de teste: não usa conta, prova nem Supabase.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/addons/loaders/DRACOLoader.js';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { calcar } from '../src/itensPadrao.js';
import { carregarGente, relogioDaGente } from '../src/gente.js';
import { pilha, textura, superficie, folhagem, ceuFoto } from '../cenario-50m/materiais.js';
import { geometriaGrade, sorteio } from '../cenario-50m/rua.js';
import * as PQ from './parque.js';

const MV = '/cenario-50m/', BASE = '/meia-sp-50m/', qs = new URLSearchParams(location.search), $ = (s) => document.querySelector(s), pt = PQ.pt, V = (x, y, z) => new THREE.Vector3(x, y, z), UP = V(0, 1, 0);
const NIVEIS = {
  alto: { dpr: 2, sombra: 2048, chao: 1024, aniso: 8, msaa: true, perto: 62, copa: 150, gente: 1, dist: 20, mata: 330, fundo: 206 },
  medio: { dpr: 1.5, sombra: 1536, chao: 1024, aniso: 4, msaa: true, perto: 42, copa: 110, gente: 0.85, dist: 12, mata: 260, fundo: 150 },
  baixo: { dpr: 1, sombra: 1024, chao: 512, aniso: 2, msaa: false, perto: 26, copa: 80, gente: 0.6, dist: 7, mata: 200, fundo: 90 }
};
const nomeNivel = NIVEIS[qs.get('q')] ? qs.get('q') : (matchMedia('(pointer: coarse)').matches ? 'medio' : 'alto'), Q = NIVEIS[nomeNivel], manual = qs.has('foto');

const renderer = new THREE.WebGLRenderer({ antialias: Q.msaa, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(devicePixelRatio, Q.dpr)); renderer.setSize(innerWidth, innerHeight);
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 0.95; renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap; renderer.info.autoReset = false;
document.body.prepend(renderer.domElement);
const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(60, innerWidth / innerHeight, 0.15, 1600), uTempo = { value: 0 };

// sol da manhã: à direita e um pouco atrás de quem larga (a prova sai cedo, rumo noroeste)
const SOL_U = 0.595, SOL_EL = THREE.MathUtils.degToRad(47.9), RUMO = THREE.MathUtils.degToRad(28), giro = SOL_U - (RUMO / (Math.PI * 2) + 0.5);
const dirSol = V(Math.cos(RUMO) * Math.cos(SOL_EL), Math.sin(SOL_EL), Math.sin(RUMO) * Math.cos(SOL_EL)), sol = new THREE.DirectionalLight(0xffeccb, 4.3);
sol.castShadow = true; sol.shadow.mapSize.set(Q.sombra, Q.sombra); sol.shadow.bias = -0.0005; sol.shadow.normalBias = 0.05; sol.shadow.radius = 2.2; const LS = 42;
Object.assign(sol.shadow.camera, { left: -LS, right: LS, top: LS, bottom: -LS, near: 1, far: 190 }); scene.add(sol, sol.target);

const [J, bin, corP, relP, corC, relC, texVerde, C, gente, glb] = await Promise.all([
  fetch(BASE + 'cena.json').then((r) => r.json()), fetch(BASE + 'cena.bin').then((r) => r.arrayBuffer()),
  pilha(MV + 'parede.webp', 10, 512, true, Q.aniso), pilha(MV + 'parede-r.webp', 10, 512, false, 2), pilha(MV + 'chao.webp', 6, Q.chao, true, Q.aniso * 2), pilha(MV + 'chao-r.webp', 6, Q.chao, false, 4),
  textura(MV + 'verde.webp', { aniso: Q.aniso }), ceuFoto(MV + 'ceu.jpg', giro), carregarGente('/modelos/torcida/', { max: 48, aniso: Q.aniso }),
  new GLTFLoader().setDRACOLoader(new DRACOLoader().setDecoderPath('/draco/')).loadAsync('/modelos/corredor.glb')
]);
scene.add(C.fundo); const nevoa = C.horizonte.clone(); C.fundo.material.uniforms.hz.value.copy(nevoa); scene.fog = new THREE.Fog(nevoa, 130, 1500); const deLonge = (sim) => { scene.fog.near = sim ? 900 : 130; scene.fog.far = sim ? 4000 : 1500; };
{ const pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromEquirectangular(C.eq).texture; scene.environmentRotation.y = giro * Math.PI * 2; scene.environmentIntensity = 0.95; pm.dispose(); C.eq.dispose(); }
const altRua = (f) => { const t = THREE.MathUtils.clamp((f + 90) / 5, 0, J.rua.length - 1.001), i = Math.floor(t); return J.rua[i][1] + (J.rua[i + 1][1] - J.rua[i][1]) * (t - i); };

// ─── chão: uma malha só, recortada pela planta ───
{
  const g = new THREE.BufferGeometry(), n = J.nv, F = (o, k) => new Float32Array(bin, o * 4, n * k); g.setAttribute('position', new THREE.BufferAttribute(F(0, 3), 3)); g.setAttribute('color', new THREE.BufferAttribute(F(n * 3, 3), 3)); g.setAttribute('aC', new THREE.BufferAttribute(F(n * 6, 1), 1)); g.setAttribute('aT', new THREE.BufferAttribute(F(n * 7, 1), 1));
  g.setIndex(new THREE.BufferAttribute(new Uint32Array(bin, n * 32, J.ni), 1)); const p = g.attributes.position, u = new Float32Array(n * 2); for (let i = 0; i < n; i++) { u[i * 2] = p.getX(i) / 2.5; u[i * 2 + 1] = p.getZ(i) / 2.5; } g.setAttribute('uv', new THREE.BufferAttribute(u, 2)); g.computeVertexNormals();
  const m = superficie(corC, relC, { relevo: 0.8 }), base = m.onBeforeCompile;
  m.onBeforeCompile = (s) => {
    base(s); s.vertexShader = s.vertexShader.replace('attribute float aC;', 'attribute float aC; attribute float aT; varying float vT;').replace('vC = aC;', 'vC = aC; vT = aT;');
    s.fragmentShader = s.fragmentShader.replace('varying float vC;', 'varying float vC; varying float vT;').replace('float cam = floor(vC + 0.5); vec4 cr = texture(uCor, vec3(vU, cam)); gRel = texture(uRel, vec3(vU, cam));', /* glsl */`
      #define RD(p) fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453)
      vec2 mp = vL.xz / 7.0, mi = floor(mp), mf = fract(mp); mf *= mf * (3.0 - 2.0 * mf); float m1 = mix(mix(RD(mi), RD(mi + vec2(1, 0)), mf.x), mix(RD(mi + vec2(0, 1)), RD(mi + vec2(1, 1)), mf.x), mf.y);
      mp = vL.xz / 2.1 + 7.3; mi = floor(mp); mf = fract(mp); mf *= mf * (3.0 - 2.0 * mf); m1 = m1 * 0.68 + 0.32 * mix(mix(RD(mi), RD(mi + vec2(1, 0)), mf.x), mix(RD(mi + vec2(0, 1)), RD(mi + vec2(1, 1)), mf.x), mf.y);
      float cam = floor(vC + 0.5), lv = cam > 6.5 ? 5.0 : cam > 5.5 ? 1.0 : cam; vec4 cr = texture(uCor, vec3(vU, lv)); gRel = texture(uRel, vec3(vU, lv));
      float n1 = texture(uCor, vec3(vL.xz / 31.0, 1.0)).g, n2 = texture(uCor, vec3(vL.zx / 9.7 + 0.3, 4.0)).g, n3 = texture(uCor, vec3(vL.xz / 5.3 + 0.7, 0.0)).g;
      if (cam < 0.5) { vec4 c2 = texture(uCor, vec3(vL.zx / 5.0, 1.0)); cr = mix(cr, c2, smoothstep(0.10, 0.17, n1 * 0.8 + n3 * 0.35) * 0.55); cr.rgb *= 0.82 + n1 * 1.3; }
      else if (cam > 3.5 && cam < 4.5 || cam > 5.5 && cam < 6.5) { // grama e terra: a terra aparece em manchas, conforme o quanto o lugar tem dela
        float b = texture(uCor, vec3(vU * 0.7, 1.0)).g, g2 = texture(uCor, vec3(vU * 0.31 + 0.4, 4.0)).g; vec3 te = vec3(0.50, 0.235, 0.105) * (0.55 + b * 2.4 + n1 * 1.3), gr = texture(uCor, vec3(vU, 4.0)).rgb * vec3(0.92, 1.12, 0.62) * (0.60 + g2 * 1.7 + m1 * 0.55);
        float k = cam > 5.5 ? 1.0 : smoothstep(0.90, 1.08, vT + m1 * 0.9 + (g2 - 0.2) * 0.5); cr.rgb = mix(gr, te, k); gRel.b = 0.95; }
      else if (cam > 6.5) { // mosaico português da ilha das palmeiras: losangos escuros em malha clara
        vec2 q = mat2(0.94, 0.34, -0.34, 0.94) * vL.xz / 1.05, d = abs(fract(q) - 0.5), f = fwidth(q); float e = (1.0 - smoothstep(0.33 - f.x, 0.33 + f.x, d.x)) * (1.0 - smoothstep(0.33 - f.y, 0.33 + f.y, d.y)); e *= 1.0 - smoothstep(0.35, 0.9, max(f.x, f.y)) * 0.5;
        vec2 pd = fract(vL.xz * 13.0) - 0.5; float junta = 1.0 - 0.28 * smoothstep(0.34, 0.5, max(abs(pd.x), abs(pd.y))) * (1.0 - smoothstep(0.2, 0.6, fwidth(vL.x * 13.0))); cr.rgb = mix(vec3(0.72, 0.65, 0.51), vec3(0.20, 0.165, 0.13), e) * (0.62 + cr.g * 1.2) * junta; }
      else cr.rgb *= 0.80 + n1 * 1.35;`);
  }; m.customProgramCacheKey = () => 'chaoMeiaSP'; const c = new THREE.Mesh(g, m); c.receiveShadow = true; scene.add(c);
}
const malha = (M, mat, { sombra = true } = {}) => { const m = new THREE.Mesh(M.geometria(), mat); m.castShadow = sombra; m.receiveShadow = true; scene.add(m); return m; }, matP = superficie(corP, relP, { relevo: 0.7 }); matP.side = THREE.DoubleSide;
{ const G = J.guias.filter((g) => g.t === 'guia'), MU = J.guias.filter((g) => g.t !== 'guia'); malha(PQ.muros(G), matP, { sombra: false }); const M = PQ.muros(MU); PQ.portas(M, MU[0]); malha(M, matP); malha(PQ.casas(J.casas), matP); malha(PQ.auditorio(J.auditorio), matP); scene.add(PQ.obelisco(J.obelisco)); }
{ // pintura da rua
  const p = [], ix = []; for (const F of J.tinta) for (let i = 0; i < F.length; i++) { const b = p.length / 3, [a, f, h, x, g, k] = F[i]; p.push(a, h + 0.006, -f, x, k + 0.006, -g); if (i < F.length - 1) ix.push(b, b + 1, b + 3, b, b + 3, b + 2); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(ix); g.setAttribute('normal', new THREE.Float32BufferAttribute(p.map((_, i) => (i % 3 === 1 ? 1 : 0)), 3));
  const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: 0xd9d3c4, roughness: 0.7, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 })); m.receiveShadow = true; scene.add(m);
}

// ─── árvores, palmeiras, postes, carros e prédios ───
const matFolha = folhagem(texVerde, uTempo, 0.3), matTronco = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95 }), profFolha = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: texVerde, alphaTest: 0.45, side: THREE.DoubleSide }), arvores = { grupos: [] };
{
  const R = sorteio(21), PERTO = [1, 2, 3].map((s) => PQ.geoArvore(s, Q.copa, 1.05)), LONGE = [4, 5].map((s) => PQ.geoArvore(s, 34, 1.85)), dist = (x, f) => Math.hypot(x + 7, f - THREE.MathUtils.clamp(f, 0, 50)), pertos = [[], [], []], longes = [[], []];
  J.arvores.forEach(([x, f, y, r], i) => { const d = dist(x, f), k = r / 4, o = { p: pt(x, f, y), e: V(k, k * (0.92 + R() * 0.22), k), ry: R() * 6.28, tom: R(), d }; if (d < Q.perto) pertos[i % 3].push(o); else if (d < Q.mata) longes[i % 2].push(o); });
  const tons = (o) => new THREE.Color().setRGB(0.8 + o.tom * 0.38, 0.95 + (o.tom * 7 % 1) * 0.22, 0.75 + (o.tom * 13 % 1) * 0.3);
  PERTO.forEach((g, i) => { if (!pertos[i].length) return; const m = PQ.instancias(scene, g[0], matFolha, pertos[i], { tons }); m.customDepthMaterial = profFolha; PQ.instancias(scene, g[1], matTronco, pertos[i]); });
  LONGE.forEach((g, i) => { if (!longes[i].length) return; const L = longes[i].sort((a, b) => a.d - b.d), s = L.filter((o) => o.d < 70).length, m = PQ.instancias(scene, g[0], matFolha, L, { tons }), t = PQ.instancias(scene, g[1], matTronco, L); m.customDepthMaterial = profFolha; for (const q of [m, t]) { q.onBeforeShadow = () => { q.count = s; }; q.onAfterShadow = () => { q.count = L.length; }; } });
  // palmeiras e as moitas da base
  const [gc, gt] = PQ.geoPalmeira(), tp = PQ.texturaPalma(), L = J.palmeiras.map(([x, f, y, h], i) => ({ p: pt(x, f, y), e: V(h / 10, h / 10, h / 10), ry: i * 1.7 })), mp = new THREE.MeshStandardMaterial({ map: tp, vertexColors: true, alphaTest: 0.4, side: THREE.DoubleSide, roughness: 0.7 }), pc = PQ.instancias(scene, gc, mp, L); pc.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: tp, alphaTest: 0.4, side: THREE.DoubleSide }); PQ.instancias(scene, gt, matTronco, L);
  const mo = L.slice(0, 9).flatMap((o, i) => [0, 1, 2].map((j) => ({ p: o.p.clone().add(V(Math.cos(i + j * 2.1) * 0.55, -0.62, Math.sin(i + j * 2.1) * 0.55)), e: V(0.21, 0.2, 0.21), ry: i + j, tom: R() }))); PQ.instancias(scene, LONGE[0][0], matFolha, mo, { tons, sombra: false });
}
PQ.predios(scene, J.fundo.slice().sort((a, b) => b[4] - a[4]).slice(0, Q.fundo));
PQ.instancias(scene, PQ.geoCarro(), Object.assign(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.35, metalness: 0.25, side: THREE.DoubleSide })), J.carros.map(([x, f, y, a]) => ({ p: pt(x, f, y), e: V(1, 1, 1), ry: -a * Math.PI / 180 })), { tons: (o, i) => new THREE.Color([0xf3f3f0, 0xb9bdc1, 0x2b2f35, 0xe8e6df, 0x8a1f1f, 0x40566e][i % 6]) });
{
  const cil = new THREE.CylinderGeometry(0.6, 1, 1, 8); cil.translate(0, 0.5, 0); const cz = new THREE.MeshStandardMaterial({ color: 0xc3c6c8, roughness: 0.4, metalness: 0.6 }), T = { poste: 0.075, mastro: 0.16, bandeira: 0.11, luz: 0.05 };
  PQ.instancias(scene, cil, cz, J.postes.map(([x, f, h, t, y]) => ({ p: pt(x, f, y), e: V(T[t], h, T[t]) }))); const cab = new THREE.BoxGeometry(0.34, 0.12, 0.9); PQ.instancias(scene, cab, cz, J.postes.filter((p) => p[3] !== 'bandeira' && p[3] !== 'luz').flatMap(([x, f, h, t, y]) => (t === 'mastro' ? [-0.6, 0, 0.6].map((k) => ({ p: pt(x + k, f, y + h), e: V(1.4, 3, 0.8) })) : [{ p: pt(x + (x > 0 ? -0.6 : 0.6), f, y + h), e: V(1, 1, 1), ry: Math.PI / 2 }])));
  const cubo = new THREE.BoxGeometry(1.45, 0.75, 1.45); cubo.translate(0, 0.37, 0); PQ.instancias(scene, cubo, new THREE.MeshStandardMaterial({ color: 0xf1ead9, roughness: 0.85 }), J.blocos.map(([x, f, y]) => ({ p: pt(x, f, y + 0.1), e: V(1, 1, 1), ry: 0.1 })));
}

// ─── caminho: GPS da prova, suavizado; na largada o ponto do GPS cai na guia da ilha e o corredor vai para o meio da pista ───
const CAM = new THREE.CatmullRomCurve3([[-1.2, -30], [-2.2, -23], [-3.2, -16], [-4.0, -8], [-4.7, 0], [-5.8, 10], [-6.9, 20], [-7.5, 30], [-7.6, 40], [-7.7, 52], [-8.2, 66], [-9, 84], [-9, 104]].map(([x, f]) => V(x, 0, -f)), false, 'centripetal'), COMPR = CAM.getLength(), S0 = (() => { for (let i = 0; i <= 2000; i++) if (CAM.getPointAt(i / 2000).z <= 0) return i / 2000 * COMPR; return 0; })();
const noCaminho = (s, x = 0) => { const u = THREE.MathUtils.clamp((S0 + s) / COMPR, 0, 1), p = CAM.getPointAt(u), t = CAM.getTangentAt(u), d = V(-t.z, 0, t.x); p.addScaledVector(d, x); p.y = altRua(-p.z); return { p, t, d, ang: Math.atan2(-t.x, -t.z) }; };

// ─── grades e torcida ao longo das duas beiras ───
const linhaDe = (P, a, b, passo) => { const o = [], L = []; for (let i = 0; i < P.length - 1; i++) L.push(Math.hypot(P[i + 1][0] - P[i][0], P[i + 1][1] - P[i][1])); const tot = L.reduce((x, y) => x + y, 0); for (let s = passo / 2; s < tot; s += passo) { let k = 0, r = s; while (r > L[k]) r -= L[k++]; const A = P[k], B = P[k + 1], t = r / L[k], f = A[1] + (B[1] - A[1]) * t; if (f < a || f > b) continue; o.push({ x: A[0] + (B[0] - A[0]) * t, f, dx: (B[0] - A[0]) / L[k], df: (B[1] - A[1]) / L[k] }); } return o; };
const BEIRAS = [ // [linha, lado para onde o público fica (+1 direita), de, até, fundura]
  [[[3.4, -12], [2.0, -7], [0.5, 0], [-0.5, 10], [-1.5, 20], [-2.7, 31], [-3.5, 37]], 1, -11, 37, 2], [[[-4.3, 57], [-4.5, 66], [-4.5, 80], [-4.1, 95], [-3.5, 110], [-2.5, 122]], 1, 57, 122, 1],
  [[[-9.2, -10], [-10.3, -2], [-11.3, 6], [-12.7, 14], [-13.7, 20], [-14.4, 26]], -1, -10, 25, 1], [[[-18.5, 38], [-17.9, 44], [-17.6, 50], [-17.6, 58], [-17.7, 70], [-17.5, 80], [-16.9, 92], [-15.7, 106]], -1, 39, 106, 1]];
const PUB = []; {
  const G = [], R = sorteio(77), IDS = Object.keys(gente.pessoas), CORES = [0xd93434, 0xf0b428, 0x2a78cf, 0x2a9d62, 0xef8426, 0x7e4cba, 0xf4f1ea, 0xe0588f, 0x20a6a6, 0x9fb62f].map((h) => new THREE.Color(h)), AN = ['cheer_01', 'cheer_02', 'cheer_03', 'cheer_04', 'cheer_05', 'claphands_01', 'claphands_02', 'wave_01', 'wave_02', 'claphands_01', 'cheer_01', 'cheer_04'], ult = [];
  for (const [P, l, a, b, fu] of BEIRAS) {
    for (const o of linhaDe(P, a, b, 2.25)) G.push({ p: pt(o.x, o.f, altRua(o.f) + 0.15), e: V(1, 1, 1), ry: Math.atan2(o.dx, -o.df) + (l > 0 ? Math.PI : 0) });
    for (let q = 0; q < fu; q++) for (const o of linhaDe(P, a, b, q ? 1.7 : 0.95)) { if (R() > (q ? 0.7 : 0.88) * Q.gente) continue; const k = l * (0.5 + q * 0.75 + R() * 0.15), x = o.x + o.df * k, f = o.f - o.dx * k + R() * 0.3; if (J.palmeiras.some((p) => Math.hypot(p[0] - x, p[1] - f) < 0.8)) continue; let id, n = 0; do id = IDS[Math.floor(R() * IDS.length)]; while (ult.includes(id) && n++ < 30); ult.push(id); if (ult.length > 7) ult.shift(); PUB.push({ id, x, z: -f, y: altRua(f) + 0.15, lado: Math.atan2(-o.df * l, -(o.dx) * l), clipe: gente.pessoas[id].g + '_' + AN[Math.floor(R() * AN.length)], vel: 0.88 + R() * 0.28, fase: R(), cor: CORES[Math.floor(R() * CORES.length)], e: 0.96 + R() * 0.08, m: new THREE.Matrix4() }); }
  }
  const mg = PQ.instancias(scene, geometriaGrade(), new THREE.MeshStandardMaterial({ color: 0xb9c0c6, roughness: 0.38, metalness: 0.75 }), G);
  // faixas de pano em parte das grades, com a marca do próprio jogo
  const c = document.createElement('canvas'); c.width = 1024; c.height = 1504; const x = c.getContext('2d'); await document.fonts.load('italic 900 90px "Barlow Condensed"'); [['MAPMOVE RUN', '#0f3f8f', '#ffffff'], ['BORA CORRER!', '#f2b51d', '#14233f'], ['VAI, SÃO PAULO!', '#c92f2f', '#ffffff'], ['VAI, VAI, VAI!', '#0b8f7a', '#ffffff']].forEach(([a, f, l], q) => { const y = q * 376; x.fillStyle = f; x.fillRect(0, y, 1024, 376); x.fillStyle = l; x.font = 'italic 900 200px "Barlow Condensed", sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(a, 512, y + 188, 940); });
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = Q.aniso; const mt = new THREE.MeshStandardMaterial({ map: t, roughness: 0.85, side: THREE.DoubleSide }); for (let k = 0; k < 4; k++) { const g = new THREE.PlaneGeometry(2.08, 0.79), u = g.attributes.uv; for (let i = 0; i < 4; i++) u.setY(i, (3 - k + u.getY(i)) / 4); g.rotateY(-Math.PI / 2); g.translate(-0.035, 0.63, 0); PQ.instancias(scene, g, mt, G.filter((_, i) => i % 3 !== 2 && (i - Math.floor(i / 3)) % 4 === k)); } void mg;
}
scene.add(gente.grupo);

// ─── pórtico de largada ───
{
  const c = document.createElement('canvas'); c.width = 2048; c.height = 256; const x = c.getContext('2d'); x.fillStyle = '#0f3f8f'; x.fillRect(0, 0, 2048, 256); x.fillStyle = '#f2b51d'; x.fillRect(0, 226, 2048, 30); x.fillStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = 'italic 900 210px "Barlow Condensed", sans-serif'; x.fillText('LARGADA', 1024, 118); 
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; const { p, ang } = noCaminho(1.2), G = new THREE.Group(), az = new THREE.MeshStandardMaterial({ color: 0x1a4fa6, roughness: 0.5 }), W = 10.2; G.position.copy(p); G.rotation.y = ang; G.position.addScaledVector(noCaminho(1.2).d, -0.35);
  const f = new THREE.Mesh(new THREE.BoxGeometry(W + 0.8, 1.35, 0.5), [az, az, az, az, new THREE.MeshStandardMaterial({ map: t, roughness: 0.6 }), new THREE.MeshStandardMaterial({ map: t, roughness: 0.6 })]); f.position.y = 5.55; G.add(f); for (const s of [-1, 1]) { const m = new THREE.Mesh(new THREE.BoxGeometry(0.42, 6.2, 0.5), az); m.position.set(s * W / 2, 3.1, 0); G.add(m); } G.traverse((o) => { o.castShadow = true; }); scene.add(G);
  const k = document.createElement('canvas'); k.width = 512; k.height = 48; const y = k.getContext('2d'); for (let i = 0; i < 32; i++) for (let j = 0; j < 3; j++) { y.fillStyle = (i + j) % 2 ? '#f4f2ea' : '#1c1f24'; y.fillRect(i * 16, j * 16, 16, 16); } const tk = new THREE.CanvasTexture(k); tk.colorSpace = THREE.SRGBColorSpace; const l = new THREE.Mesh(new THREE.PlaneGeometry(9.3, 0.9), new THREE.MeshStandardMaterial({ map: tk, roughness: 0.7, polygonOffset: true, polygonOffsetFactor: -5, polygonOffsetUnits: -5 })); l.rotation.set(-Math.PI / 2, 0, 0); const gl = new THREE.Group(); gl.add(l); gl.position.copy(G.position); gl.position.y += 0.012; gl.rotation.y = ang; l.receiveShadow = true; scene.add(gl);
}

// ─── corredor e pelotão ───
const heroi = glb.scene, mix = new THREE.AnimationMixer(heroi); calcar(heroi, false); heroi.rotation.y = Math.PI; heroi.traverse((o) => { if (o.isMesh) { o.castShadow = o.receiveShadow = true; o.frustumCulled = false; if (o.material.map) o.material.map.anisotropy = Q.aniso; o.material.metalness = 0; o.material.roughness = 0.8; } });
const acao = mix.clipAction(glb.animations.find((a) => a.name === 'Run_02') || glb.animations[0]), parado = glb.animations.find((a) => a.name === 'Parado'), acaoP = parado && mix.clipAction(parado); acao.play(); if (acaoP) { acaoP.play(); acaoP.setEffectiveWeight(0); }
const corredor = new THREE.Group(); corredor.add(heroi); scene.add(corredor);
const CP = [0xd93434, 0xf0b428, 0x2a9d62, 0x7e4cba, 0xef8426, 0xf4f1ea, 0x20a6a6].map((h) => new THREE.Color(h)), PELOTAO = [['m026', -2.6, 5.5], ['f013', 2.4, 8], ['m026', 0.6, 12.5], ['f013', -1.4, 16], ['m026', 2.6, 19], ['f013', -3, 23], ['m026', 1.4, 27], ['f013', 0, 31], ['m026', -2.2, 34]].map(([id, x, ds], i) => ({ id, x, ds, clipe: gente.pessoas[id]?.g + '_run_neutral_01', vel: 1.9, fase: i * 0.23, cor: CP[i % 7], e: 1, m: new THREE.Matrix4() })).filter((p) => gente.pessoas[p.id]);

// ─── comando, câmera e laço ───
const INICIO = -9, E = { s: INICIO, v: 5.2, corre: true, x: 0, alvoX: 0, t: 0, modo: 'jogo', espera: 0 }, orb = new OrbitControls(camera, renderer.domElement); orb.enabled = false; orb.enableDamping = true; orb.maxPolarAngle = 1.55; orb.minDistance = 2; orb.maxDistance = 420;
let toque = null; const mover = (d) => { E.alvoX = THREE.MathUtils.clamp(E.alvoX + d * 1.35, -2.7, 2.7); };
renderer.domElement.addEventListener('pointerdown', (e) => { toque = [e.clientX, false]; }); addEventListener('pointerup', () => { toque = null; });
addEventListener('pointermove', (e) => { if (!toque || orb.enabled || toque[1]) return; const d = e.clientX - toque[0]; if (Math.abs(d) > 26) { mover(Math.sign(d)); toque[1] = true; } });
addEventListener('keydown', (e) => { if (e.key === 'ArrowLeft') mover(-1); if (e.key === 'ArrowRight') mover(1); });
const NORTE = V(0.4166, 0, -0.909), rotulo = () => { $('#btnCorrer').textContent = E.corre ? 'Parar' : 'Correr'; };
function deCima(alvo = V(4, 0, -22), d = 190) { orb.target.copy(alvo); camera.position.copy(alvo).addScaledVector(NORTE, -d * Math.SQRT1_2).addScaledVector(UP, d * Math.SQRT1_2); } // o mesmo ângulo do Mini World: do sul, a 45°
function modo(m) { E.modo = m; orb.enabled = m !== 'jogo'; camera.fov = m === 'gente' ? 34 : 60; camera.updateProjectionMatrix(); $('#btnCamera').classList.toggle('ativo', m === 'livre'); $('#btnGente').classList.toggle('ativo', m === 'gente'); deLonge(m === 'gente'); if (m === 'jogo') return; E.corre = false; rotulo(); if (m === 'gente') deCima(undefined, camera.aspect < 1 ? 330 : 230); else { const { p, t } = noCaminho(E.s); orb.target.copy(p).addScaledVector(UP, 1.4); camera.position.copy(p).addScaledVector(t, -6).add(V(1.5, 2.6, 0)); } orb.update(); }
$('#btnCorrer').onclick = () => { E.corre = !E.corre; if (E.corre) modo('jogo'); rotulo(); }; $('#btnCamera').onclick = () => modo(E.modo === 'livre' ? 'jogo' : 'livre'); $('#btnGente').onclick = () => modo(E.modo === 'gente' ? 'jogo' : 'gente');
document.querySelectorAll('[data-q]').forEach((b) => { b.classList.toggle('ativo', b.dataset.q === nomeNivel); b.onclick = () => { const u = new URL(location.href); u.searchParams.set('q', b.dataset.q); location.href = u; }; });
addEventListener('resize', () => { camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); renderer.setSize(innerWidth, innerHeight); });

const q4 = new THREE.Quaternion(), e3 = V(1, 1, 1), p3 = V(0, 0, 0), LISTA = []; let peso = 1;
function publico() {
  LISTA.length = 0; const cx = camera.position.x, cz = camera.position.z, alvo = noCaminho(E.s + 1.5, E.x).p;
  for (const p of PUB) { if (E.modo === 'jogo' && (p.z - cz > 2 || p.z - cz < -95)) continue; if (E.modo === 'gente' && Math.hypot(p.x - cx, p.z - cz) > 420) continue; let g = Math.atan2(alvo.x - p.x, alvo.z - p.z) - p.lado; g = Math.atan2(Math.sin(g), Math.cos(g)); p.m.compose(p3.set(p.x, p.y, p.z), q4.setFromAxisAngle(UP, p.lado + THREE.MathUtils.clamp(g, -0.62, 0.62)), e3.setScalar(p.e)); LISTA.push(p); }
  for (const p of PELOTAO) { const o = noCaminho(E.s + p.ds, p.x); p.m.compose(o.p, q4.setFromAxisAngle(UP, o.ang + Math.PI), e3.setScalar(1)); p.vel = E.corre ? 1.9 : 0; LISTA.push(p); }
  gente.mostrar(LISTA, (it) => { const o = it.m.elements; return Math.hypot(o[12] - cx, o[14] - cz) < Q.dist ? 0 : 1; });
}
const base2 = V(0, 0, 0), frente = V(0, 0, 0);
function quadro(dt) {
  E.t += dt; uTempo.value = E.t; relogioDaGente(E.t); if (E.corre) { E.s += E.v * dt; if (E.s >= 50) E.s = INICIO; }
  E.x += (E.alvoX - E.x) * Math.min(1, dt * 7); peso += ((E.corre ? 1 : 0) - peso) * Math.min(1, dt * 6); acao.setEffectiveWeight(acaoP ? peso : 1); acaoP?.setEffectiveWeight(1 - peso); acao.timeScale = acaoP ? 1.12 : peso; mix.update(dt);
  const o = noCaminho(E.s, E.x); corredor.position.copy(o.p); corredor.rotation.y = o.ang - (E.alvoX - E.x) * 0.22;
  if (E.modo === 'jogo') { const m = noCaminho(E.s, E.x * 0.82), a = noCaminho(E.s + 8.5, E.x * 0.7); camera.position.copy(m.p).addScaledVector(m.t, -6.9).addScaledVector(UP, 3.75); camera.lookAt(a.p.x, a.p.y + 1.35, a.p.z); } else if (E.modo !== 'foto') orb.update();
  C.fundo.position.copy(camera.position); base2.copy(o.p); if (E.modo === 'jogo') base2.addScaledVector(frente.copy(o.t), 24); const passo = LS * 2 / Q.sombra * 8; base2.set(Math.round(base2.x / passo) * passo, 0, Math.round(base2.z / passo) * passo); sol.target.position.copy(base2); sol.position.copy(base2).addScaledVector(dirSol, 90); sol.target.updateMatrixWorld();
  publico(); renderer.info.reset(); renderer.render(scene, camera);
}
quadro(0.016); $('#carregando').style.opacity = 0; setTimeout(() => $('#carregando').remove(), 450);
if (manual) {
  window.quadro = (o = {}) => { Object.assign(E, o.E || {}); if (o.x !== undefined) E.x = E.alvoX = o.x; peso = E.corre ? 1 : 0; const c = o.cam, v = E.corre; if (o.larga) { deLonge(c && c[0][1] > 100); Object.assign(sol.shadow.camera, { left: -o.larga, right: o.larga, top: o.larga, bottom: -o.larga, far: 420 }); sol.shadow.camera.updateProjectionMatrix(); } if (c) { E.modo = 'foto'; orb.enabled = false; camera.fov = c[2] || 60; camera.updateProjectionMatrix(); camera.position.set(...c[0]); camera.lookAt(...c[1]); } else { E.modo = 'jogo'; camera.fov = 60; camera.updateProjectionMatrix(); } quadro(o.dt ?? 0.016); E.corre = v; const i = renderer.info; return { desenhos: i.render.calls, tri: i.render.triangles }; }; window.pronto = true;
} else { let ant = performance.now(), n = 0, t0 = ant; const laco = (t) => { requestAnimationFrame(laco); const dt = Math.min(0.05, (t - ant) / 1000); ant = t; quadro(dt); if (++n === 30) { $('#fps').textContent = Math.round(30000 / (t - t0)) + ' fps'; n = 0; t0 = t; } }; requestAnimationFrame(laco); window.pronto = true; }
