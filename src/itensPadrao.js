// Itens da loja refeitos (12/2026) para os personagens de medida padrão (docs/personagens/corredor-2026-12/).
// Boné, viseira, bandana, óculos, relógio e pochete já saem do arquivo nas coordenadas do osso, em "alturas do corredor":
// posição zero, giro zero, tamanho 1, sem centralizar. Os dois tênis são os modelos antigos, encaixados em cada pé.

import * as THREE from 'three';
import { EXOTICOS } from './itensExoticos.js';
import { TIPOS } from './itensTipos.js';
import { LEVA3 } from './itensLeva3.js';

// itens com o modelo 3D de outro e só a cor (textura) própria, feita por scripts/icones/texturas.py nas cores do ícone da loja
export const OUTRA_COR = { 'tenis-aderencia': 'tenis-carbono', 'tenis-subida': 'tenis-carbono', 'relogio-avancado': 'relogio' };
// todo tênis da loja calça igual em cada corpo
const tenis = (pes) => ({ 'tenis-carbono': pes, 'tenis-aderencia': pes, 'tenis-subida': pes, 'tenis-dourado': pes });
const NO_OSSO = (osso) => [{ osso, pos: [0, 0, 0], rot: [0, 0, 0], tam: 1 }];
const PES = [
  { osso: 'LeftFoot', pos: [0.0082, 0.0541, 0.0086], rot: [-122.5, 10.5, -10.4], tam: 0.1817, esc: [1.067, 0.94, 1] },
  { osso: 'RightFoot', pos: [-0.0075, 0.0541, 0.0083], rot: [-122.5, -10.5, 10.4], tam: 0.1823, esc: [1.059, 0.94, 1] }
];
export const ITENS_PADRAO = {
  bone: NO_OSSO('Head'), viseira: NO_OSSO('Head'), 'viseira-dourada': NO_OSSO('Head'), bandana: NO_OSSO('Head'),
  oculos: NO_OSSO('Head'), 'oculos-dourado': NO_OSSO('Head'), relogio: NO_OSSO('LeftForeArm'), pochete: NO_OSSO('Hips'),
  ...tenis(PES), 'relogio-avancado': NO_OSSO('LeftForeArm')
};
// Cada corpo tem o seu encaixe. A Corredora Rosa (12/2026, docs/personagens/corredora-2026-12/) tem cintura, punho e pé menores
// e o cabelo preso: o que contorna o corpo foi refeito sobre ela (pasta `corredora`); óculos e tênis são os mesmos arquivos
const PASTA_DELA = new Set(['bone', 'viseira', 'viseira-dourada', 'bandana', 'relogio', 'relogio-avancado', 'pochete']);
const PES_DELA = [
  { osso: 'LeftFoot', pos: [0.0008, 0.0507, 0.0082], rot: [-124.5, 17.6, -23.5], tam: 0.164, esc: [1.077, 0.94, 1] },
  { osso: 'RightFoot', pos: [-0.0003, 0.0506, 0.0079], rot: [-124.3, -18.1, 23.5], tam: 0.1645, esc: [1.074, 0.94, 1] }
];
const OCULOS_DELA = [{ osso: 'Head', pos: [0.0004, 0.0007, 0.0047], rot: [-0.36, 0.22, 0.23], tam: 1, esc: [1, 0.999, 0.971] }];
// Atleta de Elite (12/2026, docs/personagens/atleta-elite-2026-12/): cabeça igual à do Corredor, só que 3 cm mais à frente do osso; relógio e
// pochete refeitos sobre o corpo dele
const PASTA_ELITE = new Set(['relogio', 'relogio-avancado', 'pochete']);
const CABECA_ELITE = [{ osso: 'Head', pos: [0.0016, 0.0077, 0.0236], rot: [-0.4, 0.53, 0.5], tam: 1, esc: [1, 1, 1] }];
const PES_ELITE = [
  { osso: 'LeftFoot', pos: [-0.0005, 0.0532, -0.001], rot: [-125.4, 21, -44.3], tam: 0.1812, esc: [1.052, 0.94, 1] },
  { osso: 'RightFoot', pos: [0.0007, 0.0531, -0.0009], rot: [-125.4, -21, 44.3], tam: 0.1809, esc: [1.06, 0.94, 1] }
];
// Atleta de Elite dela (12/2026, docs/personagens/atleta-elite-feminina-2026-12/): cabeça 4 cm mais atrás do osso que a do Corredor e coque baixo,
// que fica abaixo do boné e do nó da bandana; relógio e pochete refeitos sobre o corpo dela
const VISEIRA_ELA = [{ osso: 'Head', pos: [-0.0012, -0.0019, -0.0177], rot: [1.38, -0.36, -0.41], tam: 1, esc: [1.03, 1.001, 1.039] }], OCULOS_ELA = [{ osso: 'Head', pos: [-0.0015, -0.0024, -0.0219], rot: [1.37, -0.36, -0.41], tam: 1, esc: [1, 1, 1] }];
const PES_ELA = [
  { osso: 'LeftFoot', pos: [0.0024, 0.0527, 0.0061], rot: [-127.4, 7.2, -12.8], tam: 0.1651, esc: [1.079, 0.94, 1] },
  { osso: 'RightFoot', pos: [-0.0022, 0.0527, 0.006], rot: [-127.3, -7.7, 12.9], tam: 0.1655, esc: [1.077, 0.94, 1] }
];
const CORPOS = {
  corredor: ITENS_PADRAO,
  corredora: { ...ITENS_PADRAO, oculos: OCULOS_DELA, 'oculos-dourado': OCULOS_DELA, ...tenis(PES_DELA) },
  elite: { ...ITENS_PADRAO, bone: CABECA_ELITE, viseira: CABECA_ELITE, 'viseira-dourada': CABECA_ELITE, bandana: CABECA_ELITE,
    oculos: CABECA_ELITE, 'oculos-dourado': CABECA_ELITE, ...tenis(PES_ELITE) },
  eliteEla: { ...ITENS_PADRAO, bone: [{ osso: 'Head', pos: [-0.0012, -0.0019, -0.0176], rot: [1.37, -0.36, -0.41], tam: 1, esc: [1.02, 1.001, 1.029] }], viseira: VISEIRA_ELA, 'viseira-dourada': VISEIRA_ELA,
    bandana: [{ osso: 'Head', pos: [-0.0012, -0.0036, -0.0189], rot: [1.38, -0.36, -0.41], tam: 1, esc: [1.05, 1.021, 1.074] }], oculos: OCULOS_ELA, 'oculos-dourado': OCULOS_ELA, ...tenis(PES_ELA) }
};
const PASTAS = { corredora: PASTA_DELA, elite: PASTA_ELITE, eliteEla: PASTA_ELITE };
// os seis exóticos, os cinco tipos de corredor e a terceira leva (12/2026): o que tem arquivo próprio fica na pasta do corpo; o resto é o item do Corredor em outra posição
for (const [corpo, e] of Object.entries({ ...EXOTICOS, ...TIPOS, ...LEVA3 })) {
  const { pes, ...cabeca } = e, c = { ...ITENS_PADRAO, ...cabeca, ...tenis(pes) };
  if (cabeca.viseira) c['viseira-dourada'] = cabeca.viseira;
  if (cabeca.oculos) c['oculos-dourado'] = cabeca.oculos;
  CORPOS[corpo] = c;
  PASTAS[corpo] = cabeca.bone ? PASTA_ELITE : PASTA_DELA; // Capivara, Onça e Coelho: também boné, viseira e bandana feitos sobre a cabeça delas
}
export const itensDoCorpo = (corpo) => CORPOS[corpo] || ITENS_PADRAO;
// o modelo do tênis vem do carregador antigo (centralizado, comprimento 1); os outros, da pasta `padrao`
export const ehTenis = (id) => /^tenis-/.test(id);
const ARQUIVO = { 'viseira-dourada': 'viseira', 'oculos-dourado': 'oculos' };

export const arquivoDoItem = (id, corpo) => `/modelos/acessorios/padrao/${PASTAS[corpo]?.has(id) ? corpo + '/' : ''}${ARQUIVO[id] || OUTRA_COR[id] || id}.glb`;

// troca a cor do modelo pela textura do item; sem a textura (rede ruim), fica a cor do modelo original
export async function pintarItem(modelo, url) {
  const mapa = await new THREE.TextureLoader().loadAsync(url).catch(() => null);
  if (!mapa) return modelo;
  mapa.flipY = false; mapa.colorSpace = THREE.SRGBColorSpace; mapa.wrapS = mapa.wrapT = THREE.RepeatWrapping;
  modelo.traverse((o) => { if (o.isMesh) { o.material = o.material.clone(); o.material.map = mapa; } });
  return modelo;
}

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
      return OUTRA_COR[id] ? pintarItem(m, `/modelos/acessorios/padrao/${id}.webp`) : m;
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
