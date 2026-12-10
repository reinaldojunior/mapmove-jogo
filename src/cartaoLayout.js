// Contas do cartão de compartilhar (sem DOM): enquadramento do percurso, marcos de km, altimetria e textos.

export const LARGURA = 1080, ALTURA = 1350;

// as duas cores do traçado aprovadas (o resto da arte é igual)
export const CORES = {
  amarelo: { nome: 'Amarelo', traco: '#ffd21f', brilho: 'rgba(255, 210, 31, 0.38)', glow: 'rgba(255, 210, 31, 0.28)', meio: '#ffb800', miolo: '#ffe36a', nucleo: '#fffbe0', perfil: '#ffd21f', perfilRgb: '255, 210, 31', ruas: '91, 134, 240', ruaOp: 1 },
  azul: { nome: 'Neon azul', traco: '#4fc3ff', brilho: 'rgba(79, 195, 255, 0.55)', glow: 'rgba(30, 155, 255, 0.22)', glow2: 'rgba(30, 155, 255, 0.55)', meio: '#36b4ff', nucleo: '#eafaff', perfil: '#4fc3ff', perfilRgb: '79, 195, 255', ruas: '61, 99, 200', ruaOp: 0.7 }
};

// modelos de arte que o jogador escolhe; cores = usa a cor do traçado (amarelo / neon azul)
export const MODELOS = {
  mapa: { nome: 'Mapa e atleta', cores: true },
  chegada: { nome: 'Chegada', cores: true },
  percurso: { nome: 'Só o percurso', cores: true },
  medalha: { nome: 'Medalha', cores: false }
};
export const modeloValido = (m) => (Object.hasOwn(MODELOS, m) ? m : 'mapa');

// área onde o percurso é desenhado, centro de quem corre (o traçado fica atrás dele) e limites da arte
export const CAIXA_MAPA = [60, 170, 960, 700]; // x, y, largura, altura
export const CENTRO_HEROI = [540, 500];
export const LIMITES_MAPA = [60, 170, 1020, 870]; // contém a caixa: o traçado encaixado nunca passa daqui

const girar = (giro) => { const c = Math.cos(giro), s = Math.sin(giro); return ([a, b]) => [a * c - b * s, a * s + b * c]; };

// giro que deixa o percurso o maior possível dentro da caixa (o mapa pode girar: o que vale é o desenho caber bem)
export function melhorGiro(pts, w, h, passo = 0.02) {
  const amostra = pts.length > 600 ? pts.filter((_, i) => i % Math.ceil(pts.length / 600) === 0) : pts;
  let melhor = { giro: 0, k: 0 };
  for (let g = -Math.PI / 2; g < Math.PI / 2; g += passo) {
    const r = amostra.map(girar(g));
    let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
    for (const [x, y] of r) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    const k = Math.min(w / Math.max(x1 - x0, 1e-6), h / Math.max(y1 - y0, 1e-6));
    if (k > melhor.k) melhor = { giro: g, k };
  }
  return melhor;
}

// projeção do percurso (metros) para o cartão: gira, encaixa na caixa e leva o centro do traçado para trás de quem
// corre, sem deixar nenhum ponto sair dos limites
export function projecaoDoPercurso(pts, { caixa = CAIXA_MAPA, centro = CENTRO_HEROI, limites = LIMITES_MAPA } = {}) {
  const [bx, by, bw, bh] = caixa;
  const { giro } = melhorGiro(pts, bw, bh);
  const rot = girar(giro);
  const r = pts.map(rot);
  let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
  for (const [x, y] of r) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  const k = Math.min(bw / Math.max(x1 - x0, 1e-6), bh / Math.max(y1 - y0, 1e-6));
  const ox = bx + (bw - (x1 - x0) * k) / 2, oy = by + (bh - (y1 - y0) * k) / 2;
  const base = ([a, b]) => [ox + (a - x0) * k, oy + (b - y0) * k];
  const proj = r.map(base);
  let sx = 0, sy = 0, px0 = Infinity, px1 = -Infinity, py0 = Infinity, py1 = -Infinity;
  for (const [x, y] of proj) { sx += x; sy += y; if (x < px0) px0 = x; if (x > px1) px1 = x; if (y < py0) py0 = y; if (y > py1) py1 = y; }
  const lim = (v, a, b) => (a > b ? (a + b) / 2 : Math.max(a, Math.min(b, v)));
  const dx = lim(centro[0] - sx / proj.length, limites[0] - px0, limites[2] - px1);
  const dy = lim(centro[1] - sy / proj.length, limites[1] - py0, limites[3] - py1);
  const f = (p) => { const [x, y] = base(rot(p)); return [x + dx, y + dy]; };
  return { f, giro, k };
}

// marcos ao longo do percurso: a cada 1 km nas provas curtas, 2 km nas médias e 5 km nas longas (sem colar na chegada)
export function marcosKm(s, total = s[s.length - 1]) {
  const passo = total <= 7000 ? 1000 : total <= 12500 ? 2000 : 5000;
  const marcos = [];
  let alvo = passo, i = 0;
  while (alvo < total - Math.min(400, passo * 0.4)) {
    while (i < s.length - 1 && s[i] < alvo) i++;
    marcos.push({ i, km: alvo / 1000 });
    alvo += passo;
  }
  return marcos;
}

// perfil de altimetria reduzido a n pontos, com t e v entre 0 e 1 (v = 1 é o ponto mais alto)
export function perfilAltitude(s, e, n = 240) {
  if (!s?.length || !e?.length) return [];
  const total = s[s.length - 1] || 1;
  const out = [];
  let j = 0;
  for (let k = 0; k < n; k++) {
    const alvo = (k / (n - 1)) * total;
    while (j < s.length - 2 && s[j + 1] < alvo) j++;
    const f = s[j + 1] > s[j] ? Math.min(1, Math.max(0, (alvo - s[j]) / (s[j + 1] - s[j]))) : 0;
    out.push(e[j] + ((e[j + 1] ?? e[j]) - e[j]) * f);
  }
  const a0 = Math.min(...out), a1 = Math.max(...out), amp = a1 - a0;
  // terreno quase plano não vira serrote: a variação mínima desenhada é de 25 m
  const escala = Math.max(amp, 25);
  return out.map((v, k) => [k / (n - 1), (v - a0 + (escala - amp) / 2) / escala]);
}

// textos do cartão
export const kmCartao = (m) => (m >= 10000 ? (m / 1000).toFixed(1) : (m / 1000).toFixed(2)).replace('.', ',');

export function paceCartao(segPorKm) {
  if (!(segPorKm > 0) || !Number.isFinite(segPorKm)) return '--';
  const t = Math.round(segPorKm);
  return `${Math.floor(t / 60)}’${String(t % 60).padStart(2, '0')}”`;
}

const MESES = ['JAN', 'FEV', 'MAR', 'ABR', 'MAI', 'JUN', 'JUL', 'AGO', 'SET', 'OUT', 'NOV', 'DEZ'];
// a data da prova vem no fim do slug (…-2026-12-13)
export function dataDoSlug(slug) {
  const m = /(\d{4})-(\d{2})-(\d{2})$/.exec(slug || '');
  if (!m) return '';
  const mes = +m[2];
  return mes >= 1 && mes <= 12 ? `${+m[3]} ${MESES[mes - 1]} ${m[1]}` : '';
}

// primeiro e último nome, em maiúsculas (o nome completo do Google costuma ser longo demais)
export function nomeCurto(nome) {
  const partes = String(nome || '').trim().split(/\s+/).filter(Boolean);
  if (!partes.length || partes[0].includes('@')) return '';
  const n = partes.length > 1 ? `${partes[0]} ${partes[partes.length - 1]}` : partes[0];
  return n.toLocaleUpperCase('pt-BR');
}

// ajusta o tamanho da fonte para caber na largura; se nem no mínimo couber, corta com reticências
export function caberTexto(texto, largura, tamanho, minimo, medir) {
  let t = tamanho;
  while (t > minimo && medir(texto, t) > largura) t -= 1;
  if (medir(texto, t) <= largura) return { texto, tamanho: t };
  let s = texto;
  while (s.length > 1 && medir(`${s}…`, t) > largura) s = s.slice(0, -1);
  return { texto: `${s.trimEnd()}…`, tamanho: t };
}

const cruza = (a, b) => a[0] < b[0] + b[2] && b[0] < a[0] + a[2] && a[1] < b[1] + b[3] && b[1] < a[1] + a[3];
// rótulo (LARGADA/CHEGADA) à direita do marcador; vai para a esquerda se bater em quem corre ou sair da arte
export function ladoDoRotulo(x, y, largura, altura, obstaculos = [], { folga = 22, margem = 24, W = LARGURA } = {}) {
  const dir = [x + folga, y - altura / 2, largura, altura], esq = [x - folga - largura, y - altura / 2, largura, altura];
  const ruim = (r) => r[0] < margem || r[0] + r[2] > W - margem || obstaculos.some((o) => cruza(r, o));
  if (!ruim(dir)) return 'dir';
  if (!ruim(esq)) return 'esq';
  return dir[0] + dir[2] > W - margem ? 'esq' : 'dir';
}

// quebra o texto em linhas que caibam na largura, diminuindo a fonte até caber em no máximo maxLinhas
// (se nem no mínimo couber, a última linha é cortada com reticências)
export function quebrarLinhas(texto, largura, tamanho, minimo, maxLinhas, medir) {
  const palavras = String(texto || '').trim().split(/\s+/).filter(Boolean);
  const quebrar = (t) => {
    const linhas = [];
    for (const p of palavras) {
      const atual = linhas.length ? `${linhas[linhas.length - 1]} ${p}` : p;
      if (linhas.length && medir(atual, t) <= largura) linhas[linhas.length - 1] = atual;
      else linhas.push(p);
    }
    return linhas;
  };
  for (let t = tamanho; t >= minimo; t -= 2) {
    const linhas = quebrar(t);
    if (linhas.length <= maxLinhas && linhas.every((l) => medir(l, t) <= largura)) return { linhas, tamanho: t };
  }
  const linhas = quebrar(minimo).map((l) => caberTexto(l, largura, minimo, minimo, medir).texto);
  if (linhas.length > maxLinhas) {
    linhas.length = maxLinhas;
    linhas[maxLinhas - 1] = caberTexto(`${linhas[maxLinhas - 1]}…`, largura, minimo, minimo, medir).texto;
  }
  return { linhas, tamanho: minimo };
}

// divide o nome em duas partes de largura parecida (as duas metades da faixa do modelo "medalha")
export function dividirEmDois(texto, medir) {
  const palavras = String(texto || '').trim().split(/\s+/).filter(Boolean);
  if (palavras.length < 2) return [palavras[0] || '', ''];
  let melhor = null;
  for (let k = 1; k < palavras.length; k++) {
    const a = palavras.slice(0, k).join(' '), b = palavras.slice(k).join(' ');
    const pior = Math.max(medir(a), medir(b));
    if (!melhor || pior < melhor.pior) melhor = { pior, partes: [a, b] };
  }
  return melhor.partes;
}
