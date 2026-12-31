// O que fica em volta do Skate Park. Mesmo quadro da pista (skatepark.js): metros, x ao longo da avenida, z para a avenida.
// MEDIDO nas fotos: cerca, caminho, bancos, postes, painéis solares, arquibancada comprida, ciclovia (foto de cima mais aberta); quadra, academia, salas de material, banheiros e arquibancada pequena (foto aérea recente + Street View de abril de 2025; ver pecasEntorno.js).
// APROXIMADO: altura da avenida (2,5 m, pela altura da câmera do Street View), árvores, carros, vagas.
import { ARVORES_LETRAS } from './letras-lugares.js';
import { ARVORES_SUL, CAMINHO_BOSQUE, CAMINHO_ESTACIONA, VOLTA_LAGO } from './caminhos.js';
import * as THREE from 'three';
import { solar, placasSolares } from './solar.js';
import { arcoAzul, oeste, letrasDaRua, soloOeste, CARROS_OESTE } from './oeste.js';
import { leste } from './leste.js';
import { ARVORES_LOTE, estacionamento, noLote } from './estacionamento.js';
import { PASSARELAS, naRampa, passarelas } from './deck.js';
import { CENTENARIA } from './vegetacao.js';
import { ARVORES_MERCADO, ARVORES_NORTE } from './avenida-norte-lugares.js';
import { parqueOeste } from './lago-oeste.js';
import { ARVORES_PO } from './lago-oeste-lugares.js';
import { MATA_LONGE, PALMEIRAS_LONGE } from './predios.js';
import { alca } from './alca.js';
import { ARVORES_CRUZAMENTO, P as pontoDoSatelite } from './cruzamento.js';
import { lojas, vitrines } from './lojas.js';
import { ARVORES_COMERCIO, comercio, PALMEIRAS_AV, vidracas } from './comercio.js';
import { linhasDosCabos } from './fachadasOeste.js';
import { ARVORES_ALCA, EIXO_ALCA, EIXO_ALCA2, RAMO, naRua } from './alca-lugares.js';
import { ARVORES_AVENIDA } from './cidade.js';
import { horizonte } from './horizonte.js';
import { ruina, guapuruvus } from './ruina.js';
import { anotaPisos, assenta, cede, desnivel, sobe, solo, tomDoRelevo } from './relevo.js';
export { solo };
import { NIVEL_LAGO, ARVORES_LAGO, BOSQUE } from './lago.js';
import { V, pinta, caixa, barra, juntar } from '../taquaral/pecas.js';
import { COR } from './skatepark.js';
import { QUADRA_P, quadra, academia, banheiros, salas, placaAlongue, nomeNaQuadra } from './pecasEntorno.js';

export const CORES = { grama: 0x5d6a42, asfalto: 0x55565a, trilha: 0x77716e, ciclo: 0x4a4a4d, vermelho: 0xb9524a, quadra: 0x3d93d6, linha: 0xeaf2fb, muro: 0x4aa5e2, verde: 0x2e6b46, pisoVerde: 0x4d9a62, amarelo: 0xe9b32c, terra: 0x9a6a4a, terraPista: 0x6a6f71 /* a foto da terra já é vermelha: esta cor só segura o laranja (medido na foto de drone) */, velho: 0x6c6763, concreto: 0xb5b3aa, bloquete: 0x93796a };
const rect = (x0, z0, x1, z1) => ({ x0, z0, x1, z1 });
// superfície de foto de cada cor (vivo.js): grama, asfalto, concreto ou terra; o resto é liso
const SUPERFICIE = new Map(); const marca = (g, cor) => { g.userData.m = SUPERFICIE.get(cor) || 'liso'; return g; };
const cax = (r, h, cor, y0 = 0) => marca(caixa(r.x1 - r.x0, h - y0, r.z1 - r.z0, [(r.x0 + r.x1) / 2, (y0 + h) / 2, (r.z0 + r.z1) / 2], cor), cor);
const rnd = (i, k = 0) => { const v = Math.sin((i + 1) * 127.1 + k * 311.7) * 43758.5453; return v - Math.floor(v); };

export const CERCA = [[-3.1, 5.0], [16.5, 5.6], [43.1, 7.7], [68.2, 8.9], [67.8, 49.5], [-2.8, 49.7]];
// portão da pista, sempre aberto: no vão entre a traseira do half e as salas de material (lugar dito pelo dono; a abertura de 1,1 m entre dois mourões aparece no Street View de abril de 2025, aqui com 1,5 m para passar sem enroscar)
const naCerca = (z) => [CERCA[0][0] + (CERCA[5][0] - CERCA[0][0]) * (z - CERCA[0][1]) / (CERCA[5][1] - CERCA[0][1]), z];
export const PORTAO_PISTA = [naCerca(27.4), naCerca(28.9)], CERCA_ABERTA = [PORTAO_PISTA[0], ...CERCA, PORTAO_PISTA[1]];
export const ARQUIB = rect(12.2, 55.55, 55.9, 60.95), QUADRA = rect(-31, 32.4, -13.1, 47.1), ACADEMIA = rect(-10.9, 38.05, -3.7, 47.6), ARQUIB_PEQ = rect(-24.9, 52.4, -16.0, 55.5), SOLAR = rect(75.1, 17.4, 88.8, 39.2);
export const ALTO_AV = 2.5;
// a ciclovia e a avenida fazem uma curva leve: z da borda em função de x
const sv = (t) => { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); };
// na frente da quadra a ciclovia passa uns 4 m mais perto (Street View de abril de 2025 e foto aérea dão z entre 59,2 e 61,5)
// a leste de x = 100 a curva se abre: ciclovia do OpenStreetMap conferida no satélite de 2026, menos os 1,95 m até a borda; de x = 340 em diante vale o satélite (o OpenStreetMap passa de 2 a 4,5 m ao norte)
export const curvaPerto = (x) => 62.65 + 0.00068 * (x - 31.5) ** 2 - 4.1 * sv((22 - x) / 52); // curva aberta, como no satélite de 2026: com a virada curta de antes a ciclovia fazia uma barriga e apertava a saída do balão
const AV_LESTE = [[100, 70.4], [151.8, 77.75], [188.4, 86.6], [208.5, 92.4], [264, 108.2], [287.6, 114.5], [311.2, 119.9], [342.6, 126.6], [372.8, 133.2], [402, 137.9], [443.1, 142.8], [473.2, 146], [501.9, 148.4], [540, 148.2], [580, 147.2], [610, 146.5], [700, 145]];
const avLeste = (x) => { let i = 1; while (i < AV_LESTE.length - 1 && x > AV_LESTE[i][0]) i++; const [a, b] = [AV_LESTE[i - 1], AV_LESTE[i]]; return a[1] + (b[1] - a[1]) * Math.min(1, (x - a[0]) / (b[0] - a[0])); };
export const curvaAv = (x) => { if (x <= 100) return curvaPerto(x); let m = 0; for (const d of [-9, -4.5, 0, 4.5, 9]) m += avLeste(Math.max(100, x + d)) / 5; const k = sv((x - 100) / 60); return k < 1 ? curvaPerto(x) * (1 - k) + m * k : m; };
// altura do terreno: plano na pista, sobe do caminho até a avenida
// atrás da arquibancada pequena a terra encosta na mureta a 1,6 m (medido no Street View de abril de 2025); gramadoNoBarranco (vivo.js) repete esta conta
const soloSulCom = (curva) => (x, z) => { const a = 55.2, b = curva(x) - 0.4, h = ALTO_AV * sv((z - a) / (b - a)), k = sv((x + 28.2) / 3.4) * sv((-12 - x) / 3); return k ? h + Math.max(0, 1.6 * sv((z - 53.7) / 1.8) + 0.9 * sv((z - 55.5) / (b - 55.5)) - h) * k : h; };
const soloSul = soloSulCom(curvaAv), soloSulPerto = soloSulCom(curvaPerto), basePerto = (x, z) => Math.max(soloSulPerto(x, z), soloOeste(x, z)); export { basePerto };
export const soloBase = (x, z) => Math.max(soloSul(x, z), soloOeste(x, z)); // o desenho plano; a altura de verdade é `solo`, em relevo.js

const fita = (pts, larg, y, cor) => { const P = [], n = pts.map((p, i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], d = Math.hypot(b[0] - a[0], b[1] - a[1]); return [-(b[1] - a[1]) / d * larg / 2, (b[0] - a[0]) / d * larg / 2]; }); for (let i = 1; i < pts.length; i++) { const q = (k, s) => [pts[k][0] + s * n[k][0], y, pts[k][1] + s * n[k][1]]; P.push(q(i - 1, 1), q(i, 1), q(i, -1), q(i - 1, 1), q(i, -1), q(i - 1, -1)); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P.flat(), 3)); g.computeVertexNormals(); return marca(pinta(g, cor), cor); };
const faixaAv = (d, larg, y, cor, x0 = -250, x1 = 700) => { const p = []; for (let x = x0; x <= x1 + 0.01; x += Math.min(x > -61 && x < 20 ? 1.5 : 4, Math.max(0.5, x1 - x))) { p.push([x, curvaAv(x) + d]); if (x >= x1) break; } /* passo curto onde a curva aperta, na frente da quadra */ const f = fita(p, larg, y, cor); f.userData.piso = true; return f; };
const suave = (pts, n = 40) => new THREE.CatmullRomCurve3(pts.map(([x, z]) => V(x, 0, z))).getPoints(n).map((p) => [p.x, p.z]);
export const CAMINHO = suave([[-58.2, 51.2], [-45, 49.8], [-32.3, 48.9], [-10, 50.6], [17.3, 52.6], [55, 53.0], [93.7, 53.8], ...CAMINHO_BOSQUE], 97), CORREGO = suave([[-57.6, -9.7], [-40, -9.9], [-20, -9.4], [0, -8.2], [20, -7.2], [33, -6.8], [43, -6.4], [52, -5.6], [61, -4.7], [70, -3.4], [80, -2.2], [90, -1], [102, 1.1], [114, 3.5], [126, 6.1], [138, 8.6], [148, 11], [160, 14.1], [175, 18], [190, 21.9] /* meio da faixa de terra no satélite de 2026, até x = 150; dali em diante a margem do jogo já está deslocada e a trilha acompanha a margem */, ...VOLTA_LAGO], 210);
const densa = (pts) => pts.flatMap((p, i) => (i ? [0.25, 0.5, 0.75, 1].map((k) => [pts[i - 1][0] + (p[0] - pts[i - 1][0]) * k, pts[i - 1][1] + (p[1] - pts[i - 1][1]) * k]) : [p])), noChao = (g) => { const p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, p.getY(i) + soloBase(p.getX(i), p.getZ(i))); g.computeVertexNormals(); return g; };
const linha = (pts, y, r, cor, L) => { for (let i = 1; i < pts.length; i++) L.push(barra(V(pts[i - 1][0], y, pts[i - 1][1]), V(pts[i][0], y, pts[i][1]), r, cor)); };
const alambrado = (pts, h, passo, cor, L, malha, cm, y0 = 0) => { for (let i = 1; i < pts.length; i++) { const [a, b] = [pts[i - 1], pts[i]], d = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(d / passo)); for (let k = 0; k <= n; k++) { const x = a[0] + (b[0] - a[0]) * k / n, z = a[1] + (b[1] - a[1]) * k / n; L.push(barra(V(x, y0, z), V(x, y0 + h, z), 0.035, cor)); } linha([a, b], y0 + h, 0.025, cor, L); const g = new THREE.PlaneGeometry(d, h); g.rotateY(-Math.atan2(b[1] - a[1], b[0] - a[0])); g.translate((a[0] + b[0]) / 2, y0 + h / 2, (a[1] + b[1]) / 2); const uv = g.attributes.uv; for (let k = 0; k < uv.count; k++) uv.setXY(k, uv.getX(k) * d / 1, uv.getY(k) * h / 1); malha.push([g, cm]); } };
function telaDe(cor, fechada) { const c = document.createElement('canvas'), N = fechada ? 128 : 256; c.width = c.height = N; const k = c.getContext('2d'), r = (...p) => { k.beginPath(); k.moveTo(p[0], p[1]); k.lineTo(p[2], p[3]); k.stroke(); }; k.strokeStyle = cor;
  if (fechada) { k.lineWidth = 2; for (let i = 0; i <= N; i += 8) r(i, 0, i, N); k.lineWidth = 4; for (let i = 0; i <= N; i += 32) r(0, i, N, i); } // painel de arame soldado
  else { k.lineWidth = 2.6; for (let i = -N; i <= N * 2; i += 21.333) { r(i, 0, i + N, N); r(i, 0, i - N, N); } } // tela de losangos
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; t.colorSpace = THREE.SRGBColorSpace; return new THREE.MeshStandardMaterial({ map: t, transparent: true, side: THREE.DoubleSide, roughness: 0.9, depthWrite: false }); }
function poste(L, x, z, alt, y0 = 0, cor = 0xc9ced2) { L.push(barra(V(x, y0, z), V(x, y0 + alt, z), 0.11, cor, 0.06, 8), barra(V(x - 0.8, y0 + alt + 0.25, z), V(x + 0.8, y0 + alt + 0.25, z), 0.035, cor), barra(V(x, y0 + alt - 0.35, z), V(x - 0.8, y0 + alt + 0.25, z), 0.03, cor), barra(V(x, y0 + alt - 0.35, z), V(x + 0.8, y0 + alt + 0.25, z), 0.03, cor)); for (const k of [-0.8, 0, 0.8]) L.push(caixa(0.5, 0.34, 0.12, [x + k, y0 + alt + 0.42, z], 0xf0f2f3)); }

// bancos do jardim: [x, z, giro]
export const BANCOS = [[7.6, 6.4, 0], [10.2, 6.4, 0], [12.7, 6.5, 0], [27.6, 11.2, 0], [30.4, 10.9, 0], [34.3, 10.9, 0], [38.4, 10.8, 0], [46.6, 12.4, 0.35], [50.6, 13.8, 0.25], [54.2, 14.2, 0.05], [59.8, 14.2, 0]];
// carros: [x, z, modelo] (aprox.)
export const VAGAS = [[-14.4, 21.4, 2], ...CARROS_OESTE];
for (const [m, L] of Object.entries({ grama: [CORES.grama], asfalto: [CORES.asfalto, CORES.trilha, CORES.ciclo], concreto: [CORES.concreto, COR.caminho, 0xaaa79d, 0x5db0dc, CORES.muro, CORES.quadra, CORES.pisoVerde, 0x4c97dc], terra: [CORES.terra, CORES.terraPista], velho: [CORES.velho], bloquete: [CORES.bloquete] })) for (const c of L) SUPERFICIE.set(c, m);

// `mats` = superfícies de foto; `sai.pecas` recebe tudo que não é grama, para a imagem de onde a grama nasce
export function criarEntorno(mats, sai = {}) {
  const g = new THREE.Group(), L = [], telas = [];
  // ── terreno: gramado plano que sobe até a avenida
  { const P = [], cor = [], c = new THREE.Color(), nx = 310, nz = 60, X = (i) => (i <= 26 ? -250 + i * 7 : i <= 47 ? -68 + (i - 26) * 35 / 21 : i <= 99 ? -33 + (i - 47) * 0.5 : i <= 113 ? -7 + (i - 99) * 7 : i <= 171 ? 91 + (i - 113) * 2 /* a encosta do bosque */ : i < 309 ? 207 + (i - 171) * 3.5 : i === 309 ? 700 : 760), Z = (i, j) => (j < 16 ? 47.3 + j * 0.5 : 55.3 + (curvaAv(X(i)) - 55.3) * (j - 16) / 44); const p = (i, j) => [X(i), solo(X(i), Z(i, j)) - (Z(i, j) > curvaAv(X(i)) - 1.2 ? 0.05 : 0.02), Z(i, j)], faixa = { X: Array.from({ length: nx + 1 }, (_, i) => X(i)), Z, nx, nz }; for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) P.push(p(i, j), p(i, j + 1), p(i + 1, j + 1), p(i, j), p(i + 1, j + 1), p(i + 1, j)); const t = new THREE.BufferGeometry(); t.setAttribute('position', new THREE.Float32BufferAttribute(P.flat(), 3)); t.computeVertexNormals(); t.userData.fixo = true; t.userData.terreno = faixa; const verde = pinta(t, CORES.grama); verde.userData = t.userData; { const c = new THREE.Color(), v = new THREE.Color(CORES.grama), q = verde.attributes.position, k = verde.attributes.color, ja = new Map(); for (let n = 0; n < q.count; n++) { const x = q.getX(n), z = q.getZ(n), id = x + ',' + z; let h = ja.get(id); if (!h) { tomDoRelevo(c.copy(v), x, z); ja.set(id, h = [c.r, c.g, c.b]); } k.setXYZ(n, ...h); } } L.push(marca(verde, CORES.grama)); }
  // ── caminho de asfalto ao longo da cerca, ciclovia (beiras vermelhas, tracejado amarelo), canteiro e avenida
  L.push(noChao(fita(densa(CAMINHO), 3.4, 0.03, CORES.ciclo)), noChao(fita(densa(CAMINHO_ESTACIONA), 2.8, 0.06, CORES.ciclo)));
  const y = ALTO_AV; L.push(faixaAv(1.95, 5.0, y - 0.01, CORES.concreto, -42), faixaAv(1.95, 3.9, y + 0.02, CORES.ciclo, -42), faixaAv(0.12, 0.25, y + 0.03, CORES.vermelho, -42), faixaAv(3.78, 0.25, y + 0.03, CORES.vermelho, -42)); for (let x = -40; x < 640; x += 3.2) L.push(faixaAv(1.95, 0.12, y + 0.035, 0xe6b63a, x, x + 1.5));
  L.push(faixaAv(5.1, 1.4, y + 0.05, CORES.grama, 61), faixaAv(5.1, 1.6, y - 0.004, CORES.asfalto, 13.5, 62), faixaAv(11, 10.4, y, CORES.asfalto, 13.5), faixaAv(6.2, 0.15, y + 0.015, 0xe9e9e6, 13.5)); for (let x = 17; x < 148; x += 7) L.push(faixaAv(9.4, 0.12, y + 0.015, 0xe9e9e6, x, x + 3), faixaAv(12.7, 0.12, y + 0.015, 0xe9e9e6, x, x + 3)); /* três faixas (satélite de 2026) */ L.push(faixaAv(60, 56, y - 0.02, CORES.concreto, -250, -112)); /* a avenida tem uma pista só, com o comércio logo na calçada (satélite do Google, 12/2026): ver comercio.js */
  // ── arquibancada comprida: encostada no barranco, degraus azuis que sobem para a avenida; mureta azul e corrimão branco do lado da pista; escada no meio
  const arq = L.length; { const a = ARQUIB, r = (z0, z1) => rect(a.x0, z0, a.x1, z1); L.push(cax(r(a.z0, a.z0 + 2.0), 1.0, CORES.concreto, -0.2)); const n = 3; for (let i = 0; i < n; i++) L.push(cax(r(a.z0 + 2.0 + i * 0.75, a.z0 + 2.75 + i * 0.75), 1.4 + i * 0.4, 0x5db0dc, -0.2)); L.push(cax(r(a.z0 + 4.25, a.z1), 2.42, CORES.concreto, -0.2));
    L.push(cax(rect(a.x0, a.z0 - 0.12, a.x1, a.z0), 1.02, CORES.muro, -0.2)); for (const x of [a.x0 - 0.3, a.x1]) { const pts = [[a.z0 - 0.1, 1.15], [a.z0 + 2, 1.3], [a.z0 + 4.3, 2.55], [a.z1, 2.55]]; for (let i = 1; i < pts.length; i++) { const [z0, h0] = pts[i - 1], [z1, h1] = pts[i], s = new THREE.Shape([new THREE.Vector2(-z0, -0.2), new THREE.Vector2(-z1, -0.2), new THREE.Vector2(-z1, h1), new THREE.Vector2(-z0, h0)]), e = new THREE.ExtrudeGeometry(s, { depth: 0.3, bevelEnabled: false }); e.rotateY(Math.PI / 2); e.translate(x, 0, 0); L.push(pinta(e, CORES.muro)); } }
    for (const [x0, x1] of [[a.x0, 31.5], [35.4, a.x1]]) { for (const h of [1.5, 1.95]) linha([[x0, a.z0], [x1, a.z0]], h, 0.03, 0xf1f3f2, L); for (let x = x0; x <= x1; x += 2.5) L.push(barra(V(x, 1, a.z0), V(x, 1.95, a.z0), 0.03, 0xf1f3f2)); }
    // acesso: patamar que avança para o caminho, rampa para oeste e degraus para leste
    L.push(cax(rect(31.2, 54.5, 35.4, a.z0), 1.0, CORES.concreto, -0.2)); for (let i = 0; i < 4; i++) L.push(cax(rect(35.4 + i * 0.35, 54.5, 35.75 + i * 0.35, a.z0), 0.8 - i * 0.2, CORES.concreto, -0.2)); { const s = new THREE.Shape([new THREE.Vector2(23.3, 0), new THREE.Vector2(31.2, 0), new THREE.Vector2(31.2, 1)]), e = new THREE.ExtrudeGeometry(s, { depth: 1.0, bevelEnabled: false }); e.translate(0, 0, 54.5); L.push(pinta(e, CORES.concreto)); }
    L.push(barra(V(23.3, 0.95, 54.55), V(31.2, 1.95, 54.55), 0.03, 0xf1f3f2), barra(V(31.2, 1.95, 54.55), V(35.4, 1.95, 54.55), 0.03, 0xf1f3f2), barra(V(35.4, 1.95, 54.55), V(36.9, 1.1, 54.55), 0.03, 0xf1f3f2)); for (const [x, h] of [[23.3, 0], [27.2, 0.5], [31.2, 1], [35.4, 1], [36.9, 0.15]]) L.push(barra(V(x, h, 54.55), V(x, h + 0.95, 54.55), 0.03, 0xf1f3f2)); }
  // ── arquibancada pequena da quadra (azul, encostada no barranco, corrimão no alto)
  { const a = ARQUIB_PEQ, w = a.x1 - a.x0, cinza = 0xa9b1b6; for (let i = 0; i < 4; i++) { const p = (a.z1 - a.z0) / 4; L.push(cax(rect(a.x0, a.z0 + i * p, a.x1, a.z0 + (i + 1) * p), 0.45 * (i + 1), i % 2 ? 0x45a4e4 : 0x2f93da, -0.2)); }
    L.push(cax(rect(a.x0, a.z1, a.x1, a.z1 + 0.2), 2.5, 0x3f95dc, -0.2)); for (let i = 1; i < 4; i++) L.push(cax(rect(a.x0 + w * i / 4 - 0.02, a.z1 + 0.2, a.x0 + w * i / 4 + 0.02, a.z1 + 0.206), 2.5, 0x2c62a8, 1.4)); // mureta em quatro panos
    for (const h of [2.95, 3.4]) L.push(barra(V(a.x0, h, a.z1 + 0.1), V(a.x1, h, a.z1 + 0.1), 0.032, cinza)); for (let i = 0; i <= 4; i++) { const x = a.x0 + w * i / 4; L.push(barra(V(x, 2.45, a.z1 + 0.1), V(x, 3.4, a.z1 + 0.1), 0.032, cinza)); }
    for (const x of [a.x0 + 0.05, a.x1 - 0.05]) { for (const h of [0.5, 0.95]) L.push(barra(V(x, 2.45 + h, a.z1 + 0.1), V(x, 0.45 + h, a.z0 + 0.3), 0.032, cinza)); L.push(barra(V(x, 0.4, a.z0 + 0.3), V(x, 1.4, a.z0 + 0.3), 0.032, cinza)); } }
  for (let i = arq; i < L.length; i++) L[i].userData.fixo = true; // as arquibancadas aprovadas não saem do lugar
  // ── cerca branca em volta da pista
  alambrado(CERCA_ABERTA, 2.0, 2.5, 0xf1f3f2, L, telas, 'b');
  { const [a] = PORTAO_PISTA; for (const [x, z] of PORTAO_PISTA) L.push(barra(V(x, 0, z), V(x, 2.12, z), 0.05, 0xf1f3f2)); alambrado([[a[0] + 0.13, a[1] - 0.03], [a[0] + 0.12, a[1] - 1.47]], 1.95, 1.5, 0xf1f3f2, L, telas, 'b', 0.05); } // a folha fica encostada na cerca, do lado de dentro (aprox.)
  // ── jardim ao norte: caminho de concreto, terra vermelha, bancos
  L.push(fita(suave([[-1.2, 29], [-1.2, 12], [-0.4, 7.6], [6, 7.2], [15, 7.7], [20, 8.5], [24.6, 11.6], [32, 12.3], [42, 12.2], [48, 14.2], [52, 15.4], [60, 15.6], [67.2, 15.6]], 90), 1.9, 0.02, COR.caminho));
  L.push(cax(rect(-2.9, 11, 1.5, 47), 0.015, 0xaaa79d), cax(rect(31, 13.6, 48, 17.35), 0.015, CORES.terraPista), cax(rect(48, 16.6, 66.5, 17.35), 0.012, CORES.terraPista));
  for (const [x, z, a] of BANCOS) { const c = Math.cos(a), s = Math.sin(a), q = (dx, dz) => [x + dx * c + dz * s, z - dx * s + dz * c]; const [bx, bz] = q(0, -0.25); L.push(caixa(1.7, 0.09, 0.45, [x, 0.45, z], 0xa9ada0, a), caixa(1.7, 0.42, 0.07, [bx, 0.72, bz], 0xa9ada0, a)); for (const k of [-0.6, 0.6]) { const [px, pz] = q(k, 0); L.push(caixa(0.1, 0.42, 0.4, [px, 0.21, pz], 0x9a9d92, a)); } }
  // ── salas de material, banheiros, academia, quadra e motos (pecasEntorno.js)
  { const tipo = (g) => marca(g, CORES.concreto), cerca = (pts, h, passo, cor, y0) => alambrado(pts, h, passo, cor, L, telas, 'v', y0); L.push(cax(rect(-2.75, 47, -1.3, 49.6), 0.02, 0xaaa79d)); salas(L); banheiros(L, 1.44); academia(L, { alambrado: cerca, concreto: tipo }); quadra(L, { alambrado: cerca, concreto: tipo, azul: tipo }); g.add(placaAlongue(), nomeNaQuadra()); }
  // ── estacionamento ao norte da quadra: zebrado, vaga azul e poste medidos na foto aérea; as outras vagas são aproximadas
  // (o asfalto e as vagas ficam em oeste.js)
  { const f = (a, b) => L.push(fita([a, b], 0.14, 0.032, 0xe8e8e4)); f([-12.7, 28.4], [-17.5, 27.7]); f([-17.5, 27.7], [-17.0, 23.7]); f([-17.0, 23.7], [-12.6, 24.4]); for (let i = 0; i < 4; i++) f([-13.4 - i * 1.1, 28.25 - i * 0.16], [-12.9 - i * 1.1, 24.35 - i * 0.18]); L.push(cax(rect(-15.75, 28.9, -14.5, 30.1), 0.03, 0x2d6fc4)); }
  // ── painéis solares (solar.js)
  solar(L, { alambrado: (pts, h, passo, cor) => alambrado(pts, h, passo, cor, L, telas, 'v'), brita: (e) => marca(pinta(e, 0x3f3a36), CORES.trilha), concreto: (q) => marca(q, CORES.concreto) }); g.add(placasSolares());
  // ── postes: três refletores no jardim e junto da cerca do sul; postes da avenida
  for (const [x, z] of [[10.0, 8.7], [21.2, 15.0], [41.7, 14.4], [61.3, 14.4], [9.6, 49.9], [35.7, 50.0], [60.1, 50.0], [-20.8, 24.8], [-15.5, 53.2]]) poste(L, x, z, 11.2);
  for (const x of [-14.6, 31.8, 62, 92]) poste(L, x, curvaAv(x) - 0.9, 9, ALTO_AV);
  // ── trilha do outro lado (perto do córrego) e o córrego
  { const D = densa(CORREGO), beira = D.map(([x, z], i) => { const a = D[Math.max(0, i - 1)], b = D[Math.min(D.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [x - (b[1] - a[1]) / l * 1.42, z + (b[0] - a[0]) / l * 1.42]; }); L.push(noChao(fita(D, 2.8, 0.02, CORES.ciclo)), noChao(fita(beira.slice(2), 0.12, 0.03, 0xc9c8c0))); } // asfalto cinza do começo ao fim (pedido do dono), beira branca do lado da pista
  { const n = L.length; ruina(L, { CORES, marca, agua: NIVEL_LAGO, solo }); const { copa, troncos } = guapuruvus(solo); L.push(...troncos); g.add(copa); for (let i = n; i < L.length; i++) L[i].userData.fixo = true; }
  leste(L, telas, { CORES, marca, fita, arcoAzul, solo }); oeste(L, { CORES, marca, curvaAv }); /* cruzamento e avenida do oeste a oeste de x = 13,5 */ parqueOeste(L, { CORES, marca, fita, noChao }); estacionamento(L, { CORES, marca, fita, poste, soloBase }); passarelas(L, { CORES, marca, fita, solo }); alca(L, { CORES, marca, fita, poste, solo, curvaAv, agua: NIVEL_LAGO }); g.add(letrasDaRua(sobe)); comercio(L, { CORES, marca, curvaAv }); g.add(vidracas(desnivel, curvaAv)); lojas(L, { CORES, marca, curvaAv, P: pontoDoSatelite }); g.add(vitrines(desnivel));
  L.push(marca(faixaAv(4.6, 0.5, ALTO_AV + 0.07, CORES.concreto, 100, 205), CORES.concreto), marca(faixaAv(5.45, 1.2, ALTO_AV + 0.06, CORES.asfalto, 100, 205), CORES.asfalto)); // no bosque a guia encosta na ciclovia
  for (let i = 0; i < 4; i++) { const f = faixaAv(-2.14 + i * 0.425, 0.43, 0.035, 0x7a5a45, 101, 205), p = f.attributes.position; for (let k = 0; k < p.count; k++) p.setY(k, solo(p.getX(k), p.getZ(k)) + 0.07); f.userData.fixo = true; f.computeVertexNormals(); L.push(marca(f, 0x7a5a45)); } // trilha de terra dos corredores junto da ciclovia, no Bosque dos Ipês
  assenta(L); anotaPisos(L);
  for (const q of L) if (q.userData.terreno) { const { X, Z, nx, nz } = q.userData.terreno, p = q.attributes.position, n = nx + 1, Y = new Float32Array(n * (nz + 1)), V = [[0, 0], [0, 1], [1, 1], [0, 0], [1, 1], [1, 0]], cada = (f) => { for (let i = 0, k = 0; i < nx; i++) for (let j = 0; j < nz; j++) for (const [a, b] of V) f(k++, (j + b) * n + i + a); }; cada((k, m) => { Y[m] = p.getY(k); }); cede(X, nz + 1, Z, Y); cada((k, m) => p.setY(k, Y[m])); q.computeVertexNormals(); } // o gramado da frente da pista também cede debaixo do piso
  // parede de loja e de casa da avenida: peça grande e clara do lado de lá da guia ganha reboco; `aPe` = altura acima do chão, para o pó no pé da parede
  if (mats.parede) for (const q of L) if (!q.userData.m || q.userData.m === 'liso') { q.computeBoundingBox(); const b = q.boundingBox, l = b.max.clone().sub(b.min), x = (b.min.x + b.max.x) / 2, z = (b.min.z + b.max.z) / 2; if (l.y > 1.2 && Math.max(l.x, l.z) > 1.5 && z > (x < -42 ? 78 : curvaAv(x) + 15.5)) q.userData.m = 'parede'; }
  const por = {}; for (const q of L) (por[q.userData.semSombra ? 'fios' : q.userData.m || 'liso'] ||= []).push(q); /* a sombra do fio é desenhada à parte, macia (sombraFios.js): no mapa de sombras ela saía serrilhada */ sai.fios = L.filter((q) => q.userData.fio).map((q) => { const [a, b, r] = q.userData.fio, p = q.attributes.position, m = [(a.x + b.x) / 2, (a.z + b.z) / 2], y = [[], []]; for (let i = 0; i < p.count; i++) y[(p.getX(i) - m[0]) * (b.x - a.x) + (p.getZ(i) - m[1]) * (b.z - a.z) > 0 ? 1 : 0].push(p.getY(i)); const [ya, yb] = y.map((l) => l.reduce((s, v) => s + v, 0) / l.length); return [[a.x, ya, a.z], [b.x, yb, b.z], r]; }).concat(linhasDosCabos(desnivel)); sai.pecas = L.filter((q) => q.userData.m !== 'grama');
  for (const [m, l] of Object.entries(por)) { const o = juntar(l.map((q) => (q.index ? q.toNonIndexed() : q)), mats[m] ?? mats.liso); if (m === 'fios') { o.castShadow = false; o.name = 'fios da rua'; } o.userData.reflete = m === 'liso' || m === 'parede'; if (m === 'parede') { const p = o.geometry.attributes.position, a = new Float32Array(p.count); for (let i = 0; i < p.count; i++) a[i] = p.getY(i) - solo(p.getX(i), p.getZ(i)); o.geometry.setAttribute('aPe', new THREE.BufferAttribute(a, 1)); o.name = 'paredes rebocadas'; } g.add(o); }
  const redes = { b: telaDe('rgba(243,245,244,1)', true), v: telaDe('rgba(38,82,58,1)', false) }; for (const [geo, k] of telas) g.add(new THREE.Mesh(geo, redes[k]));
  return g;
}

// árvores: [x, z, raio da copa, altura] em metros, lidos nas fotos (tamanhos aproximados)
const longeDe = (P, x, z) => { let m = 1e9; for (let i = 1; i < P.length; i++) { const [a, b] = P[i - 1], u = P[i][0] - a, v = P[i][1] - b, t = Math.max(0, Math.min(1, ((x - a) * u + (z - b) * v) / (u * u + v * v || 1))); m = Math.min(m, Math.hypot(a + u * t - x, b + v * t - z)); } return m; };
export const ARVORES = [
  [31.3, 12.6, 3.0, 6.5], [37.9, 10.6, 1.9, 5], [43.5, 11.2, 1.4, 4.2], [51.5, 10, 2.0, 5, 3, [0.85, 0.98, 0.5]], [55, 12.2, 2.2, 5], [63.5, 11.4, 2.0, 4.8], [70.2, 13.5, 2.2, 4.5], [70.3, 37, 3.2, 5, 3, [1.05, 0.92, 0.36]], [72, 43.5, 2.8, 4.7, 3, [1, 0.9, 0.38]] /* as duas amareladas ao lado dos painéis */, [-37.4, 2.2, 3.4, 5.6, 4, [1.08, 0.46, 0.8]] /* ipê-rosa da entrada do estacionamento */,
  [-30.5, 15.6, 5, 9], [-24.5, 10.6, 5.4, 9.5], [-17, 11.6, 5.4, 9.5], [-28.8, 20.6, 4.4, 8], [-53.2, 32, 5.4, 8.5], [-52.8, 40.6, 5.4, 9], [-42, 57.6, 6.4, 9.5], [-51.2, 47, 2.4, 9] /* na grama, ao lado do caminho que sobe para a rua */, [-9.1, 32.8, 5.2, 10.5], [-7.5, 14, 4.2, 8], [-9, 22, 4.4, 8], [-27, 28.4, 3.6, 6], [-33.5, 38, 3.4, 6], [-8.4, 56.2, 5.2, 11.5], [-4.7, 56.6, 4.1, 11], [-13.0, 52.9, 2.0, 9], [-11.4, 54.4, 1.2, 5], [-23.4, 56.4, 2.1, 6.6], [-34, 57, 4.5, 7.5], [25.5, 61.7, 1.9, 6.6], [8.3, 48.2, 0.6, 2.8], [34.5, 48.2, 0.8, 2.4], [44, 61.7, 1.5, 4.4], [59, 60.4, 1.6, 4.4],
  ...ARVORES_NORTE, ...ARVORES_MERCADO, ...ARVORES_LAGO, ...ARVORES_COMERCIO, ...PALMEIRAS_AV(curvaAv), ...ARVORES_CRUZAMENTO, ...BOSQUE.filter(([x, z]) => longeDe(CAMINHO, x, z) > 2.7 && longeDe(CORREGO, x, z) > 2.3), ...ARVORES_SUL.filter(([x, z]) => !noLote(x, z) && !(x > 538 && z > 158) && !(x > 480 && ARVORES_ALCA.some(([a, b]) => Math.hypot(a - x, b - z) < 3.6))), ...ARVORES_ALCA, ...ARVORES_LOTE, ...ARVORES_AVENIDA, ...PALMEIRAS_LONGE, ...MATA_LONGE, ...ARVORES_LETRAS,
].filter(([x, z, , , , , e]) => x > -92 || e === 'palmeira' || z < -80) /* a oeste da ponte valem as árvores lidas no satélite */.concat(ARVORES_PO).filter(([x, z]) => x < 480 || (naRua(EIXO_ALCA, x, z)[0] > 5.4 && naRua(EIXO_ALCA2, x, z)[0] > 5.4 && naRua(RAMO, x, z)[0] > 4.6 && !(naRua(EIXO_ALCA, x, z)[0] < 8.6 && naRua(EIXO_ALCA, x, z)[3] > 0))).filter(([x, z]) => Math.hypot(x - CENTENARIA[0], z - CENTENARIA[1]) > 18 && !(x > 365 && x < 415 && z < 60 && (naRampa(x, z) || PASSARELAS.some((P) => longeDe(P, x, z) < 2.4))));
ARVORES.push([...CENTENARIA, 0, undefined, 'centenaria']); // uma copa só no lugar das várias que faziam as vezes dela

// morros, bairros e mata no fim do mapa, para o parque não acabar numa linha reta de grama (horizonte.js)
export const HORIZ = [165, -10];
export const criarHorizonte = (nivel) => horizonte(HORIZ, nivel);
