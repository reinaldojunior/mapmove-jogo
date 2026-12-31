// O Córrego Barnabé alargado em lago, ao norte da trilha. MEDIDO: contorno da água, das plantas aquáticas e das copas na imagem de satélite (sem data) encaixada no quadro de entorno.js; erro de 1 a 4 m, maior longe da pista.
// APROXIMADO: altura da água, barranco, espécies das árvores. Trecho x 30 a 110 refeito pela foto aérea de setembro de 2025. A Ruína da Ponte Férrea fica em ruina.js.
import { DIA } from './dia.js';
import * as THREE from 'three';
import { V } from '../taquaral/pecas.js';
import { MURETA, zCiclo } from './norte.js';
import { NIVEL_LAGO } from './alturas.js';
import { CALCADA, EIXO_ALCA, MEIA, naRua } from './alca-lugares.js';
import { ARVORES_LESTE } from './leste-lugares.js';

export { NIVEL_LAGO }; // do satélite (alturas.js)
const perto = [[-44.2, -61.4], [-50.6, -60.9], [-50.4, -55.4], [-44.6, -54.6], [-43.6, -49], [-41, -45], [-33, -41.5], [-24, -45], [-13, -41.5], [0, -36.5], [8, -34], [17, -29.5], [25, -25.4], [32, -20], [39, -15.4], [45, -12.8], [57, -11], [70, -12.2], [85, -12.8], [105, -11.8], [120, -10], [135, -4], [150, 2], [165, 8], [180, 12], [200, 15], [230, 21], [262, 25.4], [276, 27.7], [327, 37.4], [368, 41], [401, 44], [409.4, 38], [424, 23], [433.5, 10], [447, -4.5], [476, -15.6], [518, -31], [531, -41.4], [556, -59.3]], longe = [[560.4, -66], [558.6, -75], [550, -80.6], [540, -86.4], [531, -91.8], [520, -96.8], [510, -100.6], [495, -102.4], [480, -102.2], [467, -99.6], [455, -96.4], [443, -93.2], [430, -89.6], [414, -84], [402, -77.6], [387, -69.8], [373, -56.3], [345.7, -44.8], [320, -36.5], [286, -25], [253, -20.7], [225, -26.5], [195, -33.2], [158, -36.4], [140, -36], [122, -34.5], [106, -33.5], [97, -30], [87, -28.4], [75, -29], [64, -30.6], [57, -34], [51, -37.4], [43, -39.6], [36, -42.8], [30, -47], [20, -53.4], [5, -60], [-10, -63], [-25, -64], [-38, -63]];
const liso = (p, n) => new THREE.CatmullRomCurve3(p.map(([x, z]) => V(x, 0, z)), false, 'centripetal').getPoints(n).map((q) => [q.x, q.z]);
export const MARGEM = liso(perto, 170), AGUA = [...MARGEM, ...liso(longe, 150)] /* lago inteiro: OpenStreetMap a partir de x = 215 */;
const fora = (pts, d) => pts.map((p, i) => { const a = pts[(i + pts.length - 1) % pts.length], b = pts[(i + 1) % pts.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; const e = p[0] < -40 ? Math.min(d, 1.3) : d; return [p[0] - (b[1] - a[1]) / l * e, p[1] + (b[0] - a[0]) / l * e]; });
// na ponta do lago a barreira é a mureta da ponte: a calçada da alça fica livre
const naPonta = (x, z) => { if (x < 530) return [x, z]; const [d, a, b] = naRua(EIXO_ALCA, x, z), R = MEIA + CALCADA + 0.1; return d >= R ? [x, z] : [a + (x - a) / d * R, b + (z - b) / d * R]; };
// na ponte a barreira do lago fica na linha da mureta
const naPonte = (z) => { const [a, b] = MURETA; return a[0] + (b[0] - a[0]) * Math.min(1, Math.max(0, (z - a[1]) / (b[1] - a[1]))); };
export const BARRANCO = fora(AGUA, 4.5), BEIRA = fora(AGUA, 4.9).map(([x, z]) => naPonta(Math.max(x, naPonte(z)), z));
const PLANTAS_SUL = [[248.6, 4.6], [252.4, 3.4], [257, 6.4], [262, 8.4], [267.4, 13.4], [271, 20], [269.6, 24], [263, 21.4], [256.4, 17], [250.4, 11.4]];
const PLANTAS = [[94.5, -28.6], [98, -24], [103.5, -21], [110, -19.8], [118, -21.4], [128, -23.6], [139, -25], [150, -25.4], [150, -28.4], [139, -32], [126, -30.4], [113, -29.4], [104, -29.8]];

export const margemN = (x) => { let i = 1; while (i < longe.length - 1 && x < longe[i][0]) i++; const [a, b] = [longe[i - 1], longe[i]], t = Math.max(0, Math.min(1, (x - a[0]) / (b[0] - a[0]))); return a[1] + (b[1] - a[1]) * t; };
// árvores lidas no satélite: [x, z, raio, altura]
const rnd = (i, k) => { const v = Math.sin((i + 1) * 91.7 + k * 47.3) * 43758.5453; return v - Math.floor(v); };
// copas da margem de lá nas fotos de drone: verde fechado, oliva, folha seca e ipês-rosa: [forma, tinta]; vazio = a escolha de sempre
const ROSA = [1.05, 0.5, 0.82], COPAS = [[], [3, [0.5, 0.58, 0.4]], [0, [0.8, 0.7, 0.42]], [], [1, [0.95, 0.72, 0.56]], [3, [0.52, 0.6, 0.36]], [2, [0.72, 0.74, 0.42]], [4, ROSA], [0, [0.6, 0.62, 0.4]], [1, [0.88, 0.76, 0.46]], []];
export const ARVORES_LAGO = [[-43, -20.5, 3.2, 5], [-37, -30, 4.6, 8], [-27, -27, 4.6, 8], [-18, -33.6, 3.2, 6], [-10, -31, 6, 10], [-9, -17.5, 2.8, 5], [4, -25.5, 6, 10], [12, -21.5, 6, 9], [62.4, -8.4, 4.3, 7.2, 4, [1.02, 0.72, 0.94]] /* a de flor lilás clara */, [84.4, -7.4, 2.6, 4.6], [108.3, -7.6, 2.6, 5], [142.1, 2.6, 4.9, 8], [159, 7.4, 5.2, 8.6], [172.2, 12.4, 3.9, 7], [184.1, 14.8, 2.3, 4], [190.7, 16.4, 3.8, 6.6], [199.1, 18.4, 3.1, 5.4], [213, 22.4, 5.2, 8.6], /* beira do bosque: satélite de 2026 */ [2, -3.8, 2.2, 3.6], [24, 1.2, 1.8, 3.2],
  // margem de lá: mata fechada até x = 130 e gramado com poucas árvores depois; mudas na faixa entre a ciclovia e a rua
  ...Array.from({ length: 44 }, (_, i) => { const f = (i % 3) / 2, x = -36 + ((i / 3) | 0) * 11.6 + rnd(i, 1) * 7, m = margemN(x) - 5.5, c = zCiclo(x) + 4.2; return [x, m + (c - m) * Math.min(1, f + rnd(i, 2) * 0.18), 4.8 + rnd(i, 3) * 2.4, 8.5 + rnd(i, 4) * 4, ...COPAS[(i * 7 + (rnd(i, 12) * 3 | 0)) % COPAS.length]]; }).filter(([x, z]) => x < 130 && z < margemN(x) - (x > 50 && x < 93 ? 9.5 : 4.5)) /* gramado limpo à beira, de x = 50 a 93 */,
  [62.4, -57.6, 6.6, 11.5, 1, [1.5, 1.22, 0.9]] /* a grande de copa clara, quase sem folha */, [38, -69, 4.4, 7.6, 4, ROSA], [84, -66, 4, 7, 4, ROSA], ...[-16, -7, 3, 13, 22, 32].map((x, i) => [x, zCiclo(x) - 3.3, 1.8 + rnd(i, 9) * 0.8, 5 + rnd(i, 10) * 1.6]), [-40, -72, 4.2, 8], ...ARVORES_LESTE];
// arbustos fechados na beira da água, dos dois lados: [x, z, raio]
export const MOITAS = [...[[452, 2.9], [446, 3.1], [441, 2.8], [428, 2.9], [402, 3], [396, 2.7], [352, 11.4], [347.5, 10.6]].map(([x, d], i) => [x, zCiclo(x) + d, 1 + (i % 3) * 0.25]) /* arbustos na rampa de grama entre a ciclovia e o caminho */, ...Array.from({ length: 34 }, (_, i) => { const x = -37 + i * 4.9 + rnd(i, 21) * 2.4; return [x, margemN(x) - 2.6 - rnd(i, 22) * 1.6, 1.7 + rnd(i, 23) * 1.3]; }).filter(([x]) => x > 12 && x < 33 || x > 95) /* da ponte até x = 12 a margem de lá é grama limpa, com os troncos à vista (fotos do dono, dezembro de 2026) */, [68, -35.6, 3.4], [71.4, -34.8, 2.8], [34.4, -14.9, 1], [35.9, -13.9, 1.2], [37.4, -12.9, 1.3], [38.9, -11.8, 1], [71.9, 23.6, 1.3], ...[[-39.6, -42.4], [-34.6, -39.4], [-29.4, -40.6], [-24, -42.6], [-17.6, -41], [-11.4, -38.4], [-4, -35.4], [3.6, -32.8], [11, -30], [18, -26.6]].map(([x, z], i) => [x, z + 0.6, 1.5 + rnd(i, 24) * 1.1]), [-44.6, -64.6, 1.6]];
// Bosque dos Ipês: copas fechadas entre a trilha e a avenida, a leste dos painéis
export const BOSQUE = []; for (let j = 0, n = 0; j < 10; j++) for (let i = 0; i < 12; i++, n++) { const x = 105.5 + i * 7.6 + rnd(n, 5) * 3.4 + (j % 2) * 3.4, z = 14 + j * 6.6 + rnd(n, 6) * 2.8, t = 2.4 + (x - 99) * 0.19; if (z > t + 6.5 && z < 62.65 + 0.00068 * (x - 31.5) ** 2 + Math.max(0, Math.min(8, (x - 110) * 0.1)) - 4.5) BOSQUE.push([x, z, 4.7 + rnd(n, 7) * 1.5, 8 + rnd(n, 8) * 2.6, n % 5 ? 2 : 1, n % 7 ? [0.5 + rnd(n, 9) * 0.1, 0.6 + rnd(n, 9) * 0.08, 0.42] : [0.78, 0.72, 0.4]]); }

const forma = (pts) => new THREE.Shape(pts.map(([x, z]) => new THREE.Vector2(x, -z)));
function ondas(n = 256) { const d = new Uint8Array(n * n * 4), O = Array.from({ length: 60 }, (_, i) => { const r = 5 + (i * 2.7) % 46, a = i * 2.399; return [Math.round(Math.cos(a) * r), Math.round(Math.sin(a) * r), i * 1.7, 1 / (2 + r)]; }); for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { let a = 0, b = 0; for (const [u, v, f, k] of O) { const c = Math.cos((u * x + v * y) / n * 6.28318 + f) * k; a += c * u; b += c * v; } const i = (y * n + x) * 4, l = Math.hypot(a * 0.13, b * 0.13, 1); d[i] = 128 + a * 0.13 / l * 127; d[i + 1] = 128 + b * 0.13 / l * 127; d[i + 2] = 127 + 127 / l; d[i + 3] = 255; } const t = new THREE.DataTexture(d, n, n); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = true; t.needsUpdate = true; t.repeat.set(0.045, 0.045); t.anisotropy = 4; return t; }

// tapete de folhas boiando: folha por folha, com falhas e beira recortada, dentro do contorno do satélite
function tapete(C) {
  const xs = C.map((p) => p[0]), zs = C.map((p) => p[1]), F = 0.7, x0 = Math.min(...xs) - F, x1 = Math.max(...xs) + F, z0 = Math.min(...zs) - F, z1 = Math.max(...zs) + F, W = x1 - x0, H = z1 - z0, k = Math.min(36, 2048 / Math.max(W, H)), c = document.createElement('canvas'); c.width = Math.round(W * k); c.height = Math.round(H * k); const g = c.getContext('2d'); g.scale(k, k);
  const dentro = (x, z) => { let d = false; for (let i = 0, j = C.length - 1; i < C.length; j = i++) if ((C[i][1] > z) !== (C[j][1] > z) && x < (C[j][0] - C[i][0]) * (z - C[i][1]) / (C[j][1] - C[i][1]) + C[i][0]) d = !d; return d; }, falha = (x, z) => Math.sin(x * 0.9 + Math.sin(z * 1.3) * 1.4) + Math.sin(z * 1.7 - x * 0.35);
  let s = 5; const R = () => (s = (s * 16807) % 2147483647) / 2147483647, TOM = ['#33501f', '#456628', '#56772f', '#3b5a26', '#6a8438', '#2c4520'], n = Math.round(W * H * 26);
  for (let i = 0; i < n; i++) { const u = R() * W, v = R() * H, x = x0 + u, z = z0 + v, t = R(), r = 0.1 + R() * 0.17, a = R() * 6.28; if (falha(x, z) > 1.45 && t > 0.12 || !dentro(x + (R() - 0.5) * 1.1, z + (R() - 0.5) * 1.1)) continue; g.fillStyle = TOM[(R() * 6) | 0]; g.beginPath(); g.ellipse(u, v, r, r * 0.78, a, 0.25, 6.03); g.lineTo(u, v); g.fill(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; const m = new THREE.Mesh(new THREE.PlaneGeometry(W, H).rotateX(-Math.PI / 2).translate(x0 + W / 2, NIVEL_LAGO + 0.05, z0 + H / 2), new THREE.MeshStandardMaterial({ map: t, alphaTest: 0.4, roughness: 0.9 })); m.receiveShadow = true; m.name = 'plantas aquáticas'; return m;
}
// ── espelho d'água: o parque visto de baixo da superfície, numa imagem pequena. Só entra o que se vê refletido (céu, morro e barranco, prédios, um retrato por árvore), marcado na camada ESPELHO
// Custo: umas 15 chamadas de desenho. No computador é a cada quadro; nos aparelhos mais simples a imagem é menor e refeita a cada 2 ou 3 quadros (a matriz vai junto com a imagem, então ela não escorrega).
export const ESPELHO = 5;
function criarEspelho(nivel, NIVEL_LAGO, perto = () => true) {
  const alvo = new THREE.WebGLRenderTarget(64, 64, { type: THREE.HalfFloatType, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter }), cam = new THREE.PerspectiveCamera(), mat = new THREE.Matrix4(), dir = V(0, 0, 0), T = new THREE.Vector2(), pl = new THREE.Plane(), c4 = new THREE.Vector4(), q = new THREE.Vector4(), ESC = [0.5, 0.36, 0.25][nivel], CADA = [1, 2, 3][nivel]; const ultP = V(1e9, 0, 0), ultD = V(0, 0, 0); let n = 0, pronto = false; cam.layers.set(ESPELHO);
  const marca = (cena) => { pronto = true; for (const o of cena.children) if (o.isMesh && o.material.isShaderMaterial) o.layers.enable(ESPELHO); cena.traverse((o) => { if (o.isLight) o.layers.enable(ESPELHO); if (/^(terreno|prédios do outro lado|torres do norte|torres de longe|horizonte|deck)$/.test(o.name) || o.userData.reflete && nivel < 2) o.traverse((m) => m.layers.enable(ESPELHO)); }); };
  return { alvo, mat, faz(r, cena, c) {
    if (c === cam || r.getRenderTarget() || c.position.y < NIVEL_LAGO + 0.05 || !perto(c.position)) return; c.getWorldDirection(dir); const salto = ultP.distanceToSquared(c.position) > 1 || dir.dot(ultD) < 0.995; /* câmera que pula de lugar não espera a vez */ if (n++ % CADA && !salto) return; ultP.copy(c.position); ultD.copy(dir); if (!pronto) marca(cena);
    r.getDrawingBufferSize(T); const w = Math.max(64, Math.round(T.x * ESC)), h = Math.max(64, Math.round(T.y * ESC)); if (alvo.width !== w || alvo.height !== h) alvo.setSize(w, h);
    cam.position.setFromMatrixPosition(c.matrixWorld); cam.up.set(0, 1, 0).applyQuaternion(c.quaternion); cam.up.y *= -1; cam.position.y = 2 * NIVEL_LAGO - cam.position.y; cam.up.negate(); dir.y *= -1; cam.lookAt(dir.add(cam.position)); cam.far = c.far; cam.updateMatrixWorld(); cam.projectionMatrix.copy(c.projectionMatrix);
    mat.set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1).multiply(cam.projectionMatrix).multiply(cam.matrixWorldInverse);
    // o plano de perto vira a própria água: o que está abaixo dela não aparece (conta de Lengyel, a mesma do Reflector do three.js)
    pl.setComponents(0, 1, 0, -NIVEL_LAGO + 0.04).applyMatrix4(cam.matrixWorldInverse); c4.set(pl.normal.x, pl.normal.y, pl.normal.z, pl.constant); const e = cam.projectionMatrix.elements; q.set((Math.sign(c4.x) + e[8]) / e[0], (Math.sign(c4.y) + e[9]) / e[5], -1, (1 + e[10]) / e[14]); c4.multiplyScalar(2 / c4.dot(q)); e[2] = c4.x; e[6] = c4.y; e[10] = c4.z + 1; e[14] = c4.w; cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert();
    const som = r.shadowMap.autoUpdate, reset = r.info.autoReset; r.shadowMap.autoUpdate = false; r.info.autoReset = false; r.setRenderTarget(alvo); r.clear(); r.render(cena, cam); r.setRenderTarget(null); r.shadowMap.autoUpdate = som; r.info.autoReset = reset; } };
}
// distância até a margem (0 na beira, 1 a 5 m dela), pintada em traços cada vez mais finos: o raso clareia, mostra o fundo e a linha da água não fica recortada
const QUADRO = [-70, -115, 650, 170]; // x, z, largura, altura
function texturaDaBeira(AGUA, QUADRO) { const [x0, z0, w, h] = QUADRO, k = 2048 / w, c = document.createElement('canvas'); c.width = 2048; c.height = Math.round(h * k); const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.setTransform(k, 0, 0, k, -x0 * k, -z0 * k); g.lineJoin = 'round'; g.beginPath(); AGUA.forEach(([x, z], i) => (i ? g.lineTo(x, z) : g.moveTo(x, z))); g.closePath(); for (let d = 25; d >= 0; d--) { const v = Math.round(d / 25 * 255); g.strokeStyle = `rgb(${v},${v},${v})`; g.lineWidth = Math.max(0.3, d / 25 * 10); g.stroke(); } const t = new THREE.CanvasTexture(c); t.flipY = false; t.colorSpace = THREE.NoColorSpace; t.generateMipmaps = false; t.minFilter = THREE.LinearFilter; return t; }
// a água de um lago: contorno, altura e o quadro da imagem da beira. O lago a oeste da ponte (lago-oeste.js) usa a mesma, com espelho próprio
export function criarAgua({ contorno, folga = fora(contorno, 1.2), y, quadro: QUADRO, uTempo, ambiente, nivel, perto, nome = 'água' }) {
  const n = ondas(), E = criarEspelho(nivel, y, perto), agua = new THREE.Mesh(new THREE.ShapeGeometry(forma(folga)).rotateX(-Math.PI / 2).translate(0, y, 0), new THREE.MeshStandardMaterial({ color: 0x33565a /* verde-azulada escura, medida no satélite de 2026: 52, 79, 83 */, roughness: 0.16, normalMap: n, normalScale: new THREE.Vector2(0.09, 0.09), envMap: ambiente, envMapIntensity: 0, transparent: true }));
  agua.material.onBeforeCompile = (s) => { Object.assign(s.uniforms, { uDia: DIA, tEspelho: { value: E.alvo.texture }, uEspelho: { value: E.mat }, tBeira: { value: texturaDaBeira(contorno, QUADRO) }, uT: uTempo });
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vMundo; varying vec4 vEsp; uniform mat4 uEspelho;').replace('#include <project_vertex>', '#include <project_vertex>\nvMundo = (modelMatrix * vec4(transformed, 1.0)).xyz; vEsp = uEspelho * vec4(vMundo, 1.0);');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uDia, uT; uniform sampler2D tEspelho, tBeira; varying vec3 vMundo; varying vec4 vEsp;')
      .replace('#include <normal_fragment_maps>', THREE.ShaderChunk.normal_fragment_maps.replaceAll('texture2D( normalMap, vNormalMapUv ).xyz', '( texture2D( normalMap, vNormalMapUv ).xyz * 0.5 + texture2D( normalMap, mat2( 0.36, -0.21, 0.21, 0.36 ) * vNormalMapUv ).xyz * 0.5 )'))
      .replace('#include <opaque_fragment>', `{ vec3 ao = cameraPosition - vMundo; float longe = length(ao), alto = max(0.0, ao.y / longe), fundo = texture2D(tBeira, (vMundo.xz - vec2(${QUADRO[0]}.0, ${QUADRO[1]}.0)) / vec2(${QUADRO[2]}.0, ${QUADRO[3]}.0)).r;
        // ondas de três tamanhos; de longe elas achatam e a imagem fica borrada em pé, como em lago de verdade
        vec2 o = (texture2D(normalMap, vMundo.xz * 0.16 + uT * vec2(0.011, 0.007)).xy + texture2D(normalMap, vMundo.zx * 0.047 - uT * vec2(0.006, 0.004)).xy + texture2D(normalMap, vMundo.xz * 0.013 + uT * 0.002).xy - 1.5) * 2.0;
        float vento = smoothstep(0.35, 0.75, texture2D(normalMap, vMundo.xz * 0.0045 + 0.3 + uT * 0.0006).x), forca = (0.45 + 0.75 * vento) * smoothstep(0.0, 0.5, fundo + 0.15);
        vec2 uvE = vEsp.xy / vEsp.w + vec2(o.x * 0.012, o.y * 0.036) * forca / (1.0 + longe * 0.02); float mip = 0.6 + 1.6 * vento;
        vec3 esp = ${nivel > 1 ? 'texture2D(tEspelho, uvE, mip + 0.4).rgb' : 'texture2D(tEspelho, uvE, mip).rgb * 0.5 + (texture2D(tEspelho, uvE + vec2(0.0, 0.012 * forca), mip + 0.8).rgb + texture2D(tEspelho, uvE - vec2(0.0, 0.012 * forca), mip + 0.8).rgb) * 0.25'};
        esp *= vec3(0.86, 0.97, 0.98) / (1.0 + 1.1 * dot(esp, vec3(0.2126, 0.7152, 0.0722))); // a nuvem branca não apaga a cor da água; a copa escura quase não muda
        float F = 0.03 + 0.74 * pow(1.0 - clamp(alto + (o.x + o.y) * 0.05 * forca, 0.0, 1.0), 4.2); // de cima vê-se a cor da água; de olhar raso, a outra margem
        vec3 cor = totalDiffuse;
        #if NUM_DIR_LIGHTS > 0
        cor = totalDiffuse * 0.35 + 0.65 * (reflectedLight.indirectDiffuse + diffuseColor.rgb * RECIPROCAL_PI * directionalLights[0].color * max(0.0, dot(normal, directionalLights[0].direction))); // na água turva a sombra é fraca
        #endif
        vec3 corpo = mix(cor, cor * vec3(1.45, 1.25, 0.85), 1.0 - smoothstep(0.05, 0.6, fundo)); // no raso o barro clareia
        outgoingLight = corpo * (1.0 - F) + esp * F + min(reflectedLight.directSpecular, vec3(0.9)) * 0.55 * uDia; diffuseColor.a = smoothstep(0.0, 0.16, fundo) * 0.45 + smoothstep(0.1, 0.42, fundo) * 0.55; }\n#include <opaque_fragment>`); };
  agua.receiveShadow = true; agua.name = nome; agua.userData.alvo = E.alvo; agua.onBeforeRender = (r, cena, c) => { n.offset.set(uTempo.value * 0.004, uTempo.value * 0.0024); E.faz(r, cena, c); }; return agua;
}
export function criarLago(uTempo, ambiente, nivel = 0) {
  const g = new THREE.Group(); g.name = 'lago'; g.add(criarAgua({ contorno: AGUA, y: NIVEL_LAGO, quadro: QUADRO, uTempo, ambiente, nivel }));
  // plantas aquáticas: a mancha da margem de lá e a da margem de cá, na frente do campo (foto de drone)
for (const [P, k] of [[PLANTAS, 50], [PLANTAS_SUL, 40]]) g.add(tapete(liso([...P, P[0]], k)));
  g.userData.terras = [new THREE.ShapeGeometry(forma(fora(AGUA, 0.7))).rotateX(-Math.PI / 2).translate(0, NIVEL_LAGO - 1, 0).toNonIndexed()]; return g;
}
