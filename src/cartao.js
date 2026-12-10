// Cartão de compartilhar da chegada (1080×1350, 4:5), em quatro modelos (ver MODELOS em cartaoLayout.js):
// - mapa: o percurso real sobre o mapa da cidade, atrás de quem correu, com o tempo em destaque;
// - chegada: quem correu sob feixes de luz, nome da prova grande e o traçado discreto atrás;
// - percurso: só o mapa e o traçado, sem personagem;
// - medalha: comemorando de frente, faixa com o nome da prova e medalha com a posição.
// Duas cores de traçado (amarelo com brilho e neon azul) nos modelos que têm traçado.
// Tudo é desenhado no aparelho (canvas 2D) com as fontes do próprio jogo (public/fontes), sem servidor.

import { LARGURA as W, ALTURA as H, CORES, MODELOS, projecaoDoPercurso, marcosKm, perfilAltitude, caberTexto, ladoDoRotulo, quebrarLinhas, dividirEmDois } from './cartaoLayout.js';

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
function logo(g, x0, y0, esc = 1) {
  g.save(); g.translate(x0, y0); g.scale(esc, esc);
  const x = 0, y = 0;
  escrever(g, 'MAPMOVE', x, y + 39, { font: fonte(900, 48, true), esp: 1, sombras: [[0, 3, 0, '#0f2a78']] });
  escrever(g, 'RUN', x, y + 77, { font: fonte(900, 48, true), cor: '#ffd21f', esp: 2, sombras: [[0, 3, 0, '#b36b00']] });
  g.save();
  g.translate(x, y + 83); g.scale(150 / 190, 150 / 190);
  g.lineCap = 'round'; g.strokeStyle = '#fff'; g.lineWidth = 4;
  g.setLineDash([1, 9]); g.stroke(TRAJETO); g.setLineDash([]); g.stroke(TRAJETO_FIM);
  g.fillStyle = '#ff3b30'; g.fill(PINO); g.lineWidth = 1.6; g.stroke(PINO);
  g.restore();
  g.restore();
}

// quem corre fica no meio, com os pés logo acima do nome da prova
function caixaHeroi(img) {
  const alt = 724, larg = img.width * (alt / img.height);
  return [540 - larg / 2, 144, larg, alt];
}
// a imagem de quem corre no tamanho pedido, com os pés se apagando no chão
function heroiApagado(img, larg, alt, fimOpaco = 0.86, fim = 0.25) {
  const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(larg)); c.height = Math.max(1, Math.round(alt));
  const gc = c.getContext('2d');
  gc.drawImage(img, 0, 0, c.width, c.height);
  gc.globalCompositeOperation = 'destination-in';
  const m = gc.createLinearGradient(0, 0, 0, c.height);
  m.addColorStop(0, '#000'); m.addColorStop(fimOpaco, '#000'); m.addColorStop(1, `rgba(0,0,0,${fim})`);
  gc.fillStyle = m; gc.fillRect(0, 0, c.width, c.height);
  return c;
}
// cola a imagem com sombra no chão e um brilho em volta
function colarHeroi(g, c, x, y, brilhoCor, brilhoTam, sombra = [24, 26, 'rgba(0, 0, 0, 0.45)']) {
  g.save();
  g.shadowColor = sombra[2]; g.shadowBlur = sombra[1]; g.shadowOffsetY = sombra[0];
  g.drawImage(c, x, y);
  g.shadowColor = brilhoCor; g.shadowBlur = brilhoTam; g.shadowOffsetY = 0;
  g.drawImage(c, x, y);
  g.restore();
}
function heroi(g, img, C) {
  const [x, y, larg, alt] = caixaHeroi(img);
  const c = heroiApagado(img, larg, alt);
  // luz no chão
  g.save(); g.translate(540, 862); g.scale(1, 40 / 240);
  const ch = g.createRadialGradient(0, 0, 0, 0, 0, 240);
  ch.addColorStop(0, C.brilho); ch.addColorStop(1, 'rgba(0,0,0,0)');
  g.globalAlpha = 0.8; g.fillStyle = ch; g.fillRect(-240, -240, 480, 480);
  g.restore();
  colarHeroi(g, c, x, y, C.brilho, 22);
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

const colElev = (d) => (d.elev != null ? [{ rot: 'ELEVAÇÃO', val: `+${Math.round(d.elev)}`, un: 'm' }] : []);
const colPos = (d) => (d.posicao ? [{ rot: 'POSIÇÃO', val: `${d.posicao}º`, un: `/${d.total}`, ouro: true }] : []);
const colsBase = (d) => [{ rot: 'DISTÂNCIA', val: d.km, un: 'km' }, { rot: 'PACE MÉDIO', val: d.pace, un: '/km' }];
function numeros(g, d, { cols = [...colsBase(d), ...colElev(d), ...colPos(d)], yRot = 1213, yVal = 1268, tam = 56, tamUn = 26 } = {}) {
  const fv = fonte(900, tam, true), fu = fonte(800, tamUn, true), fr = fonte(700, 18);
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
    escrever(g, c.rot, xr, yRot, { font: fr, cor: 'rgba(207, 224, 255, 0.7)', esp: 5 });
    escrever(g, c.val, xv, yVal, { font: fv, cor: c.ouro ? '#ffd21f' : '#fff', sombras: c.ouro ? [[0, 3, 0, '#6a3f00']] : [] });
    escrever(g, c.un, xv + m.wv + 3, yVal, { font: fu, cor: c.ouro ? 'rgba(255, 210, 31, 0.75)' : '#cfe0ff', sombras: c.ouro ? [[0, 3, 0, '#6a3f00']] : [] });
    x += m.w;
    if (k < cols.length - 1) {
      g.fillStyle = 'rgba(255, 255, 255, 0.18)';
      g.fillRect(Math.round(x + vao / 2), yRot - 15, 1, yVal - yRot + 17);
      x += vao;
    }
  });
}

// pontos do percurso usados no desenho (no máximo uns 2500)
function amostraDaRota(rota) {
  const passo = Math.max(1, Math.floor(rota.x.length / 2500));
  const ids = [];
  for (let i = 0; i < rota.x.length; i += passo) ids.push(i);
  if (ids[ids.length - 1] !== rota.x.length - 1) ids.push(rota.x.length - 1);
  return ids;
}

function rodape(g) {
  escrever(g, 'CORRA PERCURSOS REAIS', 64, 1326, { font: fonte(600, 16), cor: 'rgba(207, 224, 255, 0.45)', esp: 4 });
  escrever(g, 'jogo.mapmove.com.br', 1016, 1326, { font: fonte(700, 20, false, TEXTO), cor: 'rgba(255, 255, 255, 0.85)', esp: 1, alinhar: 'right' });
}

// modelos "mapa" (com quem correu no meio) e "percurso" (só o mapa, com o traçado maior)
const ENQUADRE_SO_PERCURSO = { caixa: [90, 180, 900, 700], centro: [540, 530], limites: [50, 160, 1030, 880] };
function desenharMapa(g, d, C, soPercurso) {
  fundo(g);
  const imgHeroi = soPercurso ? null : d.heroi;
  let proj = null, pts = null;
  if (d.rota?.x?.length > 1) {
    const ids = amostraDaRota(d.rota);
    const metros = ids.map((i) => [d.rota.x[i], d.rota.z[i]]);
    proj = projecaoDoPercurso(metros, soPercurso ? ENQUADRE_SO_PERCURSO : undefined);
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
    const h = imgHeroi ? caixaHeroi(imgHeroi) : null;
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
  if (imgHeroi) heroi(g, imgHeroi, C);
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
  rodape(g);
}


// FINISHER na prova completa; PARCIAL na prova que parou no meio; TREINO no treino livre
const selo = (d) => (d.concluiu !== false ? 'FINISHER' : d.rota ? 'PARCIAL' : 'TREINO');

// ─── modelo "chegada": quem correu sob feixes de luz, o nome da prova grande e o traçado discreto atrás ─────────
// feixe de luz que desce do alto, girado; as bordas suaves vêm do brilho desfocado (sem ctx.filter, que o Safari não tem)
function feixe(g, xCentro, graus, larg, rgb, alfa, fim) {
  const a = (graus * Math.PI) / 180, c = Math.cos(a), s = Math.sin(a);
  const p = ([u, v]) => [xCentro + u * c - v * s, -200 + u * s + v * c]; // desenhado 10000 px à esquerda; só o brilho cai na arte
  g.save();
  g.globalCompositeOperation = 'screen';
  g.setTransform(1, 0, 0, 1, -10000, 0);
  const [x0, y0] = p([0, 0]), [x1, y1] = p([0, 1500]);
  const grad = g.createLinearGradient(x0, y0, x1, y1);
  grad.addColorStop(0, `rgba(${rgb}, 1)`); grad.addColorStop(fim, `rgba(${rgb}, 0)`); grad.addColorStop(1, `rgba(${rgb}, 0)`);
  g.fillStyle = grad;
  g.shadowColor = `rgba(${rgb}, ${alfa})`; g.shadowBlur = 56; g.shadowOffsetX = 10000;
  caminho(g, [p([-larg / 2, 0]), p([larg / 2, 0]), p([larg / 2, 1500]), p([-larg / 2, 1500])]);
  g.closePath(); g.fill();
  g.restore();
}

function desenharChegada(g, d, C) {
  const claro = C === CORES.azul ? '159, 216, 255' : '255, 227, 106';
  g.fillStyle = '#040c28'; g.fillRect(0, 0, W, H);
  g.save(); g.translate(778, 405); g.scale(1, 1080 / 1296);
  const luz = g.createRadialGradient(0, 0, 0, 0, 0, 1296);
  luz.addColorStop(0, '#2257d0'); luz.addColorStop(0.32, '#12318a'); luz.addColorStop(0.55, '#0a1f5e'); luz.addColorStop(1, '#040c28');
  g.fillStyle = luz; g.fillRect(-1300, -1700, 2600, 3400);
  g.restore();
  feixe(g, 880, 28, 240, '120, 190, 255', 0.55, 0.75);
  feixe(g, 1020, 18, 160, '160, 210, 255', 0.4, 0.7);
  feixe(g, 620, 38, 120, '255, 210, 31', 0.22, 0.6);

  // o traçado real da prova, grande e discreto, atrás de quem correu
  if (d.rota?.x?.length > 1) {
    const metros = amostraDaRota(d.rota).map((i) => [d.rota.x[i], d.rota.z[i]]);
    const proj = projecaoDoPercurso(metros, { caixa: [300, 90, 720, 800], centro: [700, 470], limites: [240, 60, 1060, 900] });
    const pts = metros.map(proj.f);
    g.save(); g.lineCap = 'round'; g.lineJoin = 'round';
    brilho(g, pts, `rgba(${C.perfilRgb}, 0.22)`, 14, 12);
    g.setLineDash([2, 10]); traco(g, pts, `rgba(${claro}, 0.4)`, 2.5);
    g.restore();
  }

  // quem correu: olha para a esquerda; os rastros de velocidade ficam atrás (à direita)
  const img = d.heroi, alt = 870;
  const larg = img ? img.width * (alt / img.height) : 0;
  const hx = img ? Math.min(1040 - larg, 720 - larg / 2) : 0, hy = 78;
  if (img) {
    const rastros = [[600, 430, 300], [650, 520, 360], [580, 600, 240], [660, 690, 380], [600, 770, 280], [640, 850, 300]];
    rastros.forEach(([x, y, w], i) => {
      g.save();
      const r = g.createLinearGradient(x, 0, x + w, 0);
      r.addColorStop(0, 'rgba(160, 220, 255, 0.85)'); r.addColorStop(1, 'rgba(79, 195, 255, 0)');
      g.globalAlpha = 0.35 + (i % 3) * 0.2; g.fillStyle = r;
      g.shadowColor = 'rgba(79, 195, 255, 0.9)'; g.shadowBlur = 12;
      g.beginPath(); g.roundRect ? g.roundRect(x, y, w, 3, 2) : g.rect(x, y, w, 3); g.fill();
      g.restore();
    });
    g.save(); g.translate(hx + larg / 2, 915); g.scale(1, 45 / 360);
    const ch = g.createRadialGradient(0, 0, 0, 0, 0, 360);
    ch.addColorStop(0, 'rgba(120, 200, 255, 0.55)'); ch.addColorStop(0.6, 'rgba(79, 195, 255, 0.12)'); ch.addColorStop(1, 'rgba(79, 195, 255, 0)');
    g.fillStyle = ch; g.fillRect(-360, -360, 720, 720);
    g.restore();
    colarHeroi(g, heroiApagado(img, larg, alt, 0.86, 0), hx, hy, 'rgba(79, 195, 255, 0.45)', 26, [30, 30, 'rgba(0, 0, 0, 0.35)']);
  }
  const base = g.createLinearGradient(0, 830, 0, H);
  base.addColorStop(0, 'rgba(4, 12, 40, 0)'); base.addColorStop(0.34, 'rgba(4, 12, 40, 0.78)'); base.addColorStop(0.7, '#040c28'); base.addColorStop(1, '#040c28');
  g.fillStyle = base; g.fillRect(0, 830, W, H - 830);

  logo(g, 64, 58, 58 / 48);

  // nome da prova em até 4 linhas, à esquerda de quem correu
  const largProva = img ? Math.max(380, Math.min(500, hx + 90 - 64)) : 900;
  escrever(g, selo(d), 64, 270, { font: fonte(700, 22), cor: '#ffd21f', esp: 7 });
  g.save();
  const medir = (t, tam) => { g.font = fonte(900, tam, true); return g.measureText(t).width; };
  const prova = quebrarLinhas((d.prova || '').toLocaleUpperCase('pt-BR'), largProva, 84, 52, 4, medir);
  g.restore();
  const passo = Math.round(prova.tamanho * 0.86);
  let y = 290 + Math.round(prova.tamanho * 0.74);
  for (const linha of prova.linhas) {
    escrever(g, linha, 64, y, { font: fonte(900, prova.tamanho, true), sombras: [[0, 10, 30, 'rgba(0, 0, 0, 0.35)'], [0, 4, 0, '#061440']] });
    y += passo;
  }
  if (d.data || d.cidade) {
    const fm = fonte(600, 24);
    let x = 64; y += 46 - passo;
    if (d.data) x += escrever(g, d.data, x, y, { font: fonte(700, 24), esp: 3 });
    if (d.cidade) {
      const txt = d.data ? `  ·  ${d.cidade}` : d.cidade;
      g.save(); g.font = fm; const w = largura(g, txt, 3); g.restore();
      if (x + w > 64 + largProva) { x = 64; y += 32; escrever(g, d.cidade, x, y, { font: fm, cor: '#cfe0ff', esp: 3 }); }
      else escrever(g, txt, x, y, { font: fm, cor: '#cfe0ff', esp: 3 });
    }
  }

  // nome de quem correu na borda direita, de cima para baixo
  if (d.nome) {
    const txt = `${d.nome} · ${d.km} KM`;
    g.save(); g.translate(1026, 130); g.rotate(Math.PI / 2);
    escrever(g, caberTexto(txt, 640, 20, 20, (t) => { g.font = fonte(700, 20); return largura(g, t, 9); }).texto, 0, 0, { font: fonte(700, 20), cor: 'rgba(255, 255, 255, 0.55)', esp: 9 });
    g.restore();
  }

  // tempo
  escrever(g, d.concluiu === false ? 'TEMPO' : 'TEMPO FINAL', 66, 944, { font: fonte(700, 22), cor: '#ffd21f', esp: 7 });
  g.save();
  const tempo = caberTexto(d.tempo, 952, 238, 150, medir);
  g.restore();
  const yT = 1140, cor = g.createLinearGradient(0, yT - tempo.tamanho * 0.72, 0, yT);
  cor.addColorStop(0.3, '#ffffff'); cor.addColorStop(1, '#bcd3ff');
  escrever(g, tempo.texto, 58, yT, { font: fonte(900, tempo.tamanho, true), cor, sombras: [[0, 18, 34, 'rgba(0, 0, 0, 0.45)'], [0, 6, 0, '#061440']] });

  const linha = g.createLinearGradient(64, 0, 1016, 0);
  linha.addColorStop(0, `rgba(${C.perfilRgb}, 1)`); linha.addColorStop(1, `rgba(${C.perfilRgb}, 0.15)`);
  g.fillStyle = linha; g.fillRect(64, 1168, 952, 3);
  const terceira = d.posicao ? colPos(d) : colElev(d);
  numeros(g, d, { cols: [...colsBase(d), ...terceira], yRot: 1214, yVal: 1280, tam: 66, tamUn: 30 });
  rodape(g);
}

// ─── modelo "medalha": comemorando de frente, raios atrás, faixa com o nome da prova e medalha com a posição ─────
function desenharMedalha(g, d) {
  const AM = '#ffd21f', NOITE = '#061440';
  // fundo em diagonal (165°)
  const vx = Math.sin((165 * Math.PI) / 180), vy = -Math.cos((165 * Math.PI) / 180), L = Math.abs(W * vx) + Math.abs(H * vy);
  const f = g.createLinearGradient(540 - (vx * L) / 2, 675 - (vy * L) / 2, 540 + (vx * L) / 2, 675 + (vy * L) / 2);
  f.addColorStop(0, '#3a6ff0'); f.addColorStop(0.3, '#1f4cc4'); f.addColorStop(0.6, '#12318a'); f.addColorStop(1, NOITE);
  g.fillStyle = f; g.fillRect(0, 0, W, H);

  // raios saindo de trás de quem comemora
  const [cx, cy] = [540, 594];
  const raio = g.createRadialGradient(cx, cy, 0, cx, cy, 780);
  raio.addColorStop(0, 'rgba(255, 255, 255, 0.075)'); raio.addColorStop(0.56, 'rgba(255, 255, 255, 0.045)'); raio.addColorStop(1, 'rgba(255, 255, 255, 0)');
  g.save(); g.fillStyle = raio; g.beginPath();
  for (let k = 0; k < 24; k++) {
    const a0 = (k * 15 * Math.PI) / 180, a1 = a0 + (6 * Math.PI) / 180;
    g.moveTo(cx, cy); g.lineTo(cx + Math.cos(a0) * 800, cy + Math.sin(a0) * 800); g.lineTo(cx + Math.cos(a1) * 800, cy + Math.sin(a1) * 800); g.closePath();
  }
  g.fill(); g.restore();

  // retícula de pontos no canto de baixo
  const rx = Math.sin((200 * Math.PI) / 180), ry = -Math.cos((200 * Math.PI) / 180), RL = Math.abs(W * rx) + Math.abs(H * ry);
  const baldes = Array.from({ length: 8 }, () => []);
  for (let y = 8; y < H; y += 16) {
    for (let x = 8; x < W; x += 16) {
      const t = ((x - 540) * rx + (y - 675) * ry) / RL + 0.5, a = Math.min(1, (t - 0.55) / 0.45);
      if (a > 0.04) baldes[Math.min(7, Math.floor(a * 8))].push([x, y]);
    }
  }
  g.save(); g.fillStyle = '#fff';
  baldes.forEach((pts, k) => {
    if (!pts.length) return;
    g.globalAlpha = 0.22 * ((k + 0.5) / 8);
    g.beginPath();
    for (const [x, y] of pts) { g.moveTo(x + 2, y); g.arc(x, y, 2, 0, Math.PI * 2); }
    g.fill();
  });
  g.restore();

  // palavra grande vazada ao fundo
  g.save();
  g.font = fonte(900, 330, true);
  const palavra = selo(d), wp = largura(g, palavra, 4);
  g.translate(-40 + wp / 2, 282); g.rotate((-8 * Math.PI) / 180);
  g.lineWidth = 3; g.strokeStyle = 'rgba(255, 255, 255, 0.13)'; g.textBaseline = 'middle';
  let xl = -wp / 2;
  for (const ch of palavra) { g.strokeText(ch, xl, 0); xl += g.measureText(ch).width + 4; }
  g.restore();

  // halo atrás de quem comemora
  const halo = g.createRadialGradient(540, 480, 0, 540, 480, 300);
  halo.addColorStop(0, 'rgba(160, 220, 255, 0.55)'); halo.addColorStop(0.55, 'rgba(79, 195, 255, 0.15)'); halo.addColorStop(1, 'rgba(79, 195, 255, 0)');
  g.fillStyle = halo; g.fillRect(240, 180, 600, 600);

  // faixa amarela com o nome da prova, cortada no meio por quem comemora
  g.save();
  g.translate(540, 706); g.rotate((-8 * Math.PI) / 180);
  g.save(); g.shadowColor = 'rgba(0, 0, 0, 0.35)'; g.shadowBlur = 40; g.shadowOffsetY = 26;
  g.fillStyle = NOITE; g.fillRect(-680, -66 + 10, 1360, 132);
  g.restore();
  const fx = g.createLinearGradient(-680, 0, 680, 0);
  fx.addColorStop(0, '#ffe14d'); fx.addColorStop(0.45, AM); fx.addColorStop(1, '#ffb800');
  g.fillStyle = fx; g.fillRect(-680, -66, 1360, 132);
  g.globalAlpha = 0.85; g.fillStyle = NOITE; g.fillRect(-680, -54, 1360, 4); g.fillRect(-680, 50, 1360, 4);
  g.globalAlpha = 1;
  const medir = (t, tam = 66) => { g.font = fonte(900, tam, true); return g.measureText(t).width; };
  const [p1, p2] = dividirEmDois((d.prova || '').toLocaleUpperCase('pt-BR'), (t) => medir(t));
  const esq = caberTexto(p1, 390, 66, 34, medir), dir = caberTexto(p2, 400, 66, 34, medir);
  const tam = Math.min(esq.tamanho, p2 ? dir.tamanho : 66);
  const ce = caberTexto(p1, 390, tam, tam, medir), cd = caberTexto(p2, 400, tam, tam, medir);
  escrever(g, ce.texto, -115, 23, { font: fonte(900, tam, true), cor: NOITE, alinhar: 'right' });
  let xd = 105;
  if (p2) xd += escrever(g, cd.texto, xd, 23, { font: fonte(900, tam, true), cor: NOITE }) + 22;
  if (d.rotulo && medir(d.rotulo, 34) <= 545 - xd) {
    g.save(); g.globalAlpha = 0.7;
    escrever(g, d.rotulo, xd, 23, { font: fonte(800, 34, true), cor: NOITE });
    g.restore();
  }
  g.restore();

  // quem comemora, no meio (os pés somem atrás da placa de baixo)
  if (d.heroi) {
    const alt = 840, larg = d.heroi.width * (alt / d.heroi.height);
    const lim = Math.min(larg, 760), a2 = alt * (lim / larg);
    colarHeroi(g, heroiApagado(d.heroi, lim, a2, 1, 1), 540 - lim / 2, 950 - a2, 'rgba(190, 230, 255, 0.55)', 22, [20, 26, 'rgba(0, 0, 0, 0.35)']);
  }

  // placa de baixo, inclinada
  const pl = g.createLinearGradient(0, 820, 0, H);
  pl.addColorStop(0, '#0a1f5e'); pl.addColorStop(0.45, NOITE); pl.addColorStop(1, NOITE);
  g.fillStyle = pl;
  caminho(g, [[0, 1010], [W, 858], [W, H], [0, H]]); g.closePath(); g.fill();

  logo(g, 60, 54, 54 / 48);

  // medalha com a posição (ou a distância, sem posição)
  g.save();
  g.translate(917, 194); g.rotate((-8 * Math.PI) / 180);
  const [rot, grande, peq] = d.posicao ? ['POSIÇÃO', `${d.posicao}º`, d.total ? `DE ${d.total}` : '']
    : d.concluiu !== false && d.rotulo ? ['CONCLUÍDA', d.rotulo, 'FINISHER'] : ['DISTÂNCIA', d.km, 'KM'];
  escrever(g, rot, 0, -114, { font: fonte(800, 20), esp: 6, alinhar: 'center', sombras: [[0, 2, 0, '#0f2a78']] });
  g.save(); g.shadowColor = 'rgba(0, 0, 0, 0.35)'; g.shadowBlur = 30; g.shadowOffsetY = 22;
  g.beginPath(); g.arc(0, 8, 98, 0, Math.PI * 2); g.fillStyle = NOITE; g.fill();
  g.restore();
  g.beginPath(); g.arc(0, 0, 98, 0, Math.PI * 2); g.fillStyle = NOITE; g.fill();
  const ouro = g.createRadialGradient(-29, -43, 0, -29, -43, 170);
  ouro.addColorStop(0, '#fff3a6'); ouro.addColorStop(0.38, AM); ouro.addColorStop(0.78, '#f0a800'); ouro.addColorStop(1, '#c98400');
  g.beginPath(); g.arc(0, 0, 92, 0, Math.PI * 2); g.fillStyle = ouro; g.fill();
  g.beginPath(); g.arc(0, 0, 88, 0, Math.PI * 2); g.lineWidth = 8; g.strokeStyle = 'rgba(255, 255, 255, 0.35)'; g.stroke();
  const big = caberTexto(grande, 150, 104, 44, medir);
  escrever(g, big.texto, -4, 26, { font: fonte(900, big.tamanho, true), cor: NOITE, alinhar: 'center', sombras: [[0, 3, 0, 'rgba(255, 255, 255, 0.45)']] });
  if (peq) escrever(g, peq, 0, 64, { font: fonte(800, 21), cor: NOITE, esp: 3, alinhar: 'center' });
  g.restore();

  // tempo e quem correu
  escrever(g, d.concluiu === false ? 'TEMPO' : 'TEMPO FINAL', 64, 1018, { font: fonte(800, 22), cor: AM, esp: 7 });
  g.save();
  const tempo = caberTexto(d.tempo, 640, 196, 120, medir);
  g.restore();
  const wt = escrever(g, tempo.texto, 56, 1180, { font: fonte(900, tempo.tamanho, true), sombras: [[0, 22, 40, 'rgba(0, 0, 0, 0.5)'], [0, 7, 0, '#1e6bff']] });
  if (d.nome) {
    escrever(g, 'ATLETA', 1020, 1074, { font: fonte(700, 18), cor: 'rgba(207, 224, 255, 0.7)', esp: 6, alinhar: 'right' });
    g.save();
    const nome = caberTexto(d.nome, Math.min(320, 1020 - (56 + wt + 30)), 32, 18, (t, s) => { g.font = fonte(800, s); return largura(g, t, 2); });
    g.restore();
    escrever(g, nome.texto, 1020, 1112, { font: fonte(800, nome.tamanho), esp: 2, alinhar: 'right' });
  }

  // números com separadores inclinados; a data fica à direita
  const cols = [...colsBase(d), ...colElev(d)];
  let x = 64;
  cols.forEach((c, k) => {
    escrever(g, c.rot, x, 1222, { font: fonte(700, 18), cor: 'rgba(207, 224, 255, 0.7)', esp: 5 });
    const wv = escrever(g, c.val, x, 1276, { font: fonte(900, 54, true) });
    const wu = escrever(g, c.un, x + wv + 3, 1276, { font: fonte(800, 26, true), cor: '#cfe0ff' });
    g.save(); g.font = fonte(700, 18); const wr = largura(g, c.rot, 5); g.restore();
    x += Math.max(wv + 3 + wu, wr) + 48;
    if (k < cols.length - 1) {
      g.save(); g.translate(x - 24, 1278); g.transform(1, 0, -Math.tan((14 * Math.PI) / 180), 1, 0, 0);
      g.fillStyle = AM; g.fillRect(-2, -58, 4, 58);
      g.restore();
    }
  });
  if (d.data) {
    escrever(g, 'DATA', 1016, 1232, { font: fonte(700, 18), cor: 'rgba(207, 224, 255, 0.7)', esp: 5, alinhar: 'right' });
    escrever(g, d.data, 1016, 1276, { font: fonte(900, 40, true), cor: AM, alinhar: 'right' });
  }
  rodape(g);
}

// d = { modelo, cor, prova, rotulo, data, cidade, nome, tempo, concluiu, km, pace, elev, posicao, total, rota, mapa, heroi }
// rota = { x, z, s, e, sAte }; mapa = { parques, aguas, rios, caminhos, vias:[{tipo, pts}] } em metros da pista
// heroi: canvas de quem correu (no modelo "medalha", a foto comemorando)
export async function gerarCartao(d) {
  await carregarFontesCartao();
  const C = CORES[d.cor] || CORES.amarelo;
  const c = document.createElement('canvas'); c.width = W; c.height = H;
  const g = c.getContext('2d');
  const modelo = Object.hasOwn(MODELOS, d.modelo) ? d.modelo : 'mapa';
  if (modelo === 'chegada') desenharChegada(g, d, C);
  else if (modelo === 'medalha') desenharMedalha(g, d);
  else desenharMapa(g, d, C, modelo === 'percurso');
  return new Promise((ok, erro) => c.toBlob((b) => (b ? ok(b) : erro(new Error('toBlob falhou'))), 'image/png'));
}
