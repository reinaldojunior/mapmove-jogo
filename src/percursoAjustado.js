// Percurso ajustado às ruas do OpenStreetMap (projeto de percursos, etapa 3) — MODO DE TESTE, desligado por padrão.
//
// Liga:    abrir o jogo com ?percurso=ajustado (fica lembrado neste aparelho)
// Desliga: abrir com ?percurso=gps (volta ao sistema anterior; nada é apagado)
//
// Ligado, cada distância que tiver public/percursos/<slug>.json usa o traçado do map matching (etapa 2) no lugar do
// GPS do Portal; a pista continua sendo a mesma PistaReal (mesma interface: em, projetar, total…) e o desenho das
// ruas continua o atual. Qualquer problema no arquivo (faltando, inválido, descontínuo) = aquela distância fica com o
// percurso de antes. O Portal não é alterado.
// Para não misturar resultados: recordes locais e cache de travessas usam chaves próprias (sufixo "-ajustado"), e a
// corrida não vai para o ranking nem grava desafio fantasma enquanto o modo de teste estiver ligado.
export const CHAVE_MODO = 'mapmove-percurso';
export const SUFIXO = '-ajustado';

// 'ajustado' ou 'gps' (padrão). O parâmetro da URL vale e fica guardado; sem parâmetro, vale o guardado.
export function modoPercurso(busca = globalThis.location?.search || '', armazenamento = globalThis.localStorage) {
  const pedido = new URLSearchParams(busca).get('percurso');
  if (pedido === 'ajustado' || pedido === 'gps') {
    try { armazenamento?.setItem(CHAVE_MODO, pedido); } catch { /* sem storage */ }
    return pedido;
  }
  try { return armazenamento?.getItem(CHAVE_MODO) === 'ajustado' ? 'ajustado' : 'gps'; } catch { return 'gps'; }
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

// sufixo das chaves locais (recorde, travessas) da distância
export const sufixo = (d) => (d?.ajustado ? SUFIXO : '');

// ─── desenho das ruas do mapa (etapa 4, modo de teste) ───────────────────────
// ?ruas=osm liga (lembrado no aparelho), ?ruas=atual desliga. Só vale junto com o percurso ajustado. Sem arquivo
// public/ruas/<slug>.json válido para a distância, o desenho fica o de sempre.
export const CHAVE_RUAS = 'mapmove-ruas';
export function modoRuas(busca = globalThis.location?.search || '', armazenamento = globalThis.localStorage) {
  const pedido = new URLSearchParams(busca).get('ruas');
  if (pedido === 'osm' || pedido === 'atual') {
    try { armazenamento?.setItem(CHAVE_RUAS, pedido); } catch { /* sem storage */ }
    return pedido;
  }
  try { return armazenamento?.getItem(CHAVE_RUAS) === 'osm' ? 'osm' : 'atual'; } catch { return 'atual'; }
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
