// Parque Ecológico de Indaiatuba, primeiro pedaço: Skate Park e o que há em volta. Página de teste, separada do jogo e do Taquaral.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { criarCeu } from '../src/ceu.js';
import { ambienteDoCeu } from '../src/gfx2.js';
import { carregarFotos } from '../taquaral/mundo.js';
import { criarPista, alturaPista, LAJE, HALF, PECAS, COR } from './skatepark.js';
import { criarEntorno, criarHorizonte, solo, soloBase, curvaAv, CORES, VAGAS, ARQUIB, ARQUIB_PEQ, QUADRA, ACADEMIA, SOLAR, CERCA, CAMINHO, CORREGO, BANCOS, ARVORES } from './entorno.js';
import { SOLAR_P, CAIXA_SOLAR } from './solar.js';
import { criarLago, BEIRA, AGUA } from './lago.js';
import { criarTerreno, terrenoSul } from './relevo.js';
import { criarCidade } from './cidade.js';
import { PATIO, TOCOS_OESTE, eixoOeste, GUIA } from './oeste.js';
import { CANTOS_RUINA, GUAPURUVUS } from './ruina.js';
import { TOCOS_NORTE, MURETA, CICLO_N, CAMINHO_N, CAMINHO_N2, guiaSul, zCiclo } from './norte.js';
import { CAMINHO_ESTACIONA } from './caminhos.js';
import { DECK, MUROS_DECK, PASSARELAS, TOCOS_DECK, criarDeck, noDeck, pisoDeck } from './deck.js';
import { criarPredios } from './predios.js';
import { criarTorres } from './torres.js';
import { CALCADA_ALCA, CAMINHO_JARDIM, CAMINHO_JARDIM_N, CARROS_ALCA, EIXO_ALCA, EIXO_ALCA2, FOLHAS, LOTE_N, MEIA, MUROS_ALCA, RAMO, TOCOS_ALCA, naRua } from './alca-lugares.js';
import { NIVEL_LAGO } from './alturas.js';
import { carregarGente } from '../src/gente.js';
import { criarNoite } from './noite.js';
import { criarVagalumes } from './vagalumes.js';
import { criarCapivaras } from './capivaras.js';
import { criarSaibaMais } from './saibamais.js';
import { criarBmx, perto as naPistaBmx } from './bmx.js';
import { criarFutebol, perto as pertoDoGol } from './futebol.js';
import { som } from './corpo.js';
import { criarPainel } from './painel.js';
import { criarAcademia, SERIE, USOS, TIPOS, VERDE, perto as pertoAparelho } from './academia.js';
import { criarOrquestra, murosDaPlateia, plateia } from './orquestra.js';
import { criarPasseio } from './passeio.js';
import { criarSegredos } from './segredos.js';
import { LOTE, TOCOS_LOTE, criarPalco as criarPalcoRua, murosDoLote, temPalco, vagasDoLote } from './estacionamento.js';
import { criarBicicross, TOCOS_BMX, PAREDES_BMX, PREDIO } from './bicicross.js';
import { pisoBmx, TRECHOS } from './bicicross-tracado.js';
import { AREA, ARQ, CAMPO, paraMundo } from './leste-lugares.js';
import { MUROS_LESTE, TOCOS_LESTE } from './leste.js';
import { criarMateriais, criarMascara, gramadoNoBarranco, plantar, povoar, estacionar } from './vivo.js';
import { criarSkatistas } from './skatistas.js';
import { criarSkate, criarPalco } from './skate.js';
import { largadaEm, naGuarda } from './skatista.js';
import { carregarGrafite } from './pintura.js';
import { criarHidratacao, semGrama } from './hidratacao.js';
import { criarBasquete, CESTA } from './basquete.js';
import { QUADRA_P, APARELHOS, MOTOS, CESTA_POS, SALAS, pisoDoEntorno } from './pecasEntorno.js';
import { detalhesPista } from './detalhesPista.js';
import { detalhesArvores } from './detalhesArvores.js';
import { detalhesQuadra } from './detalhesQuadra.js';
import { DRACOLoader } from 'three/addons/loaders/DRACOLoader.js';
import { carregarSkate } from '../taquaral/skate.js';
import { carregarNado, mergulhar } from '../taquaral/nado.js';
import { posarPulo } from '../taquaral/pulo.js';
import { criarNado, noBarranco } from './nadar.js';
import { escolhido, prepararCorpo, vestirItens } from '../taquaral/personagem.js';
import { ligarTela } from '../taquaral/tela.js';
import { PASSOS, criarMedidor, comecar } from '../taquaral/desempenho.js';
import { criarSons } from '../taquaral/sons.js';

const Q = new URLSearchParams(location.search), FOTO = Q.get('foto'), $ = (s) => document.querySelector(s), V = (x, y, z) => new THREE.Vector3(x, y, z);
const guarda = (k) => { try { return localStorage.getItem(k); } catch { return null; } }, QUAL = Q.has('q') ? { n: Math.max(0, Math.min(2, +Q.get('q') || 0)), p: 0, ate: 0 } : comecar(guarda('ecologico-qualidade'), matchMedia('(pointer: coarse)').matches ? 1 : 0, Date.now()), NIVEL = QUAL.n, NITIDEZ = Math.min(devicePixelRatio, [2, 1.6, 1.2][NIVEL]), uTempo = { value: 0 }; // 0 = computador, 1 = celular, 2 = leve
const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: !!FOTO, powerPreference: 'high-performance' }); renderer.setPixelRatio(NITIDEZ);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap; renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.2; renderer.outputColorSpace = THREE.SRGBColorSpace;
document.body.prepend(renderer.domElement);
const cena = new THREE.Scene(), cam = new THREE.PerspectiveCamera(55, 1, 0.1, 2200), SOL = V(-33, 72, 83).normalize();
const ceu = criarCeu({ oitavas: NIVEL ? 4 : 5, cobertura: 0.42 }); { const u = ceu.material.uniforms; u.uSol.value.copy(SOL); u.uZenite.value.set(0x2a6fd0); u.uMeio.value.set(0x86bdf0); u.uHorizonte.value.set(0xf2ede0); } cena.add(ceu);
cena.environment = ambienteDoCeu(renderer, ceu, 0x5b6048); cena.environmentIntensity = 1.4; cena.fog = new THREE.Fog(0xcfe0e6, 200, 1100);
const sol = new THREE.DirectionalLight(0xfff4e4, 3.8); cena.add(sol, sol.target); sol.castShadow = true; sol.shadow.mapSize.setScalar([4096, 2048, 1024][NIVEL]); sol.shadow.bias = -0.0009; sol.shadow.normalBias = 0.05; sol.shadow.intensity = 0.9;
const RAIO = FOTO && FOTO !== 'livre' ? 78 : [58, 42, 30][NIVEL]; Object.assign(sol.shadow.camera, { left: -RAIO, right: RAIO, top: RAIO, bottom: -RAIO, near: 10, far: 260 });
const mirarSol = (x, z) => { const p = RAIO / 32; sol.target.position.set(Math.round(x / p) * p, 0, Math.round(z / p) * p); sol.position.copy(sol.target.position).addScaledVector(SOL, 130); };

if (FOTO) document.body.classList.add('foto'); const tela = ligarTela($('#bTela'), (t) => aviso(t)); // em pé ou deitado, à escolha

const loader = new GLTFLoader().setDRACOLoader(new DRACOLoader().setDecoderPath('/draco/'));
const TEMA = Q.get('pintura') ?? (FOTO ? undefined : 'grafite'); // ?pintura=grafite|cidade|ipe|lago|rua|antiga; as fotos de comparação usam a tinta real
await Promise.all([carregarFotos(NIVEL), TEMA === 'grafite' && carregarGrafite()]);
const mats = criarMateriais(), a = {}, b = {}; cena.add(criarPista(mats.pista, a, { tema: TEMA, veste: mats.mural, leve: NIVEL > 1 }), criarEntorno(mats, b));
const extras = [detalhesPista, detalhesArvores, detalhesQuadra].map((f) => f({ nivel: NIVEL, mats })); cena.add(...extras);
const gramaLonge = mats.grama.clone(); gramaLonge.vertexColors = false; gramaLonge.color.set(CORES.grama); gramaLonge.onBeforeCompile = mats.grama.onBeforeCompile; gramaLonge.customProgramCacheKey = mats.grama.customProgramCacheKey;
const bmx = criarBicicross({ nivel: NIVEL, mats }); cena.add(bmx);
const lago = criarLago(uTempo, cena.environment, NIVEL); extras.push(lago); cena.add(lago, criarTerreno(mats.grama), criarHorizonte(NIVEL)); const cidade = criarCidade(NIVEL); cena.add(terrenoSul(gramaLonge), cidade, criarDeck({ solo, agua: NIVEL_LAGO }), criarPredios(), criarTorres(NIVEL));
const deCa = (x, z) => z > -12 - Math.max(0, x - 400) * 0.3; // de que lado do lago se está
const pisos = [...a.pecas, ...b.pecas, ...extras.flatMap((e) => e.userData.terras ?? [])], M1 = criarMascara(pisos), M2 = criarMascara(pisos, { X0: 122, Z0: -205, LADO: 290, extra: bmx.userData.semGrama }), M3 = criarMascara(pisos, { X0: 140, Z0: -62, LADO: 434, extra: (g) => { semGrama(g); g.beginPath(); g.ellipse(463, 23, 10, 9, 0, 0, 7); g.fill(); /* pé da centenária */ } }), M4 = criarMascara(pisos, { X0: 400, Z0: -205, LADO: 366 }), aLeste = (x, z) => x > (deCa(x, z) ? 540 : 408), { mascara } = M1, naGrama = (x, z) => (aLeste(x, z) ? M4 : x > 142 ? deCa(x, z) ? M3 : M2 : M1).naGrama(x, z), P1 = mascara.uP.value.clone(), gramado = gramadoNoBarranco(mascara, uTempo, NIVEL); cena.add(gramado.grupo);
const COM_PALCO = temPalco(new Date(), Q.get('palco')), CARROS_LOTE = [...vagasDoLote(COM_PALCO), ...CARROS_ALCA]; if (COM_PALCO) cena.add(criarPalcoRua(solo));
const [arv, povo, skatistas, carros] = await Promise.all([plantar(uTempo, NIVEL, renderer, { dir: SOL, alvo: sol.target.position, raio: RAIO }), povoar(uTempo, NIVEL, naGrama, COM_PALCO ? plateia(solo) : []), criarSkatistas({ nivel: NIVEL }), estacionar(loader, [...VAGAS, ...CARROS_LOTE])]); cena.add(arv.grupo, povo.g, skatistas.grupo, carros);

const PRE = { // câmeras iguais às das fotos de referência, calculadas pelos pontos medidos: f (px), eixos R (direita, baixo, frente), c (posição, m), w × h
  cima: { f: 1329.7, c: [33.0, 52.712, 30.0], R: [[0.9999, -0.00221, -0.01423], [0.01415, -0.03337, 0.99934], [-0.00269, -0.99944, -0.03334]], w: 2000, h: 1125 },
  inclinada: { f: 1323.3, c: [32.825, 32.082, 78.674], R: [[0.99994, 0.00491, 0.00989], [-0.00207, -0.79612, 0.60513], [0.01084, -0.60512, -0.79606]], w: 2000, h: 1125 },
  rua: { f: 788.7, c: [20.39, 5.142, 69.453], R: [[0.9795, 0.00951, 0.2012], [-0.0128, -0.99392, 0.10932], [0.20101, -0.10966, -0.97343]], w: 1896, h: 883 },
  baixa: { f: 1346.7, c: [6.999, 3.01, 26.347], R: [[0.05828, -0.02342, 0.99803], [0.01338, -0.99962, -0.02423], [0.99821, 0.01476, -0.05794]], w: 2000, h: 1125 },
  aberta: { f: 800.3, c: [31.464, 56.004, 34.055], R: [[0.99981, -0.00825, -0.01748], [0.01746, -0.00224, 0.99985], [-0.00829, -0.99996, -0.00209]], w: 2000, h: 1125 },
  geral: { f: 1468.2, c: [-94.629, 71.716, -39.809], R: [[-0.61544, 0.00897, 0.78813], [-0.47164, -0.80535, -0.35913], [0.6315, -0.59273, 0.49988]], w: 1499, h: 999 },
  // Street View de abril de 2025; as imagens são recortes, então o centro da lente (cx, cy) não é o meio do quadro
  academia: { f: 2098.4, c: [-9.593, 5.326, 68.978], R: [[0.9994, 0, 0.03467], [-0.00325, -0.9956, 0.09366], [0.03452, -0.09371, -0.995]], w: 1471, h: 607, cx: 327.6, cy: 149.8 },
  aparelhos: { f: 3180.7, c: [-21.155, 6.571, 69.703], R: [[0.91488, 0, 0.40374], [-0.06211, -0.9881, 0.14074], [0.39893, -0.15383, -0.90399]], w: 1428, h: 901, cx: 388.2, cy: 554.4 },
  quadra: { f: 642, c: [-32.345, 5.668, 69.283], R: [[0.57508, 0, 0.8181], [-0.05218, -0.99796, 0.03668], [0.81643, -0.06378, -0.57391]], w: 918, h: 312, cx: 851.3, cy: 72.4 },
  salas: { f: 2806.1, c: [-32.371, 5.578, 69.274], R: [[0.73832, 0, 0.67445], [-0.09305, -0.99044, 0.10187], [0.668, -0.13797, -0.73126]], w: 1177, h: 806, cx: 654.7, cy: 574.2 },
};
// ?foto=livre&c=x,y,z&m=x,y,z&l=fov: foto de qualquer ponto
if (FOTO === 'livre') { const [c, m] = ['c', 'm'].map((k) => V(...Q.get(k).split(',').map(Number))), f = m.clone().sub(c).normalize(), r = V(0, 0, 0).crossVectors(f, V(0, 1, 0)).normalize(), d = V(0, 0, 0).crossVectors(f, r); PRE.livre = { f: 450 / Math.tan((+Q.get('l') || 50) * Math.PI / 360), c: c.toArray(), R: [r.toArray(), d.toArray(), f.toArray()], w: 1600, h: 900 }; }
const giroCerto = (d) => ((d + Math.PI) % 6.28318 + 6.28318) % 6.28318 - Math.PI;
function ajusta() { const p = PRE[FOTO]; if (p) { renderer.setSize(p.w, p.h, false); renderer.setPixelRatio(1); renderer.domElement.style.cssText = `width:${p.w}px;height:${p.h}px`; cam.aspect = p.w / p.h; cam.fov = 2 * Math.atan(p.h / 2 / p.f) * 180 / Math.PI; if (p.cx) cam.setViewOffset(p.w, p.h, p.w / 2 - p.cx, p.h / 2 - p.cy, p.w, p.h); } else { renderer.setSize(innerWidth, innerHeight); cam.aspect = innerWidth / innerHeight; cam.fov = cam.aspect < 0.8 ? 66 : 54; } cam.updateProjectionMatrix(); }
addEventListener('resize', ajusta); ajusta();

// ─── o corredor: o personagem escolhido no jogo, com os itens da loja (personagem.js do Taquaral). Nada aqui grava no perfil ───
const palco = criarPalco(); cena.add(palco.g); palco.aqui();
async function pessoa(quem, alt) {
  const g = await loader.loadAsync('/modelos/' + quem.pers.arquivo), o = g.scene; o.updateMatrixWorld(true); const box = new THREE.Box3().setFromObject(o, true), h = (box.max.y - box.min.y) * (quem.pers.corpo || 1); prepararCorpo(o);
  const f = new THREE.Group(), g2 = new THREE.Group(); o.position.y = -box.min.y; g2.add(o); g2.scale.setScalar(alt / h); f.add(g2); palco.g.add(f); const { cabeca, rosto } = await vestirItens(loader, o, h, quem); const mix = new THREE.AnimationMixer(o), ac = Object.fromEntries(g.animations.map((a) => [a.name, mix.clipAction(a)])); let atual = null; const ossos = {}; o.traverse((b) => { if (b.isBone) ossos[b.name] = b; });
  f.updateMatrixWorld(true); const cabeca0 = ossos.Head?.getWorldQuaternion(new THREE.Quaternion()); return { cabeca0, cabeca, rosto, alt, capacete: quem.capacete, padrao: quem.pers.padrao, f, corpo: g2, mix, ossos, solta() { mix.stopAllAction(); atual = null; }, toca(n, vel = 1, tempo = 0.22) { const a = ac[n] || ac.Walking || Object.values(ac)[0]; a.timeScale = vel; if (a === atual) return; a.reset().play(); if (atual) atual.crossFadeTo(a, tempo, false); atual = a; } };
}
const quem = escolhido(guarda('mapmove-perfil-v1'), Q.get('quem')); await Promise.all([carregarNado('/taquaral/nado.json'), carregarSkate('/taquaral/skate.json')]);
const eu = await pessoa(quem, 1.78).catch((e) => { console.warn('personagem', e); return pessoa({ ...escolhido(null, 'portal'), itens: [] }, 1.78); });
const J = { p: V(+(Q.get('x') ?? 57), 0, +(Q.get('z') ?? 32.2)), vy: 0, ang: 0, v: 0, noAr: false, nada: false, salta: false, giro: +(Q.get('giro') ?? -1.5), incl: +(Q.get('incl') ?? 0.2), dist: +(Q.get('dist') ?? 5.6), modo: null }; J.ang = J.giro;

// ─── por onde se anda: rampas, degraus, escadas do half e arquibancadas de verdade; cerca e alambrado seguram ───
const T0 = HALF.base + HALF.alto, em = (x, z, a, b, c, d) => x >= a && x <= b && z >= c && z <= d;
const escadas = (x, z) => (em(x, z, 1.5, 3.2, 9.8, 11.46) || em(x, z, 18.05, 19.4, 11.45, 12.85) ? T0 : em(x, z, 3.2, 8.6, 9.9, 11.3) ? T0 * (8.6 - x) / 5.4 : em(x, z, 18.1, 19.36, 12.85, 15.8) ? T0 - (T0 - 1.3) * (z - 12.85) / 2.95 : em(x, z, 18.05, 19.5, 15.8, 17.1) ? 1.3 : em(x, z, 19.5, 21.3, 15.85, 17.05) ? 1.3 * (21.3 - x) / 1.8 : null);
const naArquib = (x, z) => { const q = ARQUIB, p = ARQUIB_PEQ; if (em(x, z, q.x0, q.x1, q.z0, q.z1)) { const d = z - q.z0; return d < 2 ? 1 : d < 4.25 ? 1.4 + Math.floor((d - 2) / 0.75) * 0.4 : 2.42; } if (em(x, z, p.x0, p.x1, p.z0, p.z1)) return 0.45 * (1 + Math.min(3, Math.floor((z - p.z0) / (p.z1 - p.z0) * 4))); return em(x, z, 31.2, 35.4, 54.5, q.z0) ? 1 : em(x, z, 23.3, 31.2, 54.5, q.z0) ? (x - 23.3) / 7.9 : em(x, z, 35.4, 36.8, 54.5, q.z0) ? 0.8 - Math.floor((x - 35.4) / 0.35) * 0.2 : null; };
const naPista = (x, z, f = 0) => em(x, z, LAJE.x0 - f, LAJE.x1 + f, LAJE.z0 - f, LAJE.z1 + f) || em(x, z, HALF.deckE - f, HALF.deckD + f, HALF.z0 - f, HALF.z1 + f);
const piso = (x, z) => (naPista(x, z) ? Math.max(alturaPista(x, z), escadas(x, z) ?? 0) : escadas(x, z) ?? naArquib(x, z) ?? pisoBmx(x, z) ?? pisoDeck(x, z, solo) ?? pisoDoEntorno(x, z) ?? solo(x, z) + Math.max(0, 0.03 - soloBase(x, z)));
const anel = (p) => p.map((a, i) => [a, p[(i + 1) % p.length]]), caixaDe = ({ x0, z0, x1, z1 }) => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]], MUROS = [...murosDoLote(COM_PALCO), ...murosDaPlateia(COM_PALCO), ...MUROS_ALCA, ...MUROS_LESTE, ...anel(CERCA).map((m) => [...m, 'a cerca']), ...anel(QUADRA_P).map((m) => [...m, 'o alambrado']), [[-11.0, 37.8], [-11.0, 48.0], ''], [[ARQUIB_PEQ.x0, ARQUIB_PEQ.z1], [ARQUIB_PEQ.x1, ARQUIB_PEQ.z1], ''], [[-6.6, 36.6], [-4.3, 36.6], ''], ...anel(SOLAR_P).map((m) => [...m, '']), ...anel(caixaDe(CAIXA_SOLAR)).map((m) => [...m, '']), ...anel(BEIRA).map((m) => [...m, '', 1]), ...MUROS_DECK, [...MURETA, 'a mureta da ponte'], ...GUIA.slice(1).map((p, i) => [GUIA[i], p, ''])];
const cruza = (a, b, x0, z0, x1, z1) => { const l = (p, q, x, z) => (q[0] - p[0]) * (z - p[1]) - (q[1] - p[1]) * (x - p[0]); return l(a, b, x0, z0) * l(a, b, x1, z1) < 0 && l([x0, z0], [x1, z1], ...a) * l([x0, z0], [x1, z1], ...b) < 0; };
const TOCOS = [...ARVORES.map(([x, z, r]) => [x, z, r > 12 ? 5.2 : r > 4 ? 0.65 : 0.4]), ...TOCOS_DECK, ...TOCOS_OESTE, ...TOCOS_NORTE, ...TOCOS_LESTE, ...TOCOS_BMX, ...GUAPURUVUS.map(([x, z]) => [x, z, 0.4]), ...BANCOS.map(([x, z]) => [x, z, 0.65]), ...[[10.0, 8.7], [21.2, 15.0], [41.7, 14.4], [61.3, 14.4], [9.6, 49.9], [35.7, 50.0], [60.1, 50.0], [-20.8, 24.8], [-15.5, 53.2]].map(([x, z]) => [x, z, 0.35]), ...TOCOS_LOTE, ...TOCOS_ALCA, ...[...VAGAS, ...CARROS_LOTE].flatMap(([x, z, , a = 0]) => [-1.3, 0, 1.3].map((d) => [x + d * Math.cos(a), z - d * Math.sin(a), 1.1])), [CESTA.x, CESTA_POS.poste, 0.3], ...APARELHOS.map((a) => [a[1], a[2], a[5]]), ...MOTOS.map(([x, z]) => [x, z, 0.6]), [-11.5, 30.4, 0.6], [-18, 30.6, 0.6], [-26.5, 29.8, 0.6]];
// até onde se anda: o parque inteiro deste lado; na margem de lá, até o fim da pista de bicicross, sem passar da guia da avenida
const LIM = { x0: -66, x1: 660, z0: -190, z1: 156 },
  alemDaAlca = (x, z) => { const [d, , , lado] = naRua(EIXO_ALCA2, x, z); return lado > 0 || d < MEIA + 0.3; }, // o parque acaba na guia da segunda rua da alça
  fora = (x, z) => z < Math.min(-87, guiaSul(x) - 3 + Math.max(0, Math.min(4, (x - 484) * 0.2))) || z > (x < 100 ? 80 : curvaAv(x) + 6.4) || (x > 540 && alemDaAlca(x, z)), casa = (x, z) => em(x, z, SALAS.x - 0.45, 1.6, SALAS.z0 - 0.1, 47.1);
const empurra = (p) => { for (const [x, z, r] of TOCOS) { const d = Math.hypot(p.x - x, p.z - z), R = r + 0.25; if (d < R && d > 1e-4) { p.x = x + (p.x - x) / d * R; p.z = z + (p.z - z) / d * R; } } };
const barrado = (x0, z0, x, z) => !em(x, z, LIM.x0, LIM.x1, LIM.z0, LIM.z1) || fora(x, z) || (x > 255 && PAREDES_BMX.some(([a, b]) => cruza(a, b, x0, z0, x, z))) || casa(x, z) || (J.p.y > 4 && naPista(x0, z0) && z > HALF.z0 + 0.2 && (x < 1.8 || (x > 17.8 && z > 12.7 ))) || ((J.p.y < 1.9 || x > 474) && MUROS.some(([a, b, , agua]) => cruza(a, b, x0, z0, x, z) && !(agua && ((noDeck(x0, z0) && noDeck(x, z)) || noBarranco(x0, z0))))) || naGuarda(x0, z0, x, z, J.p.y + 0.02);
const pertoDoMuro = () => { for (const [a, b, nome] of MUROS) { if (!nome) continue; const dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz), k = ((J.p.x - a[0]) * dx + (J.p.z - a[1]) * dz) / l; if (k < 0.8 || k > l - 0.8) continue; const d = ((J.p.x - a[0]) * -dz + (J.p.z - a[1]) * dx) / l; if (Math.abs(d) < 1.3) return { nome, x: a[0] + dx / l * k + dz / l * 0.9 * Math.sign(d), z: a[1] + dz / l * k - dx / l * 0.9 * Math.sign(d) }; } return null; };

// ─── controles: alavanca e toque no celular; teclado e mouse no computador (iguais aos do Taquaral) ───
const T = {}, al = { x: 0, y: 0, id: null }, olho = { id: null, x: 0, y: 0 }; let corre = false;
addEventListener('keydown', (e) => { if (!T[e.code]) { if (e.code === 'Space') pular(); if (e.code === 'KeyF') agir(); if (e.code === 'KeyV' && J.modo === 'skate') skate.troca(); } T[e.code] = true; if (/Arrow|Space/.test(e.code)) e.preventDefault(); }); addEventListener('keyup', (e) => { T[e.code] = false; }); addEventListener('blur', () => { for (const k in T) T[k] = false; }); // trocou de janela com a tecla apertada: a pessoa para, em vez de seguir andando sozinha
const A = $('#alav'), bola = A.firstElementChild, mexe = (e) => { const r = A.getBoundingClientRect(), x = (e.clientX - r.left - 62) / 46, y = (e.clientY - r.top - 62) / 46, l = Math.max(1, Math.hypot(x, y)); al.x = x / l; al.y = y / l; bola.style.transform = `translate(${al.x * 38}px, ${al.y * 38}px)`; };
A.addEventListener('pointerdown', (e) => { al.id = e.pointerId; A.setPointerCapture(e.pointerId); mexe(e); }); A.addEventListener('pointermove', (e) => { if (e.pointerId === al.id) mexe(e); }); for (const f of ['pointerup', 'pointercancel']) A.addEventListener(f, () => { al.id = null; al.x = al.y = 0; bola.style.transform = ''; });
const C = renderer.domElement; C.addEventListener('pointerdown', (e) => { olho.id = e.pointerId; olho.x = e.clientX; olho.y = e.clientY; C.setPointerCapture(e.pointerId); }); C.addEventListener('pointermove', (e) => { if (e.pointerId !== olho.id) return; J.giro += (e.clientX - olho.x) * 0.0062; J.incl = Math.max(-0.12, Math.min(1.25, J.incl + (e.clientY - olho.y) * 0.0045)); olho.x = e.clientX; olho.y = e.clientY; J.mexeu = 0; }); for (const f of ['pointerup', 'pointercancel']) C.addEventListener(f, () => { olho.id = null; }); C.addEventListener('wheel', (e) => { J.dist = Math.max(3, Math.min(16, J.dist * (1 + Math.sign(e.deltaY) * 0.08))); }, { passive: true });
$('#bCorre').addEventListener('pointerdown', (e) => { corre = !corre; e.currentTarget.classList.toggle('ativo', corre); }); $('#bPula').addEventListener('pointerdown', () => pular());
function pular() { if (J.modo || J.noAr) return; if (J.nada) return; if (nado.mergulha()) return; J.vy = 6.6; J.noAr = true; J.tAr = 0; eu.toca('Parado', 1, 0.1); }

// ─── lugares, aviso e botão de ação ───
const LUGARES = [['Pista de Skate', 33, 32, 15], ['Half Pipe', 10, 18.4, 8], ['Arquibancada', 34, 58, 14], ['Meia Quadra de Basquete', (QUADRA.x0 + QUADRA.x1) / 2, (QUADRA.z0 + QUADRA.z1) / 2, 10], ['Banheiros', -1.2, 18.4, 5], ['Salas de Material', -1.3, 38.6, 5], ['Academia ao Ar Livre', (ACADEMIA.x0 + ACADEMIA.x1) / 2, (ACADEMIA.z0 + ACADEMIA.z1) / 2, 6], ['Jardim dos Bancos', 34, 9.5, 9], ['Ruína da Ponte Férrea', 29, -10, 9], ['Córrego Barnabé', 90, -4, 9], ['Estacionamento', -43, 20, 9], ['Entrada da Trilha', -55.5, -11, 6], ['Ponte', -54, -58, 8], ['Margem de Lá', 20, -75.6, 12], ['Bosque dos Ipês', 130, 58, 14], ['Caminho do Bosque', 300, 107.6, 16], ['Beira do Lago', 350, 57.2, 16], ['Volta da Figueira', 455, 5.4, 14], ['Estacionamento da Figueira', 530, 64, 20], ['Deck do Lago', 391, 41, 17], ['Árvore Centenária', 463, 23, 16], ['Estação de Hidratação', 507.6, 84.6, 7], ['Jardim das Folhas', 536, -152, 26], ['Rua da Alça', 572, -40, 20], ['Jardim da Avenida', 560, 122, 22], ['Estacionamento do Lago', 450, -138, 20], ['Campo de Futebol', 218, -70, 17], ['Pista de Bicicross', ...paraMundo(0, 4), 34], ['Largada do Bicicross', ...paraMundo(60, -8.5), 9]], VISTA = { 'Estação de Hidratação': [505.6, 88.2, 507.6, 82.6], 'Jardim das Folhas': [532, -136, 545, -152], 'Rua da Alça': [567.5, -36, 562, -70], 'Jardim da Avenida': [546, 137, 566, 114], 'Estacionamento do Lago': [462, -146, 445, -128], 'Deck do Lago': [371.4, 53, 384, 36], 'Árvore Centenária': [440, 14, 463, 23], 'Estacionamento da Figueira': [521, 74, 531, 44], 'Caminho do Bosque': [292, 106.1, 340, 116], 'Beira do Lago': [336, 54, 372.8, 62], 'Volta da Figueira': [441, 19.4, 465, -1], 'Campo de Futebol': [215, -83.6, 217, -60], 'Pista de Bicicross': [...paraMundo(38, -16), ...paraMundo(0, -8)], 'Largada do Bicicross': [...paraMundo(58, -8.7), ...paraMundo(20, -8.7)], 'Ruína da Ponte Férrea': [28.6, -11.4, 42.6, -31], 'Córrego Barnabé': [88, -4.6, 70, -22], Ponte: [-55.6, -51, -46, -66], Estacionamento: [-43, 40, -43, 10], 'Entrada da Trilha': [-57.5, -13.2, -30, -12], 'Margem de Lá': [18, -75.8, 40, -74], 'Pista de Skate': [43.5, 48.4], 'Half Pipe': [12, 27.5], Arquibancada: [33.3, 53.4], 'Meia Quadra de Basquete': [-21.3, 40.4, -20.5, 36.1], Banheiros: [-1.2, 27.4, 0.2, 20], 'Salas de Material': [-1.9, 34.5, -0.9, 41] } /* a câmera fica atrás: nenhum ponto a deixa do outro lado de uma cerca */;
let aqui = null, some = 0; const aviso = (t) => { $('#lugar').textContent = t; $('#lugar').style.opacity = 1; some = uTempo.value + 3; };
const bAcao = $('#bAcao'), pisca = $('#pisca'); let acao = null, escuro = null; const apaga = (faz) => { if (!escuro) escuro = { t: 0, faz }; }, zera = () => { J.v = J.vy = 0; J.noAr = J.nada = J.salta = false; J.arrem = J.deita = J.desliza = J.boia = 0; J.pousa = 9; eu.corpo.position.set(0, 0, 0); eu.corpo.rotation.set(0, 0, 0); eu.solta(); };
const agir = () => { if (acao && !escuro) acao[1](); }; bAcao.addEventListener('pointerdown', agir);
const bola_ = criarBasquete(); cena.add(bola_.g); const agua_ = criarHidratacao(solo, () => sons.mudo); cena.add(agua_.g);
const segredos = criarSegredos({ solo, nivel: NIVEL, uTempo, mudo: () => sons.mudo }), passeio = criarPasseio({ piso, nivel: NIVEL, loader }), orquestra = COM_PALCO ? criarOrquestra({ solo, nivel: NIVEL }) : null; cena.add(segredos.g, passeio.g); if (orquestra) cena.add(orquestra.g);
const noite = criarNoite({ cena, ceu, sol, renderer, solo, nivel: NIVEL, SOL, casas: cidade.userData.casas }); const vagalumes = criarVagalumes({ solo, naGrama, lampadas: noite.lampadas, nivel: NIVEL, uTempo }); const capivaras = criarCapivaras({ solo, loader, nivel: NIVEL, livre: (x, z) => naGrama(x, z) && solo(x, z) > NIVEL_LAGO + 0.5 && !ARVORES.some(([a, b, r]) => Math.hypot(a - x, b - z) < (r > 4 ? 1.1 : 0.8)) }), saiba = criarSaibaMais(); cena.add(noite.g, vagalumes.g, capivaras.g); if (Q.has('noite')) noite.vai(Math.max(0, Math.min(1, +Q.get('noite'))));
{ const b = $('#bNoite'), poe = () => { b.innerHTML = noite.alvo ? '☀️<br>Amanhecer' : '🌙<br>Anoitecer'; }; poe(); b.addEventListener('click', () => { const v = noite.troca(); poe(); b.blur(); aviso(v ? 'A noite vem chegando…' : 'O dia vem clareando…'); }); }
// músicos e quem passeia com cachorro: segunda leva de gente, com os movimentos próprios deste parque
let gente2 = null; const GENTE2 = carregarGente('/modelos/torcida/', { ids: ['m002', 'm012', 'm019', 'm026', 'f001', 'f006', 'f014', 'f022'], max: 6, aniso: NIVEL > 1 ? 2 : 4, sombraLonge: NIVEL < 2, extras: '/ecologico/orquestra.json', so: ['violino', 'violoncelo', 'clarinete', 'trompete', 'timpano', 'regente', 'guia', 'idle_neutral_01'] }).then((G) => { gente2 = G; cena.add(G.grupo); }).catch((e) => console.warn('orquestra', e));
function maisGente(dt) { const L = [...passeio.atualizar(dt, J, cam), ...(orquestra?.atualizar(uTempo.value, dt, J, cam) || []), ...futebol.barreira()]; if (!gente2) return; gente2.mostrar(L, (p) => (Math.hypot(p.m.elements[12] - cam.position.x, p.m.elements[14] - cam.position.z) < [16, 9, 5][NIVEL] ? 0 : 1)); for (const p of Object.values(gente2.pessoas)) for (const l of p.lods) l.visible = l.count > 0; }
function acaoNaTela(dt) {
  if (escuro) { escuro.t += dt; pisca.style.opacity = Math.max(0, 1 - Math.abs(escuro.t - 0.3) / 0.3) * 1.4; if (escuro.t > 0.3 && escuro.faz) { escuro.faz(); escuro.faz = null; camera(9); } if (escuro.t > 0.6) { escuro = null; pisca.style.opacity = 0; } }
  let n = null; if (J.nada) n = ['Sair da água', () => { const [x, z] = chegada(J.p.x, J.p.z); levar(x, z); }]; else if (!J.modo && !J.noAr) { const d = bola_.perto(J.p.x, J.p.z), m = pertoDoMuro(), bicho = passeio.perto(J.p.x, J.p.z), segredo = segredos.perto(J.p.x, J.p.z), historia = saiba.perto(J.p.x, J.p.z), ap = pertoAparelho(J.p.x, J.p.z), gol = pertoDoGol(J.p.x, J.p.z); if (d) n = ['🏀 Arremessar', () => { J.ang = Math.atan2(CESTA.x - J.p.x, -(CESTA.z - J.p.z)); J.arrem = 0.5; bola_.arremessa(J.p, bola_.perto(J.p.x, J.p.z) ?? d, J.v < 0.6); }]; else if (agua_.perto(J.p.x, J.p.z)) n = ['💧 Se refrescar', () => { J.ang = agua_.olhar(J.p.x, J.p.z); agua_.solta(); aviso('Água fresca!'); }]; else if (bicho) n = [`🐶 Fazer carinho`, () => { aviso(passeio.carinho(bicho, J)); }]; else if (segredo) n = [segredo.rotulo, segredo.fn]; else if (ap !== null) n = ['💪 ' + USOS[TIPOS[ap]].diz, () => entrarAcademia(ap)]; else if (gol !== null) n = ['⚽ Bater pênalti', () => entrarFutebol(gol)]; else if (historia) n = saiba.aberto ? null : [historia.rotulo, historia.fn]; else if (naPistaBmx(J.p.x, J.p.z)) n = ['🚲 Andar de bicicross', entrarBmx]; else if (naPista(J.p.x, J.p.z, 1.2)) n = ['🛹 Andar de skate', entrarSkate]; else if (m) n = [`Passar ${m.nome.replace(/^a /, 'pela ').replace(/^o /, 'pelo ')}`, () => { J.p.x = m.x; J.p.z = m.z; }]; }
  if (n?.[0] !== acao?.[0]) { bAcao.style.display = n ? 'block' : 'none'; if (n) bAcao.textContent = n[0]; } acao = n;
}

// ─── skate: começa na rampa onde a pessoa está; a turma da pista dá a vez ───
const skate = criarSkate(palco); cena.add(skate.g);
function entrarSkate() { const de = largadaEm(J.p.x, J.p.z); apaga(() => { zera(); J.modo = 'skate'; J.distAntes = J.dist; J.dist = 4.9; J.incl = 0.27; J.mexeu = 9; document.body.classList.add('noSkate'); skatistas.grupo.visible = false; skate.iniciar(false, de); vira(); }); }
const vira = () => { const S = skate.S; J.p.set(S.u, S.y * 0.82, S.v); J.ang = S.a; J.meio = +(skate.area === 'half'); J.giro = J.meio ? 0 : S.a; J.dist = J.meio ? 9.4 : 4.9; camera(9); }; skate.mudou = vira;
skate.aoSair(() => { if (J.modo === 'skate') apaga(() => { const S = skate.S; skate.fecha(); document.body.classList.remove('noSkate'); skatistas.grupo.visible = true; J.modo = null; J.dist = J.distAntes; J.meio = 0; zera(); J.p.set(S.u, piso(S.u, S.v), S.v); J.ang = J.giro = S.a; J.incl = 0.2; }); });
function noSkate(dt, fx, fy) {
  const S = skate.anda(dt, fx, fy, T), half = skate.area === 'half'; J.ang = S.a; J.v = S.s; J.p.set(S.u, S.y * (half ? 0.7 : 0.82), S.v); skate.posar(eu, dt);
  // na rua a câmera segue a prancha; no half ela fica na ponta aberta, olhando ao longo dele, para não girar a cada subida
  J.dist += ((half ? 9.4 : 4.9) - J.dist) * Math.min(1, dt * 2.5); J.meio = (J.meio || 0) + (+half - (J.meio || 0)) * Math.min(1, dt * 2.5);
  if (olho.id === null) { J.mexeu = (J.mexeu ?? 9) + dt; if (J.mexeu > 0.7 && (half || !(S.modo === 'ar' && S.vert) && S.modo !== 'para' && S.modo !== 'queda')) { const d = giroCerto((half ? 0 : J.ang) - J.giro); J.giro += d * Math.min(1, dt * (half ? 2.2 : Math.abs(d) > 1.6 ? 2.6 : 4)); J.incl += ((half ? 0.12 : 0.27) - J.incl) * Math.min(1, dt * 2); } }
}

// ─── jogos curtos: academia ───
const painel = criarPainel(), academia = criarAcademia({ nivel: NIVEL }); cena.add(academia.g); const TOTAL_USOS = Object.keys(USOS).length;
const entrarModo = (modo, faz) => apaga(() => { zera(); J.modo = modo; J.antes = { dist: J.dist, incl: J.incl }; faz(); camera(9); }), sairModo = (faz) => apaga(() => { faz(); painel.fecha(); J.modo = null; zera(); J.dist = J.antes.dist; J.incl = J.antes.incl; J.p.y = piso(J.p.x, J.p.z); });
function entrarAcademia(i) { entrarModo('academia', () => { const u = USOS[TIPOS[i]], e = academia.entra(i); J.p.set(e.x, 0, e.z); J.ang = e.ang; J.giro = e.ang + (u.cam ?? 2.45); J.dist = 3.5; J.incl = 0.16; const pe = J.p.clone();
  painel.abre({ titulo: '💪 ' + u.nome, dica: 'Espaço: uma repetição · toque quando o anel ficar verde · Esc: sair', botoes: [{ k: 'forca', t: 'Força!', g: 1, anel: 1, tecla: 'Space', faz: (v) => { if (v) { academia.S.toque(); som(180, 0.12, 0.07, 'sine', 0.7); if (academia.S.aviso === 'cedo') painel.avisa('Calma, espere o verde', 0.8, 'ruim'); } } }], sair: () => sairModo(() => { academia.sai(eu); const a = APARELHOS[i], d = V(pe.x - a[1], 0, pe.z - a[2]); if (d.length() < 0.2) d.set(1, 0, 0); d.setLength(a[5] + 0.4); J.p.set(a[1] + d.x, 0, a[2] + d.z); empurra(J.p); }) }); painel.avisa(`Faça ${SERIE} repetições no ritmo`, 2.4); }); }
function naAcademia(dt) { const S = academia.S; if (S.anda(dt)) { const n = academia.marca(); painel.avisa((S.perfeita ? 'Série perfeita! 🏆' : 'Série completa! 💪') + (n >= TOTAL_USOS ? ' Você já usou todos os aparelhos!' : ''), 3, 'bom'); } academia.posar(eu, J, dt); painel.anel('forca', S.indo ? S.fase : 0, S.indo && S.fase >= VERDE); painel.placar(`${S.feitas} de ${SERIE}`, (S.seguidas > 1 ? `🔥 ${S.seguidas} no ritmo\n` : '') + `Aparelhos usados: ${Object.keys(academia.dados.feitos).length} de ${TOTAL_USOS}`); }

// ─── pênaltis e faltas no campo; o goleiro só é baixado na primeira vez ───
const futebol = criarFutebol({ solo, painel, nivel: NIVEL }); cena.add(futebol.g); let pedeGoleiro = null;
const doChute = () => { const q = futebol.ponto(); J.p.set(q.x, q.y, q.z); J.ang = J.giro = q.ang; }; futebol.mudou = doChute;
function entrarFutebol(i, falta = false) { pedeGoleiro ||= pessoa({ ...escolhido(null, quem.id === 'tiozao' ? 'viking' : 'tiozao'), itens: [] }, 1.8).then((p) => futebol.vesteGoleiro(p)).catch((e) => console.warn('goleiro', e));
  const abre = (f) => { const e = futebol.entra(i, f); J.p.set(e.x, e.y, e.z); J.ang = J.giro = e.ang; J.dist = f ? 6 : 5.2; J.incl = f ? 0.17 : 0.15; ajusta(); cam.fov *= f ? 0.62 : 0.72; cam.updateProjectionMatrix(); painel.abre({ titulo: f ? '⚽ Falta' : '⚽ Pênalti', alavanca: true, dica: 'Setas: mirar · Espaço: segure para dar força e solte no verde<br>Setas para os lados com a força: efeito · Esc: sair', botoes: [{ k: 'chute', t: 'Chutar', g: 1, tecla: 'Space', faz: (v) => futebol.segura(v) }], cima: [{ t: f ? 'Pênaltis' : 'Faltas', faz: () => apaga(() => { abre(!f); camera(9); }) }], sair: () => sairModo(() => { futebol.sai(eu); painel.forca(null); ajusta(); }) }); painel.avisa('Mire, segure e solte no verde', 2.2); futebol.anda(0, 0, 0, eu); };
  entrarModo('futebol', () => abre(falta)); }

// ─── bicicross: contra o relógio, com portão, saltos e curvas inclinadas ───
const corrida = criarBmx({ painel, portao: bmx.userData.portao, luzes: bmx.userData.luzes }); cena.add(corrida.g);
const alinha = () => { const e = corrida.comeca(eu); J.p.set(e.x, e.y, e.z); J.ang = J.giro = e.ang; };
function entrarBmx() { entrarModo('bmx', () => { alinha(); J.dist = innerWidth < innerHeight ? 6.2 : 5.2; J.incl = 0.26; painel.abre({ titulo: '🚲 Bicicross', alavanca: true, dica: 'Seta para cima: pedalar · Lados: escolher a linha<br>Espaço: segure na descida e solte no anel verde para saltar · Esc: sair', botoes: [{ k: 'salto', t: 'Saltar', g: 1, anel: 1, tecla: 'Space', faz: (v) => corrida.segura(v) }], cima: [{ t: 'De novo', faz: () => apaga(() => { alinha(); camera(9); }) }], sair: () => sairModo(() => corrida.sai(eu)) }); painel.avisa('Pedale quando o portão cair', 2.2); corrida.anda(0, 0, 0, eu, J); }); }

// ─── mapa redondo e mapa grande ───
const M = $('#mapa'), g = M.getContext('2d'), base = document.createElement('canvas');
{ const k = 3, W = LIM.x1 - LIM.x0, H = LIM.z1 - LIM.z0; base.width = W * k; base.height = H * k; const b = base.getContext('2d'); b.scale(k, k); b.translate(-LIM.x0, -LIM.z0); b.lineCap = b.lineJoin = 'round'; const cor = (c) => '#' + new THREE.Color(c).getHexString(), r = (q, c) => { b.fillStyle = c; b.fillRect(q.x0, q.z0, q.x1 - q.x0, q.z1 - q.z0); }, f = (p, c, s) => { b.beginPath(); p.forEach((q, i) => (i ? b.lineTo(...q) : b.moveTo(...q))); b.strokeStyle = c; b.lineWidth = s; b.stroke(); }, av = (d) => Array.from({ length: 108 }, (_, i) => [LIM.x0 + i * 6, curvaAv(LIM.x0 + i * 6) + d]);
  b.fillStyle = '#8dbb62'; b.fillRect(LIM.x0, LIM.z0, W, H); f(av(11), '#8d8f94', 10.4); f(av(1.95), '#5f6065', 3.9); f(CORREGO, '#f3e6cf', 3); f(CAMINHO, '#f3e6cf', 3.4); f(CAMINHO_ESTACIONA, '#f3e6cf', 3); { b.fillStyle = '#8d8f94'; b.beginPath(); for (const q of LOTE) b.lineTo(...q); b.fill(); } f(EIXO_ALCA, '#8d8f94', 9); f(EIXO_ALCA2, '#8d8f94', 9); f(RAMO, '#8d8f94', 7); f(CALCADA_ALCA, '#d9cfc4', 3); f(CAMINHO_JARDIM, '#5f6065', 2.8); f(CAMINHO_JARDIM_N, '#5f6065', 2.7); b.fillStyle = '#8d8f94'; b.beginPath(); for (const q of LOTE_N) b.lineTo(...q); b.fill(); for (const Q of FOLHAS) { b.fillStyle = '#4f7d38'; b.beginPath(); for (const q of Q) b.lineTo(...q); b.fill(); } for (const P of PASSARELAS) f(P, '#f3e6cf', 2.8); for (const [x, z, R] of ARVORES) { b.fillStyle = '#6fa34c'; b.beginPath(); b.arc(x, z, R, 0, 7); b.fill(); } const pol = (p, c) => { b.fillStyle = c; b.beginPath(); for (const q of p) b.lineTo(...q); b.fill(); }; pol(AGUA, '#5b98a6'); b.fillStyle = '#7a5648'; b.fillRect(DECK.x0, DECK.z0, DECK.x1 - DECK.x0, DECK.z1 - DECK.z0); pol(CANTOS_RUINA, '#a08d78'); pol(PATIO, '#b9b3ab'); f([...Array.from({ length: 26 }, (_, i) => [eixoOeste(42 - i * 4), 42 - i * 4]), ...CICLO_N], '#5f6065', 3.9); f(Array.from({ length: 96 }, (_, i) => [-36 + i * 5.4, guiaSul(-36 + i * 5.4) - 7]), '#8d8f94', 13.6); f(CAMINHO_N, '#5f6065', 2.4); f(CAMINHO_N2, '#5f6065', 2.8); pol(CAMPO, '#9cc66c'); f([...CAMPO.slice(1), CAMPO[0], CAMPO[1]], '#ffffff', 0.6); { const T = (t, c) => pol([...t.f.map((q) => paraMundo(q[0], q[1])), ...t.f.map((q) => paraMundo(q[2], q[3])).reverse()], c); for (const [n, t] of Object.entries(TRECHOS)) T(t, n === 'curva1' ? '#2b86cc' : n.startsWith('reta2') ? '#b23a45' : '#4b4b50'); const q = (o, c) => pol([[o.s0, o.t0], [o.s1, o.t0], [o.s1, o.t1], [o.s0, o.t1]].map((p) => paraMundo(...p)), c); q(ARQ, '#c4c3bb'); q(PREDIO, '#dfe6ea'); q({ s0: 56.5, s1: 66, t0: -14.4, t1: -2.9 }, '#ffffff'); } b.fillStyle = cor(CORES.quadra); b.beginPath(); for (const q of QUADRA_P) b.lineTo(...q); b.fill(); r(ACADEMIA, '#4c97dc'); r(ARQUIB, '#b5b3aa'); r(ARQUIB_PEQ, '#45a4e4'); r(SOLAR, '#34456f'); r(LAJE, '#c4c6bf'); for (const p of PECAS) { const a = p.pts[0][0], c = p.pts.at(-1)[0]; r(p.eixo === 'x' ? { x0: a, x1: c, z0: p.v0, z1: p.v1 } : { x0: p.v0, x1: p.v1, z0: a, z1: c }, '#8d939b'); } r({ x0: HALF.deckE, x1: HALF.deckD, z0: HALF.z0, z1: HALF.z1 }, '#33343c'); r({ x0: HALF.x0, x1: HALF.x1, z0: HALF.z0, z1: HALF.z1 }, cor(COR.azulHalf)); f([...CERCA, CERCA[0]], '#ffffff', 0.6); base.k = k; }
const seta = (c, t) => { c.fillStyle = '#ffd21f'; c.strokeStyle = '#10233f'; c.lineWidth = 3 * t; c.beginPath(); c.moveTo(0, -15 * t); c.lineTo(10 * t, 11 * t); c.lineTo(0, 5 * t); c.lineTo(-10 * t, 11 * t); c.closePath(); c.fill(); c.stroke(); };
function minimapa() { if (J.modo) return; const E = 2.4; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, 264, 264); g.save(); g.beginPath(); g.arc(132, 132, 130, 0, 7); g.clip(); g.fillStyle = '#c9c2b4'; g.fillRect(0, 0, 264, 264); g.translate(132, 132); g.rotate(-J.giro); g.scale(E, E); g.drawImage(base, LIM.x0 - J.p.x, LIM.z0 - J.p.z, base.width / base.k, base.height / base.k); for (const [, x, z] of LUGARES) { g.fillStyle = '#d3223a'; g.strokeStyle = '#fff'; g.lineWidth = 0.9; g.beginPath(); g.arc(x - J.p.x, z - J.p.z, 2.6, 0, 7); g.fill(); g.stroke(); } g.restore(); g.save(); g.translate(132, 132); g.rotate(J.ang - J.giro); seta(g, 1); g.restore(); }
const mapao = $('#mapao'), telaM = $('#telaM'); let pinos = [];
function abreMapa() { if (J.modo) return; mapao.style.display = 'flex'; const W = Math.min(innerWidth - 24, (innerHeight - (innerWidth > innerHeight ? 176 : 330)) * base.width / base.height), H = W * base.height / base.width, k = Math.min(2, devicePixelRatio || 1); telaM.width = W * k; telaM.height = H * k; telaM.style.width = W + 'px'; telaM.style.height = H + 'px'; const c = telaM.getContext('2d'), e = telaM.width / (LIM.x1 - LIM.x0); c.drawImage(base, 0, 0, telaM.width, telaM.height); telaM.escala = e / k; const P = pinos = LUGARES.map(([, x, z]) => [(x - LIM.x0) * e, (z - LIM.z0) * e]), F = P.map((q) => [...q]), D = 21 * k; /* os números que caem um em cima do outro se afastam, com um fio até o lugar */ for (let n = 0; n < 60; n++) for (let i = 0; i < P.length; i++) { for (let j = 0; j < i; j++) { const dx = P[i][0] - P[j][0], dy = P[i][1] - P[j][1] || 0.01, d = Math.hypot(dx, dy), m = (D - d) / 2 / d; if (d < D) { P[i][0] += dx * m; P[i][1] += dy * m; P[j][0] -= dx * m; P[j][1] -= dy * m; } } P[i][0] = Math.max(11 * k, Math.min(telaM.width - 11 * k, P[i][0])); P[i][1] = Math.max(11 * k, Math.min(telaM.height - 11 * k, P[i][1])); } c.strokeStyle = '#fff'; c.lineWidth = 1.5 * k; P.forEach(([u, v], i) => { c.beginPath(); c.moveTo(u, v); c.lineTo(...F[i]); c.stroke(); }); P.forEach(([u, v], i) => { c.fillStyle = '#d3223a'; c.strokeStyle = '#fff'; c.lineWidth = 2 * k; c.beginPath(); c.arc(u, v, 10 * k, 0, 7); c.fill(); c.stroke(); c.fillStyle = '#fff'; c.font = `800 ${11 * k}px system-ui, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(i + 1, u, v + 0.5 * k); }); c.save(); c.translate((J.p.x - LIM.x0) * e, (J.p.z - LIM.z0) * e); c.rotate(J.ang); seta(c, 0.8 * k); c.restore(); }
// toque no mapa em cima da água, das placas, de uma casa ou fora do parque: a pessoa chega no chão firme mais perto
const dentroDe = (p, x, z) => { let d = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) { const [a, b] = p[i], [u, v] = p[j]; if (b > z !== v > z && x < (u - a) * (z - b) / (v - b) + a) d = !d; } return d; };
const firme = (x, z) => em(x, z, LIM.x0 + 1, LIM.x1 - 1, LIM.z0 + 1, LIM.z1 - 1) && !fora(x, z) && !casa(x, z) && !dentroDe(SOLAR_P, x, z) && (!dentroDe(BEIRA, x, z) || noDeck(x, z));
function chegada(x, z) { if (firme(x, z)) return [x, z]; for (let r = 1; r < 130; r += 1) for (let i = 0; i < 32; i++) { const a = i / 16 * Math.PI, u = x + Math.sin(a) * r, v = z + Math.cos(a) * r; if (firme(u, v)) { const s = 1.2 / r, b = [u + (u - x) * s, v + (v - z) * s]; return firme(...b) ? b : [u, v]; } } return [LUGARES[0][1], LUGARES[0][2]]; }
function levar(x, z, nome, olha) { mapao.style.display = 'none'; apaga(() => { zera(); const c = V(x, 0, z); empurra(c); J.p.set(c.x, piso(c.x, c.z), c.z); if (olha) J.ang = J.giro = Math.atan2(olha[0] - x, -(olha[1] - z)); J.incl = 0.2; if (nome) { aqui = nome; aviso(nome); } }); }
const vaiPara = (i) => { const [n, x, z] = LUGARES[i], v = VISTA[n]; if (v) levar(v[0], v[1], n, v.length > 2 ? v.slice(2) : [x, z]); else levar(x, z, n); };
$('#listaM').append(...LUGARES.map(([n], i) => { const b = document.createElement('button'); b.innerHTML = `<i>${i + 1}</i>`; b.append(n); b.addEventListener('click', () => vaiPara(i)); return b; }));
telaM.addEventListener('click', (e) => { const r = telaM.getBoundingClientRect(), s = telaM.escala, x = (e.clientX - r.left) / s + LIM.x0, z = (e.clientY - r.top) / s + LIM.z0, f = telaM.width / r.width, p = pinos.map((q, i) => [Math.hypot(q[0] / f - (e.clientX - r.left), q[1] / f - (e.clientY - r.top)), i]).sort((a, b) => a[0] - b[0])[0]; if (p[0] < 13) vaiPara(p[1]); else levar(...chegada(x, z)); });
M.addEventListener('click', abreMapa); $('#dica').addEventListener('click', abreMapa); $('#fechaM').addEventListener('click', () => { mapao.style.display = 'none'; }); addEventListener('keydown', (e) => { if (e.code === 'KeyM') { if (mapao.style.display === 'flex') mapao.style.display = 'none'; else abreMapa(); } });

// ─── som: folhas, aves, passos e a água do córrego ───
const doCorrego = (x, z) => { let d = 1e9; for (const [a, b] of AGUA) d = Math.min(d, (a - x) ** 2 + (b - z) ** 2); return Math.sqrt(d) - 2; }, sons = criarSons({ margem: doCorrego, naGrama: (x, z) => naGrama(x, z), lugares: [] });
{ const b = $('#bSom'), poe = (v) => { sons.silencia(v); b.textContent = v ? '🔇' : '🔊'; b.setAttribute('aria-label', v ? 'Ligar o som' : 'Desligar o som'); try { localStorage.setItem('ecologico-mudo', v ? '1' : '0'); } catch { /* sem armazenamento */ } }; poe(guarda('ecologico-mudo') === '1'); b.addEventListener('click', () => { sons.liga(); poe(!sons.mudo); b.blur(); }); for (const ev of ['pointerdown', 'pointerup', 'keydown']) addEventListener(ev, () => sons.liga()); document.addEventListener('visibilitychange', () => sons.silencia(document.hidden || b.textContent === '🔇')); }

const nado = criarNado({ J, eu, uTempo, piso, sons, nivel: NIVEL }), pe = V(0, 0, 0); cena.add(nado.g);

// ─── cada quadro ───
const alvo = V(0, 0, 0), des = V(0, 0, 0); let conta = 0;
function camera(dt) {
  alvo.copy(J.p); alvo.y += J.modo ? 1.05 : 1.45; alvo.x += Math.max(-4, Math.min(4, ((HALF.x0 + HALF.x1) / 2 - alvo.x) * 0.62)) * (J.meio || 0); /* no half a câmera fica perto do meio */ const ci = Math.cos(J.incl), d = J.dist; des.set(alvo.x - Math.sin(J.giro) * ci * d, alvo.y + Math.sin(J.incl) * d + 0.25, alvo.z + Math.cos(J.giro) * ci * d); des.y = Math.max(des.y, piso(des.x, des.z) + 0.5, NIVEL_LAGO + 0.4);
  if (dt < 1) cam.position.lerp(des, Math.min(1, dt * 9)); else cam.position.copy(des); cam.lookAt(alvo);
}
function andar(dt, fx, fy) {
  const forca = Math.min(1, Math.hypot(fx, fy)), correndo = corre || T.ShiftLeft || T.ShiftRight; if (forca > 0.12) { if (!J.salta) J.ang += giroCerto(J.giro + Math.atan2(fx, fy) - J.ang) * Math.min(1, dt * (J.nada ? 5 : 10)); if (olho.id === null && Math.abs(fx) > 0.25) J.giro += fx * dt * 0.75; }
  J.desliza = Math.max(0, (J.desliza || 0) - dt); if (!J.salta && J.desliza <= 0) J.v += ((forca > 0.12 ? (J.nada ? (correndo ? 2.4 : 1.5) : correndo ? 6.4 : 2) * Math.max(0.55, forca) : 0) - J.v) * Math.min(1, dt * (J.noAr ? 1.5 : 7));
  // degrau alto só pulando; de cima dos decks só se desce pulando ou pela escada
  const pode = (x, z) => { if (J.salta) return em(x, z, LIM.x0, LIM.x1, LIM.z0, LIM.z1) && piso(x, z) < J.p.y + 0.3; if (J.nada) return nado.livre(x, z); const h = piso(x, z); return !barrado(J.p.x, J.p.z, x, z) && h - J.p.y < 0.5 && (J.noAr || J.p.y - h < (J.p.y > 1.2 ? 0.6 : 1.3)); }, nx = J.p.x + Math.sin(J.ang) * J.v * dt, nz = J.p.z - Math.cos(J.ang) * J.v * dt, a = V(nx, 0, nz); empurra(a); if (pode(a.x, a.z)) { J.p.x = a.x; J.p.z = a.z; } else if (pode(a.x, J.p.z)) J.p.x = a.x; else if (pode(J.p.x, a.z)) J.p.z = a.z;
  const h = piso(J.p.x, J.p.z); const funda = J.p.y < 0 && nado.funda(J.p.x, J.p.z); if (J.noAr) { J.tAr = (J.tAr || 0) + dt; J.vy -= (J.salta ? 13 : 17) * dt; J.p.y += J.vy * dt; if (J.vy < 0 && funda && J.p.y < NIVEL_LAGO - 0.5) { const m = J.salta; nado.respingo(J.p.x, J.p.z, Math.min(1.5, -J.vy / 6)); J.noAr = J.salta = false; J.nada = true; J.afunda = m ? 1.2 : 0.7; J.v = m ? 3.4 : J.v * 0.5; J.desliza = m ? 1.1 : 0; } else if (J.vy < 0 && !funda && J.p.y <= h) { J.p.y = h; J.vy = 0; J.noAr = J.salta = false; J.pousa = 0; } } else if (J.nada) nado.boia(dt); else if (funda) { J.nada = true; J.afunda = 0; nado.respingo(J.p.x, J.p.z, 0.35); } else if (h < J.p.y - 0.8) { J.noAr = true; J.vy = 0; J.tAr = 0; } else J.p.y += (h - J.p.y) * Math.min(1, dt * 14);
  J.pousa = (J.pousa ?? 9) + dt; if (J.noAr) eu.toca('Parado', 1, 0.1); else { if (J.nada) eu.toca('Parado'); else if (J.v > 3.4) eu.toca('Run_02', J.v / 6); else if (J.v > 0.25) eu.toca('Walking', J.v / 1.7); else eu.toca('Parado'); }
  eu.f.position.copy(J.p); eu.f.rotation.set(0, Math.PI - J.ang, 0); nado.postura(dt, pe); if (!J.salta && !J.nada) posarPulo(eu, J); if (J.arrem > 0) { J.arrem -= dt; mergulhar(eu, Math.sin(Math.min(1, (0.5 - J.arrem) * 4) * Math.PI / 2) * Math.min(1, J.arrem * 5)); }
}
function vivo(dt) { ceu.position.copy(cam.position); noite.atualizar(dt, FOTO ? cam.position : J.p, cam); vagalumes.atualizar(noite.n, renderer); arv.atualizar(cam); if (cam.position.x > 142) { const m = (aLeste(cam.position.x, cam.position.z) ? M4 : deCa(cam.position.x, cam.position.z) ? M3 : M2).mascara; gramado.trocar(m, m.uP.value); } else gramado.trocar(mascara, P1); gramado.atualizar(cam); if (!Q_.grama) gramado.grupo.visible = false; povo.atualizar(dt, J, cam); maisGente(dt); if (skatistas.grupo.visible) skatistas.atualizar(dt, cam); }
const Q_ = { ...PASSOS[0] };
function passo(dt) {
  uTempo.value += dt; const fx = Math.max(-1, Math.min(1, al.x + (T.KeyD || T.ArrowRight ? 1 : 0) - (T.KeyA || T.ArrowLeft ? 1 : 0))), fy = Math.max(-1, Math.min(1, -al.y + (T.KeyW || T.ArrowUp ? 1 : 0) - (T.KeyS || T.ArrowDown ? 1 : 0)));
  if (J.modo === 'skate') noSkate(dt, fx, fy); else if (J.modo === 'academia') naAcademia(dt); else if (J.modo === 'futebol') { futebol.anda(dt, fx, fy, eu); } else if (J.modo === 'bmx') corrida.anda(dt, fx, fy, eu, J); else andar(dt, fx, fy);
  if (J.modo) painel.atualizar(dt);
  sons.atualizar(dt, J, J.giro); nado.atualizar(dt); bola_.atualizar(dt, aviso); agua_.atualizar(dt, J.p); segredos.atualizar(dt, J, aviso); capivaras.atualizar(dt, J, cam); acaoNaTela(dt);
  if (conta++ % 12 === 0 && !J.modo) { const l = LUGARES.map(([n, x, z, r]) => [Math.hypot(J.p.x - x, J.p.z - z) / r, n]).filter(([d]) => d < 1).sort((a, b) => a[0] - b[0])[0]?.[1] || null; if (l && l !== aqui) aviso(l); aqui = l; } if (uTempo.value > some) $('#lugar').style.opacity = 0;
  camera(dt); minimapa(); mirarSol(J.p.x + Math.sin(J.giro) * RAIO * 0.45, J.p.z - Math.cos(J.giro) * RAIO * 0.45); vivo(dt);
}
const medidor = criarMedidor(QUAL.p), AUTO = !FOTO && !Q.has('q'); let vez = 0;
function aperta(p, avisa) { const o = Object.assign(Q_, PASSOS[p]); renderer.setPixelRatio(Math.max(0.75, NITIDEZ * o.pr)); ajusta(); const l = [4096, 2048, 1024][NIVEL] * o.sombra; if (sol.shadow.mapSize.x !== l) { sol.shadow.mapSize.setScalar(l); sol.shadow.map?.dispose(); sol.shadow.map = null; } renderer.shadowMap.autoUpdate = !o.alterna; renderer.shadowMap.needsUpdate = true; arv.aperto = o.longe; arv.refaz(); try { localStorage.setItem('ecologico-qualidade', JSON.stringify({ ...QUAL, p })); } catch { /* sem armazenamento */ } if (avisa) aviso('Gráficos ajustados'); }
if (AUTO) aperta(QUAL.p);
const eco = window.__eco = { arv, mirarSol, cam, cena, renderer, povo, skatistas, arv, J, T, eu, skate, entrarSkate, levar, vaiPara, passo, piso, nado, pular, agir, bola: bola_, agua: agua_, orquestra, passeio, segredos, noite, vagalumes, capivaras, saiba, painel, academia, entrarAcademia, futebol, entrarFutebol, corrida, entrarBmx, camera, tela, medidor, acao: () => acao?.[0], desenha: () => renderer.render(cena, cam), pronto: false };
if (PRE[FOTO]) { // foto de conferência: câmera parada no ponto medido
  const p = PRE[FOTO], [r, d, f] = p.R.map((v) => new THREE.Vector3(...v)); cam.position.set(...p.c); cam.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(r, d.negate(), f.negate())); cam.updateMatrixWorld(); eu.f.visible = false; uTempo.value = 4; J.p.copy(cam.position).setY(20); mirarSol(33, 28); await GENTE2; if (Q.has('t')) uTempo.value = +Q.get('t'); for (let i = 0; i < 3; i++) { vivo(0.016); renderer.render(cena, cam); } eco.pronto = true;
} else {
  J.p.y = piso(J.p.x, J.p.z); camera(9); let t0 = performance.now(); const quadro = (t) => { requestAnimationFrame(quadro); if (eco.parado) return; const real = (t - t0) / 1000; t0 = t; if (AUTO && !document.hidden) { const de = medidor.passo, p = medidor.quadro(real); if (p !== null) aperta(p, p > de); } if (!renderer.shadowMap.autoUpdate && vez++ % 2) renderer.shadowMap.needsUpdate = true; passo(Math.max(0, Math.min(0.05, real))); renderer.render(cena, cam); }; requestAnimationFrame(quadro); eco.pronto = true;
}
$('#carregando').style.opacity = 0; setTimeout(() => $('#carregando').remove(), 600);
