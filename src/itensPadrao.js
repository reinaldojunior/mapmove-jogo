// Itens da loja refeitos (12/2026) para os personagens de medida padrão (docs/personagens/corredor-2026-12/).
// Boné, viseira, bandana, óculos, relógio e pochete já saem do arquivo nas coordenadas do osso, em "alturas do corredor":
// posição zero, giro zero, tamanho 1, sem centralizar. Os dois tênis são os modelos antigos, encaixados em cada pé.

import * as THREE from 'three';

const NO_OSSO = (osso) => [{ osso, pos: [0, 0, 0], rot: [0, 0, 0], tam: 1 }];
const PES = [
  { osso: 'LeftFoot', pos: [0.0082, 0.0541, 0.0086], rot: [-122.5, 10.5, -10.4], tam: 0.1817, esc: [1.067, 0.94, 1] },
  { osso: 'RightFoot', pos: [-0.0075, 0.0541, 0.0083], rot: [-122.5, -10.5, 10.4], tam: 0.1823, esc: [1.059, 0.94, 1] }
];
export const ITENS_PADRAO = {
  bone: NO_OSSO('Head'), viseira: NO_OSSO('Head'), 'viseira-dourada': NO_OSSO('Head'), bandana: NO_OSSO('Head'),
  oculos: NO_OSSO('Head'), 'oculos-dourado': NO_OSSO('Head'), relogio: NO_OSSO('LeftForeArm'), pochete: NO_OSSO('Hips'),
  'tenis-carbono': PES, 'tenis-dourado': PES
};
// Cada corpo tem o seu encaixe. A Corredora Rosa (12/2026, docs/personagens/corredora-2026-12/) tem cintura, punho e pé menores
// e o cabelo preso: o que contorna o corpo foi refeito sobre ela (pasta `corredora`); óculos e tênis são os mesmos arquivos
const PASTA_DELA = new Set(['bone', 'viseira', 'viseira-dourada', 'bandana', 'relogio', 'pochete']);
const PES_DELA = [
  { osso: 'LeftFoot', pos: [0.0008, 0.0507, 0.0082], rot: [-124.5, 17.6, -23.5], tam: 0.164, esc: [1.077, 0.94, 1] },
  { osso: 'RightFoot', pos: [-0.0003, 0.0506, 0.0079], rot: [-124.3, -18.1, 23.5], tam: 0.1645, esc: [1.074, 0.94, 1] }
];
const OCULOS_DELA = [{ osso: 'Head', pos: [0.0004, 0.0007, 0.0047], rot: [-0.36, 0.22, 0.23], tam: 1, esc: [1, 0.999, 0.971] }];
const CORPOS = {
  corredor: ITENS_PADRAO,
  corredora: { ...ITENS_PADRAO, oculos: OCULOS_DELA, 'oculos-dourado': OCULOS_DELA, 'tenis-carbono': PES_DELA, 'tenis-dourado': PES_DELA }
};
export const itensDoCorpo = (corpo) => CORPOS[corpo] || ITENS_PADRAO;
// o modelo do tênis vem do carregador antigo (centralizado, comprimento 1); os outros, da pasta `padrao`
export const ehTenis = (id) => /^tenis-(carbono|dourado)$/.test(id);
const ARQUIVO = { 'viseira-dourada': 'viseira', 'oculos-dourado': 'oculos' };

export const arquivoDoItem = (id, corpo) => `/modelos/acessorios/padrao/${corpo === 'corredora' && PASTA_DELA.has(id) ? 'corredora/' : ''}${ARQUIVO[id] || id}.glb`;

const cache = new Map();
export function carregarItemPadrao(loader, id, corpo = 'corredor') {
  const chave = arquivoDoItem(id, corpo) + '|' + id;
  if (!cache.has(chave)) {
    cache.set(chave, loader.loadAsync(arquivoDoItem(id, corpo)).then((g) => {
      const m = g.scene;
      m.traverse((o) => {
        if (!o.isMesh) return;
        o.castShadow = true; o.frustumCulled = false;
        // versão dourada: armação e tecido em ouro; a lente do óculos fica com um tom de ouro por cima
        if (ARQUIVO[id]) o.material = o.material.name === 'lente'
          ? Object.assign(o.material.clone(), { color: new THREE.Color(0xffd98a) })
          : new THREE.MeshStandardMaterial({ color: 0xffc83d, metalness: 0.85, roughness: 0.28, side: THREE.DoubleSide });
        // pochete: leva os pesos do esqueleto e dobra junto com a camiseta
        const ge = o.geometry, j = ge.attributes._joints, w = ge.attributes._weights;
        if (j && w) {
          ge.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(Array.from(j.array, Math.round), 4));
          ge.setAttribute('skinWeight', new THREE.Float32BufferAttribute(Array.from(w.array), 4));
          ge.deleteAttribute('_joints'); ge.deleteAttribute('_weights');
        }
      });
      return m;
    }).catch(() => { cache.delete(chave); return null; }));
  }
  return cache.get(chave);
}

// põe o item no osso; devolve o objeto preso (para tirar depois). `u` = 1 altura do corredor em unidades do osso
export function prenderItem(model, cfg, modelo, u) {
  const osso = model.getObjectByName(cfg.osso);
  if (!osso) return null;
  const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(...cfg.rot.map((g) => (g * Math.PI) / 180)));
  const local = new THREE.Matrix4().compose(new THREE.Vector3(...cfg.pos).multiplyScalar(u), q,
    new THREE.Vector3(...(cfg.esc || [1, 1, 1])).multiplyScalar(cfg.tam * u));
  let corpo = null;
  model.traverse((o) => { if (o.isSkinnedMesh && !o.userData.item) corpo ||= o; });
  const casca = new THREE.Group();
  casca.matrixAutoUpdate = false;
  const dobra = [];
  modelo.traverse((o) => { if (o.isMesh && o.geometry.attributes.skinIndex) dobra.push(o); });
  if (dobra.length && corpo) {
    const i = corpo.skeleton.bones.indexOf(osso);
    const base = corpo.skeleton.boneInverses[i].clone().invert().multiply(local);
    for (const o of dobra) {
      const sm = new THREE.SkinnedMesh(o.geometry, o.material);
      sm.userData.item = true; sm.castShadow = true; sm.frustumCulled = false;
      sm.bind(corpo.skeleton, base);
      casca.add(sm);
    }
    model.add(casca);
    return casca;
  }
  casca.matrix.copy(local);
  casca.add(modelo.clone());
  osso.add(casca);
  return casca;
}

// o tênis do próprio corredor some quando ele calça um da loja; a meia de dentro do cano só aparece nessa hora
export function calcar(model, comTenisDaLoja) {
  model.traverse((o) => {
    if (!o.isMesh) return;
    if (o.material.name === 'tenis') o.visible = !comTenisDaLoja;
    if (o.material.name === 'meia') o.visible = comTenisDaLoja;
  });
}
