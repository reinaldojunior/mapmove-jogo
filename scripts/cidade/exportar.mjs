// Piloto de São Paulo (docs/graficos/arquitetura-final-piloto.md): ponte entre o jogo e os geradores.
//   node scripts/cidade/exportar.mjs pista <saida.json>   a linha da pista como o jogo a desenha (só leitura), no plano do
//                                                         piloto: rua (±4 m) e limite da calçada (±7,6 m)
//   node scripts/cidade/exportar.mjs glb <entrada.json> <pasta>   grava os blocos em GLB e o indice.json
//   node scripts/cidade/exportar.mjs theatro <entrada.json> <saida.glb>   modelo do Theatro (scripts/cidade/theatro.py), com
//                                                         compressão meshopt (npm i --no-save meshoptimizer; só na geração)
// O percurso NUNCA é escrito aqui: a cidade se adapta à pista, não o contrário.
import fs from 'node:fs';
import path from 'node:path';
import { PistaReal } from '../../src/pista.js';
import { amostrasDoPercurso, planoFita } from '../../src/faixas.js';
import { JANELA as JANELA_AJUSTADO } from '../../src/percursoAjustado.js';
import { MEIA_RUA, LIMITE_CALCADA } from '../../src/regras.js';

export const SLUG = 'corrida-da-virada-sp';
export const ORIGEM = [-23.5455, -46.6388]; // origem do plano do piloto (lat, lng): frente do Theatro Municipal
const INICIO = [-23.5444, -46.6384], FIM = [-23.5475, -46.6399]; // os 450 m autorizados
const [modo, a, b] = process.argv.slice(2);

function exportarPista(saida) {
  const d = Object.values(JSON.parse(fs.readFileSync(`public/percursos/${SLUG}.json`)).distancias)[0];
  const pista = new PistaReal(d.percurso, { exagero: 0, janela: JANELA_AJUSTADO });
  const O = pista.paraLocal(...ORIGEM), s0 = pista.localizar(...INICIO).s, s1 = pista.localizar(...FIM).s;
  const amostras = amostrasDoPercurso(pista, { ateFim: true }).filter((q) => q.s >= s0 - 260 && q.s <= s1 + 260);
  const faixa = (d0, d1) => {
    const { xz, ativo } = planoFita(amostras, d0, d1), q = [];
    for (let i = 0; i < amostras.length - 1; i++) if (ativo[i]) {
      const A = i * 4, B = A + 4;
      q.push([[xz[A], xz[A + 1]], [xz[A + 2], xz[A + 3]], [xz[B + 2], xz[B + 3]], [xz[B], xz[B + 1]]].map(([x, z]) => [+(x - O.x).toFixed(3), +(z - O.z).toFixed(3)]));
    }
    return q;
  };
  const kx = pista.paraLocal(ORIGEM[0], ORIGEM[1] + 1).x - O.x, kz = pista.paraLocal(ORIGEM[0] + 1, ORIGEM[1]).z - O.z;
  fs.writeFileSync(saida, JSON.stringify({ origem: ORIGEM, kx, kz, s0, s1, total: pista.total, limite: LIMITE_CALCADA,
    eixo: amostras.map((q) => [+(q.x - O.x).toFixed(3), +(q.z - O.z).toFixed(3), q.s]),
    eixoFino: Array.from({ length: Math.ceil((amostras.at(-1).s - amostras[0].s) / 0.25) }, (_, i) => { const q = pista.em(amostras[0].s + i * 0.25); return [+(q.x - O.x).toFixed(3), +(q.z - O.z).toFixed(3)]; }),
    rua: faixa(-MEIA_RUA, MEIA_RUA), calcadaE: faixa(-LIMITE_CALCADA, -MEIA_RUA), calcadaD: faixa(MEIA_RUA, LIMITE_CALCADA) }));
  console.log(`pista: ${Math.round(s0)}–${Math.round(s1)} m, ${amostras.length} amostras → ${saida}`);
}

// entrada (de scripts/cidade/entorno.py): { blocos: [{ nome, n, centro, idx, pos, nor, uv, cor, info }], indice }
// cada bloco vira um GLB com um desenho só: POSITION (x, altura sobre o piso, z em cm a partir do centro), NORMAL,
// TEXCOORD_0 (cm), COLOR_0, _INFO (camada do material, prédio: 0 = segue o chão; k = assenta no prédio k do indice.json)
function gravarBlocos(entrada, pasta) {
  const { blocos, indice } = JSON.parse(fs.readFileSync(entrada));
  fs.mkdirSync(pasta, { recursive: true });
  for (const f of fs.readdirSync(pasta)) if (/^bloco-.*\.glb$/.test(f)) fs.unlinkSync(path.join(pasta, f));
  let total = 0;
  indice.blocos = blocos.map((bl) => {
    const partes = [], vistas = [], acessos = []; let ini = 0;
    const por = (buf, alvo, acesso) => {
      const folga = (4 - (buf.length % 4)) % 4; const { passo, ...ac } = acesso; vistas.push({ buffer: 0, byteOffset: ini, byteLength: buf.length, target: alvo, ...(passo ? { byteStride: passo } : {}) });
      acessos.push({ bufferView: vistas.length - 1, ...ac }); partes.push(buf, Buffer.alloc(folga)); ini += buf.length + folga; return acessos.length - 1;
    };
    const f32 = (b) => Buffer.from(b, 'base64'), P = new Int16Array(new Uint8Array(f32(bl.pos)).buffer), mn = [1e9, 1e9, 1e9], mx = [-1e9, -1e9, -1e9];
    for (let i = 0; i < P.length; i++) { const e = i % 4; if (e === 3) continue; mn[e] = Math.min(mn[e], P[i]); mx[e] = Math.max(mx[e], P[i]); }
    const I = new Uint32Array(new Uint8Array(f32(bl.idx)).buffer), curto = bl.n < 65535, idx = curto ? Buffer.from(Uint16Array.from(I).buffer) : Buffer.from(I.buffer);
    const attributes = {
      POSITION: por(f32(bl.pos), 34962, { passo: 8, componentType: 5122, count: bl.n, type: 'VEC3', min: mn, max: mx }),
      NORMAL: por(f32(bl.nor), 34962, { passo: 4, componentType: 5120, normalized: true, count: bl.n, type: 'VEC3' }),
      TEXCOORD_0: por(f32(bl.uv), 34962, { componentType: 5122, count: bl.n, type: 'VEC2' }),
      COLOR_0: por(f32(bl.cor), 34962, { componentType: 5121, normalized: true, count: bl.n, type: 'VEC4' }),
      _INFO: por(f32(bl.info), 34962, { componentType: 5123, count: bl.n, type: 'VEC2' })
    };
    const indices = por(idx, 34963, { componentType: curto ? 5123 : 5125, count: I.length, type: 'SCALAR' });
    const json = Buffer.from(JSON.stringify({ asset: { version: '2.0', generator: 'scripts/cidade/exportar.mjs', copyright: 'Dados do mapa: © colaboradores do OpenStreetMap (ODbL)' },
      extensionsUsed: ['KHR_mesh_quantization'], extensionsRequired: ['KHR_mesh_quantization'], scene: 0, scenes: [{ nodes: [0] }], nodes: [{ mesh: 0, name: bl.nome }], meshes: [{ primitives: [{ attributes, indices }] }], buffers: [{ byteLength: ini }], bufferViews: vistas, accessors: acessos }));
    const js = Buffer.concat([json, Buffer.alloc((4 - (json.length % 4)) % 4, 32)]), bin = Buffer.concat(partes);
    const cab = Buffer.alloc(20), cb = Buffer.alloc(8);
    cab.writeUInt32LE(0x46546c67, 0); cab.writeUInt32LE(2, 4); cab.writeUInt32LE(28 + js.length + bin.length, 8); cab.writeUInt32LE(js.length, 12); cab.writeUInt32LE(0x4e4f534a, 16);
    cb.writeUInt32LE(bin.length, 0); cb.writeUInt32LE(0x004e4942, 4);
    const glb = Buffer.concat([cab, js, cb, bin]); total += glb.length;
    fs.writeFileSync(path.join(pasta, `bloco-${bl.nome}.glb`), glb);
    return { arquivo: `bloco-${bl.nome}.glb`, centro: bl.centro, triangulos: I.length / 3 };
  });
  fs.writeFileSync(path.join(pasta, 'indice.json'), JSON.stringify(indice));
  console.log(`${blocos.length} blocos, ${indice.blocos.reduce((t, q) => t + q.triangulos, 0)} triângulos, ${(total / 1024).toFixed(0)} KB (sem compressão)`);
}

// um GLB com um desenho só: posições em 0,5 cm no plano do prédio (x = largura, y = altura, z = -profundidade), e em extras a
// faixa de triângulos de cada lado e de cada nível de detalhe. O jogo usa os números como estão, sem converter
async function gravarTheatro(entrada, saida) {
  const { MeshoptEncoder: E } = await import(process.env.MESHOPT || 'meshoptimizer'); await E.ready;
  const d = JSON.parse(fs.readFileSync(entrada)), b = (s) => new Uint8Array(Buffer.from(s, 'base64')), P = new Int16Array(b(d.pos).buffer), mn = [1e9, 1e9, 1e9], mx = [-1e9, -1e9, -1e9];
  P.forEach((v, i) => { const e = i % 4; if (e < 3) { mn[e] = Math.min(mn[e], v); mx[e] = Math.max(mx[e], v); } });
  const vistas = [], acessos = [], partes = []; let ini = 0, cheio = 0;
  const por = (dado, passo, qtd, modo_, alvo, acesso) => {
    const c = modo_ === 'TRIANGLES' ? E.encodeIndexBuffer(dado, qtd, 4) : E.encodeVertexBuffer(dado, qtd, passo), folga = (4 - (c.length % 4)) % 4;
    vistas.push({ buffer: 1, byteOffset: cheio, byteLength: dado.length, ...(modo_ === 'TRIANGLES' ? {} : { byteStride: passo }), target: alvo, extensions: { EXT_meshopt_compression: { buffer: 0, byteOffset: ini, byteLength: c.length, byteStride: passo, count: qtd, mode: modo_ } } });
    partes.push(Buffer.from(c), Buffer.alloc(folga)); ini += c.length + folga; cheio += dado.length; acessos.push({ bufferView: vistas.length - 1, count: qtd, ...acesso }); return acessos.length - 1;
  };
  const A = 'ATTRIBUTES', attributes = {
    POSITION: por(b(d.pos), 8, d.n, A, 34962, { componentType: 5122, type: 'VEC3', min: mn, max: mx }), NORMAL: por(b(d.nor), 4, d.n, A, 34962, { componentType: 5120, normalized: true, type: 'VEC3' }),
    TEXCOORD_0: por(b(d.uv), 4, d.n, A, 34962, { componentType: 5122, type: 'VEC2' }), COLOR_0: por(b(d.cor), 4, d.n, A, 34962, { componentType: 5121, normalized: true, type: 'VEC4' }), _CAMADA: por(b(d.cam), 4, d.n, A, 34962, { componentType: 5121, type: 'SCALAR' }) };
  const I = b(d.idx), indices = por(I, 4, I.length / 4, 'TRIANGLES', 34963, { componentType: 5125, type: 'SCALAR' }), ext = ['KHR_mesh_quantization', 'EXT_meshopt_compression'];
  const json = Buffer.from(JSON.stringify({ asset: { version: '2.0', generator: 'scripts/cidade/theatro.py', copyright: 'Modelo próprio. Planta: © colaboradores do OpenStreetMap (ODbL)' }, extensionsUsed: ext, extensionsRequired: ext, scene: 0, scenes: [{ nodes: [0] }], nodes: [{ mesh: 0, name: 'theatro' }],
    meshes: [{ primitives: [{ attributes, indices }], extras: { faixas: d.faixas, porMetro: 200 } }], buffers: [{ byteLength: ini }, { byteLength: cheio, extensions: { EXT_meshopt_compression: { fallback: true } } }], bufferViews: vistas, accessors: acessos }));
  const js = Buffer.concat([json, Buffer.alloc((4 - (json.length % 4)) % 4, 32)]), cab = Buffer.alloc(20), cb = Buffer.alloc(8);
  cab.writeUInt32LE(0x46546c67, 0); cab.writeUInt32LE(2, 4); cab.writeUInt32LE(28 + js.length + ini, 8); cab.writeUInt32LE(js.length, 12); cab.writeUInt32LE(0x4e4f534a, 16); cb.writeUInt32LE(ini, 0); cb.writeUInt32LE(0x004e4942, 4);
  fs.writeFileSync(saida, Buffer.concat([cab, js, cb, ...partes])); console.log(`theatro: ${d.n} vértices, ${(ini / 1024).toFixed(0)} KB (sem compressão seriam ${(cheio / 1024).toFixed(0)} KB)`);
}

if (modo === 'theatro') await gravarTheatro(a, b);
else if (modo === 'pista') exportarPista(a);
else if (modo === 'glb') gravarBlocos(a, b);
