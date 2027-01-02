// Show de drones de luz ao lado da pista de aeromodelismo (lugar escolhido pelo dono, 01/01/2027; refeito no mesmo dia, a pedido dele, no nível dos grandes shows de drones: milhares de luzes, figuras cheias e fogos). Desenho nosso.
// Aqui ficam o programa, o voo e as luzes; os desenhos estão em drones-figuras.js e os fogos em fogosDoShow.js. Quem põe cada luz no lugar é a placa de vídeo: o processador só diz em que segundo do show estamos.
import * as THREE from 'three';
import { passa, telaCerta } from './pontosDeLuz.js';
import { FIGURAS, MEXE, acaso, montar } from './drones-figuras.js';
import { criarFogos } from './fogosDoShow.js';

const mix = (a, b, t) => a + (b - a) * t;
export const QUANTOS = [9000, 6000, 2400], CENTRO = [700, 53, -96] /* em cima da ponta da lagoa, 110 m ao norte do meio da pista: quem está nela, na Rua da Alça ou no lago antigo vê a figura inteira de frente */, CAMPO = [664, 6], RUMO = [0.169, 0.986] /* de onde levantam voo, em fileiras ao longo da pista */, ESCALA = 39, MENOR = 16 /* em tela estreita a figura encolhe até aqui */; // luzes por nível; meio do desenho; campo de pouso; metros por unidade do desenho (que vai de uns −1,6 a 1,6 na largura e de −0,9 a 1 na altura)
// ─── o programa: figura, segundos parado nela, quanto de fogos (0 a 1), cor do clarão no céu. Entre uma e outra, PASSA segundos ───
export const SOBE = 12, PASSA = 5, DESCE = 11, ESPERA = 75, PRIMEIRO = 10, PROGRAMA = [['letreiro', 13, 0.4, 0x18b850], ['ipe', 14, 0, 0xff3a90], ['beijaflor', 12, 0, 0x18c0a0], ['capivaras', 15, 0, 0xff8a20], ['arara', 10, 0, 0xff5a20], ['borboletas', 12, 0, 0x4060ff], ['flor', 12, 0, 0xffa030], ['final', 20, 1, 0x30c070]];
export const DURA = SOBE + PROGRAMA.reduce((s, [, t]) => s + t, 0) + PASSA * (PROGRAMA.length - 1) + DESCE;
/** em que ponto do show está o segundo t: [figura de onde vem, figura para onde vai, quanto já foi (0 a 1), segundos na figura nova]; −1 = no chão */
export function momento(t) {
  if (t < 0 || t >= DURA) return [-1, -1, 1, 0]; if (t < SOBE) return [-1, 0, t / SOBE, t - SOBE]; let s = SOBE;
  for (let i = 0; i < PROGRAMA.length; i++) { const d = PROGRAMA[i][1]; if (t < s + d) return [i, i, 1, t - s]; s += d; if (i < PROGRAMA.length - 1) { if (t < s + PASSA) return [i, i + 1, (t - s) / PASSA, t - s - PASSA]; s += PASSA; } }
  return [PROGRAMA.length - 1, -1, (t - s) / DESCE, 0];
}
/** metros por unidade para a figura caber na largura da tela de quem está a d metros (celular em pé vê só uma fatia do céu) */
export const cabe = (d, fov, aspecto) => Math.max(MENOR, Math.min(ESCALA, 2 * d * Math.tan(fov * Math.PI / 360) * aspecto / 3.7)); // 3,7 = a figura mais larga (o final) com folga
/** onde a luz i de n descansa no gramado: VAGAS lugares em fileiras, com uma pilha de luzes em cada um (elas sobem uma atrás da outra, como um fio) */
export const VAGAS = 220, pouso = (i) => { const k = i % VAGAS, col = 20, a = (k % col - (col - 1) / 2) * 1.7, b = (Math.floor(k / col) - (VAGAS / col - 1) / 2) * 1.4; return [CAMPO[0] + RUMO[0] * a - RUMO[1] * b, CAMPO[1] + RUMO[1] * a + RUMO[0] * b]; };

const VERTICE = (halo) => /* glsl */`attribute vec4 de, deC, para, paraC; attribute vec3 seu; uniform vec4 uCena, uTempo; uniform vec3 uCentro; uniform vec2 uR; uniform float uAlto, uF, uMin, uE; varying vec3 vC; ${MEXE}
  // lugar no mundo e força da luz na cena: cena < 0 = no gramado
  vec4 mundo(vec4 a, float e, float cena, float t) { if (cena < 0.0) return vec4(a.xyz, 0.16 + 0.14 * sin(t * 3.0 + seu.x * 30.0)); vec4 q = onde(a, e, cena, t); return vec4(uCentro + (vec3(uR.x, 0.0, uR.y) * q.x + vec3(0.0, 1.0, 0.0) * q.y + vec3(-uR.y, 0.0, uR.x) * q.z) * uE, q.w); }
  void main() { vec4 p = mundo(de, deC.w, uCena.x, uTempo.x); vec3 c = deC.rgb * p.w, lugar = p.xyz;
    if (uCena.z < 1.0) { float a = seu.x * 0.4, m = smoothstep(a, a + 0.6, uCena.z), ar = sin(m * 3.14159); vec4 q = mundo(para, paraC.w, uCena.y, uTempo.y); bool sobe = uCena.x < 0.0, desce = uCena.y < 0.0; float lado = sobe ? sqrt(m) : desce ? 1.0 - sqrt(1.0 - m) : m;
      lugar = vec3(mix(p.x, q.x, lado), mix(p.y, q.y, m), mix(p.z, q.z, lado)); if (!sobe && !desce) lugar += (seu - 0.5) * vec3(16.0, 11.0, 16.0) * ar; else lugar += (seu - 0.5) * vec3(7.0, 3.0, 7.0) * ar;
      c = mix(c, paraC.rgb * q.w, smoothstep(0.35, 0.9, m)); c = mix(c, vec3(0.3, 0.55, 1.0) * 0.7, 0.6 * ar); }
    c *= 0.9 + 0.1 * sin(uTempo.z * 5.0 + seu.y * 40.0); vec4 v = viewMatrix * vec4(lugar, 1.0); float d = max(0.1, -v.z); ${halo ? `
    float q = 7.5 * uE / ${ESCALA.toFixed(1)} * projectionMatrix[1][1] * uAlto * 0.5 / d; vC = c * uF * 0.1 * clamp(q / 8.0, 0.0, 1.0); gl_PointSize = clamp(q, 1.0, uAlto * 0.13);` : `
    float q = (0.35 + 0.6 * uE / ${ESCALA.toFixed(1)}) * projectionMatrix[1][1] * uAlto * 0.5 / d, m = uMin * uAlto / 720.0; vC = c * uF * mix(0.45, 1.0, smoothstep(0.1, 1.0, q / m)); gl_PointSize = clamp(q, m, max(m, uAlto * 0.016));`}
    gl_Position = projectionMatrix * v; if (uF < 0.004${halo ? ' || uCena.x < 0.0 && uCena.z < 0.2' : ''}) gl_Position = vec4(2.0, 2.0, 2.0, 1.0); }`;
const MIOLO = 'varying vec3 vC; void main() { float r = length(gl_PointCoord - 0.5) * 2.0; if (r > 1.0) discard; float halo = (1.0 - r) * (1.0 - r) * 0.7, meio = 1.0 - smoothstep(0.12, 0.5, r), f = max(vC.r, max(vC.g, vC.b)); gl_FragColor = vec4(vC * (halo + meio * 0.75) + mix(vC, vec3(f), 0.55) * meio * 0.5, 1.0); }', NEVOA = 'varying vec3 vC; void main() { float r = length(gl_PointCoord - 0.5) * 2.0; if (r > 1.0) discard; float k = 1.0 - r; gl_FragColor = vec4(vC * k * k, 1.0); }';

export function criarDrones({ nivel = 0, camadas = [], alto = () => 0, ano = new Date().getFullYear() }) {
  const n = QUANTOS[nivel], g = new THREE.Group(), geo = new THREE.BufferGeometry(), geoH = new THREE.BufferGeometry(), at = (v, t) => new THREE.BufferAttribute(v, t); g.name = 'show de drones';
  const chao = { a: at(new Float32Array(n * 4), 4), c: at(new Float32Array(n * 4), 4) }, seu = new Float32Array(n * 3); for (let i = 0; i < n; i++) { const [x, z] = pouso(i); chao.a.setXYZW(i, x, alto(x, z) + 0.25, z, 0); chao.c.setXYZW(i, 0.62, 0.85, 1, 0); seu.set([(Math.floor(i / VAGAS) / (n / VAGAS)) * 0.75 + acaso(i, 7) * 0.25, acaso(i, 8), acaso(i, 9)], i * 3); }
  // para o processador não parar: uma figura montada por vez, só quando a noite chega
  const prontas = new Map(), figura = (k) => { if (k < 0) return chao; let f = prontas.get(k); if (!f) { const M = montar(FIGURAS[PROGRAMA[k][0]](ano), n); prontas.set(k, f = { a: at(M.a, 4), c: at(M.c, 4) }); } return f; };
  const u = { uCena: { value: new THREE.Vector4(-1, -1, 1, 0) }, uTempo: { value: new THREE.Vector4() }, uCentro: { value: new THREE.Vector3(...CENTRO) }, uR: { value: new THREE.Vector2(1, 0) }, uAlto: { value: 720 }, uF: { value: 0 }, uMin: { value: [2.3, 2.5, 3][nivel] }, uE: { value: ESCALA } };
  geo.setAttribute('position', chao.a); geo.setAttribute('seu', at(seu, 3)); geoH.setAttribute('position', chao.a); geoH.setAttribute('seu', geo.attributes.seu); const SALTO = [11, 13, 0][nivel]; if (SALTO) geoH.setIndex(Array.from({ length: Math.floor(n / SALTO) }, (_, i) => i * SALTO));
  const faz = (G, halo) => { const o = new THREE.Points(G, new THREE.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, vertexShader: VERTICE(halo), fragmentShader: halo ? NEVOA : MIOLO })); o.name = halo ? 'brilho dos drones' : 'drones de luz'; o.frustumCulled = false; o.renderOrder = halo ? 3 : 5; o.onBeforeRender = telaCerta(u.uAlto); for (const c of camadas) o.layers.enable(c); g.add(o); return o; };
  const luzes = faz(geo, false), brilho = SALTO ? faz(geoH, true) : null, usa = (nome, k) => { const f = figura(k); for (const G of brilho ? [geo, geoH] : [geo]) { G.setAttribute(nome, f.a); G.setAttribute(nome + 'C', f.c); } }; usa('de', -1); usa('para', -1);
  // clarão no céu atrás das figuras, como a fumaça iluminada pelos fogos
  const uCeu = { uCor: { value: new THREE.Vector3() } }, ceu = new THREE.Mesh(new THREE.PlaneGeometry(ESCALA * 7.4, ESCALA * 4.6), new THREE.ShaderMaterial({ uniforms: uCeu, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, vertexShader: 'varying vec2 vU; void main() { vU = uv * 2.0 - 1.0; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', fragmentShader: 'uniform vec3 uCor; varying vec2 vU; void main() { float k = max(0.0, 1.0 - length(vU)); gl_FragColor = vec4(uCor * k * k * (0.75 + 0.25 * sin(vU.x * 5.0 + 1.0) * cos(vU.y * 4.0)), 1.0); }' })); ceu.name = 'clarão do show'; ceu.renderOrder = 2; ceu.frustumCulled = false; for (const c of camadas) ceu.layers.enable(c); g.add(ceu);
  const fogos = criarFogos({ nivel, camadas, centro: u.uCentro, uE: u.uE, escala: ESCALA, uR: u.uR, uAlto: u.uAlto }); g.add(fogos.o); g.visible = false;
  let t = -PRIMEIRO, rumo = null, tocou = false, vezes = 0, de0 = -2, para0 = -2, forcaFogo = 0; const corCeu = new THREE.Color(), alvoCeu = new THREE.Color();
  const api = { g, luzes, fogos, get t() { return t; }, get noAr() { return t >= 0 && t < DURA; }, /** para o som: onde e quão forte estão os fogos */ x: CENTRO[0], z: CENTRO[2], get estouro() { return g.visible ? forcaFogo : 0; }, /** para conferir: pula para o segundo s do show */ vai(s) { t = s; }, /** chamada quando eles levantam voo: (quantas vezes já houve show nesta noite) */ comecou: null,
    atualizar(dt, noite, cam) {
      const f = passa(0.66, 0.9, noite); u.uF.value = f; g.visible = f > 0.004; if (!g.visible) { t = -PRIMEIRO; tocou = false; vezes = 0; forcaFogo = 0; return; } if (noite > 0.93 || t >= 0) t += dt; if (t >= DURA) { t = -ESPERA; tocou = false; } if (t >= 0 && !tocou) { tocou = true; api.comecou?.(vezes++); }
      if (t < 0) for (let k = 0; k < PROGRAMA.length; k++) if (!prontas.has(k)) { figura(k); break; }
      // a figura fica de frente para quem olha, virando devagar
      { const dx = cam.position.x - CENTRO[0], dz = cam.position.z - CENTRO[2], d = Math.hypot(dx, dz); if (d > 20 || rumo === null) { const a = Math.atan2(dx, dz); if (rumo === null || t < 1) rumo = a; else { const v = Math.atan2(Math.sin(a - rumo), Math.cos(a - rumo)); rumo += Math.max(-0.5 * dt, Math.min(0.5 * dt, v)); } } u.uR.value.set(Math.cos(rumo), -Math.sin(rumo)); const E = cabe(d, cam.fov, cam.aspect); u.uE.value += (E - u.uE.value) * (t < 1 ? 1 : Math.min(1, dt * 0.8)); u.uCentro.value.y = CENTRO[1] - (ESCALA - u.uE.value) * 0.55; }
      const [de, para, k, s] = momento(t); if (de !== de0) { usa('de', de); de0 = de; } if (para !== para0) { usa('para', para); para0 = para; } u.uCena.value.set(de, para, de === para ? 1 : k, 0); u.uTempo.value.set(de < 0 ? t : de === para ? s : PROGRAMA[de][1] + k * (para < 0 ? DESCE : PASSA), para < 0 ? t : s, t, 0);
      const na = t < 0 || t >= DURA ? null : PROGRAMA[para < 0 ? de : para], quanto = !na || para < 0 ? 0 : de === para ? 1 : de < 0 ? Math.max(0, k * 3 - 2) : k; forcaFogo += ((na ? na[2] * quanto : 0) - forcaFogo) * Math.min(1, dt * 1.6); alvoCeu.setHex(na ? na[3] : 0, THREE.LinearSRGBColorSpace).multiplyScalar(na ? 0.23 * quanto * (1 + 0.5 * forcaFogo) : 0); corCeu.lerp(alvoCeu, Math.min(1, dt * 1.2)); uCeu.uCor.value.set(corCeu.r, corCeu.g, corCeu.b).multiplyScalar(f);
      ceu.visible = corCeu.r + corCeu.g + corCeu.b > 0.004; ceu.position.set(CENTRO[0] - Math.sin(rumo) * 45, u.uCentro.value.y - 6, CENTRO[2] - Math.cos(rumo) * 45); ceu.scale.setScalar(u.uE.value / ESCALA); ceu.rotation.y = rumo; fogos.atualizar(dt, forcaFogo * f);
    } };
  return api;
}
