// Reconstrução urbana (experimental, só com ?urbano=1): casas, sobrados e galpões no lugar real, a partir do
// percurso classificado (OSM + CBERS-4A + Google Open Buildings) em public/urbano/<slug>/percurso.json
// (ou o quarteirão de teste, quarteirao.json).
// Camada independente: só LÊ o Mundo Real (altura do chão e conversão dados → jogo) e não mexe em percurso, terreno,
// obstáculos ou ranking. Os modelos são feitos aqui por código (nenhum arquivo 3D a baixar), com 3 níveis de detalhe:
//   LOD0 (perto): corpo com fachada, telhado, muro, portão e caixa d'água, com sombra
//   LOD1 (médio): corpo com fachada e telhado, sem sombra
//   LOD2 (longe): só o volume, material barato
// Cada parte é uma InstancedMesh (uma chamada de desenho); a variação vem de escala, cor e sorteio fixo por casa.
import * as THREE from 'three';
import * as TX from '../teste-grafico/texturas.js';
import { montarRede, recortar } from './redeRuas.js';
import { montarMalhaUnificada } from './malhaUrbana.js';
import { aoNaBase, texFoto } from './gfx2.js';

const cache = new Map();
// malha urbana unificada (Etapa 2, aprovada nas três distâncias): ligada por padrão com a camada urbana desde 15/12;
// ?malha=0 desliga (ruas antigas). Vem pronta ao lado do percurso, uma por distância: malha-<rótulo>.json (ex.:
// malha-10K.json); sem ela, malha.json (a da 6K, a primeira)
const MALHA = typeof location !== 'undefined' && new URLSearchParams(location.search).get('malha') !== '0';
const lerJson = (u) => fetch(u).then((r) => (r.ok ? r.json() : null)).catch(() => null);
export function carregarUrbano(url, rotulo = '') {
  if (!cache.has(url)) cache.set(url, fetch(url).then((r) => { if (!r.ok) throw new Error(`${url}: ${r.status}`); return r.json(); })
    .then((d) => { d.malhas = {}; cache.get(url).pronto = d; return d; }).catch((e) => { cache.delete(url); throw e; }));
  if (!MALHA) return cache.get(url);
  return cache.get(url).then((d) => {
    const ao = (nome) => url.replace(/[^/]*$/, nome);
    if (!(rotulo in d.malhas)) d.malhas[rotulo] = (rotulo ? lerJson(ao(`malha-${rotulo}.json`)) : Promise.resolve(null))
      .then((m) => m || lerJson(ao('malha.json'))).then((m) => (d.malhas[rotulo] = m));
    return Promise.resolve(d.malhas[rotulo]).then(() => d);
  });
}
// dados da camada urbana já baixados, com a malha unificada da distância (se houver)
export const urbanoPronto = (url, rotulo = '') => {
  const d = cache.get(url)?.pronto; if (!d) return null;
  const m = d.malhas?.[rotulo]; return m && !(m instanceof Promise) ? { ...d, malha: m } : d;
};

// distâncias de troca de LOD por nível de qualidade do jogo (parâmetros de teste)
const LODS = [[120, 350, 700], [90, 260, 520], [70, 200, 400]];
const PAREDES = [0xf3ede2, 0xeee0c8, 0xf2e6b8, 0xe9d3bd, 0xdedcd6, 0xf0d6c4, 0xd9e2e6, 0xe8e4d0, 0xf5f2ea, 0xe6cfa8, 0xcfd8c4, 0xf1d9a8];
const TELHAS = [0xa3502f, 0xb05a35, 0x9a4a2c, 0xb8643c, 0x8f4428];
const LAJES = [0xb9b6ae, 0xc4c1b8, 0xa9a59c];
const FIBRO = [0x9da3a6, 0x8d9396, 0xaab0b2];
const PORTOES = [0x4a4f55, 0x6b4a33, 0xdfe2e4, 0x2f3a44, 0x7a8288];

function texFachada() {
  // atlas 256×256: metade esquerda = módulo de fachada de 4 m (em cima: andar de cima; embaixo: térreo com porta);
  // metade direita = parede lisa (laterais e fundos colados no vizinho)
  const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d');
  g.fillStyle = '#fff'; g.fillRect(0, 0, 256, 256);
  let s = 7; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let k = 0; k < 2500; k++) { g.fillStyle = `rgba(0,0,0,${0.015 + rnd() * 0.035})`; g.fillRect(rnd() * 256, rnd() * 256, 2, 2); }
  const janela = (x, y, w, h) => {
    g.fillStyle = '#f7f7f7'; g.fillRect(x - 3, y - 3, w + 6, h + 6);
    g.fillStyle = '#2f3a44'; g.fillRect(x, y, w, h); g.fillStyle = '#56636e'; g.fillRect(x, y, w, h * 0.22);
    g.fillStyle = '#e6e6e6'; g.fillRect(x + w / 2 - 1.5, y, 3, h); g.fillRect(x - 4, y + h + 3, w + 8, 3);
  };
  janela(30, 22, 68, 52);                             // andar de cima
  janela(66, 150, 48, 40);                            // térreo: janela
  g.fillStyle = '#6b4a33'; g.fillRect(14, 140, 34, 114); g.fillStyle = '#5a3d2a'; g.fillRect(17, 143, 28, 108); // porta
  g.fillStyle = '#d8c27a'; g.fillRect(40, 196, 3, 6);
  g.fillStyle = 'rgba(0,0,0,0.12)'; g.fillRect(0, 244, 128, 12); g.fillRect(128, 244, 128, 12); // barrado
  g.fillStyle = 'rgba(0,0,0,0.05)'; g.fillRect(0, 124, 128, 4);                                   // laje entre andares
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}

function texMadeira() {
  // casa de madeira da roça (prova na terra): o mesmo arranjo do atlas da casa (metade esquerda = frente de 4 m com
  // porta e janela de tramela; metade direita = parede lisa), com tábuas em pé, mata-junta e a madeira desbotada
  const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d');
  let s = 5; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let x = 0; x < 256; x += 8) { // tábua de ~25 cm (8 px de 32 px/m na largura)
    const t = 0.86 + rnd() * 0.14; g.fillStyle = `rgb(${Math.round(150 * t)},${Math.round(104 * t)},${Math.round(66 * t)})`; g.fillRect(x, 0, 8, 256);
    for (let k = 0; k < 14; k++) { g.fillStyle = `rgba(60,36,20,${0.08 + rnd() * 0.12})`; g.fillRect(x + 1 + rnd() * 6, rnd() * 256, 1, 10 + rnd() * 40); } // veio
    g.fillStyle = 'rgba(40,24,12,0.55)'; g.fillRect(x, 0, 1.4, 256); // fresta
    g.fillStyle = 'rgba(255,230,200,0.10)'; g.fillRect(x + 1.4, 0, 1, 256);
  }
  const janela = (x, y, w, h) => { // janela de duas folhas de madeira, aberta: vão escuro e as folhas dos lados
    g.fillStyle = '#5b3a22'; g.fillRect(x - 4, y - 4, w + 8, h + 8);
    g.fillStyle = '#20180f'; g.fillRect(x, y, w, h);
    g.fillStyle = '#3f6b4f'; g.fillRect(x - 4 - w / 2, y, w / 2 - 2, h); g.fillRect(x + w + 6, y, w / 2 - 2, h); // folhas verdes
    g.fillStyle = 'rgba(0,0,0,0.25)'; for (const fx of [x - 4 - w / 2, x + w + 6]) for (let k = 1; k < 4; k++) g.fillRect(fx, y + (h * k) / 4, w / 2 - 2, 1.5);
    g.fillStyle = '#5b3a22'; g.fillRect(x - 6, y + h + 4, w + 12, 4); // peitoril
  };
  janela(46, 30, 36, 44);                              // andar de cima (quase nunca: casa térrea)
  janela(78, 156, 30, 40);                             // térreo: janela
  g.fillStyle = '#4a2f1b'; g.fillRect(14, 140, 34, 116); g.fillStyle = '#6b4528'; g.fillRect(17, 143, 28, 113); // porta de tábua
  for (let x = 24; x < 45; x += 7) { g.fillStyle = 'rgba(0,0,0,0.3)'; g.fillRect(x, 143, 1, 113); }
  g.fillStyle = '#3a2615'; g.fillRect(19, 170, 24, 4); g.fillRect(19, 226, 24, 4);  // travessas da porta
  g.fillStyle = 'rgba(70,40,20,0.35)'; g.fillRect(0, 238, 256, 18);                // barro respingado embaixo
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}

function texComercio() {
  // mesmo arranjo do atlas da casa, com o térreo de loja: porta de aço de enrolar quase na largura toda, faixa de
  // letreiro lisa em cima (sem nome nem marca) e janela no andar de cima; metade direita = parede lisa
  const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d');
  g.fillStyle = '#fff'; g.fillRect(0, 0, 256, 256);
  let s = 11; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let k = 0; k < 2500; k++) { g.fillStyle = `rgba(0,0,0,${0.015 + rnd() * 0.035})`; g.fillRect(rnd() * 256, rnd() * 256, 2, 2); }
  // andar de cima: janela larga
  g.fillStyle = '#f7f7f7'; g.fillRect(18, 22, 92, 58); g.fillStyle = '#2f3a44'; g.fillRect(21, 25, 86, 52);
  g.fillStyle = '#56636e'; g.fillRect(21, 25, 86, 11); g.fillStyle = '#e6e6e6'; g.fillRect(63, 25, 3, 52);
  // letreiro: faixa clara com borda (fica da cor da parede, um pouco mais escura)
  g.fillStyle = 'rgba(0,0,0,0.22)'; g.fillRect(0, 132, 128, 26); g.fillStyle = 'rgba(255,255,255,0.35)'; g.fillRect(0, 135, 128, 3);
  // porta de aço de enrolar (gomos horizontais), meio aberta: em baixo, o vão escuro da loja
  g.fillStyle = '#8d949a'; g.fillRect(8, 160, 112, 60);
  for (let y = 162; y < 220; y += 5) { g.fillStyle = '#6f767c'; g.fillRect(8, y, 112, 1.5); }
  g.fillStyle = '#1f262c'; g.fillRect(8, 220, 112, 34); g.fillStyle = '#3a444c'; g.fillRect(14, 226, 34, 28);
  g.fillStyle = '#5b636a'; g.fillRect(4, 158, 4, 98); g.fillRect(120, 158, 4, 98);
  g.fillStyle = 'rgba(0,0,0,0.12)'; g.fillRect(128, 244, 128, 12);
  g.fillStyle = 'rgba(0,0,0,0.05)'; g.fillRect(0, 124, 128, 4);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}

function texCampo() {
  // campo de futebol de várzea visto de cima: grama em faixas, linhas brancas (lateral, meio, círculo e as duas áreas)
  const c = document.createElement('canvas'); c.width = 256; c.height = 128; const g = c.getContext('2d');
  for (let i = 0; i < 10; i++) { g.fillStyle = i % 2 ? '#5f8a3c' : '#6a9644'; g.fillRect(i * 25.6, 0, 25.6, 128); }
  let s = 5; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let k = 0; k < 1800; k++) { g.fillStyle = rnd() < 0.5 ? 'rgba(120,96,60,0.18)' : 'rgba(0,0,0,0.05)'; g.fillRect(rnd() * 256, rnd() * 128, 2, 2); }
  g.strokeStyle = 'rgba(245,245,240,0.9)'; g.lineWidth = 2;
  g.strokeRect(6, 6, 244, 116); g.beginPath(); g.moveTo(128, 6); g.lineTo(128, 122); g.stroke();
  g.beginPath(); g.arc(128, 64, 18, 0, Math.PI * 2); g.stroke();
  g.strokeRect(6, 34, 36, 60); g.strokeRect(214, 34, 36, 60);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}

function texMetal(listras, cor0, cor1) {
  const c = document.createElement('canvas'); c.width = 64; c.height = 8; const g = c.getContext('2d');
  for (let i = 0; i < 64; i++) { g.fillStyle = (i % (64 / listras)) < 2 ? cor1 : cor0; g.fillRect(i, 0, 1, 8); }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; return t;
}

// geometrias unitárias: chão em y = 0, frente para +z
function geoCaixa() { return new THREE.BoxGeometry(1, 1, 1).translate(0, 0.5, 0); }
function geoDuasAguas() { // cumeeira no sentido do fundo (z): o comum nos lotes estreitos
  const P = [[-0.5, 0, -0.5], [0.5, 0, -0.5], [0.5, 0, 0.5], [-0.5, 0, 0.5], [0, 1, -0.5], [0, 1, 0.5]];
  const tri = [[0, 5, 4], [0, 3, 5], [1, 4, 5], [1, 5, 2], [3, 2, 5], [0, 4, 1], [0, 1, 2], [0, 2, 3]];
  const g = new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(tri.flat().flatMap((i) => P[i]), 3));
  g.computeVertexNormals(); return g;
}
function geoAguaUnica() { // fibrocimento: uma água, alto na frente, baixo no fundo
  const P = [[-0.5, 0, -0.5], [0.5, 0, -0.5], [0.5, 0, 0.5], [-0.5, 0, 0.5], [-0.5, 1, 0.5], [0.5, 1, 0.5], [-0.5, 0.15, -0.5], [0.5, 0.15, -0.5]];
  const tri = [[6, 4, 5], [6, 5, 7], [3, 2, 5], [3, 5, 4], [0, 6, 7], [0, 7, 1], [0, 3, 4], [0, 4, 6], [1, 7, 5], [1, 5, 2], [0, 1, 2], [0, 2, 3]];
  const g = new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(tri.flat().flatMap((i) => P[i]), 3));
  g.computeVertexNormals(); return g;
}

// rustico: prova na terra (Rústica): as casas viram casas de madeira da roça (tábua, telha de barro, sem laje, caixa
// d'água, muro e portão de garagem; o terreiro é de terra batida)
// evitar(x, z, folga): área reservada (as surpresas de Americana: fábrica, lago, trilho); casa com lote ali não entra
export function criarConstrucoesUrbanas({ gfx2 = false, scene, mundo, dados, nivel = 0, corredor = [], fimProva = null, rustico = false, autodromo = false, livreDasRuas = null, evitar = null, beiraClara = false, chaoFoto = null }) {
  const t0 = performance.now();
  const grupo = new THREE.Group(); grupo.name = 'construcoesUrbanas'; scene.add(grupo);
  const descartaveis = [];
  const deDados = (X, Z) => mundo.deDados(X, Z);
  // ─── materiais (compartilhados) ───
  const tFach = texFachada(); descartaveis.push(tFach);
  const tMad = rustico ? texMadeira() : null; if (tMad) descartaveis.push(tMad);
  const matCorpo = new THREE.MeshStandardMaterial({ map: tMad || tFach, roughness: 0.92 });
  const fachada = (sh) => {
    // UV pela posição em metros: módulo de 4 m na largura e andar de 3 m; frente/fundo com janela, laterais lisas
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vFach;')
      .replace('#include <uv_vertex>', `#include <uv_vertex>
        { vec3 sc = vec3(length(instanceMatrix[0].xyz), length(instanceMatrix[1].xyz), length(instanceMatrix[2].xyz));
          bool frente = abs(normal.z) > 0.5;
          vFach = vec3(frente ? position.x * sc.x : position.z * sc.z, position.y * sc.y - 0.4, frente ? 1.0 : (abs(normal.y) > 0.5 ? -1.0 : 0.0)); }`);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vFach;')
      .replace('#include <map_fragment>', `
        { float u = fract(vFach.x / 4.0 + 0.5) * 0.5 + (vFach.z > 0.5 ? 0.0 : 0.5);
          float andar = floor(max(vFach.y, 0.0) / 3.0), f = fract(max(vFach.y, 0.0) / 3.0);
          float v = andar < 0.5 ? f * 0.5 : 0.5 + f * 0.5;
          vec4 sampledDiffuseColor = texture2D(map, vec2(u, v));
          if (vFach.z < -0.5) sampledDiffuseColor = vec4(0.82, 0.8, 0.76, 1.0);
          diffuseColor *= sampledDiffuseColor; }`);
  };
  matCorpo.onBeforeCompile = fachada;
  const tCom = texComercio(); descartaveis.push(tCom);
  const matComercio = new THREE.MeshStandardMaterial({ map: tCom, roughness: 0.9 }); matComercio.onBeforeCompile = fachada;
  descartaveis.push(matComercio);
  const matLiso = new THREE.MeshStandardMaterial({ roughness: 0.85 });
  const matTelha = new THREE.MeshStandardMaterial({ roughness: 0.75, side: THREE.DoubleSide });
  const tMetal = texMetal(8, '#cfd3d6', '#a9aeb2'); descartaveis.push(tMetal);
  const matMetal = new THREE.MeshStandardMaterial({ map: tMetal, roughness: 0.5, metalness: 0.3 });
  const tPainel = texMetal(4, '#dfe1e3', '#c2c6ca'); descartaveis.push(tPainel);
  const matGalpao = new THREE.MeshStandardMaterial({ map: tPainel, roughness: 0.8, side: THREE.DoubleSide });
  // galpão do Open Buildings (caixa): painel com as listras a cada ~1,5 m, qualquer que seja o tamanho
  const tPainelC = texMetal(4, '#dfe1e3', '#c2c6ca'); descartaveis.push(tPainelC);
  const matGalpaoC = new THREE.MeshStandardMaterial({ map: tPainelC, roughness: 0.8 });
  matGalpaoC.onBeforeCompile = (sh) => {
    sh.vertexShader = sh.vertexShader.replace('#include <uv_vertex>', `#include <uv_vertex>
      { vec3 sc = vec3(length(instanceMatrix[0].xyz), length(instanceMatrix[1].xyz), length(instanceMatrix[2].xyz));
        vMapUv = vec2((abs(normal.z) > 0.5 ? position.x * sc.x : position.z * sc.z) / 6.0, position.y * sc.y / 6.0); }`);
  };
  descartaveis.push(matGalpaoC);
  if (gfx2) { // ?gfx=2: base das paredes, muros e galpões escurecida (contato com o chão)
    aoNaBase(matCorpo, 0.4); aoNaBase(matComercio, 0.4); aoNaBase(matLiso, 0.2, 0.4); aoNaBase(matGalpaoC, 0.2);
  }
  const matLonge = new THREE.MeshLambertMaterial();
  // ruas do bairro: o mesmo asfalto gasto e a calçada de placas da rua de teste (texturas feitas por código)
  // ?gfx=2: fotos de asfalto (8 m por textura, como a de código) e calçada (a foto cobre 4,5 m; a UV conta 2,25 m)
  const tA = gfx2 ? { cor: texFoto('asfalto'), normal: texFoto('asfalto', { normal: true }) } : TX.asfalto(nivel >= 2 ? 256 : 512, false, true);
  const tC = gfx2 ? { cor: texFoto('calcada'), normal: texFoto('calcada', { normal: true }) } : TX.calcada(256);
  if (chaoFoto) { const [cor, normal] = chaoFoto.texCalcadaFoto(2.25, 2.25); tC.cor.dispose(); tC.normal.dispose(); tC.cor = cor; tC.normal = normal; } // a mesma calçada da prova (a UV conta 2,25 m)
  if (gfx2) for (const t of [tC.cor, tC.normal]) t.repeat.set(0.5, 0.5);
  for (const t of [tA.cor, tA.normal, tC.cor, tC.normal]) { t.wrapS = t.wrapT = THREE.RepeatWrapping; descartaveis.push(t); }
  const matAsfalto = new THREE.MeshStandardMaterial({ map: tA.cor, normalMap: tA.normal, normalScale: new THREE.Vector2(0.6, 0.6), roughness: 0.95, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 });
  const matPasseio = new THREE.MeshStandardMaterial({ map: tC.cor, normalMap: tC.normal, normalScale: new THREE.Vector2(0.5, 0.5), roughness: 0.9, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 });
  matAsfalto.name = "urbano-asfalto"; matPasseio.name = "urbano-calcada";
  const matPiso = new THREE.MeshStandardMaterial({ roughness: 0.95 });
  descartaveis.push(matAsfalto, matPasseio, matPiso);
  descartaveis.push(matCorpo, matLiso, matTelha, matMetal, matGalpao, matLonge);

  // ─── casas: cada parte, cada LOD, uma InstancedMesh ───
  // (o percurso inteiro tem milhares de casas: cada InstancedMesh tem um teto de instâncias por LOD, e só as casas
  // dentro do alcance entram nela)
  const N = dados.casas.length;
  const G = { caixa: geoCaixa(), duas: geoDuasAguas(), uma: geoAguaUnica() };
  descartaveis.push(...Object.values(G));
  const im = (geo, mat, sombra, teto) => { const m = new THREE.InstancedMesh(geo, mat, Math.max(1, Math.min(N, teto))); m.count = 0; m.castShadow = sombra; m.receiveShadow = true; m.frustumCulled = false; m.setColorAt(0, new THREE.Color()); grupo.add(m); return m; };
  const T0 = 2500, T1 = 9000, T2 = 16000;
  const P = {
    corpo0: im(G.caixa, matCorpo, true, T0), telha0: im(G.duas, matTelha, true, T0), fibro0: im(G.uma, matTelha, true, T0), laje0: im(G.caixa, matLiso, false, T0),
    muro0: im(G.caixa, matLiso, true, T0), portao0: im(G.caixa, matLiso, false, T0), caixa0: im(G.caixa, matLiso, true, T0),
    corpo1: im(G.caixa, matCorpo, false, T1), telha1: im(G.duas, matTelha, false, T1), fibro1: im(G.uma, matTelha, false, T1), laje1: im(G.caixa, matLiso, false, T1),
    loja0: im(G.caixa, matComercio, true, T0), loja1: im(G.caixa, matComercio, false, T1),
    galpao: im(G.caixa, matGalpaoC, true, T1), tetoG: im(G.caixa, matMetal, true, T1),
    longe: im(G.caixa, matLonge, false, T2), piso0: im(G.caixa, matPiso, false, T0), piso1: im(G.caixa, matPiso, false, T1)
  };
  // ─── rede de ruas (src/redeRuas.js), perfil de cada rua e o chão acompanhando as ruas perto da prova ───
  // (vem antes das casas: elas se apoiam no chão já ajustado)
  const tRede = performance.now();
  // autódromo (Interlagos): as ruas internas param a 18 m do eixo da pista (abriam a faixa verde, da mesma cor da pista, e na saída da
  // Ferradura seguiam reto onde a pista vira), rentes à grama e sem guia
  const CORTE = 18, BEIRA = autodromo ? CORTE : 7.4; // beira da calçada da prova (LIMITE_CALCADA = 7,6)
  const MEIA = autodromo ? CORTE : 4.3; // por baixo da beira do asfalto da prova (MEIA_RUA = 5,4; a linha azul vai até 3,72): no retorno em V a
  // beira de fora do asfalto da prova recua e a rua parava antes dela
  const A = 0.08, C = autodromo ? 0.04 : 0.2, S = 1.5; // asfalto e calçada acima do chão; saia para baixo
  const altB = mundo.alturaBase || mundo.altura; // chão sem o ajuste das ruas: o perfil das ruas sai daqui
  const ch2 = (i, j) => i * 100003 + j;
  const rede = montarRede((dados.ruas || []).map(([w, linha, tipo, ponte, mao = 0, fx = 0]) => ({ w, pts: linha.map(([X, Z]) => deDados(X, Z)), tipo, ponte, mao, fx })),
    // cruzamento na prova (a rua da prova no mapa) ou que encostaria na calçada dela: fica como antes, cortado pela prova
    { pular: (n) => mundo.perto(n.x, n.z).d < BEIRA + 3 || n.contorno.some(([x, z]) => mundo.perto(x, z).d < BEIRA + 5.5) }); // (+ 2,5 m da calçada da esquina)
  const tGrafo = Math.round(performance.now() - tRede);
  const grossa = mundo.alturaVista?.grossa;
  // (autódromo: no máximo 60 cm; erguidas até 6 m no morro, as peças entortavam e viravam rampas soltas ao fundo)
  const dyDe = (x, z, yFino) => (grossa ? Math.min(autodromo ? 0.6 : Infinity, Math.max(0, grossa(x, z) - yFino)) : 0);
  // ─── malha urbana unificada (?malha=unificada): asfalto, calçada e canteiro das ruas perto da prova saem prontos
  // (malhaUrbana.js) e o chão acompanha a malha. A rua antiga coberta pela malha sai (fica a pintura dela e a boca na
  // prova); a que fica de fora começa no corte reto da borda da malha, na altura do cruzamento de lá ───
  const mu = dados.malha ? montarMalhaUnificada({ malha: dados.malha, deDados, altB: mundo.alturaDasRuas || altB, ladeira: mundo.alturaDasRuas ? 0.1 : 0, preso: mundo.presoDasRuas || undefined, altR: rustico ? mundo.alturaRelevo : null, perto: mundo.perto, outra: autodromo ? null : (x, z) => mundo.outraPassagem(x, z, true), dyDe, BEIRA, MEIA, A, C, S, corte: autodromo ? CORTE : 0, livre: livreDasRuas,
    chaveDe: (x, z) => Math.floor(x / 250) * 100003 + Math.floor(z / 250), fimProva }) : null; // (= chaveDe dos pedaços de 250 m, abaixo)
  if (mu) {
    rede.nos.forEach((n) => { const m = mu.noDaMalha(n.x, n.z); if (m) { n.naMalha = true; n.yMalha = m.y; n.corteMalha = m.corte; } });
    for (const a of rede.arestas) {
      a.naMalha = mu.coberta(a.linha); if (a.naMalha) continue;
      let mudou = false; const antes = [...a.corte];
      a.nos.forEach((i, p) => { if (i >= 0 && rede.nos[i].corteMalha) { a.corte[p] = rede.nos[i].corteMalha; mudou = true; } });
      if (mudou) {
        // (o canteiro sai da rua inteira, como antes do corte: cortada, a rua curta perdia o canteiro na limpeza)
        if (a.amostras.length > 1) a.inteira = { P: a.amostras, de: antes[0], ate: a.comp - antes[1] };
        const ini = a.corte[0], fim = a.comp - a.corte[1]; a.amostras = fim - ini >= 1 ? recortar(a.linha, ini, fim) : []; a.trecho = [ini, fim];
      }
    }
  }
  const ruas = rede.arestas.map((a) => ({ w: a.w, ponte: a.ponte, amostras: a.amostras, nos: a.nos, fim: a.fim, tipo: a.tipo, base: (a.tipo || '').replace('_link', ''), mao: a.mao, fx: a.fx, naMalha: !!a.naMalha, inteira: a.inteira, trecho: a.trecho }));
  // ─── tipo de cada via (etapa C): estrada fora da cidade (acostamento e grama, sem calçada), avenida de pista dupla
  // (canteiro gramado entre as pistas) e a pintura de cada uma ───
  const ARTERIAL = new Set(['trunk', 'primary', 'secondary']), ESTRADA = new Set(['trunk', 'primary', 'secondary', 'tertiary', 'unclassified']);
  for (const rua of ruas) rua.arterial = ARTERIAL.has(rua.base);
  // cidade = tem casa a até ~40-80 m (células de 40 m)
  const CID = 40, habit = new Set();
  for (const c of dados.casas) { const [x, z] = deDados(c[1], c[2]); habit.add(ch2(Math.floor(x / CID), Math.floor(z / CID))); }
  const naCidade = (x, z) => { const a = Math.floor(x / CID), b = Math.floor(z / CID); for (let u = -1; u <= 1; u++) for (let v = -1; v <= 1; v++) if (habit.has(ch2(a + u, b + v))) return true; return false; };
  // em cada amostra: estrada (fora da cidade)? Trecho curto (< ~30 m) de um jeito no meio do outro vira o de volta
  const rural = (rua) => {
    if (rua.rural) return rua.rural;
    const P = rua.amostras, n = P.length, r = P.map(([x, z]) => ESTRADA.has(rua.base) && !naCidade(x, z));
    for (let i = 0; i < n;) { let j = i; while (j < n && r[j] === r[i]) j++; if (j - i < 10 && i > 0 && j < n) for (let k = i; k < j; k++) r[k] = !r[k]; i = j; }
    return (rua.rural = r);
  };
  // pista dupla: no mapa são duas vias de mão única lado a lado, em sentidos opostos. Para cada amostra, a distância até
  // a outra pista de cada lado; o canteiro de cada pista vai até a metade do vão (as duas juntas fecham o canteiro)
  const CD = 12, dup = new Map();
  const dupla = (rua) => rua.mao && (rua.arterial || rua.base === 'tertiary');
  const pontos = (rua) => rua.inteira?.P || rua.amostras; // (a rua cortada na borda da malha: a rua inteira)
  ruas.forEach((rua, r) => { if (dupla(rua)) pontos(rua).forEach(([x, z], i) => { const k = ch2(Math.floor(x / CD), Math.floor(z / CD)); if (!dup.has(k)) dup.set(k, []); dup.get(k).push(r, i); }); });
  const rumoEm = (P, i) => { const a = P[Math.max(0, i - 1)], b = P[Math.min(P.length - 1, i + 1)], tx = b[0] - a[0], tz = b[1] - a[1], l = Math.hypot(tx, tz) || 1; return [tx / l, tz / l]; };
  const limpa = (M) => { // tira canteiro de menos de ~10 m, fecha buraco de até ~12 m e alisa (mediana de 5)
    const n = M.length;
    for (let i = 0; i < n;) { const tem = M[i] > 0; let j = i; while (j < n && (M[j] > 0) === tem) j++; if (tem ? j - i < 4 : j - i <= 4 && i > 0 && j < n) for (let k = i; k < j; k++) M[k] = tem ? 0 : (M[i - 1] + M[j]) / 2; i = j; }
    const o = M.slice();
    for (let i = 0; i < n; i++) if (o[i] > 0) { const f = []; for (let k = Math.max(0, i - 2); k <= Math.min(n - 1, i + 2); k++) if (o[k] > 0) f.push(o[k]); f.sort((a, b) => a - b); M[i] = f[f.length >> 1]; }
  };
  const canteiro = (rua) => {
    if (rua.canteiro) return rua.canteiro;
    const P = pontos(rua), n = P.length, L = new Float32Array(n), R = new Float32Array(n);
    if (dupla(rua)) {
      for (let i = 0; i < n; i++) {
        const [x, z] = P[i], [tx, tz] = rumoEm(P, i), nx = -tz, nz = tx, a = Math.floor(x / CD), b = Math.floor(z / CD);
        let gL = 99, gR = 99;
        for (let u = -3; u <= 3; u++) for (let v = -3; v <= 3; v++) {
          const l = dup.get(ch2(a + u, b + v)); if (!l) continue;
          for (let k = 0; k < l.length; k += 2) {
            const o = ruas[l[k]]; if (o === rua) continue;
            const Q = pontos(o)[l[k + 1]], dx = Q[0] - x, dz = Q[1] - z; if (Math.abs(dx * tx + dz * tz) > 4) continue;
            const [ox, oz] = rumoEm(pontos(o), l[k + 1]); if (ox * tx + oz * tz > -0.7) continue;
            const lat = dx * nx + dz * nz, gap = Math.abs(lat) - rua.w / 2 - o.w / 2; if (gap < 0.4 || gap > 24) continue;
            if (lat > 0) gL = Math.min(gL, gap); else gR = Math.min(gR, gap);
          }
        }
        L[i] = gL < 99 ? Math.min(12, gL / 2) : 0; R[i] = gR < 99 ? Math.min(12, gR / 2) : 0;
      }
      limpa(L); limpa(R);
    }
    if (rua.inteira) { // da rua inteira para o trecho que sobrou depois do corte (a amostra mais perto ao longo da rua)
      const { de, ate } = rua.inteira, [a, b] = rua.trecho, m = rua.amostras.length, L2 = new Float32Array(m), R2 = new Float32Array(m);
      for (let k = 0; k < m; k++) {
        const s = a + ((b - a) * k) / Math.max(1, m - 1), i = Math.max(0, Math.min(n - 1, Math.round(((s - de) / ((ate - de) || 1)) * (n - 1))));
        L2[k] = L[i]; R2[k] = R[i];
      }
      return (rua.canteiro = { L: L2, R: R2 });
    }
    return (rua.canteiro = { L, R });
  };
  // pintura (Código de Trânsito): amarela separa os sentidos (dupla contínua nas avenidas, tracejada nas outras), branca
  // tracejada entre faixas do mesmo sentido; borda branca contínua nas avenidas e estradas. Rua de serviço, vila e rua
  // estreita ficam sem pintura; rua de bairro de mão única também
  const pintura = (rua) => {
    if (rua.pintura) return rua.pintura;
    const { w, base, mao, fx, arterial } = rua, out = [];
    rua.borda = arterial || base === 'tertiary';
    if (['service', 'living_street', 'pedestrian'].includes(base) || w < 5.5) return (rua.pintura = out);
    const local = !arterial && base !== 'tertiary';
    if (!mao) {
      if (arterial) out.push({ o: 0.1, lw: 0.1, cor: 1 }, { o: -0.1, lw: 0.1, cor: 1 }); else out.push({ o: 0, lw: 0.12, cor: 1, tr: 1 });
      const nd = local ? 1 : fx ? Math.max(1, Math.round(fx / 2)) : Math.max(1, Math.floor((w - 1) / 2 / 3)), lf = w / 2 / nd;
      for (let k = 1; k < nd; k++) out.push({ o: k * lf, lw: 0.12, cor: 0, tr: 1 }, { o: -k * lf, lw: 0.12, cor: 0, tr: 1 });
    } else if (!local) {
      const nf = fx || Math.max(1, Math.round((w - 1) / 3.3)), lf = w / nf;
      for (let k = 1; k < nf; k++) out.push({ o: -w / 2 + k * lf, lw: 0.12, cor: 0, tr: 1 });
    }
    return (rua.pintura = out);
  };
  // corte da rua junto da prova (uma vez por rua): d = distância ao eixo de cada amostra; o asfalto vai até a beira do
  // asfalto da prova (a boca da rua fica aberta, como na rua de verdade); a calçada da rua para na calçada da prova
  const cortes = (rua) => {
    if (rua.cortes) return rua.cortes;
    const { w, amostras } = rua;
    const ds = amostras.map(([x, z]) => mundo.perto(x, z).d);
    // g = seno do ângulo entre a rua e a prova (rua correndo junto da prova: g perto de 0)
    const gs = ds.map((d, i) => {
      if (d > 24) return 1;
      const j = Math.min(ds.length - 1, i + 2), k = Math.max(0, i - 2), l = Math.hypot(amostras[j][0] - amostras[k][0], amostras[j][1] - amostras[k][1]) || 1;
      return Math.min(1, Math.abs(ds[j] - ds[k]) / l);
    });
    const co = (i) => Math.sqrt(1 - gs[i] * gs[i]);
    // asfalto: a rua que chega na prova vem até a beira do asfalto dela (rua torta: o canto do leito para na beira).
    // A rua que corre junto da prova (g pequeno: a própria rua do percurso no mapa, a outra pista da avenida, ou a rua
    // que continua reto onde a prova vira) só aparece onde a beira dela passa da calçada da prova
    const lim = ds.map((d, i) => (gs[i] < 0.45 ? BEIRA : MEIA) + (w / 2) * co(i));
    const foraAsf = ds.map((d, i) => d < lim[i]);
    // calçada da rua: para antes da calçada da prova (rua torta: o canto da calçada também)
    const foraPas = ds.map((d, i) => d < BEIRA + (w / 2 + 2.5) * co(i));
    return (rua.cortes = { ds, lim, foraAsf, foraPas });
  };
  // altura do cruzamento: média do chão no meio e na boca de cada rua
  const yNos = new Map();
  const yNo = (i) => {
    if (yNos.has(i)) return yNos.get(i);
    const n = rede.nos[i]; if (n.yMalha != null) { yNos.set(i, n.yMalha); return n.yMalha; } // borda da malha: a altura dela
    let s0 = altB(n.x, n.z), c0 = 1;
    for (const r of n.ruas) { const t = r.tau || 0; s0 += altB(n.x + r.d[0] * t, n.z + r.d[1] * t); c0++; }
    yNos.set(i, s0 / c0); return s0 / c0;
  };
  // perfil da rua (altura do meio a cada amostra): o chão do satélite (grade de 30 m, cheio de ondas) alisado ao longo
  // de ~15 m, preso na altura do cruzamento nas pontas e no nível da prova perto dela; a ponte vai reta de uma ponta
  // à outra. Antes cada ponto seguia o chão logo abaixo, e a rua subia e descia em degraus
  const perfil = (rua) => {
    if (rua.perfil) return rua.perfil;
    const P = rua.amostras, n = P.length; if (!n) return (rua.perfil = []);
    const { ds } = cortes(rua), acc = [0];
    for (let i = 1; i < n; i++) acc.push(acc[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]));
    const ya = rua.nos[0] >= 0 && !rede.nos[rua.nos[0]].pulado ? yNo(rua.nos[0]) : null;
    const yb = rua.nos[1] >= 0 && !rede.nos[rua.nos[1]].pulado ? yNo(rua.nos[1]) : null;
    const cru = P.map(([x, z]) => altB(x, z));
    let v;
    if (rua.ponte) { const a0 = ya ?? cru[0], b0 = yb ?? cru[n - 1]; v = acc.map((t) => a0 + (b0 - a0) * (t / (acc[n - 1] || 1))); } else {
      v = cru.slice();
      for (let k = 0; k < 3; k++) { const o = v.slice(); for (let i = 0; i < n; i++) { let s1 = 0, c1 = 0; for (let j = Math.max(0, i - 2); j <= Math.min(n - 1, i + 2); j++) { s1 += o[j]; c1++; } v[i] = s1 / c1; } }
      const liso = (t) => (t >= 1 ? 1 : t <= 0 ? 0 : t * t * (3 - 2 * t));
      for (let i = 0; i < n; i++) {
        if (ya != null) v[i] = ya + (v[i] - ya) * liso(acc[i] / 15);
        if (yb != null) v[i] = yb + (v[i] - yb) * liso((acc[n - 1] - acc[i]) / 15);
        if (ds[i] < 16) v[i] = cru[i] + (v[i] - cru[i]) * liso((ds[i] - 10) / 6); // perto da prova: o nível dela
      }
    }
    return (rua.perfil = v);
  };
  // o chão acompanha as ruas a até ~350 m da prova (onde o chão é a malha fina): debaixo da rua e da calçada fica 12 cm
  // abaixo delas e volta ao chão de verdade em 5 m (barranco). Grade de 2 m em blocos de 64 m; peso 1 debaixo da rua.
  // Cada célula fica com a rua (ou cruzamento) mais perto dela; antes ficava com a primeira que passava, e numa rua em
  // rampa a altura vinha de um ponto 10-15 m adiante (o chão cobria o asfalto)
  const CC = 50, corr = new Set();
  for (let i = 0; i < corredor.length; i += 5) { const a = Math.floor(corredor[i][0] / CC), b = Math.floor(corredor[i][1] / CC); for (let u = -7; u <= 7; u++) for (let v = -7; v <= 7; v++) corr.add(ch2(a + u, b + v)); }
  const pertoDaProva = (x, z) => corr.has(ch2(Math.floor(x / CC), Math.floor(z / CC)));
  const CELA = 2, BL = 32, blocos = new Map();
  const carimbo = (x, z, y, r0, r1, cuidado, soBaixa = 0) => {
    for (let i = Math.ceil((x - r1) / CELA); i <= Math.floor((x + r1) / CELA); i++) for (let j = Math.ceil((z - r1) / CELA); j <= Math.floor((z + r1) / CELA); j++) {
      const px = i * CELA, pz = j * CELA, d = Math.hypot(px - x, pz - z); if (d >= r1) continue;
      const w = d <= r0 ? 1 : 1 - (d - r0) / (r1 - r0);
      const bi = Math.floor(i / BL), bj = Math.floor(j / BL), k = ch2(bi, bj);
      let b = blocos.get(k); if (!b) { b = { w: new Float32Array(BL * BL), y: new Float32Array(BL * BL), so: new Uint8Array(BL * BL), k: new Float32Array(BL * BL) }; blocos.set(k, b); }
      const q = (i - bi * BL) + (j - bj * BL) * BL, ch = d - r0;
      // debaixo de duas ruas (as duas cobrem a célula): o chão fica abaixo da mais baixa; senão, a mais perto manda
      if (b.w[q] && ch < 0 && b.k[q] < 0 && !soBaixa && !b.so[q]) { if (y < b.y[q] && !(cuidado && mundo.perto(px, pz).d < 9)) { b.y[q] = y; } continue; }
      // debaixo do tabuleiro da ponte o chão fica abaixo dele, seja quem for que carimbou a célula antes
      if (soBaixa && b.w[q] && ch < 0) { if (y < b.y[q] && !(cuidado && mundo.perto(px, pz).d < 9)) { b.y[q] = y; b.w[q] = 1; } continue; }
      if (b.w[q] && ch >= b.k[q]) continue;
      if (cuidado && mundo.perto(px, pz).d < 9) continue; // a rua da prova e a calçada dela não mudam
      b.w[q] = w; b.y[q] = y; b.so[q] = soBaixa; b.k[q] = ch;
    }
  };
  for (const rua of ruas) {
    if (rua.ponte || !rua.amostras.some(([x, z]) => pertoDaProva(x, z))) continue;
    const v = perfil(rua), { ds } = cortes(rua), cc = canteiro(rua), r0 = rua.w / 2 + Math.max(2.8, 0.3 + Math.max(0, ...cc.L, ...cc.R));
    // barranco: a rua que atravessa a encosta fica num corte (ou num aterro); com a volta ao chão em 5 m fixos, a diferença
    // de 3-4 m virava uma parede quase em pé e a rua parecia passar numa vala (Meia de Indaiatuba, rua do morro a 0,7 km).
    // A volta agora é proporcional à diferença dos dois lados (1 m de altura a cada 2,5 m, de 5 a 25 m)
    const A = rua.amostras;
    if (!rua.naMalha) A.forEach(([x, z], i) => {
      if (ds[i] < BEIRA + 1) return;
      const a = A[Math.max(0, i - 1)], c = A[Math.min(A.length - 1, i + 1)], l = Math.hypot(c[0] - a[0], c[1] - a[1]) || 1;
      const nx = -(c[1] - a[1]) / l, nz = (c[0] - a[0]) / l, y = v[i] - 0.12, o = r0 + 4;
      const dh = Math.max(Math.abs(altB(x + nx * o, z + nz * o) - y), Math.abs(altB(x - nx * o, z - nz * o) - y));
      carimbo(x, z, y, r0, r0 + Math.min(25, Math.max(5, dh * 2.5)), ds[i] < r0 + 16);
    });
  }
  // malha unificada: o chão fica 12 cm abaixo dela em toda a área (cada vértice; a grade da malha é de 4 m), não só no
  // eixo das ruas: a esquina arredondada e o cruzamento largo também
  // (cada célula da grade dentro de um triângulo leva a altura dele; da beira de fora o chão volta ao de verdade em 5 m)
  if (mu) {
    // cada célula fica com a menor altura entre ela e as 8 vizinhas: o chão entre duas células é interpolado e, na rampa
    // que dobra (aterro de viaduto), passaria por cima do asfalto
    const cel = new Map();
    for (const [x, z, h] of mu.chao.celulas(CELA)) { const k = ch2(Math.round(x / CELA), Math.round(z / CELA)), a = cel.get(k); if (a === undefined || h < a) cel.set(k, h); }
    for (const [k, h0] of cel) {
      const i = Math.round(k / 100003), j = k - i * 100003, x = i * CELA, z = j * CELA; if (!pertoDaProva(x, z)) continue;
      let h = h0; for (let u = -1; u <= 1; u++) for (let v = -1; v <= 1; v++) { const a = cel.get(ch2(i + u, j + v)); if (a !== undefined && a < h) h = a; }
      const dd = mundo.perto(x, z).d; if (dd >= BEIRA + (autodromo ? -3 : 1)) carimbo(x, z, h - (autodromo && dd < 26 ? 0.24 : 0.12), 0.5, 0.9, dd < 30);
    }
    // da beira da malha o chão volta ao de verdade numa distância proporcional ao corte ou aterro ali (1 m a cada 2,5 m,
    // de 5 a 25 m; antes 5 m fixos: parede quase em pé na rua do morro da Meia de Indaiatuba, 0,7 km)
    for (const [x, z, h] of mu.chao.borda()) if (pertoDaProva(x, z)) {
      const dd = mundo.perto(x, z).d; if (dd < BEIRA + 1) continue;
      let dh = 0; for (const [ox, oz] of [[6, 0], [-6, 0], [0, 6], [0, -6]]) dh = Math.max(dh, Math.abs(altB(x + ox, z + oz) - h));
      carimbo(x, z, h - (autodromo && dd < 26 ? 0.24 : 0.12), 1.5, 1.5 + Math.min(25, Math.max(5, dh * 2.5)), dd < 30);
    }
  }
  rede.nos.forEach((n, i) => {
    if (n.ruas.length < 2 || n.pulado || n.naMalha || !pertoDaProva(n.x, n.z) || n.ruas.some((r) => ruas[r.e].ponte)) return;
    const r0 = Math.max(...n.contorno.map(([x, z]) => Math.hypot(x - n.x, z - n.z))) + 2.8;
    carimbo(n.x, n.z, yNo(i) - 0.12, r0, r0 + 5, true);
  });
  // ponte/viaduto: vai reta de uma ponta à outra; o chão do satélite (que tem o aterro e a rua de baixo misturados)
  // passava por cima dela. Debaixo da ponte o chão só pode baixar (fica 0,6 m abaixo do leito; vem por último, senão o cruzamento vizinho carimbava por cima)
  for (const rua of ruas) {
    if (!rua.ponte || !rua.amostras.some(([x, z]) => pertoDaProva(x, z))) continue;
    const v = perfil(rua), { ds } = cortes(rua), r0 = rua.w / 2 + 1;
    rua.amostras.forEach(([x, z], i) => { if (ds[i] >= BEIRA + rua.w / 2) carimbo(x, z, v[i] - 0.6, r0, r0 + 4, true, 1); });
  }
  // lagos do autódromo: a água é um espelho só, 30 cm acima do ponto mais baixo da margem (seguia o morro e parecia uma laje em rampa, 7,5 m
  // de uma ponta à outra); o chão desce até o fundo dentro dele e volta em barranco
  const nivelDoLago = new Map();
  if (autodromo) for (const polD of dados.aguas || []) {
    const pol = polD.map(([X, Z]) => deDados(X, Z)); if (!pol.some(([x, z]) => pertoDaProva(x, z))) continue;
    const y = Math.min(...pol.map(([x, z]) => altB(x, z))) + 0.3; nivelDoLago.set(polD, y);
    const dentro = (x, z) => { let c = false; for (let i = 0, j = pol.length - 1; i < pol.length; j = i++) if ((pol[i][1] > z) !== (pol[j][1] > z) && x < ((pol[j][0] - pol[i][0]) * (z - pol[i][1])) / (pol[j][1] - pol[i][1]) + pol[i][0]) c = !c; return c; };
    const x0 = Math.min(...pol.map((p) => p[0])), x1 = Math.max(...pol.map((p) => p[0])), z0 = Math.min(...pol.map((p) => p[1])), z1 = Math.max(...pol.map((p) => p[1]));
    pol.forEach(([ax, az], i) => { // margem: pontos a cada 2 m, com o barranco proporcional ao corte
      const [bx, bz] = pol[(i + 1) % pol.length], n = Math.max(1, Math.ceil(Math.hypot(bx - ax, bz - az) / 2));
      for (let k = 0; k < n; k++) { const x = ax + (bx - ax) * k / n, z = az + (bz - az) * k / n; carimbo(x, z, y - 0.5, 1, 1 + Math.min(20, Math.max(5, (altB(x, z) - y) * 2.5)), true); }
    });
    for (let x = Math.ceil(x0 / CELA) * CELA; x <= x1; x += CELA) for (let z = Math.ceil(z0 / CELA) * CELA; z <= z1; z += CELA) if (dentro(x, z)) carimbo(x, z, y - 1, 0.5, 0.9, true);
  }
  const valor = (i, j, h) => { const b = blocos.get(ch2(Math.floor(i / BL), Math.floor(j / BL))); if (!b) return 0; const q = (i - Math.floor(i / BL) * BL) + (j - Math.floor(j / BL) * BL) * BL; return b.w[q] ? b.w[q] * (b.so[q] ? Math.min(0, b.y[q] - h) : b.y[q] - h) : 0; };
  // autódromo: perto da pista (até 20 m, e aos poucos até 30, igual às ruas em malhaUrbana.js) as ruas não mexem no chão: o barranco de uma rua a 20 m levantava o chão até 35 cm por cima da faixa
  // verde e enterrava a torcida (Bico de Pato, 3,0 km)
  // (rebaixar vem antes de aterrar: 12 a 17 m; senão o barranco cobria a beira da rua)
  const pesoDoAjuste = (x, z, sobe) => { const d = mundo.perto(x, z).d, t = Math.max(0, Math.min(1, sobe ? (d - CORTE - 2) / 10 : (d - 12) / 5)); return t * t * (3 - 2 * t); };
  if (blocos.size && mundo.definirAjuste) mundo.definirAjuste((x, z, h) => {
    const fx = x / CELA, fz = z / CELA, i = Math.floor(fx), j = Math.floor(fz), a = fx - i, b = fz - j;
    const y = h + (1 - a) * (1 - b) * valor(i, j, h) + a * (1 - b) * valor(i + 1, j, h) + (1 - a) * b * valor(i, j + 1, h) + a * b * valor(i + 1, j + 1, h);
    return autodromo && y !== h ? h + (y - h) * pesoDoAjuste(x, z, y > h) : y;
  });
  const tempoRede = Math.round(performance.now() - tRede);

  // monta a lista de peças de cada casa uma vez (posição no jogo, giro, escalas e cores)
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), v = new THREE.Vector3(), e = new THREE.Vector3(), Y = new THREE.Vector3(0, 1, 0), c = new THREE.Color();
  const sorte = (k, i) => { const x = Math.sin(k * 12.9898 + i * 78.233) * 43758.5453; return x - Math.floor(x); };
  const LIVRE_PROVA = 7.4; // lote inteiro fora da prova e da calçada dela (a frente continua com 8 m, como antes)
  let afastadas = 0, removidas = 0, reservadas = 0;
  const casas = dados.casas.map(([cl, X, Z, giro, larg, fundo0, andares, sem, livre]) => {
    let classe = dados.classes[cl];
    if (rustico && classe !== 'galpao') classe = 'casa_telha'; // na roça: casa de madeira com telha de barro
    // giro dos dados → giro no jogo (a conversão dados → jogo pode girar e espelhar)
    // casa do Open Buildings (9º campo): o tamanho é o contorno real e "livre" é o espaço até a calçada;
    // o lote vai da casa até a calçada (lá fica o muro). Sem ele, o recuo da frente é estimado.
    const real = livre !== undefined, fundo = real ? fundo0 + livre : fundo0;
    const [xc, zc] = deDados(X, Z), [xf, zf] = deDados(X + Math.sin(giro), Z + Math.cos(giro));
    const fx = xf - xc, fz = zf - zc, g = Math.atan2(fx, fz), ux = Math.cos(g), uz = -Math.sin(g);
    let x = xc + fx * (real ? livre / 2 : 0), z = zc + fz * (real ? livre / 2 : 0);
    const r = (i) => sorte(sem, i);
    // segurança: nada de casa em cima da rua da prova (o jogo desenha a rua com a largura dele, não a do OSM). Vale o
    // lote inteiro, com a casa: antes só a frente do lote era olhada, e a casa que dava os fundos para a prova (a frente
    // virada para outra rua) ficava no meio dela (Rústica 6K, 2,40 km). Agora o lote inteiro fica fora da calçada da
    // prova (7,4 m): invadindo pouco (a rua do jogo é mais larga que a de verdade), ele se afasta até 6 m; mais, a casa sai
    for (const [a, b] of [[-1, 1], [1, 1], [0, 1], [0, 0]]) if (mundo.perto(x + ux * a * larg / 2 + fx * b * fundo / 2, z + uz * a * larg / 2 + fz * b * fundo / 2).d < 8) return null;
    const folga = () => { let m = Infinity; for (const a of [-1, 0, 1]) for (const b of [-1, -0.5, 0, 0.5, 1]) m = Math.min(m, mundo.perto(x + ux * a * larg / 2 + fx * b * fundo / 2, z + uz * a * larg / 2 + fz * b * fundo / 2).d); return m; };
    if (folga() < LIVRE_PROVA) {
      const o = mundo.perto(x, z), dx = x - (o.x ?? x), dz = z - (o.z ?? z), L = Math.hypot(dx, dz);
      if (!(L > 0.5)) { removidas++; return null; }
      let k = 0; for (; k < 6 && folga() < LIVRE_PROVA; k += 0.5) { x += (dx / L) * 0.5; z += (dz / L) * 0.5; }
      if (folga() < LIVRE_PROVA) { removidas++; return null; }
      afastadas++;
    }
    if (evitar) for (const a of [-1, 0, 1]) for (const b of [-1, 0, 1]) if (evitar(x + ux * a * larg / 2 + fx * b * fundo / 2, z + uz * a * larg / 2 + fz * b * fundo / 2, 2)) { reservadas++; return null; }
    // recuo da garagem na frente quando o lote é fundo; a casa ocupa o resto
    const recuo = real ? livre : fundo > 15 ? 3.5 + r(1) * 1.5 : 0, prof = real ? fundo0 : Math.max(5, fundo - recuo);
    const cz = (fundo / 2) - recuo - prof / 2; // centro do corpo, medido do centro do lote para a frente
    const ox = x + fx * cz, oz = z + fz * cz;
    let y = Infinity;
    for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) y = Math.min(y, mundo.altura(x + ux * a * larg / 2 + fx * b * fundo / 2, z + uz * a * larg / 2 + fz * b * fundo / 2));
    const loja = classe === 'comercio', galpao = classe === 'galpao';
    const laje = classe === 'casa_laje' || loja, fibro = classe === 'casa_simples';
    const hCorpo = galpao ? 7 + r(1) * 3 : (rustico ? 1 : andares) * 3 + (laje ? 0.6 : 0.25) + 0.4; // + platibanda + 0,4 enterrado (terreno inclinado)
    const larg0 = larg - 0.15; // fresta entre geminadas para não piscar
    const pecas = { y0: y - 0.4, x, z, g, ux, uz, fx, fz, loja };
    if (galpao) {
      // galpão: painel metálico e telhado de metal quase plano (sem muro, sem caixa d'água)
      pecas.galpao = { px: ox, pz: oz, py: y - 0.4, sx: larg0, sy: hCorpo, sz: prof, cor: c.setHex(0xffffff).multiplyScalar(0.9 + r(2) * 0.1).getHex() };
      pecas.tetoG = { px: ox, pz: oz, py: y - 0.4 + hCorpo, sx: larg0 + 0.4, sy: 0.25, sz: prof + 0.4, cor: c.setHex(0xd6dadd).multiplyScalar(0.9 + r(3) * 0.1).getHex() };
      pecas.piso = { px: x, pz: z, py: y - 0.3, sx: larg0 + 0.1, sy: 0.38, sz: fundo, cor: 0xa9a69f };
      pecas.longe = { px: ox, pz: oz, py: y - 0.4, sx: larg0, sy: hCorpo + 0.2, sz: prof, cor: pecas.galpao.cor };
      pecas.lote = { larg: larg / 2, fundo: fundo / 2 };
      return pecas;
    }
    pecas.corpo = { px: ox, pz: oz, py: y - 0.4, sx: larg0, sy: hCorpo, sz: prof, cor: rustico ? c.setHex(0xffffff).multiplyScalar(0.8 + r(3) * 0.2).getHex() : c.setHex(PAREDES[Math.floor(r(2) * PAREDES.length)]).multiplyScalar(0.94 + r(3) * 0.08).getHex() };
    const topo = y - 0.4 + hCorpo;
    if (laje) pecas.laje = { px: ox, pz: oz, py: topo - 0.5, sx: larg0 - 0.3, sy: 0.08, sz: prof - 0.3, cor: LAJES[Math.floor(r(4) * LAJES.length)] };
    else if (fibro) pecas.fibro = { px: ox, pz: oz, py: topo, sx: larg0 + 0.3, sy: 0.7, sz: prof + 0.5, cor: FIBRO[Math.floor(r(4) * FIBRO.length)] };
    else pecas.telha = { px: ox, pz: oz, py: topo, sx: larg0 + 0.5, sy: larg * 0.17 + 0.3, sz: prof + 0.6, cor: TELHAS[Math.floor(r(4) * TELHAS.length)] };
    if (laje && r(5) < 0.8) { const fz2 = -prof / 2 + 1.2; pecas.caixa = { px: ox + fx * fz2 + ux * (r(6) - 0.5) * (larg - 2), pz: oz + fz * fz2 + uz * (r(6) - 0.5) * (larg - 2), py: topo - 0.5, sx: 1.4, sy: 1.1, sz: 1.4, cor: r(7) < 0.5 ? 0x4c7fb3 : 0xe8e8e8 }; }
    if (!rustico && classe !== 'comercio' && classe !== 'galpao' && (!real || livre > 1.5)) {
      // muro na frente do lote (1,8 m) e portão de garagem num dos lados
      const fr = fundo / 2 - 0.1, mx = x + fx * fr, mz = z + fz * fr;
      pecas.muro = { px: mx, pz: mz, py: y - 0.4, sx: larg0, sy: 2.2, sz: 0.16, cor: c.setHex(PAREDES[Math.floor(r(8) * PAREDES.length)]).multiplyScalar(0.9).getHex() };
      const lado = r(9) < 0.5 ? -1 : 1, wp = Math.min(3, larg * 0.45), off = lado * (larg0 / 2 - wp / 2 - 0.3);
      pecas.portao = { px: mx + ux * off + fx * 0.06, pz: mz + uz * off + fz * 0.06, py: y - 0.3, sx: wp, sy: 2.25, sz: 0.1, cor: PORTOES[Math.floor(r(10) * PORTOES.length)] };
    }
    // piso do lote (garagem, quintal cimentado): tira o gramado de dentro do lote
    pecas.piso = { px: x, pz: z, py: y - 0.3, sx: larg0 + 0.1, sy: 0.38, sz: fundo, cor: c.setHex(rustico ? 0x9a7656 : 0xb3aea4).multiplyScalar(0.9 + r(11) * 0.12).getHex() }; // na roça, terreiro de terra batida
    // LOD2: um volume só, com o telhado embutido na altura
    pecas.longe = { px: ox, pz: oz, py: y - 0.4, sx: larg0, sy: hCorpo + (pecas.telha ? pecas.telha.sy * 0.5 : 0.3), sz: prof, cor: pecas.corpo.cor };
    pecas.lote = { larg: larg / 2, fundo: fundo / 2 };
    return pecas;
  }).filter(Boolean);
  // grade de 100 m: o LOD só olha as casas das células em volta do corredor
  const CEL = 100, grade = new Map(), chave = (i, j) => i * 100003 + j;
  for (const p of casas) { const k = chave(Math.floor(p.x / CEL), Math.floor(p.z / CEL)); if (!grade.has(k)) grade.set(k, []); grade.get(k).push(p); }
  // dentro de algum lote (casa, quintal da frente e muro): ali não nasce árvore
  const ocupa = (x, z, folga = 0) => {
    const i = Math.floor(x / CEL), j = Math.floor(z / CEL);
    for (let a = i - 1; a <= i + 1; a++) for (let b = j - 1; b <= j + 1; b++) for (const p of grade.get(chave(a, b)) || []) {
      const dx = x - p.x, dz = z - p.z;
      if (Math.abs(dx * p.ux + dz * p.uz) < p.lote.larg + folga && Math.abs(dx * p.fx + dz * p.fz) < p.lote.fundo + folga) return true;
    }
    return false;
  };
  const poe = (mesh, p, g) => {
    if (!p || mesh.count >= mesh.instanceMatrix.count) return; const i = mesh.count++;
    m4.compose(v.set(p.px, p.py, p.pz), q.setFromAxisAngle(Y, g), e.set(p.sx, p.sy, p.sz)); mesh.setMatrixAt(i, m4); mesh.setColorAt(i, c.setHex(p.cor));
  };

  // ─── prédios do OSM (galpão): contorno real levantado; parede de painel, telhado metálico ───
  const predios = [];
  for (const b of dados.predios) {
    const pts = b.contorno.slice(0, b.contorno.length > 3 && b.contorno[0][0] === b.contorno.at(-1)[0] && b.contorno[0][1] === b.contorno.at(-1)[1] ? -1 : undefined).map(([X, Z]) => deDados(X, Z));
    if (evitar && pts.some(([x, z]) => evitar(x, z, 2))) continue; // área reservada (dentro do autódromo de Interlagos, por exemplo)
    const y0 = Math.min(...pts.map(([x, z]) => mundo.altura(x, z))) - 0.4, y1 = y0 + 0.4 + b.altura;
    let a2 = 0; for (let i = 0; i < pts.length; i++) { const [x0, z0] = pts[i], [x1, z1] = pts[(i + 1) % pts.length]; a2 += x0 * z1 - x1 * z0; }
    const pos = [], uv = []; let u = 0;
    for (let i = 0; i < pts.length; i++) {
      let [ax, az] = pts[i], [bx, bz] = pts[(i + 1) % pts.length]; if (a2 < 0) [ax, az, bx, bz] = [bx, bz, ax, az];
      const len = Math.hypot(bx - ax, bz - az), u0 = u / 3, u1 = (u + len) / 3; u += len;
      const Q = [[ax, y0, az, u0, 0], [bx, y0, bz, u1, 0], [bx, y1, bz, u1, 1], [ax, y1, az, u0, 1]];
      for (const k of [0, 2, 1, 0, 3, 2]) { pos.push(Q[k][0], Q[k][1], Q[k][2]); uv.push(Q[k][3], Q[k][4]); }
    }
    const geoP = new THREE.BufferGeometry(); geoP.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geoP.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); geoP.computeVertexNormals();
    const faces = THREE.ShapeUtils.triangulateShape(pts.map(([x, z]) => new THREE.Vector2(x, z)), []), rp = [], ru = [];
    for (const f of faces) for (const i of [f[0], f[2], f[1]]) { rp.push(pts[i][0], y1, pts[i][1]); ru.push(pts[i][0] / 2, pts[i][1] / 2); }
    const geoT = new THREE.BufferGeometry(); geoT.setAttribute('position', new THREE.Float32BufferAttribute(rp, 3)); geoT.setAttribute('uv', new THREE.Float32BufferAttribute(ru, 2)); geoT.computeVertexNormals();
    const paredes = new THREE.Mesh(geoP, matGalpao), teto = new THREE.Mesh(geoT, matMetal);
    for (const m of [paredes, teto]) { m.castShadow = true; m.receiveShadow = true; grupo.add(m); }
    descartaveis.push(geoP, geoT);
    predios.push({ pts });
  }

  const tempos = { rede: tGrafo, chao: tempoRede - tGrafo, casas: Math.round(performance.now() - t0) - tempoRede }; let tm = performance.now();
  // ─── ruas do bairro (OSM): leito de asfalto e calçada de 2,5 m dos dois lados, seguindo o chão ───
  // A rua chega até a beira da calçada da prova (a rua da prova continua sendo a do jogo); o trecho que corre junto da
  // prova (a própria rua do percurso no mapa) fica de fora. A altura segue o chão desenhado (ver aDy abaixo: longe, a
  // malha grossa cortava a rua no morro), e a calçada tem uma saia de 1,5 m para baixo, para não aparecer vão.
  // (em pedaços de 250 m, cada um com o seu par de malhas: o pedaço longe do corredor some)
  const PED = 250, pedacos = new Map();
  const alt = mundo.altura;
  // perto do corredor o chão é a malha fina (igual a mundo.altura); longe, a grade grossa, que corta as lombadas.
  // Cada vértice guarda quanto subir lá longe (aDy = alturaVista − altura) e o shader sobe aos poucos com a distância
  // do corredor, na mesma faixa em que os pedaços do chão trocam de grade (Q.perto em mundoReal.js)
  const PERTO = [140, 110, 90], uSobe = { uCentro: { value: new THREE.Vector2(1e9, 1e9) }, uFaixa: { value: new THREE.Vector2() } };
  const faixaDe = (n) => { const q = PERTO[Math.max(0, Math.min(2, n))]; uSobe.uFaixa.value.set(q - 35, q - 12); };
  faixaDe(nivel);
  // asfalto do cruzamento: sem pintura, textura presa ao chão (x, z) e repetindo nos dois sentidos
  const tCruz = TX.asfalto(nivel >= 2 ? 256 : 512, false, true);
  const matCruz = new THREE.MeshStandardMaterial({ map: tCruz.cor, normalMap: tCruz.normal, normalScale: new THREE.Vector2(0.6, 0.6), roughness: 0.95, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -5 });
  matCruz.name = 'urbano-cruzamento';
  descartaveis.push(matCruz, tCruz.cor, tCruz.normal);
  // grama do canteiro e da beira da estrada; tinta branca e amarela da pintura (faixas feitas de malha, não de textura)
  const tG = TX.gramado(256); for (const t of [tG.cor, tG.normal]) { t.wrapS = t.wrapT = THREE.RepeatWrapping; }
  const matGrama = new THREE.MeshStandardMaterial({ map: tG.cor, normalMap: tG.normal, roughness: 1, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 });
  // autódromo: nas ruas internas (boxes, kartódromo) não há calçada de concreto; a beira é grama rente ao asfalto
  const matBeiraAut = autodromo ? new THREE.MeshStandardMaterial({ map: tG.cor, color: 0x9bb585, roughness: 1, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 }) : null;
  if (matBeiraAut) matBeiraAut.name = 'urbano-calcada'; // o inspetor identifica as superfícies pelo nome
  const tinta = (cor) => new THREE.MeshStandardMaterial({ color: cor, roughness: 0.75, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -8 });
  const matTintaB = tinta(0xdedbd2), matTintaA = tinta(0xd9a21e);
  matGrama.name = 'urbano-grama'; matTintaB.name = matTintaA.name = 'urbano-tinta';
  descartaveis.push(matGrama, matTintaB, matTintaA, tG.cor, tG.normal);
  for (const m of [matAsfalto, matPasseio, matCruz, matGrama, matTintaB, matTintaA, matBeiraAut].filter(Boolean)) m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, uSobe);
    sh.vertexShader = 'attribute float aDy; uniform vec2 uCentro, uFaixa;\n' + sh.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\n transformed.y += aDy * smoothstep(uFaixa.x, uFaixa.y, length(transformed.xz - uCentro));');
    // beira das ruas do autódromo: o lado de trás da parede não inverte a luz (virava uma tira preta cortando a colina)
    // beiraClara (Run for Girls): o mesmo na grama da beira das estradas, que aparecia como uma borda preta grossa em volta do asfalto. Só na parede
    // em pé; o chão deitado continua com o relevo da textura
    if (m === matGrama && beiraClara) sh.fragmentShader = sh.fragmentShader.replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
      { vec3 plano = normalize(cross(dFdx(vViewPosition), dFdy(vViewPosition))), cima = normalize(vNormal); if (abs(dot(plano, cima)) < 0.7) normal = cima; }`);
    if (m === matBeiraAut) sh.fragmentShader = sh.fragmentShader.replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\n normal = normalize(vNormal); nonPerturbedNormal = normal;');
  };
  if (chaoFoto) { for (const m of [matAsfalto, matCruz]) chaoFoto.vestirAsfalto(m, 'nenhuma', nivel >= 2); matPasseio.normalScale.set(0.9, 0.9); } // o asfalto das ruas em volta é o mesmo da prova
  if (beiraClara) matGrama.customProgramCacheKey = () => 'urbano-grama-beira-clara'; // senão o three usa o programa do asfalto (mesma função acima, mesmo texto)
  const pedaco = (x, z) => {
    const i = Math.floor(x / PED), j = Math.floor(z / PED), k = chave(i, j);
    if (!pedacos.has(k)) pedacos.set(k, { k, cx: (i + 0.5) * PED, cz: (j + 0.5) * PED, rua: [[], [], []], pas: [[], [], []], cruz: [[], [], []], grama: [[], [], []], tinta: [[[], [], []], [[], [], []]], agua: [], campo: [[], [], []], ruas: new Set(), nos: new Set(), malhas: null });
    return pedacos.get(k);
  };
  const chaveDe = (x, z) => chave(Math.floor(x / PED), Math.floor(z / PED));
  // D (opcional) = [lista de aDy, dy de a0, b0, a1, b1]: quanto o vértice sobe longe do corredor (ver uSobe)
  const quad = (pos, uv, a0, b0, a1, b1, ya0, yb0, ya1, yb1, u0, u1, v0, v1, D) => {
    const q = [[a0, ya0, u0, v0, D?.[1]], [b0, yb0, u1, v0, D?.[2]], [b1, yb1, u1, v1, D?.[4]], [a1, ya1, u0, v1, D?.[3]]];
    for (const k of [0, 2, 1, 0, 3, 2]) { pos.push(q[k][0][0], q[k][1], q[k][0][1]); uv.push(q[k][2], q[k][3]); if (D) D[0].push(q[k][4]); }
  };
  ruas.forEach((rua, r) => { for (const [x, z] of rua.amostras) pedaco(x, z).ruas.add(r); });
  rede.nos.forEach((n, i) => { if (n.ruas.length >= 2 && !n.pulado) pedaco(n.x, n.z).nos.add(i); });
  // malha unificada: os pedaços que ela ocupa (os triângulos só são escritos quando o pedaço é montado)
  if (mu) for (const k of mu.pedacos()) { const i = Math.round(k / 100003), j = k - i * 100003; pedaco((i + 0.5) * PED, (j + 0.5) * PED); }
  // bocas das ruas na prova: o leito que entra na faixa da calçada da prova (a calçada da prova abre ali, ver main.js)
  const bocaDe = (rua) => {
    const { ds, foraAsf } = cortes(rua), { w, amostras } = rua, h = w / 2, b = [];
    for (let i = 0; i < amostras.length; i++) {
      if (foraAsf[i] || ds[i] > BEIRA + 2.5) continue;
      const [x, z] = amostras[i], [xa, za] = amostras[Math.max(0, i - 1)], [xb, zb] = amostras[Math.min(amostras.length - 1, i + 1)];
      let tx = xb - xa, tz = zb - za; const l = Math.hypot(tx, tz) || 1; tx /= l; tz /= l;
      b.push([x - tz * h, z + tx * h], [x + tz * h, z - tx * h]);
    }
    return b;
  };
  // trechos da rua (o que sobra fora da prova), com as beiradas, alturas e aDy de cada amostra; feito uma vez por rua
  const prepara = (rua) => {
    if (rua.trechos) return rua.trechos;
    const { w, amostras } = rua, { ds, lim, foraAsf, foraPas } = cortes(rua), pf = perfil(rua);
    // quanto subir lá longe (malha grossa do chão): o maior valor em ~±10 m, alisado, igual na largura toda (antes
    // cada ponto e cada beirada subia diferente e a rua virava escada)
    const bruto = amostras.map(([x, z], i) => dyDe(x, z, pf[i])), sobe = bruto.map((_, i) => Math.max(...bruto.slice(Math.max(0, i - 3), i + 4)));
    for (let k = 0; k < 2; k++) { const o = sobe.slice(); for (let i = 0; i < o.length; i++) { const f = o.slice(Math.max(0, i - 2), i + 3); sobe[i] = f.reduce((t, v) => t + v, 0) / f.length; } }
    rua.trechos = [];
    let trecho = [], idx = [];
    const fecha = () => {
      if (trecho.length < 2) { trecho = []; idx = []; return; }
      const L = [], R = [], Lp = [], Rp = [], yL = [], yR = [], dM = [], vs = [], ks = [], pas = [], aS = [], mL = [], mR = [], ru = [], dT = []; let acc = 0;
      const rr = rural(rua), cc = canteiro(rua);
      for (let i = 0; i < trecho.length; i++) {
        pas.push(!foraPas[idx[i]]); mL.push(cc.L[idx[i]]); mR.push(cc.R[idx[i]]); ru.push(rr[idx[i]]); dT.push(ds[idx[i]]);
        const [x, z] = trecho[i], [xa, za] = trecho[Math.max(0, i - 1)], [xb, zb] = trecho[Math.min(trecho.length - 1, i + 1)];
        let tx = xb - xa, tz = zb - za; const l = Math.hypot(tx, tz) || 1; tx /= l; tz /= l;
        const nx = -tz, nz = tx, h = w / 2;
        if (i) acc += Math.hypot(x - trecho[i - 1][0], z - trecho[i - 1][1]);
        L.push([x + nx * h, z + nz * h]); R.push([x - nx * h, z - nz * h]);
        Lp.push([x + nx * (h + 2.5), z + nz * (h + 2.5)]); Rp.push([x - nx * (h + 2.5), z - nz * (h + 2.5)]);
        // reta de um lado ao outro na altura do perfil; na boca (a até ~4 m da calçada da prova) cada beirada fica no
        // nível da prova, que é plana de lado mas desce ao longo
        const boca = ds[idx[i]] < BEIRA + 4;
        // na boca o leito encosta no asfalto da prova (2 cm acima); vale também quando só uma beirada chega perto (rua torta)
        aS.push(ds[idx[i]] < BEIRA + 1 || (boca && Math.min(mundo.perto(...L[i]).d, mundo.perto(...R[i]).d) < BEIRA + 1.5) ? 0.02 : A);
        yL.push(boca ? altB(...L[i]) : pf[idx[i]]); yR.push(boca ? altB(...R[i]) : pf[idx[i]]); vs.push(acc); ks.push(chaveDe(x, z)); dM.push(sobe[idx[i]]);
      }
      // canteiro: não chega na calçada da prova (a avenida da prova é uma das pistas duplas)
      for (const [M, E, O] of [[mL, L, R], [mR, R, L]]) for (let i = 0; i < M.length; i++) {
        while (M[i] > 0 && mundo.perto(E[i][0] + (E[i][0] - O[i][0]) / w * M[i], E[i][1] + (E[i][1] - O[i][1]) / w * M[i]).d < BEIRA + 0.5) M[i] = M[i] > 1.5 ? M[i] - 1 : 0;
      }
      // calçada de cada lado: além do meio da rua, o canto de fora também tem que ficar fora da calçada da prova (rua em
      // curva ou chegando torta: o canto entrava nela)
      const longe = (q) => mundo.perto(q[0], q[1]).d >= BEIRA;
      const pasL = pas.map((v, i) => v && (ds[idx[i]] > 24 || (longe(Lp[i]) && longe(L[i]))));
      const pasR = pas.map((v, i) => v && (ds[idx[i]] > 24 || (longe(Rp[i]) && longe(R[i]))));
      // a ponta que é fim de rua no mapa (sem saída) leva saia atravessada; a que chega na prova ou num cruzamento, não
      rua.trechos.push({ n: trecho.length, w, L, R, Lp, Rp, yL, yR, dM, vs, ks, pasL, pasR, aS, mL, mR, ru, dT, pontas: [idx[0] === 0 && rua.fim[0], idx.at(-1) === amostras.length - 1 && rua.fim[1]] });
      trecho = []; idx = [];
    };
    // a ponta que chega na prova vai até o limite exato (entre a última amostra dentro e a primeira fora), senão sobrava
    // até 3 m de grama entre a rua e a prova
    const corte = (dentro, fora) => {
      const f = Math.max(0, Math.min(1, (ds[dentro] - lim[dentro]) / ((ds[dentro] - ds[fora]) || 1)));
      const [ax, az] = amostras[dentro], [bx, bz] = amostras[fora];
      return f > 0.05 ? [ax + (bx - ax) * f, az + (bz - az) * f] : null;
    };
    for (let i = 0; i < amostras.length; i++) {
      if (foraAsf[i]) { if (trecho.length) { const c = corte(i - 1, i); if (c) { trecho.push(c); idx.push(i - 1); } } fecha(); continue; }
      if (!trecho.length && i > 0) { const c = corte(i, i - 1); if (c) { trecho.push(c); idx.push(i); } }
      trecho.push(amostras[i]); idx.push(i);
    }
    fecha();
    return rua.trechos;
  };
  // triângulo virado para cima (o asfalto do cruzamento é um leque a partir do meio)
  const triCima = (pos, uv, dys, a, b, c, y, dy) => {
    const cr = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
    for (const q of cr < 0 ? [a, b, c] : [a, c, b]) { pos.push(q[0], y, q[1]); uv.push(q[0] / 8, q[1] / 8); dys.push(dy); }
  };
  // faixa pintada entre as amostras i e j do trecho t: a o metros do meio (+ para o lado L), largura lw; tr = [m pintados,
  // m vazios] ou null (contínua). Um pouco acima do asfalto, e o polygonOffset da tinta segura o resto
  const pinta = (alvo, t, i, j, o, lw, tr) => {
    const va = t.vs[i], vb = t.vs[j], dv = vb - va || 1, partes = [];
    if (!tr) partes.push([0, 1]); else { const T = tr[0] + tr[1]; for (let k = Math.floor(va / T); k * T < vb; k++) { const a = Math.max(va, k * T), b = Math.min(vb, k * T + tr[0]); if (b > a) partes.push([(a - va) / dv, (b - va) / dv]); } }
    const em = (k, d) => { const s = 0.5 + d / t.w, Lk = t.L[k], Rk = t.R[k]; return [Rk[0] + (Lk[0] - Rk[0]) * s, Rk[1] + (Lk[1] - Rk[1]) * s, t.yR[k] + (t.yL[k] - t.yR[k]) * s + t.aS[k] + 0.015]; };
    const a0 = em(i, o + lw / 2), b0 = em(i, o - lw / 2), a1 = em(j, o + lw / 2), b1 = em(j, o - lw / 2);
    const P = (A0, A1, f) => [A0[0] + (A1[0] - A0[0]) * f, A0[1] + (A1[1] - A0[1]) * f, A0[2] + (A1[2] - A0[2]) * f];
    for (const [f0, f1] of partes) {
      const p0 = P(a0, a1, f0), q0 = P(b0, b1, f0), p1 = P(a0, a1, f1), q1 = P(b0, b1, f1);
      quad(alvo[0], alvo[1], p0, q0, p1, q1, p0[2], q0[2], p1[2], q1[2], 0, 1, 0, 1, [alvo[2], t.dM[i], t.dM[i], t.dM[j], t.dM[j]]);
    }
  };
  // escreve no pedaço p só os pedaços de rua que começam nele (a rua que atravessa vários pedaços sai em partes) e os
  // cruzamentos que ficam nele
  const ruasNoPedaco = (p) => {
    const [ruaPos, ruaUv, ruaDy] = p.rua, [pasPos, pasUv, pasDy] = p.pas, [cPos, cUv, cDy] = p.cruz;
    for (const r of p.ruas) for (const t of prepara(ruas[r])) {
      const rua = ruas[r], w = rua.w, { L, R, Lp, Rp, yL, yR, dM, vs, ks, pasL, pasR, aS } = t;
      for (let i = 0; i < t.n - 1; i++) {
        if (ks[i] !== p.k) continue;
        const j = i + 1, va = vs[i] / 8, vb = vs[j] / 8, ua = vs[i] / 2.25, ub = vs[j] / 2.25, D = [dM[i], dM[i], dM[j], dM[j]];
        const novo = rua.naMalha; // coberta pela malha unificada: só a pintura
        if (!novo) quad(ruaPos, ruaUv, L[i], R[i], L[j], R[j], yL[i] + aS[i], yR[i] + aS[i], yL[j] + aS[j], yR[j] + aS[j], 0, w / 8, va, vb, [ruaDy, ...D]);
        // cada lado: calçada (na altura da rua: o chão é que acompanha) com guia e saia; na estrada, acostamento de
        // asfalto e a beira de grama; do lado da outra pista (pista dupla), guia e canteiro gramado até o meio do vão
        for (const lado of [0, 1]) {
          const ok = lado ? pasR : pasL; if (novo || !(ok[i] && ok[j])) continue;
          const E = lado ? R : L, O = lado ? L : R, F = lado ? Rp : Lp, yE = lado ? yR : yL, M = lado ? t.mR : t.mL;
          const sai = (k, m) => [E[k][0] + (E[k][0] - O[k][0]) / w * m, E[k][1] + (E[k][1] - O[k][1]) / w * m];
          // (a0, b0) na ordem da rua: do lado L o de fora vem primeiro, do lado R por último
          const faixa = (alvo, f0, f1, y0, y1, uw, vv, D2) => lado ? quad(alvo[0], alvo[1], E[i], f0, E[j], f1, y0[0], y1[0], y0[1], y1[1], 0, uw, vv[0], vv[1], D2) : quad(alvo[0], alvo[1], f0, E[i], f1, E[j], y1[0], y0[0], y1[1], y0[1], 0, uw, vv[0], vv[1], D2);
          const parede = (alvo, f0, f1, yA0, yA1, yB0, yB1, D2) => quad(alvo[0], alvo[1], f0, f0, f1, f1, lado ? yB0 : yA0, lado ? yA0 : yB0, lado ? yB1 : yA1, lado ? yA1 : yB1, 0, 0.6, ua, ub, D2);
          if (M[i] > 0 && M[j] > 0) {
            const f0 = sai(i, M[i]), f1 = sai(j, M[j]), DG = [p.grama[2], ...D];
            faixa(p.grama, f0, f1, [yE[i] + C, yE[j] + C], [yE[i] + C, yE[j] + C], M[i] / 3, [vs[i] / 3, vs[j] / 3], DG);
            parede(p.pas, E[i], E[j], yE[i] + C, yE[j] + C, yE[i] + A, yE[j] + A, [pasDy, ...D]);
            parede(p.grama, f0, f1, yE[i] - S, yE[j] - S, yE[i] + C, yE[j] + C, DG);
          } else if (t.ru[i] && t.ru[j]) {
            const m = rua.arterial ? 2.5 : 1.2, f0 = sai(i, m), f1 = sai(j, m);
            faixa([ruaPos, ruaUv], f0, f1, [yE[i] + aS[i], yE[j] + aS[j]], [yE[i] + aS[i] - 0.02, yE[j] + aS[j] - 0.02], m / 8, [va, vb], [ruaDy, ...D]);
            parede(p.grama, f0, f1, yE[i] - S, yE[j] - S, yE[i] + aS[i] - 0.02, yE[j] + aS[j] - 0.02, [p.grama[2], ...D]);
          } else {
            faixa(p.pas, F[i], F[j], [yE[i] + C, yE[j] + C], [yE[i] + C, yE[j] + C], 2.5 / 2.25, [ua, ub], [pasDy, ...D]);
            parede(p.pas, E[i], E[j], yE[i] + C, yE[j] + C, yE[i] + A, yE[j] + A, [pasDy, ...D]);
            parede(p.pas, F[i], F[j], yE[i] - S, yE[j] - S, yE[i] + C, yE[j] + C, [pasDy, ...D]);
          }
        }
        // pintura, longe da boca na prova (lá quem manda é a pintura da prova)
        if (t.dT[i] > BEIRA + 3 && t.dT[j] > BEIRA + 3) {
          const tr = t.ru[i] ? [4, 8] : [2, 4];
          for (const f of pintura(rua)) pinta(p.tinta[f.cor], t, i, j, f.o, f.lw, f.tr ? tr : null);
          if (rua.borda || t.ru[i]) for (const o of [w / 2 - 0.3, -w / 2 + 0.3]) pinta(p.tinta[0], t, i, j, o, 0.15, null);
        }
      }
      // ponta do canteiro (antes do cruzamento): fecha o degrau de grama
      for (const i of [0, t.n - 1]) for (const lado of [0, 1]) {
        const M = lado ? t.mR : t.mL, ok = lado ? pasR : pasL; if (ks[i] !== p.k || !(M[i] > 0) || !ok[i] || rua.naMalha) continue;
        const E = (lado ? R : L)[i], O = (lado ? L : R)[i], f = [E[0] + (E[0] - O[0]) / w * M[i], E[1] + (E[1] - O[1]) / w * M[i]], y = (lado ? yR : yL)[i], dd = dM[i];
        quad(p.grama[0], p.grama[1], E, f, E, f, y + C, y + C, y - S, y - S, 0, M[i] / 3, 0, 0.5, [p.grama[2], dd, dd, dd, dd]);
      }
      // fim de rua: saia atravessada (não fica vão debaixo da ponta)
      for (const [i, sinal, ponta] of [[0, 1, t.pontas[0]], [t.n - 1, -1, t.pontas[1]]]) {
        if (ks[i] !== p.k || !ponta || !pasL[i] || !pasR[i] || rua.naMalha) continue;
        const y = Math.max(yL[i], yR[i]), dd = dM[i];
        quad(pasPos, pasUv, sinal > 0 ? Rp[i] : Lp[i], sinal > 0 ? Lp[i] : Rp[i], sinal > 0 ? Rp[i] : Lp[i], sinal > 0 ? Lp[i] : Rp[i], y + C, y + C, y - S, y - S, 0, (w + 5) / 2.25, 0, 0.6, [pasDy, dd, dd, dd, dd]);
      }
    }
    // cruzamentos: asfalto liso numa altura só e as esquinas (calçada contornando, com guia e saia)
    for (const i of p.nos) {
      const n = rede.nos[i], P = [n.x, n.z], y = yNo(i), cont = n.contorno;
      if (n.naMalha) continue;
      const dd = Math.max(0, ...cont.map(([x, z]) => dyDe(x, z, y)));
      for (let k = 0; k < cont.length; k++) triCima(cPos, cUv, cDy, P, cont[k], cont[(k + 1) % cont.length], y + A, dd);
      // cruzamento de estradas fora da cidade: sem calçada nas esquinas
      if (!naCidade(n.x, n.z) && n.ruas.every((r) => ESTRADA.has(ruas[r.e].base))) continue;
      for (const cv of n.esquinas) {
        // beira de fora da calçada: 2,5 m para fora do cruzamento (do meio para a guia)
        const fora = cv.map((q, j) => {
          const a = cv[Math.max(0, j - 1)], b = cv[Math.min(cv.length - 1, j + 1)]; let tx = b[0] - a[0], tz = b[1] - a[1]; const l = Math.hypot(tx, tz) || 1; tx /= l; tz /= l;
          let nx = -tz, nz = tx; if (nx * (q[0] - n.x) + nz * (q[1] - n.z) < 0) { nx = -nx; nz = -nz; }
          return [q[0] + nx * 2.5, q[1] + nz * 2.5];
        });
        let acc = 0;
        for (let j = 0; j < cv.length - 1; j++) {
          const l = Math.hypot(cv[j + 1][0] - cv[j][0], cv[j + 1][1] - cv[j][1]), ua = acc / 2.25, ub = (acc + l) / 2.25; acc += l;
          const D = [pasDy, dd, dd, dd, dd];
          // (as duas ordens de vértices: a curva vira para os dois lados conforme a esquina; a calçada é dos dois lados)
          quad(pasPos, pasUv, fora[j], cv[j], fora[j + 1], cv[j + 1], y + C, y + C, y + C, y + C, 0, 2.5 / 2.25, ua, ub, D);
          quad(pasPos, pasUv, cv[j], cv[j], cv[j + 1], cv[j + 1], y + C, y + A, y + C, y + A, 0, 0.06, ua, ub, D);
          quad(pasPos, pasUv, fora[j], fora[j], fora[j + 1], fora[j + 1], y - S, y + C, y - S, y + C, 0, 0.6, ua, ub, D);
        }
      }
    }
  };

  tempos.ruas = Math.round(performance.now() - tm); tm = performance.now();
  // ─── lagos e córregos (OSM): espelho d'água no nível das margens; campo de futebol: gramado com as linhas ───
  const tOnda = TX.agua ? TX.agua(256) : null; if (tOnda) tOnda.repeat?.set(1 / 9, 1 / 9);
  const matAguaU = new THREE.MeshStandardMaterial({ color: 0x3d5f52, roughness: 0.25, metalness: 0.1, normalMap: tOnda, normalScale: new THREE.Vector2(0.08, 0.08), side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2 });
  const matCampo = new THREE.MeshStandardMaterial({ map: texCampo(), roughness: 0.95, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 });
  matCampo.onBeforeCompile = matAsfalto.onBeforeCompile;
  matAguaU.name = 'urbano-agua';
  descartaveis.push(matAguaU, matCampo, matCampo.map); if (tOnda) descartaveis.push(tOnda);
  const poligono = (pol, y, alvo, uvDe) => {
    if (pol.length < 3) return;
    const v2 = pol.map(([x, z]) => new THREE.Vector2(x, z));
    if (THREE.ShapeUtils.isClockWise(v2)) v2.reverse();
    for (const [a, b, c] of THREE.ShapeUtils.triangulateShape(v2, [])) for (const k of [a, c, b]) { const [u, v] = uvDe(v2[k].x, v2[k].y); alvo[0].push(v2[k].x, typeof y === 'function' ? y(v2[k].x, v2[k].y) : y, v2[k].y); alvo[1].push(u, v); }
  };
  const aguaDe = (x, z) => { const p = pedaco(x, z); if (!p.aguaUv) p.aguaUv = []; return [p.agua, p.aguaUv]; };
  for (const polD of dados.aguas || []) {
    const pol = polD.map(([X, Z]) => deDados(X, Z));
    if (pol.some(([x, z]) => mundo.perto(x, z).d < BEIRA + 1)) continue; // nada por cima da rua da prova
    const cx = pol.reduce((s, p) => s + p[0], 0) / pol.length, cz = pol.reduce((s, p) => s + p[1], 0) / pol.length;
    // o chão afunda dentro do lago (mundoReal: lagos); a água acompanha o fundo, 30 cm acima, em triângulos de até 6 m
    // (o relevo do satélite é de 30 m e o lago fica em baixada inclinada: um espelho reto só cobria uma parte)
    const [P, U] = aguaDe(cx, cz);
    const v2 = pol.map(([x, z]) => new THREE.Vector2(x, z)); if (THREE.ShapeUtils.isClockWise(v2)) v2.reverse();
    const yA = nivelDoLago.has(polD) ? () => nivelDoLago.get(polD) : (x, z) => mundo.altura(x, z) + 0.3;
    const tri = (a, b, c, n = 0) => {
      const ab = Math.hypot(a[0] - b[0], a[1] - b[1]), bc = Math.hypot(b[0] - c[0], b[1] - c[1]), ca = Math.hypot(c[0] - a[0], c[1] - a[1]);
      if (Math.max(ab, bc, ca) > 6 && n < 12) {
        const m = (p, q) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
        if (ab >= bc && ab >= ca) { const d = m(a, b); tri(a, d, c, n + 1); tri(d, b, c, n + 1); }
        else if (bc >= ca) { const d = m(b, c); tri(a, b, d, n + 1); tri(a, d, c, n + 1); }
        else { const d = m(c, a); tri(a, b, d, n + 1); tri(d, b, c, n + 1); }
        return;
      }
      for (const [x, z] of [a, c, b]) { P.push(x, yA(x, z), z); U.push(x / 9, z / 9); }
    };
    for (const [a, b, c] of THREE.ShapeUtils.triangulateShape(v2, [])) tri([v2[a].x, v2[a].y], [v2[b].x, v2[b].y], [v2[c].x, v2[c].y]);
  }
  for (const [w, linha] of dados.corregos || []) {
    const pts = linha.map(([X, Z]) => deDados(X, Z));
    for (let i = 0; i < pts.length - 1; i++) {
      const [ax, az] = pts[i], [bx, bz] = pts[i + 1], len = Math.hypot(bx - ax, bz - az), n = Math.max(1, Math.ceil(len / 3));
      for (let k = 0; k < n; k++) {
        const x0 = ax + (bx - ax) * k / n, z0 = az + (bz - az) * k / n, x1 = ax + (bx - ax) * (k + 1) / n, z1 = az + (bz - az) * (k + 1) / n;
        if (mundo.perto(x0, z0).d < BEIRA + 2 || mundo.perto(x1, z1).d < BEIRA + 2) continue; // debaixo da rua da prova passa por galeria
        const nx = -(bz - az) / len * w / 2, nz = (bx - ax) / len * w / 2, [P, U] = aguaDe(x0, z0);
        const y0 = mundo.altura(x0, z0) - 0.05, y1 = mundo.altura(x1, z1) - 0.05;
        quad(P, U, [x0 + nx, z0 + nz], [x0 - nx, z0 - nz], [x1 + nx, z1 + nz], [x1 - nx, z1 - nz], y0, y0, y1, y1, x0 / 9, (x0 + 1) / 9, z0 / 9, z1 / 9);
      }
    }
  }
  for (const polD of dados.campos || []) {
    const pol = polD.map(([X, Z]) => deDados(X, Z));
    if (pol.length < 4 || pol.some(([x, z]) => mundo.perto(x, z).d < BEIRA + 1)) continue;
    // retângulo do campo: lado maior = comprimento; a textura (linhas) vai de 0 a 1 nos dois sentidos
    const [o, a, , b] = pol, ux = a[0] - o[0], uz = a[1] - o[1], vx = b[0] - o[0], vz = b[1] - o[1], lu = Math.hypot(ux, uz) || 1, lv = Math.hypot(vx, vz) || 1;
    const cx = pol.reduce((s, p) => s + p[0], 0) / pol.length, cz = pol.reduce((s, p) => s + p[1], 0) / pol.length;
    // grade de ~5 m que acompanha o chão; o lado maior do campo vai no u da textura
    const longo = lu >= lv, n = Math.max(1, Math.ceil(lu / 5)), m = Math.max(1, Math.ceil(lv / 5)), [P, U, DYS] = pedaco(cx, cz).campo;
    const pt = (i, j) => [o[0] + ux * i / n + vx * j / m, o[1] + uz * i / n + vz * j / m];
    const ys = [], dys = []; for (let i = 0; i <= n; i++) for (let j = 0; j <= m; j++) { const y = alt(...pt(i, j)); ys.push(y + 0.07); dys.push(dyDe(...pt(i, j), y)); }
    const uvq = (i, j) => (longo ? [i / n, j / m] : [j / m, i / n]);
    for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) {
      const [u0, v0] = uvq(i, j), [u1, v1] = uvq(i + 1, j + 1), Y = (a, b) => ys[a * (m + 1) + b], DY = (a, b) => dys[a * (m + 1) + b];
      if (longo) quad(P, U, pt(i, j), pt(i + 1, j), pt(i, j + 1), pt(i + 1, j + 1), Y(i, j), Y(i + 1, j), Y(i, j + 1), Y(i + 1, j + 1), u0, u1, v0, v1, [DYS, DY(i, j), DY(i + 1, j), DY(i, j + 1), DY(i + 1, j + 1)]);
      else quad(P, U, pt(i, j), pt(i, j + 1), pt(i + 1, j), pt(i + 1, j + 1), Y(i, j), Y(i, j + 1), Y(i + 1, j), Y(i + 1, j + 1), u0, u1, v0, v1, [DYS, DY(i, j), DY(i, j + 1), DY(i + 1, j), DY(i + 1, j + 1)]);
    }
  }
  tempos.agua = Math.round(performance.now() - tm); tm = performance.now();
  // monta as malhas de um pedaço (ruas + água e campo já anotados); chamado aos poucos, quando ele chega perto
  const UVM = { asfalto: 8, calcada: 2.25, grama: 3 }, alvoM = (p, cl) => (cl === 'asfalto' ? p.rua : cl === 'calcada' ? p.pas : p.grama);
  const construir = (p) => {
    ruasNoPedaco(p);
    if (mu) mu.escrever(p.k, (cl, a, b, c) => {
      const [P, U, DY] = alvoM(p, cl), k = UVM[cl];
      if ((b[0] - a[0]) * (c[2] - a[2]) - (b[2] - a[2]) * (c[0] - a[0]) > 0) [b, c] = [c, b]; // virado para cima
      for (const v of [a, b, c]) { P.push(v[0], v[1], v[2]); U.push(v[0] / k, v[2] / k); DY.push(v[3]); }
    }, (cl, a, b, ya, yb) => {
      const [P, U, DY] = alvoM(p, cl), l = Math.hypot(b[0] - a[0], b[2] - a[2]) / 2.25;
      quad(P, U, [a[0], a[2]], [b[0], b[2]], [a[0], a[2]], [b[0], b[2]], a[1], b[1], ya, yb, 0, l, 0, 0.6, [DY, a[3], b[3], a[3], b[3]]);
    });
    p.malhas = [];
    for (const [[pos, uv, dys], mat] of [[p.rua, matAsfalto], [p.cruz, matCruz], [p.pas, matBeiraAut || matPasseio], [p.grama, matGrama], [p.tinta[0], matTintaB], [p.tinta[1], matTintaA], [[p.agua, p.aguaUv || []], matAguaU], [p.campo, matCampo]]) {
      if (!pos.length) continue;
      const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); geo.computeVertexNormals();
      // grama com a malha: luz de chão plano (canteiro em barranco ficava em facetas claras e escuras, um triângulo
      // de cada tom: a malha não divide vértices entre triângulos). Sem a malha nada muda
      // (e a beira das ruas do autódromo: a parede dela em pé virava uma tira quase preta cortando as colinas)
      if (mat === matBeiraAut || (mu && mat === matGrama)) { const n = geo.attributes.normal.array; for (let i = 0; i < n.length; i += 3) { n[i] = 0; n[i + 1] = 1; n[i + 2] = 0; } }
      if (dys) geo.setAttribute('aDy', new THREE.Float32BufferAttribute(dys, 1));
      const m = new THREE.Mesh(geo, mat); m.receiveShadow = true; m.visible = false; grupo.add(m); descartaveis.push(geo); p.malhas.push(m);
    }
    p.rua = p.pas = p.cruz = p.grama = p.tinta = p.agua = p.aguaUv = p.campo = p.ruas = p.nos = null;
  };
  let tAos = 0, nAos = 0; // tempo gasto montando pedaços durante a prova (diagnóstico)
  let esperaBocas = !!mu; // (definirBocas)
  // pedaços que faltam montar perto de (px, pz): o mais perto primeiro, até gastar 'orc' ms (Infinity = todos)
  const construirPerto = (px, pz, raio, orc) => {
    const t = performance.now();
    const falta = [...pedacos.values()].filter((p) => !p.malhas && Math.hypot(p.cx - px, p.cz - pz) < raio)
      .sort((a, b) => Math.hypot(a.cx - px, a.cz - pz) - Math.hypot(b.cx - px, b.cz - pz));
    for (const p of falta) { construir(p); nAos++; if (performance.now() - t > orc) break; }
    tAos += performance.now() - t;
  };

  // área coberta (no jogo): casas, muros e prédios daqui não podem ter casinha, árvore ou prédio antigo em cima
  // (o percurso inteiro é uma lista de quadrados; o quarteirão de teste, um só)
  const areas = (dados.areas || [dados.area]).map(([ax0, az0, ax1, az1]) => {
    const pts = [[ax0, az0], [ax1, az0], [ax1, az1], [ax0, az1]].map(([X, Z]) => deDados(X, Z));
    return { pts, x0: Math.min(...pts.map((p) => p[0])), x1: Math.max(...pts.map((p) => p[0])), z0: Math.min(...pts.map((p) => p[1])), z1: Math.max(...pts.map((p) => p[1])) };
  });
  const dentroPol = (x, z, pts) => { let d = false; for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) { const [xi, zi] = pts[i], [xj, zj] = pts[j]; if ((zi > z) !== (zj > z) && x < (xj - xi) * (z - zi) / (zj - zi) + xi) d = !d; } return d; };
  const cobre = (x, z) => areas.some((a) => x >= a.x0 && x <= a.x1 && z >= a.z0 && z <= a.z1 && dentroPol(x, z, a.pts)) || predios.some((p) => dentroPol(x, z, p.pts));

  // ─── LOD pela distância do corredor (refeito a cada ~0,4 s ou 15 m) ───
  tempos.malhas = Math.round(performance.now() - tm);
  const montagem = Math.round(performance.now() - t0); // ms para montar tudo (aparece no info, para medir no celular)
  let lods = LODS[Math.max(0, Math.min(2, nivel))], ultimo = { x: 1e9, z: 1e9, t: 0 };
  const contagem = { lod0: 0, lod1: 0, lod2: 0 };
  let iniciado = false;
  function refazer(px, pz) {
    for (const m of Object.values(P)) m.count = 0;
    contagem.lod0 = contagem.lod1 = contagem.lod2 = 0;
    const R = lods[2], i0 = Math.floor((px - R) / CEL), i1 = Math.floor((px + R) / CEL), j0 = Math.floor((pz - R) / CEL), j1 = Math.floor((pz + R) / CEL);
    for (let i = i0; i <= i1; i++) for (let j = j0; j <= j1; j++) for (const p of grade.get(chave(i, j)) || []) {
      const d = Math.hypot(p.x - px, p.z - pz);
      if (p.galpao) { if (d < lods[1]) { contagem.lod1++; poe(P.galpao, p.galpao, p.g); poe(P.tetoG, p.tetoG, p.g); poe(P.piso1, p.piso, p.g); } else if (d < lods[2]) { contagem.lod2++; poe(P.longe, p.longe, p.g); } continue; }
      if (d < lods[0]) { contagem.lod0++; poe(p.loja ? P.loja0 : P.corpo0, p.corpo, p.g); poe(P.telha0, p.telha, p.g); poe(P.fibro0, p.fibro, p.g); poe(P.laje0, p.laje, p.g); poe(P.muro0, p.muro, p.g); poe(P.portao0, p.portao, p.g); poe(P.caixa0, p.caixa, p.g); poe(P.piso0, p.piso, p.g); }
      else if (d < lods[1]) { contagem.lod1++; poe(p.loja ? P.loja1 : P.corpo1, p.corpo, p.g); poe(P.telha1, p.telha, p.g); poe(P.fibro1, p.fibro, p.g); poe(P.laje1, p.laje, p.g); poe(P.piso1, p.piso, p.g); }
      else if (d < lods[2]) { contagem.lod2++; poe(P.longe, p.longe, p.g); }
    }
    for (const p of pedacos.values()) { if (!p.malhas) continue; const vis = Math.hypot(p.cx - px, p.cz - pz) < lods[1] + PED; for (const m of p.malhas) m.visible = vis; }
    for (const m of Object.values(P)) { m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; }
  }
  return {
    cobre, ocupa,
    // leito de rua da malha unificada (só com ?malha=unificada; sem ela, sempre falso)
    noLeitoDaMalha: (x, z) => !!mu && mu.noAsfalto(x, z),
    // altura do piso da malha unificada em (x, z) (null fora dela ou sem a malha)
    alturaPisoMalha: (x, z) => (mu ? mu.alturaPiso(x, z) : null),
    pontesDaMalha: () => mu?.pontes || [], nosDaMalha: () => mu?.nos || [], malhaTorta: (lim, area) => mu?.tortas(lim, area) || [],
    // malha unificada ligada (a prova termina na linha final: a esquina de lá é da malha)
    comMalha: !!mu,
    // trechos abertos da calçada da prova (bocas), { 1: [[s0, s1], ...], -1: [...] } em metros da prova, lado direito e
    // esquerdo: o asfalto da malha só entra debaixo da calçada da prova ali (sem malha, nada muda)
    definirBocas(abertos) {
      if (!mu) return 0;
      esperaBocas = false; if (!abertos) return 0;
      const naPassagem = (p) => { let g = -99; for (const [a, b] of abertos[p.lat < 0 ? -1 : 1] || []) g = Math.max(g, Math.min(p.s - a, b - p.s)); return g; };
      const aberta = (x, z) => {
        const p = mundo.perto(x, z); if (p.i < 0) return -99;
        // trecho repetido (21K, segunda volta em cima da primeira): só uma das passagens desenha a calçada e a outra
        // conta como aberta inteira; vale a que desenha (a menor das duas)
        const o = mundo.outraPassagem?.(x, z);
        return o && Math.hypot(o.x - p.x, o.z - p.z) < 6 ? Math.min(naPassagem(p), naPassagem(o)) : naPassagem(p);
      };
      return mu.definirBocas(aberta);
    },
    // pontos do leito das ruas que entram na faixa da calçada da prova; perto = [[x, z], ...] do percurso (só as ruas
    // que passam a menos de ~60 m dele são examinadas)
    bocas(perto) {
      const CEL = 60, cel = new Set();
      for (const [x, z] of perto) { const i = Math.floor(x / CEL), j = Math.floor(z / CEL); for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) cel.add(chave(i + a, j + b)); }
      const lista = [];
      for (const rua of ruas) {
        if (!rua.amostras.some(([x, z]) => cel.has(chave(Math.floor(x / CEL), Math.floor(z / CEL))))) continue;
        const b = bocaDe(rua); if (b.length) lista.push(b);
      }
      return lista;
    },
    // prédio do OSM que esta camada já desenha (o percurso inteiro deixa os prédios do OSM com o sistema de sempre)
    cobrePredio: (x, z) => predios.some((p) => dentroPol(x, z, p.pts)),
    // tudo = monta já todos os pedaços em volta (inspetor, fotos e o primeiro quadro da prova)
    atualizar(px, pz, agora = performance.now(), tudo = false) {
      if (esperaBocas) return; // malha unificada: os pedaços só são montados depois que a prova diz onde a calçada dela abre
      // monta à frente: até 220 m além do que aparece, uns 6 ms por quadro (no primeiro quadro, tudo o que aparece)
      const raio = lods[1] + PED + 220;
      if (tudo || !iniciado) { construirPerto(px, pz, raio, Infinity); if (!iniciado) tempos.inicio = Math.round(tAos); iniciado = true; }
      else construirPerto(px, pz, raio, 6);
      if (!tudo && Math.hypot(px - ultimo.x, pz - ultimo.z) < 15 && agora - ultimo.t < 400) return;
      ultimo = { x: px, z: pz, t: agora }; uSobe.uCentro.value.set(px, pz); refazer(px, pz);
    },
    definirNivel(n) { lods = LODS[Math.max(0, Math.min(2, n))]; faixaDe(n); ultimo.x = 1e9; },
    info: () => ({ malha: mu?.info || null, casas: casas.length, casasAfastadas: afastadas, casasRemovidas: removidas, casasReservadas: reservadas, predios: predios.length, montagem, tempos, aosPoucos: { ms: Math.round(tAos), pedacos: nAos, de: pedacos.size }, ...contagem,
      chamadas: Object.values(P).filter((m) => m.count).length + predios.length * 2 + [...pedacos.values()].reduce((t, p) => t + (p.malhas || []).filter((m) => m.visible).length, 0),
      triangulos: Object.values(P).reduce((t, m) => t + m.count * (m.geometry.index ? m.geometry.index.count : m.geometry.attributes.position.count) / 3, 0) }),
    descartar() { scene.remove(grupo); for (const m of Object.values(P)) m.dispose(); for (const d of descartaveis) d.dispose?.(); }
  };
}
