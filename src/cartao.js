// Cartão de compartilhar da chegada (1080×1350, 4:5): o percurso real sobre o mapa da cidade, atrás de quem correu,
// com o tempo em destaque. Duas cores de traçado: amarelo com brilho e neon azul (ver cartaoLayout.js).
// Tudo é desenhado no aparelho (canvas 2D) com as fontes do próprio jogo (public/fontes), sem servidor.

import { LARGURA as W, ALTURA as H, CORES, projecaoDoPercurso, marcosKm, perfilAltitude, caberTexto, ladoDoRotulo } from './cartaoLayout.js';

const COND = 'MM Cartao Cond', TEXTO = 'MM Cartao';
const FONTES = [
  [COND, 'barlow-condensed-600.woff2', 'normal', '600'],
  [COND, 'barlow-condensed-700.woff2', 'normal', '700'],
  [COND, 'barlow-condensed-800.woff2', 'normal', '800'],
  [COND, 'barlow-condensed-800-italic.woff2', 'italic', '800'],
  [COND, 'barlow-condensed-900-italic.woff2', 'italic', '900'],
  [TEXTO, 'barlow-700.woff2', 'normal', '700']
];
let fontesProntas = null;
export function carregarFontesCartao() {
  fontesProntas ||= Promise.all(FONTES.map(async ([familia, arq, style, weight]) => {
    try {
      const f = new FontFace(familia, `url(/fontes/${arq}) format('woff2')`, { style, weight });
      await f.load();
      document.fonts.add(f);
    } catch (e) { console.warn('fonte do cartão', arq, e); }
  }));
  return fontesProntas;
}
const fonte = (peso, tam, italico = false, fam = COND) => `${italico ? 'italic ' : ''}${peso} ${tam}px "${fam}", "Barlow Condensed", "Arial Narrow", sans-serif`;

// texto com espaçamento entre letras (o canvas do Safari antigo não tem letterSpacing) e sombras opcionais
function largura(g, txt, esp) {
  if (!esp) return g.measureText(txt).width;
  let w = 0;
  for (const ch of txt) w += g.measureText(ch).width + esp;
  return w - esp;
}
function escrever(g, txt, x, y, { font, cor = '#fff', esp = 0, alinhar = 'left', sombras = [] } = {}) {
  g.save();
  g.font = font;
  g.textBaseline = 'alphabetic';
  g.textAlign = 'left';
  const w = largura(g, txt, esp);
  let x0 = alinhar === 'right' ? x - w : alinhar === 'center' ? x - w / 2 : x;
  const passe = () => {
    if (!esp) { g.fillText(txt, x0, y); return; }
    let cx = x0;
    for (const ch of txt) { g.fillText(ch, cx, y); cx += g.measureText(ch).width + esp; }
  };
  for (const [dx, dy, blur, c] of sombras) {
    g.save(); g.shadowOffsetX = dx; g.shadowOffsetY = dy; g.shadowBlur = blur; g.shadowColor = c; g.fillStyle = c;
    passe(); g.restore();
  }
  g.fillStyle = cor;
  passe();
  g.restore();
  return w;
}

function caminho(g, pts) {
  g.beginPath();
  pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
}
// traço só com o brilho desfocado (a linha fica fora da tela e só a sombra aparece): funciona em todos os navegadores
function brilho(g, pts, cor, largura, desfoque) {
  g.save();
  g.lineWidth = largura; g.strokeStyle = cor; g.shadowColor = cor; g.shadowBlur = desfoque;
  g.shadowOffsetX = 10000; g.translate(-10000, 0);
  caminho(g, pts); g.stroke();
  g.restore();
}
function traco(g, pts, cor, largura) {
  g.lineWidth = largura; g.strokeStyle = cor;
  caminho(g, pts); g.stroke();
}

function fundo(g) {
  g.fillStyle = '#050f36'; g.fillRect(0, 0, W, H);
  // luz azul no meio
  g.save(); g.translate(540, 540); g.scale(1, 742 / 594);
  const luz = g.createRadialGradient(0, 0, 0, 0, 0, 594);
  luz.addColorStop(0, 'rgba(30, 79, 192, 0.55)'); luz.addColorStop(1, 'rgba(5, 15, 54, 0)');
  g.fillStyle = luz; g.fillRect(-594, -594, 1188, 1188);
  g.restore();
}

function mapa(g, m, f, C) {
  if (!m) return;
  g.save();
  g.lineCap = 'round'; g.lineJoin = 'round';
  const poli = (pts) => { caminho(g, pts.map(f)); g.closePath(); };
  g.fillStyle = 'rgba(13, 58, 114, 0.55)';
  for (const a of m.parques) { poli(a); g.fill(); }
  g.fillStyle = 'rgba(11, 42, 138, 0.95)'; g.strokeStyle = 'rgba(44, 95, 214, 0.5)'; g.lineWidth = 1;
  for (const a of m.aguas) { poli(a); g.fill(); g.stroke(); }
  for (const r of m.rios) traco(g, r.map(f), 'rgba(30, 79, 192, 0.7)', 5);
  g.save(); g.setLineDash([3, 4]); g.lineCap = 'butt';
  for (const c of m.caminhos) traco(g, c.map(f), 'rgba(63, 111, 224, 0.3)', 0.9);
  g.restore();
  const LARG = { trunk: 6, primary: 5, secondary: 4, tertiary: 3, residential: 1.6, unclassified: 1.4, living_street: 1.2, service: 1 };
  for (const v of m.vias) {
    const l = LARG[v.tipo] || 1.2;
    traco(g, v.pts.map(f), `rgba(${C.ruas}, ${(l > 2.5 ? 0.42 : 0.3) * C.ruaOp})`, l);
  }
  g.restore();
}

function percurso(g, pts, feito, C) {
  g.save();
  g.lineCap = 'round'; g.lineJoin = 'round';
  // prova não terminada: o percurso inteiro clarinho e o trecho corrido com a cor
  if (feito.length < pts.length) traco(g, pts, 'rgba(255, 255, 255, 0.16)', 5);
  g.globalAlpha = 0.8;
  if (C === CORES.azul) {
    brilho(g, feito, C.glow, 44, 18);
    brilho(g, feito, C.glow2, 18, 6);
    traco(g, feito, C.meio, 8);
    traco(g, feito, C.nucleo, 3);
  } else {
    brilho(g, feito, C.glow, 26, 18);
    traco(g, feito, C.meio, 10);
    traco(g, feito, C.miolo, 6);
    brilho(g, feito, C.nucleo, 2, 6);
  }
  g.restore();
}

function marcador(g, [x, y], chegada) {
  g.save();
  g.beginPath(); g.arc(x, y, chegada ? 15 : 13, 0, Math.PI * 2);
  g.fillStyle = chegada ? '#ffd21f' : '#ffffff'; g.fill();
  g.lineWidth = 5; g.strokeStyle = '#061440'; g.stroke();
  if (chegada) { g.beginPath(); g.arc(x, y, 5, 0, Math.PI * 2); g.fillStyle = '#061440'; g.fill(); }
  g.restore();
}

function vinheta(g) {
  g.save(); g.translate(540, 567); g.scale(1, 945 / 972);
  const r = g.createRadialGradient(0, 0, 0, 0, 0, 972);
  r.addColorStop(0, 'rgba(5, 15, 54, 0)'); r.addColorStop(0.4, 'rgba(5, 15, 54, 0)'); r.addColorStop(1, 'rgba(5, 15, 54, 0.85)');
  g.fillStyle = r; g.fillRect(-972, -972, 1944, 1944);
  g.restore();
  const l = g.createLinearGradient(0, 0, 0, H);
  l.addColorStop(0, 'rgba(5, 15, 54, 0.95)'); l.addColorStop(0.17, 'rgba(5, 15, 54, 0)'); l.addColorStop(0.63, 'rgba(5, 15, 54, 0)');
  l.addColorStop(0.71, 'rgba(5, 15, 54, 0.9)'); l.addColorStop(0.77, '#050f36'); l.addColorStop(1, '#050f36');
  g.fillStyle = l; g.fillRect(0, 0, W, H);
}

function marcoKm(g, [x, y], km, C) {
  g.save();
  g.shadowColor = C.brilho; g.shadowBlur = 12;
  g.beginPath(); g.arc(x, y, 17, 0, Math.PI * 2); g.fillStyle = '#061440'; g.fill();
  g.shadowBlur = 0;
  g.lineWidth = 2.5; g.strokeStyle = C.traco; g.stroke();
  g.restore();
  const txt = String(km).replace('.', ',');
  escrever(g, txt, x - 1, y + 6, { font: fonte(900, txt.length > 2 ? 14 : 17, true), cor: C.traco, alinhar: 'center' });
}

// retângulo do rótulo (LARGADA/CHEGADA) ao lado do marcador
function caixaRotulo(g, txt, x, y, lado) {
  g.save(); g.font = fonte(800, 17);
  const w = largura(g, txt, 3) + 22, h = 28;
  g.restore();
  return [lado === 'esq' ? x - 22 - w : x + 22, y - h / 2, w, h];
}
function rotulo(g, txt, [rx, ry, w, h], fundoCor) {
  g.save();
  g.beginPath(); g.roundRect ? g.roundRect(rx, ry, w, h, 6) : g.rect(rx, ry, w, h);
  g.fillStyle = fundoCor; g.fill();
  g.restore();
  escrever(g, txt, rx + 11, ry + 20.5, { font: fonte(800, 17), cor: '#061440', esp: 3 });
}

const TRAJETO = new Path2D('M6 14c30-10 50 4 80-2s40-10 70-4');
const TRAJETO_FIM = new Path2D('M156 8c8-2 14-2 22 0');
const PINO = new Path2D('M180 1a6 6 0 00-6 6c0 4 6 11 6 11s6-7 6-11a6 6 0 00-6-6z');
function logo(g, x, y) {
  escrever(g, 'MAPMOVE', x, y + 39, { font: fonte(900, 48, true), esp: 1, sombras: [[0, 3, 0, '#0f2a78']] });
  escrever(g, 'RUN', x, y + 77, { font: fonte(900, 48, true), cor: '#ffd21f', esp: 2, sombras: [[0, 3, 0, '#b36b00']] });
  g.save();
  g.translate(x, y + 83); g.scale(150 / 190, 150 / 190);
  g.lineCap = 'round'; g.strokeStyle = '#fff'; g.lineWidth = 4;
  g.setLineDash([1, 9]); g.stroke(TRAJETO); g.setLineDash([]); g.stroke(TRAJETO_FIM);
  g.fillStyle = '#ff3b30'; g.fill(PINO); g.lineWidth = 1.6; g.stroke(PINO);
  g.restore();
}

// quem corre fica no meio, com os pés logo acima do nome da prova
function caixaHeroi(img) {
  const alt = 724, larg = img.width * (alt / img.height);
  return [540 - larg / 2, 144, larg, alt];
}
function heroi(g, img, C) {
  const [x, y, larg, alt] = caixaHeroi(img);
  // pés se apagando no chão
  const c = document.createElement('canvas'); c.width = Math.round(larg); c.height = alt;
  const gc = c.getContext('2d');
  gc.drawImage(img, 0, 0, c.width, c.height);
  gc.globalCompositeOperation = 'destination-in';
  const m = gc.createLinearGradient(0, 0, 0, alt);
  m.addColorStop(0, '#000'); m.addColorStop(0.86, '#000'); m.addColorStop(1, 'rgba(0,0,0,0.25)');
  gc.fillStyle = m; gc.fillRect(0, 0, c.width, alt);
  // luz no chão
  g.save(); g.translate(540, 862); g.scale(1, 40 / 240);
  const ch = g.createRadialGradient(0, 0, 0, 0, 0, 240);
  ch.addColorStop(0, C.brilho); ch.addColorStop(1, 'rgba(0,0,0,0)');
  g.globalAlpha = 0.8; g.fillStyle = ch; g.fillRect(-240, -240, 480, 480);
  g.restore();
  g.save();
  g.shadowColor = 'rgba(0, 0, 0, 0.45)'; g.shadowBlur = 26; g.shadowOffsetY = 24;
  g.drawImage(c, x, y);
  g.shadowColor = C.brilho; g.shadowBlur = 22; g.shadowOffsetY = 0;
  g.drawImage(c, x, y);
  g.restore();
  return [x, y, larg, alt];
}

function perfil(g, pts, C) {
  if (pts.length < 2) return;
  const x0 = 64, y0 = 1148, w = 952, h = 34;
  const p = pts.map(([t, v]) => [x0 + t * w, y0 + 32 - v * 30]);
  g.save();
  const grad = g.createLinearGradient(0, y0, 0, y0 + h);
  grad.addColorStop(0, `rgba(${C.perfilRgb}, 0.45)`); grad.addColorStop(1, `rgba(${C.perfilRgb}, 0)`);
  caminho(g, p); g.lineTo(x0 + w, y0 + h); g.lineTo(x0, y0 + h); g.closePath();
  g.fillStyle = grad; g.fill();
  g.lineJoin = 'round'; traco(g, p, C.perfil, 2);
  g.restore();
}

function numeros(g, d) {
  const cols = [
    { rot: 'DISTÂNCIA', val: d.km, un: 'km' },
    { rot: 'PACE MÉDIO', val: d.pace, un: '/km' },
    ...(d.elev != null ? [{ rot: 'ELEVAÇÃO', val: `+${Math.round(d.elev)}`, un: 'm' }] : []),
    ...(d.posicao ? [{ rot: 'POSIÇÃO', val: `${d.posicao}º`, un: `/${d.total}`, ouro: true }] : [])
  ];
  const fv = fonte(900, 56, true), fu = fonte(800, 26, true), fr = fonte(700, 18);
  g.save();
  const medidas = cols.map((c) => {
    g.font = fv; const wv = g.measureText(c.val).width;
    g.font = fu; const wu = g.measureText(c.un).width;
    g.font = fr; const wr = largura(g, c.rot, 5);
    return { wv, wu, w: Math.max(wv + 3 + wu, wr), wr };
  });
  g.restore();
  // colunas espalhadas de ponta a ponta, com um fio entre elas; a última encosta na direita
  const total = medidas.reduce((a, m) => a + m.w, 0), vao = (952 - total) / Math.max(cols.length - 1, 1);
  let x = 64;
  cols.forEach((c, k) => {
    const m = medidas[k], dir = k === cols.length - 1 && cols.length > 1;
    const xr = dir ? x + m.w - m.wr : x, xv = dir ? x + m.w - (m.wv + 3 + m.wu) : x;
    escrever(g, c.rot, xr, 1213, { font: fr, cor: 'rgba(207, 224, 255, 0.7)', esp: 5 });
    escrever(g, c.val, xv, 1268, { font: fv, cor: c.ouro ? '#ffd21f' : '#fff', sombras: c.ouro ? [[0, 3, 0, '#6a3f00']] : [] });
    escrever(g, c.un, xv + m.wv + 3, 1268, { font: fu, cor: c.ouro ? 'rgba(255, 210, 31, 0.75)' : '#cfe0ff', sombras: c.ouro ? [[0, 3, 0, '#6a3f00']] : [] });
    x += m.w;
    if (k < cols.length - 1) {
      g.fillStyle = 'rgba(255, 255, 255, 0.18)';
      g.fillRect(Math.round(x + vao / 2), 1198, 1, 72);
      x += vao;
    }
  });
}

// d = { cor, prova, rotulo, data, cidade, nome, tempo, concluiu, km, pace, elev, posicao, total, rota, mapa, heroi }
// rota = { x, z, s, e, sAte }; mapa = { parques, aguas, rios, caminhos, vias:[{tipo, pts}] } em metros da pista
export async function gerarCartao(d) {
  await carregarFontesCartao();
  const C = CORES[d.cor] || CORES.amarelo;
  const c = document.createElement('canvas'); c.width = W; c.height = H;
  const g = c.getContext('2d');
  fundo(g);

  let proj = null, pts = null;
  if (d.rota?.x?.length > 1) {
    const passo = Math.max(1, Math.floor(d.rota.x.length / 2500));
    const ids = [];
    for (let i = 0; i < d.rota.x.length; i += passo) ids.push(i);
    if (ids[ids.length - 1] !== d.rota.x.length - 1) ids.push(d.rota.x.length - 1);
    const metros = ids.map((i) => [d.rota.x[i], d.rota.z[i]]);
    proj = projecaoDoPercurso(metros);
    pts = metros.map(proj.f);
    mapa(g, d.mapa, proj.f, C);
    const sAte = d.rota.sAte ?? Infinity;
    const feito = ids.filter((i) => d.rota.s[i] <= sAte + 1).map((i) => proj.f([d.rota.x[i], d.rota.z[i]]));
    percurso(g, pts, feito.length > 1 ? feito : pts, C);
    marcador(g, pts[0], false);
    marcador(g, pts[pts.length - 1], true);
  }
  // rótulos de largada e chegada: do lado que não bate em quem corre nem sai da arte
  const rotulos = [];
  if (pts) {
    const p0 = pts[0], p1 = pts[pts.length - 1];
    // a caixa de quem corre, um pouco mais estreita que a imagem (os cantos dela são transparentes)
    const h = d.heroi ? caixaHeroi(d.heroi) : null;
    const obst = h ? [[h[0] + h[2] * 0.12, h[1], h[2] * 0.76, h[3]]] : [];
    const novo = (txt, [x, y], cor) => {
      const w = caixaRotulo(g, txt, x, y, 'dir')[2];
      rotulos.push({ txt, cor, caixa: caixaRotulo(g, txt, x, y, ladoDoRotulo(x, y, w, 28, obst)) });
    };
    if (Math.hypot(p0[0] - p1[0], p0[1] - p1[1]) < 60) novo('LARGADA · CHEGADA', p1, '#ffd21f');
    else { novo('LARGADA', p0, '#ffffff'); novo('CHEGADA', p1, '#ffd21f'); }
  }
  vinheta(g);
  if (proj) {
    // marco de km embaixo de um rótulo ou colado na largada/chegada fica de fora
    const livre = ([x, y]) => !rotulos.some(({ caixa: [rx, ry, rw, rh] }) => x > rx - 19 && x < rx + rw + 19 && y > ry - 19 && y < ry + rh + 19)
      && Math.hypot(x - pts[0][0], y - pts[0][1]) > 34 && Math.hypot(x - pts[pts.length - 1][0], y - pts[pts.length - 1][1]) > 34;
    for (const { i, km } of marcosKm(d.rota.s)) {
      const p = proj.f([d.rota.x[i], d.rota.z[i]]);
      if (livre(p)) marcoKm(g, p, km, C);
    }
  }
  if (d.heroi) heroi(g, d.heroi, C);
  for (const r of rotulos) rotulo(g, r.txt, r.caixa, r.cor);

  // topo: marca e data
  logo(g, 64, 56);
  if (d.data) escrever(g, d.data, 1016, 90, { font: fonte(800, 30), esp: 3, alinhar: 'right' });
  if (d.cidade) escrever(g, d.cidade, 1016, 118, { font: fonte(600, 19), cor: 'rgba(207, 224, 255, 0.65)', esp: 5, alinhar: 'right' });

  // nome da prova e distância
  g.save();
  const fd = fonte(700, 22), rot = d.rotulo ? `${d.rotulo}` : '';
  g.font = fd; const wd = rot ? largura(g, rot, 4) + 18 : 0;
  const medirProva = (t, tam) => { g.font = fonte(900, tam, true); return g.measureText(t).width; };
  const prova = caberTexto((d.prova || '').toLocaleUpperCase('pt-BR'), 952 - wd, 50, 34, medirProva);
  g.restore();
  const wp = escrever(g, prova.texto, 64, 952, { font: fonte(900, prova.tamanho, true) });
  if (rot) escrever(g, rot, 64 + wp + 18, 952, { font: fd, cor: '#ffd21f', esp: 4 });

  // tempo
  g.save();
  const medirTempo = (t, tam) => { g.font = fonte(900, tam, true); return g.measureText(t).width; };
  const tempo = caberTexto(d.tempo, 700, 204, 150, medirTempo);
  g.restore();
  escrever(g, tempo.texto, 56, 1130, { font: fonte(900, tempo.tamanho, true), sombras: [[0, 20, 40, 'rgba(0, 0, 0, 0.5)'], [0, 6, 0, '#0f2a78']] });
  escrever(g, d.concluiu === false ? 'TEMPO' : 'TEMPO FINAL', 1016, 1021, { font: fonte(700, 20), cor: 'rgba(207, 224, 255, 0.7)', esp: 6, alinhar: 'right' });
  if (d.nome) {
    g.save();
    const medirNome = (t, tam) => { g.font = fonte(800, tam); return largura(g, t, 3); };
    const nome = caberTexto(d.nome, 250, 26, 18, medirNome);
    g.restore();
    escrever(g, nome.texto, 1016, 1058, { font: fonte(800, nome.tamanho), esp: 3, alinhar: 'right' });
  }

  if (d.rota?.e?.length) perfil(g, perfilAltitude(d.rota.s, d.rota.e), C);
  numeros(g, d);

  // rodapé
  escrever(g, 'CORRA PERCURSOS REAIS', 64, 1326, { font: fonte(600, 16), cor: 'rgba(207, 224, 255, 0.45)', esp: 4 });
  escrever(g, 'jogo.mapmove.com.br', 1016, 1326, { font: fonte(700, 20, false, TEXTO), cor: 'rgba(255, 255, 255, 0.85)', esp: 1, alinhar: 'right' });

  return new Promise((ok, erro) => c.toBlob((b) => (b ? ok(b) : erro(new Error('toBlob falhou'))), 'image/png'));
}
