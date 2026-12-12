// Teste gráfico: 100 m de rua de parque com céu, luz do sol, sombras das copas, asfalto gasto, grama que balança e
// o corredor do jogo. Separado do jogo (não usa nada da conta nem do Supabase). Três níveis: alto, médio e baixo.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/addons/loaders/DRACOLoader.js';
import { Sky } from 'three/addons/objects/Sky.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import * as TX from './texturas.js';
import MIRIM from './mirim.json'; // caminho real do 5K e o entorno do mapa (origem = mirante; x leste, z sul)

// ─── qualidade ───
const NIVEIS = {
  alto: { dpr: 2, sombra: 2048, grama: 14000, arvores: 70, mata: 650, folhasMata: 14, pos: true, brilho: false, msaa: 4 },
  medio: { dpr: 1.5, sombra: 1024, grama: 6000, arvores: 55, mata: 380, folhasMata: 10, pos: true, brilho: false, msaa: 2 },
  baixo: { dpr: 1, sombra: 1024, grama: 1800, arvores: 40, mata: 200, folhasMata: 7, pos: false, brilho: false, msaa: 0 }
};
const qs = new URLSearchParams(location.search);
const nomeNivel = NIVEIS[qs.get('q')] ? qs.get('q') : 'medio';
const Q = NIVEIS[nomeNivel];
const automatico = !qs.get('q');

// ─── traçado: o caminho real do 5K do Parque do Mirim em volta do mirante. O corredor faz os 100 m que chegam e
// passam pela torre (a represa fica à esquerda e a barragem logo à frente); o resto do caminho só aparece ao fundo
const LARG = 8, MEIA = LARG / 2, GUIA = 0.12, BEIRA = 1.2; // caminho de 8 m (como no jogo), meio-fio verde
const curva = new THREE.CatmullRomCurve3(MIRIM.caminho.map(([x, z]) => new THREE.Vector3(x, 0, z)), false, 'centripetal');
const TOTAL = curva.getLength();
function emS(s) {
  const u = THREE.MathUtils.clamp(s / TOTAL, 0, 1), p = curva.getPointAt(u), f = curva.getTangentAt(u).setY(0).normalize();
  return { p, f, d: new THREE.Vector3(-f.z, 0, f.x) }; // d = direita
}
const S0 = 0, S1 = TOTAL;
const amostras = []; for (let s = S0; s <= S1; s += 2) amostras.push(emS(s).p);
function distRua(x, z) {
  let m = Infinity;
  for (const a of amostras) { const dx = a.x - x, dz = a.z - z, d = dx * dx + dz * dz; if (d < m) m = d; }
  return Math.sqrt(m);
}
// ponto do caminho mais perto do mirante e os 100 m da volta: 75 m chegando e 25 m depois
let sMir = 0; { let m = Infinity; for (let s = 0; s < TOTAL; s += 1) { const { p } = emS(s), d = p.x * p.x + p.z * p.z; if (d < m) { m = d; sMir = s; } } }
const VOLTA0 = sMir - 75, VOLTA1 = sMir + 25;
// represa e lagos do mapa
const noPoligono = (x, z, pts) => { let d = false; for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) { const [xi, zi] = pts[i], [xj, zj] = pts[j]; if ((zi > z) !== (zj > z) && x < ((xj - xi) * (z - zi)) / (zj - zi) + xi) d = !d; } return d; };
const naAgua = (x, z) => MIRIM.agua.some((a) => noPoligono(x, z, a));

// relevo: plano perto da rua, morros suaves longe
function ruido(x, z) {
  return Math.sin(x * 0.021 + 1.3) * Math.cos(z * 0.017) + 0.6 * Math.sin(x * 0.047 + z * 0.031) + 0.3 * Math.cos(x * 0.09 - z * 0.071);
}
// o parque é plano (como no jogo); morros só bem longe, depois da represa
const alturaChao = (x, z, d = distRua(x, z)) => {
  const k = THREE.MathUtils.smoothstep(d, 140, 420);
  return k * (10 + 8 * ruido(x, z));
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
const camera = new THREE.PerspectiveCamera(60, innerWidth / innerHeight, 0.2, 1500);
const NEVOA = new THREE.Color(0xbfd0de);
scene.fog = new THREE.Fog(NEVOA, 60, 520);

// sol da manhã (hora da prova), a leste-sudeste: atrás de quem corre para oeste, ilumina a torre de frente
const sol = new THREE.Vector3().setFromSphericalCoords(1, THREE.MathUtils.degToRad(90 - 32), THREE.MathUtils.degToRad(115));
const ceu = new Sky(); ceu.scale.setScalar(4000);
Object.assign(ceu.material.uniforms, {});
ceu.material.uniforms.turbidity.value = 3.2;
ceu.material.uniforms.rayleigh.value = 1.4;
ceu.material.uniforms.mieCoefficient.value = 0.006;
ceu.material.uniforms.mieDirectionalG.value = 0.82;
ceu.material.uniforms.sunPosition.value.copy(sol);
scene.add(ceu);

// luz ambiente de verdade: o próprio céu vira o mapa de ambiente (reflexo e luz de preenchimento)
{
  // céu sem o disco do sol (o sol do mapa de ambiente viraria um segundo sol sem sombra e apagaria as sombras)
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
  const chaoAmb = new THREE.Mesh(new THREE.CircleGeometry(300, 16).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0x2f3d1c }));
  chaoAmb.position.y = -2; cena.add(chaoAmb);
  scene.environment = pm.fromScene(cena, 0.04, 0.1, 1000).texture;
  scene.environmentIntensity = 1.15;
  pm.dispose();
}
const luzSol = new THREE.DirectionalLight(0xffe7c8, 3.1);
luzSol.castShadow = true;
luzSol.shadow.mapSize.set(Q.sombra, Q.sombra);
Object.assign(luzSol.shadow.camera, { left: -38, right: 38, top: 38, bottom: -38, near: 1, far: 260 });
luzSol.shadow.camera.updateProjectionMatrix();
luzSol.shadow.bias = -0.0004; luzSol.shadow.normalBias = 0.04;
scene.add(luzSol, luzSol.target);
scene.add(new THREE.HemisphereLight(0xbfd4ef, 0x46512a, 0.35));

// ─── materiais ───
const tA = TX.asfalto(nomeNivel === 'baixo' ? 512 : 1024, true), tC = TX.calcada(), tG = TX.gramado(), tB = TX.casca();
const matAsfalto = new THREE.MeshStandardMaterial({ color: 0xffffff, envMapIntensity: 0.9, map: tA.cor, normalMap: tA.normal, normalScale: new THREE.Vector2(0.6, 0.6), roughness: 0.86, metalness: 0 });
const matCalcada = new THREE.MeshStandardMaterial({ map: tC.cor, normalMap: tC.normal, normalScale: new THREE.Vector2(0.5, 0.5), roughness: 0.9 });
const matGuia = new THREE.MeshStandardMaterial({ color: 0x2f9e57, roughness: 0.8 }); // meio-fio verde do parque
const matChao = new THREE.MeshStandardMaterial({ map: tG.cor, normalMap: tG.normal, normalScale: new THREE.Vector2(0.8, 0.8), roughness: 0.95, vertexColors: true });
const matCasca = new THREE.MeshStandardMaterial({ map: tB.cor, normalMap: tB.normal, roughness: 0.95 });
const tempo = { value: 0 };

// folhas: o cartão iluminado como se a copa fosse uma bola (normal apontando para fora do centro), sem escurecer o verso
function matFolhas(tex, vento = 0.05) {
  const m = new THREE.MeshStandardMaterial({ map: tex, alphaTest: 0.42, side: THREE.DoubleSide, roughness: 0.78, metalness: 0 });
  m.onBeforeCompile = (sh) => {
    sh.uniforms.uTempo = tempo;
    sh.vertexShader = 'uniform float uTempo;\n' + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
      #ifdef USE_INSTANCING
        vec3 ip = instanceMatrix[3].xyz;
      #else
        vec3 ip = vec3(0.0);
      #endif
      float bal = sin(uTempo * 1.3 + ip.x * 0.2 + position.y * 0.6) + 0.5 * sin(uTempo * 2.7 + ip.z * 0.3 + position.x);
      transformed.xz += bal * ${vento.toFixed(3)} * max(position.y - 2.0, 0.0) * 0.25;`);
    sh.fragmentShader = sh.fragmentShader.replace('#include <normal_fragment_begin>', `#include <normal_fragment_begin>
      normal = normalize( vNormal );`)
      // luz atravessando as folhas: um pouco de cor quando o sol está atrás
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
      totalEmissiveRadiance += diffuseColor.rgb * vec3(0.10, 0.12, 0.03);`);
  };
  return m;
}
const texFolha = [TX.folhas(512, 9, 0), TX.folhas(512, 15, -10), TX.folhas(512, 23, 8)];
const matsFolha = texFolha.map((t) => matFolhas(t));

// ─── rua, guia e calçada (faixas que seguem o traçado) ───
function faixa(perfil, passo = 1, vPorMetro = 1 / 8) {
  // perfil: lista de [deslocamento lateral, altura, u]; cada par vizinho vira um retângulo ao longo da rua
  const pos = [], uv = [], idx = [];
  const n = Math.round((S1 - S0) / passo) + 1;
  for (let i = 0; i < n; i++) {
    const s = S0 + i * passo, { p, d } = emS(s);
    for (const [off, y, u] of perfil) { pos.push(p.x + d.x * off, y, p.z + d.z * off); uv.push(u, s * vPorMetro); }
  }
  const k = perfil.length;
  for (let i = 0; i < n - 1; i++) for (let j = 0; j < k - 1; j++) {
    const a = i * k + j, b = a + 1, c = a + k, e = c + 1;
    idx.push(a, b, c, b, e, c); // virado para cima
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx); g.computeVertexNormals();
  return g;
}
const rua = new THREE.Mesh(faixa([[-MEIA, 0.03, 0], [MEIA, 0.03, 1]]), matAsfalto);
rua.receiveShadow = true; scene.add(rua);
for (const lado of [-1, 1]) {
  const o = (x) => x * lado, inv = lado < 0;
  const perf = (lista) => (inv ? lista.slice().reverse() : lista);
  const guia = new THREE.Mesh(faixa(perf([[o(MEIA - 0.02), 0.03, 0], [o(MEIA), GUIA + 0.03, 0.1], [o(MEIA + 0.22), GUIA + 0.03, 0.2], [o(MEIA + 0.25), 0.0, 0.3]])), matGuia);
  guia.receiveShadow = true; scene.add(guia);
}

// ─── chão com morros ao longe ───
{
  const g = new THREE.PlaneGeometry(1600, 1600, 200, 200).rotateX(-Math.PI / 2);
  const P = g.attributes.position, uv = g.attributes.uv, cor = [];
  const c = new THREE.Color();
  for (let i = 0; i < P.count; i++) {
    const x = P.getX(i), z = P.getZ(i), d = distRua(x, z);
    P.setY(i, naAgua(x, z) && d > MEIA + 1.5 ? -1.2 : alturaChao(x, z, d) - 0.3 * (1 - THREE.MathUtils.smoothstep(d, 5, 9))); // afunda na água e sob o caminho
    uv.setXY(i, x / 3, z / 3);
    const v = 0.5 + 0.5 * Math.sin(x * 0.05 + Math.cos(z * 0.04) * 2);
    c.setRGB(0.82 + v * 0.22, 0.86 + v * 0.16, 0.74 + v * 0.1); cor.push(c.r, c.g, c.b);
  }
  g.setAttribute('color', new THREE.Float32BufferAttribute(cor, 3));
  g.computeVertexNormals();
  const chao = new THREE.Mesh(g, matChao); chao.receiveShadow = true; scene.add(chao);
}

// ─── represa: a água reflete o céu e as ondinhas andam devagar ───
const texAgua = TX.agua(256); texAgua.repeat.set(1 / 9, 1 / 9); texAgua.anisotropy = 8;
const matAgua = new THREE.MeshStandardMaterial({ color: 0x2b5a62, roughness: 0.28, metalness: 0.1, normalMap: texAgua, normalScale: new THREE.Vector2(0.08, 0.08), envMapIntensity: 1.1 });
for (const a of MIRIM.agua) {
  const sh = new THREE.Shape(a.map(([x, z]) => new THREE.Vector2(x, -z)));
  const g = new THREE.ShapeGeometry(sh).rotateX(-Math.PI / 2);
  const uv = g.attributes.uv, P = g.attributes.position;
  for (let i = 0; i < P.count; i++) uv.setXY(i, P.getX(i), P.getZ(i));
  const m = new THREE.Mesh(g, matAgua); m.position.y = -0.35; m.receiveShadow = true; scene.add(m);
}

// ─── mirante: torre de madeira de oito lados, cinco andares com guarda-corpo, escada por dentro e telhado de telha ───
// (como no jogo, fica a 14 m do meio do caminho, do lado de lá da grama, para ninguém correr de cara nela)
const posTorre = (() => {
  const { p } = emS(sMir), v = new THREE.Vector3(-p.x, 0, -p.z).normalize();
  return p.clone().addScaledVector(v, 14);
})();
{
  const g = new THREE.Group(); g.position.copy(posTorre);
  const tM = TX.casca(256);
  const madeira = new THREE.MeshStandardMaterial({ color: 0xffc98a, map: tM.cor, normalMap: tM.normal, roughness: 0.8 });
  const escura = new THREE.MeshStandardMaterial({ color: 0xa8743f, roughness: 0.85 });
  const telha = new THREE.MeshStandardMaterial({ color: 0xb4532e, roughness: 0.7 });
  const R0 = 3.2, ANDAR = 3.4, N = 5, H = N * ANDAR;
  const partes = { madeira: [], escura: [], telha: [] };
  const viga = (a, b, r = 0.09, lista = partes.madeira) => {
    const d = b.clone().sub(a), c = new THREE.CylinderGeometry(r, r, d.length(), 6);
    c.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize()));
    c.translate((a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2); lista.push(c);
  };
  const canto = (k, y, r = R0) => { const a = (k / 8) * Math.PI * 2 + Math.PI / 8; return new THREE.Vector3(Math.cos(a) * r, y, Math.sin(a) * r); };
  for (let k = 0; k < 8; k++) viga(canto(k, 0), canto(k, H + 1.4), 0.17); // pilares
  for (let i = 0; i <= N; i++) {
    const y = i * ANDAR;
    if (i > 0) {
      partes.escura.push(new THREE.CylinderGeometry(R0 + 0.55, R0 + 0.55, 0.22, 8).rotateY(Math.PI / 8).translate(0, y, 0)); // piso
      for (let k = 0; k < 8; k++) {
        viga(canto(k, y + 1.05, R0 + 0.5), canto(k + 1, y + 1.05, R0 + 0.5), 0.06); // corrimão
        viga(canto(k, y + 0.5, R0 + 0.5), canto(k + 1, y + 0.5, R0 + 0.5), 0.04);
        for (let t = 1; t < 4; t++) { const a = canto(k, y, R0 + 0.5).lerp(canto(k + 1, y, R0 + 0.5), t / 4); viga(a, a.clone().setY(y + 1.05), 0.035); }
      }
    }
    if (i < N) for (let k = 0; k < 8; k += 2) { viga(canto(k, y + 0.2), canto(k + 1, y + ANDAR - 0.2), 0.07); viga(canto(k + 1, y + 0.2), canto(k, y + ANDAR - 0.2), 0.07); } // mãos-francesas em X
    if (i < N) { const a = canto(i * 2, y, 1.2), b = canto(i * 2 + 3, y + ANDAR, 1.2); viga(a, b, 0.25, partes.escura); } // lance de escada
  }
  partes.telha.push(new THREE.ConeGeometry(R0 + 1.6, 2.4, 8).rotateY(Math.PI / 8).translate(0, H + 2.6, 0));
  partes.telha.push(new THREE.ConeGeometry(0.4, 1.2, 8).translate(0, H + 4.2, 0));
  partes.escura.push(new THREE.CylinderGeometry(R0 + 0.9, R0 + 1.1, 0.4, 8).rotateY(Math.PI / 8).translate(0, 0.2, 0)); // base
  for (const [k, m] of [['madeira', madeira], ['escura', escura], ['telha', telha]]) {
    const malha = new THREE.Mesh(mergeGeometries(partes[k]), m); malha.castShadow = true; malha.receiveShadow = true; g.add(malha);
  }
  scene.add(g);
}

// ─── cerca de madeira entre o caminho e a represa (do lado da água) e a mureta da barragem ───
{
  const tM = TX.casca(256);
  const matCerca = new THREE.MeshStandardMaterial({ color: 0xb98a5a, map: tM.cor, roughness: 0.85 });
  const matMureta = new THREE.MeshStandardMaterial({ color: 0xc8c4ba, roughness: 0.9 });
  const cerca = [], mureta = [];
  for (let s = 6; s < TOTAL - 6; s += 2.5) {
    for (const lado of [-1, 1]) {
      const { p, d, f } = emS(s), off = MEIA + BEIRA + 0.3;
      const q = p.clone().addScaledVector(d, off * lado), alem = p.clone().addScaledVector(d, (off + 6) * lado);
      const ponte = naAgua(alem.x, alem.z) && naAgua(p.x - d.x * (off + 6) * lado, p.z - d.z * (off + 6) * lado); // água dos dois lados: barragem
      if (ponte) { // mureta de concreto
        const b = new THREE.BoxGeometry(0.35, 1.0, 2.55); b.rotateY(Math.atan2(f.x, f.z)).translate(q.x, 0.5, q.z); mureta.push(b);
      } else if (naAgua(alem.x, alem.z)) { // cerca: poste e duas travessas
        cerca.push(new THREE.BoxGeometry(0.14, 1.15, 0.14).translate(q.x, 0.57, q.z));
        for (const y of [0.45, 0.95]) { const t = new THREE.BoxGeometry(0.07, 0.11, 2.5); t.rotateY(Math.atan2(f.x, f.z)).translate(q.x, y, q.z); cerca.push(t); }
      }
    }
  }
  for (const [lista, m] of [[cerca, matCerca], [mureta, matMureta]]) if (lista.length) {
    const malha = new THREE.Mesh(mergeGeometries(lista), m); malha.castShadow = true; malha.receiveShadow = true; scene.add(malha);
  }
}

// ─── árvores ───
const sorteio = TX.sorteador(42);
const aleat = (a, b) => a + sorteio() * (b - a);
// um modelo de árvore: tronco com galhos (casca) e cachos de folhas (cartões cruzados) na copa
function modeloArvore(semente, { altura = 10, raioCopa = 4.2, cachos = 46 } = {}) {
  const r = TX.sorteador(semente), tronco = [], copa = [];
  const alt = altura * (0.85 + r() * 0.3), base = 0.22 + r() * 0.12;
  const t = new THREE.CylinderGeometry(base * 0.55, base, alt * 0.62, 9, 4, true).translate(0, alt * 0.31, 0);
  // tronco um pouco torto
  const tp = t.attributes.position; for (let i = 0; i < tp.count; i++) { const y = tp.getY(i); tp.setX(i, tp.getX(i) + Math.sin(y * 0.5 + semente) * 0.12 * y / alt); }
  t.scale(1, 1, 1); tronco.push(t);
  const centroCopa = new THREE.Vector3(0, alt * 0.68, 0);
  const pontas = [];
  for (let k = 0; k < 5; k++) {
    const ang = (k / 5) * Math.PI * 2 + r(), y0 = alt * (0.42 + r() * 0.2), comp = raioCopa * (0.6 + r() * 0.35);
    const dir = new THREE.Vector3(Math.cos(ang), 0.75 + r() * 0.5, Math.sin(ang)).normalize();
    const gb = new THREE.CylinderGeometry(base * 0.18, base * 0.38, comp, 6, 1, true).translate(0, comp / 2, 0);
    gb.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir)).translate(0, y0, 0);
    tronco.push(gb); pontas.push(dir.clone().multiplyScalar(comp).add(new THREE.Vector3(0, y0, 0)));
  }
  for (let k = 0; k < cachos; k++) {
    // pontos numa copa achatada em volta das pontas dos galhos
    const pta = pontas[k % pontas.length], u = r() * Math.PI * 2, v = Math.acos(2 * r() - 1), rr = Math.cbrt(r());
    const p = new THREE.Vector3(Math.sin(v) * Math.cos(u), Math.cos(v) * 0.65, Math.sin(v) * Math.sin(u)).multiplyScalar(raioCopa * rr);
    p.add(centroCopa).lerp(pta, 0.35);
    const tam = 1.7 + r() * 1.3;
    for (let q = 0; q < 2; q++) {
      const pl = new THREE.PlaneGeometry(tam, tam);
      pl.rotateY(r() * Math.PI).rotateX((r() - 0.5) * 1.2).rotateZ((r() - 0.5) * 0.6).translate(p.x, p.y, p.z);
      // normal de bola: do centro da copa para fora (com um pouco de "para cima")
      const nn = pl.attributes.normal, pp = pl.attributes.position;
      for (let i = 0; i < pp.count; i++) {
        const n = new THREE.Vector3(pp.getX(i), pp.getY(i), pp.getZ(i)).sub(centroCopa).normalize(); n.y += 0.35; n.normalize();
        nn.setXYZ(i, n.x, n.y, n.z);
      }
      copa.push(pl);
    }
  }
  return { tronco: mergeGeometries(tronco), copa: mergeGeometries(copa), alt };
}
const VARIANTES = [modeloArvore(1, { altura: 11, raioCopa: 4.6 }), modeloArvore(2, { altura: 9, raioCopa: 3.8, cachos: 40 }), modeloArvore(3, { altura: 13, raioCopa: 5 })];
const LONGE = [0, 1, 2].map((i) => modeloArvore(10 + i, { altura: 10 + i * 2, raioCopa: 4.5, cachos: Q.folhasMata }));

function plantar(modelos, lista, { sombra = true } = {}) {
  // lista: [x, z, escala, giro, variante]
  const porVar = modelos.map(() => []);
  for (const a of lista) porVar[a[4] % modelos.length].push(a);
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), c = new THREE.Color();
  porVar.forEach((arr, vi) => {
    if (!arr.length) return;
    const { tronco, copa } = modelos[vi];
    const it = new THREE.InstancedMesh(tronco, matCasca, arr.length), ic = new THREE.InstancedMesh(copa, matsFolha[vi % 3], arr.length);
    arr.forEach(([x, z, e, giro], k) => {
      m4.compose(new THREE.Vector3(x, alturaChao(x, z) - 0.1, z), q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), giro), new THREE.Vector3(e, e, e));
      it.setMatrixAt(k, m4); ic.setMatrixAt(k, m4);
      c.setHSL(0.24 + sorteio() * 0.06, 0.25 + sorteio() * 0.2, 0.42 + sorteio() * 0.16); ic.setColorAt(k, c.multiplyScalar(1.9));
    });
    for (const im of [it, ic]) { im.castShadow = sombra; im.receiveShadow = sombra; im.computeBoundingSphere(); scene.add(im); }
  });
}
// perto da rua: dos dois lados, tronco a pelo menos 9,5 m do eixo (a copa não passa por cima da rua)
{
  const lista = [];
  let tent = 0;
  while (lista.length < Q.arvores && tent++ < 5000) {
    const s = aleat(VOLTA0 - 60, VOLTA1 + 140), lado = sorteio() < 0.5 ? -1 : 1, off = aleat(9.5, 45);
    const { p, d } = emS(s), x = p.x + d.x * off * lado, z = p.z + d.z * off * lado;
    if (distRua(x, z) < 9.5 || naAgua(x, z) || Math.hypot(x - posTorre.x, z - posTorre.z) < 9 || lista.some((a) => Math.hypot(a[0] - x, a[1] - z) < 6.5)) continue;
    lista.push([x, z, aleat(0.85, 1.2), aleat(0, 7), Math.floor(sorteio() * 3)]);
  }
  plantar(VARIANTES, lista);
}
// mata ao longe: as mesmas árvores com menos cachos, sem sombra
{
  const lista = [];
  let tent = 0;
  while (lista.length < Q.mata && tent++ < 20000) {
    const x = aleat(-650, 650), z = aleat(-650, 650), d = distRua(x, z);
    if (d < 45 || naAgua(x, z) || Math.hypot(x - posTorre.x, z - posTorre.z) < 25) continue;
    lista.push([x, z, aleat(0.9, 1.5), aleat(0, 7), Math.floor(sorteio() * 3)]);
  }
  plantar(LONGE, lista, { sombra: false });
}

// ─── grama alta em tufos, balançando com o vento ───
{
  const tex = TX.tufo();
  const m = new THREE.MeshStandardMaterial({ map: tex, alphaTest: 0.5, side: THREE.DoubleSide, roughness: 0.9 });
  m.onBeforeCompile = (sh) => {
    sh.uniforms.uTempo = tempo;
    sh.vertexShader = 'uniform float uTempo;\n' + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
      vec3 ip = instanceMatrix[3].xyz;
      float h = max(position.y, 0.0);
      float w = sin(uTempo * 1.9 + ip.x * 0.35 + ip.z * 0.27) + 0.6 * sin(uTempo * 3.3 + ip.x * 0.9 - ip.z * 0.4);
      transformed.x += w * 0.18 * h * h; transformed.z += w * 0.1 * h * h;`);
    // o verso do tufo não escurece (normal sempre para cima, igual ao chão)
    sh.fragmentShader = sh.fragmentShader.replace('#include <normal_fragment_begin>', `#include <normal_fragment_begin>
      normal = normalize( vNormal );`);
  };
  const partes = [];
  for (let k = 0; k < 3; k++) { const pl = new THREE.PlaneGeometry(0.9, 0.55).translate(0, 0.27, 0).rotateY((k / 3) * Math.PI); partes.push(pl); }
  const geo = mergeGeometries(partes), nn = geo.attributes.normal;
  for (let i = 0; i < nn.count; i++) nn.setXYZ(i, 0, 1, 0); // luz igual à do chão
  const im = new THREE.InstancedMesh(geo, m, Q.grama), m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), c = new THREE.Color();
  let k = 0, tent = 0;
  while (k < Q.grama && tent++ < Q.grama * 6) {
    const s = aleat(VOLTA0 - 20, VOLTA1 + 80), lado = sorteio() < 0.5 ? -1 : 1, off = MEIA + 0.6 + Math.pow(sorteio(), 1.6) * 30;
    const { p, d } = emS(s), x = p.x + d.x * off * lado + aleat(-1, 1), z = p.z + d.z * off * lado + aleat(-1, 1);
    if (distRua(x, z) < MEIA + 0.6 || naAgua(x, z)) continue;
    const e = aleat(0.6, 1.4);
    m4.compose(new THREE.Vector3(x, alturaChao(x, z) - 0.03, z), q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), aleat(0, 7)), new THREE.Vector3(e, e * aleat(0.7, 1.3), e));
    im.setMatrixAt(k, m4); c.setHSL(0.2 + sorteio() * 0.07, 0.35, 0.55 + sorteio() * 0.2); im.setColorAt(k, c.multiplyScalar(1.5)); k++;
  }
  im.count = k; im.receiveShadow = true; im.computeBoundingSphere(); scene.add(im);
}

// ─── postes de praça a cada 25 m ───
{
  const matPoste = new THREE.MeshStandardMaterial({ color: 0x24352c, roughness: 0.55, metalness: 0.5 });
  const matLuz = new THREE.MeshStandardMaterial({ color: 0xfff3d6, emissive: 0xffd9a0, emissiveIntensity: 0.6, roughness: 0.3 });
  const poste = mergeGeometries([new THREE.CylinderGeometry(0.06, 0.09, 4.2, 10).translate(0, 2.1, 0), new THREE.CylinderGeometry(0.16, 0.2, 0.35, 10).translate(0, 0.17, 0), new THREE.CylinderGeometry(0.2, 0.07, 0.18, 10).translate(0, 4.75, 0)]);
  const globo = new THREE.SphereGeometry(0.2, 14, 10).translate(0, 4.5, 0);
  const lista = [];
  for (let s = VOLTA0 - 80; s < VOLTA1 + 150; s += 30) { const { p, d } = emS(s), q = p.clone().addScaledVector(d, MEIA + BEIRA + 0.6); if (!naAgua(q.x, q.z) && Math.hypot(q.x - posTorre.x, q.z - posTorre.z) > 6) lista.push(q); }
  const a = new THREE.InstancedMesh(poste, matPoste, lista.length), b = new THREE.InstancedMesh(globo, matLuz, lista.length), m4 = new THREE.Matrix4();
  lista.forEach((p, i) => { m4.makeTranslation(p.x, 0, p.z); a.setMatrixAt(i, m4); b.setMatrixAt(i, m4); });
  a.castShadow = true; scene.add(a, b);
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

// ─── pós-processamento: brilho suave, ajuste de cor e vinheta ───
const AJUSTE = {
  uniforms: { tDiffuse: { value: null } },
  vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
  fragmentShader: `uniform sampler2D tDiffuse; varying vec2 vUv;
    void main(){
      vec3 c = texture2D(tDiffuse, vUv).rgb;
      c = (c - 0.5) * 1.07 + 0.5;
      float l = dot(c, vec3(0.299, 0.587, 0.114));
      c = mix(vec3(l), c, 1.1);
      c *= vec3(1.03, 1.0, 0.95);
      float v = smoothstep(0.9, 0.3, length((vUv - 0.5) * vec2(1.0, 1.25)));
      c *= mix(0.8, 1.0, v);
      gl_FragColor = vec4(c, 1.0);
    }`
};
let composer = null;
if (Q.pos) {
  const rt = new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, samples: Q.msaa });
  composer = new EffectComposer(renderer, rt);
  composer.addPass(new RenderPass(scene, camera));
  if (Q.brilho) composer.addPass(new UnrealBloomPass(new THREE.Vector2(innerWidth, innerHeight), 0.22, 0.5, 0.92));
  composer.addPass(new OutputPass());
  composer.addPass(new ShaderPass(AJUSTE));
}
function tamanho() {
  camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight);
  if (composer) { composer.setPixelRatio(renderer.getPixelRatio()); composer.setSize(innerWidth, innerHeight); }
}
addEventListener('resize', tamanho); tamanho();

// ─── corrida em volta: 100 m e recomeça; câmera do jogo ou de lado ───
let modoCam = 'jogo';
const VEL = 5.2; // m/s
let sCorr = VOLTA0, camAng = null;
const relogio = new THREE.Clock();
const fps = { n: 0, t: 0, valor: 0, hist: [] };
const elFps = document.getElementById('fps');

function quadro() {
  const dt = Math.min(relogio.getDelta(), 0.05);
  tempo.value += dt;
  texAgua.offset.set(tempo.value * 0.004, tempo.value * 0.0025);
  sCorr += dt * VEL; if (sCorr > VOLTA1 || sCorr < VOLTA0) sCorr = VOLTA0;
  const { p, f, d } = emS(sCorr);
  const LADO = -1.9; // na metade de quem corre, à esquerda da faixa vermelha
  corredor.holder.position.set(p.x + d.x * LADO, 0.03, p.z + d.z * LADO);
  corredor.holder.rotation.y = Math.atan2(f.x, f.z) + Math.PI;
  corredor.mixer?.update(dt * 1.1);
  const ang = Math.atan2(f.x, f.z);
  if (camAng === null) camAng = ang;
  camAng += Math.atan2(Math.sin(ang - camAng), Math.cos(ang - camAng)) * Math.min(1, dt * 4);
  const fx = Math.sin(camAng), fz = Math.cos(camAng);
  const c = corredor.holder.position; // a câmera segue o corredor, como no jogo
  const fov = modoCam === 'jogo' ? 60 : 72;
  if (camera.fov !== fov) { camera.fov = fov; camera.updateProjectionMatrix(); }
  if (modoCam === 'jogo') {
    camera.position.set(c.x - fx * 7.6, 4.3, c.z - fz * 7.6);
    camera.lookAt(c.x + fx * 9, 1.4, c.z + fz * 9);
  } else {
    const dx = -fz, dz = fx; // direita
    // atrás e à esquerda (do lado da represa), um pouco mais alto: o corredor indo na direção da torre do mirante
    camera.position.set(c.x - fx * 8 - dx * 5, 2.6, c.z - fz * 8 - dz * 5);
    camera.lookAt(c.x + (posTorre.x - c.x) * 0.45, 3.5, c.z + (posTorre.z - c.z) * 0.45);
  }
  // sombra acompanha o corredor (encaixada nos pixels do mapa para não tremer)
  const alvo = new THREE.Vector3(p.x + fx * 14, 0, p.z + fz * 14), passo = 76 / Q.sombra;
  alvo.x = Math.round(alvo.x / passo) * passo; alvo.z = Math.round(alvo.z / passo) * passo;
  luzSol.target.position.copy(alvo); luzSol.position.copy(alvo).addScaledVector(sol, 120);
  renderer.info.reset();
  if (composer) composer.render(dt); else renderer.render(scene, camera);
  fps.n++; fps.t += dt;
  if (fps.t > 0.5) { fps.valor = fps.n / fps.t; fps.hist.push(fps.valor); elFps.textContent = `${Math.round(fps.valor)} fps · ${nomeNivel}`; fps.n = 0; fps.t = 0; }
  requestAnimationFrame(quadro);
}

// botões
document.querySelectorAll('[data-q]').forEach((b) => {
  b.classList.toggle('ativo', b.dataset.q === nomeNivel);
  b.onclick = () => { location.search = '?q=' + b.dataset.q; };
});
const btnCam = document.getElementById('btnCamera');
btnCam.onclick = () => { modoCam = modoCam === 'jogo' ? 'lado' : 'jogo'; btnCam.textContent = 'Câmera: ' + (modoCam === 'jogo' ? 'jogo' : 'cinema'); };

// começa depois do corredor carregar (no máximo 6 s); no automático, ajusta o nível pelos primeiros 4 s
Promise.race([carregouCorredor, new Promise((r) => setTimeout(r, 6000))]).then(() => {
  const el = document.getElementById('carregando'); el.style.opacity = 0; setTimeout(() => el.remove(), 500);
  relogio.getDelta(); requestAnimationFrame(quadro);
  if (automatico) setTimeout(() => {
    const m = fps.hist.slice(2).reduce((a, b) => a + b, 0) / Math.max(1, fps.hist.length - 2);
    if (m > 55) location.replace('?q=alto'); else if (m < 28) location.replace('?q=baixo');
  }, 4500);
});

// para os testes automáticos
window.__teste = {
  nivel: nomeNivel, fps, renderer, camera, luzSol, scene, posTorre, sMir, TOTAL, emS,
  info: () => ({ desenhos: renderer.info.render.calls, triangulos: renderer.info.render.triangles }),
  ir: (s, cam = 'jogo') => { sCorr = VOLTA0 + s; modoCam = cam; camAng = null; }
};
