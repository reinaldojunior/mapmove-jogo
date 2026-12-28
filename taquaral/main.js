// Parque Taquaral de mundo aberto (teste em separado): andar, correr, pular e nadar livre pelo parque, como aquecimento antes da
// Corrida de Campinas. Página à parte: nada aqui mexe na corrida, no percurso, no tempo ou no ranking.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/addons/loaders/DRACOLoader.js';
import { criarCeu } from '../src/ceu.js';
import { ambienteDoCeu } from '../src/gfx2.js';
import { criarSombraLonga, receberSombraLonga, forcaDaSombraLonga, luzEntreFolhas, ventoNaSombra } from '../src/sombraLonga.js';
import { lerParque, criarChao, criarAgua, criarTrilho, criarDeque, criarMobilia, criarChafariz, criarCasas, carregarFotos, vestir, CAM, noPoligono, NIVEL_AGUA, CONCHA } from './mundo.js';
import { criarGramado } from './grama.js';
import * as PISC from './piscinas.js';
import * as GIN from './ginasio.js';
import * as ESP from './esplanada.js';
import { criarFolhas, criarTotens, criarTampas } from './detalhes.js';
import { criarArvores } from './arvores.js';
import { fatiar, criarRecorte, criarVistaDaAgua } from './leve.js';
import { ligarTela } from './tela.js';
import { PASSOS, criarMedidor, comecar } from './desempenho.js';
import { criarCaravela, pisoCaravela, cruzaGradil, corrimao, CARAVELA_L, CARAVELA_B } from './caravela.js';
import { criarConcha, criarArquibancada, pisoConcha, pisoPlateia, PAREDE, CHAO as CHAO_CONCHA, ajustarPassagem } from './concha.js';
import { posarPulo } from './pulo.js';
import { nadarGravado, carregarNado, mergulhar, pendurar, pedalar, dirigir, BANCO, ESTILOS } from './nado.js';
import { criarParquinho, ajustarCaminhos, VIAS_PARQUINHO, ARVORES_PARQUINHO, DENTRO_PARQUINHO, PRACA as PRACINHA } from './parquinho.js';
import { escolhido, prepararCorpo, vestirItens, centroDoCapacete } from './personagem.js';
import { criarTirolesa, velCabo, TORRE } from './tirolesa.js';
import { criarPedalinhos, criarPier } from './barcos.js';
import { criarPredios } from './predios.js';
import { criarKartodromo } from './kart.js';
import { criarSkate, carregarSkate } from './skate.js';
import { alturaPista, daPista, paraMundo, borda, LARG as SK_L, ROT as SK_R } from './skatista.js';
import { criarPlanetario, PORTA, FRENTE, SAIDA, CUPULA } from './planetario.js';
import { criarSons } from './sons.js';
import { criarParcao, DONOS, SECO, CENTRO as CAO } from './parcao.js';
import { criarBonde } from './bonde.js';
import { criarCarro } from './bonde.js';
import { ajustaAvenida, semCasaNaRua, abrirServicos, criarServicos } from './servicos.js';
import { criarQuadras } from './quadras.js';
import { criarBeira, arbustosDaBeira } from './beira.js';
import { criarPovo } from './povo.js';
import { criarBichos } from './bichos.js';
import { criarMuseu, AREA as AREA_MUSEU, ARVORES as ARV_MUSEU, C_MUSEU } from './museu.js';
import { criarCampos, ajustaSociety, ARVORES as ARV_CAMPOS, PELADA, AMERICANO } from './campos.js';
import { criarConvivencia, AREA as AREA_NO, ARVORES as ARV_NO, SEM_SEBE, TERRA, C_CONV, FRENTE_CONV } from './convivencia.js';
import { criarAeromodelo, C_AERO, FRENTE_AERO } from './aeromodelo.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z), $ = (s) => document.querySelector(s), Q = new URLSearchParams(location.search);
const FOTO = Q.get('foto') === '1', CELULAR = /Android|iPhone|iPad/.test(navigator.userAgent) || navigator.maxTouchPoints > 1 && /Macintosh/.test(navigator.userAgent), guarda = (k) => { try { return localStorage.getItem(k); } catch { return null; } };
const BASE = CELULAR ? 1 : 0, QUAL = Q.has('q') ? { n: +Q.get('q'), p: 0, ate: 0 } : comecar(guarda('taquaral-qualidade'), BASE, Date.now()), NIVEL = QUAL.n; // qualidade: a da última visita neste aparelho (desempenho.js)
const SOL = V(0, 0, 0).setFromSphericalCoords(1, THREE.MathUtils.degToRad(57), THREE.MathUtils.degToRad(248)); // manhã: do lado da lagoa, para a caravela pegar luz
const uTempo = { value: 0 };

const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: FOTO, powerPreference: 'high-performance' });
const NITIDEZ = Math.min(devicePixelRatio, [2, 1.6, 1.2][NIVEL]); renderer.setPixelRatio(NITIDEZ); renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap; renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.2; document.body.prepend(renderer.domElement);
const Q_ = { ...PASSOS[0] }; // ajustes de qualidade em uso
const cena = new THREE.Scene(), cam = new THREE.PerspectiveCamera(58, 1, 0.15, 2200);
const tela = ligarTela(document.querySelector('#bTela'), (t) => aviso(t)); // antes de tudo que mede a janela: em pé ou deitado, à escolha
const ajusta = () => { renderer.setSize(innerWidth, innerHeight); cam.aspect = innerWidth / innerHeight; cam.fov = cam.aspect < 0.8 ? 66 : 54; cam.updateProjectionMatrix(); }; addEventListener('resize', ajusta); ajusta();

const ceu = criarCeu({ oitavas: NIVEL ? 4 : 5, cobertura: 0.46 }); { const u = ceu.material.uniforms; u.uSol.value.copy(SOL); u.uZenite.value.set(0x2a6fd0); u.uMeio.value.set(0x86bdf0); u.uHorizonte.value.set(0xffe9cf); } cena.add(ceu);
cena.environment = ambienteDoCeu(renderer, ceu, 0x5b6048); cena.environmentIntensity = 1.4; cena.fog = new THREE.Fog(0xcfe0e6, 220, 1500);
const sol = new THREE.DirectionalLight(0xffe4bd, 3.8); sol.castShadow = true; sol.shadow.intensity = 0.86; sol.shadow.mapSize.setScalar([3072, 2048, 1024][NIVEL]); Object.assign(sol.shadow.camera, { left: -42, right: 42, top: 42, bottom: -42, near: 10, far: 260 }); sol.shadow.bias = -0.0006; sol.shadow.normalBias = 0.05; cena.add(sol, sol.target);

// ─── o parque ───
const PROVA = '/urbano/circuito-de-corridas-pague-menos-3-etapa-campinas-2027-2027-04-18/percurso.json';
const [dados, cidade] = await Promise.all([fetch('/taquaral/parque.json').then((r) => r.json()), fetch(PROVA).then((r) => r.json()), carregarFotos(NIVEL)]);
ajustarCaminhos(dados); dados.area = dados.area.filter((o) => !(o.t.sport === 'skateboard' && Math.hypot(o.p[0][0] + 604, o.p[0][1] + 51) < 3)); for (const o of dados.linha) if (o.t.surface === 'paving_stones' && o.p.some(([x, z]) => x < -540 && x > -632 && z > -30 && z < 73)) o.t.claro = 1; // esplanada: calçadão claro (não é asfalto) e galpão coberto no lugar da pista de skate do mapa
abrirServicos(dados); // praças de alimentação, Guarda e oficina: divisa e chão, antes de ler o parque
ajustaSociety(dados); const P = lerParque(dados); P.ruas = ajustaAvenida(cidade.ruas).filter(([, p]) => p.some(([x, z]) => !noPoligono(x, z, dados.limite)));
const chao = criarChao(P, { nivel: NIVEL }); cena.add(chao.grupo);
const agua = criarAgua(P, SOL, { espelho: [768, 512, 256][NIVEL] }); cena.add(agua);
const NAVIO = { x: 679.5, z: -262.5, ang: Math.atan2(24.5, 14.5) }; // proa a noroeste, popa a sudeste (medido no Mini World)
const eixo = [Math.cos(NAVIO.ang), Math.sin(NAVIO.ang)], noNavio = (x, z) => [(x - NAVIO.x) * eixo[0] + (z - NAVIO.z) * eixo[1], -(x - NAVIO.x) * eixo[1] + (z - NAVIO.z) * eixo[0]];
const caravela = criarCaravela(); caravela.position.set(NAVIO.x, 0.05, NAVIO.z); caravela.rotation.y = -NAVIO.ang; cena.add(caravela);
const pier = criarPier({ nivel: NIVEL }), cisnes = criarPedalinhos([[655, -228, 8, 0.9, 1], [618, -250, 12, 0.8, 3], [600, -225, 15, 1, 0], [560, -240, 12, -0.9, 2], [400, -236, 15, 0.8, 1], [352, -212, 13, -0.9, 4], [452, -222, 18, 1, 2.5], [420, -185, 20, -0.8, 0.5], [500, -205, 15, 0.9, 5]], [[378, -196, 12, 0.7, 2], [470, -170, 16, -0.8, 1]], pier.parados, { nivel: NIVEL }); cena.add(cisnes.g, pier.g);
// ─── Taquaralzinho, tirolesa e os prédios vizinhos ───
const parquinho = criarParquinho({ uTempo, nivel: NIVEL }), tirolesa = criarTirolesa(P), predios = criarPredios(P, ({ t: q }) => ({ 'Administração': { h: 3.4 }, 'Academia Pública': { aberto: true }, 'Ingressos do Pedalinho': { h: 2.7, cor: 0xf3efe4, barrado: 0x2747a0 } })[q.name] || (q.amenity === 'toilets' && q.building || q.amenity === 'ice_cream' ? { h: 3 } : null)); cena.add(parquinho.g, tirolesa.g, predios.g);
const kart = criarKartodromo({ nivel: NIVEL }); cena.add(kart.g);
const skate = criarSkate({ nivel: NIVEL }), SK_POLI = [[-0.15, -0.1], [SK_L + 0.7, -0.1], [SK_L + 0.7, 41.2], [11.3, 41.2], [8.5, 39.3], [-0.15, 39.3]].map(([u, v]) => paraMundo(u, v)), SK_MEIO = paraMundo(SK_L / 2, 20), naPista = (x, z, f = 0) => { if (Math.abs(x - SK_MEIO[0]) > 40 || Math.abs(z - SK_MEIO[1]) > 40) return false; const [u, v] = daPista(x, z); return u > -f && u < SK_L + f && v > -f && v < 41.2 + f; }; cena.add(skate.g);
const quadras = criarQuadras(P, { nivel: NIVEL, sobra: (x, z) => !naPista(x, z, 0.5) }); cena.add(quadras.g);
let hora = 0;
const poliDeque = P.deques.find((p) => noPoligono(680, -262, p)); const deque = criarDeque(P, poliDeque, eixo); cena.add(deque);
const concha = criarConcha({ nivel: NIVEL }), plateiaConcha = criarArquibancada({ nivel: NIVEL }); concha.position.set(CONCHA.x, 0, CONCHA.z); concha.rotation.y = CONCHA.ang; cena.add(concha, plateiaConcha);
const chafariz = criarChafariz(uTempo, NIVEL ? 2600 : 5200); chafariz.position.set(541, NIVEL_AGUA, -270); chafariz.rotation.y = 0.15; cena.add(chafariz);
const planet = criarPlanetario(P, { nivel: NIVEL }), parcao = criarParcao({ nivel: NIVEL, loader: { loadAsync: (a) => loader.loadAsync(a) } }); cena.add(planet.g, planet.sessao.g, parcao.g);
const pisc = PISC.criarPiscinas({ nivel: NIVEL, uTempo, sol: SOL }), gin = GIN.criarGinasio({ nivel: NIVEL, uTempo }); const espl = ESP.criarEsplanada(P, { nivel: NIVEL, uTempo, solo: P.deques.find((p) => noPoligono(-624, -10, p)) }); cena.add(pisc.g, gin.g, espl.g); // balneário e ginásio
const trilho = criarTrilho(P), bonde = criarBonde(P, { nivel: NIVEL }); const casas = criarCasas(P, semCasaNaRua(cidade.casas)); cena.add(trilho, bonde.g, casas);
// ─── lado oeste: museu de ciências, campos, centro de convivência e aeromodelismo ───
const museu = criarMuseu({ nivel: NIVEL, uTempo }), campos = criarCampos(P, { nivel: NIVEL }); cena.add(museu.g, campos.g); quadras.gente.push(...museu.gente);
const conv = criarConvivencia({ nivel: NIVEL }), aero = criarAeromodelo({ nivel: NIVEL, uTempo }); cena.add(conv.g, aero.g); quadras.gente.push(...conv.gente, ...aero.gente);
const PISOS = [...parquinho.pisos, pier.poli, tirolesa.poliDeque, ...predios.polis, SK_POLI, ...quadras.polis, ...bonde.pisos, ...planet.piso, ...pisc.polis, PISC.VEST, gin.poli, GIN.PATIO, ...ESP.POLIS], OBST = [...parquinho.obst, ...tirolesa.obst, ...quadras.obst, ...bonde.obst, ...trilho.postes, ...planet.obst, ...parcao.obst, ...pisc.obst, ...ESP.OBST];
const serv = criarServicos(P, { nivel: NIVEL, criarCarro }); cena.add(...serv.grupos, serv.cerca); PISOS.push(...serv.polis); OBST.push(...serv.obst);
OBST.push(...kart.obst); PISOS.push(...museu.pisos); OBST.push(...museu.obst, ...campos.obst);
PISOS.push(...conv.pisos); OBST.push(...conv.obst, ...aero.obst);
// a casca, as aletas, o palco e as fileiras de blocos (com folga de um tronco)
const naConcha = (x, z) => { const s = Math.sin(CONCHA.ang), c = Math.cos(CONCHA.ang), dx = x - CONCHA.x, dz = z - CONCHA.z, f = dx * s + dz * c, l = dx * c - dz * s; return Math.hypot(l / 17.2, f / 11) < 1 || [[0, 0], [0.9, 0], [-0.9, 0], [0, 0.9], [0, -0.9]].some(([a, b]) => pisoPlateia(x + a, z + b) !== null); };
const semArvore = (x, z, r = 2) => !noPoligono(x, z, poliDeque) && P.beira(x, z) > 0.9 && !PISOS.some((p) => noPoligono(x, z, p) || p.some(([a, b]) => Math.hypot(a - x, b - z) < 1.3)) && !OBST.some(([a, b, q]) => Math.hypot(a - x, b - z) < q + 0.6) && tirolesa.livra(x, z, r) && bonde.livre(x, z, 2.7) && !parcao.perto(x, z, 18) && !naPista(x, z, Math.max(2.2, r * 0.55)) && (x > -810 || z < 170 || kart.livra(x, z, Math.min(2.2, r * 0.5))) && !naConcha(x, z) && GIN.livra(x, z, r);
{ P.D.arvores = P.D.arvores.filter(([x, z, r]) => { const [u, w] = noNavio(x, z); if (Math.abs(u) < CARAVELA_L / 2 + r + 1 && Math.abs(w) < CARAVELA_B / 2 + r + 1) return false; return semArvore(x, z, r); }); }
P.D.arvores = P.D.arvores.filter(([x, z]) => !noPoligono(x, z, AREA_NO) && !noPoligono(x, z, AREA_MUSEU));
P.D.arvores = P.D.arvores.filter(([x, z]) => !noPoligono(x, z, DENTRO_PARQUINHO)); P.D.arvores.push(...ARVORES_PARQUINHO.filter(([x, z]) => semArvore(x, z, 1.4)));
{ const novas = tirolesa.arvores.filter(([x, z]) => semArvore(x, z, 1.4)); P.D.arvores = P.D.arvores.filter(([x, z]) => !novas.some(([a, b, q]) => Math.hypot(a - x, b - z) < q + 1)).concat(novas); }
P.D.arvores.push(...ESP.ARVORES); // canteiros da esplanada
P.D.arvores.push(...serv.arvores, ...kart.arvores); // canteiros das praças e do pátio da Guarda
P.D.arvores.push(ARV_MUSEU[0], ...ARV_MUSEU.slice(1).concat(ARV_NO.filter(([x, z, r]) => aero.livra(x, z, r) && noPoligono(x, z, AREA_NO)), ARV_CAMPOS).filter(([x, z, r]) => semArvore(x, z, r * 0.6) && noPoligono(x, z, P.D.limite)));
P.semSebe = [SEM_SEBE, ...serv.semSebe]; P.semFlor = [[-840, 70, -610, 300]]; P.batidos = TERRA;
const livreMovel = (x, z) => P.margem(x, z) > 1.2 && P.beira(x, z) > 1.6 && P.altura(x, z) < 0.03 && !P.D.arvores.some(([a, b]) => Math.hypot(a - x, b - z) < 1.2) && !noPoligono(x, z, poliDeque) && !PISOS.some((p) => noPoligono(x, z, p) || p.some(([a, b]) => Math.hypot(a - x, b - z) < 1.6)) && Math.hypot(x - PRACINHA.x, z - PRACINHA.z) > 15 && bonde.livre(x, z, 2.6) && !parcao.perto(x, z, 17) && (x > -810 || z < 170 || kart.livra(x, z, 0.8)); const mobilia = new THREE.Group(); mobilia.add(criarMobilia(P, livreMovel)); cena.add(mobilia);
const naVia = (() => { const L = P.D.linha.filter((o) => o.t.highway || o.t.railway).map(({ p, t }) => [p, (t.width === '10' ? 6.4 : +t.width || 3) / 2, Math.min(...p.map((q) => q[0])) - 8, Math.max(...p.map((q) => q[0])) + 8, Math.min(...p.map((q) => q[1])) - 8, Math.max(...p.map((q) => q[1])) + 8]); return (x, z, f = 0) => L.some(([p, r, a, b, c, d]) => x > a && x < b && z > c && z < d && p.some((q, i) => { const n = p[i + 1]; if (!n) return false; const u = n[0] - q[0], v = n[1] - q[1], t = Math.max(0, Math.min(1, ((x - q[0]) * u + (z - q[1]) * v) / (u * u + v * v || 1))); return Math.hypot(x - q[0] - u * t, z - q[1] - v * t) < r + f; })); })();
// ─── totens com o nome dos lugares e tampas de ferro nos caminhos ───
const VIAS_PE = P.D.linha.filter((o) => ['footway', 'cycleway', 'path', 'service'].includes(o.t.highway)).map(({ p, t }) => ({ p, w: (t.width === '10' ? 6.4 : { cycleway: 3, path: 1.8, service: 6 }[t.highway] || 3.4) / 2, rua: t.highway === 'service' })), wcCao = P.D.area.filter((o) => o.t.amenity === 'toilets').map(({ p }) => [p.reduce((s, q) => s + q[0], 0) / p.length, p.reduce((s, q) => s + q[1], 0) / p.length]).sort((a, b) => Math.hypot(a[0] - CAO[0], a[1] - CAO[1]) - Math.hypot(b[0] - CAO[0], b[1] - CAO[1]))[0];
const livreTotem = (x, z) => livreMovel(x, z) && !naVia(x, z, 0.4) && !P.deques.some((p) => noPoligono(x, z, p)) && !OBST.some(([a, b, q]) => Math.hypot(a - x, b - z) < q + 0.8) && ![...P.bancos, ...P.postes].some(([a, b]) => Math.hypot(a - x, b - z) < 2.4);
const totens = criarTotens(P, VIAS_PE.filter((v) => !v.rua), livreTotem, { 'SANITÁRIO': wcCao || [null], TIROLESA: [TORRE.x, TORRE.z], CARAVELA: [NAVIO.x, NAVIO.z], PISTA: paraMundo(SK_L + 3, 20), 'PLANETÁRIO': FRENTE }), tampas = criarTampas(VIAS_PE, (x, z) => P.margem(x, z) > 1 && !PISOS.some((p) => noPoligono(x, z, p)) && (x > -810 || z < 170 || kart.livra(x, z, 0.8)) && bonde.livre(x, z, 1.6)); tampas.g = new THREE.Group(); tampas.g.add(tampas.m); cena.add(totens.g, tampas.g); OBST.push(...totens.obst);
// ─── beira da lagoa: arbustos, pedras e capim, com vãos nos lugares de chegar na água ───
const VAOS = [[386, -281, 26], [NAVIO.x, NAVIO.z, 24], [541, -300, 14], [CONCHA.x + Math.sin(CONCHA.ang) * 40, CONCHA.z + Math.cos(CONCHA.ang) * 40, 16], [655, -296, 14], [600, -300, 9]], livreBeira = (x, z, f = 0.6) => !noPoligono(x, z, pier.poli) && !VAOS.some(([a, b, r]) => Math.hypot(x - a, z - b) < r * (f > 0.5 ? 1 : 0.55)) && !P.deques.some((p) => noPoligono(x, z, p) || p.some(([a, b]) => Math.hypot(a - x, b - z) < 1.5)) && !PISOS.some((p) => noPoligono(x, z, p)) && !P.bancos.some(([a, b]) => Math.hypot(a - x, b - z) < (f > 0.5 ? 5 : 1)) && !naVia(x, z, f);
P.moitas = arbustosDaBeira(P, livreBeira).filter((o) => !tirolesa.semMoita(o.x, o.z)); const margem = criarBeira(P, { nivel: NIVEL, uTempo, livre: livreBeira, vestirPedra: (m) => vestir(m, CAM.concreto, 1.1, { forca: 1.2, relevo: 2 }) }); cena.add(margem.g); OBST.push(...margem.obst);
const arv = await criarArvores(P, uTempo, { nivel: NIVEL, casca: vestir(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1 }), CAM.casca, 1.3, { relevo: 1.3, folha: true }) }); cena.add(arv.grupo); { const f = agua.onBeforeRender; const vista = criarVistaDaAgua(agua, agua.userData.quadro), de = new THREE.Vector3(), era = new THREE.Vector3(9, 9, 9); let conta = 1e9; // o reflexo é a cena inteira outra vez: só é refeito com água na tela, menos vezes quando ela está longe, e só com o que aparece nele
  const reflete = new Set([ceu, sol, sol.target, chao.grupo, agua, caravela, cisnes.g, pier.g, parquinho.g, tirolesa.g, predios.g, concha, plateiaConcha, chafariz, casas, margem.g, arv.grupo]);
  agua.onBeforeRender = (...a) => { conta++; const d = vista(cam), virou = cam.getWorldDirection(de).dot(era) < 0.995; if (d > 420 && conta < 1e8) return;
    const cada = NIVEL ? (virou ? 2 : d < 45 ? 2 : d < 120 ? 3 : 8) * Q_.espelho : d < 120 ? Q_.espelho : 3 * Q_.espelho; if (conta < cada && !FOTO) return; conta = 0; era.copy(de);
    const some = cena.children.filter((o) => o.visible && !reflete.has(o) && (NIVEL || d > 120 || [kart.g, gramado.grupo, trilho, folhas.g, tampas.g, longeDaAgua].flat().includes(o)) && o !== eu.f); arv.espelho(true, cam); cisnes.espelho(true); chao.detalhe(cam.position.x, cam.position.y, cam.position.z, 420); tirolesa.cabos.visible = false; for (const o of some) o.visible = false;
    f.apply(agua, a); tirolesa.cabos.visible = true; arv.espelho(false); cisnes.espelho(false); chao.detalhe(cam.position.x, cam.position.y, cam.position.z); for (const o of some) o.visible = true; }; }

luzEntreFolhas(); const longa = criarSombraLonga({ predios: [], arvores: arv.copas, sol: SOL, nivel: NIVEL }); forcaDaSombraLonga(1);
const sombrear = (o) => o.traverse((m) => { if (m.isMesh) for (const t of [].concat(m.material)) if (t !== arv.material) receberSombraLonga(t); }); // tudo embaixo das copas pega as manchas de luz, menos a própria folhagem
// os riscos dos campos também ficam sem capim por cima
const RISCOS = campos.linhas;
P.secos = [SECO]; P.semGrama = { areas: [...aero.semGrama, ...P.deques, ...PISOS, ...kart.semGrama.areas, CHAO_CONCHA], linhas: [...kart.semGrama.linhas, ...RISCOS] }; const gramado = criarGramado(chao, uTempo, { nivel: NIVEL }), folhas = criarFolhas(P, arv, { nivel: NIVEL, livre: (cx, cz, r) => { const L = [...PISOS, CHAO_CONCHA].filter((p) => !(Math.min(...p.map((q) => q[0])) > cx + r || Math.max(...p.map((q) => q[0])) < cx - r || Math.min(...p.map((q) => q[1])) > cz + r || Math.max(...p.map((q) => q[1])) < cz - r)), K = cx < -790 && cz > 150; return (x, z) => !L.some((p) => noPoligono(x, z, p)) && !naPista(x, z) && (!K || kart.livra(x, z, 0.2)); } }); cena.add(gramado.grupo, folhas.g); sombrear(cena);

// colisão: grade com os troncos
const TR = new Map(); for (const [x, z, r] of [...P.D.arvores.map(([x, z]) => [x, z, 0.75]), ...OBST]) { const k = Math.floor(x / 6) + ',' + Math.floor(z / 6); if (!TR.has(k)) TR.set(k, []); TR.get(k).push([x, z, r]); }
const pulaPula = (x, z) => parquinho.pulas.find(([a, b, r]) => Math.hypot(a - x, b - z) < r), alturaDoPiso = (x, z, y = 0.2) => { if (naPista(x, z)) { const h = alturaPista(x, z); if (h !== null) return h; } { const h = bonde.piso(x, z) ?? PISC.piso(x, z) ?? GIN.piso(x, z) ?? ESP.piso(x, z) ?? serv.piso(x, z); if (h !== null) return h; } if (x < -660 && x > -760 && quadras.naQuadra(x, z)) return 0.08; if (x > 250 && x < 436 && z < -200) { const c = pulaPula(x, z); if (c) return c[3]; if (noPoligono(x, z, pier.poli)) return pier.piso; if (noPoligono(x, z, tirolesa.poliDeque)) return 0.1; if (parquinho.pisos.some((p) => noPoligono(x, z, p))) return 0.045; } if (noPoligono(x, z, poliDeque)) { const h = pisoCaravela(...noNavio(x, z), y); return h === null ? 0.05 : Math.max(0.05, h); } const dx = x - CONCHA.x, dz = z - CONCHA.z, f = dx * Math.sin(CONCHA.ang) + dz * Math.cos(CONCHA.ang), l = dx * Math.cos(CONCHA.ang) - dz * Math.sin(CONCHA.ang); if (Math.hypot(f, l) < 19) { const h = pisoConcha(l, f); if (h !== null) return h; } { const h = pisoPlateia(x, z); if (h !== null) return h; } return P.altura(x, z); };
const LIM = P.D.limite, PREDIOS = [...predios.polis, PISC.VEST, PAREDE];
PREDIOS.push(...museu.predios);
PREDIOS.push(...conv.predios, ...aero.predios);
PREDIOS.push(...serv.predios);
function empurra(p) { // devolve a posição corrigida: troncos, bonde, casco da caravela e o limite do parque
  bonde.empurra(p); PISC.empurra(p); GIN.empurra(p); gin.empurra(p);
  campos.empurra(p);
  serv.empurra(p); pier.empurra(p); if (p.x < -790 && p.z > 260) kart.empurra(p);
  for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) for (const [x, z, r] of TR.get((Math.floor(p.x / 6) + i) + ',' + (Math.floor(p.z / 6) + j)) || []) { const d = Math.hypot(p.x - x, p.z - z); if (d < r && d > 1e-4) { p.x = x + (p.x - x) / d * r; p.z = z + (p.z - z) / d * r; } }
  const [u, w] = noNavio(p.x, p.z); if (p.y < 3 && Math.abs(u) < 9.5 && Math.abs(w) < 1.6) { const n = Math.sign(w || 1) * 1.6; p.x += -eixo[1] * (n - w); p.z += eixo[0] * (n - w); } // debaixo do casco dá para passar; a quilha não
  return p;
}

// ─── o corredor ───
const loader = new GLTFLoader().setDRACOLoader(new DRACOLoader().setDecoderPath('/draco/'));
const quem = escolhido((() => { try { return localStorage.getItem('mapmove-perfil-v1'); } catch { return null; } })(), Q.get('quem')); // o personagem escolhido no jogo (personagem.js)
const pessoa = async (quem, alt) => { const g = await loader.loadAsync('/modelos/' + quem.pers.arquivo), o = g.scene; o.updateMatrixWorld(true); const box = new THREE.Box3().setFromObject(o, true), h = (box.max.y - box.min.y) * (quem.pers.corpo || 1); prepararCorpo(o);
  const f = new THREE.Group(), g2 = new THREE.Group(); o.position.y = -box.min.y; g2.add(o); g2.scale.setScalar(alt / h); f.add(g2); cena.add(f); const { cabeca, rosto } = await vestirItens(loader, o, h, quem); sombrear(f); const mix = new THREE.AnimationMixer(o), ac = Object.fromEntries(g.animations.map((a) => [a.name, mix.clipAction(a)])); let atual = null;
  const ossos = {}; o.traverse((b) => { if (b.isBone) ossos[b.name] = b; });
  f.updateMatrixWorld(true); const cabeca0 = ossos.Head?.getWorldQuaternion(new THREE.Quaternion()); return { f, corpo: g2, mix, ossos, cabeca0, cabeca, rosto, capacete: quem.capacete, topo: centroDoCapacete(quem.pers.padrao).multiplyScalar(alt / (ossos.Head?.getWorldScale(new THREE.Vector3()).x || 1)), solta() { mix.stopAllAction(); atual = null; }, toca(n, vel = 1, tempo = 0.22) { const a = ac[n] || ac.Walking || Object.values(ac)[0]; a.timeScale = vel; if (a === atual) return; a.reset().play(); if (atual) atual.crossFadeTo(a, tempo, false); atual = a; } }; };
loader.loadAsync('/modelos/kart.glb').then((m) => { kart.receber(m); sombrear(kart.g); }).catch((e) => console.warn('kart', e)); await Promise.all([carregarNado('/taquaral/nado.json'), carregarSkate('/taquaral/skate.json')]); const eu = await pessoa(quem, 1.78).catch((e) => { console.warn('personagem', e); return pessoa({ ...escolhido(null, 'portal'), itens: [] }, 1.78); }); // sem o arquivo dele: vai o Corredor Mapmove
const J = { p: V(+(Q.get('x') ?? 655), 0, +(Q.get('z') ?? -299)), vy: 0, ang: 0, v: 0, noAr: false, nada: false, giro: +(Q.get('giro') ?? 2.45), incl: +(Q.get('incl') ?? 0.2), dist: +(Q.get('dist') ?? 5.6), aquece: 0 };
J.p.y = alturaDoPiso(J.p.x, J.p.z); J.ang = J.giro;

// gente e bichos: famílias, ciclistas, piqueniques, vendedores (povo.js), aves e capivaras (bichos.js)
const pertoDeTronco = (x, z, f) => { for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) for (const [a, b, r] of TR.get((Math.floor(x / 6) + i) + ',' + (Math.floor(z / 6) + j)) || []) if (Math.hypot(x - a, z - b) < r + f) return true; return false; };
const livrePiso = (x, z) => noPoligono(x, z, LIM) && pisoPlateia(x, z) === null && P.margem(x, z) > 1 && !pulaPula(x, z) && !PREDIOS.some((q) => noPoligono(x, z, q)) && !GIN.dentro(x, z) && !PISC.agua(x, z) && !pertoDeTronco(x, z, 0.35) && Math.hypot(...noNavio(x, z)) > 11;
const livreGrama = (x, z) => livreMovel(x, z) && !pertoDeTronco(x, z, 0.5) && !CAMINHO(x, z) && Math.hypot(x - CONCHA.x, z - CONCHA.z) > 30;
const CAMINHO = (x, z) => naVia(x, z, 1.6);
const VENDAS = [['pipoca', 338, -304, 2.6], ['balao', 332, -308, 2.6], ['sorvete', 372, -292, 2.9], ['coco', 652, -304, 0.6], ['pipoca', CONCHA.x + Math.sin(CONCHA.ang + 1.35) * 27, CONCHA.z + Math.cos(CONCHA.ang + 1.35) * 27, CONCHA.ang - 1.8]];
ajustarPassagem(P.D.linha); const povo = await criarPovo(P, { vias: [...kart.vias, ...VIAS_PARQUINHO], nivel: NIVEL, uTempo, chao: alturaDoPiso, livre: livreGrama, livrePiso, desvia: empurra, vendas: VENDAS, cenas: [[668, -300, 676, -268], [388, -291, 386, -270], [CONCHA.x + Math.sin(CONCHA.ang) * 15.5, CONCHA.z + Math.cos(CONCHA.ang) * 15.5, CONCHA.x, CONCHA.z]], plateia: Array.from({ length: 22 }, (_, i) => { const q = (k) => { const v = Math.sin(i * 91.7 + k * 37.1) * 4375.5; return v - Math.floor(v); }, deque = i > 16, u = deque ? 2 + (i - 17) * 3.6 : -5.2 - q(1) * 3.6, v = deque ? 0.62 : 4 + i * 1.95 + q(2) * 0.8; return [...paraMundo(u, v), ...paraMundo(deque ? u : 8 + q(3) * 6, deque ? 9 : v + (q(4) - 0.5) * 6), deque ? ['idle_neutral_01', 'cheer_02', 'claphands_01', 'cell_phone_textmessage', 'idle_neutral_01'][i - 17] : q(5) < 0.72 ? 'chao' : ['idle_neutral_01', 'claphands_01'][i % 2]]; }).concat(quadras.gente, DONOS).filter(([x, z]) => !pertoDeTronco(x, z, 0.5) && !naPista(x, z, -3)), criancas: [[327, -293], [294, -264], [345, -288], [-560, 90]] }); cena.add(povo.g); sombrear(povo.g); povo.some = (p) => J.modo === 'kart' && !kart.livra(p.x, p.z, 1); for (const { x, z, giro } of povo.toalhas) P.semGrama.areas.push([[1.1, 1.1], [1.1, -1.1], [-1.1, -1.1], [-1.1, 1.1]].map(([u, w]) => [x + Math.cos(giro) * u + Math.sin(giro) * w, z - Math.sin(giro) * u + Math.cos(giro) * w]));
serv.povoar(povo);
bonde.passageiros(povo); gin.escala(povo); { const b = povo.parados[0]; if (b) pisc.gente.slice(0, [99, 12, 7][NIVEL]).forEach(([x, z, ang, y, clipe, crianca, cor], i) => { const s = clipe === 'chao', f = i % 2 ? 'f' : 'm', id = crianca ? ['cf001', 'cm012'][i % 2] : y < -1 ? (f === 'f' ? 'f013' : 'm026') : (f === 'f' ? ['f001', 'f006', 'f022', 'f013'] : ['m002', 'm019', 'm012', 'm026'])[i % 4], g = crianca ? (i % 2 ? 'm' : 'f') : f; povo.parados.push({ ...b, id, x, z, y, ang, clipe: `${g}_${clipe}`, clipe2: `${g}_wave_01`, senta: s, fixo: false, correndo: false, encosta: 0, mistura: 0, fase: (i * 0.29) % 1, esc: crianca ? 0.86 : 1, m: new THREE.Matrix4(), cor: new THREE.Color(cor ?? [0xd93434, 0x2a78cf, 0xf0b428, 0x20a6a6, 0xe0588f, 0xf4f1ea][i % 6]) }); }); } for (const [x, z, r] of povo.obst) { const k = Math.floor(x / 6) + ',' + Math.floor(z / 6); if (!TR.has(k)) TR.set(k, []); TR.get(k).push([x, z, r]); }
for (const f of [campos, aero]) f.escala(povo);
{ const b = povo.parados[0]; if (b) [...conv.sentados, ...campos.gente].slice(0, [99, 9, 5][NIVEL]).forEach(([x, z, ax, az, clipe], i) => { const f = i % 2; povo.parados.push({ ...b, id: (f ? ['f001', 'f022', 'f013'] : ['m019', 'm012', 'm002'])[(i >> 1) % 3], x, z, y: alturaDoPiso(x, z), ang: Math.atan2(ax - x, az - z), clipe: (f ? 'f_' : 'm_') + clipe, clipe2: (f ? 'f_' : 'm_') + 'wave_01', senta: true, fixo: false, correndo: false, encosta: 0, mistura: 0, fase: (i * 0.29) % 1, esc: 1, m: new THREE.Matrix4(), cor: new THREE.Color([0x8a5fb0, 0x2f7f6a, 0xd0584a, 0x3f6fb0, 0xe0a83a][i % 5]) }); }); }
const bichos = criarBichos(P, { nivel: NIVEL, uTempo, chao: alturaDoPiso, livre: livreGrama, livrePiso, naBeira: (x, z) => semArvore(x, z) && !CAMINHO(x, z) && !P.moitas.some((o) => Math.hypot(o.x - x, o.z - z) < 2.6), loader, pracas: [[645, -302, 5], [345, -300, 6], [392, -290, 4], [CONCHA.x + Math.sin(CONCHA.ang) * 14, CONCHA.z + Math.cos(CONCHA.ang) * 14, 4]] }); cena.add(bichos.g); sombrear(bichos.g); bichos.aoChegar = sombrear;

let nA = NIVEL_AGUA; // nível da água onde o corredor está: lagoa ou piscina
const nivelEm = (x, z) => (PISC.agua(x, z) ? PISC.NIVEL : NIVEL_AGUA);
// respingo do mergulho e ondas em volta de quem nada
const bolinha = () => { const c = document.createElement('canvas'); c.width = c.height = 32; const g = c.getContext('2d'), r = g.createRadialGradient(16, 16, 1, 16, 16, 15); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.45, 'rgba(255,255,255,.75)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 32, 32); return new THREE.CanvasTexture(c); };
const NG = 420, gotas = { p: new Float32Array(NG * 3), v: new Float32Array(NG * 3), t: 9 }, gG = new THREE.BufferGeometry(); gG.setAttribute('position', new THREE.BufferAttribute(gotas.p, 3)); const mG = new THREE.Points(gG, new THREE.PointsMaterial({ color: 0xf2fbff, size: 0.2, map: bolinha(), transparent: true, opacity: 0.75, depthWrite: false })); mG.frustumCulled = false; mG.visible = false; cena.add(mG);
const ANEIS = Array.from({ length: 6 }, () => { const m = new THREE.Mesh(new THREE.RingGeometry(0.955, 1, 56).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, depthWrite: false })); m.position.y = -99; m.t = 9; cena.add(m); return m; }); let aVez = 0;
const anel = (x, z, r = 1) => { const a = ANEIS[aVez++ % 6]; a.position.set(x, nA + 0.02, z); a.t = 0; a.r = r; };
function respingo(x, z, forca = 1) { sons.mergulho(forca); gotas.t = 0; mG.visible = true; for (let i = 0; i < NG; i++) { const a = i * 2.4, r = 0.25 + (i % 17) / 17 * 0.7; gotas.p.set([x + Math.cos(a) * r, nA, z + Math.sin(a) * r], i * 3); gotas.v.set([Math.cos(a) * r * 3.2 * forca, (2.4 + (i * 7 % 13) / 13 * 4.6) * forca, Math.sin(a) * r * 3.2 * forca], i * 3); } for (const r of [1, 1.7, 2.6]) anel(x, z, r); }
// espuma pequena: pés batendo e mãos entrando na água
const NE = 110, esp = { p: new Float32Array(NE * 3).fill(-50), v: new Float32Array(NE * 3), i: 0, mao: {} }, gE = new THREE.BufferGeometry(); gE.setAttribute('position', new THREE.BufferAttribute(esp.p, 3)); const mE = new THREE.Points(gE, new THREE.PointsMaterial({ color: 0xffffff, size: 0.13, map: bolinha(), transparent: true, opacity: 0.7, depthWrite: false })); mE.frustumCulled = false; mE.visible = false; cena.add(mE); const pe = new THREE.Vector3();
const solta = (n, x, z, f) => { for (let k = 0; k < n; k++) { const i = esp.i++ % NE, a = esp.i * 2.4, r = 0.05 + (esp.i * 7 % 11) / 11 * 0.16; esp.p.set([x + Math.cos(a) * r, nA + 0.01, z + Math.sin(a) * r], i * 3); esp.v.set([Math.cos(a) * 0.5 * f, (0.6 + (esp.i * 5 % 9) / 9 * 1.5) * f, Math.sin(a) * 0.5 * f], i * 3); } };
function espuma(dt) { const nada = J.nada && J.desliza <= 0 && J.deita > 1; if (nada) { esp.t = 1.2; eu.f.updateMatrixWorld(true); if (J.estilo !== 2) for (const n of ['LeftFoot', 'RightFoot']) { pe.setFromMatrixPosition(eu.ossos[n].matrixWorld); if (pe.y > nA - 0.24) solta(1, pe.x, pe.z, 0.85); } for (const n of ['LeftHand', 'RightHand']) { pe.setFromMatrixPosition(eu.ossos[n].matrixWorld); const fora = pe.y > nA + 0.03; if (esp.mao[n] && !fora) solta(9, pe.x, pe.z, 0.8); esp.mao[n] = fora; } } else esp.t = (esp.t || 0) - dt; mE.visible = esp.t > 0; if (!mE.visible) return; for (let i = 0; i < NE * 3; i += 3) { if (esp.p[i + 1] < -40) continue; esp.v[i + 1] -= 7 * dt; for (let k = 0; k < 3; k++) esp.p[i + k] += esp.v[i + k] * dt; if (esp.p[i + 1] < nA - 0.03) esp.p[i + 1] = -50; } gE.attributes.position.needsUpdate = true; }
const andaRespingo = (dt) => { espuma(dt);  if (gotas.t < 1.6) { gotas.t += dt; for (let i = 0; i < NG; i++) { gotas.v[i * 3 + 1] -= 9.8 * dt; for (let k = 0; k < 3; k++) gotas.p[i * 3 + k] += gotas.v[i * 3 + k] * dt; if (gotas.p[i * 3 + 1] < nA - 0.1) gotas.p[i * 3 + 1] = -50; } gG.attributes.position.needsUpdate = true; } else mG.visible = false; for (const a of ANEIS) { a.t += dt; const k = Math.min(1, a.t / 1.7); a.scale.setScalar(0.4 + k * 2.6 * (a.r || 1)); a.material.opacity = 0.3 * (1 - k); } };

// ─── controles: alavanca e toque no celular; teclado e mouse no computador ───
const T = {}, al = { x: 0, y: 0, id: null }, olho = { id: null, x: 0, y: 0 }; let corre = false;
addEventListener('keydown', (e) => { T[e.code] = true; if (e.code === 'Space') pular(); if (e.code === 'KeyF') agir(); if (e.code === 'KeyC' && J.modo === 'bonde') cameraDoBonde(!J.dentro); if (/Arrow|Space/.test(e.code)) e.preventDefault(); }); addEventListener('keyup', (e) => { T[e.code] = false; });
const A = $('#alav'), bola = A.firstElementChild, mexe = (e) => { const r = A.getBoundingClientRect(); let x = (e.clientX - r.left - 62) / 46, y = (e.clientY - r.top - 62) / 46; const l = Math.max(1, Math.hypot(x, y)); al.x = x / l; al.y = y / l; bola.style.transform = `translate(${al.x * 38}px, ${al.y * 38}px)`; };
A.addEventListener('pointerdown', (e) => { al.id = e.pointerId; A.setPointerCapture(e.pointerId); mexe(e); }); A.addEventListener('pointermove', (e) => { if (e.pointerId === al.id) mexe(e); }); for (const f of ['pointerup', 'pointercancel']) A.addEventListener(f, () => { al.id = null; al.x = al.y = 0; bola.style.transform = ''; });
const C = renderer.domElement; C.addEventListener('pointerdown', (e) => { olho.id = e.pointerId; olho.x = e.clientX; olho.y = e.clientY; C.setPointerCapture(e.pointerId); }); C.addEventListener('pointermove', (e) => { if (e.pointerId !== olho.id) return; J.giro -= (e.clientX - olho.x) * -0.0062; J.incl = Math.max(-0.12, Math.min(1.25, J.incl + (e.clientY - olho.y) * 0.0045)); olho.x = e.clientX; olho.y = e.clientY; J.mexeu = 0; }); for (const f of ['pointerup', 'pointercancel']) C.addEventListener(f, () => { olho.id = null; }); C.addEventListener('wheel', (e) => { J.dist = Math.max(3, Math.min(16, J.dist * (1 + Math.sign(e.deltaY) * 0.08))); }, { passive: true });
$('#bCorre').addEventListener('pointerdown', (e) => { if (J.modo === 'bonde') { cameraDoBonde(!J.dentro); return; } corre = !corre; e.currentTarget.classList.toggle('ativo', corre); }); $('#bPula').addEventListener('pointerdown', () => pular());
const temAgua = (d) => { const x = J.p.x + Math.sin(J.ang) * d, z = J.p.z - Math.cos(J.ang) * d; return alturaDoPiso(x, z) < nivelEm(x, z) - 0.75; };
function pular() { if (J.modo === 'bonde') { bonde.sino(); return; } if (J.modo === 'ceu' || J.modo === 'kart' || J.modo === 'skate') return; if (J.modo) { sair(true); return; } if (J.noAr) return; J.merg = !J.nada && J.v > 1.2 && [0.6, 0.85, 1.1].some((k) => temAgua(Math.max(J.v, 4) * k)); J.tAr = 0; J.vy = J.nada ? 5.2 : 6.6; J.noAr = true; if (J.nada) { J.nada = false; respingo(J.p.x, J.p.z, 0.6); } eu.toca('Parado', 1, 0.1); if (J.merg) J.vy = 6.9; }

// lugares com nome
const LUGARES = [['Caravela Anunciação', NAVIO.x, NAVIO.z, 30], ['Chafariz da lagoa', 541, -270, 45], ['Concha Acústica', CONCHA.x, CONCHA.z, 34], ['Pedalinhos', 386, -281, 32], ['Tirolesa', TORRE.x, TORRE.z, 13], ['Taquaralzinho', 300, -270, 38], ['Volta da tirolesa', tirolesa.linhas[1].a.x, tirolesa.linhas[1].a.z, 26], ['Estação do Bondinho', 440, -347, 35], ['Planetário', -510, 17, 30], ['Piscinas', -340, 62, 38], ['Ginásio de Esportes', ...GIN.C, 42], ['Relógio de Sol', -526, 145, 25], ['Pista de Patinação', ...ESP.emG(0, 0), 20], ['Esplanada das Nações', ...ESP.C, 45], ['ParCão', ...CAO, 20], ['Antigo Kartódromo', -889, 300, 70], ['Pista de Skate', ...SK_MEIO, 24], ['Quadras', -711, 50, 48], ['Quadras de tênis', -257, 83, 34]]; let aqui = null, some = 0; const aviso = (t) => { $('#lugar').textContent = t; $('#lugar').style.opacity = 1; some = uTempo.value + 3; };
LUGARES.push(['Museu Dinâmico de Ciências', ...C_MUSEU, 34], ['Campos de Futebol', ...PELADA, 46], ['Futebol Americano', ...AMERICANO, 34]);
LUGARES.push(['Aeromodelismo', ...C_AERO, 30], ['Centro de Convivência', ...C_CONV, 27]);
LUGARES.push(...serv.lugares);

// minimapa redondo, virado para onde a câmera olha
const M = $('#mapa'), g = M.getContext('2d'), base = document.createElement('canvas'); { const k = 1, xs = LIM.map((p) => p[0]), zs = LIM.map((p) => p[1]); base.x0 = Math.min(...xs) - 60; base.z0 = Math.min(...zs) - 60; base.width = (Math.max(...xs) - base.x0 + 60) * k; base.height = (Math.max(...zs) - base.z0 + 60) * k; const b = base.getContext('2d'); b.fillStyle = '#c9c2b4'; b.fillRect(0, 0, base.width, base.height); b.translate(-base.x0, -base.z0); const f = (p, c, s) => { b.beginPath(); p.forEach((q, i) => (i ? b.lineTo(...q) : b.moveTo(...q))); if (s) { b.strokeStyle = c; b.lineWidth = s; b.lineJoin = 'round'; b.stroke(); } else { b.fillStyle = c; b.fill(); } }; f(LIM, '#8dbb62'); for (const [x, z, r] of P.D.arvores) { b.fillStyle = '#6fa34c'; b.beginPath(); b.arc(x, z, r, 0, 7); b.fill(); } for (const o of P.D.linha) if (o.t.highway) f(o.p, '#f3e6cf', o.t.width === '10' ? 6 : 3.5); for (const o of P.D.area) { const t = o.t; f(o.p, t.natural === 'water' ? '#3b8fc2' : t.building ? '#b0685a' : t.highway || t.amenity === 'parking' ? '#eadcc2' : t.leisure === 'pitch' ? '#d99a6c' : 'rgba(0,0,0,0)'); } for (const q of parquinho.pisos) f(q, '#e9b9a2'); f(pier.poli, '#8f6a45'); f(tirolesa.poliDeque, '#8f6a45'); f(SK_POLI, '#8d939b'); kart.desenhaMapa(f); for (const o of P.D.linha) if (o.t.railway) f(o.p, '#5b4a44', 1.6); for (const l of tirolesa.linhas) f([[l.a.x, l.a.z], [l.b.x, l.b.z]], '#ffffff', 1.1); }
function minimapa() { const E = 1.35; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, 264, 264); g.save(); g.beginPath(); g.arc(132, 132, 130, 0, 7); g.clip(); g.fillStyle = '#c9c2b4'; g.fillRect(0, 0, 264, 264); g.translate(132, 132); g.rotate(-J.giro); g.scale(E, E); g.drawImage(base, base.x0 - J.p.x, base.z0 - J.p.z); if (J.modo === 'kart') { g.save(); g.translate(-J.p.x, -J.p.z); kart.mapaDaCorrida(g); g.restore(); } for (const [, x, z] of LUGARES) { g.fillStyle = '#d3223a'; g.strokeStyle = '#fff'; g.lineWidth = 1.6; g.beginPath(); g.arc(x - J.p.x, z - J.p.z, 5, 0, 7); g.fill(); g.stroke(); } { g.fillStyle = '#c4161f'; g.strokeStyle = '#fff'; g.lineWidth = 1.4; g.save(); g.translate(bonde.B.x - J.p.x, bonde.B.z - J.p.z); g.rotate(bonde.B.ang); g.fillRect(-3, -7, 6, 14); g.strokeRect(-3, -7, 6, 14); g.restore(); } if (J.modo === 'kart') for (const k of kart.B.karts) if (!k.eu) { g.fillStyle = kart.cor(k.id); g.strokeStyle = '#fff'; g.lineWidth = 1; g.beginPath(); g.arc(k.x - J.p.x, k.z - J.p.z, 3.6, 0, 7); g.fill(); g.stroke(); } g.restore(); g.save(); g.translate(132, 132); g.rotate(J.ang - J.giro); g.fillStyle = '#ffd21f'; g.strokeStyle = '#10233f'; g.lineWidth = 3; g.beginPath(); g.moveTo(0, -15); g.lineTo(10, 11); g.lineTo(0, 5); g.lineTo(-10, 11); g.closePath(); g.fill(); g.stroke(); g.restore(); }

// ─── tirolesa e pedalinho: o botão de ação aparece quando se chega perto ───
const bAcao = $('#bAcao'), pisca = $('#pisca'), barco = { x: 0, z: 0, ang: 0, v: 0, usado: false }, pH = V(0, 0, 0); let acao = null, escuro = null, convidou = -1e9; // convite do kart: uma vez a cada minuto e meio
const naPier = () => { const { a, b } = { a: pier.P(0, 0), b: pier.P(pier.C, 0) }, dx = b[0] - a[0], dz = b[1] - a[1], k = Math.max(0, Math.min(1, ((J.p.x - a[0]) * dx + (J.p.z - a[1]) * dz) / (dx * dx + dz * dz))); return Math.hypot(J.p.x - a[0] - dx * k, J.p.z - a[1] - dz * k) < 7; }, pertoDe = (x, z, r) => Math.hypot(J.p.x - x, J.p.z - z) < r;
const apaga = (faz) => { if (!escuro) escuro = { t: 0, faz }; }, zera = () => { J.v = J.vy = 0; J.noAr = J.nada = J.merg = false; J.deita = J.desliza = J.boia = 0; eu.corpo.position.set(0, 0, 0); eu.corpo.rotation.set(0, 0, 0); eu.solta(); }; // solta: tira dos ossos a pose de sentado ou pendurado
function subir(i) { apaga(() => { const l = tirolesa.linhas[i]; zera(); J.modo = 'cabo'; J.linha = l; J.volta = i === 1; J.s = 0; J.espera = 1.1; J.ang = J.giro = l.ang; J.incl = 0.16; J.distAntes ??= J.dist; J.dist = 6.4; }); }
function embarcar(novo) { apaga(() => { zera(); J.modo = 'barco'; if (novo) { [barco.x, barco.z] = pier.saida; barco.ang = pier.giro; J.giro = pier.giro; } barco.v = 0; barco.usado = true; cisnes.meu.visible = true; J.ang = barco.ang; J.distAntes ??= J.dist; J.dist = 7.6; J.incl = 0.24; }); }
function solta_() { if (J.modo === 'kart') { kart.encerrar(); document.body.classList.remove('noKart'); cam.fov = fov0(); cam.updateProjectionMatrix(); } if (J.modo === 'skate') { skate.fecha(); document.body.classList.remove('noSkate'); } if (J.modo === 'bonde') { document.body.classList.remove('noBonde'); $('#bPula').textContent = 'Pular'; $('#bCorre').textContent = 'Correr'; bonde.M.desce = false; } if (J.modo === 'ceu') { document.body.classList.remove('noCeu'); planet.sessao.acaba(); eu.f.visible = true; $('#dicaCeu').textContent = ''; } J.modo = null; tirolesa.carro.visible = tirolesa.capacete.visible = false; for (const m of [...eu.cabeca, ...eu.rosto]) m.visible = true; if (J.distAntes) { J.dist = J.distAntes; J.distAntes = null; } }
// ─── aviãozinho por rádio: quem brinca fica na pista com o rádio na mão e a câmera segue o avião ───
const ALTOS = []; // telhados e torres por cima de que o aviãozinho passa: [x, z, raio, altura]
aero.prepara(arv.copas, [...museu.altos, ...conv.altos, ...ALTOS], (x, z) => noPoligono(x, z, LIM), (x, z) => (alturaDoPiso(x, z) < nivelEm(x, z) - 0.3 ? 'agua' : 'chao'));
function entrarAero() { apaga(() => { zera(); J.modo = 'aero'; J.distAntes ??= J.dist; J.dist = 6.4; J.incl = 0.24; J.mexeu = 9; aero.entra(); J.ang = J.giro = aero.voo().ang; eu.f.visible = true; }); }
aero.aoSair(() => { if (J.modo === 'aero') apaga(() => { const [x, z] = aero.piloto; solta_(); aero.fecha(); zera(); J.p.set(x, 0, z); J.ang = J.giro = aero.voo().ang; J.incl = 0.2; }); });
function noAero(dt, fx, fy) {
  aero.anda(dt, Math.abs(fx) > 0.1 ? fx : 0, Math.abs(fy) > 0.1 ? fy : 0); const S = aero.voo(), [x, z] = aero.piloto; J.ang = S.ang; J.v = 0; J.noAr = true; J.p.set(S.x, Math.max(0, S.y - 0.75), S.z);
  if (olho.id === null) { J.mexeu = (J.mexeu ?? 9) + dt; if (J.mexeu > 0.7) { J.giro += (((S.ang - J.giro + Math.PI) % 6.28318 + 6.28318) % 6.28318 - Math.PI) * Math.min(1, dt * 3.6); J.incl += (0.24 - S.arfa * 0.35 - J.incl) * Math.min(1, dt * 2); } }
  eu.toca('Parado'); eu.corpo.position.set(0, 0, 0); eu.corpo.rotation.set(0, 0, 0); eu.f.position.set(x, 0, z); eu.f.rotation.y = Math.atan2(S.x - x, S.z - z); eu.mix.update(dt); aero.segura(eu);
}
function sair(pulando) {
  if (J.modo === 'aero') return;
  if (['kart', 'skate', 'bonde', 'ceu'].includes(J.modo)) return;
  if (J.modo === 'cabo') { if (J.s < 6 || P.margem(J.p.x, J.p.z) > -2.5) return; const v = J.vel; solta_(); J.noAr = true; J.merg = true; J.tAr = 0; J.vy = 1; J.v = Math.min(7, v * 0.6); }
  else if (!pulando && pertoDe(...pier.saida, 20)) apaga(() => { solta_(); zera(); [J.p.x, J.p.z] = pier.embarque; J.p.y = 0.1; J.giro = J.ang = pier.giro + Math.PI; cisnes.meu.visible = barco.usado = false; });
  else { solta_(); J.p.set(barco.x + Math.cos(barco.ang) * 0.9, NIVEL_AGUA + 0.6, barco.z + Math.sin(barco.ang) * 0.9); J.ang = barco.ang + Math.PI / 2; J.noAr = true; J.merg = true; J.tAr = 0; J.vy = 5.4; J.v = 3; }
}
function sairDaPiscina(naOrla) { const a = naOrla === true ? pier.subida(J.p.x, J.p.z) : PISC.saida(J.p.x, J.p.z); if (a === null) return; J.ang = a; J.nada = false; J.noAr = true; J.merg = false; J.tAr = 0; J.vy = naOrla === true ? 9 : 6.9; J.v = 3.6; J.desliza = naOrla === true ? 0.8 : 0.5; respingo(J.p.x, J.p.z, 0.5); eu.toca('Parado', 1, 0.1); } // impulso para cima da borda
const agir = () => { if (acao && !escuro) acao[1](); }; bAcao.addEventListener('pointerdown', agir);
function acaoNaTela(dt) {
  if (escuro) { escuro.t += dt; pisca.style.opacity = Math.max(0, 1 - Math.abs(escuro.t - 0.3) / 0.3) * 1.4; if (escuro.t > 0.3 && escuro.faz) { escuro.faz(); escuro.faz = null; camera(9); } if (escuro.t > 0.6) { escuro = null; pisca.style.opacity = 0; } }
  const [e0, e1] = tirolesa.pes; let n = null;
  if (J.modo === 'kart' || J.modo === 'skate') n = null; else if (J.modo === 'ceu') n = ['Sair do planetário', sairCeu]; else if (J.modo === 'bonde') n = bonde.M.v < 0.4 ? ['Descer do bonde', descerDoBonde] : bonde.M.desce ? null : ['Parar e descer', () => { bonde.M.desce = true; }]; else if (J.modo === 'cabo') n = J.s > 6 && P.margem(J.p.x, J.p.z) < -2.5 ? ['Soltar e cair na lagoa', () => sair(true)] : null; else if (J.modo === 'barco') n = pertoDe(...pier.saida, 20) ? ['Descer no píer', () => sair(false)] : ['Pular na água', () => sair(true)];
  else if (J.nada && PISC.saida(J.p.x, J.p.z) !== null) n = ['Sair da piscina', sairDaPiscina];
  else if (!J.noAr && J.p.y < -0.5 && !(barco.usado && pertoDe(barco.x, barco.z, 4.5)) && pier.subida(J.p.x, J.p.z) !== null) n = ['Sair da água', () => sairDaPiscina(true)];
  else if (!J.noAr) { if (ESP.podeHastear(J.p.x, J.p.z) && !espl.subindo && espl.erguidas < 1) n = ['🚩 Hastear bandeiras', () => { espl.hastear(); J.v = 0; aviso('Bandeiras subindo…'); }]; else if (gin.la && gin.podeSacar(J.p.x, J.p.z)) n = ['🏐 Sacar', () => { J.ang = gin.sacar(J.p.x, J.p.z); J.v = 0; J.arrem = 0.5; }]; else if (pertoDe(e0.x, e0.z, 7.5)) n = ['Descer na tirolesa', () => subir(0)]; else if (pertoDe(e1.x, e1.z, 9.5)) n = ['Voltar de tirolesa', () => subir(1)]; else if (barco.usado && J.nada && pertoDe(barco.x, barco.z, 4.5)) n = ['Subir no pedalinho', () => embarcar(false)]; else if (J.p.x < -800 && J.p.z > 170 && kart.perto(J.p.x, J.p.z)) n = ['🏁 Correr de kart', entrarKart]; else if (naPista(J.p.x, J.p.z, 5)) n = ['🛹 Andar de skate', entrarSkate]; else if (J.p.x < -660 && J.p.x > -760 && (n = quadras.cestaPerto(J.p.x, J.p.z))) { const c = n; n = ['🏀 Arremessar', () => arremessar(c)]; } else if (naPier()) n = ['Pegar um pedalinho', () => embarcar(true)]; else if (bonde.podeSubir(J.p.x, J.p.z)) n = ['🚋 Subir no bonde', entrarBonde]; else if (pertoDe(...PORTA, 6.5)) n = ['🔭 Entrar no planetário', entrarCeu]; else if (parcao.podeJogar(J.p.x, J.p.z)) n = ['🎾 Jogar a bolinha', () => { J.arrem = 0.5; parcao.joga(J); }]; }
  if (!n && !J.modo && !J.noAr && !J.nada && aero.podePilotar(J.p.x, J.p.z)) n = ['✈️ Pilotar aviãozinho', entrarAero];
  if ((n && n[0]) !== (acao && acao[0])) { bAcao.style.display = n ? 'block' : 'none'; if (n) bAcao.textContent = n[0]; const k = n?.[1] === entrarKart, t = performance.now(); if (k && t - convidou > 90000) { convidou = t; $('#kConvite').classList.add('on'); } else if (!k) $('#kConvite').classList.remove('on'); } acao = n;
}
// ─── bondinho: em pé na frente do carro; para cima acelera, para baixo freia, o botão de pular vira o sino ───
function cameraDoBonde(dentro) { J.dentro = dentro; J.dist = dentro ? 2.7 : 11.5; J.incl = dentro ? 0.06 : 0.46; J.giro = J.ang + (dentro ? 0 : 0.34); }
function entrarBonde() { bonde.som.liga(); apaga(() => { zera(); J.modo = 'bonde'; bonde.M.desce = false; J.distAntes ??= J.dist; J.mexeu = 9; J.ang = bonde.B.ang; cameraDoBonde(true); $('#bCorre').textContent = 'Câmera'; corre = false; $('#bCorre').classList.remove('ativo'); document.body.classList.add('noBonde'); $('#bPula').textContent = 'Sino'; bonde.sino(); aviso('▲ acelera · ▼ freia'); }); }
function descerDoBonde() { apaga(() => { const [x, z] = bonde.descida(); solta_(); zera(); J.p.set(x, 0, z); empurra(J.p); J.p.y = alturaDoPiso(J.p.x, J.p.z); J.ang = bonde.B.ang; J.incl = 0.2; }); }
function noBonde(dt, fx, fy) {
  bonde.atualizar(dt, J, fy, aviso); const [x, z] = bonde.mundo(3.45, 0.12); J.p.set(x, bonde.PISO + bonde.carro.position.y - 0.175, z); const g0 = J.ang; J.ang = bonde.B.ang; J.v = 0; if (bonde.M.desce && bonde.M.v < 0.05) { bonde.M.desce = false; descerDoBonde(); }
  J.giro += ((J.ang - g0 + Math.PI) % 6.28318 + 6.28318) % 6.28318 - Math.PI; // a câmera vira junto com o bonde e continua olhando para onde o dedo deixou
  eu.toca('Parado'); eu.corpo.position.set(0, 0, 0); eu.corpo.rotation.set(0, 0, 0); eu.f.position.copy(J.p); eu.f.rotation.y = Math.PI - J.ang; eu.mix.update(dt);
}
// ─── planetário: a câmera senta na plateia; o céu anda sozinho e a vista acompanha, a não ser que o dedo a leve para outro lado ───
function entrarCeu() { apaga(() => { zera(); J.modo = 'ceu'; J.mexeu = 9; J.p.set(PORTA[0], 0, PORTA[1]); document.body.classList.add('noCeu'); eu.f.visible = false; planet.sessao.comeca(); J.giro = 0; J.olhaCeu = 0.2; aviso('🔭 O céu de Campinas'); }); }
function sairCeu() { if (J.modo === 'ceu') apaga(() => { solta_(); zera(); J.p.set(SAIDA[0], 0, SAIDA[1]); empurra(J.p); J.ang = J.giro = Math.atan2(SAIDA[0] - PORTA[0], -(SAIDA[1] - PORTA[1])); J.incl = 0.2; }); }
function noCeu(dt) {
  const S = planet.sessao.atualizar(dt, aviso, renderer.domElement.height / 540); J.v = 0; $('#dicaCeu').textContent = S.dica || ''; if (olho.id === null) { J.mexeu = (J.mexeu ?? 9) + dt; if (J.mexeu > 2.5) { J.giro += (((S.giro - J.giro + Math.PI) % 6.28318 + 6.28318) % 6.28318 - Math.PI) * Math.min(1, dt * 0.8); J.olhaCeu += (Math.max(0.15, Math.min(1.25, S.incl - 0.05)) - J.olhaCeu) * Math.min(1, dt * 0.8); } } else { if (J.mexeu > 0) J.incl0 = J.incl; J.mexeu = 0; J.olhaCeu = Math.max(-0.1, Math.min(1.45, J.olhaCeu + (J.incl - J.incl0))); J.incl0 = J.incl; J.incl = 0.4; J.incl0 = 0.4; } if (S.fim) sairCeu();
}
function arremessar(c) { J.ang = Math.atan2(c[1].x - J.p.x, -(c[1].z - J.p.z)); J.arrem = 0.5; quadras.arremessa(J.p, c, J.v < 0.6); }
const fov0 = () => (cam.aspect < 0.8 ? 66 : 54); function entrarKart() { apaga(() => { zera(); J.modo = 'kart'; J.distAntes ??= J.dist; J.dist = 4.3; J.incl = 0.2; J.mexeu = 9; document.body.classList.add('noKart'); kart.iniciar(); J.ang = J.giro = kart.B.eu.ang; J.p.set(kart.B.eu.x, 0.05, kart.B.eu.z); }); }
kart.aoSair(() => { if (J.modo === 'kart') apaga(() => { const v = kart.vaga; solta_(); zera(); J.p.set(v.x, 0, v.z); J.ang = J.giro = kart.B.eu.ang; J.incl = 0.2; }); });
function noKart(dt, fx, fy) { // a bateria corre com o relógio da largada parado
  kart.anda(dt, { vira: Math.abs(fx) > 0.08 ? fx : 0, gas: fy > 0.3, freio: fy < -0.3 || T.Space }); const k = kart.B.eu, c = Math.cos(Math.PI / 2 - k.ang), s = Math.sin(Math.PI / 2 - k.ang); J.ang = k.ang; J.v = k.v; if (olho.id === null) { J.mexeu = (J.mexeu ?? 9) + dt; if (J.mexeu > 0.7) { J.giro += (((k.ang - J.giro + Math.PI) % 6.28318 + 6.28318) % 6.28318 - Math.PI) * Math.min(1, dt * 6.5); J.incl += (0.2 - J.incl) * Math.min(1, dt * 2); } }
  const sobe = kart.mEu.elements[13] - 0.056; J.p.set(k.x, 0.05 + sobe * 0.5, k.z); eu.toca('Parado'); eu.corpo.position.set(0, 0, 0); eu.corpo.rotation.set(-BANCO.tomba, 0, 0); eu.f.position.copy(J.p); eu.f.rotation.y = Math.PI - k.ang; eu.mix.update(dt); eu.f.updateMatrixWorld(true); pH.setFromMatrixPosition(eu.ossos.Hips.matrixWorld); eu.corpo.position.y = 0.056 + sobe + BANCO.y - pH.y; const bx = k.x + c * BANCO.x, bz = k.z - s * BANCO.x; eu.f.position.x += bx - pH.x; eu.f.position.z += bz - pH.z; eu.f.updateMatrixWorld(true); eu.ossos.neck?.rotateX(BANCO.tomba * 0.9); dirigir(eu, kart.mEu); porCapacete(kart.capacete);
  const fov = fov0() + k.v * 0.75; if (Math.abs(cam.fov - fov) > 0.05) { cam.fov += (fov - cam.fov) * Math.min(1, dt * 4); cam.updateProjectionMatrix(); }
}
// ─── pista de skate: a câmera segue o rumo da prancha e espera parada enquanto se voa na rampa ───
function entrarSkate() { apaga(() => { zera(); J.modo = 'skate'; J.distAntes ??= J.dist; J.dist = 4.9; J.incl = 0.27; J.mexeu = 9; document.body.classList.add('noSkate'); skate.iniciar(); const S = skate.S, [x, z] = paraMundo(S.u, S.v); J.p.set(x, 0.06, z); J.ang = J.giro = S.a + SK_R; }); }
skate.aoSair(() => { if (J.modo === 'skate') apaga(() => { const S = skate.S, u = Math.max(1, Math.min(SK_L - 1, S.u)), v = Math.max(1, Math.min(borda(u) - 1, S.v)), a = S.a + SK_R; solta_(); zera(); const [x, z] = paraMundo(u, v); J.p.set(x, alturaPista(x, z) ?? 0.06, z); J.ang = J.giro = a; J.incl = 0.2; }); });
function noSkate(dt, fx, fy) {
  const S = skate.anda(dt, fx, fy, T), [x, z] = paraMundo(S.u, S.v); J.ang = S.a + SK_R; J.v = S.s; J.p.set(x, 0.06 + S.y * 0.82, z); skate.posar(eu, dt);
  if (olho.id === null) { J.mexeu = (J.mexeu ?? 9) + dt; if (J.mexeu > 0.7 && !(S.modo === 'ar' && S.vert) && S.modo !== 'para' && S.modo !== 'queda') { const d = ((J.ang - J.giro + Math.PI) % 6.28318 + 6.28318) % 6.28318 - Math.PI; J.giro += d * Math.min(1, dt * (Math.abs(d) > 1.6 ? 2.6 : 4)); J.incl += (0.27 - J.incl) * Math.min(1, dt * 2); } }
}
function noCabo(dt) {
  const l = J.linha; J.espera = Math.max(0, J.espera - dt); J.vel = J.espera > 0 ? 0 : velCabo(J.s, l.C); J.s = Math.min(l.C, J.s + J.vel * dt); l.pt(J.s / l.C, 0, J.p); const bal = Math.sin(uTempo.value * 1.5) * 0.05 * Math.min(1, J.s / 20), c = tirolesa.carro; c.visible = true; c.position.copy(J.p); c.rotation.set(0, Math.PI - l.ang, 0); J.p.y -= 2.57; J.ang = l.ang;
  eu.toca('Parado'); eu.corpo.position.set(0, 0, 0); eu.corpo.rotation.set(-0.1 * Math.min(1, J.vel / 8), 0, bal); eu.f.position.copy(J.p); eu.f.rotation.y = Math.PI - J.ang; eu.mix.update(dt); if (J.espera < 0.9) pendurar(eu, uTempo.value); porCapacete(); J.aquece = Math.min(100, J.aquece + dt * 0.8);
  if (J.s >= l.C - 0.05 && !escuro) apaga(() => { const [x, z] = tirolesa.solo[J.volta ? 1 : 0]; solta_(); zera(); J.p.set(x, alturaDoPiso(x, z), z); });
}
function porCapacete(k = tirolesa.capacete) { const H = eu.ossos.Head; if (!H || !k || !eu.capacete) return; k.visible = true; for (const m of eu.cabeca) m.visible = false; if (k === kart.capacete) for (const m of eu.rosto) m.visible = false; eu.f.updateMatrixWorld(true); k.position.copy(eu.topo).applyMatrix4(H.matrixWorld); k.quaternion.setFromEuler(eu.f.rotation); }
function noBarco(dt, fx, fy, forca, correndo) {
  const b = barco, alvoV = forca > 0.12 ? (correndo ? 4.2 : 2.8) * Math.max(0.5, forca) : 0; if (forca > 0.12) { const d = ((J.giro + Math.atan2(fx, fy) - b.ang + Math.PI) % 6.28318 + 6.28318) % 6.28318 - Math.PI; b.ang += Math.max(-1.05, Math.min(1.05, d * 1.8)) * dt; if (olho.id === null) J.giro += (((b.ang - J.giro + Math.PI) % 6.28318 + 6.28318) % 6.28318 - Math.PI) * Math.min(1, dt * 0.5) * (Math.abs(d) < 2 ? 1 : 0); }
  b.v += (alvoV - b.v) * Math.min(1, dt * 0.9); const ax = b.x, az = b.z, sx = Math.sin(b.ang), sz = -Math.cos(b.ang); b.x += sx * b.v * dt; b.z += sz * b.v * dt; for (const [x, z] of cisnes.agora) { const d = Math.hypot(b.x - x, b.z - z); if (d < 2.9 && d > 0.01) { b.x = x + (b.x - x) / d * 2.9; b.z = z + (b.z - z) / d * 2.9; } }
  const cabe = (x, z) => P.margem(x, z) < -0.9 && !noPoligono(x, z, pier.poli) && !noPoligono(x, z, tirolesa.poliDeque) && !(Math.abs(x - 541) < 10 && Math.abs(z + 270) < 4) && !pier.parados.some(([a, c]) => Math.hypot(a - x, c - z) < 1.7); if (![-1.3, 0, 1.6].every((k) => cabe(b.x + sx * k, b.z + sz * k))) { const antes = [-1.3, 0, 1.6].every((k) => cabe(ax + sx * k, az + sz * k)); if (antes) { b.x = ax; b.z = az; b.v *= -0.25; } }
  const m = cisnes.meu, bal = Math.sin(uTempo.value * 1.7) * 0.02; m.position.set(b.x, NIVEL_AGUA + 0.03 + bal, b.z); m.rotation.set(Math.sin(uTempo.value * 1.3) * 0.02, Math.PI / 2 - b.ang, 0); J.fase = (J.fase || 0) + dt * (0.6 + Math.abs(b.v) * 2.2) * (forca > 0.12 ? 1 : 0.2);
  // sentado no banco da esquerda; a altura sai do osso do quadril
  const lx = -0.55, lz = -0.31; J.ang = b.ang; J.p.set(b.x + sx * lx - sz * lz, NIVEL_AGUA, b.z + sz * lx + sx * lz); eu.toca('Parado'); eu.corpo.position.set(0, 0, 0); eu.corpo.rotation.set(-0.08, 0, 0); eu.f.position.copy(J.p); eu.f.rotation.y = Math.PI - b.ang; eu.mix.update(dt); eu.f.updateMatrixWorld(true); pH.setFromMatrixPosition(eu.ossos.Hips.matrixWorld); eu.corpo.position.y = m.position.y + 0.49 - pH.y; const dx = J.p.x - pH.x, dz = J.p.z - pH.z; eu.f.position.x += dx; eu.f.position.z += dz; pedalar(eu, J.fase);
  J.p.y = NIVEL_AGUA; J.v = Math.abs(b.v); J.aquece = Math.min(100, J.aquece + dt * (forca > 0.12 ? 1.5 : 0)); if (b.v > 0.8 && (braco += dt) > 0.55) { braco = 0; anel(b.x - sx * 1.7, b.z - sz * 1.7, 0.9); }
}

// ─── mapa grande: um toque no mapa redondo abre; escolher um lugar (ou qualquer ponto do parque) leva até lá na hora ───
const mapao = $('#mapao'), telaM = $('#telaM'), listaM = $('#listaM');
function chaoLivre(x, z) { // procura em espiral o chão seco e livre mais perto
  for (let i = 0; i < 900; i++) { const r = 0.75 * Math.sqrt(i) * (i < 60 ? 1 : 1.6), a = i * 2.39996, X = x + Math.cos(a) * r, Z = z + Math.sin(a) * r; if (noPoligono(X, Z, LIM) && P.margem(X, Z) > 1.6 && !PREDIOS.some((q) => noPoligono(X, Z, q)) && !pulaPula(X, Z)) { pH.set(X, 0, Z); empurra(pH); if (Math.hypot(pH.x - X, pH.z - Z) < 0.05 && Math.abs(P.altura(X, Z)) < 1.2) return [X, Z]; } } return null; }
function levar(x, z, nome) { const c = chaoLivre(x, z); if (!c || escuro) return; mapao.style.display = 'none'; apaga(() => { solta_(); if (barco.usado) { barco.usado = false; cisnes.meu.visible = false; } zera(); J.p.set(c[0], 0, c[1]); J.p.y = alturaDoPiso(c[0], c[1]); const d = Math.hypot(x - c[0], z - c[1]); if (d > 1.5) J.ang = J.giro = Math.atan2(x - c[0], -(z - c[1])); else J.ang = J.giro; J.incl = 0.24; if (nome) { aqui = nome; aviso(nome); } }); }
const pinos = () => LUGARES.map(([n, x, z, r]) => ({ n, x, z, r }));
function abreMapa() {
  mapao.style.display = 'flex'; const W = Math.min(innerWidth - 24, (innerHeight - (innerWidth > innerHeight ? 226 : 420)) * base.width / base.height), H = W * base.height / base.width, k = Math.min(2, devicePixelRatio || 1); telaM.width = W * k; telaM.height = H * k; telaM.style.width = W + 'px'; telaM.style.height = H + 'px'; const c = telaM.getContext('2d'), e = telaM.width / base.width; c.imageSmoothingQuality = 'high'; c.drawImage(base, 0, 0, telaM.width, telaM.height); telaM.escala = W / base.width;
  pinos().forEach(({ x, z }, i) => { const u = (x - base.x0) * e, v = (z - base.z0) * e; c.fillStyle = '#d3223a'; c.strokeStyle = '#fff'; c.lineWidth = 2 * k; c.beginPath(); c.arc(u, v, 10 * k, 0, 7); c.fill(); c.stroke(); c.fillStyle = '#fff'; c.font = `800 ${11 * k}px system-ui, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(i + 1, u, v + 0.5 * k); });
  c.save(); c.translate((J.p.x - base.x0) * e, (J.p.z - base.z0) * e); c.rotate(J.ang); c.fillStyle = '#ffd21f'; c.strokeStyle = '#10233f'; c.lineWidth = 2 * k; c.beginPath(); c.moveTo(0, -12 * k); c.lineTo(8 * k, 9 * k); c.lineTo(0, 4 * k); c.lineTo(-8 * k, 9 * k); c.closePath(); c.fill(); c.stroke(); c.restore();
}
// onde se aparece quando o centro do lugar não serve: de frente para ele
const OBRAS = [], VISTA = { 'Planetário': FRENTE, 'Relógio de Sol': [-525.5, 149.2], 'ParCão': [CAO[0] - 4, CAO[1] + 11], 'Quadras': [-722, 40], 'Piscinas': PISC.em(-3.5, 21), 'Esplanada das Nações': ESP.VISTA, 'Pista de Patinação': ESP.emG(1, 11.5), 'Ginásio de Esportes': GIN.DENTRO, 'Pista de Skate': paraMundo(12.5, -11), 'Antigo Kartódromo': [kart.vaga.x, kart.vaga.z], 'Caravela Anunciação': [NAVIO.x + 24, NAVIO.z + 14], 'Estação do Bondinho': bonde.paradas[0].em(-4, 2.75), 'Concha Acústica': [CONCHA.x + Math.sin(CONCHA.ang) * 15, CONCHA.z + Math.cos(CONCHA.ang) * 15], 'Taquaralzinho': [345, -303], 'Pedalinhos': [384, -291], 'Tirolesa': [TORRE.x + 8, TORRE.z + 4], 'Chafariz da lagoa': [541, -312] };
VISTA['Museu Dinâmico de Ciências'] = [-611, -309]; VISTA['Campos de Futebol'] = [-757, 262]; VISTA['Futebol Americano'] = [-764, 214];
VISTA['Aeromodelismo'] = FRENTE_AERO; VISTA['Centro de Convivência'] = FRENTE_CONV;
Object.assign(VISTA, serv.vista);
const vaiPara = (n, x, z) => { const c = VISTA[n]; if (c) { levar2(c, x, z, n); } else levar(x, z, n); };
listaM.append(...pinos().map(({ n, x, z }, i) => { const b = document.createElement('button'); b.innerHTML = `<i>${i + 1}</i>`; b.append(OBRAS.includes(n) ? n + ' 🚧' : n); b.addEventListener('click', () => vaiPara(n, x, z)); return b; }));
function levar2([cx, cz], x, z, nome) { const c = chaoLivre(cx, cz); if (!c) return levar(x, z, nome); levar(c[0], c[1], nome); const f = escuro?.faz; if (f) escuro.faz = () => { f(); J.ang = J.giro = Math.atan2(x - c[0], -(z - c[1])); }; }
telaM.addEventListener('click', (e) => { const r = telaM.getBoundingClientRect(), u = e.clientX - r.left, v = e.clientY - r.top, s = telaM.escala, X = u / s + base.x0, Z = v / s + base.z0; const p = pinos().map((q) => [Math.hypot(q.x - X, q.z - Z) * s, q]).sort((a, b) => a[0] - b[0])[0]; if (p[0] < 20) vaiPara(p[1].n, p[1].x, p[1].z); else if (noPoligono(X, Z, LIM)) levar(X, Z); });
M.addEventListener('click', abreMapa); $('#fechaM').addEventListener('click', () => { mapao.style.display = 'none'; }); addEventListener('keydown', (e) => { if (e.code === 'KeyM') { if (mapao.style.display === 'flex') mapao.style.display = 'none'; else abreMapa(); } });

const alvo = V(0, 0, 0), des = V(0, 0, 0), raio = new THREE.Raycaster(); let conta = 0, braco = 0;
function passo(dt) {
  uTempo.value += dt; agua.material.uniforms.time.value += dt * 0.45;
  let fx = al.x + (T.KeyD || T.ArrowRight ? 1 : 0) - (T.KeyA || T.ArrowLeft ? 1 : 0), fy = -al.y + (T.KeyW || T.ArrowUp ? 1 : 0) - (T.KeyS || T.ArrowDown ? 1 : 0); const forca = Math.min(1, Math.hypot(fx, fy)), correndo = corre || T.ShiftLeft || T.ShiftRight;
  if (J.modo === 'aero') { noAero(dt, fx, fy); comum(dt); return; }
  if (J.modo) { ({ cabo: noCabo, barco: noBarco, kart: noKart, skate: noSkate, bonde: noBonde, ceu: noCeu })[J.modo](dt, fx, fy, forca, correndo); comum(dt); return; }
  if (forca > 0.12) { const q = J.giro + Math.atan2(fx, fy); let d = ((q - J.ang + Math.PI) % 6.28318 + 6.28318) % 6.28318 - Math.PI; J.ang += d * Math.min(1, dt * (J.nada ? 5 : 10)); if (olho.id === null && Math.abs(fx) > 0.25) J.giro += fx * dt * 0.75; }
  const vmax = J.nada ? (correndo ? 2.4 : 1.5) : correndo ? 6.4 : 2.0 + forca * 0.0; J.desliza = Math.max(0, (J.desliza || 0) - dt); if (J.desliza <= 0) J.v += ((forca > 0.12 ? vmax * Math.max(0.55, forca) : 0) - J.v) * Math.min(1, dt * (J.noAr ? 1.5 : 7));
  const ax = J.p.x, az = J.p.z, noDeque = !J.noAr && !J.nada && noPoligono(ax, az, poliDeque); J.p.x += Math.sin(J.ang) * J.v * dt; J.p.z -= Math.cos(J.ang) * J.v * dt; empurra(J.p); if (!noPoligono(J.p.x, J.p.z, LIM) || PREDIOS.some((q) => noPoligono(J.p.x, J.p.z, q)) || noDeque && !noPoligono(J.p.x, J.p.z, poliDeque) && P.margem(J.p.x, J.p.z) < 2.2) { J.p.x = ax; J.p.z = az; }
  if (!J.nada) { const [u, w] = noNavio(J.p.x, J.p.z); if (Math.abs(u) < 15 && Math.abs(w) < 9) { const d = corrimao(u, w, noNavio(ax, az)[1], J.p.y) - w; J.p.x -= eixo[1] * d; J.p.z += eixo[0] * d; } }
  // subir de um degrau alto (guarda-corpo do deque visto da água) só pulando
  nA = nivelEm(J.p.x, J.p.z); let piso = alturaDoPiso(J.p.x, J.p.z, J.p.y), fundo = piso < nA - 0.75, nivelN = nA - 1.22; if (!J.noAr && !J.nada && piso - J.p.y > 0.55 || !J.noAr && !J.nada && J.p.y > 1 && piso < J.p.y - 0.6 || !J.nada && J.p.y < 1.1 && cruzaGradil(noNavio(ax, az)[0], noNavio(ax, az)[1], noNavio(J.p.x, J.p.z)[1]) || J.nada && piso > nivelN + 1.0 && !fundo && piso > -0.1) { J.p.x = ax; J.p.z = az; nA = nivelEm(ax, az); piso = alturaDoPiso(ax, az, J.p.y); fundo = piso < nA - 0.75; }
  if (J.noAr) { J.tAr += dt; J.vy -= (J.merg ? 13 : 17) * dt; J.p.y += J.vy * dt; if (J.vy < 0) { if (fundo && J.p.y < nA - 0.5) { J.noAr = false; J.nada = true; respingo(J.p.x, J.p.z, Math.min(1.5, -J.vy / 6)); J.afunda = J.merg ? 1.2 : 0.7; J.v = J.merg ? 3.4 : J.v * 0.5; J.desliza = J.merg ? 1.1 : 0; J.merg = false; } else if (!fundo && J.p.y <= piso) { J.p.y = piso; if (pulaPula(J.p.x, J.p.z)) { J.vy = 9.4; J.merg = false; J.tAr = 0; } else { J.noAr = false; J.vy = 0; J.pousa = 0; } } } }
  else if (fundo && !J.nada) { if (J.p.y - piso > 0.9) { J.noAr = true; J.vy = 0; } else { J.nada = true; respingo(J.p.x, J.p.z, 0.35); } }
  else if (J.nada) { if (!fundo) J.nada = false; J.afunda = Math.max(0, (J.afunda || 0) - dt * 1.3); J.p.y += (nivelN - J.afunda + Math.sin(uTempo.value * 2) * 0.05 - J.p.y) * Math.min(1, dt * 4.5); if (J.v > 0.6 && (braco += dt) > 0.75) { braco = 0; anel(J.p.x, J.p.z, 0.8); } }
  else if (piso < J.p.y - 0.8) { J.noAr = true; J.vy = 0; } else J.p.y += (piso - J.p.y) * Math.min(1, dt * 14);
  // animação e postura
  J.pousa = (J.pousa ?? 9) + dt; if (J.noAr) eu.toca('Parado', 1, 0.1); else { if (J.nada) eu.toca('Parado'); else if (J.v > 3.4) eu.toca('Run_02', J.v / 6); else if (J.v > 0.25) eu.toca('Walking', J.v / 1.7); else eu.toca('Parado'); }
  // postura: em pé, deitado na água (1,45 rad) ou no arco do mergulho (o corpo acompanha a velocidade, braços juntos à frente)
  const alvoP = J.nada ? (J.desliza > 0 ? 1.75 : J.v > 0.45 ? [1.27, 1.48, 1.34, 1.36][J.estilo ?? 0] : 0.12) : J.noAr && J.merg ? Math.min(2.55, 0.35 + Math.max(0, 1.25 - J.vy * 0.19)) : 0; J.deita = (J.deita || 0) + (alvoP - (J.deita || 0)) * Math.min(1, dt * (J.merg ? 11 : J.nada ? 5 : 9));
  const cy = 0.95; eu.corpo.rotation.x = J.deita; eu.corpo.position.set(0, cy - cy * Math.cos(J.deita) + (J.nada ? 0.24 * Math.min(1, J.deita / 1.3) + (J.boia || 0) : 0), -cy * Math.sin(J.deita)); eu.f.position.copy(J.p); eu.f.rotation.y = Math.PI - J.ang; eu.mix.update(dt); J.fase = (J.fase || 0) + dt * (J.nada ? (J.v > 0.45 ? 0.55 + J.v * 0.28 : 0.75) : 0); if (J.nada && J.desliza <= 0) {
    // rodízio: 10 s em cada estilo; na troca o corpo mistura os movimentos e, no de costas, vira de barriga para cima
    const nadando = J.v > 0.45; if (nadando) J.tNado = (J.tNado || 0) + dt; const e = Math.floor((J.tNado || 0) / 10) % 4; if (e !== J.estilo && nadando) { J.antes = J.estilo ?? e; J.estilo = e; J.troca = J.estilo === J.antes ? 1 : 0; } J.troca = Math.min(1, (J.troca ?? 1) + dt / 0.9);
    const m = J.troca * J.troca * (3 - 2 * J.troca), k = Math.max(0, Math.min(1, (J.deita - 0.3) / 0.9)), r = (i) => (ESTILOS[i ?? 0] === 'costas' ? Math.PI : 0); J.rola = r(J.antes) * (1 - m) + r(J.estilo) * m;
    nadarGravado(eu, J.fase, ESTILOS[J.antes ?? 0], ESTILOS[J.estilo ?? 0], m, J.rola * k, k);
    // altura: ombros na superfície, com o corpo inclinado para o quadril e as pernas ficarem debaixo d'água; filtro lento para sobrar o sobe e desce de cada estilo
    eu.f.updateMatrixWorld(true); pe.setFromMatrixPosition(eu.ossos.neck.matrixWorld); const falta = nA + 0.02 - (pe.y - (J.boia || 0)); if (k > 0.6) J.boia = (J.boia || 0) + (Math.max(-0.4, Math.min(0.4, falta)) - (J.boia || 0)) * Math.min(1, dt * 1.6); else J.boia = (J.boia || 0) * (1 - Math.min(1, dt * 4)); } else J.boia = 0;
  if (J.nada && J.desliza > 0 || J.merg && J.noAr) mergulhar(eu, J.nada ? 1 : Math.min(1, J.tAr * 4)); else if (!J.nada) posarPulo(eu, J);
  if (J.arrem > 0) { J.arrem -= dt; mergulhar(eu, Math.sin(Math.min(1, (0.5 - J.arrem) * 4) * Math.PI / 2) * Math.min(1, J.arrem * 5)); }
  comum(dt);
}
const naGrama = (x, z) => !naVia(x, z, 0) && !PISOS.some((p) => noPoligono(x, z, p)) && !quadras.naQuadra(x, z) && bonde.piso(x, z) === null && !naPista(x, z);
const sons = criarSons({ margem: P.margem, naGrama, lugares: [{ arq: 'chafariz', x: 541, z: -270, vol: 0.5, perto: 14, longe: 110 }, { arq: 'criancas', x: 298, z: -280, vol: 0.42, perto: 16, longe: 85 }] });
parcao.aoLatir = sons.latido; { const b = $('#bSom'), poe = (v) => { sons.silencia(v); b.textContent = v ? '🔇' : '🔊'; b.setAttribute('aria-label', v ? 'Ligar o som' : 'Desligar o som'); try { localStorage.setItem('taquaral-mudo', v ? '1' : '0'); } catch { /* sem armazenamento */ } }; let v0 = false; try { v0 = localStorage.getItem('taquaral-mudo') === '1'; } catch { /* idem */ } poe(v0); b.addEventListener('click', () => { sons.liga(); poe(!sons.mudo); b.blur(); }); for (const ev of ['pointerdown', 'pointerup', 'keydown']) addEventListener(ev, () => sons.liga()); document.addEventListener('visibilitychange', () => sons.silencia(document.hidden || b.textContent === '🔇')); } // o navegador só deixa tocar depois do primeiro toque
function comum(dt) {
  sons.atualizar(dt, J, J.giro);
  quadras.atualizar(dt, J, aviso); parcao.atualizar(dt, J, aviso); gin.atualizar(dt, J, aviso); espl.atualizar(dt, aviso, J.v > 0.4); if (J.modo !== 'bonde') bonde.atualizar(dt, J, 0, aviso);
  museu.atualizar(J); campos.atualizar(dt, J, aviso);
  aero.atualizar(dt, J, cam);
  serv.animar(dt, J); povo.atualizar(dt, J, cam); bichos.atualizar(dt, J, cam); cisnes.andar(hora += dt, cam.position, cam); andaRespingo(dt); parquinho.animar(hora); acaoNaTela(dt);
  if (J.modo === 'skate') J.aquece = Math.min(100, J.aquece + dt * 1.7); else if (J.modo !== 'kart') J.aquece = Math.min(100, J.aquece + dt * (J.nada && J.v > 0.5 ? 2.4 : J.v > 3.4 ? 1.7 : J.v > 0.5 ? 0.6 : 0)); if (conta++ % 12 === 0) { $('#pct').textContent = Math.floor(J.aquece) + '%'; $('#aquece b').style.width = J.aquece + '%'; const l = LUGARES.find(([, x, z, r]) => Math.hypot(J.p.x - x, J.p.z - z) < r)?.[0] || null; if (l && l !== aqui) { aviso(l); } aqui = l; if (uTempo.value > some) $('#lugar').style.opacity = 0; }
  camera(dt); minimapa(); kart.desenhar(cam); gramado.atualizar(cam); if (!Q_.grama) gramado.grupo.visible = false;
}
// fim do passeio: volta para o jogo, na previsão do tempo da mesma prova. O passeio não tem limite de tempo: a pessoa sai quando quiser, e dá para desistir e continuar
function largada() { J.fim = true; $('#largada').style.display = 'grid'; }
$('#bLargada').addEventListener('click', () => largada()); $('#bFicar').addEventListener('click', () => { J.fim = false; $('#largada').style.display = 'none'; }); $('#bIr').addEventListener('click', () => { location.href = '/?largada=circuito-de-corridas-pague-menos-3-etapa-campinas-2027-2027-04-18'; });
function camera(dt) {
  if (J.modo === 'ceu') { const [a, b, c] = CUPULA, [u, v, w] = planet.sessao.olho; cam.position.set(a + u, b + v, c + w); const k = Math.cos(J.olhaCeu); cam.lookAt(a + u + Math.sin(J.giro) * k, b + v + Math.sin(J.olhaCeu), c + w - Math.cos(J.giro) * k); return; }
  alvo.copy(J.p); alvo.y += J.modo === 'kart' ? 0.85 : J.modo === 'skate' ? 1.05 : J.nada ? 1.35 : 1.45; const ci = Math.cos(J.incl), kEmPe = J.modo === 'kart' && cam.aspect < 0.8, d = J.dist + (kEmPe ? 3 : 0); if (kEmPe) alvo.y += 0.55; des.set(alvo.x - Math.sin(J.giro) * ci * d, alvo.y + Math.sin(J.incl) * d + 0.25, alvo.z + Math.cos(J.giro) * ci * d);
  const ob = espl.olhar > 0.01 && ESP.piso(J.p.x, J.p.z) !== null ? espl.olhar : 0; if (ob) { des.x -= Math.sin(J.giro) * 6.5 * ob; des.z += Math.cos(J.giro) * 6.5 * ob; des.y += (J.p.y + 1 - des.y) * ob; alvo.y += 3.6 * ob; } // vendo as bandeiras subirem
  des.y = Math.max(des.y, Math.max(P.altura(des.x, des.z), nivelEm(des.x, des.z), ESP.monumento(des.x, des.z) ?? -9) + 0.45, naPista(des.x, des.z) ? (alturaPista(des.x, des.z) ?? 0) + 0.5 : -9); GIN.prende(des, J.p); if (!FOTO && dt < 1) cam.position.lerp(des, Math.min(1, dt * (J.modo === 'kart' ? 16 : J.modo === 'bonde' ? 60 : 9))); else cam.position.copy(des); cam.lookAt(alvo);
  sol.target.position.set(J.p.x + Math.sin(J.giro) * 16, 0, J.p.z - Math.cos(J.giro) * 16); sol.position.copy(sol.target.position).addScaledVector(SOL, 130); ceu.position.copy(cam.position);
  recorte.atualizar(cam.position); chao.detalhe(cam.position.x, cam.position.y, cam.position.z); chao.atualizar(J.p.x, J.p.z); arv.atualizar(cam); folhas.atualizar(J.p.x, J.p.z, dt, uTempo.value); margem.atualizar(cam); longa.atualizar(J.p.x, J.p.z); ventoNaSombra(uTempo.value); const pt = chafariz.children[1].material.uniforms.uPx; pt.value = parquinho.agua.material.uniforms.uPx.value = renderer.domElement.height * 0.9;
}
// ─── parque leve (leve.js): peças grandes em pedaços e peças pequenas só até onde dá para ver ───
const longeDaAgua = [quadras.g, skate.g, gin.g, pisc.g, espl.g, planet.g, parcao.g], recorte = criarRecorte();
longeDaAgua.push(...serv.grupos, serv.cerca);
longeDaAgua.push(museu.g, campos.g);
longeDaAgua.push(conv.g, aero.g);
{ const [dorm, trilhos] = trilho.children.filter((o) => o.isMesh), [corpos, telhas] = casas.children; fatiar(corpos, 260); fatiar(telhas, 260);
  recorte.junta(95, fatiar(dorm, 90)).junta(240, fatiar(trilhos, 110)).junta(150, fatiar(mobilia.children[0], 110)).junta(40, fatiar(tampas.m, 130)).junta(200, totens.g).junta(300, parquinho.g, deque, predios.g).junta(360, pier.g).junta(260, pisc.g, quadras.g).junta(330, gin.g, espl.g, skate.g, planet.g).junta(620, concha, tirolesa.g).junta(330, plateiaConcha).junta(850, caravela);
  recorte.junta(260, ...serv.grupos).junta(170, serv.cerca);
  for (const q of quadras.g.children.filter((o) => o.isMesh && !o.isInstancedMesh && !Array.isArray(o.material) && o.geometry.attributes.position.count > 9000)) fatiar(q, 100); }
recorte.junta(330, museu.g).junta(240, campos.g);
recorte.junta(330, conv.g);
// ─── qualidade automática (desempenho.js) ───
const medidor = criarMedidor(QUAL.p), AUTO = !FOTO && !Q.has('q'); let vezSombra = 0;
function aperta(p, avisa) { const o = Object.assign(Q_, PASSOS[p]); renderer.setPixelRatio(Math.max(0.75, NITIDEZ * o.pr)); ajusta(); const l = [3072, 2048, 1024][NIVEL] * o.sombra; if (sol.shadow.mapSize.x !== l) { sol.shadow.mapSize.setScalar(l); sol.shadow.map?.dispose(); sol.shadow.map = null; } renderer.shadowMap.autoUpdate = !o.alterna; renderer.shadowMap.needsUpdate = true; recorte.aperto = arv.aperto = o.longe; arv.refaz();
  if (AUTO) try { localStorage.setItem('taquaral-qualidade', JSON.stringify({ ...QUAL, p })); } catch { /* sem armazenamento */ } if (avisa) aviso('Gráficos ajustados'); }
if (AUTO) aperta(QUAL.p); const fps = Q.get('fps') === '1' ? Object.assign(document.body.appendChild(document.createElement('div')), { style: 'position:fixed;left:6px;bottom:30px;z-index:99;font:12px monospace;color:#fff;background:rgba(0,0,0,.6);padding:3px 6px;border-radius:4px;pointer-events:none' }) : null; let fN = 0, fT = 0, fP = 0;
camera(9); for (const m of cena.children) m.updateMatrixWorld(true);
const relogio = new THREE.Timer(); const quadro = (a) => { requestAnimationFrame(quadro); relogio.update(a); const real = relogio.getDelta(); if (AUTO && !document.hidden) { const de = medidor.passo, p = medidor.quadro(real); if (p !== null) aperta(p, p > de); } if (renderer.shadowMap.autoUpdate === false && vezSombra++ % 2) renderer.shadowMap.needsUpdate = true;
  passo(Math.max(0, Math.min(0.05, real))); renderer.render(cena, cam);
  if (fps) { fN++; fT += real; fP = Math.max(fP, real); if (fT >= 1) { fps.textContent = `${(fN / fT).toFixed(0)} fps · pior ${(fP * 1000).toFixed(0)} ms · nível ${NIVEL}.${medidor.passo} · ${(renderer.info.render.triangles / 1000).toFixed(0)}k · ${renderer.info.render.calls}`; fN = fT = fP = 0; } } }; if (!FOTO) requestAnimationFrame(quadro);
window.__taq = { agua, museu, campos, conv, aero, entrarAero, recorte, medidor, aperta, Q_, quem, sons, pisc, gin, espl, PISC, GIN, ESP, folhas, totens, tampas, planet, parcao, entrarCeu, sairCeu, bonde, entrarBonde, descerDoBonde, quadras, skate, entrarSkate, paraMundo, porCapacete, eu, arv, margem, kart, entrarKart, vaiPara, levar, abreMapa, LUGARES, barco, agir, subir, embarcar, pular, acao: () => acao && acao[0], cisnes, pier, tirolesa, parquinho, J, passo, cam, cena, renderer, P, povo, bichos, corre: (v) => { corre = v; }, tecla: T, camera, desenha: () => renderer.render(cena, cam), livre(px, py, pz, ax, ay, az) { cam.position.set(px, py, pz); cam.lookAt(ax, ay, az); cam.updateMatrixWorld(); arv.atualizar(cam); margem.atualizar(cam); gramado.atualizar(cam); } };
$('#carregando').style.opacity = 0; setTimeout(() => $('#carregando').remove(), 600);
