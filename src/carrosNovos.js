// Carros comuns do jogo todo: seis modelos sem marca (public/modelos/carros-parque), usados nas corridas e parados no Taquaral. O Parque Ecológico usa os mesmos em ecologico/carros.js.
// A textura traz a lataria em cinza neutro e, no canal alfa, o que é lataria: a cor entra só nela; vidro, farol, lanterna, roda e placa ficam como são.
import * as THREE from 'three';

// comprimento real aproximado (m), altura em que começam os vidros e rodas, com o carro medindo 1 de comprimento (frente em +z): raio, altura do eixo, eixo da frente e de trás. Medido no retrato de lado de cada modelo.
export const CARROS_NOVOS = {
  seda: { comp: 4.4, cinto: 0.205, roda: [0.069, 0.065, 0.305, -0.267] },
  hatch: { comp: 4, cinto: 0.225, roda: [0.07, 0.069, 0.305, -0.323] },
  suv: { comp: 4.3, cinto: 0.235, roda: [0.074, 0.073, 0.3, -0.296] },
  picape: { comp: 4.5, cinto: 0.215, roda: [0.067, 0.066, 0.318, -0.271] },
  minivan: { comp: 4.4, cinto: 0.225, roda: [0.069, 0.0675, 0.3035, -0.3065] },
  antigo: { comp: 3.7, cinto: 0.225, roda: [0.07, 0.069, 0.3005, -0.334] },
};
export const arquivoDoCarro = (nome) => `carros-parque/${nome}.glb`;

/** material do carro. A cor da lataria é a `color` dele (ou a cor de cada cópia); `faixa` pinta uma faixa da mesma cor em volta da lataria, para viatura e táxi. Clonar mantém a pintura. */
export function pintura(mapa, { cinto, faixa = null, alturas = [0.13, 0.165], cor = 0xf1f1ef } = {}) {
  const veste = (m) => {
    m.onBeforeCompile = (s) => {
      if (faixa != null) s.uniforms.uFaixa = { value: new THREE.Color(faixa) };
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vCa;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvCa = vec3(position.y, abs(normal.x), position.z);');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vCa; ${faixa != null ? 'uniform vec3 uFaixa;' : ''}`)
        .replace('#include <map_fragment>', `vec3 tinta = diffuseColor.rgb; vec4 tx = texture2D(map, vMapUv); float lata = clamp(tx.a * 2.0 - 1.0, 0.0, 1.0), claro = max(tx.r, max(tx.g, tx.b)), vidro = step(${cinto.toFixed(3)}, vCa.x) * (1.0 - lata) * smoothstep(0.003, 0.009, claro) * (1.0 - smoothstep(0.12, 0.2, claro)); diffuseColor.a = 1.0; diffuseColor.rgb = mix(tx.rgb, vec3(0.10, 0.125, 0.145) * (0.85 + 10.0 * claro), vidro);`)
        .replace('#include <color_fragment>', `#if defined(USE_COLOR) || defined(USE_COLOR_ALPHA)\n tinta = vColor.rgb;\n#endif\n${faixa != null ? `tinta = mix(tinta, uFaixa, step(${alturas[0].toFixed(3)}, vCa.x) * step(vCa.x, ${alturas[1].toFixed(3)}) * step(0.55, vCa.y));` : ''} diffuseColor.rgb *= mix(vec3(1.0), tinta, lata);`)
        .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = mix(mix(mix(0.78, 0.38, smoothstep(0.1, 0.4, claro)), 0.27, lata), 0.07, vidro);')
        .replace('#include <metalnessmap_fragment>', 'float metalnessFactor = vidro * 0.9;');
    };
    m.customProgramCacheKey = () => `carro-novo-${cinto}-${faixa != null}-${alturas}`; m.clone = () => veste(new THREE.MeshStandardMaterial().copy(m)); return m;
  };
  return veste(new THREE.MeshStandardMaterial({ name: 'body', map: mapa, color: cor, shadowSide: THREE.DoubleSide }));
}

// roda de cada canto: a malha única é cortada no círculo da roda (um triângulo que passa da borda é dividido ali) e a parte de dentro vira peça própria, centrada no eixo, para girar
function soltarRodas(malha, [r, y, frente, tras]) {
  const g = malha.geometry, ix = g.index.array, nomes = Object.keys(g.attributes), iP = nomes.slice(0, nomes.indexOf('position')).reduce((t, k) => t + g.attributes[k].itemSize, 0), N = 24, R = r * 1.045, eixos = [['front', 1, frente], ['front', -1, frente], ['rear', 1, tras], ['rear', -1, tras]], cada = eixos.map(() => []), resto = [];
  const ponto = (v) => nomes.flatMap((k) => { const at = g.attributes[k]; return Array.from({ length: at.itemSize }, (_, c) => at.getComponent(v, c)); }), leque = (Q, onde) => { for (let k = 2; k < Q.length; k++) onde.push(Q[0], Q[k - 1], Q[k]); };
  for (let t = 0; t < ix.length; t += 3) {
    let Q = [ponto(ix[t]), ponto(ix[t + 1]), ponto(ix[t + 2])]; const a = eixos.findIndex(([, l, z]) => Q.every((q) => q[iP] * l > 0.1) && Math.min(...Q.map((q) => q[iP + 2])) < z + R && Math.max(...Q.map((q) => q[iP + 2])) > z - R && Math.min(...Q.map((q) => q[iP + 1])) < y + R);
    if (a < 0) { resto.push(...Q); continue; } const z = eixos[a][2];
    for (let k = 0; k < N && Q.length > 2; k++) { const an = k / N * Math.PI * 2, d = (q) => (q[iP + 1] - y) * Math.sin(an) + (q[iP + 2] - z) * Math.cos(an) - R, den = [], fora = []; Q.forEach((q, i) => { const w = Q[(i + 1) % Q.length], e = d(q), f = d(w); (e <= 0 ? den : fora).push(q); if (e <= 0 !== f <= 0) { const m = q.map((v, c) => v + (w[c] - v) * e / (e - f)); den.push(m); fora.push(m); } }); leque(fora, resto); Q = den; }
    leque(Q, cada[a]);
  }
  const monta = (L) => { const n = new THREE.BufferGeometry(); let o = 0; for (const k of nomes) { const c = g.attributes[k].itemSize, v = new Float32Array(L.length * c); L.forEach((q, i) => { for (let j = 0; j < c; j++) v[i * c + j] = q[o + j]; }); n.setAttribute(k, new THREE.BufferAttribute(v, c)); o += c; } return n; }; malha.geometry = monta(resto);
  const borracha = new THREE.MeshStandardMaterial({ name: 'pneu', color: 0x141516, roughness: 1 }), pneu = new THREE.CylinderGeometry(r * 0.97, r * 0.97, 0.055, 18).rotateZ(Math.PI / 2);
  eixos.forEach(([qual, l, z], i) => {
    if (!cada[i].length) return; const q = new THREE.Group(), fora = Math.max(...cada[i].map((v) => Math.abs(v[iP]))), f = new THREE.Mesh(pneu, borracha); q.name = `wheel_${qual}_${l > 0 ? 'left' : 'right'}`; q.position.set(0, y, z);
    f.position.x = l * (fora - 0.045); q.add(new THREE.Mesh(monta(cada[i]).translate(0, -y, -z), malha.material), f); malha.parent.add(q); // pneu inteiro por trás: fecha o vão entre a roda e a caixa
  });
}

/** prepara a cena carregada do arquivo: fica só a malha inteira, com a pintura do jogo e as rodas soltas. `teto`: 'taxi' ou 'policia' põe a peça de cima */
export function vestirCarro(cena, nome, { cor, faixa, alturas, teto } = {}) {
  const c = CARROS_NOVOS[nome], malha = cena.getObjectByName('perto'), longe = cena.getObjectByName('longe'); longe?.parent.remove(longe);
  malha.geometry = malha.geometry.clone(); malha.material = pintura(malha.material.map, { cinto: c.cinto, cor, faixa, alturas }); soltarRodas(malha, c.roda);
  if (teto) malha.parent.add(...pecasDoTeto(malha.geometry, teto)); return cena;
}
/** caixinha do táxi ou barra de luzes da viatura, na altura do teto do modelo */
export function pecasDoTeto(geo, teto) {
  const p = geo.attributes.position; let y = 0; for (let i = 0; i < p.count; i++) if (Math.abs(p.getX(i)) < 0.08 && Math.abs(p.getZ(i) + 0.03) < 0.09) y = Math.max(y, p.getY(i));
  const L = teto === 'taxi' ? [[0.1, 0.028, 0.035, 0, 0xffe9a0, 0.5]] : [[0.24, 0.012, 0.045, 0, 0x202428, 0], [0.105, 0.024, 0.04, 0.062, 0x1d4fd8, 0.7], [0.105, 0.024, 0.04, -0.062, 0xd01f1f, 0.7]];
  return L.map(([w, h, d, x, cor, luz]) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshStandardMaterial({ name: 'luz do teto', color: cor, emissive: luz ? cor : 0, emissiveIntensity: luz, roughness: 0.35 })); m.position.set(x, y + (luz && teto !== 'taxi' ? 0.018 : 0.008) + (teto === 'taxi' ? 0.008 : 0), -0.03); return m; });
}

// ─── carros parados (Taquaral): uma malha repetida por modelo ───
const ORDEM = ['seda', 'hatch', 'suv', 'minivan', 'hatch', 'seda', 'picape', 'hatch', 'suv', 'antigo'], prontos = new Map(); let leitor = null;
const cenaDe = (nome) => { if (!prontos.has(nome)) prontos.set(nome, (leitor ||= import('three/addons/loaders/GLTFLoader.js').then((m) => new m.GLTFLoader())).then((l) => l.loadAsync(`/modelos/${arquivoDoCarro(nome)}`)).then((g) => g.scene)); return prontos.get(nome); };
/** modelo de cada vaga: sempre o mesmo, e vizinhos diferentes. `viatura` usa só sedã e SUV */
export const modeloDaVaga = (i, viatura = false) => (viatura ? ['seda', 'suv'][i % 2] : ORDEM[i % ORDEM.length]);
/** lista: [x, z, rumo, cor] com a frente em +x no rumo 0. Devolve o grupo já posto; os carros entram quando o arquivo chega */
export function estacionar(lista, { faixa = null } = {}) {
  const g = new THREE.LOD(); g.name = 'carros parados'; if (typeof window === 'undefined' || !lista.length) return g;
  const X = lista.reduce((t, c) => t + c[0], 0) / lista.length, Z = lista.reduce((t, c) => t + c[1], 0) / lista.length, raio = Math.max(...lista.map(([x, z]) => Math.hypot(x - X, z - Z))), niveis = [new THREE.Group(), new THREE.Group()]; g.position.set(X, 0, Z); g.addLevel(niveis[0], 0); g.addLevel(niveis[1], raio + 32);
  const por = new Map(); lista.forEach((c, i) => { const n = modeloDaVaga(i, faixa != null); if (!por.has(n)) por.set(n, []); por.get(n).push(c); }); const Y = new THREE.Vector3(0, 1, 0), q = new THREE.Quaternion(), cor = new THREE.Color();
  for (const [nome, L] of por) cenaDe(nome).then((cena) => {
    const c = CARROS_NOVOS[nome], perto = cena.getObjectByName('perto'), mat = pintura(perto.material.map, { cinto: c.cinto, faixa, cor: 0xffffff }), M = L.map(([x, z, r]) => new THREE.Matrix4().compose(new THREE.Vector3(x - X, 0.005, z - Z), q.setFromAxisAngle(Y, Math.PI / 2 - r), new THREE.Vector3(c.comp, c.comp, c.comp)));
    const pecas = faixa != null ? pecasDoTeto(perto.geometry, 'policia') : [], poe = (geo, m, onde, pinta) => { const I = new THREE.InstancedMesh(geo, m, L.length); I.name = `carro ${nome}`; M.forEach((k, i) => { I.setMatrixAt(i, k); if (pinta) I.setColorAt(i, cor.set(L[i][3] ?? 0xffffff)); }); I.castShadow = I.receiveShadow = true; I.computeBoundingSphere(); onde.add(I); };
    ['perto', 'longe'].forEach((n, l) => { poe(cena.getObjectByName(n).geometry, mat, niveis[l], true); for (const p of pecas) poe(p.geometry.clone().translate(p.position.x, p.position.y, p.position.z), p.material, niveis[l], false); });
  }).catch(() => { /* sem o arquivo, a vaga fica vazia */ });
  return g;
}
