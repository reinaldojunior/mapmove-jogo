// texturas feitas na hora num canvas: asfalto gasto, calçada, grama, casca, folhas e tufo de grama
import * as THREE from 'three';

// sorteio repetível (o cenário sai igual a cada carga)
export function sorteador(semente = 1) {
  let s = semente >>> 0;
  return () => { s = (s + 0x6d2b79f5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

const tela = (w, h = w) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d', { willReadFrequently: true })]; };

// desenha repetindo em cima e embaixo (e dos lados), para a textura emendar sem costura
function emenda(W, H, x, y, fn, lados = true) {
  for (const dy of [-H, 0, H]) for (const dx of lados ? [-W, 0, W] : [0]) fn(x + dx, y + dy);
}

function manchas(g, W, H, r, n, cores) {
  for (let i = 0; i < n; i++) {
    const x = r() * W, y = r() * H, raio = (0.05 + r() * 0.25) * W, cor = cores[Math.floor(r() * cores.length)];
    emenda(W, H, x, y, (cx, cy) => {
      const gr = g.createRadialGradient(cx, cy, 0, cx, cy, raio);
      gr.addColorStop(0, cor); gr.addColorStop(1, 'rgba(0,0,0,0)');
      g.fillStyle = gr; g.fillRect(cx - raio, cy - raio, raio * 2, raio * 2);
    });
  }
}

// mapa de relevo (normal map) a partir do brilho de um canvas
function normalDe(c, forca = 2) {
  const W = c.width, H = c.height, src = c.getContext('2d').getImageData(0, 0, W, H).data;
  const [cn, gn] = tela(W, H), out = gn.createImageData(W, H);
  const lum = new Float32Array(W * H);
  for (let i = 0; i < W * H; i++) lum[i] = (src[i * 4] * 0.3 + src[i * 4 + 1] * 0.59 + src[i * 4 + 2] * 0.11) / 255;
  const L = (x, y) => lum[((y + H) % H) * W + ((x + W) % W)];
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const dx = (L(x + 1, y) - L(x - 1, y)) * forca, dy = (L(x, y + 1) - L(x, y - 1)) * forca;
    const n = new THREE.Vector3(-dx, -dy, 1).normalize(), i = (y * W + x) * 4;
    out.data[i] = (n.x * 0.5 + 0.5) * 255; out.data[i + 1] = (n.y * 0.5 + 0.5) * 255; out.data[i + 2] = (n.z * 0.5 + 0.5) * 255; out.data[i + 3] = 255;
  }
  gn.putImageData(out, 0, 0);
  return cn;
}

// textura recortada (folhas, tufos): a cor "vaza" para fora do recorte, senão as bordas ficam pretas de longe
// (o mipmap mistura a cor com o preto do fundo transparente). Desenha duas vezes: uma para o recorte, outra sobre um fundo.
function recorte(W, fundo, desenha) {
  const [ca, ga] = tela(W), [cb, gb] = tela(W);
  desenha(ga);
  gb.fillStyle = fundo; gb.fillRect(0, 0, W, W); desenha(gb);
  const a = ga.getImageData(0, 0, W, W).data, b = gb.getImageData(0, 0, W, W).data, out = new Uint8Array(W * W * 4);
  for (let y = 0; y < W; y++) for (let x = 0; x < W; x++) {
    const i = (y * W + x) * 4, o = ((W - 1 - y) * W + x) * 4; // vira de cabeça para baixo, como o canvas
    out[o] = b[i]; out[o + 1] = b[i + 1]; out[o + 2] = b[i + 2]; out[o + 3] = a[i + 3];
  }
  const t = new THREE.DataTexture(out, W, W);
  t.colorSpace = THREE.SRGBColorSpace; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter;
  t.anisotropy = 8; t.needsUpdate = true;
  return t;
}

function textura(c, { cor = true, repetir = true } = {}) {
  const t = new THREE.CanvasTexture(c);
  if (cor) t.colorSpace = THREE.SRGBColorSpace;
  if (repetir) t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.anisotropy = 8;
  return t;
}

// asfalto: a textura cobre a largura da rua (u) e 8 m ao longo dela (v); faixas brancas nas bordas e tracejada no meio
// parque = caminho do Parque do Mirim: metade para quem corre (mais clara, à esquerda) e ciclovia à direita, com a
// faixa vermelha e branca no meio e o tracejado amarelo no meio da ciclovia (como no jogo)
// semFaixas = sem a pintura (asfalto do cruzamento da reconstrução urbana, com a textura repetindo nos dois sentidos)
export function asfalto(tam = 1024, parque = false, semFaixas = false) {
  const r = sorteador(7), [c, g] = tela(tam), W = tam, H = tam;
  g.fillStyle = parque ? '#5d5856' : '#58595a'; g.fillRect(0, 0, W, H);
  if (parque) { g.fillStyle = 'rgba(160,156,150,0.28)'; g.fillRect(0, 0, W * 0.5, H); }
  manchas(g, W, H, r, 70, ['rgba(20,22,24,0.16)', 'rgba(110,108,104,0.10)', 'rgba(60,58,54,0.14)', 'rgba(15,16,18,0.12)']);
  // trilhas dos pneus (mais escuras e lisas) nas duas mãos
  for (const u of parque ? [] : [0.17, 0.36, 0.64, 0.83]) {
    const x = u * W, gr = g.createLinearGradient(x - W * 0.06, 0, x + W * 0.06, 0);
    gr.addColorStop(0, 'rgba(25,26,28,0)'); gr.addColorStop(0.5, 'rgba(25,26,28,0.16)'); gr.addColorStop(1, 'rgba(25,26,28,0)');
    g.fillStyle = gr; g.fillRect(x - W * 0.06, 0, W * 0.12, H);
  }
  // remendos de asfalto novo
  for (let i = 0; i < (parque ? 0 : 3); i++) {
    const w = W * (0.08 + r() * 0.14), h = H * (0.05 + r() * 0.12), x = r() * (W - w), y = r() * H;
    emenda(W, H, x, y, (px, py) => { g.fillStyle = 'rgba(30,31,33,0.28)'; g.fillRect(px, py, w, h); g.strokeStyle = 'rgba(15,15,15,0.22)'; g.lineWidth = 2; g.strokeRect(px, py, w, h); }, false);
  }
  // manchas de óleo no meio de cada mão
  for (let i = 0; i < (parque ? 0 : 5); i++) {
    const x = W * (r() < 0.5 ? 0.25 : 0.75) + (r() - 0.5) * W * 0.12, y = r() * H, rx = 20 + r() * 40, ry = 30 + r() * 70;
    emenda(W, H, x, y, (px, py) => { g.fillStyle = 'rgba(12,12,14,0.18)'; g.beginPath(); g.ellipse(px, py, rx, ry, r(), 0, 7); g.fill(); }, false);
  }
  // brita: pontinhos claros e escuros
  for (let i = 0; i < W * H * 0.09; i++) {
    const v = r() < 0.55 ? 25 + r() * 40 : 95 + r() * 90, a = 0.25 + r() * 0.5, s = r() < 0.85 ? 1 : 2;
    g.fillStyle = `rgba(${v},${v},${v * 0.98},${a})`; g.fillRect(r() * W, r() * H, s, s);
  }
  // rachaduras
  g.lineCap = 'round';
  for (let i = 0; i < 7; i++) {
    let x = r() * W, y = r() * H, ang = r() * 7;
    g.strokeStyle = 'rgba(14,14,15,0.55)'; g.lineWidth = 1 + r() * 1.5; g.beginPath(); g.moveTo(x, y);
    for (let k = 0; k < 40 + r() * 60; k++) { ang += (r() - 0.5) * 0.9; x += Math.cos(ang) * 4; y += Math.sin(ang) * 4; g.lineTo(x, y); }
    g.stroke();
  }
  // faixas: bordas contínuas e o tracejado do meio (3 m pintados, 5 m vazios), com a tinta gasta
  if (parque) {
    g.fillStyle = 'rgba(236,236,228,0.92)'; g.fillRect(W * 0.47, 0, W * 0.03, H);
    g.fillStyle = 'rgba(196,64,54,0.92)'; g.fillRect(W * 0.5, 0, W * 0.03, H);
    g.fillStyle = 'rgba(240,194,42,0.92)'; for (const y0 of [0.05, 0.55]) g.fillRect(W * 0.76 - W * 0.008, H * y0, W * 0.016, H * 0.22);
  } else if (!semFaixas) {
    g.fillStyle = 'rgba(236,236,228,0.92)';
    for (const u of [0.04, 0.96]) g.fillRect(u * W - W * 0.008, 0, W * 0.016, H);
    g.fillRect(W * 0.5 - W * 0.007, H * 0.1, W * 0.014, H * 0.375);
  }
  for (let i = 0; i < W * H * 0.004; i++) { g.fillStyle = `rgba(70,72,74,${0.3 + r() * 0.5})`; g.fillRect(r() * W, r() * H, 2, 2); }
  const cor = textura(c), normal = textura(normalDe(c, 2.2), { cor: false });
  if (!semFaixas) cor.wrapS = normal.wrapS = THREE.ClampToEdgeWrapping;
  return { cor, normal };
}

// calçada de concreto: placas de ~1,1 m com juntas; a textura cobre 2,25 × 2,25 m
export function calcada(tam = 512) {
  const r = sorteador(11), [c, g] = tela(tam), W = tam;
  g.fillStyle = '#b8b4aa'; g.fillRect(0, 0, W, W);
  for (let a = 0; a < 2; a++) for (let b = 0; b < 2; b++) { g.fillStyle = `rgba(${120 + r() * 40},${115 + r() * 40},${105 + r() * 30},0.12)`; g.fillRect(a * W / 2, b * W / 2, W / 2, W / 2); }
  manchas(g, W, W, r, 30, ['rgba(80,78,70,0.12)', 'rgba(255,255,250,0.08)', 'rgba(90,100,60,0.08)']);
  for (let i = 0; i < W * W * 0.06; i++) { const v = 120 + r() * 110; g.fillStyle = `rgba(${v},${v},${v * 0.96},0.35)`; g.fillRect(r() * W, r() * W, 1, 1); }
  g.strokeStyle = 'rgba(60,58,52,0.75)'; g.lineWidth = 3;
  for (const p of [0, W / 2, W]) { g.beginPath(); g.moveTo(p, 0); g.lineTo(p, W); g.moveTo(0, p); g.lineTo(W, p); g.stroke(); }
  return { cor: textura(c), normal: textura(normalDe(c, 1.6), { cor: false }) };
}

// gramado visto de cima (3 m por textura): manchas de verde, palha e risquinhos de folha
export function gramado(tam = 512) {
  const r = sorteador(5), [c, g] = tela(tam), W = tam;
  g.fillStyle = '#56782c'; g.fillRect(0, 0, W, W);
  manchas(g, W, W, r, 50, ['rgba(120,140,60,0.25)', 'rgba(40,70,25,0.3)', 'rgba(150,140,80,0.18)', 'rgba(70,110,35,0.3)']);
  for (let i = 0; i < W * W * 0.12; i++) {
    const h = 75 + r() * 35, s = 35 + r() * 30, l = 20 + r() * 25, x = r() * W, y = r() * W, a = r() * 7, len = 2 + r() * 5;
    g.strokeStyle = `hsla(${h},${s}%,${l}%,0.7)`; g.lineWidth = 1; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * len, y + Math.sin(a) * len); g.stroke();
  }
  return { cor: textura(c), normal: textura(normalDe(c, 1.2), { cor: false }) };
}

// casca de árvore: listras verticais irregulares
export function casca(tam = 256) {
  const r = sorteador(3), [c, g] = tela(tam, tam * 2), W = tam, H = tam * 2;
  g.fillStyle = '#5a4a3c'; g.fillRect(0, 0, W, H);
  for (let i = 0; i < 260; i++) {
    const x = r() * W, w = 2 + r() * 7, v = r();
    g.fillStyle = v < 0.5 ? `rgba(35,28,22,${0.3 + r() * 0.4})` : `rgba(140,125,105,${0.15 + r() * 0.25})`;
    let y = 0; while (y < H) { const h = 10 + r() * 60; g.fillRect(x + (r() - 0.5) * 3, y, w, h); y += h + r() * 20; }
  }
  return { cor: textura(c), normal: textura(normalDe(c, 3), { cor: false }) };
}

// cacho de folhas (transparente em volta): o cartão das copas
export function folhas(tam = 512, semente = 9, tom = 0) {
  const W = tam, R = W * 0.47;
  return recorte(W, `hsl(${92 + tom},40%,22%)`, (g) => {
  const r = sorteador(semente);
  for (let camada = 0; camada < 3; camada++) {
    const n = [140, 170, 120][camada];
    for (let i = 0; i < n; i++) {
      const ang = r() * Math.PI * 2, rad = Math.sqrt(r()) * R * (0.6 + 0.4 * r());
      const x = W / 2 + Math.cos(ang) * rad, y = W / 2 + Math.sin(ang) * rad * 0.92;
      const alto = 1 - y / W, h = 88 + tom + r() * 26, s = 38 + r() * 25, l = (camada === 0 ? 14 : camada === 1 ? 22 : 30) + r() * 12 + alto * 10;
      g.save(); g.translate(x, y); g.rotate(r() * Math.PI * 2);
      const lw = W * (0.028 + r() * 0.02), lh = lw * (0.45 + r() * 0.2);
      g.fillStyle = `hsl(${h},${s}%,${l}%)`; g.beginPath(); g.ellipse(0, 0, lw, lh, 0, 0, 7); g.fill();
      g.strokeStyle = `hsla(${h},${s}%,${l - 8}%,0.6)`; g.lineWidth = 1; g.beginPath(); g.moveTo(-lw, 0); g.lineTo(lw, 0); g.stroke();
      g.restore();
    }
  }
  });
}

// tufo de grama (transparente): folhas finas saindo de baixo
export function tufo(tam = 256) {
  const W = tam;
  return recorte(W, 'hsl(85,42%,26%)', (g) => {
  const r = sorteador(21);
  for (let i = 0; i < 70; i++) {
    const x0 = W * (0.15 + r() * 0.7), h = W * (0.45 + r() * 0.53), curva = (r() - 0.5) * W * 0.35, larg = 2 + r() * 4;
    const gr = g.createLinearGradient(0, W, 0, W - h);
    const hue = 78 + r() * 30, sat = 40 + r() * 25;
    gr.addColorStop(0, `hsl(${hue},${sat}%,24%)`); gr.addColorStop(1, `hsl(${hue - 8},${sat}%,${38 + r() * 15}%)`);
    g.fillStyle = gr; g.beginPath(); g.moveTo(x0 - larg, W);
    g.quadraticCurveTo(x0 + curva * 0.3, W - h * 0.5, x0 + curva, W - h);
    g.quadraticCurveTo(x0 + curva * 0.3 + larg * 0.5, W - h * 0.5, x0 + larg, W); g.fill();
  }
  });
}

// ondinhas da represa (mapa de relevo que emenda dos quatro lados; anda devagar na cena)
export function agua(tam = 256) {
  const r = sorteador(31), W = tam, ondas = [];
  for (let i = 0; i < 14; i++) ondas.push([1 + Math.floor(r() * 6), Math.floor(r() * 7) - 3, r() * 7, 0.4 + r() * 0.6]);
  const [c, g] = tela(W), img = g.createImageData(W, W);
  for (let y = 0; y < W; y++) for (let x = 0; x < W; x++) {
    let dx = 0, dy = 0;
    for (const [a, b, f, amp] of ondas) { const k = (2 * Math.PI) / W, ph = k * (a * x + b * y) + f, d = Math.cos(ph) * amp / (a + Math.abs(b)); dx += d * a; dy += d * b; }
    const n = new THREE.Vector3(-dx * 0.35, -dy * 0.35, 1).normalize(), i = (y * W + x) * 4;
    img.data[i] = (n.x * 0.5 + 0.5) * 255; img.data[i + 1] = (n.y * 0.5 + 0.5) * 255; img.data[i + 2] = (n.z * 0.5 + 0.5) * 255; img.data[i + 3] = 255;
  }
  g.putImageData(img, 0, 0);
  return textura(c, { cor: false });
}

// ajudantes para outras cenas de teste (rustica-nova)
export { tela, emenda, manchas, normalDe, recorte, textura };
