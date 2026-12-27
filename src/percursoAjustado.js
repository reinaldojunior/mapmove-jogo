// Percurso ajustado às ruas do OpenStreetMap (projeto de percursos, etapa 3). Padrão nas provas de PADRAO_AJUSTADO
// (Sorocaba desde 22/12/2026); nas outras, só com ?percurso=ajustado. Conta para recorde, ranking, fantasma e missões
// como qualquer corrida (os recordes de antes continuam).
//
// ?percurso=gps força o GPS do Portal e ?percurso=ajustado força o ajustado (fica lembrado neste aparelho)
//
// Ligado, cada distância que tiver public/percursos/<slug>.json usa o traçado do map matching (etapa 2) no lugar do
// GPS do Portal; a pista continua sendo a mesma PistaReal (mesma interface: em, projetar, total…) e o desenho das
// ruas continua o atual. Qualquer problema no arquivo (faltando, inválido, descontínuo) = aquela distância fica com o
// percurso de antes. O Portal não é alterado.
// O cache de travessas usa chave própria (sufixo "-ajustado"): as posições s dependem da pista.
export const CHAVE_MODO = 'mapmove-percurso';
export const SUFIXO = '-ajustado';

// provas em que o percurso ajustado (e o desenho das ruas do mapa) é o padrão
export const PADRAO_AJUSTADO = new Set(['9-maratona-sorocaba-novembro-azul-2026-11-21', 'corrida-da-virada-sp']);
// 'ajustado', 'gps' ou 'padrao' (nada escolhido: vale PADRAO_AJUSTADO). O parâmetro da URL vale e fica guardado; sem
// parâmetro, vale o guardado.
const guardado = () => { try { return globalThis.localStorage; } catch { return null; } }; // com os dados do site bloqueados, só ler `localStorage` já dá erro
export function modoPercurso(busca = globalThis.location?.search || '', armazenamento = guardado()) {
  const pedido = new URLSearchParams(busca).get('percurso');
  if (pedido === 'ajustado' || pedido === 'gps') {
    try { armazenamento?.setItem(CHAVE_MODO, pedido); } catch { /* sem storage */ }
    return pedido;
  }
  try { const g = armazenamento?.getItem(CHAVE_MODO); return g === 'gps' || g === 'ajustado' ? g : 'padrao'; } catch { return 'padrao'; }
}

// confere o percurso antes de usar: pontos válidos e sem buraco maior que `maxSalto` metros entre pontos seguidos
export function percursoValido(p, { maxSalto = 120 } = {}) {
  if (!Array.isArray(p) || p.length < 10) return false;
  const k = 111320 * Math.cos((p[0][0] * Math.PI) / 180);
  for (let i = 0; i < p.length; i++) {
    const q = p[i];
    if (!Array.isArray(q) || q.length < 3 || !q.every(Number.isFinite)) return false;
    if (i && Math.hypot((q[0] - p[i - 1][0]) * 110540, (q[1] - p[i - 1][1]) * k) > maxSalto) return false;
  }
  return true;
}

// devolve as distâncias com o percurso ajustado onde houver (o de antes fica em `percursoGps`); sem arquivo ou com
// erro, devolve as distâncias como vieram
export async function aplicarPercursoAjustado(slug, distancias, buscar = globalThis.fetch) {
  let dados;
  try {
    const r = await buscar(`/percursos/${slug}.json`);
    if (!r.ok) return distancias;
    dados = await r.json();
  } catch { return distancias; }
  return distancias.map((d) => {
    const a = dados?.distancias?.[d.rotulo];
    if (!a || !percursoValido(a.percurso)) return d;
    return { ...d, percurso: a.percurso, percursoGps: d.percurso,
      ajustado: { versao: dados.versao, kmGeometrico: a.kmGeometrico, kmOficial: a.kmOficial, fallbackKm: a.fallbackKm || [] } };
  });
}

// janela de projeção da PistaReal no percurso ajustado (ver PistaReal): o corredor anda menos de 1 m por quadro
// opções da pista no percurso ajustado: janela curta da projeção e, em `contraMax`, até que distância passagens em
// sentidos contrários viram uma linha só (6 m: mesma rua, sim; as duas pistas de uma avenida dupla, não); em
// `colaMax`/`rampa`, a segunda passagem só cola onde já está em cima da primeira (até 0,5 m) e sem arrastar os vizinhos:
// o traçado ajustado já põe as duas passagens na mesma linha central, e colar mais longe criava curvinhas nas retas
// onde a primeira passagem faz uma curva e a segunda segue reto (21K de Indaiatuba, saída da 2ª volta)
// `altitudePronta`: a altitude do arquivo já é uma por lugar (média das passagens perto), o jogo não suaviza de novo
export const JANELA = { atras: 15, frente: 15, contraMax: 6, colaMax: 0.5, rampa: 0, minTrecho: 0, altitudePronta: true };

// sufixo da chave local das travessas da distância
export const usaAjustado = (modo, slug) => modo === 'ajustado' || (modo === 'padrao' && PADRAO_AJUSTADO.has(slug));
export const usaRuasOSM = (modo, slug) => modo === 'osm' || (modo === 'padrao' && PADRAO_AJUSTADO.has(slug));
export const sufixo = (d) => (d?.ajustado ? SUFIXO : '');

// ─── desenho das ruas do mapa (etapa 4; padrão nas provas de PADRAO_AJUSTADO) ─
// ?ruas=osm força, ?ruas=atual desliga (lembrado no aparelho); sem escolha, 'padrao'. Só vale junto com o percurso ajustado. Sem arquivo
// public/ruas/<slug>.json válido para a distância, o desenho fica o de sempre.
export const CHAVE_RUAS = 'mapmove-ruas';
export function modoRuas(busca = globalThis.location?.search || '', armazenamento = guardado()) {
  const pedido = new URLSearchParams(busca).get('ruas');
  if (pedido === 'osm' || pedido === 'atual') {
    try { armazenamento?.setItem(CHAVE_RUAS, pedido); } catch { /* sem storage */ }
    return pedido;
  }
  try { const g = armazenamento?.getItem(CHAVE_RUAS); return g === 'osm' || g === 'atual' ? g : 'padrao'; } catch { return 'padrao'; }
}

// anexa `ruas` às distâncias com percurso ajustado, se o arquivo for da mesma versão do percurso e da mesma origem
export async function aplicarRuasOSM(slug, distancias, buscar = globalThis.fetch) {
  if (!distancias.some((d) => d.ajustado)) return distancias;
  let dados;
  try {
    const r = await buscar(`/ruas/${slug}.json`);
    if (!r.ok) return distancias;
    dados = await r.json();
  } catch { return distancias; }
  return distancias.map((d) => {
    const r = dados?.distancias?.[d.rotulo];
    const p0 = d.percurso?.[0];
    if (!d.ajustado || !r || dados.percurso !== d.ajustado.versao || !p0 || Math.abs(p0[0] - r.origem[0]) > 1e-7 || Math.abs(p0[1] - r.origem[1]) > 1e-7) return d;
    if (!Array.isArray(r.ramos) || !r.ramos.length || !Number.isFinite(r.pistaTotal)) return d;
    return { ...d, ruas: r };
  });
}
