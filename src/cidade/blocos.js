// Blocos da cidade nova: baixa os GLB, assenta cada vértice no terreno do piloto e monta uma malha por quarteirão.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

const guardados = new Map(); // base → { dados } (não baixa de novo na mesma visita)
const baixando = new Map(); // base → Promise: quem pede duas vezes espera o mesmo download
export const ESPERA_CIDADE = 45000; // ms: rede lenta demais não prende a tela; a prova sai no cenário original e o download segue para a próxima largada

// cada arquivo tem 3 tentativas, como o Mundo Real: uma falha solta de rede não derruba a cidade inteira
export async function insistir(fn, tentativas = 3, pausa = 1000) {
  for (let t = 1; ; t++) try { return await fn(); } catch (e) { if (t >= tentativas) throw e; await new Promise((ok) => setTimeout(ok, pausa * t)); }
}
export async function baixarCidade(base, espera = ESPERA_CIDADE) {
  if (guardados.has(base)) return guardados.get(base);
  if (!baixando.has(base)) { const p = baixar(base).finally(() => baixando.delete(base)); p.catch(() => {}); baixando.set(base, p); }
  let relogio; const limite = new Promise((_, nao) => { relogio = setTimeout(() => nao(new Error('cidade: a rede demorou demais')), espera); });
  try { return await Promise.race([baixando.get(base), limite]); } finally { clearTimeout(relogio); }
}
async function baixar(base) {
  const { MeshoptDecoder } = await import('three/addons/libs/meshopt_decoder.module.js'); // só com a cidade nova ligada
  const indice = await insistir(async () => { const r = await fetch(base + 'indice.json'); if (!r.ok) throw new Error(`cidade: ${r.status}`); return r.json(); }), l = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
  const blocos = await Promise.all(indice.blocos.map(async (b) => { let g = null; (await insistir(() => l.loadAsync(base + b.arquivo))).scene.traverse((o) => { if (o.isMesh) g = o.geometry; }); return { ...b, geo: g }; }));
  // monumentos com modelo próprio (Theatro Municipal)
  const monumentos = await Promise.all((indice.monumentos || []).map(async (f) => { let q = null; (await insistir(() => l.loadAsync(base + f.arquivo))).scene.traverse((o) => { if (o.isMesh) q = o; }); return { ficha: f, geo: q.geometry, extras: q.userData }; }));
  const dados = { indice, blocos, monumentos }; guardados.set(base, dados); return dados;
}
export const cidadePronta = (base) => guardados.get(base) || null;

// altura(x, z): terreno do piloto em metros do jogo; O: origem do plano do piloto no jogo
export function montarBlocos({ dados, O, altura, material }) {
  const { indice, blocos } = dados;
  // piso de cada prédio: o nível mais alto em volta (monumento: a frente dele não fica enterrada) ou o meio-termo
  const pisos = indice.assentos.map((a) => { const h = a.p.map(([x, z]) => altura(O.x + x, O.z + z)), mx = Math.max(...h), mn = Math.min(...h); return a.ref === 'alto' ? mx : Math.max(mn, Math.min(mx, h.reduce((t, v) => t + v, 0) / h.length)); });
  const malhas = blocos.map((b) => {
    const P = b.geo.attributes.position, U = b.geo.attributes.uv, I = b.geo.attributes._info, n = P.count, pos = new Float32Array(n * 3), cam = new Uint8Array(n);
    for (let i = 0; i < n; i++) {
      const x = O.x + b.centro[0] + P.getX(i) / 100, z = O.z + b.centro[1] + P.getZ(i) / 100, k = I.getY(i);
      pos[i * 3] = x; pos[i * 3 + 2] = z; pos[i * 3 + 1] = P.getY(i) / 100 + (k ? pisos[k - 1] : altura(x, z)); cam[i] = I.getX(i);
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', b.geo.attributes.normal); g.setAttribute('color', b.geo.attributes.color);
    g.setAttribute('aUv', U); g.setAttribute('aCamada', new THREE.BufferAttribute(cam, 1)); g.setIndex(b.geo.index); g.computeBoundingSphere();
    const m = new THREE.Mesh(g, material); m.castShadow = m.receiveShadow = true; m.matrixAutoUpdate = false; m.name = b.arquivo; return m;
  });
  return { malhas, pisos };
}
