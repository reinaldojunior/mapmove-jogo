// Carros parados nas ruas e no estacionamento: seis modelos comuns, sem marca, que mudam de cor aqui no jogo.
// Os modelos (public/modelos/carros-parque) trazem a lataria em cinza neutro e, no canal alfa da textura, o que é lataria: a cor entra só nela, e vidro, farol, lanterna, roda e placa ficam como são.
// Cada modelo é uma malha repetida; de perto usa a versão inteira (2.200 triângulos) e de longe a simples (700), então o estacionamento todo sai mais leve que antes.
import * as THREE from 'three';
import { acabar } from './acabamento.js';
import { soloLonge } from './relevo.js';

// arquivo, comprimento real aproximado (m) e altura em que começam os vidros (com o carro medindo 1 de comprimento)
export const MODELOS = [['seda', 4.4, 0.205], ['hatch', 4, 0.225], ['suv', 4.3, 0.235], ['picape', 4.5, 0.215], ['minivan', 4.4, 0.225], ['antigo', 3.7, 0.225]];
// as cores mais vistas na rua: muito branco, prata, preto e cinza, e umas poucas vivas
export const TINTAS = [0xf1f1ef, 0xb9bdc1, 0x1b1c1f, 0xf1f1ef, 0x9c1f22, 0xb9bdc1, 0x274f86, 0xf1f1ef, 0x5d6268, 0xb7a98c, 0xf1f1ef, 0x23252a, 0xb9bdc1, 0x2f4a3f, 0xf1f1ef, 0x8f959b, 0x5e1a20];
export const PERTO = [38, 26, 14]; // metros em que o carro usa a malha inteira, por nível do aparelho

/** quanto o piso desenhado (asfalto, lote, gramado) fica acima do terreno em cada estacionamento, medido nas malhas do jogo: sem isso o pneu afunda ou flutua */
export function camada(x, z) {
  const entre = (a, b, x0) => a + (b - a) * Math.min(1, Math.max(0, (x - x0) / 2.6));
  if (z > 75) return (x > -3 && x < 1.3) || (x > 55.3 && x < 64.1) || (x > 119.6 && x < 128) || (x > 189.5 && x < 197) || (x > 252 && x < 260) || (x > 510 && x < 539) ? 0.025 : 0.16; /* ruas de lado do comércio; pátios */
  if (x > 500) return 0.075; if (x > 400) return x > 476 ? -0.025 : 0.09; // lote da Figueira; rua da alça e o carro que está na grama
  if (z < 10) return -0.03; if (x > -20) return 0.022; if (x < -44) return entre(-0.02, 0.03, -51); // gramado junto à trilha; ao lado da quadra; fileira de baixo do barranco
  return entre(z < 34 ? 0.152 : z < 38 ? 0.168 : 0.219, z < 34 ? 0.077 : 0.12, -37.5); // fileira das árvores, onde o asfalto sobe
}

/** modelo e cor de cada vaga [x, z, tipo, giro]: sempre os mesmos a cada visita; vizinhos nunca repetem a dupla modelo e cor */
export function sortear(vagas) {
  const L = []; vagas.forEach(([x, z, tipo, giro = 0], i) => { let modelo = tipo % 5; if (modelo === 1 && i % 5 < 2) modelo = 5; /* parte dos hatches é do modelo antigo */ let cor = (i * 5 + tipo * 3) % TINTAS.length; const a = L[i - 1]; while (a && TINTAS[a.cor] === TINTAS[cor]) cor = (cor + 1) % TINTAS.length; L.push({ x, z, giro: giro + (i % 2 ? Math.PI : 0), modelo, cor }); }); return L;
}

/** giro da vaga a partir de para onde o nariz aponta (0 = +z): o giro das vagas daqui é contado 90 graus antes */
export const deNariz = (a) => a - Math.PI / 2;

export function pintura(mapa, cinto, nivel) {
  const m = new THREE.MeshStandardMaterial({ map: mapa, roughness: 0.27, metalness: 0 }); mapa.anisotropy = nivel > 1 ? 2 : 6;
  m.onBeforeCompile = (s) => {
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying float vCa;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvCa = position.y;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vCa;')
      .replace('#include <map_fragment>', `vec4 tx = texture2D(map, vMapUv); float lata = clamp(tx.a * 2.0 - 1.0, 0.0, 1.0), claro = max(tx.r, max(tx.g, tx.b)), vidro = step(${cinto.toFixed(3)}, vCa) * (1.0 - lata) * smoothstep(0.003, 0.009, claro) * (1.0 - smoothstep(0.12, 0.2, claro)); diffuseColor.rgb = mix(tx.rgb, vec3(0.10, 0.125, 0.145) * (0.85 + 10.0 * claro), vidro);`)
      .replace('#include <color_fragment>', 'diffuseColor.rgb *= mix(vec3(1.0), vColor.rgb, lata);')
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = mix(mix(mix(0.78, 0.38, smoothstep(0.1, 0.4, claro)), roughness, lata), 0.07, vidro);') // borracha fosca, roda e farol com brilho médio
      .replace('#include <metalnessmap_fragment>', 'float metalnessFactor = vidro * 0.9;'); // o vidro espelha o céu
  };
  m.shadowSide = THREE.DoubleSide; /* sem o fundo, só a face de cima faz a sombra */ m.customProgramCacheKey = () => `carro-${cinto}`; return acabar(m, 'carro', nivel);
}
export async function encolher(t, lado) { // celular simples: metade do lado, um quarto da memória
  try { const n = new THREE.Texture(await createImageBitmap(t.image, { resizeWidth: lado, resizeHeight: lado, resizeQuality: 'high', premultiplyAlpha: 'none', colorSpaceConversion: 'none' })); n.colorSpace = t.colorSpace; n.flipY = false; n.wrapS = n.wrapT = THREE.RepeatWrapping; n.minFilter = THREE.LinearMipmapLinearFilter; n.needsUpdate = true; return n; } catch { return t; }
}

export async function estacionar({ loader, solo, nivel = 0, vagas, chao = null }) {
  chao ??= (x, z) => (z < -200 ? soloLonge(x, z) + 0.05 /* pátio do supermercado */ : solo(x, z) + camada(x, z)); const g = new THREE.Group(), lista = sortear(vagas), Y = new THREE.Vector3(0, 1, 0), q = new THREE.Quaternion(), inc = new THREE.Quaternion(), n = new THREE.Vector3(), cor = new THREE.Color(); g.name = 'carros parados';
  const usados = MODELOS.map((m, i) => i).filter((i) => lista.some((c) => c.modelo === i)), cenas = await Promise.all(usados.map((i) => loader.loadAsync(`/modelos/carros-parque/${MODELOS[i][0]}.glb`)));
  const modelos = new Map(), grupos = await Promise.all(usados.map(async (i, k) => {
    const [nome, comp, cinto] = MODELOS[i], malhas = ['perto', 'longe'].map((o) => cenas[k].scene.getObjectByName(o)), mat = pintura(nivel > 1 ? await encolher(malhas[0].material.map, 512) : malhas[0].material.map, cinto, nivel); modelos.set(i, { geo: malhas.map((o) => o.geometry), mat, comp }); // os que andam na rua (transito.js) usam a mesma malha e a mesma pintura
    const meus = lista.filter((c) => c.modelo === i).map((c) => { inc.setFromUnitVectors(Y, n.set(chao(c.x - 1.3, c.z) - chao(c.x + 1.3, c.z), 2.6, chao(c.x, c.z - 1.3) - chao(c.x, c.z + 1.3)).normalize()); return { ...c, m: new THREE.Matrix4().compose(new THREE.Vector3(c.x, (chao(c.x - 1.3, c.z) + chao(c.x + 1.3, c.z)) / 2 + 0.004, c.z), q.setFromAxisAngle(Y, c.giro + Math.PI / 2).premultiply(inc), new THREE.Vector3(comp, comp, comp)) }; });
    const M = malhas.map((o, l) => { const I = new THREE.InstancedMesh(o.geometry, mat, meus.length); I.name = `carro ${nome} ${l ? 'longe' : 'perto'}`; I.castShadow = I.receiveShadow = true; meus.forEach((c, j) => { I.setMatrixAt(j, c.m); I.setColorAt(j, cor.set(TINTAS[c.cor])); }); I.computeBoundingSphere(); g.add(I); return I; }); // a esfera cobre todas as vagas do modelo, então vale para qualquer divisão
    return { meus, M };
  }));
  const ultimo = new THREE.Vector3(1e9, 0, 0);
  function atualizar(cam, ja, max = 1e9) { // só refaz a divisão quando a câmera andou uns metros
    const p = cam.position; if (!ja && Math.hypot(p.x - ultimo.x, p.z - ultimo.z) < 3) return; ultimo.copy(p);
    for (const { meus, M } of grupos) { const c = [0, 0]; for (const v of meus) { const d = Math.hypot(v.x - p.x, v.z - p.z), l = d < PERTO[nivel] ? 0 : 1; if (d > max) continue; M[l].setMatrixAt(c[l], v.m); M[l].setColorAt(c[l]++, cor.set(TINTAS[v.cor])); } M.forEach((I, l) => { I.count = c[l]; I.visible = c[l] > 0; I.instanceMatrix.needsUpdate = true; I.instanceColor.needsUpdate = true; }); }
  }
  for (const { M } of grupos) M[0].count = 0; // até a primeira câmera, todos simples
  return { g, lista, atualizar, chao, modelos };
}
