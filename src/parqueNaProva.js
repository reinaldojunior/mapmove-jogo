// Parque Ecológico no fim da 21K da Meia de Indaiatuba: o mesmo parque de /ecologico/, numa versão leve, só com o que se vê da pista.
// O pacote (public/mundo/<prova>/parque/) é feito por scripts/ecologico/na-prova/. A prova não muda: percurso, distância, altura, rua, calçada, torcida e
// obstáculos são os de sempre; dentro da área do parque sai só o cenário antigo (chão, ruas do mapa, casas, árvores e lago). Se o pacote não chegar, ou se a
// pista não for a mesma em que ele foi encaixado, fica o cenário de sempre.
import * as THREE from 'three';
import { agua as texturaDaAgua } from '../teste-grafico/texturas.js';
import { CARROS_NOVOS, arquivoDoCarro, pintura } from './carrosNovos.js';

const guardado = new Map(), PERTO = [34, 24, 14];
/** baixa o pacote uma vez (até 3 tentativas por arquivo) */
export function carregarParque(pasta) {
  if (!guardado.has(pasta)) guardado.set(pasta, { pronto: null, vindo: null }); const g = guardado.get(pasta); if (g.pronto) return Promise.resolve(g.pronto);
  const pega = async (nome, como) => { for (let v = 0; ; v++) try { const r = await fetch(`/${pasta}/${nome}`); if (!r.ok) throw new Error(`${nome}: ${r.status}`); return await r[como](); } catch (e) { if (v > 1) throw e; await new Promise((f) => setTimeout(f, 600 * (v + 1))); } };
  const textura = (nome) => new Promise((f, e) => new THREE.TextureLoader().load(`/${pasta}/${nome}`, f, undefined, e)), gltf = import('three/addons/loaders/GLTFLoader.js').then((m) => new m.GLTFLoader());
  return (g.vindo ||= (async () => {
    const [ficha, bin, imagens, pisos, vegetacao, { MeshoptDecoder: MD }, l] = await Promise.all([pega('parque.json', 'json'), pega('parque.bin', 'arrayBuffer'), textura('imagens.webp'), textura('pisos.webp'), import('../ecologico/vegetacao.js'), import('three/addons/libs/meshopt_decoder.module.js'), gltf]); await MD.ready;
    const nomes = [...new Set(ficha.carros.map((c) => c[0]))], carros = new Map(await Promise.all(nomes.map(async (n) => [n, (await l.loadAsync(`/modelos/${arquivoDoCarro(n)}`).catch(() => null))?.scene])));
    const B = new Uint8Array(bin), le = ([i, n], conta, passo, modo) => { const o = new Uint8Array(conta * passo); MD.decodeGltfBuffer(o, conta, passo, B.subarray(i, i + n), modo); return o.buffer; };
    const malhas = ficha.malhas.map((m) => { const p = new Uint16Array(le(m.a, m.n, 8, 'ATTRIBUTES')), b = new Uint8Array(le(m.b, m.n, 8, 'ATTRIBUTES')), cor = new Uint8Array(m.n * 4), nor = new Int8Array(m.n * 4); for (let i = 0; i < m.n; i++) for (let k = 0; k < 4; k++) { cor[i * 4 + k] = b[i * 8 + k]; nor[i * 4 + k] = (b[i * 8 + 4 + k] << 24) >> 24; }
      const idx = new Uint32Array(le(m.x, m.i, 4, 'TRIANGLES')); return { t: m.t, o: m.o, e: m.e, p, cor, nor, idx: m.n < 65536 ? Uint16Array.from(idx) : idx, uv: m.u ? new Uint16Array(le(m.u, m.n, 4, 'ATTRIBUTES')) : null }; });
    const A = ficha.alturas, h2 = new Int16Array(le(A.b, A.nx * A.nz, 4, 'ATTRIBUTES')), alturas = new Float32Array(A.nx * A.nz); for (let i = 0; i < alturas.length; i++) alturas[i] = h2[i * 2] === -32768 ? NaN : h2[i * 2] / 100;
    const P = ficha.peso, peso = new Uint8Array(bin, P.b[0], P.nx * P.nz);
    return (g.pronto = { ficha, malhas, alturas, peso, imagens, pisos, vegetacao, carros });
  })().catch((e) => { g.vindo = null; throw e; }));
}
export const parquePronto = (pasta) => guardado.get(pasta)?.pronto || null;

/** a pista é a mesma em que o parque foi encaixado? (menos de 1,5 m de diferença em todos os pontos conferidos) */
export function mesmaPista(pista, ficha) {
  return Math.abs(pista.total - ficha.total) < 2 && ficha.confere.every(([s, x, z]) => { const q = pista.em(s); return Math.hypot(q.x - x, q.z - z) < 1.5; });
}
/** contas do lugar: jogo → parque, peso da área (1 = parque, 0 = cenário de sempre) e altura do chão */
export function lugarDoParque({ ficha, alturas, peso }) {
  const { af, giro, alturas: A, peso: P } = ficha, c = Math.cos(giro), s = Math.sin(giro), det = af.xx * af.zz - af.xz * af.zx;
  const parque = (gx, gz) => { const u = gx - af.ox, v = gz - af.oz, X = (af.zz * u - af.xz * v) / det - 2168.5, Z = (af.xx * v - af.zx * u) / det + 2648.558; return [c * X + s * Z, -s * X + c * Z]; };
  const jogo = (x, z) => { const X = 2168.5 + c * x - s * z, Z = -2648.558 + s * x + c * z; return [af.ox + af.xx * X + af.xz * Z, af.oz + af.zx * X + af.zz * Z]; };
  const le = (G, L) => (x, z) => { const u = (x - G.x0) / G.p, v = (z - G.z0) / G.p, i = Math.floor(u), j = Math.floor(v); if (i < 0 || j < 0 || i > G.nx - 2 || j > G.nz - 2) return NaN; const a = u - i, b = v - j, k = j * G.nx + i, q = [L[k], L[k + 1], L[k + G.nx], L[k + G.nx + 1]]; return (q[0] * (1 - a) + q[1] * a) * (1 - b) + (q[2] * (1 - a) + q[3] * a) * b; };
  const lh = le(A, alturas), lp = le(P, peso); return { parque, jogo, peso: (gx, gz) => (lp(...parque(gx, gz)) || 0) / 255, altura: (gx, gz) => lh(...parque(gx, gz)) };
}

// piso com o miúdo da foto da superfície; a cor vem pronta em cada vértice. Classe (canal alfa): 0 grama, 1 terra, 2 asfalto, 3 concreto, 4 liso, 5 imagem
function material(pacote, comImagem, nivel) {
  const m = new THREE.MeshStandardMaterial({ roughness: 0.94, metalness: 0, side: comImagem === null ? THREE.FrontSide : THREE.DoubleSide, map: comImagem ? pacote.imagens : null, alphaTest: comImagem ? 0.45 : 0 }); m.shadowSide = THREE.DoubleSide;
  m.onBeforeCompile = (s) => {
    s.uniforms.uPisos = { value: pacote.pisos };
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 aCor; varying vec3 vCorP; varying float vCl; varying vec2 vMu;')
      // o gramado e o asfalto vão um pouco para trás na linha do olhar: a pintura e a guia, a centímetros deles, não piscam de longe
      .replace('#include <project_vertex>', `vCorP = aCor.rgb * aCor.rgb; vCl = aCor.a * 6.375; vMu = (modelMatrix * vec4(transformed, 1.0)).xz;
        vec4 mvPosition = modelViewMatrix * vec4(transformed, 1.0); { float l = length(mvPosition.xyz), b = vCl < 1.5 ? min(0.9, l * 0.009) : vCl < 3.5 ? min(0.35, l * 0.0035) : 0.0; mvPosition.xyz *= 1.0 + b / max(l, 1.0); } gl_Position = projectionMatrix * mvPosition;`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D uPisos; varying vec3 vCorP; varying float vCl; varying vec2 vMu;')
      .replace('#include <color_fragment>', `diffuseColor.rgb *= vCl > 4.5 ? vec3(1.0) : vCorP; if (vCl < 3.5) { vec3 a = texture2D(uPisos, vMu / (vCl < 0.5 ? 4.2 : vCl > 1.5 && vCl < 2.5 ? 5.0 : 3.1)).rgb, g = texture2D(uPisos, vMu / 31.0).rgb; float k = vCl < 0.5 ? a.r * mix(0.8, 1.2, g.r) : vCl > 1.5 && vCl < 2.5 ? a.g : a.b; diffuseColor.rgb *= mix(1.0, k * 2.0, 0.75); }`);
  };
  m.customProgramCacheKey = () => 'parque-na-prova-' + comImagem; return m;
}

// malha grande de uma peça só vira quadras (os mesmos vértices, cada quadra com a sua lista): fora da vista não é desenhada
function emQuadras(grupo, nome, lado) {
  const o = grupo.children.find((q) => q.name === nome); if (!o) return; const P = o.geometry.attributes.position, I = o.geometry.index.array, Q = new Map();
  for (let i = 0; i < I.length; i += 3) { const k = Math.floor(P.getX(I[i]) / lado) + ',' + Math.floor(P.getZ(I[i]) / lado); if (!Q.has(k)) Q.set(k, []); Q.get(k).push(I[i], I[i + 1], I[i + 2]); }
  for (const L of Q.values()) { const g = new THREE.BufferGeometry(), b = new THREE.Box3(), v = new THREE.Vector3(); for (const [n, a] of Object.entries(o.geometry.attributes)) g.setAttribute(n, a); g.setIndex(L); for (const i of L) b.expandByPoint(v.fromBufferAttribute(P, i)); g.boundingSphere = b.getBoundingSphere(new THREE.Sphere()); const m = new THREE.Mesh(g, o.material); m.receiveShadow = o.receiveShadow; m.renderOrder = o.renderOrder; m.name = nome; grupo.add(m); }
  grupo.remove(o);
}

/** monta o parque na prova. { ocupa, cobrePredio, semAArea, atualizar, descartar, pronto } */
export function criarParqueNaProva({ scene, renderer, mundo, pista, nivel = 0, pacote, sol }) {
  const { ficha } = pacote, L = lugarDoParque(pacote), grupo = new THREE.Group(), lixo = [], N = Math.min(2, nivel); grupo.name = 'parque-na-prova';
  const ocupa = (x, z) => L.peso(x, z) > 0.04, uTempo = { value: 0 }; let veg = null, morto = false;
  // o chão da prova desce ou sobe até o do parque, e abre um buraco onde o do parque é desenhado
  mundo.nivelar((x, z, h) => { const f = L.peso(x, z); if (f <= 0) return h; const y = L.altura(x, z); return Number.isFinite(y) ? y : h; });
  { const c = [[ficha.peso.x0, ficha.peso.z0], [ficha.peso.x0 + ficha.peso.nx * ficha.peso.p, ficha.peso.z0], [ficha.peso.x0, ficha.peso.z0 + ficha.peso.nz * ficha.peso.p], [ficha.peso.x0 + ficha.peso.nx * ficha.peso.p, ficha.peso.z0 + ficha.peso.nz * ficha.peso.p]].map((q) => L.jogo(...q)), x0 = Math.min(...c.map((q) => q[0])), x1 = Math.max(...c.map((q) => q[0])), z0 = Math.min(...c.map((q) => q[1])), z1 = Math.max(...c.map((q) => q[1])), T = 512, D = new Uint8Array(T * T);
    for (let j = 0; j < T; j++) for (let i = 0; i < T; i++) D[j * T + i] = L.peso(x0 + (i + 0.5) / T * (x1 - x0), z0 + (j + 0.5) / T * (z1 - z0)) > 0.4 ? 0 : 255;
    const t = new THREE.DataTexture(D, T, T, THREE.RedFormat); t.magFilter = t.minFilter = THREE.LinearFilter; t.unpackAlignment = 1; t.needsUpdate = true; lixo.push(t); mundo.abrir(t, [x0, z0, x1 - x0, z1 - z0]); }
  { const ajusta = mundo.definirAjuste; mundo.definirAjuste = (f) => ajusta((x, z, h) => (ocupa(x, z) ? h : f(x, z, h))); } // as ruas do mapa não mexem mais no chão daqui
  mundo.tirarAgua?.(ocupa);
  pacote.pisos.wrapS = pacote.pisos.wrapT = THREE.RepeatWrapping; pacote.pisos.anisotropy = [8, 4, 2][N]; pacote.imagens.colorSpace = THREE.SRGBColorSpace; pacote.imagens.flipY = false; pacote.imagens.anisotropy = [8, 4, 2][N]; pacote.pisos.needsUpdate = pacote.imagens.needsUpdate = true;
  const mats = { chao: material(pacote, null, N), alto: material(pacote, false, N), imagem: material(pacote, true, N) }; lixo.push(...Object.values(mats));
  for (const m of pacote.malhas) {
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.InterleavedBufferAttribute(new THREE.InterleavedBuffer(m.p, 4), 3, 0)); g.setAttribute('normal', new THREE.InterleavedBufferAttribute(new THREE.InterleavedBuffer(m.nor, 4), 3, 0, true)); g.setAttribute('aCor', new THREE.BufferAttribute(m.cor, 4, true)); if (m.uv) g.setAttribute('uv', new THREE.BufferAttribute(m.uv, 2, true)); g.setIndex(new THREE.BufferAttribute(m.idx, 1)); g.computeBoundingSphere();
    const o = new THREE.Mesh(g, mats[m.t] || mats.alto); o.position.fromArray(m.o); o.scale.setScalar(m.e); o.castShadow = m.t === 'alto'; o.receiveShadow = true; o.updateMatrix(); o.matrixAutoUpdate = false; o.name = 'parque: ' + m.t; grupo.add(o); lixo.push(g);
  }
  // lagos
  { const onda = texturaDaAgua(256); lixo.push(onda); const m = new THREE.MeshStandardMaterial({ color: 0x2b4a44, roughness: 0.16, metalness: 0.1, normalMap: onda, normalScale: new THREE.Vector2(0.1, 0.1), envMapIntensity: 1.15 }); lixo.push(m);
    for (const { p, i } of ficha.lagos) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(p.flatMap((v, k) => (k % 3 === 0 ? [v / 9, p[k + 2] / 9] : [])), 2)); g.setIndex(i); g.computeVertexNormals(); const o = new THREE.Mesh(g, m); o.receiveShadow = true; o.name = 'parque: lago'; grupo.add(o); lixo.push(g); } }
  // carros parados: a malha simples de longe e a inteira perto do corredor
  const frota = []; { const Y = new THREE.Vector3(0, 1, 0), q = new THREE.Quaternion(), por = new Map(); for (const c of ficha.carros) { if (!por.has(c[0])) por.set(c[0], []); por.get(c[0]).push(c); }
    for (const [nome, lista] of por) { const cena = pacote.carros.get(nome); if (!cena) continue; const mat = pintura(cena.getObjectByName('perto').material.map, { cinto: CARROS_NOVOS[nome].cinto, cor: 0xffffff }); lixo.push(mat);
      const itens = lista.map(([, x, y, z, giro, e, r, g, b]) => ({ x, z, m: new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), q.setFromAxisAngle(Y, giro), new THREE.Vector3(e, e, e)), c: new THREE.Color(r, g, b) }));
      const M = ['perto', 'longe'].map((k) => { const I = new THREE.InstancedMesh(cena.getObjectByName(k).geometry, mat, itens.length); I.castShadow = I.receiveShadow = true; I.name = `parque: carro ${nome}`; itens.forEach((v, i) => { I.setMatrixAt(i, v.m); I.setColorAt(i, v.c); }); I.frustumCulled = false; grupo.add(I); return I; }); M[0].count = 0; frota.push({ itens, M }); } }
  // árvores do parque (as mesmas espécies e alturas), com a troca de detalhe que elas já têm
  const casca = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, color: 0xa8a8a8 }); lixo.push(casca); const alturaDe = new Map(ficha.arvores.map((a) => [a[0] + ',' + a[1], a[2]]));
  const pronto = pacote.vegetacao.criarVegetacao({ arvores: ficha.arvores.map(([x, z, , r, h, n]) => [x, z, r, h, 0, null, n]), altura: (x, z) => alturaDe.get(x + ',' + z) ?? L.altura(x, z), uTempo, nivel: N, casca, renderer, vias: [], semPe: (x, z) => pista.pertoDe(x, z, 60).dist > 32, sol: { dir: sol.clone().normalize(), alvo: new THREE.Vector3(1e6, 0, 0), raio: 22 } })
    .then((v) => { if (morto) return; veg = v; emQuadras(v.grupo, 'pé das árvores', 80); grupo.add(v.grupo); }).catch((e) => console.warn('árvores do parque:', e));
  scene.add(grupo); let ux = 1e9, uz = 1e9, nivelAgora = N; const olho = new THREE.Vector3();
  return {
    ocupa, grupo, pronto, altura: L.altura, peso: L.peso, noParque: L.parque,
    cobrePredio: (pts) => ocupa(pts.reduce((t, q) => t + q[0], 0) / pts.length, pts.reduce((t, q) => t + q[1], 0) / pts.length),
    /** tira do mapa da cidade o que cai na área: rua, casa, água, campo e os pedaços da malha das ruas */
    semAArea(urb, linhaFora) {
      const dentro = (X, Z) => ocupa(...mundo.deDados(X, Z)), centro = (p) => dentro(p.reduce((t, q) => t + q[0], 0) / p.length, p.reduce((t, q) => t + q[1], 0) / p.length), linhas = (l) => linhaFora(l, dentro);
      return { ...urb, casas: urb.casas.filter((c) => !dentro(c[1], c[2])), ruas: urb.ruas.flatMap((r) => (r[1].some(([X, Z]) => dentro(X, Z)) ? linhas(r[1]).map((l) => [r[0], l, ...r.slice(2)]) : [r])), aguas: (urb.aguas || []).filter((p) => !p.some((q) => dentro(...q))), campos: (urb.campos || []).filter((p) => !centro(p)), corregos: (urb.corregos || []).flatMap(([w, l]) => linhas(l).map((k) => [w, k])), predios: (urb.predios || []).filter((p) => !Array.isArray(p?.pts || p?.[1]) || !centro(p.pts || p[1])), ...(urb.malha ? { malha: { ...urb.malha, fora: ocupa } } : {}) };
    },
    atualizar(cam, x, z, t) {
      uTempo.value = t; veg?.atualizar(cam); if (Math.hypot(x - ux, z - uz) < 3) return; ux = x; uz = z; cam.getWorldDirection(olho); const fundo = [280, 220, 160][nivelAgora];
      // carro atrás da câmera ou longe demais não é desenhado
      for (const { itens, M } of frota) { const c = [0, 0]; for (const v of itens) { const a = v.x - x, b = v.z - z, d = Math.hypot(a, b); if (d > fundo || a * olho.x + b * olho.z < -18) continue; const l = d < PERTO[nivelAgora] ? 0 : 1; M[l].setMatrixAt(c[l], v.m); M[l].setColorAt(c[l]++, v.c); } M.forEach((I, l) => { I.count = c[l]; I.visible = c[l] > 0; I.instanceMatrix.needsUpdate = true; I.instanceColor.needsUpdate = true; }); }
    },
    // o celular que não aguenta desce de nível no meio da corrida: as árvores inteiras ficam só mais perto
    definirNivel(n) { if (veg) { veg.aperto = [1, 0.69, 0.45][Math.min(2, n)] / [1, 0.69, 0.45][N]; veg.refaz(); } nivelAgora = Math.min(2, n); ux = 1e9; },
    descartar() { morto = true; scene.remove(grupo); veg?.grupo.traverse((o) => { o.geometry?.dispose(); }); for (const o of lixo) o.dispose(); },
  };
}
