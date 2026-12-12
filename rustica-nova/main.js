// Rústica nova (fase 1): o cenário da Corrida Rústica de Indaiatuba feito com dados reais e abertos.
//  - relevo: Copernicus DEM 30 m (é um modelo de superfície: na mata ele mede a copa; o chão fica uns 9 m abaixo)
//  - cor do chão: Sentinel-2 (20/10/2026, 10 m); onde o satélite vê terra vermelha, o chão vira terra
//  - o que nasce em cada lugar: ESA WorldCover (mata, pasto, plantação, água)
// Perto do corredor o chão é montado em pedaços de 100 m com árvores, capim e cana; longe é uma malha só com a foto
// do satélite e o relevo (a mata aparece como volume, porque o relevo mede a copa). Separado do jogo; três níveis.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/addons/loaders/DRACOLoader.js';
import { Sky } from 'three/addons/objects/Sky.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import * as TX from '../teste-grafico/texturas.js';
import * as TF from './texturas.js';
import { lugaresDaFazenda, montarFazenda } from './fazenda.js';

// ─── qualidade ───
// passo = tamanho da malha do chão perto (m); raio = até onde vai o chão detalhado; dens = árvores na mata
const NIVEIS = {
  alto: { dpr: 2, sombra: 2048, passo: 2, passoLonge: 10, raio: 520, perto: 170, grama: 16, cana: 9000, dens: 1, folhas: 26, pos: true, msaa: 4, longe: 1 },
  medio: { dpr: 1.5, sombra: 1024, passo: 2.5, passoLonge: 12.5, raio: 420, perto: 140, grama: 10, cana: 5000, dens: 0.7, folhas: 20, pos: true, msaa: 2, longe: 2 },
  baixo: { dpr: 1, sombra: 1024, passo: 4, passoLonge: 20, raio: 300, perto: 110, grama: 4, cana: 4500, dens: 0.4, folhas: 14, pos: false, msaa: 0, longe: 2 }
};
const qs = new URLSearchParams(location.search);
const nomeNivel = NIVEIS[qs.get('q')] ? qs.get('q') : 'medio';
const Q = NIVEIS[nomeNivel];
const automatico = !qs.get('q');
const DIST = qs.get('d') === '6K' ? '6K' : '10K';

const BASE = '/rustica-nova/';
const imagem = (url) => new Promise((ok, erro) => { const i = new Image(); i.onload = () => ok(i); i.onerror = erro; i.src = url; });
const pixels = (img) => { const c = document.createElement('canvas'); c.width = img.width; c.height = img.height; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(img, 0, 0); return g.getImageData(0, 0, img.width, img.height).data; };
const sstep = (x, a, b) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

async function iniciar() {
  const [D, bufRelevo, imgSat, imgCob] = await Promise.all([
    fetch(BASE + 'dados.json').then((r) => r.json()), fetch(BASE + 'relevo.bin').then((r) => r.arrayBuffer()),
    imagem(BASE + 'satelite.jpg'), imagem(BASE + 'cobertura.png')
  ]);
  document.getElementById('creditos').textContent = D.creditos;
  const A = D.area, LX = A.x1 - A.x0, LZ = A.z1 - A.z0;

  // ─── grades de dados ───
  const RW = D.relevo.w, RH = D.relevo.h, RP = D.relevo.passo, REL = new Int16Array(bufRelevo);
  const CW = D.imagem.w, CHh = D.imagem.h;
  const SAT = pixels(imgSat), COBp = pixels(imgCob), COB = new Uint8Array(CW * CHh);
  for (let i = 0; i < COB.length; i++) COB[i] = COBp[i * 4];
  const bil = (grade, w, h, passo, x, z, esc = 1) => {
    let j = (x - A.x0) / passo - 0.5, i = (z - A.z0) / passo - 0.5;
    j = Math.min(w - 1.001, Math.max(0, j)); i = Math.min(h - 1.001, Math.max(0, i));
    const j0 = j | 0, i0 = i | 0, fj = j - j0, fi = i - i0, k = i0 * w + j0;
    return ((grade[k] * (1 - fj) + grade[k + 1] * fj) * (1 - fi) + (grade[k + w] * (1 - fj) + grade[k + w + 1] * fj) * fi) * esc;
  };
  const dsm = (x, z) => bil(REL, RW, RH, RP, x, z, 0.1);
  const cel = (x, z) => Math.min(CHh - 1, Math.max(0, Math.floor((z - A.z0) / 10))) * CW + Math.min(CW - 1, Math.max(0, Math.floor((x - A.x0) / 10)));
  const cob = (x, z) => COB[cel(x, z)];
  const sat = (x, z) => { const k = cel(x, z) * 4; return [SAT[k], SAT[k + 1], SAT[k + 2]]; };
  // fração de mata (grade de 20 m, média num raio de ~30 m) e de água (grade de 10 m, média 3×3)
  const ARV = new Float32Array(RW * RH), AG = new Float32Array(CW * CHh);
  for (let i = 0; i < RH; i++) for (let j = 0; j < RW; j++) {
    let n = 0, t = 0;
    for (let a = -3; a <= 3; a++) for (let b = -3; b <= 3; b++) {
      const ii = i * 2 + 1 + a, jj = j * 2 + 1 + b; if (ii < 0 || jj < 0 || ii >= CHh || jj >= CW) continue;
      n++; if (COB[ii * CW + jj] === 10) t++;
    }
    ARV[i * RW + j] = n ? t / n : 0;
  }
  for (let i = 1; i < CHh - 1; i++) for (let j = 1; j < CW - 1; j++) {
    let t = 0; for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) if (COB[(i + a) * CW + j + b] === 80) t++;
    AG[i * CW + j] = t / 9;
  }
  const arv = (x, z) => bil(ARV, RW, RH, RP, x, z);
  const agua = (x, z) => bil(AG, CW, CHh, 10, x, z);
  const chao = (x, z) => dsm(x, z) - 9 * arv(x, z); // chão = superfície menos a copa

  // ─── traçado ───
  const curva = new THREE.CatmullRomCurve3(D.percursos[DIST].map(([x, z]) => new THREE.Vector3(x, 0, z)), false, 'centripetal');
  const TOTAL = curva.getLength(), PS = 2, N = Math.floor(TOTAL / PS) + 1;
  const PX = new Float32Array(N), PZ = new Float32Array(N), FX = new Float32Array(N), FZ = new Float32Array(N), RA = new Float32Array(N);
  for (let i = 0; i < N; i++) {
    const u = Math.min(1, (i * PS) / TOTAL), p = curva.getPointAt(u), f = curva.getTangentAt(u).setY(0).normalize();
    PX[i] = p.x; PZ[i] = p.z; FX[i] = f.x; FZ[i] = f.z;
  }
  { // altura da estrada: o chão alisado ao longo do caminho (±50 m), sem afundar nas baixadas com água
    const bruto = new Float32Array(N); for (let i = 0; i < N; i++) bruto[i] = chao(PX[i], PZ[i]);
    const J = 25, pesos = []; for (let k = -J; k <= J; k++) pesos.push(Math.exp(-(k * k) / (2 * 10 * 10)));
    for (let i = 0; i < N; i++) { let s = 0, w = 0; for (let k = -J; k <= J; k++) { const q = Math.min(N - 1, Math.max(0, i + k)); s += bruto[q] * pesos[k + J]; w += pesos[k + J]; } RA[i] = s / w; }
  }
  const CEL = 25, hash = new Map(), chave = (a, b) => (a + 2000) * 8192 + (b + 2000);
  for (let i = 0; i < N; i++) { const k = chave(Math.floor(PX[i] / CEL), Math.floor(PZ[i] / CEL)); if (!hash.has(k)) hash.set(k, []); hash.get(k).push(i); }
  // ponto do caminho mais perto (d = distância ao eixo, lado = + à direita)
  const perto = (x, z) => {
    const a = Math.floor(x / CEL), b = Math.floor(z / CEL); let m = Infinity, bi = -1;
    for (let da = -1; da <= 1; da++) for (let db = -1; db <= 1; db++) {
      const l = hash.get(chave(a + da, b + db)); if (!l) continue;
      for (const i of l) { const dx = x - PX[i], dz = z - PZ[i], d = dx * dx + dz * dz; if (d < m) { m = d; bi = i; } }
    }
    if (bi < 0) return { d: 99, i: -1 };
    const dx = x - PX[bi], dz = z - PZ[bi], ao = dx * FX[bi] + dz * FZ[bi], lat = -dx * FZ[bi] + dz * FX[bi];
    return { d: Math.abs(ao) <= PS * 0.75 ? Math.abs(lat) : Math.sqrt(m), i: bi };
  };
  // fazenda (posição de cada peça e bicho do jogo) e o córrego que passa debaixo da ponte (canal de ~5 m)
  const LUG = lugaresDaFazenda({ D, DIST, TOTAL, PX, PZ, N, PS });
  const iPonte = LUG.els.find((e) => e.tipo === 'ponte') ? Math.round(LUG.els.find((e) => e.tipo === 'ponte').s / PS) : -1;
  const canal = (x, z) => {
    if (iPonte < 0) return 0;
    const dx = x - PX[iPonte], dz = z - PZ[iPonte], ao = dx * FX[iPonte] + dz * FZ[iPonte], lat = -dx * FZ[iPonte] + dz * FX[iPonte];
    if (Math.abs(ao) > 3 || lat < -32 || lat > 52) return 0;
    return 1.7 * (1 - sstep(Math.abs(ao), 1.2, 3)) * (1 - sstep(Math.abs(lat - 10), 34, 42));
  };
  // altura final do chão: a estrada (abaulada, com valeta dos lados) emenda no relevo em ~20 m
  const MEIA = 4.2;
  const altura = (x, z) => {
    const c = chao(x, z) - 2.4 * agua(x, z), { d, i } = perto(x, z);
    if (i < 0) return c - canal(x, z);
    const leito = RA[i] + 0.1 * (1 - Math.min(1, (d / MEIA) ** 2)) - 0.35 * Math.exp(-(((d - 5.6) / 0.8) ** 2));
    return leito + (c - leito) * sstep(d, MEIA + 0.6, 22) - canal(x, z);
  };
  // o chão debaixo da estrada fica 30 cm mais baixo (a faixa da estrada passa por cima sem o capim furar)
  const alturaMalha = (x, z) => { const { d } = perto(x, z); return altura(x, z) - 0.3 * (1 - sstep(d, 4.5, 5.4)); };
  const emS = (s) => {
    const t = Math.min(N - 1.001, Math.max(0, s / PS)), i = t | 0, f = t - i;
    const x = PX[i] + (PX[i + 1] - PX[i]) * f, z = PZ[i] + (PZ[i + 1] - PZ[i]) * f;
    const fx = FX[i] + (FX[i + 1] - FX[i]) * f, fz = FZ[i] + (FZ[i + 1] - FZ[i]) * f, l = Math.hypot(fx, fz) || 1;
    return { x, z, y: RA[i] + (RA[i + 1] - RA[i]) * f + 0.1, fx: fx / l, fz: fz / l };
  };

  // ─── renderizador, cena, céu e luz ───
  const renderer = new THREE.WebGLRenderer({ antialias: !Q.pos, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio, Q.dpr));
  renderer.setSize(innerWidth, innerHeight);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.0;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.info.autoReset = false;
  document.body.prepend(renderer.domElement);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(60, innerWidth / innerHeight, 0.3, 7000);
  const NEVOA = new THREE.Color(0xc9d6e2);
  scene.fog = new THREE.Fog(NEVOA, 220, 4200);

  // sol de janeiro às 7h20 em Indaiatuba: leste-sudeste, ~28° de altura
  const sol = new THREE.Vector3().setFromSphericalCoords(1, THREE.MathUtils.degToRad(90 - 28), THREE.MathUtils.degToRad(112));
  const ceu = new Sky(); ceu.scale.setScalar(6000);
  const U = ceu.material.uniforms;
  U.turbidity.value = 4; U.rayleigh.value = 1.5; U.mieCoefficient.value = 0.006; U.mieDirectionalG.value = 0.82; U.sunPosition.value.copy(sol);
  scene.add(ceu);
  { // luz ambiente: gradiente de céu sem o disco do sol (senão vira um segundo sol e apaga as sombras)
    const pm = new THREE.PMREMGenerator(renderer), cena = new THREE.Scene();
    const esf = new THREE.SphereGeometry(500, 32, 16), cores = [], cc = new THREE.Color();
    const zen = new THREE.Color(0x5d8fd0), hor = new THREE.Color(0xd8e2ea), lado = new THREE.Color(0xf2dcc0);
    for (let i = 0; i < esf.attributes.position.count; i++) {
      const v = new THREE.Vector3().fromBufferAttribute(esf.attributes.position, i).normalize();
      cc.copy(hor).lerp(zen, Math.pow(Math.max(v.y, 0), 0.6)).lerp(lado, Math.max(0, v.dot(sol)) ** 4 * 0.6);
      cores.push(cc.r, cc.g, cc.b);
    }
    esf.setAttribute('color', new THREE.Float32BufferAttribute(cores, 3));
    cena.add(new THREE.Mesh(esf, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide })));
    const chaoAmb = new THREE.Mesh(new THREE.CircleGeometry(300, 16).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0x3a3a1e }));
    chaoAmb.position.y = -2; cena.add(chaoAmb);
    scene.environment = pm.fromScene(cena, 0.04, 0.1, 1000).texture;
    scene.environmentIntensity = 1.1;
    pm.dispose();
  }
  const luzSol = new THREE.DirectionalLight(0xffe2c0, 3.2);
  luzSol.castShadow = true;
  luzSol.shadow.mapSize.set(Q.sombra, Q.sombra);
  Object.assign(luzSol.shadow.camera, { left: -42, right: 42, top: 42, bottom: -42, near: 1, far: 400 });
  luzSol.shadow.camera.updateProjectionMatrix();
  luzSol.shadow.bias = -0.0004; luzSol.shadow.normalBias = 0.05;
  scene.add(luzSol, luzSol.target);
  scene.add(new THREE.HemisphereLight(0xbfd4ef, 0x4a4a2a, 0.3));

  // ─── chão: foto do satélite (cor) × grão de capim ou de terra (detalhe de perto) ───
  const texSat = new THREE.Texture(imgSat); texSat.needsUpdate = true; texSat.colorSpace = THREE.NoColorSpace; texSat.anisotropy = 8;
  texSat.generateMipmaps = true; texSat.minFilter = THREE.LinearMipmapLinearFilter;
  const tCapim = TF.capim(), tTerra = TF.terra();
  for (const t of [tCapim.cor, tTerra.cor]) t.colorSpace = THREE.NoColorSpace;
  // pedaços de 100 m já montados: a malha de longe some ali (sem brigar com o chão detalhado)
  const PED = 100, OX = A.x0 + RP / 2, OZ = A.z0 + RP / 2, NPX = Math.floor((LX - RP) / PED), NPZ = Math.floor((LZ - RP) / PED);
  const mascara = new THREE.DataTexture(new Uint8Array(NPX * NPZ), NPX, NPZ, THREE.RedFormat);
  mascara.magFilter = mascara.minFilter = THREE.NearestFilter; mascara.unpackAlignment = 1; mascara.needsUpdate = true; // 63 colunas: sem alinhamento de 4
  const uChao = {
    uSat: { value: texSat }, uArea: { value: new THREE.Vector4(A.x0, A.z0, LX, LZ) }, uTerra: { value: tTerra.cor },
    uMasc: { value: mascara }, uMascInfo: { value: new THREE.Vector4(OX, OZ, NPX, NPZ) },
    uCentro: { value: new THREE.Vector2() }, uRaio: { value: Q.raio }
  };
  function matChao(longe) {
    const m = new THREE.MeshStandardMaterial({ map: tCapim.cor, normalMap: longe ? null : tCapim.normal, normalScale: new THREE.Vector2(0.7, 0.7), roughness: 0.96, metalness: 0 });
    m.onBeforeCompile = (sh) => {
      Object.assign(sh.uniforms, uChao);
      // longe: a copa da mata (o relevo mede a copa) só sobe depois da área detalhada; perto dela, a malha fica no
      // chão como os pedaços (senão sobra um degrau de até 9 m na emenda e o céu aparece por baixo)
      sh.vertexShader = 'varying vec2 vMundo;\n' + (longe ? 'attribute float aCopa; uniform vec2 uCentro; uniform float uRaio;\n' : '') + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
        ${longe ? 'transformed.y += aCopa * smoothstep(uRaio + 60.0, uRaio + 300.0, length(transformed.xz - uCentro));' : ''}
        vMundo = (modelMatrix * vec4(transformed, 1.0)).xz;`);
      sh.fragmentShader = `uniform sampler2D uSat, uTerra, uMasc; uniform vec4 uArea, uMascInfo; varying vec2 vMundo;\n` + sh.fragmentShader
        .replace('void main() {', `void main() {
          ${longe ? `{ ivec2 pc = ivec2(floor((vMundo - uMascInfo.xy) / ${PED.toFixed(1)}));
            if (pc.x >= 0 && pc.y >= 0 && pc.x < int(uMascInfo.z) && pc.y < int(uMascInfo.w) && texelFetch(uMasc, pc, 0).r > 0.5) discard; }` : ''}`)
        .replace('#include <map_fragment>', `
          vec2 suv = vec2((vMundo.x - uArea.x) / uArea.z, 1.0 - (vMundo.y - uArea.y) / uArea.w);
          vec3 s = texture2D(uSat, suv).rgb;                       // cor do satélite (sRGB)
          float verm = s.r - s.g;
          float solo = smoothstep(0.03, 0.12, verm);               // terra vermelha à mostra
          float l = dot(s, vec3(0.3, 0.59, 0.11));
          float dist = length(vMundo - cameraPosition.xz);
          s = mix(vec3(l), s, 1.12) * mix(1.42, 1.22, smoothstep(300.0, 1500.0, dist)) + vec3(0.035, 0.028, 0.0); // mais clara e quente perto
          vec3 grao = mix(texture2D(map, vMapUv).rgb / 0.486, texture2D(uTerra, vMapUv * 0.75).rgb / 0.541, solo);
          grao = pow(grao, vec3(1.35));
          float macro = texture2D(map, vMapUv * 0.083).g / 0.486;   // manchas de ~36 m: o pasto não é uniforme
          grao *= mix(1.0, macro, 0.35);
          grao = mix(grao, vec3(1.0), smoothstep(60.0, 420.0, dist));
          diffuseColor.rgb *= pow(max(s, 0.0), vec3(2.2)) * grao;`);
    };
    return m;
  }
  const matPerto = matChao(false), matLonge = matChao(true);

  // malha de longe: a área toda (6,4 × 4,7 km) com o relevo de superfície (a mata vira volume)
  {
    const k = Q.longe, w = Math.floor((RW - 1) / k) + 1, h = Math.floor((RH - 1) / k) + 1;
    const pos = new Float32Array(w * h * 3), uv = new Float32Array(w * h * 2), copa = new Float32Array(w * h), idx = [];
    for (let i = 0; i < h; i++) for (let j = 0; j < w; j++) {
      const ii = i * k, jj = j * k, v = i * w + j;
      pos[v * 3] = OX + jj * RP; pos[v * 3 + 2] = OZ + ii * RP; copa[v] = 9 * ARV[ii * RW + jj];
      pos[v * 3 + 1] = REL[ii * RW + jj] * 0.1 - copa[v] - 0.6 - 2.4 * AG[Math.min(CHh - 1, ii * 2 + 1) * CW + Math.min(CW - 1, jj * 2 + 1)];
      uv[v * 2] = pos[v * 3] / 3; uv[v * 2 + 1] = pos[v * 3 + 2] / 3;
    }
    for (let i = 0; i < h - 1; i++) for (let j = 0; j < w - 1; j++) { const a = i * w + j, b = a + 1, c = a + w, e = c + 1; idx.push(a, c, b, b, c, e); }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
    g.setIndex(idx);
    { const P = g.attributes.position; for (let v = 0; v < P.count; v++) P.array[v * 3 + 1] += copa[v]; g.computeVertexNormals(); for (let v = 0; v < P.count; v++) P.array[v * 3 + 1] -= copa[v]; }
    g.setAttribute('aCopa', new THREE.BufferAttribute(copa, 1));
    const m = new THREE.Mesh(g, matLonge); m.frustumCulled = false; scene.add(m);
  }

  // ─── água (açudes do WorldCover): plano no nível do açude, recortado pela máscara de água ───
  const mascAgua = new THREE.DataTexture(new Uint8Array(CW * CHh), CW, CHh, THREE.RedFormat);
  { const a = mascAgua.image.data; for (let i = 0; i < CHh; i++) for (let j = 0; j < CW; j++) a[(CHh - 1 - i) * CW + j] = Math.round(AG[i * CW + j] * 255); }
  mascAgua.magFilter = mascAgua.minFilter = THREE.LinearFilter; mascAgua.unpackAlignment = 1; mascAgua.needsUpdate = true;
  const texOnda = TX.agua(256); texOnda.repeat.set(1 / 9, 1 / 9);
  const acudes = [];
  {
    const visto = new Uint8Array(CW * CHh);
    for (let k0 = 0; k0 < COB.length; k0++) {
      if (COB[k0] !== 80 || visto[k0]) continue;
      const fila = [k0], cels = []; visto[k0] = 1;
      while (fila.length) { const k = fila.pop(); cels.push(k); for (const v of [k - 1, k + 1, k - CW, k + CW]) if (v >= 0 && v < COB.length && !visto[v] && COB[v] === 80) { visto[v] = 1; fila.push(v); } }
      if (cels.length < 6) continue;
      let i0 = 1e9, i1 = -1, j0 = 1e9, j1 = -1; const hs = [];
      for (const k of cels) { const i = Math.floor(k / CW), j = k % CW; i0 = Math.min(i0, i); i1 = Math.max(i1, i); j0 = Math.min(j0, j); j1 = Math.max(j1, j); hs.push(dsm(A.x0 + j * 10 + 5, A.z0 + i * 10 + 5)); }
      hs.sort((a, b) => a - b);
      const nivel = hs[Math.floor(hs.length / 2)] - 0.9;
      const x0 = A.x0 + j0 * 10 - 10, z0 = A.z0 + i0 * 10 - 10, w = (j1 - j0 + 3) * 10, h = (i1 - i0 + 3) * 10;
      const m = new THREE.MeshStandardMaterial({ color: 0x3d5f52, roughness: 0.25, metalness: 0.1, normalMap: texOnda, normalScale: new THREE.Vector2(0.08, 0.08), envMapIntensity: 1.1 });
      m.onBeforeCompile = (sh) => {
        sh.uniforms.uMA = { value: mascAgua }; sh.uniforms.uArea = uChao.uArea;
        sh.vertexShader = 'varying vec2 vMundo;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vMundo = (modelMatrix * vec4(transformed, 1.0)).xz;');
        sh.fragmentShader = 'uniform sampler2D uMA; uniform vec4 uArea; varying vec2 vMundo;\n' + sh.fragmentShader.replace('void main() {', `void main() {
          if (texture2D(uMA, vec2((vMundo.x - uArea.x) / uArea.z, 1.0 - (vMundo.y - uArea.y) / uArea.w)).r < 0.42) discard;`);
      };
      const g = new THREE.PlaneGeometry(w, h).rotateX(-Math.PI / 2);
      const uv = g.attributes.uv, P = g.attributes.position;
      for (let i = 0; i < P.count; i++) uv.setXY(i, P.getX(i) + x0 + w / 2, P.getZ(i) + z0 + h / 2);
      const malha = new THREE.Mesh(g, m); malha.position.set(x0 + w / 2, nivel, z0 + h / 2); malha.receiveShadow = true; scene.add(malha);
      acudes.push({ malha, w, h, nivel, cels: cels.length });
    }
  }

  // ─── estrada de terra (faixa de 10 m que segue o chão; as beiradas somem na grama) ───
  const tEst = TF.estrada(nomeNivel === 'baixo' ? 512 : 1024);
  const matEstrada = new THREE.MeshStandardMaterial({ map: tEst.cor, normalMap: tEst.normal, normalScale: new THREE.Vector2(0.9, 0.9), roughness: 0.97, metalness: 0, vertexColors: true, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 });
  {
    const PERF = [[-5, 0], [-4.3, 1], [-3, 1], [-1.5, 1], [0, 1], [1.5, 1], [3, 1], [4.3, 1], [5, 0]], K = PERF.length, TRECHO = 150;
    for (let s0 = 0; s0 < TOTAL; s0 += TRECHO) {
      const pos = [], uv = [], cor = [], idx = []; let n = 0;
      for (let s = s0; s <= Math.min(TOTAL, s0 + TRECHO) + 0.01; s += 1, n++) {
        const p = emS(s);
        for (const [off, a] of PERF) {
          const x = p.x - p.fz * off, z = p.z + p.fx * off;
          pos.push(x, altura(x, z) + 0.03, z); uv.push((off + 5) / 10, s / 10); cor.push(1, 1, 1, a);
        }
      }
      for (let i = 0; i < n - 1; i++) for (let j = 0; j < K - 1; j++) { const a = i * K + j, b = a + 1, c = a + K, e = c + 1; idx.push(a, b, c, b, e, c); } // virado para cima
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
      g.setAttribute('color', new THREE.Float32BufferAttribute(cor, 4)); g.setIndex(idx); g.computeVertexNormals();
      const m = new THREE.Mesh(g, matEstrada); m.receiveShadow = true; m.renderOrder = 1; scene.add(m);
    }
  }

  // ─── fazenda: peças paradas e bichos do jogo (rustica-nova/fazenda.js) ───
  const elAviso = document.getElementById('aviso'); let tAviso = 0;
  const aviso = (txt) => { elAviso.textContent = txt; elAviso.classList.add('vis'); clearTimeout(tAviso); tAviso = setTimeout(() => elAviso.classList.remove('vis'), 1800); };
  const FAZ = montarFazenda({ scene, emS, altura, perto, TOTAL, cob, lugares: LUG, nivel: nomeNivel, texTerra: tEst.cor, aviso });
  const livre = (x, z, folga = 0) => !FAZ.semArvore.some(([a, b, r]) => Math.hypot(x - a, z - b) < r + folga);

  // ─── cerca de arame dos dois lados onde tem pasto ou roça (postes de eucalipto a cada 3 m, 3 fios) ───
  {
    const tM = TX.casca(256);
    const matPoste = new THREE.MeshStandardMaterial({ color: 0xc9b9a0, map: tM.cor, roughness: 0.9 });
    const matFio = new THREE.LineBasicMaterial({ color: 0x6d6a66, transparent: true, opacity: 0.8 });
    const OFF = 7.4; let postes = [], fios = [];
    const fecha = () => {
      if (postes.length) { const m = new THREE.Mesh(mergeGeometries(postes), matPoste); m.castShadow = m.receiveShadow = true; scene.add(m); }
      if (fios.length) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(fios, 3)); scene.add(new THREE.LineSegments(g, matFio)); }
      postes = []; fios = [];
    };
    for (const lado of [-1, 1]) {
      let ant = null;
      for (let s = 20; s < TOTAL - 20; s += 3) {
        const p = emS(s), x = p.x - p.fz * OFF * lado, z = p.z + p.fx * OFF * lado;
        const c = cob(p.x - p.fz * (OFF + 6) * lado, p.z + p.fx * (OFF + 6) * lado), pp = perto(x, z);
        const ok = (c === 30 || c === 40) && pp.d > OFF - 0.6 && agua(x, z) < 0.2 && !LUG.aberto(s, lado) && livre(x, z);
        if (!ok) { ant = null; continue; }
        const y = altura(x, z);
        postes.push(new THREE.CylinderGeometry(0.06, 0.075, 1.5, 5, 1, true).translate(x, y + 0.65, z)); // 10 triângulos por poste
        if (ant) for (const h of [0.45, 0.85, 1.25]) fios.push(ant[0], ant[1] + h, ant[2], x, y + h, z);
        ant = [x, y, z];
        if (postes.length >= 60) { fecha(); ant = null; } // trechos de ~180 m: o que está fora da tela não é desenhado
      }
    }
    fecha();
  }

  // ─── casas da fazenda (prédios do OSM): parede caiada e telhado de telha ───
  {
    const parede = new THREE.MeshStandardMaterial({ color: 0xece6da, roughness: 0.9 }), telha = new THREE.MeshStandardMaterial({ color: 0xa9503a, roughness: 0.75 });
    for (const pol of D.osm?.predio || []) {
      if (pol.length < 4) continue;
      const base = Math.min(...pol.map(([x, z]) => altura(x, z))) - 0.3;
      const sh = new THREE.Shape(pol.map(([x, z]) => new THREE.Vector2(x, -z)));
      const g = new THREE.ExtrudeGeometry(sh, { depth: 3.6, bevelEnabled: false }).rotateX(-Math.PI / 2);
      const m = new THREE.Mesh(g, parede); m.position.y = base; m.castShadow = m.receiveShadow = true; scene.add(m);
      const t = new THREE.ExtrudeGeometry(sh, { depth: 0.35, bevelEnabled: true, bevelSize: 0.5, bevelThickness: 0.3, bevelSegments: 1 }).rotateX(-Math.PI / 2);
      const mt = new THREE.Mesh(t, telha); mt.position.y = base + 3.6; mt.castShadow = true; scene.add(mt);
    }
  }

  // ─── árvores: mata nativa (dois formatos) e eucalipto ───
  const tempo = { value: 0 };
  // entrada aos poucos: o que está na borda do que foi montado aparece pontilhado (sem surgir de uma vez);
  // fade = [começa a sumir, some de vez] em metros do corredor (null: sem esmaecer)
  const FADE_V = (fade) => fade ? `vFade = 1.0 - smoothstep(${fade[0].toFixed(1)}, ${fade[1].toFixed(1)}, length(instanceMatrix[3].xz - uCentro));` : 'vFade = 1.0;';
  const FADE_F = 'if (fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715)))) > vFade) discard;';
  function comFade(sh, fade) {
    sh.uniforms.uCentro = uChao.uCentro;
    sh.vertexShader = 'uniform vec2 uCentro; varying float vFade;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n' + FADE_V(fade));
    sh.fragmentShader = 'varying float vFade;\n' + sh.fragmentShader.replace('void main() {', 'void main() {\n' + FADE_F);
  }
  // brilho médio (linear) das folhas da textura: a copa vira tons de cinza da textura × a cor de cada árvore
  function lumMedia(tex) {
    const d = tex.image.data, lin = (v) => { v /= 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; };
    let soma = 0, n = 0;
    for (let i = 0; i < d.length; i += 4 * 7) if (d[i + 3] > 110) { soma += 0.2126 * lin(d[i]) + 0.7152 * lin(d[i + 1]) + 0.0722 * lin(d[i + 2]); n++; }
    return soma / Math.max(1, n);
  }
  function matFolhas(tex, vento = 0.05, fade = null) {
    const m = new THREE.MeshStandardMaterial({ map: tex, alphaTest: 0.42, side: THREE.DoubleSide, roughness: 0.8, metalness: 0 });
    const L = lumMedia(tex);
    m.onBeforeCompile = (sh) => {
      comFade(sh, fade);
      sh.fragmentShader = sh.fragmentShader.replace('#include <map_fragment>', `#include <map_fragment>
        diffuseColor.rgb = vec3(dot(diffuseColor.rgb, vec3(0.2126, 0.7152, 0.0722)) / ${L.toFixed(5)});`);
      sh.uniforms.uTempo = tempo;
      sh.vertexShader = 'uniform float uTempo;\n' + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
        vec3 ip = instanceMatrix[3].xyz;
        float bal = sin(uTempo * 1.3 + ip.x * 0.2 + position.y * 0.6) + 0.5 * sin(uTempo * 2.7 + ip.z * 0.3 + position.x);
        transformed.xz += bal * ${vento.toFixed(3)} * max(position.y - 2.0, 0.0) * 0.2;`);
      sh.fragmentShader = sh.fragmentShader.replace('#include <normal_fragment_begin>', `#include <normal_fragment_begin>
        normal = normalize( vNormal );`).replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        totalEmissiveRadiance += diffuseColor.rgb * vec3(0.10, 0.12, 0.03);`);
    };
    return m;
  }
  const tCasca = TX.casca();
  const FADE_LONGE = [Q.perto + 70, Q.perto + 120]; // depois disso a mata distante (bolas) assume
  const casca = (fade) => { const m = new THREE.MeshStandardMaterial({ map: tCasca.cor, normalMap: tCasca.normal, roughness: 0.95 }); if (fade) m.onBeforeCompile = (sh) => comFade(sh, fade); return m; };
  const cascaEuc = (fade) => { const m = new THREE.MeshStandardMaterial({ color: 0xa8987e, roughness: 0.8 }); if (fade) m.onBeforeCompile = (sh) => comFade(sh, fade); return m; }; // eucalipto: tronco liso e claro
  function modeloArvore(semente, { altura: H = 10, raioCopa = 4.2, cachos = 30, euc = false, simples = false } = {}) { // simples: tronco e galhos com menos lados (longe)
    const r = TX.sorteador(semente), tronco = [], copa = [];
    const alt = H * (0.9 + r() * 0.2), base = euc ? 0.2 : 0.22 + r() * 0.12;
    const t = new THREE.CylinderGeometry(base * (euc ? 0.35 : 0.55), base, alt * (euc ? 0.95 : 0.62), simples ? 5 : 7, simples ? 1 : 4, true).translate(0, alt * (euc ? 0.475 : 0.31), 0);
    const tp = t.attributes.position; for (let i = 0; i < tp.count; i++) { const y = tp.getY(i); tp.setX(i, tp.getX(i) + Math.sin(y * 0.5 + semente) * (euc ? 0.04 : 0.12) * y / alt); }
    tronco.push(t);
    const centro = new THREE.Vector3(0, alt * (euc ? 0.7 : 0.68), 0), pontas = [];
    const nGalhos = euc ? 4 : 5;
    for (let k = 0; k < nGalhos; k++) {
      const ang = (k / nGalhos) * Math.PI * 2 + r(), y0 = alt * (euc ? 0.55 + r() * 0.3 : 0.42 + r() * 0.2), comp = raioCopa * (0.6 + r() * 0.35);
      const dir = new THREE.Vector3(Math.cos(ang), euc ? 1.4 : 0.75 + r() * 0.5, Math.sin(ang)).normalize();
      const gb = new THREE.CylinderGeometry(base * 0.15, base * 0.32, comp, simples ? 3 : 5, 1, true).translate(0, comp / 2, 0);
      gb.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir)).translate(0, y0, 0);
      tronco.push(gb); pontas.push(dir.clone().multiplyScalar(comp).add(new THREE.Vector3(0, y0, 0)));
    }
    for (let k = 0; k < cachos; k++) {
      const pta = pontas[k % pontas.length], u = r() * Math.PI * 2, v = Math.acos(2 * r() - 1), rr = Math.cbrt(r());
      const p = new THREE.Vector3(Math.sin(v) * Math.cos(u), Math.cos(v) * (euc ? 2.4 : 0.65), Math.sin(v) * Math.sin(u)).multiplyScalar(raioCopa * rr);
      p.add(centro).lerp(pta, 0.35);
      const tam = (euc ? 2.2 : 1.8) + r() * 1.3;
      for (let q = 0; q < 2; q++) {
        const pl = new THREE.PlaneGeometry(tam, tam);
        pl.rotateY(r() * Math.PI).rotateX((r() - 0.5) * 1.2).rotateZ((r() - 0.5) * 0.6).translate(p.x, p.y, p.z);
        const nn = pl.attributes.normal, pp = pl.attributes.position;
        for (let i = 0; i < pp.count; i++) { const n = new THREE.Vector3(pp.getX(i), pp.getY(i), pp.getZ(i)).sub(centro).normalize(); n.y += 0.35; n.normalize(); nn.setXYZ(i, n.x, n.y, n.z); }
        copa.push(pl);
      }
    }
    return { tronco: mergeGeometries(tronco), copa: mergeGeometries(copa) };
  }
  const texCopa = [TX.folhas(512, 9, 0), TX.folhas(512, 15, -10), TF.folhasEucalipto(512)];
  const TIPOS = [
    { perto: modeloArvore(1, { altura: 12, raioCopa: 4.8, cachos: Q.folhas }), longe: modeloArvore(1, { altura: 12, raioCopa: 4.8, cachos: 8, simples: true }), casca, copa: (f) => matFolhas(texCopa[0], 0.05, f) },
    { perto: modeloArvore(2, { altura: 10, raioCopa: 4.2, cachos: Q.folhas }), longe: modeloArvore(2, { altura: 10, raioCopa: 4.2, cachos: 8, simples: true }), casca, copa: (f) => matFolhas(texCopa[1], 0.05, f) },
    { perto: modeloArvore(3, { altura: 22, raioCopa: 3.2, cachos: Math.round(Q.folhas * 1.4), euc: true }), longe: modeloArvore(3, { altura: 22, raioCopa: 3.2, cachos: 10, euc: true, simples: true }), casca: cascaEuc, copa: (f) => matFolhas(texCopa[2], 0.035, f) }
  ];
  // cor de cada árvore (sRGB, a média da copa): a mata não é de um verde só. Nativas: verdes escuros, oliva, claros,
  // azulados, umas secas e, de vez em quando, um ipê amarelo ou roxo florido; eucalipto: verde-acinzentado
  const PALETA_NATIVA = [[0x336612, 32], [0x264f14, 20], [0x4a5c1a, 14], [0x5a7a1f, 9], [0x2c5634, 9], [0x3f6a10, 8], [0x6e5422, 2.2], [0x8a7a2a, 1.6], [0xd9ad16, 1.6], [0x9a5a8e, 0.8]].map(([h, w]) => [new THREE.Color(h), w]);
  const PALETA_EUC = [[0x3f6a3c, 40], [0x4c6e4a, 30], [0x557352, 20], [0x36603a, 10]].map(([h, w]) => [new THREE.Color(h), w]);
  const somaPeso = (p) => p.reduce((a, [, w]) => a + w, 0), SN = somaPeso(PALETA_NATIVA), SE = somaPeso(PALETA_EUC);
  function corArvore(euc, sorte, alvo) {
    const pal = euc ? PALETA_EUC : PALETA_NATIVA; let x = sorte * (euc ? SE : SN), k = 0;
    while (k < pal.length - 1 && x > pal[k][1]) { x -= pal[k][1]; k++; }
    return alvo.copy(pal[k][0]);
  }
  // um "balde" de instâncias que junta o que todos os pedaços montados têm (redesenhado quando muda)
  class Balde {
    constructor(geo, mat, cap, sombra) {
      this.cap = cap; this.im = new THREE.InstancedMesh(geo, mat, cap); this.im.count = 0; this.im.frustumCulled = false;
      this.im.castShadow = sombra; this.im.receiveShadow = true;
      this.im.setColorAt(0, new THREE.Color(1, 1, 1)); scene.add(this.im);
    }
    encher(listas) { // listas: [{m: Float32Array(16n), c: Float32Array(3n)}]
      let n = 0, pedido = 0; for (const l of listas) pedido += l.m.length / 16; this.pedido = pedido;
      const M = this.im.instanceMatrix.array, C = this.im.instanceColor.array;
      for (const l of listas) {
        if (n >= this.cap) break;
        const k = Math.min(l.m.length / 16, this.cap - n); if (k <= 0) continue; // pedaço vazio não para o resto
        M.set(l.m.subarray(0, k * 16), n * 16); C.set(l.c.subarray(0, k * 3), n * 3); n += k;
      }
      this.im.count = n; this.im.instanceMatrix.needsUpdate = true; this.im.instanceColor.needsUpdate = true;
    }
  }
  const baldesArv = TIPOS.map((t) => ({
    pertoT: new Balde(t.perto.tronco, t.casca(null), 1500, true), pertoC: new Balde(t.perto.copa, t.copa(null), 1500, true),
    longeT: new Balde(t.longe.tronco, t.casca(FADE_LONGE), 6000, false), longeC: new Balde(t.longe.copa, t.copa(FADE_LONGE), 6000, false)
  }));

  // capim alto em tufos (beira da estrada) e cana (roça verde perto da estrada), balançando com o vento
  function matTufo(tex, fade) {
    const m = new THREE.MeshStandardMaterial({ map: tex, alphaTest: 0.5, side: THREE.DoubleSide, roughness: 0.9 });
    m.onBeforeCompile = (sh) => {
      comFade(sh, fade);
      sh.uniforms.uTempo = tempo;
      sh.vertexShader = 'uniform float uTempo;\n' + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
        vec3 ip = instanceMatrix[3].xyz; float h = max(position.y, 0.0);
        float w = sin(uTempo * 1.9 + ip.x * 0.35 + ip.z * 0.27) + 0.6 * sin(uTempo * 3.3 + ip.x * 0.9 - ip.z * 0.4);
        transformed.x += w * 0.12 * h * h; transformed.z += w * 0.07 * h * h;`);
      sh.fragmentShader = sh.fragmentShader.replace('#include <normal_fragment_begin>', `#include <normal_fragment_begin>
        normal = normalize( vNormal );`);
    };
    return m;
  }
  const cartoes = (larg, alt, n) => {
    const partes = []; for (let k = 0; k < n; k++) partes.push(new THREE.PlaneGeometry(larg, alt).translate(0, alt / 2, 0).rotateY((k / n) * Math.PI));
    const g = mergeGeometries(partes), nn = g.attributes.normal; for (let i = 0; i < nn.count; i++) nn.setXYZ(i, 0, 1, 0); return g;
  };
  const baldeGrama = new Balde(cartoes(1.0, 0.7, 3), matTufo(TX.tufo(), [Q.perto - 10, Q.perto + 30]), 26000, false);
  const baldeCana = new Balde(cartoes(1.7, 2.9, 3), matTufo(TF.cana(), [Q.perto + 10, Q.perto + 70]), Q.cana, false);

  // ─── pedaços de 100 m perto do corredor ───
  const pedacos = new Map(); // chave → {malha, arv: [[m,c] por tipo], grama, cana, cx, cz}
  const m4 = new THREE.Matrix4(), qq = new THREE.Quaternion(), vv = new THREE.Vector3(), ee = new THREE.Vector3(), cc = new THREE.Color(), EIXO = new THREE.Vector3(0, 1, 0);
  const lista = () => ({ m: [], c: [] });
  const poe = (l, x, y, z, esc, giro, r, g, b, escY = esc) => {
    m4.compose(vv.set(x, y, z), qq.setFromAxisAngle(EIXO, giro), ee.set(esc, escY, esc)); l.m.push(...m4.elements); l.c.push(r, g, b);
  };
  const fecha = (l) => ({ m: new Float32Array(l.m), c: new Float32Array(l.c) });
  // malha do chão de um pedaço; ps = tamanho da grade (fina perto do corredor, grossa longe)
  function geoPedaco(x0, z0, ps) {
    const n = Math.round(PED / ps) + 1;
    // alturas numa grade com uma volta a mais (para as normais) e a saia em volta (esconde frestas com a malha de longe)
    const G = new Float32Array((n + 2) * (n + 2));
    for (let a = -1; a <= n; a++) for (let b = -1; b <= n; b++) G[(a + 1) * (n + 2) + b + 1] = alturaMalha(x0 + b * ps, z0 + a * ps);
    const h = (a, b) => G[(a + 1) * (n + 2) + b + 1];
    const nV = n * n + 4 * n, pos = new Float32Array(nV * 3), nor = new Float32Array(nV * 3), uv = new Float32Array(nV * 2), idx = [];
    const put = (v, a, b, desce) => {
      const x = x0 + b * ps, z = z0 + a * ps;
      pos[v * 3] = x; pos[v * 3 + 1] = h(a, b) - desce; pos[v * 3 + 2] = z; uv[v * 2] = x / 3; uv[v * 2 + 1] = z / 3;
      const nx = h(a, b - 1) - h(a, b + 1), nz = h(a - 1, b) - h(a + 1, b), l = Math.hypot(nx, 2 * ps, nz);
      nor[v * 3] = nx / l; nor[v * 3 + 1] = (2 * ps) / l; nor[v * 3 + 2] = nz / l;
    };
    for (let a = 0; a < n; a++) for (let b = 0; b < n; b++) put(a * n + b, a, b, 0);
    for (let a = 0; a < n - 1; a++) for (let b = 0; b < n - 1; b++) { const v = a * n + b; idx.push(v, v + n, v + 1, v + 1, v + n, v + n + 1); }
    // saia: as 4 bordas descem 3 m
    let v = n * n;
    const bordas = [[(k) => [0, k]], [(k) => [n - 1, k]], [(k) => [k, 0]], [(k) => [k, n - 1]]];
    for (let e = 0; e < 4; e++) {
      const f = bordas[e][0], ini = v;
      for (let k = 0; k < n; k++) { const [a, b] = f(k); put(v++, a, b, 3); }
      for (let k = 0; k < n - 1; k++) { const [a, b] = f(k), [a2, b2] = f(k + 1), t0 = a * n + b, t1 = a2 * n + b2; idx.push(t0, ini + k, t1, t1, ini + k, ini + k + 1, t0, t1, ini + k, t1, ini + k + 1, ini + k); }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
    g.setIndex(idx); g.computeBoundingSphere();
    return g;
  }
  // as árvores de um pedaço (a mesma sequência de sorteio serve aos pedaços e à mata distante: a copa simples de
  // longe fica no lugar exato da árvore que a substitui); devolve [tipo, x, y, z, esc, giro, r, g, b]
  function arvoresDoPedaco(x0, z0, r) {
    const out = [];
    for (let a = 0; a < 10; a++) for (let b = 0; b < 10; b++) {
      const cx = x0 + b * 10, cz = z0 + a * 10, c = cob(cx + 5, cz + 5);
      let nArv = c === 10 ? 1.3 * Q.dens : c === 20 ? 0.35 * Q.dens : c === 30 ? 0.012 : 0;
      while (nArv > 0) {
        if (r() < Math.min(1, nArv)) {
          const x = cx + r() * 10, z = cz + r() * 10, pp = perto(x, z);
          const bloco = TX.sorteador(Math.floor(x / 60) * 31 + Math.floor(z / 60) * 977)(); // talhões de 60 m
          const tipo = c === 10 && bloco < 0.3 ? 2 : r() < 0.55 ? 0 : 1;
          // tronco longe da estrada e a copa sem passar por cima dela (eucalipto tem copa estreita)
          if (pp.d >= (tipo === 2 ? 9.5 : 11.5) && agua(x, z) < 0.15 && livre(x, z, tipo === 2 ? 1.5 : 3)) {
            const esc = c === 20 ? 0.45 + r() * 0.2 : tipo === 2 ? 0.85 + r() * 0.3 : 0.8 + r() * 0.45;
            corArvore(tipo === 2, r(), cc).multiplyScalar(0.95 + r() * 0.3); // cada árvore com seu tom e brilho
            out.push([tipo, x, altura(x, z) - 0.15, z, esc, r() * 7, cc.r, cc.g, cc.b]);
          }
        }
        nArv -= 1;
      }
    }
    return out;
  }
  function montarPedaco(pi, pj, ps) {
    const x0 = OX + pi * PED, z0 = OZ + pj * PED, r = TX.sorteador(pi * 7919 + pj * 104729 + 1);
    const malha = new THREE.Mesh(geoPedaco(x0, z0, ps), matPerto); malha.receiveShadow = true; scene.add(malha);

    // árvores: em cada célula de 10 m do WorldCover
    const arvs = TIPOS.map(lista);
    for (const [tipo, x, y, z, esc, giro, cr, cg, cb] of arvoresDoPedaco(x0, z0, r)) poe(arvs[tipo], x, y, z, esc, giro, cr, cg, cb);
    // capim na beira da estrada (4,6 a 16 m do eixo) e cana em fileiras na roça verde (9 a 26 m)
    const grama = lista(), cana = lista();
    for (let i = 0; i < N; i++) {
      if (PX[i] < x0 || PX[i] >= x0 + PED || PZ[i] < z0 || PZ[i] >= z0 + PED) continue;
      for (let k = 0; k < Q.grama; k++) {
        const lado = r() < 0.5 ? -1 : 1, off = 4.7 + Math.pow(r(), 1.5) * 11.5, ao = (r() - 0.5) * PS;
        const x = PX[i] + FX[i] * ao - FZ[i] * off * lado, z = PZ[i] + FZ[i] * ao + FX[i] * off * lado, pp = perto(x, z);
        if (pp.d < 4.6 || agua(x, z) > 0.2) continue;
        const [sr, sg, sb] = sat(x, z), seco = sr > sg ? 1 : 0;
        cc.setRGB(sr / 255, sg / 255, sb / 255).multiplyScalar(2.6); if (seco) cc.lerp(new THREE.Color(0.85, 0.72, 0.45), 0.5);
        const e = 0.6 + r() * 0.8;
        poe(grama, x, altura(x, z) - 0.03, z, e, r() * 7, cc.r, cc.g, cc.b, e * (0.8 + r() * 0.6));
      }
      if (i % 1 === 0) for (const lado of [-1, 1]) {
        const xc = PX[i] - FZ[i] * 14 * lado, zc = PZ[i] + FX[i] * 14 * lado, [sr, sg] = sat(xc, zc);
        if (cob(xc, zc) !== 40 || sr > sg * 0.95) continue;
        for (let off = 9.5; off < 26; off += 1.5) {
          const x = PX[i] - FZ[i] * off * lado + (r() - 0.5) * 0.3, z = PZ[i] + FX[i] * off * lado + (r() - 0.5) * 0.3;
          if (perto(x, z).d < 9 || cob(x, z) !== 40 || !livre(x, z)) continue;
          const talhao = TX.sorteador(Math.floor(x / 70) * 131 + Math.floor(z / 70) * 7177)(); // talhão mais novo (verde) ou mais maduro (amarelado)
          cc.setHSL(0.2 + talhao * 0.08 + r() * 0.02, 0.4 + talhao * 0.1, 0.42 + (1 - talhao) * 0.08 + r() * 0.07);
          poe(cana, x, altura(x, z) - 0.1, z, 0.9 + r() * 0.25, r() * 7, cc.r, cc.g, cc.b, 0.85 + r() * 0.35);
        }
      }
    }
    return { malha, ps, x0, z0, arv: arvs.map(fecha), grama: fecha(grama), cana: fecha(cana), cx: x0 + PED / 2, cz: z0 + PED / 2 };
  }

  // ─── mata distante: copas simples (~46 triângulos) do fim das árvores de verdade até a copa
  // do relevo subir; sem isso, entre ~260 m e ~450 m a mata era chão liso e as árvores brotavam do nada ───
  const BOLA_IN = FADE_LONGE, BOLA_OUT = [Q.raio + 180, Q.raio + 300];
  const geoBola = (() => {
    // copa = dois caroços (um maior e um menor ao lado) + tronco fino de 3 lados; ~46 triângulos
    const rb = TX.sorteador(77), partes = [];
    for (const [esc, ox, oy, oz] of [[1, 0, 0, 0], [0.66, 0.5, 0.28, 0.22]]) {
      const g = new THREE.IcosahedronGeometry(esc, 0), P = g.attributes.position, mexe = new Map(), n = new THREE.Vector3();
      for (let v = 0; v < P.count; v++) {
        const k = `${P.getX(v).toFixed(3)},${P.getY(v).toFixed(3)},${P.getZ(v).toFixed(3)}`;
        if (!mexe.has(k)) mexe.set(k, 0.85 + rb() * 0.25);
        const f = mexe.get(k); P.setXYZ(v, P.getX(v) * f, P.getY(v) * f, P.getZ(v) * f);
      }
      g.computeVertexNormals();
      // normal de esfera puxada para cima (como as folhas das copas): luz redonda, sem facetas escuras
      const N_ = g.attributes.normal;
      for (let v = 0; v < P.count; v++) { n.set(P.getX(v), P.getY(v), P.getZ(v)).normalize(); n.y += 0.35; n.normalize(); N_.setXYZ(v, n.x, n.y, n.z); }
      g.translate(ox, oy, oz); g.setAttribute('color', new THREE.Float32BufferAttribute(new Array(P.count * 3).fill(1), 3));
      partes.push(g);
    }
    const t = new THREE.CylinderGeometry(0.035, 0.05, 2, 3, 1, true).translate(0, -1.6, 0).toNonIndexed();
    t.setAttribute('color', new THREE.Float32BufferAttribute(Array.from({ length: t.attributes.position.count }, () => [0.32, 0.22, 0.16]).flat(), 3));
    partes.push(t);
    return mergeGeometries(partes);
  })();
  const matBola = new THREE.MeshStandardMaterial({ roughness: 1, metalness: 0, vertexColors: true }); // tronco escuro pela cor do vértice
  matBola.onBeforeCompile = (sh) => {
    sh.uniforms.uCentro = uChao.uCentro;
    sh.vertexShader = 'uniform vec2 uCentro; varying float vFade;\n' + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
      { float d = length(instanceMatrix[3].xz - uCentro);
        vFade = smoothstep(${BOLA_IN[0].toFixed(1)}, ${BOLA_IN[1].toFixed(1)}, d) * (1.0 - smoothstep(${BOLA_OUT[0].toFixed(1)}, ${BOLA_OUT[1].toFixed(1)}, d)); }`);
    sh.fragmentShader = 'varying float vFade;\n' + sh.fragmentShader.replace('void main() {', 'void main() {\n' + FADE_F);
  };
  const baldeBola = new Balde(geoBola, matBola, 16000, false);
  const bolas = new Map();
  // cada tile guarda todas as copas (faixa da troca com as árvores, encaixe exato) e um terço delas, maiores (mais longe)
  function montarBolas(pi, pj) {
    const x0 = OX + pi * PED, z0 = OZ + pj * PED, todas = lista(), poucas = lista();
    for (const [tipo, x, y, z, esc, giro, cr, cg, cb] of arvoresDoPedaco(x0, z0, TX.sorteador(pi * 7919 + pj * 104729 + 1))) {
      const fica = TX.sorteador(Math.round(x * 7.3) * 92821 + Math.round(z * 3.1))() < 0.36, k = 1.4;
      const [cy, rh, rv] = tipo === 2 ? [15.5, 3.3, 6] : [7.6, 4.6, 3.4]; // altura do centro da copa, raio de lado e de cima
      poe(todas, x, y + cy * esc, z, rh * esc, giro, cr, cg, cb, rv * esc);
      if (fica) poe(poucas, x, y + cy * esc, z, rh * esc * k, giro, cr, cg, cb, rv * esc * k);
    }
    return { todas: fecha(todas), poucas: fecha(poucas) };
  }
  function atualizarBolas(px, pz, t0, tudo) {
    const R0 = BOLA_IN[0] - 70, R1 = BOLA_OUT[1] + 70;
    const i0 = Math.max(0, Math.floor((px - R1 - OX) / PED)), i1 = Math.min(NPX - 1, Math.floor((px + R1 - OX) / PED));
    const j0 = Math.max(0, Math.floor((pz - R1 - OZ) / PED)), j1 = Math.min(NPZ - 1, Math.floor((pz + R1 - OZ) / PED));
    let novo = false;
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
      if (!tudo && performance.now() - t0 > 11) return novo;
      const d = Math.hypot(OX + (i + 0.5) * PED - px, OZ + (j + 0.5) * PED - pz);
      if (d > R0 && d < R1 && !bolas.has(j * NPX + i)) { bolas.set(j * NPX + i, montarBolas(i, j)); novo = true; }
    }
    for (const [k] of bolas) {
      const i = k % NPX, j = (k - i) / NPX;
      if (Math.hypot(OX + (i + 0.5) * PED - px, OZ + (j + 0.5) * PED - pz) > R1 + 200) bolas.delete(k);
    }
    return novo;
  }
  function encherBolas(px, pz) {
    const R0 = BOLA_IN[0] - 70, R1 = BOLA_OUT[1] + 70;
    const lst = [];
    for (const [k, v] of bolas) {
      const i = k % NPX, j = (k - i) / NPX, d = Math.hypot(OX + (i + 0.5) * PED - px, OZ + (j + 0.5) * PED - pz);
      if (d > R0 && d < R1) lst.push([d, d < BOLA_IN[1] + 110 ? v.todas : v.poucas]);
    }
    baldeBola.encher(lst.sort((a, b) => a[0] - b[0]).map((e) => e[1]));
  }

  let mudou = false;
  function encherBaldes(px, pz) {
    const dist = (p) => Math.hypot(p.cx - px, p.cz - pz);
    const lst = [...pedacos.values()].sort((a, b) => dist(a) - dist(b));
    TIPOS.forEach((_, t) => {
      const perto_ = lst.filter((p) => dist(p) < Q.perto).map((p) => p.arv[t]), longe_ = lst.filter((p) => dist(p) >= Q.perto && dist(p) < FADE_LONGE[1] + 75).map((p) => p.arv[t]);
      baldesArv[t].pertoT.encher(perto_); baldesArv[t].pertoC.encher(perto_); baldesArv[t].longeT.encher(longe_); baldesArv[t].longeC.encher(longe_);
    });
    baldeGrama.encher(lst.filter((p) => dist(p) < Q.perto + 40).map((p) => p.grama));
    baldeCana.encher(lst.filter((p) => dist(p) < Q.perto + 80).map((p) => p.cana));
  }
  let ultimoEncher = { x: 1e9, z: 1e9 };
  function atualizarPedacos(px, pz, tudo = false) {
    const R = Q.raio, i0 = Math.max(0, Math.floor((px - R - OX) / PED)), i1 = Math.min(NPX - 1, Math.floor((px + R - OX) / PED));
    const j0 = Math.max(0, Math.floor((pz - R - OZ) / PED)), j1 = Math.min(NPZ - 1, Math.floor((pz + R - OZ) / PED));
    const falta = [];
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
      const d = Math.hypot(OX + (i + 0.5) * PED - px, OZ + (j + 0.5) * PED - pz);
      if (d < R && !pedacos.has(j * NPX + i)) falta.push([d, i, j]);
    }
    falta.sort((a, b) => a[0] - b[0]);
    const t0 = performance.now(), passoDe = (d) => (d < Q.perto + 60 ? Q.passo : Q.passoLonge);
    for (const [d, i, j] of falta) {
      pedacos.set(j * NPX + i, montarPedaco(i, j, passoDe(d))); mascara.image.data[j * NPX + i] = 255; mudou = true;
      if (!tudo && performance.now() - t0 > 7) break;
    }
    // troca a grade dos pedaços que chegaram perto (fina) ou ficaram longe (grossa)
    for (const p of pedacos.values()) {
      if (!tudo && performance.now() - t0 > 9) break;
      const ps = passoDe(Math.hypot(p.cx - px, p.cz - pz));
      if (ps !== p.ps) { p.malha.geometry.dispose(); p.malha.geometry = geoPedaco(p.x0, p.z0, ps); p.ps = ps; }
    }
    for (const [k, p] of pedacos) if (Math.hypot(p.cx - px, p.cz - pz) > R + 90) {
      scene.remove(p.malha); p.malha.geometry.dispose(); pedacos.delete(k); mascara.image.data[k] = 0; mudou = true;
    }
    if (atualizarBolas(px, pz, t0, tudo)) mudou = true;
    if (mudou || Math.hypot(px - ultimoEncher.x, pz - ultimoEncher.z) > 35) {
      mascara.needsUpdate = mudou || mascara.needsUpdate; encherBaldes(px, pz); encherBolas(px, pz); ultimoEncher = { x: px, z: pz }; mudou = false;
    }
  }

  // ─── corredor do jogo ───
  const corredor = { holder: new THREE.Group(), mixer: null };
  scene.add(corredor.holder);
  const loader = new GLTFLoader(); loader.setDRACOLoader(new DRACOLoader().setDecoderPath('/draco/'));
  const carregouCorredor = loader.loadAsync('/modelos/atleta-corrida.glb').then((gltf) => {
    const m = gltf.scene; m.updateMatrixWorld(true);
    const box = new THREE.Box3().setFromObject(m, true), h = box.max.y - box.min.y || 1;
    m.position.set(-(box.min.x + box.max.x) / 2, -box.min.y, -(box.min.z + box.max.z) / 2);
    m.traverse((o) => {
      if (!o.isMesh) return; o.castShadow = true; o.receiveShadow = true; o.frustumCulled = false;
      for (const mt of [].concat(o.material)) if (mt?.isMeshStandardMaterial) { mt.metalness = 0; mt.metalnessMap = null; mt.roughness = Math.max(mt.roughness, 0.7); mt.envMapIntensity = 0.8; mt.needsUpdate = true; }
    });
    const g = new THREE.Group(); g.add(m); g.scale.setScalar(2.15 / h); g.rotation.y = Math.PI; corredor.holder.add(g);
    corredor.mixer = new THREE.AnimationMixer(m); corredor.mixer.clipAction(gltf.animations[0]).play();
  }).catch(() => {});

  // poeira: grãozinhos no ar, contra o sol da manhã, em volta do corredor
  const poeira = (() => {
    const n = nomeNivel === 'baixo' ? 60 : 160, g = new THREE.BufferGeometry(), p = new Float32Array(n * 3), r = TX.sorteador(77);
    for (let i = 0; i < n; i++) { p[i * 3] = (r() - 0.5) * 30; p[i * 3 + 1] = r() * 4; p[i * 3 + 2] = (r() - 0.5) * 30; }
    g.setAttribute('position', new THREE.BufferAttribute(p, 3));
    const pts = new THREE.Points(g, new THREE.PointsMaterial({ color: 0xffe9c8, size: 0.05, transparent: true, opacity: 0.55, depthWrite: false }));
    pts.frustumCulled = false; scene.add(pts); return pts;
  })();

  // ─── pós-processamento: ajuste de cor e vinheta ───
  const AJUSTE = {
    uniforms: { tDiffuse: { value: null } },
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
    fragmentShader: `uniform sampler2D tDiffuse; varying vec2 vUv;
      void main(){
        vec3 c = texture2D(tDiffuse, vUv).rgb;
        c = (c - 0.5) * 1.06 + 0.5;
        float l = dot(c, vec3(0.299, 0.587, 0.114));
        c = mix(vec3(l), c, 1.08);
        c *= vec3(1.03, 1.0, 0.95);
        float v = smoothstep(0.9, 0.3, length((vUv - 0.5) * vec2(1.0, 1.25)));
        c *= mix(0.82, 1.0, v);
        gl_FragColor = vec4(c, 1.0);
      }`
  };
  let composer = null;
  if (Q.pos) {
    const rt = new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, samples: Q.msaa });
    composer = new EffectComposer(renderer, rt);
    composer.addPass(new RenderPass(scene, camera)); composer.addPass(new OutputPass()); composer.addPass(new ShaderPass(AJUSTE));
  }
  function tamanho() {
    camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix();
    renderer.setSize(innerWidth, innerHeight);
    if (composer) { composer.setPixelRatio(renderer.getPixelRatio()); composer.setSize(innerWidth, innerHeight); }
  }
  addEventListener('resize', tamanho); tamanho();

  // ─── corrida: o percurso inteiro, em volta; câmeras: jogo, cinema (de lado, baixa) e drone (alto, mostra o relevo) ───
  const MODOS = ['jogo', 'cinema', 'drone'], NOMES = { jogo: 'jogo', cinema: 'cinema', drone: 'drone' };
  let modoCam = 'jogo';
  const VEL = Number(qs.get('v')) || 6; // m/s
  let congelado = false, sCorr = Number(qs.get('s')) || 30, camAng = null, dCorr = 0, puloCorr = 0, alvoCorr = { d: 0, pulo: 0 };
  const relogio = new THREE.Clock();
  const fps = { n: 0, t: 0, valor: 0, hist: [] };
  const elFps = document.getElementById('fps'), elKm = document.getElementById('km');

  function posicionar(dt) {
    const p = emS(sCorr);
    dCorr += Math.max(-2.2 * dt, Math.min(2.2 * dt, alvoCorr.d - dCorr)); puloCorr = alvoCorr.pulo;
    corredor.holder.position.set(p.x - p.fz * dCorr, p.y + puloCorr, p.z + p.fx * dCorr);
    corredor.holder.rotation.y = Math.atan2(p.fx, p.fz) + Math.PI;
    const ang = Math.atan2(p.fx, p.fz);
    if (camAng === null) camAng = ang;
    camAng += Math.atan2(Math.sin(ang - camAng), Math.cos(ang - camAng)) * Math.min(1, dt * 4);
    const fx = Math.sin(camAng), fz = Math.cos(camAng), dx = -fz, dz = fx, c = corredor.holder.position;
    const fov = modoCam === 'jogo' ? 60 : modoCam === 'cinema' ? 70 : 55;
    if (camera.fov !== fov) { camera.fov = fov; camera.updateProjectionMatrix(); }
    if (modoCam === 'jogo') {
      const cx = c.x - fx * 7.6, cz = c.z - fz * 7.6;
      camera.position.set(cx, Math.max(c.y + 4.3, altura(cx, cz) + 1.5), cz);
      const ax = c.x + fx * 9, az = c.z + fz * 9;
      camera.lookAt(ax, emS(sCorr + 9).y + 1.4, az);
    } else if (modoCam === 'cinema') {
      const cx = c.x - fx * 7 - dx * 4.5, cz = c.z - fz * 7 - dz * 4.5;
      camera.position.set(cx, Math.max(c.y + 2.0, altura(cx, cz) + 1.2), cz);
      camera.lookAt(c.x + fx * 30, emS(sCorr + 30).y + 3, c.z + fz * 30);
    } else {
      const cx = c.x - fx * 45 - dx * 18, cz = c.z - fz * 45 - dz * 18;
      camera.position.set(cx, Math.max(c.y, altura(cx, cz)) + 42, cz); // acima das copas (eucalipto tem ~22 m)
      camera.lookAt(c.x + fx * 70, c.y - 6, c.z + fz * 70);
    }
    const alvo = new THREE.Vector3(c.x + fx * 16, c.y, c.z + fz * 16), passo = 84 / Q.sombra;
    alvo.x = Math.round(alvo.x / passo) * passo; alvo.z = Math.round(alvo.z / passo) * passo;
    luzSol.target.position.copy(alvo); luzSol.position.copy(alvo).addScaledVector(sol, 200);
    poeira.position.set(c.x, c.y, c.z);
    elKm.textContent = 'km ' + (sCorr / 1000).toFixed(1).replace('.', ',');
    return c;
  }

  function simular(dt) {
    tempo.value += dt;
    sCorr += dt * VEL; if (sCorr > TOTAL - 5) sCorr = 30;
    corredor.mixer?.update(dt * 1.15);
    alvoCorr = FAZ.passo(dt, { s: sCorr, d: dCorr, v: VEL }, tempo.value);
    return posicionar(dt);
  }
  function quadro() {
    const dt = congelado ? 0 : Math.min(relogio.getDelta(), 0.05);
    texOnda.offset.set(tempo.value * 0.004, tempo.value * 0.0025);
    const c = simular(dt);
    FAZ.ajustarTela(renderer.domElement.height, camera.fov);
    atualizarPedacos(c.x, c.z); uChao.uCentro.value.set(c.x, c.z);
    renderer.info.reset();
    if (composer) composer.render(dt); else renderer.render(scene, camera);
    fps.n++; fps.t += dt;
    if (fps.t > 0.5) { fps.valor = fps.n / fps.t; fps.hist.push(fps.valor); elFps.textContent = `${Math.round(fps.valor)} fps · ${nomeNivel}`; fps.n = 0; fps.t = 0; }
    requestAnimationFrame(quadro);
  }

  // botões
  document.querySelectorAll('[data-q]').forEach((b) => {
    b.classList.toggle('ativo', b.dataset.q === nomeNivel);
    b.onclick = () => { const u = new URLSearchParams(location.search); u.set('q', b.dataset.q); u.set('s', Math.round(sCorr)); location.search = u; };
  });
  const btnCam = document.getElementById('btnCamera');
  btnCam.onclick = () => { modoCam = MODOS[(MODOS.indexOf(modoCam) + 1) % MODOS.length]; btnCam.textContent = 'Câmera: ' + NOMES[modoCam]; };
  const pular = (s) => { sCorr = s; camAng = null; dCorr = 0; FAZ.poeira.limpar(); elAviso.classList.remove('vis'); const c = posicionar(1); atualizarPedacos(c.x, c.z, true); uChao.uCentro.value.set(c.x, c.z); };
  document.getElementById('btnPular').onclick = () => pular(sCorr + 500 > TOTAL - 5 ? 30 : sCorr + 500);

  // monta o chão em volta da largada antes de mostrar
  { const c = posicionar(1); atualizarPedacos(c.x, c.z, true); uChao.uCentro.value.set(c.x, c.z); }
  await Promise.race([carregouCorredor, new Promise((r) => setTimeout(r, 6000))]);
  const el = document.getElementById('carregando'); el.style.opacity = 0; setTimeout(() => el.remove(), 500);
  relogio.getDelta(); requestAnimationFrame(quadro);
  if (automatico) setTimeout(() => {
    const m = fps.hist.slice(2).reduce((a, b) => a + b, 0) / Math.max(1, fps.hist.length - 2);
    const u = new URLSearchParams(location.search); u.set('s', Math.round(sCorr));
    if (m > 55) { u.set('q', 'alto'); location.replace('?' + u); } else if (m < 28) { u.set('q', 'baixo'); location.replace('?' + u); }
  }, 4500);

  // para os testes automáticos
  window.__teste = {
    nivel: nomeNivel, fps, renderer, camera, scene, TOTAL, emS, altura, pedacos, mascara, acudes,
    fazenda: LUG.els.map((e) => [e.tipo, Math.round(e.s), e.lado]), sPlaca: LUG.sPlaca, FAZ,
    info: () => ({ desenhos: renderer.info.render.calls, triangulos: renderer.info.render.triangles, pedacos: pedacos.size, arvPerto: baldesArv.map((b) => b.pertoT.im.count), arvLonge: baldesArv.map((b) => b.longeT.im.count), grama: baldeGrama.im.count, cana: baldeCana.im.count, bolas: baldeBola.im.count,
      cortados: [...baldesArv.flatMap((b) => [b.pertoT, b.longeT]), baldeGrama, baldeCana, baldeBola].map((b) => Math.max(0, (b.pedido || 0) - b.cap)) }),
    ir: (s, cam = 'jogo') => { modoCam = cam; btnCam.textContent = 'Câmera: ' + NOMES[cam]; pular(s); },
    pausar: () => { relogio.stop(); },
    congelar: (v = true) => { congelado = v; },
    // testes: anda a simulação `seg` segundos de uma vez (passos de 1/30 s), sem esperar o desenho
    avancar: (seg) => { let c; for (let k = 0; k < Math.round(seg * 30); k++) c = simular(1 / 30); atualizarPedacos(c.x, c.z, true); uChao.uCentro.value.set(c.x, c.z); },
    bolasDbg: () => ({ n: bolas.size, tam: [...bolas.values()].reduce((a, v) => a + v.todas.m.length / 16, 0), raio: Q.raio }),
    passoReal: (dt) => { const c = simular(dt); atualizarPedacos(c.x, c.z); uChao.uCentro.value.set(c.x, c.z); },
  };
}

iniciar().catch((e) => { document.getElementById('carregando').textContent = 'Não deu para montar o cenário: ' + e.message; console.error(e); });
