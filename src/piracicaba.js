// Maratona de Piracicaba: os pontos da cidade ao lado da prova. Engenho Central (src/engenho.js), Barcos do Divino no rio, bonecos
// pescadores na margem, carro da pamonha e pedalinhos no lago do Parque da Rua do Porto. Só cenário: tudo além de 8 m do eixo da prova,
// não é obstáculo, não dá ponto nem muda a corrida. Cada um mostra um recado curto, uma vez, depois de aparecer.
// Lugares por latitude e longitude (valem no 5K e no 10K). Fatos e fontes: docs/auditoria-ruas/MARATONA-PIRACICABA.md.
import * as THREE from 'three';
import { juntar } from './americanaModelos.js';
import { geometriaPedalinho } from './campinasModelos.js';
import { criarEngenho, dentroDoEngenho, lugaresDoEngenho } from './engenho.js';

// `onde` = ponto da prova ao lado do item; `lado` 1 = direita; `limpo` = [m antes, m depois] sem torcida nem árvore na `faixa` (m do eixo)
export const ITENS = {
  engenho: { onde: [-22.718777, -47.655596], lado: -1, limpo: [95, 72], faixa: [7.4, 13], ver: 470, antes: 95, recado: '🏭 Engenho Central: história do açúcar desde 1881' },
  barcos: { onde: [-22.718302, -47.654676], lado: 1, limpo: [262, 60], faixa: [7.4, 20], ver: 330, antes: 62, recado: '🕊️ Festa do Divino: o encontro dos barcos no rio' },
  bonecos: { onde: [-22.720921, -47.655031], lado: 1, limpo: [0, 0], faixa: [7.4, 14], ver: 420, antes: 42, recado: '🎣 Os bonecos pescadores não tiram o olho do rio' },
  pamonha: { onde: [-22.727913, -47.663194], lado: -1, limpo: [62, 8], faixa: [7.4, 17], ver: 260, antes: 62, recado: '🌽 Olha a pamonha! Feita agora, quentinha!' },
  pedalinhos: { onde: [-22.726566, -47.662789], lado: 1, limpo: [60, 25], faixa: [7.4, 18], ver: 420, antes: 45, recado: '🦢 Os pedalinhos do lago vieram torcer' }
};
// cada grupo de bonecos: ponto da prova e afastamento (m, à direita)
export const BONECOS = [{ onde: [-22.720921, -47.655031], d: 11.6, tipo: 0 }, { onde: [-22.721987, -47.655605], d: 11.8, tipo: 1 }, { onde: [-22.722814, -47.655999], d: 11.4, tipo: 2 }, { onde: [-22.723284, -47.65629], d: 11.8, tipo: 0 }, { onde: [-22.723674, -47.656536], d: 11.6, tipo: 1 }];
export const LIMPO_BONECOS = [48, 6]; // sem torcida na frente de cada grupo
// barcos: caminho no rio e metros da prova (em relação à ponte) em que passam por cada ponto
export const BARCOS = [
  { em: [-310, -270, -230, -185, -20], por: [[-22.719485, -47.655709], [-22.719240, -47.655455], [-22.718906, -47.655124], [-22.718679, -47.654920], [-22.718462, -47.654550]], cor: 0 },
  { em: [-310, -270, -230, -185, -20], por: [[-22.719593, -47.655816], [-22.719340, -47.655572], [-22.718987, -47.655241], [-22.718779, -47.655037], [-22.718498, -47.654686]], cor: 1 },
  { em: [-95, -65, -35, -15], por: [[-22.717739, -47.654618], [-22.717874, -47.654628], [-22.718055, -47.654618], [-22.718236, -47.654530]], cor: 2 },
  { em: [-95, -65, -35, -15], por: [[-22.717639, -47.654462], [-22.717784, -47.654511], [-22.717956, -47.654491], [-22.718182, -47.654384]], cor: 3 }
];
export const NA_AGUA = [ // pedalinhos: centro no lago, raio da volta (m) e quem leva gente
  { onde: [-22.727214, -47.661693], r: 5, gente: true }, { onde: [-22.727166, -47.661289], r: 3 }, { onde: [-22.727428, -47.665279], r: 6, gente: true }, { onde: [-22.727035, -47.665295], r: 4 },
  { onde: [-22.72712, -47.664811], r: 4, gente: true }, { onde: [-22.727137, -47.663728], r: 4, gente: true }, { onde: [-22.727239, -47.663504], r: 6 }, { onde: [-22.727027, -47.662884], r: 6, gente: true },
  { onde: [-22.727026, -47.662689], r: 5 }, { onde: [-22.726894, -47.662234], r: 5, gente: true }, { onde: [-22.726922, -47.661832], r: 7 }, { onde: [-22.726798, -47.661411], r: 4 }
];
export const ESCALA_PEDALINHO = 1.45, CALADO = 0.02;

// ─── peças ───
const CX = new THREE.BoxGeometry(1, 1, 1), CIL = new THREE.CylinderGeometry(1, 1, 1, 12), CIL6 = new THREE.CylinderGeometry(1, 1, 1, 6), BOLA = new THREE.SphereGeometry(1, 14, 10), BOLINHA = new THREE.SphereGeometry(1, 8, 6), CONE = new THREE.ConeGeometry(1, 1, 7);
const COPA = new THREE.CylinderGeometry(0.78, 1, 1, 14), CORNETA = new THREE.CylinderGeometry(1, 0.28, 1, 16, 1, true), RISO = new THREE.TorusGeometry(1, 0.14, 5, 10, Math.PI);
const cx = (cor, x, y, z, a, b, c, r) => [CX, cor, [x, y, z], [a, b, c], r], cil = (cor, x, y, z, r, h, rot, g = CIL) => [g, cor, [x, y, z], [r, h, r], rot], bola = (cor, x, y, z, a, b = a, c = a, g = BOLA) => [g, cor, [x, y, z], [a, b, c]];
const _u = new THREE.Vector3(), _y = new THREE.Vector3(0, 1, 0), _e = new THREE.Euler(), _q = new THREE.Quaternion();
function entre(cor, a, b, raio, geo = CIL) { _u.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]); const L = _u.length(); _e.setFromQuaternion(_q.setFromUnitVectors(_y, _u.normalize())); return [geo, cor, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], [raio, L, raio], [_e.x, _e.y, _e.z]]; }

// boneco de pano com chapéu de palha (frente +z). pose: 'pe', 'acena' ou 'sentado'
export function pecasDoBoneco({ pose = 'pe', camisa = 0xc8443a, lista = 0xf0e2c4, calca = 0x35507c, pano = 0xe7c79c, fita = 0xb8352f, vara = true } = {}) {
  const PALHA = 0xdcb75e, PALHA2 = 0xc99f45, BOTA = 0x4a3527, p = [], S = pose === 'sentado', q = S ? 0.56 : 0.9, T = q + 0.33, H = q + 0.94;
  for (const l of [-1, 1]) {
    const j = S ? [l * 0.17, 0.55, 0.46] : [l * 0.13, 0.48, 0.03], pe = S ? [l * 0.18, 0.12, 0.5] : [l * 0.15, 0.1, 0];
    p.push(entre(calca, [l * 0.12, q, 0], j, 0.115), bola(calca, ...j, 0.118, 0.118, 0.118, BOLINHA), entre(calca, j, pe, 0.105), bola(BOTA, pe[0], 0.075, pe[2] + 0.07, 0.1, 0.08, 0.17, BOLINHA));
  }
  p.push(bola(calca, 0, q, 0, 0.24, 0.17, 0.19), bola(camisa, 0, T, 0, 0.28, 0.36, 0.21), bola(camisa, 0, T + 0.2, 0, 0.27, 0.17, 0.18)); // barriga de estopa
  for (const [y, r] of [[-0.12, 0.272], [0.02, 0.284], [0.16, 0.268]]) p.push([CIL, lista, [0, T + y, 0], [r, 0.035, r * 0.77]]); // listras
  p.push(cil(fita, 0, T + 0.36, 0, 0.13, 0.09), bola(fita, 0, T + 0.29, 0.165, 0.055, 0.1, 0.022, BOLINHA)); // lenço no pescoço
  const maos = { pe: [[-0.3, q + 0.12, 0.34], [0.3, q + 0.2, 0.36]], acena: [[-0.3, q + 0.12, 0.34], [0.5, H + 0.36, 0.1]], sentado: [[-0.2, q + 0.22, 0.44], [0.2, q + 0.26, 0.46]] }[pose];
  maos.forEach((m, i) => { const l = i ? 1 : -1, o = [l * 0.26, T + 0.24, 0], c = i && pose === 'acena' ? [0.5, T + 0.3, 0.06] : [l * 0.38, T + 0.02, 0.1];
    p.push(entre(camisa, o, c, 0.085), bola(camisa, ...c, 0.088, 0.088, 0.088, BOLINHA), entre(camisa, c, m, 0.078)); for (let k = 0; k < 5; k++) { const a = k * 1.256; _u.set(m[0] - c[0], m[1] - c[1], m[2] - c[2]).normalize(); p.push(entre(k % 2 ? PALHA : PALHA2, m, [m[0] + _u.x * 0.15 + Math.cos(a) * 0.05, m[1] + _u.y * 0.15 + Math.sin(a) * 0.05, m[2] + _u.z * 0.15 + Math.sin(a) * 0.03], 0.03, CONE)); } });
  p.push(bola(pano, 0, H, 0, 0.215, 0.235, 0.205)); // cabeça: olhos de botão, bochecha, nariz e riso costurado
  for (const l of [-1, 1]) p.push(cil(0x1d1a18, l * 0.08, H + 0.045, 0.186, 0.032, 0.03, [Math.PI / 2 - 0.05, 0, 0], CIL), bola(0xffffff, l * 0.08 + 0.011, H + 0.058, 0.203, 0.009, 0.009, 0.006, BOLINHA), bola(0xe58a78, l * 0.125, H - 0.045, 0.158, 0.04, 0.03, 0.02, BOLINHA));
  p.push(bola(0xd59a72, 0, H - 0.005, 0.212, 0.032, 0.03, 0.03, BOLINHA), [RISO, 0x8c2f26, [0, H - 0.065, 0.182], [0.085, 0.07, 0.1], [0.25, 0, Math.PI]]);
  for (let k = 0; k < 9; k++) { const a = Math.PI * (0.62 + k * 0.2); p.push(entre(k % 2 ? PALHA : PALHA2, [Math.sin(a) * 0.17, H + 0.13, Math.cos(a) * 0.16], [Math.sin(a) * 0.27, H - 0.06, Math.cos(a) * 0.25], 0.045, CONE)); } // cabelo de palha
  p.push([CIL, PALHA, [0, H + 0.145, 0], [0.4, 0.03, 0.4], [-0.08, 0, 0.04]], [CIL, PALHA2, [0, H + 0.13, 0], [0.33, 0.03, 0.33], [-0.08, 0, 0.04]], [COPA, PALHA, [0, H + 0.24, 0], [0.225, 0.18, 0.225], [-0.08, 0, 0.04]], [CIL, fita, [0, H + 0.185, 0], [0.228, 0.05, 0.228], [-0.08, 0, 0.04]]);
  if (vara) { const m = maos[pose === 'acena' ? 0 : 1], b = [m[0] + 0.04, m[1] + 0.02, m[2]], t = [m[0] + 0.3, m[1] + 1.75, m[2] + 2.5]; p.push(entre(0xb98a3f, [m[0] - 0.05, m[1] - 0.3, m[2] - 0.5], b, 0.026, CIL6), entre(0xcda258, b, t, 0.017, CIL6), entre(0xe9edf0, t, [t[0], 0.35, t[2] + 0.2], 0.006, CIL6), bola(0xe0362c, t[0], 0.5, t[2] + 0.19, 0.06, 0.08, 0.06, BOLINHA)); }
  if (S) p.push(cx(0x9c7344, 0, 0.24, -0.04, 0.56, 0.46, 0.46), cx(0x7a5630, 0, 0.13, 0.195, 0.58, 0.07, 0.02), cx(0x7a5630, 0, 0.34, 0.195, 0.58, 0.07, 0.02)); // caixote
  return p;
}
// peças postas em (x, z), giradas e aumentadas
function posta(pecas, x, z, giro, k = 1) { const c = Math.cos(giro), s = Math.sin(giro), Q = new THREE.Quaternion().setFromAxisAngle(_y, giro), a = new THREE.Quaternion(); return pecas.map(([g, cor, [px, py, pz], e, r = [0, 0, 0]]) => { _e.setFromQuaternion(a.setFromEuler(_e.set(...r)).premultiply(Q)); return [g, cor, [x + (px * c + pz * s) * k, py * k, z + (-px * s + pz * c) * k], e.map((v) => v * k), [_e.x, _e.y, _e.z]]; }); }
const balde = (x, z) => [[COPA, 0x5b8fb0, [x, 0.17, z], [0.2, 0.34, 0.2], [Math.PI, 0, 0]], cil(0x9fd0e0, x, 0.33, z, 0.18, 0.02), ...[0.5, 2.4].flatMap((a) => [entre(0xb9c4cc, [x, 0.25, z], [x + Math.cos(a) * 0.14, 0.58, z + Math.sin(a) * 0.14], 0.055, BOLINHA), entre(0x8b99a4, [x + Math.cos(a) * 0.13, 0.55, z + Math.sin(a) * 0.13], [x + Math.cos(a) * 0.17, 0.68, z + Math.sin(a) * 0.17], 0.07, CONE)])];
export const ESCALA_BONECO = 1.5;
export const CENAS = [ // três cenas diferentes; frente +z
  [[{ pose: 'sentado', camisa: 0xc8443a, calca: 0x35507c, fita: 0x2c6a4b }, -1.5, 0, 0.35], [{ pose: 'acena', camisa: 0xe8b33a, lista: 0xb5642a, calca: 0x5a4632, pano: 0xc89566, fita: 0xb8352f }, 0.1, 0.5, -0.1], [{ pose: 'pe', camisa: 0x3f7f9c, calca: 0x6a5a44, pano: 0xedd3ae, fita: 0xe0a92c }, 1.7, -0.2, -0.35]],
  [[{ pose: 'pe', camisa: 0x4d8a4a, lista: 0xf0d35c, calca: 0x3b4660, pano: 0xa87650, fita: 0xc8443a }, -1.5, 0.1, 0.3], [{ pose: 'sentado', camisa: 0x7a5aa0, calca: 0x54483a, pano: 0xe7c79c, fita: 0xe8b33a }, 0.1, 0.2, 0], [{ pose: 'acena', camisa: 0xd9693a, lista: 0xfbe8c8, calca: 0x35507c, pano: 0xedd3ae, fita: 0x2f6fa8 }, 1.6, 0, -0.25]],
  [[{ pose: 'acena', camisa: 0x2f6fa8, calca: 0x6a4a34, pano: 0xe7c79c, fita: 0xb8352f }, -1.6, 0, 0.3], [{ pose: 'pe', camisa: 0xd8577a, lista: 0xffffff, calca: 0x3b4660, pano: 0xc89566, fita: 0x3f9a8c }, 0, 0.4, 0.05], [{ pose: 'sentado', camisa: 0xd6c9a8, lista: 0x8a5a3a, calca: 0x40563c, pano: 0x8a5f42, fita: 0xc8443a }, 1.6, 0.1, -0.3]]
].map((L) => () => juntar([...L.flatMap(([o, x, z, g]) => posta(pecasDoBoneco(o), x * ESCALA_BONECO, z * ESCALA_BONECO, g, ESCALA_BONECO)), ...balde(-0.9, 1.2), ...balde(1, 1.25)]));

// canoa comprida do Divino (proa em +x, linha d'água em y = 0): casco pintado, bancos, remos e o mastro da bandeira na proa
export const CANOA = { comp: 9.4, boca: 1.7, borda: 0.62, piso: 0.2, mastro: [3.1, 5.3] };
export function geometriaCanoa(casco = 0xf4f1ea, faixa = 0xc8202a, miolo = 0xb98b56) {
  const N = 14, pos = [], cor = [], c = new THREE.Color(), L = CANOA.comp / 2, B = CANOA.boca / 2, tri = (a, b, d, k) => { c.set(k); for (const p of [a, b, d]) { pos.push(...p); cor.push(c.r, c.g, c.b); } };
  const sec = (i, l, g) => { const t = -1 + 2 * i / N, b = B * Math.sqrt(Math.max(0, 1 - Math.abs(t) ** 2.8)), y = CANOA.borda + 0.62 * Math.abs(t) ** 3.2, f = -0.18 + 0.5 * Math.abs(t) ** 4; return [t * L, [y, y - 0.17, 0.12 + (y - 0.62) * 0.7, f][g], l * b * [1, 0.98, 0.84, 0.3][g]]; };
  const dentro = (i, l, g) => { const p = sec(i, l, [0, 2, 3][g]); return [p[0] * 0.975, p[1] + [0, 0.05, 0.24][g], p[2] * 0.92]; };
  for (let i = 0; i < N; i++) for (const l of [-1, 1]) {
    for (let g = 0; g < 3; g++) { const a = sec(i, l, g), b = sec(i + 1, l, g), d = sec(i + 1, l, g + 1), e = sec(i, l, g + 1), k = g ? casco : faixa; if (l > 0) { tri(a, e, d, k); tri(a, d, b, k); } else { tri(a, d, e, k); tri(a, b, d, k); } }
    for (let g = 0; g < 2; g++) { const a = dentro(i, l, g), b = dentro(i + 1, l, g), d = dentro(i + 1, l, g + 1), e = dentro(i, l, g + 1); if (l > 0) { tri(a, d, e, miolo); tri(a, b, d, miolo); } else { tri(a, e, d, miolo); tri(a, d, b, miolo); } }
    { const a = sec(i, l, 0), b = sec(i + 1, l, 0), d = dentro(i + 1, l, 0), e = dentro(i, l, 0); if (l > 0) { tri(a, b, d, 0xf0c64a); tri(a, d, e, 0xf0c64a); } else { tri(a, d, b, 0xf0c64a); tri(a, e, d, 0xf0c64a); } }
    const a = dentro(i, 1, 2), b = dentro(i + 1, 1, 2), d = dentro(i + 1, -1, 2), e = dentro(i, -1, 2); if (l > 0) { tri(a, b, d, miolo); tri(a, d, e, miolo); }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(cor, 3)); g.computeVertexNormals();
  const [mx, my] = CANOA.mastro, p = [cil(0xf7f3ea, mx, my / 2 + 0.2, 0, 0.045, my), bola(0xf0c64a, mx, my + 0.25, 0, 0.1)];
  for (const x of [-2.9, -1.4, 0.1, 1.6]) p.push(cx(0x8d6238, x, 0.46, 0, 0.3, 0.06, 1.35));
  for (const [x, l] of [[-2.2, 1], [-0.7, -1], [0.8, 1], [2.3, -1]]) { const a = [x + 0.25, 1.05, l * 0.45], b = [x - 0.75, -0.25, l * 2.3]; p.push(entre(0xd8b27a, a, b, 0.035, CIL6), [CX, faixa, [b[0] + 0.08, b[1] + 0.1, b[2] - l * 0.16], [0.24, 0.05, 0.62], [l * 0.6, 0, 0]]); }
  for (let k = 0; k < 9; k++) { const t = k / 8, x = mx - t * (mx + 4.1), y = my + 0.1 - t * (my - 1.5) - Math.sin(t * Math.PI) * 0.35; p.push([CONE, [0xc8202a, 0xffffff, 0xf0c64a][k % 3], [x, y - 0.14, 0], [0.14, 0.28, 0.03], [Math.PI, 0, 0]]); } // bandeirolas do mastro à popa
  const j = juntar(p), out = new THREE.BufferGeometry(); for (const k of ['position', 'normal', 'color']) { const a = g.attributes[k].array, b = j.attributes[k].array, v = new Float32Array(a.length + b.length); v.set(a); v.set(b, a.length); out.setAttribute(k, new THREE.BufferAttribute(v, 3)); }
  out.computeBoundingSphere(); return out;
}
// bandeira do Divino: pano vermelho ondulado com a pomba branca
export const geometriaBandeira = () => { const g = new THREE.PlaneGeometry(2.6, 1.85, 12, 1).translate(-1.36, 0, 0), P = g.attributes.position; for (let i = 0; i < P.count; i++) { const x = P.getX(i); P.setZ(i, Math.sin(x * 3) * 0.17 * Math.min(1, -x)); } g.computeVertexNormals(); return g; };
function telaDaBandeira() {
  if (typeof document === 'undefined') return null; const c = document.createElement('canvas'); c.width = 256; c.height = 184; const g = c.getContext('2d');
  g.fillStyle = '#c4161f'; g.fillRect(0, 0, 256, 184); g.strokeStyle = '#f2c84b'; g.lineWidth = 10; g.strokeRect(5, 5, 246, 174); g.lineWidth = 3; for (let k = 0; k < 12; k++) { const a = k / 12 * Math.PI * 2; g.beginPath(); g.moveTo(128 + Math.cos(a) * 58, 92 + Math.sin(a) * 50); g.lineTo(128 + Math.cos(a) * 76, 92 + Math.sin(a) * 66); g.stroke(); }
  g.fillStyle = '#fffdf6'; g.beginPath(); g.moveTo(128, 134); g.bezierCurveTo(112, 120, 113, 92, 128, 70); g.bezierCurveTo(143, 92, 144, 120, 128, 134); g.fill(); // corpo descendo
  for (const l of [-1, 1]) { g.beginPath(); g.moveTo(128 + l * 6, 86); g.bezierCurveTo(128 + l * 24, 48, 128 + l * 52, 46, 128 + l * 62, 60); g.bezierCurveTo(128 + l * 52, 72, 128 + l * 48, 92, 128 + l * 8, 116); g.fill(); }
  g.beginPath(); g.moveTo(128, 78); g.lineTo(112, 50); g.lineTo(128, 57); g.lineTo(144, 50); g.fill(); g.beginPath(); g.arc(128, 134, 10, 0, 7); g.fill(); g.fillStyle = '#f2a93b'; g.beginPath(); g.moveTo(123, 141); g.lineTo(133, 141); g.lineTo(128, 152); g.fill();
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
function placa(texto, fundo, letra, borda) {
  if (typeof document === 'undefined') return null; const c = document.createElement('canvas'); c.width = 512; c.height = 160; const g = c.getContext('2d'); g.fillStyle = fundo; g.fillRect(0, 0, 512, 160); g.strokeStyle = borda; g.lineWidth = 12; g.strokeRect(6, 6, 500, 148);
  g.fillStyle = letra; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '900 104px "Arial Black", Arial, sans-serif'; g.fillText(texto, 256, 88, 460); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
// milho gigante: sabugo com grãos e a palha aberta
export function geometriaMilho() {
  const g = new THREE.SphereGeometry(1, 20, 16).toNonIndexed(), P = g.attributes.position; for (let i = 0; i < P.count; i++) { const a = Math.atan2(P.getZ(i), P.getX(i)), y = P.getY(i), k = 1 + 0.07 * Math.sign(Math.sin(a * 10 + 0.01)) * Math.sign(Math.sin(y * 21)); P.setXYZ(i, P.getX(i) * 0.4 * k, y * 1.15, P.getZ(i) * 0.4 * k); } g.computeVertexNormals();
  const folha = new THREE.SphereGeometry(1, 7, 8, 0, 1.7, 0.35, Math.PI - 0.35).toNonIndexed(), p = [[g, 0xf6c42e, [0, 1.2, 0], [1, 1, 1]]]; for (let k = 0; k < 4; k++) p.push([folha, k % 2 ? 0x6fa53a : 0x86ba48, [0, 0.72, 0], [0.52, 0.95, 0.52], [0, k * 1.57, 0]]); p.push(cil(0x86ba48, 0, 0.02, 0, 0.13, 0.4)); return p;
}
// em cima da picape: suporte, dois alto-falantes de corneta, o milho gigante e o quadro da placa. y = 0 é o teto da cabine
const pecasDoTeto = () => [cx(0x3b4148, 0, 0.1, 0, 1.5, 0.08, 1.5), ...[-1, 1].flatMap((l) => [[CORNETA, 0xe4e7ea, [0.55, 0.42, l * 0.52], [0.36, 0.66, 0.36], [0, 0, -Math.PI / 2]], bola(0x59616a, 0.2, 0.42, l * 0.52, 0.14, 0.14, 0.14, BOLINHA), cil(0x3b4148, 0.35, 0.2, l * 0.52, 0.04, 0.3)]), ...posta(geometriaMilho(), -0.25, 0, 0, 1.05)];
// mesa com as pamonhas, a panela e os cestos de milho (frente −z = rua)
function pecasDaBanca() {
  const p = [cx(0xf4efe2, 0, 0.86, 0, 2.4, 0.06, 0.95), cx(0x3f8f3a, 0, 0.6, -0.47, 2.4, 0.5, 0.03), cx(0xf6c42e, 0, 0.4, -0.48, 2.4, 0.1, 0.03)]; for (const x of [-1.1, 1.1]) for (const z of [-0.4, 0.4]) p.push(cx(0x7a5630, x, 0.42, z, 0.07, 0.84, 0.07));
  for (const [n, y] of [[5, 0.98], [4, 1.13], [3, 1.28], [2, 1.43]]) for (let i = 0; i < n; i++) { const x = 0.55 + (i - (n - 1) / 2) * 0.24; p.push([BOLINHA, i % 2 ? 0xc7d46f : 0xb5c55f, [x, y, 0], [0.11, 0.1, 0.24]], cx(0x8a6a3a, x, y + 0.01, 0, 0.215, 0.2, 0.03)); }
  p.push(cil(0xdfe3e6, -0.65, 1.12, 0, 0.36, 0.46), cil(0xf0d98c, -0.65, 1.355, 0, 0.33, 0.02), cil(0xb9bfc5, -0.65, 1.3, 0, 0.375, 0.04));
  for (const x of [-1.75, 1.8]) { p.push([COPA, 0xb98a4a, [x, 0.24, -0.1], [0.4, 0.46, 0.4], [Math.PI, 0, 0]]); for (let k = 0; k < 7; k++) { const a = k * 0.9, r = k ? 0.2 : 0; p.push(entre(0xf6c42e, [x + Math.cos(a) * r, 0.4, -0.1 + Math.sin(a) * r], [x + Math.cos(a) * r * 1.6, 0.86, -0.1 + Math.sin(a) * r * 1.6], 0.075, BOLINHA), entre(0x6fa53a, [x + Math.cos(a) * r, 0.32, -0.1 + Math.sin(a) * r], [x + Math.cos(a + 0.4) * r * 1.8, 0.72, -0.1 + Math.sin(a + 0.4) * r * 1.8], 0.09, CONE)); } }
  return p;
}
// ponto do caminho do barco com o corredor a `ds` m da ponte
export function noCaminho(em, pts, ds) { let i = 0; while (i < em.length - 2 && ds > em[i + 1]) i++; const k = Math.max(0, Math.min(1, (ds - em[i]) / (em[i + 1] - em[i]))), a = pts[i], b = pts[i + 1]; return { x: a.x + (b.x - a.x) * k, z: a.z + (b.z - a.z) * k, rumo: Math.atan2(b.x - a.x, b.z - a.z) }; }

// em(s): ponto da pista { x, y, z, ang }; lugar(lat, lon) = { x, z }; passagens(lat, lon) = [{ s }]; chao / agua (x, z): alturas; prop(nome): modelo do jogo;
// `extras`: gente animada desenhada junto com a torcida (src/torcida.js)
export function criarPiracicaba({ scene, estado, em, lugar, passagens, chao, agua, aviso, avisoLivre = () => true, prop = () => null, tocar = () => {} }) {
  let els = null, lotes = null, grupo = null, t = 0, engenho = null; const soltar = [], gente = [];
  const guarda = (o) => { soltar.push(o); return o; }, M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), V = new THREE.Vector3(), UK = new THREE.Vector3();
  const noLado = (s, d) => { const p = em(s), x = p.x + Math.cos(p.ang) * d, z = p.z + Math.sin(p.ang) * d; return { x, z, y: chao(x, z), ang: p.ang, ruaY: p.y }; };

  // antes de montar o mundo: casas, árvores e torcida precisam saber
  function definir() {
    els = {};
    for (const [k, c] of Object.entries(ITENS)) els[k] = { k, c, ss: passagens(...c.onde).map((q) => q.s).sort((a, b) => a - b), dito: false, visto: false };
    lotes = lugaresDoEngenho(lugar); const janelas = [];
    for (const el of Object.values(els)) for (const s of el.ss) if (el.k !== 'bonecos') janelas.push([s - el.c.limpo[0], s + el.c.limpo[1], el.c.lado, ...el.c.faixa]);
    els.bonecos.grupos = BONECOS.map((b) => ({ ...b, ss: passagens(...b.onde).map((q) => q.s).sort((x, y) => x - y) })); for (const g of els.bonecos.grupos) for (const s of g.ss) janelas.push([s - LIMPO_BONECOS[0], s + LIMPO_BONECOS[1], 1, 7.4, 15]);
    els.janelas = janelas.map(([a, b, lado, d0, d1]) => { const fita = []; for (let s = a; s <= b; s += 5) fita.push(em(s)); const xs = fita.map((p) => p.x), zs = fita.map((p) => p.z); return { a, b, lado, d0, d1, fita, caixa: [Math.min(...xs) - 24, Math.max(...xs) + 24, Math.min(...zs) - 24, Math.max(...zs) + 24] }; });
    return els;
  }
  const semTorcida = (s, lado) => !!els && els.janelas.some((j) => j.lado === lado && s > j.a && s < j.b);
  const ocupa = (s, d, folga = 0) => !!els && els.janelas.some((j) => j.lado === Math.sign(d) && s > j.a && s < j.b && Math.abs(d) > j.d0 - folga && Math.abs(d) < j.d1 + folga);
  // árvore, casa ou prédio do mapa em cima de um galpão ou na frente de um item
  const noEngenho = (x, z, folga = 0) => !!lotes && dentroDoEngenho(lotes, x, z, folga);
  function ocupaPonto(x, z, folga = 0) {
    if (!els) return false; if (noEngenho(x, z, 1 + folga)) return true;
    for (const { lado, d0, d1, fita, caixa } of els.janelas) {
      if (x < caixa[0] || x > caixa[1] || z < caixa[2] || z > caixa[3]) continue; let m = null, dm = 1e9; for (const p of fita) { const d = (p.x - x) ** 2 + (p.z - z) ** 2; if (d < dm) { dm = d; m = p; } }
      const dx = x - m.x, dz = z - m.z, d = lado * (dx * Math.cos(m.ang) + dz * Math.sin(m.ang)), ao = Math.abs(dx * Math.sin(m.ang) - dz * Math.cos(m.ang)); if (ao < 6 && d > d0 - folga && d < d1 + folga) return true;
    }
    return false;
  }

  const ids = { f: ['f001', 'f006', 'f013', 'f014'], m: ['m019', 'm007', 'm012', 'm006'] };
  function pessoa(i, clipe, cor) { const g = i % 2 ? 'f' : 'm', id = ids[g][(i * 3 + 1) % 4], p = { id, g, m: new THREE.Matrix4(), clipe: `${g}_${clipe}`, vel: 0.85 + (i % 5) * 0.07, fase: (i * 0.37) % 1, cor: new THREE.Color(cor), perto: 1, ver: false }; gente.push(p); return p; }

  function montar() {
    desmontar(); if (!els) definir(); grupo = new THREE.Group(); grupo.name = 'piracicaba'; scene.add(grupo); const mat = guarda(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.78 }));
    const novo = (el, x, y, z) => { const g = new THREE.Group(); g.position.set(x, y, z); g.visible = false; grupo.add(g); el.g = g; return g; }, malha = (geo, m = mat, sombra = true) => { const o = new THREE.Mesh(guarda(geo), m); o.castShadow = sombra; o.receiveShadow = true; return o; };
    engenho = criarEngenho({ lugar, chao }); engenho.grupo.visible = false; grupo.add(engenho.grupo); els.engenho.g = engenho.grupo;
    { // bonecos: cada grupo é uma malha só
      const el = els.bonecos; novo(el, 0, 0, 0); el.grupos.forEach((b) => { if (!b.ss.length) return; const q = noLado(b.ss[0], b.d), o = malha((b.geo = CENAS[b.tipo]())); const rx = Math.cos(q.ang), rz = Math.sin(q.ang), fx = Math.sin(q.ang), fz = -Math.cos(q.ang); o.position.set(q.x, q.y, q.z); o.rotation.y = Math.atan2(rx * 0.42 - fx * 0.9, rz * 0.42 - fz * 0.9); el.g.add(o); b.o = o; });
    }
    { // carro da pamonha: a picape do jogo virada para quem vem, a banca na frente dela
      const el = els.pamonha, s = el.ss[0] ?? 0, q = noLado(s, -11.4), g = novo(el, q.x, q.y, q.z); g.rotation.y = Math.PI - q.ang; // −z = quem vem correndo; −x = a rua
      const carro = new THREE.Group(); carro.position.set(0, 0, 0.6); g.add(carro); el.carro = carro; el.prop = false;
      carro.rotation.y = Math.PI / 2 + 0.38; const teto = new THREE.Group(); el.teto = teto; carro.add(teto); teto.add(malha(juntar(pecasDoTeto())));
      const P = new THREE.Mesh(guarda(new THREE.PlaneGeometry(3.5, 1.1)), guarda(new THREE.MeshStandardMaterial({ map: placa('PAMONHA', '#ffd23a', '#1f6b2c', '#1f6b2c'), roughness: 0.8 }))); el.placa = P; g.add(P); P.position.set(0.2, 4.5, 1.4); P.rotation.y = Math.PI + 0.2;
      el.fundo = malha(juntar([cx(0x1f6b2c, 0, 0, -0.05, 3.62, 1.22, 0.06), cil(0x3b4148, -1.5, -2.4, -0.08, 0.05, 3.9), cil(0x3b4148, 1.5, -2.4, -0.08, 0.05, 3.9)])); P.add(el.fundo);
      const banca = malha(juntar(pecasDaBanca())); banca.position.set(0.9, 0, -4.4); banca.rotation.y = 0.35; g.add(banca); el.banca = banca; el.gente = pessoa(3, 'wave_01', 0xffd23a);
    }
    { // barcos
      const el = els.barcos; novo(el, 0, 0, 0); el.bs = BARCOS.map((b, i) => { const g = new THREE.Group(), casco = malha(geometriaCanoa(...[[0xf4f1ea, 0xc8202a], [0x2f6fa8, 0xf4f1ea], [0xf4f1ea, 0x2f6fa8], [0xc8202a, 0xf4f1ea]][b.cor])); g.add(casco); el.g.add(g);
        const f = new THREE.Mesh(el.pano ||= guarda(geometriaBandeira()), el.tinta ||= guarda(new THREE.MeshStandardMaterial({ map: telaDaBandeira(), side: THREE.DoubleSide, roughness: 0.85 }))); f.position.set(CANOA.mastro[0], CANOA.mastro[1] - 0.72, 0); g.add(f);
        const quem = [[-3.6, 0, 'wave_02', 0], [-2.7, 0, 'sit_chair_idle_relaxed_01', 1], [-1.2, 0, 'claphands_01', 0], [0.3, 0, 'sit_chair_idle_relaxed_01', 1], [2, 0, 'cheer_01', 0]].map(([x, z, c, senta], k) => ({ p: pessoa(i * 5 + k, c, 0xfbfaf5), x, z, senta }));
        return { ...b, pts: b.por.map((q) => lugar(...q)), g, f, quem, ds: null }; });
    }
    { // pedalinhos e o atracadouro
      const el = els.pedalinhos; novo(el, 0, 0, 0); const n = NA_AGUA.length, im = new THREE.InstancedMesh(guarda(geometriaPedalinho()), mat, n); im.frustumCulled = false; im.instanceMatrix.setUsage(THREE.DynamicDrawUsage); el.g.add(im); el.im = im; guarda(im);
      el.ps = NA_AGUA.map((c, i) => { const q = lugar(...c.onde), y = agua(q.x, q.z); return { ...c, ...q, y: Number.isFinite(y) ? y : chao(q.x, q.z), gira: i % 2 ? 1 : -1, fase: i * 1.7, quem: c.gente ? [-1, 1].map((l) => ({ l, p: pessoa(40 + i * 2 + (l > 0 ? 1 : 0), 'sit_chair_idle_relaxed_01', [0xd93434, 0xf0b428, 0x2a78cf, 0x2a9d62, 0xef8426, 0xe0588f][(i * 2 + (l > 0 ? 1 : 0)) % 6]) })) : [] }; });
      el.centro = lugar(...NA_AGUA[8].onde);
    }
  }
  function desmontar() { engenho?.descartar(); engenho = null; grupo?.removeFromParent(); for (const o of soltar) o.dispose?.(); soltar.length = 0; gente.length = 0; grupo = null; if (els) for (const el of Object.values(els)) el.g = null; }
  function limpar() { desmontar(); els = lotes = null; }

  // falta para a passagem mais próxima que ainda não ficou para trás
  const faltaDe = (ss, s) => { let m = Infinity; for (const q of ss) { const f = q - s; if (f > -60 && f < m) m = f; } return m; };
  function noAlvo(p, x, y, z, giro, k = 1) { p.m.compose(V.set(x, y, z), Q.setFromAxisAngle(_y, giro), UK.set(k, k, k)); p.ver = true; }
  function animarBarcos(el, ds, dt) {
    for (const b of el.bs) {
      const alvo = ds; b.ds = b.ds == null || Math.abs(alvo - b.ds) > 60 ? alvo : b.ds + (alvo - b.ds) * Math.min(1, dt * 2.5);
      const p = noCaminho(b.em, b.pts, b.ds), y = agua(p.x, p.z), i = b.cor; if (b.rumo == null) b.rumo = p.rumo; const dr = Math.atan2(Math.sin(p.rumo - b.rumo), Math.cos(p.rumo - b.rumo)); b.rumo += dr * Math.min(1, dt * 1.2);
      b.g.position.set(p.x, (Number.isFinite(y) ? y : -5) + 0.02 + Math.sin(t * 1.3 + i) * 0.05, p.z); b.g.rotation.set(Math.sin(t * 1.1 + i * 2) * 0.03, b.rumo - Math.PI / 2, Math.sin(t * 0.9 + i) * 0.015); b.f.rotation.y = Math.sin(t * 2.3 + i) * 0.22; b.f.scale.z = 1 + 0.6 * Math.sin(t * 5 + i * 2);
      b.g.updateMatrixWorld(true); for (const q of b.quem) { V.set(q.x, CANOA.piso - (q.senta ? 0.02 : 0), q.z).applyMatrix4(b.g.matrixWorld); noAlvo(q.p, V.x, V.y, V.z, b.rumo + (q.senta ? 0 : Math.sin(q.x * 3) * 0.5)); }
    }
  }
  function animarPedalinhos(el) {
    const e = estado(); el.ps.forEach((c, i) => {
      const a = t * 0.12 * c.gira + c.fase, x = c.x + Math.cos(a) * c.r, z = c.z + Math.sin(a) * c.r, rumo = Math.atan2(-Math.sin(a) * c.gira, Math.cos(a) * c.gira), y = c.y + CALADO + Math.sin(t * 1.5 + c.fase) * 0.04, K = ESCALA_PEDALINHO; // rumo = direção do movimento (x, z)
      M.compose(V.set(x, y, z), Q.setFromEuler(E.set(Math.sin(t * 1.2 + c.fase) * 0.03, rumo - Math.PI / 2, 0)), UK.set(K, K, K)); el.im.setMatrixAt(i, M);
      const perto = Math.hypot(x - e.x, z - e.z) < 130; for (const q of c.quem) { if (!perto) { q.p.ver = false; continue; } const fx = Math.sin(rumo), fz = Math.cos(rumo); noAlvo(q.p, x - fx * 0.3 - fz * q.l * 0.4, y + 0.36, z - fz * 0.3 + fx * q.l * 0.4, rumo); }
    }); el.im.instanceMatrix.needsUpdate = true;
  }
  function vestirCarro(el) { // o modelo chega em segundo plano
    if (el.prop) return; const m = prop('carro-picape'); if (!m) return; el.prop = true; el.carro.add(m); m.updateMatrixWorld(true); const b = new THREE.Box3(), inv = new THREE.Matrix4().copy(el.carro.matrixWorld).invert(), c = new THREE.Box3();
    m.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.material = [].concat(o.material).map((x) => { if (!/^body(?!.*(white|black))/i.test(x.name)) return x; const n = guarda(x.clone()); n.color.setHex(0xd23a2a); return n; }); if (o.material.length === 1) o.material = o.material[0]; c.setFromBufferAttribute(o.geometry.attributes.position).applyMatrix4(M.multiplyMatrices(inv, o.matrixWorld)); b.union(c); } }); el.alto = b.max.y; el.teto.position.set(0.15, b.max.y - 0.05, 0);
  }
  function atualizar(dt) { // 'teste-manual' é a corrida do robô e das medições: os itens valem nela também
    if (!grupo) return; const e = estado(); if (e.modo === 'pausa') return;
    if (e.modo !== 'jogando' && e.modo !== 'teste-manual') { if (t) { t = 0; for (const el of Object.values(els)) if (el.k) { el.dito = el.visto = false; if (el.g) el.g.visible = false; } for (const p of gente) p.ver = false; } return; }
    t += dt; for (const p of gente) p.ver = false;
    for (const el of Object.values(els)) {
      if (!el.k || !el.ss.length) continue; const { c } = el, falta = faltaDe(el.ss, e.s), longe = el.k === 'pedalinhos' ? Math.hypot(el.centro.x - e.x, el.centro.z - e.z) < 360 : falta < c.ver;
      let ver = longe; if (el.k === 'bonecos') { ver = false; for (const b of el.grupos) { if (!b.o) continue; b.o.visible = faltaDe(b.ss, e.s) < 190 && faltaDe(b.ss, e.s) > -12; ver ||= b.o.visible; } }
      if (el.g.visible !== ver) el.g.visible = ver; if (!ver) continue;
      if (el.k === 'barcos') animarBarcos(el, -falta, dt); else if (el.k === 'pedalinhos') animarPedalinhos(el);
      else if (el.k === 'pamonha') { vestirCarro(el); const g = el.g; g.updateMatrixWorld(true); V.set(1.55, 0, -3.75).applyMatrix4(g.matrixWorld); const x = V.x, y = V.y, z = V.z; noAlvo(el.gente, x, y, z, Math.atan2(e.x - x, e.z - z)); el.gente.perto = Math.hypot(e.x - x, e.z - z) < 16 ? 0 : 1; if (falta < 80 && falta > 60 && !el.tocou) { el.tocou = true; tocar('pregao'); } if (falta > 100) el.tocou = false; }
      if (falta < c.antes && falta > -40) { el.visto = true; if (!el.dito && avisoLivre()) { el.dito = true; aviso(c.recado, '', 3000); } }
    }
  }
  const extras = () => (grupo && estado().modo !== 'inicio' ? gente.filter((p) => p.ver) : []);
  return { definir, montar, limpar, atualizar, semTorcida, ocupa, ocupaPonto, noEngenho, extras, els: () => els, info: () => els && { ...Object.fromEntries(Object.values(els).filter((el) => el.k).map((el) => [el.k, { s: el.ss.map(Math.round), visivel: !!el.g?.visible, visto: el.visto, dito: el.dito }])), gente: gente.filter((p) => p.ver).length, triangulos: engenho?.triangulos } };
}
