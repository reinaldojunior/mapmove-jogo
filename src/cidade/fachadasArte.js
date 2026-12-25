// Desenhos das fachadas dos prédios comuns da cidade nova: cada camada é UM vão × UM andar, feito por código (nada baixado, nenhuma marca).
// Cor e máscara ficam na mesma imagem: alfa 0 = parede (leva a cor do prédio), 128 = cor própria (caixilho, porta, grade), 255 = vidro
// ou vitrine (pode acender). Documento: docs/graficos/fachadas.md
const sorteador = (a) => () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const cinza = (v) => `rgb(${v},${v},${v})`;

// medidas em metros, y para cima; W × H = tamanho do vão × andar
class Ladrilho {
  constructor(n, W, H, semente) {
    this.n = n; this.W = W; this.H = H; this.r = sorteador(semente);
    [this.c, this.m] = [0, 1].map(() => { const c = document.createElement('canvas'); c.width = c.height = n; return c.getContext('2d', { willReadFrequently: true }); });
    this.c.fillStyle = cinza(232); this.c.fillRect(0, 0, n, n); this.m.fillStyle = '#000'; this.m.fillRect(0, 0, n, n);
    for (let i = 0; i < n * n * 0.22; i++) { const v = this.r() < 0.5 ? 0 : 255; this.c.fillStyle = `rgba(${v},${v},${v},${0.07 * this.r()})`; this.c.fillRect(this.r() * n, this.r() * n, 1 + (this.r() < 0.2), 1); }
  }
  px(x, y, w, h) { const { n, W, H } = this; return [x / W * n, n - (y + h) / H * n, w / W * n, h / H * n]; }
  pinta(q, cor, mascara) { this.c.fillStyle = cor; this.c.fillRect(...q); if (mascara !== undefined) { this.m.fillStyle = cinza(mascara); this.m.fillRect(...q); } }
  parede(x, y, w, h, tom) { this.pinta(this.px(x, y, w, h), cinza(tom), 0); }
  fixo(x, y, w, h, cor) { this.pinta(this.px(x, y, w, h), cor, 128); }
  vidro(x, y, w, h, cor = '#27303a') { this.pinta(this.px(x, y, w, h), cor, 255); }
  // sombra ou mancha por cima, sem mudar a máscara; de cima (a0) para baixo (a1)
  degrade(x, y, w, h, a0, a1, rgb = '0,0,0') { const q = this.px(x, y, w, h), g = this.c.createLinearGradient(0, q[1], 0, q[1] + q[3]); g.addColorStop(0, `rgba(${rgb},${a0})`); g.addColorStop(1, `rgba(${rgb},${a1})`); this.c.fillStyle = g; this.c.fillRect(...q); }
  // escorrido de chuva embaixo do peitoril
  escorrido(x, y, w, h) { for (let i = 0; i < 9; i++) { const u = x + this.r() * w, l = h * (0.35 + this.r() * 0.65); this.degrade(u, y - l, 0.03 + this.r() * 0.07, l, 0.05 + this.r() * 0.1, 0); } }
  caixilho(x, y, w, h, nx, ny, cor, e = 0.05) {
    for (let i = 0; i <= nx; i++) this.fixo(x + (w - e) * i / nx, y, e, h, cor); for (let j = 0; j <= ny; j++) this.fixo(x, y + (h - e) * j / ny, w, e, cor);
    this.degrade(x, y + h - 0.35, w, 0.35, 0.6, 0); // sombra da verga
  }
  texto(t, x, y, w, h, cor) { const q = this.px(x, y, w, h), g = this.c; g.save(); g.fillStyle = cor; g.textAlign = 'center'; g.textBaseline = 'middle'; let k = q[3] * 0.72; g.font = `800 ${k}px "Arial Narrow", Arial, sans-serif`; const L = g.measureText(t).width; if (L > q[2] * 0.9) { k *= q[2] * 0.9 / L; g.font = `800 ${k}px "Arial Narrow", Arial, sans-serif`; } g.fillText(t, q[0] + q[2] / 2, q[1] + q[3] / 2 + k * 0.04); g.restore(); }
  dados() { const { n } = this, C = this.c.getImageData(0, 0, n, n).data, M = this.m.getImageData(0, 0, n, n).data, D = new Uint8Array(n * n * 4); for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const a = ((n - 1 - i) * n + j) * 4, b = (i * n + j) * 4; D[b] = C[a]; D[b + 1] = C[a + 1]; D[b + 2] = C[a + 2]; D[b + 3] = M[a]; } return D; }
}

// ─── andares ───
const MADEIRA = '#4b3a2b', ALUMINIO = '#a9adb0', ESCURO = '#23262a';
function antigo(t) { // Centro velho: janela alta com moldura de reboco, bandeira e gradil de ferro
  t.parede(0, 0, 0.24, 3.6, 246); t.degrade(0.24, 0, 0.08, 3.6, 0.22, 0.22); t.parede(0, 0, 2.8, 0.2, 250); t.degrade(0, -0.0, 2.8, 0.05, 0.35, 0.35); t.degrade(0, 3.42, 2.8, 0.18, 0.4, 0.05);
  t.parede(0.6, 0.5, 1.6, 2.72, 250); t.degrade(2.2, 0.5, 0.07, 2.72, 0.28, 0.28); t.parede(0.5, 3.1, 1.8, 0.2, 254); t.degrade(0.5, 3.0, 1.8, 0.1, 0.4, 0.1); t.parede(0.5, 0.5, 1.8, 0.16, 254); t.degrade(0.5, 0.4, 1.8, 0.1, 0.45, 0.1);
  t.vidro(0.8, 0.68, 1.2, 2.3); t.caixilho(0.8, 0.68, 1.2, 2.3, 2, 1, MADEIRA, 0.07); t.fixo(0.8, 2.3, 1.2, 0.08, MADEIRA); for (let i = 0; i < 11; i++) t.fixo(0.8 + i * 0.117, 0.68, 0.028, 0.72, ESCURO); t.fixo(0.78, 1.38, 1.24, 0.05, ESCURO); t.escorrido(0.5, 0.4, 1.8, 0.4);
}
function sacada(t) { // residencial: porta de correr larga atrás da sacada
  t.degrade(0, 0, 3.8, 2.9, 0.34, 0.12); t.parede(0, 0, 0.3, 2.9, 240); t.parede(3.5, 0, 0.3, 2.9, 226); t.parede(0, 0, 3.8, 0.17, 252); t.degrade(0, 2.62, 3.8, 0.28, 0.6, 0);
  t.vidro(0.5, 0.17, 2.5, 2.2); t.caixilho(0.5, 0.17, 2.5, 2.2, 3, 1, ALUMINIO, 0.06); t.fixo(0, 1.08, 3.8, 0.07, '#5d6165'); for (let i = 0; i < 30; i++) t.fixo(0.05 + i * 0.127, 0.17, 0.03, 0.92, '#4a4e52');
}
function janela(t, ar) { // residencial: janela de alumínio, às vezes com persiana e ar-condicionado
  t.degrade(0, 0, 3, 0.07, 0.16, 0.16); t.parede(0.62, 0.86, 1.76, 0.12, 250); t.degrade(0.62, 0.76, 1.76, 0.1, 0.4, 0); t.vidro(0.75, 0.98, 1.5, 1.35); t.caixilho(0.75, 0.98, 1.5, 1.35, 2, 1, ALUMINIO, 0.06);
  if (ar) { t.fixo(0.8, 1.55, 1.4, 0.74, '#b9b4a8'); for (let y = 1.58; y < 2.28; y += 0.075) t.fixo(0.8, y, 1.4, 0.018, '#8d897f'); t.fixo(2.4, 0.95, 0.52, 0.42, '#c9c9c4'); t.fixo(2.45, 1.0, 0.3, 0.32, '#7d7f80'); t.degrade(2.4, 0.55, 0.5, 0.4, 0.22, 0); } t.escorrido(0.62, 0.8, 1.76, 0.6);
}
function faixa(t) { // moderno: peitoril de concreto e janela corrida
  t.parede(0, 0, 3, 1, 228); t.degrade(0, 0.98, 3, 0.04, 0.3, 0.3); t.degrade(0, 0, 3, 0.05, 0.35, 0.35); t.degrade(0, 0, 0.03, 1, 0.25, 0.25); t.vidro(0, 1, 3, 1.95); for (const x of [0, 1, 2]) t.fixo(x, 1, 0.06, 1.95, '#5b5f62'); t.fixo(0, 1.55, 3, 0.04, '#5b5f62'); t.degrade(0, 2.45, 3, 0.5, 0.7, 0); t.parede(0, 2.95, 3, 0.35, 246); t.degrade(0, 2.95, 3, 0.05, 0.3, 0.3); t.escorrido(0, 1, 3, 0.8);
}
function torre(t) { // vidro de cima a baixo, com o painel opaco de cada laje
  t.vidro(0, 0, 3, 3.6, '#2a3742'); t.fixo(0, 0, 3, 0.85, '#1b252e'); t.fixo(0, 0.85, 3, 0.05, '#77818a'); t.fixo(0, 0, 3, 0.04, '#77818a'); for (const x of [0, 1.5]) t.fixo(x, 0, 0.06, 3.6, '#77818a'); t.degrade(0, 2.9, 3, 0.7, 0.35, 0); t.degrade(0, 0.9, 1.5, 2.7, 0.0, 0.18, '150,180,210');
}
function brise(t) { // lâminas verticais de concreto com a janela no fundo
  t.degrade(0, 0, 2.4, 3.3, 0.35, 0.25); t.vidro(0, 0.75, 2.4, 2.15); t.fixo(0, 1.35, 2.4, 0.05, '#4c5053'); t.degrade(0, 2.3, 2.4, 0.6, 0.75, 0); for (const x of [0, 0.8, 1.6]) { t.parede(x, 0, 0.3, 3.3, 246); t.degrade(x + 0.3, 0, 0.14, 3.3, 0.55, 0.55); } t.parede(0, 0, 2.4, 0.28, 240); t.degrade(0, 0, 2.4, 0.05, 0.3, 0.3);
}
function sobrado(t) { // casa: veneziana de madeira
  t.vidro(1.35, 0.95, 1.3, 1.35); t.caixilho(1.35, 0.95, 1.3, 1.35, 2, 2, '#e8e2d4', 0.07); for (const x of [0.68, 2.67]) { t.fixo(x, 0.93, 0.65, 1.4, '#5d6b55'); for (let y = 1; y < 2.3; y += 0.1) t.fixo(x + 0.06, y, 0.53, 0.03, '#46523f'); } t.parede(0.6, 0.8, 2.8, 0.13, 252); t.degrade(0.6, 0.7, 2.8, 0.1, 0.35, 0); t.parede(1.25, 2.32, 1.5, 0.12, 250); t.escorrido(0.7, 0.8, 2.6, 0.6);
}
// ─── de dia (Ribeirão): mesmos vãos e andares, com vidro azulado, caixilho branco e guarda-corpo de vidro ───
const VIDRO_DIA = '#7f9cad', BRANCO = '#eceeed';
function sacadaDia(t) {
  t.parede(0, 0, 3.8, 2.9, 214); t.degrade(0, 1.9, 3.8, 0.75, 0.3, 0); t.parede(0, 0, 0.26, 2.9, 252); t.parede(3.54, 0, 0.26, 2.9, 244); t.parede(0, 2.66, 3.8, 0.24, 255); t.parede(0, 0, 3.8, 0.2, 255); t.degrade(0, 2.6, 3.8, 0.07, 0.35, 0.2);
  t.vidro(0.55, 0.2, 2.4, 2.15, VIDRO_DIA); for (let i = 0; i <= 3; i++) t.fixo(0.55 + i * 0.78, 0.2, 0.06, 2.15, BRANCO); t.fixo(0.55, 2.29, 2.4, 0.06, BRANCO); t.degrade(0.55, 1.95, 2.4, 0.4, 0.4, 0);
  t.fixo(0.26, 0.2, 3.28, 0.88, '#b4cbd1'); t.degrade(0.26, 0.2, 3.28, 0.88, 0, 0.14); t.fixo(0.26, 1.06, 3.28, 0.06, '#8f979a'); for (const x of [1.32, 2.4]) t.fixo(x, 0.2, 0.04, 0.88, '#8f979a');
}
function janelaDia(t, ar) {
  t.degrade(0, 0, 3, 0.06, 0.14, 0.14); t.parede(0.62, 0.86, 1.76, 0.12, 255); t.degrade(0.62, 0.78, 1.76, 0.08, 0.3, 0); t.vidro(0.75, 0.98, 1.5, 1.35, VIDRO_DIA); for (let i = 0; i <= 2; i++) t.fixo(0.75 + i * 0.72, 0.98, 0.06, 1.35, BRANCO); for (const y of [0.98, 2.28]) t.fixo(0.75, y, 1.5, 0.06, BRANCO); t.degrade(0.75, 2.0, 1.5, 0.33, 0.4, 0);
  if (ar) { t.fixo(0.8, 1.5, 1.4, 0.78, '#dcd9d0'); for (let y = 1.54; y < 2.26; y += 0.075) t.fixo(0.8, y, 1.4, 0.016, '#b8b5ab'); }
}
function faixaDia(t) { t.parede(0, 0, 3, 1.15, 246); t.degrade(0, 0, 3, 0.05, 0.25, 0.25); t.vidro(0, 1.15, 3, 1.8, '#7391a4'); for (const x of [0, 1, 2]) t.fixo(x, 1.15, 0.05, 1.8, '#c9d0d3'); t.degrade(0, 2.6, 3, 0.35, 0.35, 0); t.parede(0, 2.95, 3, 0.35, 250); }
function torreDia(t) { t.vidro(0, 0, 3, 3.6, '#6f93a9'); t.fixo(0, 0, 3, 0.8, '#58798d'); for (const y of [0, 0.8]) t.fixo(0, y, 3, 0.05, '#c3ced3'); for (const x of [0, 1.5]) t.fixo(x, 0, 0.06, 3.6, '#c3ced3'); t.degrade(0, 3.1, 3, 0.5, 0.18, 0); }
function empena(t) { t.degrade(0, 0, 4, 0.05, 0.12, 0.12); for (let i = 0; i < 26; i++) t.degrade(t.r() * 4, 0, 0.05 + t.r() * 0.3, 3, 0.02 + t.r() * 0.05, 0.02 + t.r() * 0.05); } // parede cega de divisa
function liso() { /* só o reboco */ }

// ─── térreo (4,2 × 4,2 m). O que tem alfa 255 acende com a própria cor ───
const pilares = (t) => { t.parede(0, 0, 4.2, 4.2, 214); t.parede(0, 0, 0.26, 4.2, 236); t.parede(3.94, 0, 0.26, 4.2, 236); t.degrade(0, 0, 4.2, 0.5, 0, 0.4); };
function letreiro(t, txt, fundo, cor) { t.fixo(0.3, 3.28, 3.6, 0.72, '#1d1d1f'); t.vidro(0.36, 3.33, 3.48, 0.62, fundo); t.texto(txt, 0.36, 3.33, 3.48, 0.62, cor); }
function vitrine(t, parede, teto) { // interior claro de loja: fundo, luz do teto, piso
  t.vidro(0.32, 0.25, 3.56, 2.95, parede); t.degrade(0.32, 0.25, 3.56, 2.95, 0.0, 0.5); t.vidro(0.32, 2.72, 3.56, 0.48, teto); for (let i = 0; i < 5; i++) t.pinta(t.px(0.5 + i * 0.7, 2.88, 0.42, 0.1), '#ffffff', 255); t.degrade(0.32, 0.25, 3.56, 0.4, 0, 0.55);
}
const mostruario = (t, cores, y0, passo, h, x0 = 0.45, x1 = 2.6) => { for (let y = y0; y < 2.5; y += passo) { for (let x = x0; x < x1; x += 0.1 + t.r() * 0.13) t.pinta(t.px(x, y, 0.07 + t.r() * 0.07, h * (0.55 + t.r() * 0.45)), cores[Math.floor(t.r() * cores.length)], 255); t.pinta(t.px(x0 - 0.05, y - 0.05, x1 - x0 + 0.15, 0.05), '#4a3a2a', 255); } };
const pessoa = (t, x, cor, h = 1.7) => { t.c.fillStyle = cor; const [a, b, w, l] = t.px(x, 0.3, 0.44, h - 0.28); t.c.beginPath(); t.c.roundRect(a, b, w, l, w * 0.35); t.c.fill(); const [c, d, e] = t.px(x + 0.11, h + 0.02, 0.22, 0.24); t.c.beginPath(); t.c.arc(c + e / 2, d + e / 2, e * 0.62, 0, 7); t.c.fill(); };
const armacao = (t, cor = '#2b2d30') => { for (const x of [0.28, 1.5, 2.72, 3.86]) t.fixo(x, 0.1, 0.07, 3.12, cor); t.fixo(0.28, 2.6, 3.64, 0.06, cor); t.fixo(0.28, 0.08, 3.64, 0.2, '#3a3a3b'); t.fixo(0.28, 3.18, 3.64, 0.06, cor); };
const LOJAS = [
  (t) => { vitrine(t, '#d9a765', '#fff0cc'); mostruario(t, ['#b06a2c', '#d69a4e', '#8a4b1e', '#e6bd7a'], 1.0, 0.42, 0.26); t.pinta(t.px(0.4, 0.3, 2.3, 0.62), '#f2e3c4', 255); pessoa(t, 3.0, '#5a4a40'); armacao(t); letreiro(t, 'PADARIA', '#7a1f14', '#ffe9b8'); },
  (t) => { vitrine(t, '#dfeee9', '#ffffff'); mostruario(t, ['#ffffff', '#5fb7a0', '#d65c5c', '#5f8fd0', '#f0d36a'], 0.5, 0.42, 0.3, 0.45, 3.6); armacao(t, '#c7cccc'); letreiro(t, 'FARMÁCIA', '#e9f7f1', '#0b7a4b'); },
  (t) => { vitrine(t, '#c98e52', '#ffe2ab'); t.pinta(t.px(0.4, 0.3, 3.4, 0.85), '#7a4a26', 255); mostruario(t, ['#3b7a3a', '#a33a22', '#e2b03a', '#6b3a18', '#dcd6c4'], 1.7, 0.42, 0.3, 0.5, 3.7); pessoa(t, 0.7, '#38445a', 1.6); pessoa(t, 1.7, '#7a3030', 1.72); pessoa(t, 2.9, '#2f2f33', 1.66); letreiro(t, 'LANCHES', '#c4371c', '#fff2c4'); },
  (t) => { vitrine(t, '#c7a878', '#fff1d6'); mostruario(t, ['#8c2f2b', '#2e4a72', '#d9c08a', '#3f6b4c', '#6a3b6e', '#c97b2f'], 0.45, 0.44, 0.34, 0.45, 3.7); armacao(t, '#4b3a2b'); letreiro(t, 'LIVRARIA', '#20372c', '#f3e6c2'); },
  (t) => { vitrine(t, '#b98556', '#ffdfaa'); for (const x of [0.6, 1.9, 3.1]) { t.pinta(t.px(x, 0.95, 0.7, 0.06), '#3a2517', 255); t.pinta(t.px(x + 0.32, 0.3, 0.06, 0.65), '#3a2517', 255); } pessoa(t, 0.9, '#4a5a4a', 1.35); pessoa(t, 2.35, '#5c3a4c', 1.4); for (const x of [0.9, 2.1, 3.3]) { t.pinta(t.px(x, 2.15, 0.26, 0.2), '#fff4d0', 255); t.pinta(t.px(x + 0.12, 2.35, 0.02, 0.4), '#2b1b10', 255); } armacao(t, '#33261c'); letreiro(t, 'CAFÉ', '#2b1b12', '#f0cf98'); },
  (t) => { vitrine(t, '#e6dccd', '#ffffff'); for (let i = 0; i < 5; i++) { const x = 0.55 + i * 0.66; t.c.fillStyle = ['#8f2d3b', '#2c4d6b', '#d8b24a', '#3b3b3f', '#6d8b63'][i]; const q = t.px(x, 0.85, 0.42, 1.25); t.c.beginPath(); t.c.moveTo(q[0] + q[2] * 0.25, q[1]); t.c.lineTo(q[0] + q[2] * 0.75, q[1]); t.c.lineTo(q[0] + q[2], q[1] + q[3]); t.c.lineTo(q[0], q[1] + q[3]); t.c.fill(); } armacao(t); letreiro(t, 'MODAS', '#f2ece1', '#3a2430'); },
  (t) => { enrolar(t); letreiro(t, 'CALÇADOS', '#3b3f47', '#cfd3d8'); t.m.fillStyle = cinza(128); t.m.fillRect(...t.px(0.3, 3.28, 3.6, 0.72)); }, // fechada: letreiro apagado
  (t) => { enrolar(t); t.fixo(0.3, 3.28, 3.6, 0.72, '#6a5a45'); t.texto('ARMARINHO', 0.36, 3.33, 3.48, 0.62, '#d8c8a4'); }
].map((f) => (t) => { pilares(t); f(t); });
function enrolar(t) { t.fixo(0.3, 0, 3.6, 3.2, '#8b8f92'); for (let y = 0; y < 3.2; y += 0.11) { t.fixo(0.3, y, 3.6, 0.03, '#5f6467'); t.fixo(0.3, y + 0.07, 3.6, 0.02, '#a6aaac'); } t.degrade(0.3, 2.7, 3.6, 0.5, 0.45, 0); t.degrade(0.3, 0, 3.6, 0.5, 0, 0.3); }
const ENTRADAS = [ // residencial: portaria acesa, garagem, jardineira com grade
  (t) => { t.parede(0.26, 0, 3.68, 4.2, 226); t.vidro(0.9, 0.1, 2.4, 2.75, '#d9b27a'); t.degrade(0.9, 0.1, 2.4, 2.75, 0, 0.45); t.pinta(t.px(1.4, 2.45, 1.4, 0.12), '#fff6df', 255); t.pinta(t.px(1.1, 0.2, 0.8, 0.95), '#7b5a38', 255); pessoa(t, 1.25, '#38404e', 1.5); t.caixilho(0.9, 0.1, 2.4, 2.75, 3, 1, '#34373a', 0.07); t.fixo(0.5, 3.0, 3.2, 0.2, '#55585b'); for (const x of [0.3, 3.4]) { t.fixo(x, 0, 0.5, 0.45, '#7d6a58'); t.fixo(x - 0.03, 0.45, 0.56, 0.5, '#2f4a2a'); } },
  (t) => { t.fixo(0.5, 0, 3.2, 2.8, '#585c60'); for (let x = 0.55; x < 3.7; x += 0.16) t.fixo(x, 0, 0.05, 2.8, '#3c4044'); t.degrade(0.5, 2.3, 3.2, 0.5, 0.5, 0); t.parede(0.4, 2.8, 3.4, 0.25, 246); },
  (t) => { t.parede(0.26, 0, 3.68, 0.7, 200); t.fixo(0.26, 0.7, 3.68, 0.55, '#2d4427'); for (let i = 0; i < 60; i++) t.pinta(t.px(0.3 + t.r() * 3.5, 0.72 + t.r() * 0.45, 0.1, 0.09), ['#3f5f34', '#24381f', '#50703f'][Math.floor(t.r() * 3)], 128); for (let x = 0.3; x < 3.9; x += 0.17) t.fixo(x, 0.7, 0.035, 1.6, ESCURO); t.fixo(0.26, 2.27, 3.68, 0.06, ESCURO); }
].map((f) => (t) => { pilares(t); f(t); });
const SAGUAO = (t) => { pilares(t); t.vidro(0.26, 0.1, 3.68, 3.7, '#c8b48f'); t.degrade(0.26, 0.1, 3.68, 3.7, 0, 0.5); for (let i = 0; i < 3; i++) t.pinta(t.px(0.6 + i * 1.2, 3.35, 0.7, 0.1), '#ffffff', 255); t.pinta(t.px(0.9, 0.3, 1.9, 0.9), '#5d4a37', 255); pessoa(t, 3.0, '#30353d', 1.7); t.caixilho(0.26, 0.1, 3.68, 3.7, 3, 2, '#6f767b', 0.07); };
const PORTAS = [ // casa
  (t) => { t.parede(0, 0, 4.2, 4.2, 232); t.parede(0, 0, 4.2, 0.5, 190); t.fixo(1.5, 0.15, 1.15, 2.9, '#5a3d28'); t.fixo(1.6, 0.35, 0.95, 1.0, '#6e4c33'); t.vidro(1.68, 1.75, 0.8, 1.0, '#e0b26c'); t.parede(1.35, 3.05, 1.45, 0.16, 252); t.degrade(1.35, 2.85, 1.45, 0.2, 0.4, 0); },
  (t) => { t.parede(0, 0, 4.2, 4.2, 232); t.parede(0, 0, 4.2, 0.5, 190); t.vidro(1.2, 1.4, 1.8, 1.7, '#d9ae70'); t.pinta(t.px(1.2, 1.4, 0.5, 1.7), '#c99a62', 255); t.pinta(t.px(2.5, 1.4, 0.5, 1.7), '#c99a62', 255); t.caixilho(1.2, 1.4, 1.8, 1.7, 2, 2, '#e8e2d4', 0.08); for (let x = 1.25; x < 3; x += 0.16) t.fixo(x, 1.4, 0.03, 1.7, ESCURO); t.parede(1.05, 1.22, 2.1, 0.16, 252); }
];
// quatro cômodos vistos pela janela: a cor da lâmpada vem no shader
function comodos(t) {
  const q = (x, y, w, h, cor) => t.pinta(t.px(x, y, w, h), cor, 255);
  for (const [X, Y, k] of [[0, 0, 0], [1, 0, 1], [0, 1, 2], [1, 1, 3]]) {
    const v = [210, 186, 224, 170][k]; q(X, Y, 1, 1, `rgb(${v},${v * 0.93},${v * 0.84})`); t.degrade(X, Y, 1, 1, 0, 0.55); q(X, Y + 0.86, 1, 0.14, `rgb(${v * 0.8},${v * 0.75},${v * 0.68})`); q(X + 0.42, Y + 0.76, 0.16, 0.08, '#ffffff');
    if (k === 0) { q(X + 0.1, Y + 0.1, 0.24, 0.62, '#6a4c33'); for (let i = 0; i < 5; i++) q(X + 0.12, Y + 0.16 + i * 0.11, 0.2, 0.06, ['#8d3b32', '#3b5a7a', '#c0a05a', '#4e6d4a', '#7a5a86'][i]); q(X + 0.62, Y + 0.34, 0.22, 0.24, '#7f8f9a'); }
    if (k === 1) { for (const x of [0, 0.74]) { q(X + x, Y, 0.26, 0.9, '#a8957c'); for (let i = 0; i < 4; i++) q(X + x + 0.03 + i * 0.065, Y, 0.02, 0.9, '#8c7b66'); } }
    if (k === 2) { q(X + 0.12, Y + 0.05, 0.5, 0.24, '#5d4b48'); q(X + 0.7, Y + 0.05, 0.05, 0.4, '#3f3328'); q(X + 0.62, Y + 0.42, 0.21, 0.17, '#fff3d2'); }
    if (k === 3) { for (let i = 0; i < 16; i++) q(X, Y + 0.02 + i * 0.055, 1, 0.022, '#6d675e'); }
  }
}

// ordem = número da camada no shader (src/cidade/fachadas.js). larg e alt em metros
export const ANDARES = { antigo: [2.8, 3.6], sacada: [3.8, 2.9], janela: [3, 2.8], janelaAr: [3, 2.8], faixa: [3, 3.3], torre: [3, 3.6], brise: [2.4, 3.3], sobrado: [4, 3], empena: [4, 3], liso: [4, 3] };
export const LARG_TERREO = 4.2;
const DE_NOITE = [antigo, sacada, (t) => janela(t, false), (t) => janela(t, true), faixa, torre, brise, sobrado, empena, liso].map((f, i) => [f, ...Object.values(ANDARES)[i]])
  .concat(LOJAS.map((f) => [f, 4.2, 4.2]), ENTRADAS.map((f) => [f, 4.2, 4.2]), [[SAGUAO, 4.2, 4.2]], PORTAS.map((f) => [f, 4.2, 4.2]), [[comodos, 2, 2], [(t) => t.vidro(0, 0, 1, 1, '#ffffff'), 1, 1]]);
const A = Object.keys(ANDARES).length;
export const CAMADA = { ...Object.fromEntries(Object.keys(ANDARES).map((k, i) => [k, i])), lojas: A, entradas: A + LOJAS.length, saguao: A + LOJAS.length + ENTRADAS.length, portas: A + LOJAS.length + ENTRADAS.length + 1, comodos: DE_NOITE.length - 2, luz: DE_NOITE.length - 1, total: DE_NOITE.length };
export const QUANTAS = { lojas: LOJAS.length, entradas: ENTRADAS.length, portas: PORTAS.length };

const DIA = { sacada: sacadaDia, janela: (t) => janelaDia(t, false), janelaAr: (t) => janelaDia(t, true), faixa: faixaDia, torre: torreDia };

export function desenhar(n, dia = false) {
  const LISTA = dia ? DE_NOITE.map((e, i) => { const f = DIA[Object.keys(ANDARES)[i]]; return f ? [f, e[1], e[2]] : e; }) : DE_NOITE, D = new Uint8Array(n * n * 4 * LISTA.length), vidros = [];
  LISTA.forEach(([f, W, H], i) => { const t = new Ladrilho(n, W, H, 100 + i * 17); f(t); const d = t.dados(); let v = 0; for (let k = 3; k < d.length; k += 4) if (d[k] > 200) v++; vidros.push(+(v / (n * n)).toFixed(3)); D.set(d, i * n * n * 4); });
  return { D, vidros, camadas: LISTA.length };
}
