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

const cache = new Map();
export function carregarUrbano(url) {
  if (!cache.has(url)) cache.set(url, fetch(url).then((r) => { if (!r.ok) throw new Error(`${url}: ${r.status}`); return r.json(); })
    .then((d) => { cache.get(url).pronto = d; return d; }).catch((e) => { cache.delete(url); throw e; }));
  return cache.get(url);
}
export const urbanoPronto = (url) => cache.get(url)?.pronto || null;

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

export function criarConstrucoesUrbanas({ scene, mundo, dados, nivel = 0 }) {
  const t0 = performance.now();
  const grupo = new THREE.Group(); grupo.name = 'construcoesUrbanas'; scene.add(grupo);
  const descartaveis = [];
  const deDados = (X, Z) => mundo.deDados(X, Z);
  // ─── materiais (compartilhados) ───
  const tFach = texFachada(); descartaveis.push(tFach);
  const matCorpo = new THREE.MeshStandardMaterial({ map: tFach, roughness: 0.92 });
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
  const matLonge = new THREE.MeshLambertMaterial();
  // ruas do bairro: o mesmo asfalto gasto e a calçada de placas da rua de teste (texturas feitas por código)
  const tA = TX.asfalto(nivel >= 2 ? 256 : 512, false), tC = TX.calcada(256);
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
  // monta a lista de peças de cada casa uma vez (posição no jogo, giro, escalas e cores)
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), v = new THREE.Vector3(), e = new THREE.Vector3(), Y = new THREE.Vector3(0, 1, 0), c = new THREE.Color();
  const sorte = (k, i) => { const x = Math.sin(k * 12.9898 + i * 78.233) * 43758.5453; return x - Math.floor(x); };
  const casas = dados.casas.map(([cl, X, Z, giro, larg, fundo0, andares, sem, livre]) => {
    const classe = dados.classes[cl];
    // giro dos dados → giro no jogo (a conversão dados → jogo pode girar e espelhar)
    // casa do Open Buildings (9º campo): o tamanho é o contorno real e "livre" é o espaço até a calçada;
    // o lote vai da casa até a calçada (lá fica o muro). Sem ele, o recuo da frente é estimado.
    const real = livre !== undefined, fundo = real ? fundo0 + livre : fundo0;
    const [xc, zc] = deDados(X, Z), [xf, zf] = deDados(X + Math.sin(giro), Z + Math.cos(giro));
    const fx = xf - xc, fz = zf - zc, x = xc + fx * (real ? livre / 2 : 0), z = zc + fz * (real ? livre / 2 : 0), g = Math.atan2(fx, fz), ux = Math.cos(g), uz = -Math.sin(g);
    const r = (i) => sorte(sem, i);
    // segurança: nada de casa em cima da rua da prova (o jogo desenha a rua com a largura dele, não a do OSM)
    for (const [a, b] of [[-1, 1], [1, 1], [0, 1], [0, 0]]) if (mundo.perto(x + ux * a * larg / 2 + fx * b * fundo / 2, z + uz * a * larg / 2 + fz * b * fundo / 2).d < 8) return null;
    // recuo da garagem na frente quando o lote é fundo; a casa ocupa o resto
    const recuo = real ? livre : fundo > 15 ? 3.5 + r(1) * 1.5 : 0, prof = real ? fundo0 : Math.max(5, fundo - recuo);
    const cz = (fundo / 2) - recuo - prof / 2; // centro do corpo, medido do centro do lote para a frente
    const ox = x + fx * cz, oz = z + fz * cz;
    let y = Infinity;
    for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) y = Math.min(y, mundo.altura(x + ux * a * larg / 2 + fx * b * fundo / 2, z + uz * a * larg / 2 + fz * b * fundo / 2));
    const loja = classe === 'comercio', galpao = classe === 'galpao';
    const laje = classe === 'casa_laje' || loja, fibro = classe === 'casa_simples';
    const hCorpo = galpao ? 7 + r(1) * 3 : andares * 3 + (laje ? 0.6 : 0.25) + 0.4; // + platibanda + 0,4 enterrado (terreno inclinado)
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
    pecas.corpo = { px: ox, pz: oz, py: y - 0.4, sx: larg0, sy: hCorpo, sz: prof, cor: c.setHex(PAREDES[Math.floor(r(2) * PAREDES.length)]).multiplyScalar(0.94 + r(3) * 0.08).getHex() };
    const topo = y - 0.4 + hCorpo;
    if (laje) pecas.laje = { px: ox, pz: oz, py: topo - 0.5, sx: larg0 - 0.3, sy: 0.08, sz: prof - 0.3, cor: LAJES[Math.floor(r(4) * LAJES.length)] };
    else if (fibro) pecas.fibro = { px: ox, pz: oz, py: topo, sx: larg0 + 0.3, sy: 0.7, sz: prof + 0.5, cor: FIBRO[Math.floor(r(4) * FIBRO.length)] };
    else pecas.telha = { px: ox, pz: oz, py: topo, sx: larg0 + 0.5, sy: larg * 0.17 + 0.3, sz: prof + 0.6, cor: TELHAS[Math.floor(r(4) * TELHAS.length)] };
    if (laje && r(5) < 0.8) { const fz2 = -prof / 2 + 1.2; pecas.caixa = { px: ox + fx * fz2 + ux * (r(6) - 0.5) * (larg - 2), pz: oz + fz * fz2 + uz * (r(6) - 0.5) * (larg - 2), py: topo - 0.5, sx: 1.4, sy: 1.1, sz: 1.4, cor: r(7) < 0.5 ? 0x4c7fb3 : 0xe8e8e8 }; }
    if (classe !== 'comercio' && classe !== 'galpao' && (!real || livre > 1.5)) {
      // muro na frente do lote (1,8 m) e portão de garagem num dos lados
      const fr = fundo / 2 - 0.1, mx = x + fx * fr, mz = z + fz * fr;
      pecas.muro = { px: mx, pz: mz, py: y - 0.4, sx: larg0, sy: 2.2, sz: 0.16, cor: c.setHex(PAREDES[Math.floor(r(8) * PAREDES.length)]).multiplyScalar(0.9).getHex() };
      const lado = r(9) < 0.5 ? -1 : 1, wp = Math.min(3, larg * 0.45), off = lado * (larg0 / 2 - wp / 2 - 0.3);
      pecas.portao = { px: mx + ux * off + fx * 0.06, pz: mz + uz * off + fz * 0.06, py: y - 0.3, sx: wp, sy: 2.25, sz: 0.1, cor: PORTOES[Math.floor(r(10) * PORTOES.length)] };
    }
    // piso do lote (garagem, quintal cimentado): tira o gramado de dentro do lote
    pecas.piso = { px: x, pz: z, py: y - 0.3, sx: larg0 + 0.1, sy: 0.38, sz: fundo, cor: c.setHex(0xb3aea4).multiplyScalar(0.9 + r(11) * 0.12).getHex() };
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

  const tempos = { casas: Math.round(performance.now() - t0) }; let tm = performance.now();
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
  for (const m of [matAsfalto, matPasseio]) m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, uSobe);
    sh.vertexShader = 'attribute float aDy; uniform vec2 uCentro, uFaixa;\n' + sh.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\n transformed.y += aDy * smoothstep(uFaixa.x, uFaixa.y, length(transformed.xz - uCentro));');
  };
  const grossa = mundo.alturaVista?.grossa;
  const dyDe = (x, z, yFino) => (grossa ? Math.max(0, grossa(x, z) - yFino) : 0);
  const pedaco = (x, z) => {
    const i = Math.floor(x / PED), j = Math.floor(z / PED), k = chave(i, j);
    if (!pedacos.has(k)) pedacos.set(k, { k, cx: (i + 0.5) * PED, cz: (j + 0.5) * PED, rua: [[], [], []], pas: [[], [], []], agua: [], campo: [[], [], []], ruas: new Set(), malhas: null });
    return pedacos.get(k);
  };
  const chaveDe = (x, z) => chave(Math.floor(x / PED), Math.floor(z / PED));
  // D (opcional) = [lista de aDy, dy de a0, b0, a1, b1]: quanto o vértice sobe longe do corredor (ver uSobe)
  const quad = (pos, uv, a0, b0, a1, b1, ya0, yb0, ya1, yb1, u0, u1, v0, v1, D) => {
    const q = [[a0, ya0, u0, v0, D?.[1]], [b0, yb0, u1, v0, D?.[2]], [b1, yb1, u1, v1, D?.[4]], [a1, ya1, u0, v1, D?.[3]]];
    for (const k of [0, 2, 1, 0, 3, 2]) { pos.push(q[k][0][0], q[k][1], q[k][0][1]); uv.push(q[k][2], q[k][3]); if (D) D[0].push(q[k][4]); }
  };
  const BEIRA = 7.4; // beira da calçada da prova (LIMITE_CALCADA = 7,6)
  const A = 0.08, C = 0.2, S = 1.5; // asfalto e calçada acima do chão; saia para baixo
  // Na carga só se amostra cada rua (a cada 3 m) e se anota em que pedaços de 250 m ela passa. A malha (alturas, corte
  // junto da prova, calçada) é feita quando o pedaço chega perto do corredor, aos poucos (ver construir): montar as 2.256
  // ruas da área toda de uma vez levava 7 s no celular.
  const ruas = (dados.ruas || []).map(([w, linha], r) => {
    const pts = linha.map(([X, Z]) => deDados(X, Z)), amostras = [];
    for (let i = 0; i < pts.length - 1; i++) {
      const [ax, az] = pts[i], [bx, bz] = pts[i + 1], len = Math.hypot(bx - ax, bz - az), n = Math.max(1, Math.ceil(len / 3));
      for (let k = 0; k < n; k++) amostras.push([ax + (bx - ax) * k / n, az + (bz - az) * k / n]);
    }
    amostras.push(pts.at(-1));
    for (const [x, z] of amostras) pedaco(x, z).ruas.add(r);
    return { w, amostras, trechos: null };
  });
  // corte da rua junto da prova (uma vez por rua): d = distância ao eixo de cada amostra; o asfalto vai até a beira do
  // asfalto da prova (a boca da rua fica aberta, como na rua de verdade); a calçada da rua para na calçada da prova
  const MEIA = 4.3; // por baixo da beira do asfalto da prova (MEIA_RUA = 5,4; a linha azul vai até 3,72): no retorno em V a
  // beira de fora do asfalto da prova recua e a rua parava antes dela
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
    // que continua reto onde a prova vira) só aparece onde a beira dela passa da calçada da prova; antes ela era
    // cortada até 24 m do eixo e a continuação da rua na curva da prova virava grama
    const lim = ds.map((d, i) => (gs[i] < 0.45 ? BEIRA : MEIA) + (w / 2) * co(i));
    const foraAsf = ds.map((d, i) => d < lim[i]);
    // calçada da rua: para antes da calçada da prova (rua torta: o canto da calçada também)
    const foraPas = ds.map((d, i) => d < BEIRA + (w / 2 + 2.5) * co(i));
    return (rua.cortes = { ds, lim, foraAsf, foraPas });
  };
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
    const { w, amostras } = rua, { ds, lim, foraAsf, foraPas } = cortes(rua);
    rua.trechos = [];
    let trecho = [], idx = [];
    const fecha = () => {
      if (trecho.length < 2) { trecho = []; idx = []; return; }
      const L = [], R = [], Lp = [], Rp = [], yL = [], yR = [], yLp = [], yRp = [], dM = [], dLp = [], dRp = [], vs = [], ks = [], pas = [], aS = []; let acc = 0;
      for (let i = 0; i < trecho.length; i++) {
        pas.push(!foraPas[idx[i]]); aS.push(ds[idx[i]] < BEIRA + 1 ? 0.02 : A); // na boca, o leito encosta no asfalto da prova
        const [x, z] = trecho[i], [xa, za] = trecho[Math.max(0, i - 1)], [xb, zb] = trecho[Math.min(trecho.length - 1, i + 1)];
        let tx = xb - xa, tz = zb - za; const l = Math.hypot(tx, tz) || 1; tx /= l; tz /= l;
        const nx = -tz, nz = tx, h = w / 2;
        if (i) acc += Math.hypot(x - trecho[i - 1][0], z - trecho[i - 1][1]);
        L.push([x + nx * h, z + nz * h]); R.push([x - nx * h, z - nz * h]);
        Lp.push([x + nx * (h + 2.5), z + nz * (h + 2.5)]); Rp.push([x - nx * (h + 2.5), z - nz * (h + 2.5)]);
        // o leito fica reto de um lado ao outro (altura do meio e das beiradas, a maior); a calçada acompanha o chão
        // (na boca, a até ~4 m da calçada da prova, cada beirada fica na altura do chão dela: a prova é plana de lado
        // mas desce ao longo, e a rua reta pela beirada mais alta ficava até 30 cm acima da calçada da prova)
        const boca = ds[idx[i]] < BEIRA + 4, a = alt(x, z), aL = alt(...L[i]), aR = alt(...R[i]), ym = Math.max(a, aL, aR);
        const yl = boca ? aL : ym, yr = boca ? aR : ym;
        yL.push(yl); yR.push(yr); yLp.push(Math.max(yl, alt(...Lp[i]))); yRp.push(Math.max(yr, alt(...Rp[i]))); vs.push(acc); ks.push(chaveDe(x, z));
        dM.push(dyDe(x, z, Math.max(yl, yr))); dLp.push(Math.max(dM[i], dyDe(...Lp[i], yLp[i]))); dRp.push(Math.max(dM[i], dyDe(...Rp[i], yRp[i])));
      }
      // ponta de verdade (fim da rua no mapa) leva saia atravessada; a ponta que chega na prova fica aberta
      // calçada de cada lado: além do meio da rua, o canto de fora também tem que ficar fora da calçada da prova (rua em
      // curva ou chegando torta: o canto entrava nela)
      const longe = (q) => mundo.perto(q[0], q[1]).d >= BEIRA;
      const pasL = pas.map((v, i) => v && (ds[idx[i]] > 24 || (longe(Lp[i]) && longe(L[i]))));
      const pasR = pas.map((v, i) => v && (ds[idx[i]] > 24 || (longe(Rp[i]) && longe(R[i]))));
      rua.trechos.push({ n: trecho.length, L, R, Lp, Rp, yL, yR, yLp, yRp, dM, dLp, dRp, vs, ks, pas, pasL, pasR, aS, pontas: [idx[0] === 0, idx.at(-1) === amostras.length - 1] });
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
  // escreve no pedaço p só os pedaços de rua que começam nele (a rua que atravessa vários pedaços sai em partes)
  const ruasNoPedaco = (p) => {
    const [ruaPos, ruaUv, ruaDy] = p.rua, [pasPos, pasUv, pasDy] = p.pas, w0 = (r) => ruas[r].w;
    for (const r of p.ruas) for (const t of prepara(ruas[r])) {
      const w = w0(r), { L, R, Lp, Rp, yL, yR, yLp, yRp, dM, dLp, dRp, vs, ks, pas, pasL, pasR, aS } = t;
      for (let i = 0; i < t.n - 1; i++) {
        if (ks[i] !== p.k) continue;
        const j = i + 1, va = vs[i] / 8, vb = vs[j] / 8, ua = vs[i] / 2.25, ub = vs[j] / 2.25;
        const DM = [dM[i], dM[i], dM[j], dM[j]], DL = [dLp[i], dM[i], dLp[j], dM[j]], DR = [dM[i], dRp[i], dM[j], dRp[j]];
        quad(ruaPos, ruaUv, L[i], R[i], L[j], R[j], yL[i] + aS[i], yR[i] + aS[i], yL[j] + aS[j], yR[j] + aS[j], 0, w / 8, va, vb, [ruaDy, ...DM]);
        // calçada, guia (do asfalto até a calçada) e saia (da beira da calçada para baixo), de cada lado
        if (pasL[i] && pasL[j]) {
          quad(pasPos, pasUv, Lp[i], L[i], Lp[j], L[j], yLp[i] + C, yL[i] + C, yLp[j] + C, yL[j] + C, 0, 2.5 / 2.25, ua, ub, [pasDy, ...DL]);
          quad(pasPos, pasUv, L[i], L[i], L[j], L[j], yL[i] + C, yL[i] + A, yL[j] + C, yL[j] + A, 0, 0.06, ua, ub, [pasDy, ...DM]);
          quad(pasPos, pasUv, Lp[i], Lp[i], Lp[j], Lp[j], yLp[i] - S, yLp[i] + C, yLp[j] - S, yLp[j] + C, 0, 0.6, ua, ub, [pasDy, dLp[i], dLp[i], dLp[j], dLp[j]]);
        }
        if (pasR[i] && pasR[j]) {
          quad(pasPos, pasUv, R[i], Rp[i], R[j], Rp[j], yR[i] + C, yRp[i] + C, yR[j] + C, yRp[j] + C, 0, 2.5 / 2.25, ua, ub, [pasDy, ...DR]);
          quad(pasPos, pasUv, R[i], R[i], R[j], R[j], yR[i] + A, yR[i] + C, yR[j] + A, yR[j] + C, 0, 0.06, ua, ub, [pasDy, ...DM]);
          quad(pasPos, pasUv, Rp[i], Rp[i], Rp[j], Rp[j], yRp[i] + C, yRp[i] - S, yRp[j] + C, yRp[j] - S, 0, 0.6, ua, ub, [pasDy, dRp[i], dRp[i], dRp[j], dRp[j]]);
        }
      }
      // ponta da rua: saia atravessada (não fica vão debaixo do fim da rua)
      for (const [i, sinal, ponta] of [[0, 1, t.pontas[0]], [t.n - 1, -1, t.pontas[1]]]) {
        if (ks[i] !== p.k || !ponta || !pasL[i] || !pasR[i]) continue;
        const y = Math.max(yLp[i], yRp[i]);
        const dd = Math.max(dLp[i], dRp[i]);
        quad(pasPos, pasUv, sinal > 0 ? Rp[i] : Lp[i], sinal > 0 ? Lp[i] : Rp[i], sinal > 0 ? Rp[i] : Lp[i], sinal > 0 ? Lp[i] : Rp[i], y + C, y + C, y - S, y - S, 0, (w + 5) / 2.25, 0, 0.6, [pasDy, dd, dd, dd, dd]);
      }
    }
  };

  tempos.ruas = Math.round(performance.now() - tm); tm = performance.now();
  // ─── lagos e córregos (OSM): espelho d'água no nível das margens; campo de futebol: gramado com as linhas ───
  const tOnda = TX.agua ? TX.agua(256) : null; if (tOnda) tOnda.repeat?.set(1 / 9, 1 / 9);
  const matAguaU = new THREE.MeshStandardMaterial({ color: 0x3d5f52, roughness: 0.25, metalness: 0.1, normalMap: tOnda, normalScale: new THREE.Vector2(0.08, 0.08), side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2 });
  const matCampo = new THREE.MeshStandardMaterial({ map: texCampo(), roughness: 0.95, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 });
  matCampo.onBeforeCompile = matAsfalto.onBeforeCompile;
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
    const yA = (x, z) => mundo.altura(x, z) + 0.3;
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
  const construir = (p) => {
    ruasNoPedaco(p);
    p.malhas = [];
    for (const [[pos, uv, dys], mat] of [[p.rua, matAsfalto], [p.pas, matPasseio], [[p.agua, p.aguaUv || []], matAguaU], [p.campo, matCampo]]) {
      if (!pos.length) continue;
      const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); geo.computeVertexNormals();
      if (dys) geo.setAttribute('aDy', new THREE.Float32BufferAttribute(dys, 1));
      const m = new THREE.Mesh(geo, mat); m.receiveShadow = true; m.visible = false; grupo.add(m); descartaveis.push(geo); p.malhas.push(m);
    }
    p.rua = p.pas = p.agua = p.aguaUv = p.campo = p.ruas = null;
  };
  let tAos = 0, nAos = 0; // tempo gasto montando pedaços durante a prova (diagnóstico)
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
      // monta à frente: até 220 m além do que aparece, uns 6 ms por quadro (no primeiro quadro, tudo o que aparece)
      const raio = lods[1] + PED + 220;
      if (tudo || !iniciado) { construirPerto(px, pz, raio, Infinity); if (!iniciado) tempos.inicio = Math.round(tAos); iniciado = true; }
      else construirPerto(px, pz, raio, 6);
      if (!tudo && Math.hypot(px - ultimo.x, pz - ultimo.z) < 15 && agora - ultimo.t < 400) return;
      ultimo = { x: px, z: pz, t: agora }; uSobe.uCentro.value.set(px, pz); refazer(px, pz);
    },
    definirNivel(n) { lods = LODS[Math.max(0, Math.min(2, n))]; faixaDe(n); ultimo.x = 1e9; },
    info: () => ({ casas: casas.length, predios: predios.length, montagem, tempos, aosPoucos: { ms: Math.round(tAos), pedacos: nAos, de: pedacos.size }, ...contagem,
      chamadas: Object.values(P).filter((m) => m.count).length + predios.length * 2 + [...pedacos.values()].reduce((t, p) => t + (p.malhas || []).filter((m) => m.visible).length, 0),
      triangulos: Object.values(P).reduce((t, m) => t + m.count * (m.geometry.index ? m.geometry.index.count : m.geometry.attributes.position.count) / 3, 0) }),
    descartar() { scene.remove(grupo); for (const m of Object.values(P)) m.dispose(); for (const d of descartaveis) d.dispose?.(); }
  };
}
