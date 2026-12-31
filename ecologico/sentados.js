// Quem está sentado: cada pessoa ganha um jeito (conversa com o vizinho, ouve, cotovelos nos joelhos, olha em volta, bate palma, mãos para trás).
// Movimentos nossos, feitos na conta (scripts/ecologico/orquestra.mjs sentados). O povo do parque continua decidindo quem aparece; aqui só se desenha,
// com a mesma pele e a mesma malha dele, para não gastar memória de novo.
import { carregarGente } from '../src/gente.js';
export const JEITOS = ['conta_e', 'conta_d', 'escuta_e', 'escuta_d', 'apoiado', 'vira', 'palmas', 'largado'];
const PARADO = 'sit_chair_idle_relaxed_01', sorte = (x, z, k = 0) => { const v = Math.sin(x * 12.9898 + z * 78.233 + k * 37.719) * 43758.5453; return v - Math.floor(v); };
// quem senta do lado de quem conversa: dupla até 1,15 m, na mesma altura; ninguém entra em duas duplas. `plateia` presta atenção no palco e não apoia a mão atrás
export function escolher(lista, plateia = () => false) {
  const J = lista.map(() => null), par = lista.map(() => -1);
  lista.forEach((p, i) => { if (par[i] >= 0) return; let q = -1, m = 1.15; lista.forEach((o, k) => { if (k <= i || par[k] >= 0 || Math.abs(o.y - p.y) > 0.2 || Math.cos(o.ang - p.ang) < 0.6) return; const d = Math.hypot(o.x - p.x, o.z - p.z); if (d < m) { m = d; q = k; } }); if (q < 0 || sorte(p.x, p.z) > (plateia(p) ? 0.3 : 0.8)) return;
    par[i] = q; par[q] = i; const lado = (o, a) => ((a.x - o.x) * Math.cos(o.ang) - (a.z - o.z) * Math.sin(o.ang) > 0 ? '_e' : '_d'), fala = sorte(p.x, p.z, 1) < 0.5; J[i] = (fala ? 'conta' : 'escuta') + lado(p, lista[q]); J[q] = (fala ? 'escuta' : 'conta') + lado(lista[q], p); });
  const solto = ['apoiado', 'vira', null, 'largado', 'apoiado', 'vira', 'palmas'], quieto = [null, 'vira', 'apoiado', null, 'palmas', 'apoiado']; let a = 0, b = 0;
  lista.forEach((p, i) => { if (!J[i]) J[i] = plateia(p) ? quieto[a++ % 6] : solto[b++ % 7]; if (J[i] === 'largado' && !p.degrau) J[i] = 'apoiado'; }); return { jeitos: J, par };
}
export async function variarSentados(povo, { nivel = 0, plateia } = {}) {
  const S = povo.parados.filter((p) => p.senta && p.clipe.endsWith(PARADO)), { jeitos, par } = escolher(S, plateia), quem = S.map((p, i) => ({ p, j: jeitos[i], par: par[i] })).filter((q) => q.j); if (!quem.length) return null;
  const G = await carregarGente('/modelos/torcida/', { ids: [...new Set(quem.map((q) => q.p.id))], max: 14, aniso: nivel > 1 ? 2 : 4, sombraLonge: nivel < 2, extras: '/ecologico/sentados.json', so: JEITOS.map((j) => 'senta_' + j) });
  // pele e malha emprestadas do povo: o que foi carregado em dobro é jogado fora antes de ir para a placa de vídeo
  const nome = (m) => m.material?.map?.image?.src?.split('/').pop(), dele = {}; povo.g.traverse((m) => { if (m.isInstancedMesh && m.geometry.attributes.aJunta) (dele[nome(m)] ||= []).push(m); });
  for (const p of Object.values(G.pessoas)) for (const l of p.lods) { const o = dele[nome(l)]?.find((m) => m.geometry.attributes.position.count === l.geometry.attributes.position.count); if (!o) continue; for (const k of ['position', 'normal', 'uv', 'aJunta', 'aPeso']) l.geometry.setAttribute(k, o.geometry.attributes[k]); l.geometry.setIndex(o.geometry.index); l.material.map = o.material.map; if (l.customDepthMaterial) l.customDepthMaterial.map = o.material.map; }
  const lista = quem.map(({ p, j, par: k }, i) => { const f = k >= 0 ? Math.min(S.indexOf(p), k) : i, q = { id: p.id, p, m: p.m, clipe: p.clipe[0] + '_senta_' + j, vel: k >= 0 ? 0.62 : 0.5 + sorte(p.x, p.z, 2) * 0.22, fase: f * 0.618 % 1, cor: p.cor }; p.id = ''; return q; }); // sem nome, o povo calcula o lugar e não desenha
  const antes = povo.atualizar; povo.atualizar = (dt, J, cam) => { for (const q of lista) q.p.det = null; antes(dt, J, cam); G.mostrar(lista.filter((q) => q.p.det !== null), (q) => q.p.det); for (const p of Object.values(G.pessoas)) for (const l of p.lods) l.visible = l.count > 0; };
  povo.g.add(G.grupo); povo.sentados = lista; return G;
}
