// Corrida Rústica de Indaiatuba (prova na terra): onde fica cada elemento da fazenda e as contas puras deles
// (posição por coordenada, superfície do chão, desvio do pelotão, trator, galinhas e quero-quero).
// Sem Three.js; testado em test/fazenda.test.js. Especificação: docs/percursos/rustica/DESIGN.md.

// [tipo, lat, lon, fração da distância no GPS, lado (-1 = E, +1 = D), extra]
// lado: de onde o bicho/trator sai ou onde o cenário fica. As coordenadas são do próprio traçado do GPS do Portal.
export const FAZENDA_RUSTICA = {
  '6K': [
    ['cavaleiros', -23.06294, -47.26413, 0.048, -1],
    ['queroquero', -23.06295, -47.26712, 0.097, -1],
    ['lama', -23.06273, -47.27050, 0.152, -1],
    ['galinhas', -23.06227, -47.27239, 0.184, -1],
    ['cavaleiros', -23.06152, -47.27550, 0.236, -1],
    ['queroquero', -23.06094, -47.27856, 0.287, -1],
    ['trator', -23.06092, -47.27982, 0.307, -1], // J2: carreador de 465 m
    ['vaca', -23.06199, -47.28198, 0.348, -1],
    ['trator', -23.06319, -47.28335, 0.378, -1], // J3
    ['cavaleiros', -23.06417, -47.28481, 0.408, -1],
    ['lama', -23.06482, -47.28583, 0.428, 1],
    ['lama', -23.06665, -47.28748, 0.488, -1],
    ['vaca', -23.06644, -47.28049, 0.630, -1],
    ['lama', -23.06401, -47.27773, 0.697, 1],
    ['trator', -23.06207, -47.27697, 0.733, -1], // J6
    ['cavaleiros', -23.06209, -47.27266, 0.816, -1],
    ['galinhas', -23.06240, -47.27124, 0.840, -1],
    ['cavaleiros', -23.06276, -47.26933, 0.872, -1],
    ['queroquero', -23.06282, -47.26836, 0.887, -1],
    ['lama', -23.06271, -47.26690, 0.911, -1]
  ],
  '10K': [
    ['cavaleiros', -23.06290, -47.26422, 0.030, -1],
    ['queroquero', -23.06295, -47.26713, 0.060, -1],
    ['lama', -23.06274, -47.27050, 0.095, -1],
    ['galinhas', -23.06228, -47.27239, 0.115, -1],
    ['cavaleiros', -23.06151, -47.27550, 0.148, -1],
    ['trator', -23.06125, -47.27668, 0.160, -1, { x: true }], // J7: encruzilhada em X (carreador dos dois lados)
    ['queroquero', -23.06092, -47.27856, 0.180, -1],
    ['vaca', -23.06200, -47.28196, 0.218, -1],
    ['trator', -23.06322, -47.28331, 0.237, -1], // J3
    ['cavaleiros', -23.06427, -47.28474, 0.256, -1],
    ['lama', -23.06507, -47.28580, 0.270, 1],
    ['lama', -23.06668, -47.28755, 0.308, -1],
    ['trator', -23.06810, -47.27979, 0.405, 1], // J8: bifurcação à direita
    ['lama', -23.06958, -47.27884, 0.425, 1],
    ['ponte', -23.06958, -47.27807, 0.464, 0],
    ['trator', -23.06327, -47.27636, 0.595, -1], // Jd
    ['vaca', -23.06288, -47.27370, 0.629, -1],
    ['lama', -23.06394, -47.27239, 0.647, 1],
    ['trator', -23.06427, -47.27111, 0.661, -1], // J11
    ['galinhas', -23.06530, -47.26923, 0.689, 1],
    ['queroquero', -23.06436, -47.26710, 0.789, 1],
    ['vaca', -23.06331, -47.27008, 0.824, -1, { bezerro: true }],
    ['cavaleiros', -23.06209, -47.27266, 0.884, -1],
    ['galinhas', -23.06241, -47.27124, 0.899, -1],
    ['cavaleiros', -23.06287, -47.26929, 0.919, -1],
    ['lama', -23.06277, -47.26687, 0.944, -1]
  ],
  // torres da LT Ramal Morada do Sol (138 kV) no OSM
  torres: [[-23.0672842, -47.2647158], [-23.0649584, -47.2648694], [-23.0633124, -47.2655708], [-23.0622546, -47.2659818],
    [-23.0609790, -47.2639354], [-23.0583132, -47.2596186]],
  placaRota: [-23.063480, -47.284006] // guidepost da Rota dos Cavaleiros (OSM 13825208612)
};

// elementos que contam para o espaço mínimo entre si e para os obstáculos sorteados (os cavaleiros ficam fora da pista)
export const DE_JOGO = new Set(['lama', 'trator', 'vaca', 'queroquero', 'galinhas', 'ponte']);
export const PONTE = { comp: 12, meia: 6, guarda: 3.75 };

// s de um elemento: a passagem do percurso perto da coordenada (até `raio` m) cujo s é o mais perto da fração da
// distância. O s do jogo é ~2% menor que o do GPS, e nas idas e voltas a mesma coordenada tem duas passagens
export function pontoDaFazenda(pista, lat, lon, fracao, raio = 25) {
  const qs = pista.passagensPerto(lat, lon, raio);
  if (!qs.length) return null;
  const alvo = fracao * pista.total;
  return qs.reduce((a, b) => (Math.abs(b.s - alvo) < Math.abs(a.s - alvo) ? b : a));
}

// lista dos elementos de uma distância, ordenada por s: [{ tipo, s, lado, extra, lat, lon }]. Elemento a menos de
// 40 m de um posto de água é pulado (não muda de lugar); fica na lista com `pulado: 'posto'` para conferência
export function elementosDaFazenda(pista, cfg, rotulo, { postos = [] } = {}) {
  const lista = [];
  for (const [tipo, lat, lon, fracao, lado, extra = {}] of cfg?.[rotulo] || []) {
    const q = pontoDaFazenda(pista, lat, lon, fracao);
    if (!q) continue;
    const el = { tipo, s: q.s, lado, extra, lat, lon, fracao };
    if (tipo !== 'cavaleiros' && tipo !== 'ponte' && postos.some((p) => Math.abs(p.s - q.s) < 40)) el.pulado = 'posto';
    lista.push(el);
  }
  return lista.sort((a, b) => a.s - b.s);
}

// nenhum obstáculo sorteado a menos de `margem` m de um elemento de jogo fixo (nem a 40 m da ponte)
export function livreDeFixos(lista, s, margem = 60) {
  return !lista.some((el) => !el.pulado && DE_JOGO.has(el.tipo) && Math.abs(el.s - s) < (el.tipo === 'ponte' ? Math.max(margem, 40 + PONTE.meia) : margem));
}

// trechos [s0, s1] do percurso sobre a rodovia (via `primary` do mapa a menos de `raio` m do eixo, por pelo menos
// `min` m). `vias` no formato de osm.vias: [{ tipo, pontos: [[lat, lon], ...] }]
export function trechosDeAsfalto(pista, vias, { raio = 6, min = 30, passo = 5 } = {}) {
  const segs = [];
  for (const v of vias || []) {
    if (v.tipo !== 'primary') continue;
    const pts = v.pontos.map(([la, lo]) => pista.paraLocal(la, lo));
    for (let k = 0; k < pts.length - 1; k++) segs.push([pts[k].x, pts[k].z, pts[k + 1].x, pts[k + 1].z]);
  }
  if (!segs.length) return [];
  const perto = (x, z) => segs.some(([ax, az, bx, bz]) => {
    const dx = bx - ax, dz = bz - az, t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1)));
    return Math.hypot(x - ax - dx * t, z - az - dz * t) < raio;
  });
  const out = [];
  let ini = null;
  for (let s = 0; s <= pista.total; s += passo) {
    const q = pista.em(s), dentro = perto(q.x, q.z);
    if (dentro && ini == null) ini = s;
    if ((!dentro || s + passo > pista.total) && ini != null) {
      const fim = dentro ? s : s - passo;
      if (fim - ini >= min) out.push([ini, fim]);
      ini = null;
    }
  }
  return out;
}

// superfície do chão em (s, d): 'madeira' na ponte, 'asfalto' na rodovia, 'terra' na estrada, 'capim' fora dela
export function superficieEm(s, d = 0, { ponte = [], asfalto = [], meiaRua = 4 } = {}) {
  if (Math.abs(d) > meiaRua) return 'capim';
  if (ponte.some(([a, b]) => s >= a && s <= b)) return 'madeira';
  if (asfalto.some(([a, b]) => s >= a && s <= b)) return 'asfalto';
  return 'terra';
}

// pelotão abre espaço para um obstáculo à frente (poça, vaca, trator, cavalo batedor): quem ia passar por ele vai para
// o lado com espaço até ±3,4 m (mesmo jeito do carro desgovernado). `atras`: também quem está até essa distância
// depois dele (o cavalo do batedor anda, e o pelotão o alcança por trás)
export function desviarPelotao(pelotao, e, { antes, meia, atras = 0 }, dt, lim = 3.4) {
  for (const c of pelotao) {
    const ds = e.s - c.s;
    if (ds <= -atras || ds >= antes || Math.abs(c.d - e.d) >= meia + 0.6) continue;
    let lado = c.d >= e.d ? 1 : -1;
    if (Math.abs(e.d + lado * (meia + 0.9)) > lim) lado = -lado; // sem espaço desse lado: vai para o outro
    c.alvoD = Math.max(-lim, Math.min(lim, e.d + lado * (meia + 0.9)));
    c.d = Math.max(-lim - 0.2, Math.min(lim + 0.2, c.d + lado * 4 * dt));
  }
}

// cavaleiro batedor: em que d ele passa pelos obstáculos parados na estrada (vaca, bezerro, poça, trator na pista).
// `obst` = [{ s, d, meia }] (meia = metade da largura no sentido de d). Fica em `base` se der; senão, o primeiro d da
// lista com `margem` m livres de todos os obstáculos entre `atras` m atrás e `frente` m à frente de `s`; se nenhum
// tiver, o que fica mais longe deles (vaca de um lado e bezerro do outro: passa no meio)
export const BATEDOR = { base: 1.2, margem: 1.2, atras: 4, frente: 18, candidatos: [1.2, 2.6, -1.2, -2.6, 3.1, -3.1, 0] };
export function dDoBatedor(obst, s, { base = BATEDOR.base, margem = BATEDOR.margem, atras = BATEDOR.atras, frente = BATEDOR.frente } = {}) {
  const perto = obst.filter((o) => o.s > s - atras && o.s < s + frente);
  if (!perto.length) return base;
  const folga = (d) => Math.min(...perto.map((o) => Math.abs(d - o.d) - o.meia));
  const cands = [base, ...BATEDOR.candidatos];
  return cands.find((d) => folga(d) > margem) ?? cands.reduce((a, b) => (folga(b) > folga(a) ? b : a));
}

// gatilhos por tempo: quanto falta (s) para o corredor chegar em `sAlvo` andando a `vMundo` m/s
export const tempoAte = (sAlvo, sCorredor, vMundo) => (sAlvo - sCorredor) / Math.max(vMundo, 4);

// trator: parado no carreador a 12 m do eixo, sai `TRATOR.arranca` s antes do corredor chegar e cruza devagar,
// chegando ao meio da faixa do lado de onde veio (d = lado × 1,2) quando o corredor passa
export const TRATOR = { v: 2.4, d0: 12, dChegada: 1.2, dFim: 14, larg: 3.9, prof: 2.1, h: 2.9 };
TRATOR.arranca = (TRATOR.d0 - TRATOR.dChegada) / TRATOR.v; // 4,5 s
export function dTrator(lado, tAndando) {
  const d = lado * TRATOR.d0 - lado * TRATOR.v * Math.max(0, tAndando);
  return lado > 0 ? Math.max(-TRATOR.dFim, d) : Math.min(TRATOR.dFim, d);
}

// galinhas-d'angola: esperam no capim em d = lado × 7,5 e cruzam em fila a 3,2 m/s, cada uma 0,22 s depois da outra;
// a líder sai 2,6 s antes do corredor chegar. Param em d = −lado × 9
export const GALINHAS = { d0: 7.5, v: 3.2, atraso: 0.22, sai: 2.6, dFim: 9, larg: 0.45, prof: 0.6, h: 0.55, perda: 0.6 };
export function dGalinha(lado, k, tDesdeSaida) {
  const t = Math.max(0, tDesdeSaida - k * GALINHAS.atraso);
  const d = lado * GALINHAS.d0 - lado * GALINHAS.v * t;
  return lado > 0 ? Math.max(-GALINHAS.dFim, d) : Math.min(GALINHAS.dFim, d);
}

// quero-quero: com o corredor a 2 m do ninho, persegue 1,8 s (ou até 40 m do ninho) correndo colado ao lado do pé
// (0,9 m à frente e 1 m para o lado do ninho). A 3,2 m atrás, como no DESIGN.md, ele fica fora da câmera; atrás do
// calcanhar fica embaixo do aviso "Corre!", no pé da tela. Devolve se ainda persegue
export const QUERO = { dNinho: 6, dEspera: 5, tempo: 1.8, longe: 40, atras: -0.9, lado: 1.0, alturaMax: 0.55, susto: 1.05, pontos: 15 };
export const quero = (tPerseguindo, sCorredor, sNinho) => tPerseguindo < QUERO.tempo && sCorredor - sNinho < QUERO.longe;

// lama: de quanto a velocidade cai ao entrar na poça (sem freio, freando ou no ar)
export const LAMA = { perda: 0.6, perdaFreando: 0.92, comp: 4.5, larg: 2.8, dCentro: 0.9 };
export function efeitoLama({ noAr = false, freando = false } = {}) {
  if (noAr) return 1;
  return freando ? LAMA.perdaFreando : LAMA.perda;
}
